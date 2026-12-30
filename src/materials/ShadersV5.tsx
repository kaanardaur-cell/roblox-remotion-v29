import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';

/* ========================================================================== *
 * 1. Procedural Roblox Plastic Stud Texture                                  *
 * ========================================================================== */
const studTexCache = new Map<string, THREE.CanvasTexture>();

export function useRobloxStudTexture(
  baseColor = '#334155',
  repeatX = 16,
  repeatY = 16,
): THREE.CanvasTexture {
  return useMemo(() => {
    const key = `${baseColor}|${repeatX}|${repeatY}`;
    const existing = studTexCache.get(key);
    if (existing) return existing;

    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, size, size);

    // Subtle tile seam
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, size - 3, size - 3);

    // 2x2 raised circular Roblox studs with specular highlight + drop shadow
    const positions = [
      [32, 32],
      [96, 32],
      [32, 96],
      [96, 96],
    ];
    for (const [cx, cy] of positions) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.arc(cx + 3, cy + 4, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 16, Math.PI * 0.9, Math.PI * 1.85);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 0.85);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    studTexCache.set(key, tex);
    return tex;
  }, [baseColor, repeatX, repeatY]);
}

/* ========================================================================== *
 * 2. Procedural Illuminated Building Window Grid Texture                     *
 * ========================================================================== */
const winTexCache = new Map<string, THREE.CanvasTexture>();

export function useBuildingWindowTexture(
  wallColor = '#1e1b4b',
  litColorA = '#22d3ee',
  litColorB = '#f472b6',
): THREE.CanvasTexture {
  return useMemo(() => {
    const key = `${wallColor}|${litColorA}|${litColorB}`;
    const cached = winTexCache.get(key);
    if (cached) return cached;

    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = wallColor;
    ctx.fillRect(0, 0, 256, 512);

    const cols = 4;
    const rows = 9;
    const padX = 16;
    const padY = 16;
    const cellW = (256 - padX * (cols + 1)) / cols;
    const cellH = (512 - padY * (rows + 1)) / rows;

    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const seed = Math.sin(r * 19.1 + col * 37.7) * 43758.5453;
        const frac = seed - Math.floor(seed);
        const x = padX + col * (cellW + padX);
        const y = padY + r * (cellH + padY);
        if (frac > 0.35) {
          ctx.fillStyle = frac > 0.68 ? litColorA : litColorB;
        } else {
          ctx.fillStyle = '#090d16';
        }
        ctx.fillRect(x, y, cellW, cellH);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    winTexCache.set(key, tex);
    return tex;
  }, [wallColor, litColorA, litColorB]);
}

/* ========================================================================== *
 * 3. Procedural Crisp Glowing Sign / Plaque Texture                          *
 * ========================================================================== */
const signTexCache = new Map<string, THREE.CanvasTexture>();

export function useNeonSignTexture(
  text: string,
  bgColor = '#090d16',
  borderColor = '#22d3ee',
  textColor = '#ffffff',
): THREE.CanvasTexture {
  return useMemo(() => {
    const key = `${text}|${bgColor}|${borderColor}|${textColor}`;
    const cached = signTexCache.get(key);
    if (cached) return cached;

    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 512, 160);

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 12;
    ctx.strokeRect(10, 10, 492, 140);

    ctx.fillStyle = textColor;
    ctx.font = '900 66px Impact, "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = borderColor;
    ctx.shadowBlur = 18;
    ctx.fillText(text, 256, 84);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    signTexCache.set(key, tex);
    return tex;
  }, [text, bgColor, borderColor, textColor]);
}

/* ========================================================================== *
 * 4. GLSL EnergyAuraShaderMaterial — Rising FBM Fresnel Plasma Flame         *
 * ========================================================================== */
export interface EnergyAuraShaderProps {
  colorInner?: string;
  colorOuter?: string;
  intensity?: number;
}

const AURA_VERT = /* glsl */ `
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
`;

