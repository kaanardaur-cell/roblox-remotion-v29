import React, {useMemo} from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import manifestData from '../../public/audio/sinan_town_v19/manifest.json';
import voRmsData from '../../public/audio/sinan_town_v19/vo_rms.json';
import {
  ModernRobloxCharacter,
  type ModernOutfitPreset,
} from '../components/ModernRobloxCharacter';
import type {ModernFaceMood} from '../components/ModernVectorFace';
import type {PoseName} from '../animation/poses';
import {CHANNEL_MASCOT} from '../components/ChannelMascot';
import {CinemaLensV19Overlay} from '../lighting/RealisticLightingV19';
import {RealisticTownWorldV19, type RealisticTownThemeV19} from '../locations/RealisticTownWorldV19';
import {TownRestaurantCafeInteriorV18} from '../locations/TownRestaurantCafeInteriorV18';
import {GroundedShadow} from '../lighting/StudioVisualPolish';

interface ManifestSeg {
  id: string;
  kind: 'narrator' | 'sinan_3d';
  text: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

const MANIFEST = manifestData as {
  fps: number;
  totalSec: number;
  totalFrames: number;
  segments: ManifestSeg[];
};
const VO_RMS = voRmsData as number[];

export const BU_KASABADA_HERKES_SINAN_ENGIN_FPS = 60;
export const BU_KASABADA_HERKES_SINAN_ENGIN_DURATION = MANIFEST.totalFrames;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a: number, b: number, t: number): number {
  const k = clamp(t, 0, 1);
  return a + (b - a) * k;
}

function easeInOut(t: number): number {
  const k = clamp(t, 0, 1);
  return k * k * (3 - 2 * k);
}

/** Smooth deterministic Engine V19 Cinema Camera Rig */
const CinemaCamV19: React.FC<{
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov?: number;
  shake?: number;
  frame: number;
}> = ({pos, lookAt, fov = 42, shake = 0, frame}) => {
  const {camera} = useThree();
  const sx = shake > 0 ? Math.sin(frame * 2.1) * shake : 0;
  const sy = shake > 0 ? Math.cos(frame * 2.7) * shake * 0.7 : 0;
  camera.position.set(pos[0] + sx, pos[1] + sy, pos[2]);
  camera.lookAt(lookAt[0] + sx * 0.35, lookAt[1] + sy * 0.35, lookAt[2]);
  if ('fov' in camera) {
    (camera as unknown as {fov: number; updateProjectionMatrix: () => void}).fov = fov;
    (camera as unknown as {updateProjectionMatrix: () => void}).updateProjectionMatrix();
  }
  return null;
};

/** 3D Red TV Reporter Microphone prop for the opening 3D interview adaptation! */
const ReporterMic3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
}> = ({position, rotation = [0, 0, 0]}) => (
  <group position={position} rotation={rotation}>
    {/* Matte black handle */}
    <mesh position={[0, 0, 0]} castShadow>
      <cylinderGeometry args={[0.055, 0.048, 0.65, 12]} />
      <meshStandardMaterial color="#111827" roughness={0.5} metalness={0.3} />
    </mesh>
    {/* Iconic Red TV Cube Mic Flag */}
    <mesh position={[0, 0.24, 0]} castShadow>
      <boxGeometry args={[0.26, 0.26, 0.26]} />
      <meshStandardMaterial color="#dc2626" roughness={0.35} />
    </mesh>
    {/* Dark foam mic head */}
    <mesh position={[0, 0.44, 0]} castShadow>
      <sphereGeometry args={[0.13, 14, 12]} />
      <meshStandardMaterial color="#1f2937" roughness={0.92} />
    </mesh>
  </group>
);

type SinanVariant = 'beyazFutbol' | 'whiteShirt' | 'streetBlack' | 'waiter' | 'mayor';

/**
 * Reusable 3D Sinan Engin Character built on Engine V19:
 * Shiny bald dome, 1024px realistic dark-espresso eyes & expressive brows,
 * tailored Beyaz Futbol dark-navy blazer / crisp white shirt / dark interview shirt / café waiter / mayor tux!
 */
