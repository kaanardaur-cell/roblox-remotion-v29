import React, {useMemo} from 'react';
import * as THREE from 'three';
import {CinemaLightingV23} from '../lighting/CinemaLightingV23';
import {VolumetricGodRaysV20, FloatingMotesV20} from '../lighting/CinemaLightingV20';

const texCacheV26 = new Map<string, THREE.CanvasTexture>();

function getKitchenTileTexV26(): THREE.CanvasTexture {
  const key = 'kitchen_tile_v26';
  const hit = texCacheV26.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const sz = 64;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#f8fafc' : '#dbeafe';
      ctx.fillRect(x * sz, y * sz, sz, sz);
      ctx.strokeStyle = 'rgba(148,163,184,0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x * sz, y * sz, sz, sz);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  texCacheV26.set(key, tex);
  return tex;
}

function getRadialCrackTexV26(glowRed = false): THREE.CanvasTexture {
  const key = glowRed ? 'radial_crack_glow_v26' : 'radial_crack_dark_v26';
  const hit = texCacheV26.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  // Subtle shadowed impact depression center
  const grad = ctx.createRadialGradient(256, 256, 12, 256, 256, 230);
  grad.addColorStop(0, glowRed ? 'rgba(239,68,68,0.65)' : 'rgba(15,23,42,0.72)');
  grad.addColorStop(0.42, glowRed ? 'rgba(245,158,11,0.38)' : 'rgba(30,41,59,0.42)');
  grad.addColorStop(1, 'rgba(15,23,42,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(256, 256, 232, 0, Math.PI * 2);
  ctx.fill();

  // Concentric fracture rings
  ctx.strokeStyle = glowRed ? '#fbbf24' : '#0f172a';
  ctx.lineCap = 'round';
  for (const r of [68, 124, 178]) {
    ctx.lineWidth = r === 68 ? 9 : 6;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const rr = r + Math.sin(i * 3.7 + r) * 10;
      const px = 256 + Math.cos(a) * rr;
      const py = 256 + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // 14 jagged radial lightning fractures
  for (let k = 0; k < 14; k++) {
    const baseA = (k / 14) * Math.PI * 2 + (k % 2) * 0.14;
    ctx.lineWidth = k % 3 === 0 ? 11 : 7;
    ctx.strokeStyle = glowRed ? (k % 2 === 0 ? '#fef08a' : '#f97316') : '#0f172a';
    ctx.beginPath();
    ctx.moveTo(256, 256);
    for (let step = 1; step <= 6; step++) {
      const dist = step * 37;
      const jitter = Math.sin(k * 9.1 + step * 4.3) * 0.16;
      ctx.lineTo(256 + Math.cos(baseA + jitter) * dist, 256 + Math.sin(baseA + jitter) * dist);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCacheV26.set(key, tex);
  return tex;
}

function getPhoneMemeTexV26(): THREE.CanvasTexture {
  const key = 'phone_nugget_meme_v26';
  const hit = texCacheV26.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 896;
  const ctx = c.getContext('2d')!;

  // Dark social app UI frame
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 896);

  // Top status bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 74);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 28px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('9:41', 26, 48);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('PHOTO RECEIPT', 256, 48);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#4ade80';
  ctx.fillText('100%', 486, 48);

  // Main meme photo canvas
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(28, 108, 456, 520);
  // Sidewalk ground in photo
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(28, 490, 456, 138);

  // Green metal trash can on right side of photo
  ctx.fillStyle = '#15803d';
  ctx.fillRect(272, 310, 152, 230);
  ctx.fillStyle = '#166534';
  ctx.fillRect(256, 286, 184, 34);
  ctx.strokeStyle = '#052e16';
  ctx.lineWidth = 6;
  ctx.strokeRect(272, 310, 152, 230);
  // Vertical trash ribs
  for (let x = 300; x <= 400; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 325);
    ctx.lineTo(x, 526);
    ctx.stroke();
  }

  // Blocky golden corgi Nugget mid-sneeze into the trash can!
  ctx.save();
  ctx.translate(188, 405);
  ctx.rotate(0.24);
  // Golden body
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(-75, -24, 140, 82);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(-55, 16, 105, 40);
  // Ears
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.moveTo(22, -72);
  ctx.lineTo(54, -108);
  ctx.lineTo(66, -54);
  ctx.closePath();
  ctx.fill();
  // Head tilted into sneeze
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(18, -68, 86, 78);
  // Squinted > < sneeze eyes
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(64, -42);
  ctx.lineTo(82, -32);
  ctx.lineTo(64, -22);
  ctx.stroke();
  // Open sneeze mouth & puff cloud!
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(98, -14, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Giant comic sneeze cloud exploding into trash can!
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [cx, cy, r] of [
    [298, 326, 26],
    [332, 304, 34],
    [364, 322, 28],
    [328, 348, 22],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bold comic header inside photo
  ctx.font = '900 56px "Impact", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#000000';
  ctx.fillStyle = '#facc15';
  ctx.strokeText('ACHOO!!', 256, 190);
  ctx.fillText('ACHOO!!', 256, 190);

  // Bottom meme banner
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(28, 650, 456, 108);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px "Impact", "Arial Black", sans-serif';
  ctx.fillText('CAUGHT IN 4K', 256, 704);
  ctx.fillStyle = '#fef08a';
  ctx.font = '800 30px "Segoe UI", sans-serif';
  ctx.fillText('VERDICT: MID DOG (12-0)', 256, 744);

  // Reaction emojis bar (clean geometric icons, zero raw unicode!)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(28, 778, 456, 82);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '800 32px "Segoe UI", sans-serif';
  ctx.fillText('CAFE VOTE: 100% DAVE', 256, 830);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCacheV26.set(key, tex);
  return tex;
}

function getWrongClubNeonTexV26(): THREE.CanvasTexture {
  const key = 'wrong_club_neon_v26';
  const hit = texCacheV26.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 1024, 384);

  // Outer glowing amber neon border
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 14;
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 28;
  ctx.strokeRect(20, 20, 984, 344);

  // Inner cyan hairline
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 5;
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 18;
  ctx.strokeRect(38, 38, 948, 308);

  // Main Headline: THE WRONG CLUB
  ctx.textAlign = 'center';
  ctx.font = '900 108px "Impact", "Arial Black", sans-serif';
  ctx.fillStyle = '#fde047';
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 32;
  ctx.fillText('THE WRONG CLUB', 512, 184);

  // Sub-line: EST. 1984 • ZERO TAXES • FREE PIZZA
  ctx.font = '800 38px "Segoe UI", sans-serif';
  ctx.fillStyle = '#38bdf8';
  ctx.shadowColor = '#0ea5e9';
  ctx.shadowBlur = 20;
  ctx.fillText('EST. 1984   •   ZERO TAXES   •   FREE PIZZA', 512, 272);

  ctx.font = '700 26px "Segoe UI", sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.shadowBlur = 0;
  ctx.fillText('VIP UNDERGROUND SANCTUARY  —  NO DEBATES ALLOWED', 512, 322);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCacheV26.set(key, tex);
  return tex;
}

function getTvScreenTexV26(): THREE.CanvasTexture {
  const key = 'wrong_club_tv_v26';
  const hit = texCacheV26.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 432;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 768, 432);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.5, '#1e3a8a');
  grad.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 432);

  // Green sports pitch visual on the giant TV
  ctx.fillStyle = '#15803d';
  ctx.fillRect(46, 108, 676, 240);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 4;
  ctx.strokeRect(66, 126, 636, 204);
  ctx.beginPath();
  ctx.arc(384, 228, 46, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.font = '900 44px "Impact", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LIVE CHAMPIONSHIP  •  ZERO STRESS', 384, 74);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px "Segoe UI", sans-serif';
  ctx.fillText('PIZZA REFILL IN 00:12   |   POPULATION: 4,812 DADS', 384, 396);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCacheV26.set(key, tex);
  return tex;
}

