import React, {useMemo} from 'react';
import * as THREE from 'three';

const envTexCache = new Map<string, THREE.CanvasTexture>();

/* -------------------------------------------------------------------------- */
/*  PROCEDURAL TEXTURES FOR REAL STADIUM, TV STUDIO, VAR WALL & PRESS ROOM    */
/* -------------------------------------------------------------------------- */

function getStadiumGrassTexture(): THREE.CanvasTexture {
  const key = 'env_stadium_grass';
  const cached = envTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Classic mowed stadium pitch alternating green stripes
  const stripes = 8;
  const sh = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#16a34a';
    ctx.fillRect(0, i * sh, 512, sh + 1);
  }
  // Subtle organic turf grain
  for (let i = 0; i < 900; i++) {
    const x = (i * 73) % 512;
    const y = (i * 139) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(x, y, 3, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  envTexCache.set(key, tex);
  return tex;
}

function getLedAdBoardTexture(text: string, bg: string, fg: string): THREE.CanvasTexture {
  const key = `env_led_${text}_${bg}_${fg}`;
  const cached = envTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 128);
  ctx.fillStyle = fg;
  ctx.fillRect(0, 0, 1024, 10);
  ctx.fillRect(0, 118, 1024, 10);
  ctx.font = '900 54px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 512, 66);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  envTexCache.set(key, tex);
  return tex;
}

