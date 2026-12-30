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
import manifestJson from '../../public/audio/fighter_town_v17/manifest.json';
import voRmsJson from '../../public/audio/fighter_town_v17/vo_rms.json';
import {SFX_FILES} from '../audio/SFXRegistry';
import type {PoseName} from '../animation/poses';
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
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions, type ViralCaptionLine} from '../vfx/ViralCaptionEngine';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';

interface FighterManifestLine extends ViralCaptionLine {
  file: string;
  durationSec: number;
  frames60: number;
}

interface HussEvent {
  startFrame: number;
  endFrame: number;
  afterLine: string;
  fast?: boolean;
  combo?: string;
}

interface TriplePunchUnit {
  punchIndex: number;
  startFrame: number;
  endFrame: number;
}

interface TriplePunchCombo {
  combo: 'tyson' | 'mcgregor';
  startFrame: number;
  endFrame: number;
  punches: TriplePunchUnit[];
}

interface FighterManifest {
  fps: number;
  totalFrames: number;
  totalSec: number;
  lines: FighterManifestLine[];
  hussEvents: HussEvent[];
  triplePunchEvents: TriplePunchCombo[];
}

const MANIFEST = manifestJson as FighterManifest;
const VO_RMS = voRmsJson as Record<string, number[]>;
const LINES = MANIFEST.lines;
const HUSS_EVENTS = MANIFEST.hussEvents;
const TRIPLE_PUNCHES = MANIFEST.triplePunchEvents;

export const IN_THIS_TOWN_EVERYONE_FIGHTER_DURATION = MANIFEST.totalFrames;

const byId = (id: string) => LINES.find((l) => l.id === id) ?? LINES[0];
const comboByName = (name: 'tyson' | 'mcgregor') =>
  TRIPLE_PUNCHES.find((c) => c.combo === name) ?? TRIPLE_PUNCHES[0];

const L02 = byId('vo_02');
const L03 = byId('vo_03');
const L04 = byId('vo_04');
const L05 = byId('vo_05');
const L06 = byId('vo_06');
const L07 = byId('vo_07');
const COMBO_TYSON = comboByName('tyson');
const COMBO_MCGREGOR = comboByName('mcgregor');

const CUTS = {
  // SCENE 1: Mike Tyson Low Ass Slap -> 3x Crisp Single HUSS Punches -> Close-Up Smile Zoom -> 1-Hit KO -> Carry!
  tysonSlapFrame: 184, // Right on "SLAPPED her ass!"
  tysonComboStart: COMBO_TYSON.startFrame, // 284
  tysonZoomStart: COMBO_TYSON.endFrame + 2, // 356 — DRAMATIC CLOSE-UP ZOOM ON MIKE TYSON SMILING!
  tysonZoomEnd: L02.startFrame + 52, // 444 — Pull back to fight angle + heavy punch windup!
  tysonKoFrame: L02.startFrame + 82, // 474 — ONE devastating hit knocking Mascot out cold!
  tysonCarryStart: L02.startFrame + 132, // 524 — Mike Tyson scoops Girlfriend & carries her away!

  // SCENE 2: Lively Fighter Town Intro
  townIntroStart: L03.startFrame, // 688

  // SCENE 3: Grandma + Conor McGregor Strut -> Low Ass Slap -> 3x Crisp Single HUSS -> Close-Up Smile/Laugh Zoom -> MMA KO!
  mcgregorStart: L04.startFrame, // 901
  mcgregorSlapFrame: L04.startFrame + 196, // 1097 — Right on "SLAPPED her ass!"
  mcgregorComboStart: COMBO_MCGREGOR.startFrame, // 1179
  mcgregorZoomStart: COMBO_MCGREGOR.endFrame + 2, // 1251 — DRAMATIC CLOSE-UP ZOOM ON CONOR SMILING & LAUGHING!
  mcgregorZoomEnd: L05.startFrame + 56, // 1343 — Pull back for grounded MMA beatdown!
  mcgregorBeat1: L05.startFrame + 66, // 1353 — Left Jab POW!
  mcgregorBeat2: L05.startFrame + 92, // 1379 — Right Cross BAM!
  mcgregorKoFrame: L05.startFrame + 120, // 1407 — Devastating K.O.!

  // SCENE 4: Walking Alone -> Khamzat Chimaev Reveal -> Record-Scratch Freeze -> Sprint Away!
  khamzatStart: L06.startFrame, // 1539
  khamzatRevealFrame: L06.startFrame + 150, // 1689
  khamzatFreezeFrame: L06.endFrame + 1, // 1820
  khamzatRunStart: L07.startFrame, // 1850
  total: MANIFEST.totalFrames, // 1997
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

// ==================== PRO FIGHTER CAST PRESETS (ENGINE V17) ====================

const MIKE_TYSON_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'tysonBoxing',
  headwear: 'none',
  primaryColor: '#111827',
  secondaryColor: '#111827',
  accentColor: '#facc15',
  skinColor: '#4A2B1B',
  faceTattoo: 'mikeTyson',
};

const CONOR_MCGREGOR_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'mcgregorMma',
  headwear: 'shortQuiff',
  hairColor: '#c2410c',
  primaryColor: '#15803d',
  secondaryColor: '#15803d',
  accentColor: '#facc15',
  skinColor: '#F3CBB0',
  beardStyle: 'gingerFull',
};

const KHAMZAT_CHIMAEV_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'chimaevMma',
  headwear: 'shortQuiff',
  hairColor: '#18181b',
  primaryColor: '#111827',
  secondaryColor: '#111827',
  accentColor: '#facc15',
  skinColor: '#EBC2A0',
  beardStyle: 'chimaevChinstrap',
};

const GIRLFRIEND_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'chicDress',
  headwear: 'longWavyHair',
  hairColor: '#271710',
  feminineFace: true,
  primaryColor: '#ec4899',
  secondaryColor: '#fbcfe8',
  accentColor: '#facc15',
  skinColor: '#F3C9A6',
};

const GRANDMA_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'grandmaBun',
  feminineFace: true,
  primaryColor: '#9333ea',
  secondaryColor: '#334155',
  accentColor: '#f3e8ff',
  skinColor: '#F3C9A6',
};

const TOWN_FIGHTER_A: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'tysonBoxing',
  headwear: 'backwardsCap',
  primaryColor: '#dc2626',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  skinColor: '#5C3824',
};

const TOWN_FIGHTER_B: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'chimaevMma',
  headwear: 'headphonesQuiff',
  primaryColor: '#1e293b',
  secondaryColor: '#0f172a',
  accentColor: '#38bdf8',
  skinColor: '#E5B48B',
};

const TOWN_FIGHTER_C: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'tysonBoxing',
  headwear: 'highPonytail',
  hairColor: '#18181b',
  feminineFace: true,
  primaryColor: '#0284c7',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  skinColor: '#6E442C',
};

const TOWN_FIGHTER_D: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'chimaevMma',
  headwear: 'shortQuiff',
  primaryColor: '#15803d',
  secondaryColor: '#111827',
  accentColor: '#facc15',
  skinColor: '#F2CCA8',
};

