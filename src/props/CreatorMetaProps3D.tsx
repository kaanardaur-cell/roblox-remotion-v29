import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const canvasTexCache = new Map<string, THREE.CanvasTexture>();

function getScreenTexture(
  key: string,
  bg: string,
  line1: string,
  line2: string,
  accent: string,
  isHijack?: boolean,
): THREE.CanvasTexture {
  const existing = canvasTexCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle neon scanlines / glowing border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 240);

  if (isHijack) {
    // Stylized Mascot dark round sunglasses icon on left!
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(82, 128, 36, 0, Math.PI * 2);
    ctx.arc(166, 128, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(118, 128);
    ctx.lineTo(130, 128);
    ctx.stroke();

    // Diagonal white lens glints
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(64, 142);
    ctx.lineTo(86, 110);
    ctx.moveTo(148, 142);
    ctx.lineTo(170, 110);
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.font = '900 54px "Arial Black", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(line1, 218, 118);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 34px "Arial Black", sans-serif';
    ctx.fillText(line2, 218, 172);
  } else {
    ctx.fillStyle = accent;
    ctx.font = '900 58px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(line1, 256, 118);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 34px "Arial Black", sans-serif';
    ctx.fillText(line2, 256, 178);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  canvasTexCache.set(key, tex);
  return tex;
}

/** Animated Glowing LED Billboard (dynamically hijacks to 1B+ VIEWS in Act 3!) */
export const CreatorBillboard3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  title?: string;
  subtitle?: string;
  accent?: string;
  hijacked?: boolean;
}> = ({
  position,
  rotation = [0, 0, 0],
  width = 10,
  height = 5,
  title = 'TRENDING #1',
  subtitle = 'IN THIS TOWN LIVE',
  accent = '#38bdf8',
  hijacked = false,
}) => {
  const frame = useCurrentFrame();
  const pulse = 0.85 + Math.sin(frame * 0.14) * 0.15;

  const tex = useMemo(() => {
    if (hijacked) {
      return getScreenTexture(
        'hijack_1b',
        '#18181b',
        '1B+ VIEWS!',
        'ALGORITHM BROKEN',
        '#facc15',
        true,
      );
    }
    return getScreenTexture(
      `bb_${title}_${subtitle}_${accent}`,
      '#0f172a',
      title,
      subtitle,
      accent,
      false,
    );
  }, [hijacked, title, subtitle, accent]);

  return (
    <group position={position} rotation={rotation}>
      {/* Steel billboard frame */}
      <mesh castShadow>
        <boxGeometry args={[width + 0.5, height + 0.5, 0.45]} />
        <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.4} />
      </mesh>
      {/* Support legs */}
      <mesh position={[-width * 0.32, -height * 0.65, 0]}>
        <boxGeometry args={[0.45, height * 0.55, 0.45]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[width * 0.32, -height * 0.65, 0]}>
        <boxGeometry args={[0.45, height * 0.55, 0.45]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Glowing LED Screen */}
      <mesh position={[0, 0, 0.26]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* Subtle neon rim glow bar */}
      <mesh position={[0, height / 2 + 0.32, 0.15]}>
        <boxGeometry args={[width + 0.4, 0.14, 0.18]} />
        <meshStandardMaterial
          color={hijacked ? '#facc15' : accent}
          emissive={hijacked ? '#facc15' : accent}
          emissiveIntensity={1.6 * pulse}
        />
      </mesh>
    </group>
  );
};

/** Studio Ring Light on Tripod Stand (toggleable ON/OFF blinding glow!) */
export const RingLightTripod3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  lit?: boolean;
  color?: string;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  lit = true,
  color = '#ffffff',
}) => {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* 3 tripod legs anchored at y=0 */}
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
        <mesh
          key={i}
          position={[Math.cos(ang) * 0.45, 0.6, Math.sin(ang) * 0.45]}
          rotation={[Math.sin(ang) * 0.45, 0, -Math.cos(ang) * 0.45]}
          castShadow
        >
          <cylinderGeometry args={[0.04, 0.05, 1.38, 8]} />
          <meshStandardMaterial color="#1f2937" metalness={0.65} roughness={0.35} />
        </mesh>
      ))}
      {/* Center telescoping pole */}
      <mesh position={[0, 2.2, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.065, 2.75, 10]} />
        <meshStandardMaterial color="#111827" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Glowing LED Ring */}
      <mesh position={[0, 4.15, 0]}>
        <torusGeometry args={[0.68, 0.09, 14, 32]} />
        <meshStandardMaterial
          color={lit ? color : '#64748b'}
          emissive={lit ? color : '#000000'}
          emissiveIntensity={lit ? 2.4 : 0}
          roughness={0.2}
        />
      </mesh>
      {/* Mounted smartphone in center of ring */}
      <mesh position={[0, 4.1, 0.04]}>
        <boxGeometry args={[0.32, 0.56, 0.07]} />
        <meshStandardMaterial color="#09090b" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0, 4.1, 0.08]}>
        <planeGeometry args={[0.26, 0.48]} />
        <meshBasicMaterial color={lit ? '#38bdf8' : '#1e293b'} />
      </mesh>
      {/* Blinking red REC indicator */}
      {lit && (
        <mesh position={[0.08, 4.28, 0.09]}>
          <circleGeometry args={[0.04, 12]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
      )}
    </group>
  );
};

