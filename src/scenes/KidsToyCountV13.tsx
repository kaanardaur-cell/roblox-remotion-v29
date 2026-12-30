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

export const KIDS_TOY_COUNT_V13_DURATION = 960; // 16.0s @ 60 FPS

const TOY_COLORS = ['#ff4d6d', '#ff9f1c', '#ffd43b', '#38d399', '#38bdf8'];
const POP_FRAMES = [90, 210, 330, 450, 570]; // 1.5s, 3.5s, 5.5s, 7.5s, 9.5s

const CountCameraRigV13: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera, gl, scene} = useThree();

  let pos: [number, number, number] = [0, 3.4, 12.2];
  let look: [number, number, number] = [0, 2.5, -0.5];
  let fov = 48;

  if (frame < 210) {
    const p = Easing.inOut(Easing.sin)(frame / 210);
    pos = [interpolate(p, [0, 1], [-1.8, 0.8]), 3.3, interpolate(p, [0, 1], [11.6, 12.4])];
    look = [-0.8, 2.4, -0.4];
  } else if (frame < 450) {
    const p = Easing.inOut(Easing.cubic)((frame - 210) / 240);
    pos = [interpolate(p, [0, 1], [0.8, -0.8]), 3.6, interpolate(p, [0, 1], [12.0, 12.8])];
    look = [0, 2.7, -0.4];
  } else if (frame < 720) {
    const p = (frame - 450) / 270;
    pos = [interpolate(p, [0, 1], [-1.2, 1.8]), 3.8, interpolate(p, [0, 1], [12.4, 13.2])];
    look = [0.2, 2.8, -0.5];
  } else {
    const p = (frame - 720) / 240;
    const ang = -0.25 + p * 0.5;
    pos = [Math.sin(ang) * 12.8, 4.0 + Math.sin(p * Math.PI) * 0.7, Math.cos(ang) * 12.8];
    look = [0, 3.0, -0.6];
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

const BouncyToyGift: React.FC<{
  color: string;
  position: [number, number, number];
  scale: number;
  rotY: number;
}> = ({color, position, scale, rotY}) => (
  <group position={position} scale={scale} rotation={[0, rotY, 0]}>
    <mesh castShadow>
      <dodecahedronGeometry args={[0.62, 0]} />
      <meshPhysicalMaterial
        color={color}
        roughness={0.2}
        metalness={0.1}
        clearcoat={0.75}
        emissive={color}
        emissiveIntensity={0.25}
      />
    </mesh>
    <mesh position={[0, 0.85, 0]}>
      <octahedronGeometry args={[0.25, 0]} />
      <meshPhysicalMaterial color="#ffffff" emissive={color} emissiveIntensity={0.4} clearcoat={0.8} />
    </mesh>
  </group>
);

const PastelBalloon: React.FC<{
  color: string;
  position: [number, number, number];
  scale?: number;
}> = ({color, position, scale = 1}) => (
  <group position={position} scale={scale}>
    <mesh castShadow scale={[1, 1.18, 1]}>
      <sphereGeometry args={[0.5, 24, 24]} />
      <meshPhysicalMaterial color={color} roughness={0.2} clearcoat={0.75} clearcoatRoughness={0.1} />
    </mesh>
    <mesh position={[0, -0.75, 0]}>
      <cylinderGeometry args={[0.02, 0.02, 0.85, 6]} />
      <meshStandardMaterial color="#f8fafc" />
    </mesh>
  </group>
);

const ToyCountWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cobbleTex = useMemo(() => getCobblestoneTexture(6, 6, '#e0f2fe'), []);

  const beat = (frame / fps) * (132 / 60);
  const hop1 = Math.abs(Math.sin(beat * Math.PI)) * 0.55;
  const hop2 = Math.abs(Math.sin((beat + 0.5) * Math.PI)) * 0.55;
  const sq1 = 1 - Math.sin(beat * Math.PI * 2) * 0.08;
  const sq2 = 1 - Math.sin((beat + 0.5) * Math.PI * 2) * 0.08;

  const confettiStars = useMemo(
    () =>
      Array.from({length: 16}, (_, i) => ({
        x: ((i * 1.91) % 8.4) - 4.2,
        z: ((i * 2.13) % 4.4) - 2.2,
        speed: 0.055 + (i % 4) * 0.014,
        phase: i * 17,
        color: TOY_COLORS[i % TOY_COLORS.length],
      })),
    [],
  );

  const toyPositions: [number, number][] = [
    [-2.8, 1.4],
    [-1.4, 1.8],
    [0.0, 2.2],
    [1.4, 1.8],
    [2.8, 1.4],
  ];

  return (
    <>
      <CountCameraRigV13 />
      <ArtisticCinemaLightingV13 preset="goldenDay" />
      <ArtisticSkyDomeV13 mood={frame >= 720 ? 'goldenDay' : 'pastelMorning'} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[85, 85]} />
        <meshStandardMaterial color="#86efac" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[7.8, 48]} />
        <meshStandardMaterial map={cobbleTex} roughness={0.75} />
      </mesh>

      <ArtisticTree3D position={[-7.8, 0, -5.0]} scale={1.15} foliageTop="#4ade80" />
      <ArtisticTree3D position={[7.8, 0, -5.0]} scale={1.15} foliageTop="#34d399" />

      {/* 2 Cheerful V13 Kids spaced 4.6 units apart */}
      <group position={[-2.3, hop1, -1.6]}>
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
          rotation={[0, 0.25, 0]}
        />
      </group>
      <GroundedShadow position={[-2.3, 0.02, -1.6]} radius={1.15} opacity={0.3} />

      <group position={[2.3, hop2, -1.6]}>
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
          rotation={[0, -0.25, 0]}
        />
      </group>
      <GroundedShadow position={[2.3, 0.02, -1.6]} radius={1.15} opacity={0.3} />

      {/* Floating Pastel Balloons */}
      <PastelBalloon color="#ff4d6d" position={[-4.2, 4.0 + Math.sin(frame * 0.06) * 0.4, -2.8]} scale={0.95} />
      <PastelBalloon color="#ffd43b" position={[4.2, 4.3 + Math.cos(frame * 0.05) * 0.45, -2.6]} scale={1.0} />
      <PastelBalloon color="#38bdf8" position={[-1.4, 5.2 + Math.sin(frame * 0.05 + 1) * 0.35, -3.5]} scale={0.85} />
      <PastelBalloon color="#a855f7" position={[1.5, 5.1 + Math.cos(frame * 0.06 + 2) * 0.35, -3.5]} scale={0.85} />

      {/* Finale Confetti Stars */}
      {frame >= 720 &&
        confettiStars.map((s, idx) => {
          const y = 7.4 - (((frame - 720 + s.phase) * s.speed) % 7.0);
          return (
            <mesh
              key={idx}
              position={[s.x, Math.max(0.4, y), s.z]}
              rotation={[0.3, (frame + s.phase) * 0.1, 0.2]}
              scale={0.25}
            >
              <octahedronGeometry args={[1, 0]} />
              <meshPhysicalMaterial color={s.color} emissive={s.color} emissiveIntensity={0.4} clearcoat={0.8} />
            </mesh>
          );
        })}

      {/* 5 Popping 3D Toy Gems (1..5) */}
      {POP_FRAMES.map((pf, idx) => {
        if (frame < pf) return null;
        const sc = spring({frame: frame - pf, fps, config: {damping: 9, stiffness: 170}});
        const [tx, tz] = toyPositions[idx];
        const celebrateHop = frame >= 720 ? Math.abs(Math.sin((frame - 720) * 0.14 + idx * 0.6)) * 0.9 : 0;
        const bob = Math.sin(frame * 0.08 + idx) * 0.18;
        return (
          <BouncyToyGift
            key={idx}
            color={TOY_COLORS[idx]}
            position={[tx, 1.3 + bob + celebrateHop, tz]}
            scale={Math.max(0.05, sc)}
            rotY={frame * 0.04 + idx}
          />
        );
      })}
    </>
  );
};

export const KidsToyCountV13: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#bae6fd'}}>
      <Audio src={staticFile('audio/kids-toy-count-v13.wav')} />
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{position: [0, 3.4, 12.2], fov: 48}}
        gl={{antialias: true}}
      >
        <ToyCountWorld />
      </ThreeCanvas>
      <CinemaLookOverlayV13 />
    </AbsoluteFill>
  );
};
