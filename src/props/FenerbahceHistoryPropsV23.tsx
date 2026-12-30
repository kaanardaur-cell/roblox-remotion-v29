import React, {useMemo} from 'react';
import * as THREE from 'three';
import {interpolate} from 'remotion';
import {CinemaLightingV23} from '../lighting/CinemaLightingV23';

const texCache = new Map<string, THREE.CanvasTexture>();

function getSeasonBoardTex(
  season: string,
  subtitle: string,
  rankBadge: string,
  accentHex = '#facc15',
): THREE.CanvasTexture {
  const key = `${season}|${subtitle}|${rankBadge}|${accentHex}`;
  const ex = texCache.get(key);
  if (ex) return ex;
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 320;
  const ctx = c.getContext('2d')!;

  // Fenerbahçe Navy gradient background with gold/accent border
  const g = ctx.createLinearGradient(0, 0, 768, 320);
  g.addColorStop(0, '#091534');
  g.addColorStop(1, '#172554');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 320);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 748, 300);

  // Season Year Header
  ctx.fillStyle = accentHex;
  ctx.font = '900 84px "Impact", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(season, 384, 86);

  // Rank & Points Pill
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 42px "Arial Black", sans-serif';
  ctx.fillText(rankBadge, 384, 174);

  // Reason Line
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '800 32px "Segoe UI", Arial, sans-serif';
  ctx.fillText(subtitle, 384, 248);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

function getScoreBlockTex(label: string, bgHex: string, textHex = '#ffffff'): THREE.CanvasTexture {
  const key = `blk|${label}|${bgHex}|${textHex}`;
  const ex = texCache.get(key);
  if (ex) return ex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, 240, 240);
  ctx.fillStyle = textHex;
  ctx.font = '900 96px "Impact", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 134);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

/** Crisp Horizontal Stadium Event Sub-Banner placed cleanly at z=-6.0 right below SeasonBanner3D */
export const EventSubBanner3D: React.FC<{
  tag: string;
  headline: string;
  accentHex?: string;
}> = ({tag, headline, accentHex = '#ef4444'}) => {
  const tex = useMemo(() => {
    const key = `evsub|${tag}|${headline}|${accentHex}`;
    const ex = texCache.get(key);
    if (ex) return ex;
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 144;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#07112b';
    ctx.fillRect(0, 0, 768, 144);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, 756, 132);

    ctx.fillStyle = accentHex;
    ctx.font = '900 28px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, 384, 42);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px "Impact", "Arial Black", sans-serif';
    ctx.fillText(headline, 384, 98);

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    texCache.set(key, t);
    return t;
  }, [tag, headline, accentHex]);

  return (
    <group position={[0, 6.22, -6.0]}>
      <mesh castShadow>
        <boxGeometry args={[6.4, 1.18, 0.22]} />
        <meshStandardMaterial color="#07112b" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0, 0.13]}>
        <planeGeometry args={[6.2, 1.06]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
};

