import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {useRobloxStudTexture} from '../materials/ShadersV5';

/* ========================================================================== *
 * 1. BrickClockTower — Vibrant Clock Tower with Soft Glow Face & Neon Mode   *
 * ========================================================================== */
export const BrickClockTower: React.FC<{
  position?: [number, number, number];
  clockAngle: number;
  neonUpgrade?: boolean;
  scale?: number;
}> = ({position = [0, 0, -13], clockAngle, neonUpgrade = false, scale = 1}) => {
  const brickTex = useRobloxStudTexture(neonUpgrade ? '#1e1b4b' : '#b91c1c', 4, 10);

  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Main tower shaft */}
      <mesh position={[0, 7.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 15, 4.4]} />
        <meshStandardMaterial map={brickTex} roughness={neonUpgrade ? 0.3 : 0.72} />
      </mesh>
      {/* Trim cornice */}
      <mesh position={[0, 15.1, 0]}>
        <boxGeometry args={[4.9, 0.5, 4.9]} />
        <meshStandardMaterial color={neonUpgrade ? '#38bdf8' : '#fef3c7'} roughness={0.4} />
      </mesh>
      {/* Roof spire */}
      <mesh position={[0, 17.2, 0]} castShadow>
        <coneGeometry args={[3.4, 3.8, 4]} />
        <meshStandardMaterial color={neonUpgrade ? '#0ea5e9' : '#1e293b'} roughness={0.35} />
      </mesh>
      {/* Neon edge accents when upgraded */}
      {neonUpgrade &&
        [-2.24, 2.24].map((x, i) => (
          <mesh key={i} position={[x, 7.5, 2.24]}>
            <boxGeometry args={[0.2, 15, 0.2]} />
            <meshBasicMaterial color={i === 0 ? '#ec4899' : '#22d3ee'} />
          </mesh>
        ))}
      {/* Subtle outer clock glow halo */}
      <mesh position={[0, 11.4, 2.24]}>
        <circleGeometry args={[1.95, 28]} />
        <meshBasicMaterial
          color={neonUpgrade ? '#22d3ee' : '#fef08a'}
          transparent
          opacity={0.32}
          depthWrite={false}
        />
      </mesh>
      {/* Clock face bezel */}
      <mesh position={[0, 11.4, 2.27]}>
        <circleGeometry args={[1.65, 28]} />
        <meshStandardMaterial color={neonUpgrade ? '#22d3ee' : '#facc15'} metalness={0.7} />
      </mesh>
      <mesh position={[0, 11.4, 2.31]}>
        <circleGeometry args={[1.45, 28]} />
        <meshBasicMaterial color={neonUpgrade ? '#0f172a' : '#fffbeb'} />
      </mesh>
      {/* Minute hand */}
      <group position={[0, 11.4, 2.36]} rotation={[0, 0, -clockAngle]}>
        <mesh position={[0, 0.52, 0]}>
          <boxGeometry args={[0.12, 1.12, 0.06]} />
          <meshBasicMaterial color={neonUpgrade ? '#22d3ee' : '#0f172a'} />
        </mesh>
      </group>
      {/* Hour hand */}
      <group position={[0, 11.4, 2.38]} rotation={[0, 0, -clockAngle * 0.12]}>
        <mesh position={[0, 0.34, 0]}>
          <boxGeometry args={[0.16, 0.72, 0.06]} />
          <meshBasicMaterial color={neonUpgrade ? '#ec4899' : '#dc2626'} />
        </mesh>
      </group>
    </group>
  );
};

/* ========================================================================== *
 * 2. FireHydrant3D — Bright red blocky fire hydrant                          *
 * ========================================================================== */
