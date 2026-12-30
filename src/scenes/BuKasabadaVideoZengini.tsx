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
  VIDEO_ZENGINI_DURATION,
  VIDEO_ZENGINI_LINES,
  VIDEO_ZENGINI_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/video_zengini/vo_rms.json';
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
  getMarbleVeinTexture,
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
  CashFountain3D,
  CreatorBillboard3D,
  DiamondPlayButton3D,
  GoldenSportsCar3D,
  InstantNoodleCup3D,
  RingLightTripod3D,
  TurkishTeaGlassMeta3D,
} from '../props/CreatorMetaProps3D';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions} from '../vfx/ViralCaptionEngine';
import {SigmaEditFlash} from '../vfx/MemeEngineV11';
import {AnimeImpactFrames, MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const BU_KASABADA_VIDEO_ZENGINI_DURATION = VIDEO_ZENGINI_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = VIDEO_ZENGINI_TIMELINE;
const S = VIDEO_ZENGINI_TIMELINE.scenes;

const BERK_PROPS = {
  outfitPreset: 'casualTee' as const,
  headwear: 'starBeanie' as const,
  primaryColor: '#2563eb',
  secondaryColor: '#1e293b',
  accentColor: '#facc15',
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
  accentColor: '#ef4444',
};

const ARDA_PROPS = {
  outfitPreset: 'streetHoodie' as const,
  headwear: 'backwardsCap' as const,
  primaryColor: '#dc2626',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
};

function getMouthOpen(frame: number, speakerFilter?: 'narrator' | 'arda'): number {
  for (const line of VIDEO_ZENGINI_LINES) {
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
  for (const line of VIDEO_ZENGINI_LINES) {
    if (frame >= line.startFrame - 3 && frame <= line.endFrame + 3) return true;
  }
  return false;
}

/** Crisp UTF-8 Turkish 3D Signboard with Subtle Bezel & Specular Frame */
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

/** Engine V13 Artistic Town Plaza Backdrop (Textured Cobblestone + Asphalt + Handcrafted Buildings + Trees + Lamps) */
const ArtisticTownStageV13: React.FC<{
  mood: ArtisticSkyMoodV13;
  lightingPreset: CinemaLightingPresetV13;
  showCreatorProps?: boolean;
}> = ({mood, lightingPreset, showCreatorProps = false}) => {
  const isNight = mood === 'neonPhonkNight';
  const cobbleTex = useMemo(() => getCobblestoneTexture(7, 7, isNight ? '#475569' : '#efe7db'), [isNight]);
  const asphaltTex = useMemo(() => getAsphaltRoadTexture(3, 8, isNight), [isNight]);

  return (
    <>
      <ArtisticCinemaLightingV13 preset={lightingPreset} />
      <ArtisticSkyDomeV13 mood={mood} />

      {/* Lush Park Ground + Painterly Cobblestone Plaza + Textured Asphalt Avenue */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[95, 95]} />
        <meshStandardMaterial color={isNight ? '#1e293b' : '#86efac'} roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]} receiveShadow>
        <planeGeometry args={[32, 38]} />
        <meshStandardMaterial map={cobbleTex} roughness={isNight ? 0.34 : 0.78} metalness={isNight ? 0.25 : 0.02} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -10]} receiveShadow>
        <planeGeometry args={[12.5, 38]} />
        <meshStandardMaterial map={asphaltTex} roughness={isNight ? 0.24 : 0.84} metalness={isNight ? 0.35 : 0.04} />
      </mesh>

      {/* Handcrafted Engine V13 Town Buildings (Plaster Walls, Balconies, Flower Boxes, Warm Windows) */}
      <ArtisticBuilding3D
        position={[-11.8, 0, -8]}
        rotation={[0, 0.32, 0]}
        width={8.5}
        height={13.5}
        wallColor={isNight ? '#312e81' : '#fde6c8'}
        trimColor={isNight ? '#a855f7' : '#c2410c'}
        awningColor={isNight ? '#ec4899' : '#e11d48'}
        isNight={isNight}
      />
      <ArtisticBuilding3D
        position={[11.8, 0, -8]}
        rotation={[0, -0.32, 0]}
        width={8.5}
        height={15.0}
        wallColor={isNight ? '#1e1b4b' : '#dbeafe'}
        trimColor={isNight ? '#38bdf8' : '#1d4ed8'}
        awningColor={isNight ? '#06b6d4' : '#f59e0b'}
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

      {/* Stylized Fluffy Trees, Glowing Street Lamps & Plaza Benches */}
      <ArtisticTree3D position={[-7.6, 0, -4.5]} scale={1.08} />
      <ArtisticTree3D position={[7.6, 0, -4.5]} scale={1.12} />
      <ArtisticTree3D position={[-8.8, 0, -16]} scale={1.25} />
      <ArtisticTree3D position={[8.8, 0, -16]} scale={1.2} />
      <ArtisticStreetLamp3D position={[-6.4, 0, -1.5]} isNight={isNight} />
      <ArtisticStreetLamp3D position={[6.4, 0, -1.5]} isNight={isNight} />
      <ArtisticStreetLamp3D position={[-6.4, 0, -12]} isNight={isNight} />
      <ArtisticStreetLamp3D position={[6.4, 0, -12]} isNight={isNight} />
      <ArtisticPlazaBench3D position={[-7.6, 0, 1.8]} rotation={[0, 0.55, 0]} />
      <ArtisticPlazaBench3D position={[7.6, 0, 1.8]} rotation={[0, -0.55, 0]} />

      {/* Creator Metropolis Viral Props for Killer Opening Hook */}
      {showCreatorProps && (
        <>
          <CreatorBillboard3D
            position={[-4.8, 10.6, -15.5]}
            rotation={[0, 0.22, 0]}
            width={8.4}
            height={4.1}
            title="TREND #1"
            subtitle="BU KASABADA VİDEO"
            accent="#facc15"
          />
          <CreatorBillboard3D
            position={[4.8, 11.2, -16.5]}
            rotation={[0, -0.22, 0]}
            width={8.4}
            height={4.1}
            title="+50M TL"
            subtitle="HERKES ZENGİN!"
            accent="#4ade80"
          />
          <GoldenSportsCar3D position={[-5.4, 0, -7.8]} rotation={[0, 0.45, 0]} />
          <GoldenSportsCar3D position={[5.6, 0, -9.2]} rotation={[0, -0.55, 0]} />
          <CashFountain3D position={[0, 0, -6.5]} />
          <RingLightTripod3D position={[-3.3, 0, -1.9]} rotation={[0, 0.4, 0]} lit color="#fef08a" scale={0.92} />
          <RingLightTripod3D position={[3.3, 0, -1.9]} rotation={[0, -0.4, 0]} lit color="#38bdf8" scale={0.92} />
          <CameraDrone3D center={[-1.8, 5.6, -3.5]} orbitRadius={2.4} orbitSpeed={0.055} />
          <CameraDrone3D center={[2.0, 6.2, -4.2]} orbitRadius={2.6} orbitSpeed={-0.05} />
        </>
      )}
    </>
  );
};