const SinanEnginActor3D: React.FC<{
  variant?: SinanVariant;
  position: [number, number, number];
  rotation?: [number, number, number];
  pose?: PoseName;
  mood?: ModernFaceMood;
  mouthOpen?: number;
  scale?: number;
  phaseOffset?: number;
  rightHandProp?: 'smartphone' | null;
}> = ({
  variant = 'beyazFutbol',
  position,
  rotation = [0, 0, 0],
  pose = 'idle',
  mood = 'smug',
  mouthOpen = 0,
  scale = 1.0,
  phaseOffset = 0,
  rightHandProp = null,
}) => {
  const cfg: {
    outfitPreset: ModernOutfitPreset;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
  } =
    variant === 'whiteShirt'
      ? {
          outfitPreset: 'casualTee',
          primaryColor: '#f8fafc',
          secondaryColor: '#1e293b',
          accentColor: '#0f172a',
        }
      : variant === 'streetBlack'
        ? {
            outfitPreset: 'streetHoodie',
            primaryColor: '#111827',
            secondaryColor: '#0f172a',
            accentColor: '#f8fafc',
          }
        : variant === 'waiter'
          ? {
              outfitPreset: 'cashierApron',
              primaryColor: '#ffffff',
              secondaryColor: '#111827',
              accentColor: '#dc2626',
            }
          : variant === 'mayor'
            ? {
                outfitPreset: 'mayorTux',
                primaryColor: '#0f172a',
                secondaryColor: '#f8fafc',
                accentColor: '#e11d48',
              }
            : {
                outfitPreset: 'executiveSuit',
                primaryColor: '#1b263b',
                secondaryColor: '#f8fafc',
                accentColor: '#0f172a',
              };

  return (
    <group position={position} rotation={rotation}>
      <GroundedShadow position={[0, 0, 0]} radius={1.1 * scale} opacity={0.44} />
      <ModernRobloxCharacter
        outfitPreset={cfg.outfitPreset}
        headwear="none"
        primaryColor={cfg.primaryColor}
        secondaryColor={cfg.secondaryColor}
        accentColor={cfg.accentColor}
        skinColor="#f2be98"
        irisColor="#2c1d14"
        pose={pose}
        mood={mood}
        mouthOpen={mouthOpen}
        scale={scale}
        phaseOffset={phaseOffset}
        rightHandProp={rightHandProp}
      />
    </group>
  );
};

/**
 * Kinetic Zero-Gap Turkish Viral Subtitles Overlay (proper Turkish uppercase İ/Ş/Ç/Ö/Ü/Ğ!)
 */