/** Bone-Locked Selfie Stick + Smartphone (mounts cleanly into RightHandGrip!) */
export const SelfieStickPhone3D: React.FC<{
  screenMode?: 'rec' | 'broke' | 'viral';
  scale?: number;
}> = ({screenMode = 'rec', scale = 1}) => {
  const tex = useMemo(() => {
    if (screenMode === 'broke') {
      return getScreenTexture('phone_broke', '#18181b', '$0.47', 'RENT DUE!', '#ef4444');
    }
    if (screenMode === 'viral') {
      return getScreenTexture('phone_viral', '#052e16', '1B VIEWS!', '+$9,999,999', '#22c55e');
    }
    return getScreenTexture('phone_rec', '#0f172a', 'REC ●', 'IN THIS TOWN', '#ef4444');
  }, [screenMode]);

  return (
    <group scale={scale}>
      {/* Grip handle */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.06, 0.065, 0.55, 10]} />
        <meshStandardMaterial color="#18181b" roughness={0.55} />
      </mesh>
      {/* Telescoping aluminum rod */}
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.032, 0.036, 0.85, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Phone body */}
      <mesh position={[0, 1.38, 0]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.56, 0.34, 0.07]} />
        <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.3} />
      </mesh>
      {/* Glowing screen */}
      <mesh position={[0, 1.38, 0.04]}>
        <planeGeometry args={[0.5, 0.28]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* Mini clip-on ring light */}
      <mesh position={[0, 1.56, 0.04]}>
        <torusGeometry args={[0.12, 0.025, 8, 20]} />
        <meshStandardMaterial color="#ffffff" emissive="#fef08a" emissiveIntensity={2.0} />
      </mesh>
    </group>
  );
};

/** Bone-Locked Handheld Smartphone (great for Mascot checking $0.47 bank balance!) */
export const HandheldPhone3D: React.FC<{
  mode?: 'broke' | 'viral' | 'rec';
  scale?: number;
}> = ({mode = 'broke', scale = 1}) => {
  const tex = useMemo(() => {
    if (mode === 'broke') {
      return getScreenTexture('hand_broke', '#18181b', '$0.47', 'RENT DUE!', '#ef4444');
    }
    if (mode === 'viral') {
      return getScreenTexture('hand_viral', '#052e16', '1B VIEWS!', 'RICH NOW', '#4ade80');
    }
    return getScreenTexture('hand_rec', '#0f172a', 'REC ●', 'POSTED!', '#38bdf8');
  }, [mode]);

  return (
    <group scale={scale} position={[0, 0.14, 0.06]}>
      <mesh>
        <boxGeometry args={[0.42, 0.72, 0.07]} />
        <meshStandardMaterial color="#09090b" metalness={0.6} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0, 0.04]}>
        <planeGeometry args={[0.36, 0.64]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Bone-Locked Studio Handheld Mic (for Mascot's lock-in recording!) */
export const StudioHandheldMic3D: React.FC<{scale?: number}> = ({scale = 1}) => (
  <group scale={scale}>
    <mesh position={[0, 0.28, 0]}>
      <cylinderGeometry args={[0.075, 0.055, 0.62, 12]} />
      <meshStandardMaterial color="#18181b" metalness={0.65} roughness={0.3} />
    </mesh>
    {/* Gold accent ring */}
    <mesh position={[0, 0.56, 0]}>
      <cylinderGeometry args={[0.088, 0.088, 0.06, 12]} />
      <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
    </mesh>
    {/* Mesh grille head */}
    <mesh position={[0, 0.7, 0]}>
      <sphereGeometry args={[0.16, 16, 14]} />
      <meshStandardMaterial color="#d4d4d8" metalness={0.8} roughness={0.28} />
    </mesh>
  </group>
);

/** Bone-Locked Green Cash Stack Fan (for rich creators flexing!) */
export const CashStack3D: React.FC<{scale?: number}> = ({scale = 1}) => (
  <group scale={scale}>
    {[-0.22, 0, 0.22].map((rz, idx) => (
      <group key={idx} position={[idx * 0.03 - 0.03, 0.18, idx * 0.04 - 0.04]} rotation={[0, 0, rz]}>
        <mesh>
          <boxGeometry args={[0.52, 0.26, 0.1]} />
          <meshStandardMaterial color="#16a34a" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.005]}>
          <boxGeometry args={[0.14, 0.27, 0.106]} />
          <meshStandardMaterial color="#facc15" roughness={0.4} />
        </mesh>
      </group>
    ))}
  </group>
);

