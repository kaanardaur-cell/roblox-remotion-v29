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
import manifestJson from '../../public/audio/messi_vs_ronaldo_v16/manifest.json';
import voRmsJson from '../../public/audio/messi_vs_ronaldo_v16/vo_rms.json';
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
import {
  GiantGoldenRonaldoStatue3D,
  GiantGoldenWorldCupStatue3D,
  MessiBarberShopV16,
  MessiVsRonaldoStreetBanner3D,
  TownSoccerStadiumV16,
} from '../locations/TownMessiStadiumV16';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions, type ViralCaptionLine} from '../vfx/ViralCaptionEngine';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';

interface MvrManifestLine extends ViralCaptionLine {
  file: string;
  durationSec: number;
  frames60: number;
}

interface HussEvent {
  startFrame: number;
  endFrame: number;
  afterLine: string;
}

interface SiuuuEvent {
  startFrame: number;
  endFrame: number;
  label: string;
}

interface MvrManifest {
  fps: number;
  totalFrames: number;
  totalSec: number;
  phonkStartFrame: number;
  phonkEndFrame: number;
  siuuuEvents: SiuuuEvent[];
  lines: MvrManifestLine[];
  hussEvents: HussEvent[];
}

const MANIFEST = manifestJson as MvrManifest;
const VO_RMS = voRmsJson as Record<string, number[]>;
const LINES = MANIFEST.lines;
const HUSS_EVENTS = MANIFEST.hussEvents;
const SIUUU_EVENTS = MANIFEST.siuuuEvents;

export const IN_THIS_TOWN_MESSI_VS_RONALDO_DURATION = MANIFEST.totalFrames;

const byId = (id: string) => LINES.find((l) => l.id === id) ?? LINES[0];

const L01 = byId('vo_01');
const L03 = byId('vo_03');
const L04 = byId('vo_04');
const L05 = byId('vo_05');
const L06 = byId('vo_06');
const S_FIN = byId('siuuu_final');
const L07 = byId('vo_07');

const CUTS = {
  brawlStart: L01.endFrame + 3, // Frame 245 (right on HUSS #1!)
  barberStart: L03.startFrame, // Frame 547
  statuesStart: L04.startFrame, // Frame 923
  stadiumStart: L05.startFrame, // Frame 1405
  finaleStart: L06.startFrame, // Frame 1870
  siuuuStart: S_FIN.startFrame, // Frame 2165
  siuuuEnd: S_FIN.endFrame + 1, // Frame 2278
  ctaStart: L07.startFrame, // Frame 2287
  total: MANIFEST.totalFrames, // Frame 2513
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

/**
 * Engine V16.6 Grounded Back-and-Forth Combat Choreography Helper:
 * Keeps BOTH fighters 100% grounded on y = 0 (ZERO floating!) while trading clean,
 * readable back-and-forth attacks (step-in lunge -> opponent staggers back -> counter-attack!).
 */
function evalGroundedDuel(
  relFrame: number,
  seed: number,
  mAtkPose: PoseName,
  rAtkPose: PoseName,
): {
  mOffset: number;
  rOffset: number;
  mPose: PoseName;
  rPose: PoseName;
  hitSparkElapsed: number;
} {
  const period = 68;
  const f = (relFrame + seed * 23) % period;
  // First half (0..33): Messi attacks -> Ronaldo staggers back on frames 12..30
  // Second half (34..67): Ronaldo counter-attacks -> Messi staggers back on frames 46..64
  if (f < 34) {
    const lunge = f < 14 ? interpolate(f, [0, 14], [0, 0.28]) : interpolate(f, [14, 34], [0.28, 0]);
    const recoil =
      f >= 11 && f < 30 ? Math.sin(((f - 11) / 19) * Math.PI) * 0.24 : 0;
    return {
      mOffset: lunge,
      rOffset: recoil,
      mPose: mAtkPose,
      rPose: f >= 11 && f < 28 ? 'hitStaggerGrounded' : rAtkPose,
      hitSparkElapsed: f >= 11 && f < 26 ? f - 11 : -1,
    };
  }
  const f2 = f - 34;
  const lunge =
    f2 < 14 ? interpolate(f2, [0, 14], [0, -0.28]) : interpolate(f2, [14, 34], [-0.28, 0]);
  const recoil =
    f2 >= 11 && f2 < 30 ? -Math.sin(((f2 - 11) / 19) * Math.PI) * 0.24 : 0;
  return {
    mOffset: recoil,
    rOffset: lunge,
    mPose: f2 >= 11 && f2 < 28 ? 'hitStaggerGrounded' : mAtkPose,
    rPose: rAtkPose,
    hitSparkElapsed: f2 >= 11 && f2 < 26 ? f2 - 11 : -1,
  };
}

// ==================== CUSTOM FOOTBALL & RIVALRY 3D PROPS ====================

const BallonDorProp3D: React.FC = () => (
  <group position={[0, 0.04, 0.04]}>
    <mesh position={[0, -0.14, 0]} castShadow>
      <cylinderGeometry args={[0.16, 0.2, 0.22, 10]} />
      <meshStandardMaterial color="#1e293b" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.14, 0]} castShadow>
      <sphereGeometry args={[0.24, 14, 12]} />
      <meshStandardMaterial color="#facc15" metalness={0.92} roughness={0.14} />
    </mesh>
  </group>
);

const MiniWorldCupProp3D: React.FC = () => (
  <group position={[0, 0.06, 0.04]}>
    <mesh position={[0, -0.16, 0]}>
      <cylinderGeometry args={[0.12, 0.15, 0.14, 10]} />
      <meshStandardMaterial color="#15803d" roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.06, 0]} castShadow>
      <cylinderGeometry args={[0.11, 0.08, 0.36, 12]} />
      <meshStandardMaterial color="#facc15" metalness={0.92} roughness={0.15} />
    </mesh>
    <mesh position={[0, 0.3, 0]} castShadow>
      <sphereGeometry args={[0.16, 12, 10]} />
      <meshStandardMaterial color="#facc15" metalness={0.92} roughness={0.14} />
    </mesh>
  </group>
);

const SoccerBallProp3D: React.FC = () => (
  <group position={[0, 0.02, 0.04]}>
    <mesh castShadow>
      <sphereGeometry args={[0.26, 14, 12]} />
      <meshStandardMaterial color="#ffffff" roughness={0.42} />
    </mesh>
    {[
      [0, 0.24, 0],
      [0, -0.24, 0],
      [0.22, 0.04, 0.08],
      [-0.22, 0.04, 0.08],
      [0, 0.05, 0.24],
      [0, 0.05, -0.24],
    ].map(([px, py, pz], i) => (
      <mesh key={i} position={[px, py, pz]}>
        <sphereGeometry args={[0.085, 8, 6]} />
        <meshStandardMaterial color="#0f172a" roughness={0.55} />
      </mesh>
    ))}
  </group>
);

const ArgentinaFlagProp3D: React.FC = () => (
  <group position={[0, 0.16, 0.06]} rotation={[0.12, 0, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.032, 0.032, 1.35, 8]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.4} />
    </mesh>
    <mesh position={[0.42, 0.44, 0]}>
      <boxGeometry args={[0.84, 0.18, 0.03]} />
      <meshStandardMaterial color="#38bdf8" roughness={0.5} />
    </mesh>
    <mesh position={[0.42, 0.26, 0]}>
      <boxGeometry args={[0.84, 0.18, 0.03]} />
      <meshStandardMaterial color="#ffffff" roughness={0.5} />
    </mesh>
    <mesh position={[0.42, 0.08, 0]}>
      <boxGeometry args={[0.84, 0.18, 0.03]} />
      <meshStandardMaterial color="#38bdf8" roughness={0.5} />
    </mesh>
    <mesh position={[0.42, 0.26, 0.022]}>
      <sphereGeometry args={[0.06, 8, 8]} />
      <meshStandardMaterial color="#facc15" roughness={0.3} />
    </mesh>
  </group>
);

const PortugalFlagProp3D: React.FC = () => (
  <group position={[0, 0.16, 0.06]} rotation={[0.12, 0, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.032, 0.032, 1.35, 8]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.4} />
    </mesh>
    <mesh position={[0.18, 0.26, 0]}>
      <boxGeometry args={[0.34, 0.54, 0.03]} />
      <meshStandardMaterial color="#15803d" roughness={0.5} />
    </mesh>
    <mesh position={[0.6, 0.26, 0]}>
      <boxGeometry args={[0.5, 0.54, 0.03]} />
      <meshStandardMaterial color="#dc2626" roughness={0.5} />
    </mesh>
    <mesh position={[0.35, 0.26, 0.024]}>
      <sphereGeometry args={[0.09, 10, 8]} />
      <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
    </mesh>
  </group>
);

