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
import manifestJson from '../../public/audio/marry_me_v14/manifest.json';
import voRmsJson from '../../public/audio/marry_me_v14/vo_rms.json';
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
import {TownSupermarketInteriorV14} from '../locations/TownSupermarketInteriorV14';
import {GoldenSportsCar3D} from '../props/CreatorMetaProps3D';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions, type ViralCaptionLine} from '../vfx/ViralCaptionEngine';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';

interface MarryManifestLine extends ViralCaptionLine {
  file: string;
  durationSec: number;
  frames60: number;
}

interface HussEvent {
  startFrame: number;
  endFrame: number;
  afterLine: string;
}

interface MarryManifest {
  fps: number;
  totalFrames: number;
  totalSec: number;
  lines: MarryManifestLine[];
  hussEvents: HussEvent[];
}

const MANIFEST = manifestJson as MarryManifest;
const VO_RMS = voRmsJson as Record<string, number[]>;
const LINES = MANIFEST.lines;
const HUSS_EVENTS = MANIFEST.hussEvents;

export const IN_THIS_TOWN_EVERYONE_MARRY_ME_DURATION = MANIFEST.totalFrames;

const L02 = LINES[1]; // "Because in this town, everyone is trying to marry me!"
const L03 = LINES[2]; // Supermarket bread + cashier vaults counter + 5 brides rush door
const L04 = LINES[3]; // Brides jumping out of every front yard
const L05 = LINES[4]; // Town jeweler + wedding officiant in decorated wedding car!
const L06 = LINES[5]; // Sprinted inside house & locked door
const L07 = LINES[6]; // Richest girl in town pulls up with mansion key & gold car!
const L08 = LINES[7]; // Grand town wedding finale!

const CUTS = {
  chaseColdEnd: L03.startFrame,
  marketEnd: L04.startFrame,
  yardsEnd: L05.startFrame,
  carEnd: L06.startFrame,
  insideEnd: L07.startFrame,
  richOfferEnd: L08.startFrame,
  total: MANIFEST.totalFrames,
};

function getMouthOpen(frame: number, speakerFilter?: 'narrator' | 'mascot'): number {
  for (const line of LINES) {
    if (speakerFilter && line.speaker !== speakerFilter) continue;
    if (frame >= line.startFrame && frame <= line.endFrame) {
      const arr = VO_RMS[line.id];
      if (!arr || arr.length === 0) return 0.38;
      const idx = Math.min(arr.length - 1, Math.max(0, frame - line.startFrame));
      return arr[idx] ?? 0;
    }
  }
  return 0;
}

// ==================== CUSTOM WEDDING & MARKET PROPS (TIGHTLY BONE-LOCKED) ====================

/**
 * Engine V14.5 Calibrated Bridal Tiara + Sheer Flowing Veil:
 * Seated cleanly above sculpted feminine hair crown (`longWavyHair` / `highPonytail` / `shoulderBob`)
 * with veil draped behind back hair — ZERO hair clipping!
 */
const WeddingVeil3D: React.FC = () => (
  <group position={[0, 0.14, 0]}>
    {/* Sculpted Golden Bridal Tiara + Center Diamond Crest seated snugly on crown! */}
    <mesh position={[0, 0.14, 0.24]} rotation={[-0.18, 0, 0]} castShadow>
      <torusGeometry args={[0.34, 0.042, 10, 20, Math.PI]} />
      <meshStandardMaterial color="#facc15" metalness={0.88} roughness={0.18} />
    </mesh>
    <mesh position={[0, 0.48, 0.29]}>
      <octahedronGeometry args={[0.075, 0]} />
      <meshPhysicalMaterial color="#e0f2fe" roughness={0.05} clearcoat={1} />
    </mesh>
    {/* Sheer layered veil gathered at crown comb & flowing gracefully behind hair */}
    <mesh position={[0, -0.48, -0.96]} rotation={[0.24, 0, 0]}>
      <boxGeometry args={[1.18, 1.56, 0.045]} />
      <meshPhysicalMaterial color="#ffffff" roughness={0.42} transparent opacity={0.82} />
    </mesh>
    <mesh position={[0, 0.12, -0.44]} rotation={[-0.65, 0, 0]}>
      <boxGeometry args={[0.88, 0.56, 0.045]} />
      <meshPhysicalMaterial color="#ffffff" roughness={0.42} transparent opacity={0.85} />
    </mesh>
  </group>
);

const BouquetProp3D: React.FC = () => (
  <group position={[0, 0.02, 0.02]} rotation={[0.22, 0, 0]}>
    <mesh position={[0, -0.1, 0]}>
      <coneGeometry args={[0.16, 0.34, 12]} />
      <meshStandardMaterial color="#f472b6" roughness={0.55} />
    </mesh>
    {[
      [0, 0.12, 0, '#ec4899'],
      [-0.12, 0.08, 0.08, '#ffffff'],
      [0.12, 0.08, 0.08, '#facc15'],
      [0, 0.08, -0.1, '#fb7185'],
      [-0.08, 0.14, -0.06, '#fda4af'],
    ].map(([fx, fy, fz, col], i) => (
      <mesh key={i} position={[fx as number, fy as number, fz as number]}>
        <sphereGeometry args={[0.105, 10, 10]} />
        <meshStandardMaterial color={col as string} roughness={0.45} />
      </mesh>
    ))}
  </group>
);

