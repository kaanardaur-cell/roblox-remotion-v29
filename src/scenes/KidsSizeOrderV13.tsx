import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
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

export const KIDS_SIZE_ORDER_V13_DURATION = 960; // 16.0s @ 60 FPS

const SizeCameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera, gl, scene} = useThree();

  const p = Easing.inOut(Easing.sin)(frame / 960);
  const pos: [number, number, number] = [
    Math.sin(p * Math.PI * 2) * 1.4,
    3.7 + Math.sin(p * Math.PI) * 0.5,
    12.6,
  ];

  useLayoutEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = 48;
    persp.near = 0.03;
    persp.far = 2500;
    persp.position.set(pos[0], pos[1], pos[2]);
    persp.lookAt(0, 2.4, -0.4);
    persp.updateProjectionMatrix();
    gl.render(scene, camera);
  }, [camera, gl, scene, pos[0], pos[1], pos[2]]);

  return null;
};

const SizeOrderWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cobbleTex = useMemo(() => getCobblestoneTexture(6, 6, '#f5f3ff'), []);

  const beat = (frame / fps) * (128 / 60);
  const hop1 = Math.abs(Math.sin(beat * Math.PI)) * 0.5;
  const hop2 = Math.abs(Math.sin((beat + 0.5) * Math.PI)) * 0.5;

  const slotXs = [-2.7, -0.9, 0.9, 2.7];
  const radii = [0.38, 0.56, 0.76, 0.98];
  const colors = ['#ff4d6d', '#ff9f1c', '#38d399', '#a855f7'];
  const scrambled = [2, 0, 3, 1];
  const sortStarts = [168, 300, 432, 564];

  return (
    <>
      <SizeCameraRig />
      <ArtisticCinemaLightingV13 preset="goldenDay" />
      <ArtisticSkyDomeV13 mood={frame >= 700 ? 'goldenDay' : 'pastelMorning'} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[85, 85]} />
        <meshStandardMaterial color="#86efac" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[8.0, 48]} />
        <meshStandardMaterial map={cobbleTex} roughness={0.75} />
      </mesh>

      <ArtisticTree3D position={[-7.6, 0, -5.2]} scale={1.15} foliageTop="#4ade80" />
      <ArtisticTree3D position={[7.6, 0, -5.2]} scale={1.15} foliageTop="#34d399" />

      {/* 2 Cheerful V13 Kids */}
      <group position={[-2.4, hop1, -2.0]}>
        <ModernRobloxCharacter
          outfitPreset="summerNeon"
          headwear="catOnHead"
          primaryColor="#38d399"
          secondaryColor="#ff9f1c"
          skinColor="#F7E06E"
          pose={frame >= 700 ? 'march' : 'wave'}
          mood="laugh"
          autoBlink
          smoothPhysics
          rotation={[0, 0.25, 0]}
        />
      </group>
      <GroundedShadow position={[-2.4, 0.02, -2.0]} radius={1.15} opacity={0.3} />

      <group position={[2.4, hop2, -2.0]}>
        <ModernRobloxCharacter
          outfitPreset="cozyCardigan"
          headwear="starBeanie"
          primaryColor="#38bdf8"
          secondaryColor="#a855f7"
          skinColor="#F2CCA8"
          pose={frame >= 700 ? 'trumpet' : 'wave'}
          mood="happy"
          autoBlink
          smoothPhysics
          phaseOffset={0.5}
          rotation={[0, -0.25, 0]}
        />
      </group>
      <GroundedShadow position={[2.4, 0.02, -2.0]} radius={1.15} opacity={0.3} />

      {/* Stepped Pedestals */}
      {slotXs.map((sx, idx) => {
        const h = 0.35 + idx * 0.22;
        return (
          <mesh key={idx} position={[sx, h * 0.5, 0.8]} castShadow receiveShadow>
            <cylinderGeometry args={[0.68, 0.78, h, 20]} />
            <meshPhysicalMaterial color="#ffffff" roughness={0.3} clearcoat={0.5} />
          </mesh>
        );
      })}

      {/* 4 Sorting Glossy Toy Spheres */}
      {[0, 1, 2, 3].map((rank) => {
        const startSlot = scrambled.indexOf(rank);
        const mp = interpolate(frame, [sortStarts[rank], sortStarts[rank] + 50], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const x = interpolate(mp, [0, 1], [slotXs[startSlot], slotXs[rank]]);
        const startH = 0.35 + startSlot * 0.22;
        const endH = 0.35 + rank * 0.22;
        const baseY = interpolate(mp, [0, 1], [startH, endH]) + radii[rank];
        const arc = Math.sin(mp * Math.PI) * 1.9;
        const celebrateHop = frame >= 700 ? Math.abs(Math.sin((frame - 700) * 0.14 + rank * 0.5)) * 0.65 : 0;

        return (
          <mesh key={rank} position={[x, baseY + arc + celebrateHop, 0.8]} castShadow>
            <sphereGeometry args={[radii[rank], 28, 28]} />
            <meshPhysicalMaterial
              color={colors[rank]}
              roughness={0.2}
              clearcoat={0.75}
              emissive={colors[rank]}
              emissiveIntensity={0.22}
            />
          </mesh>
        );
      })}
    </>
  );
};

export const KidsSizeOrderV13: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#bae6fd'}}>
      <Audio src={staticFile('audio/kids-size-order-v13.wav')} />
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{position: [0, 3.7, 12.6], fov: 48}}
        gl={{antialias: true}}
      >
        <SizeOrderWorld />
      </ThreeCanvas>
      <CinemaLookOverlayV13 />
    </AbsoluteFill>
  );
};
