import React, {useEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export type CinemaLightingPresetV23 =
  | 'blenderWarmInterior'
  | 'daylightCrispTown'
  | 'darkGlossyBoardroom'
  | 'blizzardFogClimax'
  | 'liminalBackrooms'
  | 'goldenHourCity'
  | 'cyberNeonNight'
  | 'rainyGlossyStreet';

interface PresetCfg {
  bg: string;
  fogType: 'linear' | 'exp2';
  fogColor: string;
  fogNear: number;
  fogFar: number;
  fogDensity: number;
  exposure: number;
  envIntensity: number;
  hemiSky: string;
  hemiGround: string;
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

const PRESETS_V23: Record<CinemaLightingPresetV23, PresetCfg> = {
  blenderWarmInterior: {
    bg: '#f7ead6',
    fogType: 'linear',
    fogColor: '#f5e6cf',
    fogNear: 48,
    fogFar: 130,
    fogDensity: 0,
    exposure: 0.94,
    envIntensity: 0.62,
    hemiSky: '#fff7e8',
    hemiGround: '#a87d52',
    hemiInt: 0.84,
    keyPos: [14, 16, 12],
    keyColor: '#ffe7be',
    keyInt: 2.25,
    rimPos: [-10, 10, -12],
    rimColor: '#ffd89b',
    rimInt: 0.85,
    fillPos: [-12, 7, 10],
    fillColor: '#dbeafe',
    fillInt: 0.45,
  },
  daylightCrispTown: {
    bg: '#8fd5ff',
    fogType: 'linear',
    fogColor: '#bfe6ff',
    fogNear: 68,
    fogFar: 210,
    fogDensity: 0,
    exposure: 0.95,
    envIntensity: 0.65,
    hemiSky: '#c7ecff',
    hemiGround: '#6ea858',
    hemiInt: 0.9,
    keyPos: [22, 34, 24],
    keyColor: '#fff5df',
    keyInt: 2.45,
    rimPos: [-20, 16, -24],
    rimColor: '#93c5fd',
    rimInt: 0.72,
    fillPos: [-16, 12, 18],
    fillColor: '#e0f2fe',
    fillInt: 0.48,
  },
  darkGlossyBoardroom: {
    bg: '#0b101b',
    fogType: 'linear',
    fogColor: '#111827',
    fogNear: 28,
    fogFar: 85,
    fogDensity: 0,
    exposure: 0.98,
    envIntensity: 0.78,
    hemiSky: '#64748b',
    hemiGround: '#1e1b18',
    hemiInt: 0.48,
    keyPos: [4, 14, 8],
    keyColor: '#fef3c7',
    keyInt: 2.1,
    rimPos: [-10, 8, -12],
    rimColor: '#38bdf8',
    rimInt: 1.25,
    fillPos: [10, 6, -8],
    fillColor: '#f59e0b',
    fillInt: 0.55,
  },
  blizzardFogClimax: {
    bg: '#b9d4e8',
    fogType: 'exp2',
    fogColor: '#c7dfef',
    fogNear: 12,
    fogFar: 75,
    fogDensity: 0.028,
    exposure: 0.92,
    envIntensity: 0.68,
    hemiSky: '#e0f2fe',
    hemiGround: '#64748b',
    hemiInt: 0.95,
    keyPos: [16, 26, 18],
    keyColor: '#e0f2fe',
    keyInt: 1.85,
    rimPos: [-14, 14, -20],
    rimColor: '#93c5fd',
    rimInt: 1.15,
    fillPos: [-10, 8, 12],
    fillColor: '#ffffff',
    fillInt: 0.5,
  },
  liminalBackrooms: {
    bg: '#2b2410',
    fogType: 'linear',
    fogColor: '#c9b86c',
    fogNear: 34,
    fogFar: 98,
    fogDensity: 0,
    exposure: 0.94,
    envIntensity: 0.52,
    hemiSky: '#fef08a',
    hemiGround: '#6b5b2b',
    hemiInt: 0.78,
    keyPos: [6, 18, 10],
    keyColor: '#fef3c7',
    keyInt: 2.0,
    rimPos: [-8, 10, -16],
    rimColor: '#4ade80',
    rimInt: 0.75,
    fillPos: [10, 8, 8],
    fillColor: '#fde68a',
    fillInt: 0.42,
  },
  goldenHourCity: {
    bg: '#fbbf77',
    fogType: 'linear',
    fogColor: '#fdba74',
    fogNear: 52,
    fogFar: 185,
    fogDensity: 0,
    exposure: 0.94,
    envIntensity: 0.68,
    hemiSky: '#fed7aa',
    hemiGround: '#7c2d12',
    hemiInt: 0.76,
    keyPos: [-28, 14, 18],
    keyColor: '#ffb35c',
    keyInt: 2.6,
    rimPos: [20, 12, -24],
    rimColor: '#f472b6',
    rimInt: 0.85,
    fillPos: [14, 10, 16],
    fillColor: '#fde68a',
    fillInt: 0.44,
  },
  cyberNeonNight: {
    bg: '#080c1a',
    fogType: 'linear',
    fogColor: '#0f172a',
    fogNear: 36,
    fogFar: 165,
    fogDensity: 0,
    exposure: 1.0,
    envIntensity: 0.62,
    hemiSky: '#3b82f6',
    hemiGround: '#1e1b4b',
    hemiInt: 0.46,
    keyPos: [16, 28, 18],
    keyColor: '#93c5fd',
    keyInt: 1.25,
    rimPos: [-18, 14, -22],
    rimColor: '#ec4899',
    rimInt: 1.35,
    fillPos: [14, 8, 14],
    fillColor: '#22d3ee',
    fillInt: 0.65,
  },
  rainyGlossyStreet: {
    bg: '#5b7088',
    fogType: 'linear',
    fogColor: '#64748b',
    fogNear: 34,
    fogFar: 145,
    fogDensity: 0,
    exposure: 0.95,
    envIntensity: 0.75,
    hemiSky: '#cbd5e1',
    hemiGround: '#1e293b',
    hemiInt: 0.78,
    keyPos: [18, 28, 16],
    keyColor: '#e2e8f0',
    keyInt: 1.75,
    rimPos: [-16, 12, -20],
    rimColor: '#38bdf8',
    rimInt: 1.05,
    fillPos: [12, 8, 12],
    fillColor: '#fde68a',
    fillInt: 0.5,
  },
};

export interface CinemaLightingV23Props {
  preset?: CinemaLightingPresetV23;
  shadowBounds?: number;
  exposureOverride?: number;
}

/**
 * Engine V23 Blender/Roblox Cinema Lighting Rig:
 * - ACESFilmicToneMapping + 4096×4096 crisp PCFSoft shadows
 * - RoomEnvironment PMREM IBL for realistic reflections on glossy floors, tables, hair & metal trusses
 * - 5 viral lighting presets including sunlit warm interior, crisp daylight, dark boardroom & blizzard fog!
 */
export const CinemaLightingV23: React.FC<CinemaLightingV23Props> = ({
  preset = 'daylightCrispTown',
  shadowBounds = 34,
  exposureOverride,
}) => {
  const {gl, scene} = useThree();
  const cfg = PRESETS_V23[preset];

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposureOverride ?? cfg.exposure;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;

    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    if ('environmentIntensity' in scene) {
      (scene as THREE.Scene & {environmentIntensity?: number}).environmentIntensity =
        cfg.envIntensity;
    }
    scene.background = new THREE.Color(cfg.bg);
    scene.fog =
      cfg.fogType === 'exp2'
        ? new THREE.FogExp2(cfg.fogColor, cfg.fogDensity)
        : new THREE.Fog(cfg.fogColor, cfg.fogNear, cfg.fogFar);

    return () => {
      scene.environment = null;
      envRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, cfg, exposureOverride]);

  return (
    <>
      <hemisphereLight args={[cfg.hemiSky, cfg.hemiGround, cfg.hemiInt]} />
      <directionalLight
        position={cfg.keyPos}
        color={cfg.keyColor}
        intensity={cfg.keyInt}
        castShadow
        shadow-mapSize-width={4096}
        shadow-mapSize-height={4096}
        shadow-camera-near={1}
        shadow-camera-far={120}
        shadow-camera-left={-shadowBounds}
        shadow-camera-right={shadowBounds}
        shadow-camera-top={shadowBounds}
        shadow-camera-bottom={-shadowBounds}
        shadow-bias={-0.0003}
        shadow-normalBias={0.025}
        shadow-radius={1.45}
      />
      <directionalLight position={cfg.rimPos} color={cfg.rimColor} intensity={cfg.rimInt} />
      <directionalLight position={cfg.fillPos} color={cfg.fillColor} intensity={cfg.fillInt} />
    </>
  );
};

/**
 * Angled Volumetric Sunlit Window Light Shafts (signature @goopie_yt Blender interior look!)
 */
export const WindowLightShaftsV23: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  opacity?: number;
  width?: number;
  length?: number;
}> = ({
  position = [6, 5.2, -3],
  rotation = [0.25, -0.35, 0.62],
  color = '#fef3c7',
  opacity = 0.13,
  width = 3.2,
  length = 11.5,
}) => (
  <group position={position} rotation={rotation}>
    <mesh>
      <planeGeometry args={[width, length]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
    <mesh rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[width * 0.7, length]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity * 0.72}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  </group>
);