function getCrowdStandsTexture(brazilMode: boolean): THREE.CanvasTexture {
  const key = brazilMode ? 'env_crowd_brazil' : 'env_crowd_derbi';
  const cached = envTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = brazilMode ? '#064e3b' : '#0f172a';
  ctx.fillRect(0, 0, 512, 256);

  // Tiered stadium crowd rows (deterministic vivid spectator dots!)
  const palette = brazilMode
    ? ['#facc15', '#22c55e', '#fde047', '#3b82f6', '#ffffff']
    : ['#ef4444', '#facc15', '#3b82f6', '#f8fafc', '#1e293b', '#f97316'];

  for (let row = 0; row < 16; row++) {
    const ry = 10 + row * 15;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, ry + 7, 512, 3);
    for (let col = 0; col < 44; col++) {
      const idx = (row * 31 + col * 17) % palette.length;
      const rx = 6 + col * 11.6 + ((row % 2) * 5);
      ctx.fillStyle = palette[idx];
      ctx.beginPath();
      ctx.arc(rx, ry, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  envTexCache.set(key, tex);
  return tex;
}

function getPressBackdropTexture(): THREE.CanvasTexture {
  const key = 'env_press_backdrop';
  const cached = envTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Classic Press Conference checkerboard sponsor wall!
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1024, 512);

  const labels = ['SÜPER LİG', 'DERBİ TV', 'VAR LIVE', 'FUTBOL', 'STADYUM', 'UEFA MODE'];
  const cols = 4;
  const rows = 4;
  const cw = 1024 / cols;
  const rh = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const alt = (r + col) % 2 === 0;
      ctx.fillStyle = alt ? '#1e293b' : '#0f172a';
      ctx.fillRect(col * cw, r * rh, cw, rh);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(col * cw + 4, r * rh + 4, cw - 8, rh - 8);

      ctx.fillStyle = alt ? '#facc15' : '#e2e8f0';
      ctx.font = '900 28px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labels[(r * cols + col) % labels.length], col * cw + cw / 2, r * rh + rh / 2);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  envTexCache.set(key, tex);
  return tex;
}

function getTvStudioScreenTexture(mode: 'ridvan' | 'var'): THREE.CanvasTexture {
  const key = `env_tv_screen_${mode}`;
  const cached = envTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  if (mode === 'ridvan') {
    grad.addColorStop(0, '#0c4a6e');
    grad.addColorStop(0.5, '#0369a1');
    grad.addColorStop(1, '#0f172a');
  } else {
    grad.addColorStop(0, '#450a0a');
    grad.addColorStop(0.5, '#7f1d1d');
    grad.addColorStop(1, '#0f172a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle glowing tactical grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 3;
  for (let x = 0; x < 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Center tactical green pitch outline
  ctx.strokeStyle = mode === 'ridvan' ? '#38bdf8' : '#facc15';
  ctx.lineWidth = 6;
  ctx.strokeRect(212, 110, 600, 300);
  ctx.beginPath();
  ctx.arc(512, 260, 64, 0, Math.PI * 2);
  ctx.stroke();

  // Broadcast show title sized cleanly so the FULL text fits inside 9:16 portrait center!
  ctx.fillStyle = mode === 'ridvan' ? '#38bdf8' : '#facc15';
  ctx.font = '900 40px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(mode === 'ridvan' ? '%100 FUTBOL' : 'VAR ANALİZ', 512, 92);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  envTexCache.set(key, tex);
  return tex;
}

/* -------------------------------------------------------------------------- */
/*  1. REAL SÜPER LİG FLOODLIT STADIUM ARENA (`SuperLigStadiumSet3D`)         */
/*     Supports normal night/golden Derby mode AND Brazil Carnival mode!      */
/* -------------------------------------------------------------------------- */

export const SuperLigStadiumSet3D: React.FC<{
  mode?: 'derbi' | 'brazil' | 'night';
  showGoal?: boolean;
  showDugout?: boolean;
  showBroadcastCam?: boolean;
  time: number;
}> = ({
  mode = 'derbi',
  showGoal = true,
  showDugout = false,
  showBroadcastCam = false,
  time,
}) => {
  const grassTex = useMemo(() => getStadiumGrassTexture(), []);
  const crowdTex = useMemo(() => getCrowdStandsTexture(mode === 'brazil'), [mode]);
  const ledTex = useMemo(
    () =>
      mode === 'brazil'
        ? getLedAdBoardTexture('RIO • BREZİLYA • SAMBA', '#15803d', '#facc15')
        : getLedAdBoardTexture('SÜPER LİG DERBİSİ • CANLI', '#0f172a', '#facc15'),
    [mode],
  );

  return (
    <group>
      {/* Lush Striped Stadium Pitch Turf */}
      <mesh position={[0, 0, -2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[34, 34]} />
        <meshStandardMaterial map={grassTex} roughness={0.86} />
      </mesh>

      {/* Crisp White Pitch Lines (elevated cleanly to y=0.025 to avoid Z-fighting!) */}
      <mesh position={[0, 0.025, -4.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 0.14]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0.025, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10.5, 0.14]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[-5.25, 0.025, -2.15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.14, 4.7]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[5.25, 0.025, -2.15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.14, 4.7]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {/* Penalty Spot */}
      <mesh position={[0, 0.028, -1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.16, 18]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Real Stadium Football Goal with Net */}
      {showGoal && (
        <group position={[0, 0, -4.5]}>
          <mesh position={[-2.35, 1.35, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.075, 2.7, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} />
          </mesh>
          <mesh position={[2.35, 1.35, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.075, 2.7, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} />
          </mesh>
          <mesh position={[0, 2.7, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.075, 0.075, 4.84, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.35, -0.65]}>
            <boxGeometry args={[4.65, 2.65, 1.25]} />
            <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.44} />
          </mesh>
        </group>
      )}

      {/* Glowing Perimeter LED Advertising Boards behind the pitch */}
      <mesh position={[0, 0.55, -7.2]}>
        <boxGeometry args={[18, 1.05, 0.25]} />
        <meshBasicMaterial map={ledTex} />
      </mesh>

      {/* Multi-Tiered Stadium Stands Packed with Colorful Spectators! */}
      <group position={[0, 0, -9.6]}>
        {/* Lower Tier */}
        <mesh position={[0, 2.4, 0]} rotation={[-0.28, 0, 0]}>
          <boxGeometry args={[26, 4.2, 1.6]} />
          <meshStandardMaterial map={crowdTex} roughness={0.85} />
        </mesh>
        {/* Upper Tier */}
        <mesh position={[0, 6.2, -1.6]} rotation={[-0.32, 0, 0]}>
          <boxGeometry args={[28, 4.4, 1.6]} />
          <meshStandardMaterial map={crowdTex} roughness={0.85} />
        </mesh>
        {/* Stadium Roof Canopy */}
        <mesh position={[0, 8.8, -0.4]} rotation={[0.14, 0, 0]}>
          <boxGeometry args={[28, 0.45, 5.2]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.45} roughness={0.4} />
        </mesh>
      </group>

      {/* Towering Stadium Floodlight Pylons Blazing visibly inside 9:16 top corners! */}
      {[-3.05, 3.05].map((fx, fi) => (
        <group key={fi} position={[fx, 0, -9.2]}>
          <mesh position={[0, 3.2, 0]}>
            <cylinderGeometry args={[0.14, 0.22, 6.4, 10]} />
            <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, 6.35, 0.3]} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[1.65, 0.85, 0.22]} />
            <meshBasicMaterial color="#fef9c3" />
          </mesh>
        </group>
      ))}

      {/* Optional Real Technical Area & Team Dugout Bench (`Yedek Kulübesi`) for Yılmaz Vural! */}
      {showDugout && (
        <group position={[0, 0, -2.2]}>
          {/* Dashed White Technical Box on Sideline Grass */}
          <mesh position={[0, 0.03, 2.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[3.8, 0.1]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          {/* Real Curved Plexiglass Dugout Shelter */}
          <mesh position={[0, 1.2, -1.4]} castShadow>
            <boxGeometry args={[5.2, 2.35, 0.14]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.28} roughness={0.12} />
          </mesh>
          {/* Steel Shelter Roof & Pillars */}
          <mesh position={[0, 2.42, -0.75]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[5.3, 0.14, 1.65]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
          </mesh>
          {[-2.5, 0, 2.5].map((px, pi) => (
            <mesh key={pi} position={[px, 1.2, -1.4]}>
              <cylinderGeometry args={[0.07, 0.07, 2.4, 10]} />
              <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
            </mesh>
          ))}
          {/* Row of Racing-Style Red/Black Bench Seats */}
          {[-1.7, -0.85, 0, 0.85, 1.7].map((sx, si) => (
            <group key={si} position={[sx, 0.45, -0.85]}>
              <mesh>
                <boxGeometry args={[0.62, 0.16, 0.56]} />
                <meshStandardMaterial color="#dc2626" roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.48, -0.22]}>
                <boxGeometry args={[0.62, 0.88, 0.14]} />
                <meshStandardMaterial color="#111827" roughness={0.55} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Pitchside Broadcast TV Camera Rig visibly framed on right edge pointing toward Mourinho! */}
      {showBroadcastCam && (
        <group position={[0.88, 0, 1.15]} rotation={[0, 0.56, 0]} scale={0.78}>
          {/* Heavy Tripod Legs */}
          {[-0.25, 0.25].map((lx, li) => (
            <mesh key={li} position={[lx, 0.72, 0]} rotation={[0, 0, lx > 0 ? 0.18 : -0.18]}>
              <cylinderGeometry args={[0.032, 0.04, 1.5, 8]} />
              <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
            </mesh>
          ))}
          {/* Broadcast TV Camera Body */}
          <mesh position={[0, 1.52, 0]} castShadow>
            <boxGeometry args={[0.38, 0.32, 0.68]} />
            <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.35} />
          </mesh>
          {/* Big Telephoto Lens aiming at Mourinho */}
          <mesh position={[0, 1.52, -0.45]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.14, 0.11, 0.34, 14]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Glowing Red ON AIR Tally Light */}
          <mesh position={[0, 1.74, -0.2]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshBasicMaterial color={Math.sin(time * 8) > 0 ? '#ef4444' : '#7f1d1d'} />
          </mesh>
        </group>
      )}

      {/* Explosive Brazil Carnival Palms + Yellow-Green Confetti when mode === 'brazil'! */}
      {mode === 'brazil' && (
        <group>
          {[-1.95, 1.95].map((px, idx) => (
            <group
              key={idx}
              position={[px, 0, -1.4]}
              rotation={[0, 0, Math.sin(time * 5 + idx * 2) * 0.07]}
            >
              <mesh position={[0, 2.0, 0]} castShadow>
                <cylinderGeometry args={[0.14, 0.22, 4.0, 10]} />
                <meshStandardMaterial color="#92400e" roughness={0.85} />
              </mesh>
              {[0, 1, 2, 3, 4].map((li) => {
                const a = (li * Math.PI * 2) / 5 + time * 0.45;
                return (
                  <mesh
                    key={li}
                    position={[Math.cos(a) * 0.78, 4.05, Math.sin(a) * 0.78]}
                    rotation={[0.45 * Math.sin(a), -a, -0.45 * Math.cos(a)]}
                  >
                    <boxGeometry args={[1.45, 0.08, 0.38]} />
                    <meshStandardMaterial color="#22c55e" roughness={0.5} />
                  </mesh>
                );
              })}
            </group>
          ))}
          {Array.from({length: 22}).map((_, ci) => {
            const cx = Math.sin(ci * 2.7) * 2.6;
            const cy = 0.5 + (((4.9 - (time * 2.0 + ci * 0.42)) % 4.6) + 4.6) % 4.6;
            const cz = -1.6 + Math.cos(ci * 1.9) * 2.4;
            return (
              <mesh key={ci} position={[cx, cy, cz]} rotation={[time * 6 + ci, time * 5, ci]}>
                <boxGeometry args={[0.15, 0.15, 0.02]} />
                <meshBasicMaterial color={ci % 2 === 0 ? '#facc15' : '#22c55e'} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/*  2. REAL TV SPORTS BROADCAST STUDIO (`TvFootballStudioSet3D`)              */
/*     Used for Rıdvan Dilmen (%100 Futbol) & Erman Toroğlu (VAR Analiz)!     */
/* -------------------------------------------------------------------------- */

export const TvFootballStudioSet3D: React.FC<{mode: 'ridvan' | 'var'}> = ({mode}) => {
  const screenTex = useMemo(() => getTvStudioScreenTexture(mode), [mode]);
  const accent = mode === 'ridvan' ? '#38bdf8' : '#ef4444';

  return (
    <group>
      {/* Glossy Dark Studio Floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.22} metalness={0.35} />
      </mesh>
      {/* Glowing Neon Floor Ring */}
      <mesh position={[0, 0.015, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.35, 1.48, 36]} />
        <meshBasicMaterial color={accent} />
      </mesh>

      {/* Curved Giant Studio LED Screen Wall */}
      <mesh position={[0, 2.55, -2.2]}>
        <boxGeometry args={[7.2, 3.8, 0.16]} />
        <meshStandardMaterial color="#020617" roughness={0.4} />
      </mesh>
      <mesh position={[0, 2.55, -2.1]}>
        <planeGeometry args={[6.8, 3.4]} />
        <meshBasicMaterial map={screenTex} />
      </mesh>

      {/* Studio Neon Side Pillars pulled inside 9:16 frame! */}
      {[-1.55, 1.55].map((px, pi) => (
        <group key={pi} position={[px, 2.4, -1.85]}>
          <mesh>
            <boxGeometry args={[0.16, 4.8, 0.16]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[px > 0 ? -0.09 : 0.09, 0, 0.06]}>
            <boxGeometry args={[0.045, 4.6, 0.045]} />
            <meshBasicMaterial color={accent} />
          </mesh>
        </group>
      ))}

      {/* Sleek Broadcast Glass Anchor Desk (positioned cleanly in front at z=1.18!) */}
      {mode === 'ridvan' && (
        <group position={[0, 0, 1.15]}>
          <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.0, 1.04, 0.72]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.4} />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <boxGeometry args={[3.15, 0.06, 0.82]} />
            <meshStandardMaterial color="#1e3a8a" roughness={0.18} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.96, 0.38]}>
            <boxGeometry args={[2.9, 0.07, 0.03]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>
      )}
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/*  3. REAL PRESS CONFERENCE AUDITORIUM (`PressConferenceRoom3D`)             */
/*     Used for Fatih Terim ("What can I do sometimes?") + Chaos Window!      */
/* -------------------------------------------------------------------------- */

export const PressConferenceRoom3D: React.FC<{time: number}> = ({time}) => {
  const backdropTex = useMemo(() => getPressBackdropTexture(), []);
  // Periodic photographer camera flash glow!
  const flashOn = Math.sin(time * 9.5) > 0.88 ? 1 : 0;

  return (
    <group>
      {/* Auditorium Dark Carpet Floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} />
      </mesh>

      {/* Raised Press Stage Platform */}
      <mesh position={[0, 0.08, 0.4]} receiveShadow>
        <boxGeometry args={[6.4, 0.16, 2.4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} />
      </mesh>

      {/* Official Sponsor Checkerboard Backdrop Wall with wide framed glass chaos window! */}
      {/* Lower Sponsor Wall Banner (top at y=1.65 so BG torsos/megaphone/laptop show cleanly!) */}
      <mesh position={[0, 0.825, -1.65]}>
        <boxGeometry args={[7.4, 1.65, 0.16]} />
        <meshStandardMaterial map={backdropTex} roughness={0.65} />
      </mesh>
      {/* Upper Sponsor Header Banner */}
      <mesh position={[0, 4.15, -1.65]}>
        <boxGeometry args={[7.4, 1.45, 0.16]} />
        <meshStandardMaterial map={backdropTex} roughness={0.65} />
      </mesh>
      {/* Left & Right Framing Pillars visible inside 9:16 */}
      {[-2.25, 2.25].map((wx, wi) => (
        <mesh key={wi} position={[wx, 2.55, -1.65]}>
          <boxGeometry args={[0.75, 2.2, 0.18]} />
          <meshStandardMaterial map={backdropTex} roughness={0.65} />
        </mesh>
      ))}
      {/* Glass Window Sill, Header Bar & Subtle Translucent Glass Pane */}
      <mesh position={[0, 1.67, -1.62]}>
        <boxGeometry args={[4.4, 0.08, 0.22]} />
        <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 3.43, -1.62]}>
        <boxGeometry args={[4.4, 0.08, 0.22]} />
        <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.55, -1.65]}>
        <planeGeometry args={[4.0, 1.72]} />
        <meshBasicMaterial color="#bae6fd" transparent opacity={0.11} depthWrite={false} />
      </mesh>

      {/* Back Stadium Hallway Corridor visible through the press-room glass window! */}
      <mesh position={[0, 2.6, -4.4]}>
        <planeGeometry args={[10, 6]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.02, -3.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 4]} />
        <meshStandardMaterial color="#15803d" roughness={0.85} />
      </mesh>

      {/* Overhead Press Conference Studio Light Bar */}
      <mesh position={[0, 4.85, 0.6]}>
        <boxGeometry args={[4.4, 0.14, 0.32]} />
        <meshBasicMaterial color={flashOn ? '#ffffff' : '#fef9c3'} />
      </mesh>
      {flashOn > 0 && <pointLight position={[1.5, 2.8, 3.8]} intensity={3.2} distance={10} color="#ffffff" />}
    </group>
  );
};