/** Animated Orbiting 3D Camera Drone with Spinning Rotors & Blinking Red REC Light */
export const CameraDrone3D: React.FC<{
  center: [number, number, number];
  orbitRadius?: number;
  orbitSpeed?: number;
  phase?: number;
  scale?: number;
}> = ({center, orbitRadius = 5.5, orbitSpeed = 0.025, phase = 0, scale = 1}) => {
  const frame = useCurrentFrame();
  const a = frame * orbitSpeed + phase;
  const x = center[0] + Math.cos(a) * orbitRadius;
  const z = center[2] + Math.sin(a) * orbitRadius;
  const y = center[1] + Math.sin(frame * 0.09 + phase) * 0.45;
  const blink = Math.floor((frame + phase * 10) / 14) % 2 === 0;
  const rotorSpin = frame * 0.95;

  return (
    <group position={[x, y, z]} rotation={[0, -a + Math.PI / 2, 0]} scale={scale}>
      {/* Sleek Drone Core */}
      <mesh castShadow>
        <boxGeometry args={[0.85, 0.34, 0.95]} />
        <meshStandardMaterial color="#f8fafc" metalness={0.45} roughness={0.28} />
      </mesh>
      {/* Gimbal Camera Lens */}
      <mesh position={[0, -0.26, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.18, 0.26, 14]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.26, 0.46]}>
        <circleGeometry args={[0.12, 14]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
      {/* Blinking Red REC LED */}
      <mesh position={[0.28, 0.08, 0.49]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={blink ? 3.2 : 0.3}
        />
      </mesh>
      {/* 4 Rotor Arms + Spinning Blades */}
      {[
        [-0.7, 0.7],
        [0.7, 0.7],
        [-0.7, -0.7],
        [0.7, -0.7],
      ].map(([rx, rz], i) => (
        <group key={i} position={[rx, 0.16, rz]}>
          <mesh position={[-rx * 0.4, -0.08, -rz * 0.4]} rotation={[0, Math.atan2(rx, rz), 0]}>
            <boxGeometry args={[0.08, 0.08, 0.85]} />
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh rotation={[0, rotorSpin * (i % 2 === 0 ? 1 : -1), 0]}>
            <boxGeometry args={[0.82, 0.03, 0.12]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Gleaming Solid-Gold Sports Car (anchored cleanly on y=0!) */
export const GoldenSportsCar3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  wheelSpin?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, wheelSpin = 0}) => (
  <group position={position} rotation={rotation} scale={scale}>
    {/* Low-slung Gold Chassis */}
    <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
      <boxGeometry args={[3.1, 0.82, 6.4]} />
      <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.18} />
    </mesh>
    {/* Aerodynamic Cabin */}
    <mesh position={[0, 1.52, -0.25]} castShadow>
      <boxGeometry args={[2.5, 0.78, 3.0]} />
      <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.12} />
    </mesh>
    {/* Gold Roof Strip */}
    <mesh position={[0, 1.93, -0.25]}>
      <boxGeometry args={[2.35, 0.08, 2.3]} />
      <meshStandardMaterial color="#fde047" metalness={0.85} roughness={0.18} />
    </mesh>
    {/* Rear GT Spoiler */}
    <mesh position={[0, 1.58, -2.92]} castShadow>
      <boxGeometry args={[3.15, 0.12, 0.58]} />
      <meshStandardMaterial color="#eab308" metalness={0.82} roughness={0.22} />
    </mesh>
    <mesh position={[-1.0, 1.32, -2.92]}>
      <boxGeometry args={[0.14, 0.45, 0.22]} />
      <meshStandardMaterial color="#18181b" />
    </mesh>
    <mesh position={[1.0, 1.32, -2.92]}>
      <boxGeometry args={[0.14, 0.45, 0.22]} />
      <meshStandardMaterial color="#18181b" />
    </mesh>
    {/* Glowing Headlights */}
    <mesh position={[-1.05, 0.88, 3.22]}>
      <boxGeometry args={[0.68, 0.22, 0.08]} />
      <meshStandardMaterial color="#ffffff" emissive="#fef08a" emissiveIntensity={2.4} />
    </mesh>
    <mesh position={[1.05, 0.88, 3.22]}>
      <boxGeometry args={[0.68, 0.22, 0.08]} />
      <meshStandardMaterial color="#ffffff" emissive="#fef08a" emissiveIntensity={2.4} />
    </mesh>
    {/* Tail Lights */}
    <mesh position={[0, 0.92, -3.22]}>
      <boxGeometry args={[2.7, 0.2, 0.08]} />
      <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.2} />
    </mesh>
    {/* 4 Tires anchored strictly at y=0 (radius 0.52) */}
    {[
      [-1.55, 0.52, 2.0],
      [1.55, 0.52, 2.0],
      [-1.55, 0.52, -2.0],
      [1.55, 0.52, -2.0],
    ].map(([wx, wy, wz], i) => (
      <group key={i} position={[wx, wy, wz]} rotation={[wheelSpin, 0, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.52, 0.52, 0.36, 16]} />
          <meshStandardMaterial color="#111827" roughness={0.8} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.3, 0.3, 0.38, 12]} />
          <meshStandardMaterial color="#facc15" metalness={0.9} roughness={0.18} />
        </mesh>
      </group>
    ))}
  </group>
);

