import React from 'react';

/**
 * 1. Golden Megaphone — Designed for Engine V12 BonePropPortal (`rightHandGrip="toolSwing"` / `"pointForward"`).
 * Automatically locked to Blue HUSS Guy's bent forearm & hand!
 */
export const GoldenMegaphone3D: React.FC<{broken?: boolean; scale?: number}> = ({
  broken = false,
  scale = 1,
}) => (
  <group scale={scale} rotation={broken ? [1.6, 0.2, 0.6] : [Math.PI / 2 - 0.22, 0, 0]}>
    {/* Pistol grip handle */}
    <mesh position={[0, -0.22, 0]} castShadow>
      <boxGeometry args={[0.16, 0.48, 0.22]} />
      <meshStandardMaterial color="#1e3a8a" roughness={0.45} />
    </mesh>
    {/* Rear blue housing */}
    <mesh position={[0, 0.08, -0.15]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.22, 0.18, 0.45, 14]} />
      <meshStandardMaterial color="#2563eb" metalness={0.35} roughness={0.3} />
    </mesh>
    {/* Giant flaring golden horn cone */}
    <mesh position={[0, 0.08, 0.48]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[broken ? 0.34 : 0.56, 0.2, 0.88, 18]} />
      <meshStandardMaterial
        color={broken ? '#71717a' : '#facc15'}
        metalness={0.82}
        roughness={0.2}
        emissive={broken ? '#000000' : '#ca8a04'}
        emissiveIntensity={0.28}
      />
    </mesh>
    {/* Glowing sonic core ring */}
    {!broken && (
      <mesh position={[0, 0.08, 0.92]}>
        <torusGeometry args={[0.54, 0.055, 10, 20]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.6} />
      </mesh>
    )}
  </group>
);

/**
 * 2. Giant Blue HUSS Speaker Tower (Blue HUSS Guy stands right on top at y = 3.2!)
 */
