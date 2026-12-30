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

export const KIDS_SHAPE_PUZZLE_V13_DURATION = 960; // 16.0s @ 60 FPS

const CONFETTI_COLORS = ['#ff4d6d', '#ff9f1c', '#ffd43b', '#38d399', '#38bdf8', '#a855f7'];

const PuzzleCameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera, gl, scene} = useThree();

  let pos: [number, number, number] = [0, 3.6, 12.2];
  let look: [number, number, number] = [0, 2.5, -0.4];
  let fov = 48;

  if (frame < 480) {
    const p = Easing.inOut(Easing.sin)(frame / 480);
    pos = [interpolate(p, [0, 1], [-1.5, 1.5]), interpolate(p, [0, 1], [3.3, 3.9]), interpolate(p, [0, 1], [11.6, 12.6])];
    look = [0, 2.5, -0.3];
  } else {
    const p = (frame - 480) / 480;
    const ang = -0.22 + p * 0.44;
    pos = [Math.sin(ang) * 12.5, 3.8 + Math.sin(p * Math.PI) * 0.7, Math.cos(ang) * 12.5];
    look = [0, 2.7, -0.4];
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

const ShapeMesh: React.FC<{
  kind: 'cube' | 'sphere' | 'gem';
  color: string;
  position: [number, number, number];
  scale?: number;
  rotY?: number;
  ghost?: boolean;
}> = ({kind, color, position, scale = 1, rotY = 0, ghost = false}) => (
  <mesh position={position} scale={scale} rotation={[0.15, rotY, 0]} castShadow={!ghost}>
    {kind === 'cube' && <boxGeometry args={[1.15, 1.15, 1.15]} />}
    {kind === 'sphere' && <sphereGeometry args={[0.7, 28, 28]} />}
    {kind === 'gem' && <octahedronGeometry args={[0.8, 0]} />}
    {ghost ? (
      <meshStandardMaterial color="#ffffff" transparent opacity={0.32} roughness={0.3} />
    ) : (
      <meshPhysicalMaterial
        color={color}
        roughness={0.2}
        clearcoat={0.75}
        emissive={color}
        emissiveIntensity={0.22}
      />
    )}
  </mesh>
);

const ShapePuzzleWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cobbleTex = useMemo(() => getCobblestoneTexture(6, 6, '#fdf2f8'), []);

  const beat = (frame / fps) * (126 / 60);
  const hop1 = Math.abs(Math.sin(beat * Math.PI)) * 0.5;
  const hop2 = Math.abs(Math.sin((beat + 0.5) * Math.PI)) * 0.5;

  // Round 1 (0..479): Target = Gem (#ffd43b). Round 2 (480..960): Target = Cube (#38bdf8).
  const isRound2 = frame >= 480;
  const lf = isRound2 ? frame - 480 : frame;

  const flyT = interpolate(lf, [320, 390], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const snapPop = spring({frame: Math.max(0, lf - 390), fps, config: {damping: 9, stiffness: 170}});
  const wrongWobble = lf >= 220 && lf < 290 ? Math.sin((lf - 220) * 0.35) * 0.35 : 0;

  const targetKind = isRound2 ? 'cube' : 'gem';
  const targetColor = isRound2 ? '#38bdf8' : '#ffd43b';
  const choices: Array<{kind: 'cube' | 'sphere' | 'gem'; color: string; x: number}> = isRound2
    ? [
        {kind: 'sphere', color: '#ff4d6d', x: -2.2},
        {kind: 'cube', color: '#38bdf8', x: 0.0},
        {kind: 'gem', color: '#a855f7', x: 2.2},
      ]
    : [
        {kind: 'cube', color: '#ff4d6d', x: -2.2},
        {kind: 'sphere', color: '#38d399', x: 0.0},
        {kind: 'gem', color: '#ffd43b', x: 2.2},
      ];
  const correctIdx = choices.findIndex((c) => c.kind === targetKind);
  const wrongIdx = correctIdx === 0 ? 1 : 0;

  return (
    <>
      <PuzzleCameraRig />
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

      <ArtisticTree3D position={[-7.6, 0, -5.2]} scale={1.15} foliageTop="#4ade80" />
      <ArtisticTree3D position={[7.6, 0, -5.2]} scale={1.15} foliageTop="#34d399" />

      {/* 2 Cheerful V13 Kids */}
      <group position={[-2.6, hop1, -2.0]}>
        <ModernRobloxCharacter
          outfitPreset="varsityJacket"
          headwear="propellerHat"
          primaryColor="#ff4d6d"
          secondaryColor="#ffd43b"
          skinColor="#F5DEC9"
          pose={lf >= 390 ? 'march' : 'wave'}
          mood="laugh"
          autoBlink
          smoothPhysics
          rotation={[0, 0.25, 0]}
        />
      </group>
      <GroundedShadow position={[-2.6, 0.02, -2.0]} radius={1.15} opacity={0.3} />

      <group position={[2.6, hop2, -2.0]}>
        <ModernRobloxCharacter
          outfitPreset="summerNeon"
          headwear="catOnHead"
          primaryColor="#38d399"
          secondaryColor="#ff9f1c"
          skinColor="#F7E06E"
          pose={lf >= 390 ? 'trumpet' : 'wave'}
          mood="happy"
          autoBlink
          smoothPhysics
          phaseOffset={0.5}
          rotation={[0, -0.25, 0]}
        />
      </group>
      <GroundedShadow position={[2.6, 0.02, -2.0]} radius={1.15} opacity={0.3} />

      {/* Target Puzzle Slot above center */}
      <mesh position={[0, 3.6, -0.4]} rotation={[0.15, frame * 0.02, 0]}>
        <torusGeometry args={[1.25, 0.1, 16, 36]} />
        <meshPhysicalMaterial color="#ffffff" emissive={targetColor} emissiveIntensity={0.35} clearcoat={0.8} />
      </mesh>
      {lf < 390 ? (
        <ShapeMesh
          kind={targetKind}
          color={targetColor}
          position={[0, 3.6, -0.4]}
          scale={1.05 + Math.sin(frame * 0.1) * 0.05}
          rotY={frame * 0.03}
          ghost
        />
      ) : (
        <ShapeMesh
          kind={targetKind}
          color={targetColor}
          position={[0, 3.6 + Math.sin(frame * 0.15) * 0.15, -0.4]}
          scale={1.15 * Math.max(0.1, snapPop)}
          rotY={frame * 0.07}
        />
      )}

      {/* 3 Candidate Toy Shapes */}
      {choices.map((ch, idx) => {
        if (idx === correctIdx && lf >= 390) return null;
        let cx = ch.x + (idx === wrongIdx ? wrongWobble : 0);
        let cy = 1.25 + Math.sin(frame * 0.08 + idx) * 0.15;
        let cz = 1.6;
        if (idx === correctIdx && lf >= 320) {
          cx = interpolate(flyT, [0, 1], [ch.x, 0]);
          cy = interpolate(flyT, [0, 1], [1.25, 3.6]) + Math.sin(flyT * Math.PI) * 1.1;
          cz = interpolate(flyT, [0, 1], [1.6, -0.4]);
        }
        return (
          <ShapeMesh
            key={`${isRound2}_${idx}`}
            kind={ch.kind}
            color={ch.color}
            position={[cx, cy, cz]}
            scale={0.88}
            rotY={frame * 0.04 + idx}
          />
        );
      })}

      {/* Confetti burst on snap */}
      {lf >= 390 &&
        CONFETTI_COLORS.map((col, i) => {
          const a = (i / CONFETTI_COLORS.length) * Math.PI * 2 + frame * 0.08;
          const r = 1.7 * snapPop;
          return (
            <ShapeMesh
              key={col}
              kind="gem"
              color={col}
              position={[Math.cos(a) * r, 3.6 + Math.sin(a) * r * 0.7, -0.4]}
              scale={0.28}
              rotY={frame * 0.12}
            />
          );
        })}
    </>
  );
};

export const KidsShapePuzzleV13: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#bae6fd'}}>
      <Audio src={staticFile('audio/kids-shape-puzzle-v13.wav')} />
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{position: [0, 3.6, 12.2], fov: 48}}
        gl={{antialias: true}}
      >
        <ShapePuzzleWorld />
      </ThreeCanvas>
      <CinemaLookOverlayV13 />
    </AbsoluteFill>
  );
};