const RingBoxProp3D: React.FC = () => (
  <group position={[0, 0.02, 0.02]}>
    <mesh castShadow>
      <boxGeometry args={[0.32, 0.24, 0.32]} />
      <meshStandardMaterial color="#be123c" roughness={0.5} />
    </mesh>
    {/* Open velvet box lid */}
    <mesh position={[0, 0.22, -0.15]} rotation={[-0.45, 0, 0]}>
      <boxGeometry args={[0.32, 0.24, 0.04]} />
      <meshStandardMaterial color="#9f1239" roughness={0.55} />
    </mesh>
    <mesh position={[0, 0.17, 0.02]}>
      <torusGeometry args={[0.09, 0.024, 10, 18]} />
      <meshStandardMaterial color="#facc15" metalness={0.92} roughness={0.16} />
    </mesh>
    <mesh position={[0, 0.28, 0.02]}>
      <octahedronGeometry args={[0.09, 0]} />
      <meshPhysicalMaterial color="#bae6fd" roughness={0.04} clearcoat={1} />
    </mesh>
  </group>
);

/** Crusty Golden Supermarket Bread Loaf gripped snugly in Mascot's hand */
const BreadLoafProp3D: React.FC = () => (
  <group position={[0, 0.02, 0.02]} rotation={[0.15, 0, Math.PI / 2]}>
    <mesh castShadow>
      <capsuleGeometry args={[0.18, 0.56, 8, 14]} />
      <meshStandardMaterial color="#d97706" roughness={0.72} />
    </mesh>
    {/* Paper bakery wrap sleeve around middle */}
    <mesh position={[0, 0, 0]}>
      <cylinderGeometry args={[0.186, 0.186, 0.28, 12]} />
      <meshStandardMaterial color="#fef3c7" roughness={0.85} />
    </mesh>
  </group>
);

const GoldenKeyProp3D: React.FC = () => (
  <group position={[0, 0.06, 0.02]} rotation={[0, 0, -0.3]}>
    <mesh position={[0, 0.28, 0]} castShadow>
      <torusGeometry args={[0.19, 0.048, 10, 18]} />
      <meshStandardMaterial color="#facc15" metalness={0.92} roughness={0.14} />
    </mesh>
    <mesh position={[0, -0.05, 0]} castShadow>
      <cylinderGeometry args={[0.042, 0.042, 0.46, 10]} />
      <meshStandardMaterial color="#facc15" metalness={0.92} roughness={0.14} />
    </mesh>
    <mesh position={[0.09, -0.22, 0]}>
      <boxGeometry args={[0.18, 0.085, 0.045]} />
      <meshStandardMaterial color="#facc15" metalness={0.92} roughness={0.14} />
    </mesh>
  </group>
);

const MarriageCertProp3D: React.FC = () => (
  <group position={[0, 0.04, 0.02]}>
    <mesh castShadow>
      <boxGeometry args={[0.38, 0.5, 0.055]} />
      <meshStandardMaterial color="#dc2626" roughness={0.48} />
    </mesh>
    <mesh position={[0, 0.06, 0.032]}>
      <boxGeometry args={[0.25, 0.09, 0.02]} />
      <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
    </mesh>
  </group>
);

