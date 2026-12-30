import React, {useMemo} from 'react';
import * as THREE from 'three';
import {CinemaLightingV23} from '../lighting/CinemaLightingV23';
import {FloatingMotesV20} from '../lighting/CinemaLightingV20';

const trTexCache = new Map<string, THREE.CanvasTexture>();

function getTurkishKilimTexV26(): THREE.CanvasTexture {
  const key = 'turkish_kilim_v26';
  const hit = trTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(0, 0, 512, 512);

  // Ornate gold & navy traditional borders
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 22;
  ctx.strokeRect(20, 20, 472, 472);
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 14;
  ctx.strokeRect(48, 48, 416, 416);
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 6;
  ctx.strokeRect(68, 68, 376, 376);

  // Center diamond medallion motif
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.moveTo(256, 110);
  ctx.lineTo(395, 256);
  ctx.lineTo(256, 402);
  ctx.lineTo(117, 256);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(256, 160);
  ctx.lineTo(345, 256);
  ctx.lineTo(256, 352);
  ctx.lineTo(167, 256);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.moveTo(256, 204);
  ctx.lineTo(302, 256);
  ctx.lineTo(256, 308);
  ctx.lineTo(210, 256);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  trTexCache.set(key, tex);
  return tex;
}

function getDerbyTvTexV26(): THREE.CanvasTexture {
  const key = 'derby_tv_tr_v26';
  const hit = trTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 288;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, 0, 512, 288);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 42, 460, 218);
  ctx.beginPath();
  ctx.arc(256, 151, 44, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(16, 12, 240, 42);
  ctx.fillStyle = '#facc15';
  ctx.font = '900 24px "Segoe UI", sans-serif';
  ctx.fillText('CANLI DERBİ  •  89\'', 28, 40);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  trTexCache.set(key, tex);
  return tex;
}

function getMathHomeworkTexV26(): THREE.CanvasTexture {
  const key = 'math_homework_tr_v26';
  const hit = trTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 1152;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fefce8';
  ctx.fillRect(0, 0, 768, 1152);

  // Notebook horizontal ruled lines
  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 3;
  for (let y = 160; y < 1120; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(768, y);
    ctx.stroke();
  }
  // Red left margin line
  ctx.strokeStyle = '#f87171';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(96, 0);
  ctx.lineTo(96, 1152);
  ctx.stroke();

  // Bold red header banner
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(114, 34, 620, 96);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 46px "Impact", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MATEMATİK ÖDEVİ', 424, 98);

  // Scary humorous giant equations!
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 50px "Segoe UI", sans-serif';
  const rows = [
    '1)  2x + 4096 = ?',
    '2)  √(Hallederiz) = ∞',
    '3)  lim (Erteleme -> ∞)',
    '4)  (a + b)² - Uyku = 0',
    '5)  sin(Yarın) / cos(0)',
    '6)  48. Sayfa -> ÇÖZ!',
    '7)  TESLİM: YARIN 08:00',
  ];
  rows.forEach((line, idx) => {
    ctx.fillStyle = idx === 6 ? '#dc2626' : '#1e293b';
    ctx.fillText(line, 122, 232 + idx * 118);
  });

  // Red stamped "ACİL!!" box
  ctx.save();
  ctx.translate(545, 975);
  ctx.rotate(-0.16);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 10;
  ctx.strokeRect(-145, -52, 290, 104);
  ctx.fillStyle = '#dc2626';
  ctx.font = '900 62px "Impact", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ACİL!!', 0, 22);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  trTexCache.set(key, tex);
  return tex;
}

function getVeresiyeSignTexV26(): THREE.CanvasTexture {
  const key = 'veresiye_yoktur_v26';
  const hit = trTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 0, 768, 320);

  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 16;
  ctx.strokeRect(12, 12, 744, 296);

  ctx.fillStyle = '#dc2626';
  ctx.font = '900 76px "Impact", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VERESİYE YOKTUR!', 384, 128);

  ctx.fillStyle = '#1e293b';
  ctx.font = '800 36px "Segoe UI", sans-serif';
  ctx.fillText('BUGÜN PEŞİN  •  YARIN HALLEDERİZ', 384, 212);

  ctx.fillStyle = '#b45309';
  ctx.font = '700 28px "Segoe UI", sans-serif';
  ctx.fillText('MAHALLE BAKKALI — EST. 1989', 384, 268);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  trTexCache.set(key, tex);
  return tex;
}