/** Engine V13 Cozy Textured Creator Studio Interior (Hardwood Planks + Painted Plaster + Warm Glow!) */
const ArtisticCreatorRoomV13: React.FC<{darkMood?: boolean}> = ({darkMood = true}) => {
  const woodTex = useMemo(() => getWoodPlankTexture('#8c5a32', 4, 4), []);
  const plasterTex = useMemo(
    () => getArtisticPlasterTexture(darkMood ? '#1e293b' : '#334155', 3, 2),
    [darkMood],
  );

  return (
    <>
      <ArtisticCinemaLightingV13 preset={darkMood ? 'neonPhonkNight' : 'cozyInterior'} />
      <color attach="background" args={[darkMood ? '#0b1120' : '#1e293b']} />
      {/* Warm Textured Hardwood Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <meshStandardMaterial map={woodTex} roughness={0.62} metalness={0.05} />
      </mesh>
      {/* Cozy Studio Rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.1]} receiveShadow>
        <planeGeometry args={[7.2, 5.2]} />
        <meshStandardMaterial color="#c2410c" roughness={0.92} />
      </mesh>
      {/* Textured Studio Back & Side Walls */}
      <mesh position={[0, 5.5, -4.2]} receiveShadow>
        <boxGeometry args={[22, 11, 0.4]} />
        <meshStandardMaterial map={plasterTex} roughness={0.82} />
      </mesh>
      <mesh position={[-9.5, 5.5, 0]} receiveShadow>
        <boxGeometry args={[0.4, 11, 22]} />
        <meshStandardMaterial map={plasterTex} roughness={0.85} />
      </mesh>
      <mesh position={[9.5, 5.5, 0]} receiveShadow>
        <boxGeometry args={[0.4, 11, 22]} />
        <meshStandardMaterial map={plasterTex} roughness={0.85} />
      </mesh>
      {/* Subtle Neon Studio Accent Strip on Back Wall */}
      <mesh position={[0, 6.2, -3.96]}>
        <boxGeometry args={[9.5, 0.14, 0.08]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.6} />
      </mesh>
      {/* Warm Ceiling Pendant Lamps */}
      {[-3.2, 3.2].map((lx, i) => (
        <group key={i} position={[lx, 7.6, -1.2]}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.6, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh>
            <coneGeometry args={[0.75, 0.55, 16]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.4} metalness={0.35} />
          </mesh>
          <mesh position={[0, -0.22, 0]}>
            <sphereGeometry args={[0.24, 12, 12]} />
            <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={2.2} />
          </mesh>
        </group>
      ))}
      {/* Corner Ring Light (unlit while editing, lit during empty-wall attempt!) */}
      <RingLightTripod3D position={[-4.2, 0, -2.5]} rotation={[0, 0.45, 0]} lit={!darkMood} scale={0.88} />
    </>
  );
};

/** Iconic Blocky Bowtie Pigeon (with optional pilot goggles!) */
const BowtiePigeon3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  frame: number;
  flying?: boolean;
  pilotGoggles?: boolean;
}> = ({position, rotation = [0, 0, 0], scale = 1, frame, flying = false, pilotGoggles = false}) => {
  const flap = flying ? Math.sin(frame * 0.85) * 0.95 : Math.sin(frame * 0.14) * 0.08;
  const bob = flying ? Math.sin(frame * 0.25) * 0.08 : Math.abs(Math.sin(frame * 0.22)) * 0.05;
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
      {pilotGoggles && (
        <group position={[0, 1.16, 0.57]}>
          <mesh position={[-0.16, 0, 0]}>
            <boxGeometry args={[0.18, 0.14, 0.08]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.6} metalness={0.7} />
          </mesh>
          <mesh position={[0.16, 0, 0]}>
            <boxGeometry args={[0.18, 0.14, 0.08]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.6} metalness={0.7} />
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

/** Full-Scale V13 Textured Marble + Brushed Gold 3-Story Villa */
const GoldenVilla3D: React.FC<{position: [number, number, number]; scale?: number}> = ({
  position,
  scale = 1,
}) => {
  const marbleTex = useMemo(() => getMarbleVeinTexture(3, 2), []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.35, 0]} receiveShadow>
        <boxGeometry args={[14, 0.7, 10]} />
        <meshStandardMaterial map={marbleTex} roughness={0.28} metalness={0.08} />
      </mesh>
      <mesh position={[0, 4.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[12.4, 7.8, 8.6]} />
        <meshStandardMaterial color="#facc15" metalness={0.68} roughness={0.22} />
      </mesh>
      <mesh position={[0, 9.1, 0]} castShadow>
        <boxGeometry args={[13.4, 1.2, 9.4]} />
        <meshStandardMaterial color="#ca8a04" metalness={0.72} roughness={0.2} />
      </mesh>
      {[-3.2, -1.4, 1.4, 3.2].map((cx, i) => (
        <mesh key={i} position={[cx, 3.8, 4.7]} castShadow>
          <cylinderGeometry args={[0.36, 0.42, 7.2, 14]} />
          <meshStandardMaterial map={marbleTex} color="#fef9c3" roughness={0.25} metalness={0.18} />
        </mesh>
      ))}
      {[-3.8, 0, 3.8].map((wx, i) => (
        <group key={i}>
          <mesh position={[wx, 6.2, 4.35]}>
            <boxGeometry args={[2.1, 1.9, 0.12]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.65} roughness={0.12} />
          </mesh>
          <mesh position={[wx, 2.7, 4.35]}>
            <boxGeometry args={[2.1, 2.1, 0.12]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.48} roughness={0.12} />
          </mesh>
        </group>
      ))}
      <TurkishSignBoard3D
        text="ALTIN VİLLA"
        bgColor="#0f172a"
        textColor="#facc15"
        borderColor="#facc15"
        width={6.4}
        height={1.4}
        fontSize={74}
        position={[0, 8.6, 4.85]}
      />
    </group>
  );
};

/** Full-Length Brushed-Gold VIP Limousine */
const GoldenLimo3D: React.FC<{position: [number, number, number]; rotation?: [number, number, number]}> = ({
  position,
  rotation = [0, 0, 0],
}) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, 0.95, 0]} castShadow>
      <boxGeometry args={[10.2, 1.25, 3.2]} />
      <meshStandardMaterial color="#facc15" metalness={0.82} roughness={0.16} />
    </mesh>
    <mesh position={[-0.4, 1.95, 0]} castShadow>
      <boxGeometry args={[6.6, 1.0, 2.8]} />
      <meshStandardMaterial color="#eab308" metalness={0.78} roughness={0.2} />
    </mesh>
    <mesh position={[-0.4, 1.98, 1.42]}>
      <boxGeometry args={[5.8, 0.65, 0.05]} />
      <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.65} />
    </mesh>
    {[-3.6, 0.2, 3.6].map((wx, idx) => (
      <group key={idx} position={[wx, 0.55, 0]}>
        <mesh position={[0, 0, 1.55]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.55, 0.55, 0.36, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0, -1.55]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.55, 0.55, 0.36, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.75} />
        </mesh>
      </group>
    ))}
    <TurkishSignBoard3D
      text="VİP LİMUZİN"
      bgColor="#0f172a"
      textColor="#facc15"
      borderColor="#facc15"
      width={3.6}
      height={0.85}
      fontSize={62}
      position={[0, 2.95, 0]}
    />
  </group>
);

