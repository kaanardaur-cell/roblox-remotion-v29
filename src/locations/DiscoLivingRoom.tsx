import React from 'react';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';

/** Reusable Disco Living Room (`src/locations/DiscoLivingRoom.tsx`) */
export const DiscoLivingRoom: React.FC = () => {
  const frame = useCurrentFrame();
  const hue1 = `hsl(${(frame * 12) % 360}, 90%, 60%)`;
  const hue2 = `hsl(${(frame * 12 + 120) % 360}, 90%, 60%)`;
  const hue3 = `hsl(${(frame * 12 + 240) % 360}, 90%, 60%)`;

  return (
    <group>
      <color attach="background" args={['#140f24']} />
      <fog attach="fog" args={['#140f24', 18, 42]} />

      <ambientLight intensity={0.7} color="#e0e7ff" />
      <hemisphereLight args={['#c084fc', '#1e1b4b', 0.55]} />
      <pointLight position={[0, 8.0, 0]} color={hue1} intensity={42} distance={24} />
      <pointLight position={[-4.5, 5.5, 2.5]} color={hue2} intensity={28} distance={18} />
      <pointLight position={[4.5, 5.5, 2.5]} color={hue3} intensity={28} distance={18} />

      {/* Hardwood Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <NoiseMaterial kind="wood" color="#6b3e1f" repeat={[8, 8]} bumpScale={0.09} roughness={0.7} />
      </mesh>

      {/* Blue Round Dance Rug */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[3.4, 3.4, 0.06, 32]} />
        <NoiseMaterial kind="stucco" color="#1d4ed8" repeat={[3, 3]} roughness={0.88} />
      </mesh>

      {/* Back & Side Walls + Ceiling */}
      <mesh position={[0, 5.0, -7.5]} receiveShadow>
        <boxGeometry args={[22, 10, 1.0]} />
        <NoiseMaterial kind="stucco" color="#334155" repeat={[6, 3]} bumpScale={0.09} roughness={0.82} />
      </mesh>
      <mesh position={[-9.5, 5.0, 0]} receiveShadow>
        <boxGeometry args={[1.0, 10, 20]} />
        <NoiseMaterial kind="stucco" color="#1e293b" repeat={[6, 3]} roughness={0.82} />
      </mesh>
      <mesh position={[9.5, 5.0, 0]} receiveShadow>
        <boxGeometry args={[1.0, 10, 20]} />
        <NoiseMaterial kind="stucco" color="#1e293b" repeat={[6, 3]} roughness={0.82} />
      </mesh>
      <mesh position={[0, 9.8, 0]}>
        <boxGeometry args={[21, 0.6, 21]} />
        <NoiseMaterial kind="wood" color="#1e1b4b" repeat={[6, 6]} roughness={0.78} />
      </mesh>

      {/* Red Living Room Couch */}
      <group position={[0, 0, -5.0]}>
        <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 1.2, 2.2]} />
          <NoiseMaterial kind="stucco" color="#991b1b" repeat={[3, 1]} roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.65, -0.75]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 1.4, 0.7]} />
          <NoiseMaterial kind="stucco" color="#7f1d1d" repeat={[3, 1]} roughness={0.85} />
        </mesh>
      </group>

      {/* Spinning Disco Ball */}
      <group position={[0, 8.2, 0]} rotation={[0, frame * 0.12, 0]}>
        <mesh position={[0, 0.8, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 1.6, 8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh castShadow>
          <icosahedronGeometry args={[0.75, 1]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
        </mesh>
      </group>
    </group>
  );
};