export const FireHydrant3D: React.FC<{position?: [number, number, number]; scale?: number}> = ({
  position = [0, 0, 0],
  scale = 1,
}) => (
  <group position={position} scale={[scale, scale, scale]}>
    {/* Base plate */}
    <mesh position={[0, 0.12, 0]} receiveShadow>
      <cylinderGeometry args={[0.52, 0.56, 0.24, 12]} />
      <meshStandardMaterial color="#991b1b" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.85, 0]} castShadow>
      <cylinderGeometry args={[0.36, 0.42, 1.35, 14]} />
      <meshStandardMaterial color="#ef4444" roughness={0.3} />
    </mesh>
    <mesh position={[0, 1.62, 0]} castShadow>
      <sphereGeometry args={[0.4, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#dc2626" roughness={0.3} />
    </mesh>
    <mesh position={[0, 1.18, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.15, 0.15, 1.08, 10]} />
      <meshStandardMaterial color="#e2e8f0" metalness={0.65} roughness={0.3} />
    </mesh>
    <mesh position={[0, 2.02, 0]}>
      <boxGeometry args={[0.2, 0.16, 0.2]} />
      <meshStandardMaterial color="#e2e8f0" metalness={0.65} />
    </mesh>
  </group>
);

/* ========================================================================== *
 * 3. GiantHotDog3D                                                           *
 * ========================================================================== */
export const GiantHotDog3D: React.FC<{position?: [number, number, number]; rotation?: [number, number, number]}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => (
  <group position={position} rotation={rotation}>
    <mesh castShadow>
      <boxGeometry args={[1.4, 0.42, 0.56]} />
      <meshStandardMaterial color="#f59e0b" roughness={0.7} />
    </mesh>
    <mesh position={[0, 0.14, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.18, 0.18, 1.65, 10]} />
      <meshStandardMaterial color="#b91c1c" roughness={0.45} />
    </mesh>
    <mesh position={[0, 0.34, 0]}>
      <boxGeometry args={[1.2, 0.05, 0.08]} />
      <meshBasicMaterial color="#fde047" />
    </mesh>
  </group>
);

/* ========================================================================== *
 * 4. BowtiePigeon3D — Actual Stylized Blocky Pigeon (NOT a chicken!)         *
 * ========================================================================== */
export const BowtiePigeon3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  bowtieTilt?: number;
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], bowtieTilt = 0, scale = 1}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame * 0.2) * 0.04;

  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={rotation} scale={[scale, scale, scale]}>
      {/* Slender sloped dove-grey body */}
      <mesh position={[0, 0.58, 0]} rotation={[0.28, 0, 0]} castShadow>
        <boxGeometry args={[0.62, 0.56, 1.12]} />
        <meshStandardMaterial color="#64748b" roughness={0.55} />
      </mesh>
      {/* Folded dark-slate wings with twin pigeon wing bars */}
      {[-0.35, 0.35].map((wx, i) => (
        <group key={i} position={[wx, 0.62, -0.08]} rotation={[0.28, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.12, 0.44, 0.88]} />
            <meshStandardMaterial color="#475569" roughness={0.6} />
          </mesh>
          <mesh position={[i === 0 ? -0.07 : 0.07, 0.02, 0.1]}>
            <boxGeometry args={[0.02, 0.36, 0.12]} />
            <meshBasicMaterial color="#0f172a" />
          </mesh>
          <mesh position={[i === 0 ? -0.07 : 0.07, 0.02, -0.15]}>
            <boxGeometry args={[0.02, 0.36, 0.12]} />
            <meshBasicMaterial color="#0f172a" />
          </mesh>
        </group>
      ))}
      {/* Tail feathers */}
      <mesh position={[0, 0.36, -0.78]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[0.44, 0.12, 0.58]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      {/* Iridescent teal pigeon neck band */}
      <mesh position={[0, 0.96, 0.38]}>
        <cylinderGeometry args={[0.24, 0.28, 0.22, 10]} />
        <meshStandardMaterial color="#14b8a6" metalness={0.35} roughness={0.35} />
      </mesh>
      {/* Small sleek pigeon head */}
      <mesh position={[0, 1.24, 0.44]} castShadow>
        <boxGeometry args={[0.44, 0.42, 0.48]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.55} />
      </mesh>
      {/* Orange pigeon eyes with crisp black pupils */}
      {[-0.23, 0.23].map((ex, i) => (
        <group key={i} position={[ex, 1.28, 0.52]}>
          <mesh>
            <boxGeometry args={[0.03, 0.12, 0.12]} />
            <meshBasicMaterial color="#f59e0b" />
          </mesh>
          <mesh position={[i === 0 ? -0.02 : 0.02, 0, 0]}>
            <boxGeometry args={[0.02, 0.06, 0.06]} />
            <meshBasicMaterial color="#020617" />
          </mesh>
        </group>
      ))}
      {/* Small delicate charcoal pigeon beak + white cere */}
      <mesh position={[0, 1.22, 0.72]}>
        <boxGeometry args={[0.16, 0.09, 0.1]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 1.18, 0.86]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.07, 0.26, 4]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      {/* Neat Red Bowtie */}
      <group position={[0, 0.84, 0.62]} rotation={[0, 0, bowtieTilt]}>
        <mesh position={[-0.14, 0, 0]} rotation={[0, 0, -0.35]}>
          <boxGeometry args={[0.22, 0.14, 0.06]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <mesh position={[0.14, 0, 0]} rotation={[0, 0, 0.35]}>
          <boxGeometry args={[0.22, 0.14, 0.06]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <mesh>
          <boxGeometry args={[0.09, 0.09, 0.08]} />
          <meshStandardMaterial color="#b91c1c" />
        </mesh>
      </group>
      {/* Slender coral-pink pigeon legs */}
      <mesh position={[-0.14, 0.16, 0.05]}>
        <boxGeometry args={[0.07, 0.34, 0.08]} />
        <meshStandardMaterial color="#fb7185" />
      </mesh>
      <mesh position={[0.14, 0.16, 0.05]}>
        <boxGeometry args={[0.07, 0.34, 0.08]} />
        <meshStandardMaterial color="#fb7185" />
      </mesh>
    </group>
  );
};

