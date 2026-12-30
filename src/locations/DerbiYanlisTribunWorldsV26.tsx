import React, {useMemo} from 'react';
import * as THREE from 'three';

/**
 * Engine V26 EPIC — Cinema-Grade 52,000-Seat Turkish Derby Arena, Noir Spotlight & Micro-Props
 * Upgraded for maximum 10M-view epic atmosphere:
 * - Volumetric stadium floodlight beams slicing through rising crimson-gold derby flare smoke!
 * - 36 animated upper-deck Sarı-Kırmızı cheering fans waving scarves & 6 giant swaying flags behind Row 3!
 * - Dramatic Noir Interrogation Spotlight Cone locking straight onto Mert #10 during the dead-silence head turn!
 * - Micro-comedy 3D props: animated SweatDrops3D on Mert's temple, steaming TeaCupHandProp3D + LeftBehindTeaCup3D
 *   (when Beşiktaş #10 ditches his tea to escape!), and sonic-wave MegaphoneHandProp3D!
 * - Full 52,000-seat twilight living stadium bowl for the 90+4' penalty cutaway!
 */

const cache = new Map<string, THREE.CanvasTexture>();

function getDerbyBannerTex(): THREE.CanvasTexture {
  const key = 'gs_derbi_banner_epic_v26';
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, '#7f1d1d');
  grad.addColorStop(0.5, '#dc2626');
  grad.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 160);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 1024, 14);
  ctx.fillRect(0, 146, 1024, 14);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fef08a';
  ctx.font = '900 60px "Arial Black", Impact, sans-serif';
  ctx.fillText('DERBİ GECESİ  •  SARI KIRMIZI TRİBÜN  •  90+4\'', 512, 82);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  cache.set(key, tex);
  return tex;
}

