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
import manifestJson from '../../public/audio/rainbow_town_v3/manifest.json';
import voRmsJson from '../../public/audio/rainbow_town_v3/vo_rms.json';
import {SFX_FILES} from '../audio/SFXRegistry';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {
  ModernRobloxCharacter,
  type ModernRobloxCharacterProps,
} from '../components/ModernRobloxCharacter';
import {ArtisticCinemaLightingV13} from '../lighting/ArtisticCinemaLightingV13';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {ArtisticSkyDomeV13} from '../locations/ArtisticSkyDomeV13';
import {
  ArtisticTree3D,
  CinemaLookOverlayV13,
} from '../locations/ArtisticWorldAssetsV13';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions, type ViralCaptionLine} from '../vfx/ViralCaptionEngine';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';

interface RainbowV3Line extends ViralCaptionLine {
  file: string;
  durationSec: number;
  frames60: number;
}

interface HussEvent {
  startFrame: number;
  endFrame: number;
  afterLine: string;
}

interface RainbowV3Manifest {
  fps: number;
  totalFrames: number;
  totalSec: number;
  lines: RainbowV3Line[];
  hussEvents: HussEvent[];
}

const MANIFEST = manifestJson as RainbowV3Manifest;
const VO_RMS = voRmsJson as Record<string, number[]>;
const LINES = MANIFEST.lines;
const HUSS_EVENTS = MANIFEST.hussEvents;

export const IN_THIS_TOWN_EVERYONE_GAY_DURATION = MANIFEST.totalFrames;

const L01 = LINES[0]; // Cold-open: Knocked on door for makeup -> slammed shut & said NO! + HUSS
const L02 = LINES[1]; // "Because in this town, literally everyone is gay!" -> Wide City Reveal!
const L03 = LINES[2]; // Slay Cafe + gym bros sipping pink lattes + HUSS
const L04 = LINES[3]; // Real Barlar Sokagi + neon lights + bodyguards + HUSS HUSS
const L05 = LINES[4]; // Fashion police disco cruiser driving in + sidewalk upgrade + HUSS
const L06 = LINES[5]; // Rainbow crosswalk runway + 10/10 judges
const L07 = LINES[6]; // Except me -> plain grey hoodie + glowing Gay Bar window
const L08 = LINES[7]; // Came back with free iced coffee & VIP past bodyguards -> Deal! + HUSS
const L09 = LINES[8]; // Friday night Rainbow Runway Best Dressed Finale! + HUSS

const CUTS = {
  doorSlamFrame: Math.max(10, L01.endFrame - 24),
  coldOpenEnd: L02.startFrame,
  wideRevealEnd: L03.startFrame,
  cafeEnd: L04.startFrame,
  barStreetEnd: L05.startFrame,
  policeUpgradeFrame: L05.startFrame + Math.round((L06.startFrame - L05.startFrame) * 0.54),
  policeEnd: L06.startFrame,
  crosswalkEnd: L07.startFrame,
  exceptMeEnd: L08.startFrame,
  makeoverEnd: L09.startFrame,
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

// ==================== SHARED TEXTURE & NEON SIGN HELPERS ====================

const signTexCache = new Map<string, THREE.CanvasTexture>();
function getNeonSignTexture(
  title: string,
  bg: string,
  border: string,
  textColor: string,
): THREE.CanvasTexture {
  const key = `${title}_${bg}_${border}_${textColor}`;
  const existing = signTexCache.get(key);
  if (existing) return existing;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = border;
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = textColor;
  ctx.font = '900 62px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 84);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  signTexCache.set(key, tex);
  return tex;
}

const NeonSignBoard3D: React.FC<{
  text: string;
  bg?: string;
  border?: string;
  textColor?: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  size?: [number, number];
}> = ({
  text,
  bg = '#4a044e',
  border = '#f472b6',
  textColor = '#ffffff',
  position,
  rotation = [0, 0, 0],
  size = [4.6, 1.45],
}) => {
  const tex = useMemo(
    () => getNeonSignTexture(text, bg, border, textColor),
    [text, bg, border, textColor],
  );
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[size[0] + 0.16, size[1] + 0.16, 0.14]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={size} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
};

// ==================== CUSTOM BONE-LOCKED PROPS ====================

const IcedLatteProp3D: React.FC<{drinkColor?: string; strawColor?: string}> = ({
  drinkColor = '#86efac',
  strawColor = '#ec4899',
}) => (
  <group position={[0, -0.06, 0.04]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.16, 0.12, 0.38, 16]} />
      <meshPhysicalMaterial color={drinkColor} roughness={0.18} clearcoat={0.95} />
    </mesh>
    <mesh position={[0, 0.12, 0]}>
      <cylinderGeometry args={[0.162, 0.155, 0.1, 16]} />
      <meshStandardMaterial color="#fffbeb" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.19, 0]}>
      <sphereGeometry args={[0.16, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
      <meshPhysicalMaterial color="#f8fafc" roughness={0.15} clearcoat={1} transparent opacity={0.7} />
    </mesh>
    <mesh position={[0.02, 0.34, 0]} rotation={[0, 0, -0.1]}>
      <cylinderGeometry args={[0.022, 0.022, 0.32, 10]} />
      <meshStandardMaterial color={strawColor} roughness={0.35} />
    </mesh>
  </group>
);

/** Colorful Makeup Palette & Pink Brush Prop for Cold-Open Door Knock! */
const MakeupKitProp3D: React.FC = () => (
  <group position={[0, 0.08, 0.08]} rotation={[0.25, 0, 0]}>
    <mesh castShadow>
      <boxGeometry args={[0.46, 0.34, 0.06]} />
      <meshPhysicalMaterial color="#ec4899" roughness={0.25} clearcoat={0.85} />
    </mesh>
    {[-0.13, 0, 0.13].map((px, i) => (
      <mesh key={i} position={[px, 0.05, 0.04]}>
        <circleGeometry args={[0.055, 12]} />
        <meshBasicMaterial color={['#f472b6', '#38bdf8', '#facc15'][i]} />
      </mesh>
    ))}
    {/* Pink Makeup Brush */}
    <mesh position={[0.28, 0.1, 0.02]} rotation={[0, 0, -0.25]}>
      <cylinderGeometry args={[0.025, 0.02, 0.42, 10]} />
      <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.2} />
    </mesh>
    <mesh position={[0.34, 0.32, 0.02]}>
      <sphereGeometry args={[0.06, 10, 10]} />
      <meshStandardMaterial color="#f472b6" roughness={0.8} />
    </mesh>
  </group>
);

const Scorecard10Prop3D: React.FC = () => {
  const tex = useMemo(() => getNeonSignTexture('10/10', '#ffffff', '#facc15', '#ec4899'), []);
  return (
    <group position={[0, 0.25, 0.05]}>
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.6, 8]} />
        <meshStandardMaterial color="#facc15" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <boxGeometry args={[0.92, 0.58, 0.05]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
};

