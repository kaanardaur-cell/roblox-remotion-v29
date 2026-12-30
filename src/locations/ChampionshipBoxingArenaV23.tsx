import React, {useMemo} from 'react';
import * as THREE from 'three';

/**
 * Championship Boxing Ring & Packed 80,000-Seat Stadium Arena (Engine V23)
 * - Ring canvas mat lies strictly at `y = 0` so all fighters plant feet cleanly on `y = 0`!
 * - Zero Math.random() — 100% deterministic for 60 FPS Remotion rendering.
 * - Includes bone-locked 3D Boxing Gloves, Golden World Cup Trophy, Messi Beard & Dizzy Stars!
 */

function makeRingCanvasTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  // Rich pro-boxing PPV slate-navy matte canvas (zero floor whiteout!)
  const bg = ctx.createRadialGradient(512, 512, 60, 512, 512, 680);
  bg.addColorStop(0, '#334155');
  bg.addColorStop(0.68, '#1e293b');
  bg.addColorStop(1, '#0f172a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle canvas weave grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 1024; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  // Outer gold-trimmed championship mat border
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 18;
  ctx.strokeRect(42, 42, 940, 940);

  // Left half Portugal red tint, right half Argentina sky-blue tint
  ctx.fillStyle = 'rgba(220, 38, 38, 0.16)';
  ctx.fillRect(54, 54, 458, 916);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.fillRect(512, 54, 458, 916);

  // Center championship emblem ring
  ctx.beginPath();
  ctx.arc(512, 512, 238, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#facc15';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(512, 512, 204, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Bold center typography
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#facc15';
  ctx.font = '900 54px "Arial Black", Impact, sans-serif';
  ctx.fillText('GOAT FIGHT', 512, 430);

  ctx.fillStyle = '#ef4444';
  ctx.font = '900 72px "Arial Black", Impact, sans-serif';
  ctx.fillText('CR7', 392, 516);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px "Arial Black", Impact, sans-serif';
  ctx.fillText('VS', 512, 516);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '900 72px "Arial Black", Impact, sans-serif';
  ctx.fillText('LM10', 632, 516);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '800 32px "Segoe UI", Arial, sans-serif';
  ctx.fillText('CHAMPIONSHIP RING', 512, 595);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

function makeApronBannerTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, '#7f1d1d');
  grad.addColorStop(0.45, '#0f172a');
  grad.addColorStop(0.55, '#0f172a');
  grad.addColorStop(1, '#0369a1');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 192);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 1024, 14);
  ctx.fillRect(0, 178, 1024, 14);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 66px "Arial Black", Impact, sans-serif';
  ctx.fillText('RONALDO   VS   MESSI', 512, 96);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeJumbotronTexture(headline: string, subline: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, '#991b1b');
  grad.addColorStop(0.5, '#0f172a');
  grad.addColorStop(1, '#0284c7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 384);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 1004, 364);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#facc15';
  ctx.font = '900 46px "Arial Black", Impact, sans-serif';
  ctx.fillText(subline, 512, 92);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 106px "Arial Black", Impact, sans-serif';
  ctx.fillText(headline, 512, 232);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Bone-Locked Pro 3D Boxing Glove (welded to `boneProps.rightHand` / `boneProps.leftHand`!)
 */
export const BoxingGlove3D: React.FC<{
  color: string;
  cuffColor: string;
  side?: 'left' | 'right';
}> = ({color, cuffColor, side = 'right'}) => {
  const thumbX = side === 'right' ? -0.22 : 0.22;
  return (
    <group position={[0, -0.05, 0.04]} scale={1.06}>
      {/* Main padded glossy leather fist */}
      <mesh castShadow>
        <sphereGeometry args={[0.31, 18, 16]} />
        <meshPhysicalMaterial
          color={color}
          roughness={0.22}
          clearcoat={0.85}
          clearcoatRoughness={0.18}
        />
      </mesh>
      {/* Front knuckle bulge */}
      <mesh position={[0, -0.06, 0.14]} scale={[1.05, 0.92, 0.78]} castShadow>
        <sphereGeometry args={[0.24, 14, 12]} />
        <meshPhysicalMaterial color={color} roughness={0.22} clearcoat={0.85} />
      </mesh>
      {/* Sculpted thumb pad */}
      <mesh position={[thumbX, -0.02, 0.13]} rotation={[0.2, 0, side === 'right' ? 0.35 : -0.35]} castShadow>
        <capsuleGeometry args={[0.095, 0.14, 6, 10]} />
        <meshPhysicalMaterial color={color} roughness={0.24} clearcoat={0.8} />
      </mesh>
      {/* Taped championship wrist cuff */}
      <mesh position={[0, 0.25, -0.01]} castShadow>
        <cylinderGeometry args={[0.21, 0.24, 0.26, 16]} />
        <meshStandardMaterial color={cuffColor} roughness={0.48} />
      </mesh>
      {/* Gold wrist strap stripe */}
      <mesh position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.225, 0.23, 0.08, 16]} />
        <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.25} />
      </mesh>
    </group>
  );
};

