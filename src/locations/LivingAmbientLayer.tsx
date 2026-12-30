import React, { useMemo } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';

function hash1d(seed: number): number {
  const n = Math.sin(seed * 12.9898 + 78.233) * 43758.5453123;
  return n - Math.floor(n);
}

export interface AmbientBirds3DProps {
  count?: number;
  altitude?: number;
  radius?: number;
  center?: [number, number, number];
  color?: string;
}

/**
 * Stylized blocky birds gliding in deterministic elliptical orbits with flapping wings.
 */
export const AmbientBirds3D: React.FC<AmbientBirds3DProps> = ({
  count = 5,
  altitude = 10.5,
  radius = 12,
  center = [0, 0, -10],
  color = '#f8fafc',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(1, fps);

  const birds = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      angle0: hash1d(i * 13 + 1) * Math.PI * 2,
      speed: 0.28 + hash1d(i * 13 + 2) * 0.24,
      radX: radius * (0.65 + hash1d(i * 13 + 3) * 0.5),
      radZ: radius * (0.45 + hash1d(i * 13 + 4) * 0.45),
      yOffset: (hash1d(i * 13 + 5) - 0.5) * 3.2,
      flapSpeed: 6.5 + hash1d(i * 13 + 6) * 3.5,
      scale: 0.72 + hash1d(i * 13 + 7) * 0.45,
      dir: i % 2 === 0 ? 1 : -1,
    }));
  }, [count, radius]);

  return (
    <group>
      {birds.map((b, idx) => {
        const angle = b.angle0 + t * b.speed * b.dir;
        const x = center[0] + Math.cos(angle) * b.radX;
        const z = center[2] + Math.sin(angle) * b.radZ;
        const y = center[1] + altitude + b.yOffset + Math.sin(t * 2.1 + idx) * 0.35;
        const vx = -Math.sin(angle) * b.radX * b.dir;
        const vz = Math.cos(angle) * b.radZ * b.dir;
        const yaw = Math.atan2(vx, vz);
        const flap = Math.sin(t * b.flapSpeed + idx * 1.4) * 0.62;

        return (
          <group
            key={idx}
            position={[x, y, z]}
            rotation={[0, yaw, 0]}
            scale={b.scale}
          >
            {/* Body */}
            <mesh>
              <boxGeometry args={[0.18, 0.14, 0.42]} />
              <meshStandardMaterial color={color} roughness={0.65} />
            </mesh>
            {/* Left wing */}
            <group position={[-0.08, 0.03, 0]} rotation={[0, 0, flap]}>
              <mesh position={[-0.26, 0, 0]}>
                <boxGeometry args={[0.52, 0.05, 0.22]} />
                <meshStandardMaterial color={color} roughness={0.65} />
              </mesh>
            </group>
            {/* Right wing */}
            <group position={[0.08, 0.03, 0]} rotation={[0, 0, -flap]}>
              <mesh position={[0.26, 0, 0]}>
                <boxGeometry args={[0.52, 0.05, 0.22]} />
                <meshStandardMaterial color={color} roughness={0.65} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
};

export interface SunlightMotes3DProps {
  count?: number;
  spreadX?: number;
  spreadY?: number;
  spreadZ?: number;
  color?: string;
  opacity?: number;
}

/**
 * Floating sunlight dust / pollen / neon firefly motes drifting softly in air.
 */
export const SunlightMotes3D: React.FC<SunlightMotes3DProps> = ({
  count = 28,
  spreadX = 11,
  spreadY = 7.5,
  spreadZ = 14,
  color = '#fff4c4',
  opacity = 0.65,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(1, fps);

  const motes = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      x0: (hash1d(i * 17 + 1) - 0.5) * spreadX * 2,
      y0: 0.7 + hash1d(i * 17 + 2) * spreadY,
      z0: (hash1d(i * 17 + 3) - 0.5) * spreadZ - 2,
      speedY: 0.14 + hash1d(i * 17 + 4) * 0.24,
      swayAmp: 0.25 + hash1d(i * 17 + 5) * 0.45,
      phase: hash1d(i * 17 + 6) * Math.PI * 2,
      size: 0.045 + hash1d(i * 17 + 7) * 0.055,
    }));
  }, [count, spreadX, spreadY, spreadZ]);

  return (
    <group>
      {motes.map((m, idx) => {
        const yWrapped = 0.6 + ((m.y0 + t * m.speedY) % spreadY);
        const x = m.x0 + Math.sin(t * 0.9 + m.phase) * m.swayAmp;
        const z = m.z0 + Math.cos(t * 0.7 + m.phase) * m.swayAmp * 0.6;
        const twinkle = 0.55 + 0.45 * Math.sin(t * 2.8 + m.phase * 2);

        return (
          <mesh key={idx} position={[x, yWrapped, z]} renderOrder={7}>
            <octahedronGeometry args={[m.size, 0]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={opacity * twinkle}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export interface TrafficLight3DProps {
  position?: [number, number, number];
  rotationY?: number;
  /** 'auto' cycles deterministically; or lock to 'red' | 'yellow' | 'green' */
  state?: 'auto' | 'red' | 'yellow' | 'green';
  cyclePeriodSec?: number;
}

/**
 * Stylized Roblox blocky street traffic light with emissive cycling signals.
 */
export const TrafficLight3D: React.FC<TrafficLight3DProps> = ({
  position = [5.8, 0, -5],
  rotationY = 0,
  state = 'auto',
  cyclePeriodSec = 4.5,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(1, fps);

  const activeLight: 'red' | 'yellow' | 'green' = useMemo(() => {
    if (state !== 'auto') return state;
    const phase = (t % cyclePeriodSec) / cyclePeriodSec;
    if (phase < 0.45) return 'green';
    if (phase < 0.62) return 'yellow';
    return 'red';
  }, [state, t, cyclePeriodSec]);

  const activeHex =
    activeLight === 'red'
      ? '#ff2d3b'
      : activeLight === 'yellow'
        ? '#ffd13b'
        : '#22ee6b';

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Base pedestal */}
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[0.56, 0.5, 0.56]} />
        <meshStandardMaterial color="#374151" roughness={0.65} metalness={0.35} />
      </mesh>
      {/* Vertical pole */}
      <mesh position={[0, 2.9, 0]}>
        <cylinderGeometry args={[0.11, 0.14, 5.2, 8]} />
        <meshStandardMaterial color="#4b5563" roughness={0.5} metalness={0.5} />
      </mesh>
      {/* Horizontal arm */}
      <mesh position={[-1.0, 5.25, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.09, 2.2, 8]} />
        <meshStandardMaterial color="#4b5563" roughness={0.5} metalness={0.5} />
      </mesh>
      {/* Signal housing */}
      <group position={[-1.6, 4.9, 0]}>
        <mesh>
          <boxGeometry args={[0.56, 1.48, 0.42]} />
          <meshStandardMaterial color="#1f2937" roughness={0.55} metalness={0.3} />
        </mesh>
        {/* Red bulb */}
        <mesh position={[0, 0.42, 0.21]}>
          <sphereGeometry args={[0.15, 12, 10]} />
          <meshStandardMaterial
            color={activeLight === 'red' ? '#ff2d3b' : '#3a1518'}
            emissive={activeLight === 'red' ? '#ff2d3b' : '#000000'}
            emissiveIntensity={activeLight === 'red' ? 2.4 : 0}
            roughness={0.25}
          />
        </mesh>
        {/* Yellow bulb */}
        <mesh position={[0, 0, 0.21]}>
          <sphereGeometry args={[0.15, 12, 10]} />
          <meshStandardMaterial
            color={activeLight === 'yellow' ? '#ffd13b' : '#3d3313'}
            emissive={activeLight === 'yellow' ? '#ffd13b' : '#000000'}
            emissiveIntensity={activeLight === 'yellow' ? 2.4 : 0}
            roughness={0.25}
          />
        </mesh>
        {/* Green bulb */}
        <mesh position={[0, -0.42, 0.21]}>
          <sphereGeometry args={[0.15, 12, 10]} />
          <meshStandardMaterial
            color={activeLight === 'green' ? '#22ee6b' : '#123822'}
            emissive={activeLight === 'green' ? '#22ee6b' : '#000000'}
            emissiveIntensity={activeLight === 'green' ? 2.4 : 0}
            roughness={0.25}
          />
        </mesh>
        {/* Subtle colored glow cast */}
        <pointLight
          position={[0, 0, 0.65]}
          color={activeHex}
          intensity={1.6}
          distance={6.5}
          decay={2}
        />
      </group>
    </group>
  );
};

export interface StreetlampCone3DProps {
  position?: [number, number, number];
  rotationY?: number;
  lightColor?: string;
  /** Toggle volumetric downward cone + point light (great for goldenHour / cyberNight) */
  lit?: boolean;
  coneOpacity?: number;
}

let cachedLampConeAlpha: THREE.CanvasTexture | null = null;
function getLampConeAlphaTexture(): THREE.CanvasTexture {
  if (cachedLampConeAlpha) return cachedLampConeAlpha;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, 'rgb(255,255,255)');
  grad.addColorStop(0.45, 'rgb(165,165,165)');
  grad.addColorStop(0.82, 'rgb(42,42,42)');
  grad.addColorStop(1.0, 'rgb(0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedLampConeAlpha = tex;
  return tex;
}

/**
 * Stylized Roblox streetlamp with optional glowing bulb & volumetric light cone.
 */
export const StreetlampCone3D: React.FC<StreetlampCone3DProps> = ({
  position = [-5.8, 0, -4],
  rotationY = 0,
  lightColor = '#ffe4a3',
  lit = true,
  coneOpacity = 0.16,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const coneAlpha = useMemo(() => getLampConeAlphaTexture(), []);
  const t = frame / Math.max(1, fps);
  const pulse = 0.92 + 0.08 * Math.sin(t * 2.4 + position[2]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Base */}
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[0.48, 0.5, 0.48]} />
        <meshStandardMaterial color="#1f2937" roughness={0.6} metalness={0.45} />
      </mesh>
      {/* Pole */}
      <mesh position={[0, 3.0, 0]}>
        <cylinderGeometry args={[0.09, 0.12, 5.5, 8]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.55} />
      </mesh>
      {/* Arm extending inward */}
      <mesh position={[0.65, 5.6, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.07, 1.35, 8]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.55} />
      </mesh>
      {/* Lamp hood */}
      <mesh position={[1.25, 5.55, 0]}>
        <boxGeometry args={[0.58, 0.16, 0.36]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.5} />
      </mesh>
      {/* Bulb */}
      <mesh position={[1.25, 5.42, 0]}>
        <boxGeometry args={[0.42, 0.12, 0.26]} />
        <meshStandardMaterial
          color={lit ? lightColor : '#cbd5e1'}
          emissive={lit ? lightColor : '#000000'}
          emissiveIntensity={lit ? 2.6 * pulse : 0}
          roughness={0.2}
        />
      </mesh>
      {lit && (
        <>
          <pointLight
            position={[1.25, 5.1, 0]}
            color={lightColor}
            intensity={3.2 * pulse}
            distance={12}
            decay={2}
          />
          <mesh position={[1.25, 2.75, 0]} renderOrder={6}>
            <coneGeometry args={[2.1, 5.3, 18, 1, true]} />
            <meshBasicMaterial
              color={lightColor}
              alphaMap={coneAlpha}
              transparent
              opacity={coneOpacity * 1.4 * pulse}
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </>
      )}
    </group>
  );
};

export interface FootstepDustPuffsProps {
  /** World origin around feet [x, floorY, z] */
  position?: [number, number, number];
  /** Spawn a puff burst every N frames (default 18) */
  stepEveryFrames?: number;
  /** Optional explicit list of trigger frames instead of periodic stepping */
  triggerFrames?: number[];
  color?: string;
  scale?: number;
  active?: boolean;
}

/**
 * Deterministic cartoonish Roblox footstep dust puffs triggered on walk cadence or landing frames.
 */
export const FootstepDustPuffs: React.FC<FootstepDustPuffsProps> = ({
  position = [0, 0, 0],
  stepEveryFrames = 18,
  triggerFrames,
  color = '#e7e5e4',
  scale = 1,
  active = true,
}) => {
  const frame = useCurrentFrame();

  const puffOffsets = useMemo(
    () => [
      { dx: -0.26, dz: -0.18, vx: -0.55, vy: 0.45, vz: -0.35, r: 0.18 },
      { dx: 0.24, dz: -0.2, vx: 0.52, vy: 0.52, vz: -0.4, r: 0.16 },
      { dx: 0.02, dz: -0.26, vx: 0.08, vy: 0.62, vz: -0.55, r: 0.14 },
      { dx: -0.12, dz: -0.12, vx: -0.32, vy: 0.36, vz: -0.22, r: 0.13 },
    ],
    [],
  );

  const lifetimeFrames = 16;

  const age = useMemo(() => {
    if (!active) return -1;
    if (triggerFrames && triggerFrames.length > 0) {
      let latest = -1;
      for (const tf of triggerFrames) {
        if (frame >= tf && frame - tf < lifetimeFrames) {
          latest = frame - tf;
        }
      }
      return latest;
    }
    const mod = frame % Math.max(4, stepEveryFrames);
    return mod < lifetimeFrames ? mod : -1;
  }, [active, triggerFrames, frame, stepEveryFrames]);

  if (age < 0) return null;

  const progress = age / lifetimeFrames;
  const puffScale = (0.45 + progress * 1.15) * scale;
  const opacity = (1 - progress) * (1 - progress) * 0.72;

  return (
    <group position={position}>
      {puffOffsets.map((p, idx) => (
        <mesh
          key={idx}
          position={[
            (p.dx + p.vx * progress) * scale,
            (0.12 + p.vy * progress) * scale,
            (p.dz + p.vz * progress) * scale,
          ]}
          scale={puffScale}
          renderOrder={8}
        >
          <dodecahedronGeometry args={[p.r, 0]} />
          <meshStandardMaterial
            color={color}
            transparent
            opacity={opacity}
            roughness={0.95}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
};

export type LivingAmbientPreset = 'sunnyTown' | 'goldenTown' | 'nightTown';

export interface LivingAmbientLayerProps {
  preset?: LivingAmbientPreset;
  showTrafficLight?: boolean;
  showStreetlamps?: boolean;
  showBirds?: boolean;
  showMotes?: boolean;
}

/**
 * One-line living ambient environment package safely placed outside the center hero corridor.
 */
export const LivingAmbientLayer: React.FC<LivingAmbientLayerProps> = ({
  preset = 'sunnyTown',
  showTrafficLight = true,
  showStreetlamps = true,
  showBirds = true,
  showMotes = true,
}) => {
  const isNight = preset === 'nightTown';
  const isGolden = preset === 'goldenTown';

  const lampColor = isNight ? '#5de8ff' : '#ffd584';
  const moteColor = isNight ? '#60f0ff' : isGolden ? '#ffcf7d' : '#fff7cf';
  const birdColor = isGolden ? '#3b2434' : '#f8fafc';

  return (
    <group>
      {showBirds && !isNight && (
        <AmbientBirds3D
          count={5}
          altitude={10.5}
          radius={11}
          center={[0, 0, -9]}
          color={birdColor}
        />
      )}
      {showMotes && (
        <SunlightMotes3D
          count={isNight ? 32 : 24}
          color={moteColor}
          opacity={isNight ? 0.8 : 0.62}
        />
      )}
      {showTrafficLight && (
        <TrafficLight3D
          position={[5.6, 0, -6.2]}
          rotationY={0.18}
          state="auto"
        />
      )}
      {showStreetlamps && (
        <>
          <StreetlampCone3D
            position={[-5.6, 0, -3.5]}
            rotationY={0}
            lightColor={lampColor}
            lit={isNight || isGolden}
            coneOpacity={isNight ? 0.2 : 0.11}
          />
          <StreetlampCone3D
            position={[-5.6, 0, -11.5]}
            rotationY={0}
            lightColor={lampColor}
            lit={isNight || isGolden}
            coneOpacity={isNight ? 0.2 : 0.11}
          />
          <StreetlampCone3D
            position={[5.6, 0, -13.5]}
            rotationY={Math.PI}
            lightColor={isNight ? '#ff5db1' : lampColor}
            lit={isNight || isGolden}
            coneOpacity={isNight ? 0.18 : 0.11}
          />
        </>
      )}
    </group>
  );
};
