import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {ArtisticCinemaLightingV13} from '../lighting/ArtisticCinemaLightingV13';
import {getCobblestoneTexture} from '../lighting/ProceduralArtMaterialsV13';
import {ArtisticSkyDomeV13} from '../locations/ArtisticSkyDomeV13';
import {ArtisticTree3D, CinemaLookOverlayV13} from '../locations/ArtisticWorldAssetsV13';

export const KIDS_COLOR_MACHINE_V13_DURATION = 960; // 16.0s @ 60 FPS

const BALL_COLORS = ['#ff4d6d', '#ffd43b', '#38bdf8', '#38d399', '#a855f7'];
const CUP_XS = [-3.2, -1.6, 0.0, 1.6, 3.2];
const ROUND_FRAMES = 144; // 2.4s per ball @ 60 FPS (5 rounds = 720f, finale = 720..960f)

const MachineCameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera, gl, scene} = useThree();

  let pos: [number, number, number] = [0, 3.8, 11.4];
  let look: [number, number, number] = [0, 2.5, 0.4];
  let fov = 48;

  if (frame < 720) {
    const rIdx = Math.min(4, Math.floor(frame / ROUND_FRAMES));
    const lf = frame - rIdx * ROUND_FRAMES;
    const cupX = CUP_XS[rIdx];
    const p = Easing.inOut(Easing.cubic)(Math.min(1, lf / 90));
    // Smoothly track rolling ball from top of slide down into the matching cup
    pos = [interpolate(p, [0, 1], [0, cupX * 0.45]), interpolate(p, [0, 1], [4.6, 3.1]), interpolate(p, [0, 1], [10.4, 9.4])];
    look = [interpolate(p, [0, 1], [0, cupX * 0.65]), interpolate(p, [0, 1], [3.6, 1.8]), interpolate(p, [0, 1], [-1.0, 1.8])];
  } else {
    const p = (frame - 720) / 240;
    const ang = -0.22 + p * 0.44;
    pos = [Math.sin(ang) * 11.6, 3.8 + Math.sin(p * Math.PI) * 0.6, Math.cos(ang) * 11.6];
    look = [0, 2.5, 0.4];
    fov = 50;
  }

  useLayoutEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = fov;
    persp.near = 0.03;
    persp.far = 2500;
    persp.position.set(pos[0], pos[1], pos[2]);
    persp.lookAt(look[0], look[1], look[2]);
    persp.updateProjectionMatrix();
    gl.render(scene, camera);
  }, [camera, gl, scene, pos[0], pos[1], pos[2], look[0], look[1], look[2], fov]);

  return null;
};

/** Glossy 3D Toy Cup / Bucket */
const ColorCup3D: React.FC<{
  color: string;
  x: number;
  z: number;
  pulse?: number;
}> = ({color, x, z, pulse = 1}) => (
  <group position={[x, 0, z]} scale={[pulse, 2 - pulse, pulse]}>
    <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.72, 0.56, 1.24, 24]} />
      <meshPhysicalMaterial color={color} roughness={0.2} clearcoat={0.75} emissive={color} emissiveIntensity={0.18} />
    </mesh>
    <mesh position={[0, 1.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.7, 0.08, 12, 24]} />
      <meshPhysicalMaterial color="#ffffff" roughness={0.2} clearcoat={0.8} />
    </mesh>
  </group>
);

const ToyStar: React.FC<{
  color: string;
  position: [number, number, number];
  scale: number;
  rotY: number;
}> = ({color, position, scale, rotY}) => (
  <mesh position={position} scale={scale} rotation={[0.3, rotY, 0.2]} castShadow>
    <octahedronGeometry args={[1, 0]} />
    <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={0.85} emissive={color} emissiveIntensity={0.4} />
  </mesh>
);

const ColorMachineWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cobbleTex = useMemo(() => getCobblestoneTexture(6, 6, '#fef3c7'), []);

  const beat = (frame / fps) * (136 / 60);
  const hop1 = Math.abs(Math.sin(beat * Math.PI)) * 0.5;
  const hop2 = Math.abs(Math.sin((beat + 0.5) * Math.PI)) * 0.5;
  const sq1 = 1 - Math.sin(beat * Math.PI * 2) * 0.08;
  const sq2 = 1 - Math.sin((beat + 0.5) * Math.PI * 2) * 0.08;

  const confetti = useMemo(
    () =>
      Array.from({length: 22}, (_, i) => ({
        x: ((i * 1.67) % 8.8) - 4.4,
        z: ((i * 2.09) % 4.6) - 1.5,
        speed: 0.06 + (i % 4) * 0.015,
        phase: i * 13,
        color: BALL_COLORS[i % BALL_COLORS.length],
      })),
    [],
  );

  return (
    <>
      <MachineCameraRig />
      <ArtisticCinemaLightingV13 preset="goldenDay" />
      <ArtisticSkyDomeV13 mood={frame >= 720 ? 'goldenDay' : 'pastelMorning'} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[85, 85]} />
        <meshStandardMaterial color="#86efac" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[8.4, 48]} />
        <meshStandardMaterial map={cobbleTex} roughness={0.75} />
      </mesh>

      <ArtisticTree3D position={[-7.8, 0, -5.2]} scale={1.15} foliageTop="#4ade80" />
      <ArtisticTree3D position={[7.8, 0, -5.2]} scale={1.15} foliageTop="#34d399" />

      {/* Giant 3D Rainbow Slide Ramp */}
      <group position={[0, 3.6, -1.5]} rotation={[0.58, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.25, 6.2]} />
          <meshPhysicalMaterial color="#ffffff" roughness={0.22} clearcoat={0.7} />
        </mesh>
        {[-1.08, 1.08].map((rx) => (
          <mesh key={rx} position={[rx, 0.28, 0]} castShadow>
            <boxGeometry args={[0.18, 0.55, 6.2]} />
            <meshPhysicalMaterial color="#ffd43b" roughness={0.2} clearcoat={0.75} />
          </mesh>
        ))}
      </group>

      {/* 2 Cheerful V13 Kids cheering beside the slide */}
      <group position={[-2.9, hop1, -1.4]}>
        <ModernRobloxCharacter
          outfitPreset="varsityJacket"
          headwear="propellerHat"
          primaryColor="#ff4d6d"
          secondaryColor="#ffd43b"
          skinColor="#F5DEC9"
          pose={frame >= 720 ? 'march' : 'wave'}
          mood="laugh"
          autoBlink
          smoothPhysics
          volumeSquashY={sq1}
          rotation={[0, 0.28, 0]}
        />
      </group>
      <GroundedShadow position={[-2.9, 0.02, -1.4]} radius={1.15} opacity={0.3} />

      <group position={[2.9, hop2, -1.4]}>
        <ModernRobloxCharacter
          outfitPreset="cozyCardigan"
          headwear="starBeanie"
          primaryColor="#38bdf8"
          secondaryColor="#a855f7"
          skinColor="#F2CCA8"
          pose={frame >= 720 ? 'trumpet' : 'wave'}
          mood="happy"
          autoBlink
          smoothPhysics
          volumeSquashY={sq2}
          phaseOffset={0.5}
          rotation={[0, -0.28, 0]}
        />
      </group>
      <GroundedShadow position={[2.9, 0.02, -1.4]} radius={1.15} opacity={0.3} />

      {/* 5 Matching Color Cups in Foreground */}
      {BALL_COLORS.map((col, idx) => {
        const hitFrame = idx * ROUND_FRAMES + 75;
        const hit = frame >= hitFrame;
        const cupPop = hit ? spring({frame: frame - hitFrame, fps, config: {damping: 8, stiffness: 180}}) : 1;
        const pulse = hit && frame - hitFrame < 30 ? 1 + (1 - cupPop) * 0.25 : 1;
        return <ColorCup3D key={col} color={col} x={CUP_XS[idx]} z={2.0} pulse={pulse} />;
      })}

      {/* 5 Rolling & Popping Color Balls */}
      {BALL_COLORS.map((col, idx) => {
        const startF = idx * ROUND_FRAMES;
        if (frame < startF) return null;
        const lf = frame - startF;
        const cupX = CUP_XS[idx];

        let bx = 0;
        let by = 5.6;
        let bz = -3.8;

        if (lf < 55) {
          // Roll down slide
          const p = lf / 55;
          bx = 0;
          by = interpolate(p, [0, 1], [5.6, 2.3]);
          bz = interpolate(p, [0, 1], [-3.8, 0.8]);
        } else if (lf < 78) {
          // Arc into matching color cup
          const p = (lf - 55) / 23;
          bx = interpolate(p, [0, 1], [0, cupX]);
          by = interpolate(p, [0, 1], [2.3, 1.45]) + Math.sin(p * Math.PI) * 1.4;
          bz = interpolate(p, [0, 1], [0.8, 2.0]);
        } else {
          // Resting/bouncing happily inside cup
          const bounceAmp = frame >= 720 ? 0.55 : 0.12;
          bx = cupX;
          by = 1.45 + Math.abs(Math.sin((frame - 78) * 0.12 + idx)) * bounceAmp;
          bz = 2.0;
        }

        const burst = lf >= 78 && lf < 144;
        return (
          <group key={col}>
            <mesh position={[bx, by, bz]} rotation={[lf * 0.15, lf * 0.08, 0]} castShadow>
              <sphereGeometry args={[0.58, 28, 28]} />
              <meshPhysicalMaterial
                color={col}
                roughness={0.18}
                clearcoat={0.85}
                emissive={col}
                emissiveIntensity={0.22}
              />
            </mesh>
            {burst &&
              [0, 1, 2, 3].map((si) => {
                const a = (si / 4) * Math.PI * 2 + lf * 0.1;
                const r = ((lf - 78) / 66) * 1.6;
                return (
                  <ToyStar
                    key={si}
                    color={col}
                    position={[cupX + Math.cos(a) * r, 1.7 + Math.sin(a) * r * 0.8, 2.0]}
                    scale={0.26 * (1 - (lf - 78) / 70)}
                    rotY={frame * 0.14}
                  />
                );
              })}
          </group>
        );
      })}

      {/* Finale Confetti */}
      {frame >= 720 &&
        confetti.map((c, idx) => {
          const y = 7.4 - (((frame - 720 + c.phase) * c.speed) % 7.0);
          return (
            <ToyStar
              key={idx}
              color={c.color}
              position={[c.x, Math.max(0.4, y), c.z]}
              scale={0.24}
              rotY={(frame + c.phase) * 0.11}
            />
          );
        })}
    </>
  );
};

export const KidsColorMachineV13: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#bae6fd'}}>
      <Audio src={staticFile('audio/kids-color-machine-v13.wav')} />
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{position: [0, 3.8, 11.4], fov: 48}}
        gl={{antialias: true}}
      >
        <ColorMachineWorld />
      </ThreeCanvas>
      <CinemaLookOverlayV13 />
    </AbsoluteFill>
  );
};