function getBanknot10TLTexV26(): THREE.CanvasTexture {
  const key = 'banknot_10tl_v26';
  const hit = trTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Iconic crimson-rose 10 TL banknote palette
  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, '#fda4af');
  grad.addColorStop(0.5, '#fecdd3');
  grad.addColorStop(1, '#fb7185');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Ornate double security border
  ctx.strokeStyle = '#9f1239';
  ctx.lineWidth = 16;
  ctx.strokeRect(20, 20, 984, 472);
  ctx.strokeStyle = '#be123c';
  ctx.lineWidth = 5;
  ctx.strokeRect(42, 42, 940, 428);

  // Decorative rosette guilloche circle
  ctx.strokeStyle = 'rgba(159, 18, 57, 0.25)';
  ctx.lineWidth = 8;
  for (let r = 60; r <= 180; r += 30) {
    ctx.beginPath();
    ctx.arc(512, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Top & bottom bold numerals
  ctx.fillStyle = '#881337';
  ctx.font = '900 120px "Impact", "Arial Black", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('10', 68, 175);
  ctx.textAlign = 'right';
  ctx.fillText('10', 956, 442);

  // Center main currency title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#881337';
  ctx.font = '900 94px "Impact", "Arial Black", sans-serif';
  ctx.fillText('10 TÜRK LİRASI', 512, 276);
  ctx.font = '800 38px "Segoe UI", sans-serif';
  ctx.fillStyle = '#9f1239';
  ctx.fillText('ON TÜRK LİRASI  •  HALLEDERİZ EDITION', 512, 344);

  // Golden holographic security strip
  ctx.fillStyle = 'rgba(250, 204, 21, 0.72)';
  ctx.fillRect(720, 28, 36, 456);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  trTexCache.set(key, tex);
  return tex;
}

function getSecretVaultNeonTexV26(): THREE.CanvasTexture {
  const key = 'gizli_milyarderler_neon_v26';
  const hit = trTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 1024, 384);

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 14;
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 28;
  ctx.strokeRect(20, 20, 984, 344);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 5;
  ctx.shadowColor = '#0ea5e9';
  ctx.shadowBlur = 16;
  ctx.strokeRect(38, 38, 948, 308);

  ctx.textAlign = 'center';
  ctx.font = '900 84px "Impact", "Arial Black", sans-serif';
  ctx.fillStyle = '#fde047';
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 30;
  ctx.fillText('GİZLİ ALTIN DEPOSU', 512, 172);

  ctx.font = '800 36px "Segoe UI", sans-serif';
  ctx.fillStyle = '#38bdf8';
  ctx.shadowColor = '#0ea5e9';
  ctx.shadowBlur = 18;
  ctx.fillText('HER SABAH 1 KERE "HALLEDERİZ"  •  SINIRSIZ ALTIN', 512, 266);

  ctx.font = '700 26px "Segoe UI", sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.shadowBlur = 0;
  ctx.fillText('VERGİSİZ YERALTI MİLYARDERLER KULÜBÜ', 512, 320);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  trTexCache.set(key, tex);
  return tex;
}

function getMaliyeBadgeTexV26(): THREE.CanvasTexture {
  const key = 'maliye_badge_v26';
  const hit = trTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 484, 228);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#facc15';
  ctx.font = '900 82px "Impact", "Arial Black", sans-serif';
  ctx.fillText('MALİYE', 256, 134);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 34px "Segoe UI", sans-serif';
  ctx.fillText('4.096x VERGİ DENETİMİ', 256, 202);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  trTexCache.set(key, tex);
  return tex;
}

