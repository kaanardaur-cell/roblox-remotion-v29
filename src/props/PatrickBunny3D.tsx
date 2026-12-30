import React, {useMemo} from 'react';
import * as THREE from 'three';

export type PatrickMode = 'deadpan' | 'armsWide' | 'pumpDance' | 'march' | 'celebrate';

export interface GiantPatrickBunny3DProps {
  frame: number;
  beatRms?: number;
  mode?: PatrickMode;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  holdingCabbage?: boolean;
}

/**
 * 3D Sculpted Green Cabbage ("Kapustuchka!") prop for the Patrick / Petryk meme.
 * 100% deterministic Three.js geometry with layered ruffled cabbage leaves.
 */
export const Cabbage3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const leafAngles = useMemo(
    () => [
      {a: 0.0, tilt: 0.45, color: '#22c55e', s: 1.05},
      {a: 1.05, tilt: 0.5, color: '#4ade80', s: 1.0},
      {a: 2.1, tilt: 0.46, color: '#16a34a', s: 1.04},
      {a: 3.15, tilt: 0.52, color: '#4ade80', s: 0.98},
      {a: 4.2, tilt: 0.44, color: '#22c55e', s: 1.06},
      {a: 5.25, tilt: 0.48, color: '#86efac', s: 0.96},
    ],
    [],
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Core dense cabbage head */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[0.42, 24, 20]} />
        <meshStandardMaterial color="#86efac" roughness={0.62} />
      </mesh>
      {/* Overlapping curled outer leaves */}
      {leafAngles.map((lf, idx) => (
        <group key={idx} rotation={[0, lf.a, 0]}>
          <mesh
            position={[0, 0.04, 0.22]}
            rotation={[lf.tilt, 0, 0]}
            scale={[0.92 * lf.s, 1.08 * lf.s, 0.34]}
            castShadow
            receiveShadow
          >
            <sphereGeometry args={[0.38, 18, 14]} />
            <meshStandardMaterial color={lf.color} roughness={0.58} />
          </mesh>
        </group>
      ))}
      {/* Crisp white cabbage stem base */}
      <mesh position={[0, -0.34, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.11, 0.18, 12]} />
        <meshStandardMaterial color="#ecfccb" roughness={0.7} />
      </mesh>
    </group>
  );
};

/**
 * Giant Kaiju-Sized 3D Brown Cartoon Bunny / Hare ("PATRICK")
 * Inspired by the viral "In This Town Dance With Patrick" + Petryk/Kapustuchka meme!
 * Grounded cleanly with feet at y = 0 in local space; total height ~6.2 local units.
 */
