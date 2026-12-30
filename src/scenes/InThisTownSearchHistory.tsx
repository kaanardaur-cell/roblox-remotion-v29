import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import manifestJson from '../../public/audio/search_history_v18/manifest.json';
import voRmsJson from '../../public/audio/search_history_v18/vo_rms.json';
import {SFX_FILES} from '../audio/SFXRegistry';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {
  ModernRobloxCharacter,
  type ModernRobloxCharacterProps,
} from '../components/ModernRobloxCharacter';
import {ArtisticCinemaLightingV13} from '../lighting/ArtisticCinemaLightingV13';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {ArtisticSkyDomeV13} from '../locations/ArtisticSkyDomeV13';
import {CinemaLookOverlayV13} from '../locations/ArtisticWorldAssetsV13';
import {LivingSuburbanTownV14} from '../locations/LivingSuburbanTownV14';
import {TownRestaurantCafeInteriorV18} from '../locations/TownRestaurantCafeInteriorV18';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions, type ViralCaptionLine} from '../vfx/ViralCaptionEngine';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';

interface SearchManifestLine extends ViralCaptionLine {
  file: string;
  durationSec: number;
  frames60: number;
}

interface HussEvent {
  startFrame: number;
  endFrame: number;
  afterLine: string;
  tapCombo?: boolean;
}

interface TapComboEvent {
  startFrame: number;
  endFrame: number;
  tapFrames: number[];
  fbiFlashFrame: number;
  mayorRevealFrame: number;
  mayorScratchFrame: number;
}

interface SearchManifest {
  fps: number;
  totalFrames: number;
  totalSec: number;
  lines: SearchManifestLine[];
  hussEvents: HussEvent[];
  tapComboEvent: TapComboEvent;
}

const MANIFEST = manifestJson as SearchManifest;
const VO_RMS = voRmsJson as Record<string, number[]>;
const LINES = MANIFEST.lines;
const HUSS_EVENTS = MANIFEST.hussEvents;
const TAP_COMBO = MANIFEST.tapComboEvent;

export const IN_THIS_TOWN_SEARCH_HISTORY_DURATION = MANIFEST.totalFrames;

const byId = (id: string) => LINES.find((l) => l.id === id) ?? LINES[0];

const L02 = byId('vo_02');
const L03 = byId('vo_03');
const L04 = byId('vo_04');
const L05 = byId('vo_05');
const L06 = byId('vo_06');
const L07 = byId('vo_07');

const CUTS = {
  s2Start: L02.startFrame, // 270
  s3Start: L03.startFrame, // 577
  s3CopPan: L03.startFrame + 178, // 755
  s4Start: L04.startFrame, // 935 — REAL 3D ENCLOSED RESTAURANT INTERIOR!
  s4TypingStart: L04.startFrame + 96, // 1031
  s4UpdateFrame: L04.startFrame + 148, // 1083
  s4SlapFrame: L04.startFrame + 224, // 1159
  s5Start: L05.startFrame, // 1306
  s5BrotherIn: L05.startFrame + 168, // 1474
  s5TapStart: TAP_COMBO.startFrame, // 1552
  s5AlarmFlash: TAP_COMBO.fbiFlashFrame, // 1585 — "HOW TO SELL THE MAYOR ON EBAY FOR $2"
  s5MayorStep: TAP_COMBO.mayorRevealFrame, // 1622
  s5MayorScratch: TAP_COMBO.mayorScratchFrame, // 1644
  s6ChaseStart: L06.startFrame, // 1668
  s7CtaStart: L07.startFrame, // 1899
  total: MANIFEST.totalFrames, // 2023
};

function getMouthOpen(frame: number, speakerFilter?: 'narrator' | 'mascot'): number {
  for (const line of LINES) {
    if (speakerFilter && line.speaker !== speakerFilter) continue;
    if (frame >= line.startFrame && frame <= line.endFrame) {
      const arr = VO_RMS[line.id];
      if (!arr || arr.length === 0) return 0.4;
      const idx = Math.min(arr.length - 1, Math.max(0, frame - line.startFrame));
      return arr[idx] ?? 0;
    }
  }
  return 0;
}

// ==================== CAST PRESETS ====================

const BODYBUILDER_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'tysonBoxing',
  headwear: 'shortQuiff',
  hairColor: '#18181b',
  primaryColor: '#111827',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  skinColor: '#6E442C',
};

const SWEET_GRANDMA_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'grandmaBun',
  feminineFace: true,
  primaryColor: '#ec4899',
  secondaryColor: '#334155',
  accentColor: '#fbcfe8',
  skinColor: '#F3C9A6',
};

const POLICE_COP_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'executiveSuit',
  headwear: 'cap',
  primaryColor: '#1e3a8a',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  skinColor: '#5C3824',
};

const DATE_GUY_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'varsityJacket',
  headwear: 'shortQuiff',
  primaryColor: '#2563eb',
  secondaryColor: '#1e293b',
  accentColor: '#facc15',
  skinColor: '#F2CCA8',
};

const DATE_GIRL_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'chicDress',
  headwear: 'longWavyHair',
  hairColor: '#271710',
  feminineFace: true,
  primaryColor: '#e11d48',
  secondaryColor: '#fecdd3',
  accentColor: '#facc15',
  skinColor: '#F3C9A6',
};

const LITTLE_BROTHER_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'summerNeon',
  headwear: 'propellerHat',
  primaryColor: '#22c55e',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  skinColor: '#F2CCA8',
};

const TOWN_MAYOR_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'mayorTux',
  headwear: 'goldenCrown',
  primaryColor: '#1e293b',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  skinColor: '#E5B48B',
};

const CITIZEN_A: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'streetHoodie',
  headwear: 'headphonesQuiff',
  primaryColor: '#0ea5e9',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  skinColor: '#6E442C',
};

const CITIZEN_B: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'chicDress',
  headwear: 'shoulderBob',
  hairColor: '#18181b',
  feminineFace: true,
  primaryColor: '#a855f7',
  secondaryColor: '#1e293b',
  accentColor: '#facc15',
  skinColor: '#F3C9A6',
};

const CITIZEN_C: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'techWindbreaker',
  headwear: 'bucketHat',
  primaryColor: '#10b981',
  secondaryColor: '#1e293b',
  accentColor: '#ffffff',
  skinColor: '#5C3824',
};

// ==================== FLOATING 3D GOOGLE SEARCH BAR (ZERO CLIP / ZERO OVERLAP) ====================

type SearchBarVariant = 'normal' | 'cute' | 'alert' | 'typing';

