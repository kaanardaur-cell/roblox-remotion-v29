import React, {useMemo} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {
  MANIFEST_TOWN_DURATION,
  MANIFEST_TOWN_LINES,
  MANIFEST_TOWN_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/manifest_town/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {
  ArtisticCinemaLightingV13,
  type CinemaLightingPresetV13,
} from '../lighting/ArtisticCinemaLightingV13';
import {
  getArtisticPlasterTexture,
  getAsphaltRoadTexture,
  getCobblestoneTexture,
  getWoodPlankTexture,
} from '../lighting/ProceduralArtMaterialsV13';
import {ArtisticSkyDomeV13, type ArtisticSkyMoodV13} from '../locations/ArtisticSkyDomeV13';
import {
  ArtisticBuilding3D,
  ArtisticPlazaBench3D,
  ArtisticStreetLamp3D,
  ArtisticTree3D,
  CinemaLookOverlayV13,
} from '../locations/ArtisticWorldAssetsV13';
import {
  CameraDrone3D,
  CreatorBillboard3D,
  TurkishTeaGlassMeta3D,
} from '../props/CreatorMetaProps3D';
import {
  MANIFEST_IDOLS,
  MorphingManifestDancer,
} from '../props/ManifestIdols3D';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions} from '../vfx/ViralCaptionEngine';
import {SigmaEditFlash} from '../vfx/MemeEngineV11';
import {AnimeImpactFrames, MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const BU_KASABADA_MANIFEST_DURATION = MANIFEST_TOWN_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = MANIFEST_TOWN_TIMELINE;
const S = MANIFEST_TOWN_TIMELINE.scenes;

const BERK_PROPS = {
  outfitPreset: 'casualTee' as const,
  headwear: 'starBeanie' as const,
  primaryColor: '#2563eb',
  secondaryColor: '#1e293b',
  accentColor: '#f472b6',
};

const GUL_TEYZE_PROPS = {
  outfitPreset: 'cozyCardigan' as const,
  headwear: 'grandmaBun' as const,
  primaryColor: '#ec4899',
  secondaryColor: '#334155',
  accentColor: '#fde047',
};

const MUHTAR_PROPS = {
  outfitPreset: 'mayorTux' as const,
  headwear: 'shortQuiff' as const,
  primaryColor: '#0f172a',
  secondaryColor: '#1e293b',
  accentColor: '#f472b6',
};

const ARDA_PROPS = {
  outfitPreset: 'streetHoodie' as const,
  headwear: 'backwardsCap' as const,
  primaryColor: '#db2777',
  secondaryColor: '#0f172a',
  accentColor: '#38bdf8',
};

const TOWN_DANCER_A = {
  outfitPreset: 'casualTee' as const,
  headwear: 'cap' as const,
  primaryColor: '#6366f1',
  secondaryColor: '#1e293b',
  accentColor: '#fde047',
};

const TOWN_DANCER_B = {
  outfitPreset: 'streetHoodie' as const,
  headwear: 'bucketHat' as const,
  primaryColor: '#14b8a6',
  secondaryColor: '#0f172a',
  accentColor: '#f472b6',
};

// Exact transformation trigger frames (all synced cleanly to music beats!)
const MORPH_FRAMES = {
  s1Zoktay: 18,
  s1Lidya: 28,
  s1Hilal: 40,
  s1Sueda: 48,
  s1Mina: 58,
  s1Esin: 66,
  s2BerkToZoktay: S.s2BerkCarDance.start + 34, // 256
  s3GulToLidya: S.s3GulTeyzeMarket.start + 30, // 502
  s4MuhtarToMina: S.s4MuhtarPigeonMoonwalk.start + 30, // 731
  s4BackupToEsin: S.s4MuhtarPigeonMoonwalk.start + 46, // 747
  s7ArdaToHilal: S.s7ArdaPinkTornado.start + 24, // 1552
  s10MascotToIdol: T.chorusDropFrame, // 2214
} as const;

function getMouthOpen(frame: number, speakerFilter?: 'narrator' | 'arda'): number {
  for (const line of MANIFEST_TOWN_LINES) {
    if (speakerFilter && line.speaker !== speakerFilter) continue;
    if (frame >= line.startFrame && frame <= line.endFrame) {
      const arr = VO_RMS[line.id];
      if (!arr || arr.length === 0) return 0.35;
      const idx = Math.min(arr.length - 1, Math.max(0, frame - line.startFrame));
      return arr[idx] ?? 0;
    }
  }
  return 0;
}

function isSpeechActive(frame: number): boolean {
  for (const line of MANIFEST_TOWN_LINES) {
    if (frame >= line.startFrame - 3 && frame <= line.endFrame + 3) return true;
  }
  return false;
}

/** Crisp UTF-8 Turkish 3D Signboard */
const TurkishSignBoard3D: React.FC<{
  text: string;
  bgColor?: string;
  textColor?: string;
  borderColor?: string;
  width?: number;
  height?: number;
  fontSize?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({
  text,
  bgColor = '#ffffff',
  textColor = '#0f172a',
  borderColor = '#0f172a',
  width = 3.0,
  height = 0.85,
  fontSize = 58,
  position = [0, 2.5, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 224;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, canvas.width - 18, canvas.height - 18);
    ctx.fillStyle = textColor;
    ctx.font = `900 ${fontSize}px "Arial Black", "Montserrat", "Noto Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2, canvas.width - 56);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [text, bgColor, textColor, borderColor, fontSize]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0, -0.05]} castShadow>
        <boxGeometry args={[width + 0.08, height + 0.08, 0.08]} />
        <meshStandardMaterial color={borderColor} roughness={0.35} metalness={0.35} />
      </mesh>
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/** Engine V13 Artistic Town Stage (Concert Neon Night / Golden Day / Sunset) */
const ArtisticManifestTownV13: React.FC<{
  mood: ArtisticSkyMoodV13;
  lightingPreset: CinemaLightingPresetV13;
  concertMode?: boolean;
}> = ({mood, lightingPreset, concertMode = false}) => {
  const isNight = mood === 'neonPhonkNight';
  const cobbleTex = useMemo(() => getCobblestoneTexture(7, 7, isNight ? '#334155' : '#efe7db'), [isNight]);
  const asphaltTex = useMemo(() => getAsphaltRoadTexture(3, 8, isNight), [isNight]);

  return (
    <>
      <ArtisticCinemaLightingV13 preset={lightingPreset} />
      <ArtisticSkyDomeV13 mood={mood} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[95, 95]} />
        <meshStandardMaterial color={isNight ? '#1e1b4b' : '#86efac'} roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]} receiveShadow>
        <planeGeometry args={[32, 38]} />
        <meshStandardMaterial map={cobbleTex} roughness={isNight ? 0.3 : 0.78} metalness={isNight ? 0.25 : 0.02} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -10]} receiveShadow>
        <planeGeometry args={[12.5, 38]} />
        <meshStandardMaterial map={asphaltTex} roughness={isNight ? 0.22 : 0.84} metalness={isNight ? 0.35 : 0.04} />
      </mesh>

      <ArtisticBuilding3D
        position={[-11.8, 0, -8]}
        rotation={[0, 0.32, 0]}
        width={8.5}
        height={13.5}
        wallColor={isNight ? '#312e81' : '#fde6c8'}
        trimColor={isNight ? '#ec4899' : '#c2410c'}
        awningColor={isNight ? '#f472b6' : '#e11d48'}
        isNight={isNight}
      />
      <ArtisticBuilding3D
        position={[11.8, 0, -8]}
        rotation={[0, -0.32, 0]}
        width={8.5}
        height={15.0}
        wallColor={isNight ? '#1e1b4b' : '#dbeafe'}
        trimColor={isNight ? '#38bdf8' : '#1d4ed8'}
        awningColor={isNight ? '#c026d3' : '#f59e0b'}
        isNight={isNight}
      />
      <ArtisticBuilding3D
        position={[-13.5, 0, -22]}
        rotation={[0, 0.12, 0]}
        width={10}
        height={17}
        wallColor={isNight ? '#3b0764' : '#fce7f3'}
        trimColor={isNight ? '#f472b6' : '#be185d'}
        awningColor={isNight ? '#facc15' : '#10b981'}
        isNight={isNight}
      />
      <ArtisticBuilding3D
        position={[13.5, 0, -22]}
        rotation={[0, -0.12, 0]}
        width={10}
        height={18.5}
        wallColor={isNight ? '#172554' : '#fef3c7'}
        trimColor={isNight ? '#38bdf8' : '#b45309'}
        awningColor={isNight ? '#e879f9' : '#2563eb'}
        isNight={isNight}
      />

      <ArtisticTree3D position={[-7.6, 0, -4.5]} scale={1.08} />
      <ArtisticTree3D position={[7.6, 0, -4.5]} scale={1.12} />
      <ArtisticStreetLamp3D position={[-6.4, 0, -1.5]} isNight={isNight} />
      <ArtisticStreetLamp3D position={[6.4, 0, -1.5]} isNight={isNight} />
      <ArtisticPlazaBench3D position={[-7.6, 0, 1.8]} rotation={[0, 0.55, 0]} />
      <ArtisticPlazaBench3D position={[7.6, 0, 1.8]} rotation={[0, -0.55, 0]} />

      {concertMode && (
        <>
          <CreatorBillboard3D
            position={[-4.6, 10.6, -15.5]}
            rotation={[0, 0.22, 0]}
            width={8.4}
            height={4.1}
            title="MANIFEST"
            subtitle="TURNE KONSERİ"
            accent="#f472b6"
          />
          <CreatorBillboard3D
            position={[4.6, 11.2, -16.5]}
            rotation={[0, -0.22, 0]}
            width={8.4}
            height={4.1}
            title="%100 MOD"
            subtitle="DANS ZAMANI!"
            accent="#38bdf8"
          />
          <CameraDrone3D center={[-1.8, 5.8, -3.5]} orbitRadius={2.4} orbitSpeed={0.06} />
          <CameraDrone3D center={[2.0, 6.2, -4.2]} orbitRadius={2.5} orbitSpeed={-0.055} />
          {/* Pink/Cyan Concert Spot Beams */}
          {[-4.2, -1.4, 1.4, 4.2].map((bx, i) => (
            <mesh key={i} position={[bx, 6.0, -7.5]} rotation={[0.25, 0, (i - 1.5) * 0.14]}>
              <coneGeometry args={[2.1, 13.5, 16, 1, true]} />
              <meshBasicMaterial
                color={i % 2 === 0 ? '#f472b6' : '#38bdf8'}
                transparent
                opacity={0.14}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          ))}
        </>
      )}
    </>
  );
};

/** Cozy Quiet Room Interior (for Scene 5 Silence & Tea) */
const QuietTeaRoomV13: React.FC = () => {
  const woodTex = useMemo(() => getWoodPlankTexture('#8c5a32', 4, 4), []);
  const plasterTex = useMemo(() => getArtisticPlasterTexture('#334155', 3, 2), []);
  return (
    <>
      <ArtisticCinemaLightingV13 preset="cozyInterior" />
      <color attach="background" args={['#1e293b']} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <meshStandardMaterial map={woodTex} roughness={0.62} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.2]} receiveShadow>
        <planeGeometry args={[7.0, 5.0]} />
        <meshStandardMaterial color="#0284c7" roughness={0.92} />
      </mesh>
      <mesh position={[0, 5.5, -4.2]} receiveShadow>
        <boxGeometry args={[22, 11, 0.4]} />
        <meshStandardMaterial map={plasterTex} roughness={0.82} />
      </mesh>
      {/* Tea Table */}
      <group position={[-1.4, 0, -0.4]}>
        <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.4, 0.18, 1.4]} />
          <meshStandardMaterial color="#78350f" roughness={0.6} />
        </mesh>
        {[-0.95, 0.95].map((lx, i) => (
          <mesh key={i} position={[lx, 0.62, 0]} castShadow>
            <boxGeometry args={[0.18, 1.24, 1.1]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
        ))}
        {/* Grounded Turkish Tea Glass & Book "SESSİZLİK 101" */}
        <group position={[-0.45, 1.34, 0.15]}>
          <TurkishTeaGlassMeta3D scale={1.2} />
        </group>
        <mesh position={[0.45, 1.4, 0.1]} rotation={[0, 0.2, 0]} castShadow>
          <boxGeometry args={[0.75, 0.12, 0.55]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.5} />
        </mesh>
      </group>
    </>
  );
};

/** Iconic Blocky Bowtie Pigeon (with optional Pink Star Shades for Manifest Concert!) */
const BowtiePigeon3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  frame: number;
  pinkShades?: boolean;
  dancing?: boolean;
}> = ({position, rotation = [0, 0, 0], scale = 1, frame, pinkShades = false, dancing = false}) => {
  const flap = dancing ? Math.sin(frame * 0.65) * 0.7 : Math.sin(frame * 0.14) * 0.08;
  const bob = dancing ? Math.abs(Math.sin(frame * 0.35)) * 0.16 : Math.abs(Math.sin(frame * 0.22)) * 0.05;
  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[0.72, 0.65, 0.96]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.08, 0.28]} castShadow>
        <boxGeometry args={[0.52, 0.5, 0.52]} />
        <meshStandardMaterial color="#64748b" roughness={0.52} />
      </mesh>
      <mesh position={[0, 1.02, 0.65]}>
        <coneGeometry args={[0.11, 0.28, 4]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.35} />
      </mesh>
      <mesh position={[-0.18, 1.15, 0.55]}>
        <boxGeometry args={[0.1, 0.1, 0.04]} />
        <meshBasicMaterial color="#020617" />
      </mesh>
      <mesh position={[0.18, 1.15, 0.55]}>
        <boxGeometry args={[0.1, 0.1, 0.04]} />
        <meshBasicMaterial color="#020617" />
      </mesh>
      {pinkShades && (
        <group position={[0, 1.16, 0.57]}>
          <mesh position={[-0.16, 0, 0]}>
            <boxGeometry args={[0.2, 0.14, 0.08]} />
            <meshStandardMaterial color="#ec4899" emissive="#db2777" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[0.16, 0, 0]}>
            <boxGeometry args={[0.2, 0.14, 0.08]} />
            <meshStandardMaterial color="#ec4899" emissive="#db2777" emissiveIntensity={0.85} />
          </mesh>
        </group>
      )}
      <group position={[0, 0.78, 0.5]}>
        <mesh position={[-0.13, 0, 0]} rotation={[0, 0, 0.35]}>
          <boxGeometry args={[0.2, 0.14, 0.08]} />
          <meshStandardMaterial color="#ef4444" roughness={0.35} />
        </mesh>
        <mesh position={[0.13, 0, 0]} rotation={[0, 0, -0.35]}>
          <boxGeometry args={[0.2, 0.14, 0.08]} />
          <meshStandardMaterial color="#ef4444" roughness={0.35} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.1, 0.1, 0.1]} />
          <meshStandardMaterial color="#b91c1c" />
        </mesh>
      </group>
      <mesh position={[-0.44, 0.62, -0.05]} rotation={[0, 0, flap]} castShadow>
        <boxGeometry args={[0.18, 0.45, 0.75]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.55} />
      </mesh>
      <mesh position={[0.44, 0.62, -0.05]} rotation={[0, 0, -flap]} castShadow>
        <boxGeometry args={[0.18, 0.45, 0.75]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.55} />
      </mesh>
      <mesh position={[-0.16, 0.14, 0.05]}>
        <boxGeometry args={[0.08, 0.28, 0.08]} />
        <meshStandardMaterial color="#f59e0b" />
      </mesh>
      <mesh position={[0.16, 0.14, 0.05]}>
        <boxGeometry args={[0.08, 0.28, 0.08]} />
        <meshStandardMaterial color="#f59e0b" />
      </mesh>
    </group>
  );
};

/** Neon Pink Concert Speaker Tower (pulses to exact active song beat!) */
const NeonConcertSpeaker3D: React.FC<{
  position: [number, number, number];
  beatPulse: number;
  scale?: number;
}> = ({position, beatPulse, scale = 1}) => {
  const pulse = 1 + beatPulse * 0.12;
  return (
    <group position={position} scale={[scale * pulse, scale, scale * pulse]}>
      <mesh position={[0, 1.3, 0]} castShadow>
        <boxGeometry args={[1.6, 2.6, 1.2]} />
        <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.4} />
      </mesh>
      {[0.75, 1.85].map((wy, idx) => (
        <mesh key={idx} position={[0, wy, 0.62]}>
          <torusGeometry args={[0.45, 0.08, 12, 24]} />
          <meshStandardMaterial color="#f472b6" emissive="#ec4899" emissiveIntensity={1.9} />
        </mesh>
      ))}
    </group>
  );
};

/** Falling Pink & Cyan Concert Confetti */
const PinkConfetti3D: React.FC<{frame: number; origin: [number, number, number]; count?: number}> = ({
  frame,
  origin,
  count = 20,
}) => (
  <group position={origin}>
    {Array.from({length: count}).map((_, i) => {
      const seed = (i * 137.5) % 360;
      const x = Math.sin(seed) * 4.2;
      const z = Math.cos(seed) * 3.4;
      const y = 8.0 - ((frame * 0.14 + i * 0.65) % 7.6);
      const col = i % 3 === 0 ? '#f472b6' : i % 3 === 1 ? '#38bdf8' : '#fde047';
      return (
        <mesh key={i} position={[x, y, z]} rotation={[frame * 0.12 + i, frame * 0.09, i * 0.7]}>
          <boxGeometry args={[0.32, 0.04, 0.22]} />
          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.65} />
        </mesh>
      );
    })}
  </group>
);

export const BuKasabadaManifest: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const speechActive = isSpeechActive(frame);
  const inSilenceGap = frame >= T.silenceStartFrame && frame < T.chorusDropFrame;
  const inChorusDrop = frame >= T.chorusDropFrame;

  // Manifest songs play strictly on dancing scenes; classic channel BGM plays on quiet/narration scenes!
  const activeManifestCue =
    frame < T.benHaricZoomFrame
      ? {start: 0, end: T.benHaricZoomFrame, bpm: 146.3, file: 'audio/manifest_town/kts_chorus.wav'}
      : frame >= S.s2BerkCarDance.start && frame < S.s2BerkCarDance.end
        ? {start: S.s2BerkCarDance.start, end: S.s2BerkCarDance.end, bpm: 146.3, file: 'audio/manifest_town/kts_chorus.wav'}
        : frame >= S.s3GulTeyzeMarket.start && frame < S.s3GulTeyzeMarket.end
          ? {start: S.s3GulTeyzeMarket.start, end: S.s3GulTeyzeMarket.end, bpm: 98.4, file: 'audio/manifest_town/daha_iyi_chorus.wav'}
          : frame >= S.s4MuhtarPigeonMoonwalk.start && frame < S.s4MuhtarPigeonMoonwalk.end
            ? {start: S.s4MuhtarPigeonMoonwalk.start, end: S.s4MuhtarPigeonMoonwalk.end, bpm: 113.2, file: 'audio/manifest_town/hileli_chorus.wav'}
            : frame >= S.s7ArdaPinkTornado.start && frame < T.hussHits[1].frame
              ? {start: S.s7ArdaPinkTornado.start, end: T.hussHits[1].frame, bpm: 146.3, file: 'audio/manifest_town/kts_chorus.wav'}
              : frame >= T.chorusDropFrame
                ? {start: T.chorusDropFrame, end: MANIFEST_TOWN_DURATION, bpm: 113.2, file: 'audio/manifest_town/hileli_chorus.wav'}
                : null;

  const classicBgmVolume =
    inSilenceGap || activeManifestCue !== null ? 0 : speechActive ? 0.12 : 0.24;

  // Keep Hileli loud & continuous all through the last 2 seconds! Smooth 0.25s tail fade ONLY at 2595..2610.
  const finaleAudioTail =
    frame >= MANIFEST_TOWN_DURATION - 15
      ? interpolate(frame, [MANIFEST_TOWN_DURATION - 15, MANIFEST_TOWN_DURATION], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;
  const manifestSongVolume = inChorusDrop
    ? (speechActive ? 0.25 : 0.46) * finaleAudioTail
    : speechActive
      ? 0.19
      : 0.34;

  // Exact BPM-locked dance beat pulse & left-right groove sway synced to active Manifest track!
  const beatPhase = activeManifestCue
    ? ((frame - activeManifestCue.start) / 60) * (activeManifestCue.bpm / 60)
    : 0;
  const beatPulse = activeManifestCue ? Math.pow(Math.abs(Math.sin(beatPhase * Math.PI)), 2.0) : 0;
  const grooveSway = activeManifestCue ? Math.sin(beatPhase * Math.PI) : 0;

  // Keep HUSS! #1 (quiet tea) and HUSS! #2 (tornado launch); let Hileli rule the final 2s uninterrupted!
  const activeHussHits = useMemo(() => T.hussHits.slice(0, 2), []);
  const activeHuss = activeHussHits.find((h) => frame >= h.frame && frame < h.frame + h.duration);

  // Smooth fade to black ONLY in the final 0.27s (2594..2610) so the final 2s concert energy shines!
  const visualFadeStart = MANIFEST_TOWN_DURATION - 16;
  const fadeBlack =
    frame >= visualFadeStart
      ? interpolate(frame, [visualFadeStart, MANIFEST_TOWN_DURATION - 1], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  const hussBoomFrame = T.hussHits[1].frame;
  const allImpactFrames = useMemo(
    () => [
      T.benHaricZoomFrame,
      MORPH_FRAMES.s2BerkToZoktay + 10,
      MORPH_FRAMES.s3GulToLidya + 10,
      MORPH_FRAMES.s4MuhtarToMina + 10,
      T.s7TornadoFrame,
      T.chorusDropFrame,
      ...T.hussHits.slice(0, 2).map((h) => h.frame),
    ],
    [],
  );

  const boomFlashOpacity =
    (frame >= hussBoomFrame && frame <= hussBoomFrame + 3) ||
    (frame >= T.benHaricZoomFrame && frame <= T.benHaricZoomFrame + 2) ||
    (frame >= T.chorusDropFrame && frame <= T.chorusDropFrame + 5)
      ? interpolate(
          frame >= T.chorusDropFrame
            ? frame - T.chorusDropFrame
            : frame >= hussBoomFrame
              ? frame - hussBoomFrame
              : frame - T.benHaricZoomFrame,
          [0, 5],
          [0.85, 0],
          {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
        )
      : 0;

  const manifestPct = Math.round(
    interpolate(Easing.out(Easing.cubic)(Math.min(1, frame / (T.benHaricZoomFrame - 10))), [0, 1], [100, 9999]),
  );

  const cameraShots: CinemaShotCue[] = useMemo(
    () => [
      // KILLER 0..2.0s HOOK: Neon Concert Plaza Sweep showing all 6 Manifest Idols morphing behind Mascot!
      {
        id: 's1_concert_sweep',
        preset: 'dollyZoom',
        startFrame: S.s1ConcertHook.start,
        endFrame: 105,
        target: [0, 2.8, -1.6],
        frameTargets: [
          {pos: [-3.4, 2.8, -3.5], width: 2.2, height: 5.8},
          {pos: [3.4, 2.8, -3.5], width: 2.2, height: 5.8},
          {pos: [0, 2.7, 0.8], width: 2.4, height: 5.4},
        ],
        distanceScale: 1.06,
      },
      {
        id: 's1_walk_calm',
        preset: 'modernFraming',
        startFrame: 105,
        endFrame: T.benHaricZoomFrame,
        target: [0, 2.8, -0.8],
        frameTargets: [
          {pos: [-2.6, 2.8, -2.6], width: 2.2, height: 5.8},
          {pos: [2.6, 2.8, -2.6], width: 2.2, height: 5.8},
          {pos: [0, 2.6, 0.3], width: 2.2, height: 5.4},
        ],
      },
      // Clean "BEN HARİÇ." Face Punch-Zoom (zero hair crop!)
      {
        id: 's1_ben_haric',
        preset: 'modernFraming',
        startFrame: T.benHaricZoomFrame,
        endFrame: S.s1ConcertHook.end,
        target: [0, 3.65, 0.15],
        autoFrameSubjectHeight: 3.1,
        distanceScale: 1.08,
      },
      // Scene 2: Berk -> Zoktay on Car Roof (safe top margin for floating badge!)
      {
        id: 's2_berk_car',
        preset: 'modernFraming',
        startFrame: S.s2BerkCarDance.start,
        endFrame: S.s2BerkCarDance.end,
        target: [0.3, 3.6, -0.2],
        frameTargets: [
          {pos: [0, 4.1, -0.2], width: 3.8, height: 6.4},
          {pos: [2.5, 3.0, -1.5], width: 1.4, height: 4.5},
        ],
        distanceScale: 1.08,
      },
      // Scene 3: Gül Teyze -> Lidya at Market Stall
      {
        id: 's3_gul_market',
        preset: 'modernFraming',
        startFrame: S.s3GulTeyzeMarket.start,
        endFrame: S.s3GulTeyzeMarket.end,
        target: [0, 2.8, 0.2],
        frameTargets: [
          {pos: [-1.5, 1.9, 0.4], width: 2.6, height: 3.8},
          {pos: [1.3, 3.0, 0.3], width: 2.4, height: 6.0},
        ],
        distanceScale: 1.06,
      },
      // Scene 4: Muhtar -> Mina + Esin + Bowtie Pigeon doing Hileli Dice Choreography!
      {
        id: 's4_muhtar_moonwalk',
        preset: 'modernFraming',
        startFrame: S.s4MuhtarPigeonMoonwalk.start,
        endFrame: S.s4MuhtarPigeonMoonwalk.end,
        target: [-0.2, 2.7, 0.1],
        frameTargets: [
          {pos: [-2.7, 2.7, -1.8], width: 2.0, height: 5.6},
          {pos: [-1.1, 2.9, 0.4], width: 2.2, height: 6.0},
          {pos: [1.5, 1.5, 0.4], width: 2.2, height: 3.4},
        ],
        distanceScale: 1.06,
      },
      {
        id: 's5_silence_tea',
        preset: 'modernFraming',
        startFrame: S.s5SilenceTea.start,
        endFrame: S.s5SilenceTea.end,
        target: [0, 2.5, 0],
        frameTargets: [
          {pos: [-1.4, 1.8, -0.4], width: 2.6, height: 2.8},
          {pos: [0.9, 2.6, 0.4], width: 2.2, height: 5.2},
        ],
      },
      {
        id: 's6_arda_mock',
        preset: 'dialoguePingPong',
        startFrame: S.s6ArdaMockery.start,
        endFrame: S.s6ArdaMockery.end,
        target: [1.4, 2.7, 0.4],
        secondaryTarget: [-1.4, 2.7, 0.4],
        frameTargets: [
          {pos: [-1.4, 2.6, 0.4], width: 2.2, height: 5.2},
          {pos: [1.4, 2.6, 0.4], width: 2.2, height: 5.2},
        ],
      },
      {
        id: 's7_pink_tornado',
        preset: 'dutchAngleTension',
        startFrame: S.s7ArdaPinkTornado.start,
        endFrame: S.s7ArdaPinkTornado.end,
        target: [0, 3.2, 0],
        autoFrameSubjectHeight: 6.4,
      },
      {
        id: 's8_sunset_king',
        preset: 'lowAngleHero',
        startFrame: S.s8SunsetNormalKing.start,
        endFrame: S.s8SunsetNormalKing.end,
        target: [0, 3.0, 0],
        autoFrameSubjectHeight: 5.4,
      },
      {
        id: 's9_headphones_off',
        preset: 'modernFraming',
        startFrame: S.s9HeadphonesOff.start,
        endFrame: S.s9HeadphonesOff.end,
        target: [0, 3.2, 0.2],
        autoFrameSubjectHeight: 4.0,
      },
      // Scene 10: GRAND FINALE — Transformed Mascot + Full 6-Member Manifest V-Formation + Pigeon!
      {
        id: 's10_lead_dancer',
        preset: 'modernFraming',
        startFrame: S.s10MascotLeadDancer.start,
        endFrame: S.s10MascotLeadDancer.end,
        target: [0, 2.9, -0.8],
        frameTargets: [
          {pos: [-3.5, 2.8, -3.2], width: 2.2, height: 5.8},
          {pos: [3.5, 2.8, -3.2], width: 2.2, height: 5.8},
          {pos: [0, 2.9, 0.6], width: 2.6, height: 6.0},
        ],
        distanceScale: 1.08,
      },
      // Scene 11: Final 2 Seconds — Mascot Idol Hero Wink + Full 6-Member Synchronized V-Pose Behind!
      {
        id: 's11_wink',
        preset: 'modernFraming',
        startFrame: S.s11WinkEnd.start,
        endFrame: S.s11WinkEnd.end,
        target: [0, 3.2, -0.1],
        frameTargets: [
          {pos: [-2.4, 2.9, -2.0], width: 2.0, height: 5.2},
          {pos: [2.4, 2.9, -2.0], width: 2.0, height: 5.2},
          {pos: [0, 3.2, 0.5], width: 2.4, height: 4.6},
        ],
        distanceScale: 1.0,
      },
    ],
    [],
  );

  const inS1 = frame >= S.s1ConcertHook.start && frame < S.s1ConcertHook.end;
  const inS2 = frame >= S.s2BerkCarDance.start && frame < S.s2BerkCarDance.end;
  const inS3 = frame >= S.s3GulTeyzeMarket.start && frame < S.s3GulTeyzeMarket.end;
  const inS4 = frame >= S.s4MuhtarPigeonMoonwalk.start && frame < S.s4MuhtarPigeonMoonwalk.end;
  const inS5 = frame >= S.s5SilenceTea.start && frame < S.s5SilenceTea.end;
  const inS6 = frame >= S.s6ArdaMockery.start && frame < S.s6ArdaMockery.end;
  const inS7 = frame >= S.s7ArdaPinkTornado.start && frame < S.s7ArdaPinkTornado.end;
  const inS8 = frame >= S.s8SunsetNormalKing.start && frame < S.s8SunsetNormalKing.end;
  const inS9 = frame >= S.s9HeadphonesOff.start && frame < S.s9HeadphonesOff.end;
  const inS10 = frame >= S.s10MascotLeadDancer.start && frame < S.s10MascotLeadDancer.end;
  const inS11 = frame >= S.s11WinkEnd.start;

  const isWinking = inS11 && frame >= T.winkFrame && frame < T.winkFrame + 28;
  const inBenHaricBeat = inS1 && frame >= T.benHaricZoomFrame;

  const cinemaMood: 'goldenDay' | 'dreamySunset' | 'neonPhonkNight' =
    inS8 ? 'dreamySunset' : inS1 || inS7 || inS10 || inS11 ? 'neonPhonkNight' : 'goldenDay';

  // Scene 10 Mascot & 6-Member Manifest Finale Routine: Hileli Dice -> Synchronized V-Star Finale!
  const finaleChoreoPose =
    frame < T.chorusDropFrame + 145 ? 'manifestHileliDice' : 'manifestIdolFinale';

  return (
    <AbsoluteFill style={{backgroundColor: '#020617'}}>
      {/* Classic Channel BGM (plays ONLY on quiet/narration/non-dancing scenes!) */}
      <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={classicBgmVolume} />

      {/* Real Manifest Song Pockets (kick in ONLY when someone is dancing, continuing through last 2s!) */}
      <Sequence from={0} durationInFrames={T.benHaricZoomFrame}>
        <Audio src={staticFile('audio/manifest_town/kts_chorus.wav')} volume={manifestSongVolume} />
      </Sequence>
      <Sequence from={S.s2BerkCarDance.start} durationInFrames={S.s2BerkCarDance.end - S.s2BerkCarDance.start}>
        <Audio src={staticFile('audio/manifest_town/kts_chorus.wav')} volume={manifestSongVolume} />
      </Sequence>
      <Sequence from={S.s3GulTeyzeMarket.start} durationInFrames={S.s3GulTeyzeMarket.end - S.s3GulTeyzeMarket.start}>
        <Audio src={staticFile('audio/manifest_town/daha_iyi_chorus.wav')} volume={manifestSongVolume} />
      </Sequence>
      <Sequence from={S.s4MuhtarPigeonMoonwalk.start} durationInFrames={S.s4MuhtarPigeonMoonwalk.end - S.s4MuhtarPigeonMoonwalk.start}>
        <Audio src={staticFile('audio/manifest_town/hileli_chorus.wav')} volume={manifestSongVolume} />
      </Sequence>
      <Sequence from={S.s7ArdaPinkTornado.start} durationInFrames={T.hussHits[1].frame - S.s7ArdaPinkTornado.start}>
        <Audio src={staticFile('audio/manifest_town/kts_chorus.wav')} volume={manifestSongVolume} />
      </Sequence>
      <Sequence from={T.chorusDropFrame} durationInFrames={MANIFEST_TOWN_DURATION - T.chorusDropFrame}>
        <Audio src={staticFile('audio/manifest_town/hileli_chorus.wav')} volume={manifestSongVolume} />
      </Sequence>

      {/* Zero-Drift Turkish VO Clips */}
      {MANIFEST_TOWN_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame + 2}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Killer 3-Second Hook SFX: "Ben hariç." Vine Boom */}
      <Sequence from={T.benHaricZoomFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.85} />
      </Sequence>

      {/* 2 Clean Mid-Video HUSS! Hits (final 2 seconds kept purely musical with Hileli!) */}
      {activeHussHits.map((h, i) => (
        <Sequence key={`huss_${i}`} from={h.frame} durationInFrames={h.duration + 6}>
          <Audio src={staticFile(h.file)} volume={0.92} />
          {h.hasBoom && <Audio src={staticFile(SFX_FILES.vineBoom.src)} volume={0.9} />}
        </Sequence>
      ))}

      {/* Warm Sparkle Pop Shimmer SFX on Manifest Idol Transformations */}
      {[
        MORPH_FRAMES.s1Zoktay,
        MORPH_FRAMES.s2BerkToZoktay,
        MORPH_FRAMES.s3GulToLidya,
        MORPH_FRAMES.s4MuhtarToMina,
        MORPH_FRAMES.s7ArdaToHilal,
      ].map((mf, idx) => (
        <Sequence key={`morph_sfx_${idx}`} from={mf} durationInFrames={32}>
          <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.46} />
        </Sequence>
      ))}

      {/* Scene-Synced Comedy SFX */}
      <Sequence from={T.s7TornadoFrame} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.recordScratchFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.88} />
      </Sequence>
      <Sequence from={T.chorusDropFrame} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.winkFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.62} />
      </Sequence>

      {/* Main Engine V13 Artistic Cinema 3D Stage */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 42, near: 0.03, far: 2500, position: [0, 3.2, 11.2]}}
      >
        <CinemaCameraRig shots={cameraShots} impactFrames={allImpactFrames} />

        {/* SCENE 1: KILLER 3-SECOND HOOK — Townspeople Morph into All 6 Manifest Idols -> "BEN HARİÇ." */}
        {inS1 && (
          <>
            <ArtisticManifestTownV13 mood="neonPhonkNight" lightingPreset="neonPhonkNight" concertMode />
            <GroundedShadow
              position={[0, 0, frame < T.benHaricZoomFrame ? interpolate(frame, [0, T.benHaricZoomFrame], [1.4, 0]) : 0]}
            />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              headwear="headphonesQuiff"
              position={[0, 0, frame < T.benHaricZoomFrame ? interpolate(frame, [0, T.benHaricZoomFrame], [1.4, 0]) : 0]}
              pose={frame < T.benHaricZoomFrame ? 'walk' : 'smugFold'}
              mood="deadpan"
              mouthOpen={getMouthOpen(frame, 'narrator')}
            />

            {/* Front Left: Berk -> Zoktay */}
            <GroundedShadow position={[-2.2, 0, -2.2]} />
            <MorphingManifestDancer
              frame={frame}
              morphFrame={MORPH_FRAMES.s1Zoktay}
              idolId="zoktay"
              normalProps={BERK_PROPS}
              position={[-2.2, beatPulse * 0.1, -2.2]}
              rotation={[0, 0.25 + grooveSway * 0.1, 0]}
              dancePose="manifestKtsPop"
              phaseOffset={0}
              badgeText="★ ZOKTAY"
            />

            {/* Front Right: Gül Teyze -> Lidya */}
            <GroundedShadow position={[2.2, 0, -2.2]} />
            <MorphingManifestDancer
              frame={frame}
              morphFrame={MORPH_FRAMES.s1Lidya}
              idolId="lidya"
              normalProps={GUL_TEYZE_PROPS}
              position={[2.2, beatPulse * 0.1, -2.2]}
              rotation={[0, -0.25 - grooveSway * 0.1, 0]}
              dancePose="manifestKtsPop"
              phaseOffset={0.14}
              badgeText="★ LİDYA"
            />

            {/* Back V-Formation: Hilal, Sueda, Mina, Esin */}
            <GroundedShadow position={[-3.7, 0, -4.3]} />
            <MorphingManifestDancer
              frame={frame}
              morphFrame={MORPH_FRAMES.s1Hilal}
              idolId="hilal"
              normalProps={TOWN_DANCER_A}
              position={[-3.7, beatPulse * 0.08, -4.3]}
              rotation={[0, 0.22, 0]}
              dancePose="manifestKtsPop"
              phaseOffset={0.28}
              showBadge={false}
            />
            <GroundedShadow position={[3.7, 0, -4.3]} />
            <MorphingManifestDancer
              frame={frame}
              morphFrame={MORPH_FRAMES.s1Sueda}
              idolId="sueda"
              normalProps={TOWN_DANCER_B}
              position={[3.7, beatPulse * 0.08, -4.3]}
              rotation={[0, -0.22, 0]}
              dancePose="manifestKtsPop"
              phaseOffset={0.28}
              showBadge={false}
            />
            <GroundedShadow position={[-1.5, 0, -5.6]} />
            <MorphingManifestDancer
              frame={frame}
              morphFrame={MORPH_FRAMES.s1Mina}
              idolId="mina"
              normalProps={MUHTAR_PROPS}
              position={[-1.5, beatPulse * 0.08, -5.6]}
              rotation={[0, 0.1, 0]}
              dancePose="manifestKtsPop"
              phaseOffset={0.42}
              showBadge={false}
            />
            <GroundedShadow position={[1.5, 0, -5.6]} />
            <MorphingManifestDancer
              frame={frame}
              morphFrame={MORPH_FRAMES.s1Esin}
              idolId="esin"
              normalProps={ARDA_PROPS}
              position={[1.5, beatPulse * 0.08, -5.6]}
              rotation={[0, -0.1, 0]}
              dancePose="manifestKtsPop"
              phaseOffset={0.42}
              showBadge={false}
            />
            <PinkConfetti3D frame={frame} origin={[0, 0, -2.0]} count={22} />
          </>
        )}

        {/* SCENE 2: Komşu Berk -> ZOKTAY on Car Roof (KTS 146.3 BPM Sharp Pop Isolation!) */}
        {inS2 && (
          <>
            <ArtisticManifestTownV13 mood="goldenDay" lightingPreset="goldenDay" />
            {/* Car Body */}
            <group position={[0, 0, 0]}>
              <mesh position={[0, 0.8, 0]} castShadow>
                <boxGeometry args={[3.4, 1.1, 5.2]} />
                <meshStandardMaterial color="#3b82f6" metalness={0.55} roughness={0.25} />
              </mesh>
              <mesh position={[0, 1.6, -0.2]} castShadow>
                <boxGeometry args={[2.8, 0.75, 3.0]} />
                <meshStandardMaterial color="#1d4ed8" metalness={0.5} roughness={0.25} />
              </mesh>
              {[-1.7, 1.7].map((wx, i) => (
                <group key={i}>
                  <mesh position={[wx, 0.45, 1.6]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.45, 0.45, 0.3, 14]} />
                    <meshStandardMaterial color="#0f172a" />
                  </mesh>
                  <mesh position={[wx, 0.45, -1.6]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.45, 0.45, 0.3, 14]} />
                    <meshStandardMaterial color="#0f172a" />
                  </mesh>
                </group>
              ))}
            </group>
            {/* Berk Morphs into ZOKTAY mid-dance on the car roof! */}
            <MorphingManifestDancer
              frame={frame}
              morphFrame={MORPH_FRAMES.s2BerkToZoktay}
              idolId="zoktay"
              normalProps={BERK_PROPS}
              position={[0, 1.98 + beatPulse * 0.12, -0.2]}
              rotation={[0, grooveSway * 0.16, 0]}
              preMorphPose="cheerBounce"
              dancePose="manifestKtsPop"
              badgeText="BERK → ZOKTAY"
            />
            {/* Pink Pulsing Traffic Light */}
            <group position={[2.5, 0, -1.5]}>
              <mesh position={[0, 2.2, 0]}>
                <cylinderGeometry args={[0.1, 0.1, 4.4, 10]} />
                <meshStandardMaterial color="#1e293b" />
              </mesh>
              <mesh position={[0, 4.1, 0]}>
                <boxGeometry args={[0.75, 1.5, 0.5]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
              <mesh position={[0, 3.65, 0.28]}>
                <circleGeometry args={[0.18, 14]} />
                <meshBasicMaterial color="#4ade80" />
              </mesh>
              <mesh position={[0, 4.35, 0.28]}>
                <circleGeometry args={[0.18, 14]} />
                <meshBasicMaterial color="#f472b6" />
              </mesh>
            </group>
            <PinkConfetti3D frame={frame} origin={[0, 0, -1.0]} count={16} />
          </>
        )}

        {/* SCENE 3: Gül Teyze -> LİDYA Market Concert (Daha İyi 98.4 BPM Diva Wave + Bouncing Tomatoes!) */}
        {inS3 && (
          <>
            <ArtisticManifestTownV13 mood="goldenDay" lightingPreset="goldenDay" />
            {/* Market Stall */}
            <group position={[-1.5, 0, 0.4]}>
              <mesh position={[0, 0.85, 0]} castShadow>
                <boxGeometry args={[2.5, 1.7, 1.4]} />
                <meshStandardMaterial color="#b45309" roughness={0.7} />
              </mesh>
              {/* Bouncing Tomatoes synced to Daha İyi BPM */}
              {[-0.6, 0, 0.6].map((tx, i) => (
                <mesh
                  key={i}
                  position={[tx, 1.95 + beatPulse * 0.52, 0.2]}
                  castShadow
                >
                  <sphereGeometry args={[0.24, 12, 12]} />
                  <meshStandardMaterial color={i === 1 ? '#22c55e' : '#ef4444'} roughness={0.35} />
                </mesh>
              ))}
            </group>
            <NeonConcertSpeaker3D position={[-3.0, 0, -0.8]} beatPulse={beatPulse} scale={0.95} />
            <GroundedShadow position={[1.3, 0, 0.3]} />
            <MorphingManifestDancer
              frame={frame}
              morphFrame={MORPH_FRAMES.s3GulToLidya}
              idolId="lidya"
              normalProps={GUL_TEYZE_PROPS}
              position={[1.3, beatPulse * 0.1, 0.3]}
              rotation={[0, -0.25 + grooveSway * 0.12, 0]}
              preMorphPose="cheerBounce"
              dancePose="manifestDahaIyiWave"
              rightHandProp="microphone"
              badgeText="GÜL TEYZE → LİDYA"
            />
          </>
        )}

        {/* SCENE 4: Muhtar Remzi -> MİNA + ESİN + Moonwalking Bowtie Pigeon (Hileli 113.2 BPM Dice Routine!) */}
        {inS4 && (
          <>
            <ArtisticManifestTownV13 mood="goldenDay" lightingPreset="goldenDay" />
            <NeonConcertSpeaker3D position={[0.2, 0, -2.9]} beatPulse={beatPulse} scale={1.15} />
            {/* Backup Idol Esin joining the Hileli Dice routine */}
            <GroundedShadow position={[-3.05, 0, -1.8]} />
            <MorphingManifestDancer
              frame={frame}
              morphFrame={MORPH_FRAMES.s4BackupToEsin}
              idolId="esin"
              normalProps={TOWN_DANCER_B}
              position={[-3.05, beatPulse * 0.08, -1.8]}
              rotation={[0, 0.32, 0]}
              preMorphPose="cheerBounce"
              dancePose="manifestHileliDice"
              phaseOffset={0.1}
              badgeText="★ ESİN"
              badgeYOffset={0.42}
            />
            <GroundedShadow position={[-1.0, 0, 0.4]} />
            <MorphingManifestDancer
              frame={frame}
              morphFrame={MORPH_FRAMES.s4MuhtarToMina}
              idolId="mina"
              normalProps={MUHTAR_PROPS}
              position={[-1.0, beatPulse * 0.1, 0.4]}
              rotation={[0, 0.25 + grooveSway * 0.1, 0]}
              preMorphPose="cheerBounce"
              dancePose="manifestHileliDice"
              badgeText="MUHTAR → MİNA"
            />
            <GroundedShadow position={[1.5 + grooveSway * 0.65, 0, 0.4]} radius={0.9} />
            <BowtiePigeon3D
              position={[1.5 + grooveSway * 0.65, beatPulse * 0.16, 0.4]}
              rotation={[0, -0.35 + grooveSway * 0.25, 0]}
              scale={1.2}
              frame={frame}
              pinkShades
              dancing
            />
          </>
        )}

        {/* SCENE 5: Quiet Tea & Silence 101 Book (Classic Channel BGM!) */}
        {inS5 && (
          <>
            <QuietTeaRoomV13 />
            <GroundedShadow position={[0.9, 0, 0.4]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              headwear="headphonesQuiff"
              position={[0.9, 0, 0.4]}
              rotation={[0, -0.25, 0]}
              pose="smugFold"
              mood="deadpan"
              mouthOpen={getMouthOpen(frame, 'narrator')}
            />
            <TurkishSignBoard3D
              text="SESSİZLİK %100"
              bgColor="#0f172a"
              textColor="#38bdf8"
              borderColor="#38bdf8"
              position={[0, 5.4, -3.5]}
            />
          </>
        )}

        {/* SCENE 6: Arda Mocks Mascot (Classic Channel BGM!) */}
        {inS6 && (
          <>
            <ArtisticManifestTownV13 mood="goldenDay" lightingPreset="goldenDay" />
            <GroundedShadow position={[-1.4, 0, 0.4]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              headwear="headphonesQuiff"
              position={[-1.4, 0, 0.4]}
              rotation={[0, 0.35, 0]}
              pose="smugFold"
              mood="deadpan"
            />
            <GroundedShadow position={[1.4, 0, 0.4]} />
            <ModernRobloxCharacter
              {...ARDA_PROPS}
              position={[1.4, 0, 0.4]}
              rotation={[0, -0.35, 0]}
              pose="laughPoint"
              mood="smug"
              mouthOpen={getMouthOpen(frame, 'arda')}
            />
          </>
        )}

        {/* SCENE 7: Arda -> HİLAL Cranks Volume 999 -> Hyper-Idol Pink Tornado Launch to Space! */}
        {inS7 && (
          <>
            <ArtisticManifestTownV13 mood="neonPhonkNight" lightingPreset="neonPhonkNight" concertMode />
            <NeonConcertSpeaker3D position={[-2.2, 0, -1.2]} beatPulse={beatPulse} />
            <NeonConcertSpeaker3D position={[2.2, 0, -1.2]} beatPulse={beatPulse} />
            <group
              position={[
                0,
                frame >= T.s7TornadoFrame
                  ? interpolate(frame, [T.s7TornadoFrame, S.s7ArdaPinkTornado.end], [0, 14], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    })
                  : 0,
                0,
              ]}
              rotation={[0, frame >= T.s7TornadoFrame ? (frame - T.s7TornadoFrame) * 0.58 : 0, 0]}
            >
              <MorphingManifestDancer
                frame={frame}
                morphFrame={MORPH_FRAMES.s7ArdaToHilal}
                idolId="hilal"
                normalProps={ARDA_PROPS}
                position={[0, 0, 0]}
                preMorphPose="cheerJump"
                dancePose={frame >= T.s7TornadoFrame ? 'victorySpin' : 'manifestKtsPop'}
                mood={frame >= T.s7TornadoFrame ? 'shocked' : 'happy'}
                badgeText="ARDA → HİLAL"
                showBadge={frame < T.s7TornadoFrame}
              />
              {frame >= T.s7TornadoFrame && (
                <mesh position={[0, 2.2, 0]}>
                  <coneGeometry args={[2.1, 4.6, 16, 1, true]} />
                  <meshBasicMaterial
                    color="#c084fc"
                    transparent
                    opacity={0.45}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                  />
                </mesh>
              )}
            </group>
            <TurkishSignBoard3D
              text={frame >= T.s7TornadoFrame ? 'YÖRÜNGEYE ÇIKTI!' : 'SES: %999'}
              bgColor={frame >= T.s7TornadoFrame ? '#ec4899' : '#0f172a'}
              textColor="#ffffff"
              borderColor="#fde047"
              position={[0, 5.6, -1.0]}
            />
          </>
        )}

        {/* SCENE 8: Sunset Normal Human King (Classic Channel BGM!) */}
        {inS8 && (
          <>
            <ArtisticManifestTownV13 mood="dreamySunset" lightingPreset="dreamySunset" />
            <mesh position={[0, 0.4, 0]} receiveShadow>
              <cylinderGeometry args={[1.9, 2.2, 0.8, 24]} />
              <meshStandardMaterial color="#eab308" metalness={0.75} roughness={0.2} />
            </mesh>
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              headwear="goldenCrown"
              position={[0, 0.8, 0]}
              pose="smugFold"
              mood="sigmaMewing"
              mouthOpen={getMouthOpen(frame, 'narrator')}
            />
          </>
        )}

        {/* SCENE 9: Mascot Takes Off Headphones ("Just for one second...") */}
        {inS9 && (
          <>
            <ArtisticManifestTownV13 mood="goldenDay" lightingPreset="goldenDay" />
            <GroundedShadow position={[0, 0, 0]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[0, 0, 0]}
              pose="idle"
              mood="deadpan"
              mouthOpen={getMouthOpen(frame, 'narrator')}
            />
          </>
        )}

        {/* SCENE 10: CHORUS DROP — Mascot Transforms + Leads ALL 6 Manifest Members in V-Formation! */}
        {inS10 && (
          <>
            <ArtisticManifestTownV13 mood="neonPhonkNight" lightingPreset="neonPhonkNight" concertMode />
            {inChorusDrop && (
              <mesh position={[0, 6.2, 0.4]}>
                <coneGeometry args={[3.2, 12.8, 22, 1, true]} />
                <meshBasicMaterial
                  color="#f472b6"
                  transparent
                  opacity={0.22}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            )}

            {/* Center Lead Dancer: Our Mascot Transforms into Manifest Lead Idol (keeping iconic shades!) */}
            <GroundedShadow position={[0, 0, 0.6]} />
            <MorphingManifestDancer
              frame={frame}
              morphFrame={MORPH_FRAMES.s10MascotToIdol}
              idolId="mascotIdol"
              normalProps={CHANNEL_MASCOT_PROPS}
              position={[0, inChorusDrop ? beatPulse * 0.1 : 0, 0.6]}
              rotation={[0, inChorusDrop ? grooveSway * 0.14 : 0, 0]}
              preMorphPose="idle"
              dancePose={finaleChoreoPose}
              mood={inChorusDrop ? 'happy' : 'shocked'}
              mouthOpen={getMouthOpen(frame, 'narrator')}
              badgeText="MASKOT ★ MANIFEST"
            />

            {/* Full 6-Member Manifest V-Formation (Ripple Canon -> 100% Sync Finale!) */}
            {inChorusDrop && (
              <>
                {/* Left Wing: Lidya, Zoktay, Hilal */}
                <GroundedShadow position={[-2.1, 0, -1.4]} />
                <MorphingManifestDancer
                  frame={frame}
                  morphFrame={T.chorusDropFrame + 3}
                  idolId="lidya"
                  normalProps={GUL_TEYZE_PROPS}
                  position={[-2.1, beatPulse * 0.08, -1.4]}
                  rotation={[0, 0.16, 0]}
                  dancePose={finaleChoreoPose}
                  phaseOffset={frame < T.chorusDropFrame + 145 ? 0.12 : 0}
                  badgeText="★ LİDYA"
                />
                <GroundedShadow position={[-3.5, 0, -3.2]} />
                <MorphingManifestDancer
                  frame={frame}
                  morphFrame={T.chorusDropFrame + 6}
                  idolId="zoktay"
                  normalProps={BERK_PROPS}
                  position={[-3.5, beatPulse * 0.08, -3.2]}
                  rotation={[0, 0.24, 0]}
                  dancePose={finaleChoreoPose}
                  phaseOffset={frame < T.chorusDropFrame + 145 ? 0.24 : 0}
                  badgeText="★ ZOKTAY"
                  badgeYOffset={0.62}
                />
                <GroundedShadow position={[-1.4, 0, -4.4]} />
                <MorphingManifestDancer
                  frame={frame}
                  morphFrame={T.chorusDropFrame + 9}
                  idolId="hilal"
                  normalProps={ARDA_PROPS}
                  position={[-1.4, beatPulse * 0.08, -4.4]}
                  rotation={[0, 0.08, 0]}
                  dancePose={finaleChoreoPose}
                  phaseOffset={frame < T.chorusDropFrame + 145 ? 0.36 : 0}
                  showBadge={false}
                />

                {/* Right Wing: Sueda, Mina, Esin */}
                <GroundedShadow position={[2.1, 0, -1.4]} />
                <MorphingManifestDancer
                  frame={frame}
                  morphFrame={T.chorusDropFrame + 3}
                  idolId="sueda"
                  normalProps={TOWN_DANCER_B}
                  position={[2.1, beatPulse * 0.08, -1.4]}
                  rotation={[0, -0.16, 0]}
                  dancePose={finaleChoreoPose}
                  phaseOffset={frame < T.chorusDropFrame + 145 ? 0.12 : 0}
                  badgeText="★ SUEDA"
                />
                <GroundedShadow position={[3.5, 0, -3.2]} />
                <MorphingManifestDancer
                  frame={frame}
                  morphFrame={T.chorusDropFrame + 6}
                  idolId="mina"
                  normalProps={MUHTAR_PROPS}
                  position={[3.5, beatPulse * 0.08, -3.2]}
                  rotation={[0, -0.24, 0]}
                  dancePose={finaleChoreoPose}
                  phaseOffset={frame < T.chorusDropFrame + 145 ? 0.24 : 0}
                  badgeText="★ MİNA"
                  badgeYOffset={0.62}
                />
                <GroundedShadow position={[1.4, 0, -4.4]} />
                <MorphingManifestDancer
                  frame={frame}
                  morphFrame={T.chorusDropFrame + 9}
                  idolId="esin"
                  normalProps={TOWN_DANCER_A}
                  position={[1.4, beatPulse * 0.08, -4.4]}
                  rotation={[0, -0.08, 0]}
                  dancePose={finaleChoreoPose}
                  phaseOffset={frame < T.chorusDropFrame + 145 ? 0.36 : 0}
                  showBadge={false}
                />

                {/* Front-Right Sidekick: Bowtie Pigeon in Pink Star Shades */}
                <GroundedShadow position={[1.55 + grooveSway * 0.22, 0, 1.1]} radius={0.85} />
                <BowtiePigeon3D
                  position={[1.55 + grooveSway * 0.22, beatPulse * 0.16, 1.1]}
                  rotation={[0, -0.35 + grooveSway * 0.2, 0]}
                  scale={1.1}
                  frame={frame}
                  pinkShades
                  dancing
                />
                <PinkConfetti3D frame={frame} origin={[0, 0, -0.5]} count={28} />
              </>
            )}
          </>
        )}

        {/* SCENE 11: FINAL 2 SECONDS — Non-Stop Hileli Finale, Mascot Idol Wink + Full 6-Member V-Pose! */}
        {inS11 && (
          <>
            <ArtisticManifestTownV13 mood="neonPhonkNight" lightingPreset="neonPhonkNight" concertMode />
            <GroundedShadow position={[0, 0, 0.5]} />
            <MorphingManifestDancer
              frame={frame}
              morphFrame={0}
              idolId="mascotIdol"
              normalProps={CHANNEL_MASCOT_PROPS}
              position={[0, beatPulse * 0.06, 0.5]}
              rotation={[0, grooveSway * 0.06, 0]}
              dancePose="winkIdle"
              mood={isWinking ? 'smug' : 'happy'}
              winkRightEye={isWinking}
              showBadge={false}
            />
            {/* All 6 Manifest Members holding & grooving the Grand Finale V-Pose behind Mascot! */}
            {(
              [
                ['lidya', -2.0, -1.8, 0.15],
                ['zoktay', 2.0, -1.8, -0.15],
                ['hilal', -3.3, -3.4, 0.22],
                ['sueda', 3.3, -3.4, -0.22],
                ['mina', -1.2, -4.0, 0.08],
                ['esin', 1.2, -4.0, -0.08],
              ] as const
            ).map(([id, x, z, ry]) => (
              <React.Fragment key={id}>
                <GroundedShadow position={[x, 0, z]} />
                <MorphingManifestDancer
                  frame={frame}
                  morphFrame={0}
                  idolId={id}
                  normalProps={MANIFEST_IDOLS[id].charProps}
                  position={[x, beatPulse * 0.08, z]}
                  rotation={[0, ry, 0]}
                  dancePose="manifestIdolFinale"
                  showBadge={false}
                />
              </React.Fragment>
            ))}
            <PinkConfetti3D frame={frame} origin={[0, 0, -0.5]} count={26} />
          </>
        )}
      </ThreeCanvas>

      <CinemaLookOverlayV13 mood={cinemaMood} />

      {/* KILLER 3-SECOND HOOK HUD */}
      {inS1 && (
        <>
          {inBenHaricBeat && <MangaSpeedLines opacity={0.68} />}
          <div
            style={{
              position: 'absolute',
              top: '10.5%',
              left: '50%',
              transform: `translateX(-50%) scale(${
                inBenHaricBeat
                  ? spring({
                      frame: frame - T.benHaricZoomFrame,
                      fps,
                      config: {damping: 9, stiffness: 240},
                    })
                  : spring({frame, fps, config: {damping: 12, stiffness: 160}})
              })`,
              backgroundColor: inBenHaricBeat ? 'rgba(127, 29, 29, 0.95)' : 'rgba(88, 28, 135, 0.92)',
              border: `4px solid ${inBenHaricBeat ? '#ef4444' : '#f472b6'}`,
              borderRadius: 20,
              padding: '14px 30px',
              color: '#ffffff',
              fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
              fontSize: inBenHaricBeat ? 38 : 32,
              fontWeight: 900,
              boxShadow: inBenHaricBeat
                ? '0 0 36px rgba(239, 68, 68, 0.75)'
                : '0 0 28px rgba(244, 114, 182, 0.55)',
              whiteSpace: 'nowrap',
              zIndex: 45,
            }}
          >
            {inBenHaricBeat ? (
              <>
                🔇 BENİM MOD: <span style={{color: '#facc15'}}>%0 MANIFEST</span>
              </>
            ) : (
              <>
                🎧 KASABA MANIFEST: <span style={{color: '#f472b6'}}>%{manifestPct}</span>
              </>
            )}
          </div>
        </>
      )}

      {/* Scene 10-11 Lead Dancer + Full 6-Member Manifest Squad Banner */}
      {(inS10 || inS11) && inChorusDrop && (
        <div
          style={{
            position: 'absolute',
            top: '9.5%',
            left: '50%',
            transform: `translateX(-50%) scale(${spring({
              frame: frame - T.chorusDropFrame,
              fps,
              config: {damping: 10, stiffness: 200},
            })})`,
            backgroundColor: 'rgba(88, 28, 135, 0.94)',
            border: '4px solid #f472b6',
            borderRadius: 18,
            padding: '12px 24px',
            color: '#ffffff',
            fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
            fontSize: 28,
            fontWeight: 900,
            textAlign: 'center',
            boxShadow: '0 0 32px rgba(244, 114, 182, 0.65)',
            width: '88%',
            zIndex: 45,
          }}
        >
          💃 7. ÜYE: <span style={{color: '#fde047'}}>MASKOT × MANIFEST (%9999)</span>
        </div>
      )}

      {/* HUSS! Visual Punch Popup */}
      {activeHuss && (
        <>
          <MangaSpeedLines opacity={0.75} />
          <AnimeImpactFrames impactFrame={activeHuss.frame} durationFrames={3} />
          <SigmaEditFlash beatFrames={activeHussHits.map((h) => h.frame)} />
          <div
            style={{
              position: 'absolute',
              top: '18%',
              left: '50%',
              transform: `translateX(-50%) rotate(-7deg) scale(${spring({
                frame: frame - activeHuss.frame,
                fps,
                config: {damping: 9, stiffness: 220},
              })})`,
              fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
              fontSize: 132,
              fontWeight: 900,
              color: '#FFE600',
              WebkitTextStroke: '7px #000000',
              textShadow: '0 10px 0 #000000, 0 0 36px rgba(255, 230, 0, 0.75)',
              pointerEvents: 'none',
              zIndex: 60,
            }}
          >
            HUSS!
          </div>
        </>
      )}

      {boomFlashOpacity > 0 && (
        <AbsoluteFill style={{backgroundColor: `rgba(255,255,255,${boomFlashOpacity})`, pointerEvents: 'none', zIndex: 58}} />
      )}

      <ChromaticImpactOverlay impactFrames={allImpactFrames} durationFrames={7} />

      <ViralCaptions lines={MANIFEST_TOWN_LINES} bottom="27%" maxWordsPerChunk={2} />

      {fadeBlack > 0 && (
        <AbsoluteFill style={{backgroundColor: '#000000', opacity: fadeBlack, pointerEvents: 'none', zIndex: 100}} />
      )}
    </AbsoluteFill>
  );
};