export const GiantPatrickBunny3D: React.FC<GiantPatrickBunny3DProps> = ({
  frame,
  beatRms = 0,
  mode = 'armsWide',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  holdingCabbage = false,
}) => {
  const t = frame / 60;
  const groove = Math.sin(t * Math.PI * 4.2);
  const halfGroove = Math.sin(t * Math.PI * 2.1);
  const beatKick = Math.pow(Math.max(0, beatRms), 1.4);

  // Body bounce & squash-stretch synced to beat
  const isDeadpan = mode === 'deadpan';
  const bounceY = isDeadpan
    ? Math.sin(t * 2.2) * 0.03
    : Math.abs(groove) * 0.24 + beatKick * 0.22;
  const bodySwayZ = isDeadpan
    ? 0
    : mode === 'march'
      ? halfGroove * 0.12
      : groove * 0.07;
  const bodyTwistY = isDeadpan
    ? Math.sin(t * 0.9) * 0.04
    : halfGroove * 0.14;

  // Arm choreography per mode (capsule hangs along -Y: negative Z swings LEFT arm outward/up, positive Z swings RIGHT arm outward/up!)
  let leftArmZ = -0.25;
  let rightArmZ = 0.25;
  let leftArmX = 0;
  let rightArmX = 0;

  if (mode === 'deadpan') {
    leftArmZ = -0.22;
    rightArmZ = 0.22;
    leftArmX = 0.06;
    rightArmX = 0.06;
  } else if (mode === 'armsWide') {
    // Classic @taoblox outstretched arms bouncing enthusiastically wide open!
    leftArmZ = -1.62 - groove * 0.24 - beatKick * 0.2;
    rightArmZ = 1.62 + groove * 0.24 + beatKick * 0.2;
    leftArmX = -0.15 + halfGroove * 0.14;
    rightArmX = -0.15 - halfGroove * 0.14;
  } else if (mode === 'pumpDance') {
    // Rhythmic side-to-side arm pumping high against the blue sky!
    leftArmZ = -1.95 - groove * 0.55;
    rightArmZ = 1.95 - groove * 0.55;
    leftArmX = -0.35 + Math.abs(groove) * 0.22;
    rightArmX = -0.35 + Math.abs(groove) * 0.22;
  } else if (mode === 'march') {
    // Joyful marching wide arm swings
    leftArmZ = -1.25 - Math.abs(halfGroove) * 0.45;
    rightArmZ = 1.25 + Math.abs(halfGroove) * 0.45;
    leftArmX = halfGroove * 0.72;
    rightArmX = -halfGroove * 0.72;
  } else if (mode === 'celebrate') {
    // Confetti finale: both arms thrown high into the sky in triumph!
    leftArmZ = -2.42 - groove * 0.22;
    rightArmZ = 2.42 + groove * 0.22;
    leftArmX = -0.22;
    rightArmX = -0.22;
  }

  // Leg motion (strictly grounded when stationary, alternating lift only during march)
  const leftLegY = mode === 'march' ? Math.max(0, halfGroove) * 0.45 : 0;
  const rightLegY = mode === 'march' ? Math.max(0, -halfGroove) * 0.45 : 0;
  const leftLegRotX = mode === 'march' ? -Math.max(0, halfGroove) * 0.45 : 0;
  const rightLegRotX = mode === 'march' ? -Math.max(0, -halfGroove) * 0.45 : 0;

  // Ear flop dynamics
  const earFlop = isDeadpan ? Math.sin(t * 3.0) * 0.03 : groove * 0.14 + beatKick * 0.16;

  // Eye & brow expression: deadpan unbothered stare vs earnest wide hyped smile!
  const eyeScaleY = isDeadpan ? 0.68 : 1.05 + beatKick * 0.08;
  const pupilShiftX = isDeadpan ? 0.055 : Math.sin(t * 2.1) * 0.02;
  const leftBrowRot = isDeadpan ? -0.06 : 0.22;
  const rightBrowRot = isDeadpan ? 0.06 : -0.22;

  const furColor = '#b96d2c';
  const furDark = '#94521c';
  const bellyColor = '#f4d3a1';
  const earPink = '#f9a8d4';

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Left & Right Sturdy Bunny Legs + Big Paws anchored cleanly at y = 0 */}
      <group position={[-0.62, 0.45 + leftLegY, 0]} rotation={[leftLegRotX, 0, 0]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.36, 0.55, 10, 18]} />
          <meshStandardMaterial color={furColor} roughness={0.62} />
        </mesh>
        {/* Big flat bunny foot */}
        <mesh position={[0, -0.24, 0.26]} scale={[1.05, 0.52, 1.55]} castShadow receiveShadow>
          <sphereGeometry args={[0.38, 18, 14]} />
          <meshStandardMaterial color={furDark} roughness={0.68} />
        </mesh>
      </group>

      <group position={[0.62, 0.45 + rightLegY, 0]} rotation={[rightLegRotX, 0, 0]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.36, 0.55, 10, 18]} />
          <meshStandardMaterial color={furColor} roughness={0.62} />
        </mesh>
        <mesh position={[0, -0.24, 0.26]} scale={[1.05, 0.52, 1.55]} castShadow receiveShadow>
          <sphereGeometry args={[0.38, 18, 14]} />
          <meshStandardMaterial color={furDark} roughness={0.68} />
        </mesh>
      </group>

      {/* Main Upper Body & Plump Belly (bounces on beat) */}
      <group position={[0, 2.05 + bounceY, 0]} rotation={[0, bodyTwistY, bodySwayZ]}>
        {/* Round pear-shaped torso */}
        <mesh position={[0, -0.15, 0]} scale={[1.18, 1.28, 1.02]} castShadow receiveShadow>
          <sphereGeometry args={[1.05, 28, 22]} />
          <meshStandardMaterial color={furColor} roughness={0.58} />
        </mesh>

        {/* Upper chest plump shoulders */}
        <mesh position={[0, 0.85, 0]} scale={[1.05, 0.88, 0.92]} castShadow receiveShadow>
          <sphereGeometry args={[0.88, 24, 18]} />
          <meshStandardMaterial color={furColor} roughness={0.58} />
        </mesh>

        {/* Warm cream belly patch */}
        <mesh position={[0, -0.12, 0.72]} scale={[0.84, 1.02, 0.55]} castShadow receiveShadow>
          <sphereGeometry args={[0.82, 24, 18]} />
          <meshStandardMaterial color={bellyColor} roughness={0.65} />
        </mesh>

        {/* Fluffy round bunny tail in back */}
        <mesh position={[0, -0.58, -1.08]} castShadow>
          <sphereGeometry args={[0.42, 16, 14]} />
          <meshStandardMaterial color="#fffbeb" roughness={0.85} />
        </mesh>

        {/* Left Arm */}
        <group position={[-0.96, 0.96, 0.06]} rotation={[leftArmX, 0, leftArmZ]}>
          <mesh position={[0, -0.72, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[0.27, 1.15, 10, 16]} />
            <meshStandardMaterial color={furColor} roughness={0.6} />
          </mesh>
          {/* Cute cream paw */}
          <mesh position={[0, -1.42, 0.04]} castShadow>
            <sphereGeometry args={[0.33, 16, 14]} />
            <meshStandardMaterial color={bellyColor} roughness={0.62} />
          </mesh>
        </group>

        {/* Right Arm (optionally holding giant Kapustuchka cabbage!) */}
        <group position={[0.96, 0.96, 0.06]} rotation={[rightArmX, 0, rightArmZ]}>
          <mesh position={[0, -0.72, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[0.27, 1.15, 10, 16]} />
            <meshStandardMaterial color={furColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, -1.42, 0.04]} castShadow>
            <sphereGeometry args={[0.33, 16, 14]} />
            <meshStandardMaterial color={bellyColor} roughness={0.62} />
          </mesh>
          {holdingCabbage && (
            <Cabbage3D position={[0.05, -1.65, 0.32]} scale={1.18} />
          )}
        </group>

        {/* Expressive Bunny Head */}
        <group
          position={[0, 2.02, 0.08]}
          rotation={[
            isDeadpan ? 0.04 : -0.05 + Math.sin(t * 4.2) * 0.06,
            isDeadpan ? -0.12 : halfGroove * 0.1,
            isDeadpan ? 0.02 : -bodySwayZ * 0.5,
          ]}
        >
          {/* Cranium */}
          <mesh scale={[1.05, 0.96, 0.96]} castShadow receiveShadow>
            <sphereGeometry args={[0.88, 28, 22]} />
            <meshStandardMaterial color={furColor} roughness={0.56} />
          </mesh>

          {/* Chubby cream muzzle / cheeks */}
          <mesh position={[-0.26, -0.18, 0.68]} scale={[1.05, 0.85, 0.85]} castShadow>
            <sphereGeometry args={[0.34, 18, 14]} />
            <meshStandardMaterial color={bellyColor} roughness={0.6} />
          </mesh>
          <mesh position={[0.26, -0.18, 0.68]} scale={[1.05, 0.85, 0.85]} castShadow>
            <sphereGeometry args={[0.34, 18, 14]} />
            <meshStandardMaterial color={bellyColor} roughness={0.6} />
          </mesh>

          {/* Cute Pink Bunny Nose */}
          <mesh position={[0, -0.04, 0.94]} scale={[1.25, 0.9, 0.85]} castShadow>
            <sphereGeometry args={[0.14, 16, 12]} />
            <meshStandardMaterial color="#f472b6" roughness={0.35} />
          </mesh>

          {/* Two Iconic Prominent White Buck Teeth — cleanly in front of dark mouth cavity! */}
          <mesh position={[-0.105, -0.37, 0.89]} castShadow>
            <boxGeometry args={[0.175, 0.28, 0.09]} />
            <meshStandardMaterial color="#ffffff" roughness={0.22} />
          </mesh>
          <mesh position={[0.105, -0.37, 0.89]} castShadow>
            <boxGeometry args={[0.175, 0.28, 0.09]} />
            <meshStandardMaterial color="#ffffff" roughness={0.22} />
          </mesh>
          {/* Dark open smile mouth cleanly recessed behind the buck teeth */}
          <mesh position={[0, -0.44, 0.72]} scale={[1.15, isDeadpan ? 0.42 : 0.95, 0.35]}>
            <sphereGeometry args={[0.23, 16, 12]} />
            <meshStandardMaterial color="#3b0a14" roughness={0.85} />
          </mesh>

          {/* Left & Right Big Glossy Cartoon Eyes */}
          {[-0.31, 0.31].map((ex, eIdx) => (
            <group key={eIdx} position={[ex, 0.22, 0.72]} scale={[1, eyeScaleY, 1]}>
              {/* White Sclera */}
              <mesh scale={[1, 1.18, 0.65]}>
                <sphereGeometry args={[0.21, 18, 14]} />
                <meshStandardMaterial color="#ffffff" roughness={0.18} />
              </mesh>
              {/* Dark Glossy Pupil */}
              <mesh position={[pupilShiftX, -0.01, 0.12]} scale={[1, 1.12, 0.6]}>
                <sphereGeometry args={[0.115, 16, 12]} />
                <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.05} />
              </mesh>
              {/* Crisp specular eye catchlight */}
              <mesh position={[pupilShiftX + 0.045, 0.055, 0.175]}>
                <sphereGeometry args={[0.042, 10, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}

          {/* Expressive Tilted Eyebrows */}
          <mesh position={[-0.33, 0.54, 0.72]} rotation={[0, 0, leftBrowRot]} castShadow>
            <boxGeometry args={[0.38, 0.09, 0.1]} />
            <meshStandardMaterial color="#451a03" roughness={0.7} />
          </mesh>
          <mesh position={[0.33, 0.54, 0.72]} rotation={[0, 0, rightBrowRot]} castShadow>
            <boxGeometry args={[0.38, 0.09, 0.1]} />
            <meshStandardMaterial color="#451a03" roughness={0.7} />
          </mesh>

          {/* Long Upright Pink-Lined Bunny Ears */}
          <group position={[-0.36, 0.78, -0.02]} rotation={[earFlop * 0.5, 0, 0.18 + earFlop]}>
            <mesh position={[0, 0.92, 0]} scale={[0.78, 1.0, 0.45]} castShadow receiveShadow>
              <capsuleGeometry args={[0.26, 1.38, 10, 16]} />
              <meshStandardMaterial color={furColor} roughness={0.58} />
            </mesh>
            <mesh position={[0, 0.92, 0.09]} scale={[0.52, 0.86, 0.25]}>
              <capsuleGeometry args={[0.22, 1.25, 8, 14]} />
              <meshStandardMaterial color={earPink} roughness={0.5} />
            </mesh>
          </group>

          <group position={[0.36, 0.78, -0.02]} rotation={[earFlop * 0.5, 0, -0.18 - earFlop]}>
            <mesh position={[0, 0.92, 0]} scale={[0.78, 1.0, 0.45]} castShadow receiveShadow>
              <capsuleGeometry args={[0.26, 1.38, 10, 16]} />
              <meshStandardMaterial color={furColor} roughness={0.58} />
            </mesh>
            <mesh position={[0, 0.92, 0.09]} scale={[0.52, 0.86, 0.25]}>
              <capsuleGeometry args={[0.22, 1.25, 8, 14]} />
              <meshStandardMaterial color={earPink} roughness={0.5} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};

/**
 * Deterministic 3D Rainbow Confetti Shower for the @taoblox Finale!
 */
export const RainbowConfetti3D: React.FC<{
  frame: number;
  startFrame: number;
  count?: number;
}> = ({frame, startFrame, count = 180}) => {
  const elapsed = frame - startFrame;
  const pieces = useMemo(() => {
    const palette = [
      '#ef4444',
      '#facc15',
      '#22c55e',
      '#38bdf8',
      '#ec4899',
      '#a855f7',
      '#fb923c',
      '#ffffff',
    ];
    const list = [];
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random hashes (zero Math.random!)
      const h1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      const h2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
      const h3 = Math.sin(i * 419.2 + 71.9) * 43758.5453;
      const r1 = h1 - Math.floor(h1);
      const r2 = h2 - Math.floor(h2);
      const r3 = h3 - Math.floor(h3);
      list.push({
        x: (r1 - 0.5) * 28,
        y0: 14 + r2 * 16,
        z: -24 + r3 * 36,
        speed: 0.08 + r1 * 0.11,
        swayFreq: 0.04 + r2 * 0.06,
        swayAmp: 0.5 + r3 * 1.1,
        spinX: 0.08 + r2 * 0.16,
        spinY: 0.1 + r3 * 0.18,
        color: palette[i % palette.length],
        w: 0.24 + r1 * 0.18,
        h: 0.34 + r2 * 0.24,
        phase: r3 * Math.PI * 2,
      });
    }
    return list;
  }, [count]);

  if (elapsed < 0) return null;

  return (
    <group>
      {pieces.map((p, idx) => {
        const y = p.y0 - elapsed * p.speed;
        const wrappedY = ((y % 26) + 26) % 26;
        const x = p.x + Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp;
        return (
          <mesh
            key={idx}
            position={[x, wrappedY + 0.5, p.z]}
            rotation={[
              elapsed * p.spinX + p.phase,
              elapsed * p.spinY,
              elapsed * 0.07 + p.phase,
            ]}
          >
            <planeGeometry args={[p.w, p.h]} />
            <meshBasicMaterial color={p.color} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
};
