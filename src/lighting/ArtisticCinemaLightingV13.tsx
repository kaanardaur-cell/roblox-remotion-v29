import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {StudioEnvironmentIBL, type StudioIBLPreset} from './StudioVisualPolish';

export type CinemaLightingPresetV13 =
  | 'goldenDay'
  | 'dreamySunset'
  | 'neonPhonkNight'
  | 'cozyInterior'
  | 'cleanStudio';

export interface ArtisticCinemaLightingV13Props {
  preset?: CinemaLightingPresetV13;
  /** Optional custom fog near/far distances */
  fogNear?: number;
  fogFar?: number;
  /** Optional override for tone-mapping exposure (default preset tuned 1.05..1.14) */
  exposure?: number;
}

interface PresetSpec {
  ibl: StudioIBLPreset;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  exposure: number;
  ambientColor: string;
  ambientInt: number;
  hemiTop: string;
  hemiBottom: string;
  hemiInt: number;
  keyPos: [number, number, number];
  keyColor: string;
  keyInt: number;
  rimPos: [number, number, number];
  rimColor: string;
  rimInt: number;
  fillPos: [number, number, number];
  fillColor: string;
  fillInt: number;
}

const PRESETS: Record<CinemaLightingPresetV13, PresetSpec> = {
  goldenDay: {
    ibl: 'dayStudio',
    fogColor: '#fde6c8',
    fogNear: 36,
    fogFar: 120,
    exposure: 0.94,
    ambientColor: '#fff7ed',
    ambientInt: 0.34,
    hemiTop: '#7dd3fc',
    hemiBottom: '#fdba74',
    hemiInt: 0.55,
    keyPos: [14, 22, 14],
    keyColor: '#ffedd5',
    keyInt: 1.42,
    rimPos: [-12, 12, -14],
    rimColor: '#fde047',
    rimInt: 0.9,
    fillPos: [-14, 9, 10],
    fillColor: '#bae6fd',
    fillInt: 0.4,
  },
  dreamySunset: {
    ibl: 'sunsetWarm',
    fogColor: '#fdba74',
    fogNear: 28,
    fogFar: 105,
    exposure: 1.1,
    ambientColor: '#ffedd5',
    ambientInt: 0.4,
    hemiTop: '#f472b6',
    hemiBottom: '#7c2d12',
    hemiInt: 0.68,
    keyPos: [-14, 15, -12],
    keyColor: '#fbbf24',
    keyInt: 2.1,
    rimPos: [12, 11, 12],
    rimColor: '#f9a8d4',
    rimInt: 0.9,
    fillPos: [0, 8, 16],
    fillColor: '#fed7aa',
    fillInt: 0.65,
  },
  neonPhonkNight: {
    ibl: 'neonNight',
    fogColor: '#130b29',
    fogNear: 22,
    fogFar: 82,
    exposure: 1.14,
    ambientColor: '#312e81',
    ambientInt: 0.46,
    hemiTop: '#4c1d95',
    hemiBottom: '#0f172a',
    hemiInt: 0.58,
    keyPos: [10, 16, 12],
    keyColor: '#38bdf8',
    keyInt: 1.6,
    rimPos: [-11, 10, -10],
    rimColor: '#e879f9',
    rimInt: 1.85,
    fillPos: [8, 6, -12],
    fillColor: '#facc15',
    fillInt: 0.75,
  },
  cozyInterior: {
    ibl: 'dayStudio',
    fogColor: '#fef3c7',
    fogNear: 24,
    fogFar: 65,
    exposure: 1.06,
    ambientColor: '#fffbeb',
    ambientInt: 0.52,
    hemiTop: '#fff7ed',
    hemiBottom: '#d6d3d1',
    hemiInt: 0.62,
    keyPos: [7, 12, 10],
    keyColor: '#fde68a',
    keyInt: 1.55,
    rimPos: [-8, 8, -8],
    rimColor: '#bae6fd',
    rimInt: 0.85,
    fillPos: [-6, 6, 8],
    fillColor: '#ffffff',
    fillInt: 0.45,
  },
  cleanStudio: {
    ibl: 'dayStudio',
    fogColor: '#d6dde8',
    fogNear: 24,
    fogFar: 68,
    exposure: 1.05,
    ambientColor: '#f8fafc',
    ambientInt: 0.55,
    hemiTop: '#ffffff',
    hemiBottom: '#cbd5e1',
    hemiInt: 0.65,
    keyPos: [8, 14, 12],
    keyColor: '#ffffff',
    keyInt: 1.45,
    rimPos: [-10, 9, -9],
    rimColor: '#e0f2fe',
    rimInt: 1.05,
    fillPos: [-8, 7, 10],
    fillColor: '#fef3c7',
    fillInt: 0.42,
  },
};

/**
 * Engine V13 Artistic Cinema Lighting + ACES Filmic Tone-Mapping Rig:
 * Automatically enables ACESFilmicToneMapping, high-resolution 2048x2048 soft shadows,
 * warm/cool 3-point cinema lighting, and cohesive atmospheric fog!
 */
export const ArtisticCinemaLightingV13: React.FC<ArtisticCinemaLightingV13Props> = ({
  preset = 'goldenDay',
  fogNear,
  fogFar,
  exposure,
}) => {
  const {gl} = useThree();
  const spec = PRESETS[preset];
  const targetExposure = exposure ?? spec.exposure;

  useLayoutEffect(() => {
    const prevTM = gl.toneMapping;
    const prevExp = gl.toneMappingExposure;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = targetExposure;
    return () => {
      gl.toneMapping = prevTM;
      gl.toneMappingExposure = prevExp;
    };
  }, [gl, targetExposure]);

  return (
    <>
      <fog attach="fog" args={[spec.fogColor, fogNear ?? spec.fogNear, fogFar ?? spec.fogFar]} />
      <StudioEnvironmentIBL preset={spec.ibl} />

      <ambientLight intensity={spec.ambientInt} color={spec.ambientColor} />
      <hemisphereLight args={[spec.hemiTop, spec.hemiBottom, spec.hemiInt]} />

      {/* High-Res Soft Key Light */}
      <directionalLight
        position={spec.keyPos}
        intensity={spec.keyInt}
        color={spec.keyColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-camera-near={1}
        shadow-camera-far={75}
      />

      {/* Crisp Silhouette Rim Light */}
      <directionalLight position={spec.rimPos} intensity={spec.rimInt} color={spec.rimColor} />

      {/* Soft Bounce Fill Light */}
      <directionalLight position={spec.fillPos} intensity={spec.fillInt} color={spec.fillColor} />
    </>
  );
};