// ============================================================================
// 1. COLOSSAL 4.2-METRE-TALL TURKISH İNCE-BELLİ GLASS TEA CUP + SECRET GOLD!
// ============================================================================
export const DevCayBardagi3D: React.FC<{
  position: [number, number, number];
  revealGoldProgress?: number; // 0 = normal giant glass, 1 = tilted aside pouring sparkling gold bars!
  cupScale?: number; // Live scale-doubling animation for explosive 3-second hook!
}> = ({position, revealGoldProgress = 0, cupScale = 1}) => {
  const glassGeo = useMemo(() => {
    // Classic Turkish ince-belli hourglass silhouette (height = 4.1u!)
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.92, 0.0),
      new THREE.Vector2(1.16, 0.72),
      new THREE.Vector2(1.18, 1.48),
      new THREE.Vector2(0.86, 2.38), // slim waist ("ince bel")!
      new THREE.Vector2(0.95, 3.18),
      new THREE.Vector2(1.22, 4.1),
      new THREE.Vector2(1.12, 4.1),
      new THREE.Vector2(0.85, 3.16),
      new THREE.Vector2(0.76, 2.38),
      new THREE.Vector2(1.06, 1.48),
      new THREE.Vector2(1.04, 0.72),
      new THREE.Vector2(0.82, 0.14),
      new THREE.Vector2(0.0, 0.14),
    ];
    return new THREE.LatheGeometry(pts, 32);
  }, []);

  const teaGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.16),
      new THREE.Vector2(0.8, 0.16),
      new THREE.Vector2(1.01, 0.74),
      new THREE.Vector2(1.03, 1.48),
      new THREE.Vector2(0.74, 2.38),
      new THREE.Vector2(0.82, 3.05),
      new THREE.Vector2(0.0, 3.05),
    ];
    return new THREE.LatheGeometry(pts, 28);
  }, []);

  const tilt = Math.min(1, Math.max(0, revealGoldProgress));

  return (
    <group position={position} scale={cupScale}>
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.05, 1.45, 0.16, 32]} />
        <meshPhysicalMaterial color="#ffffff" roughness={0.18} clearcoat={0.75} />
      </mesh>
      <mesh position={[0, 0.165, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.65, 1.98, 32]} />
        <meshStandardMaterial color="#dc2626" roughness={0.35} />
      </mesh>

      {/* Two Giant White Sugar Cubes ("Küp Şeker") resting cleanly on the saucer */}
      <mesh position={[1.38, 0.34, 0.42]} rotation={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[0.38, 0.36, 0.38]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.62} />
      </mesh>
      <mesh position={[1.18, 0.34, 0.86]} rotation={[0, -0.22, 0]} castShadow>
        <boxGeometry args={[0.38, 0.36, 0.38]} />
        <meshStandardMaterial color="#ffffff" roughness={0.62} />
      </mesh>

      {/* Colossal Glass & Ruby-Amber Turkish Tea (tilts LEFT away from Abim during Act 4 Gold Twist!) */}
      <group position={[-tilt * 0.85, 0.16 + tilt * 0.35, 0]} rotation={[0, 0, tilt * 0.58]}>
        {/* Rich Deep Tavşan Kanı Ruby-Amber Turkish Tea Inside (hidden as gold bars are revealed!) */}
        {tilt < 0.15 && (
          <mesh geometry={teaGeo}>
            <meshPhysicalMaterial
              color="#7f1d1d"
              emissive="#991b1b"
              emissiveIntensity={0.22}
              roughness={0.14}
              clearcoat={0.95}
              transparent
              opacity={0.94}
            />
          </mesh>
        )}
        {/* Crystal-Clear İnce-Belli Glass Shell */}
        <mesh geometry={glassGeo} castShadow>
          <meshPhysicalMaterial
            color="#e0f2fe"
            roughness={0.08}
            metalness={0.05}
            clearcoat={1.0}
            transparent
            opacity={0.38}
          />
        </mesh>
        {/* Giant Metallic Teaspoon Resting Cleanly Inside the Rim */}
        <group position={[0.42, 2.75, 0.12]} rotation={[0.08, 0, -0.26]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.055, 0.042, 3.6, 10]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.14} />
          </mesh>
          <mesh position={[0, -1.85, 0]} scale={[1.1, 1.6, 0.45]}>
            <sphereGeometry args={[0.16, 10, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.14} />
          </mesh>
        </group>
      </group>

      {/* SECRET SPARKLING GOLD BARS HIDDEN INSIDE / POURING OUT IN ACT 4 TWIST!! */}
      {tilt > 0.05 && (
        <group>
          {[
            [-0.2, 0.28, 0.1, 0.15],
            [0.25, 0.28, 0.22, -0.22],
            [0.02, 0.58, 0.12, 0.05],
            [-0.45, 0.28, 0.45, 0.42],
            [-0.1, 0.28, 0.68, -0.18],
            [-0.85 * tilt, 0.22, 1.15 * tilt, 0.52],
            [-0.25 * tilt, 0.22, 1.48 * tilt, -0.35],
            [0.42 * tilt, 0.22, 1.38 * tilt, 0.28],
            [-1.35 * tilt, 0.18, 1.85 * tilt, 0.85],
            [0.05 * tilt, 0.18, 2.05 * tilt, -0.12],
          ].map(([gx, gy, gz, ry], i) => (
            <GoldBar3D key={i} position={[gx, gy, gz]} rotationY={ry} scale={0.92} />
          ))}
        </group>
      )}
    </group>
  );
};