const NeonPinkHardHat3D: React.FC = () => (
  <group position={[0, -0.26, 0]}>
    <mesh position={[0, 0.08, 0]} castShadow>
      <sphereGeometry args={[0.74, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
      <meshPhysicalMaterial color="#ec4899" roughness={0.28} clearcoat={0.8} />
    </mesh>
    <mesh position={[0, 0.04, 0.52]} rotation={[0.12, 0, 0]} castShadow>
      <cylinderGeometry args={[0.6, 0.64, 0.08, 16, 1, false, -Math.PI * 0.45, Math.PI * 0.9]} />
      <meshPhysicalMaterial color="#f472b6" roughness={0.28} clearcoat={0.8} />
    </mesh>
  </group>
);

const GoldenCrown3D: React.FC = () => (
  <group position={[0, 0.14, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.52, 0.46, 0.28, 8]} />
      <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
    </mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.44, 0.22, Math.sin(a) * 0.44]}>
          <coneGeometry args={[0.12, 0.24, 6]} />
          <meshStandardMaterial color="#fde047" metalness={0.9} roughness={0.18} />
        </mesh>
      );
    })}
  </group>
);

// ==================== FESTIVAL LIGHTS, CONFETTI & VELVET ROPES ====================

const CONFETTI_COLORS = ['#ec4899', '#facc15', '#38bdf8', '#a855f7', '#4ade80', '#fb923c'];

const ConfettiRain3D: React.FC<{count?: number}> = ({count = 48}) => {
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

/** Overhead Festive Bar Street String Lights crisscrossing the street! */
const BarStreetStringLights3D: React.FC = () => {
  const rowsZ = [1, -4, -9, -14, -19];
  const bulbs = [-6.4, -4.8, -3.2, -1.6, 0, 1.6, 3.2, 4.8, 6.4];
  return (
    <group>
      {rowsZ.map((rz, ri) => (
        <group key={ri} position={[0, 6.6 + (ri % 2) * 0.5, rz]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 15.6, 6]} />
            <meshBasicMaterial color="#1e293b" />
          </mesh>
          {bulbs.map((bx, bi) => {
            const sag = -Math.cos((bx / 7.2) * (Math.PI / 2)) * 0.55;
            const col = CONFETTI_COLORS[(ri + bi) % CONFETTI_COLORS.length];
            return (
              <mesh key={bi} position={[bx, sag, 0]}>
                <sphereGeometry args={[0.16, 10, 10]} />
                <meshBasicMaterial color={col} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
};

const VelvetRope3D: React.FC<{position: [number, number, number]; rotation?: [number, number, number]}> = ({
  position,
  rotation = [0, 0, 0],
}) => (
  <group position={position} rotation={rotation}>
    {[-1.2, 1.2].map((px, i) => (
      <group key={i} position={[px, 0, 0]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 1.1, 10]} />
          <meshStandardMaterial color="#facc15" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.14, 0]}>
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshStandardMaterial color="#fde047" metalness={0.9} roughness={0.18} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, 0.88, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.045, 0.045, 2.4, 10]} />
      <meshStandardMaterial color="#dc2626" roughness={0.65} />
    </mesh>
  </group>
);

// ==================== INCLUSIVE DIVERSE CHARACTER PRESETS ====================
// Balanced natural representation: Black (#5C3824, #6E442C, #8D5A3C), brown (#C68E63), tan & fair skin tones!

const MARCUS_BLACK: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'varsityJacket',
  headwear: 'shortQuiff',
  primaryColor: '#ec4899',
  secondaryColor: '#f8fafc',
  accentColor: '#facc15',
  skinColor: '#6E442C',
};

const GYMBRO_BLACK: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'varsityJacket',
  headwear: 'backwardsCap',
  primaryColor: '#a855f7',
  secondaryColor: '#f8fafc',
  accentColor: '#f472b6',
  skinColor: '#5C3824',
};

const GYMBRO_TAN: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'streetHoodie',
  headwear: 'messyNoGlasses',
  primaryColor: '#38bdf8',
  secondaryColor: '#1e293b',
  accentColor: '#facc15',
  skinColor: '#E8BC96',
};

const BARISTA_BLACK: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'shortQuiff',
  primaryColor: '#4ade80',
  secondaryColor: '#1e293b',
  accentColor: '#f472b6',
  skinColor: '#8D5A3C',
};

const OFFICER_BLACK: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'nicheCoat',
  headwear: 'shortQuiff',
  primaryColor: '#2563eb',
  secondaryColor: '#ec4899',
  accentColor: '#facc15',
  skinColor: '#5C3824',
};

const BUILDER_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'casualTee',
  headwear: 'none',
  primaryColor: '#facc15',
  secondaryColor: '#1d4ed8',
  accentColor: '#ec4899',
  skinColor: '#C68E63',
};

const DIVA_LIGHT: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'varsityJacket',
  headwear: 'messyNoGlasses',
  primaryColor: '#fb923c',
  secondaryColor: '#f8fafc',
  accentColor: '#38bdf8',
  skinColor: '#F2CCA8',
};

const BODYGUARD_BLACK: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'chaoticTux',
  headwear: 'shortQuiff',
  wearingShades: true,
  primaryColor: '#0f172a',
  secondaryColor: '#020617',
  accentColor: '#f8fafc',
  skinColor: '#5C3824',
  scale: 1.12,
};

const BODYGUARD_LIGHT: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'chaoticTux',
  headwear: 'shortQuiff',
  wearingShades: true,
  primaryColor: '#0f172a',
  secondaryColor: '#020617',
  accentColor: '#f8fafc',
  skinColor: '#E5B890',
  scale: 1.12,
};

// ==================== MULTI-BLOCK CITY & BARLAR SOKAĞI ARCHITECTURE ====================

const CityBuilding3D: React.FC<{
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  windowColor?: string;
  neonText?: string;
  neonBg?: string;
  neonBorder?: string;
  signSide?: 'front' | 'left' | 'right';
}> = ({
  position,
  size,
  color,
  windowColor = '#fef08a',
  neonText,
  neonBg = '#4a044e',
  neonBorder = '#f472b6',
  signSide = 'front',
}) => {
  const [w, h, d] = size;
  const rows = Math.max(2, Math.floor(h / 2.6));
  const cols = Math.max(2, Math.floor(w / 2.2));
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.68} />
      </mesh>
      <mesh position={[0, h + 0.16, 0]}>
        <boxGeometry args={[w + 0.28, 0.32, d + 0.28]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      {Array.from({length: rows}).map((_, r) =>
        Array.from({length: cols}).map((__, c) => {
          const wy = 2.6 + r * 2.2;
          if (wy > h - 1.0) return null;
          const wx = (c - (cols - 1) / 2) * 1.85;
          return (
            <mesh key={`${r}_${c}`} position={[wx, wy, d / 2 + 0.04]}>
              <planeGeometry args={[1.05, 1.25]} />
              <meshBasicMaterial color={windowColor} />
            </mesh>
          );
        }),
      )}
      {neonText && (
        <NeonSignBoard3D
          text={neonText}
          bg={neonBg}
          border={neonBorder}
          position={
            signSide === 'right'
              ? [w / 2 + 0.14, 4.4, 0]
              : signSide === 'left'
                ? [-w / 2 - 0.14, 4.4, 0]
                : [0, 4.6, d / 2 + 0.14]
          }
          rotation={
            signSide === 'right'
              ? [0, Math.PI / 2, 0]
              : signSide === 'left'
                ? [0, -Math.PI / 2, 0]
                : [0, 0, 0]
          }
          size={[Math.min(5.6, (signSide === 'front' ? w : d) * 0.8), 1.45]}
        />
      )}
    </group>
  );
};