/** Animated 3D streaming cartoon blue teardrops mounted cleanly on `faceMount` for crying girls! */
const CryingTears3D: React.FC<{phaseOffset?: number}> = ({phaseOffset = 0}) => {
  const frame = useCurrentFrame();
  return (
    <group>
      {[-0.22, 0.22].map((ex, sideIdx) => (
        <group key={sideIdx}>
          {/* Shimmering tear puddle right under each eye */}
          <mesh position={[ex, 0.01, 0.64]} scale={[1.25, 0.75, 0.65]}>
            <sphereGeometry args={[0.075, 10, 8]} />
            <meshPhysicalMaterial
              color="#38bdf8"
              emissive="#0ea5e9"
              emissiveIntensity={0.35}
              roughness={0.08}
              clearcoat={1}
            />
          </mesh>
          {/* 4 continuous streaming teardrop droplets cascading down each cheek */}
          {[0, 1, 2, 3].map((dropIdx) => {
            const cycle = ((frame * 0.045 + dropIdx * 0.25 + phaseOffset + sideIdx * 0.12) % 1 + 1) % 1;
            const dy = -0.02 - cycle * 0.68;
            const dz = 0.65 + Math.sin(cycle * Math.PI) * 0.06;
            const r = 0.068 * (1 - cycle * 0.35);
            return (
              <mesh key={dropIdx} position={[ex + (sideIdx === 0 ? -0.02 : 0.02) * cycle, dy, dz]} scale={[0.85, 1.35, 0.85]}>
                <sphereGeometry args={[r, 10, 8]} />
                <meshPhysicalMaterial
                  color="#38bdf8"
                  emissive="#0284c7"
                  emissiveIntensity={0.4}
                  roughness={0.06}
                  clearcoat={1}
                />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
};

/** Crumpled white tissue held by crying heartbroken girls */
const TissueProp3D: React.FC = () => (
  <group position={[0, 0.02, 0.02]}>
    <mesh castShadow rotation={[0.2, 0.4, 0.3]}>
      <dodecahedronGeometry args={[0.2, 0]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.85} />
    </mesh>
  </group>
);

const DecoratedWeddingCar3D: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.6, 0.95, 5.2]} />
      <meshPhysicalMaterial color="#ffffff" roughness={0.2} clearcoat={0.95} />
    </mesh>
    <mesh position={[0, 1.58, -0.2]} castShadow>
      <boxGeometry args={[2.2, 0.85, 2.7]} />
      <meshPhysicalMaterial color="#bae6fd" roughness={0.18} clearcoat={0.95} />
    </mesh>
    {/* Pink Ribbon Stripes & Giant Heart/Floral Topper on Roof */}
    <mesh position={[0, 1.28, 1.4]}>
      <boxGeometry args={[0.28, 0.06, 2.2]} />
      <meshStandardMaterial color="#ec4899" roughness={0.38} />
    </mesh>
    <mesh position={[0, 2.38, -0.2]}>
      <sphereGeometry args={[0.45, 14, 14]} />
      <meshStandardMaterial color="#ec4899" roughness={0.35} />
    </mesh>
    {[
      [-1.3, 0.42, 1.5],
      [1.3, 0.42, 1.5],
      [-1.3, 0.42, -1.5],
      [1.3, 0.42, -1.5],
    ].map(([wx, wy, wz], i) => (
      <mesh key={i} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.28, 16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.75} />
      </mesh>
    ))}
  </group>
);

const WeddingFloralArch3D: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    {[-2.5, 2.5].map((px, i) => (
      <mesh key={i} position={[px, 2.4, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.2, 4.8, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
    ))}
    <mesh position={[0, 4.8, 0]} castShadow>
      <torusGeometry args={[2.5, 0.22, 12, 24, Math.PI]} />
      <meshStandardMaterial color="#f472b6" roughness={0.5} />
    </mesh>
  </group>
);

const CONFETTI_COLORS = ['#ec4899', '#facc15', '#ffffff', '#f472b6', '#38bdf8'];
const ConfettiRain3D: React.FC<{count?: number}> = ({count = 56}) => {
  const frame = useCurrentFrame();
  return (
    <group>
      {Array.from({length: count}).map((_, i) => {
        const seed = (i * 9301 + 49297) % 233280;
        const rx = ((seed % 100) / 100 - 0.5) * 16.0;
        const rz = (((seed * 7) % 100) / 100 - 0.5) * 18.0;
        const speed = 0.055 + (i % 5) * 0.012;
        const startY = ((i * 1.73) % 11.5) + 1.0;
        const y = (((startY - frame * speed) % 11.5) + 11.5) % 11.5 + 0.5;
        return (
          <mesh key={i} position={[rx, y, rz]} rotation={[frame * 0.08 + i, frame * 0.11 + i * 0.7, i * 0.5]}>
            <boxGeometry args={[0.22, 0.02, 0.14]} />
            <meshBasicMaterial color={CONFETTI_COLORS[i % CONFETTI_COLORS.length]} />
          </mesh>
        );
      })}
    </group>
  );
};

// ==================== ENGINE V14.5 DIVERSE FEMININE CAST PRESETS ====================

const BRIDE_WHITE_A: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'weddingGown',
  headwear: 'longWavyHair',
  hairColor: '#1f1612',
  feminineFace: true,
  primaryColor: '#ffffff',
  secondaryColor: '#f8fafc',
  accentColor: '#f472b6',
  skinColor: '#6E442C',
};

const BRIDE_WHITE_B: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'weddingGown',
  headwear: 'highPonytail',
  hairColor: '#eab308',
  feminineFace: true,
  primaryColor: '#fffbeb',
  secondaryColor: '#ffffff',
  accentColor: '#ec4899',
  skinColor: '#F2CCA8',
};

const BRIDE_WHITE_C: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'weddingGown',
  headwear: 'shoulderBob',
  hairColor: '#18181b',
  feminineFace: true,
  primaryColor: '#ffffff',
  secondaryColor: '#f1f5f9',
  accentColor: '#facc15',
  skinColor: '#8D5A3C',
};

const BRIDE_WHITE_D: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'weddingGown',
  headwear: 'longWavyHair',
  hairColor: '#9a3412',
  feminineFace: true,
  primaryColor: '#fdf2f8',
  secondaryColor: '#ffffff',
  accentColor: '#f43f5e',
  skinColor: '#F3C9A6',
};

const BRIDE_WHITE_E: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'weddingGown',
  headwear: 'highPonytail',
  hairColor: '#451a03',
  feminineFace: true,
  primaryColor: '#ffffff',
  secondaryColor: '#f8fafc',
  accentColor: '#c084fc',
  skinColor: '#E5B48B',
};

const CASHIER_GIRL_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cashierApron',
  headwear: 'highPonytail',
  hairColor: '#3b2114',
  feminineFace: true,
  primaryColor: '#16a34a',
  secondaryColor: '#1e293b',
  accentColor: '#fde047',
  skinColor: '#8D5A3C',
};

const RICH_BRIDE_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'chicDress',
  headwear: 'longWavyHair',
  hairColor: '#eab308',
  feminineFace: true,
  wearingShades: true,
  primaryColor: '#ec4899',
  secondaryColor: '#ffffff',
  accentColor: '#facc15',
  skinColor: '#F3C9A6',
};

const OFFICIANT_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'weddingTux',
  headwear: 'shortQuiff',
  primaryColor: '#1e293b',
  secondaryColor: '#0f172a',
  accentColor: '#dc2626',
  skinColor: '#5C3824',
};

/** Mascot's Interior Living Room with Window Showing Crowded Suburban Houses + Brides Outside */
const MascotSafeHouseRoom3D: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[16, 16]} />
      <meshStandardMaterial color="#d97706" roughness={0.65} />
    </mesh>
    {/* Walls framing big front window looking out onto the town! */}
    <mesh position={[-4.8, 3.8, -4.0]} receiveShadow>
      <boxGeometry args={[5.4, 7.6, 0.4]} />
      <meshStandardMaterial color="#fef3c7" roughness={0.8} />
    </mesh>
    <mesh position={[4.8, 3.8, -4.0]} receiveShadow>
      <boxGeometry args={[5.4, 7.6, 0.4]} />
      <meshStandardMaterial color="#fef3c7" roughness={0.8} />
    </mesh>
    <mesh position={[0, 1.0, -4.0]} receiveShadow>
      <boxGeometry args={[4.6, 2.0, 0.4]} />
      <meshStandardMaterial color="#fef3c7" roughness={0.8} />
    </mesh>
    <mesh position={[0, 6.6, -4.0]} receiveShadow>
      <boxGeometry args={[4.6, 2.0, 0.4]} />
      <meshStandardMaterial color="#fef3c7" roughness={0.8} />
    </mesh>
    {/* Wooden window frame trim */}
    <mesh position={[0, 3.8, -3.76]}>
      <boxGeometry args={[0.14, 3.6, 0.1]} />
      <meshStandardMaterial color="#78350f" roughness={0.65} />
    </mesh>
  </group>
);

