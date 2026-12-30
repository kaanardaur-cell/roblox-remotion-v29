import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

/**
 * Engine V20 — Next-Gen Deterministic 3D & 2D Cinema VFX Library
 * Zero Math.random(), 100% deterministic for 60fps Remotion rendering!
 */

/**
 * 1. Multi-Layered Swirling GLSL Energy Aura (Anime Power-Up / Aura Gain / Boss Climax!)
 */
export const EnergyAuraV20: React.FC<{
  frame: number;
  position?: [number, number, number];
  color?: string;
  secondaryColor?: string;
  scale?: number;
  intensity?: number;
}> = ({
  frame,
  position = [0, 0, 0],
  color = '#38bdf8',
  secondaryColor = '#facc15',
  scale = 1,
  intensity = 1,
}) => {
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: {value: 0},
        uColorA: {value: new THREE.Color(color)},
        uColorB: {value: new THREE.Color(secondaryColor)},
        uIntensity: {value: intensity},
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
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform float uIntensity;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          // Swirling upward flame streaks
          float angle = vUv.x * 6.28318;
          float streak1 = sin(angle * 7.0 + vUv.y * 8.0 - uTime * 9.0) * 0.5 + 0.5;
          float streak2 = sin(angle * 13.0 - vUv.y * 12.0 - uTime * 14.0) * 0.5 + 0.5;
          float flame = pow(streak1 * 0.65 + streak2 * 0.35, 1.6);
          float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 1.35);
          float vFade = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
          vec3 col = mix(uColorA, uColorB, flame * 0.65);
          float alpha = clamp((rim * 0.75 + flame * 0.55) * vFade * uIntensity, 0.0, 0.92);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  }, [color, secondaryColor, intensity]);

  useLayoutEffect(() => {
    mat.uniforms.uTime.value = frame / 60;
    mat.uniforms.uColorA.value.set(color);
    mat.uniforms.uColorB.value.set(secondaryColor);
    mat.uniforms.uIntensity.value = intensity;
  }, [mat, frame, color, secondaryColor, intensity]);

  const t = frame / 60;
  const ringPulse = 1 + Math.sin(t * 14) * 0.12;

  return (
    <group position={position} scale={scale}>
      {/* Outer plasma energy column */}
      <mesh position={[0, 2.35, 0]} material={mat}>
        <cylinderGeometry args={[1.65, 1.15, 4.9, 32, 1, true]} />
      </mesh>
      {/* Inner hot core sheath */}
      <mesh position={[0, 2.1, 0]} rotation={[0, t * 2.2, 0]} material={mat}>
        <cylinderGeometry args={[1.05, 0.85, 4.2, 24, 1, true]} />
      </mesh>
      {/* Glowing ground halo ring */}
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[ringPulse, ringPulse, 1]}>
        <ringGeometry args={[1.15, 2.05, 40]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.62 * intensity}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Rising orbiting spark orbs */}
      {Array.from({length: 14}).map((_, i) => {
        const ang = (i / 14) * Math.PI * 2 + t * (2.8 + (i % 3) * 0.6);
        const h = ((t * (2.6 + (i % 4) * 0.45) + i * 0.37) % 4.6) + 0.25;
        const rad = 1.2 + Math.sin(h * 1.5 + i) * 0.35;
        return (
          <mesh key={i} position={[Math.cos(ang) * rad, h, Math.sin(ang) * rad]}>
            <sphereGeometry args={[0.075, 8, 8]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? secondaryColor : '#ffffff'}
              transparent
              opacity={0.85 * intensity}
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
 * 2. Expanding Fresnel Energy Shockwave Dome + Ground Ring (Bass Drops / Superhero Landings!)
 */
export const ShockwaveDomeV20: React.FC<{
  frame: number;
  triggerFrame: number;
  durationFrames?: number;
  position?: [number, number, number];
  color?: string;
  maxRadius?: number;
}> = ({
  frame,
  triggerFrame,
  durationFrames = 26,
  position = [0, 0.2, 0],
  color = '#38bdf8',
  maxRadius = 11,
}) => {
  const elapsed = frame - triggerFrame;
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: {value: new THREE.Color(color)},
        uOpacity: {value: 0},
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.6);
          gl_FragColor = vec4(uColor, rim * uOpacity);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  }, [color]);

  const p = Math.min(1, Math.max(0, elapsed / Math.max(1, durationFrames)));
  const ease = 1 - Math.pow(1 - p, 3);
  const opacity = elapsed >= 0 && elapsed <= durationFrames ? Math.pow(1 - p, 1.4) * 0.95 : 0;

  useLayoutEffect(() => {
    mat.uniforms.uColor.value.set(color);
    mat.uniforms.uOpacity.value = opacity;
  }, [mat, color, opacity]);

  if (elapsed < 0 || elapsed > durationFrames) return null;

  const rad = 0.6 + ease * maxRadius;
  return (
    <group position={position}>
      <mesh scale={rad} material={mat}>
        <sphereGeometry args={[1, 28, 20]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={rad * 1.15}>
        <ringGeometry args={[0.84, 1.0, 42]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity * 0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

/**
 * 3. Deterministic 3D Ballistic Particle Burst (Sparks / Embers / Stars / Confetti)
 */
export const ParticleBurstV20: React.FC<{
  frame: number;
  triggerFrame: number;
  position?: [number, number, number];
  count?: number;
  colors?: string[];
  speed?: number;
  gravity?: number;
  durationFrames?: number;
}> = ({
  frame,
  triggerFrame,
  position = [0, 2.5, 0],
  count = 48,
  colors = ['#fef08a', '#38bdf8', '#f472b6', '#4ade80', '#ffffff'],
  speed = 9.5,
  gravity = 14,
  durationFrames = 75,
}) => {
  const elapsed = frame - triggerFrame;
  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const h1 = Math.sin(i * 127.1 + 19.3) * 43758.5453;
      const h2 = Math.sin(i * 269.5 + 81.7) * 43758.5453;
      const h3 = Math.sin(i * 419.2 + 43.1) * 43758.5453;
      const r1 = h1 - Math.floor(h1);
      const r2 = h2 - Math.floor(h2);
      const r3 = h3 - Math.floor(h3);
      const theta = r1 * Math.PI * 2;
      const phi = 0.25 + r2 * 1.15;
      const spd = speed * (0.45 + r3 * 0.85);
      arr.push({
        vx: Math.cos(theta) * Math.sin(phi) * spd,
        vy: Math.cos(phi) * spd + speed * 0.4,
        vz: Math.sin(theta) * Math.sin(phi) * spd,
        spin: (r1 - 0.5) * 14,
        size: 0.045 + r2 * 0.065,
        color: colors[i % colors.length],
      });
    }
    return arr;
  }, [count, speed, colors]);

  if (elapsed < 0 || elapsed > durationFrames) return null;
  const t = elapsed / 60;
  const fade = Math.max(0, 1 - Math.pow(elapsed / durationFrames, 2));

  return (
    <group position={position}>
      {particles.map((pt, idx) => {
        // Exponential air drag + ballistic gravity
        const drag = (1 - Math.exp(-2.2 * t)) / 2.2;
        const x = pt.vx * drag;
        const y = Math.max(-position[1] + 0.08, pt.vy * drag - 0.5 * gravity * t * t);
        const z = pt.vz * drag;
        return (
          <mesh key={idx} position={[x, y, z]} rotation={[t * pt.spin, t * pt.spin * 0.7, 0]}>
            <octahedronGeometry args={[pt.size * (0.4 + 0.6 * fade), 0]} />
            <meshBasicMaterial
              color={pt.color}
              transparent
              opacity={fade}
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
 * 4. Deterministic 3D Slanting Cinematic Rain + Ground Puddle Ripples
 */
export const CinematicRainV20: React.FC<{
  frame: number;
  count?: number;
  color?: string;
  spreadX?: number;
  spreadZ?: number;
}> = ({frame, count = 140, color = '#bae6fd', spreadX = 24, spreadZ = 28}) => {
  const drops = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const h1 = Math.sin(i * 127.1 + 7.7) * 43758.5453;
      const h2 = Math.sin(i * 269.5 + 55.1) * 43758.5453;
      const h3 = Math.sin(i * 419.2 + 99.3) * 43758.5453;
      const r1 = h1 - Math.floor(h1);
      const r2 = h2 - Math.floor(h2);
      const r3 = h3 - Math.floor(h3);
      arr.push({
        x: (r1 - 0.5) * spreadX,
        y0: r2 * 18,
        z: (r3 - 0.5) * spreadZ - 4,
        speed: 0.42 + r1 * 0.25,
        len: 0.55 + r2 * 0.45,
      });
    }
    return arr;
  }, [count, spreadX, spreadZ]);

  const ripples = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 22; i++) {
      const h1 = Math.sin(i * 311.7 + 13.1) * 43758.5453;
      const h2 = Math.sin(i * 173.3 + 47.9) * 43758.5453;
      arr.push({
        x: (h1 - Math.floor(h1) - 0.5) * 14,
        z: (h2 - Math.floor(h2) - 0.5) * 18 - 2,
        offset: (i * 7) % 36,
      });
    }
    return arr;
  }, []);

  return (
    <group>
      {drops.map((d, idx) => {
        const y = (((d.y0 - frame * d.speed) % 18) + 18) % 18;
        return (
          <mesh key={idx} position={[d.x, y, d.z]} rotation={[0, 0, -0.09]}>
            <cylinderGeometry args={[0.012, 0.012, d.len, 4]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.34}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        );
      })}
      {ripples.map((rp, idx) => {
        const cycle = ((frame + rp.offset) % 36) / 36;
        const rad = 0.08 + cycle * 0.55;
        return (
          <mesh key={idx} position={[rp.x, 0.04, rp.z]} rotation={[-Math.PI / 2, 0, 0]} scale={rad}>
            <ringGeometry args={[0.82, 1.0, 20]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={(1 - cycle) * 0.35}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * 5. Authentic 2-3 Frame Sakuga Anime Impact Frame Overlay (High-Contrast B&W / Inverted Punch!)
 */
export const AnimeImpactFrameV20: React.FC<{
  triggerFrames: number[];
  durationFrames?: number;
}> = ({triggerFrames, durationFrames = 3}) => {
  const frame = useCurrentFrame();
  let local = -1;
  for (const tf of triggerFrames) {
    const d = frame - tf;
    if (d >= 0 && d < durationFrames) {
      local = d;
      break;
    }
  }
  if (local < 0) return null;

  const isInvert = local === 0;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        zIndex: 75,
        backdropFilter: isInvert
          ? 'invert(1) contrast(3.2) grayscale(1)'
          : 'contrast(2.6) grayscale(1) brightness(1.25)',
        background:
          'repeating-conic-gradient(from 0deg at 50% 50%, rgba(0,0,0,0.45) 0deg 4deg, transparent 4deg 14deg)',
        opacity: local === durationFrames - 1 ? 0.55 : 0.92,
      }}
    />
  );
};
