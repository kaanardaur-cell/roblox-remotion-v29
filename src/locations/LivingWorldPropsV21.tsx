import React, {useMemo} from 'react';
import * as THREE from 'three';

function detHash(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * 1. Engine V21 Wind-Swaying Lush Stylized Tree (Emerald / Sakura Pink / Golden Autumn / Frosted Winter)
 * Deterministically sways with `frame` so foliage breathes organically in Remotion 60fps renders!
 */
export const WindTreeV21: React.FC<{
  frame: number;
  position: [number, number, number];
  scale?: number;
  seed?: number;
  variant?: 'emerald' | 'sakura' | 'autumn' | 'winter';
}> = ({frame, position, scale = 1, seed = 1, variant = 'emerald'}) => {
  const t = frame / 60;
  const swayZ = Math.sin(t * 1.65 + seed * 2.3) * 0.045 + Math.sin(t * 3.1 + seed) * 0.014;
  const swayX = Math.cos(t * 1.35 + seed * 1.7) * 0.03;

  const palette =
    variant === 'sakura'
      ? ['#f9a8d4', '#fbcfe8', '#f472b6']
      : variant === 'autumn'
        ? ['#ea580c', '#f59e0b', '#dc2626']
        : variant === 'winter'
          ? ['#335c52', '#cbd5e1', '#e2e8f0']
          : ['#15803d', '#22c55e', '#166534'];

  const puffs = useMemo(
    () => [
      [0, 3.85, 0, 1.35, 0],
      [-0.85, 3.35, 0.4, 0.98, 1],
      [0.88, 3.4, -0.32, 1.02, 2],
      [0.35, 3.55, 0.82, 0.92, 1],
      [-0.45, 3.5, -0.78, 0.94, 0],
      [0.05, 4.55, 0.1, 0.88, 1],
    ],
    [],
  );

  return (
    <group position={position} scale={scale}>
      {/* Stone sidewalk tree-pit border */}
      <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
        <boxGeometry args={[1.65, 0.28, 1.65]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.285, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.38, 1.38]} />
        <meshStandardMaterial color="#451a03" roughness={0.95} />
      </mesh>

      {/* Sculpted tapered bark trunk */}
      <mesh position={[0, 1.65, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.34, 3.1, 10]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.92} />
      </mesh>

      {/* Wind-swaying multi-layered foliage crown */}
      <group position={[0, 0.2, 0]} rotation={[swayX, seed * 0.7, swayZ]}>
        {puffs.map(([px, py, pz, r, cIdx], idx) => (
          <mesh key={idx} position={[px, py, pz]} castShadow receiveShadow>
            <dodecahedronGeometry args={[r, 1]} />
            <meshPhysicalMaterial
              color={palette[cIdx]}
              roughness={0.78}
              sheen={0.35}
              sheenRoughness={0.75}
              sheenColor={variant === 'sakura' ? '#fff1f2' : '#dcfce7'}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * 2. Cozy Sidewalk Cafe Bistro Patio (Wrought-Iron Table, Chairs, Striped Umbrella + Steaming Coffee!)
 */
export const SidewalkCafePatioV21: React.FC<{
  frame: number;
  position: [number, number, number];
  rotationY?: number;
  umbrellaColor?: string;
  isNight?: boolean;
}> = ({frame, position, rotationY = 0, umbrellaColor = '#dc2626', isNight = false}) => {
  const t = frame / 60;
  const umbrellaTilt = Math.sin(t * 1.9 + position[2]) * 0.028;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Round Bistro Table */}
      <mesh position={[0, 0.56, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 1.12, 10]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.42, 0.46, 0.08, 14]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.12, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.74, 0.74, 0.08, 20]} />
        <meshPhysicalMaterial color="#f8fafc" roughness={0.28} clearcoat={0.45} />
      </mesh>

      {/* Two Steaming Ceramic Espresso Cups + Animated Rising Steam Wisps */}
      {[
        [-0.26, 0.16],
        [0.24, -0.18],
      ].map(([cx, cz], cIdx) => {
        const steamCycle = ((t * 0.9 + cIdx * 0.45) % 1);
        return (
          <group key={cIdx} position={[cx, 1.24, cz]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.08, 0.065, 0.16, 12]} />
              <meshPhysicalMaterial color={cIdx === 0 ? '#fef3c7' : '#ffffff'} roughness={0.2} clearcoat={0.7} />
            </mesh>
            {/* Dark coffee surface */}
            <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.068, 10]} />
              <meshStandardMaterial color="#3b1d0a" roughness={0.18} />
            </mesh>
            {/* Rising animated steam puff */}
            <mesh
              position={[Math.sin(t * 3 + cIdx) * 0.04, 0.16 + steamCycle * 0.45, 0]}
              scale={0.7 + steamCycle * 0.8}
            >
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshBasicMaterial
                color="#ffffff"
                transparent
                opacity={(1 - steamCycle) * 0.38}
                depthWrite={false}
              />
            </mesh>
          </group>
        );
      })}

      {/* Warm Glowing Cafe Table Lantern (glows richly at sunset/night!) */}
      <mesh position={[0, 1.28, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.22, 10]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#f59e0b"
          emissiveIntensity={isNight ? 3.2 : 0.7}
          roughness={0.2}
        />
      </mesh>

      {/* Two Bistro Chairs flanking the table */}
      {[-0.95, 0.95].map((chX, idx) => (
        <group key={idx} position={[chX, 0, 0]} rotation={[0, chX < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <mesh position={[0, 0.64, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.62, 0.07, 0.58]} />
            <meshStandardMaterial color="#92400e" roughness={0.65} />
          </mesh>
          <mesh position={[0, 1.05, -0.26]} castShadow>
            <boxGeometry args={[0.62, 0.76, 0.07]} />
            <meshStandardMaterial color="#92400e" roughness={0.65} />
          </mesh>
          {[
            [-0.25, -0.24],
            [0.25, -0.24],
            [-0.25, 0.24],
            [0.25, 0.24],
          ].map(([lx, lz], li) => (
            <mesh key={li} position={[lx, 0.32, lz]}>
              <cylinderGeometry args={[0.026, 0.026, 0.64, 8]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Tall Striped Cafe Patio Umbrella gently swaying in breeze */}
      <group position={[0, 1.15, 0]} rotation={[umbrellaTilt, 0, umbrellaTilt * 0.8]}>
        <mesh position={[0, 1.15, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 2.35, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.25, 0]} castShadow>
          <coneGeometry args={[1.68, 0.62, 10]} />
          <meshPhysicalMaterial color={umbrellaColor} roughness={0.72} sheen={0.35} />
        </mesh>
        <mesh position={[0, 2.27, 0]} rotation={[0, Math.PI / 10, 0]}>
          <coneGeometry args={[1.69, 0.6, 5]} />
          <meshPhysicalMaterial color="#fffbeb" roughness={0.72} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * 3. Animated Street Traffic Light Pole (cycles cleanly Red -> Green -> Amber!)
 */
export const TrafficLightV21: React.FC<{
  frame: number;
  position: [number, number, number];
  rotationY?: number;
}> = ({frame, position, rotationY = 0}) => {
  const phase = (frame % 360) / 360;
  const activeIdx = phase < 0.46 ? 2 : phase < 0.62 ? 1 : 0; // 0=red, 1=amber, 2=green
  const colors = ['#ef4444', '#f59e0b', '#22c55e'];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 3.2, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.14, 6.4, 12]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.38} />
      </mesh>
      {/* Traffic signal housing box */}
      <mesh position={[0, 5.65, 0.22]} castShadow>
        <boxGeometry args={[0.56, 1.48, 0.42]} />
        <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.4} />
      </mesh>
      {colors.map((col, idx) => {
        const isLit = idx === activeIdx;
        return (
          <mesh key={idx} position={[0, 6.08 - idx * 0.43, 0.44]}>
            <sphereGeometry args={[0.145, 14, 12]} />
            <meshStandardMaterial
              color={isLit ? col : '#1e293b'}
              emissive={col}
              emissiveIntensity={isLit ? 3.4 : 0.08}
              roughness={0.18}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * 4. Illuminated Retro Street Drink Vending Machine (adds rich Japanese/Pixar street life!)
 */
export const RetroVendingMachineV21: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  accentColor?: string;
  isNight?: boolean;
}> = ({position, rotationY = 0, accentColor = '#e11d48', isNight = false}) => {
  const canColors = ['#ef4444', '#38bdf8', '#22c55e', '#facc15', '#a855f7', '#fb923c'];
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main Cabinet */}
      <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.55, 2.9, 0.96]} />
        <meshPhysicalMaterial color={accentColor} roughness={0.32} clearcoat={0.55} />
      </mesh>
      {/* Illuminated Glass Display Interior */}
      <mesh position={[-0.14, 1.85, 0.46]}>
        <boxGeometry args={[1.05, 1.48, 0.08]} />
        <meshStandardMaterial
          color="#e0f2fe"
          emissive="#bae6fd"
          emissiveIntensity={isNight ? 1.8 : 0.75}
          roughness={0.12}
        />
      </mesh>
      {/* Colorful Mini Soda Cans Row */}
      {[0, 1, 2].map((row) =>
        [0, 1, 2, 3, 4].map((col) => (
          <mesh
            key={`${row}_${col}`}
            position={[-0.5 + col * 0.18, 2.28 - row * 0.42, 0.51]}
          >
            <cylinderGeometry args={[0.048, 0.048, 0.18, 8]} />
            <meshStandardMaterial color={canColors[(row * 5 + col) % canColors.length]} roughness={0.3} metalness={0.4} />
          </mesh>
        )),
      )}
      {/* Dispense Hatch + Glowing Keypad */}
      <mesh position={[-0.14, 0.58, 0.49]}>
        <boxGeometry args={[1.02, 0.48, 0.06]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      <mesh position={[0.54, 1.55, 0.49]}>
        <boxGeometry args={[0.24, 0.58, 0.05]} />
        <meshStandardMaterial color="#1e293b" emissive="#38bdf8" emissiveIntensity={isNight ? 1.4 : 0.4} />
      </mesh>
    </group>
  );
};

/**
 * 5. Classic Red Fire Hydrant + Cast-Iron Trash Bin + Sidewalk Flower Planter
 */
export const FireHydrantV21: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.46, 0]} castShadow>
      <cylinderGeometry args={[0.16, 0.2, 0.92, 12]} />
      <meshPhysicalMaterial color="#dc2626" roughness={0.32} clearcoat={0.5} />
    </mesh>
    <mesh position={[0, 0.96, 0]} castShadow>
      <sphereGeometry args={[0.18, 12, 10]} />
      <meshPhysicalMaterial color="#dc2626" roughness={0.32} clearcoat={0.5} />
    </mesh>
    <mesh position={[0, 0.62, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.08, 0.08, 0.48, 10]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.3} />
    </mesh>
  </group>
);

export const FlowerPlanterBoxV21: React.FC<{
  frame: number;
  position: [number, number, number];
  rotationY?: number;
}> = ({frame, position, rotationY = 0}) => {
  const sway = Math.sin(frame / 28 + position[0] + position[2]) * 0.05;
  const flowerColors = ['#fb7185', '#facc15', '#c084fc', '#f472b6', '#fb923c'];
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.95, 0.68, 0.78]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.66, 0]}>
        <boxGeometry args={[1.82, 0.08, 0.66]} />
        <meshStandardMaterial color="#3b1d0a" roughness={0.95} />
      </mesh>
      <group position={[0, 0.72, 0]} rotation={[0, 0, sway]}>
        {[-0.68, -0.34, 0, 0.34, 0.68].map((fx, i) => (
          <group key={i} position={[fx, 0, (i % 2 === 0 ? 1 : -1) * 0.1]}>
            <mesh position={[0, 0.18, 0]} castShadow>
              <dodecahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#16a34a' : '#22c55e'} roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.38, 0.04]}>
              <sphereGeometry args={[0.1, 8, 8]} />
              <meshStandardMaterial color={flowerColors[i % flowerColors.length]} roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/**
 * 6. Overhead Warm Edison Bistro Festoon String Lights (true catenary curve cable + glowing bulbs, high at y = 8.4..9.4!)
 */
export const OverheadBistroStringLightsV21: React.FC<{
  frame: number;
  zPositions?: number[];
  isNight?: boolean;
}> = ({frame, zPositions = [-22, -14, -6, 2], isNight = false}) => {
  const t = frame / 60;
  return (
    <group>
      {zPositions.map((z, sIdx) => {
        const swayZ = Math.sin(t * 1.4 + sIdx * 1.5) * 0.14;
        const bulbs = 9;
        const pts: Array<[number, number]> = [];
        for (let bIdx = 0; bIdx < bulbs; bIdx++) {
          const u = bIdx / (bulbs - 1);
          const x = -6.8 + u * 13.6;
          const sag = Math.sin(u * Math.PI) * 0.95;
          pts.push([x, 9.35 - sag]);
        }
        return (
          <group key={sIdx} position={[0, 0, z + swayZ]}>
            {pts.map(([x, y], bIdx) => (
              <group key={bIdx} position={[x, y, 0]}>
                {/* Bulb socket */}
                <mesh position={[0, 0.11, 0]}>
                  <cylinderGeometry args={[0.035, 0.045, 0.1, 8]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.6} />
                </mesh>
                {/* Warm Edison glass bulb */}
                <mesh position={[0, 0, 0]}>
                  <sphereGeometry args={[0.095, 10, 8]} />
                  <meshStandardMaterial
                    color="#fffbeb"
                    emissive="#fbbf24"
                    emissiveIntensity={isNight ? 3.8 : 1.1}
                    roughness={0.15}
                  />
                </mesh>
              </group>
            ))}
            {/* True Catenary Cord Segments linking bulb-to-bulb smoothly! */}
            {pts.slice(0, -1).map(([x1, y1], segIdx) => {
              const [x2, y2] = pts[segIdx + 1];
              const mx = (x1 + x2) * 0.5;
              const my = (y1 + y2) * 0.5 + 0.14;
              const len = Math.hypot(x2 - x1, y2 - y1);
              const ang = Math.atan2(y2 - y1, x2 - x1);
              return (
                <mesh key={`seg_${segIdx}`} position={[mx, my, 0]} rotation={[0, 0, ang]}>
                  <boxGeometry args={[len + 0.02, 0.03, 0.03]} />
                  <meshBasicMaterial color="#1e293b" />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};

/**
 * 7. Animated Flock of 3D Soaring Birds gliding across the sunlit mountain valley sky!
 */
export const SoaringBirdsFlockV21: React.FC<{frame: number; yBase?: number}> = ({
  frame,
  yBase = 16.5,
}) => {
  const t = frame / 60;
  const birds = useMemo(
    () => [
      {offsetX: 0, offsetY: 0, offsetZ: 0, phase: 0, scale: 1.0},
      {offsetX: -2.4, offsetY: 0.9, offsetZ: -1.6, phase: 1.1, scale: 0.85},
      {offsetX: 2.8, offsetY: 0.5, offsetZ: -2.2, phase: 2.2, scale: 0.92},
      {offsetX: -4.8, offsetY: 1.7, offsetZ: -3.5, phase: 3.4, scale: 0.78},
      {offsetX: 5.2, offsetY: 1.2, offsetZ: -4.1, phase: 4.5, scale: 0.8},
    ],
    [],
  );

  const flockX = ((t * 3.2 + 26) % 56) - 28;

  return (
    <group position={[flockX, yBase, -26]}>
      {birds.map((b, i) => {
        const flap = Math.sin(t * 9.5 + b.phase) * 0.58;
        const bob = Math.cos(t * 9.5 + b.phase) * 0.14;
        return (
          <group
            key={i}
            position={[b.offsetX, b.offsetY + bob, b.offsetZ]}
            scale={b.scale}
          >
            {/* Left & Right Flapping Wings */}
            <mesh position={[-0.32, 0, 0]} rotation={[0, 0, flap]}>
              <boxGeometry args={[0.64, 0.04, 0.24]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} />
            </mesh>
            <mesh position={[0.32, 0, 0]} rotation={[0, 0, -flap]}>
              <boxGeometry args={[0.64, 0.04, 0.24]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/**
 * 8. Deterministic Living Nature Particles (Cherry Blossom Petals / Autumn Leaves / Snow / Sunlit Pollen)
 */
export const FallingNatureParticlesV21: React.FC<{
  frame: number;
  mode: 'sakura' | 'leaves' | 'snow' | 'pollen';
  count?: number;
}> = ({frame, mode, count = 64}) => {
  const t = frame / 60;
  const items = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: (detHash(i * 11.3) - 0.5) * 26,
        y: detHash(i * 29.7) * 14,
        z: -20 + detHash(i * 47.1) * 30,
        speed: 0.75 + detHash(i * 7.9) * 1.15,
        swayFreq: 1.4 + detHash(i * 19.1) * 1.8,
        phase: detHash(i * 61.3) * Math.PI * 2,
        size: mode === 'snow' ? 0.065 : mode === 'pollen' ? 0.055 : 0.12,
      });
    }
    return arr;
  }, [count, mode]);

  const palette =
    mode === 'sakura'
      ? ['#fbcfe8', '#f9a8d4', '#fdf2f8']
      : mode === 'leaves'
        ? ['#ea580c', '#f59e0b', '#dc2626']
        : mode === 'snow'
          ? ['#ffffff', '#e0f2fe']
          : ['#fef08a', '#fde68a', '#ffffff'];

  return (
    <group>
      {items.map((p, i) => {
        const y =
          mode === 'pollen'
            ? ((p.y + t * p.speed * 0.4) % 12) + 0.5
            : 13.5 - ((p.y + t * p.speed * 1.4) % 13.5);
        const x = p.x + Math.sin(t * p.swayFreq + p.phase) * 0.85;
        const rotX = t * 2.1 + p.phase;
        const rotZ = t * 1.7 + p.phase;
        return (
          <mesh key={i} position={[x, y, p.z]} rotation={[rotX, rotZ, 0]}>
            {mode === 'sakura' || mode === 'leaves' ? (
              <planeGeometry args={[p.size * 1.4, p.size]} />
            ) : (
              <sphereGeometry args={[p.size, 6, 6]} />
            )}
            <meshBasicMaterial
              color={palette[i % palette.length]}
              transparent
              opacity={mode === 'pollen' ? 0.65 : 0.88}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * 9. Wet Glossy Clearcoat Rain Puddles on Asphalt (reflecting sky, neon & streetlamps!)
 */
export const ReflectiveRainPuddlesV21: React.FC<{opacity?: number}> = ({opacity = 0.72}) => {
  const puddles: Array<[number, number, number, number, number]> = [
    [-2.4, -4.5, 1.9, 1.1, 0.25],
    [2.6, -11.2, 2.3, 1.3, -0.18],
    [-1.8, 4.2, 1.6, 0.95, 0.4],
    [2.1, 1.5, 1.4, 0.85, -0.35],
    [-2.8, -16.5, 2.2, 1.2, 0.1],
  ];
  return (
    <group>
      {puddles.map(([px, pz, sx, sz, rot], i) => (
        <mesh
          key={i}
          position={[px, 0.026, pz]}
          rotation={[-Math.PI / 2, 0, rot]}
          scale={[sx, sz, 1]}
        >
          <circleGeometry args={[1, 24]} />
          <meshPhysicalMaterial
            color="#0b1324"
            roughness={0.04}
            metalness={0.78}
            clearcoat={1.0}
            clearcoatRoughness={0.02}
            transparent
            opacity={opacity}
          />
        </mesh>
      ))}
    </group>
  );
};