const GiantRedCardProp3D: React.FC<{tilt?: number}> = ({tilt = 0.55}) => (
  <group position={[0, 0.18, 0.06]} rotation={[0, tilt, 0]}>
    <mesh castShadow>
      <boxGeometry args={[0.62, 0.88, 0.06]} />
      <meshStandardMaterial
        color="#ef4444"
        emissive="#dc2626"
        emissiveIntensity={0.78}
        roughness={0.26}
      />
    </mesh>
  </group>
);

const ClippersProp3D: React.FC = () => (
  <group position={[0, 0.04, 0.06]}>
    <mesh castShadow>
      <boxGeometry args={[0.18, 0.42, 0.14]} />
      <meshStandardMaterial color="#dc2626" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.24, 0]}>
      <boxGeometry args={[0.2, 0.08, 0.06]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
    </mesh>
  </group>
);

const comicTexCache = new Map<string, THREE.CanvasTexture>();

function getComicWordTexture(word: string, bgMain: string, bgEdge: string): THREE.CanvasTexture {
  const key = `${word}_${bgMain}_${bgEdge}`;
  const cached = comicTexCache.get(key);
  if (cached) return cached;

  const W = 512;
  const H = 320;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, W, H);

  // Jagged Comic-Book Starburst Polygon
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

  // Bold Comic Action Text ("POW!", "BAM!", "WHACK!", "BONK!", "SMACK!", "K.O.!")
  ctx.save();
  ctx.translate(cx, cy + 4);
  ctx.rotate(-0.07);
  ctx.font = '900 104px "Arial Black", Impact, sans-serif';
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
  comicTexCache.set(key, tex);
  return tex;
}

/** 3D Comic-Book Action Starburst ("POW!", "BAM!", "WHACK!", "BONK!", "K.O.!") Floating Cleanly Above Punches */
const ComicActionBurst3D: React.FC<{
  position: [number, number, number];
  elapsed: number;
  word: 'POW!' | 'BAM!' | 'WHACK!' | 'BONK!' | 'SMACK!' | 'K.O.!';
  scale?: number;
}> = ({position, elapsed, word, scale = 1.0}) => {
  const tex = useMemo(() => {
    const palette: Record<string, [string, string]> = {
      'POW!': ['#fef08a', '#ef4444'],
      'BAM!': ['#fde047', '#f97316'],
      'WHACK!': ['#bae6fd', '#0284c7'],
      'BONK!': ['#fef08a', '#dc2626'],
      'SMACK!': ['#fbcfe8', '#e11d48'],
      'K.O.!': ['#fef08a', '#b91c1c'],
    };
    const [c1, c2] = palette[word] ?? ['#fef08a', '#ef4444'];
    return getComicWordTexture(word, c1, c2);
  }, [word]);

  if (elapsed < 0 || elapsed > 24) return null;
  const pop = interpolate(elapsed, [0, 7], [0.15, 1.0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(2.0)),
  });
  const fade = interpolate(elapsed, [16, 24], [1.0, 0.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const liftY = elapsed * 0.025;
  return (
    <group position={[position[0], position[1] + liftY, position[2]]} scale={pop * scale}>
      <mesh renderOrder={50}>
        <planeGeometry args={[2.35, 1.48]} />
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

/** Crisp Anime Impact Shockwave Ring + Slash Crescent + Sparks at Exact Fist/Trophy Contact! */
const BonkImpactBurst3D: React.FC<{
  position: [number, number, number];
  elapsed: number;
  scale?: number;
  word?: 'POW!' | 'BAM!' | 'WHACK!' | 'BONK!' | 'SMACK!' | 'K.O.!';
}> = ({position, elapsed, scale = 1.0, word}) => {
  if (elapsed < 0 || elapsed > 24) return null;
  const t = Math.min(1, elapsed / 20);
  const ringScale = interpolate(elapsed, [0, 14], [0.25, 1.95], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const ringOp = interpolate(elapsed, [0, 14], [0.95, 0], {extrapolateRight: 'clamp'});
  const flashOp = interpolate(elapsed, [0, 6], [0.95, 0], {extrapolateRight: 'clamp'});

  return (
    <group position={position}>
      {/* Expanding Impact Shockwave Ring + Flash Core */}
      <group scale={scale}>
        {ringOp > 0.02 && (
          <mesh scale={ringScale}>
            <ringGeometry args={[0.62, 0.92, 24]} />
            <meshBasicMaterial color="#fef08a" transparent opacity={ringOp} side={THREE.DoubleSide} />
          </mesh>
        )}
        {flashOp > 0.02 && (
          <mesh scale={0.55 + t * 0.5}>
            <sphereGeometry args={[0.45, 10, 8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={flashOp} />
          </mesh>
        )}
        {/* Sharp Radial Action Sparks */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const ang = (i * Math.PI * 2) / 6 + elapsed * 0.22;
          const r = 0.3 + t * 1.95;
          const sc = 0.26 * (1 - t * 0.72);
          return (
            <mesh
              key={i}
              position={[Math.cos(ang) * r, Math.sin(ang) * r * 0.85, Math.sin(ang * 2) * 0.22]}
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

      {/* Optional Crisp Comic-Book Word Pop Cleanly Above Fighters' Heads (ZERO Hair Clipping!) */}
      {word && (
        <ComicActionBurst3D
          position={[0, 2.22 * scale, 1.1]}
          elapsed={elapsed}
          word={word}
          scale={scale * 0.92}
        />
      )}
    </group>
  );
};

/** Subtle Grounded Shoe-Slide Dust Puffs at y = 0.14 When Fighters Lunge or Stagger! */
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
          position={[ox * (0.6 + t * 1.4), t * 0.38, (i - 1) * 0.18]}
          scale={0.28 * (1 - t * 0.55)}
        >
          <dodecahedronGeometry args={[1.0, 0]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.95} transparent opacity={0.62 * (1 - t)} />
        </mesh>
      ))}
    </group>
  );
};

const SiuuuShockwave3D: React.FC<{position: [number, number, number]; elapsed: number}> = ({
  position,
  elapsed,
}) => {
  if (elapsed < 0 || elapsed > 42) return null;
  const sc = interpolate(elapsed, [0, 38], [0.5, 10.2], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const op = interpolate(elapsed, [0, 38], [0.95, 0], {extrapolateRight: 'clamp'});
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={sc}>
        <ringGeometry args={[0.78, 1.0, 32]} />
        <meshBasicMaterial color="#facc15" transparent opacity={op} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} scale={sc * 0.72}>
        <ringGeometry args={[0.8, 1.0, 32]} />
        <meshBasicMaterial color="#ef4444" transparent opacity={op} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// ==================== DIVERSE CAST: TEAM MESSI #10 VS TEAM RONALDO #7 ====================

const MESSI_GUY_A: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'messiJersey',
  headwear: 'shortQuiff',
  primaryColor: '#ffffff',
  secondaryColor: '#0f172a',
  accentColor: '#38bdf8',
  skinColor: '#F2CCA8',
};

const MESSI_GUY_B: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'messiJersey',
  headwear: 'backwardsCap',
  primaryColor: '#ffffff',
  secondaryColor: '#0f172a',
  accentColor: '#38bdf8',
  skinColor: '#5C3824',
};

const MESSI_GUY_C: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'messiJersey',
  headwear: 'headphonesQuiff',
  primaryColor: '#ffffff',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  skinColor: '#E5B48B',
};

const MESSI_GIRL_A: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'messiJersey',
  headwear: 'longWavyHair',
  hairColor: '#1f1612',
  feminineFace: true,
  primaryColor: '#ffffff',
  secondaryColor: '#0f172a',
  accentColor: '#38bdf8',
  skinColor: '#6E442C',
};

const MESSI_GIRL_B: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'messiJersey',
  headwear: 'highPonytail',
  hairColor: '#eab308',
  feminineFace: true,
  primaryColor: '#ffffff',
  secondaryColor: '#0f172a',
  accentColor: '#38bdf8',
  skinColor: '#F3C9A6',
};

const MESSI_GRANDMA: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'messiJersey',
  headwear: 'grandmaBun',
  feminineFace: true,
  primaryColor: '#ffffff',
  secondaryColor: '#0f172a',
  accentColor: '#38bdf8',
  skinColor: '#F3C9A6',
};

const RONALDO_GUY_A: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'ronaldoJersey',
  headwear: 'shortQuiff',
  primaryColor: '#dc2626',
  secondaryColor: '#15803d',
  accentColor: '#facc15',
  skinColor: '#E5B48B',
};

const RONALDO_GUY_B: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'ronaldoJersey',
  headwear: 'headphonesQuiff',
  primaryColor: '#dc2626',
  secondaryColor: '#15803d',
  accentColor: '#facc15',
  skinColor: '#5C3824',
};

const RONALDO_GUY_C: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'ronaldoJersey',
  headwear: 'backwardsCap',
  primaryColor: '#dc2626',
  secondaryColor: '#15803d',
  accentColor: '#facc15',
  skinColor: '#F2CCA8',
};

