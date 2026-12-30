import React, { useLayoutEffect, useMemo } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

export type CinemaAtmospherePreset =
  | 'sunnyDream'
  | 'goldenHour'
  | 'cyberNight'
  | 'volcanic';

export interface CinemaAtmosphereProps {
  preset?: CinemaAtmospherePreset;
  /** Toggle subtle volumetric sunlight / neon shafts (default true) */
  volumetricShafts?: boolean;
  /** Override exposure multiplier (default preset value) */
  exposure?: number;
  /** Toggle distance fog (default true) */
  enableFog?: boolean;
  /** Set scene background sky color automatically (default false to allow custom skies) */
  applyBackgroundColor?: boolean;
}

interface AtmosphereConfig {
  exposure: number;
  skyColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  ambientColor: string;
  ambientIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  keyPos: [number, number, number];
  keyColor: string;
  keyIntensity: number;
  rimPos: [number, number, number];
  rimColor: string;
  rimIntensity: number;
  fillPos: [number, number, number];
  fillColor: string;
  fillIntensity: number;
  shaftColor: string;
  shaftOpacity: number;
  shaftTiltZ: number;
}

const PRESET_CONFIGS: Record<CinemaAtmospherePreset, AtmosphereConfig> = {
  sunnyDream: {
    exposure: 1.08,
    skyColor: '#87cefa',
    fogColor: '#cde9ff',
    fogNear: 28,
    fogFar: 135,
    ambientColor: '#eef6ff',
    ambientIntensity: 0.42,
    hemiSky: '#a8dcff',
    hemiGround: '#596b54',
    hemiIntensity: 0.65,
    keyPos: [14, 24, 16],
    keyColor: '#fff4d6',
    keyIntensity: 2.15,
    rimPos: [-12, 12, -16],
    rimColor: '#90d5ff',
    rimIntensity: 0.95,
    fillPos: [-10, 8, 12],
    fillColor: '#ffe7c4',
    fillIntensity: 0.45,
    shaftColor: '#fff5cc',
    shaftOpacity: 0.11,
    shaftTiltZ: -0.34,
  },
  goldenHour: {
    exposure: 1.12,
    skyColor: '#f59e6c',
    fogColor: '#ffbe86',
    fogNear: 22,
    fogFar: 110,
    ambientColor: '#ffd9b3',
    ambientIntensity: 0.36,
    hemiSky: '#ff9a62',
    hemiGround: '#4a3548',
    hemiIntensity: 0.6,
    keyPos: [20, 12, 10],
    keyColor: '#ffad5c',
    keyIntensity: 2.4,
    rimPos: [-14, 10, -14],
    rimColor: '#c084fc',
    rimIntensity: 1.15,
    fillPos: [-8, 6, 12],
    fillColor: '#ffcf96',
    fillIntensity: 0.4,
    shaftColor: '#ffb86c',
    shaftOpacity: 0.14,
    shaftTiltZ: -0.52,
  },
  cyberNight: {
    exposure: 1.16,
    skyColor: '#090d22',
    fogColor: '#12183a',
    fogNear: 18,
    fogFar: 95,
    ambientColor: '#5468b8',
    ambientIntensity: 0.32,
    hemiSky: '#2e3f8f',
    hemiGround: '#241432',
    hemiIntensity: 0.52,
    keyPos: [10, 18, 14],
    keyColor: '#56e8ff',
    keyIntensity: 1.65,
    rimPos: [-12, 11, -12],
    rimColor: '#ff3ca6',
    rimIntensity: 1.75,
    fillPos: [8, 5, -10],
    fillColor: '#8b5cf6',
    fillIntensity: 0.72,
    shaftColor: '#4be8ff',
    shaftOpacity: 0.1,
    shaftTiltZ: -0.22,
  },
  volcanic: {
    exposure: 1.05,
    skyColor: '#1c0907',
    fogColor: '#45120c',
    fogNear: 16,
    fogFar: 82,
    ambientColor: '#9c3620',
    ambientIntensity: 0.34,
    hemiSky: '#d9532f',
    hemiGround: '#260805',
    hemiIntensity: 0.55,
    keyPos: [12, 16, 14],
    keyColor: '#ff7034',
    keyIntensity: 2.35,
    rimPos: [-10, 10, -14],
    rimColor: '#ffb703',
    rimIntensity: 1.5,
    fillPos: [-8, 3, 10],
    fillColor: '#ff3b1f',
    fillIntensity: 0.65,
    shaftColor: '#ff8243',
    shaftOpacity: 0.12,
    shaftTiltZ: -0.28,
  },
};