// ==================== WIDE-ANGLE CHASE & SUPERMARKET CAMERA CONTROLLER ====================

const MarryMeCameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();

  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    let pos: [number, number, number] = [0, 5.4, 15.0];
    let look: [number, number, number] = [0, 2.4, -4.0];
    let fov = 56;

    if (frame < CUTS.chaseColdEnd) {
      // Scene 1: WIDE-ANGLE Suburban Town Chase! Shows 20+ houses while Mascot runs toward camera chased by 8 brides!
      const t = frame / CUTS.chaseColdEnd;
      const mascotZ = interpolate(t, [0, 1], [-18, 6]);
      pos = [Math.sin(t * Math.PI) * 1.6, 5.5 - t * 0.5, mascotZ + 11.4];
      look = [0, 2.3, mascotZ - 3.6];
      fov = 58;
    } else if (frame < CUTS.marketEnd) {
      // Scene 2: REAL SUPERMARKET INTERIOR!
      // Beat A (0..125): Checkout counter — Mascot holds bread & Cashier vaults counter with diamond ring!
      // Beat B (125..172): Smooth pan-left tracking Mascot sprinting toward glass EXIT doors as 5 brides rush in!
      // Beat C (172..298, starting right at 8.0s = frame 480!): Camera frames Mascot fallen on floor TRAPPED between 5 brides & Cashier (+ comedic impact thud shake)!
      const s = frame - CUTS.chaseColdEnd;
      const panAlpha = interpolate(s, [120, 185], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
      const pushIn = interpolate(s, [0, 105], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const thudElapsed = frame - 480;
      const thudShake =
        thudElapsed >= 0 && thudElapsed < 12
          ? Math.sin(thudElapsed * 2.6) * (1 - thudElapsed / 12) * 0.22
          : 0;
      pos = [
        interpolate(panAlpha, [0, 1], [-3.3 + pushIn * 0.4, -1.7]) + thudShake * 0.5,
        interpolate(panAlpha, [0, 1], [4.15, 5.25]) + thudShake,
        interpolate(panAlpha, [0, 1], [5.8 - pushIn * 0.5, 8.4]),
      ];
      look = [
        interpolate(panAlpha, [0, 1], [1.4, -3.3]),
        interpolate(panAlpha, [0, 1], [2.5, 1.55]),
        interpolate(panAlpha, [0, 1], [-3.8, -2.0]),
      ];
      fov = interpolate(panAlpha, [0, 1], [58, 62]);
    } else if (frame < CUTS.yardsEnd) {
      // Scene 3: High Wide Drone Angle at Cross-Street Intersection — Brides pouring out of EVERY yard!
      const t = (frame - CUTS.marketEnd) / (CUTS.yardsEnd - CUTS.marketEnd);
      const mascotZ = interpolate(t, [0, 1], [-26, -6]);
      pos = [-2.5 + t * 5.0, 6.7, mascotZ + 13.4];
      look = [0, 2.2, mascotZ - 3.2];
      fov = 58;
    } else if (frame < CUTS.carEnd) {
      // Scene 4: Wide Avenue — Jeweler + Decorated Wedding Car & Officiant clearly visible!
      const t = (frame - CUTS.yardsEnd) / (CUTS.carEnd - CUTS.yardsEnd);
      const mascotZ = interpolate(t, [0, 1], [-16, 4]);
      pos = [2.6 - t * 2.4, 6.1, mascotZ + 14.0];
      look = [0.2, 2.3, mascotZ - 4.0];
      fov = 59;
    } else if (frame < CUTS.insideEnd) {
      // Scene 5: Safe inside house (window clearly shows crowded town + brides peeking outside!)
      const t = (frame - CUTS.carEnd) / (CUTS.insideEnd - CUTS.carEnd);
      pos = [0.6 - t * 0.6, 3.2, 8.6 - t * 1.0];
      look = [0, 2.8, -1.2];
      fov = 48;
    } else if (frame < CUTS.richOfferEnd) {
      // Scene 6: Wide Driveway — Rich Girl in chic pink dress pulls up in Solid Gold Sports Car holding Golden Key!
      const t = (frame - CUTS.insideEnd) / (CUTS.richOfferEnd - CUTS.insideEnd);
      pos = [-1.8 + t * 2.8, 3.9, 13.0 - t * 1.4];
      look = [0.0, 2.5, -0.4];
      fov = 54;
    } else {
      // Scene 7: Grand Wide-Angle Town Square Wedding Finale (clearly shows crying heartbroken girls flanking happy couple!)
      const t = Easing.out(Easing.cubic)((frame - CUTS.richOfferEnd) / (CUTS.total - CUTS.richOfferEnd));
      pos = [-1.4 + t * 1.4, 4.5 - t * 0.35, 15.0 - t * 2.1];
      look = [0, 2.55, -1.8];
      fov = 58 - t * 3;
    }

    cam.position.set(pos[0], pos[1], pos[2]);
    cam.fov = fov;
    cam.updateProjectionMatrix();
    cam.lookAt(look[0], look[1], look[2]);
  }, [camera, frame]);

  return null;
};

// ==================== MAIN 3D WORLD ====================