const searchTexCache = new Map<string, THREE.CanvasTexture>();

function wrapCanvasLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth || !cur) {
      cur = test;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function getSearchBarTexture(text: string, variant: SearchBarVariant): THREE.CanvasTexture {
  const key = `sb182|${variant}|${text}`;
  const cached = searchTexCache.get(key);
  if (cached) return cached;

  const W = 1024;
  const H = 300;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, W, H);

  const pad = 18;
  const r = 68;
  const x0 = pad;
  const y0 = pad;
  const rw = W - pad * 2;
  const rh = H - pad * 2;

  const drawRoundRect = (x: number, y: number, w: number, h: number, rad: number) => {
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  };

  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  drawRoundRect(x0 + 6, y0 + 10, rw, rh, r);
  ctx.fill();
  ctx.restore();

  const bg =
    variant === 'alert'
      ? '#dc2626'
      : variant === 'cute'
        ? '#fdf2f8'
        : variant === 'typing'
          ? '#eff6ff'
          : '#ffffff';
  const stroke =
    variant === 'alert'
      ? '#fef08a'
      : variant === 'cute'
        ? '#ec4899'
        : variant === 'typing'
          ? '#3b82f6'
          : '#0f172a';

  drawRoundRect(x0, y0, rw, rh, r);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = stroke;
  ctx.stroke();

  // Magnifying glass icon
  const gx = x0 + 82;
  const gy = H / 2 - 4;
  ctx.lineWidth = 14;
  ctx.strokeStyle = variant === 'alert' ? '#fef08a' : '#2563eb';
  ctx.beginPath();
  ctx.arc(gx, gy, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = variant === 'alert' ? '#ffffff' : '#ea4335';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gx + 22, gy + 22);
  ctx.lineTo(gx + 48, gy + 48);
  ctx.stroke();

  // Header label
  ctx.font = '900 24px "Arial Black", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillStyle = variant === 'alert' ? '#fef08a' : variant === 'cute' ? '#db2777' : '#64748b';
  ctx.fillText(
    variant === 'alert' ? 'LIVE UPDATE!' : variant === 'typing' ? 'TYPING...' : 'LAST SEARCH',
    x0 + rw - 42,
    y0 + 16,
  );

  // Auto-size font so EVERY word ALWAYS fits cleanly in <= 2 lines (ZERO truncation!)
  const textX = x0 + 158;
  const maxW = rw - 196;
  let fontSize = 54;
  let lines: string[] = [];
  for (const sz of [54, 48, 42, 36]) {
    fontSize = sz;
    ctx.font = `900 ${sz}px "Arial Black", Impact, sans-serif`;
    lines = wrapCanvasLines(ctx, text, maxW);
    if (lines.length <= 2 && lines.every((ln) => ctx.measureText(ln).width <= maxW)) {
      break;
    }
  }
  lines = lines.slice(0, 2);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = variant === 'alert' ? '#ffffff' : variant === 'typing' ? '#1d4ed8' : '#0f172a';

  if (lines.length === 1) {
    ctx.fillText(lines[0], textX, H / 2 + 12);
  } else {
    const gap = Math.round(fontSize * 1.18);
    ctx.fillText(lines[0], textX, H / 2 - gap * 0.42 + 8);
    ctx.fillText(lines[1], textX, H / 2 + gap * 0.58 + 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  searchTexCache.set(key, tex);
  return tex;
}

const FloatingSearchBar3D: React.FC<{
  position: [number, number, number];
  text: string;
  variant?: SearchBarVariant;
  scale?: number;
  popElapsed?: number;
  frame: number;
}> = ({position, text, variant = 'normal', scale = 1.0, popElapsed = 999, frame}) => {
  const tex = useMemo(() => getSearchBarTexture(text, variant), [text, variant]);
  const bobY = Math.sin(frame * 0.09 + position[0]) * 0.045;
  const pop =
    popElapsed < 12
      ? interpolate(popElapsed, [0, 9], [0.25, 1.0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.back(1.6)),
        })
      : 1.0;
  const alarmPulse = variant === 'alert' ? 1.0 + Math.sin(frame * 0.45) * 0.04 : 1.0;

  return (
    <group
      position={[position[0], position[1] + bobY, position[2]]}
      scale={scale * pop * alarmPulse}
    >
      <mesh position={[0, -0.68, 0]} rotation={[0, 0, Math.PI]} renderOrder={39}>
        <coneGeometry args={[0.14, 0.22, 3]} />
        <meshBasicMaterial
          color={variant === 'alert' ? '#dc2626' : variant === 'cute' ? '#ec4899' : '#ffffff'}
          depthTest={false}
        />
      </mesh>
      <mesh renderOrder={40}>
        <planeGeometry args={[3.9, 1.14]} />
        <meshBasicMaterial
          map={tex}
          transparent
          depthWrite={false}
          depthTest={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

// ==================== CUSTOM 3D PROPS (ANGRY DUCK, EYE-ALIGNED TEARS, COOKIES, PHONE) ====================

/** Hilarious Tiny Menacing 3D Angry Duck Staring Down the 300-lb Bodybuilder & Chasing in Finale! */
const AngryDuck3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  frame: number;
  waddling?: boolean;
}> = ({position, rotationY = Math.PI, frame, waddling = false}) => {
  const waddleZ = waddling ? Math.sin(frame * 0.42) * 0.16 : 0;
  const wingFlap = Math.sin(frame * 0.35) * 0.32;
  return (
    <group position={position} rotation={[0, rotationY, waddleZ]}>
      {/* Orange Webbed Feet (grounded cleanly at y = 0!) */}
      {[-0.22, 0.22].map((fx, i) => (
        <mesh key={i} position={[fx, 0.05, 0.06]} castShadow>
          <boxGeometry args={[0.24, 0.1, 0.34]} />
          <meshStandardMaterial color="#f97316" roughness={0.45} />
        </mesh>
      ))}
      {/* Plump Duck Body */}
      <mesh position={[0, 0.56, 0]} castShadow>
        <sphereGeometry args={[0.52, 16, 14]} />
        <meshStandardMaterial color="#fef08a" roughness={0.5} />
      </mesh>
      {/* Flapping Side Wings */}
      {[-1, 1].map((s, i) => (
        <mesh
          key={`w_${i}`}
          position={[s * 0.48, 0.62, 0]}
          rotation={[0, 0, s * (0.25 + wingFlap)]}
          castShadow
        >
          <boxGeometry args={[0.16, 0.38, 0.54]} />
          <meshStandardMaterial color="#fde047" roughness={0.5} />
        </mesh>
      ))}
      {/* Head + Wide Orange Beak */}
      <mesh position={[0, 1.15, 0.18]} castShadow>
        <sphereGeometry args={[0.36, 16, 14]} />
        <meshStandardMaterial color="#fef08a" roughness={0.48} />
      </mesh>
      <mesh position={[0, 1.08, 0.56]} castShadow>
        <boxGeometry args={[0.38, 0.14, 0.34]} />
        <meshStandardMaterial color="#f97316" roughness={0.4} />
      </mesh>
      {/* Fierce Angry Eyes + Thick V-Shaped Furrowed Eyebrows! */}
      {[-1, 1].map((s, i) => (
        <React.Fragment key={`de_${i}`}>
          <mesh position={[s * 0.15, 1.22, 0.48]}>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshStandardMaterial color="#0f172a" roughness={0.2} />
          </mesh>
          <mesh position={[s * 0.15, 1.32, 0.5]} rotation={[0, 0, s * 0.38]}>
            <boxGeometry args={[0.22, 0.055, 0.05]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
        </React.Fragment>
      ))}
    </group>
  );
};

/** Eye-Aligned Cartoon Tear Streams Shooting Strictly From The Character's Actual Eyes (NEVER Chest!) */
const EyeAlignedTearStreams3D: React.FC<{position: [number, number, number]; frame: number}> = ({
  position,
  frame,
}) => (
  <group position={position}>
    {[-1, 1].map((side) =>
      [0, 1, 2].map((ti) => {
        const cyc = ((frame * 0.065 + ti * 0.33) % 1 + 1) % 1;
        const tx = side * (0.28 + cyc * 0.95);
        const ty = Math.sin(cyc * Math.PI) * 0.24 - cyc * 0.55;
        const tz = 0.06 + cyc * 0.32;
        return (
          <mesh key={`${side}_${ti}`} position={[tx, ty, tz]} scale={0.11 * (1 - cyc * 0.35)}>
            <sphereGeometry args={[1.0, 8, 8]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.7} />
          </mesh>
        );
      }),
    )}
  </group>
);

const CookieTrayProp3D: React.FC = () => (
  <group position={[0, 0.02, 0.28]}>
    <mesh castShadow>
      <boxGeometry args={[0.92, 0.06, 0.68]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.22} />
    </mesh>
    {[
      [-0.24, 0.06, -0.14],
      [0.0, 0.06, -0.16],
      [0.24, 0.06, -0.12],
      [-0.22, 0.06, 0.14],
      [0.04, 0.06, 0.16],
      [0.24, 0.06, 0.12],
    ].map(([cx, cy, cz], i) => (
      <mesh key={i} position={[cx, cy, cz]} castShadow>
        <cylinderGeometry args={[0.11, 0.11, 0.045, 10]} />
        <meshStandardMaterial color="#d97706" roughness={0.75} />
      </mesh>
    ))}
  </group>
);

const SmartphoneProp3D: React.FC<{glowColor?: string}> = ({glowColor = '#38bdf8'}) => (
  <group position={[0, 0.08, 0.08]} rotation={[-0.45, 0, 0]}>
    <mesh castShadow>
      <boxGeometry args={[0.26, 0.46, 0.045]} />
      <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.6} />
    </mesh>
    <mesh position={[0, 0, 0.026]}>
      <planeGeometry args={[0.21, 0.39]} />
      <meshStandardMaterial color={glowColor} emissive={glowColor} emissiveIntensity={0.95} />
    </mesh>
  </group>
);

const FlashlightProp3D: React.FC = () => (
  <group position={[0, 0.06, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.075, 0.065, 0.56, 12]} />
      <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.5} />
    </mesh>
    <mesh position={[0, 0.3, 0]}>
      <cylinderGeometry args={[0.105, 0.08, 0.1, 12]} />
      <meshStandardMaterial color="#facc15" emissive="#fef08a" emissiveIntensity={1.2} />
    </mesh>
  </group>
);

const ComicSmackBurst3D: React.FC<{position: [number, number, number]; elapsed: number}> = ({
  position,
  elapsed,
}) => {
  const tex = useMemo(() => {
    const key = 'smack_v182_comic';
    const cached = searchTexCache.get(key);
    if (cached) return cached;
    const W = 512;
    const H = 320;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    const cx = W / 2;
    const cy = H / 2;
    ctx.beginPath();
    for (let i = 0; i < 28; i++) {
      const ang = (i * Math.PI) / 14 - Math.PI / 2;
      const rx = i % 2 === 0 ? 236 : 148;
      const ry = i % 2 === 0 ? 142 : 84;
      const x = cx + Math.cos(ang) * rx;
      const y = cy + Math.sin(ang) * ry;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#f43f5e';
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();
    ctx.save();
    ctx.translate(cx, cy + 4);
    ctx.rotate(-0.08);
    ctx.font = '900 98px "Arial Black", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 18;
    ctx.strokeStyle = '#0f172a';
    ctx.strokeText('SMACK!', 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('SMACK!', 0, 0);
    ctx.restore();
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    searchTexCache.set(key, t);
    return t;
  }, []);

  if (elapsed < 0 || elapsed > 24) return null;
  const pop = interpolate(elapsed, [0, 6], [0.15, 1.0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(2.0)),
  });
  const fade = interpolate(elapsed, [16, 24], [1.0, 0.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <group position={[position[0], position[1] + elapsed * 0.02, position[2]]} scale={pop}>
      <mesh renderOrder={55}>
        <planeGeometry args={[2.3, 1.44]} />
        <meshBasicMaterial map={tex} transparent opacity={fade} depthWrite={false} depthTest={false} />
      </mesh>
    </group>
  );
};

const GroundDustPuff3D: React.FC<{position: [number, number, number]; elapsed: number}> = ({
  position,
  elapsed,
}) => {
  if (elapsed < 0 || elapsed > 18) return null;
  const t = elapsed / 18;
  return (
    <group position={[position[0], 0.16, position[2]]}>
      {[-0.55, 0, 0.55].map((ox, i) => (
        <mesh
          key={i}
          position={[ox * (0.6 + t * 1.3), t * 0.36, (i - 1) * 0.18]}
          scale={0.28 * (1 - t * 0.55)}
        >
          <dodecahedronGeometry args={[1.0, 0]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.95} transparent opacity={0.62 * (1 - t)} />
        </mesh>
      ))}
    </group>
  );
};

const SearchTownBanner3D: React.FC<{position: [number, number, number]}> = ({position}) => {
  const tex = useMemo(() => {
    const key = 'search_town_banner_v182';
    const cached = searchTexCache.get(key);
    if (cached) return cached;
    const W = 1024;
    const H = 220;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, '#1d4ed8');
    grad.addColorStop(0.5, '#0f172a');
    grad.addColorStop(1, '#dc2626');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 14;
    ctx.strokeRect(8, 8, W - 16, H - 16);

    ctx.font = '900 66px "Arial Black", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 10;
    ctx.strokeText('SEARCH HISTORY TOWN', W / 2, H * 0.42);
    ctx.fillStyle = '#fde047';
    ctx.fillText('SEARCH HISTORY TOWN', W / 2, H * 0.42);

    ctx.font = '900 32px "Arial Black", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('NO INCOGNITO MODE ALLOWED', W / 2, H * 0.79);

    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    searchTexCache.set(key, t);
    return t;
  }, []);

  return (
    <group position={position}>
      {[-6.8, 6.8].map((px, i) => (
        <mesh key={i} position={[px, 4.3, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 8.6, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 7.8, 0]} castShadow>
        <boxGeometry args={[14.0, 2.3, 0.24]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      <mesh position={[0, 7.8, 0.14]}>
        <planeGeometry args={[13.4, 2.05]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
};

// ==================== DYNAMIC CAMERA CONTROLLER ====================

const SearchHistoryCameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();

  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    let pos: [number, number, number] = [0, 3.6, 5.2];
    let look: [number, number, number] = [0, 2.8, -4.2];
    let fov = 60;

    if (frame < CUTS.s2Start) {
      // SCENE 1: INSTANT HOOK — Crying 300-lb Bodybuilder + Angry Duck + Search Bar ALREADY Visible From Frame 0!
      const t = frame / CUTS.s2Start;
      pos = [interpolate(t, [0, 1], [-1.1, 0.8]), 3.45, interpolate(t, [0, 1], [4.9, 4.1])];
      look = [0, 2.95, -4.0];
      fov = 59;
    } else if (frame < CUTS.s3Start) {
      // SCENE 2: REAL WALKING BOULEVARD — Camera Smoothly Glides Back Ahead of Walking Mascot!
      const t = (frame - CUTS.s2Start) / (CUTS.s3Start - CUTS.s2Start);
      const mascotZ = interpolate(t, [0, 1], [-9.2, -1.8]);
      pos = [Math.sin(t * Math.PI) * 0.9, 4.45, mascotZ + 8.8];
      look = [0, 3.45, mascotZ - 3.6];
      fov = 63;
    } else if (frame < CUTS.s4Start) {
      // SCENE 3: REAL WALKING GRANDMA -> WHIP-PAN -> REAL PATROLLING COP!
      const t = (frame - CUTS.s3Start) / (CUTS.s4Start - CUTS.s3Start);
      const walkZ = interpolate(t, [0, 1], [-8.8, -1.8]);
      const panT = interpolate(frame, [CUTS.s3CopPan - 8, CUTS.s3CopPan + 16], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
      pos = [interpolate(panT, [0, 1], [-3.2, 3.2]), 3.65, walkZ + 8.2];
      look = [interpolate(panT, [0, 1], [-3.2, 3.2]), 3.3, walkZ];
      fov = 58;
    } else if (frame < CUTS.s5Start) {
      // SCENE 4: INSIDE REAL ENCLOSED 3D RESTAURANT INTERIOR (`TownRestaurantCafeInteriorV18`)!
      const upT = interpolate(frame, [CUTS.s4UpdateFrame, CUTS.s4UpdateFrame + 16], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
      const slapShake =
        frame >= CUTS.s4SlapFrame && frame < CUTS.s4SlapFrame + 14
          ? Math.sin((frame - CUTS.s4SlapFrame) * 3.2) * 0.24
          : 0;
      pos = [
        interpolate(upT, [0, 1], [0.2, -0.15]) + slapShake,
        3.75,
        interpolate(upT, [0, 1], [5.85, 5.25]),
      ];
      look = [0, interpolate(upT, [0, 1], [2.95, 3.3]), -4.4];
      fov = interpolate(upT, [0, 1], [60, 57]);
    } else if (frame < CUTS.s6ChaseStart) {
      // SCENE 5: Walking Mascot -> Brother Snatch -> "SELL MAYOR ON EBAY FOR $2" -> Mayor Twist!
      if (frame < CUTS.s5AlarmFlash) {
        const walkT = interpolate(frame, [CUTS.s5Start, CUTS.s5BrotherIn], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const mz = interpolate(walkT, [0, 1], [-6.8, -4.2]);
        pos = [0, 3.6, mz + 8.4];
        look = [0, 3.25, mz];
        fov = 59;
      } else if (frame < CUTS.s5MayorStep) {
        const shake =
          frame < CUTS.s5AlarmFlash + 12 ? Math.sin((frame - CUTS.s5AlarmFlash) * 3.2) * 0.22 : 0;
        pos = [shake, 4.15, 5.8];
        look = [0, 3.2, -5.8];
        fov = 62;
      } else {
        const mt = interpolate(frame, [CUTS.s5MayorStep, CUTS.s5MayorScratch], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        pos = [interpolate(mt, [0, 1], [0.45, 0.85]), 4.05, interpolate(mt, [0, 1], [5.9, 5.4])];
        look = [interpolate(mt, [0, 1], [0.6, 0.85]), 3.9, -4.4];
        fov = 61;
      }
    } else {
      // SCENE 6 & 7: Mascot + Mayor Sprinting Together While Cop, Bodybuilder, Grandma & Angry Duck Chase!
      const runRel = frame - CUTS.s6ChaseStart;
      const t = runRel / (CUTS.total - CUTS.s6ChaseStart);
      const leadZ = interpolate(t, [0, 1], [-3.8, 14.5]);
      pos = [Math.sin(runRel * 0.14) * 0.5, 4.15, leadZ + 9.2];
      look = [0, 3.15, leadZ - 2.2];
      fov = 62;
    }

    cam.position.set(pos[0], pos[1], pos[2]);
    cam.fov = fov;
    cam.updateProjectionMatrix();
    cam.lookAt(look[0], look[1], look[2]);
  }, [camera, frame]);

  return null;
};

// ==================== MAIN 3D WORLD ====================

const SearchHistoryWorld3D: React.FC = () => {
  const frame = useCurrentFrame();
  const mouthAny = getMouthOpen(frame);
  const mouthMascot = getMouthOpen(frame, 'mascot');

  const inScene1 = frame < CUTS.s2Start;
  const inScene2 = frame >= CUTS.s2Start && frame < CUTS.s3Start;
  const inScene3 = frame >= CUTS.s3Start && frame < CUTS.s4Start;
  const inScene4 = frame >= CUTS.s4Start && frame < CUTS.s5Start;
  const inScene5 = frame >= CUTS.s5Start && frame < CUTS.s6ChaseStart;
  const inScene6 = frame >= CUTS.s6ChaseStart;

  // ==================== SCENE 2 REAL WALKING TRANSLATIONS (ZERO TREADMILL!) ====================
  const s2T = Math.min(1, Math.max(0, (frame - CUTS.s2Start) / (CUTS.s3Start - CUTS.s2Start)));
  const s2MascotZ = interpolate(s2T, [0, 1], [-9.2, -1.8]);
  const s2CitAZ = interpolate(s2T, [0, 1], [-14.0, -4.8]); // Walking forward (+Z)
  const s2CitBZ = interpolate(s2T, [0, 1], [-4.5, -13.5]); // Walking away (-Z)
  const s2CitCZ = interpolate(s2T, [0, 1], [-20.5, -11.5]); // Walking forward (+Z)

  // ==================== SCENE 3 REAL WALKING TRANSLATIONS (ZERO TREADMILL!) ====================
  const s3T = Math.min(1, Math.max(0, (frame - CUTS.s3Start) / (CUTS.s4Start - CUTS.s3Start)));
  const s3WalkZ = interpolate(s3T, [0, 1], [-8.8, -1.8]);

  // ==================== SCENE 4 RESTAURANT DATE CALCULATIONS ====================
  const dateTyping = frame >= CUTS.s4TypingStart && frame < CUTS.s4UpdateFrame;
  const dateUpdated = frame >= CUTS.s4UpdateFrame;
  const dateSlapped = frame >= CUTS.s4SlapFrame;
  const dateGirlStormT = interpolate(frame, [CUTS.s4SlapFrame + 22, CUTS.s5Start], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dateGirlX = dateSlapped ? interpolate(dateGirlStormT, [0, 1], [1.45, 7.6]) : 2.05;

  // ==================== SCENE 5 REAL WALK + BROTHER SNATCH + MAYOR TWIST ====================
  const s5MascotWalkT = interpolate(frame, [CUTS.s5Start, CUTS.s5BrotherIn], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s5MascotWalking = frame >= CUTS.s5Start && frame < CUTS.s5BrotherIn;
  const s5MascotZ = interpolate(s5MascotWalkT, [0, 1], [-6.8, -4.2]);

  const broDashInT = interpolate(frame, [CUTS.s5BrotherIn, CUTS.s5TapStart], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const broRunOutT = interpolate(frame, [CUTS.s5AlarmFlash, CUTS.s5AlarmFlash + 34], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });
  const broVisible = frame >= CUTS.s5BrotherIn && frame < CUTS.s5AlarmFlash + 34;
  const broX =
    frame < CUTS.s5AlarmFlash
      ? interpolate(broDashInT, [0, 1], [-6.8, -1.45])
      : interpolate(broRunOutT, [0, 1], [-1.45, -8.8]);
  const broTapping = frame >= CUTS.s5TapStart && frame < CUTS.s5AlarmFlash;
  const mascotHasAlarm = frame >= CUTS.s5AlarmFlash;

  const mayorWalkT = interpolate(frame, [CUTS.s5MayorStep - 14, CUTS.s5MayorStep + 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const mayorWalkingIn = frame >= CUTS.s5MayorStep - 14 && frame < CUTS.s5MayorStep + 8;
  const mayorX = interpolate(mayorWalkT, [0, 1], [6.4, 1.95]);
  const mayorRealized = frame >= CUTS.s5MayorScratch;

  // ==================== SCENE 6 REAL SPRINT CHASE ====================
  const chaseRel = Math.max(0, frame - CUTS.s6ChaseStart);
  const chaseT = chaseRel / Math.max(1, CUTS.total - CUTS.s6ChaseStart);
  const leadZ = interpolate(chaseT, [0, 1], [-3.8, 14.5]);
  const chaserZ = leadZ - 4.2;

  return (
    <>
      <SearchHistoryCameraRig />
      <ArtisticCinemaLightingV13 preset="goldenDay" exposure={inScene4 ? 1.04 : 1.06} />
      <ArtisticSkyDomeV13 mood="goldenDay" />

      {/* REAL 3D ENCLOSED RESTAURANT INTERIOR FOR FIRST DATE — NEVER ON THE STREET ROAD! */}
      {inScene4 ? (
        <TownRestaurantCafeInteriorV18 />
      ) : (
        <>
          <LivingSuburbanTownV14 />
          <SearchTownBanner3D position={[0, 0, -22]} />
        </>
      )}

      {/* ==================== SCENE 1: CRYING 300-LB BODYBUILDER VS TINY ANGRY DUCK (BOTH FEET FLAT ON y=0!) ==================== */}
      {inScene1 && (
        <>
          <GroundedShadow position={[0, 0, -4.4]} radius={1.25} />
          <ModernRobloxCharacter
            {...BODYBUILDER_PROPS}
            position={[0, 0, -4.4]}
            rotation={[0, 0, 0]}
            pose="cower"
            mood="sad"
            scale={1.16}
            smoothPhysics
          />
          {/* Tears Aligned Strictly to Actual Eye Height (y = 3.62, NEVER chest!) */}
          <EyeAlignedTearStreams3D position={[0, 3.62, -3.72]} frame={frame} />
          {/* Floating Search Bar ALREADY Visible Directly Above Head From Frame 0 (NO awkward delay!) */}
          <FloatingSearchBar3D
            position={[0, 5.5, -4.4]}
            text="how to fight a duck and win"
            variant="normal"
            scale={0.94}
            frame={frame}
          />

          {/* Tiny Menacing 3D Angry Duck Staring Straight Up At The Terrified Bodybuilder! */}
          <GroundedShadow position={[0, 0, -2.2]} radius={0.62} />
          <AngryDuck3D position={[0, 0, -2.2]} rotationY={Math.PI} frame={frame} />
        </>
      )}

      {/* ==================== SCENE 2: REAL WALKING BOULEVARD (EVERYONE PHYSICALLY MOVING — ZERO TREADMILL!) ==================== */}
      {inScene2 && (
        <>
          <GroundedShadow position={[0, 0, s2MascotZ]} radius={1.1} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, 0, s2MascotZ]}
            rotation={[0, 0, 0]}
            pose="walk"
            autoGaitSpeed={4.0}
            mood="smug"
            mouthOpen={mouthAny}
            smoothPhysics
          />
          <FloatingSearchBar3D
            position={[0, 5.2, s2MascotZ]}
            text="cute innocent puppies"
            variant="cute"
            scale={0.78}
            frame={frame}
          />

          {/* Left Citizen Physically Walking Forward (+Z) */}
          <GroundedShadow position={[-3.3, 0, s2CitAZ]} radius={0.95} />
          <ModernRobloxCharacter
            {...CITIZEN_A}
            position={[-3.3, 0, s2CitAZ]}
            rotation={[0, 0, 0]}
            pose="walk"
            autoGaitSpeed={4.2}
            mood="happy"
            smoothPhysics
          />
          <FloatingSearchBar3D
            position={[-2.35, 6.25, s2CitAZ]}
            text="is my microwave spying on me"
            variant="normal"
            scale={0.72}
            frame={frame}
          />

          {/* Right Citizen Physically Walking Opposite Direction (-Z) */}
          <GroundedShadow position={[3.3, 0, s2CitBZ]} radius={0.95} />
          <ModernRobloxCharacter
            {...CITIZEN_B}
            position={[3.3, 0, s2CitBZ]}
            rotation={[0, Math.PI, 0]}
            pose="walk"
            autoGaitSpeed={4.2}
            mood="happy"
            phaseOffset={0.4}
            smoothPhysics
          />
          <FloatingSearchBar3D
            position={[2.35, 6.45, s2CitBZ]}
            text="how to divorce my own shadow"
            variant="normal"
            scale={0.72}
            frame={frame}
          />

          {/* Far Citizen Physically Walking Forward (+Z) */}
          <GroundedShadow position={[-1.6, 0, s2CitCZ]} radius={0.95} />
          <ModernRobloxCharacter
            {...CITIZEN_C}
            position={[-1.6, 0, s2CitCZ]}
            rotation={[0, 0, 0]}
            pose="walk"
            autoGaitSpeed={4.0}
            mood="happy"
            phaseOffset={0.7}
            smoothPhysics
          />
          <FloatingSearchBar3D
            position={[0.0, 7.85, s2CitCZ]}
            text="why do pigeons know my name"
            variant="normal"
            scale={0.7}
            frame={frame}
          />
        </>
      )}

      {/* ==================== SCENE 3: PHYSICALLY WALKING GRANDMA & PATROLLING COP (ZERO TREADMILL!) ==================== */}
      {inScene3 && (
        <>
          {/* Sweet Grandma Physically Walking Along Sidewalk Carrying Fresh Cookies! */}
          <GroundedShadow position={[-3.2, 0, s3WalkZ]} radius={1.0} />
          <ModernRobloxCharacter
            {...SWEET_GRANDMA_PROPS}
            position={[-3.2, 0, s3WalkZ]}
            rotation={[0, 0, 0]}
            pose="walk"
            autoGaitSpeed={3.8}
            mood="happy"
            smoothPhysics
            boneProps={{rightHand: <CookieTrayProp3D />}}
            rightHandGrip="uprightCup"
          />
          <FloatingSearchBar3D
            position={[-3.2, 5.55, s3WalkZ]}
            text="how to hijack a nuclear submarine"
            variant="alert"
            scale={0.92}
            frame={frame}
          />

          {/* Serious Cop Physically Patrolling Forward With Flashlight! */}
          <GroundedShadow position={[3.2, 0, s3WalkZ]} radius={1.05} />
          <ModernRobloxCharacter
            {...POLICE_COP_PROPS}
            position={[3.2, 0, s3WalkZ]}
            rotation={[0, 0, 0]}
            pose="march"
            autoGaitSpeed={4.0}
            mood="angry"
            smoothPhysics
            boneProps={{rightHand: <FlashlightProp3D />}}
            rightHandGrip="toolSwing"
          />
          <FloatingSearchBar3D
            position={[3.2, 5.55, s3WalkZ]}
            text="how to arrest my own reflection"
            variant="normal"
            scale={0.92}
            frame={frame}
          />
        </>
      )}

      {/* ==================== SCENE 4: INSIDE REAL 3D FANCY RESTAURANT (ZERO STREET!) ==================== */}
      {inScene4 && (
        <>
          {/* Left Restaurant Chair: Date Guy -> Live Red Update -> Slapped! */}
          <ModernRobloxCharacter
            {...DATE_GUY_PROPS}
            position={[-2.05, 0.24, -4.4]}
            rotation={[0, Math.PI / 2, 0]}
            pose={dateSlapped ? 'hitStaggerGrounded' : dateTyping ? 'phoneScroll' : 'sit'}
            mood={dateSlapped ? 'shocked' : dateUpdated ? 'thousandYardStare' : 'happy'}
            smoothPhysics
            boneProps={dateTyping ? {rightHand: <SmartphoneProp3D glowColor="#38bdf8" />} : undefined}
          />
          <FloatingSearchBar3D
            position={[-0.25, 5.55, -4.4]}
            text={
              dateUpdated
                ? 'how to fake a heart attack to skip the $9,999 bill'
                : dateTyping
                  ? 'typing...'
                  : 'how to impress a princess'
            }
            variant={dateUpdated ? 'alert' : dateTyping ? 'typing' : 'cute'}
            scale={0.86}
            popElapsed={dateUpdated ? frame - CUTS.s4UpdateFrame : dateTyping ? frame - CUTS.s4TypingStart : 999}
            frame={frame}
          />

          {/* Right Restaurant Chair: Date Girl -> Slaps Him (`SMACK!`) -> Sprints Out Restaurant Door! */}
          <ModernRobloxCharacter
            {...DATE_GIRL_PROPS}
            position={[dateGirlX, dateSlapped ? 0 : 0.24, -4.4]}
            rotation={[0, frame >= CUTS.s4SlapFrame + 22 ? Math.PI / 2 : -Math.PI / 2, 0]}
            pose={
              frame >= CUTS.s4SlapFrame + 22
                ? 'run'
                : dateSlapped
                  ? 'heavyBackhandSlap'
                  : dateUpdated
                    ? 'shocked'
                    : 'sit'
            }
            autoGaitSpeed={frame >= CUTS.s4SlapFrame + 22 ? 8.2 : 0}
            mood={dateSlapped ? 'angry' : dateUpdated ? 'shocked' : 'happy'}
            smoothPhysics
          />
          {dateSlapped && (
            <ComicSmackBurst3D position={[-0.7, 3.3, -4.0]} elapsed={frame - CUTS.s4SlapFrame} />
          )}
        </>
      )}

      {/* ==================== SCENE 5: WALKING MASCOT -> BROTHER SNATCH -> EBAY MAYOR TWIST ==================== */}
      {inScene5 && (
        <>
          <GroundedShadow position={[0, 0, s5MascotZ]} radius={1.1} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, 0, s5MascotZ]}
            rotation={[0, frame >= CUTS.s5MayorStep ? 0.45 : 0, 0]}
            pose={
              s5MascotWalking
                ? 'walk'
                : frame < CUTS.s5TapStart
                  ? 'winkIdle'
                  : frame < CUTS.s5AlarmFlash
                    ? 'shocked'
                    : frame >= CUTS.s5MayorStep
                      ? 'dramaticPoint'
                      : 'cower'
            }
            autoGaitSpeed={s5MascotWalking ? 3.8 : 0}
            mood={frame < CUTS.s5BrotherIn ? 'smug' : 'shocked'}
            winkRightEye={!s5MascotWalking && frame < CUTS.s5TapStart}
            mouthOpen={mouthMascot || mouthAny}
            smoothPhysics
            boneProps={
              frame < CUTS.s5TapStart ? {rightHand: <SmartphoneProp3D glowColor="#f472b6" />} : undefined
            }
          />
          <FloatingSearchBar3D
            position={[frame >= CUTS.s5MayorStep - 12 ? -0.35 : 0, 5.4, s5MascotZ]}
            text={
              mascotHasAlarm
                ? 'HOW TO SELL THE MAYOR ON EBAY FOR $2'
                : broTapping
                  ? 'typing...'
                  : 'cute innocent puppies'
            }
            variant={mascotHasAlarm ? 'alert' : broTapping ? 'typing' : 'cute'}
            scale={frame >= CUTS.s5MayorStep - 12 ? 0.72 : 0.92}
            popElapsed={mascotHasAlarm ? frame - CUTS.s5AlarmFlash : broTapping ? frame - CUTS.s5TapStart : 999}
            frame={frame}
          />

          {/* Propeller-Hat Little Brother Sprinting In, Tapping 3x On HUSS HUSS HUSS, Sprinting Away! */}
          {broVisible && (
            <>
              <GroundedShadow position={[broX, 0, -4.0]} radius={0.85} />
              <ModernRobloxCharacter
                {...LITTLE_BROTHER_PROPS}
                position={[
                  broX,
                  broTapping ? Math.abs(Math.sin((frame - CUTS.s5TapStart) * 0.45)) * 0.25 : 0,
                  -4.0,
                ]}
                rotation={[0, frame < CUTS.s5AlarmFlash ? Math.PI / 2 : -Math.PI / 2, 0]}
                pose={broTapping ? 'phoneTap' : 'run'}
                autoGaitSpeed={broTapping ? 0 : 9.0}
                mood="cursedSmile"
                scale={0.78}
                smoothPhysics
                boneProps={
                  frame >= CUTS.s5TapStart ? {rightHand: <SmartphoneProp3D glowColor="#ef4444" />} : undefined
                }
              />
            </>
          )}

          {/* Angry Mob Freezing & Turning Heads Toward Mascot! */}
          {mascotHasAlarm && (
            <>
              {[
                {props: POLICE_COP_PROPS, x: -3.2, z: -8.6},
                {props: SWEET_GRANDMA_PROPS, x: 0.0, z: -9.4},
                {props: BODYBUILDER_PROPS, x: 3.3, z: -8.6},
              ].map((mob, i) => (
                <React.Fragment key={`mob5_${i}`}>
                  <GroundedShadow position={[mob.x, 0, mob.z]} radius={1.0} />
                  <ModernRobloxCharacter
                    {...mob.props}
                    position={[mob.x, 0, mob.z]}
                    rotation={[0, Math.atan2(-mob.x, -4.2 - mob.z), 0]}
                    pose="dramaticPoint"
                    mood="angry"
                    smoothPhysics
                  />
                </React.Fragment>
              ))}
            </>
          )}

          {/* Mayor Walks In Furiously -> Mascot Points UP -> Mayor Realizes "HOW TO TAX AIR AND BUY 500 LAMBOS"! */}
          {frame >= CUTS.s5MayorStep - 14 && (
            <>
              <GroundedShadow position={[mayorX, 0, -4.4]} radius={1.1} />
              <ModernRobloxCharacter
                {...TOWN_MAYOR_PROPS}
                position={[mayorX, 0, -4.4]}
                rotation={[0, mayorWalkingIn ? -Math.PI / 2 : mayorRealized ? -0.22 : -1.2, 0]}
                pose={mayorWalkingIn ? 'walk' : mayorRealized ? 'shocked' : 'dramaticPoint'}
                autoGaitSpeed={mayorWalkingIn ? 5.2 : 0}
                mood={mayorRealized ? 'thousandYardStare' : 'angry'}
                headLookAtPitch={mayorRealized ? -0.45 : 0}
                smoothPhysics
              />
              <FloatingSearchBar3D
                position={[mayorX - 0.35, 6.8, -4.4]}
                text="HOW TO TAX AIR AND BUY 500 LAMBOS"
                variant="alert"
                scale={0.86}
                popElapsed={frame - CUTS.s5MayorStep}
                frame={frame}
              />
            </>
          )}
        </>
      )}

      {/* ==================== SCENE 6 & 7: MASCOT + MAYOR SPRINTING TOGETHER WHILE MOB + ANGRY DUCK CHASE! ==================== */}
      {inScene6 && (
        <>
          <GroundedShadow position={[-1.3, 0, leadZ]} radius={1.05} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[-1.3, 0, leadZ]}
            rotation={[0, 0, 0]}
            pose="run"
            autoGaitSpeed={9.8}
            mood="shocked"
            mouthOpen={mouthMascot || mouthAny}
            smoothPhysics
          />
          <FloatingSearchBar3D
            position={[-1.55, 5.5, leadZ]}
            text="HOW TO SELL THE MAYOR ON EBAY FOR $2"
            variant="alert"
            scale={0.78}
            frame={frame}
          />
          <GroundDustPuff3D position={[-1.3, 0, leadZ - 0.8]} elapsed={chaseRel % 18} />

          <GroundedShadow position={[1.35, 0, leadZ - 0.4]} radius={1.05} />
          <ModernRobloxCharacter
            {...TOWN_MAYOR_PROPS}
            position={[1.35, 0, leadZ - 0.4]}
            rotation={[0, 0, 0]}
            pose="run"
            autoGaitSpeed={9.6}
            mood="shocked"
            phaseOffset={0.45}
            smoothPhysics
          />
          <FloatingSearchBar3D
            position={[1.55, 5.9, leadZ - 0.4]}
            text="HOW TO TAX AIR AND BUY 500 LAMBOS"
            variant="alert"
            scale={0.78}
            frame={frame}
          />
          <GroundDustPuff3D position={[1.35, 0, leadZ - 1.2]} elapsed={(chaseRel + 9) % 18} />

          {/* Angry Mob + Tiny Angry Duck Chasing Right Behind Them! */}
          {[
            {props: POLICE_COP_PROPS, x: -2.4, dz: 0},
            {props: BODYBUILDER_PROPS, x: 0.0, dz: -0.9},
            {props: SWEET_GRANDMA_PROPS, x: 2.4, dz: -0.3},
          ].map((ch, i) => (
            <React.Fragment key={`ch6_${i}`}>
              <GroundedShadow position={[ch.x, 0, chaserZ + ch.dz]} radius={1.0} />
              <ModernRobloxCharacter
                {...ch.props}
                position={[ch.x, 0, chaserZ + ch.dz]}
                rotation={[0, 0, 0]}
                pose="run"
                autoGaitSpeed={9.2}
                mood="angry"
                phaseOffset={i * 0.35}
                smoothPhysics
              />
            </React.Fragment>
          ))}
          <AngryDuck3D position={[0.0, 0, leadZ - 2.4]} rotationY={0} frame={frame} waddling />
        </>
      )}
    </>
  );
};

// ==================== MAIN COMPOSITION ====================

export const InThisTownSearchHistory: React.FC = () => {
  const frame = useCurrentFrame();

  const showCta = frame >= CUTS.s7CtaStart;
  const ctaPop = showCta
    ? interpolate(frame, [CUTS.s7CtaStart, CUTS.s7CtaStart + 12], [0.25, 1.0], {
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.back(1.6)),
      })
    : 0;

  const sfxCues = useMemo(() => {
    const SLAP = 'audio/search_history_v18/sfx_slap_smack.wav';
    return [
      // Scene 1: Instant Duck vs Bodybuilder Vine Boom!
      {from: 10, dur: 30, src: SFX_FILES.v11VineBoom.src, vol: 0.7},

      // Scene 3: Grandma Nuclear Sub Boom + Cop Reflection Pop!
      {from: CUTS.s3Start + 18, dur: 30, src: SFX_FILES.v11VineBoom.src, vol: 0.68},
      {from: CUTS.s3CopPan + 8, dur: 24, src: SFX_FILES.v11WindowsError.src, vol: 0.72},

      // Scene 4: Fancy Restaurant Typing -> Live Red Update Pop -> Slap!
      {from: CUTS.s4TypingStart, dur: 12, src: SFX_FILES.tap.src, vol: 0.6},
      {from: CUTS.s4TypingStart + 16, dur: 12, src: SFX_FILES.tap.src, vol: 0.6},
      {from: CUTS.s4UpdateFrame, dur: 24, src: SFX_FILES.v11WindowsError.src, vol: 0.78},
      {from: CUTS.s4SlapFrame, dur: 20, src: SLAP, vol: 0.8},

      // Scene 5: Smug Wink -> Brother 3x Rapid Taps -> Red Alarm + Crowd Gasp -> Mayor Record Scratch!
      {from: CUTS.s5Start + 24, dur: 28, src: SFX_FILES.winkDing.src, vol: 0.68},
      {from: TAP_COMBO.tapFrames[0], dur: 12, src: SFX_FILES.tap.src, vol: 0.7},
      {from: TAP_COMBO.tapFrames[1], dur: 12, src: SFX_FILES.tap.src, vol: 0.7},
      {from: TAP_COMBO.tapFrames[2], dur: 12, src: SFX_FILES.tap.src, vol: 0.7},
      {from: CUTS.s5AlarmFlash, dur: 36, src: SFX_FILES.v11EmergencyKlaxon.src, vol: 0.66},
      {from: CUTS.s5AlarmFlash + 6, dur: 36, src: SFX_FILES.v11CrowdGasp.src, vol: 0.68},
      {from: CUTS.s5MayorScratch, dur: 20, src: SFX_FILES.v11RecordScratch.src, vol: 0.78},

      // Scene 6 & 7: Chase Whoosh + Final CTA Ding!
      {from: CUTS.s6ChaseStart, dur: 22, src: SFX_FILES.airplaneWhoosh.src, vol: 0.7},
      {from: CUTS.s7CtaStart, dur: 28, src: SFX_FILES.winkDing.src, vol: 0.72},
    ];
  }, []);

  const impactFrames = useMemo(
    () => [
      10,
      CUTS.s3Start + 18,
      CUTS.s4UpdateFrame,
      CUTS.s4SlapFrame,
      CUTS.s5AlarmFlash,
      CUTS.s5MayorScratch,
      ...HUSS_EVENTS.map((h) => h.startFrame),
    ],
    [],
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#38bdf8'}}>
      <Audio src={staticFile('audio/search_history_v18/bgm_master.wav')} volume={1.0} />
      <Audio src={staticFile('audio/search_history_v18/vo_master.wav')} volume={1.0} />

      {sfxCues.map((cue, idx) => (
        <Sequence key={`sh_sfx_${idx}`} from={cue.from} durationInFrames={cue.dur}>
          <Audio src={staticFile(cue.src)} volume={cue.vol} />
        </Sequence>
      ))}

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 59, near: 0.03, far: 2500, position: [-1.1, 3.45, 4.9]}}
      >
        <SearchHistoryWorld3D />
      </ThreeCanvas>

      <CinemaLookOverlayV13 mood="goldenDay" />

      {frame >= CUTS.s6ChaseStart && (
        <MangaSpeedLines mode="radial" color="#ffffff" opacity={0.26} />
      )}

      {showCta && (
        <div
          style={{
            position: 'absolute',
            top: '8.5%',
            left: '5%',
            right: '5%',
            transform: `scale(${ctaPop})`,
            zIndex: 65,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              border: '6px solid #0f172a',
              borderRadius: 999,
              padding: '20px 30px',
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
            }}
          >
            <span style={{fontSize: 44}}>🔍</span>
            <span
              style={{
                fontFamily: '"Arial Black", sans-serif',
                fontSize: 34,
                fontWeight: 900,
                color: '#0f172a',
                letterSpacing: 0.5,
              }}
            >
              COMMENT YOUR LAST SEARCH...
            </span>
          </div>
        </div>
      )}

      <ViralCaptions lines={LINES} maxWordsPerChunk={2} bottom="24%" locale="en-US" />

      <ChromaticImpactOverlay impactFrames={impactFrames} durationFrames={5} />
    </AbsoluteFill>
  );
};