export const GiantHussSpeakerTower3D: React.FC<{
  position?: [number, number, number];
  frame: number;
}> = ({position = [0, 0, 0], frame}) => {
  const thump = 1 + Math.abs(Math.sin(frame * 0.45)) * 0.12;
  return (
    <group position={position}>
      <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 3.2, 2.4]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.35} metalness={0.25} />
      </mesh>
      <mesh position={[0, 3.25, 0]}>
        <boxGeometry args={[3.6, 0.16, 2.6]} />
        <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.2} />
      </mesh>
      {/* Dual vibrating bass woofers */}
      {[-0.85, 0.85].map((wx, i) => (
        <group key={i} position={[wx, 1.6, 1.24]} scale={[thump, thump, 1]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.72, 0.72, 0.12, 18]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.08]}>
            <cylinderGeometry args={[0.38, 0.38, 0.1, 14]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * 3. Expanding Glowing 3D Sonic Shockwave Rings (Blue for HUSS!, Gold/Cyan for ISS!)
 */
export const SonicShockwaveRing3D: React.FC<{
  position: [number, number, number];
  progress: number;
  variant: 'huss' | 'iss';
}> = ({position, progress, variant}) => {
  const p = Math.max(0, Math.min(1, progress));
  if (p <= 0 || p >= 1) return null;
  const col = variant === 'huss' ? '#3b82f6' : '#facc15';
  const col2 = variant === 'huss' ? '#60a5fa' : '#22d3ee';

  return (
    <group position={position}>
      <mesh scale={0.7 + p * 6.2}>
        <torusGeometry args={[1.0, 0.085, 10, 28]} />
        <meshStandardMaterial
          color={col}
          emissive={col}
          emissiveIntensity={2.0}
          transparent
          opacity={(1 - p) * 0.92}
        />
      </mesh>
      <mesh scale={0.45 + p * 4.5} rotation={[0, 0.35, 0]}>
        <torusGeometry args={[1.0, 0.06, 10, 24]} />
        <meshStandardMaterial
          color={col2}
          emissive={col2}
          emissiveIntensity={1.8}
          transparent
          opacity={(1 - p) * 0.75}
        />
      </mesh>
    </group>
  );
};

/**
 * 4. Epic Anime 3D Sonic Beam Clash (Blue HUSS Beam on Left vs. Golden-Cyan ISS Beam on Right!)
 * `clashX` shifts smoothly from `0` -> `-3.8` as Mascot's triple ISS overpowers Blue HUSS Guy!
 */
export const SonicBeamClash3D: React.FC<{
  frame: number;
  clashX: number;
  leftX?: number;
  rightX?: number;
  y?: number;
}> = ({frame, clashX, leftX = -4.2, rightX = 4.2, y = 2.95}) => {
  const pulse = 1 + Math.sin(frame * 0.85) * 0.18;
  const blueLen = Math.max(0.3, clashX - leftX);
  const goldLen = Math.max(0.3, rightX - clashX);

  return (
    <group position={[0, y, 0.4]}>
      {/* Left Electric-Blue HUSS Beam */}
      <mesh position={[leftX + blueLen / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.42 * pulse, 0.36 * pulse, blueLen, 14]} />
        <meshStandardMaterial color="#60a5fa" emissive="#2563eb" emissiveIntensity={2.2} transparent opacity={0.9} />
      </mesh>
      <mesh position={[leftX + blueLen / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.18, 0.18, blueLen, 10]} />
        <meshStandardMaterial color="#ffffff" emissive="#93c5fd" emissiveIntensity={2.8} />
      </mesh>

      {/* Right Blinding Golden-Cyan ISS Beam (slightly thicker & stronger!) */}
      <mesh position={[clashX + goldLen / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.56 * pulse, 0.46 * pulse, goldLen, 16]} />
        <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={2.4} transparent opacity={0.92} />
      </mesh>
      <mesh position={[clashX + goldLen / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.26, 0.26, goldLen, 12]} />
        <meshStandardMaterial color="#ffffff" emissive="#22d3ee" emissiveIntensity={3.0} />
      </mesh>

      {/* Explosive Central Collision Orb + Spinning Energy Rings */}
      <group position={[clashX, 0, 0]}>
        <mesh scale={1.15 * pulse}>
          <sphereGeometry args={[0.92, 18, 16]} />
          <meshStandardMaterial color="#ffffff" emissive="#fef08a" emissiveIntensity={3.0} />
        </mesh>
        <mesh rotation={[frame * 0.25, frame * 0.32, 0]} scale={1.35 * pulse}>
          <torusGeometry args={[1.35, 0.1, 10, 24]} />
          <meshStandardMaterial color="#22d3ee" emissive="#38bdf8" emissiveIntensity={2.2} />
        </mesh>
        <mesh rotation={[-frame * 0.28, frame * 0.2, 0.6]} scale={1.55 * pulse}>
          <torusGeometry args={[1.45, 0.09, 10, 24]} />
          <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={2.2} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * 5. Comical Yellow Inflatable Rubber-Duck Kiddie Pool for Blue HUSS Guy's Crash Landing!
 */
export const InflatableDuckPool3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], scale = 1}) => (
  <group position={position} scale={scale}>
    {/* Bright blue pool water inside */}
    <mesh position={[0, 0.42, 0]}>
      <cylinderGeometry args={[2.15, 2.15, 0.16, 24]} />
      <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.35} roughness={0.18} />
    </mesh>
    {/* Stacked yellow inflatable torus rings */}
    <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <torusGeometry args={[2.25, 0.34, 12, 28]} />
      <meshStandardMaterial color="#facc15" roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.82, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <torusGeometry args={[2.25, 0.34, 12, 28]} />
      <meshStandardMaterial color="#fde047" roughness={0.35} />
    </mesh>
    {/* Cute giant rubber duck head on rim */}
    <group position={[2.25, 1.45, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.92, 0.86, 0.92]} />
        <meshStandardMaterial color="#facc15" roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.06, 0.6]}>
        <boxGeometry args={[0.52, 0.24, 0.38]} />
        <meshStandardMaterial color="#f97316" />
      </mesh>
      <mesh position={[-0.24, 0.18, 0.48]}>
        <boxGeometry args={[0.14, 0.14, 0.05]} />
        <meshStandardMaterial color="#111827" />
      </mesh>
      <mesh position={[0.24, 0.18, 0.48]}>
        <boxGeometry args={[0.14, 0.14, 0.05]} />
        <meshStandardMaterial color="#111827" />
      </mesh>
    </group>
  </group>
);

