import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';

export type PhotorealSkyMoodV19 =
  | 'alpineCrispDay'
  | 'winterAlpineDay'
  | 'goldenHour'
  | 'overcastSoft'
  | 'cinematicNight';

export interface PhotorealSkyDomeV19Props {
  mood?: PhotorealSkyMoodV19;
  /** Cloud coverage 0..1 (default 0.54 for fluffy cumulus clouds in crisp blue sky) */
  cloudCoverage?: number;
  /** Cloud wind drift speed multiplier (default 1.0) */
  driftSpeed?: number;
  /** Radius of sky sphere (default 210) */
  radius?: number;
}

interface SkyPaletteV19 {
  zenith: string;
  midSky: string;
  horizon: string;
  cloudLit: string;
  cloudShadow: string;
  sunColor: string;
  sunDir: [number, number, number];
  defaultCoverage: number;
  starsOpacity: number;
}

const SKY_PALETTES_V19: Record<PhotorealSkyMoodV19, SkyPaletteV19> = {
  alpineCrispDay: {
    zenith: '#275ea3',
    midSky: '#5c95cf',
    horizon: '#cde0f2',
    cloudLit: '#ffffff',
    cloudShadow: '#86a2c2',
    sunColor: '#fffbeb',
    sunDir: [0.46, 0.56, -0.68],
    defaultCoverage: 0.52,
    starsOpacity: 0.0,
  },
  winterAlpineDay: {
    zenith: '#2c5c94',
    midSky: '#608fc2',
    horizon: '#d2e0ee',
    cloudLit: '#fdfeff',
    cloudShadow: '#889eb8',
    sunColor: '#ffffff',
    sunDir: [0.42, 0.52, -0.74],
    defaultCoverage: 0.58,
    starsOpacity: 0.0,
  },
  goldenHour: {
    zenith: '#2a4178',
    midSky: '#7d8ab8',
    horizon: '#f7c592',
    cloudLit: '#fff1d6',
    cloudShadow: '#9b7b8a',
    sunColor: '#ffe4a8',
    sunDir: [0.58, 0.24, -0.78],
    defaultCoverage: 0.48,
    starsOpacity: 0.0,
  },
  overcastSoft: {
    zenith: '#6d87a4',
    midSky: '#9bb0c7',
    horizon: '#d8e1ea',
    cloudLit: '#f3f6fa',
    cloudShadow: '#9ba8b8',
    sunColor: '#f8fafc',
    sunDir: [0.35, 0.62, -0.7],
    defaultCoverage: 0.72,
    starsOpacity: 0.0,
  },
  cinematicNight: {
    zenith: '#050b1c',
    midSky: '#0f1e3d',
    horizon: '#203761',
    cloudLit: '#46618c',
    cloudShadow: '#13203b',
    sunColor: '#dbeafe',
    sunDir: [-0.36, 0.58, -0.73],
    defaultCoverage: 0.42,
    starsOpacity: 0.85,
  },
};

/**
 * Engine V19 Photorealistic Procedural Volumetric FBM Cloud Sky Dome:
 * - True multi-octave GLSL FBM cumulus clouds with sunlit cream tops & cool steel-blue shadowed undersides
 * - Feathered wispy silhouettes & atmospheric Rayleigh/Mie sun scattering
 * - Zero blocky sphere-clusters, zero external textures, 100% deterministic frame-locked drift!
 */
