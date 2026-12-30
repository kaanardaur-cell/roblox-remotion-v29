import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Cinematic Midnight Moonlit Beach (`floorY = 0`).
 * Dark shimmering ocean with animated gentle waves, wet sand shoreline,
 * glowing full moon with water shimmer path, and starry midnight sky.
 */
export const MoonlitBeach: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const waveZ = -5.4 + Math.sin(t * 1.45) * 0.75;
  const waveFoamOpacity = 0.32 + Math.sin(t * 1.45 + 0.8) * 0.16;

  const stars = useMemo(
    () =>
      Array.from({length: 48}, (_, i) => ({
        x: (hash01(i * 19 + 1) - 0.5) * 90,
        y: 12 + hash01(i * 29 + 2) * 28,
        z: -48 - hash01(i * 11 + 3) * 18,
        r: 0.09 + hash01(i * 13 + 4) * 0.1,
      })),
    [],
  );

  return (
    <group>
      {/* Cool moonlight + warm subtle fill on protagonist face */}
      <ambientLight color="#334155" intensity={0.45} />
      <hemisphereLight args={['#38bdf8', '#0f172a', 0.52]} />
      <directionalLight
        position={[-10, 22, -16]}
        color="#bae6fd"
        intensity={1.55}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[0, 5.5, 6.5]} color="#cbd5e1" intensity={14} distance={22} decay={1.5} />

      {/* Midnight Sky Backdrop */}
      <mesh position={[0, 22, -68]}>
        <planeGeometry args={[180, 90]} />
        <meshBasicMaterial color="#090e1f" />
      </mesh>

      {/* Glowing Full Moon */}
      <mesh position={[0, 19.5, -56]}>
        <sphereGeometry args={[4.2, 24, 24]} />
        <meshBasicMaterial color="#f1f5f9" />
      </mesh>
      <mesh position={[0, 19.5, -56.4]}>
        <sphereGeometry args={[5.4, 24, 24]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.14} depthWrite={false} />
      </mesh>

      {/* Stars */}
      {stars.map((s, i) => (
        <mesh key={i} position={[s.x, s.y, s.z]}>
          <sphereGeometry args={[s.r, 6, 6]} />
          <meshBasicMaterial color="#e2e8f0" />
        </mesh>
      ))}

      {/* Wet Moonlit Sand Beach (y = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 8]} receiveShadow>
        <planeGeometry args={[120, 34]} />
        <meshStandardMaterial color="#333947" roughness={0.62} metalness={0.18} />
      </mesh>

      {/* Dark Ocean Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, -36]}>
        <planeGeometry args={[160, 62]} />
        <meshStandardMaterial color="#0a192f" roughness={0.18} metalness={0.65} />
      </mesh>

      {/* Animated Rolling Shoreline Foam */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, waveZ]}>
        <planeGeometry args={[120, 1.85]} />
        <meshBasicMaterial
          color="#cbd5e1"
          transparent
          opacity={waveFoamOpacity}
          depthWrite={false}
        />
      </mesh>

      {/* Shimmering Moon Reflection Path on Ocean */}
      {Array.from({length: 10}, (_, i) => {
        const z = -9 - i * 3.8;
        const w = 1.6 + i * 0.45 + Math.sin(t * 2.4 + i) * 0.35;
        return (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[Math.sin(t * 1.5 + i) * 0.25, 0.01, z]}>
            <planeGeometry args={[w, 0.55]} />
            <meshBasicMaterial color="#e0f2fe" transparent opacity={0.26 - i * 0.018} depthWrite={false} />
          </mesh>
        );
      })}

      {/* Wooden Beach Pier Posts on Far Left */}
      {[-9.5, -12.5, -15.5].map((px, i) => (
        <mesh key={i} position={[px, 1.4, -4.5 - i * 1.5]} castShadow>
          <cylinderGeometry args={[0.26, 0.28, 3.2, 10]} />
          <meshStandardMaterial color="#2c1f18" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
};