/** Real Multi-Block Living City Avenue & Barlar Sokağı with ACTUALLY WALKING Citizens + Bodyguards! */
const LivingCityAndBarStreet3D: React.FC<{barStreetMode?: boolean}> = ({barStreetMode = false}) => {
  const frame = useCurrentFrame();
  const stripeColors = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'];
  const winCol = barStreetMode ? '#f472b6' : '#e0f2fe';

  // Continuous genuine world-space sidewalk walking coordinates (ZERO stomping in place!)
  const walker1Z = ((frame * 0.065 + 4) % 28) - 18; // Walking forward (+Z) along left sidewalk
  const walker2Z = 10 - ((frame * 0.06 + 7) % 28); // Walking inward (-Z) along right sidewalk
  const walker3Z = ((frame * 0.055 + 16) % 28) - 18; // Walking forward (+Z) along right sidewalk
  const walker4Z = 10 - ((frame * 0.058 + 20) % 28); // Walking inward (-Z) along left sidewalk

  return (
    <group>
      {/* Full Asphalt City Avenue */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -8]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color={barStreetMode ? '#0f172a' : '#334155'} roughness={0.78} />
      </mesh>
      {/* Left & Right Wide Raised Sidewalks */}
      {[-9.2, 9.2].map((sx, i) => (
        <mesh key={i} position={[sx, 0.14, -8]} receiveShadow>
          <boxGeometry args={[7.2, 0.28, 76]} />
          <meshStandardMaterial color={barStreetMode ? '#334155' : '#e2e8f0'} roughness={0.68} />
        </mesh>
      ))}
      {/* Glowing Rainbow Runway Crosswalk */}
      {stripeColors.map((col, idx) => (
        <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={[(idx - 2.5) * 1.45, 0.02, 0.4]} receiveShadow>
          <planeGeometry args={[1.32, 12.0]} />
          <meshPhysicalMaterial
            color={col}
            emissive={barStreetMode ? col : '#000000'}
            emissiveIntensity={barStreetMode ? 0.35 : 0}
            roughness={0.3}
            clearcoat={0.6}
          />
        </mesh>
      ))}

      {/* LEFT SIDE WALL-TO-WALL MULTI-STORY BUILDINGS & BARS */}
      <CityBuilding3D
        position={[-12.2, 0, 2]}
        size={[6.4, 12, 8.8]}
        color={barStreetMode ? '#3b0764' : '#fbcfe8'}
        windowColor={winCol}
        neonText={barStreetMode ? 'GAY BAR' : 'SLAY CAFÉ'}
        neonBg="#500724"
        neonBorder="#f472b6"
        signSide="right"
      />
      <CityBuilding3D
        position={[-12.2, 0, -8]}
        size={[6.4, 14.5, 9.2]}
        color={barStreetMode ? '#1e1b4b' : '#ddd6fe'}
        windowColor={barStreetMode ? '#38bdf8' : '#fef08a'}
        neonText="RAINBOW BAR"
        neonBg="#172554"
        neonBorder="#38bdf8"
        signSide="right"
      />
      <CityBuilding3D
        position={[-12.2, 0, -18.5]}
        size={[6.4, 13, 9.2]}
        color={barStreetMode ? '#4a044e' : '#bae6fd'}
        windowColor={winCol}
        neonText="DISCO LOUNGE"
        neonBg="#4a044e"
        neonBorder="#facc15"
        signSide="right"
      />

      {/* RIGHT SIDE WALL-TO-WALL MULTI-STORY BUILDINGS & BARS */}
      <CityBuilding3D
        position={[12.2, 0, 2]}
        size={[6.4, 13, 8.8]}
        color={barStreetMode ? '#1e1b4b' : '#bae6fd'}
        windowColor={barStreetMode ? '#facc15' : '#fef08a'}
        neonText="GAY BAR"
        neonBg="#4c0519"
        neonBorder="#fb7185"
        signSide="left"
      />
      <CityBuilding3D
        position={[12.2, 0, -8]}
        size={[6.4, 15, 9.2]}
        color={barStreetMode ? '#3b0764' : '#fef08a'}
        windowColor={winCol}
        neonText="SLAY CLUB"
        neonBg="#3b0764"
        neonBorder="#c084fc"
        signSide="left"
      />
      <CityBuilding3D
        position={[12.2, 0, -18.5]}
        size={[6.4, 12.5, 9.2]}
        color={barStreetMode ? '#0f172a' : '#fbcfe8'}
        windowColor={barStreetMode ? '#4ade80' : '#e0f2fe'}
        neonText="PRIDE BAR"
        neonBg="#064e3b"
        neonBorder="#4ade80"
        signSide="left"
      />

      {/* OVERHEAD BARLAR SOKAĞI NEON MARQUEES + COLORFUL STRING LIGHTS! */}
      {barStreetMode && (
        <>
          <BarStreetStringLights3D />
          <NeonSignBoard3D
            text="GAY BAR"
            bg="#500724"
            border="#f472b6"
            textColor="#ffffff"
            position={[-3.4, 7.6, -6.5]}
            rotation={[0, 0.22, 0]}
            size={[4.4, 1.3]}
          />
          <NeonSignBoard3D
            text="RAINBOW BAR"
            bg="#172554"
            border="#38bdf8"
            textColor="#fef08a"
            position={[3.4, 8.4, -10.5]}
            rotation={[0, -0.22, 0]}
            size={[5.0, 1.35]}
          />
          <NeonSignBoard3D
            text="DISCO LOUNGE"
            bg="#4a044e"
            border="#facc15"
            textColor="#ffffff"
            position={[0, 9.6, -16.5]}
            size={[5.8, 1.45]}
          />
        </>
      )}

      {/* HORIZON SKYLINE CLOSING THE ENTIRE AVENUE */}
      <CityBuilding3D
        position={[0, 0, -30]}
        size={[13, 19, 6]}
        color={barStreetMode ? '#1e1b4b' : '#c4b5fd'}
        windowColor={barStreetMode ? '#f472b6' : '#fef08a'}
        neonText={barStreetMode ? 'BAR STREET' : 'PRIDE PLAZA'}
        neonBg="#500724"
        neonBorder="#facc15"
        signSide="front"
      />
      <CityBuilding3D position={[-12, 0, -31]} size={[10, 21, 6]} color={barStreetMode ? '#312e81' : '#f9a8d4'} windowColor="#38bdf8" />
      <CityBuilding3D position={[12, 0, -31]} size={[10, 20, 6]} color={barStreetMode ? '#4a044e' : '#93c5fd'} windowColor="#facc15" />

      {/* Street Trees, Lamps, Velvet Ropes & SUITED BODYGUARDS guarding Bar Entrances! */}
      {[-14, -4, 4].map((lz, i) => (
        <React.Fragment key={i}>
          <ArtisticTree3D position={[-6.4, 0.28, lz]} scale={1.08} />
          <ArtisticTree3D position={[6.4, 0.28, lz]} scale={1.08} />
        </React.Fragment>
      ))}

      {barStreetMode && (
        <>
          {/* Front Left Bar Entrance: Velvet Rope + Black Suited Bodyguard squarely inside 9:16 frame! */}
          <VelvetRope3D position={[-4.5, 0.02, -3.2]} rotation={[0, Math.PI / 2, 0]} />
          <ModernRobloxCharacter
            {...BODYGUARD_BLACK}
            position={[-3.7, 0.02, -3.2]}
            rotation={[0, 0.65, 0]}
            pose="smugFold"
            mood="deadpan"
            smoothPhysics
          />
          {/* Front Right Bar Entrance: Velvet Rope + Light Suited Bodyguard squarely inside 9:16 frame! */}
          <VelvetRope3D position={[4.5, 0.02, -3.6]} rotation={[0, Math.PI / 2, 0]} />
          <ModernRobloxCharacter
            {...BODYGUARD_LIGHT}
            position={[3.7, 0.02, -3.6]}
            rotation={[0, -0.65, 0]}
            pose="smugFold"
            mood="deadpan"
            smoothPhysics
          />
          {/* Deeper Left & Right Bar Bodyguards */}
          <VelvetRope3D position={[-4.6, 0.02, -10.5]} rotation={[0, Math.PI / 2, 0]} />
          <ModernRobloxCharacter
            {...BODYGUARD_LIGHT}
            position={[-3.8, 0.02, -10.5]}
            rotation={[0, 0.75, 0]}
            pose="point"
            mood="deadpan"
            smoothPhysics
          />
          <VelvetRope3D position={[4.6, 0.02, -10.5]} rotation={[0, Math.PI / 2, 0]} />
          <ModernRobloxCharacter
            {...BODYGUARD_BLACK}
            position={[3.8, 0.02, -10.5]}
            rotation={[0, -0.75, 0]}
            pose="smugFold"
            mood="deadpan"
            smoothPhysics
          />
          <pointLight position={[-4.0, 4.8, -3.0]} color="#ec4899" intensity={3.4} distance={18} />
          <pointLight position={[4.0, 4.8, -3.0]} color="#38bdf8" intensity={3.4} distance={18} />
          <pointLight position={[0, 6.0, -11]} color="#facc15" intensity={2.8} distance={20} />
        </>
      )}

      {/* ACTUALLY WALKING DIVERSE SIDEWALK CITIZENS (Genuine World-Space Z Movement!) */}
      <ModernRobloxCharacter
        {...MARCUS_BLACK}
        position={[-6.0, 0.28, walker1Z]}
        rotation={[0, 0, 0]}
        pose="walk"
        autoGaitSpeed={3.9}
        mood="happy"
        smoothPhysics
      />
      <ModernRobloxCharacter
        {...DIVA_LIGHT}
        position={[6.0, 0.28, walker2Z]}
        rotation={[0, Math.PI, 0]}
        pose="walk"
        autoGaitSpeed={3.6}
        mood="laugh"
        smoothPhysics
      />
      <ModernRobloxCharacter
        {...GYMBRO_BLACK}
        position={[5.8, 0.28, walker3Z]}
        rotation={[0, 0, 0]}
        pose="walk"
        autoGaitSpeed={3.3}
        mood="happy"
        smoothPhysics
      />
      <ModernRobloxCharacter
        {...GYMBRO_TAN}
        position={[-5.8, 0.28, walker4Z]}
        rotation={[0, Math.PI, 0]}
        pose="walk"
        autoGaitSpeed={3.5}
        mood="happy"
        smoothPhysics
      />

      <ConfettiRain3D count={barStreetMode ? 56 : 38} />
    </group>
  );
};

