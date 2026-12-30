import React from 'react';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';

/** Soft semi-transparent green fart puff clouds rising & drifting */
export const FartCloud: React.FC<{
  position: [number, number, number];
  scale?: number;
  seed?: number;
}> = ({position, scale = 1, seed = 0}) => {
  const frame = useCurrentFrame();
  const puffs = [
    {ox: 0, oy: 0.2, oz: 0.3, r: 0.65, spd: 0.14},
    {ox: -0.45, oy: 0.65, oz: 0.6, r: 0.52, spd: 0.18},
    {ox: 0.42, oy: 0.95, oz: 0.45, r: 0.48, spd: 0.16},
    {ox: 0.05, oy: 1.35, oz: 0.85, r: 0.4, spd: 0.21},
  ];
  return (
    <group position={position} scale={[scale, scale, scale]}>
      {puffs.map((p, idx) => {
        const phase = (frame * p.spd + seed + idx * 1.3) % (Math.PI * 2);
        const bobY = Math.sin(phase) * 0.22;
        const pulse = 1 + Math.sin(phase * 1.5) * 0.12;
        return (
          <mesh
            key={idx}
            position={[p.ox + Math.cos(phase) * 0.12, p.oy + bobY, p.oz]}
            scale={[pulse, pulse, pulse]}
          >
            <sphereGeometry args={[p.r, 12, 12]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#76d938' : '#a3e635'}
              emissive="#4d9e19"
              emissiveIntensity={0.35}
              transparent
              opacity={0.42}
              depthWrite={false}
              roughness={0.9}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export const BakedBeanCan: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh castShadow>
      <cylinderGeometry args={[0.24, 0.24, 0.52, 14]} />
      <NoiseMaterial kind="metal" color="#d93829" repeat={[1, 1]} bumpScale={0.04} roughness={0.45} />
    </mesh>
    <mesh position={[0, 0.27, 0]}>
      <cylinderGeometry args={[0.25, 0.25, 0.04, 14]} />
      <NoiseMaterial kind="metal" color="#d4d4d8" roughness={0.35} />
    </mesh>
  </group>
);

export const MegaphoneProp: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
}> = ({position, rotation = [0, 0, 0]}) => (
  <group position={position} rotation={rotation}>
    {/* Conical bell */}
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.45, 0.14, 0.95, 16, 1, true]} />
      <NoiseMaterial kind="metal" color="#ef4444" repeat={[1, 1]} roughness={0.4} />
    </mesh>
    {/* Rim */}
    <mesh position={[0, 0, -0.46]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.45, 0.04, 8, 20]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.4} />
    </mesh>
    {/* Handle */}
    <mesh position={[0, -0.3, 0.2]}>
      <boxGeometry args={[0.12, 0.36, 0.14]} />
      <meshStandardMaterial color="#1e293b" roughness={0.7} />
    </mesh>
  </group>
);

export const GoldenTrumpetProp: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
}> = ({position, rotation = [0, 0, 0]}) => (
  <group position={position} rotation={rotation}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.06, 0.06, 0.9, 12]} />
      <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.22} />
    </mesh>
    <mesh position={[0, 0, 0.5]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.28, 0.07, 0.32, 16]} />
      <meshStandardMaterial color="#eab308" metalness={0.85} roughness={0.2} />
    </mesh>
  </group>
);

export const DumbbellProp: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.07, 0.07, 0.95, 10]} />
      <NoiseMaterial kind="metal" color="#94a3b8" roughness={0.35} />
    </mesh>
    {[-0.4, 0.4].map((x, i) => (
      <mesh key={i} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.18, 12]} />
        <NoiseMaterial kind="metal" color="#1e293b" roughness={0.6} />
      </mesh>
    ))}
  </group>
);

export const BarbellProp: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.07, 0.07, 3.6, 12]} />
      <NoiseMaterial kind="metal" color="#cbd5e1" roughness={0.3} />
    </mesh>
    {[-1.55, -1.32, 1.32, 1.55].map((x, i) => (
      <mesh key={i} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.48, 0.48, 0.16, 16]} />
        <NoiseMaterial kind="metal" color="#0f172a" roughness={0.55} />
      </mesh>
    ))}
  </group>
);

export const MegaBurritoProp: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
}> = ({position, rotation = [0, 0, 0]}) => (
  <group position={position} rotation={rotation}>
    {/* Foil lower wrap */}
    <mesh position={[0, -0.25, 0]} castShadow>
      <cylinderGeometry args={[0.28, 0.26, 0.95, 14]} />
      <NoiseMaterial kind="metal" color="#e2e8f0" roughness={0.3} />
    </mesh>
    {/* Tortilla top */}
    <mesh position={[0, 0.35, 0]} castShadow>
      <cylinderGeometry args={[0.27, 0.28, 0.45, 14]} />
      <NoiseMaterial kind="stucco" color="#e6c48a" roughness={0.8} />
    </mesh>
    {/* Lettuce, salsa, beans sticking out top */}
    <mesh position={[-0.08, 0.62, 0.05]}>
      <sphereGeometry args={[0.14, 8, 8]} />
      <meshStandardMaterial color="#4ade80" roughness={0.7} />
    </mesh>
    <mesh position={[0.09, 0.64, -0.04]}>
      <sphereGeometry args={[0.12, 8, 8]} />
      <meshStandardMaterial color="#ef4444" roughness={0.5} />
    </mesh>
    <mesh position={[0.0, 0.66, 0.08]}>
      <sphereGeometry args={[0.1, 8, 8]} />
      <meshStandardMaterial color="#78350f" roughness={0.7} />
    </mesh>
  </group>
);

