import React, {useMemo, useRef, useLayoutEffect} from 'react';
import * as THREE from 'three';

type VehicleKind = 'sedan' | 'taxi' | 'van' | 'bus';

interface MovingVehicleSpec {
  kind: VehicleKind;
  color: string;
  laneZ: number;
  dir: 1 | -1;
  speed: number;
  startX: number;
  span: number;
}

const MOVING_VEHICLES: MovingVehicleSpec[] = [
  // Cross-avenue behind main hero stage (z = -20.5 & -24.5) -> clearly visible in every wide/OTS shot!
  {kind: 'taxi', color: '#facc15', laneZ: -20.2, dir: 1, speed: 12.5, startX: -36, span: 96},
  {kind: 'sedan', color: '#ef4444', laneZ: -20.2, dir: 1, speed: 12.5, startX: -8, span: 96},
  {kind: 'bus', color: '#2563eb', laneZ: -24.2, dir: -1, speed: 9.8, startX: 28, span: 96},
  {kind: 'van', color: '#f8fafc', laneZ: -24.2, dir: -1, speed: 9.8, startX: -12, span: 96},
  // Far mid-town avenue (z = -41.5 & -45.5) -> multi-layer depth traffic!
  {kind: 'sedan', color: '#10b981', laneZ: -41.5, dir: 1, speed: 14.0, startX: -24, span: 112},
  {kind: 'taxi', color: '#facc15', laneZ: -45.5, dir: -1, speed: 13.2, startX: 18, span: 112},
];

