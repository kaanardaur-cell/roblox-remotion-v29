import React from 'react';
import {useCurrentFrame} from 'remotion';

/**
 * Stylized 3D Moody Neon Bar interior (`floorY = 0`).
 * Warm amber/crimson neon glow, dark wood bar counter, barstools, glowing shelf bottles,
 * and intimate background cafe/bar tables for cinematic loneliness shots.
 */
export const MoodyNeonBar: React.FC = () => {
  const frame = useCurrentFrame();
  const neonPulse = 1.65 + Math.sin(frame * 0.09) * 0.25;

  return (
    <group>
      {/* Dim atmospheric bar lighting */}
      <ambientLight color="#2b1e38" intensity={0.48} />
      <hemisphereLight args={['#f59e0b', '#0f172a', 0.45]} />
      <pointLight position={[0, 6.2, 2.5]} color="#ffb347" intensity={24} distance={24} decay={1.4} />
      <pointLight position={[-4.5, 5.2, -2.5]} color="#f43f5e" intensity={16} distance={18} decay={1.5} />
      <pointLight position={[4.8, 5.0, -3.5]} color="#38bdf8" intensity={12} distance={18} decay={1.5} />

      {/* Dark hardwood floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <meshStandardMaterial color="#1c1412" roughness={0.55} metalness={0.12} />
      </mesh>

      {/* Back brick/wood wall + side walls */}
      <mesh position={[0, 7, -8.5]} receiveShadow>
        <boxGeometry args={[32, 14, 0.5]} />
        <meshStandardMaterial color="#1e1726" roughness={0.85} />
      </mesh>
      <mesh position={[-12, 7, 0]}>
        <boxGeometry args={[0.5, 14, 24]} />
        <meshStandardMaterial color="#17121e" roughness={0.85} />
      </mesh>
      <mesh position={[12, 7, 0]}>
        <boxGeometry args={[0.5, 14, 24]} />
        <meshStandardMaterial color="#17121e" roughness={0.85} />
      </mesh>

      {/* Glowing Neon Wall Sign ("OPEN" / crimson-amber bars) */}
      <group position={[0, 6.6, -8.1]}>
        <mesh>
          <boxGeometry args={[6.4, 1.5, 0.14]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.52, 0.1]}>
          <boxGeometry args={[5.8, 0.12, 0.08]} />
          <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={neonPulse} />
        </mesh>
        <mesh position={[0, -0.52, 0.1]}>
          <boxGeometry args={[5.8, 0.12, 0.08]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={neonPulse} />
        </mesh>
        {[-2.2, -0.8, 0.8, 2.2].map((nx, i) => (
          <mesh key={i} position={[nx, 0, 0.1]}>
            <boxGeometry args={[0.72, 0.52, 0.08]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#fb7185' : '#fbbf24'}
              emissive={i % 2 === 0 ? '#f43f5e' : '#f59e0b'}
              emissiveIntensity={neonPulse}
            />
          </mesh>
        ))}
      </group>

      {/* Back Bottle Shelves */}
      {[3.1, 4.35].map((sy, sIdx) => (
        <group key={sIdx} position={[0, sy, -7.85]}>
          <mesh>
            <boxGeometry args={[12.5, 0.18, 0.8]} />
            <meshStandardMaterial color="#3b261b" roughness={0.6} />
          </mesh>
          {[-4.8, -3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6, 4.8].map((bx, bIdx) => (
            <mesh key={bIdx} position={[bx, 0.42, 0]}>
              <cylinderGeometry args={[0.14, 0.16, 0.72, 10]} />
              <meshStandardMaterial
                color={['#f59e0b', '#10b981', '#ef4444', '#38bdf8', '#a855f7'][(bIdx + sIdx) % 5]}
                emissive={['#78350f', '#064e3b', '#7f1d1d', '#0c4a6e', '#581c87'][(bIdx + sIdx) % 5]}
                emissiveIntensity={0.7}
                roughness={0.2}
                metalness={0.3}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Main Long Wood Bar Counter (in front of hero or beside him at z = -1.6) */}
      <group position={[0, 0, -2.2]}>
        <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[13.5, 2.9, 1.65]} />
          <meshStandardMaterial color="#3d2418" roughness={0.68} />
        </mesh>
        {/* Polished mahogany counter top */}
        <mesh position={[0, 2.98, 0.08]} castShadow receiveShadow>
          <boxGeometry args={[14.0, 0.22, 2.1]} />
          <meshStandardMaterial color="#5c3520" roughness={0.32} metalness={0.14} />
        </mesh>
        {/* Warm under-counter LED strip */}
        <mesh position={[0, 2.75, 0.92]}>
          <boxGeometry args={[13.2, 0.09, 0.08]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.9} />
        </mesh>
        {/* Single lonely glass of water/drink right in front of protagonist */}
        <group position={[0, 3.36, 0.55]}>
          <mesh>
            <cylinderGeometry args={[0.17, 0.14, 0.52, 14]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.72}
              roughness={0.1}
              metalness={0.2}
            />
          </mesh>
        </group>
      </group>

      {/* Barstools lined along the counter */}
      {[-3.4, -1.7, 0, 1.7, 3.4].map((sx, i) => (
        <group key={i} position={[sx, 0, 0.05]}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.12, 1.8, 12]} />
            <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.42, 0.48, 0.12, 16]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.88, 0]} castShadow>
            <cylinderGeometry args={[0.56, 0.52, 0.24, 18]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* Two cozy round tables in the mid-background (where happy couples sit) */}
      {[-5.6, 5.6].map((tx, i) => (
        <group key={i} position={[tx, 0, -5.2]}>
          <mesh position={[0, 1.25, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 2.5, 12]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} />
          </mesh>
          <mesh position={[0, 2.55, 0]}>
            <cylinderGeometry args={[1.35, 1.35, 0.16, 20]} />
            <meshStandardMaterial color="#4a2c1d" roughness={0.5} />
          </mesh>
          {/* Warm table candle */}
          <mesh position={[0, 2.8, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.34, 10]} />
            <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={2.2} />
          </mesh>
        </group>
      ))}

      {/* Warm Hanging Edison Pendant Lamps */}
      {[-3.2, 0, 3.2].map((lx, i) => (
        <group key={i} position={[lx, 7.6, -1.2]}>
          <mesh position={[0, 1.4, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 2.8, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh>
            <coneGeometry args={[0.55, 0.5, 14]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0, -0.25, 0]}>
            <sphereGeometry args={[0.2, 12, 12]} />
            <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={2.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
