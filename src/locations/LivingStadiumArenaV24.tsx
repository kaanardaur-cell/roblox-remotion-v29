import React, {useMemo} from 'react';
import * as THREE from 'three';

/**
 * Engine V24 — Living 80,000-Seat Championship Football Stadium Arena
 * Built to permanently solve "empty/dead backgrounds" in all football videos:
 * - Lush mowed grass stripes + crisp penalty box, penalty spot & 6-yard box (matte, zero whiteout!)
 * - 3D Championship Goal with dynamic top-corner rippling net when the ball scores!
 * - 160+ sculpted cheering stadium fans doing a live Mexican wave + spinning scarves + 14 swaying giant flags!
 * - Live scrolling LED perimeter advertising boards (switches instantaneously to GOOOOOL!! on goal!)
 * - Overhead gliding Spider-Cam, fluttering corner flags, behind-goal photographers with camera flashes,
 *   towering floodlights with soft volumetric beams, twilight sky dome with drifting clouds & celebration flares/confetti!
 */

function makePitchTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  // Rich mowed grass horizontal stripes
  const stripeCount = 14;
  const sh = 1024 / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1f7a38' : '#258c42';
    ctx.fillRect(0, i * sh, 1024, sh + 1);
  }

  // Subtle organic turf grain
  for (let i = 0; i < 6000; i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const h2 = Math.sin(i * 78.233) * 43758.5453;
    const x = (h1 - Math.floor(h1)) * 1024;
    const y = (h2 - Math.floor(h2)) * 1024;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(15, 65, 25, 0.14)' : 'rgba(134, 239, 172, 0.08)';
    ctx.fillRect(x, y, 3, 6);
  }

  // Crisp painted white pitch markings (Goal line at top y=128, Penalty spot at y=460)
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.92)';
  ctx.lineWidth = 10;

  // Goal line & touchlines
  ctx.strokeRect(48, 128, 928, 860);
  // 18-yard penalty box
  ctx.strokeRect(190, 128, 644, 480);
  // 6-yard goal area
  ctx.strokeRect(340, 128, 344, 185);
  // Penalty arc ("D")
  ctx.beginPath();
  ctx.arc(512, 460, 195, 0.24 * Math.PI, 0.76 * Math.PI);
  ctx.stroke();

  // Crisp White Penalty Spot
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(512, 460, 13, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

function makeLedBoardTexture(goalMode: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  if (goalMode) {
    grad.addColorStop(0, '#dc2626');
    grad.addColorStop(0.5, '#f59e0b');
    grad.addColorStop(1, '#dc2626');
  } else {
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#1e3a8a');
    grad.addColorStop(1, '#0f172a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 128);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 1024, 8);
  ctx.fillRect(0, 120, 1024, 8);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px "Arial Black", Impact, sans-serif';
  ctx.fillText(
    goalMode
      ? 'GOOOOOL!!  •  90+4\'  •  GOOOOOL!!  •  EFSANE!'
      : 'CHAMPIONS NIGHT  •  90+4\'  •  SON PENALTI  •  LIVE',
    512,
    66,
  );

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  return tex;
}

function makeScoreboardTexture(mode: 'tie' | 'goal' | 'cta'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, 384);
  bg.addColorStop(0, mode === 'goal' ? '#7f1d1d' : '#0f172a');
  bg.addColorStop(1, '#020617');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 384);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 1004, 364);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (mode === 'tie') {
    ctx.fillStyle = '#facc15';
    ctx.font = '900 52px "Arial Black", Impact, sans-serif';
    ctx.fillText('90+4\'  •  SON PENALTI', 512, 92);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 132px "Arial Black", Impact, sans-serif';
    ctx.fillText('1  -  1', 512, 238);
  } else if (mode === 'goal') {
    ctx.fillStyle = '#facc15';
    ctx.font = '900 54px "Arial Black", Impact, sans-serif';
    ctx.fillText('90+4\'  •  2 - 1', 512, 90);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 128px "Arial Black", Impact, sans-serif';
    ctx.fillText('GOOOOOL!!', 512, 238);
  } else {
    ctx.fillStyle = '#facc15';
    ctx.font = '900 48px "Arial Black", Impact, sans-serif';
    ctx.fillText('SEN OLSAN NEREYE VURURDUN?', 512, 100);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 108px "Arial Black", Impact, sans-serif';
    ctx.fillText('SAĞ MI? SOL MU?', 512, 240);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeSoccerBallTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 256);

  // Classic crisp pentagon/star Champions-style patches
  ctx.fillStyle = '#0f172a';
  const pts: Array<[number, number, number]> = [
    [64, 64, 30], [192, 64, 30], [320, 64, 30], [448, 64, 30],
    [128, 128, 32], [256, 128, 32], [384, 128, 32],
    [64, 192, 30], [192, 192, 30], [320, 192, 30], [448, 192, 30],
  ];
  for (const [cx, cy, r] of pts) {
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeTwilightSkyTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Rich Champions League twilight night sky (deep royal navy zenith -> warm stadium glow horizon!)
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#070b1a');
  grad.addColorStop(0.42, '#131d42');
  grad.addColorStop(0.72, '#2d2352');
  grad.addColorStop(0.92, '#5c2c48');
  grad.addColorStop(1.0, '#1e1b2e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Soft glowing twilight clouds
  for (let i = 0; i < 24; i++) {
    const cx = ((i * 197) % 1024);
    const cy = 190 + ((i * 53) % 175);
    const rx = 65 + (i % 5) * 32;
    const ry = 18 + (i % 3) * 10;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    cg.addColorStop(0, 'rgba(251, 191, 36, 0.14)');
    cg.addColorStop(0.55, 'rgba(147, 197, 253, 0.08)');
    cg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle stars high in zenith
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  for (let i = 0; i < 80; i++) {
    const sx = (i * 313 + 47) % 1024;
    const sy = (i * 97 + 13) % 210;
    ctx.fillRect(sx, sy, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * High-Detail 3D Soccer Ball (with realistic spin & optional golden shot trail!)
 */
export const SoccerBall3D: React.FC<{
  position: [number, number, number];
  spin?: [number, number, number];
  scale?: number;
  glowTrail?: boolean;
}> = ({position, spin = [0, 0, 0], scale = 1, glowTrail = false}) => {
  const tex = useMemo(() => makeSoccerBallTexture(), []);
  return (
    <group position={position} scale={scale}>
      <mesh rotation={spin} castShadow>
        <sphereGeometry args={[0.38, 28, 24]} />
        <meshPhysicalMaterial
          map={tex}
          roughness={0.32}
          clearcoat={0.45}
          clearcoatRoughness={0.25}
        />
      </mesh>
      {glowTrail && (
        <>
          <mesh>
            <sphereGeometry args={[0.48, 16, 14]} />
            <meshBasicMaterial
              color="#facc15"
              transparent
              opacity={0.32}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, -0.1, 0.95]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.42, 2.2, 14, 1, true]} />
            <meshBasicMaterial
              color="#fb923c"
              transparent
              opacity={0.45}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </>
      )}
    </group>
  );
};

/**
 * Bone-Locked Pro Goalkeeper Gloves (welded to `boneProps.rightHand` & `boneProps.leftHand`!)
 */
export const GoalkeeperGlove3D: React.FC<{
  color?: string;
  palmColor?: string;
  side?: 'left' | 'right';
}> = ({color = '#22c55e', palmColor = '#f8fafc', side = 'right'}) => {
  const thumbX = side === 'right' ? -0.2 : 0.2;
  return (
    <group position={[0, -0.04, 0.04]} scale={1.08}>
      {/* Main padded latex mitt */}
      <mesh castShadow>
        <boxGeometry args={[0.42, 0.44, 0.22]} />
        <meshPhysicalMaterial color={color} roughness={0.35} clearcoat={0.45} />
      </mesh>
      {/* Grippy white palm pad */}
      <mesh position={[0, -0.02, 0.105]}>
        <boxGeometry args={[0.38, 0.38, 0.05]} />
        <meshStandardMaterial color={palmColor} roughness={0.78} />
      </mesh>
      {/* Thumb */}
      <mesh position={[thumbX, -0.02, 0.07]} rotation={[0, 0, side === 'right' ? 0.38 : -0.38]}>
        <capsuleGeometry args={[0.075, 0.14, 6, 8]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      {/* Elastic wrist strap */}
      <mesh position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.19, 0.21, 0.16, 14]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
    </group>
  );
};

/**
 * Bone-Locked 3D Silver Referee Whistle + Expanding Sonic Blow Rings!
 * Mount directly to Referee's `boneProps.faceFront` so it sits right at his lips!
 */
export const RefereeWhistle3D: React.FC<{
  frame: number;
  blowing: boolean;
}> = ({frame, blowing}) => {
  const t = frame / 60;
  return (
    <group position={[0, -0.22, 0.68]}>
      {/* Silver metallic pea-whistle mouthpiece */}
      <mesh position={[0, 0, 0.08]} castShadow>
        <boxGeometry args={[0.14, 0.11, 0.24]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
      </mesh>
      {/* Rounded whistle chamber */}
      <mesh position={[0, -0.04, 0.24]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.11, 0.11, 0.14, 16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
      </mesh>
      {/* Black lanyard cord loop */}
      <mesh position={[0, -0.18, 0.2]} rotation={[0.4, 0, 0]}>
        <torusGeometry args={[0.12, 0.02, 8, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.7} />
      </mesh>
      {/* Expanding 3D Sonic Sound Wave Rings while blowing! */}
      {blowing &&
        [0, 1, 2].map((i) => {
          const p = (t * 4.5 + i * 0.33) % 1;
          const rad = 0.18 + p * 0.85;
          const op = Math.max(0, (1 - p) * 0.9);
          return (
            <mesh key={i} position={[0, 0.04, 0.32 + p * 0.75]}>
              <torusGeometry args={[rad, 0.028, 8, 24]} />
              <meshBasicMaterial color="#fef08a" transparent opacity={op} />
            </mesh>
          );
        })}
    </group>
  );
};

/**
 * Flying Grass Blades Spray (for iconic Football Knee-Slide Celebration!)
 */
export const GrassSprayBurst3D: React.FC<{
  frame: number;
  position: [number, number, number];
  active: boolean;
}> = ({frame, position, active}) => {
  if (!active) return null;
  const t = frame / 60;
  return (
    <group position={position}>
      {Array.from({length: 18}).map((_, i) => {
        const cycle = (t * 3.8 + i * 0.23) % 1;
        const side = i % 2 === 0 ? 1 : -1;
        const x = side * (0.45 + cycle * (1.2 + (i % 4) * 0.25));
        const y = Math.max(0.05, Math.sin(cycle * Math.PI) * (0.85 + (i % 3) * 0.25));
        const z = -cycle * (1.4 + (i % 5) * 0.25);
        return (
          <mesh key={i} position={[x, y, z]} rotation={[cycle * 6 + i, i, cycle * 4]}>
            <boxGeometry args={[0.08, 0.22, 0.04]} />
            <meshStandardMaterial color={i % 3 === 0 ? '#4ade80' : '#16a34a'} roughness={0.7} />
          </mesh>
        );
      })}
    </group>
  );
};

export interface LivingStadiumArenaV24Props {
  frame: number;
  scoreboardMode?: 'tie' | 'goal' | 'cta';
  /** 0..1 intensity of net bulge ripple when ball blasts into top-right corner */
  netRipple?: number;
  /** 0..1 intensity of goal celebration flares, smoke & falling golden confetti */
  goalCelebration?: number;
  /** Extra crowd energy jump boost on goal */
  crowdExcitement?: number;
}

export const LivingStadiumArenaV24: React.FC<LivingStadiumArenaV24Props> = ({
  frame,
  scoreboardMode = 'tie',
  netRipple = 0,
  goalCelebration = 0,
  crowdExcitement = 0.45,
}) => {
  const t = frame / 60;
  const pitchTex = useMemo(() => makePitchTexture(), []);
  const skyTex = useMemo(() => makeTwilightSkyTexture(), []);
  const ledNormalTex = useMemo(() => makeLedBoardTexture(false), []);
  const ledGoalTex = useMemo(() => makeLedBoardTexture(true), []);
  const sbTieTex = useMemo(() => makeScoreboardTexture('tie'), []);
  const sbGoalTex = useMemo(() => makeScoreboardTexture('goal'), []);
  const sbCtaTex = useMemo(() => makeScoreboardTexture('cta'), []);

  const isGoal = scoreboardMode !== 'tie';
  const activeLedTex = isGoal ? ledGoalTex : ledNormalTex;
  // Smooth continuous LED board horizontal scroll!
  activeLedTex.offset.x = (t * (isGoal ? 0.38 : 0.16)) % 1;

  const activeSbTex =
    scoreboardMode === 'goal' ? sbGoalTex : scoreboardMode === 'cta' ? sbCtaTex : sbTieTex;

  // Deterministic 156 LIVING sculpted stadium spectators across 3 sloped stands + waving scarves + flashes!
  const crowd = useMemo(() => {
    const arr: Array<{
      x: number;
      y: number;
      z: number;
      rotY: number;
      shirt: string;
      skin: string;
      scarf: string | null;
      phase: number;
      hasFlash: boolean;
    }> = [];
    const skins = ['#f2cca8', '#e5b58a', '#c98e62', '#8d5524', '#f6d7b9'];
    const shirts = ['#dc2626', '#facc15', '#ffffff', '#1d4ed8', '#ef4444', '#f97316'];

    // Back stand behind the goal (curved arc around z = -17..-24)
    for (let tier = 0; tier < 3; tier++) {
      const count = 34 + tier * 6;
      const radius = 19.5 + tier * 3.4;
      const baseY = 1.4 + tier * 2.1;
      for (let i = 0; i < count; i++) {
        // Wrap full 230-degree arc behind goal & down both sidelines!
        const ang = -Math.PI * 1.15 + (i / Math.max(1, count - 1)) * (Math.PI * 1.3);
        const x = Math.cos(ang) * radius;
        const z = -6.0 + Math.sin(ang) * radius;
        arr.push({
          x,
          y: baseY,
          z,
          rotY: Math.atan2(-x, -z),
          shirt: shirts[(i + tier * 3) % shirts.length],
          skin: skins[(i * 5 + tier) % skins.length],
          scarf: (i + tier) % 3 === 0 ? (i % 2 === 0 ? '#facc15' : '#ef4444') : null,
          phase: i * 0.42 + tier * 0.9,
          hasFlash: (i + tier * 7) % 10 === 0,
        });
      }
    }
    return arr;
  }, []);

  // 14 Giant Waving Cloth Stadium Flags on Poles across the stands!
  const giantFlags = useMemo(
    () =>
      Array.from({length: 14}).map((_, i) => {
        const ang = -Math.PI * 1.05 + (i / 13) * (Math.PI * 1.1);
        const r = 21.5 + (i % 2) * 3.5;
        return {
          x: Math.cos(ang) * r,
          y: 3.6 + (i % 2) * 2.1,
          z: -6.0 + Math.sin(ang) * r,
          color: i % 2 === 0 ? '#dc2626' : '#facc15',
          phase: i * 1.15,
        };
      }),
    [],
  );

  // 72 Falling Golden/Crimson Confetti Ribbons during goal celebration!
  const confetti = useMemo(
    () =>
      Array.from({length: 72}).map((_, i) => {
        const h1 = Math.sin(i * 127.1 + 7.1) * 43758.5453;
        const h2 = Math.sin(i * 269.5 + 19.3) * 43758.5453;
        const r1 = h1 - Math.floor(h1);
        const r2 = h2 - Math.floor(h2);
        return {
          x: (r1 - 0.5) * 20,
          z: -12 + r2 * 22,
          speed: 2.2 + (i % 5) * 0.55,
          phase: i * 0.77,
          color: i % 3 === 0 ? '#facc15' : i % 3 === 1 ? '#ef4444' : '#ffffff',
        };
      }),
    [],
  );

  // Goal coordinates: Goal line at z = -11.6, Penalty spot at z = 0.0!
  const goalZ = -11.6;
  const goalW = 7.4;
  const goalH = 3.25;
  const goalD = 2.4;

  // Overhead gliding Spider-Cam position
  const spiderX = Math.sin(t * 0.65) * 8.5;
  const spiderZ = -5.5 + Math.cos(t * 0.45) * 4.5;

  return (
    <group>
      {/* 1. RICH TWILIGHT CHAMPIONS NIGHT SKY DOME (Slowly drifting clouds — zero dead black void!) */}
      <mesh rotation={[0, t * 0.015, 0]}>
        <sphereGeometry args={[95, 32, 20]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} />
      </mesh>

      {/* 2. LUSH MOWED 3D FOOTBALL PITCH (Strict y = 0 ground surface!) */}
      <mesh position={[0, -0.05, 1.2]} receiveShadow>
        <boxGeometry args={[38, 0.1, 38]} />
        <meshStandardMaterial map={pitchTex} roughness={0.86} metalness={0.02} />
      </mesh>
      {/* Outer stadium track apron */}
      <mesh position={[0, -0.09, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[52, 48]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>

      {/* 3. CHAMPIONSHIP 3D GOAL FRAME + DYNAMIC RIPPLING NET! */}
      <group position={[0, 0, goalZ]}>
        {/* Left & Right Goalposts + Crossbar */}
        <mesh position={[-goalW / 2, goalH / 2, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.11, goalH, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.28} metalness={0.3} />
        </mesh>
        <mesh position={[goalW / 2, goalH / 2, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.11, goalH, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.28} metalness={0.3} />
        </mesh>
        <mesh position={[0, goalH, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.11, 0.11, goalW + 0.22, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.28} metalness={0.3} />
        </mesh>
        {/* Back Support Stanchions */}
        {[-goalW / 2, goalW / 2].map((gx, i) => (
          <group key={i} position={[gx, 0, 0]}>
            <mesh position={[0, goalH - 0.15, -goalD / 2]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.06, 0.06, goalD, 10]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.5} />
            </mesh>
            <mesh position={[0, goalH / 2, -goalD]}>
              <cylinderGeometry args={[0.06, 0.06, goalH, 10]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.5} />
            </mesh>
          </group>
        ))}

        {/* Dynamic Multi-Panel Goal Net (physically bulges outward at top-right "doksan" when netRipple > 0!) */}
        {Array.from({length: 11}).map((_, i) => {
          const frac = i / 10;
          const x = -goalW / 2 + frac * goalW;
          const distToTopRight = Math.abs(frac - 0.85);
          const bulge =
            netRipple * Math.exp(-distToTopRight * 4.2) * (0.95 + Math.sin(t * 28 + i) * 0.22);
          return (
            <mesh key={`v_${i}`} position={[x, goalH / 2, -goalD - bulge * 0.55]}>
              <cylinderGeometry args={[0.018, 0.018, goalH, 6]} />
              <meshBasicMaterial color="#e2e8f0" transparent opacity={0.78} />
            </mesh>
          );
        })}
        {Array.from({length: 7}).map((_, j) => {
          const y = 0.25 + (j / 6) * (goalH - 0.35);
          const bulge = netRipple * (j / 6) * (0.75 + Math.sin(t * 24 + j) * 0.18);
          return (
            <mesh
              key={`h_${j}`}
              position={[0, y, -goalD - bulge * 0.5]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.018, 0.018, goalW, 6]} />
              <meshBasicMaterial color="#e2e8f0" transparent opacity={0.75} />
            </mesh>
          );
        })}
        {/* Side & Roof translucent net sheets */}
        <mesh position={[0, goalH / 2, -goalD - netRipple * 0.35]}>
          <planeGeometry args={[goalW, goalH]} />
          <meshStandardMaterial
            color="#f1f5f9"
            transparent
            opacity={0.22}
            roughness={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[-goalW / 2, goalH / 2, -goalD / 2]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[goalD, goalH]} />
          <meshStandardMaterial color="#f1f5f9" transparent opacity={0.2} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[goalW / 2, goalH / 2, -goalD / 2]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[goalD, goalH]} />
          <meshStandardMaterial color="#f1f5f9" transparent opacity={0.2} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, goalH, -goalD / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[goalW, goalD]} />
          <meshStandardMaterial color="#f1f5f9" transparent opacity={0.2} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* 4. FLUTTERING CORNER FLAGS IN THE NIGHT WIND */}
      {[-15.5, 15.5].map((fx, i) => (
        <group key={i} position={[fx, 0, goalZ]}>
          <mesh position={[0, 1.05, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.045, 2.1, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
          <mesh
            position={[0.35, 1.82, Math.sin(t * 7.5 + i) * 0.08]}
            rotation={[0, Math.sin(t * 7.5 + i) * 0.28, 0]}
          >
            <boxGeometry args={[0.7, 0.48, 0.03]} />
            <meshStandardMaterial color="#ef4444" emissive="#991b1b" emissiveIntensity={0.25} roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* 5. LIVE SCROLLING LED PERIMETER BOARDS (Behind goal & sidelines!) */}
      <mesh position={[0, 0.65, -15.4]}>
        <boxGeometry args={[34, 1.3, 0.35]} />
        <meshStandardMaterial
          map={activeLedTex}
          emissiveMap={activeLedTex}
          emissive="#ffffff"
          emissiveIntensity={0.82}
          roughness={0.25}
        />
      </mesh>
      {[-17.2, 17.2].map((lx, i) => (
        <mesh key={i} position={[lx, 0.65, -1.0]} rotation={[0, lx < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <boxGeometry args={[29, 1.3, 0.35]} />
          <meshStandardMaterial
            map={activeLedTex}
            emissiveMap={activeLedTex}
            emissive="#ffffff"
            emissiveIntensity={0.78}
            roughness={0.25}
          />
        </mesh>
      ))}

      {/* 6. BEHIND-GOAL PHOTOGRAPHERS WITH FLASHING CAMERAS */}
      {[-5.6, -2.8, 3.2, 6.0].map((px, i) => {
        const flashOn = Math.sin(t * 7.5 + i * 2.3) > 0.86 - goalCelebration * 0.3;
        return (
          <group key={i} position={[px, 0, -14.2]}>
            {/* Kneeling photographer torso */}
            <mesh position={[0, 0.65, 0]} castShadow>
              <boxGeometry args={[0.68, 0.85, 0.42]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.7} />
            </mesh>
            {/* Head */}
            <mesh position={[0, 1.32, 0]}>
              <sphereGeometry args={[0.28, 12, 10]} />
              <meshStandardMaterial color="#e5b58a" roughness={0.55} />
            </mesh>
            {/* Telephoto lens aimed at the penalty box */}
            <mesh position={[0.14, 1.15, 0.38]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.1, 0.12, 0.55, 12]} />
              <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.25} />
            </mesh>
            {flashOn && (
              <mesh position={[0.14, 1.35, 0.62]}>
                <sphereGeometry args={[0.24, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            )}
          </group>
        );
      })}

      {/* 7. MULTI-TIER STADIUM STANDS + GIANT SCOREBOARD + 156 LIVING CHEERING FANS! */}
      {[0, 1, 2].map((tier) => (
        <mesh key={tier} position={[0, 0.85 + tier * 2.1, -6.0]}>
          <cylinderGeometry
            args={[18.8 + tier * 3.4, 19.4 + tier * 3.4, 1.45, 42, 1, true, Math.PI * 0.35, Math.PI * 1.3]}
          />
          <meshStandardMaterial
            color={tier % 2 === 0 ? '#111827' : '#1e293b'}
            side={THREE.DoubleSide}
            roughness={0.85}
          />
        </mesh>
      ))}
      {/* Glowing Stadium Upper Ribbon Ring */}
      <mesh position={[0, 8.2, -6.0]}>
        <cylinderGeometry args={[28.5, 28.5, 0.65, 48, 1, true, Math.PI * 0.35, Math.PI * 1.3]} />
        <meshStandardMaterial
          color={isGoal ? '#facc15' : '#38bdf8'}
          emissive={isGoal ? '#f59e0b' : '#0ea5e9'}
          emissiveIntensity={1.25}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Giant Illuminated Stadium Jumbotron Scoreboard behind the Goal */}
      <group position={[0, 11.4, -24.5]}>
        <mesh>
          <boxGeometry args={[12.8, 4.9, 0.8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.44]}>
          <planeGeometry args={[12.1, 4.35]} />
          <meshStandardMaterial
            map={activeSbTex}
            emissiveMap={activeSbTex}
            emissive="#ffffff"
            emissiveIntensity={0.85}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* 156 Sculpted Living Fans: Mexican Wave + Overhead Spinning Scarves + Camera Flashes! */}
      {crowd.map((fan, i) => {
        const wave = Math.max(0, Math.sin(t * (5.2 + crowdExcitement * 3.5) - fan.phase * 0.7));
        const jumpY = wave * (0.28 + crowdExcitement * 0.35);
        const armWave = Math.sin(t * 8.5 + fan.phase) * 0.32;
        const flash = fan.hasFlash && Math.sin(t * 9.5 + fan.phase * 2.7) > 0.88 - goalCelebration * 0.25;
        return (
          <group key={i} position={[fan.x, fan.y + jumpY, fan.z]} rotation={[0, fan.rotY, 0]}>
            {/* Rounded sculpted torso */}
            <mesh position={[0, 0.88, 0]}>
              <capsuleGeometry args={[0.34, 0.48, 4, 8]} />
              <meshStandardMaterial color={fan.shirt} roughness={0.75} />
            </mesh>
            {/* Rounded head */}
            <mesh position={[0, 1.62, 0]}>
              <sphereGeometry args={[0.28, 10, 8]} />
              <meshStandardMaterial color={fan.skin} roughness={0.62} />
            </mesh>
            {/* Cheering waving arms */}
            <mesh position={[-0.45, 1.48, 0.1]} rotation={[0, 0, 0.42 + armWave]}>
              <capsuleGeometry args={[0.1, 0.56, 4, 6]} />
              <meshStandardMaterial color={fan.shirt} roughness={0.75} />
            </mesh>
            <mesh position={[0.45, 1.48, 0.1]} rotation={[0, 0, -0.42 - armWave]}>
              <capsuleGeometry args={[0.1, 0.56, 4, 6]} />
              <meshStandardMaterial color={fan.shirt} roughness={0.75} />
            </mesh>
            {/* Held-high waving Team Scarf! */}
            {fan.scarf && (
              <mesh
                position={[0, 2.02 + Math.sin(t * 9 + fan.phase) * 0.12, 0.14]}
                rotation={[0, 0, Math.sin(t * 8 + fan.phase) * 0.18]}
              >
                <boxGeometry args={[1.15, 0.2, 0.06]} />
                <meshStandardMaterial color={fan.scarf} roughness={0.65} />
              </mesh>
            )}
            {flash && (
              <mesh position={[0.48, 1.98, 0.26]}>
                <sphereGeometry args={[0.24, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            )}
          </group>
        );
      })}

      {/* 14 Giant Swaying Stadium Cloth Flags on Poles! */}
      {giantFlags.map((fl, i) => {
        const sway = Math.sin(t * (3.8 + crowdExcitement * 2.5) + fl.phase) * 0.45;
        return (
          <group key={i} position={[fl.x, fl.y, fl.z]} rotation={[0, 0, sway]}>
            <mesh position={[0, 2.1, 0]}>
              <cylinderGeometry args={[0.045, 0.055, 4.4, 8]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
            </mesh>
            <mesh position={[1.15, 3.55, Math.sin(t * 8 + fl.phase) * 0.15]}>
              <boxGeometry args={[2.25, 1.4, 0.06]} />
              <meshStandardMaterial
                color={fl.color}
                emissive={fl.color}
                emissiveIntensity={0.22}
                roughness={0.55}
              />
            </mesh>
          </group>
        );
      })}

      {/* 8. FOUR STADIUM FLOODLIGHT TOWERS + VOLUMETRIC NIGHT BEAMS */}
      {[
        [-22, 0, -22, 0.45],
        [22, 0, -22, -0.45],
        [-24, 0, 12, 0.85],
        [24, 0, 12, -0.85],
      ].map(([tx, ty, tz, ry], i) => (
        <group key={i} position={[tx, ty, tz]} rotation={[0, ry, 0]}>
          <mesh position={[0, 11, 0]}>
            <cylinderGeometry args={[0.45, 0.72, 22, 10]} />
            <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0, 22, 0.5]} rotation={[0.35, 0, 0]}>
            <boxGeometry args={[4.4, 2.2, 0.5]} />
            <meshStandardMaterial color="#fffbeb" emissive="#fef3c7" emissiveIntensity={2.1} />
          </mesh>
          {/* Soft Diagonal Volumetric Floodlight Beam */}
          <mesh position={[0, 13.5, 7.5]} rotation={[-0.65, 0, 0]}>
            <coneGeometry args={[5.5, 22, 16, 1, true]} />
            <meshBasicMaterial
              color="#fef9c3"
              transparent
              opacity={0.042}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {/* 9. LIVE OVERHEAD GLIDING SPIDER-CAM */}
      <group position={[spiderX, 9.6, spiderZ]}>
        <mesh>
          <sphereGeometry args={[0.38, 14, 12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Glowing red live tally light */}
        <mesh position={[0, -0.15, 0.35]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.5} />
        </mesh>
      </group>

      {/* 10. GOAL CELEBRATION STADIUM FLARES & FALLING GOLDEN CONFETTI! */}
      {goalCelebration > 0.05 && (
        <group>
          {/* Glowing Red Stadium Flares in the back stands */}
          {[-12, -6, 0, 6, 12].map((fx, i) => (
            <group key={i} position={[fx, 4.6, -21.2]}>
              <mesh>
                <sphereGeometry args={[0.42 * goalCelebration, 12, 10]} />
                <meshStandardMaterial
                  color="#fecaca"
                  emissive="#ef4444"
                  emissiveIntensity={2.8 * goalCelebration}
                />
              </mesh>
              {/* Drifting warm crimson smoke cloud rising */}
              <mesh position={[Math.sin(t * 2 + i) * 0.5, 1.4 + ((t * 1.8 + i) % 2.5), 0]}>
                <sphereGeometry args={[1.35 * goalCelebration, 12, 10]} />
                <meshBasicMaterial
                  color="#ef4444"
                  transparent
                  opacity={0.18 * goalCelebration}
                  depthWrite={false}
                />
              </mesh>
            </group>
          ))}

          {/* 72 Fluttering Falling Confetti Ribbons */}
          {confetti.map((cf, i) => {
            const y = 11.5 - ((t * cf.speed + cf.phase * 2.1) % 11.2);
            const x = cf.x + Math.sin(t * 3.5 + cf.phase) * 0.85;
            return (
              <mesh
                key={i}
                position={[x, y, cf.z]}
                rotation={[t * 4.5 + cf.phase, t * 3.2 + i, t * 2.8]}
              >
                <boxGeometry args={[0.18, 0.08, 0.03]} />
                <meshStandardMaterial
                  color={cf.color}
                  emissive={cf.color}
                  emissiveIntensity={0.45 * goalCelebration}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};