/** Animated 3D Match Moment: Mini Goal + Parabolic Football + Motion Trail + Impact Ring */
const MatchMomentDiorama3D: React.FC<{
  localProgress: number;
  frame: number;
  mode: 'hitPost' | 'overCrossbar' | 'lateConceded' | 'offsideBreak' | 'savedShot';
  tag: string;
  score: string;
  detail: string;
  accentHex?: string;
  position?: [number, number, number];
}> = ({
  localProgress,
  frame,
  mode,
  tag,
  score,
  detail,
  accentHex = '#ef4444',
  position = [0, 0, -2.2],
}) => {
  const sampleBall = (prog: number): [number, number, number] => {
    const p = Math.min(1, Math.max(0, prog * 1.45));
    const hitT = 0.52;
    if (mode === 'hitPost') {
      if (p < hitT) {
        const u = p / hitT;
        return [
          interpolate(u, [0, 1], [-0.45, 1.35]),
          0.35 + Math.sin(u * Math.PI) * 1.25,
          interpolate(u, [0, 1], [2.6, 0.05]),
        ];
      }
      const u = (p - hitT) / (1 - hitT);
      return [
        interpolate(u, [0, 1], [1.35, 2.25]),
        Math.max(0.32, 1.25 - u * 0.9 + Math.sin(u * Math.PI) * 0.35),
        interpolate(u, [0, 1], [0.05, 1.4]),
      ];
    }
    if (mode === 'overCrossbar') {
      return [
        interpolate(p, [0, 1], [-0.3, 0.4]),
        0.35 + p * 2.65 + Math.sin(p * Math.PI) * 0.45,
        interpolate(p, [0, 1], [2.6, -0.9]),
      ];
    }
    if (mode === 'lateConceded' || mode === 'offsideBreak') {
      return [
        interpolate(p, [0, 1], [mode === 'offsideBreak' ? -1.1 : 0.9, 0.85]),
        0.35 + Math.sin(Math.min(1, p * 1.3) * Math.PI) * 0.85,
        interpolate(p, [0, 1], [2.7, -0.45]),
      ];
    }
    if (p < hitT) {
      const u = p / hitT;
      return [
        interpolate(u, [0, 1], [0.2, 0.1]),
        0.35 + Math.sin(u * Math.PI) * 1.0,
        interpolate(u, [0, 1], [2.6, 0.25]),
      ];
    }
    const u = (p - hitT) / (1 - hitT);
    return [
      interpolate(u, [0, 1], [0.1, -1.6]),
      Math.max(0.32, 1.0 - u * 0.65),
      interpolate(u, [0, 1], [0.25, 1.7]),
    ];
  };

  const p = Math.min(1, Math.max(0, localProgress * 1.45));
  const hitT = 0.52;
  const [bx, by, bz] = sampleBall(localProgress);
  const trail1 = sampleBall(Math.max(0, localProgress - 0.04));
  const trail2 = sampleBall(Math.max(0, localProgress - 0.08));

  const showImpact = (mode === 'hitPost' || mode === 'savedShot') && p >= hitT - 0.05 && p < hitT + 0.30;
  const impactScale = showImpact ? 0.65 + ((p - (hitT - 0.05)) / 0.35) * 2.0 : 0.01;

  return (
    <>
      <EventSubBanner3D tag={tag} headline={`${score} • ${detail}`} accentHex={accentHex} />
      <group position={position}>
        {/* Mini 3D Goal Frame */}
        <mesh position={[-1.4, 0.95, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.075, 1.9, 10]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[1.4, 0.95, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.075, 1.9, 10]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.9, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.075, 0.075, 2.86, 10]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        {/* Translucent Goal Net */}
        <mesh position={[0, 0.95, -0.45]}>
          <boxGeometry args={[2.75, 1.85, 0.85]} />
          <meshStandardMaterial color="#e2e8f0" wireframe transparent opacity={0.45} />
        </mesh>

        {/* Glowing Motion Trail behind the Football */}
        <mesh position={trail1}>
          <sphereGeometry args={[0.20, 8, 8]} />
          <meshBasicMaterial color={accentHex} transparent opacity={0.55} />
        </mesh>
        <mesh position={trail2}>
          <sphereGeometry args={[0.13, 8, 8]} />
          <meshBasicMaterial color={accentHex} transparent opacity={0.32} />
        </mesh>

        {/* Animated Football */}
        <mesh position={[bx, by, bz]} rotation={[frame * 0.25, frame * 0.18, 0]} castShadow>
          <icosahedronGeometry args={[0.34, 1]} />
          <meshStandardMaterial color="#ffffff" roughness={0.32} />
        </mesh>

        {/* Glowing Post/Save Impact Ring */}
        {showImpact && (
          <mesh position={[mode === 'hitPost' ? 1.38 : 0.1, 1.15, 0.12]} scale={impactScale}>
            <torusGeometry args={[0.58, 0.09, 8, 20]} />
            <meshBasicMaterial color={accentHex} transparent opacity={0.92} />
          </mesh>
        )}
      </group>
    </>
  );
};

/** Crisp 3D Name Plaque anchored cleanly on the turf right in front of each key figure */
export const PersonPlaque3D: React.FC<{
  name: string;
  position: [number, number, number];
  accentHex?: string;
}> = ({name, position, accentHex = '#facc15'}) => {
  const tex = useMemo(() => {
    const key = `plaque|${name}|${accentHex}`;
    const ex = texCache.get(key);
    if (ex) return ex;
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#091534';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, 500, 116);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 46px "Arial Black", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, 256, 66);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    texCache.set(key, t);
    return t;
  }, [name, accentHex]);

  // Auto-clamp X inside 9:16 vertical safe-zone and anchor cleanly below 2-line captions!
  const safeX = Math.max(-1.05, Math.min(1.05, position[0]));
  return (
    <group position={[safeX, 0.22, position[2] + 1.25]}>
      <mesh castShadow>
        <boxGeometry args={[1.88, 0.44, 0.12]} />
        <meshStandardMaterial color="#091534" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.07]}>
        <planeGeometry args={[1.78, 0.38]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
};