/**
 * 6. Deterministic 3D Cyan-White Water Splash Burst when Blue HUSS Guy slams into the Kiddie Pool!
 */
export const WaterSplashBurst3D: React.FC<{
  position?: [number, number, number];
  progress: number;
}> = ({position = [0, 0.7, 0], progress}) => {
  const p = Math.max(0, Math.min(1, progress));
  if (p <= 0 || p >= 1) return null;

  return (
    <group position={position}>
      {/* Expanding splash crown ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2 + p * 0.5, 0]} scale={0.9 + p * 2.2}>
        <torusGeometry args={[1.2, 0.14 * (1 - p * 0.6), 10, 24]} />
        <meshStandardMaterial
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={1.2}
          transparent
          opacity={(1 - p) * 0.9}
        />
      </mesh>
      {/* 12 deterministic parabolic splash droplets shooting upward & outward */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
        const angle = (i / 12) * Math.PI * 2;
        const speed = 1.6 + (i % 3) * 0.55;
        const peakH = 2.6 + (i % 4) * 0.65;
        const dx = Math.cos(angle) * (0.9 + p * speed * 1.45);
        const dz = Math.sin(angle) * (0.9 + p * speed * 1.45);
        const dy = Math.sin(p * Math.PI) * peakH;
        const s = (1 - p * 0.65) * (0.28 + (i % 2) * 0.14);
        return (
          <mesh key={i} position={[dx, dy, dz]} scale={s}>
            <dodecahedronGeometry args={[0.9]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#bae6fd' : '#38bdf8'}
              emissive="#38bdf8"
              emissiveIntensity={0.9}
              transparent
              opacity={(1 - p) * 0.95}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * 7. Deterministic Tumbling Golden/Blue Megaphone Shatter Shards at Beam Clash Climax!
 */
export const MegaphoneShatterBurst3D: React.FC<{
  position: [number, number, number];
  progress: number;
}> = ({position, progress}) => {
  const p = Math.max(0, Math.min(1, progress));
  if (p <= 0 || p >= 1) return null;

  return (
    <group position={position}>
      {/* Central shatter flash core */}
      {p < 0.35 && (
        <mesh scale={1.2 + p * 6.0}>
          <sphereGeometry args={[0.6, 14, 12]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#facc15"
            emissiveIntensity={3.0}
            transparent
            opacity={(1 - p / 0.35) * 0.9}
          />
        </mesh>
      )}
      {/* 10 flying golden & blue megaphone fragments */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
        const a = (i / 10) * Math.PI * 2 + 0.3;
        const dist = 0.4 + p * (4.2 + (i % 3) * 1.3);
        const dy = Math.sin(p * Math.PI) * (2.2 + (i % 4) * 0.7) - p * p * 1.4;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * dist, dy, Math.sin(a) * dist * 0.6]}
            rotation={[p * 8 + i, p * 6 + i * 0.7, p * 5]}
            scale={(1 - p * 0.5) * 0.42}
          >
            <boxGeometry args={[0.85, 0.42, 0.22]} />
            <meshStandardMaterial
              color={i % 3 === 0 ? '#2563eb' : '#facc15'}
              metalness={0.8}
              roughness={0.2}
              emissive={i % 3 === 0 ? '#3b82f6' : '#ca8a04'}
              emissiveIntensity={0.6}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * 8. Sleek Dark Arena Tea Side Pedestal (Mascot literally sets his hot tea down before charging Triple ISS!)
 */
export const ArenaTeaPedestal3D: React.FC<{position?: [number, number, number]}> = ({
  position = [1.85, 0, 0.35],
}) => (
  <group position={position}>
    <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.52, 0.62, 1.9, 16]} />
      <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.35} />
    </mesh>
    <mesh position={[0, 1.92, 0]}>
      <cylinderGeometry args={[0.64, 0.64, 0.08, 18]} />
      <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.25} />
    </mesh>
  </group>
);