const MarryMeWorld3D: React.FC = () => {
  const frame = useCurrentFrame();
  const mouthAny = getMouthOpen(frame);
  const mouthMascot = getMouthOpen(frame, 'mascot');

  const inColdChase = frame < CUTS.chaseColdEnd;
  const inMarket = frame >= CUTS.chaseColdEnd && frame < CUTS.marketEnd;
  const inYards = frame >= CUTS.marketEnd && frame < CUTS.yardsEnd;
  const inCar = frame >= CUTS.yardsEnd && frame < CUTS.carEnd;
  const inInside = frame >= CUTS.carEnd && frame < CUTS.insideEnd;
  const inRichOffer = frame >= CUTS.insideEnd && frame < CUTS.richOfferEnd;
  const inFinale = frame >= CUTS.richOfferEnd;

  // Dynamic world-space Z positions for sprinting Mascot & chasing Brides!
  const chaseMascotZ = inColdChase
    ? interpolate(frame, [0, CUTS.chaseColdEnd - 1], [-18, 6])
    : inYards
      ? interpolate(frame, [CUTS.marketEnd, CUTS.yardsEnd - 1], [-26, -6])
      : inCar
        ? interpolate(frame, [CUTS.yardsEnd, CUTS.carEnd - 1], [-16, 4])
        : 0;

  // Natural nervous shoulder-check glance while sprinting away from the brides!
  const chaseShoulderGlance = Math.sin(frame * 0.095) * 0.58;

  const yardConvergeX = inYards
    ? interpolate(frame, [CUTS.marketEnd, CUTS.yardsEnd - 1], [9.2, 2.8])
    : 5.0;

  // ==================== SCENE 2: SUPERMARKET CHOREOGRAPHY ====================
  const mktFrame = Math.max(0, frame - CUTS.chaseColdEnd);

  // Mascot:
  // 0..78: walks calmly to checkout holding bread
  // 78..130: recoils from vaulting cashier
  // 130..164: pivots 180° & sprints toward glass EXIT door
  // 164..182 (hits floor right at 8.0s = frame 480!): TRIPS & FALLS BACKWARD ONTO FLOOR TRAPPED between 5 Brides & Cashier!
  const mascotMktX =
    mktFrame < 78
      ? interpolate(mktFrame, [0, 78], [-1.9, 0.45], {easing: Easing.out(Easing.quad)})
      : mktFrame < 130
        ? interpolate(mktFrame, [78, 112], [0.45, -0.35], {
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.cubic),
          })
        : mktFrame < 170
          ? interpolate(mktFrame, [130, 170], [-0.35, -4.35], {
              extrapolateRight: 'clamp',
              easing: Easing.out(Easing.quad),
            })
          : interpolate(mktFrame, [170, 260], [-4.35, -4.05], {
              extrapolateRight: 'clamp',
              easing: Easing.out(Easing.quad),
            });
  const mascotMktZ =
    mktFrame < 78
      ? interpolate(mktFrame, [0, 78], [-2.1, -3.7])
      : mktFrame < 130
        ? -3.7
        : interpolate(mktFrame, [130, 172], [-3.7, -1.7], {extrapolateRight: 'clamp'});
  const mascotMktRotY =
    mktFrame < 126
      ? 1.32
      : interpolate(mktFrame, [126, 148], [1.32, -1.18], {
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        });
  // Backward comic floor fall right at 8.0s (frame 480 = mktFrame 172!) with bouncy landing on floor!
  const mascotFallAlpha = interpolate(mktFrame, [162, 184], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.bounce),
  });
  const mascotFallPitch = -1.28 * mascotFallAlpha;
  const mascotFallY = 0.58 * mascotFallAlpha;
  const mascotMktPose =
    mktFrame < 78
      ? 'walk'
      : mktFrame < 130
        ? 'recoil'
        : mktFrame < 168
          ? 'run'
          : 'shocked';
  const mascotMktMood = mktFrame < 78 ? 'chill' : 'shocked';
  // Once fallen & trapped on the floor, head snaps left-and-right in pure panic between Brides & Cashier!
  const mascotMktHeadYaw =
    mktFrame >= 172
      ? Math.sin((mktFrame - 172) * 0.24) * 0.72
      : mktFrame >= 145
        ? Math.sin((mktFrame - 145) * 0.14) * 0.48
        : mktFrame >= 78
          ? -0.15
          : 0;

  // Cashier: stands behind checkout counter (0..72) -> VAULTS cleanly over counter (72..122) -> corners fallen Mascot cleanly at x=+1.1 (ZERO clipping!)
  const cashierX =
    mktFrame < 135
      ? interpolate(mktFrame, [72, 122], [4.5, 1.55], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        })
      : interpolate(mktFrame, [135, 205], [1.55, 1.1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.quad),
        });
  const cashierZ =
    mktFrame < 135
      ? -3.8
      : interpolate(mktFrame, [135, 205], [-3.8, -2.1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const cashierVaultArc =
    mktFrame >= 72 && mktFrame <= 122
      ? Math.sin(((mktFrame - 72) / (122 - 72)) * Math.PI) * 1.55
      : 0;
  const cashierPose =
    mktFrame < 72
      ? 'idle'
      : mktFrame < 120
        ? 'cheerJump'
        : mktFrame < 210 && mktFrame >= 135
          ? 'run'
          : 'dramaticPoint';

  // 5 Brides rushing straight through the open glass EXIT doors & closing in to trap Mascot!
  const doorRushProgress = interpolate(mktFrame, [118, 250], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  // ==================== SCENE 5 & 6: SAFE HOUSE + RICH GIRL OFFER ====================
  const safeHouseElapsed = Math.max(0, frame - CUTS.carEnd);
  const safeHouseGlanceYaw =
    safeHouseElapsed > 55 && safeHouseElapsed < 125
      ? Math.sin(((safeHouseElapsed - 55) / 70) * Math.PI) * 0.72
      : 0;

  const richElapsed = Math.max(0, frame - CUTS.insideEnd);
  const richCarX = inRichOffer
    ? interpolate(richElapsed, [0, 58], [-11.0, 2.4], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    : 2.4;

  // Natural Mascot double-take reaction during Rich Girl's offer:
  // Looks skeptical at her -> glances back at solid gold car -> double-take back -> nods approvingly -> smug wink!
  const richMascotHeadYaw =
    richElapsed < 65
      ? 0.25
      : richElapsed < 135
        ? interpolate(richElapsed, [65, 95, 135], [0.25, -0.52, 0.35])
        : 0.28;
  const richMascotNodPitch =
    richElapsed >= 150 && richElapsed <= 240
      ? Math.sin((richElapsed - 150) * 0.24) * 0.22
      : 0;
  const richMascotMood = richElapsed < 105 ? 'chill' : 'smug';
  const richMascotPose = richElapsed > CUTS.richOfferEnd - CUTS.insideEnd - 65 ? 'winkIdle' : 'smugFold';

  // ==================== SCENE 7: GRAND WEDDING FINALE ====================
  const finaleWalkZ = inFinale
    ? interpolate(frame, [CUTS.richOfferEnd, CUTS.total - 95], [-5.2, 2.0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 2.0;

  // Spaced strictly >= 2.2 units apart in X/Z so flared wedding gowns NEVER clip or overlap!
  const brideList = [
    {props: BRIDE_WHITE_A, dx: -2.4, dz: -4.2, ring: true},
    {props: BRIDE_WHITE_B, dx: 2.4, dz: -4.6, ring: false},
    {props: BRIDE_WHITE_C, dx: -0.2, dz: -6.8, ring: false},
    {props: BRIDE_WHITE_D, dx: 2.9, dz: -7.6, ring: true},
    {props: BRIDE_WHITE_E, dx: -3.2, dz: -8.2, ring: false},
    {props: BRIDE_WHITE_B, dx: 1.4, dz: -10.2, ring: true},
    {props: BRIDE_WHITE_A, dx: -1.6, dz: -10.8, ring: false},
    {props: BRIDE_WHITE_D, dx: 3.4, dz: -11.8, ring: false},
  ];

  const supermarketDoorBrides = [
    {props: BRIDE_WHITE_A, offsetX: 0.0, z: -1.6, ring: true},
    {props: BRIDE_WHITE_B, offsetX: -2.3, z: -3.5, ring: false},
    {props: BRIDE_WHITE_C, offsetX: -2.4, z: 0.5, ring: false},
    {props: BRIDE_WHITE_D, offsetX: -4.6, z: -2.4, ring: true},
    {props: BRIDE_WHITE_E, offsetX: -4.8, z: -0.2, ring: false},
  ];

  return (
    <>
      <MarryMeCameraRig />
      <ArtisticCinemaLightingV13 preset="goldenDay" exposure={inMarket ? 1.12 : 1.06} />
      <ArtisticSkyDomeV13 mood="goldenDay" />

      {/* Environment Switching: Living Suburban Town OR Full 3D Supermarket Interior OR Safe House! */}
      {inMarket ? (
        <>
          <TownSupermarketInteriorV14 />
          {/* Bright sunlit sidewalk & grass safely OUTSIDE the glass EXIT wall (x < -9.6, zero house intrusion!) */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-24, -0.02, -2]} receiveShadow>
            <planeGeometry args={[28, 36]} />
            <meshStandardMaterial color="#86efac" roughness={0.9} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-13.5, 0.0, -2]} receiveShadow>
            <planeGeometry args={[7.8, 24]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
          </mesh>
        </>
      ) : inInside ? (
        <>
          <group position={[0, 0, -18]}>
            <LivingSuburbanTownV14 />
          </group>
          <MascotSafeHouseRoom3D />
          {/* 3 Brides eagerly peeking outside Mascot's front living-room window! */}
          {[
            {props: BRIDE_WHITE_A, x: -1.5, z: -6.8},
            {props: BRIDE_WHITE_B, x: 0.1, z: -7.2},
            {props: BRIDE_WHITE_D, x: 1.6, z: -6.8},
          ].map((wb, i) => (
            <ModernRobloxCharacter
              key={`win_bride_${i}`}
              {...wb.props}
              position={[wb.x, 0, wb.z]}
              pose="wave"
              mood="laugh"
              phaseOffset={i * 0.4}
              smoothPhysics
              boneProps={{headTop: <WeddingVeil3D />, rightHand: <BouquetProp3D />}}
              rightHandGrip="uprightCup"
            />
          ))}
        </>
      ) : (
        <LivingSuburbanTownV14 />
      )}

      {/* SCENES 1, 3 & 4: WIDE-ANGLE SUBURBAN CHASES */}
      {(inColdChase || inYards || inCar) && (
        <>
          <GroundedShadow position={[0, 0, chaseMascotZ]} radius={1.15} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, 0, chaseMascotZ]}
            pose="run"
            autoGaitSpeed={7.2}
            mood="shocked"
            headLookAtYaw={chaseShoulderGlance}
            mouthOpen={mouthMascot || mouthAny}
            smoothPhysics
          />

          {/* 8 Diverse Feminine Brides in Sculpted Wedding Gowns Sprinting Down the Suburban Boulevard! */}
          {brideList.map((b, i) => (
            <ModernRobloxCharacter
              key={i}
              {...b.props}
              position={[b.dx, 0, chaseMascotZ + b.dz]}
              pose="run"
              autoGaitSpeed={7.0}
              mood="laugh"
              phaseOffset={i * 0.25}
              smoothPhysics
              boneProps={{
                headTop: <WeddingVeil3D />,
                rightHand: b.ring ? <RingBoxProp3D /> : <BouquetProp3D />,
              }}
              rightHandGrip="pointForward"
            />
          ))}

          {/* Scene 3 Extra: Brides jumping out of Left & Right Front Yards onto the street! */}
          {inYards && (
            <>
              <ModernRobloxCharacter
                {...BRIDE_WHITE_C}
                position={[-yardConvergeX, 0, chaseMascotZ - 1.5]}
                rotation={[0, 1.1, 0]}
                pose="run"
                autoGaitSpeed={6.5}
                mood="happy"
                smoothPhysics
                boneProps={{headTop: <WeddingVeil3D />, rightHand: <BouquetProp3D />}}
                rightHandGrip="pointForward"
              />
              <ModernRobloxCharacter
                {...BRIDE_WHITE_B}
                position={[yardConvergeX, 0, chaseMascotZ - 2.2]}
                rotation={[0, -1.1, 0]}
                pose="run"
                autoGaitSpeed={6.5}
                mood="laugh"
                smoothPhysics
                boneProps={{headTop: <WeddingVeil3D />, rightHand: <RingBoxProp3D />}}
                rightHandGrip="pointForward"
              />
            </>
          )}

          {/* Scene 4 Extra: Decorated Wedding Car + Running Officiant clearly visible beside brides! */}
          {inCar && (
            <>
              <DecoratedWeddingCar3D position={[4.6, 0, chaseMascotZ - 4.8]} />
              <ModernRobloxCharacter
                {...OFFICIANT_PROPS}
                position={[-4.2, 0, chaseMascotZ - 3.6]}
                pose="run"
                autoGaitSpeed={6.8}
                mood="happy"
                mouthOpen={mouthAny}
                smoothPhysics
                boneProps={{rightHand: <MarriageCertProp3D />}}
                rightHandGrip="pointForward"
              />
            </>
          )}
        </>
      )}

      {/* SCENE 2: FULL SUPERMARKET INTERIOR — BREAD + CASHIER COUNTER VAULT + TRAPPED FALL AT 8.0s! */}
      {inMarket && (
        <>
          <GroundedShadow position={[mascotMktX, 0, mascotMktZ]} radius={mascotFallAlpha > 0.3 ? 1.55 : 1.1} />
          {/* Nested yaw -> local backward fall pitch so Mascot tumbles cleanly onto his back with zero floor clipping! */}
          <group position={[mascotMktX, mascotFallY, mascotMktZ]} rotation={[0, mascotMktRotY, 0]}>
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[0, 0, 0]}
              rotation={[mascotFallPitch, 0, 0]}
              pose={mascotMktPose}
              autoGaitSpeed={mascotMktPose === 'run' ? 7.2 : mascotMktPose === 'walk' ? 4.2 : 0}
              mood={mascotMktMood}
              headLookAtYaw={mascotMktHeadYaw}
              mouthOpen={mouthAny}
              smoothPhysics
              boneProps={{rightHand: <BreadLoafProp3D />}}
              rightHandGrip="carryUnderArm"
            />
          </group>

          {/* Cashier Girl in Grocery Apron + High Ponytail vaulting counter & closing in on trapped Mascot! */}
          <GroundedShadow position={[cashierX, 0, cashierZ]} radius={1.05} />
          <ModernRobloxCharacter
            {...CASHIER_GIRL_PROPS}
            position={[cashierX, cashierVaultArc, cashierZ]}
            rotation={[0, -1.55, 0]}
            pose={cashierPose}
            autoGaitSpeed={cashierPose === 'run' ? 6.2 : 0}
            mood="laugh"
            mouthOpen={mouthAny}
            smoothPhysics
            boneProps={{rightHand: <RingBoxProp3D />}}
            rightHandGrip="pointForward"
          />

          {/* 5 Brides in Sculpted Wedding Gowns Rushing Through Glass EXIT Door & Boxing Mascot In! */}
          {supermarketDoorBrides.map((sb, i) => (
            <ModernRobloxCharacter
              key={`door_bride_${i}`}
              {...sb.props}
              position={[-11.8 + doorRushProgress * 5.9 + sb.offsetX, 0, sb.z]}
              rotation={[0, 1.52, 0]}
              pose={doorRushProgress > 0.94 ? 'dramaticPoint' : 'run'}
              autoGaitSpeed={doorRushProgress > 0.94 ? 0 : 6.8}
              mood="laugh"
              phaseOffset={i * 0.28}
              smoothPhysics
              boneProps={{
                headTop: <WeddingVeil3D />,
                rightHand: sb.ring ? <RingBoxProp3D /> : <BouquetProp3D />,
              }}
              rightHandGrip="pointForward"
            />
          ))}
        </>
      )}

      {/* SCENE 5: SAFE INSIDE HOUSE (Relieved Mascot glancing nervously toward brides outside window!) */}
      {inInside && (
        <ModernRobloxCharacter
          {...CHANNEL_MASCOT_PROPS}
          position={[0, 0, 0.2]}
          pose={safeHouseElapsed < 75 ? 'facepalm' : 'smugFold'}
          mood={safeHouseElapsed < 55 ? 'chill' : 'smug'}
          headLookAtYaw={safeHouseGlanceYaw}
          mouthOpen={mouthMascot}
          smoothPhysics
          autoBlink
        />
      )}

      {/* SCENE 6: RICHEST GIRL IN CHIC PINK DRESS PULLS UP IN GOLD CAR WITH GOLDEN MANSION KEY! */}
      {inRichOffer && (
        <>
          <GoldenSportsCar3D position={[richCarX, 0, -3.8]} rotation={[0, -0.25, 0]} scale={0.95} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[-1.4, 0, 1.1]}
            rotation={[0, 0.42, 0]}
            pose={richMascotPose}
            mood={richMascotMood}
            headLookAtYaw={richMascotHeadYaw}
            headLookAtPitch={richMascotNodPitch}
            mouthOpen={mouthAny}
            smoothPhysics
            autoBlink
          />
          <ModernRobloxCharacter
            {...RICH_BRIDE_PROPS}
            position={[1.2, 0, 1.0]}
            rotation={[0, -0.42, 0]}
            pose="dramaticPoint"
            mood="happy"
            mouthOpen={mouthAny}
            smoothPhysics
            boneProps={{
              rightHand: <GoldenKeyProp3D />,
            }}
            rightHandGrip="pointForward"
          />
        </>
      )}

      {/* SCENE 7: GRAND TOWN SQUARE WEDDING FINALE — SLEEK BLACK TUXEDO & FAIRYTALE WEDDING GOWN! */}
      {inFinale && (
        <>
          <WeddingFloralArch3D position={[0, 0, -5.0]} />
          <GoldenSportsCar3D position={[-5.6, 0, -6.5]} rotation={[0, 0.5, 0]} scale={0.85} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            outfitPreset="weddingTux"
            primaryColor="#111827"
            secondaryColor="#0f172a"
            accentColor="#facc15"
            position={[-1.15, 0, finaleWalkZ]}
            pose={frame > CUTS.total - 95 ? 'winkIdle' : 'walk'}
            autoGaitSpeed={frame > CUTS.total - 95 ? 0 : 4.2}
            mood="smug"
            mouthOpen={mouthMascot}
            winkRightEye={frame > CUTS.total - 75}
            smoothPhysics
            autoBlink
          />
          <ModernRobloxCharacter
            {...RICH_BRIDE_PROPS}
            outfitPreset="weddingGown"
            wearingShades={false}
            primaryColor="#ffffff"
            secondaryColor="#ffffff"
            accentColor="#facc15"
            position={[1.15, 0, finaleWalkZ]}
            pose={frame > CUTS.total - 95 ? 'wave' : 'walk'}
            autoGaitSpeed={frame > CUTS.total - 95 ? 0 : 4.2}
            mood="happy"
            smoothPhysics
            boneProps={{headTop: <WeddingVeil3D />, rightHand: <BouquetProp3D />}}
            rightHandGrip="uprightCup"
          />
          {/* Heartbroken Other Town Girls in Their Wedding Dresses SOBBING & CRYING with 3D Blue Tears (ZERO knee clipping!) */}
          {brideList.slice(0, 6).map((b, i) => {
            const side = i % 2 === 0 ? -1 : 1;
            const row = Math.floor(i / 2);
            const sobShakeYaw = Math.sin(frame * 0.26 + i * 1.4) * 0.16;
            const sobHeadPitch = 0.22 + Math.sin(frame * 0.2 + i) * 0.08;
            return (
              <ModernRobloxCharacter
                key={`fin_${i}`}
                {...b.props}
                outfitPreset="weddingGown"
                position={[side * (3.4 + row * 0.8), 0, -0.1 - row * 2.5]}
                rotation={[0, -side * 0.45, 0]}
                pose={row === 1 ? 'facepalm' : 'idle'}
                mood="sad"
                headLookAtYaw={sobShakeYaw}
                headLookAtPitch={sobHeadPitch}
                phaseOffset={i * 0.35}
                smoothPhysics
                boneProps={{
                  headTop: <WeddingVeil3D />,
                  faceFront: <CryingTears3D phaseOffset={i * 0.23} />,
                  rightHand: <TissueProp3D />,
                }}
                rightHandGrip="uprightCup"
              />
            );
          })}
          <ConfettiRain3D count={60} />
        </>
      )}
    </>
  );
};

