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
  GS_TOWN_DURATION,
  GS_TOWN_LINES,
  GS_TOWN_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/gs_town/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {
  ArtisticCinemaLightingV13,
  type CinemaLightingPresetV13,
} from '../lighting/ArtisticCinemaLightingV13';
import {
  getAsphaltRoadTexture,
  getCobblestoneTexture,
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
} from '../props/CreatorMetaProps3D';
import {
  BabaFenerPhotoOverlay,
  FbCubukluFront3D,
  GoldenTrophy3D,
  GsParcaliFront3D,
  RefereePigeon3D,
  Scoreboard3D,
  SkyYapiHologram3D,
  VarScreen3D,
} from '../props/FootballTownProps3D';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions} from '../vfx/ViralCaptionEngine';
import {SigmaEditFlash} from '../vfx/MemeEngineV11';
import {AnimeImpactFrames, MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const BU_KASABADA_GALATASARAY_DURATION = GS_TOWN_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = GS_TOWN_TIMELINE;
const S = GS_TOWN_TIMELINE.scenes;

// Our Channel Mascot proudly wearing Sarı-Lacivert Çubuklu Fenerbahçe Jersey (keeping iconic shades & messy hair!)
const MASCOT_FB_PROPS = {
  ...CHANNEL_MASCOT_PROPS,
  outfitPreset: 'casualTee' as const,
  headwear: 'glassesMessy' as const,
  primaryColor: '#1e3a8a',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  chestPrint: null,
};

// Every townsperson wears Sarı-Kırmızı Parçalı Jersey!
const GS_BERK_PROPS = {
  outfitPreset: 'casualTee' as const,
  headwear: 'starBeanie' as const,
  primaryColor: '#dc2626',
  secondaryColor: '#111827',
  accentColor: '#facc15',
};

const GS_GUL_TEYZE_PROPS = {
  outfitPreset: 'casualTee' as const,
  headwear: 'grandmaBun' as const,
  primaryColor: '#dc2626',
  secondaryColor: '#111827',
  accentColor: '#facc15',
};

const GS_MUHTAR_PROPS = {
  outfitPreset: 'casualTee' as const,
  headwear: 'shortQuiff' as const,
  primaryColor: '#dc2626',
  secondaryColor: '#111827',
  accentColor: '#facc15',
};

const GS_ARDA_PROPS = {
  outfitPreset: 'casualTee' as const,
  headwear: 'backwardsCap' as const,
  primaryColor: '#dc2626',
  secondaryColor: '#111827',
  accentColor: '#facc15',
};

const GS_FAN_A = {
  outfitPreset: 'casualTee' as const,
  headwear: 'cap' as const,
  primaryColor: '#dc2626',
  secondaryColor: '#111827',
  accentColor: '#facc15',
};

const GS_FAN_B = {
  outfitPreset: 'casualTee' as const,
  headwear: 'bucketHat' as const,
  primaryColor: '#facc15',
  secondaryColor: '#111827',
  accentColor: '#dc2626',
};

function getMouthOpen(frame: number, speakerFilter?: 'narrator' | 'mascot' | 'arda'): number {
  for (const line of GS_TOWN_LINES) {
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
  for (const line of GS_TOWN_LINES) {
    if (frame >= line.startFrame - 3 && frame <= line.endFrame + 3) return true;
  }
  return false;
}

/**
 * Computes clean root-group fall transform (arc jump -> flat on back rolling slightly)
 * so the character's torso, jersey, and legs stay 100% attached during a dramatic football dive!
 */
function getDiveRootTransform(
  frame: number,
  flopStartFrame: number,
  baseY = 0,
): {yOffset: number; zOffset: number; rotX: number; rotZ: number} {
  if (frame < flopStartFrame) {
    return {yOffset: 0, zOffset: 0, rotX: 0, rotZ: 0};
  }
  const elapsed = frame - flopStartFrame;
  const fallDur = 22; // ~0.36s crisp cartoon fall
  const p = Math.min(1, elapsed / fallDur);
  const ease = 1 - Math.pow(1 - p, 2.5);
  const arc = Math.sin(p * Math.PI) * 0.72;
  const landY = 0.56;
  const roll = p >= 1 ? Math.sin((elapsed - fallDur) * 0.18) * 0.26 : 0;
  return {
    yOffset: baseY + arc + ease * landY,
    zOffset: ease * 0.65,
    rotX: -ease * (Math.PI * 0.47),
    rotZ: roll,
  };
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
}> = ({
  text,
  bgColor = '#ffffff',
  textColor = '#0f172a',
  borderColor = '#0f172a',
  width = 3.6,
  height = 0.9,
  fontSize = 54,
  position = [0, 3.0, 0],
  rotation = [0, 0, 0],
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
    <group position={position} rotation={rotation}>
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

/** Falling Colored Stadium Confetti (GS Red-Yellow or FB Navy-Yellow!) */
const StadiumConfetti3D: React.FC<{
  frame: number;
  origin: [number, number, number];
  palette: [string, string, string];
  count?: number;
}> = ({frame, origin, palette, count = 24}) => (
  <group position={origin}>
    {Array.from({length: count}).map((_, i) => {
      const seed = (i * 137.5) % 360;
      const x = Math.sin(seed) * 4.4;
      const z = Math.cos(seed) * 3.5;
      const y = 8.4 - ((frame * 0.14 + i * 0.65) % 8.0);
      const col = palette[i % 3];
      return (
        <mesh key={i} position={[x, y, z]} rotation={[frame * 0.12 + i, frame * 0.09, i * 0.7]}>
          <boxGeometry args={[0.34, 0.04, 0.22]} />
          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.75} />
        </mesh>
      );
    })}
  </group>
);

/** Engine V13 Football Town Stage (GS Red-Yellow Stadium Night / FB Navy-Gold Glory / Golden Day) */
const FootballTownStageV13: React.FC<{
  mood: ArtisticSkyMoodV13;
  lightingPreset: CinemaLightingPresetV13;
  stadiumMode?: 'none' | 'gs' | 'fb';
}> = ({mood, lightingPreset, stadiumMode = 'none'}) => {
  const isNight = mood === 'neonPhonkNight';
  const cobbleTex = useMemo(() => getCobblestoneTexture(7, 7, isNight ? '#334155' : '#efe7db'), [isNight]);
  const asphaltTex = useMemo(() => getAsphaltRoadTexture(3, 8, isNight), [isNight]);
  const isFb = stadiumMode === 'fb';

  return (
    <>
      <ArtisticCinemaLightingV13 preset={lightingPreset} />
      <ArtisticSkyDomeV13 mood={mood} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[95, 95]} />
        <meshStandardMaterial color={isNight ? '#0f172a' : '#86efac'} roughness={0.92} />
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
        wallColor={isNight ? (isFb ? '#172554' : '#450a0a') : '#fde6c8'}
        trimColor={isNight ? '#facc15' : '#dc2626'}
        awningColor={isFb ? '#1d4ed8' : '#dc2626'}
        isNight={isNight}
      />
      <ArtisticBuilding3D
        position={[11.8, 0, -8]}
        rotation={[0, -0.32, 0]}
        width={8.5}
        height={15.0}
        wallColor={isNight ? (isFb ? '#1e3a8a' : '#7f1d1d') : '#fef3c7'}
        trimColor={isFb ? '#fde047' : '#facc15'}
        awningColor={isFb ? '#facc15' : '#b91c1c'}
        isNight={isNight}
      />
      <ArtisticBuilding3D
        position={[-13.5, 0, -22]}
        rotation={[0, 0.12, 0]}
        width={10}
        height={17}
        wallColor={isNight ? (isFb ? '#0f172a' : '#3b0712') : '#fee2e2'}
        trimColor="#facc15"
        awningColor={isFb ? '#2563eb' : '#dc2626'}
        isNight={isNight}
      />
      <ArtisticBuilding3D
        position={[13.5, 0, -22]}
        rotation={[0, -0.12, 0]}
        width={10}
        height={18.5}
        wallColor={isNight ? (isFb ? '#172554' : '#450a0a') : '#fef9c3'}
        trimColor="#facc15"
        awningColor={isFb ? '#eab308' : '#ef4444'}
        isNight={isNight}
      />

      <ArtisticTree3D position={[-7.6, 0, -4.5]} scale={1.08} />
      <ArtisticTree3D position={[7.6, 0, -4.5]} scale={1.12} />
      <ArtisticStreetLamp3D position={[-6.4, 0, -1.5]} isNight={isNight} />
      <ArtisticStreetLamp3D position={[6.4, 0, -1.5]} isNight={isNight} />
      <ArtisticPlazaBench3D position={[-7.6, 0, 1.8]} rotation={[0, 0.55, 0]} />
      <ArtisticPlazaBench3D position={[7.6, 0, 1.8]} rotation={[0, -0.55, 0]} />

      {stadiumMode !== 'none' && (
        <>
          <CreatorBillboard3D
            position={[-4.6, 10.6, -15.5]}
            rotation={[0, 0.22, 0]}
            width={8.4}
            height={4.1}
            title={isFb ? 'FENERBAHÇE' : 'VAR ODASI'}
            subtitle={isFb ? 'BABA MİRASI 1907' : 'HER DÜŞÜŞ PENALTI'}
            accent={isFb ? '#facc15' : '#ef4444'}
          />
          <CreatorBillboard3D
            position={[4.6, 11.2, -16.5]}
            rotation={[0, -0.22, 0]}
            width={8.4}
            height={4.1}
            title={isFb ? 'SAF EMEK' : 'PENALTI +1'}
            subtitle={isFb ? 'SONUNA KADAR 💛💙' : 'MASA BAŞI MODU'}
            accent={isFb ? '#3b82f6' : '#facc15'}
          />
          <CameraDrone3D center={[-1.8, 5.8, -3.5]} orbitRadius={2.4} orbitSpeed={0.055} />
          <CameraDrone3D center={[2.0, 6.2, -4.2]} orbitRadius={2.5} orbitSpeed={-0.05} />
          {[-4.2, -1.4, 1.4, 4.2].map((bx, i) => (
            <mesh key={i} position={[bx, 6.0, -7.5]} rotation={[0.25, 0, (i - 1.5) * 0.14]}>
              <coneGeometry args={[2.1, 13.5, 16, 1, true]} />
              <meshBasicMaterial
                color={
                  isFb
                    ? i % 2 === 0
                      ? '#facc15'
                      : '#2563eb'
                    : i % 2 === 0
                      ? '#ef4444'
                      : '#facc15'
                }
                transparent
                opacity={0.16}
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

export const BuKasabadaGalatasaray: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const speechActive = isSpeechActive(frame);
  const inSilenceGap = frame >= T.silenceStartFrame && frame < T.stadiumDropFrame;

  const bgmVolume = inSilenceGap ? 0 : speechActive ? 0.12 : 0.24;

  const activeHuss = T.hussHits.find((h) => frame >= h.frame && frame < h.frame + h.duration);
  const fadeBlack =
    frame >= T.fadeOutStartFrame
      ? interpolate(frame, [T.fadeOutStartFrame, GS_TOWN_DURATION - 2], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  const hussBoomFrame = T.hussHits[1].frame;
  const allImpactFrames = useMemo(
    () => [
      S.s1GsSquareHook.start,
      T.benHaricZoomFrame,
      T.s2VarDropFrame,
      T.s3RedCardFrame,
      T.s4ScoreFlipFrame,
      T.s5YapiHologramFrame,
      T.s8ArdaSpinFrame,
      T.s10FbExplosionFrame,
      ...T.hussHits.map((h) => h.frame),
    ],
    [],
  );

  const boomFlashOpacity =
    (frame >= S.s1GsSquareHook.start && frame <= S.s1GsSquareHook.start + 3) ||
    (frame >= T.benHaricZoomFrame && frame <= T.benHaricZoomFrame + 2) ||
    (frame >= hussBoomFrame && frame <= hussBoomFrame + 3) ||
    (frame >= T.s10FbExplosionFrame && frame <= T.s10FbExplosionFrame + 5)
      ? interpolate(
          frame >= T.s10FbExplosionFrame
            ? frame - T.s10FbExplosionFrame
            : frame >= hussBoomFrame
              ? frame - hussBoomFrame
              : frame >= T.benHaricZoomFrame
                ? frame - T.benHaricZoomFrame
                : frame - S.s1GsSquareHook.start,
          [0, 4],
          [0.82, 0],
          {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
        )
      : 0;

  const penaltyCounter = Math.round(
    interpolate(
      Easing.out(Easing.cubic)(
        Math.min(1, Math.max(0, (frame - S.s1GsSquareHook.start) / (T.benHaricZoomFrame - S.s1GsSquareHook.start - 10))),
      ),
      [0, 1],
      [100, 9999],
    ),
  );

  const cameraShots: CinemaShotCue[] = useMemo(
    () => [
      // Scene 0: Backing shot behind Polaroid card
      {
        id: 's0_baba_bg',
        preset: 'modernFraming',
        startFrame: S.s0BabaPhoto.start,
        endFrame: S.s0BabaPhoto.end,
        target: [0, 3.0, 0],
        autoFrameSubjectHeight: 5.5,
      },
      // Scene 1: Sarı-Kırmızı town mass-diving behind our Sarı-Lacivert Mascot!
      {
        id: 's1_gs_chaos',
        preset: 'dollyZoom',
        startFrame: S.s1GsSquareHook.start,
        endFrame: T.benHaricZoomFrame,
        target: [0, 2.6, -0.8],
        frameTargets: [
          {pos: [-3.0, 2.4, -2.5], width: 2.4, height: 5.4},
          {pos: [3.0, 2.4, -2.5], width: 2.4, height: 5.4},
          {pos: [0, 2.7, 0.8], width: 2.4, height: 5.4},
        ],
        distanceScale: 1.06,
      },
      // Clean "BEN HARİÇ." Face Punch-Zoom (zero hair/glasses crop!)
      {
        id: 's1_ben_haric',
        preset: 'modernFraming',
        startFrame: T.benHaricZoomFrame,
        endFrame: S.s1GsSquareHook.end,
        target: [0, 3.65, 0.15],
        autoFrameSubjectHeight: 3.1,
        distanceScale: 1.08,
      },
      // Scene 2: Berk Leaf Dive + Giant VAR Screen
      {
        id: 's2_berk_leaf',
        preset: 'modernFraming',
        startFrame: S.s2BerkLeafDive.start,
        endFrame: S.s2BerkLeafDive.end,
        target: [0, 3.0, 0],
        frameTargets: [
          {pos: [-1.4, 2.6, 0.2], width: 2.6, height: 5.4},
          {pos: [1.4, 3.6, -1.2], width: 3.4, height: 5.2},
        ],
        distanceScale: 1.08,
      },
      // Scene 3: Gül Teyze Tomato Dive + Referee Bowtie Pigeon Red Card
      {
        id: 's3_gul_tomato',
        preset: 'modernFraming',
        startFrame: S.s3GulTomatoRedCard.start,
        endFrame: S.s3GulTomatoRedCard.end,
        target: [0, 2.4, 0.2],
        frameTargets: [
          {pos: [-1.8, 2.0, 0.3], width: 2.6, height: 4.4},
          {pos: [1.5, 2.2, 0.4], width: 2.4, height: 4.8},
        ],
        distanceScale: 1.06,
      },
      // Scene 4: Muhtar Remzi Desk Stamp + 99-0 Scoreboard
      {
        id: 's4_muhtar_desk',
        preset: 'modernFraming',
        startFrame: S.s4MuhtarDesk99.start,
        endFrame: S.s4MuhtarDesk99.end,
        target: [0, 3.1, -0.5],
        frameTargets: [
          {pos: [0, 2.5, 0.4], width: 3.6, height: 5.0},
          {pos: [0, 5.2, -2.5], width: 4.8, height: 3.2},
        ],
        distanceScale: 1.08,
      },
      // Scene 5: ICONIC "ALİ KOÇ YUKARI BAKIYOR / YAPI?!" Low-Angle Hero Shot!
      {
        id: 's5_lookup_yapi',
        preset: 'lowAngleHero',
        startFrame: S.s5LookUpYapiMeme.start,
        endFrame: S.s5LookUpYapiMeme.end,
        target: [0, 4.1, -0.4],
        frameTargets: [
          {pos: [0, 2.8, 0.6], width: 2.6, height: 5.4},
          {pos: [0, 6.4, -2.6], width: 4.8, height: 2.8},
        ],
        distanceScale: 1.04,
      },
      // Scene 6: Arda & GS Town Mocking "14 YILDIR KUPA YOK!"
      {
        id: 's6_arda_mock_14',
        preset: 'modernFraming',
        startFrame: S.s6ArdaMock14Years.start,
        endFrame: S.s6ArdaMock14Years.end,
        target: [0, 2.9, 0],
        frameTargets: [
          {pos: [-2.1, 2.7, 0.4], width: 2.2, height: 5.4},
          {pos: [2.2, 2.7, -0.3], width: 2.6, height: 5.4},
          {pos: [0, 5.2, -1.6], width: 4.4, height: 1.8},
        ],
        distanceScale: 1.06,
      },
      // Scene 7: Mascot Beating Sarı-Lacivert Chest ("ASLA! BABA MİRASI!")
      {
        id: 's7_cubuklu_pride',
        preset: 'modernFraming',
        startFrame: S.s7MascotCubukluPride.start,
        endFrame: S.s7MascotCubukluPride.end,
        target: [0, 3.2, 0.2],
        autoFrameSubjectHeight: 3.8,
        distanceScale: 1.04,
      },
      // Scene 8: Arda Triple-Dive Tornado Launch to Orbit
      {
        id: 's8_arda_orbit',
        preset: 'dutchAngleTension',
        startFrame: S.s8ArdaTripleDiveOrbit.start,
        endFrame: S.s8ArdaTripleDiveOrbit.end,
        target: [0, 3.2, 0],
        autoFrameSubjectHeight: 6.4,
      },
      // Scene 9: Pebble Trip & Balance Recovery -> 0.45s Silence
      {
        id: 's9_pebble_trip',
        preset: 'modernFraming',
        startFrame: S.s9PebbleTripSilence.start,
        endFrame: S.s9PebbleTripSilence.end,
        target: [0, 2.7, 0.2],
        autoFrameSubjectHeight: 5.0,
      },
      // Scene 10: Reject Fake Desk Trophy -> Sarı-Lacivert Fenerbahçe Glory Explosion!
      {
        id: 's10_fb_glory',
        preset: 'modernFraming',
        startFrame: S.s10RejectTrophyFbGlory.start,
        endFrame: S.s10RejectTrophyFbGlory.end,
        target: [0, 2.8, 0.1],
        frameTargets: [
          {pos: [-1.6, 2.8, 0.3], width: 2.4, height: 5.4},
          {pos: [1.8, 2.0, 0.3], width: 2.4, height: 4.2},
        ],
        distanceScale: 1.06,
      },
      // Scene 11: Iconic Look-Up -> Deadpan Wink Close-Up!
      {
        id: 's11_wink_end',
        preset: 'modernFraming',
        startFrame: S.s11LookUpWinkEnd.start,
        endFrame: S.s11LookUpWinkEnd.end,
        target: [0, 3.65, 0.2],
        autoFrameSubjectHeight: 3.1,
        distanceScale: 1.06,
      },
    ],
    [],
  );

  const inS0 = frame >= S.s0BabaPhoto.start && frame < S.s0BabaPhoto.end;
  const inS1 = frame >= S.s1GsSquareHook.start && frame < S.s1GsSquareHook.end;
  const inS2 = frame >= S.s2BerkLeafDive.start && frame < S.s2BerkLeafDive.end;
  const inS3 = frame >= S.s3GulTomatoRedCard.start && frame < S.s3GulTomatoRedCard.end;
  const inS4 = frame >= S.s4MuhtarDesk99.start && frame < S.s4MuhtarDesk99.end;
  const inS5 = frame >= S.s5LookUpYapiMeme.start && frame < S.s5LookUpYapiMeme.end;
  const inS6 = frame >= S.s6ArdaMock14Years.start && frame < S.s6ArdaMock14Years.end;
  const inS7 = frame >= S.s7MascotCubukluPride.start && frame < S.s7MascotCubukluPride.end;
  const inS8 = frame >= S.s8ArdaTripleDiveOrbit.start && frame < S.s8ArdaTripleDiveOrbit.end;
  const inS9 = frame >= S.s9PebbleTripSilence.start && frame < S.s9PebbleTripSilence.end;
  const inS10 = frame >= S.s10RejectTrophyFbGlory.start && frame < S.s10RejectTrophyFbGlory.end;
  const inS11 = frame >= S.s11LookUpWinkEnd.start;

  const inBenHaricBeat = inS1 && frame >= T.benHaricZoomFrame;
  const isWinking = inS11 && frame >= T.winkFrame && frame < T.winkFrame + 28;
  const inFbGlory = (inS10 && frame >= T.s10FbExplosionFrame) || inS11;

  const cinemaMood: 'goldenDay' | 'dreamySunset' | 'neonPhonkNight' =
    inS5 || inS7
      ? 'dreamySunset'
      : inS0 || inS1 || inS8 || inFbGlory
        ? 'neonPhonkNight'
        : 'goldenDay';

  // Scene 0 Polaroid smooth zoom-in
  const photoScale = interpolate(frame, [0, S.s0BabaPhoto.end], [0.93, 1.03], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Scene 5 YAPI hologram smooth fade-in
  const yapiProgress = inS5
    ? interpolate(frame, [T.s5YapiHologramFrame, T.s5YapiHologramFrame + 22], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#020617'}}>
      {/* Clean Classic Channel BGM (ducked cleanly under VO, silent during 0.45s dramatic gap!) */}
      <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVolume} />

      {/* Zero-Drift Turkish VO Clips (Deep Epic Voice + Fast Viral Narrator + Arda Mockery) */}
      {GS_TOWN_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame + 2}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Scene 0 -> Scene 1 Epic Boom Transition */}
      <Sequence from={S.s1GsSquareHook.start} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.82} />
      </Sequence>

      {/* "Ben hariç." Vine Boom */}
      <Sequence from={T.benHaricZoomFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.86} />
      </Sequence>

      {/* Scene 2: Berk Leaf Flop Bonk + Referee Whistle + VAR Chime */}
      <Sequence from={T.s2LeafHitFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.s2VarDropFrame} durationInFrames={36}>
        <Audio src={staticFile('audio/gs_town/sfx_whistle.wav')} volume={0.85} />
      </Sequence>

      {/* Scene 3: Gül Teyze Tomato Flop + Referee Pigeon Whistle */}
      <Sequence from={T.s3TomatoHitFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.76} />
      </Sequence>
      <Sequence from={T.s3RedCardFrame} durationInFrames={36}>
        <Audio src={staticFile('audio/gs_town/sfx_whistle.wav')} volume={0.88} />
      </Sequence>

      {/* Scene 4: Muhtar Desk Stamps + 99-0 Score Flip Chime */}
      {[S.s4MuhtarDesk99.start + 35, S.s4MuhtarDesk99.start + 68, T.s4ScoreFlipFrame].map((sf, idx) => (
        <Sequence key={`stamp_${idx}`} from={sf} durationInFrames={22}>
          <Audio src={staticFile('audio/gs_town/sfx_stamp.wav')} volume={0.85} />
        </Sequence>
      ))}
      <Sequence from={T.s4ScoreFlipFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.chaChing.src)} volume={0.78} />
      </Sequence>

      {/* Scene 5: Ali Koç "YAPI?!" Sky Hologram Vine Boom */}
      <Sequence from={T.s5YapiHologramFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.88} />
      </Sequence>

      {/* Scene 7: Mascot Çubuklu Pride Aura Chime */}
      <Sequence from={S.s7MascotCubukluPride.start + 12} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.68} />
      </Sequence>

      {/* Scene 8: Arda Triple-Dive Orbit Launch */}
      <Sequence from={T.s8ArdaSpinFrame} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.85} />
      </Sequence>

      {/* Scene 9: Pebble Trip Record Scratch */}
      <Sequence from={T.recordScratchFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.88} />
      </Sequence>

      {/* Scene 10: Stadium Whistle -> Swat Trophy Bonk -> Sarı-Lacivert Glory Explosion! */}
      <Sequence from={T.stadiumDropFrame} durationInFrames={36}>
        <Audio src={staticFile('audio/gs_town/sfx_whistle.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={T.s10PushTrophyFrame} durationInFrames={28}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.s10FbExplosionFrame} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.92} />
      </Sequence>

      {/* Scene 11: Crisp Deadpan Wink Ding */}
      <Sequence from={T.winkFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.85} />
      </Sequence>

      {/* 3 Clean HUSS! Hits */}
      {T.hussHits.map((h, i) => (
        <Sequence key={`huss_${i}`} from={h.frame} durationInFrames={h.duration + 6}>
          <Audio src={staticFile(h.file)} volume={0.92} />
          {h.hasBoom && <Audio src={staticFile(SFX_FILES.vineBoom.src)} volume={0.9} />}
        </Sequence>
      ))}

      {/* Main Engine V13 Artistic Cinema 3D Stage */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 42, near: 0.03, far: 2500, position: [0, 3.2, 11.2]}}
      >
        <CinemaCameraRig shots={cameraShots} impactFrames={allImpactFrames} />

        {/* SCENE 0: Backing stage while Baba-Oğul Polaroid Photo Card plays */}
        {inS0 && <FootballTownStageV13 mood="neonPhonkNight" lightingPreset="neonPhonkNight" stadiumMode="fb" />}

        {/* SCENE 1: Sarı-Kırmızı Town Mass-Diving on 1 Leaf -> Our Sarı-Lacivert Mascot ("Ben hariç.") */}
        {inS1 && (
          <>
            <FootballTownStageV13 mood="neonPhonkNight" lightingPreset="neonPhonkNight" stadiumMode="gs" />
            <GroundedShadow
              position={[
                0,
                0,
                frame < T.benHaricZoomFrame
                  ? interpolate(frame, [S.s1GsSquareHook.start, T.benHaricZoomFrame], [1.5, 0])
                  : 0,
              ]}
            />
            <ModernRobloxCharacter
              {...MASCOT_FB_PROPS}
              position={[
                0,
                0,
                frame < T.benHaricZoomFrame
                  ? interpolate(frame, [S.s1GsSquareHook.start, T.benHaricZoomFrame], [1.5, 0])
                  : 0,
              ]}
              pose={frame < T.benHaricZoomFrame ? 'walk' : 'smugFold'}
              mood="deadpan"
              mouthOpen={getMouthOpen(frame, 'narrator')}
              boneProps={{chestFront: <FbCubukluFront3D />}}
            />

            {/* Floating single green leaf that triggers mass flopping! */}
            <mesh
              position={[
                Math.sin((frame - S.s1GsSquareHook.start) * 0.1) * 1.4,
                Math.max(0.4, 5.2 - (frame - S.s1GsSquareHook.start) * 0.06),
                -2.0,
              ]}
              rotation={[frame * 0.1, frame * 0.08, 0.4]}
            >
              <boxGeometry args={[0.45, 0.06, 0.26]} />
              <meshStandardMaterial color="#4ade80" emissive="#22c55e" emissiveIntensity={0.4} />
            </mesh>

            {/* 4 Sarı-Kırmızı Townspeople Dramatically Flopping on Ground! */}
            {(
              [
                [GS_BERK_PROPS, -2.5, -2.2, 0.25, '10', 0],
                [GS_GUL_TEYZE_PROPS, 2.5, -2.2, -0.25, '99', 8],
                [GS_FAN_A, -3.5, -4.4, 0.2, '7', 14],
                [GS_FAN_B, 3.5, -4.4, -0.2, '9', 20],
              ] as const
            ).map(([props, x, z, ry, num, delay], idx) => {
              const flopStart = S.s1GsSquareHook.start + 18 + delay;
              const isFlopping = frame >= flopStart;
              const dive = getDiveRootTransform(frame, flopStart);
              return (
                <React.Fragment key={idx}>
                  <GroundedShadow position={[x, 0, z + dive.zOffset]} />
                  <group position={[x, dive.yOffset, z + dive.zOffset]} rotation={[0, ry, 0]}>
                    <ModernRobloxCharacter
                      {...props}
                      position={[0, 0, 0]}
                      rotation={[dive.rotX, 0, dive.rotZ]}
                      pose={isFlopping ? 'footballDiveFlop' : 'walk'}
                      phaseOffset={isFlopping ? -flopStart / 60 : idx * 0.3}
                      mood={isFlopping ? 'shocked' : 'happy'}
                      boneProps={{chestFront: <GsParcaliFront3D number={num} />}}
                    />
                  </group>
                  {isFlopping && (
                    <GoldenTrophy3D
                      position={[
                        x * 0.85,
                        Math.max(0.05, 5.5 - (frame - flopStart) * 0.24),
                        z + 0.9,
                      ]}
                      scale={0.75}
                    />
                  )}
                </React.Fragment>
              );
            })}
            <StadiumConfetti3D frame={frame} origin={[0, 0, -2.0]} palette={['#ef4444', '#facc15', '#ffffff']} count={22} />
          </>
        )}

        {/* SCENE 2: Komşu Berk Hit by 1 Leaf -> 10m Dive -> VAR Penalty + Golden Trophy! */}
        {inS2 && (
          <>
            <FootballTownStageV13 mood="goldenDay" lightingPreset="goldenDay" />
            {/* Falling Green Leaf touching Berk's shoulder at s2LeafHitFrame */}
            <mesh
              position={[
                interpolate(frame, [S.s2BerkLeafDive.start, T.s2LeafHitFrame], [-3.2, -1.0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
                interpolate(frame, [S.s2BerkLeafDive.start, T.s2LeafHitFrame], [4.6, 2.8], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }) + Math.sin(frame * 0.16) * 0.2,
                0.4,
              ]}
              rotation={[frame * 0.12, frame * 0.08, 0.3]}
            >
              <boxGeometry args={[0.55, 0.08, 0.32]} />
              <meshStandardMaterial color="#4ade80" emissive="#16a34a" emissiveIntensity={0.35} />
            </mesh>

            {/* Berk in Sarı-Kırmızı Parçalı diving dramatically! */}
            {(() => {
              const berkX =
                frame >= T.s2LeafHitFrame
                  ? interpolate(frame, [T.s2LeafHitFrame, T.s2LeafHitFrame + 45], [-1.3, -0.4], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    })
                  : -1.3;
              const dive = getDiveRootTransform(frame, T.s2LeafHitFrame);
              return (
                <>
                  <GroundedShadow position={[berkX, 0, 0.2 + dive.zOffset]} />
                  <group position={[berkX, dive.yOffset, 0.2 + dive.zOffset]} rotation={[0, 0.25, 0]}>
                    <ModernRobloxCharacter
                      {...GS_BERK_PROPS}
                      position={[0, 0, 0]}
                      rotation={[dive.rotX, 0, dive.rotZ]}
                      pose={frame >= T.s2LeafHitFrame ? 'footballDiveFlop' : 'walk'}
                      phaseOffset={frame >= T.s2LeafHitFrame ? -T.s2LeafHitFrame / 60 : 0}
                      mood={frame >= T.s2LeafHitFrame ? 'shocked' : 'happy'}
                      boneProps={{chestFront: <GsParcaliFront3D number="10" />}}
                    />
                  </group>
                </>
              );
            })()}

            {/* Giant VAR Screen & Trophy Slam Down! */}
            {frame >= T.s2VarDropFrame && (
              <>
                <VarScreen3D
                  title="NET PENALTI!"
                  subtitle="YAPRAK ÇARPTI + KUPA"
                  accentColor="#dc2626"
                  position={[
                    1.1,
                    interpolate(frame, [T.s2VarDropFrame, T.s2VarDropFrame + 16], [8.5, 4.4], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    }),
                    -1.4,
                  ]}
                  scale={0.92}
                />
                <GoldenTrophy3D
                  position={[
                    1.7,
                    interpolate(frame, [T.s2VarDropFrame, T.s2VarDropFrame + 20], [7.2, 0.05], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    }),
                    0.5,
                  ]}
                  scale={1.15}
                />
              </>
            )}
          </>
        )}

        {/* SCENE 3: Gül Teyze Market Tomato Dive -> Referee Bowtie Pigeon Red Cards the Tomato! */}
        {inS3 && (
          <>
            <FootballTownStageV13 mood="goldenDay" lightingPreset="goldenDay" />
            {/* Market Stall */}
            <group position={[-2.1, 0, -0.5]}>
              <mesh position={[0, 0.85, 0]} castShadow>
                <boxGeometry args={[2.3, 1.7, 1.3]} />
                <meshStandardMaterial color="#b45309" roughness={0.7} />
              </mesh>
              <mesh position={[-0.4, 1.9, 0.2]}>
                <sphereGeometry args={[0.24, 12, 12]} />
                <meshStandardMaterial color="#ef4444" />
              </mesh>
            </group>
            {/* Rogue Tomato rolling gently into Gül Teyze's slipper! */}
            <mesh
              position={[
                interpolate(frame, [S.s3GulTomatoRedCard.start, T.s3TomatoHitFrame], [-1.3, 0.65], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
                0.24,
                0.65,
              ]}
              castShadow
            >
              <sphereGeometry args={[0.24, 12, 12]} />
              <meshStandardMaterial color="#ef4444" roughness={0.3} />
            </mesh>
            {/* Gül Teyze in Sarı-Kırmızı diving dramatically! */}
            {(() => {
              const dive = getDiveRootTransform(frame, T.s3TomatoHitFrame);
              return (
                <>
                  <GroundedShadow position={[1.4, 0, 0.3 + dive.zOffset]} />
                  <group position={[1.4, dive.yOffset, 0.3 + dive.zOffset]} rotation={[0, -0.35, 0]}>
                    <ModernRobloxCharacter
                      {...GS_GUL_TEYZE_PROPS}
                      position={[0, 0, 0]}
                      rotation={[dive.rotX, 0, dive.rotZ]}
                      pose={frame >= T.s3TomatoHitFrame ? 'footballDiveFlop' : 'idle'}
                      phaseOffset={frame >= T.s3TomatoHitFrame ? -T.s3TomatoHitFrame / 60 : 0}
                      mood={frame >= T.s3TomatoHitFrame ? 'shocked' : 'happy'}
                      boneProps={{chestFront: <GsParcaliFront3D number="99" />}}
                    />
                  </group>
                </>
              );
            })()}
            {/* Referee Bowtie Pigeon Flashing Giant RED CARD at the Tomato! */}
            <GroundedShadow position={[-0.35, 0, 0.5]} radius={0.85} />
            <RefereePigeon3D
              position={[-0.35, 0, 0.5]}
              rotation={[0, 0.25, 0]}
              scale={1.25}
              frame={frame}
              showRedCard={frame >= T.s3RedCardFrame}
            />
            {frame >= T.s3RedCardFrame && (
              <>
                <GoldenTrophy3D position={[2.2, 0.05, 1.1]} scale={1.0} />
                <TurkishSignBoard3D
                  text="DOMATESE KIRMIZI KART!"
                  bgColor="#dc2626"
                  textColor="#fde047"
                  borderColor="#fde047"
                  position={[0, 4.9, -1.2]}
                  width={4.4}
                />
              </>
            )}
          </>
        )}

        {/* SCENE 4: Muhtar Remzi Desk-Stamping Championship -> Scoreboard 0-0 to 99-0! */}
        {inS4 && (
          <>
            <FootballTownStageV13 mood="goldenDay" lightingPreset="goldenDay" />
            {/* Desk "MASA BAŞI VAR" */}
            <group position={[0, 0, 1.1]}>
              <mesh position={[0, 1.1, 0]} castShadow>
                <boxGeometry args={[3.6, 0.22, 1.5]} />
                <meshStandardMaterial color="#78350f" roughness={0.55} />
              </mesh>
              <mesh position={[0, 0.55, 0.1]} castShadow>
                <boxGeometry args={[3.3, 1.1, 1.1]} />
                <meshStandardMaterial color="#451a03" />
              </mesh>
              {/* Stack of Official Papers & Red Stamp */}
              <mesh position={[-0.5, 1.28, 0]}>
                <boxGeometry args={[0.9, 0.14, 0.7]} />
                <meshStandardMaterial color="#f8fafc" />
              </mesh>
              <GoldenTrophy3D position={[1.15, 1.22, 0]} scale={0.75} />
            </group>
            <GroundedShadow position={[0, 0, 0.1]} />
            <ModernRobloxCharacter
              {...GS_MUHTAR_PROPS}
              position={[0, 0, 0.1]}
              pose="deskStampChampion"
              mood="smug"
              boneProps={{chestFront: <GsParcaliFront3D number="1" />}}
            />
            <Scoreboard3D
              scoreText={frame >= T.s4ScoreFlipFrame ? '99 - 0' : '0 - 0'}
              position={[0, 5.2, -2.5]}
            />
            {frame >= T.s4ScoreFlipFrame && (
              <StadiumConfetti3D frame={frame} origin={[0, 0, -0.5]} palette={['#ef4444', '#facc15', '#ffffff']} count={22} />
            )}
          </>
        )}

        {/* SCENE 5: ICONIC "ALİ KOÇ YUKARI BAKIYOR / YAPI?!" MEME SCENE! */}
        {inS5 && (
          <>
            <FootballTownStageV13 mood="dreamySunset" lightingPreset="dreamySunset" />
            <GroundedShadow position={[0, 0, 0.6]} />
            <ModernRobloxCharacter
              {...MASCOT_FB_PROPS}
              position={[0, 0, 0.6]}
              pose="lookUpYapiMeme"
              phaseOffset={-S.s5LookUpYapiMeme.start / 60}
              mood="deadpan"
              mouthOpen={getMouthOpen(frame, 'mascot')}
              boneProps={{chestFront: <FbCubukluFront3D />}}
            />
            {/* Giant Mysterious "YAPI?!" Hologram Appearing in the Sky! */}
            <SkyYapiHologram3D
              position={[0, 6.4, -2.6]}
              frame={frame}
              visibleProgress={yapiProgress}
            />
          </>
        )}

        {/* SCENE 6: "14 YILDIR ŞAMPİYON OLAMIYORSUNUZ!" Mockery by Arda & GS Town */}
        {inS6 && (
          <>
            <FootballTownStageV13 mood="goldenDay" lightingPreset="goldenDay" />
            <TurkishSignBoard3D
              text="14 YILDIR KUPA YOK 😂"
              bgColor="#dc2626"
              textColor="#fde047"
              borderColor="#fde047"
              position={[0, 5.3, -1.6]}
              width={4.6}
            />
            {/* Our Unshakeable Fenerbahçe Mascot on Left */}
            <GroundedShadow position={[-1.8, 0, 0.4]} />
            <ModernRobloxCharacter
              {...MASCOT_FB_PROPS}
              position={[-1.8, 0, 0.4]}
              rotation={[0, 0.38, 0]}
              pose="smugFold"
              mood="deadpan"
              boneProps={{chestFront: <FbCubukluFront3D />}}
            />
            {/* Arda & GS Friends Laughing & Pointing on Right */}
            <GroundedShadow position={[1.4, 0, 0.4]} />
            <ModernRobloxCharacter
              {...GS_ARDA_PROPS}
              position={[1.4, 0, 0.4]}
              rotation={[0, -0.38, 0]}
              pose="laughPoint"
              mood="smug"
              mouthOpen={getMouthOpen(frame, 'arda')}
              boneProps={{chestFront: <GsParcaliFront3D number="7" />}}
            />
            <GroundedShadow position={[2.8, 0, -1.1]} />
            <ModernRobloxCharacter
              {...GS_FAN_A}
              position={[2.8, 0, -1.1]}
              rotation={[0, -0.45, 0]}
              pose="laughPoint"
              phaseOffset={0.4}
              mood="happy"
              boneProps={{chestFront: <GsParcaliFront3D number="9" />}}
            />
          </>
        )}

        {/* SCENE 7: Mascot Beating Sarı-Lacivert Chest ("ASLA! BU ÇUBUKLU BABA MİRASI!") */}
        {inS7 && (
          <>
            <FootballTownStageV13 mood="dreamySunset" lightingPreset="dreamySunset" />
            {/* Warm Golden-Navy Pride Spotlight */}
            <mesh position={[0, 5.5, 0.2]}>
              <coneGeometry args={[2.5, 11.5, 20, 1, true]} />
              <meshBasicMaterial
                color="#facc15"
                transparent
                opacity={0.18}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            <GroundedShadow position={[0, 0, 0.2]} />
            <ModernRobloxCharacter
              {...MASCOT_FB_PROPS}
              position={[0, 0, 0.2]}
              pose="chestPound"
              mood="sigmaMewing"
              mouthOpen={getMouthOpen(frame, 'mascot')}
              boneProps={{chestFront: <FbCubukluFront3D />}}
            />
          </>
        )}

        {/* SCENE 8: Arda's Triple-Dive Puddle Disaster -> Self Red Card -> Orbit Launch! */}
        {inS8 && (
          <>
            <FootballTownStageV13 mood="neonPhonkNight" lightingPreset="neonPhonkNight" stadiumMode="gs" />
            {/* Tiny Blue Puddle on Road */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
              <circleGeometry args={[1.35, 24]} />
              <meshStandardMaterial color="#38bdf8" roughness={0.15} metalness={0.4} />
            </mesh>
            <group
              position={[
                0,
                frame >= T.s8ArdaSpinFrame
                  ? interpolate(frame, [T.s8ArdaSpinFrame, S.s8ArdaTripleDiveOrbit.end], [0, 15], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    })
                  : 0,
                0,
              ]}
              rotation={[0, frame >= T.s8ArdaSpinFrame ? (frame - T.s8ArdaSpinFrame) * 0.6 : 0, 0]}
            >
              <ModernRobloxCharacter
                {...GS_ARDA_PROPS}
                position={[0, 0, 0]}
                pose={frame >= T.s8ArdaSpinFrame ? 'victorySpin' : 'footballDiveFlop'}
                phaseOffset={frame < T.s8ArdaSpinFrame ? -S.s8ArdaTripleDiveOrbit.start / 60 : 0}
                mood="shocked"
                boneProps={{chestFront: <GsParcaliFront3D number="7" />}}
              />
              {frame >= T.s8ArdaSpinFrame && (
                <mesh position={[0, 2.2, 0]}>
                  <coneGeometry args={[2.1, 4.6, 16, 1, true]} />
                  <meshBasicMaterial
                    color="#ef4444"
                    transparent
                    opacity={0.45}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                  />
                </mesh>
              )}
            </group>
            <VarScreen3D
              title={frame >= T.s8ArdaSpinFrame ? 'KENDİNE KIRMIZI!' : 'ÜÇLÜ TAKLA'}
              subtitle={frame >= T.s8ArdaSpinFrame ? 'YÖRÜNGEYE YOLANDI' : 'PENALTI DENEMESİ'}
              accentColor="#dc2626"
              position={[0, 5.4, -1.6]}
              scale={0.95}
            />
          </>
        )}

        {/* SCENE 9: Mascot Trips Slightly on Tiny Pebble -> Stays Standing! -> 0.45s Dead Silence */}
        {inS9 && (
          <>
            <FootballTownStageV13 mood="goldenDay" lightingPreset="goldenDay" />
            {/* Tiny Grey Pebble on Sidewalk */}
            <mesh position={[0.45, 0.12, 0.7]} castShadow>
              <dodecahedronGeometry args={[0.18, 0]} />
              <meshStandardMaterial color="#64748b" roughness={0.85} />
            </mesh>
            <GroundedShadow position={[0, 0, 0.2]} />
            <ModernRobloxCharacter
              {...MASCOT_FB_PROPS}
              position={[0, 0, 0.2]}
              pose={frame >= T.s9TripFrame ? 'footStubHop' : 'walk'}
              mood={frame >= T.s9TripFrame ? 'shocked' : 'deadpan'}
              mouthOpen={getMouthOpen(frame, 'narrator')}
              boneProps={{chestFront: <FbCubukluFront3D />}}
            />
          </>
        )}

        {/* SCENE 10: Referee Pigeon Offers Fake Desk Trophy -> Mascot Swats It Away -> SARI-LACİVERT GLORY! */}
        {inS10 && (
          <>
            <FootballTownStageV13
              mood={inFbGlory ? 'neonPhonkNight' : 'goldenDay'}
              lightingPreset={inFbGlory ? 'neonPhonkNight' : 'goldenDay'}
              stadiumMode={inFbGlory ? 'fb' : 'none'}
            />
            <GroundedShadow position={[-1.1, 0, 0.3]} />
            <ModernRobloxCharacter
              {...MASCOT_FB_PROPS}
              position={[-1.1, 0, 0.3]}
              rotation={[0, inFbGlory ? 0.08 : 0.32, 0]}
              pose={
                frame >= T.s10FbExplosionFrame
                  ? 'chestPound'
                  : frame >= T.s10PushTrophyFrame
                    ? 'pushAwayTrophy'
                    : 'smugFold'
              }
              phaseOffset={frame >= T.s10PushTrophyFrame && frame < T.s10FbExplosionFrame ? -T.s10PushTrophyFrame / 60 : 0}
              mood={inFbGlory ? 'sigmaMewing' : 'deadpan'}
              mouthOpen={getMouthOpen(frame, 'mascot')}
              boneProps={{chestFront: <FbCubukluFront3D />}}
            />

            {/* Referee Pigeon sprinting in with a Fake Trophy, then trophy gets swatted flying! */}
            <GroundedShadow position={[1.45, 0, 0.3]} radius={0.85} />
            <RefereePigeon3D
              position={[1.45, 0, 0.3]}
              rotation={[0, -0.45, 0]}
              scale={1.2}
              frame={frame}
              holdingTrophy={frame < T.s10PushTrophyFrame}
            />
            {frame >= T.s10PushTrophyFrame && (
              <GoldenTrophy3D
                position={[
                  interpolate(frame, [T.s10PushTrophyFrame, T.s10PushTrophyFrame + 32], [1.1, 8.5], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  }),
                  interpolate(frame, [T.s10PushTrophyFrame, T.s10PushTrophyFrame + 32], [1.1, 6.2], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  }),
                  0.2,
                ]}
                rotation={[0, 0, (frame - T.s10PushTrophyFrame) * 0.25]}
                scale={0.9}
              />
            )}

            {inFbGlory && (
              <StadiumConfetti3D
                frame={frame}
                origin={[0, 0, -0.5]}
                palette={['#facc15', '#1d4ed8', '#ffffff']}
                count={32}
              />
            )}
          </>
        )}

        {/* SCENE 11: Final Iconic Look-Up -> Deadpan Wink Close-Up in Sarı-Lacivert Glory! */}
        {inS11 && (
          <>
            <FootballTownStageV13 mood="neonPhonkNight" lightingPreset="neonPhonkNight" stadiumMode="fb" />
            <GroundedShadow position={[0, 0, 0.2]} />
            <ModernRobloxCharacter
              {...MASCOT_FB_PROPS}
              position={[0, 0, 0.2]}
              pose={frame < T.winkFrame - 10 ? 'lookUpYapiMeme' : 'winkIdle'}
              phaseOffset={frame < T.winkFrame - 10 ? -S.s11LookUpWinkEnd.start / 60 : 0}
              mood={isWinking ? 'smug' : 'sigmaMewing'}
              winkRightEye={isWinking}
              boneProps={{chestFront: <FbCubukluFront3D />}}
            />
            <StadiumConfetti3D
              frame={frame}
              origin={[0, 0, -0.4]}
              palette={['#facc15', '#1d4ed8', '#ffffff']}
              count={26}
            />
          </>
        )}
      </ThreeCanvas>

      <CinemaLookOverlayV13 mood={cinemaMood} />

      {/* SCENE 0: Warm Nostalgic "Babamla Fenerbahçeli Fotoğrafımız" Polaroid Card! */}
      {inS0 && <BabaFenerPhotoOverlay scale={photoScale} opacity={1} />}

      {/* SCENE 1: Killer Hook HUD Counter -> "Ben hariç." */}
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
                  : spring({frame: frame - S.s1GsSquareHook.start, fps, config: {damping: 12, stiffness: 160}})
              })`,
              backgroundColor: inBenHaricBeat ? 'rgba(30, 58, 138, 0.96)' : 'rgba(153, 27, 27, 0.94)',
              border: `4px solid ${inBenHaricBeat ? '#facc15' : '#fde047'}`,
              borderRadius: 20,
              padding: '14px 28px',
              color: '#ffffff',
              fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
              fontSize: inBenHaricBeat ? 34 : 32,
              fontWeight: 900,
              boxShadow: inBenHaricBeat
                ? '0 0 36px rgba(250, 204, 21, 0.7)'
                : '0 0 28px rgba(239, 68, 68, 0.6)',
              whiteSpace: 'nowrap',
              zIndex: 45,
            }}
          >
            {inBenHaricBeat ? (
              <>
                💛💙 BENİM MOD: <span style={{color: '#fde047'}}>%0 ŞİKE — EMEK</span>
              </>
            ) : (
              <>
                🟡🔴 PENALTI SAYACI: <span style={{color: '#fde047'}}>{penaltyCounter}+</span>
              </>
            )}
          </div>
        </>
      )}

      {/* Scene 5: Ali Koç "Yukarı Bakıyor" Meme Top Pill */}
      {inS5 && frame >= T.s5YapiHologramFrame && (
        <div
          style={{
            position: 'absolute',
            top: '10.5%',
            left: '50%',
            transform: `translateX(-50%) scale(${spring({
              frame: frame - T.s5YapiHologramFrame,
              fps,
              config: {damping: 10, stiffness: 210},
            })})`,
            backgroundColor: 'rgba(15, 23, 42, 0.94)',
            border: '4px solid #facc15',
            borderRadius: 18,
            padding: '12px 26px',
            color: '#fde047',
            fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
            fontSize: 32,
            fontWeight: 900,
            whiteSpace: 'nowrap',
            zIndex: 45,
          }}
        >
          👀 YUKARI BAKIYOR... (YAPI TESPİT EDİLDİ)
        </div>
      )}

      {/* Scene 7 & Scene 10-11: Sarı-Lacivert Fenerbahçe Pride Banner */}
      {(inS7 || inFbGlory) && (
        <div
          style={{
            position: 'absolute',
            top: '10%',
            left: '50%',
            transform: `translateX(-50%) scale(${spring({
              frame: inS7 ? frame - S.s7MascotCubukluPride.start : frame - T.s10FbExplosionFrame,
              fps,
              config: {damping: 10, stiffness: 200},
            })})`,
            backgroundColor: 'rgba(30, 58, 138, 0.95)',
            border: '4px solid #facc15',
            borderRadius: 18,
            padding: '12px 26px',
            color: '#ffffff',
            fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
            fontSize: 30,
            fontWeight: 900,
            textAlign: 'center',
            boxShadow: '0 0 36px rgba(250, 204, 21, 0.65)',
            whiteSpace: 'nowrap',
            zIndex: 45,
          }}
        >
          💛💙 <span style={{color: '#fde047'}}>SONUNA KADAR FENERBAHÇE</span> — BABA MİRASI
        </div>
      )}

      {/* HUSS! Visual Punch Popup */}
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

      {boomFlashOpacity > 0 && (
        <AbsoluteFill
          style={{backgroundColor: `rgba(255,255,255,${boomFlashOpacity})`, pointerEvents: 'none', zIndex: 58}}
        />
      )}

      <ChromaticImpactOverlay impactFrames={allImpactFrames} durationFrames={7} />

      <ViralCaptions lines={GS_TOWN_LINES} bottom="27%" maxWordsPerChunk={2} />

      {fadeBlack > 0 && (
        <AbsoluteFill style={{backgroundColor: '#000000', opacity: fadeBlack, pointerEvents: 'none', zIndex: 100}} />
      )}
    </AbsoluteFill>
  );
};
