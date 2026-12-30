import React, {useMemo} from 'react';
import * as THREE from 'three';

/**
 * Engine V25 — Manchester United Relegation Cinema Worlds & Props!
 * 1. 360° Closed Rainy Old Trafford ("THEATRE OF DREAMS" -> sparking "THEATRE OF NIGHTMARES")
 * 2. Iconic Old Trafford Leaking Roof Waterfall + -$350M Financial Crash 3D Chart + Empty Vault
 * 3. Transfer Private Jet ("MADRID / PSG EXPRESS") + Rolling Suitcases + Rain Umbrellas
 * 4. Muddy Rainy Tuesday Night Championship Stadium (Stoke Away + VIP Rival Trophy Balcony)
 * 5. Dramatic Sunrise Rebuild Signpost ("PREMIER LEAGUE" vs "LEAGUE ONE") + Golden God-Ray
 */

function makePitchTex(muddy: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  const stripes = 14;
  const sh = 1024 / stripes;
  for (let i = 0; i < stripes; i++) {
    if (muddy) {
      ctx.fillStyle = i % 2 === 0 ? '#275229' : '#2f5e31';
    } else {
      ctx.fillStyle = i % 2 === 0 ? '#18632d' : '#1f7838';
    }
    ctx.fillRect(0, i * sh, 1024, sh + 1);
  }
  for (let i = 0; i < 4800; i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const h2 = Math.sin(i * 78.233) * 43758.5453;
    const x = (h1 - Math.floor(h1)) * 1024;
    const y = (h2 - Math.floor(h2)) * 1024;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(10,45,18,0.16)' : 'rgba(134,239,172,0.08)';
    ctx.fillRect(x, y, 3, 6);
  }
  if (muddy) {
    // Rich brown Championship mud patches & tire-track scuffs!
    for (let i = 0; i < 42; i++) {
      const h1 = Math.sin(i * 127.1 + 5.2) * 43758.5453;
      const h2 = Math.sin(i * 269.5 + 11.4) * 43758.5453;
      const x = 140 + (h1 - Math.floor(h1)) * 744;
      const y = 140 + (h2 - Math.floor(h2)) * 744;
      const rx = 28 + (i % 5) * 18;
      const ry = 20 + (i % 4) * 14;
      const g = ctx.createRadialGradient(x, y, 4, x, y, rx);
      g.addColorStop(0, 'rgba(78, 46, 20, 0.88)');
      g.addColorStop(0.65, 'rgba(92, 58, 28, 0.62)');
      g.addColorStop(1, 'rgba(78, 46, 20, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, (i * 0.7) % Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = muddy ? 'rgba(226, 232, 240, 0.65)' : 'rgba(248, 250, 252, 0.92)';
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

function makeOtSkyTex(mode: 'storm' | 'crisis' | 'sunrise'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (mode === 'sunrise') {
    grad.addColorStop(0.0, '#0c1631');
    grad.addColorStop(0.38, '#3b1d52');
    grad.addColorStop(0.68, '#b91c1c');
    grad.addColorStop(0.88, '#f59e0b');
    grad.addColorStop(1.0, '#1e293b');
  } else if (mode === 'crisis') {
    grad.addColorStop(0.0, '#090306');
    grad.addColorStop(0.45, '#450a0a');
    grad.addColorStop(0.78, '#7f1d1d');
    grad.addColorStop(1.0, '#0f172a');
  } else {
    grad.addColorStop(0.0, '#070b14');
    grad.addColorStop(0.42, '#131d33');
    grad.addColorStop(0.75, '#1e293b');
    grad.addColorStop(0.92, '#334155');
    grad.addColorStop(1.0, '#0f172a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 24; i++) {
    const cx = (i * 193) % 1024;
    const cy = 155 + ((i * 59) % 190);
    const rx = 80 + (i % 5) * 34;
    const ry = 22 + (i % 3) * 14;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    cg.addColorStop(
      0,
      mode === 'sunrise'
        ? 'rgba(251, 191, 36, 0.25)'
        : mode === 'crisis'
          ? 'rgba(239, 68, 68, 0.22)'
          : 'rgba(148, 163, 184, 0.16)',
    );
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

function makeOtLedTex(mode: 'live' | 'relegated' | 'crisis' | 'rebuild'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const bg = ctx.createLinearGradient(0, 0, 1024, 0);
  if (mode === 'relegated' || mode === 'crisis') {
    bg.addColorStop(0, '#450a0a');
    bg.addColorStop(0.5, '#b91c1c');
    bg.addColorStop(1, '#450a0a');
  } else if (mode === 'rebuild') {
    bg.addColorStop(0, '#7f1d1d');
    bg.addColorStop(0.5, '#b45309');
    bg.addColorStop(1, '#7f1d1d');
  } else {
    bg.addColorStop(0, '#7f1d1d');
    bg.addColorStop(0.5, '#dc2626');
    bg.addColorStop(1, '#7f1d1d');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 128);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(0, 0, 1024, 9);
  ctx.fillRect(0, 119, 1024, 9);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 46px "Arial Black", Impact, sans-serif';
  const txt =
    mode === 'crisis'
      ? 'BREAKING: -$350M REVENUE COLLAPSE  •  SPONSORS CANCELLED'
      : mode === 'relegated'
        ? 'MANCHESTER UNITED RELEGATED!!  •  18TH PLACE  •  CHAMPIONSHIP'
        : mode === 'rebuild'
          ? 'OLD TRAFFORD  •  ACADEMY REBUILD  •  SURVIVE OR SINK?'
          : 'OLD TRAFFORD  •  STRETFORD END  •  90+6\' RELEGATION DECIDER';
  ctx.fillText(txt, 512, 66);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function makeOtScoreboardTex(mode: 'live' | 'relegated' | 'crisis' | 'rebuild'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  const bg = ctx.createLinearGradient(0, 0, 0, 384);
  bg.addColorStop(0, mode === 'crisis' ? '#450a0a' : '#7f1d1d');
  bg.addColorStop(1, '#09090b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 384);

  ctx.strokeStyle = mode === 'rebuild' ? '#facc15' : '#ef4444';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 1004, 364);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (mode === 'live') {
    ctx.fillStyle = '#fca5a5';
    ctx.font = '900 44px "Arial Black", Impact, sans-serif';
    ctx.fillText("OLD TRAFFORD  •  90+6'", 512, 82);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 116px "Arial Black", Impact, sans-serif';
    ctx.fillText('MUN  0 - 1', 512, 204);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 42px "Arial Black", Impact, sans-serif';
    ctx.fillText('18TH PLACE  •  MUST SCORE!', 512, 314);
  } else if (mode === 'relegated') {
    ctx.fillStyle = '#ef4444';
    ctx.font = '900 46px "Arial Black", Impact, sans-serif';
    ctx.fillText('FULL TIME  •  18TH PLACE', 512, 82);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 104px "Arial Black", Impact, sans-serif';
    ctx.fillText('RELEGATED!!', 512, 200);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 46px "Arial Black", Impact, sans-serif';
    ctx.fillText('WELCOME TO THE CHAMPIONSHIP', 512, 312);
  } else if (mode === 'crisis') {
    ctx.fillStyle = '#fca5a5';
    ctx.font = '900 46px "Arial Black", Impact, sans-serif';
    ctx.fillText('FINANCIAL MELTDOWN', 512, 82);
    ctx.fillStyle = '#ef4444';
    ctx.font = '900 112px "Arial Black", Impact, sans-serif';
    ctx.fillText('-$350 MILLION', 512, 202);
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 44px "Arial Black", Impact, sans-serif';
    ctx.fillText('NO UCL  •  SPONSORS OUT', 512, 314);
  } else {
    ctx.fillStyle = '#facc15';
    ctx.font = '900 46px "Arial Black", Impact, sans-serif';
    ctx.fillText('OLD TRAFFORD  •  THE FUTURE', 512, 84);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 92px "Arial Black", Impact, sans-serif';
    ctx.fillText('SURVIVE OR SINK?', 512, 202);
    ctx.fillStyle = '#4ade80';
    ctx.font = '900 44px "Arial Black", Impact, sans-serif';
    ctx.fillText('ACADEMY REBUILD BEGINS', 512, 314);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRoofSignTex(nightmare: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = nightmare ? '#1c0606' : '#7f1d1d';
  ctx.fillRect(0, 0, 1024, 160);
  ctx.strokeStyle = nightmare ? '#ef4444' : '#fef08a';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 1012, 148);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = nightmare ? '#ef4444' : '#ffffff';
  ctx.font = '900 66px "Arial Black", Impact, sans-serif';
  ctx.fillText(nightmare ? 'THEATRE OF NIGHTMARES' : 'THEATRE OF DREAMS', 512, 82);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeStokeScoreboardTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 1024, 384);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 1004, 364);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#93c5fd';
  ctx.font = '900 44px "Arial Black", Impact, sans-serif';
  ctx.fillText('RAINY TUESDAY NIGHT  •  CHAMPIONSHIP', 512, 84);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 118px "Arial Black", Impact, sans-serif';
  ctx.fillText('STOKE  2 - 0  MUN', 512, 206);
  ctx.fillStyle = '#fbbf24';
  ctx.font = '900 42px "Arial Black", Impact, sans-serif';
  ctx.fillText('COLD & MUDDY AWAY DAY', 512, 316);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeJetLiveryTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 1024, 256);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 175, 1024, 34);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 165, 1024, 10);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 64px "Arial Black", Impact, sans-serif';
  ctx.fillText('MADRID • PSG EXPRESS', 512, 92);
  ctx.fillStyle = '#dc2626';
  ctx.font = '900 32px "Arial Black", Impact, sans-serif';
  ctx.fillText('RELEASE CLAUSE AIRLINES', 512, 232);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSignArrowTex(label: string, bg: string, fg: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fg;
  ctx.font = '900 44px "Arial Black", Impact, sans-serif';
  ctx.fillText(label, 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Heavy 3D Manchester Rain Streaks (deterministic!)
 */
export const ManchesterRain3D: React.FC<{
  frame: number;
  intensity?: number;
}> = ({frame, intensity = 1}) => {
  if (intensity <= 0.05) return null;
  const t = frame / 60;
  return (
    <group>
      {Array.from({length: 64}).map((_, i) => {
        const h1 = Math.sin(i * 127.1 + 3.7) * 43758.5453;
        const h2 = Math.sin(i * 269.5 + 11.1) * 43758.5453;
        const x = ((h1 - Math.floor(h1)) - 0.5) * 24;
        const z = ((h2 - Math.floor(h2)) - 0.5) * 24 - 2;
        const y = 16 - ((t * (17 + (i % 5) * 2.2) + i * 0.63) % 16.5);
        return (
          <mesh key={i} position={[x, y, z]} rotation={[0, 0, -0.14]}>
            <cylinderGeometry args={[0.018, 0.018, 1.15, 4]} />
            <meshBasicMaterial
              color="#cbd5e1"
              transparent
              opacity={0.38 * intensity}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Iconic Old Trafford Leaking Roof Waterfall Meme!
 */
export const LeakingRoofWaterfall3D: React.FC<{
  frame: number;
  position: [number, number, number];
  active: boolean;
}> = ({frame, position, active}) => {
  if (!active) return null;
  const t = frame / 60;
  return (
    <group position={position}>
      {/* Broken dripping roof gutter overhead */}
      <mesh position={[0, 9.2, 0]} rotation={[0, 0, 0.12]}>
        <boxGeometry args={[4.4, 0.45, 1.2]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* Cascading translucent blue-white waterfall curtain */}
      <mesh position={[0, 4.5, 0]}>
        <cylinderGeometry args={[0.75, 1.35, 9.2, 16, 1, true]} />
        <meshBasicMaterial
          color="#7dd3fc"
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Falling water stream ribbons */}
      {[-0.65, -0.2, 0.25, 0.68].map((wx, i) => {
        const dropY = 8.8 - ((t * (10 + i * 1.4) + i * 0.7) % 8.6);
        return (
          <mesh key={i} position={[wx, dropY, Math.sin(t * 5 + i) * 0.15]}>
            <capsuleGeometry args={[0.14, 1.4, 4, 8]} />
            <meshBasicMaterial color="#e0f2fe" transparent opacity={0.68} />
          </mesh>
        );
      })}
      {/* Giant splashing ground puddle + expanding ripple rings + yellow WET FLOOR caution cone! */}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.9, 28]} />
        <meshPhysicalMaterial
          color="#38bdf8"
          roughness={0.08}
          metalness={0.2}
          clearcoat={1}
          transparent
          opacity={0.65}
        />
      </mesh>
      {/* Comedic Yellow Caution Wet Floor Cone right next to the Old Trafford roof waterfall! */}
      <group position={[-1.45, 0, 1.35]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 0.08, 0]} castShadow>
          <boxGeometry args={[0.72, 0.14, 0.72]} />
          <meshStandardMaterial color="#eab308" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.62, 0]} castShadow>
          <coneGeometry args={[0.3, 1.0, 4]} />
          <meshStandardMaterial color="#facc15" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.58, 0]}>
          <cylinderGeometry args={[0.18, 0.22, 0.18, 4]} />
          <meshStandardMaterial color="#111827" roughness={0.5} />
        </mesh>
      </group>
      {[0, 1, 2].map((ri) => {
        const rp = (t * 2.1 + ri * 0.33) % 1;
        return (
          <mesh key={ri} position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.4 + rp * 2.4, 0.56 + rp * 2.4, 24]} />
            <meshBasicMaterial color="#e0f2fe" transparent opacity={(1 - rp) * 0.75} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * 3D -$350M Financial Collapse Chart + Exploding Dollar Bills + Spinning Red Crisis Alarm!
 */
export const FinancialCrashChart3D: React.FC<{
  frame: number;
  position: [number, number, number];
  progress: number;
}> = ({frame, position, progress}) => {
  if (progress <= 0.01) return null;
  const t = frame / 60;
  const barHeights = [4.6, 3.8, 2.7, 1.6, 0.45];
  return (
    <group position={position}>
      {/* Dark metallic financial display plinth */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.4, 0.4, 2.2]} />
        <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Plunging Red Stock Bars */}
      {barHeights.map((h, i) => {
        const curH = Math.max(0.25, h * (1 - progress * (0.15 + i * 0.16)));
        const x = -2.4 + i * 1.2;
        return (
          <mesh key={i} position={[x, 0.4 + curH / 2, 0]} castShadow>
            <boxGeometry args={[0.78, curH, 0.78]} />
            <meshStandardMaterial
              color={i < 2 ? '#facc15' : '#ef4444'}
              emissive={i < 2 ? '#ca8a04' : '#dc2626'}
              emissiveIntensity={1.15}
              roughness={0.25}
            />
          </mesh>
        );
      })}
      {/* Giant Jagged Plunging Red Arrow */}
      <group position={[0.4, 3.2 - progress * 1.35, 0.85]} rotation={[0, 0, -0.58]}>
        <mesh>
          <boxGeometry args={[5.8, 0.36, 0.25]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={2.2} />
        </mesh>
        <mesh position={[3.0, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.62, 1.15, 6]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={2.4} />
        </mesh>
      </group>
      {/* Spinning Red Emergency Crisis Beacon on Top */}
      <group position={[0, 5.2, 0]}>
        <mesh>
          <cylinderGeometry args={[0.48, 0.54, 0.65, 16]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={2.6} />
        </mesh>
        <mesh rotation={[0, t * 8.5, 0]}>
          <boxGeometry args={[4.8, 0.14, 0.14]} />
          <meshBasicMaterial color="#fca5a5" transparent opacity={0.55} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
      {/* 28 Flying Swirling Dollar Bills & Sponsor Papers blowing away! */}
      {Array.from({length: 28}).map((_, i) => {
        const p = (t * (0.85 + (i % 4) * 0.2) + i * 0.29) % 1;
        const bx = (Math.sin(i * 4.3) * 3.8) + p * 2.8;
        const by = 0.8 + p * 5.8;
        const bz = Math.cos(i * 3.1) * 2.4;
        return (
          <mesh key={i} position={[bx, by, bz]} rotation={[t * 4 + i, t * 5.2, i]}>
            <boxGeometry args={[0.52, 0.26, 0.025]} />
            <meshStandardMaterial
              color={i % 3 === 0 ? '#facc15' : '#22c55e'}
              emissive={i % 3 === 0 ? '#eab308' : '#16a34a'}
              emissiveIntensity={0.55}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Bone-Locked 3D Rolling Suitcase (for Bruno, Mainoo, Garnacho sprinting for the exit!)
 */
export const RollingSuitcase3D: React.FC<{
  color?: string;
}> = ({color = '#0f172a'}) => (
  <group position={[0.18, -0.78, -0.18]} rotation={[0.25, 0, 0]}>
    {/* Extendable handle */}
    <mesh position={[0, 0.62, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 0.72, 8]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
    </mesh>
    {/* Hard-shell suitcase body */}
    <mesh position={[0, 0.08, 0]} castShadow>
      <boxGeometry args={[0.56, 0.78, 0.34]} />
      <meshStandardMaterial color={color} roughness={0.35} metalness={0.25} />
    </mesh>
    {/* Bright "TRANSFER" luggage sticker tag */}
    <mesh position={[0, 0.16, 0.18]}>
      <boxGeometry args={[0.34, 0.18, 0.02]} />
      <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.3} />
    </mesh>
    {/* Two spinner wheels */}
    {[-0.2, 0.2].map((wx, i) => (
      <mesh key={i} position={[wx, -0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 0.08, 10]} />
        <meshStandardMaterial color="#111827" />
      </mesh>
    ))}
  </group>
);

/**
 * Upright 3D Rain Umbrella (positioned cleanly in world space over the character's hand/head — zero bone-tilt overlap!)
 */
export const Umbrella3D: React.FC<{
  color?: string;
  position?: [number, number, number];
}> = ({color = '#dc2626', position = [0, 0, 0]}) => (
  <group position={position}>
    {/* Curved handle grip right at palm level (y = 0) */}
    <mesh position={[0, 0.05, 0]}>
      <cylinderGeometry args={[0.065, 0.065, 0.28, 10]} />
      <meshStandardMaterial color="#0f172a" roughness={0.55} />
    </mesh>
    {/* Long black umbrella shaft from hand cleanly up into high canopy */}
    <mesh position={[0, 1.75, 0]}>
      <cylinderGeometry args={[0.042, 0.042, 3.35, 8]} />
      <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
    </mesh>
    {/* Umbrella canopy sits cleanly ABOVE the character's hair (zero hat-clipping!) */}
    <mesh position={[0, 3.42, 0]}>
      <coneGeometry args={[1.55, 0.65, 18]} />
      <meshStandardMaterial color={color} roughness={0.45} side={THREE.DoubleSide} />
    </mesh>
  </group>
);

/**
 * Sleek 3D Transfer Private Jet ("MADRID • PSG EXPRESS") that blasts off into the night sky!
 */
export const TransferJet3D: React.FC<{
  frame: number;
  position: [number, number, number];
  takeoffProgress?: number; // 0 = parked, 1 = blasting diagonally into the clouds!
}> = ({frame, position, takeoffProgress = 0}) => {
  const t = frame / 60;
  const liveryTex = useMemo(() => makeJetLiveryTex(), []);
  const tx = position[0] + takeoffProgress * 18;
  const ty = position[1] + Math.pow(takeoffProgress, 1.5) * 14;
  const tz = position[2] - takeoffProgress * 10;
  const pitch = takeoffProgress * 0.34;
  return (
    <group position={[tx, ty, tz]} rotation={[0, -0.22, pitch]}>
      {/* Main white cylindrical fuselage */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[1.25, 8.6, 10, 20]} />
        <meshPhysicalMaterial color="#f8fafc" roughness={0.18} metalness={0.35} clearcoat={0.9} />
      </mesh>
      {/* Livery banner board along side of jet */}
      <mesh position={[0, 0.15, 1.28]}>
        <planeGeometry args={[7.4, 1.45]} />
        <meshStandardMaterial map={liveryTex} roughness={0.22} />
      </mesh>
      {/* Sleek tinted cockpit windshield */}
      <mesh position={[4.55, 0.35, 0]} scale={[1.1, 0.72, 0.92]}>
        <sphereGeometry args={[0.92, 16, 12]} />
        <meshPhysicalMaterial color="#0f172a" roughness={0.05} metalness={0.8} clearcoat={1} />
      </mesh>
      {/* Swept metallic wings */}
      <mesh position={[-0.2, -0.35, 0]} castShadow>
        <boxGeometry args={[2.6, 0.22, 11.4]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.55} roughness={0.25} />
      </mesh>
      {/* Tall vertical tail fin (red & gold) */}
      <mesh position={[-4.5, 1.9, 0]} rotation={[0, 0, 0.28]} castShadow>
        <boxGeometry args={[2.2, 3.0, 0.24]} />
        <meshStandardMaterial color="#dc2626" roughness={0.3} metalness={0.2} />
      </mesh>
      {/* Dual rear jet engines + glowing orange-blue afterburner flames! */}
      {[-1.55, 1.55].map((ez, i) => (
        <group key={i} position={[-3.4, 0.25, ez]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.45, 0.52, 2.2, 14]} />
            <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh
            position={[-1.6 - takeoffProgress * 1.1, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <coneGeometry args={[0.42, 1.8 + takeoffProgress * 2.6 + Math.sin(t * 32 + i) * 0.25, 12]} />
            <meshBasicMaterial
              color={takeoffProgress > 0.05 ? '#38bdf8' : '#fb923c'}
              transparent
              opacity={0.72}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * Mud Splash Explosion when Man Utd star wipes out on a rainy Tuesday night in Stoke!
 */
export const MudSplashBurst3D: React.FC<{
  frame: number;
  triggerFrame: number;
  position: [number, number, number];
}> = ({frame, triggerFrame, position}) => {
  const el = frame - triggerFrame;
  if (el < 0 || el > 52) return null;
  const p = el / 52;
  return (
    <group position={position}>
      {Array.from({length: 22}).map((_, i) => {
        const ang = (i / 22) * Math.PI * 2;
        const speed = 1.6 + (i % 4) * 0.75;
        const rx = Math.cos(ang) * p * speed * 1.9;
        const rz = Math.sin(ang) * p * speed * 1.9;
        const ry = Math.max(0.05, Math.sin(p * Math.PI) * (1.8 + (i % 3) * 0.85));
        return (
          <mesh key={i} position={[rx, ry, rz]} rotation={[p * 8 + i, i, p * 5]}>
            <dodecahedronGeometry args={[0.18 * (1 - p * 0.55), 0]} />
            <meshStandardMaterial color={i % 3 === 0 ? '#78350f' : '#451a03'} roughness={0.7} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Dramatic 3D Fork Signpost ("PREMIER LEAGUE" vs "LEAGUE ONE") for Act 5 Rebuild Finale!
 */
export const RebuildSignpost3D: React.FC<{
  frame: number;
  position: [number, number, number];
}> = ({frame, position}) => {
  const plTex = useMemo(() => makeSignArrowTex('PREMIER LEAGUE  ->', '#15803d', '#fef08a'), []);
  const l1Tex = useMemo(() => makeSignArrowTex('<-  LEAGUE ONE', '#991b1b', '#ffffff'), []);
  const t = frame / 60;
  return (
    <group position={position} rotation={[0, Math.sin(t * 1.4) * 0.08, 0]}>
      {/* Wooden/iron post */}
      <mesh position={[0, 2.5, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.2, 5.2, 12]} />
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
      </mesh>
      {/* Upper green-gold arrow pointing UP-RIGHT to Premier League */}
      <group position={[1.35, 4.35, 0.1]} rotation={[0, 0, 0.12]}>
        <mesh castShadow>
          <boxGeometry args={[3.4, 0.88, 0.14]} />
          <meshStandardMaterial color="#166534" />
        </mesh>
        <mesh position={[0, 0, 0.085]}>
          <planeGeometry args={[3.25, 0.78]} />
          <meshStandardMaterial map={plTex} emissiveMap={plTex} emissive="#ffffff" emissiveIntensity={0.65} />
        </mesh>
      </group>
      {/* Lower red arrow pointing DOWN-LEFT to League One */}
      <group position={[-1.35, 3.15, 0.1]} rotation={[0, 0, -0.14]}>
        <mesh castShadow>
          <boxGeometry args={[3.4, 0.88, 0.14]} />
          <meshStandardMaterial color="#7f1d1d" />
        </mesh>
        <mesh position={[0, 0, 0.085]}>
          <planeGeometry args={[3.25, 0.78]} />
          <meshStandardMaterial map={l1Tex} emissiveMap={l1Tex} emissive="#ffffff" emissiveIntensity={0.65} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * FULL 360-DEGREE OLD TRAFFORD STADIUM (LIVE -> RELEGATED NIGHTMARE -> CRISIS -> SUNRISE REBUILD!)
 */
export const OldTraffordStadiumV25: React.FC<{
  frame: number;
  mode: 'live' | 'relegated' | 'crisis' | 'rebuild';
  showRain?: boolean;
  hideGoal?: boolean;
}> = ({frame, mode, showRain = true, hideGoal = false}) => {
  const t = frame / 60;
  const pitchTex = useMemo(() => makePitchTex(false), []);
  const skyStorm = useMemo(() => makeOtSkyTex('storm'), []);
  const skyCrisis = useMemo(() => makeOtSkyTex('crisis'), []);
  const skySunrise = useMemo(() => makeOtSkyTex('sunrise'), []);
  const ledLive = useMemo(() => makeOtLedTex('live'), []);
  const ledRel = useMemo(() => makeOtLedTex('relegated'), []);
  const ledCrisis = useMemo(() => makeOtLedTex('crisis'), []);
  const ledRebuild = useMemo(() => makeOtLedTex('rebuild'), []);
  const sbLive = useMemo(() => makeOtScoreboardTex('live'), []);
  const sbRel = useMemo(() => makeOtScoreboardTex('relegated'), []);
  const sbCrisis = useMemo(() => makeOtScoreboardTex('crisis'), []);
  const sbRebuild = useMemo(() => makeOtScoreboardTex('rebuild'), []);
  const roofDreams = useMemo(() => makeRoofSignTex(false), []);
  const roofNightmare = useMemo(() => makeRoofSignTex(true), []);

  const activeSky = mode === 'sunrise' as never ? skySunrise : mode === 'rebuild' ? skySunrise : mode === 'crisis' ? skyCrisis : skyStorm;
  const activeLed = mode === 'crisis' ? ledCrisis : mode === 'relegated' ? ledRel : mode === 'rebuild' ? ledRebuild : ledLive;
  const activeSb = mode === 'crisis' ? sbCrisis : mode === 'relegated' ? sbRel : mode === 'rebuild' ? sbRebuild : sbLive;
  const isNightmare = mode === 'relegated' || mode === 'crisis';
  activeLed.offset.x = (t * 0.24) % 1;

  // 156 Sculpted Red Devil Fans around full 360° Old Trafford Bowl!
  const crowd = useMemo(() => {
    const arr: Array<{x: number; y: number; z: number; rotY: number; shirt: string; skin: string; phase: number}> = [];
    const skins = ['#f2cca8', '#e5b58a', '#c98e62', '#8d5524', '#f6d7b9'];
    const shirts = ['#dc2626', '#b91c1c', '#991b1b', '#111827', '#f8fafc', '#dc2626'];
    for (let tier = 0; tier < 3; tier++) {
      const count = 46 + tier * 10;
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
          shirt: shirts[(i + tier * 3) % shirts.length],
          skin: skins[(i * 5 + tier) % skins.length],
          phase: i * 0.45 + tier * 0.9,
        });
      }
    }
    return arr;
  }, []);

  const goalZ = -11.6;
  const goalW = 13.4;
  const goalH = 5.65;
  const goalD = 3.6;

  return (
    <group>
      {/* 1. Sky Dome */}
      <mesh rotation={[0, t * 0.014, 0]}>
        <sphereGeometry args={[95, 32, 20]} />
        <meshBasicMaterial map={activeSky} side={THREE.BackSide} />
      </mesh>

      {/* 2. Wet Rain-Slicked Old Trafford Pitch */}
      <mesh position={[0, -0.05, 1.2]} receiveShadow>
        <boxGeometry args={[38, 0.1, 38]} />
        <meshStandardMaterial map={pitchTex} roughness={0.48} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.09, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[52, 48]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>

      {/* 3. Pro Goal (13.4w x 5.65h) — cleanly hidden during Act 3 Private Jet Runway Escape! */}
      {!hideGoal && (
      <group position={[0, 0, goalZ]}>
        <mesh position={[-goalW / 2, goalH / 2, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, goalH, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} metalness={0.35} />
        </mesh>
        <mesh position={[goalW / 2, goalH / 2, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, goalH, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} metalness={0.35} />
        </mesh>
        <mesh position={[0, goalH, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, goalW + 0.32, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} metalness={0.35} />
        </mesh>
        {Array.from({length: 17}).map((_, i) => (
          <mesh key={`v_${i}`} position={[-goalW / 2 + (i / 16) * goalW, goalH / 2, -goalD]}>
            <cylinderGeometry args={[0.02, 0.02, goalH, 6]} />
            <meshBasicMaterial color="#e2e8f0" transparent opacity={0.78} />
          </mesh>
        ))}
        {Array.from({length: 9}).map((_, j) => (
          <mesh key={`h_${j}`} position={[0, 0.4 + (j / 8) * (goalH - 0.5), -goalD]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, goalW, 6]} />
            <meshBasicMaterial color="#e2e8f0" transparent opacity={0.75} />
          </mesh>
        ))}
        <mesh position={[0, goalH / 2, -goalD]}>
          <planeGeometry args={[goalW, goalH]} />
          <meshStandardMaterial color="#f1f5f9" transparent opacity={0.16} side={THREE.DoubleSide} />
        </mesh>
      </group>
      )}

      {/* 4. Scrolling Red LED Perimeter Boards */}
      <mesh position={[0, 0.65, -15.4]}>
        <boxGeometry args={[34, 1.3, 0.35]} />
        <meshStandardMaterial map={activeLed} emissiveMap={activeLed} emissive="#ffffff" emissiveIntensity={0.88} />
      </mesh>
      {[-17.2, 17.2].map((lx, i) => (
        <mesh key={i} position={[lx, 0.65, -1.0]} rotation={[0, lx < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <boxGeometry args={[29, 1.3, 0.35]} />
          <meshStandardMaterial map={activeLed} emissiveMap={activeLed} emissive="#ffffff" emissiveIntensity={0.78} />
        </mesh>
      ))}

      {/* 5. Full 360° Closed Red Devil Stadium Stands + Back Wall */}
      {[0, 1, 2].map((tier) => (
        <mesh key={tier} position={[0, 0.85 + tier * 2.15, -4.0]}>
          <cylinderGeometry args={[20.2 + tier * 3.4, 20.8 + tier * 3.4, 1.55, 56, 1, true]} />
          <meshStandardMaterial color={tier % 2 === 0 ? '#7f1d1d' : '#18181b'} side={THREE.DoubleSide} roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 5.2, -4.0]}>
        <cylinderGeometry args={[30.5, 30.5, 11.5, 48, 1, true]} />
        <meshStandardMaterial color="#14070a" side={THREE.BackSide} roughness={0.95} />
      </mesh>
      <mesh position={[0, 8.4, -4.0]}>
        <cylinderGeometry args={[29.8, 29.8, 0.65, 56, 1, true]} />
        <meshStandardMaterial color="#dc2626" emissive="#dc2626" emissiveIntensity={1.25} side={THREE.DoubleSide} />
      </mesh>

      {/* 6. Giant Scoreboard + "THEATRE OF DREAMS" -> Sparking "THEATRE OF NIGHTMARES" Crown! */}
      <group
        position={[0, 12.6, -26.0]}
        rotation={[0, 0, isNightmare ? -0.075 + Math.sin(t * 14) * 0.012 : 0]}
      >
        <mesh>
          <boxGeometry args={[12.8, 4.9, 0.8]} />
          <meshStandardMaterial color="#18181b" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.44]}>
          <planeGeometry args={[12.1, 4.35]} />
          <meshStandardMaterial
            map={activeSb}
            emissiveMap={activeSb}
            emissive="#ffffff"
            emissiveIntensity={isNightmare && Math.sin(t * 36) > 0.8 ? 0.35 : 0.92}
          />
        </mesh>
        <mesh position={[0, 3.4, 0.3]}>
          <planeGeometry args={[11.6, 1.65]} />
          <meshStandardMaterial
            map={isNightmare ? roofNightmare : roofDreams}
            emissiveMap={isNightmare ? roofNightmare : roofDreams}
            emissive="#ffffff"
            emissiveIntensity={isNightmare && Math.sin(t * 28) > 0.72 ? 0.3 : 0.88}
          />
        </mesh>
        {isNightmare &&
          [0, 1, 2, 3, 4].map((si) => {
            const sp = (t * 2.5 + si * 0.2) % 1;
            return (
              <mesh key={si} position={[-5.6 - sp * 1.4, 3.2 - sp * sp * 5.0, 0.65]}>
                <octahedronGeometry args={[0.16 * (1 - sp * 0.7), 0]} />
                <meshBasicMaterial color={si % 2 === 0 ? '#fef08a' : '#38bdf8'} />
              </mesh>
            );
          })}
      </group>

      {/* 7. 156 Shocked/Despairing Red Devil Fans in 360° Stands */}
      {crowd.map((fan, i) => {
        const armsUp = mode === 'rebuild' ? 0.55 + Math.sin(t * 6 + fan.phase) * 0.2 : -0.25 + Math.sin(t * 3 + fan.phase) * 0.08;
        return (
          <group key={i} position={[fan.x, fan.y, fan.z]} rotation={[0, fan.rotY, 0]}>
            <mesh position={[0, 0.88, 0]}>
              <capsuleGeometry args={[0.34, 0.48, 4, 8]} />
              <meshStandardMaterial color={fan.shirt} roughness={0.75} />
            </mesh>
            <mesh position={[0, 1.62, 0]}>
              <sphereGeometry args={[0.28, 10, 8]} />
              <meshStandardMaterial color={fan.skin} roughness={0.62} />
            </mesh>
            <mesh position={[-0.42, 1.48, 0.12]} rotation={[0, 0, armsUp]}>
              <capsuleGeometry args={[0.1, 0.56, 4, 6]} />
              <meshStandardMaterial color={fan.shirt} roughness={0.75} />
            </mesh>
            <mesh position={[0.42, 1.48, 0.12]} rotation={[0, 0, -armsUp]}>
              <capsuleGeometry args={[0.1, 0.56, 4, 6]} />
              <meshStandardMaterial color={fan.shirt} roughness={0.75} />
            </mesh>
          </group>
        );
      })}

      {/* 8. Four Stadium Floodlights */}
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
            <meshStandardMaterial color="#fffbeb" emissive="#fef3c7" emissiveIntensity={1.9} />
          </mesh>
        </group>
      ))}

      {showRain && <ManchesterRain3D frame={frame} intensity={mode === 'rebuild' ? 0.35 : 1.0} />}
    </group>
  );
};

/**
 * ACT 4 — RAINY TUESDAY NIGHT IN STOKE (MUDDY CHAMPIONSHIP GROUND + VIP RIVAL TROPHY BALCONY!)
 */
export const ChampionshipMudStadiumV25: React.FC<{
  frame: number;
}> = ({frame}) => {
  const t = frame / 60;
  const mudPitchTex = useMemo(() => makePitchTex(true), []);
  const stormSky = useMemo(() => makeOtSkyTex('storm'), []);
  const stokeSbTex = useMemo(() => makeStokeScoreboardTex(), []);

  const crowd = useMemo(() => {
    const arr: Array<{x: number; y: number; z: number; rotY: number; shirt: string; skin: string; phase: number}> = [];
    const shirts = ['#ffffff', '#dc2626', '#1d4ed8', '#334155'];
    const skins = ['#f2cca8', '#e5b58a', '#c98e62'];
    for (let tier = 0; tier < 2; tier++) {
      const count = 42 + tier * 8;
      const radius = 19.5 + tier * 3.0;
      const baseY = 1.1 + tier * 1.9;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2;
        const x = Math.cos(ang) * radius;
        const z = -4.0 + Math.sin(ang) * radius;
        arr.push({
          x,
          y: baseY,
          z,
          rotY: Math.atan2(-x, -z),
          shirt: shirts[(i + tier) % shirts.length],
          skin: skins[(i * 3) % skins.length],
          phase: i * 0.5,
        });
      }
    }
    return arr;
  }, []);

  return (
    <group>
      <mesh rotation={[0, t * 0.01, 0]}>
        <sphereGeometry args={[95, 32, 20]} />
        <meshBasicMaterial map={stormSky} side={THREE.BackSide} />
      </mesh>

      {/* Muddy Rain-Soaked Championship Pitch */}
      <mesh position={[0, -0.05, 1.2]} receiveShadow>
        <boxGeometry args={[36, 0.1, 36]} />
        <meshStandardMaterial map={mudPitchTex} roughness={0.62} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[50, 48]} />
        <meshStandardMaterial color="#1e293b" roughness={0.95} />
      </mesh>

      {/* Glossy Standing Mud Puddles right on the playing surface! */}
      {[
        [-0.4, 0.02, 0.6, 2.3],
        [3.6, 0.02, -3.5, 1.8],
        [-4.2, 0.02, -4.8, 2.1],
      ].map(([px, py, pz, r], i) => (
        <mesh key={i} position={[px, py, pz]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[r, 20]} />
          <meshPhysicalMaterial color="#451a03" roughness={0.08} clearcoat={1} />
        </mesh>
      ))}

      {/* Smaller Rustic 360° Lower-League Brick & Tin Stands */}
      {[0, 1].map((tier) => (
        <mesh key={tier} position={[0, 0.7 + tier * 1.9, -4.0]}>
          <cylinderGeometry args={[18.8 + tier * 3.0, 19.3 + tier * 3.0, 1.4, 48, 1, true]} />
          <meshStandardMaterial color={tier === 0 ? '#475569' : '#334155'} side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 4.4, -4.0]}>
        <cylinderGeometry args={[26.5, 26.5, 9.5, 48, 1, true]} />
        <meshStandardMaterial color="#0f172a" side={THREE.BackSide} roughness={0.95} />
      </mesh>

      {/* Crooked Lower-League Scoreboard "STOKE 2 - 0 MUN" */}
      <group position={[0, 10.6, -22.5]} rotation={[0, 0, 0.045]}>
        <mesh>
          <boxGeometry args={[11.6, 4.4, 0.7]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.4]}>
          <planeGeometry args={[11.0, 3.9]} />
          <meshStandardMaterial map={stokeSbTex} emissiveMap={stokeSbTex} emissive="#ffffff" emissiveIntensity={0.82} />
        </mesh>
      </group>

      {/* Rustic Goal */}
      <group position={[0, 0, -11.6]}>
        <mesh position={[-6.2, 2.6, 0]}><cylinderGeometry args={[0.14, 0.14, 5.2, 12]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
        <mesh position={[6.2, 2.6, 0]}><cylinderGeometry args={[0.14, 0.14, 5.2, 12]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
        <mesh position={[0, 5.2, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.14, 0.14, 12.6, 12]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
        <mesh position={[0, 2.6, -3.0]}><planeGeometry args={[12.4, 5.2]} /><meshStandardMaterial color="#cbd5e1" transparent opacity={0.22} side={THREE.DoubleSide} /></mesh>
      </group>

      {/* Glowing Golden Premier League VIP Balcony on Right Side (City & Liverpool Rivals Laughing!) */}
      <group position={[8.6, 3.6, -6.2]} rotation={[0, -0.55, 0]}>
        <mesh castShadow>
          <boxGeometry args={[6.4, 0.55, 3.4]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.65, 1.6]}>
          <boxGeometry args={[6.4, 0.9, 0.14]} />
          <meshStandardMaterial color="#facc15" emissive="#ca8a04" emissiveIntensity={0.45} metalness={0.85} roughness={0.2} />
        </mesh>
      </group>

      {/* Lower-League Fans */}
      {crowd.map((fan, i) => (
        <group key={i} position={[fan.x, fan.y + Math.abs(Math.sin(t * 5 + fan.phase)) * 0.25, fan.z]} rotation={[0, fan.rotY, 0]}>
          <mesh position={[0, 0.85, 0]}><capsuleGeometry args={[0.32, 0.45, 4, 8]} /><meshStandardMaterial color={fan.shirt} roughness={0.78} /></mesh>
          <mesh position={[0, 1.56, 0]}><sphereGeometry args={[0.26, 8, 8]} /><meshStandardMaterial color={fan.skin} roughness={0.65} /></mesh>
        </group>
      ))}

      <ManchesterRain3D frame={frame} intensity={1.15} />
    </group>
  );
};