// ==================== MAIN COMPOSITION ====================

export const InThisTownEveryoneMarryMe: React.FC = () => {
  const frame = useCurrentFrame();

  const snapFlash =
    frame >= CUTS.richOfferEnd && frame <= CUTS.richOfferEnd + 9
      ? interpolate(frame, [CUTS.richOfferEnd, CUTS.richOfferEnd + 9], [0.75, 0], {
          extrapolateRight: 'clamp',
        })
      : 0;

  const impactFrames = useMemo(
    () => [
      0,
      CUTS.chaseColdEnd,
      CUTS.richOfferEnd,
      ...HUSS_EVENTS.map((h) => h.startFrame),
    ],
    [],
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#38bdf8'}}>
      {/* Continuous Classic In This Town Song */}
      <Audio src={staticFile('audio/marry_me_v14/classic_bgm_loop.wav')} volume={0.23} />

      {/* Sample-Accurate Master VO + HUSS Track (ZERO drift!) */}
      <Audio src={staticFile('audio/marry_me_v14/vo_master.wav')} volume={1.0} />

      {/* Impact SFX */}
      <Sequence from={0} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.8} />
      </Sequence>
      {/* Comedic floor fall thud right at 8.0s (frame 480) when Mascot trips trapped between Brides & Cashier! */}
      <Sequence from={478} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.82} />
      </Sequence>
      <Sequence from={CUTS.richOfferEnd} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.88} />
      </Sequence>
      <Sequence from={CUTS.richOfferEnd + 8} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.chaChing.src)} volume={0.78} />
      </Sequence>
      {/* Sad comedic boowomp as all the other brides burst into tears at the wedding! */}
      <Sequence from={CUTS.richOfferEnd + 32} durationInFrames={50}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.42} />
      </Sequence>
      <Sequence from={Math.max(0, CUTS.total - 75)} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.82} />
      </Sequence>

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 58, near: 0.03, far: 2500, position: [0, 5.4, 15.0]}}
      >
        <MarryMeWorld3D />
      </ThreeCanvas>

      <CinemaLookOverlayV13 mood="goldenDay" />

      {(frame < L02.startFrame || (frame >= CUTS.richOfferEnd && frame < CUTS.richOfferEnd + 36)) && (
        <MangaSpeedLines mode="radial" color="#f472b6" opacity={0.32} />
      )}

      <ViralCaptions lines={LINES} maxWordsPerChunk={2} bottom="24%" locale="en-US" />

      {snapFlash > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#ffffff',
            opacity: snapFlash,
            pointerEvents: 'none',
            zIndex: 70,
          }}
        />
      )}

      <ChromaticImpactOverlay impactFrames={impactFrames} durationFrames={5} />
    </AbsoluteFill>
  );
};