const SinanViralCaptions: React.FC<{frame: number}> = ({frame}) => {
  const active = useMemo(
    () => MANIFEST.segments.find((s) => frame >= s.startFrame && frame < s.endFrame) ?? null,
    [frame],
  );
  if (!active) return null;

  const words = active.text.split(/\s+/).filter(Boolean);
  const progress = clamp(
    (frame - active.startFrame) / Math.max(1, active.endFrame - active.startFrame),
    0,
    0.999,
  );
  const activeWordIdx = Math.floor(progress * words.length);
  const chunkSize = 4;
  const chunkStart = Math.floor(activeWordIdx / chunkSize) * chunkSize;
  const chunkWords = words.slice(chunkStart, chunkStart + chunkSize);
  const isSinanReal = active.kind === 'sinan_3d';

  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        bottom: 240,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pointerEvents: 'none',
      }}
    >
      {isSinanReal && (
        <div
          style={{
            marginBottom: 12,
            background: '#dc2626',
            color: '#ffffff',
            padding: '6px 22px',
            borderRadius: 12,
            fontFamily: '"Arial Black", "Montserrat", sans-serif',
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 1.5,
            boxShadow: '0 6px 18px rgba(0,0,0,0.52)',
          }}
        >
          SİNAN ENGİN
        </div>
      )}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '12px 22px',
          textAlign: 'center',
        }}
      >
        {chunkWords.map((word, idx) => {
          const globalIdx = chunkStart + idx;
          const isCurrent = globalIdx === activeWordIdx;
          const highlightCol = isSinanReal ? '#ff4d4f' : '#fde047';
          return (
            <span
              key={`${chunkStart}_${idx}`}
              style={{
                fontFamily: '"Arial Black", "Montserrat", sans-serif',
                fontSize: isCurrent ? 66 : 58,
                fontWeight: 900,
                color: isCurrent ? highlightCol : '#ffffff',
                lineHeight: 1.08,
                WebkitTextStroke: '3.5px #090d16',
                textShadow: '0 8px 22px rgba(0,0,0,0.82)',
                transform: isCurrent ? 'scale(1.06)' : 'scale(1)',
                display: 'inline-block',
              }}
            >
              {word.toLocaleUpperCase('tr-TR')}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Engine V19 100% 3D Adaptation Masterpiece: "BU KASABADA HERKES SİNAN ENGİN!"
 * ZERO 2D TV video clips — EVERY iconic Sinan Engin viral video moment is recreated LIVE in 3D Engine V19
 * with Sinan Engin's REAL fast-paced voice (ZERO dead air / 29.40s @ 60 FPS!):
 *
 *   [   0-  95] 3D Adaptation of "Moralim çok bozuk, konuşmak istemiyorum" (Walking dark-shirt Sinan + Reporter with Red TV Mic!)
 *   [  96- 209] Engine V19 AlpineCrisp Grand Crane Shot: Living town full of moving 3D Sinan Engins!
 *   [ 210- 340] Morning greeting -> White-shirt Sinan Engin bombastic 1024px sideEye + pulling out 3D phone
 *   [ 341- 409] 3D Adaptation of "Hemen engellendin koçum!" (Close-up phone tap + "🚫 ENGELLENDİN!" stamp!)
 *   [ 410- 475] Terrified Mascot sprinting down V19 sidewalk into café
 *   [ 476- 844] Real Enclosed 3D Café Interior + 3D Adaptation of "Ya yazıklar olsun ya!" (Screaming 1024px Waiter Sinan!)
 *   [ 845-1029] Engine V19 WinterAlpine Snow Town: Crying Mascot runs to Mayor Sinan Engin
 *   [1030-1245] 3D Adaptation of "Yorum yok... Konuşursam çok ağır konuşurum." (Dramatic slow push-in 1024px deadpan!)
 *   [1246-1433] Engine V19 GoldenHour Sunset: Sinan Engin Army marches down sunlit boulevard!
 *   [1434-1463] 3D Adaptation of "Kim ulan bu?!" (Furious 1024px close-up Leader Sinan Engin!)
 *   [1464-1530] 3D Adaptation of "Evet... sana uyuz oluyorum." (Disgusted sideEye close-up!)
 *   [1531-1765] GoldenHour Transformation Finale: Mascot snaps & becomes laughing Sinan Engin!
 */
export const BuKasabadaHerkesSinanEngin: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const rms = VO_RMS[Math.min(VO_RMS.length - 1, Math.max(0, frame))] ?? 0;

  const isCafeInterior = frame >= 476 && frame <= 844;
  const outdoorTheme: RealisticTownThemeV19 =
    frame >= 845 && frame <= 1245
      ? 'winterAlpine'
      : frame >= 1246
        ? 'goldenHour'
        : 'alpineCrisp';

  // Camera Choreography showcasing EVERY Engine V19 feature + tight 1024px facial mimics!
  let camPos: [number, number, number] = [0, 3.4, 11];
  let camLook: [number, number, number] = [0, 3.0, -4];
  let camFov = 42;
  let camShake = 0;

  if (frame < 96) {
    // [0..95] 3D Adaptation of "Moralim çok bozuk": Handheld tracking dolly showing walking Sinan + Reporter + Red TV Mic!
    const t = frame / 95;
    const walkZ = lerp(-1.8, 3.2, t);
    camPos = [0.75, 3.2, walkZ + 6.8];
    camLook = [0.55, 3.05, walkZ];
    camFov = 42;
    camShake = 0.024;
  } else if (frame < 210) {
    // [96..209] Engine V19 AlpineCrisp Grand Crane Sweep (clouds -> mountains -> pine valley -> boulevard!)
    const t = easeInOut((frame - 96) / 113);
    camPos = [lerp(4.4, 1.3, t), lerp(6.9, 3.2, t), lerp(16.0, 10.6, t)];
    camLook = [lerp(-1.2, 0.0, t), lerp(5.4, 2.8, t), lerp(-18, -3, t)];
    camFov = lerp(46, 42, t);
  } else if (frame < 341) {
    // [210..340] Two-shot greeting -> push into White-Shirt Sinan Engin's bombastic sideEye!
    if (frame < 285) {
      const t = easeInOut((frame - 210) / 75);
      camPos = [lerp(-0.4, 0.25, t), 3.05, lerp(8.5, 7.6, t)];
      camLook = [0.0, 3.0, 2.0];
      camFov = 38;
    } else {
      const t = easeInOut((frame - 285) / 56);
      camPos = [lerp(0.55, 1.32, t), 3.45, lerp(7.2, 6.25, t)];
      camLook = [1.45, 3.38, 2.0];
      camFov = lerp(37, 34, t);
    }
  } else if (frame < 410) {
    // [341..409] 3D Adaptation of "Hemen engellendin koçum!" (Close-up Sinan + raised 3D smartphone!)
    const t = easeInOut((frame - 341) / 68);
    camPos = [1.35, 3.35, lerp(7.25, 6.75, t)];
    camLook = [1.45, 3.25, 2.0];
    camFov = 35;
    camShake = frame >= 362 && frame <= 385 ? 0.04 : 0;
  } else if (frame < 476) {
    // [410..475] Terrified Mascot sprinting down V19 sunlit sidewalk toward café!
    const t = (frame - 410) / 65;
    const runX = lerp(-1.2, 4.8, t);
    camPos = [runX - 1.3, 2.95, 8.6];
    camLook = [runX + 0.6, 2.75, 1.8];
    camFov = 42;
    camShake = 0.045;
  } else if (isCafeInterior) {
    // [476..844] Real Enclosed 3D Café Interior (`TownRestaurantCafeInteriorV18`)
    if (frame < 649) {
      const t = easeInOut((frame - 476) / 172);
      camPos = [lerp(-0.5, 0.35, t), 3.15, lerp(6.8, 5.6, t)];
      camLook = [lerp(0.1, 0.45, t), 2.85, 0.0];
      camFov = 42;
    } else if (frame < 720) {
      // Wide reaction shot: Waiter Sinan exploding across the candlelit table while Mascot cowers!
      const t = easeInOut((frame - 649) / 71);
      camPos = [lerp(0.4, 0.8, t), 3.2, lerp(6.2, 5.5, t)];
      camLook = [0.2, 2.95, 0.1];
      camFov = 40;
      camShake = 0.05 * (0.4 + rms);
    } else {
      // [720..844] 3D Adaptation of "Harbiden sana yazıklar olsun ya!" — ULTRA-CLOSE-UP 1024px Screaming Waiter Sinan!
      const t = easeInOut((frame - 720) / 124);
      camPos = [lerp(1.35, 1.48, t), 3.48, lerp(5.4, 4.85, t)];
      camLook = [1.55, 3.38, 0.1];
      camFov = lerp(36, 33, t);
      camShake = 0.055 * (0.4 + rms);
    }
  } else if (frame < 1030) {
    // [845..1029] Engine V19 WinterAlpine Snow Town: Crying Mascot runs to Mayor Sinan Engin
    const t = easeInOut((frame - 845) / 184);
    camPos = [lerp(-2.2, 0.4, t), lerp(3.4, 3.25, t), lerp(11.6, 9.2, t)];
    camLook = [lerp(-0.4, 0.7, t), lerp(3.6, 3.15, t), lerp(-6, 0.8, t)];
    camFov = 42;
  } else if (frame < 1246) {
    // [1030..1245] 3D Adaptation of "Yorum yok... Konuşursam çok ağır konuşurum." (Slow cinematic push-in on Mayor Sinan!)
    const t = easeInOut((frame - 1030) / 215);
    camPos = [lerp(1.35, 1.56, t), 3.45, lerp(6.8, 5.55, t)];
    camLook = [1.6, 3.38, 1.2];
    camFov = lerp(35, 30, t);
  } else if (frame < 1434) {
    // [1246..1433] Engine V19 GoldenHour Sunset: Mascot yells -> 5-Sinan Army marches down boulevard!
    if (frame < 1335) {
      const t = easeInOut((frame - 1246) / 89);
      camPos = [lerp(-0.8, 0.6, t), 3.15, lerp(10.0, 11.4, t)];
      camLook = [0, 3.15, -3.5];
      camFov = 44;
      camShake = frame > 1275 && frame < 1330 ? 0.04 : 0;
    } else {
      const t = easeInOut((frame - 1335) / 99);
      camPos = [lerp(1.8, 0.1, t), 2.75, lerp(11.5, 8.8, t)];
      camLook = [0, 3.2, -1.8];
      camFov = 44;
    }
  } else if (frame < 1464) {
    // [1434..1463] 3D Adaptation of "Kim ulan bu?!" (Clean unobstructed Golden Hour close-up on Leader Sinan!)
    const t = easeInOut((frame - 1434) / 30);
    camPos = [0.18, 3.45, lerp(5.15, 4.75, t)];
    camLook = [0.0, 3.38, 1.0];
    camFov = 35;
    camShake = 0.055 * (0.4 + rms);
  } else if (frame < 1531) {
    // [1464..1530] 3D Adaptation of "Evet... sana uyuz oluyorum." (Icy disgusted sideEye close-up with clean headroom!)
    const t = easeInOut((frame - 1464) / 66);
    camPos = [lerp(-2.55, -2.7, t), 3.45, lerp(4.45, 4.0, t)];
    camLook = [-2.8, 3.42, -0.4];
    camFov = 35;
  } else {
    // [1531..1765] Golden Hour Transformation Finale!
    const t = easeInOut((frame - 1531) / 234);
    camPos = [lerp(0.0, -1.6, t), lerp(3.15, 3.85, t), lerp(7.4, 11.5, t)];
    camLook = [0, lerp(3.05, 3.45, t), lerp(1.5, -2.0, t)];
    camFov = lerp(38, 45, t);
  }

  // Transformation Flash & Bounce at frame 1603!
  const isTransformed = frame >= 1603;
  const popFlash =
    frame >= 1599 && frame <= 1617
      ? Math.sin(((frame - 1599) / 18) * Math.PI) * 0.85
      : 0;
  const transformPopScale = isTransformed
    ? spring({frame: frame - 1603, fps, config: {damping: 10, stiffness: 220}}) * 0.12 + 0.94
    : 1.0;

  // Punchy 4-frame crisp camera cut flash on major act changes
  const cutFlash = [96, 341, 476, 845, 1246, 1531].reduce((acc, cutF) => {
    const d = frame - cutF;
    return d >= 0 && d < 5 ? Math.max(acc, (1 - d / 5) * 0.45) : acc;
  }, 0);

  // "🚫 ENGELLENDİN!" stamp spring during 3D Smartphone Block adaptation [352..409]
  const blockStampScale =
    frame >= 352 && frame < 410
      ? spring({frame: frame - 352, fps, config: {damping: 11, stiffness: 280}})
      : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      {/* Continuous ZERO-GAP Master Audio: Real Sinan Engin voices + ultra-snappy Turkish narrator + classic ducked BGM */}
      <Audio src={staticFile('audio/sinan_town_v19/vo_master.wav')} volume={1.0} />
      <Audio src={staticFile('audio/sinan_town_v19/bgm_master.wav')} volume={1.0} />

      {/* Crisp Whoosh Cut SFX */}
      {[95, 340, 475, 844, 1245, 1530].map((sf) => (
        <Sequence key={sf} from={sf} durationInFrames={16}>
          <Audio src={staticFile('audio/sinan_town_v19/sfx_whoosh.wav')} volume={0.55} />
        </Sequence>
      ))}
      {/* Smartphone Block Stamp Buzz SFX */}
      <Sequence from={352} durationInFrames={18}>
        <Audio src={staticFile('audio/sinan_town_v19/sfx_block.wav')} volume={0.78} />
      </Sequence>
      {/* Transformation Pop SFX */}
      <Sequence from={1601} durationInFrames={18}>
        <Audio src={staticFile('audio/sinan_town_v19/sfx_pop.wav')} volume={0.9} />
      </Sequence>

      {/* =====================================================================
          100% 3D ENGINE V19 WORLD (ZERO 2D TV CLIPS — EVERY VIRAL SCENE ADAPTED IN 3D!)
      ===================================================================== */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows="soft"
        camera={{fov: 42, near: 0.1, far: 400}}
      >
        <CinemaCamV19
          pos={camPos}
          lookAt={camLook}
          fov={camFov}
          shake={camShake}
          frame={frame}
        />

        {isCafeInterior ? (
          /* ACT 3B [476..844]: REAL ENCLOSED 3D CAFÉ INTERIOR + 3D ADAPTATION OF "YA YAZIKLAR OLSUN YA!" */
          <group>
            <TownRestaurantCafeInteriorV18 />
            <group position={[-1.45, 0, 0.15]} rotation={[0, 1.25, 0]}>
              <GroundedShadow position={[0, 0, 0]} radius={1.0} opacity={0.42} />
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT}
                pose={frame >= 649 ? 'cower' : 'talk'}
                mood={frame >= 649 ? 'terrified' : 'worried'}
                mouthOpen={frame >= 565 && frame < 640 ? rms * 0.85 : 0}
              />
            </group>

            {(() => {
              const walkT = clamp((frame - 476) / 80, 0, 1);
              const waiterX = lerp(4.2, 1.55, walkT);
              const isWalking = walkT < 0.99;
              const isExploding = frame >= 649;
              return (
                <SinanEnginActor3D
                  variant="waiter"
                  position={[waiterX, 0, 0.1]}
                  rotation={[0, isExploding ? -0.14 : -1.35, 0]}
                  pose={isWalking ? 'walk' : 'talk'}
                  mood={isExploding ? 'screaming' : frame > 605 ? 'angry' : 'sideEye'}
                  mouthOpen={isExploding ? clamp(rms * 1.18, 0.15, 1.0) : 0.04}
                  scale={1.04}
                />
              );
            })()}
          </group>
        ) : (
          /* OUTDOOR ENGINE V19 PHOTOREALISTIC TOWN (AlpineCrisp / WinterAlpine / GoldenHour) */
          <group>
            <RealisticTownWorldV19
              frame={frame}
              theme={outdoorTheme}
              showCars
              showFairStall
            />

            {/* OPENING [0..95]: 3D ADAPTATION OF "MORALİM ÇOK BOZUK, KONUŞMAK İSTEMİYORUM." */}
            {frame < 96 &&
              (() => {
                const t = frame / 95;
                const sinanZ = lerp(-1.8, 3.2, t);
                const repZ = lerp(-2.15, 2.85, t);
                return (
                  <group>
                    {/* 3D Dark-Shirt Sinan Engin walking forward refusing interview, lip-syncing to REAL voice! */}
                    <SinanEnginActor3D
                      variant="streetBlack"
                      position={[-0.25, 0, sinanZ]}
                      rotation={[0, 0.06, 0]}
                      pose="walk"
                      mood="exhausted"
                      mouthOpen={clamp(rms * 1.15, 0.08, 0.95)}
                      scale={1.06}
                    />
                    {/* 3D Reporter chasing alongside holding Red TV Microphone! */}
                    <group position={[1.55, 0, repZ]} rotation={[0, -0.45, 0]}>
                      <GroundedShadow position={[0, 0, 0]} radius={0.95} opacity={0.42} />
                      <ModernRobloxCharacter
                        outfitPreset="casualTee"
                        headwear="messyModern"
                        primaryColor="#18181b"
                        secondaryColor="#27272a"
                        skinColor="#f5caa4"
                        pose="walk"
                        mood="worried"
                        scale={0.96}
                        phaseOffset={0.6}
                      />
                      <ReporterMic3D position={[-0.65, 2.65, 0.65]} rotation={[0.35, 0, 0.55]} />
                    </group>
                    {/* Background Sinan Engin walking across town */}
                    <SinanEnginActor3D
                      variant="beyazFutbol"
                      position={[-6.6, 0, lerp(-8, -2, t)]}
                      rotation={[0, 0, 0]}
                      pose="walk"
                      mood="smug"
                    />
                  </group>
                );
              })()}

            {/* ACT 1 [96..209]: Engine V19 Living Town Full of Moving 3D Sinan Engins! */}
            {frame >= 96 && frame < 210 && (
              <group>
                <group position={[0.0, 0, lerp(-2.0, 3.2, (frame - 96) / 113)]}>
                  <GroundedShadow position={[0, 0, 0]} radius={1.05} opacity={0.44} />
                  <ModernRobloxCharacter
                    {...CHANNEL_MASCOT}
                    pose="walk"
                    mood="worried"
                    mouthOpen={rms * 0.92}
                  />
                </group>
                <SinanEnginActor3D
                  variant="beyazFutbol"
                  position={[6.8, 0, lerp(-8.0, 2.0, (frame - 96) / 113)]}
                  rotation={[0, 0, 0]}
                  pose="walk"
                  mood="smug"
                  phaseOffset={0.4}
                />
                <SinanEnginActor3D
                  variant="streetBlack"
                  position={[-6.8, 0, lerp(1.5, -8.5, (frame - 96) / 113)]}
                  rotation={[0, Math.PI, 0]}
                  pose="walk"
                  mood="deadpan"
                  phaseOffset={1.7}
                />
                <SinanEnginActor3D
                  variant="whiteShirt"
                  position={[-2.1, 0, 1.4]}
                  rotation={[0, 0.55, 0]}
                  pose="smugFold"
                  mood="sideEye"
                  rightHandProp="smartphone"
                  phaseOffset={2.2}
                />
                <SinanEnginActor3D
                  variant="mayor"
                  position={[6.4, 0, -6.5]}
                  rotation={[0, -0.7, 0]}
                  pose="talk"
                  mood="laugh"
                  mouthOpen={0.45}
                  phaseOffset={3.1}
                />
              </group>
            )}

            {/* ACT 2 + ADAPTATION 2 [210..409]: Greeting -> 3D Adaptation of "Hemen engellendin koçum!" */}
            {frame >= 210 && frame < 410 && (
              <group>
                <group position={[-1.45, 0, 2.0]} rotation={[0, 0.95, 0]}>
                  <GroundedShadow position={[0, 0, 0]} radius={1.05} opacity={0.44} />
                  <ModernRobloxCharacter
                    {...CHANNEL_MASCOT}
                    pose={frame < 285 ? 'wave' : 'cower'}
                    mood={frame < 285 ? 'happy' : 'terrified'}
                    mouthOpen={frame < 285 ? rms * 0.85 : 0}
                  />
                </group>
                <SinanEnginActor3D
                  variant="whiteShirt"
                  position={[1.45, 0, 2.0]}
                  rotation={[0, frame < 285 ? -0.85 : -0.1, 0]}
                  pose={frame < 285 ? 'smugFold' : 'phoneTap'}
                  mood={frame >= 341 ? 'smug' : 'sideEye'}
                  mouthOpen={frame >= 341 ? clamp(rms * 1.18, 0.12, 1.0) : 0}
                  rightHandProp="smartphone"
                  scale={1.05}
                />
                <SinanEnginActor3D
                  variant="beyazFutbol"
                  position={[lerp(-8, 6, (frame - 210) / 199), 0, -13.5]}
                  rotation={[0, Math.PI / 2, 0]}
                  pose="walk"
                  mood="chill"
                />
              </group>
            )}

            {/* ACT 3A [410..475]: Terrified Mascot Sprinting to Café */}
            {frame >= 410 && frame < 476 && (
              <group>
                <group position={[lerp(-1.2, 4.8, (frame - 410) / 65), 0, 1.8]} rotation={[0, Math.PI / 2, 0]}>
                  <GroundedShadow position={[0, 0, 0]} radius={1.05} opacity={0.44} />
                  <ModernRobloxCharacter
                    {...CHANNEL_MASCOT}
                    pose="run"
                    mood="terrified"
                    mouthOpen={0.55}
                  />
                </group>
                <SinanEnginActor3D
                  variant="whiteShirt"
                  position={[-3.2, 0, 1.8]}
                  rotation={[0, Math.PI / 2, 0]}
                  pose="smugFold"
                  mood="smug"
                  rightHandProp="smartphone"
                />
              </group>
            )}

            {/* ACT 4 + ADAPTATION 4 [845..1245]: WinterAlpine Snow Town + 3D Adaptation of "Yorum yok..." */}
            {frame >= 845 && frame < 1246 && (
              <group>
                {(() => {
                  const runT = clamp((frame - 845) / 72, 0, 1);
                  const mx = lerp(-5.8, -1.65, runT);
                  const isRunning = runT < 0.99;
                  return (
                    <group position={[mx, 0, 1.2]} rotation={[0, 1.25, 0]}>
                      <GroundedShadow position={[0, 0, 0]} radius={1.05} opacity={0.44} />
                      <ModernRobloxCharacter
                        {...CHANNEL_MASCOT}
                        pose={isRunning ? 'run' : 'talk'}
                        mood={isRunning ? 'terrified' : 'crying'}
                        mouthOpen={!isRunning && frame < 1030 ? rms * 0.9 : 0}
                      />
                    </group>
                  );
                })()}
                <SinanEnginActor3D
                  variant="mayor"
                  position={[1.6, 0, 1.2]}
                  rotation={[0, frame >= 1030 ? -0.1 : -0.92, 0]}
                  pose={frame >= 1030 ? 'talk' : 'smugFold'}
                  mood={frame >= 1110 ? 'deadpan' : 'sideEye'}
                  mouthOpen={frame >= 1030 ? clamp(rms * 1.15, 0.05, 0.95) : 0}
                  scale={1.05}
                />
                <SinanEnginActor3D
                  variant="streetBlack"
                  position={[-6.8, 0, lerp(-12, -1, (frame - 845) / 400)]}
                  rotation={[0, 0, 0]}
                  pose="walk"
                  mood="deadpan"
                />
              </group>
            )}

            {/* ACT 5 + ADAPTATION 5 [1246..1530]: GoldenHour Sunset — Army Marches + "Kim ulan bu?!" + "Sana uyuz oluyorum" */}
            {frame >= 1246 && frame < 1531 && (
              <group>
                <group position={[0, 0, 6.4]} rotation={[0, Math.PI, 0]}>
                  <GroundedShadow position={[0, 0, 0]} radius={1.05} opacity={0.44} />
                  <ModernRobloxCharacter
                    {...CHANNEL_MASCOT}
                    pose={frame < 1340 ? 'dramaticPoint' : 'cower'}
                    mood={frame < 1340 ? 'screaming' : 'terrified'}
                    mouthOpen={frame < 1340 ? clamp(rms * 1.1, 0.2, 1.0) : 0.35}
                  />
                </group>

                {(() => {
                  const marchT = clamp((frame - 1325) / 100, 0, 1);
                  const isMarching = frame >= 1325 && marchT < 0.99;
                  const isKimUlan = frame >= 1434 && frame < 1464;
                  const isUyuz = frame >= 1464;
                  const army: Array<{
                    x: number;
                    z0: number;
                    z1: number;
                    v: SinanVariant;
                    role?: 'leader' | 'uyuz';
                  }> = [
                    {x: 0.0, z0: -4.2, z1: 1.0, v: 'beyazFutbol', role: 'leader'},
                    {x: -2.8, z0: -5.4, z1: -0.4, v: 'streetBlack', role: 'uyuz'},
                    {x: 2.8, z0: -5.4, z1: -0.4, v: 'waiter'},
                    {x: -5.4, z0: -7.0, z1: -1.8, v: 'whiteShirt'},
                    {x: 5.4, z0: -7.0, z1: -1.8, v: 'mayor'},
                  ];
                  return army.map((a, idx) => {
                    const zPos = frame < 1325 ? a.z0 : lerp(a.z0, a.z1, marchT);
                    const isLeaderSpeaking = a.role === 'leader' && isKimUlan;
                    const isUyuzSpeaking = a.role === 'uyuz' && isUyuz;
                    return (
                      <SinanEnginActor3D
                        key={idx}
                        variant={a.v}
                        position={[a.x, 0, zPos]}
                        rotation={[0, 0, 0]}
                        pose={
                          isMarching
                            ? 'walk'
                            : isLeaderSpeaking || isUyuzSpeaking
                              ? 'talk'
                              : 'smugFold'
                        }
                        mood={
                          isLeaderSpeaking
                            ? 'screaming'
                            : isUyuzSpeaking
                              ? 'disgusted'
                              : idx % 2 === 0
                                ? 'angry'
                                : 'sideEye'
                        }
                        mouthOpen={
                          isLeaderSpeaking || isUyuzSpeaking
                            ? clamp(rms * 1.2, 0.14, 1.0)
                            : 0
                        }
                        scale={a.role ? 1.06 : 1.0}
                        phaseOffset={idx * 0.9}
                      />
                    );
                  });
                })()}
              </group>
            )}

            {/* ACT 6 [1531..1765]: GoldenHour Finale — Mascot Transforms Into Laughing Sinan Engin! */}
            {frame >= 1531 && (
              <group>
                {isTransformed ? (
                  <SinanEnginActor3D
                    variant="beyazFutbol"
                    position={[0, 0, 2.0]}
                    rotation={[0, Math.sin((frame - 1603) * 0.09) * 0.18, 0]}
                    pose="cheerBounce"
                    mood="laugh"
                    mouthOpen={clamp(rms * 0.95, 0.22, 0.92)}
                    scale={transformPopScale}
                  />
                ) : (
                  <group position={[0, 0, 2.0]}>
                    <GroundedShadow position={[0, 0, 0]} radius={1.05} opacity={0.44} />
                    <ModernRobloxCharacter
                      {...CHANNEL_MASCOT}
                      pose="talk"
                      mood="exhausted"
                      mouthOpen={rms * 0.85}
                    />
                  </group>
                )}

                {[
                  {x: -3.0, z: -0.2, v: 'mayor' as SinanVariant, rot: 0.3},
                  {x: 3.0, z: -0.2, v: 'waiter' as SinanVariant, rot: -0.3},
                  {x: -5.4, z: -2.6, v: 'whiteShirt' as SinanVariant, rot: 0.45},
                  {x: 5.4, z: -2.6, v: 'streetBlack' as SinanVariant, rot: -0.45},
                ].map((s, idx) => (
                  <SinanEnginActor3D
                    key={idx}
                    variant={s.v}
                    position={[s.x, 0, s.z]}
                    rotation={[0, s.rot, 0]}
                    pose={isTransformed ? 'cheerBounce' : 'idle'}
                    mood={isTransformed ? 'laugh' : 'smug'}
                    mouthOpen={isTransformed ? 0.48 : 0}
                    phaseOffset={idx * 1.1}
                  />
                ))}
              </group>
            )}
          </group>
        )}
      </ThreeCanvas>

      {/* Engine V19 Cinema Lens Bloom & Micro-Vignette */}
      <CinemaLensV19Overlay
        mood={
          isCafeInterior
            ? 'goldenHour'
            : outdoorTheme === 'winterAlpine'
              ? 'winterAlpineDay'
              : outdoorTheme === 'goldenHour'
                ? 'goldenHour'
                : 'alpineCrispDay'
        }
        sunBloom={outdoorTheme === 'goldenHour' ? 0.18 : 0.13}
        vignette={frame >= 1030 && frame < 1246 ? 0.34 : 0.16}
      />

      {/* Crisp Broadcast Corner Pill during Opening 3D Reporter Interview Adaptation [0..95] */}
      {frame < 96 && (
        <div
          style={{
            position: 'absolute',
            top: 120,
            left: 48,
            background: '#dc2626',
            color: '#ffffff',
            padding: '10px 24px',
            borderRadius: 999,
            fontFamily: '"Arial Black", "Montserrat", sans-serif',
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 1.2,
            boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: '50%',
              background: '#ffffff',
              display: 'inline-block',
            }}
          />
          CANLI RÖPORTAJ • SİNAN ENGİN
        </div>
      )}

      {/* Punchy "ENGELLENDİN!" Notification Stamp cleanly ABOVE Sinan's head [352..409] */}
      {blockStampScale > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 105,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
            transform: `scale(${blockStampScale}) rotate(-3deg)`,
          }}
        >
          <div
            style={{
              background: 'rgba(220, 38, 38, 0.94)',
              border: '6px solid #ffffff',
              borderRadius: 24,
              padding: '16px 38px',
              color: '#ffffff',
              fontFamily: '"Arial Black", "Montserrat", sans-serif',
              fontSize: 52,
              fontWeight: 900,
              letterSpacing: 2,
              boxShadow: '0 18px 46px rgba(0,0,0,0.55)',
            }}
          >
            🚫 ENGELLENDİN KOÇUM!
          </div>
        </div>
      )}

      {/* Final Comment-Bait Viral CTA Pill during Finale [1608..1765] */}
      {frame >= 1608 && (
        <div
          style={{
            position: 'absolute',
            top: 135,
            left: 54,
            right: 54,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, #111827 0%, #1e293b 100%)',
              border: '5px solid #fde047',
              borderRadius: 26,
              padding: '18px 30px',
              color: '#ffffff',
              fontFamily: '"Arial Black", "Montserrat", sans-serif',
              fontSize: 38,
              fontWeight: 900,
              textAlign: 'center',
              boxShadow: '0 14px 40px rgba(0,0,0,0.6)',
              lineHeight: 1.18,
            }}
          >
            SİNAN ENGİN OLSAN İLK KİMİ ENGELLERDİN? 👇
          </div>
        </div>
      )}

      {/* Crisp Kinetic Zero-Gap Turkish Captions */}
      <SinanViralCaptions frame={frame} />

      {/* Crisp Flash Overlay on Transformation / Cuts */}
      {(popFlash > 0.01 || cutFlash > 0.01) && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(255, 250, 235, ${Math.max(popFlash, cutFlash)})`,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
