import React, {useMemo} from 'react';
import * as THREE from 'three';

/**
 * Authentic 3D Golden Süper Lig Championship Trophy with SİYAH-BEYAZ (Black & White) Beşiktaş Ribbons!
 */
export const BjkGoldenTrophy3D: React.FC<{
  frame: number;
  position?: [number, number, number];
  scale?: number;
}> = ({frame, position = [0, 0, 0], scale = 1}) => {
  const t = frame / 60;
  const gleam = 0.28 + Math.sin(t * 5.5) * 0.1;
  return (
    <group position={position} scale={scale} rotation={[0, Math.sin(t * 2.2) * 0.2, 0]}>
      {/* Obsidian-black championship base */}
      <mesh position={[0, 0.14, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.34, 0.26, 18]} />
        <meshStandardMaterial color="#090d16" roughness={0.32} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.29, 0.29, 0.05, 18]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.28} />
      </mesh>
      {/* Golden sculpted stem */}
      <mesh position={[0, 0.52, 0]} castShadow>
        <cylinderGeometry args={[0.095, 0.15, 0.44, 14]} />
        <meshStandardMaterial color="#facc15" emissive="#a16207" emissiveIntensity={gleam} metalness={0.55} roughness={0.2} />
      </mesh>
      {/* Main golden chalice bowl */}
      <mesh position={[0, 1.02, 0]} castShadow>
        <cylinderGeometry args={[0.44, 0.17, 0.64, 22]} />
        <meshStandardMaterial color="#facc15" emissive="#a16207" emissiveIntensity={gleam} metalness={0.55} roughness={0.18} />
      </mesh>
      {/* Top golden rim */}
      <mesh position={[0, 1.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.43, 0.045, 10, 24]} />
        <meshStandardMaterial color="#fef08a" emissive="#ca8a04" emissiveIntensity={gleam} metalness={0.55} roughness={0.18} />
      </mesh>
      {/* Twin golden handles + SİYAH-BEYAZ Fluttering Championship Ribbons! */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.44, 1.04, 0]} rotation={[0, 0, side * 0.22]}>
            <torusGeometry args={[0.17, 0.036, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#facc15" metalness={0.55} roughness={0.2} />
          </mesh>
          {/* Authentic Black & White Beşiktaş Championship Ribbons */}
          <mesh
            position={[side * 0.55, 0.72, 0.04]}
            rotation={[0, 0, side * (0.14 + Math.sin(t * 7 + side) * 0.08)]}
          >
            <boxGeometry args={[0.095, 0.66, 0.025]} />
            <meshStandardMaterial color={side < 0 ? '#090d16' : '#f8fafc'} roughness={0.55} />
          </mesh>
          <mesh
            position={[side * 0.46, 0.70, -0.03]}
            rotation={[0, 0, side * (0.06 + Math.cos(t * 7 + side) * 0.08)]}
          >
            <boxGeometry args={[0.08, 0.58, 0.025]} />
            <meshStandardMaterial color={side < 0 ? '#f8fafc' : '#090d16'} roughness={0.55} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * Engine V26 — Bespoke 3D Worlds for "Beşiktaş Şampiyon Olsa Ne Olurdu?!"
 * 1. TuprasStadiumV26       — 360° closed Dolmabahçe stadium bowl, Siyah-Beyaz crowd, exact-aligned penalty spot (z=0.0) & goal (z=-11.6)
 * 2. DevKaraKartal3D        — Colossal 12m sculpted articulated 3D Black Eagle (also supports luminous bronze statue mode!)
 * 3. BjkRocketVFX3D         — Supersonic white-gold-crimson penalty Mach cone & shock rings
 * 4. BesiktasMeydaniV26     — 360° Istanbul Beşiktaş Meydanı plaza, marble Kartal Heykeli pedestal, Siyah-Beyaz 15 Temmuz Boğaz Köprüsü & Vapur3D
 * 5. RivalCafePropsV26      — Enclosed Turkish café table, chairs, İnce Belli tea glasses & live BJK Champion TV screen
 */

function makeTuprasPitchTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  const stripeCount = 14;
  const sh = 1024 / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1b7333' : '#23873e';
    ctx.fillRect(0, i * sh, 1024, sh + 1);
  }

  for (let i = 0; i < 5500; i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const h2 = Math.sin(i * 78.233) * 43758.5453;
    const x = (h1 - Math.floor(h1)) * 1024;
    const y = (h2 - Math.floor(h2)) * 1024;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(15, 65, 25, 0.14)' : 'rgba(134, 239, 172, 0.08)';
    ctx.fillRect(x, y, 3, 6);
  }

  // Exact millimeter alignment with 38x38 pitch centered at z=+1.2:
  // Goal line z=-11.60 -> y=167; Penalty spot z=0.00 -> y=480!
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.94)';
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 167, 928, 820);
  // 18-yard penalty box
  ctx.strokeRect(190, 167, 644, 468);
  // 6-yard goal area
  ctx.strokeRect(330, 167, 364, 178);
  // Penalty arc ("D") centered on exact penalty spot (512, 480)
  ctx.beginPath();
  ctx.arc(512, 480, 200, 0.23 * Math.PI, 0.77 * Math.PI);
  ctx.stroke();

  // Crisp White Penalty Spot strictly at (512, 480) -> world [0, 0, 0]!
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(512, 480, 14, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

function makeBjkLedTexture(mode: 'normal' | 'champ' | 'eagle'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  if (mode === 'normal') {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, 1024, 128);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 1024, 10);
    ctx.fillRect(0, 118, 1024, 10);
  } else {
    // Classic Siyah-Beyaz vertical flashing panels with crimson accent trim
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#090d16' : '#1e293b';
      ctx.fillRect(i * 128, 0, 128, 128);
    }
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, 1024, 12);
    ctx.fillRect(0, 116, 1024, 12);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = mode === 'eagle' ? '#fef08a' : '#ffffff';
  ctx.font = '900 48px "Arial Black", Impact, sans-serif';
  ctx.fillText(
    mode === 'eagle'
      ? 'KARA KARTAL İNDİ!!  •  BEŞİKTAŞ ŞAMPİYON!!  •  1903'
      : mode === 'champ'
        ? 'ŞAMPİYON BEŞİKTAŞ!!  •  TÜPRAŞ STADYUMU  •  90+4\''
        : 'TÜPRAŞ STADYUMU  •  DOLMABAHÇE  •  90+4\' SON PENALTI',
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

function makeBjkScoreboardTexture(mode: 'tie' | 'champ' | 'eagle'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, 384);
  bg.addColorStop(0, mode === 'tie' ? '#0f172a' : '#18181b');
  bg.addColorStop(1, '#020617');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 384);

  // Crisp Siyah-Beyaz-Red Championship Border
  ctx.strokeStyle = mode === 'tie' ? '#f8fafc' : '#dc2626';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 1004, 364);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 5;
  ctx.strokeRect(24, 24, 976, 336);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (mode === 'tie') {
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '900 44px "Arial Black", Impact, sans-serif';
    ctx.fillText('TÜPRAŞ STADYUMU  •  90+4\'', 512, 86);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 118px "Arial Black", Impact, sans-serif';
    ctx.fillText('BJK  1 - 1', 512, 206);
    ctx.fillStyle = '#ef4444';
    ctx.font = '900 42px "Arial Black", Impact, sans-serif';
    ctx.fillText('ATARSA ŞAMPİYON!', 512, 314);
  } else if (mode === 'champ') {
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 46px "Arial Black", Impact, sans-serif';
    ctx.fillText('TÜPRAŞ STADYUMU  •  2 - 1', 512, 82);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 100px "Arial Black", Impact, sans-serif';
    ctx.fillText('BEŞİKTAŞ', 512, 194);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 84px "Arial Black", Impact, sans-serif';
    ctx.fillText('ŞAMPİYON!!', 512, 302);
  } else {
    ctx.fillStyle = '#facc15';
    ctx.font = '900 44px "Arial Black", Impact, sans-serif';
    ctx.fillText('DOLMABAHÇE\'DE TARİHİ AN!', 512, 84);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 94px "Arial Black", Impact, sans-serif';
    ctx.fillText('KARA KARTAL', 512, 194);
    ctx.fillStyle = '#ef4444';
    ctx.font = '900 72px "Arial Black", Impact, sans-serif';
    ctx.fillText('ŞAMPİYON 1903!', 512, 302);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeTuprasRoofSignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 1024, 160);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 1012, 148);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(18, 18, 18, 124);
  ctx.fillRect(988, 18, 18, 124);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 70px "Arial Black", Impact, sans-serif';
  ctx.fillText('TÜPRAŞ STADYUMU', 512, 82);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeDolmabahceSkyTexture(dramatic: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (dramatic) {
    grad.addColorStop(0.0, '#070b18');
    grad.addColorStop(0.35, '#172554');
    grad.addColorStop(0.68, '#334155');
    grad.addColorStop(0.88, '#9a3412');
    grad.addColorStop(1.0, '#0f172a');
  } else {
    grad.addColorStop(0.0, '#0a1228');
    grad.addColorStop(0.4, '#1b2b52');
    grad.addColorStop(0.72, '#3b3260');
    grad.addColorStop(0.92, '#7c3a4f');
    grad.addColorStop(1.0, '#1e293b');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Soft glowing Bosphorus twilight clouds
  for (let i = 0; i < 28; i++) {
    const cx = (i * 197 + 41) % 1024;
    const cy = 175 + ((i * 59) % 185);
    const rx = 75 + (i % 5) * 34;
    const ry = 20 + (i % 3) * 11;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    cg.addColorStop(0, dramatic ? 'rgba(254, 240, 138, 0.22)' : 'rgba(226, 232, 240, 0.16)');
    cg.addColorStop(0.55, 'rgba(148, 163, 184, 0.09)');
    cg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 90; i++) {
    ctx.fillRect((i * 313 + 31) % 1024, (i * 89 + 11) % 210, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePedestalPlaqueTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 236);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fde68a';
  ctx.font = '900 54px "Arial Black", Georgia, serif';
  ctx.fillText('BEŞİKTAŞ', 256, 84);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 38px "Arial Black", sans-serif';
  ctx.fillText('KARTAL HEYKELİ', 256, 150);
  ctx.fillStyle = '#ef4444';
  ctx.font = '900 34px "Arial Black", sans-serif';
  ctx.fillText('★  1903  ★', 256, 206);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCafeTvTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 288;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 512, 288);
  // Top breaking sports news bar
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 512, 54);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 28px "Arial Black", sans-serif';
  ctx.fillText('SON DAKİKA  •  CANLI', 256, 28);
  // Main score headline
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 58px "Arial Black", sans-serif';
  ctx.fillText('BJK  2 - 1', 256, 128);
  ctx.fillStyle = '#facc15';
  ctx.font = '900 44px "Arial Black", sans-serif';
  ctx.fillText('BEŞİKTAŞ ŞAMPİYON!', 256, 214);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Engine V26 — Colossal Sculpted Articulated 3D Black Eagle (`DevKaraKartal3D`)
 * - 12-metre broad feathered wingspan when scale=1.0!
 * - Articulated inner/outer wings + 5 spread primary pinion feathers per side
 * - High-contrast obsidian body + white crown/shoulder highlights (NEVER dark mush!)
 * - Supports `bronzeMode` for the living Beşiktaş Meydanı Bronze Kartal Heykeli!
 */
export const DevKaraKartal3D: React.FC<{
  frame: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  flapSpeed?: number;
  flapAmp?: number;
  perched?: boolean;
  bronzeMode?: boolean;
  carryTrophy?: boolean;
}> = ({
  frame,
  position = [0, 8, -4],
  rotation = [0, 0, 0],
  scale = 1,
  flapSpeed = 6.5,
  flapAmp = 0.52,
  perched = false,
  bronzeMode = false,
  carryTrophy = false,
}) => {
  const t = frame / 60;
  const wingFlap = perched ? -0.35 + Math.sin(t * 2.2) * 0.08 : Math.sin(t * flapSpeed) * flapAmp;
  const outerBend = perched ? -0.45 : Math.sin(t * flapSpeed - 0.65) * (flapAmp * 0.62);
  const headBob = Math.sin(t * 3.2) * 0.05;

  // IBL-safe luminous materials (metalness <= 0.52 so bronze/obsidian NEVER renders black!)
  const bodyCol = bronzeMode ? '#a86b2d' : '#181c24';
  const bodyEmissive = bronzeMode ? '#451a03' : '#0f172a';
  const featherLightCol = bronzeMode ? '#eab308' : '#e2e8f0';
  const beakCol = bronzeMode ? '#facc15' : '#f59e0b';
  const eyeCol = bronzeMode ? '#fef08a' : '#fbbf24';
  const met = bronzeMode ? 0.52 : 0.18;
  const rough = bronzeMode ? 0.32 : 0.48;

  const renderWing = (side: -1 | 1) => (
    <group
      key={side}
      position={[side * 0.95, 0.35, 0.25]}
      rotation={[0.08, side * 0.1, side * wingFlap]}
    >
      {/* Inner strong wing arm */}
      <mesh position={[side * 1.45, 0, 0]} castShadow>
        <boxGeometry args={[3.0, 0.34, 1.55]} />
        <meshStandardMaterial color={bodyCol} emissive={bodyEmissive} emissiveIntensity={0.28} metalness={met} roughness={rough} />
      </mesh>
      {/* Bright leading-edge wing trim (crisp silhouette against twilight sky!) */}
      <mesh position={[side * 1.45, 0.14, 0.68]}>
        <boxGeometry args={[2.95, 0.14, 0.26]} />
        <meshStandardMaterial color={featherLightCol} emissive={featherLightCol} emissiveIntensity={bronzeMode ? 0.25 : 0.18} metalness={met} roughness={0.35} />
      </mesh>

      {/* Outer articulated wingtip + 5 spread primary flight feathers! */}
      <group position={[side * 2.85, 0, -0.05]} rotation={[0, side * -0.14, side * outerBend]}>
        <mesh position={[side * 1.2, 0, 0.05]} castShadow>
          <boxGeometry args={[2.45, 0.24, 1.32]} />
          <meshStandardMaterial color={bodyCol} emissive={bodyEmissive} emissiveIntensity={0.25} metalness={met} roughness={rough} />
        </mesh>
        {[0, 1, 2, 3, 4].map((fi) => {
          const zOff = 0.45 - fi * 0.28;
          const yaw = side * (-0.08 - fi * 0.11);
          const len = 2.05 - fi * 0.22;
          return (
            <mesh
              key={fi}
              position={[side * (2.25 + (4 - fi) * 0.16), 0, zOff]}
              rotation={[0, yaw, 0]}
              castShadow
            >
              <boxGeometry args={[len, 0.11, 0.26]} />
              <meshStandardMaterial
                color={fi === 0 || fi === 2 ? featherLightCol : bodyCol}
                emissive={fi === 0 ? featherLightCol : bodyEmissive}
                emissiveIntensity={0.22}
                metalness={met}
                roughness={rough}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Sleek sculpted aerodynamic Eagle Torso */}
      <mesh rotation={[Math.PI / 2 - 0.16, 0, 0]} castShadow>
        <capsuleGeometry args={[0.92, 2.35, 10, 18]} />
        <meshStandardMaterial color={bodyCol} emissive={bodyEmissive} emissiveIntensity={0.28} metalness={met} roughness={rough} />
      </mesh>

      {/* White/Gold Regal Eagle Chest Plume Shield */}
      <mesh position={[0, -0.18, 0.88]} rotation={[0.42, 0, 0]}>
        <sphereGeometry args={[0.78, 16, 14]} />
        <meshStandardMaterial color={featherLightCol} emissive={featherLightCol} emissiveIntensity={0.16} metalness={met} roughness={0.38} />
      </mesh>

      {/* Fierce Articulated Eagle Head + Crown Plumes + Curved Golden Beak */}
      <group position={[0, 0.72 + headBob, 1.82]} rotation={[0.14, 0, 0]}>
        {/* Sculpted white/bronze eagle head */}
        <mesh castShadow>
          <sphereGeometry args={[0.62, 18, 16]} />
          <meshStandardMaterial color={featherLightCol} emissive={featherLightCol} emissiveIntensity={0.2} metalness={met} roughness={0.35} />
        </mesh>
        {/* Swept-back fierce crown feathers */}
        {[-0.22, 0, 0.22].map((cx, ci) => (
          <mesh key={ci} position={[cx, 0.44, -0.28]} rotation={[-0.65, 0, cx * -0.5]}>
            <coneGeometry args={[0.16, 0.72, 8]} />
            <meshStandardMaterial color={ci === 1 ? bodyCol : featherLightCol} metalness={met} roughness={rough} />
          </mesh>
        ))}
        {/* Sharp brow ridges for fierce Kara Kartal expression */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.34, 0.16, 0.46]} rotation={[0, s * 0.35, s * -0.32]}>
              <boxGeometry args={[0.32, 0.1, 0.22]} />
              <meshStandardMaterial color={bodyCol} roughness={0.4} />
            </mesh>
            {/* Glowing fierce amber eagle eyes! */}
            <mesh position={[s * 0.34, 0.04, 0.50]}>
              <sphereGeometry args={[0.13, 12, 10]} />
              <meshStandardMaterial color="#ffffff" emissive={eyeCol} emissiveIntensity={2.6} />
            </mesh>
          </group>
        ))}
        {/* Curved Golden Hooked Eagle Beak */}
        <mesh position={[0, -0.04, 0.78]} rotation={[Math.PI / 2 + 0.18, 0, 0]} castShadow>
          <coneGeometry args={[0.25, 0.72, 12]} />
          <meshStandardMaterial color={beakCol} emissive="#b45309" emissiveIntensity={0.35} metalness={0.45} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.22, 1.06]} rotation={[Math.PI / 2 + 0.75, 0, 0]}>
          <coneGeometry args={[0.14, 0.42, 10]} />
          <meshStandardMaterial color={beakCol} emissive="#b45309" emissiveIntensity={0.35} metalness={0.45} roughness={0.28} />
        </mesh>
      </group>

      {/* Left & Right Articulated Multi-Feather Wings */}
      {renderWing(-1)}
      {renderWing(1)}

      {/* Fanned Layered Black & White Tail Feathers */}
      <group position={[0, -0.08, -1.95]} rotation={[-0.18, 0, 0]}>
        {[-2, -1, 0, 1, 2].map((ti) => (
          <mesh
            key={ti}
            position={[ti * 0.34, 0, -0.52 + Math.abs(ti) * 0.12]}
            rotation={[0, ti * -0.18, 0]}
            castShadow
          >
            <boxGeometry args={[0.38, 0.1, 1.75]} />
            <meshStandardMaterial
              color={Math.abs(ti) === 1 ? featherLightCol : bodyCol}
              emissive={Math.abs(ti) === 1 ? featherLightCol : bodyEmissive}
              emissiveIntensity={0.18}
              metalness={met}
              roughness={rough}
            />
          </mesh>
        ))}
      </group>

      {/* Golden Articulated Talons */}
      {[-0.44, 0.44].map((tx, ti) => (
        <group key={ti} position={[tx, -0.95, 0.25]}>
          <mesh position={[0, -0.22, 0]} rotation={[0.2, 0, 0]}>
            <cylinderGeometry args={[0.12, 0.09, 0.62, 10]} />
            <meshStandardMaterial color={beakCol} metalness={0.45} roughness={0.3} />
          </mesh>
          {[-0.16, 0, 0.16].map((cx, ci) => (
            <mesh key={ci} position={[cx, -0.58, 0.16]} rotation={[0.7, 0, cx * -0.8]}>
              <coneGeometry args={[0.075, 0.44, 8]} />
              <meshStandardMaterial color="#fef08a" emissive="#d97706" emissiveIntensity={0.25} metalness={0.5} roughness={0.25} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Optional Golden Süper Lig Trophy with Siyah-Beyaz Ribbons clutched cleanly inside talons! */}
      {carryTrophy && (
        <BjkGoldenTrophy3D frame={frame} position={[0, -3.15, 0.22]} scale={1.18} />
      )}
    </group>
  );
};

/**
 * Supersonic Black-White-Gold Rocket Cone wrapping Orkun Kökçü's Top-Right Corner Penalty Missile!
 */
export const BjkRocketVFX3D: React.FC<{
  frame: number;
  position: [number, number, number];
  active: boolean;
}> = ({frame, position, active}) => {
  if (!active) return null;
  const t = frame / 60;
  // Oriented pointing along flight trajectory toward top-right corner (+0.32, +0.28, -1)
  return (
    <group position={position} rotation={[0.26, -0.32, 0]}>
      {/* Outer luminous white-silver Mach shock cone */}
      <mesh position={[0, 0, 0.72]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.82, 2.25, 20, 1, true]} />
        <meshBasicMaterial
          color="#f8fafc"
          transparent
          opacity={0.38}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Inner red-gold combustion jet */}
      <mesh position={[0, 0, 1.38]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.42, 2.85, 16, 1, true]} />
        <meshBasicMaterial
          color="#ef4444"
          transparent
          opacity={0.48}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Expanding supersonic shock rings */}
      {[0, 1, 2].map((i) => {
        const p = (t * 7.8 + i * 0.33) % 1;
        return (
          <mesh key={i} position={[0, 0, 0.3 + p * 2.6]}>
            <torusGeometry args={[0.44 + p * 0.86, 0.045, 8, 24]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? '#ffffff' : '#facc15'}
              transparent
              opacity={(1 - p) * 0.76}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export interface TuprasStadiumV26Props {
  frame: number;
  scoreboardMode?: 'tie' | 'champ' | 'eagle';
  netRipple?: number;
  goalCelebration?: number;
  crowdExcitement?: number;
  dramaticSky?: boolean;
}

/**
 * Engine V26 — 360° Living Tüpraş Stadyumu (Dolmabahçe, İstanbul)
 * - Exact-aligned white penalty spot at [0, 0, 0] and pro-scale 13.4 x 5.65 x 3.6 goal at z = -11.6!
 * - 180 animated Black-and-White cheering Beşiktaş fans waving Siyah-Beyaz scarves & 18 giant flags!
 * - Live scrolling LED perimeter boards + giant TÜPRAŞ STADYUMU sign + fireworks & stadium flares!
 */
export const TuprasStadiumV26: React.FC<TuprasStadiumV26Props> = ({
  frame,
  scoreboardMode = 'tie',
  netRipple = 0,
  goalCelebration = 0,
  crowdExcitement = 0.55,
  dramaticSky = false,
}) => {
  const t = frame / 60;
  const pitchTex = useMemo(() => makeTuprasPitchTexture(), []);
  const skyNormalTex = useMemo(() => makeDolmabahceSkyTexture(false), []);
  const skyDramaticTex = useMemo(() => makeDolmabahceSkyTexture(true), []);
  const ledNormalTex = useMemo(() => makeBjkLedTexture('normal'), []);
  const ledChampTex = useMemo(() => makeBjkLedTexture('champ'), []);
  const ledEagleTex = useMemo(() => makeBjkLedTexture('eagle'), []);
  const sbTieTex = useMemo(() => makeBjkScoreboardTexture('tie'), []);
  const sbChampTex = useMemo(() => makeBjkScoreboardTexture('champ'), []);
  const sbEagleTex = useMemo(() => makeBjkScoreboardTexture('eagle'), []);
  const roofSignTex = useMemo(() => makeTuprasRoofSignTexture(), []);

  const activeLedTex =
    scoreboardMode === 'eagle' ? ledEagleTex : scoreboardMode === 'champ' ? ledChampTex : ledNormalTex;
  activeLedTex.offset.x = (t * (scoreboardMode === 'tie' ? 0.16 : 0.42)) % 1;
  const activeSbTex =
    scoreboardMode === 'eagle' ? sbEagleTex : scoreboardMode === 'champ' ? sbChampTex : sbTieTex;

  // 174 Sculpted Living Beşiktaş Fans (Siyah-Beyaz jerseys + waving scarves) in full 360° closed bowl!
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
    const skins = ['#f2cca8', '#e5b58a', '#c98e62', '#f6d7b9', '#d8a47f'];
    const bjkShirts = ['#090d16', '#f8fafc', '#18181b', '#e2e8f0', '#dc2626', '#111827'];
    for (let tier = 0; tier < 3; tier++) {
      const count = 48 + tier * 10;
      const radius = 21.0 + tier * 3.4;
      const baseY = 1.4 + tier * 2.15;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + tier * 0.08;
        const x = Math.cos(ang) * radius;
        const z = -4.0 + Math.sin(ang) * radius;
        arr.push({
          x,
          y: baseY,
          z,
          rotY: Math.atan2(-x, -z),
          shirt: bjkShirts[(i + tier * 3) % bjkShirts.length],
          skin: skins[(i * 5 + tier) % skins.length],
          scarf: (i + tier) % 2 === 0 ? (i % 4 === 0 ? '#090d16' : '#ffffff') : null,
          phase: i * 0.42 + tier * 0.9,
          hasFlash: (i + tier * 7) % 9 === 0,
        });
      }
    }
    return arr;
  }, []);

  const giantFlags = useMemo(
    () =>
      Array.from({length: 18}).map((_, i) => {
        const ang = (i / 18) * Math.PI * 2;
        const radius = 24.8 + (i % 2) * 2.8;
        return {
          x: Math.cos(ang) * radius,
          y: 4.5 + (i % 2) * 1.6,
          z: -4.0 + Math.sin(ang) * radius,
          color: i % 3 === 0 ? '#dc2626' : i % 2 === 0 ? '#f8fafc' : '#111827',
          phase: i * 0.72,
        };
      }),
    [],
  );

  const confetti = useMemo(
    () =>
      Array.from({length: 84}).map((_, i) => ({
        x: Math.sin(i * 17.3) * 12.5,
        z: -12.0 + ((i * 29.7) % 22.0),
        speed: 1.9 + (i % 5) * 0.42,
        phase: i * 0.65,
        color: ['#ffffff', '#090d16', '#facc15', '#ef4444'][i % 4],
      })),
    [],
  );

  const goalZ = -11.6;
  const goalW = 13.4;
  const goalH = 5.65;
  const goalD = 3.6;

  return (
    <group>
      {/* 1. DOLMABAHÇE TWILIGHT SKY DOME */}
      <mesh rotation={[0, t * 0.015, 0]}>
        <sphereGeometry args={[95, 32, 20]} />
        <meshBasicMaterial map={dramaticSky ? skyDramaticTex : skyNormalTex} side={THREE.BackSide} />
      </mesh>

      {/* 2. EXACT-ALIGNED TÜPRAŞ STADYUMU MOWED GRASS PITCH (Spot strictly at [0,0,0], Goal at z=-11.6!) */}
      <mesh position={[0, -0.05, 1.2]} receiveShadow>
        <boxGeometry args={[38, 0.1, 38]} />
        <meshStandardMaterial map={pitchTex} roughness={0.86} metalness={0.02} />
      </mesh>
      <mesh position={[0, -0.09, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[52, 48]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>

      {/* 3. REALISTIC PRO-SCALE 3D CHAMPIONSHIP GOAL (13.4 x 5.65 x 3.6) + TOP-RIGHT NET BULGE! */}
      <group position={[0, 0, goalZ]}>
        <mesh position={[-goalW / 2, goalH / 2, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, goalH, 18]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.24} metalness={0.3} clearcoat={0.45} />
        </mesh>
        <mesh position={[goalW / 2, goalH / 2, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, goalH, 18]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.24} metalness={0.3} clearcoat={0.45} />
        </mesh>
        <mesh position={[0, goalH, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, goalW + 0.32, 18]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.24} metalness={0.3} clearcoat={0.45} />
        </mesh>
        {[-goalW / 2, goalW / 2].map((gx, i) => (
          <group key={i} position={[gx, 0, 0]}>
            <mesh position={[0, goalH, 0]}>
              <sphereGeometry args={[0.175, 12, 12]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.08, -goalD / 2]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.075, 0.075, goalD, 10]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.45} />
            </mesh>
            <mesh position={[0, goalH - 0.25, -goalD * 0.42]} rotation={[Math.PI / 2 + 0.12, 0, 0]}>
              <cylinderGeometry args={[0.065, 0.065, goalD * 0.88, 10]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.35} metalness={0.5} />
            </mesh>
            <mesh position={[0, goalH / 2, -goalD * 0.92]} rotation={[-0.14, 0, 0]}>
              <cylinderGeometry args={[0.07, 0.07, goalH + 0.2, 10]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.35} metalness={0.5} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.08, -goalD]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.075, 0.075, goalW, 12]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.45} />
        </mesh>

        {/* Multi-Grid Goal Net (bulges vividly at TOP-RIGHT corner frac=0.84 on Orkun's rocket!) */}
        {Array.from({length: 19}).map((_, i) => {
          const frac = i / 18;
          const x = -goalW / 2 + frac * goalW;
          const distToTopRight = Math.abs(frac - 0.84);
          const bulge =
            netRipple * Math.exp(-distToTopRight * 4.5) * (1.3 + Math.sin(t * 28 + i) * 0.25);
          return (
            <mesh key={`v_${i}`} position={[x, goalH / 2, -goalD - bulge * 0.65]}>
              <cylinderGeometry args={[0.02, 0.02, goalH, 6]} />
              <meshBasicMaterial color="#e2e8f0" transparent opacity={0.82} />
            </mesh>
          );
        })}
        {Array.from({length: 10}).map((_, j) => {
          const y = 0.35 + (j / 9) * (goalH - 0.45);
          const bulge = netRipple * (j / 9) * (0.95 + Math.sin(t * 24 + j) * 0.2);
          return (
            <mesh key={`h_${j}`} position={[0, y, -goalD - bulge * 0.6]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.02, 0.02, goalW, 6]} />
              <meshBasicMaterial color="#e2e8f0" transparent opacity={0.78} />
            </mesh>
          );
        })}
        {[-goalW / 2, goalW / 2].map((sx, si) => (
          <mesh key={`snet_${si}`} position={[sx, goalH / 2, -goalD / 2]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[goalD, goalH]} />
            <meshStandardMaterial color="#f1f5f9" transparent opacity={0.18} side={THREE.DoubleSide} />
          </mesh>
        ))}
        <mesh position={[0, goalH / 2, -goalD - netRipple * 0.4]}>
          <planeGeometry args={[goalW, goalH]} />
          <meshStandardMaterial color="#f1f5f9" transparent opacity={0.2} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, goalH, -goalD / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[goalW, goalD]} />
          <meshStandardMaterial color="#f1f5f9" transparent opacity={0.18} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* 4. FLUTTERING SİYAH-BEYAZ CORNER FLAGS */}
      {[-15.5, 15.5].map((fx, i) => (
        <group key={i} position={[fx, 0, goalZ]}>
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.04, 0.045, 2.1, 10]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh
            position={[0.35, 1.82, Math.sin(t * 7.5 + i) * 0.08]}
            rotation={[0, Math.sin(t * 7.5 + i) * 0.28, 0]}
          >
            <boxGeometry args={[0.72, 0.46, 0.03]} />
            <meshStandardMaterial color={i === 0 ? '#090d16' : '#f8fafc'} />
          </mesh>
        </group>
      ))}

      {/* 5. SCROLLING LED PERIMETER ADVERTISING BOARDS (360° Enclosure) */}
      {[
        {pos: [0, 0.85, -18.8] as [number, number, number], rotY: 0, w: 35},
        {pos: [-18.2, 0.85, -3.0] as [number, number, number], rotY: Math.PI / 2, w: 32},
        {pos: [18.2, 0.85, -3.0] as [number, number, number], rotY: -Math.PI / 2, w: 32},
        {pos: [0, 0.85, 13.5] as [number, number, number], rotY: Math.PI, w: 35},
      ].map((b, bi) => (
        <mesh key={bi} position={b.pos} rotation={[0, b.rotY, 0]}>
          <planeGeometry args={[b.w, 1.65]} />
          <meshStandardMaterial
            map={activeLedTex}
            emissiveMap={activeLedTex}
            emissive="#ffffff"
            emissiveIntensity={0.62}
            roughness={0.28}
          />
        </mesh>
      ))}

      {/* 6. 360° MULTI-TIER STADIUM STANDS + GIANT TÜPRAŞ SIGN + JUMBOTRON SCOREBOARD! */}
      {[0, 1, 2].map((tier) => (
        <mesh key={tier} position={[0, 0.9 + tier * 2.15, -4.0]}>
          <cylinderGeometry args={[20.2 + tier * 3.4, 20.8 + tier * 3.4, 1.5, 48, 1, true]} />
          <meshStandardMaterial
            color={tier % 2 === 0 ? '#0f172a' : '#1e293b'}
            side={THREE.DoubleSide}
            roughness={0.86}
          />
        </mesh>
      ))}
      {/* Iconic White-Red Glowing Stadium Upper Roof Ring */}
      <mesh position={[0, 8.6, -4.0]}>
        <cylinderGeometry args={[29.4, 29.4, 0.72, 48, 1, true]} />
        <meshStandardMaterial
          color="#f8fafc"
          emissive={goalCelebration > 0.1 ? '#f8fafc' : '#cbd5e1'}
          emissiveIntensity={goalCelebration > 0.1 ? 1.45 : 0.85}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Prominent "TÜPRAŞ STADYUMU" Fascia Roof Sign */}
      <group position={[0, 15.8, -24.8]}>
        <mesh>
          <boxGeometry args={[16.8, 2.5, 0.65]} />
          <meshStandardMaterial color="#090d16" roughness={0.4} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.36]}>
          <planeGeometry args={[16.2, 2.25]} />
          <meshStandardMaterial
            map={roofSignTex}
            emissiveMap={roofSignTex}
            emissive="#ffffff"
            emissiveIntensity={0.72}
          />
        </mesh>
      </group>

      {/* Giant Illuminated Jumbotron Scoreboard Behind Goal */}
      <group position={[0, 11.4, -24.4]}>
        <mesh>
          <boxGeometry args={[13.2, 5.0, 0.8]} />
          <meshStandardMaterial color="#090d16" metalness={0.45} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.44]}>
          <planeGeometry args={[12.4, 4.45]} />
          <meshStandardMaterial
            map={activeSbTex}
            emissiveMap={activeSbTex}
            emissive="#ffffff"
            emissiveIntensity={0.82}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* 7. 174 ANIMATED SİYAH-BEYAZ CHEERING FANS + 18 SWAYING GIANT FLAGS! */}
      {crowd.map((fan, i) => {
        const wave = Math.max(0, Math.sin(t * (5.4 + crowdExcitement * 3.8) - fan.phase * 0.7));
        const jumpY = wave * (0.3 + crowdExcitement * 0.38);
        const armWave = Math.sin(t * 8.8 + fan.phase) * 0.34;
        const flash = fan.hasFlash && Math.sin(t * 9.5 + fan.phase * 2.7) > 0.88 - goalCelebration * 0.25;
        return (
          <group key={i} position={[fan.x, fan.y + jumpY, fan.z]} rotation={[0, fan.rotY, 0]}>
            <mesh position={[0, 0.88, 0]}>
              <capsuleGeometry args={[0.34, 0.48, 4, 8]} />
              <meshStandardMaterial color={fan.shirt} roughness={0.75} />
            </mesh>
            <mesh position={[0, 1.62, 0]}>
              <sphereGeometry args={[0.28, 10, 8]} />
              <meshStandardMaterial color={fan.skin} roughness={0.62} />
            </mesh>
            <mesh position={[-0.45, 1.48, 0.1]} rotation={[0, 0, 0.42 + armWave]}>
              <capsuleGeometry args={[0.1, 0.56, 4, 6]} />
              <meshStandardMaterial color={fan.shirt} roughness={0.75} />
            </mesh>
            <mesh position={[0.45, 1.48, 0.1]} rotation={[0, 0, -0.42 - armWave]}>
              <capsuleGeometry args={[0.1, 0.56, 4, 6]} />
              <meshStandardMaterial color={fan.shirt} roughness={0.75} />
            </mesh>
            {fan.scarf && (
              <mesh
                position={[0, 2.02 + Math.sin(t * 9 + fan.phase) * 0.12, 0.14]}
                rotation={[0, 0, Math.sin(t * 8 + fan.phase) * 0.18]}
              >
                <boxGeometry args={[1.18, 0.2, 0.06]} />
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

      {giantFlags.map((fl, i) => {
        const sway = Math.sin(t * (4.0 + crowdExcitement * 2.6) + fl.phase) * 0.44;
        return (
          <group key={i} position={[fl.x, fl.y, fl.z]} rotation={[0, 0, sway]}>
            <mesh position={[0, 2.1, 0]}>
              <cylinderGeometry args={[0.045, 0.055, 4.4, 8]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
            </mesh>
            <mesh position={[1.15, 3.55, Math.sin(t * 8 + fl.phase) * 0.14]}>
              <boxGeometry args={[2.25, 1.4, 0.06]} />
              <meshStandardMaterial color={fl.color} emissive={fl.color} emissiveIntensity={0.2} roughness={0.55} />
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
            <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.38} />
          </mesh>
          <mesh position={[0, 22, 0.5]} rotation={[0.35, 0, 0]}>
            <boxGeometry args={[4.4, 2.2, 0.5]} />
            <meshStandardMaterial color="#ffffff" emissive="#fef9c3" emissiveIntensity={2.0} />
          </mesh>
          <mesh position={[0, 13.5, 7.5]} rotation={[-0.65, 0, 0]}>
            <coneGeometry args={[5.5, 22, 16, 1, true]} />
            <meshBasicMaterial
              color="#f8fafc"
              transparent
              opacity={0.04}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {/* 9. SİYAH-BEYAZ CHAMPIONSHIP FIREWORKS, DOLMABAHÇE FLARES & CONFETTI RAIN! */}
      {goalCelebration > 0.05 && (
        <group>
          {[
            {x: -11.5, y: 17.2, z: -20.5, col: '#ffffff', phase: 0.0},
            {x: 11.2, y: 18.2, z: -21.0, col: '#facc15', phase: 0.31},
            {x: -4.2, y: 19.6, z: -22.2, col: '#ef4444', phase: 0.63},
            {x: 5.8, y: 16.4, z: -19.5, col: '#ffffff', phase: 0.18},
          ].map((fw, fwi) => {
            const fp = (t * 0.72 + fw.phase) % 1;
            const burstR = fp * 4.4;
            const fade = Math.max(0, 1 - fp * 1.15) * goalCelebration;
            if (fade <= 0.02) return null;
            return (
              <group key={`fw_${fwi}`} position={[fw.x, fw.y, fw.z]}>
                {Array.from({length: 14}).map((_, si) => {
                  const theta = (si / 14) * Math.PI * 2;
                  const phi = ((si % 3) - 1) * 0.55;
                  return (
                    <mesh
                      key={si}
                      position={[
                        Math.cos(theta) * Math.cos(phi) * burstR,
                        Math.sin(phi) * burstR - fp * fp * 1.1,
                        Math.sin(theta) * Math.cos(phi) * burstR * 0.5,
                      ]}
                    >
                      <sphereGeometry args={[0.18 * fade + 0.05, 6, 6]} />
                      <meshBasicMaterial
                        color={si % 3 === 0 ? '#ffffff' : fw.col}
                        transparent
                        opacity={fade}
                        blending={THREE.AdditiveBlending}
                        depthWrite={false}
                      />
                    </mesh>
                  );
                })}
              </group>
            );
          })}

          {[-14, -9.5, -5, 0, 5, 9.5, 14].map((fx, i) => (
            <group key={i} position={[fx, 4.6, -21.0]}>
              <mesh>
                <sphereGeometry args={[0.52 * goalCelebration, 12, 10]} />
                <meshStandardMaterial
                  color="#ffffff"
                  emissive={i % 2 === 0 ? '#f8fafc' : '#ef4444'}
                  emissiveIntensity={2.6 * goalCelebration}
                />
              </mesh>
              <mesh position={[Math.sin(t * 2 + i) * 0.45, 1.6 + ((t * 1.8 + i) % 2.6), 0]}>
                <sphereGeometry args={[1.55 * goalCelebration, 10, 8]} />
                <meshBasicMaterial
                  color={i % 2 === 0 ? '#f8fafc' : '#ef4444'}
                  transparent
                  opacity={0.2 * goalCelebration}
                  depthWrite={false}
                />
              </mesh>
            </group>
          ))}

          {confetti.map((cf, i) => {
            const y = 11.8 - ((t * cf.speed + cf.phase * 2.1) % 11.4);
            const x = cf.x + Math.sin(t * 3.5 + cf.phase) * 0.85;
            return (
              <mesh
                key={i}
                position={[x, y, cf.z]}
                rotation={[t * 4.5 + cf.phase, t * 3.2 + i, t * 2.8]}
              >
                <boxGeometry args={[0.21, 0.095, 0.03]} />
                <meshStandardMaterial color={cf.color} emissive={cf.color} emissiveIntensity={0.35 * goalCelebration} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

export interface BesiktasMeydaniV26Props {
  frame: number;
  /** 0 = resting bronze statue on pedestal, 1 = flying dramatically into the sky! */
  statueTakeoff: number;
  /** 0..1 intensity of Siyah-Beyaz Bosphorus Bridge light show & ferry horn rings */
  bosphorusCelebrate: number;
}

/**
 * Engine V26 — 360° Beşiktaş Meydanı (Köyiçi) + Living Bronze Kartal Heykeli +
 * Siyah-Beyaz 15 Temmuz Boğaz Köprüsü + Şehir Hatları Vapuru!
 */
export const BesiktasMeydaniV26: React.FC<BesiktasMeydaniV26Props> = ({
  frame,
  statueTakeoff,
  bosphorusCelebrate,
}) => {
  const t = frame / 60;
  const skyTex = useMemo(() => makeDolmabahceSkyTexture(true), []);
  const plaqueTex = useMemo(() => makePedestalPlaqueTexture(), []);

  // Statue smoothly cracks free and blasts skyward!
  const takeoffEase = statueTakeoff * statueTakeoff * (3 - 2 * statueTakeoff);
  const eagleY = 4.65 + takeoffEase * 7.8;
  const eagleZ = -2.5 - takeoffEase * 4.2;
  const eaglePitch = -0.05 - takeoffEase * 0.34;

  // Ferry smoothly glides right across center of the Bosphorus shot during Act 3B (f=1838..2045)!
  const ferryProgress = Math.max(0, Math.min(1, (frame - 1825) / 225));
  const ferryX = -6.8 + ferryProgress * 13.6;

  return (
    <group>
      {/* 1. 360° ISTANBUL TWILIGHT SKY DOME */}
      <mesh rotation={[0, t * 0.012, 0]}>
        <sphereGeometry args={[120, 32, 20]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} />
      </mesh>

      {/* 2. BEŞİKTAŞ MEYDANI STONE-PAVED WATERFRONT PLAZA (z = -12 .. +18) */}
      <mesh position={[0, -0.1, 3]} receiveShadow>
        <boxGeometry args={[62, 0.2, 30]} />
        <meshStandardMaterial color="#475569" roughness={0.82} />
      </mesh>
      {/* Decorative granite stone plaza radial pavers around the Kartal Heykeli */}
      <mesh position={[0, 0.02, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[2.9, 6.2, 36]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.03, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[6.2, 6.9, 36]} />
        <meshStandardMaterial color="#1e293b" roughness={0.78} />
      </mesh>

      {/* Waterfront Stone Quayside Wall & Classic Black Iron Istanbul Railings at z = -11.8 */}
      <mesh position={[0, 0.55, -11.8]} castShadow receiveShadow>
        <boxGeometry args={[62, 1.1, 0.85]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.75} />
      </mesh>
      {Array.from({length: 25}).map((_, i) => (
        <mesh key={i} position={[-24 + i * 2.0, 1.45, -11.8]}>
          <cylinderGeometry args={[0.045, 0.055, 0.9, 8]} />
          <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 1.88, -11.8]}>
        <boxGeometry args={[52, 0.09, 0.12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.45} />
      </mesh>

      {/* Classic Warm Glowing Istanbul Promenade Street Lamps */}
      {[-11.5, -5.8, 5.8, 11.5].map((lx, i) => (
        <group key={i} position={[lx, 0, -10.8]}>
          <mesh position={[0, 2.7, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.14, 5.4, 10]} />
            <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.45} />
          </mesh>
          <mesh position={[0, 5.55, 0]}>
            <sphereGeometry args={[0.38, 14, 12]} />
            <meshStandardMaterial color="#fef9c3" emissive="#fbbf24" emissiveIntensity={1.9} />
          </mesh>
        </group>
      ))}

      {/* Flanking Historic Beşiktaş Apartment Facades (360° cozy urban enclosure!) */}
      {[
        {x: -18.5, z: -2.5, h: 12.5, col: '#d6d3d1'},
        {x: -18.8, z: 7.5, h: 10.8, col: '#e7e5e4'},
        {x: 18.5, z: -2.5, h: 13.0, col: '#cbd5e1'},
        {x: 18.8, z: 7.5, h: 11.2, col: '#e2e8f0'},
      ].map((b, bi) => (
        <group key={bi} position={[b.x, b.h / 2, b.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[7.5, b.h, 8.8]} />
            <meshStandardMaterial color={b.col} roughness={0.85} />
          </mesh>
          {/* Glowing warm evening apartment windows */}
          {[-2.2, 0, 2.2].map((wz, wi) =>
            [1.6, -1.4, -4.0].map((wy, hi) => (
              <mesh
                key={`${wi}_${hi}`}
                position={[b.x < 0 ? 3.78 : -3.78, wy + 1.4, wz]}
                rotation={[0, b.x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
              >
                <planeGeometry args={[1.35, 1.65]} />
                <meshStandardMaterial
                  color="#fef3c7"
                  emissive="#f59e0b"
                  emissiveIntensity={(wi + hi + bi) % 3 === 0 ? 0.95 : 0.25}
                />
              </mesh>
            )),
          )}
        </group>
      ))}

      {/* 3. MARBLE KARTAL HEYKELİ PEDESTAL + LIVING BRONZE EAGLE STATUE BREAKING FREE! */}
      <group position={[0, 0, -2.5]}>
        {/* 2-stepped octagonal white marble base */}
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.8, 3.1, 0.56, 8]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.15, 2.45, 0.42, 8]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.48} />
        </mesh>
        {/* Main sculpted dark-marble granite plinth */}
        <mesh position={[0, 2.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.55, 2.45, 2.55]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.18} />
        </mesh>
        {/* Embossed "BEŞİKTAŞ • KARTAL HEYKELİ • 1903" Front Plaque */}
        <mesh position={[0, 2.1, 1.3]}>
          <planeGeometry args={[2.15, 1.1]} />
          <meshStandardMaterial map={plaqueTex} emissiveMap={plaqueTex} emissive="#ffffff" emissiveIntensity={0.35} />
        </mesh>
        {/* Top marble cap */}
        <mesh position={[0, 3.45, 0]} castShadow>
          <boxGeometry args={[2.85, 0.34, 2.85]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.42} />
        </mesh>

        {/* Glowing Energy Takeoff Shockwave Ring when the Bronze Eagle Statue breaks free! */}
        {statueTakeoff > 0.04 && (
          <group position={[0, 3.72, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.5 + takeoffEase * 4.5, 0.14 * (1 - takeoffEase * 0.6), 10, 32]} />
              <meshBasicMaterial
                color="#fef08a"
                transparent
                opacity={Math.max(0, (1 - takeoffEase * 0.85) * 0.9)}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            {/* Flying marble dust chunks */}
            {[0, 1, 2, 3, 4, 5].map((ci) => {
              const ang = (ci / 6) * Math.PI * 2 + t * 2.5;
              const rad = 1.2 + takeoffEase * 3.8;
              return (
                <mesh
                  key={ci}
                  position={[Math.cos(ang) * rad, takeoffEase * 2.2, Math.sin(ang) * rad]}
                  rotation={[t * 6 + ci, t * 4, ci]}
                >
                  <dodecahedronGeometry args={[0.24 * (1 - takeoffEase * 0.45), 0]} />
                  <meshStandardMaterial color="#f8fafc" emissive="#facc15" emissiveIntensity={0.45} />
                </mesh>
              );
            })}
          </group>
        )}
      </group>

      {/* THE LIVING BRONZE KARTAL HEYKELİ SPREADING WINGS & BLASTING INTO THE SKY! */}
      <DevKaraKartal3D
        frame={frame}
        position={[0, eagleY, eagleZ]}
        rotation={[eaglePitch, Math.sin(t * 1.4) * 0.12, 0]}
        scale={0.78 + takeoffEase * 0.36}
        flapSpeed={8.5}
        flapAmp={0.56}
        perched={statueTakeoff < 0.05}
        bronzeMode={true}
      />

      {/* 4. SHIMMERING BOSPHORUS STRAIT WATER + ASIAN SHORE CITY LIGHTS */}
      <mesh position={[0, -0.35, -52]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[180, 82]} />
        <meshPhysicalMaterial
          color="#0c2240"
          roughness={0.22}
          metalness={0.38}
          clearcoat={0.75}
          clearcoatRoughness={0.18}
        />
      </mesh>
      {/* Distant Üsküdar / Asian Shore Silhouette & Glowing City Lights */}
      <mesh position={[0, 2.2, -78]}>
        <boxGeometry args={[160, 5.5, 6]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>
      {Array.from({length: 34}).map((_, i) => (
        <mesh key={i} position={[-66 + i * 4.0, 1.4 + (i % 4) * 0.75, -74.5]}>
          <sphereGeometry args={[0.24, 6, 6]} />
          <meshBasicMaterial color={i % 3 === 0 ? '#ffffff' : '#fde68a'} />
        </mesh>
      ))}

      {/* 5. ICONIC 15 TEMMUZ BOĞAZ KÖPRÜSÜ LIT UP IN SİYAH-BEYAZ!! (z = -46) */}
      <group position={[0, 0, -46]}>
        {/* Main horizontal bridge roadway deck */}
        <mesh position={[0, 9.2, 0]}>
          <boxGeometry args={[96, 1.15, 2.6]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.35} />
        </mesh>

        {/* Animated SİYAH-BEYAZ Alternating Bridge LED Strip Panels! */}
        {Array.from({length: 24}).map((_, i) => {
          const isWhite = ((i + Math.floor(t * 4.5)) % 2) === 0;
          return (
            <mesh key={i} position={[-44 + i * 3.82, 9.2, 1.38]}>
              <boxGeometry args={[3.55, 0.85, 0.14]} />
              <meshStandardMaterial
                color={isWhite ? '#ffffff' : '#090d16'}
                emissive={isWhite ? '#f8fafc' : '#1e293b'}
                emissiveIntensity={isWhite ? 1.35 + bosphorusCelebrate * 0.85 : 0.15}
              />
            </mesh>
          );
        })}

        {/* Twin Towering Illuminated Bridge H-Pylons framed cleanly inside 9:16! */}
        {[-12.5, 12.5].map((px, pi) => (
          <group key={pi} position={[px, 0, 0]}>
            {[-1.35, 1.35].map((ox, oi) => (
              <mesh key={oi} position={[ox, 15.5, 0]}>
                <boxGeometry args={[1.05, 31, 1.3]} />
                <meshStandardMaterial
                  color="#f8fafc"
                  emissive="#cbd5e1"
                  emissiveIntensity={0.48 + bosphorusCelebrate * 0.3}
                />
              </mesh>
            ))}
            {/* Horizontal H-crossbeams */}
            {[16.5, 22.8, 29.2].map((cy, ci) => (
              <mesh key={ci} position={[0, cy, 0]}>
                <boxGeometry args={[3.7, 1.05, 1.15]} />
                <meshStandardMaterial color="#f8fafc" emissive="#e2e8f0" emissiveIntensity={0.55} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Continuous Parabolic Main Suspension Cable + Vertical Hanger Cables! */}
        {Array.from({length: 25}).map((_, i) => {
          const x = -12.5 + (i / 24) * 25.0;
          const u = x / 12.5;
          const cableY = 11.2 + u * u * 18.2;
          const hangerH = Math.max(1.2, cableY - 9.4);
          // Connect to next cable node so the parabolic catenary suspension curve is solid & unmistakable!
          const nextX = i < 24 ? -12.5 + ((i + 1) / 24) * 25.0 : x;
          const nextU = nextX / 12.5;
          const nextY = 11.2 + nextU * nextU * 18.2;
          const dx = nextX - x;
          const dy = nextY - cableY;
          const segLen = Math.hypot(dx, dy);
          const segAng = Math.atan2(dy, dx);
          return (
            <group key={i}>
              {i < 24 && (
                <mesh position={[(x + nextX) / 2, (cableY + nextY) / 2, 0.8]} rotation={[0, 0, segAng]}>
                  <boxGeometry args={[segLen + 0.14, 0.34, 0.34]} />
                  <meshStandardMaterial color="#f8fafc" emissive="#f8fafc" emissiveIntensity={0.75} />
                </mesh>
              )}
              <mesh position={[x, cableY, 0.85]}>
                <sphereGeometry args={[0.24, 8, 8]} />
                <meshBasicMaterial color={i % 2 === 0 ? '#ffffff' : '#facc15'} />
              </mesh>
              {i % 2 === 0 && (
                <mesh position={[x, 9.4 + hangerH / 2, 0.8]}>
                  <cylinderGeometry args={[0.065, 0.065, hangerH, 6]} />
                  <meshBasicMaterial color={i % 4 === 0 ? '#f8fafc' : '#94a3b8'} />
                </mesh>
              )}
            </group>
          );
        })}
      </group>

      {/* 6. AUTHENTIC SİYAH-BEYAZ ISTANBUL ŞEHİR HATLARI VAPURU BLASTING ITS HORN! */}
      <group position={[ferryX, 0.15 + Math.sin(t * 3.0) * 0.12, -23.5]} rotation={[0, 0, Math.sin(t * 2.4) * 0.025]}>
        {/* Sleek Black Lower Hull */}
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[9.4, 1.35, 3.0]} />
          <meshStandardMaterial color="#090d16" roughness={0.48} />
        </mesh>
        {/* Crisp Matte-White Upper Passenger Deck (zero bloom washout!) */}
        <mesh position={[0, 1.85, 0]} castShadow>
          <boxGeometry args={[8.0, 1.25, 2.7]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.62} />
        </mesh>
        {/* Black horizontal stripe along deck */}
        <mesh position={[0, 1.34, 1.37]}>
          <boxGeometry args={[8.04, 0.22, 0.04]} />
          <meshStandardMaterial color="#090d16" roughness={0.45} />
        </mesh>
        {/* Upper Wheelhouse Cabin */}
        <mesh position={[0.4, 2.95, 0]} castShadow>
          <boxGeometry args={[5.2, 1.0, 2.2]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.62} />
        </mesh>
        {/* Glowing Warm Ferry Cabin Windows */}
        {[-2.8, -1.4, 0, 1.4, 2.8].map((wx, wi) => (
          <mesh key={wi} position={[wx, 1.92, 1.38]}>
            <planeGeometry args={[0.92, 0.58]} />
            <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={1.15} />
          </mesh>
        ))}
        {/* Iconic Twin Black-White-Yellow Smokestack Funnel */}
        <group position={[-0.6, 4.1, 0]}>
          <mesh>
            <cylinderGeometry args={[0.46, 0.56, 1.8, 14]} />
            <meshStandardMaterial color="#facc15" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.48, 0.48, 0.52, 14]} />
            <meshStandardMaterial color="#090d16" roughness={0.4} />
          </mesh>
          {/* Expanding 3D White Horn Sound / Steam Rings! */}
          {bosphorusCelebrate > 0.1 &&
            [0, 1, 2].map((ri) => {
              const p = (t * 2.8 + ri * 0.33) % 1;
              return (
                <mesh key={ri} position={[0, 1.2 + p * 3.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.45 + p * 1.4, 0.09, 8, 20]} />
                  <meshBasicMaterial
                    color="#ffffff"
                    transparent
                    opacity={(1 - p) * 0.78 * bosphorusCelebrate}
                  />
                </mesh>
              );
            })}
        </group>
      </group>
    </group>
  );
};

/**
 * Engine V26 — Grounded Turkish Café Furniture & Live BJK Champion TV Screen
 * Mount cleanly inside `CozyCinemaCafeV21` (ZERO floating chairs or street-cafe bugs!)
 */
export const RivalCafePropsV26: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / 60;
  const tvTex = useMemo(() => makeCafeTvTexture(), []);

  return (
    <group>
      {/* Solid Warm Walnut Café Table at [0, 0, 0.55] (cleanly in front of GS & FB fans seated at z = -0.75!) */}
      <group position={[0, 0, 0.55]}>
        <mesh position={[0, 1.62, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 0.18, 1.8]} />
          <meshStandardMaterial color="#5c361a" roughness={0.42} />
        </mesh>
        {[-1.85, 1.85].map((lx, i) => (
          <mesh key={i} position={[lx, 0.8, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.12, 1.6, 12]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.45} />
          </mesh>
        ))}

        {/* Two Authentic Turkish İnce Belli Çay Bardağı (Tulip Tea Glasses) + Saucers! */}
        {[-1.25, 1.25].map((cx, ci) => (
          <group key={ci} position={[cx, 1.72, -0.15]}>
            {/* White porcelain saucer */}
            <mesh position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.28, 0.2, 0.05, 18]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.22} />
            </mesh>
            {/* Glowing crimson-amber Turkish black tea inside glass */}
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.14, 0.11, 0.34, 14]} />
              <meshStandardMaterial color="#991b1b" emissive="#7f1d1d" emissiveIntensity={0.25} roughness={0.18} />
            </mesh>
            {/* Crystal glass outer rim */}
            <mesh position={[0, 0.26, 0]}>
              <cylinderGeometry args={[0.16, 0.12, 0.42, 14, 1, true]} />
              <meshPhysicalMaterial color="#ffffff" transparent opacity={0.35} roughness={0.1} />
            </mesh>
            {/* Rising gentle tea steam wisp */}
            <mesh position={[Math.sin(t * 2.5 + ci) * 0.06, 0.62 + ((t * 0.5 + ci * 0.5) % 0.55), 0]}>
              <sphereGeometry args={[0.09, 8, 8]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.22} depthWrite={false} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Two Grounded Wooden Café Chairs matched strictly to `sitRelaxed` hip height (seat top y = 1.26!) */}
      {[-1.55, 1.55].map((chx, idx) => (
        <group key={idx} position={[chx, 0, -0.78]}>
          {/* Seat cushion */}
          <mesh position={[0, 1.18, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.55, 0.18, 1.45]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          {/* Chair backrest */}
          <mesh position={[0, 2.25, -0.64]} castShadow>
            <boxGeometry args={[1.55, 2.05, 0.18]} />
            <meshStandardMaterial color="#451a03" roughness={0.58} />
          </mesh>
          {/* 4 Sturdy Chair Legs */}
          {[
            [-0.64, -0.58],
            [0.64, -0.58],
            [-0.64, 0.58],
            [0.64, 0.58],
          ].map(([lx, lz], li) => (
            <mesh key={li} position={[lx, 0.58, lz]} castShadow>
              <cylinderGeometry args={[0.065, 0.065, 1.16, 8]} />
              <meshStandardMaterial color="#27170e" roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Wall-Mounted Glowing Café TV Broadcasting "BJK 2-1 BEŞİKTAŞ ŞAMPİYON!" */}
      <group position={[0, 5.2, -5.8]}>
        <mesh castShadow>
          <boxGeometry args={[4.8, 2.8, 0.24]} />
          <meshStandardMaterial color="#090d16" roughness={0.3} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.14]}>
          <planeGeometry args={[4.48, 2.52]} />
          <meshStandardMaterial map={tvTex} emissiveMap={tvTex} emissive="#ffffff" emissiveIntensity={0.85} />
        </mesh>
      </group>
    </group>
  );
};
