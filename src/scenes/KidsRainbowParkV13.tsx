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

export const KIDS_RAINBOW_PARK_V13_DURATION = 960; // 16.0s @ 60 FPS

const RAINBOW = ['#ff4d6d', '#ff9f1c', '#ffd43b', '#38d399', '#38bdf8', '#a855f7'];

const CameraRigV13: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera, gl, scene} = useThree();

  let pos: [number, number, number] = [0, 3.2, 10.5];
  let look: [number, number, number] = [0, 2.2, 0];
  let fov = 42;

  if (frame < 210) {
    // Scene 1: Cheerful V13 kids bouncing in pastel park
    const p = Easing.inOut(Easing.sin)(frame / 210);
    pos = [interpolate(p, [0, 1], [-1.6, 1.6]), interpolate(p, [0, 1], [3.1, 3.7]), interpolate(p, [0, 1], [11.6, 12.6])];
    look = [0, 2.3, -0.5];
    fov = 48;
  } else if (frame < 450) {
    // Scene 2: Color Mixing Trampoline (Red + Yellow -> Orange)
    const p = Easing.inOut(Easing.cubic)((frame - 210) / 240);
    pos = [interpolate(p, [0, 1], [2.0, -1.5]), interpolate(p, [0, 1], [3.5, 4.2]), interpolate(p, [0, 1], [11.2, 12.2])];
    look = [0, 2.8, -0.5];
    fov = 48;
  } else if (frame < 690) {
    // Scene 3: Jetpack & Swirling Star Chase (Blue + Yellow -> Green)
    const p = (frame - 450) / 240;
    const ang = -0.28 + p * 0.56;
    pos = [Math.sin(ang) * 12.0, 3.8 + Math.sin(p * Math.PI) * 0.9, Math.cos(ang) * 12.0];
    look = [0, 2.8, -0.4];
    fov = 48;
  } else {
    // Scene 4: Rainbow Arch Confetti Dance Finale
    const p = (frame - 690) / 270;
    pos = [Math.sin(p * Math.PI) * 1.8, interpolate(p, [0, 1], [3.6, 4.4]), interpolate(p, [0, 1], [12.4, 13.4])];
    look = [0, 3.0, -0.8];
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

/** Glossy vinyl 3D toy sphere */
const ToyBall: React.FC<{
  color: string;
  position: [number, number, number];
  radius?: number;
  glow?: number;
}> = ({color, position, radius = 0.65, glow = 0.15}) => (
  <mesh position={position} castShadow>
    <sphereGeometry args={[radius, 28, 28]} />
    <meshPhysicalMaterial
      color={color}
      roughness={0.22}
      metalness={0.05}
      clearcoat={0.65}
      clearcoatRoughness={0.12}
      emissive={color}
      emissiveIntensity={glow}
    />
  </mesh>
);

/** Spinning 3D toy star / crystal */
const ToyStar: React.FC<{
  color: string;
  position: [number, number, number];
  scale?: number;
  rotY?: number;
}> = ({color, position, scale = 0.5, rotY = 0}) => (
  <mesh position={position} rotation={[0.3, rotY, rotY * 0.5]} scale={scale} castShadow>
    <octahedronGeometry args={[1, 0]} />
    <meshPhysicalMaterial
      color={color}
      roughness={0.18}
      metalness={0.15}
      clearcoat={0.8}
      emissive={color}
      emissiveIntensity={0.35}
    />
  </mesh>
);

/** Floating pastel balloon with string */
const ToyBalloon: React.FC<{
  color: string;
  position: [number, number, number];
  scale?: number;
}> = ({color, position, scale = 1}) => (
  <group position={position} scale={scale}>
    <mesh castShadow scale={[1, 1.18, 1]}>
      <sphereGeometry args={[0.52, 24, 24]} />
      <meshPhysicalMaterial color={color} roughness={0.2} clearcoat={0.75} clearcoatRoughness={0.1} />
    </mesh>
    <mesh position={[0, -0.78, 0]}>
      <cylinderGeometry args={[0.02, 0.02, 0.9, 6]} />
      <meshStandardMaterial color="#f8fafc" />
    </mesh>
  </group>
);

/** Bone-locked Magic Star Wand for V12/V13 hand grip */
const StarWandProp: React.FC = () => (
  <group rotation={[Math.PI * 0.4, 0, 0]}>
    <mesh position={[0, 0.45, 0]}>
      <cylinderGeometry args={[0.05, 0.06, 0.95, 10]} />
      <meshStandardMaterial color="#fef08a" roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.98, 0]}>
      <octahedronGeometry args={[0.24, 0]} />
      <meshPhysicalMaterial color="#ff4d6d" emissive="#ff4d6d" emissiveIntensity={0.5} clearcoat={0.8} />
    </mesh>
  </group>
);

const KidsParkWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cobbleTex = useMemo(() => getCobblestoneTexture(6, 6, '#fef3c7'), []);

  // Bouncy squash-and-stretch rhythm (synced to 128 BPM!)
  const beat = (frame / fps) * (128 / 60);
  const hop1 = Math.abs(Math.sin(beat * Math.PI)) * 0.65;
  const hop2 = Math.abs(Math.sin((beat + 0.35) * Math.PI)) * 0.65;
  const hop3 = Math.abs(Math.sin((beat + 0.7) * Math.PI)) * 0.65;

  const sq1 = 1 - Math.sin(beat * Math.PI * 2) * 0.08;
  const sq2 = 1 - Math.sin((beat + 0.35) * Math.PI * 2) * 0.08;
  const sq3 = 1 - Math.sin((beat + 0.7) * Math.PI * 2) * 0.08;

  // Color mixing animations
  const mix1T = interpolate(frame, [220, 330], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const orangePop = spring({frame: Math.max(0, frame - 330), fps, config: {damping: 9, stiffness: 170}});

  const mix2T = interpolate(frame, [460, 570], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const greenPop = spring({frame: Math.max(0, frame - 570), fps, config: {damping: 9, stiffness: 170}});

  const rainbowSpring = spring({frame: Math.max(0, frame - 690), fps, config: {damping: 11, stiffness: 140}});

  // Confetti star particles (20 deterministic falling & spinning stars in finale)
  const stars = useMemo(
    () =>
      Array.from({length: 20}, (_, i) => ({
        x: ((i * 1.73) % 9.6) - 4.8,
        z: ((i * 2.11) % 5.0) - 2.5,
        speed: 0.055 + (i % 4) * 0.014,
        phase: i * 19,
        color: RAINBOW[i % RAINBOW.length],
      })),
    [],
  );

  return (
    <>
      <CameraRigV13 />
      <ArtisticCinemaLightingV13 preset="goldenDay" />
      <ArtisticSkyDomeV13 mood="pastelMorning" />

      {/* Lush green park lawn + warm pastel cobblestone play circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[85, 85]} />
        <meshStandardMaterial color="#86efac" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]} receiveShadow>
        <circleGeometry args={[7.5, 48]} />
        <meshStandardMaterial map={cobbleTex} roughness={0.75} />
      </mesh>

      {/* Stylized V13 Trees framing the park */}
      <ArtisticTree3D position={[-7.5, 0, -5.5]} scale={1.15} foliageTop="#4ade80" />
      <ArtisticTree3D position={[7.5, 0, -5.2]} scale={1.2} foliageTop="#34d399" />
      <ArtisticTree3D position={[-9.2, 0, 2.0]} scale={0.95} foliageTop="#22c55e" />
      <ArtisticTree3D position={[9.0, 0, 2.2]} scale={1.0} foliageTop="#4ade80" />

      {/* 3 Compact, Ultra-Rounded V13 Kids Characters (spaced >= 2.8 units apart!) */}
      <group position={[-2.4, hop1, -0.2]}>
        <ModernRobloxCharacter
          outfitPreset="varsityJacket"
          headwear="propellerHat"
          primaryColor="#ff4d6d"
          secondaryColor="#ffd43b"
          accentColor="#ffffff"
          skinColor="#F5DEC9"
          pose={frame >= 450 && frame < 690 ? 'jetpack' : frame >= 690 ? 'march' : 'wave'}
          mood={frame >= 330 && frame < 450 ? 'shocked' : 'laugh'}
          autoBlink
          smoothPhysics
          volumeSquashY={sq1}
          rotation={[0, 0.32, 0]}
          boneProps={{rightHand: <StarWandProp />}}
        />
      </group>
      <GroundedShadow position={[-2.4, 0.02, -0.2]} radius={1.15} opacity={0.3} />

      <group position={[0, hop2, -1.6]}>
        <ModernRobloxCharacter
          outfitPreset="cozyCardigan"
          headwear="starBeanie"
          primaryColor="#38bdf8"
          secondaryColor="#a855f7"
          accentColor="#ffd43b"
          skinColor="#F2CCA8"
          pose={frame >= 690 ? 'trumpet' : frame >= 210 && frame < 450 ? 'wave' : 'march'}
          mood="happy"
          autoBlink
          smoothPhysics
          volumeSquashY={sq2}
          phaseOffset={0.4}
        />
      </group>
      <GroundedShadow position={[0, 0.02, -1.6]} radius={1.15} opacity={0.3} />

      <group position={[2.4, hop3, -0.2]}>
        <ModernRobloxCharacter
          outfitPreset="summerNeon"
          headwear="catOnHead"
          primaryColor="#38d399"
          secondaryColor="#ff9f1c"
          accentColor="#ff4d6d"
          skinColor="#F7E06E"
          pose={frame >= 450 && frame < 690 ? 'run' : 'wave'}
          mood={frame >= 570 && frame < 690 ? 'shocked' : 'laugh'}
          autoBlink
          smoothPhysics
          volumeSquashY={sq3}
          phaseOffset={0.8}
          rotation={[0, -0.32, 0]}
        />
      </group>
      <GroundedShadow position={[2.4, 0.02, -0.2]} radius={1.15} opacity={0.3} />

      {/* Floating Pastel Balloons */}
      <ToyBalloon color="#ff4d6d" position={[-4.6, 3.8 + Math.sin(frame * 0.06) * 0.4, -2.5]} scale={0.95} />
      <ToyBalloon color="#ffd43b" position={[4.7, 4.1 + Math.cos(frame * 0.05) * 0.45, -2.2]} scale={1.0} />
      <ToyBalloon color="#38bdf8" position={[-1.8, 5.1 + Math.sin(frame * 0.05 + 1) * 0.35, -3.5]} scale={0.85} />
      <ToyBalloon color="#a855f7" position={[2.0, 5.2 + Math.cos(frame * 0.06 + 2) * 0.35, -3.5]} scale={0.85} />

      {/* Scene 1 (0..209): 3 bouncing rainbow toy balls */}
      {frame < 210 && (
        <group>
          <ToyBall color="#ff4d6d" position={[-1.4, 1.1 + Math.abs(Math.sin(beat * Math.PI)) * 1.4, 1.2]} radius={0.55} />
          <ToyBall color="#ffd43b" position={[0, 1.1 + Math.abs(Math.sin((beat + 0.3) * Math.PI)) * 1.5, 1.4]} radius={0.6} />
          <ToyBall color="#38bdf8" position={[1.4, 1.1 + Math.abs(Math.sin((beat + 0.6) * Math.PI)) * 1.4, 1.2]} radius={0.55} />
        </group>
      )}

      {/* Scene 2 (210..449): Red + Yellow leap & merge into giant glossy ORANGE */}
      {frame >= 210 && frame < 330 && (
        <group>
          <ToyBall
            color="#ff4d6d"
            position={[interpolate(mix1T, [0, 1], [-2.0, -0.3]), 1.2 + Math.sin(mix1T * Math.PI) * 2.4, 0.6]}
            radius={0.62}
          />
          <ToyBall
            color="#ffd43b"
            position={[interpolate(mix1T, [0, 1], [2.0, 0.3]), 1.2 + Math.sin(mix1T * Math.PI) * 2.4, 0.6]}
            radius={0.62}
          />
        </group>
      )}
      {frame >= 330 && frame < 450 && (
        <group>
          <ToyBall color="#ff9f1c" position={[0, 2.7 + Math.sin(frame * 0.12) * 0.3, 0.6]} radius={1.15 * orangePop} glow={0.35} />
          {[0, 1, 2, 3, 4].map((idx) => {
            const a = (idx / 5) * Math.PI * 2 + frame * 0.08;
            return (
              <ToyStar
                key={idx}
                color="#ffd43b"
                position={[Math.cos(a) * 1.8, 2.7 + Math.sin(a) * 1.1, 0.6]}
                scale={0.34 * orangePop}
                rotY={frame * 0.12}
              />
            );
          })}
        </group>
      )}

      {/* Scene 3 (450..689): Blue + Yellow swirl into giant glossy GREEN */}
      {frame >= 450 && frame < 570 && (
        <group>
          <ToyBall
            color="#38bdf8"
            position={[Math.cos(mix2T * Math.PI * 3) * (1.8 * (1 - mix2T * 0.7)), 2.5 + mix2T * 0.8, 0.6 + Math.sin(mix2T * Math.PI * 3) * 0.8]}
            radius={0.62}
          />
          <ToyBall
            color="#ffd43b"
            position={[-Math.cos(mix2T * Math.PI * 3) * (1.8 * (1 - mix2T * 0.7)), 2.5 + mix2T * 0.8, 0.6 - Math.sin(mix2T * Math.PI * 3) * 0.8]}
            radius={0.62}
          />
        </group>
      )}
      {frame >= 570 && frame < 690 && (
        <group>
          <ToyBall color="#38d399" position={[0, 2.9 + Math.sin(frame * 0.12) * 0.3, 0.6]} radius={1.18 * greenPop} glow={0.35} />
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const a = (idx / 6) * Math.PI * 2 - frame * 0.09;
            return (
              <ToyStar
                key={idx}
                color={RAINBOW[idx]}
                position={[Math.cos(a) * 1.9, 2.9 + Math.sin(a) * 1.2, 0.6]}
                scale={0.36 * greenPop}
                rotY={frame * 0.14}
              />
            );
          })}
        </group>
      )}

      {/* Scene 4 (690..960): Giant 3D Rainbow Arch + 20 Raining Confetti Stars */}
      {frame >= 690 && (
        <group>
          {RAINBOW.map((col, idx) => {
            const ang = interpolate(idx, [0, RAINBOW.length - 1], [Math.PI * 0.86, Math.PI * 0.14]);
            const rad = 4.2 * rainbowSpring;
            return (
              <ToyBall
                key={col}
                color={col}
                position={[Math.cos(ang) * rad, 2.2 + Math.sin(ang) * rad + Math.sin(frame * 0.1 + idx) * 0.18, -2.0]}
                radius={0.58}
                glow={0.28}
              />
            );
          })}
          {stars.map((s, idx) => {
            const y = 7.5 - (((frame - 690 + s.phase) * s.speed) % 7.2);
            return (
              <ToyStar
                key={idx}
                color={s.color}
                position={[s.x, Math.max(0.4, y), s.z]}
                scale={0.26}
                rotY={(frame + s.phase) * 0.1}
              />
            );
          })}
        </group>
      )}
    </>
  );
};

export const KidsRainbowParkV13: React.FC = () => {
  const {width, height} = useVideoConfig();

  return (
    <AbsoluteFill style={{backgroundColor: '#bae6fd'}}>
      <Audio src={staticFile('audio/kids-rainbow-park-v13.wav')} />
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{position: [0, 3.2, 10.5], fov: 42}}
        gl={{antialias: true}}
      >
        <KidsParkWorld />
      </ThreeCanvas>
      <CinemaLookOverlayV13 />
    </AbsoluteFill>
  );
};