/**
 * Bone-Locked Gleaming 3D Golden World Cup Trophy (for Messi's legendary Shot 6 counter-flex!)
 */
export const GoldenWorldCup3D: React.FC<{glowIntensity?: number}> = ({glowIntensity = 1.1}) => {
  return (
    <group position={[0, 0.42, 0.06]} scale={1.18}>
      {/* Malachite green & gold tiered base */}
      <mesh position={[0, -0.42, 0]} castShadow>
        <cylinderGeometry args={[0.21, 0.26, 0.16, 18]} />
        <meshStandardMaterial color="#15803d" roughness={0.3} metalness={0.3} />
      </mesh>
      <mesh position={[0, -0.31, 0]}>
        <cylinderGeometry args={[0.19, 0.21, 0.07, 18]} />
        <meshStandardMaterial
          color="#facc15"
          emissive="#f59e0b"
          emissiveIntensity={0.45 * glowIntensity}
          metalness={0.92}
          roughness={0.14}
        />
      </mesh>
      <mesh position={[0, -0.24, 0]}>
        <cylinderGeometry args={[0.17, 0.19, 0.08, 18]} />
        <meshStandardMaterial color="#166534" roughness={0.32} />
      </mesh>
      {/* Tapered sculpted golden stem */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.14, 0.56, 18]} />
        <meshStandardMaterial
          color="#fde047"
          emissive="#f59e0b"
          emissiveIntensity={0.72 * glowIntensity}
          metalness={0.94}
          roughness={0.12}
        />
      </mesh>
      {/* Iconic golden globe crown */}
      <mesh position={[0, 0.48, 0]} castShadow>
        <sphereGeometry args={[0.26, 20, 18]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#fbbf24"
          emissiveIntensity={1.25 * glowIntensity}
          metalness={0.95}
          roughness={0.08}
        />
      </mesh>
      {/* Radiant halo ring */}
      <mesh position={[0, 0.48, 0]} rotation={[0.3, 0.4, 0]}>
        <torusGeometry args={[0.42, 0.025, 8, 28]} />
        <meshBasicMaterial color="#fef08a" transparent opacity={0.75} />
      </mesh>
    </group>
  );
};

/**
 * Subtle Bone-Locked Short Beard Trim for Lionel Messi (`boneProps.faceFront`)
 */
export const MessiBeardTrim3D: React.FC = () => (
  <group position={[0, -0.38, 0.605]}>
    {/* Sleek contoured chin stubble */}
    <mesh position={[0, -0.04, 0.02]}>
      <boxGeometry args={[0.56, 0.12, 0.05]} />
      <meshStandardMaterial color="#4a3121" roughness={0.92} />
    </mesh>
    {/* Thin left & right jaw contour */}
    <mesh position={[-0.29, 0.06, -0.02]}>
      <boxGeometry args={[0.07, 0.2, 0.06]} />
      <meshStandardMaterial color="#4a3121" roughness={0.92} />
    </mesh>
    <mesh position={[0.29, 0.06, -0.02]}>
      <boxGeometry args={[0.07, 0.2, 0.06]} />
      <meshStandardMaterial color="#4a3121" roughness={0.92} />
    </mesh>
  </group>
);

/**
 * Orbiting 3D Golden Dizzy Stars (for KO'd Referee!)
 */
