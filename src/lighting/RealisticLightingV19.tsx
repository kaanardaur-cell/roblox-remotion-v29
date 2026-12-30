import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill} from 'remotion';

export type RealisticLightingPresetV19 =
  | 'alpineCrispDay'
  | 'winterAlpineDay'
  | 'goldenHour'
  | 'overcastSoft'
  | 'cinematicNight';

export interface RealisticLightingV19Props {
  preset?: RealisticLightingPresetV19;
  /** Optional custom exponential aerial perspective fog density */
  fogDensity?: number;
  /** Optional tone-mapping exposure override */
  exposure?: number;
  /** Shadow frustum half-extent (default 34 covers wide outdoor streets cleanly) */
  shadowBounds?: number;
  /** Sun shadow map resolution (default 4096 for crisp Roblox Future-Lighting shadows) */
  shadowMapSize?: 2048 | 4096;
}

interface LightingSpecV19 {
  fogColor: string;
  fogDensity: number;
  exposure: number;
  iblZenith: string;
  iblHorizon: string;
  iblGround: string;
  iblSunColor: string;
  iblSunPos: [number, number, number];
  envIntensity: number;
  ambientColor: string;
  ambientInt: number;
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

const PRESETS_V19: Record<RealisticLightingPresetV19, LightingSpecV19> = {
  /** Crisp high-clarity Roblox Future Lighting outdoor sunlight: warm white key + cool blue shadow fill */
  alpineCrispDay: {
    fogColor: '#c7ddf2',
    fogDensity: 0.0058,
    exposure: 1.04,
    iblZenith: '#3b73b5',
    iblHorizon: '#d7e8f7',
    iblGround: '#6c7a78',
    iblSunColor: '#fffbeb',
    iblSunPos: [22, 26, 18],
    envIntensity: 0.92,
    ambientColor: '#dbeafe',
    ambientInt: 0.22,
    hemiSky: '#9ec8f5',
    hemiGround: '#596b63',
    hemiInt: 0.78,
    keyPos: [24, 34, 22],
    keyColor: '#fff7e8',
    keyInt: 2.35,
    rimPos: [-18, 16, -22],
    rimColor: '#cfe6ff',
    rimInt: 0.65,
    fillPos: [-20, 12, 16],
    fillColor: '#9cc2ea',
    fillInt: 0.42,
  },
  /** Exact visual lighting twin of crisp alpine winter Roblox scenes: bright sunlit whites & cool slate-blue alcoves */
  winterAlpineDay: {
    fogColor: '#cfdceb',
    fogDensity: 0.0064,
    exposure: 1.06,
    iblZenith: '#3d6ea3',
    iblHorizon: '#dde8f2',
    iblGround: '#9aa8b8',
    iblSunColor: '#ffffff',
    iblSunPos: [20, 28, 22],
    envIntensity: 1.0,
    ambientColor: '#d8e6f5',
    ambientInt: 0.26,
    hemiSky: '#98bfe8',
    hemiGround: '#7a8a9e',
    hemiInt: 0.86,
    keyPos: [22, 32, 24],
    keyColor: '#fffdf7',
    keyInt: 2.25,
    rimPos: [-16, 18, -24],
    rimColor: '#dbeafe',
    rimInt: 0.58,
    fillPos: [-18, 10, 14],
    fillColor: '#8eb2d9',
    fillInt: 0.45,
  },
  /** Warm cinematic late-afternoon sunlight with long dramatic shadows & violet-blue shadow bounce */
  goldenHour: {
    fogColor: '#f3caa6',
    fogDensity: 0.0072,
    exposure: 1.08,
    iblZenith: '#4a558c',
    iblHorizon: '#f8c390',
    iblGround: '#5e4b45',
    iblSunColor: '#ffe099',
    iblSunPos: [26, 14, 16],
    envIntensity: 0.95,
    ambientColor: '#fce7d2',
    ambientInt: 0.22,
    hemiSky: '#a8b8e6',
    hemiGround: '#6e4e3f',
    hemiInt: 0.72,
    keyPos: [28, 18, 18],
    keyColor: '#ffd194',
    keyInt: 2.55,
    rimPos: [-22, 12, -18],
    rimColor: '#f9a8d4',
    rimInt: 0.82,
    fillPos: [-16, 10, 18],
    fillColor: '#93b4e8',
    fillInt: 0.48,
  },
  /** Soft diffused realistic overcast daylight (film-grade soft shadows, crisp architectural clarity) */
  overcastSoft: {
    fogColor: '#cbd5e1',
    fogDensity: 0.0075,
    exposure: 1.05,
    iblZenith: '#7e97b3',
    iblHorizon: '#dde5ee',
    iblGround: '#6b7280',
    iblSunColor: '#f8fafc',
    iblSunPos: [14, 30, 16],
    envIntensity: 1.05,
    ambientColor: '#e2e8f0',
    ambientInt: 0.34,
    hemiSky: '#cbd9e8',
    hemiGround: '#64748b',
    hemiInt: 0.95,
    keyPos: [16, 36, 18],
    keyColor: '#f8fafc',
    keyInt: 1.55,
    rimPos: [-16, 18, -16],
    rimColor: '#e2e8f0',
    rimInt: 0.45,
    fillPos: [-16, 12, 16],
    fillColor: '#bfdbfe',
    fillInt: 0.42,
  },
  /** Atmospheric twilight/night with deep moonlight sky fill & warm urban reflection contrast */
  cinematicNight: {
    fogColor: '#121c33',
    fogDensity: 0.0095,
    exposure: 1.12,
    iblZenith: '#0a1126',
    iblHorizon: '#1f3154',
    iblGround: '#0f172a',
    iblSunColor: '#93c5fd',
    iblSunPos: [-18, 24, 16],
    envIntensity: 0.75,
    ambientColor: '#1e3a5f',
    ambientInt: 0.28,
    hemiSky: '#4f76ad',
    hemiGround: '#111827',
    hemiInt: 0.62,
    keyPos: [-18, 28, 18],
    keyColor: '#9ec5ff',
    keyInt: 1.35,
    rimPos: [18, 14, -18],
    rimColor: '#fbbf24',
    rimInt: 0.85,
    fillPos: [14, 8, 16],
    fillColor: '#38bdf8',
    fillInt: 0.35,
  },
};

/**
 * High-Detail Procedural Gradient HDRI Environment Map (PMREM IBL):
 * Generates a real smooth sky-to-horizon-to-ground gradient sphere + intense sun specular hotspot
 * + soft cloud bounce cards so metallic cars, glossy glass windows, and Roblox skins reflect realistic sky depth!
 */
const RealisticEnvironmentIBLV19: React.FC<{spec: LightingSpecV19}> = ({spec}) => {
  const {gl, scene} = useThree();

  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();

    // Smooth vertical sky-horizon-ground gradient dome inside PMREM probe
    const domeMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uZenith: {value: new THREE.Color(spec.iblZenith)},
        uHorizon: {value: new THREE.Color(spec.iblHorizon)},
        uGround: {value: new THREE.Color(spec.iblGround)},
      },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uGround;
        varying vec3 vDir;
        void main() {
          float y = vDir.y;
          vec3 col = y >= 0.0
            ? mix(uHorizon, uZenith, pow(clamp(y, 0.0, 1.0), 0.62))
            : mix(uHorizon, uGround, pow(clamp(-y, 0.0, 1.0), 0.55));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), domeMat);
    envScene.add(dome);

    // Bright specular sun disk for crisp reflections on car paint, windshields & window glass
    const sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(5.5, 16, 12),
      new THREE.MeshBasicMaterial({color: spec.iblSunColor}),
    );
    sunDisc.position.set(...spec.iblSunPos);
    envScene.add(sunDisc);

    // Overhead soft cloud bounce panels for realistic specular breakup on curved surfaces
    const cloudBounceMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      side: THREE.DoubleSide,
    });
    const bouncePanels: Array<[number, number, number, number, number]> = [
      [-16, 22, 12, 16, 8],
      [8, 26, -18, 18, 9],
      [-10, 18, -20, 14, 7],
    ];
    for (const [bx, by, bz, bw, bh] of bouncePanels) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), cloudBounceMat);
      m.position.set(bx, by, bz);
      m.lookAt(0, 0, 0);
      envScene.add(m);
    }

    const rt = pmrem.fromScene(envScene, 0.035);
    const prevEnv = scene.environment;
    const prevEnvInt = scene.environmentIntensity;
    scene.environment = rt.texture;
    scene.environmentIntensity = spec.envIntensity;

    return () => {
      scene.environment = prevEnv;
      scene.environmentIntensity = prevEnvInt;
      domeMat.dispose();
      cloudBounceMat.dispose();
      rt.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, spec]);

  return null;
};

