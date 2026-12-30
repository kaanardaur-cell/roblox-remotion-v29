import React from 'react';
import {useCurrentFrame} from 'remotion';

export interface VehicleProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  wheelSpinSpeed?: number;
}

/* ========================================================================== *
 * 1. PoliceCar3D — Blocky Roblox Police Cruiser with Flashing Siren Bar      *
 * ========================================================================== */
export const PoliceCar3D: React.FC<VehicleProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  wheelSpinSpeed = 0.25,
}) => {
  const frame = useCurrentFrame();
  const redOn = Math.floor(frame / 6) % 2 === 0;

  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {/* Chassis */}
      <mesh position={[0, 1.05, 0]} castShadow>
        <boxGeometry args={[3.2, 1.05, 6.4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.35} />
      </mesh>
      {/* White doors mid section */}
      <mesh position={[0, 1.08, 0.1]} castShadow>
        <boxGeometry args={[3.26, 0.95, 2.6]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      {/* Cabin */}
      <mesh position={[0, 2.05, -0.25]} castShadow>
        <boxGeometry args={[2.8, 1.05, 3.0]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      {/* Windshield */}
      <mesh position={[0, 2.05, 1.28]}>
        <boxGeometry args={[2.5, 0.78, 0.12]} />
        <meshStandardMaterial color="#38bdf8" metalness={0.6} roughness={0.15} />
      </mesh>
      {/* Flashing Red / Blue Siren Bar */}
      <mesh position={[-0.65, 2.75, -0.15]}>
        <boxGeometry args={[0.95, 0.34, 0.45]} />
        <meshBasicMaterial color={redOn ? '#ef4444' : '#7f1d1d'} />
      </mesh>
      <mesh position={[0.65, 2.75, -0.15]}>
        <boxGeometry args={[0.95, 0.34, 0.45]} />
        <meshBasicMaterial color={redOn ? '#1e3a8a' : '#38bdf8'} />
      </mesh>
      {/* Headlights */}
      <mesh position={[-1.05, 1.1, 3.22]}>
        <boxGeometry args={[0.65, 0.32, 0.08]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      <mesh position={[1.05, 1.1, 3.22]}>
        <boxGeometry args={[0.65, 0.32, 0.08]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      {/* 4 Wheels */}
      {[
        [-1.65, 0.55, 2.0],
        [1.65, 0.55, 2.0],
        [-1.65, 0.55, -2.0],
        [1.65, 0.55, -2.0],
      ].map(([wx, wy, wz], idx) => (
        <mesh key={idx} position={[wx, wy, wz]} rotation={[frame * wheelSpinSpeed, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.55, 0.55, 0.42, 12]} />
          <meshStandardMaterial color="#111827" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

/* ========================================================================== *
 * 2. GoldSupercar3D — Sleek Blocky Gold Lambo-style Supercar                 *
 * ========================================================================== */
export const GoldSupercar3D: React.FC<VehicleProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  wheelSpinSpeed = 0.3,
}) => {
  const frame = useCurrentFrame();

  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {/* Low wide metallic gold body */}
      <mesh position={[0, 0.88, 0]} castShadow>
        <boxGeometry args={[3.5, 0.78, 6.8]} />
        <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.18} />
      </mesh>
      {/* Sloped cabin */}
      <mesh position={[0, 1.55, -0.35]} castShadow>
        <boxGeometry args={[2.75, 0.72, 2.9]} />
        <meshStandardMaterial color="#eab308" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Dark tinted glass */}
      <mesh position={[0, 1.56, 1.12]}>
        <boxGeometry args={[2.5, 0.56, 0.12]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Rear spoiler */}
      <mesh position={[0, 1.72, -3.1]} castShadow>
        <boxGeometry args={[3.4, 0.14, 0.55]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} />
      </mesh>
      {/* Neon underglow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[3.8, 7.0]} />
        <meshBasicMaterial color="#fef08a" transparent opacity={0.35} />
      </mesh>
      {/* Wheels */}
      {[
        [-1.75, 0.52, 2.1],
        [1.75, 0.52, 2.1],
        [-1.75, 0.52, -2.1],
        [1.75, 0.52, -2.1],
      ].map(([wx, wy, wz], idx) => (
        <mesh key={idx} position={[wx, wy, wz]} rotation={[frame * wheelSpinSpeed, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.52, 0.52, 0.45, 14]} />
          <meshStandardMaterial color="#090d16" roughness={0.75} />
        </mesh>
      ))}
    </group>
  );
};

/* ========================================================================== *
 * 3. UFO3D — Hovering Saucer with Pulsing Green Tractor Beam                 *
 * ========================================================================== */
export const UFO3D: React.FC<VehicleProps & {beamActive?: boolean}> = ({
  position = [0, 8, 0],
  rotation = [0, 0, 0],
  scale = 1,
  beamActive = true,
}) => {
  const frame = useCurrentFrame();
  const hoverY = Math.sin(frame * 0.12) * 0.35;

  return (
    <group position={[position[0], position[1] + hoverY, position[2]]} rotation={rotation} scale={[scale, scale, scale]}>
      <mesh rotation={[0, frame * 0.06, 0]} castShadow>
        <cylinderGeometry args={[1.4, 3.6, 0.9, 18]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.7, 0]}>
        <sphereGeometry args={[1.5, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.65} roughness={0.1} />
      </mesh>
      {beamActive && (
        <mesh position={[0, -4.5, 0]}>
          <coneGeometry args={[2.8, 8.2, 16, 1, true]} />
          <meshBasicMaterial color="#4ade80" transparent opacity={0.28} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

/* ========================================================================== *
 * 4. Helicopter3D — Blocky Chopper with Spinning Top & Tail Rotors           *
 * ========================================================================== */
export const Helicopter3D: React.FC<VehicleProps> = ({
  position = [0, 6, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const hoverY = Math.sin(frame * 0.15) * 0.25;

  return (
    <group position={[position[0], position[1] + hoverY, position[2]]} rotation={rotation} scale={[scale, scale, scale]}>
      <mesh castShadow>
        <boxGeometry args={[2.6, 2.0, 4.4]} />
        <meshStandardMaterial color="#dc2626" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.25, 2.22]}>
        <boxGeometry args={[2.2, 1.1, 0.12]} />
        <meshStandardMaterial color="#38bdf8" metalness={0.5} roughness={0.15} />
      </mesh>
      <mesh position={[0, 0.2, -4.0]} castShadow>
        <boxGeometry args={[0.55, 0.65, 3.8]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.45} />
      </mesh>
      {/* Spinning Main Rotor */}
      <group position={[0, 1.35, 0]} rotation={[0, frame * 0.85, 0]}>
        <mesh>
          <boxGeometry args={[8.4, 0.08, 0.35]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh>
          <boxGeometry args={[0.35, 0.08, 8.4]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      </group>
    </group>
  );
};