export const PhotorealSkyDomeV19: React.FC<PhotorealSkyDomeV19Props> = ({
  mood = 'alpineCrispDay',
  cloudCoverage,
  driftSpeed = 1.0,
  radius = 210,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pal = SKY_PALETTES_V19[mood];
  const cov = cloudCoverage ?? pal.defaultCoverage;
  const timeSec = (frame / Math.max(1, fps)) * driftSpeed;

  const shaderMat = useMemo(() => {
    const sd = new THREE.Vector3(...pal.sunDir).normalize();
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uZenith: {value: new THREE.Color(pal.zenith)},
        uMidSky: {value: new THREE.Color(pal.midSky)},
        uHorizon: {value: new THREE.Color(pal.horizon)},
        uCloudLit: {value: new THREE.Color(pal.cloudLit)},
        uCloudShadow: {value: new THREE.Color(pal.cloudShadow)},
        uSunColor: {value: new THREE.Color(pal.sunColor)},
        uSunDir: {value: sd},
        uCoverage: {value: cov},
        uTime: {value: 0},
        uStars: {value: pal.starsOpacity},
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
        uniform vec3 uMidSky;
        uniform vec3 uHorizon;
        uniform vec3 uCloudLit;
        uniform vec3 uCloudShadow;
        uniform vec3 uSunColor;
        uniform vec3 uSunDir;
        uniform float uCoverage;
        uniform float uTime;
        uniform float uStars;
        varying vec3 vDir;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float valueNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.52;
          mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
          for (int i = 0; i < 6; i++) {
            v += a * valueNoise(p);
            p = rot * p * 2.04 + vec2(17.1, 31.7);
            a *= 0.50;
          }
          return v;
        }

        void main() {
          vec3 dir = normalize(vDir);
          float h = clamp(dir.y, 0.0, 1.0);

          // Rayleigh vertical sky gradient
          vec3 sky = mix(uHorizon, uMidSky, smoothstep(0.0, 0.28, h));
          sky = mix(sky, uZenith, smoothstep(0.24, 0.86, h));

          // Mie atmospheric sun scatter + bright crisp sun disk
          float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
          sky += uSunColor * pow(sunAmt, 10.0) * 0.26;
          sky += uSunColor * pow(sunAmt, 96.0) * 0.65;
          sky += uSunColor * smoothstep(0.9982, 0.9994, sunAmt) * 1.4;

          // Subtle night starfield when stars > 0
          if (uStars > 0.01 && h > 0.08) {
            vec2 starUv = floor(dir.xz / (h + 0.25) * 190.0);
            float st = hash21(starUv);
            float twinkle = step(0.994, st) * smoothstep(0.08, 0.35, h);
            sky += vec3(0.85, 0.92, 1.0) * twinkle * uStars * 0.95;
          }

          // Volumetric cumulus cloud plane projection (realistic perspective foreshortening toward horizon!)
          if (dir.y > 0.015) {
            vec2 uv = dir.xz / (dir.y + 0.16);
            vec2 wind = vec2(uTime * 0.018, uTime * 0.006);

            // Base fluffy cumulus field + wispy high-altitude detail layer
            float nMain = fbm(uv * 1.15 + wind);
            float nDetail = fbm(uv * 2.85 - wind * 0.6 + vec2(4.2, 8.7));
            float rawCloud = nMain * 0.72 + nDetail * 0.28;

            float thresh = 1.0 - uCoverage;
            float density = smoothstep(thresh - 0.04, thresh + 0.22, rawCloud);

            // Directional cloud self-shadowing: sample offset toward sun to darken cloud bottoms/backs!
            vec2 sunStep = normalize(uSunDir.xz + vec2(0.001)) * 0.12;
            float nSun = fbm((uv + sunStep) * 1.15 + wind) * 0.72 + nDetail * 0.28;
            float selfLit = clamp(0.58 + (rawCloud - nSun) * 3.4 + pow(sunAmt, 4.0) * 0.35, 0.0, 1.0);

            // Soft horizon aerial haze fade so clouds blend into distant mist cleanly
            float horizonFade = smoothstep(0.02, 0.16, dir.y);
            vec3 cloudCol = mix(uCloudShadow, uCloudLit, selfLit);
            // Crisp sunlit white cloud tops
            cloudCol += uSunColor * pow(sunAmt, 6.0) * (1.0 - density * 0.35) * 0.32;

            sky = mix(sky, cloudCol, density * horizonFade * 0.96);
          } else {
            // Clean below-horizon ground mist fill (prevents harsh horizon seam)
            sky = mix(uHorizon, uCloudShadow * 0.72, clamp(-dir.y * 2.4, 0.0, 1.0));
          }

          gl_FragColor = vec4(sky, 1.0);
        }
      `,
    });
  }, [
    pal.zenith,
    pal.midSky,
    pal.horizon,
    pal.cloudLit,
    pal.cloudShadow,
    pal.sunColor,
    pal.sunDir,
    pal.starsOpacity,
    cov,
  ]);

  shaderMat.uniforms.uTime.value = timeSec;

  return (
    <mesh material={shaderMat} frustumCulled={false}>
      <sphereGeometry args={[radius, 40, 28]} />
    </mesh>
  );
};