/* ========================================================================== *
 * 5. WizardBeardOverlay3D — Clean Chin-Attached Beard (ZERO chest clipping!) *
 * ========================================================================== */
export const WizardBeardOverlay3D: React.FC<{
  position: [number, number, number];
  growth: number; // 0..1
}> = ({position, growth}) => {
  const g = Math.max(0.05, Math.min(1, growth));
  const len = 0.4 + g * 3.1;

  return (
    <group position={position}>
      {/* White aging hair cap */}
      <mesh position={[0, 0.78, 0]}>
        <boxGeometry args={[1.45, 0.38, 1.45]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.85} />
      </mesh>
      {/* Bushy white eyebrows */}
      <mesh position={[-0.26, 0.34, 0.72]}>
        <boxGeometry args={[0.34, 0.1, 0.1]} />
        <meshStandardMaterial color="#f1f5f9" />
      </mesh>
      <mesh position={[0.26, 0.34, 0.72]}>
        <boxGeometry args={[0.34, 0.1, 0.1]} />
        <meshStandardMaterial color="#f1f5f9" />
      </mesh>
      {/* Round elderly glasses */}
      <mesh position={[-0.28, 0.18, 0.74]}>
        <torusGeometry args={[0.18, 0.035, 8, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.6} />
      </mesh>
      <mesh position={[0.28, 0.18, 0.74]}>
        <torusGeometry args={[0.18, 0.035, 8, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.6} />
      </mesh>
      {/* Mustache cleanly below nose */}
      <mesh position={[0, -0.14, 0.84]}>
        <boxGeometry args={[0.92, 0.18, 0.18]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
      {/* Tapered Wizard Beard cleanly in front of torso (z = +0.96, zero shirt clipping!) */}
      <mesh position={[0, -0.28 - len * 0.5, 0.96]} castShadow>
        <boxGeometry args={[1.05, len, 0.32]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.28 - len - 0.35, 0.96]}>
        <coneGeometry args={[0.56, 0.78, 4]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.9} />
      </mesh>
    </group>
  );
};

/* ========================================================================== *
 * 6. SteamingCoffeeCafe3D — Cafe Table + Mug + Bold Rising Animated Steam    *
 * ========================================================================== */
export const SteamingCoffeeCafe3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => {
  const frame = useCurrentFrame();

  return (
    <group position={position}>
      {/* Bistro table */}
      <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.45, 1.45, 0.18, 18]} />
        <meshStandardMaterial color="#b45309" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.18, 0.28, 2.0, 10]} />
        <meshStandardMaterial color="#1e293b" metalness={0.55} />
      </mesh>
      {/* White coffee mug + handle */}
      <mesh position={[0, 2.46, 0]} castShadow>
        <cylinderGeometry args={[0.34, 0.3, 0.7, 16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.25} />
      </mesh>
      <mesh position={[0.36, 2.46, 0]}>
        <torusGeometry args={[0.18, 0.06, 8, 14]} />
        <meshStandardMaterial color="#ffffff" roughness={0.25} />
      </mesh>
      <mesh position={[0, 2.78, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.04, 14]} />
        <meshBasicMaterial color="#451a03" />
      </mesh>
      {/* 5 Bold Rising Animated Steam Puffs */}
      {[0, 1, 2, 3, 4].map((i) => {
        const life = (frame * 0.04 + i * 0.2) % 1;
        return (
          <mesh key={i} position={[Math.sin(frame * 0.14 + i * 1.8) * 0.28, 2.95 + life * 2.4, 0]}>
            <sphereGeometry args={[0.2 + life * 0.18, 12, 12]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={(1 - life) * 0.88} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ========================================================================== *
 * 7. LockInDesk3D — Clean Study Desk with Laptop & Books (Scene 6)           *
 * ========================================================================== */
export const LockInDesk3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => (
  <group position={position}>
    {/* Desk surface & legs */}
    <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
      <boxGeometry args={[4.2, 0.22, 1.8]} />
      <meshStandardMaterial color="#92400e" roughness={0.55} />
    </mesh>
    {[-1.85, 1.85].map((lx, i) => (
      <mesh key={i} position={[lx, 1.0, 0]} castShadow>
        <boxGeometry args={[0.22, 2.0, 1.6]} />
        <meshStandardMaterial color="#78350f" roughness={0.6} />
      </mesh>
    ))}
    {/* Sleek Open Laptop */}
    <mesh position={[-0.3, 2.16, 0]} castShadow>
      <boxGeometry args={[1.3, 0.08, 0.9]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.65} />
    </mesh>
    <mesh position={[-0.3, 2.6, -0.44]} rotation={[-0.22, 0, 0]} castShadow>
      <boxGeometry args={[1.3, 0.85, 0.07]} />
      <meshStandardMaterial color="#64748b" metalness={0.65} />
    </mesh>
    <mesh position={[-0.3, 2.6, -0.39]} rotation={[-0.22, 0, 0]}>
      <planeGeometry args={[1.16, 0.72]} />
      <meshBasicMaterial color="#22d3ee" />
    </mesh>
    {/* Neat stack of colorful textbooks */}
    <mesh position={[1.2, 2.24, 0.1]} castShadow>
      <boxGeometry args={[0.9, 0.24, 0.75]} />
      <meshStandardMaterial color="#2563eb" roughness={0.5} />
    </mesh>
    <mesh position={[1.22, 2.48, 0.08]} rotation={[0, 0.14, 0]} castShadow>
      <boxGeometry args={[0.85, 0.22, 0.7]} />
      <meshStandardMaterial color="#dc2626" roughness={0.5} />
    </mesh>
  </group>
);

/* ========================================================================== *
 * 8. DuctTapeX3D — Crisp silver X of duct tape cleanly aligned over mouth    *
 * ========================================================================== */
export const DuctTapeX3D: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh rotation={[0, 0, 0.44]}>
      <boxGeometry args={[0.92, 0.2, 0.05]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.35} />
    </mesh>
    <mesh rotation={[0, 0, -0.44]}>
      <boxGeometry args={[0.92, 0.2, 0.05]} />
      <meshStandardMaterial color="#e2e8f0" metalness={0.55} roughness={0.35} />
    </mesh>
  </group>
);

/* ========================================================================== *
 * 9. BlockySpaceship3D — Transforming Neon Sci-Fi Building-Ship (Scene 8)    *
 * ========================================================================== */
export const BlockySpaceship3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  accentColor?: string;
  scale?: number;
}> = ({position, rotation = [0, 0, 0], accentColor = '#22d3ee', scale = 1}) => {
  const frame = useCurrentFrame();
  const flame = 1 + Math.sin(frame * 0.85) * 0.25;

  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {/* Hull */}
      <mesh castShadow>
        <boxGeometry args={[3.4, 1.3, 5.2]} />
        <meshStandardMaterial color="#1e1b4b" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Swept neon wings */}
      <mesh position={[0, 0, -0.5]}>
        <boxGeometry args={[7.2, 0.28, 2.2]} />
        <meshStandardMaterial color="#312e81" metalness={0.55} />
      </mesh>
      <mesh position={[0, 0.16, -0.5]}>
        <boxGeometry args={[7.25, 0.08, 0.35]} />
        <meshBasicMaterial color={accentColor} />
      </mesh>
      {/* Glowing cockpit canopy */}
      <mesh position={[0, 0.82, 0.8]}>
        <boxGeometry args={[1.8, 0.65, 2.2]} />
        <meshBasicMaterial color={accentColor} />
      </mesh>
      {/* Twin rocket thruster cones */}
      {[-0.9, 0.9].map((tx, i) => (
        <mesh key={i} position={[tx, 0, -3.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, flame, 1]}>
          <coneGeometry args={[0.42, 1.8, 10]} />
          <meshBasicMaterial color="#fb923c" />
        </mesh>
      ))}
    </group>
  );
};

/* ========================================================================== *
 * 10. RocketWheelchair3D — Grandma Rose's rocket-powered hover wheelchair    *
 * ========================================================================== */
export const RocketWheelchair3D: React.FC<{position: [number, number, number]}> = ({position}) => {
  const frame = useCurrentFrame();
  const flameScale = 1 + Math.sin(frame * 0.9) * 0.25;

  return (
    <group position={position}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[1.6, 0.28, 1.5]} />
        <meshStandardMaterial color="#38bdf8" metalness={0.6} />
      </mesh>
      <mesh position={[-0.7, 2.0, 0]} castShadow>
        <boxGeometry args={[0.26, 1.7, 1.5]} />
        <meshStandardMaterial color="#0284c7" metalness={0.6} />
      </mesh>
      {[-0.85, 0.85].map((z, i) => (
        <mesh key={i} position={[0, 0.85, z]}>
          <torusGeometry args={[0.72, 0.12, 8, 20]} />
          <meshBasicMaterial color="#22d3ee" />
        </mesh>
      ))}
      {[-0.45, 0.45].map((z, i) => (
        <group key={i} position={[-1.15, 1.35, z]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.22, 0.28, 0.9, 10]} />
            <meshStandardMaterial color="#ef4444" metalness={0.7} />
          </mesh>
          <mesh position={[-0.95, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1, flameScale, 1]}>
            <coneGeometry args={[0.26, 1.3, 10]} />
            <meshBasicMaterial color="#fb923c" />
          </mesh>
        </group>
      ))}
      <mesh position={[0.1, 2.0, 0]}>
        <boxGeometry args={[0.9, 1.4, 1.0]} />
        <meshStandardMaterial color="#f472b6" />
      </mesh>
      <mesh position={[0.1, 3.1, 0]}>
        <boxGeometry args={[0.8, 0.8, 0.8]} />
        <meshStandardMaterial color="#f5d0a9" />
      </mesh>
      <mesh position={[0.1, 3.55, 0]}>
        <boxGeometry args={[0.88, 0.28, 0.88]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
    </group>
  );
};

/* ========================================================================== *
 * 11. NeonParrot3D — Full Recognizable Colorful Blocky Parrot                *
 * ========================================================================== */
export const NeonParrot3D: React.FC<{
  position?: [number, number, number];
  beakOpen?: number;
  headTilt?: number;
  scale?: number;
}> = ({position = [0, 0, 0], beakOpen = 0, headTilt = 0, scale = 1}) => (
  <group position={position} scale={[scale, scale, scale]}>
    {/* Bright green/red torso */}
    <mesh position={[0, 1.2, 0]} castShadow>
      <boxGeometry args={[1.35, 1.9, 1.2]} />
      <meshStandardMaterial color="#22c55e" roughness={0.4} />
    </mesh>
    {/* Red belly breast patch */}
    <mesh position={[0, 1.25, 0.62]}>
      <boxGeometry args={[1.0, 1.4, 0.08]} />
      <meshStandardMaterial color="#ef4444" roughness={0.4} />
    </mesh>
    {/* Red & royal-blue wings */}
    <mesh position={[-0.8, 1.2, -0.08]} castShadow>
      <boxGeometry args={[0.28, 1.55, 1.05]} />
      <meshStandardMaterial color="#ef4444" roughness={0.4} />
    </mesh>
    <mesh position={[0.8, 1.2, -0.08]} castShadow>
      <boxGeometry args={[0.28, 1.55, 1.05]} />
      <meshStandardMaterial color="#3b82f6" roughness={0.4} />
    </mesh>
    {/* Tail feathers */}
    <mesh position={[0, 0.25, -0.88]} rotation={[0.42, 0, 0]}>
      <boxGeometry args={[0.75, 1.6, 0.18]} />
      <meshStandardMaterial color="#facc15" />
    </mesh>
    {/* Claws gripping perch */}
    <mesh position={[-0.32, 0.14, 0.15]}>
      <boxGeometry args={[0.22, 0.28, 0.4]} />
      <meshStandardMaterial color="#f59e0b" />
    </mesh>
    <mesh position={[0.32, 0.14, 0.15]}>
      <boxGeometry args={[0.22, 0.28, 0.4]} />
      <meshStandardMaterial color="#f59e0b" />
    </mesh>
    {/* Head group with crest, crisp eyes & animated yellow beak */}
    <group position={[0, 2.6, 0.15]} rotation={[0, 0, headTilt]}>
      <mesh castShadow>
        <boxGeometry args={[1.22, 1.15, 1.2]} />
        <meshStandardMaterial color="#ef4444" roughness={0.4} />
      </mesh>
      {/* Tropical crest feather */}
      <mesh position={[0, 0.72, -0.1]} rotation={[-0.35, 0, 0]}>
        <boxGeometry args={[0.22, 0.48, 0.55]} />
        <meshStandardMaterial color="#facc15" />
      </mesh>
      {/* White eye patches + black pupils */}
      <mesh position={[-0.35, 0.12, 0.62]}>
        <boxGeometry args={[0.32, 0.32, 0.04]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.35, 0.12, 0.62]}>
        <boxGeometry args={[0.32, 0.32, 0.04]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[-0.35, 0.12, 0.65]}>
        <boxGeometry args={[0.15, 0.15, 0.04]} />
        <meshBasicMaterial color="#020617" />
      </mesh>
      <mesh position={[0.35, 0.12, 0.65]}>
        <boxGeometry args={[0.15, 0.15, 0.04]} />
        <meshBasicMaterial color="#020617" />
      </mesh>
      {/* Curved yellow beak */}
      <mesh position={[0, -0.06 + beakOpen * 0.14, 0.88]} rotation={[-beakOpen * 0.3, 0, 0]}>
        <boxGeometry args={[0.42, 0.3, 0.64]} />
        <meshStandardMaterial color="#facc15" roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.32 - beakOpen * 0.22, 0.8]} rotation={[beakOpen * 0.4, 0, 0]}>
        <boxGeometry args={[0.36, 0.22, 0.54]} />
        <meshStandardMaterial color="#eab308" roughness={0.3} />
      </mesh>
    </group>
  </group>
);

