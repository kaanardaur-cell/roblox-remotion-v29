import React from 'react';
import * as THREE from 'three';

/**
 * Engine V14 Stylized Footstep Dust Puffs (`FootstepDustVFX3D`):
 * Renders deterministic cartoon dust clouds right behind a walking/running character's heels!
 */
export const FootstepDustVFX3D: React.FC<{
  position: [number, number, number];
  facingYaw: number;
  speed: number;
  frame: number;
}> = ({position, facingYaw, speed, frame}) => {
  if (speed < 1.8) return null;
  const intensity = Math.min(1, (speed - 1.5) / 5.0);
  const backX = -Math.sin(facingYaw);
  const backZ = -Math.cos(facingYaw);
  const rightX = Math.cos(facingYaw);
  const rightZ = -Math.sin(facingYaw);

  return (
    <group position={[position[0], 0.16, position[2]]}>
      {[0, 1, 2].map((i) => {
        const cycle = ((frame * 0.11 + i * 0.33) % 1);
        const side = i % 2 === 0 ? 0.34 : -0.34;
        const px = backX * (0.45 + cycle * 1.15) + rightX * side;
        const pz = backZ * (0.45 + cycle * 1.15) + rightZ * side;
        const py = cycle * 0.55;
        const r = (0.14 + Math.sin(cycle * Math.PI) * 0.22) * (0.65 + intensity * 0.55);
        const op = Math.sin(cycle * Math.PI) * 0.65 * intensity;
        return (
          <mesh key={i} position={[px, py, pz]}>
            <sphereGeometry args={[r, 10, 8]} />
            <meshBasicMaterial color="#f1f5f9" transparent opacity={op} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Engine V14 Collision Impact Star & Shockwave Ring (`CollisionImpactStarVFX3D`):
 * Spawns right at `contactPoint` when two characters bump into each other!
 */
export const CollisionImpactStarVFX3D: React.FC<{
  contactPoint: [number, number];
  progress: number; // 0..1 across ~14-frame impact flash
  heightY?: number;
}> = ({contactPoint, progress, heightY = 2.25}) => {
  if (progress <= 0 || progress >= 1) return null;
  const bell = Math.sin(progress * Math.PI);
  const expand = 0.45 + progress * 1.35;

  return (
    <group position={[contactPoint[0], heightY, contactPoint[1]]}>
      {/* Expanding Impact Ring */}
      <mesh scale={expand}>
        <ringGeometry args={[0.42, 0.64, 20]} />
        <meshBasicMaterial
          color="#fde047"
          transparent
          opacity={bell * 0.92}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* 6 Radial Cartoon Bump Sparks */}
      {Array.from({length: 6}).map((_, i) => {
        const a = (i / 6) * Math.PI * 2 + progress * 1.4;
        const r = 0.35 + progress * 1.2;
        return (
          <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation={[0, 0, a]}>
            <octahedronGeometry args={[0.16 * bell + 0.04, 0]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? '#ffffff' : '#facc15'}
              transparent
              opacity={bell}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};