// ============================================================================
// 2. GLEAMING 3D GOLD BAR PROP
// ============================================================================
export const GoldBar3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  rotationX?: number;
  scale?: number;
}> = ({position, rotationY = 0, rotationX = 0, scale = 1}) => (
  <group position={position} rotation={[rotationX, rotationY, 0]} scale={scale}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[0.82, 0.28, 0.42]} />
      <meshStandardMaterial
        color="#facc15"
        emissive="#d97706"
        emissiveIntensity={0.38}
        metalness={0.42}
        roughness={0.22}
      />
    </mesh>
    <mesh position={[0, 0.145, 0]}>
      <boxGeometry args={[0.66, 0.04, 0.28]} />
      <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={0.32} metalness={0.45} roughness={0.18} />
    </mesh>
  </group>
);

// ============================================================================
// 3. ENCLOSED 4-WALL COZY TURKISH SALON (ACT 1 & ACT 4 TWIST CALLBACK)
// ============================================================================
export const TurkishSalonInteriorV26: React.FC<{
  frame: number;
  revealGoldProgress?: number;
  cupScale?: number;
}> = ({frame, revealGoldProgress = 0, cupScale = 1}) => {
  const kilimTex = useMemo(() => getTurkishKilimTexV26(), []);
  const tvTex = useMemo(() => getDerbyTvTexV26(), []);

  return (
    <group>
      <CinemaLightingV23 preset="blenderWarmInterior" />
      <ambientLight intensity={0.44} color="#fffbeb" />
      <pointLight position={[0, 7.6, 2.2]} intensity={1.3} distance={22} color="#fef3c7" />

      {/* Warm Polished Hardwood Parquet Floor at y = 0 */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color="#a16207" roughness={0.46} />
      </mesh>
      {/* Classic Ornate Turkish Kilim Carpet */}
      <mesh position={[0, 0.015, -1.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.2, 7.4]} />
        <meshStandardMaterial map={kilimTex} roughness={0.88} />
      </mesh>

      {/* Enclosed 4 Warm Cream Walls + Ceiling */}
      <mesh position={[0, 5.2, -7.8]} receiveShadow>
        <boxGeometry args={[22, 10.6, 0.45]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.82} />
      </mesh>
      <mesh position={[-10.5, 5.2, 0]} receiveShadow>
        <boxGeometry args={[0.45, 10.6, 20]} />
        <meshStandardMaterial color="#fde68a" roughness={0.84} />
      </mesh>
      <mesh position={[10.5, 5.2, 0]} receiveShadow>
        <boxGeometry args={[0.45, 10.6, 20]} />
        <meshStandardMaterial color="#fde68a" roughness={0.84} />
      </mesh>
      <mesh position={[0, 5.2, 10.5]} receiveShadow>
        <boxGeometry args={[22, 10.6, 0.45]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.85} />
      </mesh>
      <mesh position={[0, 10.2, 0]}>
        <boxGeometry args={[22, 0.4, 20]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} />
      </mesh>

      {/* Sunlit Balcony Window on Left-Back Wall */}
      <group position={[-4.8, 5.1, -7.52]}>
        <mesh>
          <planeGeometry args={[4.6, 3.8]} />
          <meshBasicMaterial color="#7dd3fc" />
        </mesh>
        <mesh position={[0, -1.1, 0.02]}>
          <planeGeometry args={[4.6, 1.4]} />
          <meshBasicMaterial color="#4ade80" />
        </mesh>
        <mesh position={[0, 1.92, 0.08]}>
          <boxGeometry args={[4.9, 0.22, 0.18]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, -1.92, 0.08]}>
          <boxGeometry args={[4.9, 0.22, 0.24]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <boxGeometry args={[0.14, 3.8, 0.12]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* WALNUT TV STAND + LIVE DERBY TV ON BACK-RIGHT WALL (BLOCKED BY GIANT TEA CUP!) */}
      <group position={[2.4, 0, -6.5]}>
        <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.4, 1.8, 1.45]} />
          <meshStandardMaterial color="#78350f" roughness={0.55} />
        </mesh>
        {/* White Lace "Dantel" Runner on TV Stand */}
        <mesh position={[0, 1.82, 0.1]}>
          <boxGeometry args={[4.8, 0.04, 1.1]} />
          <meshStandardMaterial color="#ffffff" roughness={0.8} />
        </mesh>
        {/* Flat-Screen Living Room TV */}
        <mesh position={[0, 3.45, -0.05]} castShadow>
          <boxGeometry args={[4.85, 2.75, 0.2]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} />
        </mesh>
        <mesh position={[0, 3.45, 0.07]}>
          <planeGeometry args={[4.52, 2.48]} />
          <meshBasicMaterial map={tvTex} toneMapped={false} />
        </mesh>
      </group>

      {/* COZY TURKISH LIVING ROOM SOFA ON LEFT FLANK (facing TV/Giant Cup) */}
      <group position={[-6.8, 0, -1.6]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.6, 1.02, 2.1]} />
          <meshStandardMaterial color="#1e40af" roughness={0.62} />
        </mesh>
        <mesh position={[0, 1.9, -0.82]} castShadow>
          <boxGeometry args={[5.6, 1.95, 0.52]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.62} />
        </mesh>
      </group>

      {/* HERO COLOSSAL 4.2-METRE TURKISH TEA GLASS IN CENTER OF LIVING ROOM! */}
      <DevCayBardagi3D position={[0.25, 0, -1.85]} revealGoldProgress={revealGoldProgress} cupScale={cupScale} />

      {/* Subtle golden motes when gold bars spill out in Act 4 */}
      {revealGoldProgress > 0.15 && (
        <FloatingMotesV20 frame={frame} count={28} color="#fde047" />
      )}
    </group>
  );
};