/* ========================================================================== *
 * 12. TopHatTRex3D — Blocky green Roblox T-Rex wearing a tiny black top hat  *
 * ========================================================================== */
export const TopHatTRex3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const frame = useCurrentFrame();
  const stride = Math.sin(frame * 0.32) * 0.45;

  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      <mesh position={[0, 3.1, 0]} rotation={[0.18, 0, 0]} castShadow>
        <boxGeometry args={[2.3, 2.4, 3.6]} />
        <meshStandardMaterial color="#16a34a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.7, -3.1]} rotation={[-0.12, 0, 0]} castShadow>
        <boxGeometry args={[1.3, 1.3, 3.2]} />
        <meshStandardMaterial color="#15803d" roughness={0.6} />
      </mesh>
      <group position={[0, 4.9, 2.3]}>
        <mesh castShadow>
          <boxGeometry args={[1.95, 1.65, 2.5]} />
          <meshStandardMaterial color="#22c55e" roughness={0.55} />
        </mesh>
        <mesh position={[-0.99, 0.32, 0.25]}>
          <boxGeometry args={[0.06, 0.3, 0.3]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
        <mesh position={[0.99, 0.32, 0.25]}>
          <boxGeometry args={[0.06, 0.3, 0.3]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
        <mesh position={[0, -0.82, 0.6]}>
          <boxGeometry args={[1.5, 0.24, 1.4]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        {/* Classy Tiny Black Top Hat */}
        <group position={[0, 0.96, -0.25]}>
          <mesh>
            <cylinderGeometry args={[0.82, 0.82, 0.1, 16]} />
            <meshStandardMaterial color="#090d16" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.52, 0]}>
            <cylinderGeometry args={[0.52, 0.48, 0.95, 16]} />
            <meshStandardMaterial color="#090d16" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.54, 0.54, 0.16, 16]} />
            <meshStandardMaterial color="#facc15" metalness={0.8} />
          </mesh>
        </group>
      </group>
      <mesh position={[-1.3, 3.1, 1.5]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.35, 0.85, 0.35]} />
        <meshStandardMaterial color="#22c55e" />
      </mesh>
      <mesh position={[1.3, 3.1, 1.5]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.35, 0.85, 0.35]} />
        <meshStandardMaterial color="#22c55e" />
      </mesh>
      <group position={[-0.9, 2.0, -0.2]} rotation={[stride, 0, 0]}>
        <mesh position={[0, -1.0, 0]} castShadow>
          <boxGeometry args={[0.95, 2.0, 1.1]} />
          <meshStandardMaterial color="#15803d" />
        </mesh>
      </group>
      <group position={[0.9, 2.0, -0.2]} rotation={[-stride, 0, 0]}>
        <mesh position={[0, -1.0, 0]} castShadow>
          <boxGeometry args={[0.95, 2.0, 1.1]} />
          <meshStandardMaterial color="#15803d" />
        </mesh>
      </group>
    </group>
  );
};

