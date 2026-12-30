import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {AbsoluteFill} from 'remotion';

export type CinemaLightingPresetV20 =
  | 'pixarGolden'
  | 'cyberNeonRain'
  | 'studioHeroRim'
  | 'alpineCrystal'
  | 'dramaticNoir'
  | 'sunsetMagicHour';

export interface CinemaLightingV20Props {
  preset?: CinemaLightingPresetV20;
  exposure?: number;
  fogDensity?: number;
  shadowBounds?: number;
  shadowMapSize?: 2048 | 4096;
}

interface PresetSpecV20 {
  bg: string;
  fogColor: string;
  fogDensity: number;
  exposure: number;
  envIntensity: number;
  ambientColor: string;
  ambientInt: number;
  hemiSky: string;
  hemiGround: string;
  hemiInt: number;
  keyPos: [number, number, number];
  keyColor: string;
  keyInt: number;
  fillPos: [number, number, number];
  fillColor: string;
  fillInt: number;
  rimPos: [number, number, number];
  rimColor: string;
  rimInt: number;
  accentRimPos?: [number, number, number];
  accentRimColor?: string;
  accentRimInt?: number;
}

const PRESETS_V20: Record<CinemaLightingPresetV20, PresetSpecV20> = {
  /** Warm Pixar golden afternoon: buttery sunlight key, cool azure shadow fill, peach rim glow */
  pixarGolden: {
    bg: '#f2b880',
    fogColor: '#f5cfa8',
    fogDensity: 0.0068,
    exposure: 1.08,
    envIntensity: 0.85,
    ambientColor: '#fde6c8',
    ambientInt: 0.22,
    hemiSky: '#a5c4f0',
    hemiGround: '#75503e',
    hemiInt: 0.78,
    keyPos: [26, 20, 18],
    keyColor: '#ffd498',
    keyInt: 2.65,
    fillPos: [-18, 12, 16],
    fillColor: '#93c5fd',
    fillInt: 0.52,
    rimPos: [-14, 14, -22],
    rimColor: '#fda4af',
    rimInt: 1.15,
  },
  /** Blade-Runner / Cyberpunk wet neon rain night: cyan key, magenta rim, electric reflection balance */
  cyberNeonRain: {
    bg: '#060916',
    fogColor: '#0c132b',
    fogDensity: 0.0115,
    exposure: 1.16,
    envIntensity: 0.58,
    ambientColor: '#1e1b4b',
    ambientInt: 0.28,
    hemiSky: '#38bdf8',
    hemiGround: '#2e1065',
    hemiInt: 0.58,
    keyPos: [14, 22, 16],
    keyColor: '#67e8f9',
    keyInt: 1.75,
    fillPos: [-18, 10, 14],
    fillColor: '#f472b6',
    fillInt: 0.95,
    rimPos: [0, 14, -20],
    rimColor: '#c084fc',
    rimInt: 1.45,
    accentRimPos: [16, 8, -12],
    accentRimColor: '#22d3ee',
    accentRimInt: 0.95,
  },
  /** Clean high-contrast Pixar hero showcase studio with crisp 3-point specular separation */
  studioHeroRim: {
    bg: '#101829',
    fogColor: '#141e33',
    fogDensity: 0.0045,
    exposure: 1.08,
    envIntensity: 0.95,
    ambientColor: '#dbeafe',
    ambientInt: 0.24,
    hemiSky: '#c7d2fe',
    hemiGround: '#334155',
    hemiInt: 0.72,
    keyPos: [16, 24, 20],
    keyColor: '#fff6e5',
    keyInt: 2.4,
    fillPos: [-18, 12, 16],
    fillColor: '#7dd3fc',
    fillInt: 0.65,
    rimPos: [-10, 16, -18],
    rimColor: '#fde047',
    rimInt: 1.35,
    accentRimPos: [14, 12, -16],
    accentRimColor: '#38bdf8',
    accentRimInt: 0.9,
  },
  /** Ultra-clear crisp alpine daylight with vibrant Pixar saturation and crisp shadow bounce */
  alpineCrystal: {
    bg: '#8ec5fc',
    fogColor: '#cce2f8',
    fogDensity: 0.0052,
    exposure: 1.05,
    envIntensity: 0.92,
    ambientColor: '#e0f2fe',
    ambientInt: 0.24,
    hemiSky: '#7dd3fc',
    hemiGround: '#526b5c',
    hemiInt: 0.82,
    keyPos: [24, 34, 22],
    keyColor: '#fff9eb',
    keyInt: 2.45,
    fillPos: [-20, 14, 16],
    fillColor: '#93c5fd',
    fillInt: 0.48,
    rimPos: [-16, 16, -24],
    rimColor: '#e0f2fe',
    rimInt: 0.85,
  },
  /** Moody dramatic noir / anime climax with strong top spotlight and warm ember edge rim */
  dramaticNoir: {
    bg: '#070a12',
    fogColor: '#0e1424',
    fogDensity: 0.012,
    exposure: 1.14,
    envIntensity: 0.42,
    ambientColor: '#1e293b',
    ambientInt: 0.2,
    hemiSky: '#475569',
    hemiGround: '#090d16',
    hemiInt: 0.42,
    keyPos: [6, 26, 12],
    keyColor: '#e2e8f0',
    keyInt: 2.2,
    fillPos: [-14, 8, 12],
    fillColor: '#38bdf8',
    fillInt: 0.35,
    rimPos: [0, 12, -16],
    rimColor: '#fb923c',
    rimInt: 1.55,
  },
  /** Rich pink-amber coastal magic hour sunset */
  sunsetMagicHour: {
    bg: '#ff9a76',
    fogColor: '#f7b997',
    fogDensity: 0.0062,
    exposure: 1.08,
    envIntensity: 0.88,
    ambientColor: '#ffedd5',
    ambientInt: 0.24,
    hemiSky: '#c4b5fd',
    hemiGround: '#7c4a3a',
    hemiInt: 0.78,
    keyPos: [0, 14, -28],
    keyColor: '#ffb366',
    keyInt: 2.5,
    fillPos: [16, 14, 22],
    fillColor: '#fde68a',
    fillInt: 0.85,
    rimPos: [-16, 14, -18],
    rimColor: '#f472b6',
    rimInt: 1.25,
  },
};