/** Blocky Roblox-style Pigeon ("Sir Coo-a-Lot") with crest, bow tie, breakdance spin ON TOP OF rug & wink */
export const SirCooALotPigeon: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  breakdance?: boolean;
  wink?: boolean;
  squeakHop?: boolean;
}> = ({position, rotation = [0, 0, 0], breakdance = false, wink = false, squeakHop = false}) => {
  const frame = useCurrentFrame();
  const spinY = breakdance ? frame * 0.34 : 0;
  const tiltX = breakdance ? Math.PI * 0.88 : 0;
  const tiltZ = breakdance ? Math.sin(frame * 0.25) * 0.18 : 0;
  // Center at Y = +0.98 when breakdancing so lowest crown/head point stays strictly ABOVE DanceRug.TopSurface (0.06 + 0.08)
  const centerY = breakdance ? 0.98 + Math.abs(Math.sin(frame * 0.24)) * 0.14 : 0;
  const hopY = squeakHop ? Math.abs(Math.sin(frame * 0.7)) * 0.28 : 0;
  const headTiltZ = wink ? 0.14 : 0;
  const chestScale = wink ? 1.06 : 1.0;

  return (
    <group position={[position[0], position[1] + centerY + hopY, position[2]]} rotation={rotation}>
      <group rotation={[tiltX, spinY, tiltZ]}>
        {/* Pivot offset (-0.95 when breakdancing so center of body/head spins cleanly above rug) */}
        <group position={[0, breakdance ? -0.95 : 0, 0]}>
          {/* Body */}
          <mesh position={[0, 0.65, 0]} scale={[chestScale, 1, chestScale]} castShadow>
            <boxGeometry args={[0.9, 0.8, 1.05]} />
            <NoiseMaterial kind="stucco" color="#2dd4bf" repeat={[1, 1]} roughness={0.75} />
          </mesh>
          {/* Head */}
          <group position={[0, 1.35, 0.15]} rotation={[0, 0, headTiltZ]}>
            <mesh castShadow>
              <boxGeometry args={[0.72, 0.65, 0.72]} />
              <NoiseMaterial kind="stucco" color="#34e8cf" repeat={[1, 1]} roughness={0.7} />
            </mesh>
            {/* Yellow Crown Crest */}
            <mesh position={[0, 0.43, 0]} castShadow>
              <boxGeometry args={[0.45, 0.24, 0.22]} />
              <meshStandardMaterial color="#facc15" roughness={0.4} />
            </mesh>
            {/* Beak */}
            <mesh position={[0, -0.05, 0.47]} castShadow>
              <boxGeometry args={[0.32, 0.22, 0.26]} />
              <meshStandardMaterial color="#a3e635" roughness={0.5} />
            </mesh>
            {/* Left Eye */}
            <mesh position={[-0.18, 0.07, 0.37]}>
              <boxGeometry args={[0.14, 0.14, 0.04]} />
              <meshStandardMaterial color="#09090b" roughness={0.2} />
            </mesh>
            {/* Right Eye (winks flat when wink=true) */}
            <mesh position={[0.18, 0.07, 0.37]}>
              <boxGeometry args={[0.16, wink ? 0.04 : 0.14, 0.04]} />
              <meshStandardMaterial color="#09090b" roughness={0.2} />
            </mesh>
          </group>
          {/* Red Bow Tie */}
          <mesh position={[-0.14, 0.82, 0.55]} rotation={[0, 0, 0.2]}>
            <boxGeometry args={[0.24, 0.16, 0.08]} />
            <meshStandardMaterial color="#dc2626" roughness={0.45} />
          </mesh>
          <mesh position={[0.14, 0.82, 0.55]} rotation={[0, 0, -0.2]}>
            <boxGeometry args={[0.24, 0.16, 0.08]} />
            <meshStandardMaterial color="#dc2626" roughness={0.45} />
          </mesh>
          {/* Feet (kicking dynamically when breakdancing) */}
          <mesh position={[-0.24, 0.12, 0.05]} rotation={[breakdance ? Math.sin(frame * 0.4) * 0.7 : 0, 0, 0]}>
            <boxGeometry args={[0.18, 0.24, 0.32]} />
            <meshStandardMaterial color="#eab308" roughness={0.6} />
          </mesh>
          <mesh position={[0.24, 0.12, 0.05]} rotation={[breakdance ? -Math.sin(frame * 0.4) * 0.7 : 0, 0, 0]}>
            <boxGeometry args={[0.18, 0.24, 0.32]} />
            <meshStandardMaterial color="#eab308" roughness={0.6} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