/** Gleaming 3D Gold Süper Lig Championship Trophy */
export const SuperLigTrophy3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  locked?: boolean;
}> = ({position, rotationY = 0, scale = 1, locked = false}) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
    <mesh position={[0, 0.35, 0]} castShadow>
      <cylinderGeometry args={[0.75, 0.9, 0.7, 18]} />
      <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.5} />
    </mesh>
    <mesh position={[0, 1.1, 0]} castShadow>
      <cylinderGeometry args={[0.25, 0.45, 0.9, 14]} />
      <meshStandardMaterial color="#facc15" metalness={0.88} roughness={0.18} />
    </mesh>
    <mesh position={[0, 2.05, 0]} castShadow>
      <cylinderGeometry args={[0.92, 0.42, 1.25, 18]} />
      <meshStandardMaterial color="#fde047" metalness={0.9} roughness={0.16} />
    </mesh>
    {[-0.95, 0.95].map((hx, i) => (
      <mesh key={i} position={[hx, 2.05, 0]} rotation={[0, 0, hx < 0 ? 0.3 : -0.3]}>
        <torusGeometry args={[0.38, 0.08, 10, 18]} />
        <meshStandardMaterial color="#facc15" metalness={0.9} roughness={0.16} />
      </mesh>
    ))}
    {locked && (
      <mesh position={[0, 1.75, 0.98]}>
        <boxGeometry args={[0.75, 0.85, 0.2]} />
        <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.1} />
      </mesh>
    )}
  </group>
);