let cachedShaftAlpha: THREE.CanvasTexture | null = null;
function getSoftShaftAlphaTexture(): THREE.CanvasTexture {
  if (cachedShaftAlpha) return cachedShaftAlpha;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(128, 256);
  for (let y = 0; y < 256; y++) {
    const v = y / 255; // 0 = top, 1 = bottom
    const vFade = Math.sin(Math.min(1, v * 1.15) * Math.PI * 0.5) * Math.pow(1 - v, 1.35);
    for (let x = 0; x < 128; x++) {
      const u = (x / 127) * 2 - 1; // -1..1
      const hFade = Math.pow(Math.max(0, 1 - u * u), 2.2);
      const val = Math.round(Math.max(0, Math.min(255, hFade * vFade * 255)));
      const idx = (y * 128 + x) * 4;
      img.data[idx] = val;
      img.data[idx + 1] = val;
      img.data[idx + 2] = val;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedShaftAlpha = tex;
  return tex;
}

/**
 * Engine V8 Cinema Atmosphere Rig.
 * Configures ACESFilmic tone mapping, balanced exposure, depth fog,
 * 3-point cinema lighting, and subtle volumetric light shafts.
 */
export const CinemaAtmosphere: React.FC<CinemaAtmosphereProps> = ({
  preset = 'sunnyDream',
  volumetricShafts = true,
  exposure,
  enableFog = true,
  applyBackgroundColor = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { gl, scene } = useThree();
  const cfg = PRESET_CONFIGS[preset];
  const targetExposure = exposure ?? cfg.exposure;

  useLayoutEffect(() => {
    const prevToneMapping = gl.toneMapping;
    const prevExposure = gl.toneMappingExposure;
    const prevBg = scene.background;
    const prevFog = scene.fog;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = targetExposure;
    if (applyBackgroundColor) {
      scene.background = new THREE.Color(cfg.skyColor);
    }
    if (enableFog) {
      scene.fog = new THREE.Fog(cfg.fogColor, cfg.fogNear, cfg.fogFar);
    }
    return () => {
      gl.toneMapping = prevToneMapping;
      gl.toneMappingExposure = prevExposure;
      scene.background = prevBg;
      scene.fog = prevFog;
    };
  }, [gl, scene, targetExposure, applyBackgroundColor, enableFog, cfg.skyColor, cfg.fogColor, cfg.fogNear, cfg.fogFar]);

  const shaftAlphaMap = useMemo(() => getSoftShaftAlphaTexture(), []);

  const shaftData = useMemo(
    () => [
      { x: -3.2, y: 10.5, z: -10.5, w: 5.5, h: 24, phase: 0.0 },
      { x: 2.0, y: 11.2, z: -12.5, w: 7.0, h: 26, phase: 1.7 },
      { x: 6.2, y: 10.0, z: -14.0, w: 5.2, h: 22, phase: 3.1 },
    ],
    [],
  );

  const t = frame / Math.max(1, fps);

  return (
    <>
      <ambientLight color={cfg.ambientColor} intensity={cfg.ambientIntensity} />
      <hemisphereLight
        args={[cfg.hemiSky, cfg.hemiGround, cfg.hemiIntensity]}
      />
      <directionalLight
        position={cfg.keyPos}
        color={cfg.keyColor}
        intensity={cfg.keyIntensity}
      />
      <directionalLight
        position={cfg.rimPos}
        color={cfg.rimColor}
        intensity={cfg.rimIntensity}
      />
      <pointLight
        position={cfg.fillPos}
        color={cfg.fillColor}
        intensity={cfg.fillIntensity}
        distance={38}
        decay={2}
      />

      {volumetricShafts && (
        <group>
          {shaftData.map((s, idx) => {
            const pulse = 0.85 + 0.15 * Math.sin(t * 1.4 + s.phase);
            return (
              <mesh
                key={idx}
                position={[s.x, s.y, s.z]}
                rotation={[0, 0, cfg.shaftTiltZ]}
                renderOrder={6}
              >
                <planeGeometry args={[s.w, s.h]} />
                <meshBasicMaterial
                  color={cfg.shaftColor}
                  alphaMap={shaftAlphaMap}
                  transparent
                  opacity={cfg.shaftOpacity * 1.45 * pulse}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </>
  );
};