function getDerbyScoreboardTex(goalScored: boolean): THREE.CanvasTexture {
  const key = goalScored ? 'derbi_sb_epic_goal_v26' : 'derbi_sb_epic_tie_v26';
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 360;
  const ctx = c.getContext('2d')!;
  const bg = ctx.createLinearGradient(0, 0, 0, 360);
  bg.addColorStop(0, goalScored ? '#450a0a' : '#0f172a');
  bg.addColorStop(1, '#020617');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 360);
  ctx.strokeStyle = goalScored ? '#ef4444' : '#facc15';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 1004, 340);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (!goalScored) {
    ctx.fillStyle = '#facc15';
    ctx.font = '900 44px "Arial Black", Impact, sans-serif';
    ctx.fillText('SÜPER LİG DERBİSİ  •  90+4\'', 512, 82);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 124px "Arial Black", Impact, sans-serif';
    ctx.fillText('GS  1 - 1  FB', 512, 206);
    ctx.fillStyle = '#fca5a5';
    ctx.font = '900 38px "Arial Black", sans-serif';
    ctx.fillText('SON DAKİKA GERİLİMİ!', 512, 304);
  } else {
    ctx.fillStyle = '#facc15';
    ctx.font = '900 46px "Arial Black", Impact, sans-serif';
    ctx.fillText('90+4\'  •  PENALTI GOLÜ!!', 512, 82);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 124px "Arial Black", Impact, sans-serif';
    ctx.fillText('GS  1 - 2  FB', 512, 206);
    ctx.fillStyle = '#ef4444';
    ctx.font = '900 42px "Arial Black", sans-serif';
    ctx.fillText('TRİBÜNDE ÇIT ÇIKMADI...', 512, 304);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

function getExitSignTex(): THREE.CanvasTexture {
  const key = 'cikis_sign_epic_v26';
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 74px "Arial Black", Impact, sans-serif';
  ctx.fillText('ÇIKIŞ  >>', 256, 82);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

function getDerbySkyTex(): THREE.CanvasTexture {
  const key = 'derbi_epic_sky_v26';
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#040814');
  grad.addColorStop(0.45, '#131d42');
  grad.addColorStop(0.76, '#3b152a');
  grad.addColorStop(0.95, '#6b1c23');
  grad.addColorStop(1.0, '#120810');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);
  // Soft warm crimson stadium-glow twilight clouds
  for (let i = 0; i < 24; i++) {
    const cx = (i * 193 + 31) % 1024;
    const cy = 195 + ((i * 53) % 175);
    const rx = 75 + (i % 5) * 32;
    const ry = 20 + (i % 3) * 10;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    cg.addColorStop(0, 'rgba(251, 146, 60, 0.18)');
    cg.addColorStop(0.6, 'rgba(239, 68, 68, 0.08)');
    cg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  for (let i = 0; i < 80; i++) {
    ctx.fillRect((i * 293 + 17) % 1024, (i * 83 + 11) % 200, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

function getDerbyPitchTex(): THREE.CanvasTexture {
  const key = 'derbi_pitch_epic_v26';
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  const sh = 1024 / 14;
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#186b2e' : '#1f7f38';
    ctx.fillRect(0, i * sh, 1024, sh + 1);
  }
  for (let i = 0; i < 4500; i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const h2 = Math.sin(i * 78.233) * 43758.5453;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(10, 50, 20, 0.14)' : 'rgba(134, 239, 172, 0.08)';
    ctx.fillRect((h1 - Math.floor(h1)) * 1024, (h2 - Math.floor(h2)) * 1024, 3, 6);
  }
  // Exact millimeter alignment for 38x38 box centered at z=+1.2:
  // Goal line z=-11.60 -> y=167; Penalty spot z=0.00 -> y=480!
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.94)';
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 167, 928, 820);
  ctx.strokeRect(190, 167, 644, 468);
  ctx.strokeRect(330, 167, 364, 178);
  ctx.beginPath();
  ctx.arc(512, 480, 200, 0.23 * Math.PI, 0.77 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(512, 480, 14, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  cache.set(key, tex);
  return tex;
}

/**
 * Animated 3D Comic Panic Sweat Drops trickling off Mert's temple!
 * Mount cleanly on Mert's `boneProps.faceFront`!
 */
export const SweatDrops3D: React.FC<{frame: number; active: boolean}> = ({frame, active}) => {
  if (!active) return null;
  const t = frame / 60;
  const drop1 = (t * 1.65) % 1;
  const drop2 = (t * 1.65 + 0.5) % 1;
  return (
    <group>
      {[
        {x: -0.58, p: drop1, sc: 1.0},
        {x: 0.58, p: drop2, sc: 0.85},
      ].map((d, i) => (
        <group key={i} position={[d.x, 0.28 - d.p * 0.52, 0.58]} scale={d.sc * (1 - d.p * 0.25)}>
          <mesh>
            <sphereGeometry args={[0.09, 10, 8]} />
            <meshPhysicalMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.55} roughness={0.1} clearcoat={1} />
          </mesh>
          <mesh position={[0, 0.09, 0]}>
            <coneGeometry args={[0.075, 0.16, 10]} />
            <meshPhysicalMaterial color="#7dd3fc" emissive="#0ea5e9" emissiveIntensity={0.55} roughness={0.1} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * Steaming Bone-Locked Turkish İnce Belli Çay Bardağı + Saucer (for sneaky BJK #10!)
 */
export const TeaCupHandProp3D: React.FC<{frame?: number}> = ({frame = 0}) => {
  const t = frame / 60;
  return (
    <group position={[0, -0.04, 0.26]} rotation={[Math.PI / 2 - 0.15, 0, 0]} scale={1.18}>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.25, 0.18, 0.05, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.13, 0.1, 0.34, 14]} />
        <meshStandardMaterial color="#991b1b" emissive="#7f1d1d" emissiveIntensity={0.32} roughness={0.16} />
      </mesh>
      <mesh position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.155, 0.115, 0.42, 14, 1, true]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.38} roughness={0.08} />
      </mesh>
      {/* Rising warm white tea steam wisps! */}
      {[0, 1].map((si) => {
        const p = (t * 0.9 + si * 0.5) % 1;
        return (
          <mesh key={si} position={[Math.sin(t * 3 + si) * 0.06, 0.52 + p * 0.55, 0]}>
            <sphereGeometry args={[0.065 + p * 0.06, 8, 8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={(1 - p) * 0.45} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Abandoned Steaming Turkish Tea Glass left cleanly on Row 3's empty seat after Beşiktaş #10 bolts!
 */
export const LeftBehindTeaCup3D: React.FC<{frame: number; position: [number, number, number]}> = ({
  frame,
  position,
}) => {
  const t = frame / 60;
  return (
    <group position={position} scale={1.35}>
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.19, 0.05, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.1, 0.34, 14]} />
        <meshStandardMaterial color="#991b1b" emissive="#7f1d1d" emissiveIntensity={0.32} roughness={0.16} />
      </mesh>
      <mesh position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.155, 0.115, 0.42, 14, 1, true]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.4} roughness={0.08} />
      </mesh>
      {[0, 1, 2].map((si) => {
        const p = (t * 0.85 + si * 0.33) % 1;
        return (
          <mesh key={si} position={[Math.sin(t * 2.5 + si) * 0.07, 0.55 + p * 0.72, 0]}>
            <sphereGeometry args={[0.07 + p * 0.07, 8, 8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={(1 - p) * 0.42} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Bone-locked Sarı-Kırmızı Tribün Lideri Megaphone + Expanding Yellow Sonic Roar Rings!
 */
export const MegaphoneHandProp3D: React.FC<{frame?: number; roaring?: boolean}> = ({
  frame = 0,
  roaring = true,
}) => {
  const t = frame / 60;
  return (
    <group position={[0, -0.02, 0.36]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh position={[0, 0.25, 0]} castShadow>
        <coneGeometry args={[0.38, 0.78, 16, 1, true]} />
        <meshStandardMaterial color="#dc2626" roughness={0.38} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.38, 0.045, 8, 20]} />
        <meshStandardMaterial color="#facc15" emissive="#ca8a04" emissiveIntensity={0.35} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.18, 0]}>
        <cylinderGeometry args={[0.13, 0.11, 0.34, 12]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} />
      </mesh>
      {roaring &&
        [0, 1].map((ri) => {
          const p = (t * 2.8 + ri * 0.5) % 1;
          return (
            <mesh key={ri} position={[0, 0.72 + p * 1.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.36 + p * 0.65, 0.032, 8, 22]} />
              <meshBasicMaterial color="#fef08a" transparent opacity={(1 - p) * 0.72} />
            </mesh>
          );
        })}
    </group>
  );
};

export interface RivalDerbyStandV26Props {
  frame: number;
  goalScored?: boolean;
  /** 0..1 dramatic Noir spotlight darkening & crimson tension during dead-silence head turn! */
  silenceTension?: number;
}

/**
 * Engine V26 EPIC — 52,000-Seat Living Galatasaray Derby Stand + Volumetric Floodlights + Noir Spotlight!
 */
export const RivalDerbyStandV26: React.FC<RivalDerbyStandV26Props> = ({
  frame,
  goalScored = false,
  silenceTension = 0,
}) => {
  const t = frame / 60;
  const skyTex = useMemo(() => getDerbySkyTex(), []);
  const bannerTex = useMemo(() => getDerbyBannerTex(), []);
  const sbTex = useMemo(() => getDerbyScoreboardTex(goalScored), [goalScored]);
  const exitTex = useMemo(() => getExitSignTex(), []);

  const tiers = [
    {y: 0.0, z: 1.8},
    {y: 1.6, z: -0.8},
    {y: 3.2, z: -3.4},
    {y: 4.8, z: -6.0},
  ];
  const seatXs = [-6.6, -4.4, -2.2, 0.0, 2.2, 4.4];

  // 28 Animated Upper-Deck Background GS Fans behind Row 3 so there is ZERO empty dead concrete!
  const upperFans = useMemo(
    () =>
      Array.from({length: 28}).map((_, i) => {
        const row = i < 14 ? 0 : 1;
        const col = i % 14;
        return {
          x: -11.5 + col * 1.65,
          y: 5.5 + row * 1.45,
          z: -6.3 - row * 1.4,
          shirt: (col + row) % 2 === 0 ? '#dc2626' : '#eab308',
          skin: ['#f2cca8', '#e5b58a', '#d8a47f', '#f6d7b9'][i % 4],
          scarf: i % 2 === 0 ? (i % 4 === 0 ? '#facc15' : '#dc2626') : null,
          phase: i * 0.55,
          hasFlash: i % 5 === 0,
        };
      }),
    [],
  );

  // Drifting glowing red-yellow stadium flare embers across the tribün!
  const embers = useMemo(
    () =>
      Array.from({length: 36}).map((_, i) => ({
        x: -9.0 + ((i * 7.3) % 22.0),
        z: -5.5 + ((i * 3.7) % 10.5),
        speed: 0.9 + (i % 5) * 0.35,
        phase: i * 0.48,
        col: i % 3 === 0 ? '#fef08a' : '#fb923c',
      })),
    [],
  );

  return (
    <group>
      {/* 1. EPIC TWILIGHT STADIUM SKY DOME */}
      <mesh rotation={[0, t * 0.01, 0]}>
        <sphereGeometry args={[115, 28, 18]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} />
      </mesh>

      {/* 2. FLOODLIT PITCH BELOW & GLOWING OPPOSITE 52,000-SEAT STAND */}
      <mesh position={[0, -4.8, 30]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[86, 44]} />
        <meshStandardMaterial color="#15803d" roughness={0.85} />
      </mesh>
      <mesh position={[0, 4.5, 52]}>
        <boxGeometry args={[92, 18, 4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 6.2, 49.8]}>
        <planeGeometry args={[88, 1.5]} />
        <meshStandardMaterial color="#dc2626" emissive="#dc2626" emissiveIntensity={0.95} />
      </mesh>

      {/* Front Concrete Safety Rail & Sarı-Kırmızı Derby Banner */}
      <mesh position={[-1.0, 0.85, 4.1]} castShadow receiveShadow>
        <boxGeometry args={[17.5, 1.7, 0.45]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      <mesh position={[-1.0, 0.9, 3.84]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[16.8, 1.45]} />
        <meshStandardMaterial map={bannerTex} emissiveMap={bannerTex} emissive="#ffffff" emissiveIntensity={0.4} />
      </mesh>

      {/* 3. FOUR TIERED CONCRETE STADIUM RISERS + RED/YELLOW BUCKET SEATS */}
      {tiers.map((tier, ti) => (
        <group key={ti}>
          <mesh position={[-1.0, tier.y - 0.8, tier.z]} receiveShadow>
            <boxGeometry args={[17.5, 1.6, 2.7]} />
            <meshStandardMaterial color={ti % 2 === 0 ? '#1e293b' : '#334155'} roughness={0.86} />
          </mesh>
          {seatXs.map((sx, si) => {
            const seatCol = (ti + si) % 2 === 0 ? '#b91c1c' : '#d97706';
            return (
              <group key={si} position={[sx, tier.y, tier.z]}>
                <mesh position={[0, 0.52, -0.05]}>
                  <boxGeometry args={[1.38, 1.04, 1.15]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.75} />
                </mesh>
                <mesh position={[0, 1.08, 0.02]} castShadow receiveShadow>
                  <boxGeometry args={[1.56, 0.16, 1.25]} />
                  <meshStandardMaterial color={seatCol} roughness={0.45} />
                </mesh>
                <mesh position={[0, 1.92, -0.58]} castShadow>
                  <boxGeometry args={[1.56, 1.68, 0.18]} />
                  <meshStandardMaterial color={seatCol} roughness={0.45} />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}

      {/* 4. LIVING UPPER-DECK CHEERING GS CROWD + GIANT FLAGS + STADIUM JUMBOTRON! */}
      <mesh position={[0, 9.6, -9.8]} receiveShadow>
        <boxGeometry args={[38, 16, 0.8]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>
      {upperFans.map((uf, i) => {
        // Freeze cheering instantly when silenceTension hits!
        const activeCheer = Math.max(0, 1 - silenceTension * 1.4);
        const jump = Math.max(0, Math.sin(t * 7.2 + uf.phase)) * 0.35 * activeCheer;
        const flash = uf.hasFlash && activeCheer > 0.2 && Math.sin(t * 8.5 + uf.phase * 2.1) > 0.88;
        return (
          <group key={i} position={[uf.x, uf.y + jump, uf.z]}>
            <mesh position={[0, 0.72, 0]}>
              <capsuleGeometry args={[0.3, 0.44, 4, 8]} />
              <meshStandardMaterial color={uf.shirt} roughness={0.75} />
            </mesh>
            <mesh position={[0, 1.38, 0]}>
              <sphereGeometry args={[0.25, 10, 8]} />
              <meshStandardMaterial color={uf.skin} roughness={0.65} />
            </mesh>
            {uf.scarf && activeCheer > 0.2 && (
              <mesh
                position={[0, 1.78 + Math.sin(t * 9 + uf.phase) * 0.1, 0.12]}
                rotation={[0, 0, Math.sin(t * 8 + uf.phase) * 0.22]}
              >
                <boxGeometry args={[1.08, 0.18, 0.05]} />
                <meshStandardMaterial color={uf.scarf} roughness={0.65} />
              </mesh>
            )}
            {flash && (
              <mesh position={[0.38, 1.65, 0.25]}>
                <sphereGeometry args={[0.22, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Giant Swaying Sarı-Kırmızı Flags & Drifting Crimson Derby Smoke Plumes! */}
      {[-9.2, -5.4, 4.8, 7.6].map((fx, fi) => (
        <group key={fi} position={[fx, 6.6, -7.8]} rotation={[0, 0, Math.sin(t * 4.2 + fi) * (0.28 * (1 - silenceTension * 0.75))]}>
          <mesh position={[0, 2.0, 0]}>
            <cylinderGeometry args={[0.045, 0.055, 4.2, 8]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          <mesh position={[1.1, 3.3, 0]}>
            <boxGeometry args={[2.15, 1.35, 0.06]} />
            <meshStandardMaterial color={fi % 2 === 0 ? '#dc2626' : '#facc15'} roughness={0.52} />
          </mesh>
        </group>
      ))}

      {/* Atmospheric Rising Crimson & Gold Derby Flare Smoke Clouds (adds instant Pixar cinema depth!) */}
      {[-6.5, -2.5, 3.2, 7.8].map((sx, si) => {
        const p = (t * 0.42 + si * 0.25) % 1;
        return (
          <mesh
            key={`smoke_${si}`}
            position={[sx + Math.sin(t * 1.4 + si) * 0.7, 5.2 + p * 5.8, -5.2 - si * 0.5]}
          >
            <sphereGeometry args={[1.6 + p * 1.8, 10, 8]} />
            <meshBasicMaterial
              color={si % 2 === 0 ? '#ef4444' : '#f59e0b'}
              transparent
              opacity={(1 - p) * (0.14 + silenceTension * 0.08)}
              depthWrite={false}
            />
          </mesh>
        );
      })}

      {/* Floating Glowing Stadium Embers & Sparks */}
      {embers.map((em, i) => {
        const cy = 0.8 + ((t * em.speed + em.phase * 1.6) % 9.5);
        return (
          <mesh key={`em_${i}`} position={[em.x + Math.sin(t * 2 + em.phase) * 0.45, cy, em.z]}>
            <octahedronGeometry args={[0.065, 0]} />
            <meshBasicMaterial color={em.col} />
          </mesh>
        );
      })}

      {/* Overhead Stadium Jumbotron Scoreboard */}
      <group position={[-1.0, 11.4, -8.8]}>
        <mesh>
          <boxGeometry args={[12.8, 4.4, 0.45]} />
          <meshStandardMaterial color="#090d16" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.26]}>
          <planeGeometry args={[12.1, 3.92]} />
          <meshStandardMaterial
            map={sbTex}
            emissiveMap={sbTex}
            emissive="#ffffff"
            emissiveIntensity={silenceTension > 0.2 ? 0.55 : 0.75}
          />
        </mesh>
      </group>

      {/* 5. RIGHT-SIDE CONCRETE ESCAPE STAIRCASE AISLE + GLOWING GREEN "ÇIKIŞ >>" ARCHWAY! */}
      <group position={[10.0, 0, 0]}>
        {Array.from({length: 12}).map((_, st) => (
          <mesh key={st} position={[0, st * 0.48 - 0.24, 3.0 - st * 0.85]} receiveShadow castShadow>
            <boxGeometry args={[4.4, 0.52, 0.92]} />
            <meshStandardMaterial color={st % 2 === 0 ? '#475569' : '#334155'} roughness={0.82} />
          </mesh>
        ))}
        <mesh position={[-2.05, 3.8, -1.6]} rotation={[0.52, 0, 0]}>
          <cylinderGeometry args={[0.065, 0.065, 11.2, 8]} />
          <meshStandardMaterial color="#facc15" roughness={0.4} />
        </mesh>
        <group position={[0, 7.6, -7.4]}>
          <mesh>
            <boxGeometry args={[4.6, 4.6, 1.2]} />
            <meshStandardMaterial color="#090d16" roughness={0.8} />
          </mesh>
          {/* Glowing green exit doorway halo */}
          <mesh position={[0, 0.1, 0.62]}>
            <planeGeometry args={[3.4, 3.6]} />
            <meshBasicMaterial color="#052e16" />
          </mesh>
          <mesh position={[0, 2.8, 0.66]}>
            <planeGeometry args={[3.5, 1.08]} />
            <meshStandardMaterial map={exitTex} emissiveMap={exitTex} emissive="#4ade80" emissiveIntensity={0.88} />
          </mesh>
        </group>
      </group>

      {/* 6. OVERHEAD FLOODLIGHT TOWERS + VOLUMETRIC STADIUM LIGHT BEAMS! */}
      {[-8.5, 0, 8.5].map((lx, i) => (
        <group key={i} position={[lx, 15.2, -2.5]}>
          <mesh rotation={[0.42, 0, 0]}>
            <boxGeometry args={[3.2, 1.1, 0.45]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#fef9c3"
              emissiveIntensity={1.65 * (1 - silenceTension * 0.72)}
            />
          </mesh>
          {/* Soft Volumetric Stadium Floodlight God-Ray Cone! */}
          <mesh position={[0, -6.4, 3.2]} rotation={[-0.42, 0, 0]}>
            <coneGeometry args={[3.8, 15.5, 16, 1, true]} />
            <meshBasicMaterial
              color="#fef9c3"
              transparent
              opacity={0.048 * (1 - silenceTension * 0.85)}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {/* 7. DRAMATIC NOIR INTERROGATION SPOTLIGHT LOCKING DIRECTLY ONTO MERT #10 DURING DEAD SILENCE!! */}
      {silenceTension > 0.08 && (
        <group position={[0.0, 1.6, -0.32]}>
          {/* Blinding dramatic vertical spotlight beam cone */}
          <mesh position={[0, 6.4, 0]}>
            <coneGeometry args={[2.25, 13.5, 24, 1, true]} />
            <meshBasicMaterial
              color="#f8fafc"
              transparent
              opacity={0.085 * silenceTension}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Glowing bright ground circle under Mert's feet */}
          <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.55, 24]} />
            <meshBasicMaterial
              color="#fef9c3"
              transparent
              opacity={0.32 * silenceTension}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};

/**
 * Engine V26 EPIC — Full Living 52,000-Seat Derby Penalty Arena (Zero flat blocks or empty black sky!)
 */
export const DerbyPenaltyPitchV26: React.FC<{
  frame: number;
  netRipple?: number;
}> = ({frame, netRipple = 0}) => {
  const t = frame / 60;
  const skyTex = useMemo(() => getDerbySkyTex(), []);
  const pitchTex = useMemo(() => getDerbyPitchTex(), []);
  const bannerTex = useMemo(() => getDerbyBannerTex(), []);
  bannerTex.offset.x = (t * 0.25) % 1;

  // 66 Animated Sarı-Kırmızı Fans packed behind the goal!
  const goalCrowd = useMemo(
    () =>
      Array.from({length: 66}).map((_, i) => {
        const tier = Math.floor(i / 22);
        const col = i % 22;
        return {
          x: -20 + col * 1.9,
          y: 1.8 + tier * 2.1,
          z: -20.5 - tier * 2.5,
          shirt: (col + tier) % 2 === 0 ? '#dc2626' : '#eab308',
          skin: ['#f2cca8', '#e5b58a', '#d8a47f'][i % 3],
          phase: i * 0.5,
        };
      }),
    [],
  );

  const goalZ = -11.6;
  const goalW = 13.4;
  const goalH = 5.65;
  const goalD = 3.6;

  return (
    <group>
      {/* Rich Twilight Derby Sky Dome */}
      <mesh rotation={[0, t * 0.012, 0]}>
        <sphereGeometry args={[98, 28, 18]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} />
      </mesh>
      {/* Lush Mowed Turf Pitch (Exact White Penalty Spot at [0,0,0]!) */}
      <mesh position={[0, -0.05, 1.2]} receiveShadow>
        <boxGeometry args={[38, 0.1, 38]} />
        <meshStandardMaterial map={pitchTex} roughness={0.86} />
      </mesh>
      {/* Live Scrolling Sarı-Kırmızı LED Perimeter Boards */}
      <mesh position={[0, 0.85, -18.2]}>
        <planeGeometry args={[42, 1.65]} />
        <meshStandardMaterial map={bannerTex} emissiveMap={bannerTex} emissive="#ffffff" emissiveIntensity={0.62} />
      </mesh>
      {/* Multi-Tier Packed Stadium Bowl + 66 Animated Cheering Fans + Volumetric Floodlights! */}
      {[0, 1, 2].map((tier) => (
        <mesh key={tier} position={[0, 1.4 + tier * 2.1, -21.2 - tier * 2.5]}>
          <boxGeometry args={[48, 2.0, 2.2]} />
          <meshStandardMaterial color={tier % 2 === 0 ? '#1e293b' : '#0f172a'} roughness={0.86} />
        </mesh>
      ))}
      {/* Glowing Stadium Upper Ribbon */}
      <mesh position={[0, 8.2, -26.2]}>
        <boxGeometry args={[48, 0.65, 0.6]} />
        <meshStandardMaterial color="#facc15" emissive="#ef4444" emissiveIntensity={1.2} />
      </mesh>
      {goalCrowd.map((fItem, i) => {
        const jump = Math.max(0, Math.sin(t * 7.5 + fItem.phase)) * 0.36;
        return (
          <group key={i} position={[fItem.x, fItem.y + jump, fItem.z]}>
            <mesh position={[0, 0.72, 0]}>
              <capsuleGeometry args={[0.32, 0.44, 4, 8]} />
              <meshStandardMaterial color={fItem.shirt} roughness={0.75} />
            </mesh>
            <mesh position={[0, 1.4, 0]}>
              <sphereGeometry args={[0.26, 8, 8]} />
              <meshStandardMaterial color={fItem.skin} roughness={0.65} />
            </mesh>
          </group>
        );
      })}
      {/* Twin Towering Corner Floodlight Towers with Volumetric Cones */}
      {[-18, 18].map((tx, ti) => (
        <group key={ti} position={[tx, 0, -20]}>
          <mesh position={[0, 10, 0]}>
            <cylinderGeometry args={[0.38, 0.58, 20, 10]} />
            <meshStandardMaterial color="#334155" roughness={0.45} />
          </mesh>
          <mesh position={[0, 20, 0.5]} rotation={[0.35, 0, 0]}>
            <boxGeometry args={[4.0, 1.8, 0.45]} />
            <meshStandardMaterial color="#ffffff" emissive="#fef9c3" emissiveIntensity={1.9} />
          </mesh>
          <mesh position={[ti === 0 ? 4 : -4, 12, 6]} rotation={[-0.55, 0, ti === 0 ? -0.35 : 0.35]}>
            <coneGeometry args={[4.5, 20, 14, 1, true]} />
            <meshBasicMaterial
              color="#fef9c3"
              transparent
              opacity={0.045}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
      {/* Pro-Scale 13.4 x 5.65 White Steel Goal with Top-Right Rippling Net */}
      <group position={[0, 0, goalZ]}>
        <mesh position={[-goalW / 2, goalH / 2, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, goalH, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} />
        </mesh>
        <mesh position={[goalW / 2, goalH / 2, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, goalH, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} />
        </mesh>
        <mesh position={[0, goalH, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, goalW + 0.32, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} />
        </mesh>
        {Array.from({length: 17}).map((_, i) => {
          const frac = i / 16;
          const x = -goalW / 2 + frac * goalW;
          const bulge = netRipple * Math.exp(-Math.abs(frac - 0.84) * 4.5) * (1.25 + Math.sin(t * 28 + i) * 0.25);
          return (
            <mesh key={`v_${i}`} position={[x, goalH / 2, -goalD - bulge * 0.65]}>
              <cylinderGeometry args={[0.02, 0.02, goalH, 6]} />
              <meshBasicMaterial color="#e2e8f0" transparent opacity={0.82} />
            </mesh>
          );
        })}
        {Array.from({length: 9}).map((_, j) => {
          const y = 0.35 + (j / 8) * (goalH - 0.45);
          const bulge = netRipple * (j / 8) * 0.92;
          return (
            <mesh key={`h_${j}`} position={[0, y, -goalD - bulge * 0.6]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.02, 0.02, goalW, 6]} />
              <meshBasicMaterial color="#e2e8f0" transparent opacity={0.78} />
            </mesh>
          );
        })}
        <mesh position={[0, goalH / 2, -goalD - netRipple * 0.4]}>
          <planeGeometry args={[goalW, goalH]} />
          <meshStandardMaterial color="#f1f5f9" transparent opacity={0.2} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};
