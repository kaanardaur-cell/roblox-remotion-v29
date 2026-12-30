import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {clamp01, easeOutCubic} from '../animation/poses';
import {EnergyAuraShaderMaterial, PortalSwirlShaderMaterial} from '../materials/ShadersV5';

/** Deterministic seeded PRNG [0, 1) */
function hash01(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/* ========================================================================== *
 * 1. AuraFlame3D — Layered rising energy aura shells + floating debris       *
 * ========================================================================== */
export type AuraMode = 'saiyan' | 'dark' | 'angelic' | 'toxic';

const AURA_PALETTES: Record<AuraMode, {inner: string; outer: string; rock: string}> = {
  saiyan: {inner: '#fef08a', outer: '#f59e0b', rock: '#94a3b8'},
  dark: {inner: '#c084fc', outer: '#581c87', rock: '#1e1b4b'},
  angelic: {inner: '#ffffff', outer: '#38bdf8', rock: '#e2e8f0'},
  toxic: {inner: '#bef264', outer: '#16a34a', rock: '#334155'},
};

export interface AuraFlame3DProps {
  position?: [number, number, number];
  mode?: AuraMode;
  intensity?: number;
  scale?: number;
}

export const AuraFlame3D: React.FC<AuraFlame3DProps> = ({
  position = [0, 0, 0],
  mode = 'saiyan',
  intensity = 1,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const pal = AURA_PALETTES[mode];

  const shards = useMemo(
    () =>
      Array.from({length: 12}, (_, i) => ({
        angle: (i / 12) * Math.PI * 2,
        radius: 1.0 + hash01(i * 17 + 1) * 1.2,
        speed: 0.08 + hash01(i * 23 + 2) * 0.1,
        size: 0.16 + hash01(i * 31 + 3) * 0.2,
        phase: hash01(i * 41 + 4) * 10,
      })),
    [],
  );

  const pulse = 1 + Math.sin(frame * 0.45) * 0.12 * intensity;

  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Inner GLSL plasma flame shell */}
      <mesh position={[0, 2.3, 0]} scale={[pulse, 1 + Math.sin(frame * 0.6) * 0.12, pulse]}>
        <cylinderGeometry args={[1.05, 1.55, 4.9, 18, 1, true]} />
        <EnergyAuraShaderMaterial colorInner={pal.inner} colorOuter={pal.outer} intensity={intensity} />
      </mesh>
      {/* Outer rising GLSL aura shell */}
      <mesh
        position={[0, 2.5, 0]}
        rotation={[0, frame * 0.05, 0]}
        scale={[1.32 * pulse, 1.18, 1.32 * pulse]}
      >
        <coneGeometry args={[1.75, 5.6, 16, 1, true]} />
        <EnergyAuraShaderMaterial colorInner={pal.outer} colorOuter={pal.inner} intensity={intensity * 0.72} />
      </mesh>
      {/* Ground energy ring */}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, frame * 0.06]}>
        <ringGeometry args={[1.3, 2.1 * pulse, 24]} />
        <meshBasicMaterial
          color={pal.inner}
          transparent
          opacity={0.55 * intensity}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Levitating rock debris */}
      {shards.map((s, idx) => {
        const y = ((frame * s.speed + s.phase) % 3.6) + 0.2;
        const a = s.angle + frame * 0.03;
        return (
          <mesh
            key={idx}
            position={[Math.cos(a) * s.radius, y, Math.sin(a) * s.radius]}
            rotation={[frame * 0.07 + idx, frame * 0.09, 0]}
          >
            <boxGeometry args={[s.size, s.size * 0.8, s.size]} />
            <meshStandardMaterial color={pal.rock} roughness={0.8} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ========================================================================== *
 * 2. LightningBolt3D — Procedural jagged multi-branch electric bolts         *
 * ========================================================================== */
export interface LightningBolt3DProps {
  start: [number, number, number];
  end: [number, number, number];
  color?: string;
  branches?: number;
  thickness?: number;
  flickerSeed?: number;
  strikeFrame?: number;
  durationFrames?: number;
}

export const LightningBolt3D: React.FC<LightningBolt3DProps> = ({
  start,
  end,
  color = '#38bdf8',
  branches = 3,
  thickness = 0.09,
  flickerSeed = 1,
  strikeFrame,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  // Change jagged shape every 2 frames deterministically
  const step = Math.floor(frame / 2) + flickerSeed * 97;

  const segments = useMemo(() => {
    const out: Array<{mid: THREE.Vector3; quat: THREE.Quaternion; len: number; r: number}> = [];
    const sVec = new THREE.Vector3(...start);
    const eVec = new THREE.Vector3(...end);
    const steps = 8;
    let prev = sVec.clone();

    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const base = new THREE.Vector3().lerpVectors(sVec, eVec, t);
      if (i < steps) {
        base.x += (hash01(step * 13 + i * 7) - 0.5) * 1.1;
        base.y += (hash01(step * 19 + i * 11) - 0.5) * 0.6;
        base.z += (hash01(step * 29 + i * 17) - 0.5) * 1.1;
      }
      const dir = new THREE.Vector3().subVectors(base, prev);
      const len = Math.max(0.01, dir.length());
      const mid = new THREE.Vector3().addVectors(prev, base).multiplyScalar(0.5);
      const quat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        dir.clone().normalize(),
      );
      out.push({mid, quat, len, r: thickness});

      // Occasional sub-branch
      if (i > 1 && i < steps && i % 2 === 0 && out.length < steps + branches * 2) {
        const bEnd = base.clone().add(
          new THREE.Vector3(
            (hash01(step * 43 + i) - 0.5) * 2.2,
            -0.7 - hash01(step * 53 + i) * 0.8,
            (hash01(step * 61 + i) - 0.5) * 2.2,
          ),
        );
        const bDir = new THREE.Vector3().subVectors(bEnd, base);
        out.push({
          mid: new THREE.Vector3().addVectors(base, bEnd).multiplyScalar(0.5),
          quat: new THREE.Quaternion().setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            bDir.clone().normalize(),
          ),
          len: Math.max(0.01, bDir.length()),
          r: thickness * 0.55,
        });
      }
      prev = base;
    }
    return out;
  }, [start, end, branches, thickness, step]);

  if (strikeFrame !== undefined) {
    const dur = durationFrames ?? 20;
    if (frame < strikeFrame || frame >= strikeFrame + dur) return null;
  }

  return (
    <group>
      {segments.map((seg, i) => (
        <mesh key={i} position={seg.mid} quaternion={seg.quat}>
          <cylinderGeometry args={[seg.r, seg.r, seg.len, 6]} />
          <meshBasicMaterial color={i % 3 === 0 ? '#ffffff' : color} />
        </mesh>
      ))}
    </group>
  );
};

/* ========================================================================== *
 * 3. ExplosionBurst3D — Multi-stage stylized Roblox explosion                *
 * ========================================================================== */
export interface ExplosionBurst3DProps {
  position?: [number, number, number];
  startFrame: number;
  durationFrames?: number;
  scale?: number;
}

export const ExplosionBurst3D: React.FC<ExplosionBurst3DProps> = ({
  position = [0, 0, 0],
  startFrame,
  durationFrames = 45,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;

  const debris = useMemo(
    () =>
      Array.from({length: 14}, (_, i) => {
        const a = (i / 14) * Math.PI * 2 + hash01(i * 7) * 0.4;
        const speed = 3.5 + hash01(i * 11) * 4.5;
        const vy = 4 + hash01(i * 19) * 5;
        return {
          vx: Math.cos(a) * speed,
          vz: Math.sin(a) * speed,
          vy,
          size: 0.24 + hash01(i * 29) * 0.3,
          color: i % 3 === 0 ? '#f97316' : i % 3 === 1 ? '#facc15' : '#334155',
        };
      }),
    [],
  );

  if (local < 0 || local >= durationFrames) return null;

  const expand = easeOutCubic(clamp01(local / 14));
  const fade = 1 - clamp01((local - 10) / Math.max(1, durationFrames - 10));

  const sec = local / 60;

  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* White-hot initial flash core */}
      {local < 10 && (
        <mesh scale={[expand * 3.2, expand * 3.2, expand * 3.2]}>
          <sphereGeometry args={[1, 14, 14]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={1 - local / 10} />
        </mesh>
      )}
      {/* Expanding orange/yellow fireball */}
      <mesh position={[0, 1.2 * expand, 0]} scale={[expand * 2.8, expand * 2.5, expand * 2.8]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial color="#f97316" transparent opacity={fade * 0.85} />
      </mesh>
      <mesh position={[0.6, 1.8 * expand, 0.4]} scale={[expand * 1.9, expand * 1.9, expand * 1.9]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial color="#fde047" transparent opacity={fade * 0.75} />
      </mesh>
      {/* Ground scorch ring */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.0 * expand, 3.6 * expand, 28]} />
        <meshBasicMaterial color="#fb923c" transparent opacity={fade * 0.65} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {/* Flying blocky debris */}
      {debris.map((d, i) => {
        const y = Math.max(0.15, d.vy * sec - 0.5 * 14 * sec * sec);
        return (
          <mesh
            key={i}
            position={[d.vx * sec, y, d.vz * sec]}
            rotation={[sec * 8 + i, sec * 6, 0]}
          >
            <boxGeometry args={[d.size, d.size, d.size]} />
            <meshStandardMaterial color={d.color} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ========================================================================== *
 * 4. GhostAfterimage — Sandevistan / speed-dash neon ghost silhouettes       *
 * ========================================================================== */
export interface GhostAfterimageProps {
  /** Function returning actor position at any frame */
  getPositionAtFrame: (f: number) => [number, number, number];
  count?: number;
  frameSpacing?: number;
  colors?: string[];
  scale?: number;
}

export const GhostAfterimage: React.FC<GhostAfterimageProps> = ({
  getPositionAtFrame,
  count = 5,
  frameSpacing = 3,
  colors = ['#22d3ee', '#38bdf8', '#a855f7', '#ec4899', '#f43f5e'],
  scale = 1,
}) => {
  const frame = useCurrentFrame();

  return (
    <group>
      {Array.from({length: count}, (_, i) => {
        const pastFrame = Math.max(0, frame - (i + 1) * frameSpacing);
        const pos = getPositionAtFrame(pastFrame);
        const opacity = Math.max(0.08, 0.45 * (1 - i / count));
        const col = colors[i % colors.length];
        return (
          <group key={i} position={pos} scale={[scale, scale, scale]}>
            {/* Blocky R6-proportioned neon silhouette */}
            <mesh position={[0, 3.0, 0]}>
              <boxGeometry args={[1.9, 2.0, 1.0]} />
              <meshBasicMaterial color={col} transparent opacity={opacity} depthWrite={false} />
            </mesh>
            <mesh position={[0, 4.6, 0]}>
              <boxGeometry args={[1.15, 1.15, 1.15]} />
              <meshBasicMaterial color={col} transparent opacity={opacity} depthWrite={false} />
            </mesh>
            <mesh position={[-0.5, 1.0, 0]}>
              <boxGeometry args={[0.9, 2.0, 0.95]} />
              <meshBasicMaterial color={col} transparent opacity={opacity * 0.85} depthWrite={false} />
            </mesh>
            <mesh position={[0.5, 1.0, 0]}>
              <boxGeometry args={[0.9, 2.0, 0.95]} />
              <meshBasicMaterial color={col} transparent opacity={opacity * 0.85} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* ========================================================================== *
 * 5. GroundCrackDecal — Radial star-shaped impact crater & cracks            *
 * ========================================================================== */
export interface GroundCrackDecalProps {
  position?: [number, number, number];
  startFrame?: number;
  scale?: number;
  color?: string;
}

export const GroundCrackDecal: React.FC<GroundCrackDecalProps> = ({
  position = [0, 0.02, 0],
  startFrame = 0,
  scale = 1,
  color = '#0f172a',
}) => {
  const frame = useCurrentFrame();

  const cracks = useMemo(
    () =>
      Array.from({length: 10}, (_, i) => ({
        angle: (i / 10) * Math.PI * 2 + hash01(i * 13) * 0.25,
        len: 1.8 + hash01(i * 29) * 2.4,
        width: 0.1 + hash01(i * 37) * 0.12,
      })),
    [],
  );

  if (frame < startFrame) return null;
  const pop = easeOutCubic(clamp01((frame - startFrame) / 5));

  return (
    <group position={position} scale={[scale * pop, 1, scale * pop]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.85, 12]} />
        <meshBasicMaterial color={color} transparent opacity={0.82} depthWrite={false} />
      </mesh>
      {cracks.map((c, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(c.angle) * (c.len * 0.5), 0.005, Math.sin(c.angle) * (c.len * 0.5)]}
          rotation={[-Math.PI / 2, 0, -c.angle]}
        >
          <planeGeometry args={[c.len, c.width]} />
          <meshBasicMaterial color={color} transparent opacity={0.85} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/* ========================================================================== *
 * 6. PortalVortex3D — Swirling dimensional portal ring & particles           *
 * ========================================================================== */
export interface PortalVortex3DProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  radius?: number;
  colorInner?: string;
  colorOuter?: string;
}

export const PortalVortex3D: React.FC<PortalVortex3DProps> = ({
  position = [0, 3.2, -3],
  rotation = [0, 0, 0],
  radius = 2.6,
  colorInner = '#38bdf8',
  colorOuter = '#a855f7',
}) => {
  const frame = useCurrentFrame();

  const specks = useMemo(
    () =>
      Array.from({length: 18}, (_, i) => ({
        angle: (i / 18) * Math.PI * 2,
        speed: 0.05 + hash01(i * 19) * 0.06,
        offset: hash01(i * 31) * 6,
      })),
    [],
  );

  return (
    <group position={position} rotation={rotation}>
      <mesh rotation={[0, 0, frame * 0.05]}>
        <torusGeometry args={[radius, 0.24, 10, 32]} />
        <meshBasicMaterial color={colorOuter} />
      </mesh>
      <mesh rotation={[0, 0, -frame * 0.08]}>
        <torusGeometry args={[radius * 0.78, 0.14, 8, 28]} />
        <meshBasicMaterial color={colorInner} />
      </mesh>
      <mesh>
        <circleGeometry args={[radius * 0.96, 32]} />
        <PortalSwirlShaderMaterial colorInner={colorInner} colorOuter={colorOuter} />
      </mesh>
      {specks.map((s, idx) => {
        const pull = 1 - ((frame * s.speed + s.offset) % 1);
        const r = radius * 1.45 * pull;
        const a = s.angle + frame * 0.09 + (1 - pull) * 2.5;
        return (
          <mesh key={idx} position={[Math.cos(a) * r, Math.sin(a) * r, 0.15]}>
            <boxGeometry args={[0.14, 0.14, 0.14]} />
            <meshBasicMaterial color={idx % 2 === 0 ? colorInner : colorOuter} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ========================================================================== *
 * 7. LaserBeam3D — Charge orb + pulsing plasma beam + impact flare           *
 * ========================================================================== */
export interface LaserBeam3DProps {
  start: [number, number, number];
  end: [number, number, number];
  color?: string;
  radius?: number;
}

export const LaserBeam3D: React.FC<LaserBeam3DProps> = ({
  start,
  end,
  color = '#38bdf8',
  radius = 0.42,
}) => {
  const frame = useCurrentFrame();
  const s = new THREE.Vector3(...start);
  const e = new THREE.Vector3(...end);
  const dir = new THREE.Vector3().subVectors(e, s);
  const len = Math.max(0.1, dir.length());
  const mid = new THREE.Vector3().addVectors(s, e).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize(),
  );
  const pulse = 1 + Math.sin(frame * 0.85) * 0.18;

  return (
    <group>
      {/* Charge orb */}
      <mesh position={start} scale={[pulse, pulse, pulse]}>
        <sphereGeometry args={[radius * 1.8, 14, 14]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {/* Core white beam */}
      <mesh position={mid} quaternion={quat}>
        <cylinderGeometry args={[radius * 0.55 * pulse, radius * 0.55 * pulse, len, 12]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {/* Outer plasma sheath */}
      <mesh position={mid} quaternion={quat}>
        <cylinderGeometry args={[radius * 1.25 * pulse, radius * 1.25 * pulse, len, 14]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* Impact flare */}
      <mesh position={end} scale={[pulse * 1.3, pulse * 1.3, pulse * 1.3]}>
        <sphereGeometry args={[radius * 2.1, 12, 12]} />
        <meshBasicMaterial color={color} transparent opacity={0.7} />
      </mesh>
    </group>
  );
};

/* ========================================================================== *
 * 8. SlashArc3D — Stylized anime curved smear arc                            *
 * ========================================================================== */
export interface SlashArc3DProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  startFrame: number;
  durationFrames?: number;
  radius?: number;
  color?: string;
}

export const SlashArc3D: React.FC<SlashArc3DProps> = ({
  position = [0, 2.5, 0],
  rotation = [0.2, 0, -0.5],
  startFrame,
  durationFrames = 14,
  radius = 2.6,
  color = '#22d3ee',
}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const t = clamp01(local / durationFrames);
  const sweep = easeOutCubic(t);
  const opacity = 1 - Math.pow(t, 1.5);

  return (
    <group position={position} rotation={rotation}>
      <mesh rotation={[Math.PI / 2, 0, -Math.PI * 0.6 + sweep * 1.2]}>
        <torusGeometry args={[radius, 0.18 * (1 - t * 0.5), 6, 24, Math.PI * 1.15]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={opacity} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, -Math.PI * 0.6 + sweep * 1.2]}>
        <torusGeometry args={[radius * 1.06, 0.36 * (1 - t * 0.4), 6, 24, Math.PI * 1.15]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity * 0.65}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};

/* ========================================================================== *
 * 9. MoneyCashFountain3D — Erupting 3D dollar bills & spinning gold coins    *
 * ========================================================================== */
export interface MoneyCashFountain3DProps {
  position?: [number, number, number];
  count?: number;
  spread?: number;
  height?: number;
}

export const MoneyCashFountain3D: React.FC<MoneyCashFountain3DProps> = ({
  position = [0, 0.5, 0],
  count = 26,
  spread = 4.2,
  height = 8.5,
}) => {
  const frame = useCurrentFrame();

  const items = useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        angle: hash01(i * 11 + 1) * Math.PI * 2,
        dist: 0.6 + hash01(i * 17 + 2) * spread,
        speed: 0.018 + hash01(i * 23 + 3) * 0.015,
        phase: hash01(i * 31 + 4),
        isCoin: i % 3 === 0,
      })),
    [count, spread],
  );

  return (
    <group position={position}>
      {items.map((it, i) => {
        const life = (frame * it.speed + it.phase) % 1;
        // Parabolic fountain arc
        const y = Math.sin(life * Math.PI) * height;
        const r = it.dist * life;
        const x = Math.cos(it.angle) * r;
        const z = Math.sin(it.angle) * r;
        if (it.isCoin) {
          return (
            <mesh
              key={i}
              position={[x, y, z]}
              rotation={[Math.PI / 2, frame * 0.18 + i, 0]}
            >
              <cylinderGeometry args={[0.26, 0.26, 0.06, 12]} />
              <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.2} />
            </mesh>
          );
        }
        return (
          <mesh
            key={i}
            position={[x, y, z]}
            rotation={[Math.sin(frame * 0.1 + i) * 0.6, frame * 0.12 + i, Math.cos(frame * 0.08 + i) * 0.4]}
          >
            <boxGeometry args={[0.68, 0.03, 0.34]} />
            <meshStandardMaterial color="#22c55e" roughness={0.5} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ========================================================================== *
 * 10. WeatherSystem3D — Deterministic 3D atmosphere particles                *
 * ========================================================================== */
export type WeatherMode = 'rain' | 'snow' | 'embers' | 'sakuraPetals' | 'confettiStorm' | 'floatingDust';

export interface WeatherSystem3DProps {
  mode: WeatherMode;
  count?: number;
  bounds?: [number, number, number];
  origin?: [number, number, number];
}

export const WeatherSystem3D: React.FC<WeatherSystem3DProps> = ({
  mode,
  count = 48,
  bounds = [18, 14, 14],
  origin = [0, 0, 0],
}) => {
  const frame = useCurrentFrame();
  const [bw, bh, bd] = bounds;

  const particles = useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        x: (hash01(i * 13 + 1) - 0.5) * bw,
        y0: hash01(i * 19 + 2) * bh,
        z: (hash01(i * 29 + 3) - 0.5) * bd,
        speed: 0.5 + hash01(i * 37 + 4) * 0.9,
        sway: hash01(i * 43 + 5) * Math.PI * 2,
        colorIdx: i % 5,
      })),
    [count, bw, bh, bd],
  );

  const confettiColors = ['#f43f5e', '#38bdf8', '#facc15', '#4ade80', '#a855f7'];

  return (
    <group position={origin}>
      {particles.map((p, i) => {
        const up = mode === 'embers';
        const fallRate =
          mode === 'rain' ? 0.48 : mode === 'embers' ? 0.12 : mode === 'floatingDust' ? 0.02 : 0.1;
        const dy = frame * fallRate * p.speed;
        const y = up ? (p.y0 + dy) % bh : bh - ((p.y0 + dy) % bh);
        const swayX =
          mode === 'rain' ? 0 : Math.sin(frame * 0.06 + p.sway) * (mode === 'floatingDust' ? 0.3 : 0.75);

        if (mode === 'rain') {
          return (
            <mesh key={i} position={[p.x, y, p.z]}>
              <boxGeometry args={[0.04, 0.75, 0.04]} />
              <meshBasicMaterial color="#7dd3fc" transparent opacity={0.55} />
            </mesh>
          );
        }

        if (mode === 'embers') {
          return (
            <mesh key={i} position={[p.x + swayX, y, p.z]}>
              <boxGeometry args={[0.12, 0.12, 0.12]} />
              <meshBasicMaterial color={i % 2 === 0 ? '#fb923c' : '#fde047'} />
            </mesh>
          );
        }

        if (mode === 'sakuraPetals') {
          return (
            <mesh
              key={i}
              position={[p.x + swayX, y, p.z]}
              rotation={[frame * 0.06 + i, frame * 0.08, 0]}
            >
              <boxGeometry args={[0.24, 0.03, 0.18]} />
              <meshBasicMaterial color={i % 2 === 0 ? '#fbcfe8' : '#f472b6'} />
            </mesh>
          );
        }

        if (mode === 'confettiStorm') {
          return (
            <mesh
              key={i}
              position={[p.x + swayX, y, p.z]}
              rotation={[frame * 0.14 + i, frame * 0.18, frame * 0.1]}
            >
              <boxGeometry args={[0.26, 0.04, 0.16]} />
              <meshBasicMaterial color={confettiColors[p.colorIdx]} />
            </mesh>
          );
        }

        // snow or floatingDust
        const sz = mode === 'snow' ? 0.16 : 0.08;
        return (
          <mesh key={i} position={[p.x + swayX, y, p.z]}>
            <boxGeometry args={[sz, sz, sz]} />
            <meshBasicMaterial
              color={mode === 'snow' ? '#ffffff' : '#fef08a'}
              transparent
              opacity={mode === 'snow' ? 0.85 : 0.45}
            />
          </mesh>
        );
      })}
    </group>
  );
};