/** Full-Size Brushed-Gold Helicopter */
const GoldenHeli3D: React.FC<{position: [number, number, number]; frame: number}> = ({position, frame}) => (
  <group position={position}>
    <mesh position={[0, 2.0, 0]} castShadow>
      <boxGeometry args={[6.2, 2.5, 2.8]} />
      <meshStandardMaterial color="#facc15" metalness={0.82} roughness={0.18} />
    </mesh>
    <mesh position={[2.8, 2.1, 0]}>
      <boxGeometry args={[1.3, 1.8, 2.4]} />
      <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.45} roughness={0.1} />
    </mesh>
    <mesh position={[-4.6, 2.3, 0]}>
      <boxGeometry args={[3.6, 0.7, 0.7]} />
      <meshStandardMaterial color="#eab308" metalness={0.76} roughness={0.2} />
    </mesh>
    {[-1.2, 1.2].map((sz, idx) => (
      <mesh key={idx} position={[0, 0.2, sz]}>
        <boxGeometry args={[5.8, 0.2, 0.25]} />
        <meshStandardMaterial color="#334155" metalness={0.65} />
      </mesh>
    ))}
    <group position={[0, 3.55, 0]} rotation={[0, frame * 0.45, 0]}>
      <mesh>
        <boxGeometry args={[9.6, 0.12, 0.45]} />
        <meshStandardMaterial color="#0f172a" metalness={0.65} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.45, 0.12, 9.6]} />
        <meshStandardMaterial color="#0f172a" metalness={0.65} />
      </mesh>
    </group>
  </group>
);