function getCavernBrickTexV26(): THREE.CanvasTexture {
  const key = 'cavern_brick_v26';
  const hit = texCacheV26.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 512);
  const bh = 32;
  const bw = 64;
  for (let row = 0; row < 16; row++) {
    const off = (row % 2) * 32;
    for (let col = -1; col < 9; col++) {
      const shade = 28 + ((row * 17 + col * 31) % 24);
      ctx.fillStyle = `rgb(${shade + 18}, ${shade + 10}, ${shade + 14})`;
      ctx.fillRect(col * bw + off + 2, row * bh + 2, bw - 4, bh - 4);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  texCacheV26.set(key, tex);
  return tex;
}

function getQuizPaperTexV26(): THREE.CanvasTexture {
  const key = 'quiz_paper_a_plus_v26';
  const hit = texCacheV26.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
  for (let y = 76; y <= 280; y += 34) {
    ctx.beginPath();
    ctx.moveTo(26, y);
    ctx.lineTo(230, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#dc2626';
  ctx.font = '900 72px "Segoe UI", sans-serif';
  ctx.fillText('A+', 136, 98);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCacheV26.set(key, tex);
  return tex;
}

// ============================================================================
// 1. ENCLOSED 3D FAMILY KITCHEN WITH DAD'S FLOOR CRATER & SPOON-SMASHED TABLE
// ============================================================================
export const GravityKitchenInteriorV26: React.FC<{
  frame: number;
  spoonSlamProgress?: number; // 0 -> spoon raised above bowl, 1 -> slammed through oak table!
  pancakeSlideT?: number; // 0 -> near Mom, 1 -> right beside Dad's crater!
  dadFloorOpen?: number; // 0 -> cracked crater, 1 -> open hole after Dad drops in Shot 15!
}> = ({frame, spoonSlamProgress = 1, pancakeSlideT = 0, dadFloorOpen = 0}) => {
  const tileTex = useMemo(() => getKitchenTileTexV26(), []);
  const crackTex = useMemo(() => getRadialCrackTexV26(false), []);

  // Spoon trajectory: drops sharply from y = 2.65 -> pierces straight through oak tabletop at y = 2.04
  const spoonY = 2.65 - Math.min(1, Math.max(0, spoonSlamProgress)) * 0.62;
  const spoonTilt = 0.25 + Math.min(1, Math.max(0, spoonSlamProgress)) * 0.55;

  // Pancake plate slides smoothly along open floor lane (z = -1.45, ZERO table leg blocking!)
  const plateX = -3.45 + Math.min(1, Math.max(0, pancakeSlideT)) * 1.95;

  return (
    <group>
      <CinemaLightingV23 preset="blenderWarmInterior" />
      <ambientLight intensity={0.42} color="#fffbeb" />
      <pointLight position={[0, 7.6, 1.5]} intensity={1.35} distance={22} color="#fef3c7" />

      {/* Solid Subfloor beneath tiles (zero dark cracks or voids!) */}
      <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
      </mesh>
      {/* Bright Checkered Kitchen Tile Floor at y = 0 */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <meshPhysicalMaterial map={tileTex} roughness={0.32} clearcoat={0.3} />
      </mesh>

      {/* Full 4-Wall Enclosed Sunny Kitchen */}
      {/* Back Wall (z = -7.5) */}
      <mesh position={[0, 5.2, -7.5]} receiveShadow>
        <boxGeometry args={[22, 10.6, 0.45]} />
        <meshStandardMaterial color="#fef9c3" roughness={0.82} />
      </mesh>
      {/* Left Wall (x = -10.5) */}
      <mesh position={[-10.5, 5.2, 0]} receiveShadow>
        <boxGeometry args={[0.45, 10.6, 20]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.82} />
      </mesh>
      {/* Right Wall (x = +10.5) */}
      <mesh position={[10.5, 5.2, 0]} receiveShadow>
        <boxGeometry args={[0.45, 10.6, 20]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.82} />
      </mesh>
      {/* Front Behind-Camera Wall (z = +10.5) */}
      <mesh position={[0, 5.2, 10.5]} receiveShadow>
        <boxGeometry args={[22, 10.6, 0.45]} />
        <meshStandardMaterial color="#fef9c3" roughness={0.85} />
      </mesh>
      {/* Ceiling + Overhead Warm Pendant Lamp */}
      <mesh position={[0, 10.2, 0]}>
        <boxGeometry args={[22, 0.4, 20]} />
        <meshStandardMaterial color="#ffffff" roughness={0.88} />
      </mesh>
      <group position={[0, 8.2, -0.4]}>
        <mesh position={[0, 1.0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 2.0, 8]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh castShadow>
          <coneGeometry args={[0.95, 0.65, 16, 1, true]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.18, 0]}>
          <sphereGeometry args={[0.22, 12, 10]} />
          <meshStandardMaterial color="#fffbeb" emissive="#fde68a" emissiveIntensity={0.95} />
        </mesh>
      </group>

      {/* Sunlit Window on Back Wall showing Blue Sky + Green Hills */}
      <group position={[0, 5.2, -7.22]}>
        <mesh>
          <planeGeometry args={[5.4, 3.6]} />
          <meshBasicMaterial color="#7dd3fc" />
        </mesh>
        <mesh position={[0, -1.0, 0.02]}>
          <planeGeometry args={[5.4, 1.4]} />
          <meshBasicMaterial color="#4ade80" />
        </mesh>
        {/* Crisp white window frame & mullions */}
        <mesh position={[0, 1.82, 0.08]}>
          <boxGeometry args={[5.7, 0.22, 0.18]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, -1.82, 0.08]}>
          <boxGeometry args={[5.7, 0.22, 0.26]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[-2.78, 0, 0.08]}>
          <boxGeometry args={[0.22, 3.8, 0.18]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[2.78, 0, 0.08]}>
          <boxGeometry args={[0.22, 3.8, 0.18]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <boxGeometry args={[0.14, 3.6, 0.12]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 0.1, 0.07]}>
          <boxGeometry args={[5.4, 0.14, 0.12]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* Kitchen Countertop, Cabinets & Stainless Fridge along Back Wall */}
      <group position={[0, 0, -6.2]}>
        <mesh position={[-4.8, 1.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 2.5, 2.0]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
        </mesh>
        <mesh position={[-4.8, 2.56, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 0.18, 2.18]} />
          <meshPhysicalMaterial color="#b45309" roughness={0.3} clearcoat={0.45} />
        </mesh>
        <mesh position={[4.8, 1.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.8, 2.5, 2.0]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
        </mesh>
        <mesh position={[4.8, 2.56, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[6.0, 0.18, 2.18]} />
          <meshPhysicalMaterial color="#b45309" roughness={0.3} clearcoat={0.45} />
        </mesh>
        {/* Stainless Steel Refrigerator on far right */}
        <group position={[8.6, 0, 0.15]}>
          <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 5.2, 2.0]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.62} roughness={0.28} />
          </mesh>
          <mesh position={[-0.78, 3.3, 1.05]}>
            <boxGeometry args={[0.09, 1.2, 0.1]} />
            <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[-0.78, 1.5, 1.05]}>
            <boxGeometry args={[0.09, 1.1, 0.1]} />
            <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
        {/* Framed "2019 GPS" Wall Calendar on Left Wall! */}
        <mesh position={[-6.8, 5.2, -0.92]}>
          <boxGeometry args={[1.6, 2.0, 0.08]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[-6.8, 5.88, -0.87]}>
          <boxGeometry args={[1.6, 0.62, 0.05]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
      </group>

      {/* DAD'S RADIAL CRACKED FLOOR CRATER at [0, 0, -1.6] */}
      <group position={[0, 0, -1.6]}>
        <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.4, 4.4]} />
          <meshBasicMaterial map={crackTex} transparent depthWrite={false} />
        </mesh>
        {/* 8 Angled Raised Cracked Tile Chunks around Rim */}
        {Array.from({length: 8}).map((_, idx) => {
          const ang = (idx / 8) * Math.PI * 2 + 0.25;
          const r = 1.48;
          return (
            <mesh
              key={idx}
              position={[Math.cos(ang) * r, 0.09, Math.sin(ang) * r]}
              rotation={[Math.sin(ang) * 0.28, -ang, -Math.cos(ang) * 0.28]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.68, 0.14, 0.56]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#e2e8f0' : '#bfdbfe'} roughness={0.6} />
            </mesh>
          );
        })}
        {/* Breakaway Black Drop Shaft Hole when Dad Punches Through in Shot 15! */}
        {dadFloorOpen > 0.05 && (
          <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={dadFloorOpen}>
            <circleGeometry args={[1.45, 24]} />
            <meshBasicMaterial color="#020617" />
          </mesh>
        )}
        {/* Dad's Squashed Heavy-Duty Wooden Chair (hides when Dad drops through!) */}
        {dadFloorOpen < 0.35 && (
          <group position={[0, 0, 0]}>
            {/* Flattened seat cushion at y = 0.78 (calibrated for Dad's seated pose!) */}
            <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.65, 0.22, 1.55]} />
              <meshStandardMaterial color="#92400e" roughness={0.68} />
            </mesh>
            {/* Chair backrest behind Dad */}
            <mesh position={[0, 1.95, -0.72]} castShadow>
              <boxGeometry args={[1.62, 2.2, 0.18]} />
              <meshStandardMaterial color="#78350f" roughness={0.7} />
            </mesh>
            {/* Bent/splayed chair legs */}
            {[
              [-0.72, -0.62, 0.22, -0.18],
              [0.72, -0.62, -0.22, -0.18],
              [-0.72, 0.62, 0.22, 0.18],
              [0.72, 0.62, -0.22, 0.18],
            ].map(([lx, lz, rz, rx], i) => (
              <mesh key={i} position={[lx, 0.36, lz]} rotation={[rx, 0, rz]} castShadow>
                <boxGeometry args={[0.16, 0.82, 0.16]} />
                <meshStandardMaterial color="#78350f" roughness={0.7} />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* OAK KITCHEN DINING TABLE IN FRONT OF DAD at [0, 0, 0.72] */}
      <group position={[0, 0, 0.72]}>
        {/* Tabletop at y = 2.02 */}
        <mesh position={[0, 2.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 0.2, 2.15]} />
          <meshPhysicalMaterial color="#b45309" roughness={0.38} clearcoat={0.28} />
        </mesh>
        {/* 4 Sturdy Table Legs */}
        {[
          [-1.95, -0.85],
          [1.95, -0.85],
          [-1.95, 0.85],
          [1.95, 0.85],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.98, lz]} castShadow>
            <boxGeometry args={[0.2, 1.96, 0.2]} />
            <meshStandardMaterial color="#78350f" roughness={0.68} />
          </mesh>
        ))}

        {/* Red Ceramic Cereal Bowl + Milk & Golden Cereal O's */}
        <group position={[0.28, 2.14, -0.35]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.42, 0.28, 0.26, 18]} />
            <meshPhysicalMaterial color="#dc2626" roughness={0.22} clearcoat={0.7} />
          </mesh>
          <mesh position={[0, 0.11, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.36, 16]} />
            <meshStandardMaterial color="#fefce8" roughness={0.2} />
          </mesh>
          {[
            [-0.14, 0.08],
            [0.08, -0.1],
            [0.12, 0.12],
            [-0.08, -0.14],
            [0.0, 0.02],
          ].map(([ox, oz], idx) => (
            <mesh key={idx} position={[ox, 0.135, oz]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.055, 0.02, 6, 12]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.5} />
            </mesh>
          ))}
        </group>

        {/* HEAVY METAL SPOON SLAMMED STRAIGHT THROUGH OAK TABLETOP! */}
        <group position={[-0.36, spoonY, -0.18]} rotation={[spoonTilt, 0.18, -0.22]}>
          {/* Steel handle */}
          <mesh position={[0, 0.36, 0]} castShadow>
            <cylinderGeometry args={[0.036, 0.028, 0.78, 10]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.14} />
          </mesh>
          {/* Spoon bowl tip wedged into wood */}
          <mesh position={[0, -0.04, 0]} scale={[1.1, 1.5, 0.45]} castShadow>
            <sphereGeometry args={[0.11, 12, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.12} />
          </mesh>
        </group>
        {/* Wood Splinter Crack Ring right where Spoon Punched the Table! */}
        {spoonSlamProgress > 0.72 && (
          <group position={[-0.36, 2.13, -0.18]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.05, 1.05]} />
              <meshBasicMaterial map={crackTex} transparent depthWrite={false} />
            </mesh>
            {[0, 1, 2, 3, 4].map((s) => {
              const a = (s / 5) * Math.PI * 2;
              return (
                <mesh
                  key={s}
                  position={[Math.cos(a) * 0.24, 0.06, Math.sin(a) * 0.24]}
                  rotation={[0.4 * Math.sin(a), a, 0.5]}
                >
                  <boxGeometry args={[0.24, 0.04, 0.08]} />
                  <meshStandardMaterial color="#d97706" roughness={0.8} />
                </mesh>
              );
            })}
          </group>
        )}

        {/* Orange Juice Carton & Glass on Right Side of Table */}
        <mesh position={[1.45, 2.48, 0.22]} castShadow>
          <boxGeometry args={[0.42, 0.74, 0.42]} />
          <meshStandardMaterial color="#f97316" roughness={0.42} />
        </mesh>
        <mesh position={[1.0, 2.34, 0.32]} castShadow>
          <cylinderGeometry args={[0.14, 0.12, 0.44, 12]} />
          <meshPhysicalMaterial color="#fde047" roughness={0.15} clearcoat={0.8} />
        </mesh>
      </group>

      {/* MOM'S SLIDING GOLDEN PANCAKE PLATE ON OPEN FLOOR LANE (only visible during Shot 04 slide!) */}
      {frame >= 680 && pancakeSlideT > 0.001 && (
        <PancakePlate3D position={[plateX, 0.04, -1.45]} rotationY={frame * 0.02 * pancakeSlideT} />
      )}
    </group>
  );
};

