import React from 'react';
import {NoiseMaterial} from '../materials/robloxMaterials';

/** Reusable Home Gym Interior (`src/locations/HomeGymRoom.tsx`) */
export const HomeGymRoom: React.FC = () => {
  return (
    <group>
      <color attach="background" args={['#1e2430']} />
      <fog attach="fog" args={['#1e2430', 18, 42]} />

      <ambientLight intensity={0.95} color="#f8fafc" />
      <hemisphereLight args={['#e2e8f0', '#3b2c20', 0.6]} />
      <pointLight position={[0, 8.2, 1.5]} color="#fff7ed" intensity={45} distance={26} castShadow />
      <directionalLight position={[4, 9, 6]} intensity={0.9} color="#ffffff" castShadow />

      {/* Wood Gym Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <NoiseMaterial kind="wood" color="#9a683a" repeat={[8, 8]} bumpScale={0.09} roughness={0.72} />
      </mesh>

      {/* Blue Push-Up Mat */}
      <mesh position={[0, 0.04, 0.8]} receiveShadow>
        <boxGeometry args={[5.4, 0.08, 3.2]} />
        <NoiseMaterial kind="stucco" color="#2563eb" repeat={[3, 2]} bumpScale={0.06} roughness={0.85} />
      </mesh>

      {/* Back & Side Concrete Walls + Ceiling */}
      <mesh position={[0, 5.2, -7.5]} receiveShadow>
        <boxGeometry args={[22, 10.5, 1.0]} />
        <NoiseMaterial kind="concrete" color="#475569" repeat={[6, 3]} bumpScale={0.12} roughness={0.86} />
      </mesh>
      <mesh position={[-9.5, 5.2, 0]} receiveShadow>
        <boxGeometry args={[1.0, 10.5, 20]} />
        <NoiseMaterial kind="concrete" color="#334155" repeat={[6, 3]} bumpScale={0.12} roughness={0.86} />
      </mesh>
      <mesh position={[9.5, 5.2, 0]} receiveShadow>
        <boxGeometry args={[1.0, 10.5, 20]} />
        <NoiseMaterial kind="concrete" color="#334155" repeat={[6, 3]} bumpScale={0.12} roughness={0.86} />
      </mesh>
      <mesh position={[0, 10.2, 0]}>
        <boxGeometry args={[21, 0.6, 21]} />
        <NoiseMaterial kind="metal" color="#1e293b" repeat={[6, 6]} bumpScale={0.08} roughness={0.7} />
      </mesh>

      {/* Dumbbell Rack on Left */}
      <group position={[-4.8, 0, -4.5]}>
        <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 2.2, 1.1]} />
          <NoiseMaterial kind="metal" color="#1e293b" repeat={[2, 2]} roughness={0.5} />
        </mesh>
        {[-0.8, 0, 0.8].map((dx, i) => (
          <mesh key={i} position={[dx, 2.35, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.25, 0.25, 0.65, 12]} />
            <NoiseMaterial kind="metal" color="#64748b" roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Wall Mirror / Air Vent Panel */}
      <mesh position={[0, 5.4, -6.9]} receiveShadow>
        <boxGeometry args={[7.0, 2.2, 0.15]} />
        <NoiseMaterial kind="metal" color="#94a3b8" repeat={[3, 1]} roughness={0.35} />
      </mesh>
    </group>
  );
};
