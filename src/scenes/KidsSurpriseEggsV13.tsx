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

export const KIDS_SURPRISE_EGGS_V13_DURATION = 960; // 16.0s @ 60 FPS

const RAINBOW = ['#ff4d6d', '#ff9f1c', '#ffd43b', '#38d399', '#38bdf8', '#a855f7'];

const EggCameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera, gl, scene} = useThree();

  // Tight, high-impact close-up framing for mobile Shorts!
  let pos: [number, number, number] = [0, 2.5, 7.8];
  let look: [number, number, number] = [0, 2.0, 0];
  let fov = 45;

  if (frame < 195) {
    // Egg 1 close-up (left/center)
    const p = Easing.inOut(Easing.sin)(frame / 195);
    pos = [interpolate(p, [0, 1], [-1.8, -2.0]), 2.55, interpolate(p, [0, 1], [7.6, 6.4])];
    look = [-2.2, 2.0, 0];
  } else if (frame < 390) {
    // Egg 2 close-up (right)
    const p = Easing.inOut(Easing.cubic)((frame - 195) / 195);
    pos = [interpolate(p, [0, 1], [-1.2, 2.0]), 2.55, interpolate(p, [0, 1], [7.4, 6.4])];
    look = [interpolate(p, [0, 1], [-1.0, 2.2]), 2.0, 0];
  } else if (frame < 560) {
    // Giant Mystery Rainbow Egg center shake & MEGA POP!
    const shake = frame >= 440 && frame < 540 ? Math.sin(frame * 1.4) * 0.14 : 0;
    const p = (frame - 390) / 170;
    pos = [shake, 2.65, interpolate(p, [0, 1], [7.2, 6.2])];
    look = [0, 2.15, 0];
  } else {
    // Joyful 3-character dance & rainbow star shower finale
    const p = (frame - 560) / 400;
    const ang = -0.16 + p * 0.32;
    pos = [Math.sin(ang) * 11.8, 3.3 + Math.sin(p * Math.PI) * 0.5, Math.cos(ang) * 11.8];
    look = [0, 2.5, 0];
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

/** Glossy 3D Polka-Dot Surprise Egg */
const SurpriseEgg3D: React.FC<{
  color: string;
  dotColor: string;
  position: [number, number, number];
  scale?: number;
  wobble?: number;
}> = ({color, dotColor, position, scale = 1, wobble = 0}) => (
  <group position={position} scale={scale} rotation={[0, 0, wobble]}>
    <mesh position={[0, 1.35, 0]} scale={[1, 1.32, 1]} castShadow>
      <sphereGeometry args={[1.05, 32, 32]} />
      <meshPhysicalMaterial
        color={color}
        roughness={0.16}
        clearcoat={0.85}
        clearcoatRoughness={0.08}
        emissive={color}
        emissiveIntensity={0.15}
      />
    </mesh>
    {/* Cute glossy polka-dots around the egg */}
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2;
      return (
        <mesh
          key={i}
          position={[Math.cos(a) * 0.98, 1.25 + (i % 2 === 0 ? 0.3 : -0.25), Math.sin(a) * 0.98]}
        >
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshPhysicalMaterial color={dotColor} roughness={0.18} clearcoat={0.8} />
        </mesh>
      );
    })}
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
    <meshPhysicalMaterial
      color={color}
      roughness={0.18}
      clearcoat={0.85}
      emissive={color}
      emissiveIntensity={0.4}
    />
  </mesh>
);

const SurpriseEggsWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cobbleTex = useMemo(() => getCobblestoneTexture(6, 6, '#fef9c3'), []);

  const beat = (frame / fps) * (136 / 60);
  const bounce = Math.abs(Math.sin(beat * Math.PI)) * 0.52;
  const sq = 1 - Math.sin(beat * Math.PI * 2) * 0.08;

  // Egg crack timings (112f = 1.86s, 300f = 5.0s, 540f = 9.0s)
  const egg1Open = frame >= 112;
  const egg2Open = frame >= 300;
  const egg3Open = frame >= 540;

  const wobble1 = !egg1Open && frame >= 45 ? Math.sin(frame * 0.55) * 0.16 : 0;
  const wobble2 = !egg2Open && frame >= 235 ? Math.sin(frame * 0.55) * 0.16 : 0;
  const wobble3 = !egg3Open && frame >= 435 ? Math.sin(frame * 0.65) * 0.22 : 0;

  const pop1 = spring({frame: Math.max(0, frame - 112), fps, config: {damping: 8, stiffness: 180}});
  const pop2 = spring({frame: Math.max(0, frame - 300), fps, config: {damping: 8, stiffness: 180}});
  const pop3 = spring({frame: Math.max(0, frame - 540), fps, config: {damping: 8, stiffness: 180}});

  const confetti = useMemo(
    () =>
      Array.from({length: 22}, (_, i) => ({
        x: ((i * 1.67) % 8.8) - 4.4,
        z: ((i * 2.09) % 4.6) - 2.3,
        speed: 0.06 + (i % 4) * 0.015,
        phase: i * 13,
        color: RAINBOW[i % RAINBOW.length],
      })),
    [],
  );

  return (
    <>
      <EggCameraRig />
      <ArtisticCinemaLightingV13 preset="goldenDay" />
      <ArtisticSkyDomeV13 mood={egg3Open ? 'goldenDay' : 'pastelMorning'} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[85, 85]} />
        <meshStandardMaterial color="#86efac" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[7.8, 48]} />
        <meshStandardMaterial map={cobbleTex} roughness={0.75} />
      </mesh>

      <ArtisticTree3D position={[-7.5, 0, -5.0]} scale={1.15} foliageTop="#4ade80" />
      <ArtisticTree3D position={[7.5, 0, -5.0]} scale={1.15} foliageTop="#34d399" />

      {/* EGG 1 (Left: -2.3): Red/Yellow Egg -> Pops into Cat-Hat Kid! */}
      {!egg1Open ? (
        <>
          <SurpriseEgg3D color="#ff4d6d" dotColor="#ffd43b" position={[-2.3, 0, 0]} scale={1.05} wobble={wobble1} />
          <GroundedShadow position={[-2.3, 0.02, 0]} radius={1.2} opacity={0.32} />
        </>
      ) : (
        <>
          <group position={[-2.3, bounce * pop1, 0]} scale={Math.max(0.05, pop1)}>
            <ModernRobloxCharacter
              outfitPreset="summerNeon"
              headwear="catOnHead"
              primaryColor="#ff4d6d"
              secondaryColor="#ffd43b"
              skinColor="#F5DEC9"
              pose={egg3Open ? 'march' : 'wave'}
              mood="laugh"
              autoBlink
              smoothPhysics
              volumeSquashY={sq}
              rotation={[0, 0.25, 0]}
            />
          </group>
          <GroundedShadow position={[-2.3, 0.02, 0]} radius={1.15} opacity={0.3} />
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2 + frame * 0.08;
            return (
              <ToyStar
                key={`e1_${i}`}
                color="#ffd43b"
                position={[-2.3 + Math.cos(a) * 1.4, 2.2 + Math.sin(a) * 1.0, 0]}
                scale={0.28 * pop1}
                rotY={frame * 0.12}
              />
            );
          })}
        </>
      )}

      {/* EGG 2 (Right: +2.3): Sky Blue/Pink Egg -> Pops into Propeller-Hat Kid! */}
      {!egg2Open ? (
        <>
          <SurpriseEgg3D color="#38bdf8" dotColor="#ff4d6d" position={[2.3, 0, 0]} scale={1.05} wobble={wobble2} />
          <GroundedShadow position={[2.3, 0.02, 0]} radius={1.2} opacity={0.32} />
        </>
      ) : (
        <>
          <group position={[2.3, bounce * pop2, 0]} scale={Math.max(0.05, pop2)}>
            <ModernRobloxCharacter
              outfitPreset="varsityJacket"
              headwear="propellerHat"
              primaryColor="#38bdf8"
              secondaryColor="#ff9f1c"
              skinColor="#F2CCA8"
              pose={egg3Open ? 'trumpet' : 'wave'}
              mood="laugh"
              autoBlink
              smoothPhysics
              volumeSquashY={sq}
              phaseOffset={0.4}
              rotation={[0, -0.25, 0]}
            />
          </group>
          <GroundedShadow position={[2.3, 0.02, 0]} radius={1.15} opacity={0.3} />
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2 - frame * 0.08;
            return (
              <ToyStar
                key={`e2_${i}`}
                color="#38d399"
                position={[2.3 + Math.cos(a) * 1.4, 2.2 + Math.sin(a) * 1.0, 0]}
                scale={0.28 * pop2}
                rotY={frame * 0.12}
              />
            );
          })}
        </>
      )}

      {/* EGG 3 (Center Giant Mystery Egg): Purple/Gold Egg -> Pops into Star-Beanie Kid + Giant Floating Rainbow Gem! */}
      {!egg3Open ? (
        <>
          <SurpriseEgg3D color="#a855f7" dotColor="#ffd43b" position={[0, 0, -0.3]} scale={1.28} wobble={wobble3} />
          <GroundedShadow position={[0, 0.02, -0.3]} radius={1.45} opacity={0.35} />
        </>
      ) : (
        <>
          <group position={[0, bounce * pop3, -0.3]} scale={Math.max(0.05, pop3)}>
            <ModernRobloxCharacter
              outfitPreset="cozyCardigan"
              headwear="starBeanie"
              primaryColor="#a855f7"
              secondaryColor="#ffd43b"
              skinColor="#F7E06E"
              pose="wave"
              mood="laugh"
              autoBlink
              smoothPhysics
              volumeSquashY={sq}
              phaseOffset={0.7}
            />
          </group>
          <GroundedShadow position={[0, 0.02, -0.3]} radius={1.2} opacity={0.3} />

          {/* Floating Rainbow Crown/Stars above */}
          {RAINBOW.map((col, idx) => {
            const ang = interpolate(idx, [0, RAINBOW.length - 1], [Math.PI * 0.85, Math.PI * 0.15]);
            const rad = 3.6 * pop3;
            return (
              <ToyStar
                key={col}
                color={col}
                position={[Math.cos(ang) * rad, 2.6 + Math.sin(ang) * rad * 0.8, -1.2]}
                scale={0.42}
                rotY={frame * 0.09 + idx}
              />
            );
          })}

          {/* Raining 3D Confetti Stars */}
          {confetti.map((c, idx) => {
            const y = 7.4 - (((frame - 540 + c.phase) * c.speed) % 7.0);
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
      )}
    </>
  );
};

export const KidsSurpriseEggsV13: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#bae6fd'}}>
      <Audio src={staticFile('audio/kids-surprise-eggs-v13.wav')} />
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{position: [0, 2.5, 7.8], fov: 45}}
        gl={{antialias: true}}
      >
        <SurpriseEggsWorld />
      </ThreeCanvas>
      <CinemaLookOverlayV13 />
    </AbsoluteFill>
  );
};