/** Deterministic 3D Cash & Gold Coin Rain (ZERO Math.random!) */
export const MoneyRain3D: React.FC<{
  center?: [number, number, number];
  count?: number;
  spreadX?: number;
  spreadZ?: number;
  height?: number;
}> = ({center = [0, 0, 0], count = 56, spreadX = 18, spreadZ = 18, height = 16}) => {
  const frame = useCurrentFrame();

  const items = useMemo(() => {
    return Array.from({length: count}, (_, i) => ({
      x: (hash01(i * 11.3 + 1) - 0.5) * spreadX,
      z: (hash01(i * 17.7 + 2) - 0.5) * spreadZ,
      yOffset: hash01(i * 23.1 + 3) * height,
      speed: 0.09 + hash01(i * 31.9 + 4) * 0.08,
      spinRate: 0.06 + hash01(i * 41.3 + 5) * 0.08,
      isCoin: i % 4 === 0,
      phase: hash01(i * 53.7 + 6) * Math.PI * 2,
    }));
  }, [count, spreadX, spreadZ, height]);

  return (
    <group position={center}>
      {items.map((it, i) => {
        const y = height - ((frame * it.speed + it.yOffset) % height);
        const swayX = Math.sin(frame * 0.06 + it.phase) * 0.45;
        return it.isCoin ? (
          <mesh
            key={i}
            position={[it.x + swayX, y, it.z]}
            rotation={[frame * it.spinRate, frame * it.spinRate * 1.4, 0]}
          >
            <cylinderGeometry args={[0.26, 0.26, 0.07, 14]} />
            <meshStandardMaterial color="#facc15" metalness={0.88} roughness={0.18} />
          </mesh>
        ) : (
          <mesh
            key={i}
            position={[it.x + swayX, y, it.z]}
            rotation={[
              Math.sin(frame * 0.08 + it.phase) * 0.65,
              frame * it.spinRate,
              Math.cos(frame * 0.07 + it.phase) * 0.45,
            ]}
          >
            <boxGeometry args={[0.62, 0.03, 0.3]} />
            <meshStandardMaterial color="#22c55e" roughness={0.45} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Giant Sparkling Golden Cash Fountain (Grandma Rose's viral retirement plaza!) */
export const CashFountain3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => {
  const frame = useCurrentFrame();
  return (
    <group position={position}>
      {/* Marble & Gold Basin */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.4, 3.7, 1.1, 24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.12, 0]}>
        <torusGeometry args={[3.4, 0.18, 12, 28]} />
        <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Glowing Emerald Cash Pool */}
      <mesh position={[0, 0.96, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.2, 24]} />
        <meshStandardMaterial color="#22c55e" emissive="#16a34a" emissiveIntensity={0.45} roughness={0.2} />
      </mesh>
      {/* Center Gold Pillar & Spout */}
      <mesh position={[0, 2.2, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.85, 2.6, 16]} />
        <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.18} />
      </mesh>
      <mesh position={[0, 3.6, 0]}>
        <cylinderGeometry args={[1.45, 0.55, 0.45, 18]} />
        <meshStandardMaterial color="#fde047" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Fountain Arcing Dollar Bills */}
      {Array.from({length: 14}, (_, i) => {
        const ang = (i / 14) * Math.PI * 2;
        const p = ((frame * 0.028 + i * 0.14) % 1);
        const r = 0.4 + p * 2.75;
        const y = 3.8 + Math.sin(p * Math.PI) * 2.4 - p * 2.6;
        return (
          <mesh
            key={i}
            position={[Math.cos(ang) * r, y, Math.sin(ang) * r]}
            rotation={[p * 4, ang, p * 3]}
          >
            <boxGeometry args={[0.58, 0.04, 0.28]} />
            <meshStandardMaterial color="#4ade80" emissive="#15803d" emissiveIntensity={0.35} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Gleaming Diamond Play Button Award on Marble Pedestal (Act 4 Penthouse Finale!) */
export const DiamondPlayButton3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => {
  const frame = useCurrentFrame();
  const hover = Math.sin(frame * 0.07) * 0.08;
  return (
    <group position={position}>
      {/* Marble Pedestal */}
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 2.0, 1.5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.25} />
      </mesh>
      <mesh position={[0, 2.04, 0]}>
        <boxGeometry args={[1.64, 0.12, 1.64]} />
        <meshStandardMaterial color="#facc15" metalness={0.88} roughness={0.18} />
      </mesh>
      {/* Floating Gleaming Diamond Plaque */}
      <group position={[0, 3.05 + hover, 0]} rotation={[0, Math.sin(frame * 0.04) * 0.28, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.75, 1.25, 0.22]} />
          <meshStandardMaterial
            color="#e0f2fe"
            emissive="#38bdf8"
            emissiveIntensity={0.65}
            metalness={0.92}
            roughness={0.08}
          />
        </mesh>
        {/* Play Triangle Emblem */}
        <mesh position={[0.04, 0, 0.14]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.32, 0.48, 3]} />
          <meshStandardMaterial color="#facc15" emissive="#fbbf24" emissiveIntensity={0.85} metalness={0.9} roughness={0.15} />
        </mesh>
      </group>
    </group>
  );
};

/** Sad Instant Noodle Cup + Wooden Park Bench (Act 2 Broke $0.47 Mascot Scene!) */
export const InstantNoodleCup3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => (
  <group position={position}>
    <mesh position={[0, 0.24, 0]} castShadow>
      <cylinderGeometry args={[0.24, 0.18, 0.48, 14]} />
      <meshStandardMaterial color="#fef3c7" roughness={0.7} />
    </mesh>
    <mesh position={[0, 0.3, 0]}>
      <cylinderGeometry args={[0.23, 0.21, 0.16, 14]} />
      <meshStandardMaterial color="#dc2626" roughness={0.5} />
    </mesh>
    {/* Tiny plastic fork sticking out */}
    <mesh position={[0.06, 0.56, 0]} rotation={[0, 0, -0.3]}>
      <boxGeometry args={[0.04, 0.42, 0.02]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
    </mesh>
  </group>
);

/** Classic Turkish Tuliped Tea Glass (İnce Belli Çay Bardağı — mounts via BonePropPortal uprightCup!) */
export const TurkishTeaGlassMeta3D: React.FC<{scale?: number}> = ({scale = 1}) => (
  <group scale={scale}>
    {/* Saucer */}
    <mesh position={[0, 0.02, 0]}>
      <cylinderGeometry args={[0.24, 0.16, 0.04, 16]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.25} />
    </mesh>
    {/* Crimson-amber hot tea glass */}
    <mesh position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.14, 0.11, 0.34, 14]} />
      <meshStandardMaterial
        color="#b91c1c"
        emissive="#7f1d1d"
        emissiveIntensity={0.35}
        roughness={0.15}
        metalness={0.1}
      />
    </mesh>
    {/* Subtle top glass rim */}
    <mesh position={[0, 0.38, 0]}>
      <cylinderGeometry args={[0.15, 0.14, 0.06, 14]} />
      <meshStandardMaterial color="#e2e8f0" transparent opacity={0.55} roughness={0.1} />
    </mesh>
  </group>
);
