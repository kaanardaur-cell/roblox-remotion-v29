import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ManchesterRain3D} from './OldTraffordRelegationV25';

/**
 * Engine V25 — Fenerbahçe Relegation Turkish Cinema Worlds & Props!
 * 1. 360° Closed Rainy Chobani Stadyumu ("CHOBANİ STADYUMU" -> sparking "KADIKÖY KABUSU")
 * 2. Turkish Private Transfer Jet ("AVRUPA • ARABİSTAN EXPRESS")
 * 3. Muddy Rainy 1. Lig Away Stadium ("BANDIRMA 2 - 0 FB" + Golden Süper Lig VIP Balcony for GS & BJK!)
 * 4. Turkish Rebuild Fork Signpost ("SÜPER LİG ->" vs "<- 2. LİG")
 */

function makeTrPitchTex(muddy: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  const stripes = 14;
  const sh = 1024 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = muddy
      ? i % 2 === 0
        ? '#275229'
        : '#2f5e31'
      : i % 2 === 0
        ? '#18632d'
        : '#1f7838';
    ctx.fillRect(0, i * sh, 1024, sh + 1);
  }
  for (let i = 0; i < 4800; i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const h2 = Math.sin(i * 78.233) * 43758.5453;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(10,45,18,0.16)' : 'rgba(134,239,172,0.08)';
    ctx.fillRect((h1 - Math.floor(h1)) * 1024, (h2 - Math.floor(h2)) * 1024, 3, 6);
  }
  if (muddy) {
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

function makeKadikoySkyTex(mode: 'storm' | 'crisis' | 'sunrise'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (mode === 'sunrise') {
    grad.addColorStop(0.0, '#091534');
    grad.addColorStop(0.38, '#1e3a8a');
    grad.addColorStop(0.7, '#ca8a04');
    grad.addColorStop(0.9, '#facc15');
    grad.addColorStop(1.0, '#1e293b');
  } else if (mode === 'crisis') {
    grad.addColorStop(0.0, '#07040b');
    grad.addColorStop(0.45, '#450a0a');
    grad.addColorStop(0.78, '#7f1d1d');
    grad.addColorStop(1.0, '#0f172a');
  } else {
    grad.addColorStop(0.0, '#050a18');
    grad.addColorStop(0.45, '#0f1e42');
    grad.addColorStop(0.78, '#1e293b');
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
        ? 'rgba(250, 204, 21, 0.25)'
        : mode === 'crisis'
          ? 'rgba(239, 68, 68, 0.22)'
          : 'rgba(148, 163, 184, 0.14)',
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

function makeKadikoyLedTex(mode: 'live' | 'relegated' | 'crisis' | 'rebuild'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const bg = ctx.createLinearGradient(0, 0, 1024, 0);
  if (mode === 'relegated' || mode === 'crisis') {
    bg.addColorStop(0, '#450a0a');
    bg.addColorStop(0.5, '#b91c1c');
    bg.addColorStop(1, '#450a0a');
  } else {
    bg.addColorStop(0, '#0b1d4a');
    bg.addColorStop(0.5, '#1e3a8a');
    bg.addColorStop(1, '#0b1d4a');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 128);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 1024, 9);
  ctx.fillRect(0, 119, 1024, 9);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px "Arial Black", Impact, sans-serif';
  const txt =
    mode === 'crisis'
      ? 'SON DAKİKA: -100M € MALİ KRİZ  •  SPONSORLAR MASADAN KALKTI'
      : mode === 'relegated'
        ? 'FENERBAHÇE TARİHTE İLK KEZ KÜME DÜŞTÜ!!  •  1. LİG'
        : mode === 'rebuild'
          ? 'CHOBANİ STADYUMU  •  ALTYAPI DİRİLİŞİ  •  GERİ DÖNER Mİ?'
          : "CHOBANİ STADYUMU  •  KADIKÖY  •  90+6' KALMA MAÇI";
  ctx.fillText(txt, 512, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function makeKadikoyScoreboardTex(mode: 'live' | 'relegated' | 'crisis' | 'rebuild'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  const bg = ctx.createLinearGradient(0, 0, 0, 384);
  bg.addColorStop(0, mode === 'crisis' || mode === 'relegated' ? '#7f1d1d' : '#0b1d4a');
  bg.addColorStop(1, '#020617');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 384);
  ctx.strokeStyle = mode === 'relegated' || mode === 'crisis' ? '#ef4444' : '#facc15';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 1004, 364);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (mode === 'live') {
    ctx.fillStyle = '#facc15';
    ctx.font = '900 44px "Arial Black", Impact, sans-serif';
    ctx.fillText("CHOBANİ STADYUMU  •  90+6'", 512, 82);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 116px "Arial Black", Impact, sans-serif';
    ctx.fillText('FB  0 - 1', 512, 204);
    ctx.fillStyle = '#fca5a5';
    ctx.font = '900 42px "Arial Black", Impact, sans-serif';
    ctx.fillText('16. SIRA  •  GOL LAZIM!', 512, 314);
  } else if (mode === 'relegated') {
    ctx.fillStyle = '#fca5a5';
    ctx.font = '900 46px "Arial Black", Impact, sans-serif';
    ctx.fillText('MAÇ SONU  •  16. SIRA', 512, 82);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 100px "Arial Black", Impact, sans-serif';
    ctx.fillText('KÜME DÜŞTÜ!!', 512, 200);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 44px "Arial Black", Impact, sans-serif';
    ctx.fillText('TARİHTE İLK KEZ 1. LİG', 512, 312);
  } else if (mode === 'crisis') {
    ctx.fillStyle = '#fca5a5';
    ctx.font = '900 46px "Arial Black", Impact, sans-serif';
    ctx.fillText('DEV MALİ KRİZ', 512, 82);
    ctx.fillStyle = '#ef4444';
    ctx.font = '900 108px "Arial Black", Impact, sans-serif';
    ctx.fillText('-100 MİLYON €', 512, 202);
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 42px "Arial Black", Impact, sans-serif';
    ctx.fillText('AVRUPA YOK  •  SPONSOR KAÇTI', 512, 314);
  } else {
    ctx.fillStyle = '#facc15';
    ctx.font = '900 46px "Arial Black", Impact, sans-serif';
    ctx.fillText('CHOBANİ STADYUMU  •  GELECEK', 512, 84);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 94px "Arial Black", Impact, sans-serif';
    ctx.fillText('GERİ DÖNER Mİ?', 512, 202);
    ctx.fillStyle = '#4ade80';
    ctx.font = '900 44px "Arial Black", Impact, sans-serif';
    ctx.fillText('ALTYAPI GENÇLERİ SAHADA', 512, 314);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeKadikoyRoofTex(nightmare: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = nightmare ? '#1c0606' : '#0b1d4a';
  ctx.fillRect(0, 0, 1024, 160);
  ctx.strokeStyle = nightmare ? '#ef4444' : '#facc15';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 1012, 148);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = nightmare ? '#ef4444' : '#facc15';
  ctx.font = '900 68px "Arial Black", Impact, sans-serif';
  ctx.fillText(nightmare ? 'KADIKÖY KABUSU' : 'CHOBANİ STADYUMU', 512, 82);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBirinciLigSbTex(): THREE.CanvasTexture {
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
  ctx.fillText('PAZAR DEPLASMANI  •  1. LİG', 512, 84);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 106px "Arial Black", Impact, sans-serif';
  ctx.fillText('BANDIRMA 2 - 0 FB', 512, 206);
  ctx.fillStyle = '#fbbf24';
  ctx.font = '900 42px "Arial Black", Impact, sans-serif';
  ctx.fillText('AĞIR VE ÇAMURLU ZEMİN', 512, 316);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTrJetLiveryTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 1024, 256);
  ctx.fillStyle = '#0f2964';
  ctx.fillRect(0, 175, 1024, 34);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 165, 1024, 10);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 58px "Arial Black", Impact, sans-serif';
  ctx.fillText('AVRUPA • ARABİSTAN', 512, 92);
  ctx.fillStyle = '#dc2626';
  ctx.font = '900 32px "Arial Black", Impact, sans-serif';
  ctx.fillText('SERBEST KALMA EXPRESS', 512, 232);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTrArrowTex(label: string, bg: string, fg: string): THREE.CanvasTexture {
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
  ctx.font = '900 46px "Arial Black", Impact, sans-serif';
  ctx.fillText(label, 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeVipSignTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fef08a';
  ctx.font = '900 46px "Arial Black", Impact, sans-serif';
  ctx.fillText('SÜPER LİG  •  VIP', 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Sleek Turkish Private Transfer Jet ("AVRUPA • ARABİSTAN / SERBEST KALMA EXPRESS") + VIP Runway + Red Carpet Stairs!
 */
export const TurkishTransferJet3D: React.FC<{
  frame: number;
  position: [number, number, number];
  takeoffProgress?: number;
}> = ({frame, position, takeoffProgress = 0}) => {
  const t = frame / 60;
  const liveryTex = useMemo(() => makeTrJetLiveryTex(), []);
  const tx = position[0] + takeoffProgress * 18;
  const ty = position[1] + Math.pow(takeoffProgress, 1.5) * 14;
  const tz = position[2] - takeoffProgress * 10;
  const pitch = takeoffProgress * 0.34;
  return (
    <group>
      {/* Lit Airport Tarmac Runway Strip + Blinking Runway Edge Beacons + Red Carpet Boarding Stairs! */}
      <group position={[0, 0.025, position[2]]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[34, 8.6]} />
          <meshStandardMaterial color="#1e293b" roughness={0.62} metalness={0.08} />
        </mesh>
        {/* Dashed white runway center stripes */}
        {[-12, -7.5, -3, 1.5, 6, 10.5].map((rx, i) => (
          <mesh key={`rs_${i}`} position={[rx, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.6, 0.28]} />
            <meshBasicMaterial color="#e2e8f0" />
          </mesh>
        ))}
        {/* Blinking yellow airport runway edge beacon lights */}
        {[-11, -6.5, -2, 2.5, 7, 11.5].map((rx, i) => {
          const on = Math.sin(t * 9 - i * 0.8) > 0;
          return (
            <React.Fragment key={`rl_${i}`}>
              <mesh position={[rx, 0.16, 4.0]}>
                <sphereGeometry args={[0.16, 8, 8]} />
                <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={on ? 2.6 : 0.6} />
              </mesh>
              <mesh position={[rx, 0.16, -4.0]}>
                <sphereGeometry args={[0.16, 8, 8]} />
                <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={on ? 2.6 : 0.6} />
              </mesh>
            </React.Fragment>
          );
        })}
        {/* Red Carpet Boarding Walkway leading right to the Jet! */}
        <mesh position={[position[0] - 0.8, 0.03, 5.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.2, 6.2]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.75} />
        </mesh>
        {/* Boarding Staircase (visible before takeoff) */}
        {takeoffProgress < 0.08 && (
          <group position={[position[0] + 1.4, 0, 1.9]}>
            {[0, 1, 2, 3].map((step) => (
              <mesh key={step} position={[0, 0.35 + step * 0.42, 1.3 - step * 0.38]} castShadow>
                <boxGeometry args={[1.6, 0.16, 0.44]} />
                <meshStandardMaterial color={step % 2 === 0 ? '#dc2626' : '#e2e8f0'} roughness={0.4} />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* Jet Body + Spinning Engines + Takeoff Exhaust Smoke Plumes! */}
      <group position={[tx, ty, tz]} rotation={[0, -0.22, pitch]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[1.25, 8.6, 10, 20]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.18} metalness={0.35} clearcoat={0.9} />
        </mesh>
        <mesh position={[0, 0.15, 1.28]}>
          <planeGeometry args={[7.4, 1.45]} />
          <meshStandardMaterial map={liveryTex} roughness={0.22} />
        </mesh>
        <mesh position={[4.55, 0.35, 0]} scale={[1.1, 0.72, 0.92]}>
          <sphereGeometry args={[0.92, 16, 12]} />
          <meshPhysicalMaterial color="#0f172a" roughness={0.05} metalness={0.8} clearcoat={1} />
        </mesh>
        <mesh position={[-0.2, -0.35, 0]} castShadow>
          <boxGeometry args={[2.6, 0.22, 11.4]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.55} roughness={0.25} />
        </mesh>
        <mesh position={[-4.5, 1.9, 0]} rotation={[0, 0, 0.28]} castShadow>
          <boxGeometry args={[2.2, 3.0, 0.24]} />
          <meshStandardMaterial color="#0f2964" roughness={0.3} metalness={0.2} />
        </mesh>
        {[-1.55, 1.55].map((ez, i) => (
          <group key={i} position={[-3.4, 0.25, ez]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.45, 0.52, 2.2, 14]} />
              <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.2} />
            </mesh>
            <mesh position={[-1.6 - takeoffProgress * 1.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <coneGeometry args={[0.42, 1.8 + takeoffProgress * 2.6 + Math.sin(t * 32 + i) * 0.25, 12]} />
              <meshBasicMaterial
                color={takeoffProgress > 0.05 ? '#38bdf8' : '#fb923c'}
                transparent
                opacity={0.78}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
            {/* Swirling jet exhaust vapor trail during takeoff */}
            {takeoffProgress > 0.02 &&
              [0, 1, 2].map((sp) => {
                const p = (t * 2.4 + sp * 0.33 + i * 0.2) % 1;
                return (
                  <mesh key={sp} position={[-2.6 - p * 4.2, -p * 0.4, 0]}>
                    <sphereGeometry args={[0.42 + p * 0.72, 8, 8]} />
                    <meshBasicMaterial color="#cbd5e1" transparent opacity={(1 - p) * 0.34} depthWrite={false} />
                  </mesh>
                );
              })}
          </group>
        ))}
      </group>
    </group>
  );
};

/**
 * Turkish Rebuild Fork Signpost ("SÜPER LİG ->" vs "<- 2. LİG")!
 */
export const TurkishRebuildSignpost3D: React.FC<{
  frame: number;
  position: [number, number, number];
}> = ({frame, position}) => {
  const slTex = useMemo(() => makeTrArrowTex('SÜPER LİG  ->', '#15803d', '#fef08a'), []);
  const l2Tex = useMemo(() => makeTrArrowTex('<-  2. LİG', '#991b1b', '#ffffff'), []);
  const t = frame / 60;
  return (
    <group position={position} rotation={[0, Math.sin(t * 1.4) * 0.08, 0]}>
      <mesh position={[0, 2.5, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.2, 5.2, 12]} />
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
      </mesh>
      <group position={[1.35, 4.35, 0.1]} rotation={[0, 0, 0.12]}>
        <mesh castShadow>
          <boxGeometry args={[3.4, 0.88, 0.14]} />
          <meshStandardMaterial color="#166534" />
        </mesh>
        <mesh position={[0, 0, 0.085]}>
          <planeGeometry args={[3.25, 0.78]} />
          <meshStandardMaterial map={slTex} emissiveMap={slTex} emissive="#ffffff" emissiveIntensity={0.65} />
        </mesh>
      </group>
      <group position={[-1.35, 3.15, 0.1]} rotation={[0, 0, -0.14]}>
        <mesh castShadow>
          <boxGeometry args={[3.4, 0.88, 0.14]} />
          <meshStandardMaterial color="#7f1d1d" />
        </mesh>
        <mesh position={[0, 0, 0.085]}>
          <planeGeometry args={[3.25, 0.78]} />
          <meshStandardMaterial map={l2Tex} emissiveMap={l2Tex} emissive="#ffffff" emissiveIntensity={0.65} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * FULL 360-DEGREE CHOBANİ STADYUMU (KADIKÖY RELEGATION -> CRISIS -> SUNRISE REBUILD!)
 */
export const KadikoyRelegationStadiumV25: React.FC<{
  frame: number;
  mode: 'live' | 'relegated' | 'crisis' | 'rebuild';
  showRain?: boolean;
  hideGoal?: boolean;
}> = ({frame, mode, showRain = true, hideGoal = false}) => {
  const t = frame / 60;
  const pitchTex = useMemo(() => makeTrPitchTex(false), []);
  const skyStorm = useMemo(() => makeKadikoySkyTex('storm'), []);
  const skyCrisis = useMemo(() => makeKadikoySkyTex('crisis'), []);
  const skySunrise = useMemo(() => makeKadikoySkyTex('sunrise'), []);
  const ledLive = useMemo(() => makeKadikoyLedTex('live'), []);
  const ledRel = useMemo(() => makeKadikoyLedTex('relegated'), []);
  const ledCrisis = useMemo(() => makeKadikoyLedTex('crisis'), []);
  const ledRebuild = useMemo(() => makeKadikoyLedTex('rebuild'), []);
  const sbLive = useMemo(() => makeKadikoyScoreboardTex('live'), []);
  const sbRel = useMemo(() => makeKadikoyScoreboardTex('relegated'), []);
  const sbCrisis = useMemo(() => makeKadikoyScoreboardTex('crisis'), []);
  const sbRebuild = useMemo(() => makeKadikoyScoreboardTex('rebuild'), []);
  const roofNormal = useMemo(() => makeKadikoyRoofTex(false), []);
  const roofNightmare = useMemo(() => makeKadikoyRoofTex(true), []);

  const activeSky = mode === 'rebuild' ? skySunrise : mode === 'crisis' ? skyCrisis : skyStorm;
  const activeLed = mode === 'crisis' ? ledCrisis : mode === 'relegated' ? ledRel : mode === 'rebuild' ? ledRebuild : ledLive;
  const activeSb = mode === 'crisis' ? sbCrisis : mode === 'relegated' ? sbRel : mode === 'rebuild' ? sbRebuild : sbLive;
  const isNightmare = mode === 'relegated' || mode === 'crisis';
  activeLed.offset.x = (t * 0.24) % 1;

  const crowd = useMemo(() => {
    const arr: Array<{x: number; y: number; z: number; rotY: number; shirt: string; skin: string; phase: number}> = [];
    const skins = ['#f2cca8', '#e5b58a', '#c98e62', '#8d5524', '#f6d7b9'];
    const shirts = ['#facc15', '#0f2964', '#facc15', '#1d4ed8', '#fef08a', '#0b1d4a'];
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
      <mesh rotation={[0, t * 0.014, 0]}>
        <sphereGeometry args={[95, 32, 20]} />
        <meshBasicMaterial map={activeSky} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, -0.05, 1.2]} receiveShadow>
        <boxGeometry args={[38, 0.1, 38]} />
        <meshStandardMaterial map={pitchTex} roughness={0.48} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.09, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[52, 48]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>

      {!hideGoal && (
        <group position={[0, 0, goalZ]}>
          <mesh position={[-goalW / 2, goalH / 2, 0]} castShadow><cylinderGeometry args={[0.16, 0.16, goalH, 16]} /><meshStandardMaterial color="#f8fafc" roughness={0.25} metalness={0.35} /></mesh>
          <mesh position={[goalW / 2, goalH / 2, 0]} castShadow><cylinderGeometry args={[0.16, 0.16, goalH, 16]} /><meshStandardMaterial color="#f8fafc" roughness={0.25} metalness={0.35} /></mesh>
          <mesh position={[0, goalH, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.16, 0.16, goalW + 0.32, 16]} /><meshStandardMaterial color="#f8fafc" roughness={0.25} metalness={0.35} /></mesh>
          {Array.from({length: 17}).map((_, i) => (
            <mesh key={`v_${i}`} position={[-goalW / 2 + (i / 16) * goalW, goalH / 2, -goalD]}><cylinderGeometry args={[0.02, 0.02, goalH, 6]} /><meshBasicMaterial color="#e2e8f0" transparent opacity={0.78} /></mesh>
          ))}
          {Array.from({length: 9}).map((_, j) => (
            <mesh key={`h_${j}`} position={[0, 0.4 + (j / 8) * (goalH - 0.5), -goalD]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, goalW, 6]} /><meshBasicMaterial color="#e2e8f0" transparent opacity={0.75} /></mesh>
          ))}
          <mesh position={[0, goalH / 2, -goalD]}><planeGeometry args={[goalW, goalH]} /><meshStandardMaterial color="#f1f5f9" transparent opacity={0.16} side={THREE.DoubleSide} /></mesh>
        </group>
      )}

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

      {[0, 1, 2].map((tier) => (
        <mesh key={tier} position={[0, 0.85 + tier * 2.15, -4.0]}>
          <cylinderGeometry args={[20.2 + tier * 3.4, 20.8 + tier * 3.4, 1.55, 56, 1, true]} />
          <meshStandardMaterial color={tier % 2 === 0 ? '#0b1d4a' : '#111827'} side={THREE.DoubleSide} roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 5.2, -4.0]}>
        <cylinderGeometry args={[30.5, 30.5, 11.5, 48, 1, true]} />
        <meshStandardMaterial color="#070d1f" side={THREE.BackSide} roughness={0.95} />
      </mesh>
      <mesh position={[0, 8.4, -4.0]}>
        <cylinderGeometry args={[29.8, 29.8, 0.65, 56, 1, true]} />
        <meshStandardMaterial
          color={isNightmare ? '#ef4444' : '#facc15'}
          emissive={isNightmare ? '#dc2626' : '#f59e0b'}
          emissiveIntensity={1.25}
          side={THREE.DoubleSide}
        />
      </mesh>

      <group
        position={[0, 12.6, -26.0]}
        rotation={[0, 0, isNightmare ? -0.075 + Math.sin(t * 14) * 0.012 : 0]}
      >
        <mesh><boxGeometry args={[12.8, 4.9, 0.8]} /><meshStandardMaterial color="#0b1d4a" metalness={0.7} roughness={0.3} /></mesh>
        <mesh position={[0, 0, 0.44]}>
          <planeGeometry args={[12.1, 4.35]} />
          <meshStandardMaterial map={activeSb} emissiveMap={activeSb} emissive="#ffffff" emissiveIntensity={isNightmare && Math.sin(t * 36) > 0.8 ? 0.35 : 0.92} />
        </mesh>
        <mesh position={[0, 3.4, 0.3]}>
          <planeGeometry args={[11.6, 1.65]} />
          <meshStandardMaterial map={isNightmare ? roofNightmare : roofNormal} emissiveMap={isNightmare ? roofNightmare : roofNormal} emissive="#ffffff" emissiveIntensity={isNightmare && Math.sin(t * 28) > 0.72 ? 0.3 : 0.88} />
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

      {crowd.map((fan, i) => {
        const armsUp = mode === 'rebuild' ? 0.55 + Math.sin(t * 6 + fan.phase) * 0.2 : -0.25 + Math.sin(t * 3 + fan.phase) * 0.08;
        return (
          <group key={i} position={[fan.x, fan.y, fan.z]} rotation={[0, fan.rotY, 0]}>
            <mesh position={[0, 0.88, 0]}><capsuleGeometry args={[0.34, 0.48, 4, 8]} /><meshStandardMaterial color={fan.shirt} roughness={0.75} /></mesh>
            <mesh position={[0, 1.62, 0]}><sphereGeometry args={[0.28, 10, 8]} /><meshStandardMaterial color={fan.skin} roughness={0.62} /></mesh>
            <mesh position={[-0.42, 1.48, 0.12]} rotation={[0, 0, armsUp]}><capsuleGeometry args={[0.1, 0.56, 4, 6]} /><meshStandardMaterial color={fan.shirt} roughness={0.75} /></mesh>
            <mesh position={[0.42, 1.48, 0.12]} rotation={[0, 0, -armsUp]}><capsuleGeometry args={[0.1, 0.56, 4, 6]} /><meshStandardMaterial color={fan.shirt} roughness={0.75} /></mesh>
          </group>
        );
      })}

      {[[-22, 0, -22, 0.45], [22, 0, -22, -0.45], [-24, 0, 12, 0.85], [24, 0, 12, -0.85]].map(([tx, ty, tz, ry], i) => {
        const flick = isNightmare && Math.sin(t * 29 + i * 2.1) > 0.72 ? 0.35 : 1.95;
        return (
          <group key={i} position={[tx, ty, tz]} rotation={[0, ry, 0]}>
            <mesh position={[0, 11, 0]}><cylinderGeometry args={[0.45, 0.72, 22, 10]} /><meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} /></mesh>
            <mesh position={[0, 22, 0.5]} rotation={[0.35, 0, 0]}>
              <boxGeometry args={[4.4, 2.2, 0.5]} />
              <meshStandardMaterial
                color="#fffbeb"
                emissive={isNightmare && i % 2 === 0 ? '#ef4444' : '#fef3c7'}
                emissiveIntensity={flick}
              />
            </mesh>
          </group>
        );
      })}

      {/* 16 Giant Swaying Sarı-Lacivert Flags around 360° Chobani Stadyumu! */}
      {Array.from({length: 16}).map((_, i) => {
        const ang = (i / 16) * Math.PI * 2;
        const r = 23.2 + (i % 2) * 3.0;
        const sway = Math.sin(t * (mode === 'rebuild' ? 4.8 : 2.2) + i * 1.1) * (mode === 'rebuild' ? 0.42 : 0.14);
        return (
          <group key={`fl_${i}`} position={[Math.cos(ang) * r, 3.6 + (i % 2) * 2.0, -4.0 + Math.sin(ang) * r]} rotation={[0, 0, sway]}>
            <mesh position={[0, 2.0, 0]}><cylinderGeometry args={[0.045, 0.055, 4.2, 8]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
            <mesh position={[1.1, 3.4, 0]}><boxGeometry args={[2.1, 1.3, 0.06]} /><meshStandardMaterial color={i % 2 === 0 ? '#facc15' : '#0f2964'} emissive={i % 2 === 0 ? '#eab308' : '#1e3a8a'} emissiveIntensity={0.22} /></mesh>
          </group>
        );
      })}

      {/* Forked 3D Storm Lightning Bolts during Relegation & Financial Crisis! */}
      {isNightmare && (Math.sin(t * 15.7) > 0.9 || Math.sin(t * 21.3 + 1.4) > 0.92) &&
        [-9.2, 8.8].map((lx, i) => (
          <group key={`bolt_${i}`} position={[lx, 0, -18.0]}>
            <mesh position={[0, 20.5, 0]} rotation={[0, 0, i === 0 ? -0.34 : 0.32]}><cylinderGeometry args={[0.14, 0.22, 6.2, 6]} /><meshBasicMaterial color="#e0f2fe" /></mesh>
            <mesh position={[i === 0 ? 1.15 : -1.1, 15.2, 0]} rotation={[0, 0, i === 0 ? 0.38 : -0.36]}><cylinderGeometry args={[0.12, 0.18, 5.8, 6]} /><meshBasicMaterial color="#ffffff" /></mesh>
            <mesh position={[i === 0 ? 0.15 : -0.15, 10.2, 0]} rotation={[0, 0, i === 0 ? -0.28 : 0.28]}><cylinderGeometry args={[0.07, 0.14, 5.6, 6]} /><meshBasicMaterial color="#93c5fd" /></mesh>
          </group>
        ))}

      {/* Floating Golden Sunrise Dust Motes during Act 5 Rebuild Finale! */}
      {mode === 'rebuild' &&
        Array.from({length: 26}).map((_, i) => {
          const p = (t * (0.35 + (i % 4) * 0.12) + i * 0.27) % 1;
          const mx = Math.sin(i * 4.3 + t * 0.8) * 9.5;
          const mz = -8 + (i % 9) * 1.8;
          const my = 0.6 + p * 8.2;
          return (
            <mesh key={`mote_${i}`} position={[mx, my, mz]}>
              <sphereGeometry args={[0.08, 6, 6]} />
              <meshBasicMaterial color="#fef08a" transparent opacity={Math.sin(p * Math.PI) * 0.85} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
          );
        })}

      {showRain && <ManchesterRain3D frame={frame} intensity={mode === 'rebuild' ? 0.35 : 1.0} />}
    </group>
  );
};

/**
 * ACT 4 — RAINY MUDDY 1. LİG AWAY STADIUM (BANDIRMA 2 - 0 FB + GOLDEN VIP BALCONY FOR GS & BJK!)
 */
export const BirinciLigMudStadiumV25: React.FC<{
  frame: number;
}> = ({frame}) => {
  const t = frame / 60;
  const mudPitchTex = useMemo(() => makeTrPitchTex(true), []);
  const stormSky = useMemo(() => makeKadikoySkyTex('storm'), []);
  const sbTex = useMemo(() => makeBirinciLigSbTex(), []);
  const vipTex = useMemo(() => makeVipSignTex(), []);

  const crowd = useMemo(() => {
    const arr: Array<{x: number; y: number; z: number; rotY: number; shirt: string; skin: string; phase: number}> = [];
    const shirts = ['#7f1d1d', '#f8fafc', '#991b1b', '#334155'];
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
      <mesh position={[0, -0.05, 1.2]} receiveShadow>
        <boxGeometry args={[36, 0.1, 36]} />
        <meshStandardMaterial map={mudPitchTex} roughness={0.62} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[50, 48]} />
        <meshStandardMaterial color="#1e293b" roughness={0.95} />
      </mesh>
      {[[-0.4, 0.02, 0.6, 2.3], [3.6, 0.02, -3.5, 1.8], [-4.2, 0.02, -4.8, 2.1]].map(([px, py, pz, r], i) => (
        <mesh key={i} position={[px, py, pz]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[r, 20]} />
          <meshPhysicalMaterial color="#451a03" roughness={0.08} clearcoat={1} />
        </mesh>
      ))}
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

      <group position={[0, 10.6, -22.5]} rotation={[0, 0, 0.045]}>
        <mesh><boxGeometry args={[11.6, 4.4, 0.7]} /><meshStandardMaterial color="#334155" roughness={0.6} /></mesh>
        <mesh position={[0, 0, 0.4]}><planeGeometry args={[11.0, 3.9]} /><meshStandardMaterial map={sbTex} emissiveMap={sbTex} emissive="#ffffff" emissiveIntensity={0.82} /></mesh>
      </group>

      <group position={[0, 0, -11.6]}>
        <mesh position={[-6.2, 2.6, 0]}><cylinderGeometry args={[0.14, 0.14, 5.2, 12]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
        <mesh position={[6.2, 2.6, 0]}><cylinderGeometry args={[0.14, 0.14, 5.2, 12]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
        <mesh position={[0, 5.2, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.14, 0.14, 12.6, 12]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
        <mesh position={[0, 2.6, -3.0]}><planeGeometry args={[12.4, 5.2]} /><meshStandardMaterial color="#cbd5e1" transparent opacity={0.22} side={THREE.DoubleSide} /></mesh>
      </group>

      {/* 2 Rustic Lower-League Red Tractors parked behind the perimeter boards! */}
      {[[-11.8, 0, -14.2, 0.35], [11.5, 0, -14.8, -0.4]].map(([tx, ty, tz, ry], ti) => (
        <group key={`trac_${ti}`} position={[tx, ty, tz]} rotation={[0, ry, 0]}>
          <mesh position={[0, 1.15, 0]} castShadow><boxGeometry args={[2.1, 1.1, 3.2]} /><meshStandardMaterial color="#b91c1c" roughness={0.55} /></mesh>
          <mesh position={[0, 2.25, -0.45]} castShadow><boxGeometry args={[1.6, 1.3, 1.6]} /><meshStandardMaterial color="#334155" roughness={0.4} /></mesh>
          {[-1.15, 1.15].map((wx, wi) => (
            <React.Fragment key={wi}>
              <mesh position={[wx, 0.9, -0.9]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.85, 0.85, 0.42, 14]} /><meshStandardMaterial color="#111827" roughness={0.85} /></mesh>
              <mesh position={[wx, 0.55, 1.05]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.52, 0.52, 0.32, 12]} /><meshStandardMaterial color="#111827" roughness={0.85} /></mesh>
            </React.Fragment>
          ))}
        </group>
      ))}

      {/* Golden Süper Lig VIP Balcony with Glowing "SÜPER LİG • VIP" Banner & Sparkles where GS (#9) & BJK (#10) Laugh! */}
      <group position={[8.6, 3.6, -6.2]} rotation={[0, -0.55, 0]}>
        <mesh castShadow><boxGeometry args={[6.8, 0.55, 3.6]} /><meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.25} /></mesh>
        <mesh position={[0, 0.65, 1.7]}><boxGeometry args={[6.8, 0.9, 0.14]} /><meshStandardMaterial color="#facc15" emissive="#ca8a04" emissiveIntensity={0.45} metalness={0.85} roughness={0.2} /></mesh>
        {/* Glowing VIP Lounge Back Banner */}
        <mesh position={[0, 4.4, -1.65]}>
          <planeGeometry args={[5.4, 1.25]} />
          <meshStandardMaterial map={vipTex} emissiveMap={vipTex} emissive="#ffffff" emissiveIntensity={0.85} />
        </mesh>
        {/* Floating Gold Celebration Sparkles inside the VIP Balcony */}
        {[0, 1, 2, 3, 4, 5].map((si) => {
          const sp = (t * 0.9 + si * 0.17) % 1;
          return (
            <mesh key={`vs_${si}`} position={[Math.sin(si * 2.4 + t) * 2.6, 1.2 + sp * 3.4, Math.cos(si * 1.9) * 0.8]}>
              <octahedronGeometry args={[0.14, 0]} />
              <meshBasicMaterial color="#fef08a" transparent opacity={Math.sin(sp * Math.PI) * 0.9} blending={THREE.AdditiveBlending} />
            </mesh>
          );
        })}
      </group>

      {crowd.map((fan, i) => (
        <group key={i} position={[fan.x, fan.y + Math.abs(Math.sin(t * 5 + fan.phase)) * 0.25, fan.z]} rotation={[0, fan.rotY, 0]}>
          <mesh position={[0, 0.85, 0]}><capsuleGeometry args={[0.32, 0.45, 4, 8]} /><meshStandardMaterial color={fan.shirt} roughness={0.78} /></mesh>
          <mesh position={[0, 1.56, 0]}><sphereGeometry args={[0.26, 8, 8]} /><meshStandardMaterial color={fan.skin} roughness={0.65} /></mesh>
        </group>
      ))}

      <ManchesterRain3D frame={frame} intensity={1.1} />
    </group>
  );
};