// ============================================================================
// 2. GOLDEN STACKED PANCAKE PLATE PROP
// ============================================================================
export const PancakePlate3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* White ceramic plate */}
    <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.64, 0.48, 0.08, 22]} />
      <meshPhysicalMaterial color="#ffffff" roughness={0.18} clearcoat={0.7} />
    </mesh>
    {/* 4 Stacked Golden-Brown Pancakes */}
    {[0.12, 0.22, 0.32, 0.42].map((py, i) => (
      <mesh key={i} position={[Math.sin(i * 1.9) * 0.02, py, Math.cos(i * 2.1) * 0.02]} castShadow>
        <cylinderGeometry args={[0.46 - i * 0.02, 0.48 - i * 0.02, 0.095, 20]} />
        <meshStandardMaterial color={i % 2 === 0 ? '#d97706' : '#b45309'} roughness={0.62} />
      </mesh>
    ))}
    {/* Glossy Maple Syrup Cap + Melting Butter Pat */}
    <mesh position={[0, 0.475, 0]}>
      <cylinderGeometry args={[0.31, 0.36, 0.03, 18]} />
      <meshPhysicalMaterial color="#78350f" roughness={0.12} clearcoat={1.0} />
    </mesh>
    <mesh position={[0, 0.54, 0]} rotation={[0, 0.4, 0]} castShadow>
      <boxGeometry args={[0.18, 0.09, 0.18]} />
      <meshStandardMaterial color="#fef08a" roughness={0.3} />
    </mesh>
  </group>
);