/* ========================================================================== *
 * 13. RedLegoBrick3D — Realistic Proportioned Glowing Red 2x4 Lego Brick     *
 * ========================================================================== */
export const RedLegoBrick3D: React.FC<{position?: [number, number, number]; scale?: number}> = ({
  position = [0, 0, 0],
  scale = 0.65,
}) => (
  <group position={position} scale={[scale, scale, scale]}>
    <mesh position={[0, 0.24, 0]} castShadow>
      <boxGeometry args={[1.6, 0.48, 0.82]} />
      <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.42} roughness={0.2} />
    </mesh>
    {[-0.56, -0.19, 0.19, 0.56].map((sx, c) =>
      [-0.2, 0.2].map((sz, r) => (
        <mesh key={`${r}-${c}`} position={[sx, 0.56, sz]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 0.18, 12]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.42} roughness={0.2} />
        </mesh>
      )),
    )}
  </group>
);

/* ========================================================================== *
 * 14. TimeSpeedHUD — Crisp Pop-In Persistent Top Pill (top: 84px safe zone)  *
 * ========================================================================== */
export type SpeedTier = '1x' | '2x' | '10x' | '1,000x' | '999,999,999x' | '∞x';

const TIER_STYLES: Record<SpeedTier, {color: string; border: string; spin: number; shake: number}> = {
  '1x': {color: '#4ade80', border: '#22c55e', spin: 2, shake: 0},
  '2x': {color: '#fde047', border: '#facc15', spin: 6, shake: 0},
  '10x': {color: '#fb923c', border: '#f97316', spin: 18, shake: 2.5},
  '1,000x': {color: '#f87171', border: '#ef4444', spin: 42, shake: 5.5},
  '999,999,999x': {color: '#fde047', border: '#ef4444', spin: 90, shake: 8},
  '∞x': {color: '#38bdf8', border: '#ffffff', spin: 140, shake: 10},
};