const RONALDO_GIRL_A: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'ronaldoJersey',
  headwear: 'longWavyHair',
  hairColor: '#1f1612',
  feminineFace: true,
  primaryColor: '#dc2626',
  secondaryColor: '#15803d',
  accentColor: '#facc15',
  skinColor: '#F3C9A6',
};

const RONALDO_GIRL_B: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'ronaldoJersey',
  headwear: 'highPonytail',
  hairColor: '#18181b',
  feminineFace: true,
  primaryColor: '#dc2626',
  secondaryColor: '#15803d',
  accentColor: '#facc15',
  skinColor: '#6E442C',
};

const RONALDO_GRANDMA: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'ronaldoJersey',
  headwear: 'grandmaBun',
  feminineFace: true,
  primaryColor: '#dc2626',
  secondaryColor: '#15803d',
  accentColor: '#facc15',
  skinColor: '#D8A47F',
};

const REFEREE_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'refereeKit',
  headwear: 'shortQuiff',
  primaryColor: '#ffffff',
  secondaryColor: '#0f172a',
  accentColor: '#ef4444',
  skinColor: '#5C3824',
};

// ==================== DYNAMIC CAMERA CONTROLLER ====================

const MessiVsRonaldoCameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();

  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    let pos: [number, number, number] = [0, 4.2, 5.8];
    let look: [number, number, number] = [0, 2.5, -8.5];
    let fov = 62;

    if (frame < CUTS.barberStart) {
      if (frame < CUTS.brawlStart) {
        // Scene 1A (0..245): Wide crisp symmetrical face-off! Mascot center + Messi #10 left + Ronaldo #7 right + banner!
        const t = frame / CUTS.brawlStart;
        pos = [
          Math.sin(t * Math.PI * 1.4) * 0.75,
          4.0 + t * 0.35,
          interpolate(t, [0, 1], [5.8, 4.7]),
        ];
        look = [0, 2.55, -8.5];
        fov = 62;
      } else {
        // Scene 1B (245..547): Crisp wide elevated boulevard view showing all 4 grounded 1v1 brawls cleanly!
        const bRel = frame - CUTS.brawlStart;
        const t = bRel / (CUTS.barberStart - CUTS.brawlStart);
        const crashShake =
          bRel >= 24 && bRel < 38 ? Math.sin((bRel - 24) * 3.0) * (1 - (bRel - 24) / 14) * 0.24 : 0;
        pos = [
          interpolate(t, [0, 1], [-1.6, 1.6]) + crashShake,
          5.3,
          interpolate(t, [0, 1], [3.8, 2.2]),
        ];
        look = [0, 2.15, -9.2];
        fov = 61;
      }
    } else if (frame < CUTS.statuesStart) {
      // Scene 2 (547..923): Wide elevated Barber Shop view — Mascot in chair + Ronaldo barber throw + bonked Messi fan + 6 grounded brawlers!
      const b = frame - CUTS.barberStart;
      const bonkShake =
        b >= 78 && b < 94 ? Math.sin((b - 78) * 3.2) * (1 - (b - 78) / 16) * 0.24 : 0;
      const t = b / (CUTS.statuesStart - CUTS.barberStart);
      pos = [
        interpolate(t, [0, 1], [-0.9, 0.9]) + bonkShake,
        interpolate(t, [0, 1], [5.5, 5.9]) + bonkShake * 0.5,
        interpolate(t, [0, 1], [6.4, 7.1]),
      ];
      look = [0, 1.95, -2.5];
      fov = 62;
    } else if (frame < CUTS.stadiumStart) {
      // Scene 3 (923..1405): Twin 50-Foot Statues (Messi left, Ronaldo right) + Grounded Grandma vs Grandma Fist & Flag Brawl!
      const st = frame - CUTS.statuesStart;
      const t = st / (CUTS.stadiumStart - CUTS.statuesStart);
      const gmHit = (st >= 145 && st < 155) || (st >= 245 && st < 255);
      const hitShake = gmHit ? Math.sin(st * 3.2) * 0.16 : 0;
      pos = [
        Math.sin(t * Math.PI * 1.4) * 1.5 + hitShake,
        interpolate(t, [0, 1], [4.6, 3.6]),
        interpolate(t, [0, 1], [9.8, 6.4]),
      ];
      look = [0, interpolate(t, [0, 1], [4.8, 3.2]), -9.5];
      fov = 64;
    } else if (frame < CUTS.finaleStart) {
      // Scene 4 (1405..1870): Sunlit Stadium WWE + Grounded Pitch Brawls + Referee Crisp Double-Dropkick!
      const rc = frame - CUTS.stadiumStart;
      const t = rc / (CUTS.finaleStart - CUTS.stadiumStart);
      const dkShake =
        rc >= 175 && rc < 194 ? Math.sin((rc - 175) * 3.2) * (1 - (rc - 175) / 19) * 0.34 : 0;
      pos = [
        interpolate(t, [0, 1], [1.9, -1.6]) + dkShake,
        interpolate(t, [0, 1], [4.2, 4.7]) + dkShake * 0.5,
        interpolate(t, [0, 1], [6.4, 5.8]),
      ];
      look = [0, 2.05, -3.9];
      fov = 61;
    } else if (frame < CUTS.siuuuEnd) {
      // Scene 5A+5B (1870..2278): Mascot front-center -> FULL UNCUT REAL "SIIIUUU!!" Jump-Spin!
      const inSiuuu = frame >= CUTS.siuuuStart;
      const sRel = frame - CUTS.siuuuStart;
      const landShake =
        sRel >= 44 && sRel < 58
          ? Math.sin((sRel - 44) * 3.0) * (1 - (sRel - 44) / 14) * 0.32
          : 0;
      const tPre = interpolate(frame, [CUTS.finaleStart, CUTS.siuuuStart], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      pos = [
        (inSiuuu ? 0 : interpolate(tPre, [0, 1], [1.4, 0])) + landShake,
        (inSiuuu ? 3.4 : 3.2) + landShake,
        -2.5 + (inSiuuu ? 8.6 : interpolate(tPre, [0, 1], [7.8, 5.8])),
      ];
      look = [0, inSiuuu ? 2.65 : 2.5, -2.5];
      fov = inSiuuu ? 58 : 53;
    } else {
      // Scene 5C (2278..2513): Smug Winking Mascot Front-Center + Wide Grounded Full-Town Brawl Behind Him!
      const t = (frame - CUTS.siuuuEnd) / (CUTS.total - CUTS.siuuuEnd);
      pos = [
        interpolate(t, [0, 1], [-0.55, 0.55]),
        3.65,
        interpolate(t, [0, 1], [5.8, 6.5]),
      ];
      look = [0, 2.55, -6.2];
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

const MessiVsRonaldoWorld3D: React.FC = () => {
  const frame = useCurrentFrame();
  const mouthAny = getMouthOpen(frame);
  const mouthMascot = getMouthOpen(frame, 'mascot');
  const subtleShimmer = 0.25 + 0.15 * Math.sin(frame * 0.08);

  const inScene1 = frame < CUTS.barberStart;
  const inFaceOff = frame < CUTS.brawlStart;
  const inBarber = frame >= CUTS.barberStart && frame < CUTS.statuesStart;
  const inStatues = frame >= CUTS.statuesStart && frame < CUTS.stadiumStart;
  const inStadium = frame >= CUTS.stadiumStart && frame < CUTS.finaleStart;
  const inFinale = frame >= CUTS.finaleStart;
  const inSiuuu = frame >= CUTS.siuuuStart && frame < CUTS.siuuuEnd;
  const inWinkOutro = frame >= CUTS.siuuuEnd;

  // Authentic CR7 "SIIIUUU!!" Jump + 180° Spin + Iconic Wide-Arm `siuuuLand` Pose!
  const evalSiuuuAnim = (localF: number) => {
    const jumpY =
      localF >= 10 && localF <= 44
        ? Math.sin(((localF - 10) / 34) * Math.PI) * 2.55
        : 0;
    const spinY = interpolate(localF, [12, 42], [Math.PI, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    const pose = localF < 10 ? 'cower' : localF < 44 ? 'cheerJump' : 'siuuuLand';
    return {
      jumpY,
      spinY,
      pose: pose as 'cower' | 'cheerJump' | 'siuuuLand',
      landedElapsed: localF - 44,
    };
  };

  // ==================== SCENE 1 CALCULATIONS ====================
  const s1BrawlRel = Math.max(0, frame - CUTS.brawlStart);
  const s1ChargeT = interpolate(s1BrawlRel, [0, 26], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const s1Charging = !inFaceOff && s1BrawlRel < 26;
  const mascot1X = inFaceOff
    ? 0
    : interpolate(s1BrawlRel, [0, 24], [0, 3.8], {
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
  const mascot1Z = inFaceOff
    ? -4.6
    : interpolate(s1BrawlRel, [0, 24], [-4.6, -1.8], {
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });

  // 4 Clean Grounded 1v1 Team Messi (#10) vs Team Ronaldo (#7) Pairs on Boulevard (y = 0 ALWAYS!)
  const s1Pairs: Array<{
    messi: Partial<ModernRobloxCharacterProps>;
    ronaldo: Partial<ModernRobloxCharacterProps>;
    z: number;
    mProp?: 'ballondor' | 'worldcup' | 'argFlag' | 'porFlag' | 'ball';
    rProp?: 'ballondor' | 'worldcup' | 'argFlag' | 'porFlag' | 'ball';
    mPose: PoseName;
    rPose: PoseName;
  }> = [
    {
      messi: MESSI_GUY_A,
      ronaldo: RONALDO_GUY_A,
      z: -7.4,
      mPose: 'boxingCombo',
      rPose: 'boxingCombo',
    },
    {
      messi: MESSI_GIRL_A,
      ronaldo: RONALDO_GIRL_A,
      z: -10.5,
      mProp: 'argFlag',
      rProp: 'porFlag',
      mPose: 'trophySwingFight',
      rPose: 'trophySwingFight',
    },
    {
      messi: MESSI_GUY_B,
      ronaldo: RONALDO_GUY_B,
      z: -13.4,
      mProp: 'worldcup',
      rProp: 'ballondor',
      mPose: 'trophySwingFight',
      rPose: 'shovePushFight',
    },
    {
      messi: MESSI_GIRL_B,
      ronaldo: RONALDO_GIRL_B,
      z: -16.2,
      mPose: 'shovePushFight',
      rPose: 'boxingCombo',
    },
  ];

  // ==================== SCENE 2: BARBER SHOP CALCULATIONS ====================
  const bRel = Math.max(0, frame - CUTS.barberStart);
  const barberBallActive = bRel >= 36 && bRel <= 112;
  const barberBallT = interpolate(bRel, [36, 78], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const barberBallBounced = bRel > 78;
  const barberBallBounceT = barberBallBounced ? (bRel - 78) / 34 : 0;
  const barberBallX = barberBallBounced
    ? 2.6 + barberBallBounceT * 2.2
    : interpolate(barberBallT, [0, 1], [-2.7, 2.6]);
  const barberBallY = barberBallBounced
    ? 2.8 + Math.sin(barberBallBounceT * Math.PI) * 2.1
    : 2.3 + Math.sin(barberBallT * Math.PI) * 1.1;
  const barberBallZ = barberBallBounced ? -0.6 + barberBallBounceT * 2.4 : -0.6;

  const barberVictimFall = interpolate(bRel, [78, 96], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.bounce),
  });
  const barberBonkElapsed = bRel - 78;

  // ==================== SCENE 3: TWIN STATUES + GRANDMA VS GRANDMA ====================
  const stRel = Math.max(0, frame - CUTS.statuesStart);
  const gmDuel = evalGroundedDuel(stRel, 0, 'trophySwingFight', 'trophySwingFight');

  // ==================== SCENE 4: STADIUM REFEREE DOUBLE-DROPKICK ====================
  const rcRel = Math.max(0, frame - CUTS.stadiumStart);
  const dkRunX = interpolate(rcRel, [105, 174], [6.8, 1.38], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });
  const dkLandX = interpolate(rcRel, [175, 206], [1.38, 2.55], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  // Brief crisp low dropkick ONLY frames 156..178 — `dropkick` already lifts torso +1.15m, so keep position.y = 0!
  const inBriefDropkick = rcRel >= 156 && rcRel <= 178;
  const dkHitElapsed = rcRel - 175;
  const refFallAlpha = interpolate(rcRel, [175, 195], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.bounce),
  });

  // ==================== SCENE 5: FINALE REAL SIUUU + WINK + GROUNDED TOWN WAR ====================
  const finSiuuuAnim = evalSiuuuAnim(Math.max(0, frame - CUTS.siuuuStart));
  const finBrawlRel = Math.max(0, frame - (CUTS.siuuuStart + 44));

  const renderProp = (
    kind?: 'ballondor' | 'worldcup' | 'argFlag' | 'porFlag' | 'ball' | 'clippers',
  ) =>
    kind === 'ballondor' ? (
      <BallonDorProp3D />
    ) : kind === 'worldcup' ? (
      <MiniWorldCupProp3D />
    ) : kind === 'argFlag' ? (
      <ArgentinaFlagProp3D />
    ) : kind === 'porFlag' ? (
      <PortugalFlagProp3D />
    ) : kind === 'clippers' ? (
      <ClippersProp3D />
    ) : kind === 'ball' ? (
      <SoccerBallProp3D />
    ) : undefined;

  return (
    <>
      <MessiVsRonaldoCameraRig />
      <ArtisticCinemaLightingV13 preset="goldenDay" exposure={inBarber ? 1.12 : 1.06} />
      <ArtisticSkyDomeV13 mood="goldenDay" />

      {/* Environment Switching — Clean Single Banner Hidden During Twin Statues! */}
      {inBarber ? (
        <MessiBarberShopV16 />
      ) : inStadium ? (
        <TownSoccerStadiumV16 />
      ) : (
        <>
          <LivingSuburbanTownV14 />
          {!inStatues && <MessiVsRonaldoStreetBanner3D position={[0, 0, -22]} />}
        </>
      )}

      {/* ==================== SCENE 1: FACE-OFF HOOK -> CLEAN GROUNDED BOULEVARD BRAWL! ==================== */}
      {inScene1 && (
        <>
          {/* Mascot Center-Front Gesturing Left/Right -> Stepping Aside When War Starts! */}
          <GroundedShadow position={[mascot1X, 0, mascot1Z]} radius={1.15} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[mascot1X, 0, mascot1Z]}
            rotation={[0, inFaceOff ? Math.sin(frame * 0.05) * 0.28 : -0.45, 0]}
            pose={inFaceOff ? (frame % 110 < 55 ? 'dramaticPoint' : 'talk') : 'shocked'}
            mood={inFaceOff ? 'laugh' : 'shocked'}
            headLookAtYaw={inFaceOff ? Math.sin(frame * 0.07) * 0.45 : -0.4}
            mouthOpen={mouthMascot || mouthAny}
            smoothPhysics
          />

          {/* 4 Grounded 1v1 Team Messi (#10) vs Team Ronaldo (#7) Fights (ZERO Floating!) */}
          {s1Pairs.map((pair, idx) => {
            const mStartX = -3.15 - (idx % 2) * 0.55;
            const rStartX = 3.15 + (idx % 2) * 0.55;
            const duel = evalGroundedDuel(Math.max(0, s1BrawlRel - 26), idx, pair.mPose, pair.rPose);
            const mx = inFaceOff
              ? mStartX
              : s1Charging
                ? interpolate(s1ChargeT, [0, 1], [mStartX, -1.12])
                : -1.12 + duel.mOffset;
            const rx = inFaceOff
              ? rStartX
              : s1Charging
                ? interpolate(s1ChargeT, [0, 1], [rStartX, 1.12])
                : 1.12 + duel.rOffset;

            return (
              <React.Fragment key={`s1p_${idx}`}>
                <GroundedShadow position={[mx, 0, pair.z]} radius={1.05} />
                <ModernRobloxCharacter
                  {...pair.messi}
                  position={[mx, 0, pair.z]}
                  rotation={[0, inFaceOff ? 1.15 : Math.PI / 2, 0]}
                  pose={inFaceOff ? 'dramaticPoint' : s1Charging ? 'run' : duel.mPose}
                  autoGaitSpeed={s1Charging ? 7.8 : 0}
                  mood="angry"
                  phaseOffset={idx * 0.35}
                  smoothPhysics
                  boneProps={pair.mProp ? {rightHand: renderProp(pair.mProp)} : undefined}
                  rightHandGrip={pair.mProp ? 'toolSwing' : undefined}
                />

                <GroundedShadow position={[rx, 0, pair.z]} radius={1.05} />
                <ModernRobloxCharacter
                  {...pair.ronaldo}
                  position={[rx, 0, pair.z]}
                  rotation={[0, inFaceOff ? -1.15 : -Math.PI / 2, 0]}
                  pose={inFaceOff ? 'dramaticPoint' : s1Charging ? 'run' : duel.rPose}
                  autoGaitSpeed={s1Charging ? 7.8 : 0}
                  mood="angry"
                  phaseOffset={idx * 0.35 + 0.5}
                  smoothPhysics
                  boneProps={pair.rProp ? {rightHand: renderProp(pair.rProp)} : undefined}
                  rightHandGrip={pair.rProp ? 'toolSwing' : undefined}
                />

                {!inFaceOff && !s1Charging && duel.hitSparkElapsed >= 0 && (
                  <>
                    <BonkImpactBurst3D
                      position={[0, 2.35, pair.z]}
                      elapsed={duel.hitSparkElapsed}
                      scale={idx === 0 ? 1.08 : 0.88}
                      word={
                        idx === 0
                          ? (['POW!', 'BAM!'] as const)[Math.floor(s1BrawlRel / 34) % 2]
                          : idx === 1
                            ? 'WHACK!'
                            : undefined
                      }
                    />
                    <GroundDustPuff3D position={[0, 0, pair.z]} elapsed={duel.hitSparkElapsed} />
                  </>
                )}
              </React.Fragment>
            );
          })}

          {/* Crisp Soccer Balls Flying Across Boulevard During Brawl */}
          {!inFaceOff && s1BrawlRel >= 26 && (
            <>
              {[0, 1].map((bi) => {
                const cyc = ((s1BrawlRel * 0.028 + bi * 0.5) % 1 + 1) % 1;
                const dir = bi % 2 === 0 ? 1 : -1;
                const bx = interpolate(cyc, [0, 1], [-5.4 * dir, 5.4 * dir]);
                const by = 2.6 + Math.sin(cyc * Math.PI) * 1.9;
                const bz = -8.6 - bi * 3.6;
                return (
                  <group
                    key={`s1b_${bi}`}
                    position={[bx, by, bz]}
                    rotation={[s1BrawlRel * 0.35, bi, s1BrawlRel * 0.25]}
                    scale={1.3}
                  >
                    <SoccerBallProp3D />
                  </group>
                );
              })}
            </>
          )}
        </>
      )}

      {/* ==================== SCENE 2: BARBER SHOP SOCCER-BALL BONK & 6-MAN GROUNDED TROPHY BRAWL ==================== */}
      {inBarber && (
        <>
          {/* Deadpan Mascot Sitting Calmly in Center Barber Chair Watching Pure Chaos! */}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, 0.34, -4.6]}
            rotation={[0, 0, 0]}
            pose="sit"
            mood="shocked"
            headLookAtYaw={Math.sin(bRel * 0.08) * 0.52}
            mouthOpen={mouthMascot || mouthAny * 0.35}
            smoothPhysics
          />

          {/* Left-Front: Ronaldo #7 Barber Throwing Soccer Ball (100% Grounded!) */}
          <GroundedShadow position={[-2.7, 0, -0.6]} radius={1.0} />
          <ModernRobloxCharacter
            {...RONALDO_GUY_A}
            position={[-2.7, 0, -0.6]}
            rotation={[0, Math.PI / 2 - 0.15, 0]}
            pose={bRel < 75 ? 'trophySwingFight' : 'boxingCombo'}
            mood="angry"
            smoothPhysics
            boneProps={{
              leftHand: <ClippersProp3D />,
              rightHand: bRel < 36 ? <SoccerBallProp3D /> : <BallonDorProp3D />,
            }}
            rightHandGrip="toolSwing"
          />

          {/* Flying Soccer Ball Hurled Straight Across Barber Shop Into Messi Fan's Head! */}
          {barberBallActive && (
            <group
              position={[barberBallX, barberBallY, barberBallZ]}
              rotation={[bRel * 0.42, bRel * 0.25, 0]}
              scale={1.4}
            >
              <SoccerBallProp3D />
            </group>
          )}

          {/* Right-Front: Messi #10 Fan Getting Bonked Cleanly Flat Onto His Back! (Nested Yaw -> Pitch!) */}
          <group position={[2.6, 0.56 * barberVictimFall, -0.6]} rotation={[0, -Math.PI / 2 + 0.15, 0]}>
            <ModernRobloxCharacter
              {...MESSI_GUY_A}
              position={[0, 0, 0]}
              rotation={[-1.32 * barberVictimFall, 0, 0]}
              pose={bRel < 78 ? 'shovePushFight' : 'shocked'}
              mood={bRel < 78 ? 'angry' : 'shocked'}
              smoothPhysics
              boneProps={{rightHand: <MiniWorldCupProp3D />}}
              rightHandGrip="toolSwing"
            />
          </group>
          {barberBonkElapsed >= 0 && (
            <BonkImpactBurst3D
              position={[2.6, 2.75, -0.6]}
              elapsed={barberBonkElapsed}
              scale={1.2}
              word="BONK!"
            />
          )}

          {/* 3 Clean Grounded Pairs (6 Fighters Total!) Brawling With Golden Trophies Around the Shop (y = 0!) */}
          {[
            {
              m: MESSI_GUY_B,
              r: RONALDO_GUY_B,
              cx: -1.85,
              z: -2.4,
              mp: 'ballondor' as const,
              rp: 'worldcup' as const,
              mPose: 'trophySwingFight' as const,
              rPose: 'trophySwingFight' as const,
            },
            {
              m: MESSI_GUY_C,
              r: RONALDO_GIRL_A,
              cx: 1.85,
              z: -2.4,
              mp: 'worldcup' as const,
              rp: 'ballondor' as const,
              mPose: 'trophySwingFight' as const,
              rPose: 'boxingCombo' as const,
            },
            {
              m: MESSI_GIRL_A,
              r: RONALDO_GUY_C,
              cx: 0.0,
              z: -3.55,
              mp: 'ballondor' as const,
              rp: 'worldcup' as const,
              mPose: 'shovePushFight' as const,
              rPose: 'trophySwingFight' as const,
              wide: 2.35,
            },
          ].map((pair, i) => {
            const duel = evalGroundedDuel(bRel, i + 1, pair.mPose, pair.rPose);
            const half = pair.wide ?? 0.92;
            const mx = pair.cx - half + duel.mOffset;
            const rx = pair.cx + half + duel.rOffset;
            return (
              <React.Fragment key={`barber_p_${i}`}>
                <GroundedShadow position={[mx, 0, pair.z]} radius={0.95} />
                <ModernRobloxCharacter
                  {...pair.m}
                  position={[mx, 0, pair.z]}
                  rotation={[0, Math.PI / 2, 0]}
                  pose={duel.mPose}
                  mood="angry"
                  phaseOffset={i * 0.4}
                  smoothPhysics
                  boneProps={{rightHand: renderProp(pair.mp)}}
                  rightHandGrip="toolSwing"
                />
                <GroundedShadow position={[rx, 0, pair.z]} radius={0.95} />
                <ModernRobloxCharacter
                  {...pair.r}
                  position={[rx, 0, pair.z]}
                  rotation={[0, -Math.PI / 2, 0]}
                  pose={duel.rPose}
                  mood="angry"
                  phaseOffset={i * 0.4 + 0.5}
                  smoothPhysics
                  boneProps={{rightHand: renderProp(pair.rp)}}
                  rightHandGrip="toolSwing"
                />
                {!pair.wide && duel.hitSparkElapsed >= 0 && (
                  <>
                    <BonkImpactBurst3D
                      position={[pair.cx, 2.35, pair.z]}
                      elapsed={duel.hitSparkElapsed}
                      scale={0.86}
                      word={i === 0 ? 'BAM!' : 'WHACK!'}
                    />
                    <GroundDustPuff3D position={[pair.cx, 0, pair.z]} elapsed={duel.hitSparkElapsed} />
                  </>
                )}
              </React.Fragment>
            );
          })}
        </>
      )}

      {/* ==================== SCENE 3: TWIN 50-FT STATUES + GROUNDED GRANDMA VS GRANDMA BRAWL ==================== */}
      {inStatues && (
        <>
          {/* Left: Giant Golden Messi World Cup Statue | Right: Giant Golden Ronaldo #7 Champions Statue! */}
          <GiantGoldenWorldCupStatue3D position={[-5.4, 0, -14.8]} phonkBeat={subtleShimmer} />
          <GiantGoldenRonaldoStatue3D position={[5.4, 0, -14.8]} phonkBeat={subtleShimmer} />

          {/* FOREGROUND CENTER: Messi Grandma (#10) VS Ronaldo Grandma (#7) GROUNDED FLAG & FIST FIGHT! */}
          <GroundedShadow position={[-1.12 + gmDuel.mOffset, 0, -3.1]} radius={1.05} />
          <ModernRobloxCharacter
            {...MESSI_GRANDMA}
            position={[-1.12 + gmDuel.mOffset, 0, -3.1]}
            rotation={[0, Math.PI / 2, 0]}
            pose={gmDuel.mPose}
            mood="angry"
            smoothPhysics
            boneProps={{rightHand: <ArgentinaFlagProp3D />}}
            rightHandGrip="toolSwing"
          />

          <GroundedShadow position={[1.12 + gmDuel.rOffset, 0, -3.1]} radius={1.05} />
          <ModernRobloxCharacter
            {...RONALDO_GRANDMA}
            position={[1.12 + gmDuel.rOffset, 0, -3.1]}
            rotation={[0, -Math.PI / 2, 0]}
            pose={gmDuel.rPose}
            mood="angry"
            phaseOffset={0.5}
            smoothPhysics
            boneProps={{rightHand: <PortugalFlagProp3D />}}
            rightHandGrip="toolSwing"
          />

          {gmDuel.hitSparkElapsed >= 0 && (
            <>
              <BonkImpactBurst3D
                position={[0, 2.45, -3.1]}
                elapsed={gmDuel.hitSparkElapsed}
                scale={1.15}
                word={(['SMACK!', 'WHACK!', 'POW!'] as const)[Math.floor(stRel / 34) % 3]}
              />
              <GroundDustPuff3D position={[0, 0, -3.1]} elapsed={gmDuel.hitSparkElapsed} />
            </>
          )}

          {/* Grounded Background Crowd Brawling Around Both Towering Twin Statues (y = 0 ALWAYS!) */}
          {[
            {m: MESSI_GUY_A, r: RONALDO_GUY_A, cx: -2.4, z: -8.6, mp: 'ballondor' as const, rp: 'porFlag' as const},
            {m: MESSI_GIRL_B, r: RONALDO_GIRL_B, cx: 2.4, z: -8.8, mp: 'argFlag' as const, rp: 'worldcup' as const},
          ].map((p, i) => {
            const d = evalGroundedDuel(stRel, i + 2, 'boxingCombo', 'trophySwingFight');
            return (
              <React.Fragment key={`st_p_${i}`}>
                <GroundedShadow position={[p.cx - 1.08 + d.mOffset, 0, p.z]} radius={1.0} />
                <ModernRobloxCharacter
                  {...p.m}
                  position={[p.cx - 1.08 + d.mOffset, 0, p.z]}
                  rotation={[0, Math.PI / 2, 0]}
                  pose={d.mPose}
                  mood="angry"
                  phaseOffset={i * 0.4}
                  smoothPhysics
                  boneProps={{rightHand: renderProp(p.mp)}}
                  rightHandGrip="toolSwing"
                />
                <GroundedShadow position={[p.cx + 1.08 + d.rOffset, 0, p.z]} radius={1.0} />
                <ModernRobloxCharacter
                  {...p.r}
                  position={[p.cx + 1.08 + d.rOffset, 0, p.z]}
                  rotation={[0, -Math.PI / 2, 0]}
                  pose={d.rPose}
                  mood="angry"
                  phaseOffset={i * 0.4 + 0.5}
                  smoothPhysics
                  boneProps={{rightHand: renderProp(p.rp)}}
                  rightHandGrip="toolSwing"
                />
              </React.Fragment>
            );
          })}

          {/* Standing Guard Supporters Beside Each Statue (Grounded!) */}
          <ModernRobloxCharacter
            {...MESSI_GUY_B}
            position={[-5.8, 0, -10.8]}
            rotation={[0, 0.35, 0]}
            pose="dramaticPoint"
            mood="angry"
            smoothPhysics
            boneProps={{rightHand: <ArgentinaFlagProp3D />}}
            rightHandGrip="toolSwing"
          />
          <ModernRobloxCharacter
            {...RONALDO_GUY_B}
            position={[5.8, 0, -10.8]}
            rotation={[0, -0.35, 0]}
            pose="dramaticPoint"
            mood="angry"
            smoothPhysics
            boneProps={{rightHand: <PortugalFlagProp3D />}}
            rightHandGrip="toolSwing"
          />
        </>
      )}

      {/* ==================== SCENE 4: STADIUM WWE — REFEREE CRISP DOUBLE-DROPKICK + GROUNDED PITCH BRAWLS ==================== */}
      {inStadium && (
        <>
          {/* Center Pitch: Referee Standing Firmly on Pitch Waving TWO Giant Red Cards -> Knocked Flat! */}
          <GroundedShadow position={[0, 0, -3.6]} radius={1.2} />
          <group position={[0, 0.56 * refFallAlpha, -3.6]} rotation={[0, 0, 0]}>
            <ModernRobloxCharacter
              {...REFEREE_PROPS}
              position={[0, 0, 0]}
              rotation={[-1.32 * refFallAlpha, 0, 0]}
              pose={rcRel < 175 ? 'shovePushFight' : 'shocked'}
              mood={rcRel < 175 ? 'angry' : 'shocked'}
              mouthOpen={rcRel < 175 ? 0.65 : 0.9}
              smoothPhysics
              boneProps={
                rcRel < 175
                  ? {
                      leftHand: <GiantRedCardProp3D tilt={-0.5} />,
                      rightHand: <GiantRedCardProp3D tilt={0.5} />,
                    }
                  : undefined
              }
              rightHandGrip="uprightCup"
            />
          </group>

          {/* Both Giant Red Cards Flying & Spinning Into The Air After Impact! */}
          {rcRel >= 175 &&
            [-1, 1].map((side) => {
              const ft = Math.min(1, (rcRel - 175) / 55);
              const cx = side * (0.8 + ft * 4.2);
              const cy = 2.8 + Math.sin(ft * Math.PI) * 3.8;
              const cz = -3.6 - ft * 2.2;
              return (
                <group
                  key={`fly_rc_${side}`}
                  position={[cx, cy, cz]}
                  rotation={[rcRel * 0.26 * side, rcRel * 0.35, rcRel * 0.22]}
                >
                  <GiantRedCardProp3D tilt={0} />
                </group>
              );
            })}

          {/* Grounded Sprint -> Crisp 0.36s Low Chest-Height Simultaneous Double-Dropkick -> Clean Landing on Feet! */}
          {(() => {
            const mX = rcRel < 175 ? -dkRunX : -dkLandX;
            const rX = rcRel < 175 ? dkRunX : dkLandX;
            const atkPose: PoseName =
              rcRel < 105
                ? 'dramaticPoint'
                : rcRel < 156
                  ? 'run'
                  : inBriefDropkick
                    ? 'dropkick'
                    : 'boxingCombo';
            return (
              <>
                <GroundedShadow position={[mX, 0, -3.5]} radius={1.05} />
                <ModernRobloxCharacter
                  {...MESSI_GUY_A}
                  position={[mX, 0, -3.5]}
                  rotation={[0, Math.PI / 2, 0]}
                  pose={atkPose}
                  autoGaitSpeed={rcRel >= 105 && rcRel < 156 ? 8.2 : 0}
                  mood="angry"
                  smoothPhysics
                  boneProps={{rightHand: <ArgentinaFlagProp3D />}}
                  rightHandGrip="toolSwing"
                />
                <GroundedShadow position={[rX, 0, -3.5]} radius={1.05} />
                <ModernRobloxCharacter
                  {...RONALDO_GUY_A}
                  position={[rX, 0, -3.5]}
                  rotation={[0, -Math.PI / 2, 0]}
                  pose={atkPose}
                  autoGaitSpeed={rcRel >= 105 && rcRel < 156 ? 8.2 : 0}
                  mood="angry"
                  phaseOffset={0.4}
                  smoothPhysics
                  boneProps={{rightHand: <PortugalFlagProp3D />}}
                  rightHandGrip="toolSwing"
                />
              </>
            );
          })()}

          {dkHitElapsed >= 0 && (
            <>
              <BonkImpactBurst3D
                position={[0, 2.4, -3.5]}
                elapsed={dkHitElapsed}
                scale={1.45}
                word="K.O.!"
              />
              <GroundDustPuff3D position={[0, 0, -3.5]} elapsed={dkHitElapsed} />
            </>
          )}

          {/* Grounded Pitch Brawls Behind Referee (3 Clean 1v1 Pairs, y = 0 ALWAYS!) */}
          {[
            {m: MESSI_GIRL_A, r: RONALDO_GIRL_A, cx: -3.2, z: -8.6, mp: 'ballondor' as const, rp: 'porFlag' as const},
            {m: MESSI_GUY_B, r: RONALDO_GUY_B, cx: 3.2, z: -8.8, mp: 'worldcup' as const, rp: 'ballondor' as const},
            {m: MESSI_GRANDMA, r: RONALDO_GRANDMA, cx: 0.0, z: -11.4, mp: 'argFlag' as const, rp: 'porFlag' as const},
          ].map((pair, i) => {
            const d = evalGroundedDuel(rcRel, i, 'boxingCombo', 'trophySwingFight');
            return (
              <React.Fragment key={`wwe_p_${i}`}>
                <GroundedShadow position={[pair.cx - 1.1 + d.mOffset, 0, pair.z]} radius={1.0} />
                <ModernRobloxCharacter
                  {...pair.m}
                  position={[pair.cx - 1.1 + d.mOffset, 0, pair.z]}
                  rotation={[0, Math.PI / 2, 0]}
                  pose={d.mPose}
                  mood="angry"
                  phaseOffset={i * 0.35}
                  smoothPhysics
                  boneProps={{rightHand: renderProp(pair.mp)}}
                  rightHandGrip="toolSwing"
                />
                <GroundedShadow position={[pair.cx + 1.1 + d.rOffset, 0, pair.z]} radius={1.0} />
                <ModernRobloxCharacter
                  {...pair.r}
                  position={[pair.cx + 1.1 + d.rOffset, 0, pair.z]}
                  rotation={[0, -Math.PI / 2, 0]}
                  pose={d.rPose}
                  mood="angry"
                  phaseOffset={i * 0.35 + 0.5}
                  smoothPhysics
                  boneProps={{rightHand: renderProp(pair.rp)}}
                  rightHandGrip="toolSwing"
                />
              </React.Fragment>
            );
          })}
        </>
      )}

      {/* ==================== SCENE 5: ONE REAL "SIIIUUU!!" -> SMUG WINK + CLEAN GROUNDED TOWN WAR! ==================== */}
      {inFinale && (
        <>
          {/* Foreground Mascot: Smug Setup -> Iconic Wide-Arm SIUUU!! -> Winking While Town Brawls Behind! */}
          <GroundedShadow position={[0, 0, -2.5]} radius={1.2} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, inSiuuu ? finSiuuuAnim.jumpY : 0, -2.5]}
            rotation={[0, inSiuuu ? finSiuuuAnim.spinY : 0, 0]}
            pose={inSiuuu ? finSiuuuAnim.pose : inWinkOutro ? 'winkIdle' : 'smugFold'}
            mood={inSiuuu ? 'laugh' : 'smug'}
            winkRightEye={inWinkOutro}
            mouthOpen={mouthMascot || mouthAny}
            smoothPhysics
          />
          {inSiuuu && finSiuuuAnim.landedElapsed >= 0 && (
            <SiuuuShockwave3D position={[0, 0.08, -2.5]} elapsed={finSiuuuAnim.landedElapsed} />
          )}

          {/* Behind Mascot: 4 Clean Grounded 1v1 Pairs Staring -> Running In -> Trading Grounded Blows (y = 0!) */}
          {[
            {m: MESSI_GUY_A, r: RONALDO_GUY_A, z: -7.8, mp: undefined, rp: undefined, mPose: 'boxingCombo' as const, rPose: 'boxingCombo' as const},
            {m: MESSI_GRANDMA, r: RONALDO_GRANDMA, z: -10.4, mp: 'argFlag' as const, rp: 'porFlag' as const, mPose: 'trophySwingFight' as const, rPose: 'trophySwingFight' as const},
            {m: MESSI_GIRL_A, r: RONALDO_GIRL_A, z: -13.0, mp: 'worldcup' as const, rp: 'ballondor' as const, mPose: 'trophySwingFight' as const, rPose: 'shovePushFight' as const},
            {m: MESSI_GUY_B, r: RONALDO_GUY_B, z: -15.6, mp: 'argFlag' as const, rp: 'porFlag' as const, mPose: 'shovePushFight' as const, rPose: 'boxingCombo' as const},
          ].map((pair, idx) => {
            const brawlActive = frame >= CUTS.siuuuStart + 44;
            const charging = brawlActive && finBrawlRel < 26;
            const chargeT = interpolate(finBrawlRel, [0, 26], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.out(Easing.quad),
            });
            const duel = evalGroundedDuel(Math.max(0, finBrawlRel - 26), idx, pair.mPose, pair.rPose);
            const mx = !brawlActive
              ? -4.4
              : charging
                ? interpolate(chargeT, [0, 1], [-4.4, -1.12])
                : -1.12 + duel.mOffset;
            const rx = !brawlActive
              ? 4.4
              : charging
                ? interpolate(chargeT, [0, 1], [4.4, 1.12])
                : 1.12 + duel.rOffset;

            return (
              <React.Fragment key={`fin_p_${idx}`}>
                <GroundedShadow position={[mx, 0, pair.z]} radius={1.0} />
                <ModernRobloxCharacter
                  {...pair.m}
                  position={[mx, 0, pair.z]}
                  rotation={[0, brawlActive ? Math.PI / 2 : 0.75, 0]}
                  pose={!brawlActive ? 'dramaticPoint' : charging ? 'run' : duel.mPose}
                  autoGaitSpeed={charging ? 7.8 : 0}
                  mood="angry"
                  phaseOffset={idx * 0.3}
                  smoothPhysics
                  boneProps={pair.mp ? {rightHand: renderProp(pair.mp)} : undefined}
                  rightHandGrip={pair.mp ? 'toolSwing' : undefined}
                />
                <GroundedShadow position={[rx, 0, pair.z]} radius={1.0} />
                <ModernRobloxCharacter
                  {...pair.r}
                  position={[rx, 0, pair.z]}
                  rotation={[0, brawlActive ? -Math.PI / 2 : -0.75, 0]}
                  pose={!brawlActive ? 'dramaticPoint' : charging ? 'run' : duel.rPose}
                  autoGaitSpeed={charging ? 7.8 : 0}
                  mood="angry"
                  phaseOffset={idx * 0.3 + 0.5}
                  smoothPhysics
                  boneProps={pair.rp ? {rightHand: renderProp(pair.rp)} : undefined}
                  rightHandGrip={pair.rp ? 'toolSwing' : undefined}
                />
                {brawlActive && !charging && duel.hitSparkElapsed >= 0 && (
                  <>
                    <BonkImpactBurst3D
                      position={[0, 2.35, pair.z]}
                      elapsed={duel.hitSparkElapsed}
                      scale={idx === 0 ? 1.08 : 0.88}
                      word={
                        idx === 0
                          ? (['POW!', 'BAM!'] as const)[Math.floor(finBrawlRel / 34) % 2]
                          : idx === 1
                            ? 'SMACK!'
                            : undefined
                      }
                    />
                    <GroundDustPuff3D position={[0, 0, pair.z]} elapsed={duel.hitSparkElapsed} />
                  </>
                )}
              </React.Fragment>
            );
          })}
        </>
      )}
    </>
  );
};