/** Dramatic Night Stadium Stage (Kadıköy Atmosphere with Floodlights, Turf, Goalpost & Stands) */
export const KadikoyStadiumStageV23: React.FC<{frame: number}> = ({frame}) => {
  const pulse = 1.6 + Math.sin(frame * 0.08) * 0.2;
  return (
    <group>
      <CinemaLightingV23 preset="darkGlossyBoardroom" shadowBounds={34} />
      <pointLight position={[0, 14, 2]} color="#fef3c7" intensity={24} distance={38} decay={1.4} />

      {/* Crisp Striped Green Pitch */}
      <mesh position={[0, 0, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[56, 68]} />
        <meshStandardMaterial color="#15803d" roughness={0.84} />
      </mesh>
      {[-18, -12, -6, 0, 6, 12].map((pz, i) => (
        <mesh key={i} position={[0, 0.012, pz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[48, 3.0]} />
          <meshStandardMaterial color="#16a34a" roughness={0.84} />
        </mesh>
      ))}
      {/* Penalty Box & Center Line */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.4, 3.6, 36]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* 3D Goalpost at back */}
      <group position={[0, 0, -10.5]}>
        <mesh position={[-4.5, 1.9, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 3.8, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} />
        </mesh>
        <mesh position={[4.5, 1.9, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 3.8, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} />
        </mesh>
        <mesh position={[0, 3.8, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 9.2, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} />
        </mesh>
      </group>

      {/* Tiered Navy-Yellow Stadium Stands in Background */}
      {[
        [0, 3.2, -18.5, 42, 6.4, 4, '#172554'],
        [0, 7.6, -21.5, 46, 5.2, 4, '#facc15'],
        [-18.5, 4.5, -6, 4, 9, 36, '#172554'],
        [18.5, 4.5, -6, 4, 9, 36, '#172554'],
      ].map(([sx, sy, sz, w, h, d, col], i) => (
        <mesh key={i} position={[sx as number, sy as number, sz as number]}>
          <boxGeometry args={[w as number, h as number, d as number]} />
          <meshStandardMaterial color={col as string} roughness={0.78} />
        </mesh>
      ))}

      {/* Towering Stadium Floodlight Pylons */}
      {[-12, 12].map((fx, i) => (
        <group key={i} position={[fx, 0, -19.5]}>
          <mesh position={[0, 9.5, 0]}>
            <cylinderGeometry args={[0.25, 0.38, 19, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.6} />
          </mesh>
          <mesh position={[0, 18.8, 0.4]}>
            <boxGeometry args={[3.4, 1.6, 0.4]} />
            <meshStandardMaterial color="#fffbeb" emissive="#fde68a" emissiveIntensity={pulse} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export interface SeasonMetaV23 {
  season: string;
  rankBadge: string;
  subtitle: string;
  accentHex: string;
}

export const SEASON_META: SeasonMetaV23[] = [
  {season: '14 YIL HASRET', rankBadge: '2014 → 2026', subtitle: 'NEDEN ŞAMPİYON OLAMADI?', accentHex: '#facc15'},
  {season: '2014 - 2015', rankBadge: '2. SIRA  |  74 PUAN', subtitle: 'İsmail Kartal • Kurşunlanma Krizi', accentHex: '#ef4444'},
  {season: '2015 - 2016', rankBadge: '2. SIRA  |  74 PUAN', subtitle: 'Pereira • Yıldızlarla Kavga (BJK: 79)', accentHex: '#f8fafc'},
  {season: '2016 - 2017', rankBadge: '3. SIRA  |  64 PUAN', subtitle: 'Advocaat • Yanlış Kadro Planı', accentHex: '#94a3b8'},
  {season: '2017 - 2018', rankBadge: '2. SIRA  |  72 PUAN', subtitle: 'Aykut Kocaman • 3 Puanla Kaçtı!', accentHex: '#facc15'},
  {season: '2018 - 2019', rankBadge: '6. SIRA  |  46 PUAN', subtitle: 'Cocu Krizi • Küme Düşme Hattı!', accentHex: '#ef4444'},
  {season: '2019 - 2020', rankBadge: '7. SIRA  |  53 PUAN', subtitle: 'Ersun Yanal İstifası • Çöküş', accentHex: '#f97316'},
  {season: '2020 - 2021', rankBadge: '3. SIRA  |  82 PUAN', subtitle: 'Sivasspor Yenilgisi • Averajla Kaçtı', accentHex: '#ef4444'},
  {season: '2021 - 2022', rankBadge: '2. SIRA  |  73 PUAN', subtitle: 'Hoca Değişimi • TS Şampiyon (81)', accentHex: '#38bdf8'},
  {season: '2022 - 2023', rankBadge: '2. SIRA  |  80 PUAN', subtitle: 'Jorge Jesus • Derbi Kayıpları', accentHex: '#ef4444'},
  {season: '2023 - 2024', rankBadge: '2. SIRA  |  99 PUAN', subtitle: '99 Puan Yetmedi! (GS: 102 Puan)', accentHex: '#facc15'},
  {season: '2024 - 2025', rankBadge: '2. SIRA  |  84 PUAN', subtitle: 'Mourinho • Kritik Puan Kayıpları', accentHex: '#38bdf8'},
  {season: '2025 - 2026', rankBadge: '2. SIRA  |  74 PUAN', subtitle: '11 Beraberlik Bizi Bitirdi!', accentHex: '#ef4444'},
  {season: 'SONUÇ', rankBadge: '14 YILDIR HASRET', subtitle: 'Sizce Ne Zaman Şampiyon Olur?', accentHex: '#facc15'},
];

/** Floating 3D Season Year & Reason Signboard */
export const SeasonBanner3D: React.FC<{
  beatIdx: number;
  position?: [number, number, number];
}> = ({beatIdx, position = [0, 6.4, -5.8]}) => {
  const m = SEASON_META[beatIdx] ?? SEASON_META[0];
  const tex = useMemo(
    () => getSeasonBoardTex(m.season, m.subtitle, m.rankBadge, m.accentHex),
    [m.season, m.subtitle, m.rankBadge, m.accentHex],
  );
  return (
    <group position={[position[0], 8.45, -6.0]}>
      <mesh castShadow>
        <boxGeometry args={[7.0, 2.65, 0.28]} />
        <meshStandardMaterial color="#091534" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.16]}>
        <planeGeometry args={[6.78, 2.46]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
};

/** Custom 3D Animated Visual Gag for Each Season (0..13) */
export const SeasonVisualGagV23: React.FC<{
  beatIdx: number;
  frame: number;
  localProgress: number; // 0..1 inside this beat
}> = ({beatIdx, frame, localProgress}) => {
  const t = frame / 60;
  const tex99 = useMemo(() => getScoreBlockTex('99', '#1d4ed8', '#facc15'), []);
  const tex102 = useMemo(() => getScoreBlockTex('102', '#b91c1c', '#facc15'), []);
  const tex72 = useMemo(() => getScoreBlockTex('72', '#1d4ed8', '#facc15'), []);
  const tex75 = useMemo(() => getScoreBlockTex('75', '#b91c1c', '#ffffff'), []);
  const tex11 = useMemo(() => getScoreBlockTex('11X', '#991b1b', '#ffffff'), []);

  // Beat 0 & 13: Locked Championship Trophy in glowing cage
  if (beatIdx === 0 || beatIdx === 13) {
    return (
      <group>
        <EventSubBanner3D
          tag={beatIdx === 0 ? '2014 — 2026 ANALİZ' : 'SÜPER LİG HASRETİ'}
          headline={beatIdx === 0 ? '14 YIL • ŞAMPİYONLUK KİLİTLİ!' : 'NE ZAMAN? • YORUMLARA YAZ!'}
          accentHex="#facc15"
        />
        <SuperLigTrophy3D
          position={[0, 1.35 + Math.sin(t * 2.0) * 0.16, -3.2]}
          rotationY={t * 1.1}
          scale={1.4}
          locked
        />
        {/* Glowing red chain ring locking the trophy */}
        <mesh position={[0, 3.0, -3.2]} rotation={[Math.PI / 2, 0, t * 0.9]}>
          <torusGeometry args={[1.65, 0.08, 10, 28]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.2} />
        </mesh>
      </group>
    );
  }

  // Beat 1 (2014-15): RİZE OTOBÜS KURŞUNLANMA OLAYI! Bus drives in, impact sparks & cracked glass, sirens strobe!
  if (beatIdx === 1) {
    const driveP = Math.min(1, localProgress / 0.36);
    const busX = interpolate(driveP, [0, 1], [-6.8, -1.6]);
    const hitOccurred = localProgress >= 0.34;
    const flashActive = localProgress >= 0.34 && localProgress <= 0.48;
    const smokeLift = hitOccurred ? (localProgress - 0.34) * 3.2 : 0;
    return (
      <group>
        <EventSubBanner3D
          tag="4 NİSAN 2015 • RİZE"
          headline="OTOBÜS SALDIRISI • TAKIM ŞOKA GİRDİ"
          accentHex="#ef4444"
        />
        <group position={[busX, 0, -1.7]} rotation={[0, -0.42, 0]}>
          {/* Bus Main Body (Navy) */}
          <mesh position={[0, 1.55, 0]} castShadow>
            <boxGeometry args={[5.4, 2.3, 2.15]} />
            <meshStandardMaterial color="#172554" roughness={0.35} />
          </mesh>
          {/* Yellow Fenerbahçe Stripe */}
          <mesh position={[0, 1.15, 1.09]}>
            <boxGeometry args={[5.42, 0.5, 0.04]} />
            <meshStandardMaterial color="#facc15" roughness={0.35} />
          </mesh>
          {/* Side Windows */}
          {[-1.5, 0, 1.5].map((wx, i) => (
            <mesh key={i} position={[wx, 2.05, 1.09]}>
              <boxGeometry args={[1.22, 0.85, 0.04]} />
              <meshStandardMaterial color="#1e293b" roughness={0.12} metalness={0.5} />
            </mesh>
          ))}
          {/* Front Windshield (Right face of bus) */}
          <mesh position={[2.72, 1.9, 0]}>
            <boxGeometry args={[0.06, 1.15, 1.85]} />
            <meshStandardMaterial
              color={hitOccurred ? '#94a3b8' : '#38bdf8'}
              roughness={hitOccurred ? 0.85 : 0.15}
              metalness={0.35}
            />
          </mesh>
          {/* Bullet Impact Marks + Cracked Lines on Windshield when hit! */}
          {hitOccurred && (
            <group position={[2.78, 1.85, 0.25]}>
              <mesh>
                <sphereGeometry args={[0.14, 10, 8]} />
                <meshBasicMaterial color="#0f172a" />
              </mesh>
              <mesh position={[0, 0.22, -0.45]}>
                <sphereGeometry args={[0.12, 10, 8]} />
                <meshBasicMaterial color="#0f172a" />
              </mesh>
              {/* Glowing Shatter Crack Spokes */}
              {[0, 0.7, 1.4, 2.2, 2.9].map((ang, i) => (
                <mesh key={i} rotation={[ang, 0, 0]}>
                  <boxGeometry args={[0.04, 0.95, 0.035]} />
                  <meshBasicMaterial color="#f8fafc" />
                </mesh>
              ))}
            </group>
          )}
          {/* Impact Muzzle/Spark Flash Burst! */}
          {flashActive && (
            <mesh position={[3.05, 1.85, 0.2]} scale={1.3 + Math.sin(frame * 1.4) * 0.4}>
              <octahedronGeometry args={[0.55, 0]} />
              <meshBasicMaterial color="#f97316" />
            </mesh>
          )}
          {/* Rising Dark Smoke Puffs after Impact */}
          {hitOccurred && (
            <group position={[2.5, 2.55 + smokeLift * 0.45, 0]}>
              {[0, 0.45, 0.9].map((dy, i) => (
                <mesh key={i} position={[i * 0.18, dy, 0]} scale={0.38 + i * 0.16}>
                  <dodecahedronGeometry args={[0.6, 0]} />
                  <meshStandardMaterial color="#475569" transparent opacity={0.65 - i * 0.15} />
                </mesh>
              ))}
            </group>
          )}
          {/* 4 Bus Wheels */}
          {[-1.7, 1.7].map((wx, wi) =>
            [-1.08, 1.08].map((wz, zi) => (
              <mesh key={`${wi}-${zi}`} position={[wx, 0.42, wz]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.42, 0.42, 0.24, 14]} />
                <meshStandardMaterial color="#0f172a" roughness={0.85} />
              </mesh>
            )),
          )}
          {/* Headlights */}
          {[-0.65, 0.65].map((hz, i) => (
            <mesh key={i} position={[2.72, 0.95, hz]}>
              <boxGeometry args={[0.06, 0.25, 0.34]} />
              <meshBasicMaterial color="#fef08a" />
            </mesh>
          ))}
          {/* Red & Blue Police Emergency Beacons on Roof */}
          {hitOccurred && (
            <>
              <mesh position={[1.4, 2.86, 0.45]}>
                <sphereGeometry args={[0.26, 10, 8]} />
                <meshStandardMaterial
                  color="#ef4444"
                  emissive="#ef4444"
                  emissiveIntensity={Math.sin(frame * 0.7) > 0 ? 3.0 : 0.2}
                />
              </mesh>
              <mesh position={[1.4, 2.86, -0.45]}>
                <sphereGeometry args={[0.26, 10, 8]} />
                <meshStandardMaterial
                  color="#3b82f6"
                  emissive="#3b82f6"
                  emissiveIntensity={Math.sin(frame * 0.7) <= 0 ? 3.0 : 0.2}
                />
              </mesh>
            </>
          )}
        </group>
      </group>
    );
  }

  // Beat 2 (2015-16): VAN PERSIE vs VİTOR PEREİRA KAVGA! Clash sparks + 11 <-> 9 Sub Banner!
  if (beatIdx === 2) {
    const pulse = 0.78 + Math.abs(Math.sin(frame * 0.35)) * 0.32;
    return (
      <group>
        <EventSubBanner3D
          tag="SOYUNMA ODASI KRİZİ"
          headline="11 ↔ 9 KAVGA! • KUPA BEŞİKTAŞ'A GİTTİ"
          accentHex="#ef4444"
        />
        {/* Red-Yellow Comic Clash Spark bursting cleanly between Van Persie and Pereira! */}
        <group position={[0, 3.25, 1.35]} scale={pulse}>
          <mesh rotation={[0, 0, frame * 0.12]}>
            <octahedronGeometry args={[0.36, 0]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
          <mesh rotation={[0, 0, -frame * 0.18]} scale={0.72}>
            <octahedronGeometry args={[0.36, 0]} />
            <meshBasicMaterial color="#facc15" />
          </mesh>
        </group>
      </group>
    );
  }

  // Beat 3 (2016-17): Advocaat Wrong Squad Board + Free-Kick Over Crossbar
  if (beatIdx === 3) {
    return (
      <MatchMomentDiorama3D
        localProgress={localProgress}
        frame={frame}
        mode="overCrossbar"
        tag="YANLIŞ KADRO PLANI"
        score="3. SIRA"
        detail="Şutlar Üst Direkten Auta!"
        accentHex="#38bdf8"
        position={[-1.4, 0, -2.2]}
      />
    );
  }

  // Beat 4 (2017-18): Aykut Kocaman Climbing 72 Tower chasing 75 Trophy Tower!
  if (beatIdx === 4) {
    const h72 = interpolate(Math.min(1, localProgress * 1.4), [0, 1], [1.4, 3.8]);
    return (
      <group>
        <EventSubBanner3D
          tag="MÜTHİŞ SERİ AMA..."
          headline="72 vs 75 • SADECE 3 PUANLA KAÇTI!"
          accentHex="#facc15"
        />
        <group position={[0, 0, -2.5]}>
          <mesh position={[-2.1, h72 / 2, 0]} castShadow>
            <boxGeometry args={[1.9, h72, 1.9]} />
            <meshStandardMaterial map={tex72} />
          </mesh>
          <mesh position={[2.1, 2.25, 0]} castShadow>
            <boxGeometry args={[1.9, 4.5, 1.9]} />
            <meshStandardMaterial map={tex75} />
          </mesh>
          <SuperLigTrophy3D position={[2.1, 4.55, 0]} rotationY={t * 1.3} scale={0.72} />
        </group>
      </group>
    );
  }

  // Beat 5 (2018-19): COCU DROP TO 17. SIRA -> ERSUN RESCUE TO 6. SIRA!
  if (beatIdx === 5) {
    const isRescue = localProgress >= 0.52;
    const dropY = interpolate(Math.min(1, localProgress * 2.0), [0, 1], [4.4, 1.4]);
    return (
      <group>
        <EventSubBanner3D
          tag={isRescue ? 'ERSUN YANAL GELDİ' : 'COCU KRİZİ!'}
          headline={isRescue ? '17. → 6. SIRA • KÜME HATTINDAN KURTULUŞ' : '17. SIRA! • KÜME DÜŞME TEHLİKESİ'}
          accentHex={isRescue ? '#facc15' : '#ef4444'}
        />
        {/* Crashing Red Arrow (first half) -> Rising Yellow Arrow (second half) */}
        <group
          position={[0, isRescue ? 2.0 + (localProgress - 0.52) * 2.2 : dropY, -2.2]}
          rotation={[0, 0, isRescue ? 0 : Math.PI]}
        >
          <mesh castShadow>
            <cylinderGeometry args={[0.26, 0.26, 2.1, 10]} />
            <meshStandardMaterial
              color={isRescue ? '#facc15' : '#ef4444'}
              emissive={isRescue ? '#eab308' : '#dc2626'}
              emissiveIntensity={0.85}
            />
          </mesh>
          <mesh position={[0, 1.4, 0]}>
            <coneGeometry args={[0.72, 1.05, 8]} />
            <meshStandardMaterial
              color={isRescue ? '#facc15' : '#ef4444'}
              emissive={isRescue ? '#eab308' : '#dc2626'}
              emissiveIntensity={0.95}
            />
          </mesh>
        </group>
      </group>
    );
  }

  // Beat 6 (2019-20): Red Card + VAR + Ersun Yanal Exit
  if (beatIdx === 6) {
    const cardLift = interpolate(Math.min(1, localProgress * 2.2), [0, 1], [1.2, 3.1]);
    return (
      <group>
        <MatchMomentDiorama3D
          localProgress={localProgress}
          frame={frame}
          mode="lateConceded"
          tag="DEVRE ARASI ÇÖKÜŞ"
          score="KIRMIZI & İSTİFA"
          detail="Üst Üste Mağlubiyet • 7. Sıra"
          position={[-0.4, 0, -2.4]}
        />
        {/* Giant 3D Red Card flashed in center! */}
        <mesh position={[-0.1, cardLift, 0.9]} rotation={[0, Math.sin(t * 2.0) * 0.2, -0.12]} castShadow>
          <boxGeometry args={[0.7, 1.05, 0.06]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.8} />
        </mesh>
      </group>
    );
  }

  // Beat 7 (2020-21): ICONIC SİVASSPOR 1-2 OPEN GOAL POST HIT!
  if (beatIdx === 7) {
    return (
      <MatchMomentDiorama3D
        localProgress={localProgress}
        frame={frame}
        mode="hitPost"
        tag="41. HAFTA • KADIKÖY"
        score="FB 1-2 SİVAS"
        detail="Boş Kale Direkten Döndü!"
        accentHex="#ef4444"
        position={[-0.3, 0, -2.2]}
      />
    );
  }

  // Beat 8 (2021-22): Coach Change + Trabzonspor Title Run
  if (beatIdx === 8) {
    return (
      <MatchMomentDiorama3D
        localProgress={localProgress}
        frame={frame}
        mode="savedShot"
        tag="HOCA DEĞİŞİMİ"
        score="TS ŞAMPİYON"
        detail="Pereira Gitti • Kartal Yetişemedi"
        accentHex="#38bdf8"
        position={[-0.2, 0, -2.4]}
      />
    );
  }

  // Beat 9 (2022-23): Jorge Jesus High-Line Offside Trap Broken in Derbies (0-3 GS / 2-4 BJK)
  if (beatIdx === 9) {
    return (
      <group>
        {/* Glowing Red High Offside Line across the pitch! */}
        <mesh position={[0, 0.06, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[10.5, 0.24]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
        <MatchMomentDiorama3D
          localProgress={localProgress}
          frame={frame}
          mode="offsideBreak"
          tag="DERBİ YÜKSEK HAT"
          score="0-3 / 2-4"
          detail="Savunma Arkasına Sarkıldı!"
          accentHex="#ef4444"
          position={[-0.2, 0, -2.3]}
        />
      </group>
    );
  }

  // Beat 10 (2023-24): HUGE 99 Block crushed by COLOSSAL 102 Block falling fast (0.14 -> 0.40)!
  if (beatIdx === 10) {
    const dropP = interpolate(localProgress, [0.14, 0.40], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const drop102Y = interpolate(dropP, [0, 1], [11.0, 2.75]);
    const landed = localProgress >= 0.39 && localProgress <= 0.65;
    const shockScale = landed ? 1 + ((localProgress - 0.39) / 0.26) * 2.4 : 0.01;
    return (
      <group>
        <EventSubBanner3D
          tag="TARİHİ REKOR YARIŞI"
          headline="99 PUAN YETMEDİ • GS 102 PUAN!"
          accentHex="#ef4444"
        />
        <group position={[0, 0, -2.9]}>
          <mesh position={[-2.35, 2.25, 0]} castShadow>
            <boxGeometry args={[2.0, 4.5, 2.0]} />
            <meshStandardMaterial map={tex99} />
          </mesh>
          <mesh position={[2.35, drop102Y, 0]} castShadow>
            <boxGeometry args={[2.25, 5.5, 2.25]} />
            <meshStandardMaterial map={tex102} />
          </mesh>
          <SuperLigTrophy3D position={[2.35, drop102Y + 2.8, 0]} rotationY={t * 1.4} scale={0.7} />
          {landed && (
            <mesh position={[2.35, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={shockScale}>
              <ringGeometry args={[0.9, 1.35, 24]} />
              <meshBasicMaterial color="#ef4444" transparent opacity={0.85} />
            </mesh>
          )}
        </group>
      </group>
    );
  }

  // Beat 11 (2024-25): Mourinho Late Equalizer Position (Kayseri 3-3 / Samsun 2-2)
  if (beatIdx === 11) {
    return (
      <MatchMomentDiorama3D
        localProgress={localProgress}
        frame={frame}
        mode="lateConceded"
        tag="90+3' SON SANİYE"
        score="3 - 3"
        detail="Kayseri & Samsun Kaybı"
        accentHex="#38bdf8"
        position={[0, 0, -2.4]}
      />
    );
  }

  // Beat 12 (2025-26): 11 Draws Wall + Crossbar Hit!
  if (beatIdx === 12) {
    return (
      <group>
        <group position={[2.5, 0, -1.9]}>
          {[0.75, 2.25].map((by, i) => (
            <mesh key={i} position={[0, by, 0]} rotation={[0, t * 0.45 * (i === 0 ? 1 : -1), 0]} castShadow>
              <boxGeometry args={[1.45, 1.45, 1.45]} />
              <meshStandardMaterial map={tex11} />
            </mesh>
          ))}
        </group>
        <MatchMomentDiorama3D
          localProgress={localProgress}
          frame={frame}
          mode="overCrossbar"
          tag="11 BERABERLİK"
          score="1 - 1"
          detail="Son Vuruş Üst Direkten!"
          accentHex="#ef4444"
          position={[-1.4, 0, -2.2]}
        />
      </group>
    );
  }

  return null;
};