/**
 * Engine V19 Photorealistic Roblox Future-Lighting Rig:
 * - ACES Filmic Tone Mapping + PCFSoftShadowMap (4096x4096 crisp feathered shadows)
 * - True warm-sun vs. cool-sky shadow contrast (matching high-end Roblox Studio Future Lighting!)
 * - Gradient Sky/Cloud/Sun PMREM IBL reflections on windows, cars, metal & characters
 * - Exponential aerial perspective fog (`fogExp2`) so distant mountains & pines blend naturally into the sky!
 */
export const RealisticLightingV19: React.FC<RealisticLightingV19Props> = ({
  preset = 'alpineCrispDay',
  fogDensity,
  exposure,
  shadowBounds = 34,
  shadowMapSize = 4096,
}) => {
  const {gl} = useThree();
  const spec = PRESETS_V19[preset];
  const targetExposure = exposure ?? spec.exposure;
  const targetFogDensity = fogDensity ?? spec.fogDensity;

  useLayoutEffect(() => {
    const prevTM = gl.toneMapping;
    const prevExp = gl.toneMappingExposure;
    const prevShadowEnabled = gl.shadowMap.enabled;
    const prevShadowType = gl.shadowMap.type;

    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = targetExposure;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;

    return () => {
      gl.toneMapping = prevTM;
      gl.toneMappingExposure = prevExp;
      gl.shadowMap.enabled = prevShadowEnabled;
      gl.shadowMap.type = prevShadowType;
    };
  }, [gl, targetExposure]);

  return (
    <>
      <fogExp2 attach="fog" args={[spec.fogColor, targetFogDensity]} />
      <RealisticEnvironmentIBLV19 spec={spec} />

      <ambientLight intensity={spec.ambientInt} color={spec.ambientColor} />
      <hemisphereLight args={[spec.hemiSky, spec.hemiGround, spec.hemiInt]} />

      {/* Primary High-Resolution Sun Key Light */}
      <directionalLight
        position={spec.keyPos}
        intensity={spec.keyInt}
        color={spec.keyColor}
        castShadow
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-radius={3.0}
        shadow-bias={-0.00035}
        shadow-normalBias={0.032}
        shadow-camera-left={-shadowBounds}
        shadow-camera-right={shadowBounds}
        shadow-camera-top={shadowBounds}
        shadow-camera-bottom={-shadowBounds}
        shadow-camera-near={2}
        shadow-camera-far={120}
      />

      {/* Cool Sky Fill Light (illuminates shadow sides & architectural alcoves naturally) */}
      <directionalLight position={spec.fillPos} intensity={spec.fillInt} color={spec.fillColor} />

      {/* Back Atmospheric Silhouette Rim Light */}
      <directionalLight position={spec.rimPos} intensity={spec.rimInt} color={spec.rimColor} />
    </>
  );
};

/**
 * Engine V19 Subtle Cinema Lens Polish Overlay (2D screen-space atmospheric bloom + natural micro-vignette).
 * Keeps scenes ultra-crisp like high-end Roblox Studio / Blender without muddying colors!
 */
export const CinemaLensV19Overlay: React.FC<{
  mood?: RealisticLightingPresetV19;
  sunBloom?: number;
  vignette?: number;
}> = ({mood = 'alpineCrispDay', sunBloom = 0.14, vignette = 0.16}) => {
  const bloomColor =
    mood === 'goldenHour'
      ? `rgba(255, 214, 153, ${sunBloom})`
      : mood === 'cinematicNight'
        ? `rgba(96, 165, 250, ${sunBloom * 0.7})`
        : `rgba(255, 252, 240, ${sunBloom})`;

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* Subtle upper-right natural atmospheric sun bloom */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 78% 12%, ${bloomColor} 0%, rgba(255,255,255,0) 48%)`,
          mixBlendMode: 'screen',
        }}
      />
      {/* Delicate edge framing vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 64%, rgba(10,18,32,${vignette}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};