// ============================================================================
// 3. BLOCKY PIXAR-ROBLOX GOLDEN CORGI DOG ("NUGGET") — GROUNDED AT Y = 0!
// ============================================================================
export const NuggetCorgi3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  frame: number;
  scale?: number;
}> = ({position, rotationY = 0, frame, scale = 1}) => {
  const t = frame / 60;
  const wag = Math.sin(t * 14.0) * 0.42;
  const breathY = Math.sin(t * 3.8) * 0.022;
  const earTwitch = Math.sin(t * 5.2) > 0.85 ? 0.14 : 0;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* 4 Stubby Grounded Corgi Legs (bottom strictly at y = 0!) */}
      {[
        [-0.32, 0.44],
        [0.32, 0.44],
        [-0.32, -0.44],
        [0.32, -0.44],
      ].map(([lx, lz], i) => (
        <group key={i} position={[lx, 0, lz]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <boxGeometry args={[0.24, 0.48, 0.24]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.06, 0.06]}>
            <boxGeometry args={[0.25, 0.12, 0.28]} />
            <meshStandardMaterial color="#ffffff" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Chunky Corgi Torso + Fluffy White Belly */}
      <group position={[0, 0.72 + breathY, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.88, 0.68, 1.32]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.66} />
        </mesh>
        <mesh position={[0, -0.18, 0.05]}>
          <boxGeometry args={[0.74, 0.36, 1.18]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.7} />
        </mesh>
        {/* Red Collar + Golden Name Tag */}
        <mesh position={[0, 0.1, 0.64]} castShadow>
          <boxGeometry args={[0.76, 0.16, 0.18]} />
          <meshStandardMaterial color="#dc2626" roughness={0.42} />
        </mesh>
        <mesh position={[0, -0.02, 0.75]}>
          <cylinderGeometry args={[0.09, 0.09, 0.04, 12]} />
          <meshStandardMaterial color="#facc15" metalness={0.7} roughness={0.25} />
        </mesh>
        {/* Wagging Stubby Tail */}
        <mesh position={[0, 0.2, -0.74]} rotation={[0.55, wag, 0]} castShadow>
          <boxGeometry args={[0.22, 0.36, 0.22]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.65} />
        </mesh>

        {/* Adorable Expressive Corgi Head */}
        <group position={[0, 0.44, 0.76]}>
          <mesh castShadow>
            <boxGeometry args={[0.78, 0.72, 0.74]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.62} />
          </mesh>
          {/* White Muzzle & Chest Ruff */}
          <mesh position={[0, -0.12, 0.38]} castShadow>
            <boxGeometry args={[0.44, 0.34, 0.26]} />
            <meshStandardMaterial color="#ffffff" roughness={0.65} />
          </mesh>
          {/* Cute Glossy Black Button Nose */}
          <mesh position={[0, -0.02, 0.52]}>
            <sphereGeometry args={[0.085, 10, 8]} />
            <meshPhysicalMaterial color="#0f172a" roughness={0.12} clearcoat={1.0} />
          </mesh>
          {/* Happy Pink Tongue */}
          <mesh position={[0, -0.22, 0.49]} rotation={[0.35, 0, 0]}>
            <boxGeometry args={[0.14, 0.16, 0.05]} />
            <meshStandardMaterial color="#fb7185" roughness={0.4} />
          </mesh>
          {/* Big Glossy Pixar Eyes + Catchlights */}
          {[-0.2, 0.2].map((ex, ei) => (
            <group key={ei} position={[ex, 0.09, 0.375]}>
              <mesh>
                <sphereGeometry args={[0.095, 12, 10]} />
                <meshPhysicalMaterial color="#0f172a" roughness={0.08} clearcoat={1.0} />
              </mesh>
              <mesh position={[0.03, 0.035, 0.075]}>
                <sphereGeometry args={[0.03, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
          {/* Big Pointed Corgi Ears */}
          {[-0.28, 0.28].map((ex, ei) => (
            <group
              key={ei}
              position={[ex, 0.48, -0.04]}
              rotation={[0.08, 0, (ei === 0 ? 0.28 : -0.28) + (ei === 1 ? earTwitch : 0)]}
            >
              <mesh castShadow>
                <coneGeometry args={[0.21, 0.48, 4]} />
                <meshStandardMaterial color="#d97706" roughness={0.65} />
              </mesh>
              <mesh position={[0, -0.02, 0.08]} scale={[0.6, 0.72, 0.5]}>
                <coneGeometry args={[0.18, 0.4, 4]} />
                <meshStandardMaterial color="#fda4af" roughness={0.7} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
};

// ============================================================================
// 4. HEAVY 16G SIDEWALK EARTHQUAKE CRACK RING (GUS FOOTSTEPS)
// ============================================================================
export const SidewalkCrackRing3D: React.FC<{
  position: [number, number, number];
  ageFrames: number;
}> = ({position, ageFrames}) => {
  const crackTex = useMemo(() => getRadialCrackTexV26(false), []);
  if (ageFrames < 0) return null;
  const pop = Math.min(1, ageFrames / 5);
  const scale = 0.35 + pop * 0.95;

  return (
    <group position={[position[0], 0.03, position[2]]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={scale}>
        <planeGeometry args={[3.2, 3.2]} />
        <meshBasicMaterial map={crackTex} transparent depthWrite={false} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ang = (i / 6) * Math.PI * 2 + 0.3;
        const dist = 0.75 + pop * 0.48;
        const hopY = Math.max(0.06, Math.sin(Math.min(1, ageFrames / 16) * Math.PI) * 0.42);
        return (
          <mesh
            key={i}
            position={[Math.cos(ang) * dist, hopY, Math.sin(ang) * dist]}
            rotation={[0.4 * Math.sin(ang), ang, 0.35]}
            castShadow
          >
            <boxGeometry args={[0.38, 0.14, 0.32]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.85} />
          </mesh>
        );
      })}
    </group>
  );
};

// ============================================================================
// 5. RED FIRE HYDRANT + TAUT VERTICAL TETHER ROPE (ZERO CLIPPING!)
// ============================================================================
export const TetheredHydrantRope3D: React.FC<{
  x: number;
  z: number;
  teacherWaistY: number;
}> = ({x, z, teacherWaistY}) => {
  const anchorY = 1.68;
  const ropeH = Math.max(0.5, teacherWaistY - anchorY);
  const midY = anchorY + ropeH * 0.5;
  const quizTex = useMemo(() => getQuizPaperTexV26(), []);

  return (
    <group position={[x, 0, z]}>
      {/* Detailed Sculpted Pixar Red Fire Hydrant */}
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.44, 0.52, 0.24, 14]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.88, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.32, 0.36, 1.32, 14]} />
        <meshPhysicalMaterial color="#dc2626" roughness={0.32} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, 1.56, 0]} castShadow>
        <sphereGeometry args={[0.34, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshPhysicalMaterial color="#dc2626" roughness={0.3} clearcoat={0.5} />
      </mesh>
      {/* Side Nozzles & Top Chrome Nut */}
      <mesh position={[0, 1.12, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 0.92, 10]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.72} roughness={0.28} />
      </mesh>
      <mesh position={[0, 1.78, 0]}>
        <cylinderGeometry args={[0.11, 0.12, 0.18, 6]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
      </mesh>

      {/* Clean Knotted White Rope Loop Around Hydrant Neck */}
      <mesh position={[0, anchorY, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.24, 0.055, 8, 16]} />
        <meshStandardMaterial color="#f5e6c8" roughness={0.85} />
      </mesh>

      {/* Taut Vertical Braided Rope Straight Up To Teacher's Waist Center (ZERO Arm/Face Clipping!) */}
      <mesh position={[0, midY, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, ropeH, 10]} />
        <meshStandardMaterial color="#f5e6c8" roughness={0.85} />
      </mesh>

      {/* Clean Belt Knot Collar at Teacher's Waist Belt */}
      <mesh position={[0, teacherWaistY + 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.56, 0.06, 8, 20]} />
        <meshStandardMaterial color="#f5e6c8" roughness={0.85} />
      </mesh>

      {/* Floating Graded "A+" Quiz Paper Hovering Cleanly Beside Teacher's Right Side */}
      <group position={[1.45, teacherWaistY + 0.72, 0.32]} rotation={[0.12, -0.35, 0.14]}>
        <mesh castShadow>
          <boxGeometry args={[0.62, 0.78, 0.025]} />
          <meshStandardMaterial map={quizTex} roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
};

// ============================================================================
// 6. SMARTPHONE MEME PROP ("NUGGET SNEEZING INTO TRASH CAN") FOR SHOT 11 MACRO
// ============================================================================
export const PhoneScreenshotProp3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position, rotation = [0, 0, 0], scale = 1}) => {
  const screenTex = useMemo(() => getPhoneMemeTexV26(), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Sleek Titanium Bezel Body */}
      <mesh castShadow>
        <boxGeometry args={[1.48, 2.62, 0.14]} />
        <meshPhysicalMaterial color="#1e293b" metalness={0.72} roughness={0.22} clearcoat={0.6} />
      </mesh>
      {/* Crisp High-Res Illuminated Display (toneMapped=false so meme stays vivid & legible!) */}
      <mesh position={[0, 0, 0.078]}>
        <planeGeometry args={[1.34, 2.42]} />
        <meshBasicMaterial map={screenTex} toneMapped={false} />
      </mesh>
    </group>
  );
};

// ============================================================================
// 7. 4,096G BREAKAWAY CAFE FLOOR CRACK & SPLINTER BURST (SHOT 12)
// ============================================================================
export const BreakawayCafeFloorV26: React.FC<{
  position: [number, number, number];
  crackIntensity: number; // 0..1 growing spiderweb cracks
  shatterProgress: number; // 0..1 floor explodes into circular shaft + oak splinters!
}> = ({position, crackIntensity, shatterProgress}) => {
  const glowCrackTex = useMemo(() => getRadialCrackTexV26(true), []);
  if (crackIntensity <= 0.01 && shatterProgress <= 0.01) return null;

  return (
    <group position={[position[0], 0.03, position[2]]}>
      {/* Glowing High-Gravity Radial Fracture Decal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={0.5 + crackIntensity * 0.95}>
        <planeGeometry args={[4.8, 4.8]} />
        <meshBasicMaterial
          map={glowCrackTex}
          transparent
          opacity={Math.min(1, crackIntensity)}
          depthWrite={false}
        />
      </mesh>

      {/* Deep Dark Circular Floor Shaft once 4,096G Punches Through! */}
      {shatterProgress > 0.02 && (
        <group>
          <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={Math.min(1, shatterProgress * 2.2)}>
            <circleGeometry args={[1.65, 28]} />
            <meshBasicMaterial color="#020617" />
          </mesh>
          {/* 14 Flying Oak Floorboard Splinters Exploding Outward! */}
          {Array.from({length: 14}).map((_, idx) => {
            const ang = (idx / 14) * Math.PI * 2 + 0.18;
            const r = 1.2 + shatterProgress * (2.6 + (idx % 3) * 0.9);
            const y = Math.max(0.05, Math.sin(shatterProgress * Math.PI) * (2.4 + (idx % 4) * 0.65));
            return (
              <mesh
                key={idx}
                position={[Math.cos(ang) * r, y, Math.sin(ang) * r]}
                rotation={[shatterProgress * 5.2 + idx, ang, shatterProgress * 4.1]}
                castShadow
              >
                <boxGeometry args={[0.72, 0.12, 0.28]} />
                <meshStandardMaterial color={idx % 2 === 0 ? '#9a6539' : '#78350f'} roughness={0.75} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

// ============================================================================
// 8. PIZZA BOX + PEPPERONI PIZZA SLICE PROP
// ============================================================================
export const PizzaSlice3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position, rotation = [0, 0, 0], scale = 1}) => {
  const sliceGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.36, -0.32);
    shape.lineTo(0.36, -0.32);
    shape.lineTo(0, 0.44);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {depth: 0.06, bevelEnabled: false});
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Crispy Thin Triangular Cheesy Pizza Slice */}
      <mesh geometry={sliceGeo} castShadow>
        <meshStandardMaterial color="#facc15" roughness={0.42} />
      </mesh>
      {/* Welded Golden Crust Roll along Back Edge (z = +0.32 after rotateX(-PI/2)) */}
      <mesh position={[0, 0.035, 0.32]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.068, 0.068, 0.76, 10]} />
        <meshStandardMaterial color="#d97706" roughness={0.72} />
      </mesh>
      {/* Welded Red Pepperoni Discs Resting Flush on Top of Melted Cheese */}
      {[
        [0, 0.068, 0.14],
        [-0.14, 0.068, 0.17],
        [0.14, 0.068, 0.17],
        [0.0, 0.068, -0.08],
      ].map(([px, py, pz], i) => (
        <mesh key={i} position={[px, py, pz]}>
          <cylinderGeometry args={[0.062, 0.062, 0.02, 10]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
};

export const OpenPizzaBox3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Cardboard Base */}
    <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.45, 0.18, 1.45]} />
      <meshStandardMaterial color="#f5e6c8" roughness={0.85} />
    </mesh>
    {/* Open Lid Folded Back Low so Seated Characters Behind Table Stay 100% Visible! */}
    <mesh position={[0, 0.28, -1.05]} rotation={[-2.62, 0, 0]} castShadow>
      <boxGeometry args={[1.45, 0.08, 1.35]} />
      <meshStandardMaterial color="#e7d3ad" roughness={0.85} />
    </mesh>
    {/* Whole Hot Cheesy Pepperoni Pizza Inside */}
    <mesh position={[0, 0.19, 0]}>
      <cylinderGeometry args={[0.62, 0.62, 0.06, 22]} />
      <meshStandardMaterial color="#d97706" roughness={0.68} />
    </mesh>
    <mesh position={[0, 0.225, 0]}>
      <cylinderGeometry args={[0.53, 0.53, 0.03, 22]} />
      <meshStandardMaterial color="#facc15" roughness={0.42} />
    </mesh>
    {[
      [-0.24, -0.18],
      [0.24, -0.18],
      [-0.22, 0.22],
      [0.22, 0.22],
      [0, 0],
      [0, -0.34],
      [0, 0.34],
    ].map(([px, pz], idx) => (
      <mesh key={idx} position={[px, 0.245, pz]}>
        <cylinderGeometry args={[0.085, 0.085, 0.02, 10]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.45} />
      </mesh>
    ))}
  </group>
);

// ============================================================================
// 9. SECRET UNDERGROUND VIP LOUNGE ("THE WRONG CLUB — EST. 1984")
// ============================================================================
export const WrongClubUndergroundV26: React.FC<{frame: number}> = ({frame}) => {
  const brickTex = useMemo(() => getCavernBrickTexV26(), []);
  const neonTex = useMemo(() => getWrongClubNeonTexV26(), []);
  const tvTex = useMemo(() => getTvScreenTexV26(), []);

  return (
    <group>
      {/* Dramatic Underground Cinema Noir Lighting (Warm Gold Neon + Cool Teal Depth!) */}
      <ambientLight intensity={0.48} color="#cbd5e1" />
      <hemisphereLight args={['#38bdf8', '#1e1b4b', 0.55]} />
      <directionalLight
        position={[3, 12, 9]}
        intensity={1.25}
        color="#fef08a"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />
      {/* Warm Front Studio Portrait Fill + Gold & Electric Cyan Accent Point Lights */}
      <pointLight position={[0, 4.6, 6.8]} intensity={1.25} distance={18} color="#fff7ed" />
      <pointLight position={[0, 6.8, -6.5]} intensity={2.4} distance={18} color="#fbbf24" />
      <pointLight position={[-6.5, 4.8, 1.5]} intensity={1.6} distance={16} color="#38bdf8" />
      <pointLight position={[6.5, 4.8, 1.5]} intensity={1.6} distance={16} color="#f97316" />

      {/* Polished Dark Slate Floor at y = 0 */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshPhysicalMaterial color="#1e293b" roughness={0.34} clearcoat={0.35} />
      </mesh>

      {/* Plush Crimson & Gold VIP Landing Rug directly beneath Ceiling Hole! */}
      <mesh position={[0, 0.025, 0.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[3.9, 32]} />
        <meshStandardMaterial color="#991b1b" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.03, 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.45, 3.85, 32]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.5} />
      </mesh>

      {/* Full 360° Enclosed Underground Cavern Brick Walls + Concrete Ceiling */}
      <mesh position={[0, 5.5, -10.5]} receiveShadow>
        <boxGeometry args={[26, 11.4, 0.6]} />
        <meshStandardMaterial map={brickTex} roughness={0.84} />
      </mesh>
      <mesh position={[-12.2, 5.5, 0]} receiveShadow>
        <boxGeometry args={[0.6, 11.4, 24]} />
        <meshStandardMaterial map={brickTex} roughness={0.84} />
      </mesh>
      <mesh position={[12.2, 5.5, 0]} receiveShadow>
        <boxGeometry args={[0.6, 11.4, 24]} />
        <meshStandardMaterial map={brickTex} roughness={0.84} />
      </mesh>
      <mesh position={[0, 5.5, 11.5]} receiveShadow>
        <boxGeometry args={[26, 11.4, 0.6]} />
        <meshStandardMaterial map={brickTex} roughness={0.84} />
      </mesh>
      <mesh position={[0, 10.9, 0]}>
        <boxGeometry args={[26, 0.5, 24]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>

      {/* Steel Support Columns & Overhead Warm Edison String Lights */}
      {[-9.8, 9.8].map((px, pi) =>
        [-6.5, 1.5].map((pz, zi) => (
          <mesh key={`${pi}_${zi}`} position={[px, 5.4, pz]} castShadow>
            <boxGeometry args={[0.65, 10.8, 0.65]} />
            <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.4} />
          </mesh>
        )),
      )}
      {[-5.5, -2.8, 0, 2.8, 5.5].map((bx, i) => (
        <mesh key={i} position={[bx, 9.55, -3.5]}>
          <sphereGeometry args={[0.16, 10, 8]} />
          <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={1.15} />
        </mesh>
      ))}

      {/* CIRCULAR PUNCHED-THROUGH CEILING HOLE + VOLUMETRIC GOLDEN SUNBEAM! */}
      <group position={[0, 10.62, 0.8]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.85, 24]} />
          <meshBasicMaterial color="#fef3c7" />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.82, 2.35, 24]} />
          <meshStandardMaterial color="#475569" roughness={0.85} />
        </mesh>
      </group>
      <VolumetricGodRaysV20 frame={frame} position={[0, 5.6, 0.8]} color="#fde68a" opacity={0.14} />
      <FloatingMotesV20 frame={frame} count={40} color="#fde68a" />

      {/* HERO GLOWING NEON SIGN: "THE WRONG CLUB — EST. 1984" on Back Wall */}
      <group position={[0, 7.1, -9.95]}>
        <mesh castShadow>
          <boxGeometry args={[10.4, 3.85, 0.28]} />
          <meshStandardMaterial color="#090d16" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.16]}>
          <planeGeometry args={[10.0, 3.6]} />
          <meshBasicMaterial map={neonTex} toneMapped={false} />
        </mesh>
      </group>

      {/* MAIN PLUSH BROWN LEATHER VIP COUCH (Seat Cushion Top at y = 1.05 -> Dad Lands Here!) */}
      <group position={[0, 0, -4.4]}>
        {/* Main Seat Base */}
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 1.02, 2.45]} />
          <meshPhysicalMaterial color="#5c2d16" roughness={0.38} clearcoat={0.25} />
        </mesh>
        {/* 3 Plush Seat Cushions (top strictly y = 1.15) */}
        {[-2.55, 0, 2.55].map((cx, ci) => (
          <mesh key={ci} position={[cx, 1.08, 0.08]} castShadow receiveShadow>
            <boxGeometry args={[2.42, 0.26, 2.15]} />
            <meshPhysicalMaterial color="#7c3a1a" roughness={0.34} clearcoat={0.28} />
          </mesh>
        ))}
        {/* Thick Leather Backrest */}
        <mesh position={[0, 2.18, -0.96]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 2.35, 0.65]} />
          <meshPhysicalMaterial color="#5c2d16" roughness={0.38} clearcoat={0.25} />
        </mesh>
        {/* Left & Right Rolled Armrests */}
        {[-4.05, 4.05].map((ax, ai) => (
          <mesh key={ai} position={[ax, 1.48, 0]} castShadow>
            <boxGeometry args={[0.68, 1.38, 2.55]} />
            <meshPhysicalMaterial color="#451e0d" roughness={0.4} clearcoat={0.25} />
          </mesh>
        ))}
      </group>

      {/* LOW OAK VIP COFFEE TABLE + STACKED PEPPERONI PIZZA BOXES in front of couch */}
      <group position={[0, 0, -1.55]}>
        <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 0.16, 1.85]} />
          <meshPhysicalMaterial color="#78350f" roughness={0.34} clearcoat={0.35} />
        </mesh>
        {[-1.95, 1.95].map((lx, i) =>
          [-0.72, 0.72].map((lz, j) => (
            <mesh key={`${i}_${j}`} position={[lx, 0.44, lz]} castShadow>
              <boxGeometry args={[0.16, 0.88, 0.16]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
            </mesh>
          )),
        )}
        {/* Open Pepperoni Pizza Box Offset Right-Center so Dad's Torso Stays Wide Open */}
        <OpenPizzaBox3D position={[0.45, 1.0, 0.05]} rotationY={0.12} />
        {/* Stack of 3 Extra Pizza Boxes on Left */}
        {[1.09, 1.28, 1.47].map((by, bi) => (
          <mesh key={bi} position={[-1.45, by, 0.05]} rotation={[0, bi * 0.16 - 0.1, 0]} castShadow>
            <boxGeometry args={[1.38, 0.18, 1.38]} />
            <meshStandardMaterial color={bi % 2 === 0 ? '#f5e6c8' : '#e7d3ad'} roughness={0.82} />
          </mesh>
        ))}
        {/* Soda Cans on Right */}
        {[
          [1.58, '#dc2626'],
          [1.86, '#2563eb'],
        ].map(([sx, col], si) => (
          <mesh key={si} position={[sx as number, 1.2, 0.25]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.36, 12]} />
            <meshStandardMaterial color={col as string} metalness={0.55} roughness={0.28} />
          </mesh>
        ))}
      </group>

      {/* GIANT 4K WALL TV ON LEFT WALL */}
      <group position={[-11.65, 4.6, -2.5]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[7.4, 4.25, 0.28]} />
          <meshStandardMaterial color="#020617" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.16]}>
          <planeGeometry args={[7.0, 3.9]} />
          <meshBasicMaterial map={tvTex} toneMapped={false} />
        </mesh>
      </group>

      {/* GLOWING RETRO ARCADE CABINET ON RIGHT FLANK */}
      <group position={[8.6, 0, -5.2]} rotation={[0, -0.58, 0]}>
        <mesh position={[0, 2.35, 0]} castShadow>
          <boxGeometry args={[2.1, 4.7, 1.75]} />
          <meshStandardMaterial color="#312e81" roughness={0.45} />
        </mesh>
        <mesh position={[0, 3.05, 0.9]}>
          <planeGeometry args={[1.65, 1.25]} />
          <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={0.85} />
        </mesh>
        <mesh position={[0, 4.28, 0.9]}>
          <planeGeometry args={[1.75, 0.52]} />
          <meshStandardMaterial color="#f43f5e" emissive="#e11d48" emissiveIntensity={0.9} />
        </mesh>
      </group>
    </group>
  );
};