/** Cold-Open Doorway Scene: Diverse Neighbors Knocking with Makeup Kit -> Mascot Slams Door Shut! */
const ColdOpenDoorHallway3D: React.FC<{doorAngle: number}> = ({doorAngle}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[18, 18]} />
      <meshStandardMaterial color="#cbd5e1" roughness={0.72} />
    </mesh>
    {/* Apartment Hallway Walls framing Mascot's Front Door */}
    <mesh position={[-4.2, 3.6, -2.2]} receiveShadow>
      <boxGeometry args={[6.2, 7.2, 0.4]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.78} />
    </mesh>
    <mesh position={[4.2, 3.6, -2.2]} receiveShadow>
      <boxGeometry args={[6.2, 7.2, 0.4]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.78} />
    </mesh>
    <mesh position={[0, 5.8, -2.2]} receiveShadow>
      <boxGeometry args={[2.4, 2.8, 0.4]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.78} />
    </mesh>
    {/* Pivoting Wooden Front Door */}
    <group position={[-1.1, 0, -2.1]}>
      <group rotation={[0, doorAngle, 0]}>
        <mesh position={[1.1, 2.2, 0]} castShadow>
          <boxGeometry args={[2.2, 4.4, 0.16]} />
          <meshStandardMaterial color="#78350f" roughness={0.55} />
        </mesh>
        <mesh position={[1.9, 2.1, 0.12]}>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>
    </group>
    {/* Interior room glow behind the open door */}
    <mesh position={[0, 3.6, -5.5]}>
      <boxGeometry args={[10, 7.2, 0.4]} />
      <meshStandardMaterial color="#94a3b8" roughness={0.85} />
    </mesh>
  </group>
);

/** Full Wide-Angle SLAY CAFÉ Inside the City (Walking Pedestrians + Barista + Tables!) */
const FullSlayCafe3D: React.FC = () => {
  const frame = useCurrentFrame();
  const passerX = ((frame * 0.08 + 2) % 18) - 9; // Real walking pedestrian crossing sidewalk in foreground/midground!
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -5]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#fdf2f8" roughness={0.55} />
      </mesh>
      <CityBuilding3D position={[0, 0, -9.5]} size={[16, 12, 5.5]} color="#fbcfe8" windowColor="#fef08a" />
      <NeonSignBoard3D
        text="SLAY CAFÉ"
        bg="#831843"
        border="#f472b6"
        textColor="#fdf2f8"
        position={[0, 6.0, -6.6]}
        size={[5.8, 1.55]}
      />
      <CityBuilding3D position={[-12.5, 0, -9.5]} size={[8, 14, 6]} color="#ddd6fe" windowColor="#e0f2fe" />
      <CityBuilding3D position={[12.5, 0, -9.5]} size={[8, 13.5, 6]} color="#bae6fd" windowColor="#fef08a" />

      {/* Striped Awning */}
      {[-4.8, -3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6, 4.8].map((ax, i) => (
        <mesh key={i} position={[ax, 4.8, -5.4]} rotation={[0.25, 0, 0]} castShadow>
          <boxGeometry args={[1.2, 0.14, 2.6]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#ec4899' : '#ffffff'} roughness={0.48} />
        </mesh>
      ))}

      {/* Marble Espresso Bar + Chrome Espresso Machine + Black Barista */}
      <mesh position={[0, 0.72, -4.0]} castShadow receiveShadow>
        <boxGeometry args={[8.4, 1.44, 1.3]} />
        <meshPhysicalMaterial color="#f8fafc" roughness={0.22} clearcoat={0.75} />
      </mesh>
      <mesh position={[-2.4, 1.82, -4.0]} castShadow>
        <boxGeometry args={[1.15, 0.78, 0.72]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
      </mesh>
      <ModernRobloxCharacter
        {...BARISTA_BLACK}
        position={[0.4, 0, -5.1]}
        pose="wave"
        mood="happy"
        smoothPhysics
        boneProps={{rightHand: <IcedLatteProp3D drinkColor="#86efac" strawColor="#ec4899" />}}
        rightHandGrip="uprightCup"
      />

      {/* Bistro Table + Pink Lattes */}
      <group position={[0, 0, 0.35]}>
        <mesh position={[0, 1.28, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.2, 1.2, 0.12, 24]} />
          <meshPhysicalMaterial color="#ffffff" roughness={0.2} clearcoat={0.8} />
        </mesh>
        <mesh position={[0, 0.64, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.16, 1.28, 12]} />
          <meshStandardMaterial color="#f472b6" metalness={0.6} roughness={0.3} />
        </mesh>
        <group position={[-0.36, 1.56, 0.1]}>
          <IcedLatteProp3D drinkColor="#f9a8d4" strawColor="#38bdf8" />
        </group>
        <group position={[0.36, 1.56, -0.1]}>
          <IcedLatteProp3D drinkColor="#86efac" strawColor="#ec4899" />
        </group>
      </group>

      {/* Real Walking Pedestrian Strolling Across the Cafe Sidewalk! */}
      <ModernRobloxCharacter
        {...DIVA_LIGHT}
        position={[passerX, 0, -2.0]}
        rotation={[0, Math.PI / 2, 0]}
        pose="walk"
        autoGaitSpeed={4.5}
        mood="happy"
        smoothPhysics
      />
      <ArtisticTree3D position={[-7.2, 0, -2.5]} scale={1.15} />
      <ArtisticTree3D position={[7.2, 0, -2.5]} scale={1.15} />
    </group>
  );
};

