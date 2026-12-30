import React from 'react';
import {RobloxSkybox} from '../components/RobloxSkybox';
import {NoiseMaterial} from '../materials/robloxMaterials';

/** Reusable Outdoor Basketball Court (`src/locations/BasketballCourt.tsx`) */
export const BasketballCourt: React.FC = () => {
  return (
    <group>
      <RobloxSkybox mode="day" />
      <ambientLight intensity={0.85} color="#fff7ed" />
      <hemisphereLight args={['#bae6fd', '#3f6212', 0.65]} />
      <directionalLight position={[14, 24, 16]} intensity={1.35} color="#fffbeb" castShadow />

      {/* Surrounding Grass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <NoiseMaterial kind="grass" color="#4d7c0f" repeat={[28, 28]} bumpScale={0.1} roughness={0.9} />
      </mesh>

      {/* Court Surface */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[28, 0.12, 18]} />
        <NoiseMaterial kind="wood" color="#b45309" repeat={[10, 6]} bumpScale={0.08} roughness={0.68} />
      </mesh>

      {/* Blue Paint Keys */}
      {[-9.5, 9.5].map((kx, i) => (
        <mesh key={i} position={[kx, 0.09, 0]} receiveShadow>
          <boxGeometry args={[6.0, 0.04, 6.4]} />
          <NoiseMaterial kind="stucco" color="#1d4ed8" repeat={[3, 3]} roughness={0.75} />
        </mesh>
      ))}

      {/* Center Court Circle */}
      <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.2, 2.45, 32]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} />
      </mesh>

      {/* Main Hoop on +X side (Rim Center at [11.8, 7.6, 0]) */}
      <group position={[13.4, 0, 0]}>
        {/* Pole */}
        <mesh position={[0, 4.2, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.28, 8.4, 12]} />
          <NoiseMaterial kind="metal" color="#1e293b" roughness={0.45} />
        </mesh>
        {/* Arm */}
        <mesh position={[-0.75, 8.2, 0]} castShadow>
          <boxGeometry args={[1.6, 0.25, 0.25]} />
          <NoiseMaterial kind="metal" color="#334155" roughness={0.45} />
        </mesh>
        {/* Backboard */}
        <mesh position={[-1.35, 8.3, 0]} castShadow>
          <boxGeometry args={[0.16, 2.6, 3.8]} />
          <NoiseMaterial kind="stucco" color="#f8fafc" roughness={0.4} />
        </mesh>
        {/* Red Shooter's Square */}
        <mesh position={[-1.25, 8.1, 0]}>
          <boxGeometry args={[0.04, 1.0, 1.3]} />
          <meshStandardMaterial color="#dc2626" roughness={0.5} />
        </mesh>
        {/* Orange Rim */}
        <mesh position={[-1.9, 7.5, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.58, 0.07, 10, 24]} />
          <meshStandardMaterial color="#ea580c" roughness={0.4} />
        </mesh>
      </group>

      {/* Bleachers on -Z side */}
      <group position={[0, 0, -11.5]}>
        {[0, 1, 2].map((row) => (
          <mesh key={row} position={[0, 0.6 + row * 0.9, -row * 1.3]} castShadow receiveShadow>
            <boxGeometry args={[22, 0.35, 1.2]} />
            <NoiseMaterial kind="wood" color="#78350f" repeat={[8, 1]} roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
