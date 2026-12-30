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

export const KIDS_PATTERN_TRAIN_V13_DURATION = 960; // 16.0s @ 60 FPS

const TrainCameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera, gl, scene} = useThree();

  let pos: [number, number, number] = [0, 3.8, 13.0];
  let look: [number, number, number] = [0, 2.3, 0];
  let fov = 48;

  if (frame < 480) {
    const p = Easing.inOut(Easing.sin)(frame / 480);
    pos = [interpolate(p, [0, 1], [-1.6, 1.6]), 3.7, interpolate(p, [0, 1], [12.4, 13.2])];
  } else {
    const p = (frame - 480) / 480;
    const ang = -0.2 + p * 0.4;
    pos = [Math.sin(ang) * 13.2, 4.1 + Math.sin(p * Math.PI) * 0.6, Math.cos(ang) * 13.2];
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

const ToyWagon: React.FC<{
  x: number;
  y: number;
  z: number;
  cargo?: React.ReactNode;
}> = ({x, y, z, cargo}) => (
  <group position={[x, y, z]}>
    <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.65, 0.45, 1.2]} />
      <meshPhysicalMaterial color="#ffffff" roughness={0.25} clearcoat={0.6} />
    </mesh>
    {[-0.5, 0.5].map((wx) =>
      [-0.62, 0.62].map((wz) => (
        <mesh key={`${wx}_${wz}`} position={[wx, 0.25, wz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.25, 0.14, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.4} />
        </mesh>
      )),
    )}
    <group position={[0, 1.35, 0]}>{cargo}</group>
  </group>
);

const PatternTrainWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cobbleTex = useMemo(() => getCobblestoneTexture(6, 6, '#ecfdf5'), []);

  const beat = (frame / fps) * (124 / 60);
  const hop1 = Math.abs(Math.sin(beat * Math.PI)) * 0.5;
  const hop2 = Math.abs(Math.sin((beat + 0.5) * Math.PI)) * 0.5;

  // Train slides in (0..90), waits for answer (90..540), hops in (540..660), chugs happily (720..960)
  const slideIn = interpolate(frame, [0, 90], [-14, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const chugOut = frame >= 740 ? Math.sin((frame - 740) * 0.08) * 0.4 : 0;
  const trainX = slideIn + chugOut;
  const chugBob = frame < 90 || frame >= 660 ? Math.abs(Math.sin(frame * 0.22)) * 0.08 : 0;

  const flyT = interpolate(frame, [540, 660], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const solved = frame >= 660;
  const snapPop = spring({frame: Math.max(0, frame - 660), fps, config: {damping: 9, stiffness: 170}});

  const wagonXs = [-3.0, -1.0, 1.0, 3.0];

  const CargoRedCube = (
    <mesh rotation={[0.1, frame * 0.03, 0]} castShadow>
      <boxGeometry args={[0.95, 0.95, 0.95]} />
      <meshPhysicalMaterial color="#ff4d6d" roughness={0.2} clearcoat={0.75} emissive="#ff4d6d" emissiveIntensity={0.2} />
    </mesh>
  );
  const CargoYellowStar = (
    <mesh rotation={[0.2, frame * 0.05, 0]} castShadow>
      <octahedronGeometry args={[0.72, 0]} />
      <meshPhysicalMaterial color="#ffd43b" roughness={0.18} clearcoat={0.8} emissive="#ffd43b" emissiveIntensity={0.28} />
    </mesh>
  );

  return (
    <>
      <TrainCameraRig />
      <ArtisticCinemaLightingV13 preset="goldenDay" />
      <ArtisticSkyDomeV13 mood={solved ? 'goldenDay' : 'pastelMorning'} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[85, 85]} />
        <meshStandardMaterial color="#86efac" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[8.2, 48]} />
        <meshStandardMaterial map={cobbleTex} roughness={0.75} />
      </mesh>

      {/* Train Track */}
      <mesh position={[0, 0.04, 0.4]} receiveShadow>
        <boxGeometry args={[14, 0.08, 1.3]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.7} />
      </mesh>

      <ArtisticTree3D position={[-7.8, 0, -5.2]} scale={1.15} foliageTop="#4ade80" />
      <ArtisticTree3D position={[7.8, 0, -5.2]} scale={1.15} foliageTop="#34d399" />

      {/* 2 Cheerful V13 Kids behind track */}
      <group position={[-2.4, hop1, -2.0]}>
        <ModernRobloxCharacter
          outfitPreset="cozyCardigan"
          headwear="starBeanie"
          primaryColor="#38bdf8"
          secondaryColor="#a855f7"
          skinColor="#F5DEC9"
          pose={solved ? 'march' : 'wave'}
          mood="laugh"
          autoBlink
          smoothPhysics
          rotation={[0, 0.2, 0]}
        />
      </group>
      <GroundedShadow position={[-2.4, 0.02, -2.0]} radius={1.15} opacity={0.3} />

      <group position={[2.4, hop2, -2.0]}>
        <ModernRobloxCharacter
          outfitPreset="varsityJacket"
          headwear="propellerHat"
          primaryColor="#ff4d6d"
          secondaryColor="#ffd43b"
          skinColor="#F2CCA8"
          pose={solved ? 'trumpet' : 'wave'}
          mood="happy"
          autoBlink
          smoothPhysics
          phaseOffset={0.5}
          rotation={[0, -0.2, 0]}
        />
      </group>
      <GroundedShadow position={[2.4, 0.02, -2.0]} radius={1.15} opacity={0.3} />

      {/* 4 Train Wagons: Red Cube, Yellow Star, Red Cube, ? */}
      <ToyWagon x={wagonXs[0] + trainX} y={chugBob} z={0.4} cargo={CargoRedCube} />
      <ToyWagon x={wagonXs[1] + trainX} y={chugBob} z={0.4} cargo={CargoYellowStar} />
      <ToyWagon x={wagonXs[2] + trainX} y={chugBob} z={0.4} cargo={CargoRedCube} />
      <ToyWagon
        x={wagonXs[3] + trainX}
        y={chugBob}
        z={0.4}
        cargo={
          solved ? (
            <group scale={Math.max(0.1, snapPop)}>{CargoYellowStar}</group>
          ) : (
            <mesh rotation={[0.2, frame * 0.04, 0]}>
              <octahedronGeometry args={[0.7, 0]} />
              <meshStandardMaterial color="#ffffff" transparent opacity={0.35} />
            </mesh>
          )
        }
      />

      {/* Candidate choices in front */}
      {frame >= 150 && (
        <group>
          {/* Decoy Red Cube */}
          <mesh position={[-1.6, 1.1 + Math.sin(frame * 0.08) * 0.15, 2.5]} rotation={[0.1, frame * 0.04, 0]} castShadow>
            <boxGeometry args={[0.95, 0.95, 0.95]} />
            <meshPhysicalMaterial color="#ff4d6d" roughness={0.2} clearcoat={0.75} />
          </mesh>
          {/* Answer Yellow Star */}
          {!solved && (
            <mesh
              position={[
                interpolate(flyT, [0, 1], [1.6, wagonXs[3] + trainX]),
                interpolate(flyT, [0, 1], [1.15, 1.35]) + Math.sin(flyT * Math.PI) * 1.8,
                interpolate(flyT, [0, 1], [2.5, 0.4]),
              ]}
              rotation={[0.2, frame * 0.06, 0]}
              castShadow
            >
              <octahedronGeometry args={[0.72, 0]} />
              <meshPhysicalMaterial color="#ffd43b" roughness={0.18} clearcoat={0.8} emissive="#ffd43b" emissiveIntensity={0.3} />
            </mesh>
          )}
        </group>
      )}
    </>
  );
};

export const KidsPatternTrainV13: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#bae6fd'}}>
      <Audio src={staticFile('audio/kids-pattern-train-v13.wav')} />
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{position: [0, 3.8, 13.0], fov: 48}}
        gl={{antialias: true}}
      >
        <PatternTrainWorld />
      </ThreeCanvas>
      <CinemaLookOverlayV13 />
    </AbsoluteFill>
  );
};