const AURA_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorInner;
  uniform vec3 uColorOuter;
  uniform float uIntensity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 1.6);
    vec2 uv = vec2(vUv.x * 5.0, vUv.y * 3.5 - uTime * 2.8);
    float n = fbm(uv);
    float flameMask = smoothstep(0.28, 0.82, n + (1.0 - vUv.y) * 0.45);
    float topFade = smoothstep(1.0, 0.55, vUv.y);
    float bottomFade = smoothstep(0.0, 0.12, vUv.y);
    float alpha = clamp((flameMask * 0.65 + fresnel * 0.55) * topFade * bottomFade * uIntensity, 0.0, 0.92);
    vec3 col = mix(uColorOuter, uColorInner, clamp(n + fresnel * 0.5, 0.0, 1.0));
    gl_FragColor = vec4(col, alpha);
  }
`;

export const EnergyAuraShaderMaterial: React.FC<EnergyAuraShaderProps> = ({
  colorInner = '#fef08a',
  colorOuter = '#f59e0b',
  intensity = 1.0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: AURA_VERT,
        fragmentShader: AURA_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: {value: 0},
          uColorInner: {value: new THREE.Color(colorInner)},
          uColorOuter: {value: new THREE.Color(colorOuter)},
          uIntensity: {value: intensity},
        },
      }),
    [colorInner, colorOuter, intensity],
  );

  mat.uniforms.uTime.value = frame / fps;
  mat.uniforms.uIntensity.value = intensity;

  return <primitive object={mat} attach="material" />;
};

/* ========================================================================== *
 * 5. GLSL MoltenLavaShaderMaterial — Flowing Magma Crust & Glowing Cracks    *
 * ========================================================================== */
const LAVA_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LAVA_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = vUv * 12.0;
    float q = fbm(p + vec2(uTime * 0.25, -uTime * 0.18));
    float r = fbm(p + vec2(q * 2.2 - uTime * 0.2, q * 1.8));
    vec3 darkCrust = vec3(0.14, 0.05, 0.04);
    vec3 orangeLava = vec3(0.95, 0.32, 0.04);
    vec3 yellowCore = vec3(1.0, 0.88, 0.28);
    vec3 col = mix(darkCrust, orangeLava, smoothstep(0.32, 0.62, r));
    col = mix(col, yellowCore, smoothstep(0.66, 0.84, r));
    gl_FragColor = vec4(col, 1.0);
  }
`;

export const MoltenLavaShaderMaterial: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: LAVA_VERT,
        fragmentShader: LAVA_FRAG,
        uniforms: {uTime: {value: 0}},
      }),
    [],
  );

  mat.uniforms.uTime.value = frame / fps;
  return <primitive object={mat} attach="material" />;
};

/* ========================================================================== *
 * 6. GLSL PortalSwirlShaderMaterial — Hypnotic Spiral Dimensional Vortex     *
 * ========================================================================== */
const PORTAL_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorInner;
  uniform vec3 uColorOuter;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;
    float angle = atan(p.y, p.x);
    float swirl = sin(angle * 5.0 - r * 10.0 + uTime * 5.5) * 0.5 + 0.5;
    float rings = sin(r * 16.0 - uTime * 6.0) * 0.5 + 0.5;
    float core = smoothstep(0.12, 0.85, r);
    vec3 col = mix(vec3(0.03, 0.05, 0.12), uColorInner, swirl * 0.75 + rings * 0.25);
    col = mix(col, uColorOuter, smoothstep(0.55, 0.98, r));
    col += vec3(1.0) * smoothstep(0.86, 0.98, r) * 0.5;
    float alpha = clamp(0.88 * (1.0 - smoothstep(0.94, 1.0, r)) + core * 0.1, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

export interface PortalSwirlShaderProps {
  colorInner?: string;
  colorOuter?: string;
}

export const PortalSwirlShaderMaterial: React.FC<PortalSwirlShaderProps> = ({
  colorInner = '#38bdf8',
  colorOuter = '#a855f7',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: LAVA_VERT,
        fragmentShader: PORTAL_FRAG,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: {value: 0},
          uColorInner: {value: new THREE.Color(colorInner)},
          uColorOuter: {value: new THREE.Color(colorOuter)},
        },
      }),
    [colorInner, colorOuter],
  );

  mat.uniforms.uTime.value = frame / fps;
  return <primitive object={mat} attach="material" />;
};