/** Stylized Roblox City Vehicle with spinning wheels, glowing headlights & red taillights */
export const CityVehicleV23: React.FC<{
  kind: VehicleKind;
  color: string;
  position: [number, number, number];
  rotationY?: number;
  wheelSpin?: number;
  lightsOn?: boolean;
}> = ({kind, color, position, rotationY = 0, wheelSpin = 0, lightsOn = true}) => {
  const isBus = kind === 'bus';
  const isVan = kind === 'van';
  const len = isBus ? 7.6 : isVan ? 4.8 : 4.2;
  const bodyH = isBus ? 2.45 : isVan ? 1.65 : 1.05;
  const bodyW = isBus ? 2.35 : 2.05;
  const wheelZ = len * 0.31;
  const wheelX = bodyW * 0.48;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main Chassis */}
      <mesh position={[0, 0.45 + bodyH * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[bodyW, bodyH, len]} />
        <meshPhysicalMaterial color={color} roughness={0.28} clearcoat={0.7} />
      </mesh>
      {/* Cabin / Roof (for sedan) */}
      {!isBus && !isVan && (
        <mesh position={[0, 0.45 + bodyH + 0.38, -0.15]} castShadow>
          <boxGeometry args={[bodyW * 0.88, 0.78, len * 0.54]} />
          <meshPhysicalMaterial color={color} roughness={0.28} clearcoat={0.7} />
        </mesh>
      )}
      {/* Taxi Roof Sign */}
      {kind === 'taxi' && (
        <mesh position={[0, 2.42, -0.1]}>
          <boxGeometry args={[0.72, 0.24, 0.32]} />
          <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={1.6} />
        </mesh>
      )}
      {/* Tinted Windshield / Side Windows */}
      <mesh position={[0, isBus ? 1.95 : 1.68, isBus ? 0 : -0.15]}>
        <boxGeometry args={[bodyW * 0.92, isBus ? 1.05 : 0.62, isBus ? len * 0.88 : len * 0.58]} />
        <meshPhysicalMaterial color="#1e293b" roughness={0.12} clearcoat={1} />
      </mesh>
      {/* Headlights */}
      {[-bodyW * 0.32, bodyW * 0.32].map((hx, i) => (
        <mesh key={`hl_${i}`} position={[hx, 0.82, len * 0.5 + 0.02]}>
          <boxGeometry args={[0.38, 0.22, 0.05]} />
          <meshStandardMaterial
            color="#fffbeb"
            emissive="#fef08a"
            emissiveIntensity={lightsOn ? 1.9 : 0.35}
          />
        </mesh>
      ))}
      {/* Red Taillights */}
      {[-bodyW * 0.32, bodyW * 0.32].map((tx, i) => (
        <mesh key={`tl_${i}`} position={[tx, 0.84, -len * 0.5 - 0.02]}>
          <boxGeometry args={[0.38, 0.22, 0.05]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={lightsOn ? 1.6 : 0.45} />
        </mesh>
      ))}
      {/* 4 Spinning Wheels */}
      {[
        [-wheelX, wheelZ],
        [wheelX, wheelZ],
        [-wheelX, -wheelZ],
        [wheelX, -wheelZ],
      ].map(([wx, wz], i) => (
        <group key={i} position={[wx, 0.42, wz]} rotation={[wheelSpin, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.32, 14]} />
            <meshStandardMaterial color="#111827" roughness={0.85} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.24, 0.24, 0.34, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

interface PedestrianSpec {
  shirt: string;
  pants: string;
  hair: string;
  axis: 'x' | 'z';
  fixedCoord: number;
  start: number;
  span: number;
  dir: 1 | -1;
  speed: number;
}

const PEDESTRIANS: PedestrianSpec[] = [
  // Rear cross-avenue sidewalks (z = -17.3 & -27.2) + far hero sidewalks (x = ±6.8, z = -34..+14)
  {shirt: '#ef4444', pants: '#1e293b', hair: '#271a12', axis: 'x', fixedCoord: -17.3, start: -24, span: 48, dir: 1, speed: 3.6},
  {shirt: '#3b82f6', pants: '#334155', hair: '#78350f', axis: 'x', fixedCoord: -17.3, start: 8, span: 48, dir: -1, speed: 3.8},
  {shirt: '#f59e0b', pants: '#1e293b', hair: '#111827', axis: 'x', fixedCoord: -27.2, start: -14, span: 52, dir: 1, speed: 3.5},
  {shirt: '#10b981', pants: '#1e293b', hair: '#451a03', axis: 'x', fixedCoord: -27.2, start: 18, span: 52, dir: -1, speed: 4.0},
  {shirt: '#ec4899', pants: '#334155', hair: '#231710', axis: 'z', fixedCoord: -6.8, start: -16, span: 36, dir: 1, speed: 3.5},
  {shirt: '#8b5cf6', pants: '#1e293b', hair: '#1f1712', axis: 'z', fixedCoord: -7.1, start: 6, span: 36, dir: -1, speed: 3.7},
  {shirt: '#06b6d4', pants: '#1e293b', hair: '#713f12', axis: 'z', fixedCoord: 6.8, start: -10, span: 36, dir: 1, speed: 3.4},
  {shirt: '#f97316', pants: '#334155', hair: '#1c1917', axis: 'z', fixedCoord: 7.1, start: 12, span: 36, dir: -1, speed: 3.9},
  {shirt: '#14b8a6', pants: '#1e293b', hair: '#271a12', axis: 'x', fixedCoord: -38.5, start: -28, span: 64, dir: 1, speed: 3.8},
  {shirt: '#eab308', pants: '#334155', hair: '#111827', axis: 'x', fixedCoord: -38.5, start: 14, span: 64, dir: -1, speed: 3.6},
];

/** Lightweight Zero-Treadmill Background Roblox Pedestrian (gait phase locked to physical world displacement!) */
const AmbientPedestrianV23: React.FC<{
  spec: PedestrianSpec;
  t: number;
  idx: number;
}> = ({spec, t, idx}) => {
  const dist = (t * spec.speed) % spec.span;
  const rawPos = spec.start + spec.dir * dist;
  const half = spec.span * 0.5;
  const coord = ((rawPos + half) % spec.span + spec.span) % spec.span - half;
  const pos: [number, number, number] =
    spec.axis === 'x' ? [coord, 0, spec.fixedCoord] : [spec.fixedCoord, 0, coord];
  const rotY =
    spec.axis === 'x'
      ? spec.dir === 1
        ? Math.PI / 2
        : -Math.PI / 2
      : spec.dir === 1
        ? 0
        : Math.PI;

  const stride = (t * spec.speed * 2.1 + idx) % (Math.PI * 2);
  const swing = Math.sin(stride) * 0.55;
  const bob = Math.abs(Math.cos(stride)) * 0.08;

  return (
    <group position={[pos[0], bob, pos[2]]} rotation={[0, rotY, 0]} scale={0.86}>
      {/* Legs */}
      <mesh position={[-0.28, 0.72, 0]} rotation={[swing, 0, 0]} castShadow>
        <boxGeometry args={[0.48, 1.44, 0.5]} />
        <meshStandardMaterial color={spec.pants} roughness={0.75} />
      </mesh>
      <mesh position={[0.28, 0.72, 0]} rotation={[-swing, 0, 0]} castShadow>
        <boxGeometry args={[0.48, 1.44, 0.5]} />
        <meshStandardMaterial color={spec.pants} roughness={0.75} />
      </mesh>
      {/* Torso */}
      <mesh position={[0, 2.05, 0]} castShadow>
        <boxGeometry args={[1.15, 1.25, 0.62]} />
        <meshStandardMaterial color={spec.shirt} roughness={0.68} />
      </mesh>
      {/* Arms */}
      <mesh position={[-0.82, 2.05, 0]} rotation={[-swing * 0.8, 0, 0.08]} castShadow>
        <boxGeometry args={[0.42, 1.18, 0.44]} />
        <meshStandardMaterial color={spec.shirt} roughness={0.68} />
      </mesh>
      <mesh position={[0.82, 2.05, 0]} rotation={[swing * 0.8, 0, -0.08]} castShadow>
        <boxGeometry args={[0.42, 1.18, 0.44]} />
        <meshStandardMaterial color={spec.shirt} roughness={0.68} />
      </mesh>
      {/* Head + Hair */}
      <mesh position={[0, 3.06, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.76, 12]} />
        <meshStandardMaterial color="#F2CCA8" roughness={0.55} />
      </mesh>
      <mesh position={[0, 3.45, -0.04]} castShadow>
        <boxGeometry args={[0.88, 0.28, 0.88]} />
        <meshStandardMaterial color={spec.hair} roughness={0.6} />
      </mesh>
    </group>
  );
};

/** Instanced Rain Streaks for `rainyGlossyStreet` atmosphere */
const InstancedCityRainV23: React.FC<{t: number}> = ({t}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = 260;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({length: count}, (_, i) => ({
        x: ((i * 73) % 44) - 22,
        y0: ((i * 137) % 24),
        z: ((i * 193) % 52) - 34,
        spd: 18 + (i % 5) * 3,
      })),
    [],
  );

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    seeds.forEach((s, i) => {
      const y = 24 - ((s.y0 + t * s.spd) % 24);
      dummy.position.set(s.x, y, s.z);
      dummy.rotation.set(0, 0, 0.08);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [t, seeds, dummy]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <cylinderGeometry args={[0.018, 0.018, 1.35, 4]} />
      <meshBasicMaterial color="#e0f2fe" transparent opacity={0.5} />
    </instancedMesh>
  );
};

/**
 * Engine V23.5 Living City Traffic, Zero-Treadmill Pedestrians, Soaring Birds & Weather Layer
 */
export const CityLifeLayerV23: React.FC<{
  frame: number;
  lightsOn?: boolean;
  showRain?: boolean;
}> = ({frame, lightsOn = false, showRain = false}) => {
  const t = frame / 60;

  return (
    <group>
      {/* Two-way flowing vehicles along background cross-avenues (ZERO hero collision!) */}
      {MOVING_VEHICLES.map((v, i) => {
        const dist = (t * v.speed) % v.span;
        const half = v.span * 0.5;
        const rawX = v.startX + v.dir * dist;
        const x = ((rawX + half) % v.span + v.span) % v.span - half;
        return (
          <CityVehicleV23
            key={i}
            kind={v.kind}
            color={v.color}
            position={[x, 0, v.laneZ]}
            rotationY={v.dir === 1 ? Math.PI / 2 : -Math.PI / 2}
            wheelSpin={t * v.speed * 1.4}
            lightsOn={lightsOn}
          />
        );
      })}

      {/* 10 Zero-Treadmill Strolling City Pedestrians */}
      {PEDESTRIANS.map((p, i) => (
        <AmbientPedestrianV23 key={i} spec={p} t={t} idx={i} />
      ))}

      {/* Soaring High-Altitude Sky Birds + Distant Contrail Jet */}
      {[0, 1, 2, 3].map((bi) => {
        const ang = t * 0.55 + bi * 1.55;
        const bx = Math.cos(ang) * (14 + bi * 3);
        const bz = -30 + Math.sin(ang) * 12;
        const by = 22 + Math.sin(t * 2 + bi) * 1.2;
        const flap = Math.sin(t * 9 + bi * 2) * 0.38;
        return (
          <group key={`bird_${bi}`} position={[bx, by, bz]} rotation={[0, -ang, 0]}>
            <mesh position={[-0.28, 0, 0]} rotation={[0, 0, flap]}>
              <boxGeometry args={[0.55, 0.05, 0.18]} />
              <meshBasicMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0.28, 0, 0]} rotation={[0, 0, -flap]}>
              <boxGeometry args={[0.55, 0.05, 0.18]} />
              <meshBasicMaterial color="#1e293b" />
            </mesh>
          </group>
        );
      })}

      {/* Distant High-Altitude Jet + Contrail */}
      <group position={[((t * 7.5 + 40) % 140) - 70, 42, -78]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.35, 1.9, 8]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[-6.5, 0, 0]}>
          <boxGeometry args={[12, 0.14, 0.14]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.45} />
        </mesh>
      </group>

      {showRain && <InstancedCityRainV23 t={t} />}
    </group>
  );
};
