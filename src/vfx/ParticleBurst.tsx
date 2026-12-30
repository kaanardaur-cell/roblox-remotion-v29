import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';

export type ParticlePreset = 'confetti' | 'sparks' | 'dustCloud' | 'sweatDrops' | 'cashBills';

export interface ParticleBurstProps {
  preset: ParticlePreset;
  triggerFrame: number;
  durationFrames?: number;
  position: [number, number, number];
  count?: number;
  spread?: number;
  seed?: number;
}

function hash01(seed: number): number {
  let n = (seed * 374761393 + 668265263) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

const PRESET_CONFIG: Record<
  ParticlePreset,
  {
    colors: string[];
    geometry: 'box' | 'sphere' | 'bill';
    gravity: number;
    drag: number;
    baseScale: [number, number, number];
    upBoost: number;
    emissive?: string;
  }
> = {
  confetti: {
    colors: ['#ef4444', '#facc15', '#3b82f6', '#22c55e', '#ec4899', '#a855f7'],
    geometry: 'bill',
    gravity: -9.5,
    drag: 0.92,
    baseScale: [0.38, 0.04, 0.24],
    upBoost: 11.0,
  },
  sparks: {
    colors: ['#fef08a', '#facc15', '#fb923c', '#ffffff'],
    geometry: 'box',
    gravity: -16.0,
    drag: 0.97,
    baseScale: [0.22, 0.22, 0.22],
    upBoost: 9.5,
    emissive: '#f59e0b',
  },
  dustCloud: {
    colors: ['#e2e8f0', '#cbd5e1', '#94a3b8'],
    geometry: 'sphere',
    gravity: 1.4,
    drag: 0.88,
    baseScale: [0.65, 0.55, 0.65],
    upBoost: 2.2,
  },
  sweatDrops: {
    colors: ['#38bdf8', '#7dd3fc', '#e0f2fe'],
    geometry: 'sphere',
    gravity: -14.0,
    drag: 0.96,
    baseScale: [0.18, 0.28, 0.18],
    upBoost: 6.5,
  },
  cashBills: {
    colors: ['#22c55e', '#16a34a', '#4ade80'],
    geometry: 'bill',
    gravity: -6.0,
    drag: 0.9,
    baseScale: [0.58, 0.03, 0.28],
    upBoost: 9.5,
  },
};

/**
 * Deterministic 3D InstancedMesh particle burst driven purely by Remotion frame (zero flicker).
 */
export const ParticleBurst: React.FC<ParticleBurstProps> = ({
  preset,
  triggerFrame,
  durationFrames = 65,
  position,
  count = 36,
  spread = 9.0,
  seed = 101,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const cfg = PRESET_CONFIG[preset];

  const particles = useMemo(() => {
    return Array.from({length: count}, (_, i) => {
      const a = hash01(seed + i * 13) * Math.PI * 2;
      const spd = (0.35 + hash01(seed + i * 29) * 0.65) * spread;
      const up = (0.45 + hash01(seed + i * 47) * 0.75) * cfg.upBoost;
      const spin = (hash01(seed + i * 71) - 0.5) * 12;
      const size = 0.65 + hash01(seed + i * 89) * 0.7;
      const color = new THREE.Color(cfg.colors[i % cfg.colors.length]);
      return {vx: Math.cos(a) * spd, vy: up, vz: Math.sin(a) * spd, spin, size, color};
    });
  }, [count, spread, seed, cfg.upBoost, cfg.colors]);

  const elapsed = frame - triggerFrame;
  const visible = elapsed >= 0 && elapsed < durationFrames;

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || !visible) return;
    const t = elapsed / fps;
    const life = Math.max(0, 1 - elapsed / durationFrames);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const damp = (1 - Math.exp(-t * (1.2 - cfg.drag) * 18)) / Math.max(0.05, (1.2 - cfg.drag) * 18);
      const px = p.vx * damp;
      const py = p.vy * damp + 0.5 * cfg.gravity * t * t;
      const pz = p.vz * damp;

      dummy.position.set(px, py, pz);
      dummy.rotation.set(t * p.spin, t * p.spin * 0.7, t * p.spin * 1.3);
      const s = p.size * (preset === 'dustCloud' ? 0.6 + (1 - life) * 1.4 : Math.max(0.05, life));
      dummy.scale.set(cfg.baseScale[0] * s, cfg.baseScale[1] * s, cfg.baseScale[2] * s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, p.color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [visible, elapsed, fps, durationFrames, particles, cfg, preset]);

  if (!visible) {
    return null;
  }

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} position={position} castShadow>
      {cfg.geometry === 'sphere' ? (
        <sphereGeometry args={[0.5, 10, 10]} />
      ) : (
        <boxGeometry args={[1, 1, 1]} />
      )}
      <meshStandardMaterial
        roughness={0.5}
        emissive={cfg.emissive ?? '#000000'}
        emissiveIntensity={cfg.emissive ? 0.85 : 0}
      />
    </instancedMesh>
  );
};