/** Disco Fashion Police Cruiser with Spinning Mirror Disco Ball */
const DiscoFashionCruiser3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, -3.5],
}) => {
  const frame = useCurrentFrame();
  return (
    <group position={position}>
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 0.95, 2.3]} />
        <meshPhysicalMaterial color="#ec4899" roughness={0.22} clearcoat={0.95} />
      </mesh>
      <mesh position={[-0.2, 1.62, 0]} castShadow>
        <boxGeometry args={[2.8, 0.85, 2.05]} />
        <meshPhysicalMaterial color="#38bdf8" roughness={0.22} clearcoat={0.95} />
      </mesh>
      {[
        [-1.6, 0.42, 1.15],
        [1.6, 0.42, 1.15],
        [-1.6, 0.42, -1.15],
        [1.6, 0.42, -1.15],
      ].map(([wx, wy, wz], i) => (
        <mesh key={i} position={[wx, wy, wz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.28, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.75} />
        </mesh>
      ))}
      <group position={[-0.2, 2.68, 0]} rotation={[0, frame * 0.14, 0]}>
        <mesh castShadow>
          <icosahedronGeometry args={[0.68, 1]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.95} roughness={0.12} flatShading />
        </mesh>
        <pointLight position={[0.9, 0.2, 0.6]} color="#ec4899" intensity={3.2} distance={12} />
        <pointLight position={[-0.9, 0.2, -0.6]} color="#38bdf8" intensity={3.2} distance={12} />
      </group>
    </group>
  );
};

/** Mascot's Plain Grey Apartment with City Window Showing Glowing "GAY BAR" Street Outside */
const MascotCityViewApartment3D: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[16, 16]} />
      <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
    </mesh>
    <mesh position={[-4.8, 3.8, -4.0]} receiveShadow>
      <boxGeometry args={[5.4, 7.6, 0.4]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.82} />
    </mesh>
    <mesh position={[4.8, 3.8, -4.0]} receiveShadow>
      <boxGeometry args={[5.4, 7.6, 0.4]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.82} />
    </mesh>
    <mesh position={[0, 1.0, -4.0]} receiveShadow>
      <boxGeometry args={[4.6, 2.0, 0.4]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.82} />
    </mesh>
    <mesh position={[0, 6.6, -4.0]} receiveShadow>
      <boxGeometry args={[4.6, 2.0, 0.4]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.82} />
    </mesh>
    <CityBuilding3D position={[0.4, -1.0, -11.5]} size={[10, 14, 5]} color="#3b0764" windowColor="#38bdf8" />
    <NeonSignBoard3D
      text="GAY BAR"
      bg="#500724"
      border="#f472b6"
      textColor="#ffffff"
      position={[0.2, 5.2, -8.8]}
      size={[4.6, 1.35]}
    />
    <pointLight position={[0, 3.6, -5.0]} color="#f472b6" intensity={2.6} distance={12} />
  </group>
);

// ==================== WIDE-ANGLE CINEMATIC CAMERA CONTROLLER ====================

const RainbowV3CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();

  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    let pos: [number, number, number] = [0, 4.2, 12.2];
    let look: [number, number, number] = [0, 2.6, 0];
    let fov = 52;

    if (frame < CUTS.coldOpenEnd) {
      // Scene 1: Cold-open hallway door knock -> Mascot slams door shut!
      const t = frame / CUTS.coldOpenEnd;
      const slamShake =
        frame >= CUTS.doorSlamFrame && frame < CUTS.doorSlamFrame + 12
          ? Math.sin(frame * 2.6) * 0.16 * (1 - (frame - CUTS.doorSlamFrame) / 12)
          : 0;
      pos = [-0.6 + t * 1.1 + slamShake, 3.0 + slamShake * 0.4, 8.2 - t * 0.9];
      look = [0, 2.55, -1.0];
      fov = 48;
    } else if (frame < CUTS.wideRevealEnd) {
      // Scene 1B: WIDE-ANGLE Living City Boulevard Reveal ("Because in this town...")!
      const t = (frame - CUTS.coldOpenEnd) / (CUTS.wideRevealEnd - CUTS.coldOpenEnd);
      pos = [-2.2 + t * 4.4, 5.2 - t * 0.9, 14.5 - t * 2.5];
      look = [0, 2.9, -4.0];
      fov = 55;
    } else if (frame < CUTS.cafeEnd) {
      // Scene 2: WIDE SLAY CAFÉ (shows full cafe, barista, tables, AND walking pedestrians!)
      const t = (frame - CUTS.wideRevealEnd) / (CUTS.cafeEnd - CUTS.wideRevealEnd);
      const ease = Easing.inOut(Easing.cubic)(t);
      pos = [-3.0 + ease * 6.0, 3.9, 11.4 - ease * 0.8];
      look = [-0.4 + ease * 0.8, 2.75, -1.8];
      fov = 52;
    } else if (frame < CUTS.barStreetEnd) {
      // Scene 3: REAL BARLAR SOKAĞI — Wide sweeping crane flight down the neon bar street!
      const t = (frame - CUTS.cafeEnd) / (CUTS.barStreetEnd - CUTS.cafeEnd);
      pos = [Math.sin(t * Math.PI) * 2.0, 4.8 - t * 0.5, 14.8 - t * 7.8];
      look = [0, 3.3, -10.5];
      fov = 56;
    } else if (frame < CUTS.policeEnd) {
      // Scene 4: Wide City Boulevard — Disco Fashion Cruiser pulls up + Officer walks to citizen!
      const t = (frame - CUTS.barStreetEnd) / (CUTS.policeEnd - CUTS.barStreetEnd);
      pos = [-2.2 + t * 3.8, 4.2, 13.0 - t * 1.8];
      look = [0, 2.7, -1.8];
      fov = 53;
    } else if (frame < CUTS.crosswalkEnd) {
      // Scene 5: Wide Rainbow Crosswalk Runway + 10/10 Sidewalk Judges + City Skyline!
      const t = (frame - CUTS.policeEnd) / (CUTS.crosswalkEnd - CUTS.policeEnd);
      pos = [-2.0 + t * 4.0, 4.0, 12.6 - t * 1.4];
      look = [0, 2.75, -2.0];
      fov = 54;
    } else if (frame < CUTS.exceptMeEnd) {
      // Scene 6: "Except me." Mascot in grey hoodie with glowing GAY BAR window clearly framed!
      const t = Easing.out(Easing.cubic)((frame - CUTS.crosswalkEnd) / (CUTS.exceptMeEnd - CUTS.crosswalkEnd));
      pos = [0.7 - t * 0.7, 3.2, 9.2 - t * 1.6];
      look = [0, 2.9, -0.5];
      fov = 48 - t * 3;
    } else if (frame < CUTS.makeoverEnd) {
      // Scene 7: Neighbors walk in offering free iced coffee & VIP past bodyguards!
      const t = (frame - CUTS.exceptMeEnd) / (CUTS.makeoverEnd - CUTS.exceptMeEnd);
      pos = [-1.0 + t * 1.6, 3.2, 9.6 - t * 0.9];
      look = [0.1, 2.8, 0];
      fov = 48;
    } else {
      // Scene 8: WIDE Nighttime Barlar Sokağı Plaza Rainbow Runway Finale!
      const t = Easing.out(Easing.cubic)((frame - CUTS.makeoverEnd) / (CUTS.total - CUTS.makeoverEnd));
      pos = [-2.2 + t * 2.2, 4.1 - t * 0.4, 13.2 - t * 2.8];
      look = [0, 2.95, -2.0];
      fov = 54 - t * 4;
    }

    cam.position.set(pos[0], pos[1], pos[2]);
    cam.fov = fov;
    cam.updateProjectionMatrix();
    cam.lookAt(look[0], look[1], look[2]);
  }, [camera, frame]);

  return null;
};