/**
 * Engine V20 Cinematic Lighting Rig:
 * - RoomEnvironment PMREM IBL for genuine physical specular & soft studio bounce on characters/props
 * - ACESFilmicToneMapping + 4096x4096 PCFSoftShadowMap
 * - 3-to-4-point Pixar Key / Cool Fill / Hero Rim Separation
 */
export const CinemaLightingV20: React.FC<CinemaLightingV20Props> = ({
  preset = 'pixarGolden',
  exposure,
  fogDensity,
  shadowBounds = 34,
  shadowMapSize = 4096,
}) => {
  const {gl, scene} = useThree();
  const spec = PRESETS_V20[preset];

  useLayoutEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure ?? spec.exposure;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;

    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    if ('environmentIntensity' in scene) {
      (scene as THREE.Scene & {environmentIntensity: number}).environmentIntensity = spec.envIntensity;
    }
    scene.fog = new THREE.FogExp2(spec.fogColor, fogDensity ?? spec.fogDensity);

    return () => {
      envRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, spec, exposure, fogDensity]);

  return (
    <>
      <ambientLight color={spec.ambientColor} intensity={spec.ambientInt} />
      <hemisphereLight args={[spec.hemiSky, spec.hemiGround, spec.hemiInt]} />

      {/* Main Key Light with 4096x4096 crisp soft shadows */}
      <directionalLight
        position={spec.keyPos}
        color={spec.keyColor}
        intensity={spec.keyInt}
        castShadow
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={1}
        shadow-camera-far={110}
        shadow-camera-left={-shadowBounds}
        shadow-camera-right={shadowBounds}
        shadow-camera-top={shadowBounds}
        shadow-camera-bottom={-shadowBounds}
        shadow-bias={-0.00035}
        shadow-normalBias={0.03}
      />

      {/* Cool / Contrasting Fill Light */}
      <directionalLight position={spec.fillPos} color={spec.fillColor} intensity={spec.fillInt} />

      {/* Pixar Silhouette Back-Rim Light */}
      <directionalLight position={spec.rimPos} color={spec.rimColor} intensity={spec.rimInt} />

      {spec.accentRimPos && spec.accentRimColor && spec.accentRimInt && (
        <directionalLight
          position={spec.accentRimPos}
          color={spec.accentRimColor}
          intensity={spec.accentRimInt}
        />
      )}
    </>
  );
};

/**
 * Engine V20 GLSL Fresnel-Faded Volumetric God Rays (Light Shafts):
 * Smooth view-dependent edge feathering + vertical fade + subtle animated light shimmer.
 * Zero hard cone edges, 100% deterministic for Remotion rendering!
 */