export const TimeSpeedHUD: React.FC<{tier: SpeedTier; popTriggerFrames?: number[]}> = ({
  tier,
  popTriggerFrames = [],
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const st = TIER_STYLES[tier];

  // Find latest speed jump trigger for spring pop-in animation
  let latestAge = 999;
  for (const tf of popTriggerFrames) {
    const d = frame - tf;
    if (d >= 0 && d < latestAge) latestAge = d;
  }
  const popScale =
    latestAge < 18
      ? spring({
          frame: latestAge,
          fps,
          config: {damping: 10, stiffness: 320, mass: 0.45},
          from: 1.32,
          to: 1.0,
        })
      : 1.0;

  const jx = st.shake > 0 ? Math.sin(frame * 2.3) * st.shake : 0;
  const jy = st.shake > 0 ? Math.cos(frame * 2.9) * (st.shake * 0.5) : 0;
  const handDeg = (frame * st.spin) % 360;

  return (
    <div
      style={{
        position: 'absolute',
        top: 84,
        left: '50%',
        transform: `translateX(-50%) translate(${jx}px, ${jy}px) scale(${popScale})`,
        zIndex: 55,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          backgroundColor: 'rgba(9, 13, 22, 0.9)',
          border: `4px solid ${st.border}`,
          borderRadius: 999,
          padding: '12px 30px',
          boxShadow: `0 8px 28px rgba(0,0,0,0.55), 0 0 24px ${st.border}88`,
          whiteSpace: 'nowrap',
        }}
      >
        <svg width="42" height="42" viewBox="0 0 46 46">
          <circle cx="23" cy="23" r="19" fill="#0f172a" stroke={st.color} strokeWidth="4" />
          <line
            x1="23"
            y1="23"
            x2={23 + Math.sin((handDeg * Math.PI) / 180) * 13}
            y2={23 - Math.cos((handDeg * Math.PI) / 180) * 13}
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="23" cy="23" r="3" fill={st.color} />
        </svg>
        <div
          style={{
            fontFamily: 'Impact, "Arial Black", sans-serif',
            fontSize: 38,
            letterSpacing: 1.5,
            color: '#f8fafc',
          }}
        >
          TIME SPEED: <span style={{color: st.color, fontSize: 44}}>{tier}</span>
        </div>
      </div>
    </div>
  );
};