// ==================== 3D COMIC FIGHT VFX & FIGHTER TOWN BANNER ====================

const texCache = new Map<string, THREE.CanvasTexture>();

function getComicWordTexture(word: string, bgMain: string, bgEdge: string): THREE.CanvasTexture {
  const key = `f17_${word}_${bgMain}_${bgEdge}`;
  const cached = texCache.get(key);
  if (cached) return cached;

  const W = 512;
  const H = 320;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, W, H);

  const cx = W / 2;
  const cy = H / 2;
  const spikes = 14;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const ang = (i * Math.PI) / spikes - Math.PI / 2;
    const rx = i % 2 === 0 ? 236 : 148;
    const ry = i % 2 === 0 ? 142 : 84;
    const x = cx + Math.cos(ang) * rx;
    const y = cy + Math.sin(ang) * ry;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const grad = ctx.createRadialGradient(cx, cy, 24, cx, cy, 230);
  grad.addColorStop(0, bgMain);
  grad.addColorStop(1, bgEdge);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#0f172a';
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.save();
  ctx.translate(cx, cy + 4);
  ctx.rotate(-0.07);
  ctx.font = '900 100px "Arial Black", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 18;
  ctx.strokeStyle = '#0f172a';
  ctx.strokeText(word, 0, 0);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(word, 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

const ComicActionBurst3D: React.FC<{
  position: [number, number, number];
  elapsed: number;
  word: 'POW!' | 'BAM!' | 'WHACK!' | 'SMACK!' | 'K.O.!' | 'HAHA!';
  scale?: number;
}> = ({position, elapsed, word, scale = 1.0}) => {
  const tex = useMemo(() => {
    const palette: Record<string, [string, string]> = {
      'POW!': ['#fef08a', '#ef4444'],
      'BAM!': ['#fde047', '#f97316'],
      'WHACK!': ['#bae6fd', '#0284c7'],
      'SMACK!': ['#fbcfe8', '#e11d48'],
      'K.O.!': ['#fef08a', '#b91c1c'],
      'HAHA!': ['#bbf7d0', '#15803d'],
    };
    const [c1, c2] = palette[word] ?? ['#fef08a', '#ef4444'];
    return getComicWordTexture(word, c1, c2);
  }, [word]);

  if (elapsed < 0 || elapsed > 22) return null;
  const pop = interpolate(elapsed, [0, 6], [0.15, 1.0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(2.0)),
  });
  const fade = interpolate(elapsed, [14, 22], [1.0, 0.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <group position={[position[0], position[1] + elapsed * 0.022, position[2]]} scale={pop * scale}>
      <mesh renderOrder={50}>
        <planeGeometry args={[2.3, 1.44]} />
        <meshBasicMaterial
          map={tex}
          transparent
          opacity={fade}
          depthWrite={false}
          depthTest={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

const ImpactBurst3D: React.FC<{
  position: [number, number, number];
  elapsed: number;
  scale?: number;
  word?: 'POW!' | 'BAM!' | 'WHACK!' | 'SMACK!' | 'K.O.!' | 'HAHA!';
  wordOffsetY?: number;
}> = ({position, elapsed, scale = 1.0, word, wordOffsetY = 2.15}) => {
  if (elapsed < 0 || elapsed > 22) return null;
  const t = Math.min(1, elapsed / 18);
  const ringScale = interpolate(elapsed, [0, 13], [0.25, 1.9], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const ringOp = interpolate(elapsed, [0, 13], [0.95, 0], {extrapolateRight: 'clamp'});
  const flashOp = interpolate(elapsed, [0, 5], [0.95, 0], {extrapolateRight: 'clamp'});

  return (
    <group position={position}>
      <group scale={scale}>
        {ringOp > 0.02 && (
          <mesh scale={ringScale}>
            <ringGeometry args={[0.62, 0.92, 24]} />
            <meshBasicMaterial color="#fef08a" transparent opacity={ringOp} side={THREE.DoubleSide} />
          </mesh>
        )}
        {flashOp > 0.02 && (
          <mesh scale={0.55 + t * 0.45}>
            <sphereGeometry args={[0.42, 10, 8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={flashOp} />
          </mesh>
        )}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const ang = (i * Math.PI * 2) / 6 + elapsed * 0.24;
          const r = 0.3 + t * 1.85;
          const sc = 0.25 * (1 - t * 0.72);
          return (
            <mesh
              key={i}
              position={[Math.cos(ang) * r, Math.sin(ang) * r * 0.85, Math.sin(ang * 2) * 0.2]}
              rotation={[elapsed * 0.35, elapsed * 0.4, ang]}
              scale={[sc * 1.7, sc * 0.65, sc * 0.65]}
            >
              <octahedronGeometry args={[1.0, 0]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? '#facc15' : '#ef4444'}
                emissive={i % 2 === 0 ? '#facc15' : '#ef4444'}
                emissiveIntensity={2.2}
              />
            </mesh>
          );
        })}
      </group>
      {word && (
        <ComicActionBurst3D
          position={[0, wordOffsetY * scale, 1.0]}
          elapsed={elapsed}
          word={word}
          scale={scale * 0.92}
        />
      )}
    </group>
  );
};

const DizzyKoStars3D: React.FC<{position: [number, number, number]; frame: number}> = ({
  position,
  frame,
}) => (
  <group position={position}>
    {[0, 1, 2].map((i) => {
      const ang = frame * 0.14 + (i * Math.PI * 2) / 3;
      return (
        <mesh
          key={i}
          position={[Math.cos(ang) * 0.85, Math.sin(frame * 0.2 + i) * 0.12, Math.sin(ang) * 0.65]}
          rotation={[frame * 0.2, frame * 0.25, i]}
          scale={0.22}
        >
          <octahedronGeometry args={[1.0, 0]} />
          <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={1.8} />
        </mesh>
      );
    })}
  </group>
);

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

const FighterTownBanner3D: React.FC<{position: [number, number, number]}> = ({position}) => {
  const tex = useMemo(() => {
    const key = 'fighter_town_banner_v17';
    const cached = texCache.get(key);
    if (cached) return cached;
    const W = 1024;
    const H = 220;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, '#991b1b');
    grad.addColorStop(0.5, '#111827');
    grad.addColorStop(1, '#991b1b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 14;
    ctx.strokeRect(8, 8, W - 16, H - 16);

    ctx.font = '900 76px "Arial Black", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 10;
    ctx.strokeText('FIGHTER TOWN', W / 2, H * 0.44);
    ctx.fillStyle = '#facc15';
    ctx.fillText('FIGHTER TOWN', W / 2, H * 0.44);

    ctx.font = '900 32px "Arial Black", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('EVERYONE IS A PRO FIGHTER', W / 2, H * 0.8);

    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    texCache.set(key, t);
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

const FighterTownCameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();

  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    let pos: [number, number, number] = [0, 3.6, 5.4];
    let look: [number, number, number] = [0, 2.3, -4.4];
    let fov = 60;

    if (frame < CUTS.townIntroStart) {
      // ==================== SCENE 1: MIKE TYSON ====================
      if (frame < 140) {
        // Walking happily with Girlfriend down the boulevard
        const t = frame / 140;
        pos = [interpolate(t, [0, 1], [-0.8, 1.8]), 3.5, interpolate(t, [0, 1], [3.6, 1.2])];
        look = [0.2, 2.25, interpolate(t, [0, 1], [-8.0, -4.6])];
        fov = 60;
      } else if (frame < 236) {
        // SIDE-3/4 ANGLE SO YOU CLEARLY SEE FULL BODIES + MIKE TYSON SLAPPING HER ASS (LOW AT HIP LEVEL!)
        const slapShake =
          frame >= CUTS.tysonSlapFrame && frame < CUTS.tysonSlapFrame + 12
            ? Math.sin((frame - CUTS.tysonSlapFrame) * 3.2) * 0.2
            : 0;
        pos = [5.4 + slapShake, 3.0, -0.4];
        look = [0.65, 2.2, -4.7];
        fov = 58;
      } else if (frame < CUTS.tysonZoomStart) {
        // 1v1 Battle Angle for Rapid 3x Single HUSS! Punches!
        const punchShake = COMBO_TYSON.punches.some(
          (p) => frame >= p.startFrame + 2 && frame < p.startFrame + 9,
        )
          ? Math.sin(frame * 3.4) * 0.16
          : 0;
        pos = [0.45 + punchShake, 3.35 + punchShake * 0.4, 4.25];
        look = [0.55, 2.4, -4.4];
        fov = 60;
      } else if (frame < CUTS.tysonZoomEnd) {
        // DRAMATIC CLOSE-UP ZOOM ON MIKE TYSON'S FACE (FULL HEAD, TRIBAL TATTOO, COLD SMILE & GOLD CHAIN CENTERED!)
        const zt = interpolate(frame, [CUTS.tysonZoomStart, CUTS.tysonZoomStart + 18], [0, 1], {
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        });
        pos = [
          interpolate(zt, [0, 1], [0.9, 1.65]),
          interpolate(zt, [0, 1], [3.5, 3.85]),
          interpolate(zt, [0, 1], [2.6, 0.45]),
        ];
        look = [1.82, 3.78, -4.4];
        fov = interpolate(zt, [0, 1], [54, 44]);
      } else if (frame < CUTS.tysonCarryStart) {
        // Pull back for Tyson's heavy windup -> ONE DEVASTATING SLAP/PUNCH K.O.!
        const koRel = frame - CUTS.tysonKoFrame;
        const koShake =
          koRel >= 0 && koRel < 18 ? Math.sin(koRel * 3.4) * (1 - koRel / 18) * 0.38 : 0;
        pos = [0.35 + koShake, 3.55 + koShake * 0.4, 4.4];
        look = [0.3, 2.25, -4.4];
        fov = 61;
      } else {
        // Knocked-Out Mascot in foreground left + Mike Tyson bridal-carrying Girlfriend away down the boulevard!
        const cT = interpolate(frame, [CUTS.tysonCarryStart, CUTS.townIntroStart], [0, 1], {
          extrapolateRight: 'clamp',
        });
        pos = [-0.35, 4.5, interpolate(cT, [0, 1], [5.4, 6.1])];
        look = [0.35, 1.95, interpolate(cT, [0, 1], [-5.8, -8.8])];
        fov = 62;
      }
    } else if (frame < CUTS.mcgregorStart) {
      // ==================== SCENE 2: WIDE LIVELY FIGHTER TOWN ====================
      const t = (frame - CUTS.townIntroStart) / (CUTS.mcgregorStart - CUTS.townIntroStart);
      pos = [interpolate(t, [0, 1], [-2.2, 2.2]), 4.9, interpolate(t, [0, 1], [6.2, 3.2])];
      look = [0, 2.5, -11.5];
      fov = 62;
    } else if (frame < CUTS.khamzatStart) {
      // ==================== SCENE 3: CONOR MCGREGOR + GRANDMA ====================
      const s3Rel = frame - CUTS.mcgregorStart;
      if (s3Rel < 150) {
        // Walking peacefully with Grandma while Conor struts up behind!
        const t = s3Rel / 150;
        pos = [interpolate(t, [0, 1], [-0.8, 1.8]), 3.5, interpolate(t, [0, 1], [3.6, 1.2])];
        look = [0.2, 2.25, interpolate(t, [0, 1], [-8.0, -4.6])];
        fov = 60;
      } else if (frame < CUTS.mcgregorSlapFrame + 42) {
        // SIDE-3/4 ANGLE SO YOU CLEARLY SEE FULL BODIES + CONOR SLAPPING GRANDMA'S ASS (LOW HIP LEVEL!)
        const slapShake =
          frame >= CUTS.mcgregorSlapFrame && frame < CUTS.mcgregorSlapFrame + 12
            ? Math.sin((frame - CUTS.mcgregorSlapFrame) * 3.2) * 0.2
            : 0;
        pos = [5.4 + slapShake, 3.0, -0.4];
        look = [0.65, 2.2, -4.7];
        fov = 58;
      } else if (frame < CUTS.mcgregorZoomStart) {
        // 1v1 Battle Angle for Rapid 3x Single HUSS! Punches vs Conor!
        const punchShake = COMBO_MCGREGOR.punches.some(
          (p) => frame >= p.startFrame + 2 && frame < p.startFrame + 9,
        )
          ? Math.sin(frame * 3.4) * 0.16
          : 0;
        pos = [0.35 + punchShake, 3.35 + punchShake * 0.4, 4.3];
        look = [0.5, 2.4, -4.4];
        fov = 60;
      } else if (frame < CUTS.mcgregorZoomEnd) {
        // DRAMATIC CLOSE-UP ZOOM ON CONOR MCGREGOR'S FACE (FULL GINGER BEARD, GORILLA TATTOO & HYSTERICAL LAUGH!)
        const zt = interpolate(frame, [CUTS.mcgregorZoomStart, CUTS.mcgregorZoomStart + 18], [0, 1], {
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        });
        pos = [
          interpolate(zt, [0, 1], [0.9, 1.55]),
          interpolate(zt, [0, 1], [3.5, 3.72]),
          interpolate(zt, [0, 1], [2.6, 0.75]),
        ];
        look = [1.75, 3.55, -4.4];
        fov = interpolate(zt, [0, 1], [54, 45]);
      } else {
        // Pull back -> Grounded 3-Hit MMA Beatdown -> Mascot Knocked Out Cold in Front of Grandma!
        const b1 = frame - CUTS.mcgregorBeat1;
        const b2 = frame - CUTS.mcgregorBeat2;
        const ko = frame - CUTS.mcgregorKoFrame;
        const hitShake =
          (b1 >= 0 && b1 < 10) || (b2 >= 0 && b2 < 10) || (ko >= 0 && ko < 18)
            ? Math.sin(frame * 3.4) * 0.3
            : 0;
        pos = [0.2 + hitShake, 3.9 + hitShake * 0.4, 4.9];
        look = [0.2, 2.15, -4.4];
        fov = 61;
      }
    } else {
      // ==================== SCENE 4: ALONE -> KHAMZAT CHIMAEV CHASE ====================
      if (frame < CUTS.khamzatRevealFrame) {
        const t = (frame - CUTS.khamzatStart) / (CUTS.khamzatRevealFrame - CUTS.khamzatStart);
        pos = [Math.sin(t * Math.PI) * 1.2, 3.4, interpolate(t, [0, 1], [5.8, 3.2])];
        look = [0, 2.35, -4.8];
        fov = 58;
      } else if (frame < CUTS.khamzatRunStart) {
        const inFreeze = frame >= CUTS.khamzatFreezeFrame;
        const t = interpolate(frame, [CUTS.khamzatRevealFrame, CUTS.khamzatFreezeFrame], [0, 1], {
          extrapolateRight: 'clamp',
        });
        pos = [interpolate(t, [0, 1], [-2.2, -1.9]), 3.2, interpolate(t, [0, 1], [2.2, 1.0])];
        look = [0.35, 2.45, inFreeze ? -8.5 : -7.6];
        fov = inFreeze ? 50 : 56;
      } else {
        const runRel = frame - CUTS.khamzatRunStart;
        const t = runRel / (CUTS.total - CUTS.khamzatRunStart);
        const mascotZ = interpolate(t, [0, 1], [-3.2, 13.5]);
        pos = [-1.5 + Math.sin(runRel * 0.14) * 0.45, 3.75, mascotZ + 8.6];
        look = [0.1, 2.35, mascotZ - 2.4];
        fov = 62;
      }
    }

    cam.position.set(pos[0], pos[1], pos[2]);
    cam.fov = fov;
    cam.updateProjectionMatrix();
    cam.lookAt(look[0], look[1], look[2]);
  }, [camera, frame]);

  return null;
};

// ==================== MAIN 3D WORLD ====================

const FighterTownWorld3D: React.FC = () => {
  const frame = useCurrentFrame();
  const mouthAny = getMouthOpen(frame);
  const mouthMascot = getMouthOpen(frame, 'mascot');

  const inScene1 = frame < CUTS.townIntroStart;
  const inScene2 = frame >= CUTS.townIntroStart && frame < CUTS.mcgregorStart;
  const inScene3 = frame >= CUTS.mcgregorStart && frame < CUTS.khamzatStart;
  const inScene4 = frame >= CUTS.khamzatStart;

  const getActiveHussPunch = (combo: TriplePunchCombo) => {
    for (const p of combo.punches) {
      if (frame >= p.startFrame && frame <= p.endFrame) {
        return {index: p.punchIndex, elapsed: frame - p.startFrame};
      }
    }
    return null;
  };

  // ==================== SCENE 1: MIKE TYSON ====================
  const tysonPunch = getActiveHussPunch(COMBO_TYSON);
  const s1WalkT = interpolate(frame, [0, 178], [0, 1], {extrapolateRight: 'clamp'});
  const s1TysonApproachT = interpolate(frame, [45, 180], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s1TysonShiftToDuel = interpolate(frame, [215, 255], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });
  const s1SnapT = interpolate(frame, [212, 276], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const s1MascotKoAlpha = interpolate(frame, [CUTS.tysonKoFrame, CUTS.tysonKoFrame + 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.bounce),
  });
  const s1CarryT = interpolate(frame, [CUTS.tysonCarryStart, CUTS.townIntroStart], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const s1MascotX =
    frame < 212
      ? -1.25
      : frame < CUTS.tysonKoFrame
        ? interpolate(s1SnapT, [0, 1], [-1.25, -0.45]) +
          (tysonPunch ? Math.sin((Math.min(18, tysonPunch.elapsed) / 18) * Math.PI) * 0.32 : 0)
        : interpolate(s1MascotKoAlpha, [0, 1], [-0.45, -1.05]);
  const s1MascotZ =
    frame < 178
      ? interpolate(s1WalkT, [0, 1], [-9.2, -4.4])
      : frame < CUTS.tysonKoFrame
        ? -4.4
        : interpolate(s1MascotKoAlpha, [0, 1], [-4.4, -3.5]);

  // Girlfriend walks at x = 0.55 facing +Z (backside faces -Z!) -> after low ass slap, steps back to z = -6.8!
  const s1GirlStepBack = interpolate(frame, [CUTS.tysonSlapFrame + 22, CUTS.tysonComboStart - 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const s1GirlX = interpolate(s1GirlStepBack, [0, 1], [0.55, 0.85]);
  const s1GirlZ = interpolate(s1GirlStepBack, [0, 1], [s1MascotZ, -6.8]);
  const s1GirlJump =
    frame >= CUTS.tysonSlapFrame && frame <= CUTS.tysonSlapFrame + 20
      ? Math.sin(((frame - CUTS.tysonSlapFrame) / 20) * Math.PI) * 0.45
      : 0;
  const s1GirlCarried = frame >= CUTS.tysonCarryStart;

  // Mike Tyson approaches RIGHT BEHIND Girlfriend's hip (x = 1.4, z = -5.75) for authentic low ass slap,
  // then steps smoothly into x = 1.85, z = -4.4 for 1v1 Triple-HUSS -> Close-Up Smile Zoom -> 1-Hit KO -> Carry!
  const s1TysonX =
    frame < 180
      ? interpolate(s1TysonApproachT, [0, 1], [2.6, 1.35])
      : frame < CUTS.tysonCarryStart
        ? interpolate(s1TysonShiftToDuel, [0, 1], [1.35, 1.85])
        : interpolate(s1CarryT, [0, 1], [1.85, 2.35]);
  const s1TysonZ =
    frame < 180
      ? interpolate(s1TysonApproachT, [0, 1], [-13.5, -5.75])
      : frame < CUTS.tysonCarryStart
        ? interpolate(s1TysonShiftToDuel, [0, 1], [-5.75, -4.4])
        : interpolate(s1CarryT, [0, 1], [-4.4, -14.8]);
  const s1TysonYaw =
    frame < 215
      ? -0.35 // Facing +Z slightly left right behind Girlfriend's backside!
      : frame < CUTS.tysonZoomStart
        ? -Math.PI / 2 // Facing Mascot during Triple HUSS punches!
        : frame < CUTS.tysonZoomEnd
          ? -0.22 // Turns toward camera during Close-Up Zoom so FULL tribal tattoo & cold smile fill screen!
          : frame < CUTS.tysonCarryStart
            ? -Math.PI / 2 // Faces Mascot for 1-Hit KO!
            : Math.PI; // Walks away carrying Girlfriend!

  const s1TysonPose: PoseName =
    frame < 180
      ? 'walk'
      : frame >= CUTS.tysonSlapFrame - 4 && frame < CUTS.tysonSlapFrame + 24
        ? 'lowAssSlap'
        : frame < CUTS.tysonZoomEnd
          ? 'smugFold'
          : frame < CUTS.tysonKoFrame
            ? 'heavyPunchWindup'
            : frame < CUTS.tysonKoFrame + 26
              ? 'heavyBackhandSlap'
              : frame < CUTS.tysonCarryStart
                ? 'walk'
                : 'bridalCarryWalk';

  const s1TysonMood =
    frame < CUTS.tysonZoomStart + 16
      ? 'neutral'
      : frame < CUTS.tysonZoomEnd
        ? 'happy' // Cold terrifying big grin on close-up zoom!
        : 'smug';

  const s1MascotPose: PoseName =
    frame < 178
      ? 'walk'
      : frame < 212
        ? 'shocked'
        : frame < CUTS.tysonComboStart
          ? 'run'
          : tysonPunch
            ? tysonPunch.index % 2 === 0
              ? 'rapidPunchLeft'
              : 'rapidPunchRight'
            : frame < CUTS.tysonZoomEnd
              ? 'shocked'
              : frame < CUTS.tysonKoFrame
                ? 'cower'
                : 'shocked';

  // ==================== SCENE 3: CONOR MCGREGOR + GRANDMA ====================
  const mcgregorPunch = getActiveHussPunch(COMBO_MCGREGOR);
  const s3Rel = Math.max(0, frame - CUTS.mcgregorStart);
  const s3WalkT = interpolate(s3Rel, [0, 190], [0, 1], {extrapolateRight: 'clamp'});
  const s3ConorApproachT = interpolate(s3Rel, [25, 192], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s3ConorShiftToDuel = interpolate(frame, [CUTS.mcgregorSlapFrame + 24, CUTS.mcgregorComboStart - 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });
  const s3SnapT = interpolate(frame, [CUTS.mcgregorSlapFrame + 22, CUTS.mcgregorComboStart - 4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const s3MascotKoAlpha = interpolate(frame, [CUTS.mcgregorKoFrame, CUTS.mcgregorKoFrame + 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.bounce),
  });

  const s3Beat1 = frame - CUTS.mcgregorBeat1;
  const s3Beat2 = frame - CUTS.mcgregorBeat2;
  const s3BeatKo = frame - CUTS.mcgregorKoFrame;

  const s3MascotX =
    frame < CUTS.mcgregorSlapFrame + 22
      ? -1.25
      : frame < CUTS.mcgregorKoFrame
        ? interpolate(s3SnapT, [0, 1], [-1.25, -0.45]) +
          (mcgregorPunch ? Math.sin((Math.min(18, mcgregorPunch.elapsed) / 18) * Math.PI) * 0.32 : 0) -
          (s3Beat1 >= 0 && s3Beat1 < 20 ? 0.28 : 0) -
          (s3Beat2 >= 0 && s3Beat2 < 20 ? 0.28 : 0)
        : interpolate(s3MascotKoAlpha, [0, 1], [-0.45, -1.45]);
  const s3MascotZ = s3Rel < 190 ? interpolate(s3WalkT, [0, 1], [-9.2, -4.4]) : -4.4;

  // Grandma walks at x = 0.55 facing +Z -> after low ass slap, steps back to left-back watching horrified!
  const s3GrandmaStep = interpolate(frame, [CUTS.mcgregorSlapFrame + 22, CUTS.mcgregorComboStart - 4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const s3GrandmaX = interpolate(s3GrandmaStep, [0, 1], [0.55, -2.2]);
  const s3GrandmaZ = interpolate(s3GrandmaStep, [0, 1], [s3MascotZ, -6.2]);
  const s3GrandmaJump =
    frame >= CUTS.mcgregorSlapFrame && frame <= CUTS.mcgregorSlapFrame + 20
      ? Math.sin(((frame - CUTS.mcgregorSlapFrame) / 20) * Math.PI) * 0.45
      : 0;

  // Conor struts up RIGHT BEHIND Grandma's hip (x = 1.35, z = -5.75) -> low ass slap -> 1v1 duel -> Close-Up Smile/Laugh Zoom -> MMA KO!
  const s3ConorX =
    s3Rel < 192
      ? interpolate(s3ConorApproachT, [0, 1], [2.8, 1.35])
      : interpolate(s3ConorShiftToDuel, [0, 1], [1.35, 1.8]);
  const s3ConorZ =
    s3Rel < 192
      ? interpolate(s3ConorApproachT, [0, 1], [-14.0, -5.75])
      : interpolate(s3ConorShiftToDuel, [0, 1], [-5.75, -4.4]);
  const s3ConorYaw =
    frame < CUTS.mcgregorSlapFrame + 24
      ? -0.35
      : frame < CUTS.mcgregorZoomStart
        ? -Math.PI / 2
        : frame < CUTS.mcgregorZoomEnd
          ? -0.25 // Turns straight toward camera during Close-Up Smile/Laugh Zoom!
          : -Math.PI / 2;

  const s3ConorPose: PoseName =
    s3Rel < 192
      ? 'mcgregorStrut'
      : frame >= CUTS.mcgregorSlapFrame - 4 && frame < CUTS.mcgregorSlapFrame + 24
        ? 'lowAssSlap'
        : frame < CUTS.mcgregorZoomStart + 26
          ? 'smugFold'
          : frame < CUTS.mcgregorZoomEnd
            ? 'laughPoint'
            : frame < CUTS.mcgregorBeat1
              ? 'heavyPunchWindup'
              : s3Beat1 >= 0 && s3Beat1 < 22
                ? 'rapidPunchLeft'
                : s3Beat2 >= 0 && s3Beat2 < 22
                  ? 'rapidPunchRight'
                  : s3BeatKo >= 0 && s3BeatKo < 26
                    ? 'heavyBackhandSlap'
                    : 'mcgregorStrut';

  const s3ConorMood =
    frame < CUTS.mcgregorZoomStart + 10
      ? 'smug'
      : frame < CUTS.mcgregorZoomStart + 32
        ? 'happy' // Cold cocky grin on zoom-in!
        : frame < CUTS.mcgregorZoomEnd
          ? 'laugh' // Bursts into hysterical laughter!
          : 'angry';

  const s3MascotPose: PoseName =
    s3Rel < 190
      ? 'walk'
      : frame < CUTS.mcgregorSlapFrame + 22
        ? 'shocked'
        : frame < CUTS.mcgregorComboStart
          ? 'run'
          : mcgregorPunch
            ? mcgregorPunch.index % 2 === 0
              ? 'rapidPunchLeft'
              : 'rapidPunchRight'
            : frame < CUTS.mcgregorBeat1
              ? 'shocked'
              : frame < CUTS.mcgregorKoFrame
                ? 'hitStaggerGrounded'
                : 'shocked';

  // ==================== SCENE 4: ALONE + KHAMZAT CHIMAEV SPRINT-AWAY ====================
  const s4Rel = Math.max(0, frame - CUTS.khamzatStart);
  const s4WalkAloneT = interpolate(frame, [CUTS.khamzatStart, CUTS.khamzatRevealFrame], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s4RunT = interpolate(frame, [CUTS.khamzatRunStart, CUTS.total], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const s4MascotZ =
    frame < CUTS.khamzatRevealFrame
      ? interpolate(s4WalkAloneT, [0, 1], [1.2, -3.2])
      : frame < CUTS.khamzatRunStart
        ? -3.2
        : interpolate(s4RunT, [0, 1], [-3.2, 13.5]);
  const s4KhamzatZ =
    frame < CUTS.khamzatRunStart
      ? interpolate(frame, [CUTS.khamzatRevealFrame, CUTS.khamzatFreezeFrame], [-13.5, -10.5], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : interpolate(s4RunT, [0, 1], [-10.5, 8.8]);

  return (
    <>
      <FighterTownCameraRig />
      <ArtisticCinemaLightingV13 preset="goldenDay" exposure={1.06} />
      <ArtisticSkyDomeV13 mood="goldenDay" />
      <LivingSuburbanTownV14 />
      <FighterTownBanner3D position={[0, 0, -22]} />

      {/* ==================== SCENE 1: MIKE TYSON ==================== */}
      {inScene1 && (
        <>
          <GroundedShadow position={[s1MascotX, 0, s1MascotZ]} radius={1.1} />
          <group
            position={[s1MascotX, 0.56 * s1MascotKoAlpha, s1MascotZ]}
            rotation={[0, frame < 178 ? 0 : Math.PI / 2, 0]}
          >
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[0, 0, 0]}
              rotation={[-1.32 * s1MascotKoAlpha, 0, 0]}
              pose={s1MascotPose}
              autoGaitSpeed={frame < 178 ? 4.0 : frame >= 212 && frame < CUTS.tysonComboStart ? 7.6 : 0}
              mood={
                frame < CUTS.tysonSlapFrame
                  ? 'happy'
                  : frame < CUTS.tysonZoomStart
                    ? 'angry'
                    : 'shocked'
              }
              mouthOpen={mouthMascot || mouthAny}
              smoothPhysics
            />
          </group>
          {frame >= CUTS.tysonKoFrame + 10 && (
            <DizzyKoStars3D position={[s1MascotX - 1.35, 1.55, s1MascotZ]} frame={frame} />
          )}

          {/* Mike Tyson */}
          <GroundedShadow position={[s1TysonX, 0, s1TysonZ]} radius={1.2} />
          <ModernRobloxCharacter
            {...MIKE_TYSON_PROPS}
            position={[s1TysonX, 0, s1TysonZ]}
            rotation={[0, s1TysonYaw, 0]}
            pose={s1TysonPose}
            autoGaitSpeed={frame < 180 ? 4.8 : frame >= CUTS.tysonCarryStart ? 4.4 : 0}
            mood={s1TysonMood}
            scale={1.12}
            smoothPhysics
          />

          {/* Girlfriend */}
          {!s1GirlCarried ? (
            <>
              <GroundedShadow position={[s1GirlX, 0, s1GirlZ]} radius={0.95} />
              <ModernRobloxCharacter
                {...GIRLFRIEND_PROPS}
                position={[s1GirlX, s1GirlJump, s1GirlZ]}
                rotation={[0, frame < CUTS.tysonSlapFrame ? 0 : 0.4, 0]}
                pose={frame < 178 ? 'walk' : 'shocked'}
                autoGaitSpeed={frame < 178 ? 4.0 : 0}
                mood={frame < CUTS.tysonSlapFrame ? 'happy' : 'shocked'}
                smoothPhysics
              />
            </>
          ) : (
            <group position={[s1TysonX, 2.38, s1TysonZ - 1.1]} rotation={[0, 0, Math.PI / 2]}>
              <ModernRobloxCharacter
                {...GIRLFRIEND_PROPS}
                position={[0, -1.65, 0]}
                rotation={[0, 0, 0]}
                pose="cradledCarried"
                mood="shocked"
                scale={0.92}
                smoothPhysics
              />
            </group>
          )}

          {/* Low Hip-Level Ass Slap `SMACK!` Spark */}
          {frame >= CUTS.tysonSlapFrame && (
            <ImpactBurst3D
              position={[0.75, 1.62, s1MascotZ - 0.55]}
              elapsed={frame - CUTS.tysonSlapFrame}
              scale={1.02}
              word="SMACK!"
              wordOffsetY={1.6}
            />
          )}

          {/* 3x Crisp Punches Synced 1:1 to the 3 Beats Inside Original Triple-HUSS! */}
          {COMBO_TYSON.punches.map((p) => {
            const el = frame - p.startFrame;
            if (el < 0 || el > 16) return null;
            const words = ['POW!', 'BAM!', 'WHACK!'] as const;
            return (
              <React.Fragment key={`tp_${p.punchIndex}`}>
                <ImpactBurst3D
                  position={[0.95, 2.55, -4.4]}
                  elapsed={el}
                  scale={1.05}
                  word={words[p.punchIndex]}
                />
                <GroundDustPuff3D position={[-0.45, 0, -4.4]} elapsed={el} />
              </React.Fragment>
            );
          })}

          {/* Mike Tyson ONE-HIT K.O.! */}
          {frame >= CUTS.tysonKoFrame && (
            <>
              <ImpactBurst3D
                position={[0.35, 2.6, -4.4]}
                elapsed={frame - CUTS.tysonKoFrame}
                scale={1.4}
                word="K.O.!"
              />
              <GroundDustPuff3D position={[-0.8, 0, -4.4]} elapsed={frame - CUTS.tysonKoFrame} />
            </>
          )}
        </>
      )}

      {/* ==================== SCENE 2: LIVELY FIGHTER TOWN WIDE INTRO ==================== */}
      {inScene2 && (
        <>
          <GroundedShadow position={[0, 0, -3.5]} radius={1.05} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, 0.25, -3.5]}
            rotation={[0, 0, 0]}
            pose="sit"
            mood="sad"
            headLookAtYaw={Math.sin(frame * 0.08) * 0.5}
            mouthOpen={mouthAny}
            smoothPhysics
          />
          <DizzyKoStars3D position={[0, 3.15, -3.5]} frame={frame} />

          {[
            {a: TOWN_FIGHTER_A, b: TOWN_FIGHTER_B, cx: -3.4, z: -9.5},
            {a: TOWN_FIGHTER_C, b: TOWN_FIGHTER_D, cx: 3.4, z: -10.5},
            {a: MIKE_TYSON_PROPS, b: CONOR_MCGREGOR_PROPS, cx: 0.0, z: -15.5},
          ].map((sp, i) => {
            const rel = (frame - CUTS.townIntroStart + i * 24) % 52;
            const sparkEl = rel >= 10 && rel < 26 ? rel - 10 : -1;
            return (
              <React.Fragment key={`sp_${i}`}>
                <GroundedShadow position={[sp.cx - 1.05, 0, sp.z]} radius={1.0} />
                <ModernRobloxCharacter
                  {...sp.a}
                  position={[sp.cx - 1.05, 0, sp.z]}
                  rotation={[0, Math.PI / 2, 0]}
                  pose="boxingCombo"
                  mood="angry"
                  phaseOffset={i * 0.4}
                  smoothPhysics
                />
                <GroundedShadow position={[sp.cx + 1.05, 0, sp.z]} radius={1.0} />
                <ModernRobloxCharacter
                  {...sp.b}
                  position={[sp.cx + 1.05, 0, sp.z]}
                  rotation={[0, -Math.PI / 2, 0]}
                  pose="shovePushFight"
                  mood="angry"
                  phaseOffset={i * 0.4 + 0.5}
                  smoothPhysics
                />
                {sparkEl >= 0 && (
                  <ImpactBurst3D
                    position={[sp.cx, 2.35, sp.z]}
                    elapsed={sparkEl}
                    scale={0.9}
                    word={i === 0 ? 'POW!' : i === 1 ? 'BAM!' : undefined}
                  />
                )}
              </React.Fragment>
            );
          })}
        </>
      )}

      {/* ==================== SCENE 3: CONOR MCGREGOR + GRANDMA ==================== */}
      {inScene3 && (
        <>
          <GroundedShadow position={[s3MascotX, 0, s3MascotZ]} radius={1.1} />
          <group
            position={[s3MascotX, 0.56 * s3MascotKoAlpha, s3MascotZ]}
            rotation={[0, s3Rel < 190 ? 0 : Math.PI / 2, 0]}
          >
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[0, 0, 0]}
              rotation={[-1.32 * s3MascotKoAlpha, 0, 0]}
              pose={s3MascotPose}
              autoGaitSpeed={
                s3Rel < 190
                  ? 4.0
                  : frame >= CUTS.mcgregorSlapFrame + 22 && frame < CUTS.mcgregorComboStart
                    ? 7.8
                    : 0
              }
              mood={
                frame < CUTS.mcgregorSlapFrame
                  ? 'happy'
                  : frame < CUTS.mcgregorZoomStart
                    ? 'angry'
                    : 'shocked'
              }
              mouthOpen={mouthMascot || mouthAny}
              smoothPhysics
            />
          </group>
          {frame >= CUTS.mcgregorKoFrame + 10 && (
            <DizzyKoStars3D position={[s3MascotX - 1.35, 1.55, s3MascotZ]} frame={frame} />
          )}

          {/* Grandma */}
          <GroundedShadow position={[s3GrandmaX, 0, s3GrandmaZ]} radius={0.95} />
          <ModernRobloxCharacter
            {...GRANDMA_PROPS}
            position={[s3GrandmaX, s3GrandmaJump, s3GrandmaZ]}
            rotation={[0, frame < CUTS.mcgregorSlapFrame ? 0 : 0.6, 0]}
            pose={s3Rel < 190 ? 'walk' : 'shocked'}
            autoGaitSpeed={s3Rel < 190 ? 4.0 : 0}
            mood={frame < CUTS.mcgregorSlapFrame ? 'happy' : 'shocked'}
            smoothPhysics
          />

          {/* Conor McGregor */}
          <GroundedShadow position={[s3ConorX, 0, s3ConorZ]} radius={1.15} />
          <ModernRobloxCharacter
            {...CONOR_MCGREGOR_PROPS}
            position={[s3ConorX, 0, s3ConorZ]}
            rotation={[0, s3ConorYaw, 0]}
            pose={s3ConorPose}
            autoGaitSpeed={0}
            mood={s3ConorMood}
            scale={1.06}
            smoothPhysics
          />

          {/* Low Hip-Level Ass Slap `SMACK!` on Grandma */}
          {frame >= CUTS.mcgregorSlapFrame && (
            <ImpactBurst3D
              position={[0.75, 1.62, s3MascotZ - 0.55]}
              elapsed={frame - CUTS.mcgregorSlapFrame}
              scale={1.02}
              word="SMACK!"
              wordOffsetY={1.6}
            />
          )}

          {/* 3x Crisp Punches Synced 1:1 to the 3 Beats Inside Original Triple-HUSS vs Conor! */}
          {COMBO_MCGREGOR.punches.map((p) => {
            const el = frame - p.startFrame;
            if (el < 0 || el > 16) return null;
            const words = ['POW!', 'BAM!', 'WHACK!'] as const;
            return (
              <React.Fragment key={`mp_${p.punchIndex}`}>
                <ImpactBurst3D
                  position={[0.9, 2.55, -4.4]}
                  elapsed={el}
                  scale={1.05}
                  word={words[p.punchIndex]}
                />
                <GroundDustPuff3D position={[-0.45, 0, -4.4]} elapsed={el} />
              </React.Fragment>
            );
          })}

          {/* Conor Laugh `HAHA!` Cleanly Above His Head During Close-Up Zoom! */}
          {frame >= CUTS.mcgregorZoomStart + 32 && frame < CUTS.mcgregorZoomEnd && (
            <ComicActionBurst3D
              position={[1.55, 5.05, -4.1]}
              elapsed={frame - (CUTS.mcgregorZoomStart + 32)}
              word="HAHA!"
              scale={0.68}
            />
          )}

          {/* Grounded MMA Beatdown VFX */}
          {s3Beat1 >= 0 && (
            <ImpactBurst3D position={[0.4, 2.45, -4.4]} elapsed={s3Beat1} scale={1.08} word="POW!" />
          )}
          {s3Beat2 >= 0 && (
            <ImpactBurst3D position={[0.4, 2.45, -4.4]} elapsed={s3Beat2} scale={1.12} word="BAM!" />
          )}
          {s3BeatKo >= 0 && (
            <>
              <ImpactBurst3D position={[0.3, 2.6, -4.4]} elapsed={s3BeatKo} scale={1.42} word="K.O.!" />
              <GroundDustPuff3D position={[-0.8, 0, -4.4]} elapsed={s3BeatKo} />
            </>
          )}
        </>
      )}

      {/* ==================== SCENE 4: ALONE -> KHAMZAT CHIMAEV CHASE ==================== */}
      {inScene4 && (
        <>
          <GroundedShadow position={[frame >= CUTS.khamzatRunStart ? -0.95 : -0.35, 0, s4MascotZ]} radius={1.1} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[frame >= CUTS.khamzatRunStart ? -0.95 : -0.35, 0, s4MascotZ]}
            rotation={[0, frame < CUTS.khamzatRunStart ? Math.PI : 0, 0]}
            pose={
              frame < CUTS.khamzatRevealFrame
                ? 'walk'
                : frame < CUTS.khamzatRunStart
                  ? 'shocked'
                  : 'run'
            }
            autoGaitSpeed={
              frame < CUTS.khamzatRevealFrame ? 3.8 : frame >= CUTS.khamzatRunStart ? 9.8 : 0
            }
            mood={frame < CUTS.khamzatRevealFrame ? 'neutral' : 'shocked'}
            headLookAtYaw={
              frame < CUTS.khamzatRevealFrame ? Math.sin(s4Rel * 0.12) * 0.55 : 0
            }
            mouthOpen={mouthMascot || mouthAny}
            smoothPhysics
          />
          {frame >= CUTS.khamzatRunStart && (
            <GroundDustPuff3D
              position={[-0.95, 0, s4MascotZ - 0.8]}
              elapsed={(frame - CUTS.khamzatRunStart) % 18}
            />
          )}

          <GroundedShadow position={[frame >= CUTS.khamzatRunStart ? 1.15 : 0.65, 0, s4KhamzatZ]} radius={1.18} />
          <ModernRobloxCharacter
            {...KHAMZAT_CHIMAEV_PROPS}
            position={[frame >= CUTS.khamzatRunStart ? 1.15 : 0.65, 0, s4KhamzatZ]}
            rotation={[0, 0, 0]}
            pose={
              frame < CUTS.khamzatFreezeFrame
                ? 'walk'
                : frame < CUTS.khamzatRunStart
                  ? 'dramaticPoint'
                  : 'run'
            }
            autoGaitSpeed={
              frame < CUTS.khamzatFreezeFrame ? 3.6 : frame >= CUTS.khamzatRunStart ? 9.4 : 0
            }
            mood="angry"
            scale={1.12}
            smoothPhysics
          />
        </>
      )}
    </>
  );
};

// ==================== MAIN COMPOSITION ====================

export const InThisTownEveryoneFighter: React.FC = () => {
  const frame = useCurrentFrame();

  const combatSfxCues = useMemo(() => {
    const PUNCH = 'audio/fighter_town_v17/sfx_punch_heavy.wav';
    const SLAP = 'audio/fighter_town_v17/sfx_slap_smack.wav';
    const WHOOSH = 'audio/fighter_town_v17/sfx_whoosh_swing.wav';
    const KO = 'audio/fighter_town_v17/sfx_double_kick_ko.wav';

    return [
      // Scene 1: Tyson Low Ass Slap -> 3x Crisp Single HUSS Punches -> Close-Up Smile VineBoom/Ding -> 1-Hit KO!
      {from: CUTS.tysonSlapFrame - 4, dur: 16, src: WHOOSH, vol: 0.56},
      {from: CUTS.tysonSlapFrame, dur: 20, src: SLAP, vol: 0.78},
      {from: COMBO_TYSON.punches[0].startFrame, dur: 18, src: PUNCH, vol: 0.74},
      {from: COMBO_TYSON.punches[1].startFrame, dur: 18, src: PUNCH, vol: 0.76},
      {from: COMBO_TYSON.punches[2].startFrame, dur: 18, src: SLAP, vol: 0.74},
      {from: CUTS.tysonZoomStart + 14, dur: 32, src: SFX_FILES.v11VineBoom.src, vol: 0.68},
      {from: CUTS.tysonZoomStart + 20, dur: 28, src: SFX_FILES.winkDing.src, vol: 0.66},
      {from: CUTS.tysonKoFrame - 4, dur: 16, src: WHOOSH, vol: 0.62},
      {from: CUTS.tysonKoFrame, dur: 34, src: KO, vol: 0.84},
      {from: CUTS.tysonKoFrame + 1, dur: 28, src: SFX_FILES.v11CartoonBonk.src, vol: 0.7},

      // Scene 2: Background Fighter Town Sparring
      {from: CUTS.townIntroStart + 24, dur: 20, src: PUNCH, vol: 0.48},
      {from: CUTS.townIntroStart + 76, dur: 20, src: SLAP, vol: 0.46},
      {from: CUTS.townIntroStart + 128, dur: 20, src: PUNCH, vol: 0.48},

      // Scene 3: Conor Low Ass Slap -> 3x Crisp Single HUSS Punches -> Close-Up Smile/Laugh -> 3-Hit MMA Beatdown KO!
      {from: CUTS.mcgregorSlapFrame - 4, dur: 16, src: WHOOSH, vol: 0.56},
      {from: CUTS.mcgregorSlapFrame, dur: 20, src: SLAP, vol: 0.78},
      {from: COMBO_MCGREGOR.punches[0].startFrame, dur: 18, src: PUNCH, vol: 0.74},
      {from: COMBO_MCGREGOR.punches[1].startFrame, dur: 18, src: PUNCH, vol: 0.76},
      {from: COMBO_MCGREGOR.punches[2].startFrame, dur: 18, src: SLAP, vol: 0.74},
      {from: CUTS.mcgregorZoomStart + 12, dur: 28, src: SFX_FILES.winkDing.src, vol: 0.64},
      {from: CUTS.mcgregorZoomStart + 30, dur: 46, src: SFX_FILES.laughDeep.src, vol: 0.72},
      {from: CUTS.mcgregorBeat1, dur: 20, src: PUNCH, vol: 0.74},
      {from: CUTS.mcgregorBeat2, dur: 20, src: PUNCH, vol: 0.76},
      {from: CUTS.mcgregorKoFrame, dur: 34, src: KO, vol: 0.84},
      {from: CUTS.mcgregorKoFrame + 1, dur: 28, src: SFX_FILES.v11CartoonBonk.src, vol: 0.7},

      // Scene 4: Khamzat Record-Scratch Freeze -> Sprint Away Whoosh!
      {from: CUTS.khamzatFreezeFrame, dur: 18, src: SFX_FILES.v11RecordScratch.src, vol: 0.76},
      {from: CUTS.khamzatRunStart, dur: 22, src: SFX_FILES.airplaneWhoosh.src, vol: 0.72},
    ];
  }, []);

  const impactFrames = useMemo(
    () => [
      CUTS.tysonSlapFrame,
      ...COMBO_TYSON.punches.map((p) => p.startFrame + 2),
      CUTS.tysonZoomStart + 14,
      CUTS.tysonKoFrame,
      CUTS.mcgregorSlapFrame,
      ...COMBO_MCGREGOR.punches.map((p) => p.startFrame + 2),
      CUTS.mcgregorBeat1,
      CUTS.mcgregorBeat2,
      CUTS.mcgregorKoFrame,
      CUTS.khamzatFreezeFrame,
      ...HUSS_EVENTS.filter((h) => !h.fast).map((h) => h.startFrame),
    ],
    [],
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#38bdf8'}}>
      <Audio src={staticFile('audio/fighter_town_v17/bgm_master.wav')} volume={1.0} />
      <Audio src={staticFile('audio/fighter_town_v17/vo_master.wav')} volume={1.0} />

      {combatSfxCues.map((cue, idx) => (
        <Sequence key={`fsfx_${idx}`} from={cue.from} durationInFrames={cue.dur}>
          <Audio src={staticFile(cue.src)} volume={cue.vol} />
        </Sequence>
      ))}

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 60, near: 0.03, far: 2500, position: [-0.8, 3.5, 3.6]}}
      >
        <FighterTownWorld3D />
      </ThreeCanvas>

      <CinemaLookOverlayV13 mood="goldenDay" />

      {frame >= CUTS.khamzatRunStart && (
        <MangaSpeedLines mode="radial" color="#ffffff" opacity={0.28} />
      )}

      <ViralCaptions lines={LINES} maxWordsPerChunk={2} bottom="24%" locale="en-US" />

      <ChromaticImpactOverlay impactFrames={impactFrames} durationFrames={5} />
    </AbsoluteFill>
  );
};