// ==================== SPLIT LIKE/FOLLOW ENGAGEMENT BANNER ====================

const SplitLikeFollowBanner: React.FC<{popScale: number; pulse: number}> = ({popScale, pulse}) => (
  <div
    style={{
      position: 'absolute',
      top: '8.5%',
      left: '4.5%',
      right: '4.5%',
      display: 'flex',
      gap: 16,
      justifyContent: 'center',
      transform: `scale(${(popScale * (1 + pulse * 0.035)).toFixed(3)})`,
      zIndex: 65,
      pointerEvents: 'none',
    }}
  >
    <div
      style={{
        flex: 1,
        background: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)',
        border: '5px solid #ffffff',
        borderRadius: 24,
        padding: '16px 12px',
        textAlign: 'center',
        boxShadow: '0 12px 30px rgba(0,0,0,0.48)',
      }}
    >
      <div
        style={{
          fontFamily: '"Arial Black", sans-serif',
          fontSize: 36,
          fontWeight: 900,
          color: '#fde047',
          textShadow: '0 3px 0 #000',
          letterSpacing: 1,
        }}
      >
        LIKE
      </div>
      <div
        style={{
          fontFamily: '"Arial Black", sans-serif',
          fontSize: 40,
          fontWeight: 900,
          color: '#ffffff',
          textShadow: '0 4px 0 #000',
          marginTop: 2,
        }}
      >
        MESSI #10
      </div>
    </div>

    <div
      style={{
        flex: 1,
        background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
        border: '5px solid #facc15',
        borderRadius: 24,
        padding: '16px 12px',
        textAlign: 'center',
        boxShadow: '0 12px 30px rgba(0,0,0,0.48)',
      }}
    >
      <div
        style={{
          fontFamily: '"Arial Black", sans-serif',
          fontSize: 36,
          fontWeight: 900,
          color: '#facc15',
          textShadow: '0 3px 0 #000',
          letterSpacing: 1,
        }}
      >
        FOLLOW
      </div>
      <div
        style={{
          fontFamily: '"Arial Black", sans-serif',
          fontSize: 40,
          fontWeight: 900,
          color: '#ffffff',
          textShadow: '0 4px 0 #000',
          marginTop: 2,
        }}
      >
        RONALDO #7
      </div>
    </div>
  </div>
);