/** Creator Desk, Dual Monitors, Grounded Turkish Tea Glass, Instant Noodles & RGB PC Tower */
const CreatorDeskSetup3D: React.FC<{
  position: [number, number, number];
  screenText: string;
  screenColor?: string;
  showPC?: boolean;
}> = ({position, screenText, screenColor = '#22c55e', showPC = true}) => {
  const deskWood = useMemo(() => getWoodPlankTexture('#475569', 2, 1), []);
  return (
    <group position={position}>
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.2, 2.0]} />
        <meshStandardMaterial map={deskWood} roughness={0.55} />
      </mesh>
      {[-1.95, 1.95].map((lx, idx) => (
        <mesh key={idx} position={[lx, 0.68, 0]} castShadow>
          <boxGeometry args={[0.2, 1.35, 1.75]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 2.35, -0.35]} castShadow>
        <boxGeometry args={[2.9, 1.55, 0.14]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.45} />
      </mesh>
      <TurkishSignBoard3D
        text={screenText}
        bgColor="#020617"
        textColor={screenColor}
        borderColor={screenColor}
        width={2.65}
        height={1.32}
        fontSize={52}
        position={[0, 2.35, -0.26]}
      />
      {/* Grounded Engine V13 Turkish Tulip Tea Glass + Broke Creator Noodle Cup */}
      <group position={[-1.45, 1.46, 0.45]}>
        <TurkishTeaGlassMeta3D scale={1.15} />
      </group>
      <InstantNoodleCup3D position={[-0.75, 1.46, 0.52]} />
      {/* RGB PC Tower */}
      {showPC && (
        <group position={[1.75, 1.95, -0.15]}>
          <mesh castShadow>
            <boxGeometry args={[0.72, 1.05, 1.2]} />
            <meshStandardMaterial color="#0f172a" metalness={0.65} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.61]}>
            <boxGeometry args={[0.55, 0.85, 0.04]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.2} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/** Falling Money Rain */
const MoneyRain3D: React.FC<{frame: number; origin: [number, number, number]; count?: number}> = ({
  frame,
  origin,
  count = 16,
}) => (
  <group position={origin}>
    {Array.from({length: count}).map((_, i) => {
      const seed = (i * 137.5) % 360;
      const x = Math.sin(seed) * 3.8;
      const z = Math.cos(seed) * 3.2;
      const y = 7.8 - ((frame * 0.13 + i * 0.7) % 7.4);
      return (
        <mesh key={i} position={[x, y, z]} rotation={[frame * 0.08 + i, frame * 0.06, i * 0.5]}>
          <boxGeometry args={[0.58, 0.04, 0.3]} />
          <meshStandardMaterial color="#22c55e" emissive="#15803d" emissiveIntensity={0.45} />
        </mesh>
      );
    })}
  </group>
);

export const BuKasabadaVideoZengini: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const speechActive = isSpeechActive(frame);
  const bgmVolume = frame >= T.silenceStartFrame ? 0 : speechActive ? 0.12 : 0.25;
  const activeHuss = T.hussHits.find((h) => frame >= h.frame && frame < h.frame + h.duration);
  const fadeBlack =
    frame >= T.fadeOutStartFrame
      ? interpolate(frame, [T.fadeOutStartFrame, VIDEO_ZENGINI_DURATION - 4], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  const hussBoomFrame = T.hussHits[2].frame;
  const allImpactFrames = useMemo(
    () => [
      T.benHaricZoomFrame,
      T.s2VillaFrame,
      T.s3LimoFrame,
      T.s4HeliFrame,
      ...T.hussHits.map((h) => h.frame),
    ],
    [],
  );

  const boomFlashOpacity =
    (frame >= hussBoomFrame && frame <= hussBoomFrame + 3) ||
    (frame >= T.benHaricZoomFrame && frame <= T.benHaricZoomFrame + 2)
      ? interpolate(
          frame >= hussBoomFrame ? frame - hussBoomFrame : frame - T.benHaricZoomFrame,
          [0, 3],
          [0.75, 0],
          {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
        )
      : 0;

  // Live ticking town wealth counter for the first 3 seconds!
  const townIncomeValue = Math.round(
    interpolate(Easing.out(Easing.cubic)(Math.min(1, frame / (T.benHaricZoomFrame - 12))), [0, 1], [125000, 9999999]),
  );
  const townIncomeText = townIncomeValue.toLocaleString('tr-TR');

  // Dynamic Engine V13 CinemaCameraRig shots locked 1:1 to VIDEO_ZENGINI_TIMELINE
  const cameraShots: CinemaShotCue[] = useMemo(
    () => [
      // KILLER 0..2.0s HOOK: Sweeping low-angle creator metropolis reveal (cash fountain + drones + gold cars + crowd!)
      {
        id: 's1_killer_sweep',
        preset: 'dollyZoom',
        startFrame: S.s1StreetHook.start,
        endFrame: 120,
        target: [0, 2.9, -1.2],
        frameTargets: [
          {pos: [-2.4, 2.8, -2.5], width: 2.4, height: 5.8},
          {pos: [2.4, 2.8, -2.5], width: 2.4, height: 5.8},
          {pos: [0, 2.7, 0.8], width: 2.4, height: 5.2},
        ],
        distanceScale: 1.04,
      },
      // 2.0s..3.5s: Tightening kinetic track onto Mascot walking calmly through the money storm
      {
        id: 's1_street_walk',
        preset: 'modernFraming',
        startFrame: 120,
        endFrame: T.benHaricZoomFrame,
        target: [0, 2.8, -0.4],
        frameTargets: [
          {pos: [-2.1, 2.8, -2.6], width: 2.2, height: 5.4},
          {pos: [2.1, 2.8, -2.6], width: 2.2, height: 5.4},
          {pos: [0, 2.6, 0.3], width: 2.2, height: 5.2},
        ],
      },
      // 3.5s..4.25s: SHARP "BEN HARİÇ." FACE PUNCH-ZOOM (100% centered sunglasses + deadpan face, generous hair headroom!)
      {
        id: 's1_ben_haric',
        preset: 'modernFraming',
        startFrame: T.benHaricZoomFrame,
        endFrame: S.s1StreetHook.end,
        target: [0, 3.65, 0.15],
        autoFrameSubjectHeight: 3.1,
        distanceScale: 1.08,
      },
      {
        id: 's2_potato',
        preset: 'modernFraming',
        startFrame: S.s2BerkPotatoVilla.start,
        endFrame: T.s2VillaFrame,
        target: [0.1, 2.4, 0.4],
        frameTargets: [
          {pos: [-1.4, 1.5, 0.5], width: 2.2, height: 2.2},
          {pos: [1.1, 2.6, 0.4], width: 2.2, height: 5.2},
        ],
      },
      {
        id: 's2_villa',
        preset: 'modernFraming',
        startFrame: T.s2VillaFrame,
        endFrame: S.s2BerkPotatoVilla.end,
        target: [0, 4.4, -3.5],
        frameTargets: [
          {pos: [1.1, 2.6, 0.4], width: 2.6, height: 5.2},
          {pos: [0, 5.0, -7.5], width: 12.6, height: 9.6},
        ],
      },
      {
        id: 's3_toaster',
        preset: 'modernFraming',
        startFrame: S.s3GulTeyzeToasterLimo.start,
        endFrame: T.s3LimoFrame,
        target: [0, 2.5, 0.5],
        frameTargets: [
          {pos: [-1.5, 1.5, 0.6], width: 1.8, height: 2.2},
          {pos: [1.1, 2.6, 0.5], width: 2.2, height: 5.2},
        ],
      },
      {
        id: 's3_limo',
        preset: 'modernFraming',
        startFrame: T.s3LimoFrame,
        endFrame: S.s3GulTeyzeToasterLimo.end,
        target: [0.2, 2.2, -1.8],
        frameTargets: [
          {pos: [1.9, 2.6, 0.8], width: 2.2, height: 5.2},
          {pos: [-0.8, 1.8, -4.5], width: 8.6, height: 3.6},
        ],
      },
      {
        id: 's4_pigeon',
        preset: 'modernFraming',
        startFrame: S.s4MuhtarPigeonHeli.start,
        endFrame: T.s4HeliFrame,
        target: [0, 2.4, 0.5],
        frameTargets: [
          {pos: [-1.3, 2.6, 0.5], width: 2.2, height: 5.2},
          {pos: [1.3, 1.2, 0.5], width: 1.6, height: 2.4},
        ],
      },
      {
        id: 's4_heli',
        preset: 'modernFraming',
        startFrame: T.s4HeliFrame,
        endFrame: S.s4MuhtarPigeonHeli.end,
        target: [0, 2.6, -2.0],
        frameTargets: [
          {pos: [-1.4, 2.6, 0.5], width: 2.2, height: 5.2},
          {pos: [1.4, 1.2, 0.5], width: 1.6, height: 2.4},
          {pos: [0, 2.5, -5.8], width: 8.0, height: 4.5},
        ],
      },
      {
        id: 's5_render',
        preset: 'modernFraming',
        startFrame: S.s5RenderRoom14Hours.start,
        endFrame: S.s5RenderRoom14Hours.end,
        target: [0, 2.4, -0.5],
        frameTargets: [
          {pos: [-0.4, 2.1, -1.6], width: 4.4, height: 3.4},
          {pos: [1.1, 2.6, 0.4], width: 2.4, height: 5.2},
        ],
      },
      {
        id: 's6_sigma',
        preset: 'modernFraming',
        startFrame: S.s6SigmaQualityTea.start,
        endFrame: S.s6SigmaQualityTea.end,
        target: [0, 3.1, 0.35],
        autoFrameSubjectHeight: 4.4,
      },
      {
        id: 's7_arda',
        preset: 'dialoguePingPong',
        startFrame: S.s7ArdaMockery.start,
        endFrame: S.s7ArdaMockery.end,
        target: [1.4, 2.7, 0.4],
        secondaryTarget: [-1.4, 2.7, 0.4],
        frameTargets: [
          {pos: [-1.4, 2.6, 0.4], width: 2.2, height: 5.2},
          {pos: [1.4, 2.6, 0.4], width: 2.2, height: 5.2},
        ],
      },
      {
        id: 's8_shadowban',
        preset: 'dutchAngleTension',
        startFrame: S.s8ArdaShadowban.start,
        endFrame: S.s8ArdaShadowban.end,
        target: [0, 2.4, 0],
        autoFrameSubjectHeight: 5.6,
      },
      {
        id: 's9_king',
        preset: 'lowAngleHero',
        startFrame: S.s9RealCreatorKing.start,
        endFrame: S.s9RealCreatorKing.end,
        target: [0.3, 3.1, 0],
        frameTargets: [
          {pos: [-0.3, 3.0, 0], width: 2.4, height: 6.0},
          {pos: [2.2, 2.4, -0.2], width: 1.8, height: 4.2},
        ],
      },
      {
        id: 's10_wall',
        preset: 'modernFraming',
        startFrame: S.s10EmptyWallAttempt.start,
        endFrame: S.s10EmptyWallAttempt.end,
        target: [0.8, 2.8, -0.4],
        frameTargets: [
          {pos: [-0.2, 2.6, 0.4], width: 2.4, height: 5.2},
          {pos: [2.6, 3.3, -1.4], width: 3.0, height: 1.6},
        ],
      },
      {
        id: 's11_pigeon_pc',
        preset: 'modernFraming',
        startFrame: S.s11PigeonStealsPC.start,
        endFrame: S.s11PigeonStealsPC.end,
        target: [0.6, 2.8, 0.2],
        frameTargets: [
          {pos: [-1.0, 2.6, 0.4], width: 2.6, height: 5.2},
          {pos: [2.2, 2.8, 0.2], width: 2.6, height: 4.6},
        ],
      },
      {
        id: 's12_wink',
        preset: 'modernFraming',
        startFrame: S.s12WinkEnd.start,
        endFrame: S.s12WinkEnd.end,
        target: [0, 3.65, 0.2],
        autoFrameSubjectHeight: 3.0,
        distanceScale: 1.05,
      },
    ],
    [],
  );

  const inS1 = frame >= S.s1StreetHook.start && frame < S.s1StreetHook.end;
  const inS2 = frame >= S.s2BerkPotatoVilla.start && frame < S.s2BerkPotatoVilla.end;
  const inS3 = frame >= S.s3GulTeyzeToasterLimo.start && frame < S.s3GulTeyzeToasterLimo.end;
  const inS4 = frame >= S.s4MuhtarPigeonHeli.start && frame < S.s4MuhtarPigeonHeli.end;
  const inS5 = frame >= S.s5RenderRoom14Hours.start && frame < S.s5RenderRoom14Hours.end;
  const inS6 = frame >= S.s6SigmaQualityTea.start && frame < S.s6SigmaQualityTea.end;
  const inS7 = frame >= S.s7ArdaMockery.start && frame < S.s7ArdaMockery.end;
  const inS8 = frame >= S.s8ArdaShadowban.start && frame < S.s8ArdaShadowban.end;
  const inS9 = frame >= S.s9RealCreatorKing.start && frame < S.s9RealCreatorKing.end;
  const inS10 = frame >= S.s10EmptyWallAttempt.start && frame < S.s10EmptyWallAttempt.end;
  const inS11 = frame >= S.s11PigeonStealsPC.start && frame < S.s11PigeonStealsPC.end;
  const inS12 = frame >= S.s12WinkEnd.start;

  const isWinking = inS12 && frame >= T.winkFrame && frame < T.winkFrame + 22;
  const inBenHaricBeat = inS1 && frame >= T.benHaricZoomFrame;

  const cinemaMood: 'goldenDay' | 'dreamySunset' | 'neonPhonkNight' =
    inS9 ? 'dreamySunset' : (inS8 && frame >= T.s8CrashFrame) || inS5 || inS6 || inS12 ? 'neonPhonkNight' : 'goldenDay';

  return (
    <AbsoluteFill style={{backgroundColor: '#020617'}}>
      {/* Continuous Upbeat Viral Instrumental BGM (cuts at 2596f record scratch for total silence twist!) */}
      <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVolume} />

      {/* Zero-Drift Turkish VO Clips */}
      {VIDEO_ZENGINI_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame + 2}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Killer 3-Second Hook SFX: Opening Cash Chime + "Ben hariç." Vine Boom */}
      <Sequence from={6} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.chaChing.src)} volume={0.62} />
      </Sequence>
      <Sequence from={T.benHaricZoomFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.85} />
      </Sequence>

      {/* 4 Clean HUSS! Hits */}
      {T.hussHits.map((h, i) => (
        <Sequence key={`huss_${i}`} from={h.frame} durationInFrames={h.duration + 6}>
          <Audio src={staticFile(h.file)} volume={0.92} />
          {h.hasBoom && <Audio src={staticFile(SFX_FILES.vineBoom.src)} volume={0.9} />}
        </Sequence>
      ))}

      {/* Scene-Synced Comedy SFX */}
      <Sequence from={T.s2VillaFrame} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.chaChing.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.s3LimoFrame} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.s4HeliFrame} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.s8CrashFrame} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11EmergencyKlaxon.src)} volume={0.75} />
      </Sequence>
      <Sequence from={T.recordScratchFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.85} />
      </Sequence>
      <Sequence from={S.s11PigeonStealsPC.start + 8} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.v11WindowsError.src)} volume={0.8} />
      </Sequence>
      <Sequence from={T.s11StealFrame} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.winkFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.85} />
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

        {/* SCENE 1: KILLER 3-SECOND HOOK — Creator Metropolis Cash Chaos -> "BEN HARİÇ." Freeze-Zoom */}
        {inS1 && (
          <>
            <ArtisticTownStageV13 mood="goldenDay" lightingPreset="goldenDay" showCreatorProps />
            <GroundedShadow position={[0, 0, frame < T.benHaricZoomFrame ? interpolate(frame, [0, T.benHaricZoomFrame], [1.4, 0]) : 0]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[0, 0, frame < T.benHaricZoomFrame ? interpolate(frame, [0, T.benHaricZoomFrame], [1.4, 0]) : 0]}
              pose={frame < T.benHaricZoomFrame ? 'walk' : 'smugFold'}
              mood="deadpan"
              mouthOpen={getMouthOpen(frame, 'narrator')}
            />
            <GroundedShadow position={[-2.1, 0, -2.6]} />
            <ModernRobloxCharacter
              {...BERK_PROPS}
              position={[-2.1, 0, -2.6]}
              rotation={[0, 0.35, 0]}
              pose="phoneScroll"
              rightHandProp="smartphone"
              mood="happy"
            />
            <GroundedShadow position={[2.1, 0, -2.6]} />
            <ModernRobloxCharacter
              {...GUL_TEYZE_PROPS}
              position={[2.1, 0, -2.6]}
              rotation={[0, -0.35, 0]}
              pose="cheerJump"
              rightHandProp="cashStack"
              mood="shocked"
            />
            <TurkishSignBoard3D
              text="+1.000.000 TL"
              bgColor="#16a34a"
              textColor="#ffffff"
              borderColor="#fde047"
              position={[-2.1, 5.05, -2.6]}
              scale={0.66}
            />
            <TurkishSignBoard3D
              text="10M İZLENME"
              bgColor="#0f172a"
              textColor="#facc15"
              borderColor="#facc15"
              position={[2.1, 5.05, -2.6]}
              scale={0.66}
            />
            <MoneyRain3D frame={frame} origin={[0, 0, -2.2]} count={22} />
          </>
        )}

        {/* SCENE 2: Komşu Berk Films a Lumpy Potato -> Builds Textured Marble/Gold Villa */}
        {inS2 && (
          <>
            <ArtisticTownStageV13 mood="goldenDay" lightingPreset="goldenDay" />
            <group position={[-1.4, 0, 0.5]}>
              <mesh position={[0, 1.15, 0]} castShadow>
                <boxGeometry args={[2.1, 0.16, 1.3]} />
                <meshStandardMaterial color="#b45309" roughness={0.62} />
              </mesh>
              <mesh position={[0, 0.58, 0]}>
                <boxGeometry args={[1.7, 1.1, 1.0]} />
                <meshStandardMaterial color="#78350f" roughness={0.68} />
              </mesh>
              <mesh position={[0, 1.48, 0]} rotation={[0.2, 0.4, 0.35]} scale={[1.3, 0.9, 1.0]} castShadow>
                <dodecahedronGeometry args={[0.32, 1]} />
                <meshStandardMaterial color="#a16207" roughness={0.82} />
              </mesh>
            </group>
            <RingLightTripod3D position={[-2.8, 0, 0.2]} rotation={[0, 0.65, 0]} lit scale={0.85} />
            <GroundedShadow position={[1.1, 0, 0.4]} />
            <ModernRobloxCharacter
              {...BERK_PROPS}
              position={[1.1, 0, 0.4]}
              rotation={[0, -0.5, 0]}
              pose={frame < T.s2VillaFrame ? 'phoneScroll' : 'cheerJump'}
              rightHandProp={frame < T.s2VillaFrame ? 'smartphone' : 'cashStack'}
              mood="happy"
            />
            {frame >= T.s2VillaFrame && (
              <>
                <GoldenVilla3D
                  position={[0, 0, -7.5]}
                  scale={spring({frame: frame - T.s2VillaFrame, fps, config: {damping: 12, stiffness: 120}})}
                />
                <CashFountain3D position={[-2.6, 0, -2.8]} />
                <MoneyRain3D frame={frame} origin={[0, 0, -1.5]} count={18} />
              </>
            )}
          </>
        )}

        {/* SCENE 3: Gül Teyze Uploads from Toaster -> Golden VIP Limousine */}
        {inS3 && (
          <>
            <ArtisticTownStageV13 mood="goldenDay" lightingPreset="goldenDay" />
            <group position={[-1.5, 0, 0.6]}>
              <mesh position={[0, 0.7, 0]} castShadow>
                <boxGeometry args={[1.6, 1.4, 1.2]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.42} />
              </mesh>
              <mesh position={[0, 1.65, 0]} castShadow>
                <boxGeometry args={[0.85, 0.55, 0.55]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.18} />
              </mesh>
              <mesh position={[0, 2.0 + Math.abs(Math.sin(frame * 0.25)) * 0.25, 0]}>
                <boxGeometry args={[0.45, 0.35, 0.12]} />
                <meshStandardMaterial color="#f59e0b" roughness={0.55} />
              </mesh>
            </group>
            <GroundedShadow position={[frame < T.s3LimoFrame ? 1.1 : 1.9, 0, frame < T.s3LimoFrame ? 0.5 : 0.8]} />
            <ModernRobloxCharacter
              {...GUL_TEYZE_PROPS}
              position={[frame < T.s3LimoFrame ? 1.1 : 1.9, 0, frame < T.s3LimoFrame ? 0.5 : 0.8]}
              rotation={[0, -0.25, 0]}
              pose={frame < T.s3LimoFrame ? 'phoneTap' : 'cheerJump'}
              rightHandProp="cashStack"
              mood="happy"
            />
            {frame >= T.s3LimoFrame && (
              <>
                <GoldenLimo3D
                  position={[
                    interpolate(frame, [T.s3LimoFrame, T.s3LimoFrame + 45], [10, -0.8], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    }),
                    0,
                    -4.5,
                  ]}
                />
                <MoneyRain3D frame={frame} origin={[0, 0, -2.5]} count={16} />
              </>
            )}
          </>
        )}

        {/* SCENE 4: Muhtar Remzi Films Bowtie Pigeon -> Golden Helicopter */}
        {inS4 && (
          <>
            <ArtisticTownStageV13 mood="goldenDay" lightingPreset="goldenDay" />
            <GroundedShadow position={[-1.3, 0, 0.5]} />
            <ModernRobloxCharacter
              {...MUHTAR_PROPS}
              position={[-1.3, 0, 0.5]}
              rotation={[0, 0.45, 0]}
              pose={frame < T.s4HeliFrame ? 'phoneScroll' : 'cheerBounce'}
              rightHandProp="smartphone"
              mood="happy"
            />
            <GroundedShadow position={[1.3, 0, 0.5]} radius={0.85} />
            <BowtiePigeon3D
              position={[1.3, 0, 0.5]}
              rotation={[0, -0.35, 0]}
              scale={1.15}
              frame={frame}
              pilotGoggles={frame >= T.s4HeliFrame}
            />
            {frame >= T.s4HeliFrame && (
              <GoldenHeli3D
                position={[
                  0,
                  interpolate(frame, [T.s4HeliFrame, T.s4HeliFrame + 55], [10, 0.15], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  }),
                  -5.8,
                ]}
                frame={frame}
              />
            )}
          </>
        )}

        {/* SCENE 5: 14 Hours of 3D Animation, Lighting, Audio, Editing */}
        {inS5 && (
          <>
            <ArtisticCreatorRoomV13 darkMood />
            <CreatorDeskSetup3D position={[-0.4, 0, -1.6]} screenText="RENDER: %99 (14 SAAT)" screenColor="#38bdf8" />
            <GroundedShadow position={[1.1, 0, 0.4]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[1.1, 0, 0.4]}
              rotation={[0, -0.35, 0]}
              pose="typeBlur"
              mood="deadpan"
              mouthOpen={getMouthOpen(frame, 'narrator')}
            />
          </>
        )}

        {/* SCENE 6: Zero Cheap Tricks, Pure Quality & Vision */}
        {inS6 && (
          <>
            <ArtisticCreatorRoomV13 darkMood />
            <CreatorDeskSetup3D position={[0, 0, -1.6]} screenText="KALİTE > PARA" screenColor="#facc15" />
            <GroundedShadow position={[0, 0, 0.35]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[0, 0, 0.35]}
              pose="smugFold"
              mood={getMouthOpen(frame, 'narrator') > 0.1 ? 'smug' : 'sigmaMewing'}
              mouthOpen={getMouthOpen(frame, 'narrator')}
            />
          </>
        )}

        {/* SCENE 7: Arda Mocks Mascot with Money Rain */}
        {inS7 && (
          <>
            <ArtisticTownStageV13 mood="goldenDay" lightingPreset="goldenDay" />
            <GoldenSportsCar3D position={[4.6, 0, -5.2]} rotation={[0, -0.5, 0]} />
            <GroundedShadow position={[-1.4, 0, 0.4]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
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
              rightHandProp="cashStack"
              mood="smug"
              mouthOpen={getMouthOpen(frame, 'arda')}
            />
            <MoneyRain3D frame={frame} origin={[1.4, 0, 0.4]} count={16} />
          </>
        )}

        {/* SCENE 8: Arda Spams 10 Phones -> TELİF + SHADOWBAN! 0 TL */}
        {inS8 && (
          <>
            <ArtisticTownStageV13
              mood={frame >= T.s8CrashFrame ? 'neonPhonkNight' : 'goldenDay'}
              lightingPreset={frame >= T.s8CrashFrame ? 'neonPhonkNight' : 'goldenDay'}
            />
            <GroundedShadow position={[0, 0, 0]} />
            <ModernRobloxCharacter
              {...ARDA_PROPS}
              position={[0, frame >= T.s8CrashFrame ? 0.1 : 0, 0]}
              pose={frame >= T.s8CrashFrame ? 'cryingFetal' : 'phoneScroll'}
              rightHandProp={frame < T.s8CrashFrame ? 'smartphone' : null}
              leftHandProp={frame < T.s8CrashFrame ? 'smartphone' : null}
              mood="shocked"
            />
            {frame < T.s8CrashFrame && (
              <>
                <RingLightTripod3D position={[-2.2, 0, 0.8]} rotation={[0, 0.5, 0]} lit color="#ef4444" scale={0.85} />
                <RingLightTripod3D position={[2.2, 0, 0.8]} rotation={[0, -0.5, 0]} lit color="#38bdf8" scale={0.85} />
                <TurkishSignBoard3D
                  text="10X CANLI YAYIN!"
                  bgColor="#2563eb"
                  textColor="#ffffff"
                  borderColor="#fde047"
                  position={[0, 5.2, 0]}
                />
              </>
            )}
            {frame >= T.s8CrashFrame && (
              <>
                <TurkishSignBoard3D
                  text="SHADOWBAN! 0 TL"
                  bgColor="#dc2626"
                  textColor="#ffffff"
                  borderColor="#fde047"
                  position={[0, 4.9, 0]}
                  scale={spring({frame: frame - T.s8CrashFrame, fps, config: {damping: 10, stiffness: 180}})}
                />
                <mesh position={[0, 0.55, 0.1]} castShadow>
                  <boxGeometry args={[2.2, 1.1, 2.0]} />
                  <meshStandardMaterial color="#b45309" roughness={0.9} />
                </mesh>
              </>
            )}
          </>
        )}

        {/* SCENE 9: Real Creator King with Golden Sunset + Diamond Play Button + Trophy */}
        {inS9 && (
          <>
            <ArtisticTownStageV13 mood="dreamySunset" lightingPreset="dreamySunset" />
            <mesh position={[0, 0.4, 0]} receiveShadow>
              <cylinderGeometry args={[1.9, 2.2, 0.8, 24]} />
              <meshStandardMaterial color="#eab308" metalness={0.75} roughness={0.2} />
            </mesh>
            <DiamondPlayButton3D position={[2.2, 0, -0.2]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[-0.2, 0.8, 0]}
              pose="smugFold"
              rightHandProp="goldenTrophy"
              headProp="crown"
              mood="sigmaMewing"
              mouthOpen={getMouthOpen(frame, 'narrator')}
            />
            <TurkishSignBoard3D
              text="3 KALİTELİ İZLENME"
              bgColor="#0f172a"
              textColor="#facc15"
              borderColor="#facc15"
              width={4.0}
              height={0.95}
              fontSize={52}
              position={[0, 6.2, 0]}
            />
          </>
        )}

        {/* SCENE 10: Mascot Films the Empty Wall Just Once */}
        {inS10 && (
          <>
            <ArtisticCreatorRoomV13 darkMood={false} />
            <CreatorDeskSetup3D position={[-2.0, 0, -2.0]} screenText="HAZIR!" screenColor="#22c55e" />
            <GroundedShadow position={[-0.2, 0, 0.4]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[-0.2, 0, 0.4]}
              rotation={[0, 0.35, 0]}
              pose="phoneScroll"
              rightHandProp="smartphone"
              mood="deadpan"
              mouthOpen={getMouthOpen(frame, 'narrator')}
            />
            <TurkishSignBoard3D
              text="BOŞ DUVAR"
              bgColor="#e2e8f0"
              textColor="#475569"
              borderColor="#94a3b8"
              position={[2.6, 3.3, -1.4]}
              rotation={[0, -0.35, 0]}
            />
          </>
        )}

        {/* SCENE 11: Pigeon Films the Same Wall -> 50M Views & Steals Mascot's PC */}
        {inS11 && (
          <>
            <ArtisticCreatorRoomV13 darkMood={false} />
            <CreatorDeskSetup3D
              position={[-1.4, 0, -2.0]}
              screenText="2 İZLENME"
              screenColor="#ef4444"
              showPC={frame < T.s11StealFrame}
            />
            <GroundedShadow position={[-0.9, 0, 0.4]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[-0.9, 0, 0.4]}
              pose="shocked"
              mood="shocked"
              mouthOpen={getMouthOpen(frame, 'narrator')}
            />
            <group
              position={[
                interpolate(frame, [S.s11PigeonStealsPC.start + 40, T.s11StealFrame, S.s11PigeonStealsPC.end - 6], [3.6, 1.3, 4.2], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
                interpolate(frame, [S.s11PigeonStealsPC.start + 40, T.s11StealFrame, S.s11PigeonStealsPC.end - 6], [2.2, 0.4, 5.2], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
                0.2,
              ]}
            >
              <BowtiePigeon3D position={[0, 0, 0]} rotation={[0, -0.4, 0]} scale={1.15} frame={frame} flying />
              {frame >= T.s11StealFrame && (
                <group position={[0, -0.55, 0]}>
                  <mesh>
                    <boxGeometry args={[0.68, 0.95, 1.1]} />
                    <meshStandardMaterial color="#0f172a" metalness={0.65} />
                  </mesh>
                  <mesh position={[0, 0, 0.56]}>
                    <boxGeometry args={[0.5, 0.78, 0.04]} />
                    <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.2} />
                  </mesh>
                </group>
              )}
            </group>
          </>
        )}

        {/* SCENE 12: Tight Deadpan Wink Close-up */}
        {inS12 && (
          <>
            <ArtisticCreatorRoomV13 darkMood />
            <GroundedShadow position={[0, 0, 0]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[0, 0, 0]}
              pose="winkIdle"
              mood={isWinking ? 'smug' : 'deadpan'}
            />
          </>
        )}
      </ThreeCanvas>

      {/* Engine V13 Sunlit / Sunset / Neon Atmospheric Bloom + Cinema Vignette */}
      <CinemaLookOverlayV13 mood={cinemaMood} />

      {/* KILLER 3-SECOND HOOK LIVE COUNTER HUD (0..255f: Ticking +9.999.999 TL -> Slams Red "BENİM HESAP: 0 TL" on "Ben hariç."!) */}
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
              backgroundColor: inBenHaricBeat ? 'rgba(127, 29, 29, 0.95)' : 'rgba(15, 23, 42, 0.92)',
              border: `4px solid ${inBenHaricBeat ? '#ef4444' : '#4ade80'}`,
              borderRadius: 20,
              padding: '14px 30px',
              color: '#ffffff',
              fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
              fontSize: inBenHaricBeat ? 40 : 34,
              fontWeight: 900,
              boxShadow: inBenHaricBeat
                ? '0 0 36px rgba(239, 68, 68, 0.75)'
                : '0 10px 28px rgba(0, 0, 0, 0.55)',
              whiteSpace: 'nowrap',
              zIndex: 45,
            }}
          >
            {inBenHaricBeat ? (
              <>
                📉 BENİM HESAP: <span style={{color: '#facc15'}}>0 TL</span>
              </>
            ) : (
              <>
                📈 KASABA GELİRİ: <span style={{color: '#4ade80'}}>+{townIncomeText} TL</span>
              </>
            )}
          </div>
        </>
      )}

      {/* Top View-Counter Cards for Scene 5 & Scene 11 */}
      {inS5 && (
        <div
          style={{
            position: 'absolute',
            top: '11%',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(15, 23, 42, 0.92)',
            border: '4px solid #38bdf8',
            borderRadius: 18,
            padding: '14px 32px',
            color: '#ffffff',
            fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
            fontSize: 38,
            fontWeight: 900,
            boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
            whiteSpace: 'nowrap',
            zIndex: 45,
          }}
        >
          🎬 14 SAAT EMEK → <span style={{color: '#ef4444'}}>3 İZLENME</span>
        </div>
      )}

      {inS11 && (
        <div
          style={{
            position: 'absolute',
            top: '11%',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(15, 23, 42, 0.94)',
            border: `4px solid ${frame < T.s11StealFrame ? '#ef4444' : '#22c55e'}`,
            borderRadius: 18,
            padding: '16px 28px',
            color: '#ffffff',
            fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
            fontSize: 32,
            fontWeight: 900,
            textAlign: 'center',
            boxShadow: '0 10px 28px rgba(0,0,0,0.6)',
            width: '86%',
            zIndex: 45,
          }}
        >
          {frame < T.s11StealFrame ? (
            <>
              📱 SENİN VİDEON: <span style={{color: '#ef4444'}}>2 İZLENME</span>
              <div style={{fontSize: 24, color: '#cbd5e1', marginTop: 4}}>(Biri annen, biri de sensin)</div>
            </>
          ) : (
            <>
              🕊️ GÜVERCİN BOŞ DUVAR: <span style={{color: '#4ade80'}}>50.000.000 İZLENME</span>
            </>
          )}
        </div>
      )}

      {/* HUSS! Visual Punch Popup + Impact Overlays */}
      {activeHuss && (
        <>
          <MangaSpeedLines opacity={0.75} />
          <AnimeImpactFrames impactFrame={activeHuss.frame} durationFrames={3} />
          <SigmaEditFlash beatFrames={T.hussHits.map((h) => h.frame)} />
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

      {/* White Impact Flash on "Ben hariç." & Shadowban Crash */}
      {boomFlashOpacity > 0 && (
        <AbsoluteFill style={{backgroundColor: `rgba(255,255,255,${boomFlashOpacity})`, pointerEvents: 'none', zIndex: 58}} />
      )}

      <ChromaticImpactOverlay impactFrames={allImpactFrames} durationFrames={7} />

      {/* Crisp Boxless 1-2 Word Turkish Viral Captions (bottom 27%) */}
      <ViralCaptions lines={VIDEO_ZENGINI_LINES} bottom="27%" maxWordsPerChunk={2} />

      {/* Smooth Fade to Pure Black */}
      {fadeBlack > 0 && (
        <AbsoluteFill style={{backgroundColor: '#000000', opacity: fadeBlack, pointerEvents: 'none', zIndex: 100}} />
      )}
    </AbsoluteFill>
  );
};