// ============================================================================
// 4. COLOSSAL 8-METRE STEEL SCREW ("DEV VİDA") BLOCKING THE STREET (ACT 2A)
// ============================================================================
export const DevVida3D: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position} rotation={[0, 0.22, Math.PI / 2]}>
    {/* Massive Domed Slotted Screw Head */}
    <mesh position={[0, 3.85, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[1.75, 1.75, 0.92, 24]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.26} />
    </mesh>
    {/* Deep Cross-Slot Recess on Screw Head */}
    <mesh position={[0, 4.32, 0]}>
      <boxGeometry args={[2.55, 0.12, 0.36]} />
      <meshStandardMaterial color="#1e293b" roughness={0.8} />
    </mesh>
    <mesh position={[0, 4.32, 0]}>
      <boxGeometry args={[0.36, 0.12, 2.55]} />
      <meshStandardMaterial color="#1e293b" roughness={0.8} />
    </mesh>
    {/* Colossal Steel Shaft */}
    <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.88, 0.82, 6.4, 20]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.24} />
    </mesh>
    {/* Sharp Conical Screw Tip */}
    <mesh position={[0, -3.5, 0]} rotation={[Math.PI, 0, 0]} castShadow>
      <coneGeometry args={[0.82, 1.35, 20]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.24} />
    </mesh>
    {/* 9 Sculpted Giant Helical Thread Ridges */}
    {Array.from({length: 9}).map((_, i) => (
      <mesh key={i} position={[0, -2.4 + i * 0.62, 0]} rotation={[Math.PI / 2 + 0.14, 0, 0]} castShadow>
        <torusGeometry args={[0.92, 0.15, 8, 22]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
      </mesh>
    ))}
  </group>
);