export const VolumetricGodRaysV20: React.FC<{
  frame: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  opacity?: number;
  radiusTop?: number;
  radiusBottom?: number;
  height?: number;
  count?: number;
}> = ({
  frame,
  position = [0, 12, -8],
  rotation = [0.22, 0, -0.35],
  color = '#ffe599',
  opacity = 0.24,
  radiusTop = 0.8,
  radiusBottom = 5.4,
  height = 24,
  count = 3,
}) => {
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: {value: new THREE.Color(color)},
        uOpacity: {value: opacity},
        uTime: {value: 0},
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          // Soft Fresnel edge fade so cone borders disappear completely!
          float edge = pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 2.1);
          // Smooth fade at top & bottom of shaft
          float vertFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
          // Subtle volumetric dust shimmer stripes
          float shimmer = 0.82 + 0.18 * sin(vUv.x * 18.0 + uTime * 0.9) * cos(vUv.y * 8.0 - uTime * 0.5);
          float alpha = edge * vertFade * shimmer * uOpacity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  }, [color, opacity]);

  useLayoutEffect(() => {
    mat.uniforms.uTime.value = frame / 60;
    mat.uniforms.uColor.value.set(color);
    mat.uniforms.uOpacity.value = opacity;
  }, [mat, frame, color, opacity]);

  return (
    <group position={position} rotation={rotation}>
      {Array.from({length: count}).map((_, idx) => {
        const offset = (idx - (count - 1) / 2) * 4.4;
        const tilt = (idx - (count - 1) / 2) * 0.08;
        return (
          <mesh
            key={idx}
            position={[offset, 0, -idx * 1.4]}
            rotation={[0, 0, tilt]}
            material={mat}
          >
            <cylinderGeometry args={[radiusTop, radiusBottom, height, 28, 1, true]} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Engine V20 Deterministic Floating Sunlit Dust Motes / Fireflies / Neon Embers
 */
export const FloatingMotesV20: React.FC<{
  frame: number;
  count?: number;
  color?: string;
  spreadX?: number;
  spreadY?: number;
  spreadZ?: number;
  center?: [number, number, number];
  size?: number;
}> = ({
  frame,
  count = 65,
  color = '#fef08a',
  spreadX = 18,
  spreadY = 12,
  spreadZ = 22,
  center = [0, 5, -4],
  size = 0.08,
}) => {
  const motes = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const h1 = Math.sin(i * 127.1 + 31.7) * 43758.5453;
      const h2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
      const h3 = Math.sin(i * 419.2 + 71.9) * 43758.5453;
      const r1 = h1 - Math.floor(h1);
      const r2 = h2 - Math.floor(h2);
      const r3 = h3 - Math.floor(h3);
      arr.push({
        x: (r1 - 0.5) * spreadX,
        y: (r2 - 0.5) * spreadY,
        z: (r3 - 0.5) * spreadZ,
        speedY: 0.008 + r1 * 0.015,
        freq: 0.025 + r2 * 0.035,
        phase: r3 * Math.PI * 2,
        scale: 0.6 + r1 * 0.9,
      });
    }
    return arr;
  }, [count, spreadX, spreadY, spreadZ]);

  return (
    <group position={center}>
      {motes.map((m, idx) => {
        const pulse = 0.5 + 0.5 * Math.sin(frame * m.freq + m.phase);
        const y = ((m.y + frame * m.speedY + spreadY * 0.5) % spreadY) - spreadY * 0.5;
        const x = m.x + Math.sin(frame * m.freq * 0.7 + m.phase) * 0.45;
        return (
          <mesh key={idx} position={[x, y, m.z]} scale={m.scale * (0.65 + pulse * 0.55)}>
            <sphereGeometry args={[size, 8, 8]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.35 + pulse * 0.55}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Engine V20 Subtle Optical Anamorphic Cinema Lens Overlay (Vignette + Delicate Horizontal Lens Flare Streak)
 */
export const CinemaLensV20Overlay: React.FC<{
  mood?: 'golden' | 'cyber' | 'studio' | 'crisp';
  flareIntensity?: number;
}> = ({mood = 'golden', flareIntensity = 0.28}) => {
  const flareColor =
    mood === 'cyber'
      ? 'rgba(56, 189, 248, 0.45)'
      : mood === 'studio'
        ? 'rgba(199, 210, 254, 0.32)'
        : mood === 'crisp'
          ? 'rgba(255, 255, 255, 0.25)'
          : 'rgba(253, 224, 71, 0.42)';

  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 30}}>
      {/* Soft optical vignette framing the 9:16 portrait */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 56%, rgba(4,8,18,0.34) 100%)',
        }}
      />
      {/* Delicate horizontal anamorphic lens flare streak near upper-third light source */}
      {flareIntensity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: '21%',
            left: '-10%',
            right: '-10%',
            height: 8,
            opacity: flareIntensity,
            background: `linear-gradient(90deg, transparent 0%, ${flareColor} 35%, rgba(255,255,255,0.85) 50%, ${flareColor} 65%, transparent 100%)`,
            filter: 'blur(7px)',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