export const DizzyStarsV23: React.FC<{
  frame: number;
  position: [number, number, number];
}> = ({frame, position}) => {
  const t = frame / 60;
  return (
    <group position={position}>
      {[0, 1, 2, 3].map((i) => {
        const a = t * 5.2 + (i * Math.PI) / 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.72, Math.sin(a * 2) * 0.12, Math.sin(a) * 0.72]}
            rotation={[t * 3, a, t * 4]}
          >
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#facc15"
              emissiveIntensity={1.6}
              roughness={0.2}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export interface ChampionshipBoxingArenaV23Props {
  frame: number;
  jumbotronMode?: 'vs' | 'siuuu' | 'worldcup' | 'whoWins';
  hideFrontRopes?: boolean;
  flashBoost?: number;
}

export const ChampionshipBoxingArenaV23: React.FC<ChampionshipBoxingArenaV23Props> = ({
  frame,
  jumbotronMode = 'vs',
  hideFrontRopes = false,
  flashBoost = 0,
}) => {
  const canvasTex = useMemo(() => makeRingCanvasTexture(), []);
  const apronTex = useMemo(() => makeApronBannerTexture(), []);
  const jumboVsTex = useMemo(() => makeJumbotronTexture('CR7  VS  LM10', 'GOAT BOKS RİNGİ'), []);
  const jumboSiuTex = useMemo(() => makeJumbotronTexture('SİÜÜÜÜÜ!', 'ROUND 1 • CR7'), []);
  const jumboWcTex = useMemo(() => makeJumbotronTexture('DÜNYA KUPASI!', 'MESSI SPECIAL'), []);
  const jumboWhoTex = useMemo(() => makeJumbotronTexture('KİM ALIR?', 'BEĞEN / YORUM YAP'), []);

  const activeJumboTex =
    jumbotronMode === 'siuuu'
      ? jumboSiuTex
      : jumbotronMode === 'worldcup'
        ? jumboWcTex
        : jumbotronMode === 'whoWins'
          ? jumboWhoTex
          : jumboVsTex;

  const t = frame / 60;

  // Deterministic 112 packed stadium fans across 2 tiers around all 4 sides
  const crowdFans = useMemo(() => {
    const fans: Array<{
      x: number;
      y: number;
      z: number;
      rotY: number;
      shirt: string;
      skin: string;
      phase: number;
      hasFlash: boolean;
    }> = [];
    const skins = ['#f2cca8', '#e5b58a', '#c98e62', '#8d5524', '#f6d7b9'];
    for (let tier = 0; tier < 3; tier++) {
      const count = 36 + tier * 8;
      const radius = 14.5 + tier * 3.8;
      const baseY = -0.4 + tier * 2.15;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + tier * 0.14;
        const x = Math.cos(ang) * radius;
        const z = Math.sin(ang) * radius;
        const isRonaldoSide = x < 0;
        const shirt = isRonaldoSide
          ? i % 3 === 0
            ? '#facc15'
            : '#dc2626'
          : i % 3 === 0
            ? '#f8fafc'
            : '#38bdf8';
        fans.push({
          x,
          y: baseY,
          z,
          rotY: Math.atan2(-x, -z),
          shirt,
          skin: skins[(i + tier * 7) % skins.length],
          phase: i * 0.73 + tier * 1.9,
          hasFlash: (i + tier * 5) % 9 === 0,
        });
      }
    }
    return fans;
  }, []);

  const ringHalf = 5.65;
  const ropeHeights = [1.15, 2.05, 2.95];
  const ropeColors = ['#dc2626', '#f8fafc', '#0284c7'];

  const corners: Array<{x: number; z: number; postColor: string; padColor: string}> = [
    {x: -ringHalf, z: -ringHalf, postColor: '#b91c1c', padColor: '#dc2626'},
    {x: -ringHalf, z: ringHalf, postColor: '#b91c1c', padColor: '#dc2626'},
    {x: ringHalf, z: -ringHalf, postColor: '#0284c7', padColor: '#38bdf8'},
    {x: ringHalf, z: ringHalf, postColor: '#0284c7', padColor: '#38bdf8'},
  ];

  return (
    <group>
      {/* 1. CHAMPIONSHIP BOXING RING CANVAS MAT (Top Surface strictly at y = 0!) */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[12.4, 0.1, 12.4]} />
        <meshStandardMaterial map={canvasTex} roughness={0.68} metalness={0.04} />
      </mesh>

      {/* Ring Apron Skirt Platform below y = 0 */}
      <mesh position={[0, -0.95, 0]} receiveShadow>
        <boxGeometry args={[12.42, 1.7, 12.42]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} />
      </mesh>
      {/* 4 Printed Apron Banners */}
      {[
        {pos: [0, -0.95, 6.23] as [number, number, number], rot: [0, 0, 0] as [number, number, number]},
        {pos: [0, -0.95, -6.23] as [number, number, number], rot: [0, Math.PI, 0] as [number, number, number]},
        {pos: [6.23, -0.95, 0] as [number, number, number], rot: [0, Math.PI / 2, 0] as [number, number, number]},
        {pos: [-6.23, -0.95, 0] as [number, number, number], rot: [0, -Math.PI / 2, 0] as [number, number, number]},
      ].map((b, i) => (
        <mesh key={i} position={b.pos} rotation={b.rot}>
          <planeGeometry args={[12.3, 1.65]} />
          <meshStandardMaterial map={apronTex} roughness={0.45} />
        </mesh>
      ))}

      {/* 2. FOUR STEEL CORNER POSTS + PADDED TURNBUCKLES */}
      {corners.map((c, idx) => (
        <group key={idx} position={[c.x, 0, c.z]}>
          {/* Steel Corner Pillar */}
          <mesh position={[0, 1.75, 0]} castShadow>
            <cylinderGeometry args={[0.19, 0.21, 3.6, 16]} />
            <meshStandardMaterial color={c.postColor} metalness={0.55} roughness={0.28} />
          </mesh>
          {/* Gold Top Finial Cap */}
          <mesh position={[0, 3.6, 0]}>
            <sphereGeometry args={[0.23, 14, 12]} />
            <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
          </mesh>
          {/* Inner Vertical Corner Pad */}
          <mesh
            position={[c.x > 0 ? -0.32 : 0.32, 1.95, c.z > 0 ? -0.32 : 0.32]}
            rotation={[0, c.x * c.z > 0 ? Math.PI / 4 : -Math.PI / 4, 0]}
            castShadow
          >
            <boxGeometry args={[0.42, 2.55, 0.26]} />
            <meshPhysicalMaterial color={c.padColor} roughness={0.35} clearcoat={0.45} />
          </mesh>
        </group>
      ))}

      {/* 3. THREE-TIER TENSIONED BOXING ROPES */}
      {ropeHeights.map((ry, rIdx) => {
        const col = ropeColors[rIdx];
        const ropeLen = ringHalf * 2;
        return (
          <group key={rIdx} position={[0, ry, 0]}>
            {/* Back rope (-Z) */}
            <mesh position={[0, 0, -ringHalf]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.055, 0.055, ropeLen, 10]} />
              <meshPhysicalMaterial color={col} roughness={0.38} clearcoat={0.35} />
            </mesh>
            {/* Front rope (+Z) - optionally hidden for crisp unobstructed front close-ups */}
            {!hideFrontRopes && (
              <mesh position={[0, 0, ringHalf]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.055, 0.055, ropeLen, 10]} />
                <meshPhysicalMaterial color={col} roughness={0.38} clearcoat={0.35} />
              </mesh>
            )}
            {/* Left rope (-X) */}
            <mesh position={[-ringHalf, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.055, 0.055, ropeLen, 10]} />
              <meshPhysicalMaterial color={col} roughness={0.38} clearcoat={0.35} />
            </mesh>
            {/* Right rope (+X) */}
            <mesh position={[ringHalf, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.055, 0.055, ropeLen, 10]} />
              <meshPhysicalMaterial color={col} roughness={0.38} clearcoat={0.35} />
            </mesh>
          </group>
        );
      })}

      {/* 4. ARENA FLOOR & RINGSIDE BARRICADE */}
      <mesh position={[0, -1.82, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[46, 48]} />
        <meshStandardMaterial color="#0b1120" roughness={0.78} metalness={0.18} />
      </mesh>
      {/* Glowing LED Perimeter Ring Ribbon */}
      <mesh position={[0, -1.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[12.8, 13.3, 48]} />
        <meshStandardMaterial
          color="#facc15"
          emissive="#f59e0b"
          emissiveIntensity={1.25}
        />
      </mesh>

      {/* 5. MULTI-TIER DARK STADIUM BOWL & PACKED CHEERING CROWD */}
      {[0, 1, 2].map((tier) => (
        <mesh key={tier} position={[0, -0.8 + tier * 2.15, 0]}>
          <cylinderGeometry
            args={[13.6 + tier * 3.8, 14.0 + tier * 3.8, 1.35, 36, 1, true]}
          />
          <meshStandardMaterial color={tier % 2 === 0 ? '#111827' : '#1e293b'} side={THREE.DoubleSide} roughness={0.85} />
        </mesh>
      ))}
      {/* Glowing Arena Ribbons high in the stands */}
      <mesh position={[0, 5.4, 0]}>
        <cylinderGeometry args={[24.5, 24.5, 0.55, 48, 1, true]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0ea5e9"
          emissiveIntensity={1.35}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 9.2, 0]}>
        <cylinderGeometry args={[27.5, 27.5, 0.48, 48, 1, true]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#dc2626"
          emissiveIntensity={1.25}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 112 Animated Cheering Stadium Spectators + Camera Flashes */}
      {crowdFans.map((fan, i) => {
        const bounce = Math.abs(Math.sin(t * 6.5 + fan.phase)) * 0.24;
        const flashPulse =
          fan.hasFlash && Math.sin(t * 9.0 + fan.phase * 3.1) > 0.88 - flashBoost * 0.25;
        return (
          <group
            key={i}
            position={[fan.x, fan.y + bounce, fan.z]}
            rotation={[0, fan.rotY, 0]}
          >
            {/* Torso */}
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[0.78, 1.0, 0.42]} />
              <meshStandardMaterial color={fan.shirt} roughness={0.75} />
            </mesh>
            {/* Head */}
            <mesh position={[0, 1.72, 0]}>
              <boxGeometry args={[0.56, 0.56, 0.56]} />
              <meshStandardMaterial color={fan.skin} roughness={0.6} />
            </mesh>
            {/* Raised cheering arms */}
            <mesh position={[-0.52, 1.48, 0.1]} rotation={[0, 0, 0.35]}>
              <boxGeometry args={[0.24, 0.78, 0.24]} />
              <meshStandardMaterial color={fan.shirt} roughness={0.75} />
            </mesh>
            <mesh position={[0.52, 1.48, 0.1]} rotation={[0, 0, -0.35]}>
              <boxGeometry args={[0.24, 0.78, 0.24]} />
              <meshStandardMaterial color={fan.shirt} roughness={0.75} />
            </mesh>
            {/* Camera / Phone Flash burst */}
            {flashPulse && (
              <mesh position={[0.52, 1.98, 0.25]}>
                <sphereGeometry args={[0.22, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            )}
          </group>
        );
      })}

      {/* 6. OVERHEAD VEGAS LIGHTING TRUSS & 4-SIDED JUMBOTRON */}
      <group position={[0, 10.6, 0]}>
        {/* Outer steel truss frame */}
        {[
          [0, 0, -6.2, 12.8, 0.32, 0.32],
          [0, 0, 6.2, 12.8, 0.32, 0.32],
          [-6.2, 0, 0, 0.32, 0.32, 12.8],
          [6.2, 0, 0, 0.32, 0.32, 12.8],
        ].map(([x, y, z, w, h, d], idx) => (
          <mesh key={idx} position={[x, y, z]}>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}

        {/* Blooming Overhead Spotlight Pods */}
        {[
          [-4.2, -0.25, -4.2, '#ffedd5'],
          [4.2, -0.25, -4.2, '#e0f2fe'],
          [-4.2, -0.25, 4.2, '#fee2e2'],
          [4.2, -0.25, 4.2, '#dbeafe'],
          [0, -0.25, 0, '#ffffff'],
        ].map(([lx, ly, lz, lc], i) => (
          <group key={i} position={[lx as number, ly as number, lz as number]}>
            <mesh>
              <cylinderGeometry args={[0.45, 0.62, 0.38, 12]} />
              <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.35} />
            </mesh>
            <mesh position={[0, -0.2, 0]}>
              <circleGeometry args={[0.54, 16]} />
              <meshStandardMaterial
                color={lc as string}
                emissive={lc as string}
                emissiveIntensity={2.4}
              />
            </mesh>
          </group>
        ))}

        {/* Subtle Volumetric Stadium Light Cones slicing down onto the canvas */}
        <mesh position={[-3.2, -4.4, -2.5]} rotation={[0.18, 0, -0.22]}>
          <coneGeometry args={[3.4, 9.2, 20, 1, true]} />
          <meshBasicMaterial
            color="#fca5a5"
            transparent
            opacity={0.055}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[3.2, -4.4, -2.5]} rotation={[0.18, 0, 0.22]}>
          <coneGeometry args={[3.4, 9.2, 20, 1, true]} />
          <meshBasicMaterial
            color="#7dd3fc"
            transparent
            opacity={0.055}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Hanging 4-Sided Championship Jumbotron */}
        <group position={[0, -1.6, 0]}>
          <mesh>
            <boxGeometry args={[6.4, 2.35, 6.4]} />
            <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
          </mesh>
          {[
            {pos: [0, 0, 3.24] as [number, number, number], rot: [0, 0, 0] as [number, number, number]},
            {pos: [0, 0, -3.24] as [number, number, number], rot: [0, Math.PI, 0] as [number, number, number]},
            {pos: [3.24, 0, 0] as [number, number, number], rot: [0, Math.PI / 2, 0] as [number, number, number]},
            {pos: [-3.24, 0, 0] as [number, number, number], rot: [0, -Math.PI / 2, 0] as [number, number, number]},
          ].map((s, i) => (
            <mesh key={i} position={s.pos} rotation={s.rot}>
              <planeGeometry args={[6.05, 2.15]} />
              <meshStandardMaterial
                map={activeJumboTex}
                emissiveMap={activeJumboTex}
                emissive="#ffffff"
                emissiveIntensity={0.85}
                roughness={0.2}
              />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};
