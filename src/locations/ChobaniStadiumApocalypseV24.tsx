import React, {useMemo} from 'react';
import * as THREE from 'three';

/**
 * Engine V24 — Chobani Stadyumu (Kadıköy) + Championship Apocalypse Arena!
 * - Authentic Sarı-Lacivert (Fenerbahçe Yellow & Navy) 80,000-seat living stadium!
 * - Prominent "CHOBANİ STADYUMU" fascia sign, live scrolling LED boards & dynamic scoreboard
 * - 160+ sculpted cheering FB fans doing Mexican wave + 14 swaying yellow-navy giant flags
 * - APOCALYPSE LAYER (100% deterministic, zero visual bugs!):
 *   1. Splitting green turf chasm with blazing orange-red molten lava & rising volcanic embers!
 *   2. 3 Giant descending metallic 3D UFO Flying Saucers with rotating neon lights & emerald tractor beams!
 *   3. 3D Green Alien Visitors beaming down onto the pitch waving tiny Fenerbahçe flags!
 *   4. Jagged 3D electric sky lightning bolts + smoking Kadıköy flares + championship gold confetti!
 */

function makeChobaniPitchTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  const stripeCount = 14;
  const sh = 1024 / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1e7736' : '#258c42';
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

  ctx.strokeStyle = 'rgba(248, 250, 252, 0.92)';
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 128, 928, 860);
  ctx.strokeRect(190, 128, 644, 480);
  ctx.strokeRect(340, 128, 344, 185);
  ctx.beginPath();
  ctx.arc(512, 460, 195, 0.24 * Math.PI, 0.76 * Math.PI);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(512, 460, 13, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

function makeFbLedTexture(mode: 'normal' | 'champ' | 'chaos'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  if (mode === 'chaos') {
    grad.addColorStop(0, '#991b1b');
    grad.addColorStop(0.5, '#0f2964');
    grad.addColorStop(1, '#15803d');
  } else if (mode === 'champ') {
    grad.addColorStop(0, '#0f2964');
    grad.addColorStop(0.5, '#eab308');
    grad.addColorStop(1, '#0f2964');
  } else {
    grad.addColorStop(0, '#0b1d4a');
    grad.addColorStop(0.5, '#1e3a8a');
    grad.addColorStop(1, '#0b1d4a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 128);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 1024, 10);
  ctx.fillRect(0, 118, 1024, 10);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = mode === 'champ' ? '#0f172a' : '#facc15';
  ctx.font = '900 50px "Arial Black", Impact, sans-serif';
  ctx.fillText(
    mode === 'chaos'
      ? 'CHOBANİ STADYUMU  •  KIYAMET KOPTU!!  •  ŞAMPİYON FB!!'
      : mode === 'champ'
        ? 'ŞAMPİYON FENERBAHÇE!!  •  CHOBANİ STADYUMU  •  90+5\''
        : 'CHOBANİ STADYUMU  •  KADIKÖY  •  90+5\' SON PENALTI',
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

function makeChobaniScoreboardTexture(mode: 'tie' | 'champ' | 'chaos'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, 384);
  if (mode === 'chaos') {
    bg.addColorStop(0, '#7f1d1d');
    bg.addColorStop(1, '#0f172a');
  } else if (mode === 'champ') {
    bg.addColorStop(0, '#0f2964');
    bg.addColorStop(1, '#020617');
  } else {
    bg.addColorStop(0, '#0b1d4a');
    bg.addColorStop(1, '#020617');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 384);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 1004, 364);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (mode === 'tie') {
    ctx.fillStyle = '#facc15';
    ctx.font = '900 44px "Arial Black", Impact, sans-serif';
    ctx.fillText('CHOBANİ STADYUMU  •  90+5\'', 512, 84);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 116px "Arial Black", Impact, sans-serif';
    ctx.fillText('FB  1 - 1', 512, 206);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '900 40px "Arial Black", Impact, sans-serif';
    ctx.fillText('ATARSA ŞAMPİYON!', 512, 314);
  } else if (mode === 'champ') {
    ctx.fillStyle = '#facc15';
    ctx.font = '900 48px "Arial Black", Impact, sans-serif';
    ctx.fillText('CHOBANİ STADYUMU  •  2 - 1', 512, 86);
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 94px "Arial Black", Impact, sans-serif';
    ctx.fillText('FENERBAHÇE', 512, 198);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 84px "Arial Black", Impact, sans-serif';
    ctx.fillText('ŞAMPİYON!!', 512, 304);
  } else {
    ctx.fillStyle = '#ef4444';
    ctx.font = '900 46px "Arial Black", Impact, sans-serif';
    ctx.fillText('SİSTEM ÇÖKTÜ  •  CHOBANİ STADYUMU', 512, 84);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 94px "Arial Black", Impact, sans-serif';
    ctx.fillText('ŞAMPİYON FB!', 512, 198);
    ctx.fillStyle = '#4ade80';
    ctx.font = '900 54px "Arial Black", Impact, sans-serif';
    ctx.fillText('KIYAMET BAŞLADI!', 512, 308);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeChobaniRoofSignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0b1d4a';
  ctx.fillRect(0, 0, 1024, 160);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 1012, 148);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#facc15';
  ctx.font = '900 72px "Arial Black", Impact, sans-serif';
  ctx.fillText('CHOBANİ STADYUMU', 512, 82);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeSkyTexture(apocalypse: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (apocalypse) {
    grad.addColorStop(0.0, '#090414');
    grad.addColorStop(0.38, '#2e1065');
    grad.addColorStop(0.68, '#7f1d1d');
    grad.addColorStop(0.88, '#14532d');
    grad.addColorStop(1.0, '#0f172a');
  } else {
    grad.addColorStop(0.0, '#060c1f');
    grad.addColorStop(0.45, '#0f2557');
    grad.addColorStop(0.76, '#1e3a8a');
    grad.addColorStop(0.94, '#422006');
    grad.addColorStop(1.0, '#0f172a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 24; i++) {
    const cx = (i * 197) % 1024;
    const cy = 175 + ((i * 53) % 185);
    const rx = 70 + (i % 5) * 32;
    const ry = 20 + (i % 3) * 12;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    cg.addColorStop(0, apocalypse ? 'rgba(74, 222, 128, 0.22)' : 'rgba(250, 204, 21, 0.14)');
    cg.addColorStop(0.55, apocalypse ? 'rgba(239, 68, 68, 0.14)' : 'rgba(96, 165, 250, 0.08)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Giant Metallic Glowing 3D Alien UFO Flying Saucer + Emerald Tractor Beam!
 */
export const UfoSaucer3D: React.FC<{
  frame: number;
  position: [number, number, number];
  scale?: number;
  beamIntensity?: number;
}> = ({frame, position, scale = 1, beamIntensity = 1}) => {
  const t = frame / 60;
  const hoverY = Math.sin(t * 3.4 + position[0]) * 0.35;
  return (
    <group position={[position[0], position[1] + hoverY, position[2]]} scale={scale}>
      {/* Rotating saucer hull */}
      <group rotation={[Math.sin(t * 1.8) * 0.06, t * 1.4, Math.cos(t * 1.6) * 0.06]}>
        {/* Main metallic disc */}
        <mesh scale={[1, 0.26, 1]} castShadow>
          <sphereGeometry args={[3.4, 28, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.2} />
        </mesh>
        {/* Lower armored ring */}
        <mesh position={[0, -0.42, 0]}>
          <cylinderGeometry args={[2.2, 1.5, 0.45, 24]} />
          <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.28} />
        </mesh>
        {/* Glowing neon-green glass cockpit dome */}
        <mesh position={[0, 0.58, 0]}>
          <sphereGeometry args={[1.45, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshPhysicalMaterial
            color="#4ade80"
            emissive="#22c55e"
            emissiveIntensity={1.1}
            roughness={0.12}
            clearcoat={1}
            transparent
            opacity={0.82}
          />
        </mesh>
        {/* 10 Pulsing Rim Beacon Lights */}
        {Array.from({length: 10}).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          const blink = Math.sin(t * 12 + i * 1.4) > 0 ? 2.4 : 0.9;
          return (
            <mesh key={i} position={[Math.cos(a) * 3.18, -0.04, Math.sin(a) * 3.18]}>
              <sphereGeometry args={[0.24, 10, 8]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? '#4ade80' : '#facc15'}
                emissive={i % 2 === 0 ? '#22c55e' : '#facc15'}
                emissiveIntensity={blink}
              />
            </mesh>
          );
        })}
        {/* Glowing underside emitter core */}
        <mesh position={[0, -0.68, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.35, 24]} />
          <meshStandardMaterial color="#bbf7d0" emissive="#22c55e" emissiveIntensity={2.6} />
        </mesh>
      </group>

      {/* Giant Emerald-Green Alien Tractor Beam Cone descending onto the pitch! */}
      {beamIntensity > 0.05 && (
        <group>
          <mesh position={[0, -6.4, 0]}>
            <cylinderGeometry args={[1.15, 3.6, 12.2, 24, 1, true]} />
            <meshBasicMaterial
              color="#4ade80"
              transparent
              opacity={0.18 * beamIntensity}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Floating energy rings rising inside the tractor beam */}
          {[0, 1, 2].map((r) => {
            const p = (t * 0.9 + r * 0.33) % 1;
            const y = -11.5 + p * 10.8;
            const rad = 3.1 - p * 1.9;
            return (
              <mesh key={r} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[rad, 0.06, 8, 28]} />
                <meshBasicMaterial
                  color="#86efac"
                  transparent
                  opacity={(1 - Math.abs(p - 0.5) * 1.8) * 0.55 * beamIntensity}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

/**
 * Iconic Stylized 3D Green Alien Visitor (bulbous green head, giant black almond eyes, antennae, waving FB flag!)
 */
export const AlienVisitor3D: React.FC<{
  frame: number;
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  wavingFlag?: boolean;
}> = ({frame, position, rotationY = 0, scale = 1, wavingFlag = true}) => {
  const t = frame / 60;
  const bounce = Math.abs(Math.sin(t * 7.5 + position[0])) * 0.22;
  const wave = Math.sin(t * 9.5 + position[2]) * 0.45;
  return (
    <group position={[position[0], position[1] + bounce, position[2]]} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Slender silver-green spacesuit legs */}
      {[-0.24, 0.24].map((lx, i) => (
        <mesh key={i} position={[lx, 0.65, 0]} castShadow>
          <capsuleGeometry args={[0.14, 0.95, 6, 10]} />
          <meshStandardMaterial color="#15803d" roughness={0.45} />
        </mesh>
      ))}
      {/* Torso */}
      <mesh position={[0, 1.65, 0]} castShadow>
        <capsuleGeometry args={[0.38, 0.85, 6, 12]} />
        <meshStandardMaterial color="#22c55e" roughness={0.4} />
      </mesh>
      {/* Yellow FB scarf around alien neck! */}
      <mesh position={[0, 2.15, 0]}>
        <torusGeometry args={[0.36, 0.1, 8, 18]} />
        <meshStandardMaterial color="#facc15" roughness={0.6} />
      </mesh>
      {/* Oversized bulbous iconic alien head */}
      <group position={[0, 2.82, 0]} rotation={[0, Math.sin(t * 3) * 0.14, Math.sin(t * 2.5) * 0.08]}>
        <mesh scale={[1.05, 1.25, 0.96]} castShadow>
          <sphereGeometry args={[0.62, 20, 16]} />
          <meshPhysicalMaterial color="#4ade80" roughness={0.28} clearcoat={0.55} />
        </mesh>
        {/* Giant glossy black almond eyes */}
        {[-0.24, 0.24].map((ex, i) => (
          <mesh
            key={i}
            position={[ex, 0.05, 0.52]}
            rotation={[0, i === 0 ? -0.25 : 0.25, i === 0 ? 0.28 : -0.28]}
            scale={[0.82, 1.25, 0.45]}
          >
            <sphereGeometry args={[0.2, 14, 12]} />
            <meshPhysicalMaterial color="#020617" roughness={0.05} clearcoat={1} />
          </mesh>
        ))}
        {/* Cute glowing twin antennae */}
        {[-0.28, 0.28].map((ax, i) => (
          <group key={i} position={[ax, 0.7, 0]} rotation={[0, 0, i === 0 ? 0.3 : -0.3]}>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.03, 0.04, 0.48, 8]} />
              <meshStandardMaterial color="#22c55e" />
            </mesh>
            <mesh position={[0, 0.48, 0]}>
              <sphereGeometry args={[0.1, 10, 8]} />
              <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={2.0} />
            </mesh>
          </group>
        ))}
      </group>
      {/* Left waving arm */}
      <mesh position={[-0.55, 2.15, 0.1]} rotation={[0, 0, 0.65 + wave]}>
        <capsuleGeometry args={[0.11, 0.85, 6, 8]} />
        <meshStandardMaterial color="#4ade80" roughness={0.4} />
      </mesh>
      {/* Right arm waving tiny Fenerbahçe flag! */}
      <group position={[0.55, 2.15, 0.1]} rotation={[0, 0, -0.65 - wave]}>
        <mesh>
          <capsuleGeometry args={[0.11, 0.85, 6, 8]} />
          <meshStandardMaterial color="#4ade80" roughness={0.4} />
        </mesh>
        {wavingFlag && (
          <group position={[0.15, 0.75, 0]}>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 1.5, 8]} />
              <meshStandardMaterial color="#e2e8f0" />
            </mesh>
            <mesh position={[0.42, 0.92, 0]}>
              <boxGeometry args={[0.85, 0.55, 0.04]} />
              <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.3} />
            </mesh>
            <mesh position={[0.42, 0.92, 0.025]}>
              <boxGeometry args={[0.85, 0.2, 0.02]} />
              <meshStandardMaterial color="#0f2964" />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};

function makeLavaTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Rich molten magma orange-red gradient base (ZERO flat white blowout!)
  const bg = ctx.createLinearGradient(0, 0, 512, 0);
  bg.addColorStop(0.0, '#7c1d0a');
  bg.addColorStop(0.22, '#ea580c');
  bg.addColorStop(0.5, '#fbbf24');
  bg.addColorStop(0.78, '#ea580c');
  bg.addColorStop(1.0, '#7c1d0a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Dark cooled volcanic crust islands & glowing hot veins
  for (let i = 0; i < 42; i++) {
    const h1 = Math.sin(i * 127.1 + 3.1) * 43758.5453;
    const h2 = Math.sin(i * 269.5 + 9.7) * 43758.5453;
    const x = (h1 - Math.floor(h1)) * 512;
    const y = (h2 - Math.floor(h2)) * 512;
    const rx = 24 + (i % 5) * 14;
    const ry = 16 + (i % 4) * 12;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(67, 20, 7, 0.72)' : 'rgba(154, 52, 18, 0.55)';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (i * 0.7) % Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
  ctx.lineWidth = 6;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo(140 + (i % 3) * 110, 0);
    ctx.bezierCurveTo(180 + Math.sin(i) * 90, 170, 320 - Math.cos(i) * 90, 340, 220 + (i % 4) * 60, 512);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Bone-Locked Burning Kadıköy Stadium Flare + Rising Smoke Plume (welded to invading FB fans' rightHand!)
 */
export const HandFlare3D: React.FC<{
  frame: number;
  color?: string;
}> = ({frame, color = '#ef4444'}) => {
  const t = frame / 60;
  const flicker = 0.88 + Math.sin(t * 28) * 0.14;
  return (
    <group position={[0, 0.25, 0.05]}>
      {/* Cardboard flare tube */}
      <mesh castShadow>
        <cylinderGeometry args={[0.075, 0.075, 0.65, 10]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.6} />
      </mesh>
      {/* Blazing burning flame tip */}
      <mesh position={[0, 0.42, 0]} scale={flicker}>
        <sphereGeometry args={[0.18, 12, 10]} />
        <meshStandardMaterial color="#fef08a" emissive={color} emissiveIntensity={2.4} />
      </mesh>
      {/* Rising colorful stadium flare smoke puffs */}
      {[0, 1, 2, 3].map((i) => {
        const p = (t * 1.45 + i * 0.25) % 1;
        return (
          <mesh key={i} position={[Math.sin(t * 3.4 + i) * 0.28, 0.62 + p * 2.15, -p * 0.3]}>
            <sphereGeometry args={[0.2 + p * 0.44, 10, 8]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={(1 - p) * 0.38}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Blazing Golden-Cyan Supersonic Rocket Cone & Sonic Rings wrapping Greenwood's Penalty Missile!
 */
export const PenaltyRocketVFX3D: React.FC<{
  frame: number;
  position: [number, number, number];
  active: boolean;
}> = ({frame, position, active}) => {
  if (!active) return null;
  const t = frame / 60;
  // Oriented pointing along the flight trajectory toward top-left goal (-0.35, +0.28, -1)
  return (
    <group position={position} rotation={[0.26, 0.34, 0]}>
      {/* Outer golden Mach shock-cone */}
      <mesh position={[0, 0, 0.72]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.82, 2.2, 20, 1, true]} />
        <meshBasicMaterial
          color="#facc15"
          transparent
          opacity={0.34}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Hot cyan-white inner plasma jet tail */}
      <mesh position={[0, 0, 1.35]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.42, 2.8, 16, 1, true]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.46}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* 3 Expanding Supersonic Shock Rings trailing behind the ball */}
      {[0, 1, 2].map((i) => {
        const p = (t * 7.5 + i * 0.33) % 1;
        const r = 0.45 + p * 0.85;
        return (
          <mesh key={i} position={[0, 0, 0.3 + p * 2.6]}>
            <torusGeometry args={[r, 0.045, 8, 24]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? '#fef08a' : '#38bdf8'}
              transparent
              opacity={(1 - p) * 0.72}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        );
      })}
      {/* Glowing fiery ember wake dots */}
      {[0, 1, 2, 3, 4].map((i) => {
        const p = (t * 6.2 + i * 0.2) % 1;
        return (
          <mesh
            key={`e_${i}`}
            position={[
              Math.sin(t * 22 + i * 2.1) * 0.42 * p,
              Math.cos(t * 19 + i * 1.7) * 0.38 * p,
              0.5 + p * 3.4,
            ]}
          >
            <octahedronGeometry args={[0.14 * (1 - p * 0.65), 0]} />
            <meshStandardMaterial color="#fef08a" emissive="#f97316" emissiveIntensity={2.8} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Shiny 3D Golden Championship Trophy with Sarı-Lacivert Ribbons (hoisted by Greenwood #11 in the finale!)
 */
export const GoldenTrophy3D: React.FC<{
  frame: number;
  position?: [number, number, number];
  scale?: number;
}> = ({frame, position = [0, 0.45, 0.15], scale = 1}) => {
  const t = frame / 60;
  const gleam = 0.38 + Math.sin(t * 6) * 0.14;
  return (
    <group position={position} scale={scale} rotation={[0, Math.sin(t * 2.5) * 0.22, 0]}>
      {/* Dark navy championship pedestal base */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.32, 0.24, 16]} />
        <meshStandardMaterial color="#0b1d4a" roughness={0.35} metalness={0.5} />
      </mesh>
      {/* Golden stem */}
      <mesh position={[0, 0.44, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.14, 0.42, 14]} />
        <meshStandardMaterial
          color="#facc15"
          emissive="#ca8a04"
          emissiveIntensity={gleam}
          metalness={0.92}
          roughness={0.14}
        />
      </mesh>
      {/* Main golden chalice bowl */}
      <mesh position={[0, 0.92, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.16, 0.62, 20]} />
        <meshStandardMaterial
          color="#fde047"
          emissive="#eab308"
          emissiveIntensity={gleam}
          metalness={0.95}
          roughness={0.12}
        />
      </mesh>
      {/* Ornate curved golden handles on both sides */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.42, 0.94, 0]} rotation={[0, 0, side * 0.15]}>
          <torusGeometry args={[0.2, 0.045, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#facc15" metalness={0.92} roughness={0.15} />
        </mesh>
      ))}
      {/* Fluttering Fenerbahçe Sarı-Lacivert Champion Ribbons */}
      {[-1, 1].map((side) => (
        <mesh
          key={`rib_${side}`}
          position={[side * 0.56, 0.62, Math.sin(t * 8 + side) * 0.08]}
          rotation={[0, 0, side * (0.28 + Math.sin(t * 7 + side) * 0.15)]}
        >
          <boxGeometry args={[0.09, 0.58, 0.025]} />
          <meshStandardMaterial color={side < 0 ? '#facc15' : '#1d4ed8'} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Dramatic Golden Championship God-Ray Spotlight Cone shining down onto Greenwood #11 in the finale!
 */
export const ChampionSpotlight3D: React.FC<{
  frame: number;
  position: [number, number, number];
  active: boolean;
}> = ({frame, position, active}) => {
  if (!active) return null;
  const t = frame / 60;
  const pulse = 0.068 + Math.sin(t * 4.5) * 0.015;
  return (
    <group position={[position[0], 0, position[2] - 0.9]}>
      <mesh position={[0, 7.5, 0]}>
        <cylinderGeometry args={[0.75, 2.75, 15.0, 24, 1, true]} />
        <meshBasicMaterial
          color="#fef08a"
          transparent
          opacity={pulse}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Glowing golden championship ring on turf */}
      <mesh position={[0, 0.05, 0.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.35, 1.95, 32]} />
        <meshBasicMaterial
          color="#facc15"
          transparent
          opacity={0.36}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

/**
 * Giant Splitting Ground Lava Chasm across Chobani Stadyumu Pitch!
 */
const GroundLavaChasm3D: React.FC<{
  frame: number;
  crackAmount: number; // 0 = closed, 1 = wide glowing lava chasm!
}> = ({frame, crackAmount}) => {
  const lavaTex = useMemo(() => makeLavaTexture(), []);
  if (crackAmount <= 0.02) return null;
  const t = frame / 60;
  lavaTex.offset.y = (t * 0.18) % 1;
  const w = crackAmount * 2.15;

  // Deterministic jagged segments slicing from z = -8.5 through center out to z = +6.5
  const segments: Array<[number, number, number, number]> = [
    [-0.4, -7.2, 2.8, 0.16],
    [0.25, -4.6, 3.0, -0.22],
    [-0.35, -1.8, 3.1, 0.18],
    [0.3, 1.1, 3.0, -0.14],
    [-0.2, 3.9, 2.9, 0.2],
    [0.15, 6.4, 2.6, -0.12],
  ];

  return (
    <group>
      {segments.map(([sx, sz, len, rotY], i) => (
        <group key={i} position={[sx, 0.03, sz]} rotation={[0, rotY, 0]}>
          {/* Dark basalt abyss rim */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[w * 1.18, len + 0.35]} />
            <meshBasicMaterial color="#1c0a04" />
          </mesh>
          {/* Textured glowing molten volcanic magma core (rich fiery orange-gold, zero flat whiteout!) */}
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[w * (0.72 + Math.sin(t * 7 + i) * 0.06), len]} />
            <meshStandardMaterial
              map={lavaTex}
              emissiveMap={lavaTex}
              emissive="#f97316"
              emissiveIntensity={1.45 + Math.sin(t * 8 + i) * 0.2}
              roughness={0.4}
            />
          </mesh>
          {/* Upturned cracked turf slabs on left & right edges */}
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * (w * 0.62 + 0.22), 0.16 * crackAmount, 0]}
              rotation={[0, 0, -side * 0.32 * crackAmount]}
              castShadow
            >
              <boxGeometry args={[0.58, 0.28, len * 0.88]} />
              <meshStandardMaterial color="#166534" roughness={0.85} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Branching Diagonal Glowing Magma Side-Cracks splitting out across the whole pitch! */}
      {[
        [-1.8, -5.2, 3.6, 0.85],
        [2.0, -3.0, 3.8, -0.92],
        [-2.1, 0.4, 4.0, 1.05],
        [2.2, 2.8, 3.5, -0.8],
      ].map(([bx, bz, blen, brot], bi) => (
        <group key={`branch_${bi}`} position={[bx, 0.035, bz]} rotation={[0, brot, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[w * 0.34, blen * crackAmount]} />
            <meshBasicMaterial color="#1c0a04" />
          </mesh>
          <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[w * 0.18, blen * crackAmount * 0.92]} />
            <meshStandardMaterial
              color="#fb923c"
              emissive="#f97316"
              emissiveIntensity={1.9 + Math.sin(t * 9 + bi) * 0.3}
            />
          </mesh>
        </group>
      ))}

      {/* Rising Glowing Volcanic Lava Embers + Erupting Magma Geysers & Flying Rock Chunks! */}
      {Array.from({length: 34}).map((_, i) => {
        const cycle = (t * (1.35 + (i % 4) * 0.38) + i * 0.27) % 1;
        const ex = Math.sin(i * 4.7) * (w * 0.62 + 0.42);
        const ez = -7.2 + (i / 33) * 13.8;
        const ey = cycle * 6.4 * crackAmount;
        return (
          <mesh key={i} position={[ex, ey, ez]} rotation={[t * 4.5 + i, i, t * 3.2]}>
            <octahedronGeometry args={[0.13 * (1 - cycle * 0.55), 0]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#f97316"
              emissiveIntensity={2.6}
            />
          </mesh>
        );
      })}

      {/* 3 Erupting Molten Lava Geyser Fountains blasting vertically out of the chasm! */}
      {[
        [-0.25, -5.0, 0.0],
        [0.2, -0.6, 0.36],
        [-0.15, 3.6, 0.68],
      ].map(([gx, gz, phase], gi) => {
        const pulse = Math.max(0, Math.sin(t * 3.8 + phase * Math.PI * 2));
        const h = (1.8 + pulse * 4.6) * crackAmount;
        return (
          <group key={`geyser_${gi}`} position={[gx, 0.1, gz]}>
            {/* Glowing volcanic plume jet */}
            <mesh position={[0, h * 0.5, 0]}>
              <cylinderGeometry args={[0.18 + pulse * 0.22, 0.48, h, 10, 1, true]} />
              <meshBasicMaterial
                color="#fb923c"
                transparent
                opacity={0.42 * crackAmount}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Flying spinning charred turf & magma chunks arcing out of the geyser */}
            {[0, 1, 2].map((ci) => {
              const cp = (t * 1.45 + phase + ci * 0.33) % 1;
              const arcY = Math.sin(cp * Math.PI) * (4.8 + gi * 0.8) * crackAmount;
              const dir = ci === 0 ? -1 : ci === 1 ? 1 : 0.4;
              return (
                <mesh
                  key={ci}
                  position={[dir * cp * 2.4, arcY, Math.cos(ci * 2.3 + gi) * cp * 1.6]}
                  rotation={[t * 6 + ci, t * 4, ci]}
                >
                  <dodecahedronGeometry args={[0.24 * (1 - cp * 0.35), 0]} />
                  <meshStandardMaterial
                    color={ci === 2 ? '#f97316' : '#27272a'}
                    emissive="#ea580c"
                    emissiveIntensity={ci === 2 ? 2.2 : 0.45}
                    roughness={0.8}
                  />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};

export interface ChobaniStadiumApocalypseV24Props {
  frame: number;
  scoreboardMode?: 'tie' | 'champ' | 'chaos';
  netRipple?: number;
  goalCelebration?: number;
  /** 0..1 ground crack opening with molten lava */
  groundCrack?: number;
  /** 0..1 UFO fleet descent & emerald tractor beams */
  ufoArrival?: number;
  /** Extra crowd energy */
  crowdExcitement?: number;
}

export const ChobaniStadiumApocalypseV24: React.FC<ChobaniStadiumApocalypseV24Props> = ({
  frame,
  scoreboardMode = 'tie',
  netRipple = 0,
  goalCelebration = 0,
  groundCrack = 0,
  ufoArrival = 0,
  crowdExcitement = 0.5,
}) => {
  const t = frame / 60;
  const pitchTex = useMemo(() => makeChobaniPitchTexture(), []);
  const skyNormalTex = useMemo(() => makeSkyTexture(false), []);
  const skyApocTex = useMemo(() => makeSkyTexture(true), []);
  const ledNormalTex = useMemo(() => makeFbLedTexture('normal'), []);
  const ledChampTex = useMemo(() => makeFbLedTexture('champ'), []);
  const ledChaosTex = useMemo(() => makeFbLedTexture('chaos'), []);
  const sbTieTex = useMemo(() => makeChobaniScoreboardTexture('tie'), []);
  const sbChampTex = useMemo(() => makeChobaniScoreboardTexture('champ'), []);
  const sbChaosTex = useMemo(() => makeChobaniScoreboardTexture('chaos'), []);
  const roofSignTex = useMemo(() => makeChobaniRoofSignTexture(), []);

  const activeLedTex =
    scoreboardMode === 'chaos'
      ? ledChaosTex
      : scoreboardMode === 'champ'
        ? ledChampTex
        : ledNormalTex;
  activeLedTex.offset.x = (t * (scoreboardMode === 'tie' ? 0.16 : 0.42)) % 1;

  const activeSbTex =
    scoreboardMode === 'chaos' ? sbChaosTex : scoreboardMode === 'champ' ? sbChampTex : sbTieTex;
  const activeSkyTex = ufoArrival > 0.15 || groundCrack > 0.35 ? skyApocTex : skyNormalTex;

  // 156 LIVING Sculpted Sarı-Lacivert Fenerbahçe Fans doing Mexican wave + waving scarves!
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
    const fbShirts = ['#facc15', '#0f2964', '#facc15', '#1d4ed8', '#fef08a', '#0b1d4a'];

    // FULL 360-DEGREE STADIUM BOWL: zero floating fans or empty void from ANY camera angle!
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
          shirt: fbShirts[(i + tier * 3) % fbShirts.length],
          skin: skins[(i * 5 + tier) % skins.length],
          scarf: (i + tier) % 2 === 0 ? (i % 4 === 0 ? '#0f2964' : '#facc15') : null,
          phase: i * 0.42 + tier * 0.9,
          hasFlash: (i + tier * 7) % 10 === 0,
        });
      }
    }
    return arr;
  }, []);

  // 18 Giant Swaying Sarı-Lacivert Fenerbahçe Flags around full 360° stadium!
  const giantFlags = useMemo(
    () =>
      Array.from({length: 18}).map((_, i) => {
        const ang = (i / 18) * Math.PI * 2;
        const r = 23.0 + (i % 2) * 3.2;
        return {
          x: Math.cos(ang) * r,
          y: 3.6 + (i % 2) * 2.1,
          z: -4.0 + Math.sin(ang) * r,
          color: i % 2 === 0 ? '#facc15' : '#0f2964',
          phase: i * 1.15,
        };
      }),
    [],
  );

  // 76 Falling Sarı-Lacivert Championship Confetti Ribbons
  const confetti = useMemo(
    () =>
      Array.from({length: 76}).map((_, i) => {
        const h1 = Math.sin(i * 127.1 + 7.1) * 43758.5453;
        const h2 = Math.sin(i * 269.5 + 19.3) * 43758.5453;
        const r1 = h1 - Math.floor(h1);
        const r2 = h2 - Math.floor(h2);
        return {
          x: (r1 - 0.5) * 22,
          z: -12 + r2 * 22,
          speed: 2.3 + (i % 5) * 0.55,
          phase: i * 0.77,
          color: i % 3 === 0 ? '#facc15' : i % 3 === 1 ? '#1d4ed8' : '#ffffff',
        };
      }),
    [],
  );

  // REALISTIC PRO FOOTBALL GOAL PROPORTIONS relative to 4.4u player (goalkeeper stands cleanly UNDER the crossbar!)
  const goalZ = -11.6;
  const goalW = 13.4;
  const goalH = 5.65;
  const goalD = 3.6;

  // Occasional apocalyptic sky lightning flash!
  const lightningOn =
    (groundCrack > 0.2 || ufoArrival > 0.1) &&
    (Math.sin(t * 17.3) > 0.92 || Math.sin(t * 23.7 + 1.5) > 0.94);

  return (
    <group>
      {/* 1. DYNAMIC KADIKÖY NIGHT -> APOCALYPSE SKY DOME */}
      <mesh rotation={[0, t * 0.018, 0]}>
        <sphereGeometry args={[95, 32, 20]} />
        <meshBasicMaterial map={activeSkyTex} side={THREE.BackSide} />
      </mesh>

      {/* 2. LUSH MOWED CHOBANİ STADYUMU PITCH (y = 0) */}
      <mesh position={[0, -0.05, 1.2]} receiveShadow>
        <boxGeometry args={[38, 0.1, 38]} />
        <meshStandardMaterial map={pitchTex} roughness={0.86} metalness={0.02} />
      </mesh>
      <mesh position={[0, -0.09, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[52, 48]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>

      {/* 3. GIANT SPLITTING GROUND LAVA CHASM! */}
      <GroundLavaChasm3D frame={frame} crackAmount={groundCrack} />

      {/* 4. REALISTIC PRO 3D CHAMPIONSHIP GOAL (13.4w x 5.65h) + ANGLED STANCHIONS + RIPPLING NET! */}
      <group position={[0, 0, goalZ]}>
        {/* Thick White Steel Goalposts & Crossbar */}
        <mesh position={[-goalW / 2, goalH / 2, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, goalH, 18]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.22} metalness={0.35} clearcoat={0.5} />
        </mesh>
        <mesh position={[goalW / 2, goalH / 2, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, goalH, 18]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.22} metalness={0.35} clearcoat={0.5} />
        </mesh>
        <mesh position={[0, goalH, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, goalW + 0.32, 18]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.22} metalness={0.35} clearcoat={0.5} />
        </mesh>
        {/* Corner Elbow Joints */}
        {[-goalW / 2, goalW / 2].map((gx, i) => (
          <mesh key={`joint_${i}`} position={[gx, goalH, 0]}>
            <sphereGeometry args={[0.175, 12, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.25} />
          </mesh>
        ))}
        {/* Realistic Bottom Ground Rail & Angled Steel Rear Support Stanchions */}
        <mesh position={[0, 0.08, -goalD]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.075, 0.075, goalW, 12]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.55} />
        </mesh>
        {[-goalW / 2, goalW / 2].map((gx, i) => (
          <group key={i} position={[gx, 0, 0]}>
            <mesh position={[0, 0.08, -goalD / 2]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.075, 0.075, goalD, 10]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.55} />
            </mesh>
            <mesh position={[0, goalH - 0.25, -goalD * 0.42]} rotation={[Math.PI / 2 + 0.12, 0, 0]}>
              <cylinderGeometry args={[0.065, 0.065, goalD * 0.88, 10]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.35} metalness={0.65} />
            </mesh>
            <mesh position={[0, goalH / 2, -goalD * 0.92]} rotation={[-0.14, 0, 0]}>
              <cylinderGeometry args={[0.07, 0.07, goalH + 0.2, 10]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.35} metalness={0.65} />
            </mesh>
          </group>
        ))}

        {/* Detailed Multi-Grid Goal Net (bulges vividly at top-left corner when netRipple > 0!) */}
        {Array.from({length: 19}).map((_, i) => {
          const frac = i / 18;
          const x = -goalW / 2 + frac * goalW;
          const distToTopLeft = Math.abs(frac - 0.14);
          const bulge =
            netRipple * Math.exp(-distToTopLeft * 4.5) * (1.25 + Math.sin(t * 28 + i) * 0.25);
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
            <mesh
              key={`h_${j}`}
              position={[0, y, -goalD - bulge * 0.6]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.02, 0.02, goalW, 6]} />
              <meshBasicMaterial color="#e2e8f0" transparent opacity={0.78} />
            </mesh>
          );
        })}
        {[-goalW / 2, goalW / 2].map((sx, si) => (
          <group key={`snet_${si}`} position={[sx, 0, 0]}>
            {[0.25, 0.5, 0.75].map((zf, zi) => (
              <mesh key={zi} position={[0, goalH / 2, -goalD * zf]}>
                <cylinderGeometry args={[0.018, 0.018, goalH, 6]} />
                <meshBasicMaterial color="#e2e8f0" transparent opacity={0.7} />
              </mesh>
            ))}
            <mesh position={[0, goalH / 2, -goalD / 2]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[goalD, goalH]} />
              <meshStandardMaterial color="#f1f5f9" transparent opacity={0.18} side={THREE.DoubleSide} />
            </mesh>
          </group>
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

      {/* 5. FLUTTERING SARI-LACİVERT CORNER FLAGS */}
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
            <boxGeometry args={[0.7, 0.48, 0.03]} />
            <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.25} />
          </mesh>
        </group>
      ))}

      {/* 6. LIVE SCROLLING CHOBANİ STADYUMU LED PERIMETER BOARDS */}
      <mesh position={[0, 0.65, -15.4]}>
        <boxGeometry args={[34, 1.3, 0.35]} />
        <meshStandardMaterial
          map={activeLedTex}
          emissiveMap={activeLedTex}
          emissive="#ffffff"
          emissiveIntensity={0.85}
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

      {/* 7. FULL 360-DEGREE CLOSED STADIUM STANDS + CHOBANİ STADYUMU ROOF FASCIA + DYNAMIC SCOREBOARD */}
      {[0, 1, 2].map((tier) => (
        <mesh key={tier} position={[0, 0.85 + tier * 2.15, -4.0]}>
          <cylinderGeometry
            args={[20.2 + tier * 3.4, 20.8 + tier * 3.4, 1.55, 56, 1, true]}
          />
          <meshStandardMaterial
            color={tier % 2 === 0 ? '#0b1d4a' : '#111827'}
            side={THREE.DoubleSide}
            roughness={0.85}
          />
        </mesh>
      ))}
      {/* Full 360° dark stadium back wall behind stands so fans NEVER float in open black void! */}
      <mesh position={[0, 5.2, -4.0]}>
        <cylinderGeometry args={[30.5, 30.5, 11.5, 48, 1, true]} />
        <meshStandardMaterial color="#070d1f" side={THREE.BackSide} roughness={0.95} />
      </mesh>
      <mesh position={[0, 8.4, -4.0]}>
        <cylinderGeometry args={[29.8, 29.8, 0.65, 56, 1, true]} />
        <meshStandardMaterial
          color="#facc15"
          emissive="#f59e0b"
          emissiveIntensity={1.35}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Giant Illuminated Scoreboard & Roof Sign (physically TILTS & SPARKS when SİSTEM ÇÖKTÜ!) */}
      <group
        position={[0, 12.6, -26.0]}
        rotation={[
          0,
          0,
          scoreboardMode === 'chaos'
            ? -0.085 + Math.sin(t * 14) * 0.014
            : 0,
        ]}
      >
        <mesh>
          <boxGeometry args={[12.8, 4.9, 0.8]} />
          <meshStandardMaterial color="#0b1d4a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.44]}>
          <planeGeometry args={[12.1, 4.35]} />
          <meshStandardMaterial
            map={activeSbTex}
            emissiveMap={activeSbTex}
            emissive="#ffffff"
            emissiveIntensity={
              scoreboardMode === 'chaos' && Math.sin(t * 37) > 0.78 ? 0.35 : 0.92
            }
            roughness={0.2}
          />
        </mesh>
        {/* Prominent "CHOBANİ STADYUMU" Roof Crown Banner */}
        <mesh position={[0, 3.4, 0.3]}>
          <planeGeometry args={[11.6, 1.65]} />
          <meshStandardMaterial
            map={roofSignTex}
            emissiveMap={roofSignTex}
            emissive="#ffffff"
            emissiveIntensity={0.85}
          />
        </mesh>
        {/* Flying Electric Sparks bursting off the broken left corner of the scoreboard during chaos! */}
        {scoreboardMode === 'chaos' &&
          [0, 1, 2, 3, 4, 5].map((si) => {
            const sp = (t * 2.6 + si * 0.17) % 1;
            const sx = -5.8 - sp * (1.2 + (si % 3) * 0.7);
            const sy = 2.0 - sp * sp * 5.2 + (si % 2) * 0.8 * sp;
            return (
              <mesh key={`sbsp_${si}`} position={[sx, sy, 0.65]}>
                <octahedronGeometry args={[0.16 * (1 - sp * 0.7), 0]} />
                <meshBasicMaterial color={si % 2 === 0 ? '#fef08a' : '#38bdf8'} />
              </mesh>
            );
          })}
      </group>

      {/* 156 LIVING Sculpted Sarı-Lacivert Fenerbahçe Fans! */}
      {crowd.map((fan, i) => {
        const wave = Math.max(0, Math.sin(t * (5.2 + crowdExcitement * 3.8) - fan.phase * 0.7));
        const jumpY = wave * (0.28 + crowdExcitement * 0.38);
        const armWave = Math.sin(t * 8.5 + fan.phase) * 0.34;
        const flash = fan.hasFlash && Math.sin(t * 9.5 + fan.phase * 2.7) > 0.86 - goalCelebration * 0.28;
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

      {/* 14 Giant Swaying Sarı-Lacivert Flags */}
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

      {/* 8. FOUR FLOODLIGHT TOWERS (WITH DRAMATIC APOCALYPSE EMERGENCY FLICKER!) */}
      {[
        [-22, 0, -22, 0.45],
        [22, 0, -22, -0.45],
        [-24, 0, 12, 0.85],
        [24, 0, 12, -0.85],
      ].map(([tx, ty, tz, ry], i) => {
        const flicker =
          groundCrack > 0.25 && Math.sin(t * 34 + i * 2.7) > 0.72 ? 0.35 : 2.1;
        return (
          <group key={i} position={[tx, ty, tz]} rotation={[0, ry, 0]}>
            <mesh position={[0, 11, 0]}>
              <cylinderGeometry args={[0.45, 0.72, 22, 10]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[0, 22, 0.5]} rotation={[0.35, 0, 0]}>
              <boxGeometry args={[4.4, 2.2, 0.5]} />
              <meshStandardMaterial
                color="#fffbeb"
                emissive={groundCrack > 0.25 && i % 2 === 0 ? '#fb923c' : '#fef3c7'}
                emissiveIntensity={flicker}
              />
            </mesh>
          </group>
        );
      })}

      {/* 9. JAGGED MULTI-SEGMENT FORKED 3D APOCALYPTIC SKY LIGHTNING BOLTS! */}
      {lightningOn &&
        [-9.2, 8.8].map((lx, i) => (
          <group key={i} position={[lx, 0, -17.5]}>
            {/* Upper zig */}
            <mesh position={[0, 20.5, 0]} rotation={[0, 0, i === 0 ? -0.34 : 0.32]}>
              <cylinderGeometry args={[0.14, 0.22, 6.2, 6]} />
              <meshBasicMaterial color="#e0f2fe" />
            </mesh>
            {/* Mid zag */}
            <mesh position={[i === 0 ? 1.15 : -1.1, 15.2, 0]} rotation={[0, 0, i === 0 ? 0.38 : -0.36]}>
              <cylinderGeometry args={[0.12, 0.18, 5.8, 6]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            {/* Lower strike fork */}
            <mesh position={[i === 0 ? 0.15 : -0.15, 10.2, 0]} rotation={[0, 0, i === 0 ? -0.28 : 0.28]}>
              <cylinderGeometry args={[0.07, 0.14, 5.6, 6]} />
              <meshBasicMaterial color="#93c5fd" />
            </mesh>
            {/* Side branch */}
            <mesh position={[i === 0 ? 2.1 : -2.1, 13.0, 0]} rotation={[0, 0, i === 0 ? -0.68 : 0.68]}>
              <cylinderGeometry args={[0.05, 0.1, 3.8, 6]} />
              <meshBasicMaterial color="#bae6fd" />
            </mesh>
          </group>
        ))}

      {/* 9B. FALLING FLAMING APOCALYPSE METEORS STREAKING DOWN OVER CHOBANİ STADYUMU! */}
      {groundCrack > 0.2 &&
        [
          {sx: -18, sz: -24, ex: -6, ez: -18, speed: 0.62, phase: 0.0},
          {sx: 19, sz: -22, ex: 7, ez: -16, speed: 0.54, phase: 0.36},
          {sx: -14, sz: -18, ex: 4, ez: -22, speed: 0.7, phase: 0.68},
        ].map((met, mi) => {
          const mp = (t * met.speed + met.phase) % 1;
          const mx = met.sx + (met.ex - met.sx) * mp;
          const my = 32 - mp * 26;
          const mz = met.sz + (met.ez - met.sz) * mp;
          return (
            <group key={`meteor_${mi}`} position={[mx, my, mz]} rotation={[0.15, 0, met.sx < 0 ? -0.45 : 0.45]}>
              {/* Molten rocky meteor core */}
              <mesh rotation={[t * 6, t * 4, mi]}>
                <dodecahedronGeometry args={[0.78, 0]} />
                <meshStandardMaterial color="#451a03" emissive="#f97316" emissiveIntensity={2.4} />
              </mesh>
              {/* Blazing fiery comet tail streaking behind */}
              <mesh position={[0, 2.8, 0]}>
                <coneGeometry args={[0.85, 5.6, 10, 1, true]} />
                <meshBasicMaterial
                  color="#fb923c"
                  transparent
                  opacity={0.52}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh position={[0, 1.8, 0]}>
                <coneGeometry args={[0.42, 3.6, 8, 1, true]} />
                <meshBasicMaterial
                  color="#fef08a"
                  transparent
                  opacity={0.68}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          );
        })}

      {/* 10. GIANT MOTHERSHIP UFO + 2 ESCORT SAUCERS + LEVITATING CHAOS INSIDE TRACTOR BEAM! */}
      {ufoArrival > 0.02 && (
        <group>
          <UfoSaucer3D
            frame={frame}
            position={[0, 24.5 - ufoArrival * 13.3, -7.2]}
            scale={1.48}
            beamIntensity={Math.max(0, (ufoArrival - 0.2) / 0.8)}
          />
          <UfoSaucer3D
            frame={frame}
            position={[-9.5, 27 - ufoArrival * 13.5, -11.5]}
            scale={1.02}
            beamIntensity={Math.max(0, (ufoArrival - 0.3) / 0.7)}
          />
          <UfoSaucer3D
            frame={frame}
            position={[9.8, 26 - ufoArrival * 13.0, -10.0]}
            scale={1.05}
            beamIntensity={Math.max(0, (ufoArrival - 0.3) / 0.7)}
          />

          {/* Floating Levitating Turf Chunks & Spinning Balls sucked up inside the Emerald Beam! */}
          {ufoArrival > 0.4 &&
            [
              {x: -1.4, z: -7.5, speed: 0.42, phase: 0.1, isBall: true},
              {x: 1.5, z: -6.8, speed: 0.36, phase: 0.45, isBall: false},
              {x: -0.6, z: -6.4, speed: 0.48, phase: 0.72, isBall: false},
              {x: 0.9, z: -7.9, speed: 0.39, phase: 0.88, isBall: true},
            ].map((obj, oi) => {
              const lp = (t * obj.speed + obj.phase) % 1;
              const ly = 0.8 + lp * 8.4;
              const swirl = t * 2.4 + oi * 1.8;
              return (
                <mesh
                  key={`lev_${oi}`}
                  position={[
                    obj.x * (1 - lp * 0.55) + Math.cos(swirl) * 0.45,
                    ly,
                    obj.z + Math.sin(swirl) * 0.45,
                  ]}
                  rotation={[t * 3.5 + oi, t * 4.2, oi]}
                >
                  {obj.isBall ? (
                    <>
                      <icosahedronGeometry args={[0.38, 1]} />
                      <meshStandardMaterial color="#f8fafc" emissive="#4ade80" emissiveIntensity={0.35} />
                    </>
                  ) : (
                    <>
                      <boxGeometry args={[0.72, 0.24, 0.58]} />
                      <meshStandardMaterial color="#166534" emissive="#22c55e" emissiveIntensity={0.28} />
                    </>
                  )}
                </mesh>
              );
            })}
        </group>
      )}

      {/* 11. KADIKÖY CHAMPIONSHIP FLARES + SKY FIREWORKS + GOLDEN-NAVY CONFETTI! */}
      {goalCelebration > 0.05 && (
        <group>
          {/* Explosive Sky Fireworks bursting over Chobani Stadyumu! */}
          {[
            {x: -11.5, y: 16.5, z: -20.5, col: '#facc15', phase: 0.0},
            {x: 11.0, y: 17.8, z: -21.0, col: '#38bdf8', phase: 0.33},
            {x: -4.5, y: 19.2, z: -22.5, col: '#ffffff', phase: 0.66},
            {x: 5.5, y: 15.8, z: -19.5, col: '#facc15', phase: 0.18},
          ].map((fw, fwi) => {
            const fp = (t * 0.72 + fw.phase) % 1;
            const burstR = fp * 4.2;
            const fade = Math.max(0, 1 - fp * 1.15) * goalCelebration;
            if (fade <= 0.02) return null;
            return (
              <group key={`fw_${fwi}`} position={[fw.x, fw.y, fw.z]}>
                {Array.from({length: 14}).map((_, si) => {
                  const theta = (si / 14) * Math.PI * 2;
                  const phi = ((si % 3) - 1) * 0.55;
                  const sx = Math.cos(theta) * Math.cos(phi) * burstR;
                  const sy = Math.sin(phi) * burstR - fp * fp * 1.1;
                  const sz = Math.sin(theta) * Math.cos(phi) * burstR * 0.5;
                  return (
                    <mesh key={si} position={[sx, sy, sz]}>
                      <sphereGeometry args={[0.17 * fade + 0.05, 6, 6]} />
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

          {[-14, -10.5, -7, -3.5, 0, 3.5, 7, 10.5, 14].map((fx, i) => (
            <group key={i} position={[fx, 4.6, -21.2]}>
              <mesh>
                <sphereGeometry args={[0.56 * goalCelebration, 12, 10]} />
                <meshStandardMaterial
                  color="#fef08a"
                  emissive={i % 2 === 0 ? '#facc15' : '#ef4444'}
                  emissiveIntensity={2.9 * goalCelebration}
                />
              </mesh>
              {/* Rising perimeter stadium pyro flame jet */}
              <mesh position={[0, 1.15 * goalCelebration, 0]}>
                <coneGeometry args={[0.42, 2.4 * goalCelebration, 10, 1, true]} />
                <meshBasicMaterial
                  color={i % 2 === 0 ? '#facc15' : '#fb923c'}
                  transparent
                  opacity={0.44 * goalCelebration}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh position={[Math.sin(t * 2 + i) * 0.5, 1.7 + ((t * 1.8 + i) % 2.8), 0]}>
                <sphereGeometry args={[1.65 * goalCelebration, 12, 10]} />
                <meshBasicMaterial
                  color={i % 2 === 0 ? '#facc15' : '#ef4444'}
                  transparent
                  opacity={0.22 * goalCelebration}
                  depthWrite={false}
                />
              </mesh>
            </group>
          ))}

          {confetti.map((cf, i) => {
            const y = 11.5 - ((t * cf.speed + cf.phase * 2.1) % 11.2);
            const x = cf.x + Math.sin(t * 3.5 + cf.phase) * 0.85;
            return (
              <mesh
                key={i}
                position={[x, y, cf.z]}
                rotation={[t * 4.5 + cf.phase, t * 3.2 + i, t * 2.8]}
              >
                <boxGeometry args={[0.2, 0.09, 0.03]} />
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