// ==================== MAIN 3D WORLD ====================

const RainbowV3World3D: React.FC = () => {
  const frame = useCurrentFrame();
  const mouthAny = getMouthOpen(frame);
  const mouthMascot = getMouthOpen(frame, 'mascot');

  const inColdOpen = frame < CUTS.coldOpenEnd;
  const inWideReveal = frame >= CUTS.coldOpenEnd && frame < CUTS.wideRevealEnd;
  const inCafe = frame >= CUTS.wideRevealEnd && frame < CUTS.cafeEnd;
  const inBarStreet = frame >= CUTS.cafeEnd && frame < CUTS.barStreetEnd;
  const inPolice = frame >= CUTS.barStreetEnd && frame < CUTS.policeEnd;
  const inCrosswalk = frame >= CUTS.policeEnd && frame < CUTS.crosswalkEnd;
  const inExceptMe = frame >= CUTS.crosswalkEnd && frame < CUTS.exceptMeEnd;
  const inMakeover = frame >= CUTS.exceptMeEnd && frame < CUTS.makeoverEnd;
  const inFinale = frame >= CUTS.makeoverEnd;

  const isBarNight = inBarStreet || inFinale;

  // Cold-open door slams shut right on "said NO!"
  const coldDoorAngle =
    frame < CUTS.doorSlamFrame
      ? -1.25
      : interpolate(frame, [CUTS.doorSlamFrame, CUTS.doorSlamFrame + 9], [-1.25, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.cubic),
        });

  // REAL WORLD-SPACE WALKING TRAJECTORIES (Every moving character covers actual X/Z distance!)
  const wideStrutZ = inWideReveal
    ? interpolate(frame, [CUTS.coldOpenEnd, CUTS.wideRevealEnd - 1], [-4.5, 2.8], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const barGuestZ = inBarStreet
    ? interpolate(frame, [CUTS.cafeEnd, CUTS.barStreetEnd - 1], [3.5, -8.5], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const cruiserX = inPolice
    ? interpolate(frame, [CUTS.barStreetEnd, CUTS.barStreetEnd + 65], [-10.5, -0.4], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    : -0.4;

  const officerX = inPolice
    ? interpolate(frame, [CUTS.barStreetEnd + 45, CUTS.policeUpgradeFrame], [-3.8, -0.7], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : -0.7;

  const crosswalkZ = inCrosswalk
    ? interpolate(frame, [CUTS.policeEnd, CUTS.crosswalkEnd - 1], [-5.2, 3.2], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const neighborWalkX = inMakeover
    ? interpolate(frame, [CUTS.exceptMeEnd, CUTS.exceptMeEnd + 75], [3.8, 1.35], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    : 1.35;

  const finaleWalkZ = inFinale
    ? interpolate(frame, [CUTS.makeoverEnd, CUTS.total - 95], [-5.4, 2.2], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.quad),
      })
    : 2.2;

  return (
    <>
      <RainbowV3CameraRig />
      <ArtisticCinemaLightingV13
        preset={isBarNight ? 'neonPhonkNight' : 'goldenDay'}
        exposure={isBarNight ? 1.05 : 1.06}
      />
      <ArtisticSkyDomeV13 mood={isBarNight ? 'neonPhonkNight' : 'goldenDay'} />

      {/* SCENE 1A: COLD-OPEN DOOR KNOCK ("Knocked on my door for makeup -> I slammed it shut!") */}
      {inColdOpen && (
        <>
          <ColdOpenDoorHallway3D doorAngle={coldDoorAngle} />
          {/* Mascot inside doorway refusing & slamming door */}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            outfitPreset="streetHoodie"
            primaryColor="#64748b"
            secondaryColor="#334155"
            accentColor="#94a3b8"
            position={[0.1, 0, -2.9]}
            pose={frame < CUTS.doorSlamFrame - 18 ? 'facepalm' : 'dramaticPoint'}
            mood="deadpan"
            mouthOpen={mouthMascot}
            smoothPhysics
            autoBlink
          />
          {/* Diverse Stylish Neighbors knocking excitedly with Makeup Kit & Iced Matcha! */}
          <ModernRobloxCharacter
            {...MARCUS_BLACK}
            position={[-1.55, 0, 0.35]}
            rotation={[0, 2.55, 0]}
            pose="dramaticPoint"
            mood="happy"
            smoothPhysics
            autoBlink
            boneProps={{rightHand: <MakeupKitProp3D />}}
            rightHandGrip="uprightCup"
          />
          <ModernRobloxCharacter
            {...DIVA_LIGHT}
            position={[1.55, 0, 0.45]}
            rotation={[0, -2.55, 0]}
            pose="wave"
            mood="laugh"
            smoothPhysics
            autoBlink
            boneProps={{rightHand: <IcedLatteProp3D drinkColor="#86efac" strawColor="#ec4899" />}}
            rightHandGrip="uprightCup"
          />
        </>
      )}

      {/* SCENES 1B, 3, 4, 5 & 8: WIDE-ANGLE LIVING CITY & REAL BARLAR SOKAĞI */}
      {(inWideReveal || inBarStreet || inPolice || inCrosswalk || inFinale) && (
        <>
          <LivingCityAndBarStreet3D barStreetMode={isBarNight} />

          {/* Scene 1B: Wide City Reveal with Hero Walking Toward Camera Across Rainbow Crosswalk! */}
          {inWideReveal && (
            <>
              <GroundedShadow position={[0, 0, wideStrutZ]} radius={1.15} />
              <ModernRobloxCharacter
                {...MARCUS_BLACK}
                position={[0, 0, wideStrutZ]}
                pose="walk"
                autoGaitSpeed={4.8}
                mood="happy"
                mouthOpen={mouthAny}
                smoothPhysics
                autoBlink
                boneProps={{rightHand: <IcedLatteProp3D drinkColor="#86efac" strawColor="#ec4899" />}}
                rightHandGrip="uprightCup"
              />
            </>
          )}

          {/* Scene 3: REAL BARLAR SOKAĞI — Guests Walking Down the Bar Strip + Street Party! */}
          {inBarStreet && (
            <>
              {/* Stylish VIP Guests Actually Walking Down Bar Street Past the Bodyguards! */}
              <ModernRobloxCharacter
                {...MARCUS_BLACK}
                position={[-2.4, 0, barGuestZ]}
                rotation={[0, Math.PI, 0]}
                pose="walk"
                autoGaitSpeed={4.2}
                mood="happy"
                smoothPhysics
                boneProps={{rightHand: <IcedLatteProp3D drinkColor="#f9a8d4" />}}
                rightHandGrip="uprightCup"
              />
              <ModernRobloxCharacter
                {...DIVA_LIGHT}
                position={[2.4, 0, barGuestZ + 1.4]}
                rotation={[0, Math.PI, 0]}
                pose="walk"
                autoGaitSpeed={4.2}
                mood="laugh"
                phaseOffset={0.5}
                smoothPhysics
              />
              {/* Lively Street Dancers in front of Rainbow Bar & Disco Lounge */}
              <ModernRobloxCharacter
                {...GYMBRO_BLACK}
                position={[-1.4, 0, -4.2]}
                rotation={[0, 0.25, 0]}
                pose="jerkDance"
                mood="happy"
                smoothPhysics
              />
              <ModernRobloxCharacter
                {...GYMBRO_TAN}
                position={[1.5, 0, -5.2]}
                rotation={[0, -0.25, 0]}
                pose="cheerJump"
                mood="laugh"
                smoothPhysics
              />
              <ModernRobloxCharacter
                {...BUILDER_PROPS}
                position={[0, 0, -9.8]}
                pose="dab"
                mood="happy"
                smoothPhysics
                boneProps={{headTop: <NeonPinkHardHat3D />}}
              />
            </>
          )}

          {/* Scene 4: Disco Fashion Police Cruiser Driving In + Black Officer Walking to Upgrade Citizen! */}
          {inPolice && (
            <>
              <DiscoFashionCruiser3D position={[cruiserX, 0, -4.0]} />
              <ModernRobloxCharacter
                {...OFFICER_BLACK}
                position={[officerX, 0, 0.8]}
                rotation={[0, 0.55, 0]}
                pose={frame < CUTS.policeUpgradeFrame ? 'march' : 'salute'}
                autoGaitSpeed={frame < CUTS.policeUpgradeFrame ? 3.8 : 0}
                mood="chill"
                mouthOpen={mouthAny}
                smoothPhysics
                autoBlink
              />
              <ModernRobloxCharacter
                {...(frame >= CUTS.policeUpgradeFrame ? MARCUS_BLACK : GYMBRO_TAN)}
                primaryColor={frame >= CUTS.policeUpgradeFrame ? '#ec4899' : '#64748b'}
                position={[1.8, 0, 0.8]}
                rotation={[0, -0.55, 0]}
                pose={frame >= CUTS.policeUpgradeFrame ? 'cheerJump' : 'shocked'}
                mood={frame >= CUTS.policeUpgradeFrame ? 'happy' : 'shocked'}
                smoothPhysics
                autoBlink
                boneProps={
                  frame >= CUTS.policeUpgradeFrame
                    ? {rightHand: <IcedLatteProp3D drinkColor="#f9a8d4" />}
                    : undefined
                }
                rightHandGrip="uprightCup"
              />
            </>
          )}

          {/* Scene 5: Wide Rainbow Crosswalk Runway — Actually Walking Across + 10/10 Sidewalk Judges! */}
          {inCrosswalk && (
            <>
              <ModernRobloxCharacter
                {...BUILDER_PROPS}
                position={[-0.9, 0, crosswalkZ]}
                pose={frame > CUTS.policeEnd + 185 ? 'dab' : 'walk'}
                autoGaitSpeed={4.2}
                mood="happy"
                mouthOpen={mouthAny}
                smoothPhysics
                autoBlink
                boneProps={{
                  headTop: <NeonPinkHardHat3D />,
                  rightHand: <IcedLatteProp3D drinkColor="#86efac" />,
                }}
                rightHandGrip="uprightCup"
              />
              <ModernRobloxCharacter
                {...MARCUS_BLACK}
                position={[1.1, 0, crosswalkZ - 1.6]}
                pose="walk"
                autoGaitSpeed={4.2}
                mood="laugh"
                phaseOffset={0.4}
                smoothPhysics
                boneProps={{rightHand: <IcedLatteProp3D drinkColor="#f9a8d4" />}}
                rightHandGrip="uprightCup"
              />
              {/* Sidewalk Judges holding 10/10 Scorecards */}
              <ModernRobloxCharacter
                {...GYMBRO_BLACK}
                position={[-3.6, 0.28, 0.4]}
                rotation={[0, 0.75, 0]}
                pose="crowdCheer"
                mood="happy"
                smoothPhysics
                boneProps={{rightHand: <Scorecard10Prop3D />}}
                rightHandGrip="uprightCup"
              />
              <ModernRobloxCharacter
                {...DIVA_LIGHT}
                position={[3.6, 0.28, 0.4]}
                rotation={[0, -0.75, 0]}
                pose="crowdCheer"
                mood="laugh"
                phaseOffset={0.4}
                smoothPhysics
                boneProps={{rightHand: <Scorecard10Prop3D />}}
                rightHandGrip="uprightCup"
              />
            </>
          )}

          {/* Scene 8: Nighttime Barlar Sokağı Rainbow Runway Best-Dressed Finale! */}
          {inFinale && (
            <>
              <GroundedShadow position={[0, 0, finaleWalkZ]} radius={1.15} />
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                outfitPreset="varsityJacket"
                primaryColor="#ec4899"
                secondaryColor="#f8fafc"
                accentColor="#facc15"
                position={[0, 0, finaleWalkZ]}
                pose={frame > CUTS.total - 95 ? 'winkIdle' : 'walk'}
                autoGaitSpeed={frame > CUTS.total - 95 ? 0 : 4.2}
                mood="smug"
                mouthOpen={mouthMascot}
                winkRightEye={frame > CUTS.total - 75}
                smoothPhysics
                autoBlink
                boneProps={{
                  headTop: <GoldenCrown3D />,
                  rightHand: <IcedLatteProp3D drinkColor="#86efac" strawColor="#facc15" />,
                }}
                rightHandGrip="uprightCup"
              />
              <ModernRobloxCharacter
                {...MARCUS_BLACK}
                position={[-3.2, 0, -0.4]}
                rotation={[0, 0.65, 0]}
                pose="crowdCheer"
                mood="happy"
                smoothPhysics
                boneProps={{rightHand: <Scorecard10Prop3D />}}
                rightHandGrip="uprightCup"
              />
              <ModernRobloxCharacter
                {...DIVA_LIGHT}
                position={[3.2, 0, -0.4]}
                rotation={[0, -0.65, 0]}
                pose="cheerJump"
                mood="laugh"
                smoothPhysics
                boneProps={{rightHand: <Scorecard10Prop3D />}}
                rightHandGrip="uprightCup"
              />
            </>
          )}
        </>
      )}

      {/* SCENE 2: WIDE SLAY CAFÉ (Black & Tan Gym Bros Sipping Pink Lattes + Walking Sidewalk!) */}
      {inCafe && (
        <>
          <FullSlayCafe3D />
          <ModernRobloxCharacter
            {...GYMBRO_BLACK}
            position={[-1.65, 0, 0.45]}
            rotation={[0, 0.35, 0]}
            pose="sipCoffee"
            mood="happy"
            mouthOpen={mouthAny}
            smoothPhysics
            autoBlink
            boneProps={{rightHand: <IcedLatteProp3D drinkColor="#f9a8d4" strawColor="#38bdf8" />}}
            rightHandGrip="uprightCup"
          />
          <ModernRobloxCharacter
            {...GYMBRO_TAN}
            position={[1.75, 0, 0.45]}
            rotation={[0, -0.35, 0]}
            pose="dramaticPoint"
            mood="laugh"
            mouthOpen={mouthAny * 0.6}
            smoothPhysics
            autoBlink
            boneProps={{rightHand: <IcedLatteProp3D drinkColor="#f9a8d4" strawColor="#facc15" />}}
            rightHandGrip="uprightCup"
          />
        </>
      )}

      {/* SCENES 6 & 7: MASCOT PLAIN GREY APARTMENT + GLOWING GAY BAR WINDOW + VIP DEAL! */}
      {(inExceptMe || inMakeover) && (
        <>
          <MascotCityViewApartment3D />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            outfitPreset="streetHoodie"
            primaryColor="#64748b"
            secondaryColor="#334155"
            accentColor="#94a3b8"
            position={[inMakeover ? -1.1 : 0, 0, 0.2]}
            rotation={[0, inMakeover ? 0.28 : 0, 0]}
            pose={inExceptMe ? 'smugFold' : frame < CUTS.exceptMeEnd + 125 ? 'facepalm' : 'wave'}
            mood={inExceptMe ? 'deadpan' : frame < CUTS.exceptMeEnd + 125 ? 'deadpan' : 'smug'}
            mouthOpen={inExceptMe ? mouthAny : mouthMascot}
            smoothPhysics
            autoBlink
          />
          {inMakeover && (
            <>
              <ModernRobloxCharacter
                {...MARCUS_BLACK}
                position={[neighborWalkX, 0, 0.4]}
                rotation={[0, -0.45, 0]}
                pose={frame < CUTS.exceptMeEnd + 75 ? 'walk' : 'dramaticPoint'}
                autoGaitSpeed={frame < CUTS.exceptMeEnd + 75 ? 3.8 : 0}
                mood="happy"
                smoothPhysics
                autoBlink
                boneProps={{rightHand: <IcedLatteProp3D drinkColor="#86efac" strawColor="#ec4899" />}}
                rightHandGrip="uprightCup"
              />
              <ModernRobloxCharacter
                {...DIVA_LIGHT}
                position={[neighborWalkX + 1.4, 0, -0.6]}
                rotation={[0, -0.5, 0]}
                pose={frame < CUTS.exceptMeEnd + 75 ? 'walk' : 'cheerBounce'}
                autoGaitSpeed={frame < CUTS.exceptMeEnd + 75 ? 3.8 : 0}
                mood="laugh"
                smoothPhysics
              />
            </>
          )}
        </>
      )}
    </>
  );
};

// ==================== MAIN COMPOSITION ====================

export const InThisTownEveryoneGay: React.FC = () => {
  const frame = useCurrentFrame();

  const isBarNight =
    (frame >= CUTS.cafeEnd && frame < CUTS.barStreetEnd) || frame >= CUTS.makeoverEnd;

  const snapFlash =
    frame >= CUTS.coldOpenEnd && frame <= CUTS.coldOpenEnd + 7
      ? interpolate(frame, [CUTS.coldOpenEnd, CUTS.coldOpenEnd + 7], [0.55, 0], {extrapolateRight: 'clamp'})
      : frame >= CUTS.policeUpgradeFrame && frame <= CUTS.policeUpgradeFrame + 7
        ? interpolate(frame, [CUTS.policeUpgradeFrame, CUTS.policeUpgradeFrame + 7], [0.6, 0], {
            extrapolateRight: 'clamp',
          })
        : frame >= CUTS.makeoverEnd && frame <= CUTS.makeoverEnd + 9
          ? interpolate(frame, [CUTS.makeoverEnd, CUTS.makeoverEnd + 9], [0.75, 0], {
              extrapolateRight: 'clamp',
            })
          : 0;

  // Trigger brief chromatic punch on every HUSS pocket & major cut!
  const impactFrames = useMemo(
    () => [
      CUTS.doorSlamFrame,
      CUTS.coldOpenEnd,
      CUTS.policeUpgradeFrame,
      CUTS.makeoverEnd,
      ...HUSS_EVENTS.map((h) => h.startFrame),
    ],
    [],
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      {/* Continuous Classic In This Town Song (intro_song.mp3 looped cleanly, NEVER stops!) */}
      <Audio src={staticFile('audio/rainbow_town_v3/classic_bgm_loop.wav')} volume={0.23} />

      {/* SINGLE SAMPLE-ACCURATE MASTER VO + HUSS TRACK (100.00% ZERO AUDIO DRIFT!) */}
      <Audio src={staticFile('audio/rainbow_town_v3/vo_master_v3.wav')} volume={1.0} />

      {/* Crisp Visual Impact SFX */}
      <Sequence from={CUTS.doorSlamFrame} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.86} />
      </Sequence>
      <Sequence from={CUTS.coldOpenEnd} durationInFrames={20}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.42} />
      </Sequence>
      <Sequence from={CUTS.policeUpgradeFrame} durationInFrames={32}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.72} />
      </Sequence>
      <Sequence from={CUTS.makeoverEnd} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.88} />
      </Sequence>
      <Sequence from={CUTS.makeoverEnd + 8} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.chaChing.src)} volume={0.78} />
      </Sequence>
      <Sequence from={Math.max(0, CUTS.total - 75)} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.82} />
      </Sequence>

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 52, near: 0.03, far: 2500, position: [0, 3.2, 8.2]}}
      >
        <RainbowV3World3D />
      </ThreeCanvas>

      <CinemaLookOverlayV13 mood={isBarNight ? 'neonPhonkNight' : 'goldenDay'} />

      {(frame >= CUTS.makeoverEnd && frame < CUTS.makeoverEnd + 36) && (
        <MangaSpeedLines mode="radial" color="#f472b6" opacity={0.32} />
      )}

      {/* Frame-Locked Viral Subtitles reading EXACT same manifest.json frames */}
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