// ==================== MAIN COMPOSITION ====================

export const InThisTownMessiVsRonaldo: React.FC = () => {
  const frame = useCurrentFrame();

  const showOpeningCta = frame < CUTS.brawlStart;
  const showOutroCta = frame >= CUTS.ctaStart;
  const ctaPop = showOpeningCta
    ? interpolate(frame, [0, 14], [0.25, 1.0], {
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.back(1.5)),
      })
    : showOutroCta
      ? interpolate(frame, [CUTS.ctaStart, CUTS.ctaStart + 14], [0.25, 1.0], {
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.back(1.5)),
        })
      : 0;
  const ctaPulse = Math.abs(Math.sin(frame * 0.14));

  const siuuuFlash =
    frame >= CUTS.siuuuStart + 44 && frame <= CUTS.siuuuStart + 53
      ? interpolate(frame, [CUTS.siuuuStart + 44, CUTS.siuuuStart + 53], [0.75, 0], {
          extrapolateRight: 'clamp',
        })
      : 0;

  const impactFrames = useMemo(
    () => [
      CUTS.brawlStart + 26, // Boulevard first punch!
      CUTS.barberStart + 78, // Barber soccer ball head bonk!
      CUTS.statuesStart + 145, // Grandma brawl clash!
      CUTS.stadiumStart + 175, // Referee Double-Dropkick!
      CUTS.siuuuStart + 44, // Climax REAL SIUUU landing!
      ...HUSS_EVENTS.map((h) => h.startFrame),
      ...SIUUU_EVENTS.map((s) => s.startFrame),
    ],
    [],
  );

  // Frame-accurate Combat SFX Cues Synced 1:1 With Every Grounded Duel Impact!
  const combatSfxCues = useMemo(() => {
    const PUNCH = 'audio/messi_vs_ronaldo_v16/sfx_punch_heavy.wav';
    const SLAP = 'audio/messi_vs_ronaldo_v16/sfx_slap_smack.wav';
    const WHOOSH = 'audio/messi_vs_ronaldo_v16/sfx_whoosh_swing.wav';
    const CLANG = 'audio/messi_vs_ronaldo_v16/sfx_trophy_clang.wav';
    const DKO = 'audio/messi_vs_ronaldo_v16/sfx_double_kick_ko.wav';

    const cues: Array<{from: number; dur: number; src: string; vol: number}> = [
      // Scene 1B Boulevard Brawl (271..540)
      {from: CUTS.brawlStart + 20, dur: 18, src: WHOOSH, vol: 0.52},
      {from: CUTS.brawlStart + 26, dur: 22, src: PUNCH, vol: 0.68},
      {from: CUTS.brawlStart + 60, dur: 20, src: SLAP, vol: 0.6},
      {from: CUTS.brawlStart + 92, dur: 26, src: CLANG, vol: 0.6},
      {from: CUTS.brawlStart + 128, dur: 22, src: PUNCH, vol: 0.64},
      {from: CUTS.brawlStart + 162, dur: 20, src: SLAP, vol: 0.58},
      {from: CUTS.brawlStart + 196, dur: 26, src: CLANG, vol: 0.58},
      {from: CUTS.brawlStart + 230, dur: 22, src: PUNCH, vol: 0.62},
      {from: CUTS.brawlStart + 264, dur: 20, src: SLAP, vol: 0.58},

      // Scene 2 Barber Shop Soccer-Ball BONK + 6-Man Golden Trophy Brawl (547..920)
      {from: CUTS.barberStart + 36, dur: 18, src: WHOOSH, vol: 0.58},
      {from: CUTS.barberStart + 78, dur: 30, src: SFX_FILES.v11CartoonBonk.src, vol: 0.74},
      {from: CUTS.barberStart + 79, dur: 22, src: PUNCH, vol: 0.62},
      {from: CUTS.barberStart + 114, dur: 26, src: CLANG, vol: 0.62},
      {from: CUTS.barberStart + 150, dur: 22, src: PUNCH, vol: 0.62},
      {from: CUTS.barberStart + 186, dur: 26, src: CLANG, vol: 0.6},
      {from: CUTS.barberStart + 224, dur: 20, src: SLAP, vol: 0.6},
      {from: CUTS.barberStart + 262, dur: 26, src: CLANG, vol: 0.62},
      {from: CUTS.barberStart + 300, dur: 22, src: PUNCH, vol: 0.6},

      // Scene 3 Twin Statues Grandma vs Grandma Flag & Fist Fight (923..1400)
      {from: CUTS.statuesStart + 6, dur: 18, src: WHOOSH, vol: 0.5},
      {from: CUTS.statuesStart + 11, dur: 20, src: SLAP, vol: 0.62},
      {from: CUTS.statuesStart + 45, dur: 22, src: PUNCH, vol: 0.62},
      {from: CUTS.statuesStart + 79, dur: 20, src: SLAP, vol: 0.62},
      {from: CUTS.statuesStart + 113, dur: 22, src: PUNCH, vol: 0.62},
      {from: CUTS.statuesStart + 147, dur: 20, src: SLAP, vol: 0.66},
      {from: CUTS.statuesStart + 181, dur: 26, src: CLANG, vol: 0.58},
      {from: CUTS.statuesStart + 215, dur: 20, src: SLAP, vol: 0.64},
      {from: CUTS.statuesStart + 249, dur: 22, src: PUNCH, vol: 0.66},
      {from: CUTS.statuesStart + 283, dur: 20, src: SLAP, vol: 0.62},
      {from: CUTS.statuesStart + 317, dur: 22, src: PUNCH, vol: 0.62},
      {from: CUTS.statuesStart + 351, dur: 20, src: SLAP, vol: 0.62},
      {from: CUTS.statuesStart + 385, dur: 22, src: PUNCH, vol: 0.62},

      // Scene 4 Stadium WWE + Referee Simultaneous Double-Dropkick K.O.! (1405..1865)
      {from: CUTS.stadiumStart + 38, dur: 22, src: PUNCH, vol: 0.58},
      {from: CUTS.stadiumStart + 82, dur: 26, src: CLANG, vol: 0.56},
      {from: CUTS.stadiumStart + 124, dur: 20, src: SLAP, vol: 0.56},
      {from: CUTS.stadiumStart + 154, dur: 20, src: WHOOSH, vol: 0.68},
      {from: CUTS.stadiumStart + 175, dur: 34, src: DKO, vol: 0.8},
      {from: CUTS.stadiumStart + 176, dur: 30, src: SFX_FILES.v11CartoonBonk.src, vol: 0.66},
      {from: CUTS.stadiumStart + 228, dur: 22, src: PUNCH, vol: 0.62},
      {from: CUTS.stadiumStart + 270, dur: 20, src: SLAP, vol: 0.6},
      {from: CUTS.stadiumStart + 312, dur: 26, src: CLANG, vol: 0.58},
      {from: CUTS.stadiumStart + 354, dur: 22, src: PUNCH, vol: 0.6},

      // Scene 5 Finale Real SIUUU Landing Boom + Wink Ding + Full Town War Punches!
      {from: CUTS.siuuuStart + 44, dur: 42, src: SFX_FILES.bassDrop.src, vol: 0.66},
      {from: CUTS.ctaStart, dur: 34, src: SFX_FILES.winkDing.src, vol: 0.72},
      {from: CUTS.ctaStart + 16, dur: 22, src: PUNCH, vol: 0.62},
      {from: CUTS.ctaStart + 50, dur: 20, src: SLAP, vol: 0.6},
      {from: CUTS.ctaStart + 84, dur: 26, src: CLANG, vol: 0.6},
      {from: CUTS.ctaStart + 118, dur: 22, src: PUNCH, vol: 0.64},
      {from: CUTS.ctaStart + 152, dur: 20, src: SLAP, vol: 0.6},
      {from: CUTS.ctaStart + 186, dur: 22, src: PUNCH, vol: 0.62},
    ];
    return cues;
  }, []);

  return (
    <AbsoluteFill style={{backgroundColor: '#38bdf8'}}>
      {/* 100% Classic Continuous "In This Town" BGM (ZERO phonk remix!) */}
      <Audio src={staticFile('audio/messi_vs_ronaldo_v16/bgm_master.wav')} volume={1.0} />

      {/* Sample-Accurate Master VO + FULL Uncut REAL SIUUU + HUSS Track */}
      <Audio src={staticFile('audio/messi_vs_ronaldo_v16/vo_master.wav')} volume={1.0} />

      {/* Crisp Frame-Synced Combat SFX (Punches, Slaps, Whooshes, Trophy Clangs & Double-Dropkick K.O.!) */}
      {combatSfxCues.map((cue, idx) => (
        <Sequence key={`csfx_${idx}`} from={cue.from} durationInFrames={cue.dur}>
          <Audio src={staticFile(cue.src)} volume={cue.vol} />
        </Sequence>
      ))}

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 62, near: 0.03, far: 2500, position: [0, 4.0, 5.8]}}
      >
        <MessiVsRonaldoWorld3D />
      </ThreeCanvas>

      {/* Clean Bright Golden Daylight Throughout (ZERO phonk strobe!) */}
      <CinemaLookOverlayV13 mood="goldenDay" />

      {frame >= CUTS.siuuuStart && frame < CUTS.ctaStart && (
        <MangaSpeedLines mode="radial" color="#facc15" opacity={0.26} />
      )}

      {(showOpeningCta || showOutroCta) && (
        <SplitLikeFollowBanner popScale={ctaPop} pulse={ctaPulse} />
      )}

      <ViralCaptions lines={LINES} maxWordsPerChunk={2} bottom="24%" locale="en-US" />

      {siuuuFlash > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#fef08a',
            opacity: siuuuFlash,
            pointerEvents: 'none',
            zIndex: 70,
          }}
        />
      )}

      <ChromaticImpactOverlay impactFrames={impactFrames} durationFrames={5} />
    </AbsoluteFill>
  );
};