// ============================================================================
// 5. TOWERING 9.5-METRE MATH HOMEWORK SKYSCRAPER (ACT 2B)
// ============================================================================
export const DevMatematikOdevi3D: React.FC<{position: [number, number, number]}> = ({position}) => {
  const sheetTex = useMemo(() => getMathHomeworkTexV26(), []);
  return (
    <group position={position} rotation={[0, 0.08, 0]}>
      <mesh position={[0, 4.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 9.6, 0.24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.78} />
      </mesh>
      <mesh position={[0, 4.9, 0.135]}>
        <planeGeometry args={[5.65, 9.4]} />
        <meshBasicMaterial map={sheetTex} toneMapped={false} />
      </mesh>
    </group>
  );
};

// ============================================================================
// 6. AUTHENTIC ENCLOSED 4-WALL TURKISH MAHALLE BAKKALI + MORPHING 10 TL (ACT 3)
// ============================================================================
export const Banknot10TL3D: React.FC<{
  position: [number, number, number];
  scale: number;
  rotationY?: number;
  tiltX?: number;
}> = ({position, scale, rotationY = 0, tiltX = 0}) => {
  const tex = useMemo(() => getBanknot10TLTexV26(), []);
  return (
    <group position={position} rotation={[tiltX, rotationY, 0]} scale={scale}>
      <mesh castShadow>
        <boxGeometry args={[1.35, 0.68, 0.035]} />
        <meshStandardMaterial color="#fda4af" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[1.32, 0.65]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -0.022]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.32, 0.65]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const MaliyeBriefcase3D: React.FC<{position: [number, number, number]; rotationY?: number}> = ({
  position,
  rotationY = 0,
}) => {
  const badgeTex = useMemo(() => getMaliyeBadgeTexV26(), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow>
        <boxGeometry args={[1.25, 0.82, 0.3]} />
        <meshPhysicalMaterial color="#0f172a" roughness={0.3} clearcoat={0.4} />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <boxGeometry args={[0.42, 0.12, 0.09]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.16]}>
        <planeGeometry args={[1.08, 0.56]} />
        <meshBasicMaterial map={badgeTex} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const MahalleBakkaliV26: React.FC<{
  frame: number;
  roofBurst?: number; // 0..1 when colossal 10 TL bursts through the bakkal ceiling!
}> = ({frame, roofBurst = 0}) => {
  const veresiyeTex = useMemo(() => getVeresiyeSignTexV26(), []);
  const snackColors = ['#ef4444', '#facc15', '#3b82f6', '#22c55e', '#f97316', '#a855f7'];

  return (
    <group>
      <CinemaLightingV23 preset="blenderWarmInterior" />
      <ambientLight intensity={0.48} color="#fffbeb" />
      <pointLight position={[0, 7.8, 1.5]} intensity={1.45} distance={22} color="#fef3c7" />

      {/* Warm Mosaic Bakkal Tile Floor at y = 0 */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <meshPhysicalMaterial color="#f1f5f9" roughness={0.34} clearcoat={0.25} />
      </mesh>

      {/* Enclosed 4 Warm Store Walls + Ceiling */}
      <mesh position={[0, 5.2, -7.2]} receiveShadow>
        <boxGeometry args={[22, 10.6, 0.45]} />
        <meshStandardMaterial color="#fef9c3" roughness={0.82} />
      </mesh>
      <mesh position={[-9.5, 5.2, 0]} receiveShadow>
        <boxGeometry args={[0.45, 10.6, 20]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.82} />
      </mesh>
      <mesh position={[9.5, 5.2, 0]} receiveShadow>
        <boxGeometry args={[0.45, 10.6, 20]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.82} />
      </mesh>
      <mesh position={[0, 5.2, 10.5]} receiveShadow>
        <boxGeometry args={[22, 10.6, 0.45]} />
        <meshStandardMaterial color="#fef9c3" roughness={0.85} />
      </mesh>
      <mesh position={[0, 10.2, 0]}>
        <boxGeometry args={[22, 0.4, 20]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>

      {/* Iconic Back-Wall Framed Sign: "VERESİYE YOKTUR!" */}
      <group position={[0, 6.5, -6.88]}>
        <mesh castShadow>
          <boxGeometry args={[5.8, 2.45, 0.16]} />
          <meshStandardMaterial color="#78350f" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.1]}>
          <planeGeometry args={[5.5, 2.22]} />
          <meshBasicMaterial map={veresiyeTex} toneMapped={false} />
        </mesh>
      </group>

      {/* Stocked Colorful Snack & Grocery Shelves on Left & Back Walls */}
      {[-5.2, 5.2].map((sx, si) => (
        <group key={si} position={[sx, 0, -6.1]}>
          <mesh position={[0, 2.6, 0]} castShadow>
            <boxGeometry args={[3.8, 5.2, 1.1]} />
            <meshStandardMaterial color="#92400e" roughness={0.68} />
          </mesh>
          {[1.1, 2.2, 3.3, 4.4].map((ry, ri) => (
            <group key={ri} position={[0, ry, 0.28]}>
              {[-1.3, -0.65, 0, 0.65, 1.3].map((px, pi) => (
                <mesh key={pi} position={[px, 0.25, 0]} castShadow>
                  <boxGeometry args={[0.48, 0.64, 0.42]} />
                  <meshStandardMaterial
                    color={snackColors[(si * 5 + ri * 3 + pi) % snackColors.length]}
                    roughness={0.45}
                  />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}

      {/* Glowing Cold Drink Fridge ("Soğuk İçecek Dolabı") on Right Wall */}
      <group position={[8.35, 0, -2.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 2.65, 0]} castShadow>
          <boxGeometry args={[2.6, 5.3, 1.65]} />
          <meshStandardMaterial color="#dc2626" roughness={0.35} />
        </mesh>
        <mesh position={[0, 2.4, 0.85]}>
          <planeGeometry args={[2.15, 3.9]} />
          <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.42} roughness={0.1} />
        </mesh>
      </group>

      {/* Authentic Wooden Bakkal Counter at z = -1.2 (top strictly at y = 2.02) */}
      <group position={[0, 0, -1.2]}>
        <mesh position={[0, 0.98, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 1.96, 1.65]} />
          <meshStandardMaterial color="#92400e" roughness={0.66} />
        </mesh>
        <mesh position={[0, 2.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.65, 0.16, 1.85]} />
          <meshPhysicalMaterial color="#b45309" roughness={0.34} clearcoat={0.35} />
        </mesh>
        {/* Retro Cash Register on Right End of Counter */}
        <mesh position={[2.85, 2.48, -0.1]} castShadow>
          <boxGeometry args={[1.15, 0.78, 0.95]} />
          <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.35} />
        </mesh>
        {/* Retro Glass Candy Jar on Left End */}
        <mesh position={[-2.9, 2.48, 0.1]} castShadow>
          <cylinderGeometry args={[0.32, 0.32, 0.72, 14]} />
          <meshPhysicalMaterial color="#fde68a" roughness={0.14} clearcoat={0.85} transparent opacity={0.7} />
        </mesh>
      </group>

      {/* Ceiling Burst Hole & Flying Plaster Debris when Giant 10 TL Explodes! */}
      {roofBurst > 0.02 && (
        <group position={[0, 9.95, -1.2]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} scale={Math.min(1, roofBurst * 2)}>
            <circleGeometry args={[3.2, 24]} />
            <meshBasicMaterial color="#7dd3fc" />
          </mesh>
          {Array.from({length: 12}).map((_, idx) => {
            const ang = (idx / 12) * Math.PI * 2 + frame * 0.01;
            const r = 1.6 + roofBurst * 3.4;
            const y = -roofBurst * (2.5 + (idx % 3) * 1.4);
            return (
              <mesh
                key={idx}
                position={[Math.cos(ang) * r, y, Math.sin(ang) * r]}
                rotation={[roofBurst * 4 + idx, ang, roofBurst * 3]}
              >
                <boxGeometry args={[0.62, 0.16, 0.45]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

// ============================================================================
// 7. ENCLOSED 360° UNDERGROUND SECRET GOLD VAULT ("GİZLİ ALTIN DEPOSU") — ACT 4
// ============================================================================
export const GizliAltinDeposuV26: React.FC<{frame: number}> = ({frame}) => {
  const neonTex = useMemo(() => getSecretVaultNeonTexV26(), []);

  return (
    <group>
      {/* Studio PMREM IBL + Rich Warm-Gold Vault Lighting (so metallic gold bars & steel vault glow richly!) */}
      <CinemaLightingV23 preset="darkGlossyBoardroom" />
      <ambientLight intensity={0.62} color="#fef3c7" />
      <hemisphereLight args={['#fde047', '#1e293b', 0.78]} />
      <directionalLight
        position={[3, 12, 8]}
        intensity={1.45}
        color="#fef08a"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />
      <pointLight position={[0, 5.2, 6.8]} intensity={1.8} distance={22} color="#fffbeb" />
      <pointLight position={[-5.5, 4.8, -1.5]} intensity={2.2} distance={18} color="#fbbf24" />
      <pointLight position={[5.5, 4.8, -1.5]} intensity={2.2} distance={18} color="#fbbf24" />

      {/* Polished Slate Vault Floor at y = 0 */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshPhysicalMaterial color="#1e293b" roughness={0.32} clearcoat={0.4} />
      </mesh>
      {/* Golden Vault Carpet Runner */}
      <mesh position={[0, 0.02, 0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.4, 15]} />
        <meshStandardMaterial color="#991b1b" roughness={0.8} />
      </mesh>

      {/* Enclosed 360° Reinforced Vault Steel Walls + Ceiling (low metalness so walls stay rich & visible!) */}
      <mesh position={[0, 5.5, -10.2]} receiveShadow>
        <boxGeometry args={[26, 11.4, 0.6]} />
        <meshStandardMaterial color="#334155" metalness={0.16} roughness={0.62} />
      </mesh>
      <mesh position={[-11.8, 5.5, 0]} receiveShadow>
        <boxGeometry args={[0.6, 11.4, 24]} />
        <meshStandardMaterial color="#334155" metalness={0.16} roughness={0.62} />
      </mesh>
      <mesh position={[11.8, 5.5, 0]} receiveShadow>
        <boxGeometry args={[0.6, 11.4, 24]} />
        <meshStandardMaterial color="#334155" metalness={0.16} roughness={0.62} />
      </mesh>
      <mesh position={[0, 5.5, 11.5]} receiveShadow>
        <boxGeometry args={[26, 11.4, 0.6]} />
        <meshStandardMaterial color="#334155" metalness={0.16} roughness={0.62} />
      </mesh>
      <mesh position={[0, 10.9, 0]}>
        <boxGeometry args={[26, 0.5, 24]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} />
      </mesh>

      {/* Massive Circular Steel Bank Vault Door on Left Wall */}
      <group position={[-11.3, 4.4, -2.2]} rotation={[0, Math.PI / 2, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[3.3, 3.3, 0.45, 28]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.45} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0, 0.32]} rotation={[0, 0, frame * 0.02]}>
          <torusGeometry args={[1.1, 0.14, 10, 20]} />
          <meshStandardMaterial color="#facc15" emissive="#d97706" emissiveIntensity={0.35} metalness={0.45} roughness={0.22} />
        </mesh>
      </group>

      {/* HERO GLOWING NEON SIGN: "GİZLİ ALTIN DEPOSU" on Back Wall */}
      <group position={[0, 7.1, -9.65]}>
        <mesh castShadow>
          <boxGeometry args={[10.4, 3.85, 0.28]} />
          <meshStandardMaterial color="#090d16" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.16]}>
          <planeGeometry args={[10.0, 3.6]} />
          <meshBasicMaterial map={neonTex} toneMapped={false} />
        </mesh>
      </group>

      {/* TOWERING PYRAMIDS OF GLEAMING 3D GOLD BARS FRAMED CLOSE ENOUGH FOR 9:16 CAMERA! */}
      {[-4.2, 4.2].map((px, side) => (
        <group key={side} position={[px, 0, -4.4]}>
          {[0, 1, 2, 3].map((row) =>
            Array.from({length: 4 - row}).map((_, col) => (
              <GoldBar3D
                key={`${row}_${col}`}
                position={[
                  (col - (3 - row) * 0.5) * 1.15,
                  0.18 + row * 0.36,
                  (row % 2) * 0.18,
                ]}
                rotationY={(col - 1) * 0.06}
                scale={1.32}
              />
            )),
          )}
        </group>
      ))}
      {/* Second Foreground Gold Stacks Visible Right Beside Center Characters */}
      {[-4.6, 4.6].map((px, side) => (
        <group key={`fg_${side}`} position={[px, 0, 0.2]}>
          {[0, 1, 2].map((row) =>
            Array.from({length: 3 - row}).map((_, col) => (
              <GoldBar3D
                key={`${row}_${col}`}
                position={[(col - (2 - row) * 0.5) * 1.1, 0.18 + row * 0.36, 0]}
                scale={1.25}
              />
            )),
          )}
        </group>
      ))}

      {/* Glowing Center Pedestal holding the Giant Multiplied Golden Nugget! */}
      <group position={[0, 0, -3.8]}>
        <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.25, 1.45, 1.8, 20]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, 2.7 + Math.sin(frame * 0.06) * 0.12, 0]} rotation={[0.3, frame * 0.03, 0.2]} castShadow>
          <dodecahedronGeometry args={[1.05, 0]} />
          <meshStandardMaterial
            color="#facc15"
            emissive="#f59e0b"
            emissiveIntensity={0.45}
            metalness={0.9}
            roughness={0.16}
          />
        </mesh>
      </group>

      <FloatingMotesV20 frame={frame} count={45} color="#fde047" />
    </group>
  );
};
