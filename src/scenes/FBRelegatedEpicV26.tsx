import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import manifestJson from '../../public/audio/fb_relegated_epic_v26/manifest.json';
import {CinemaPipelineV24} from '../shaders/CinemaPipelineV24';
import {
  CinemaDirectorV24,
  evalTransitionOpticsV24,
  type CinemaShotV24,
} from '../camera/CinemaDirectorV24';
import {CinemaLightingV23} from '../lighting/CinemaLightingV23';
import {CinemaActorV24} from '../components/CinemaActorV24';
import {
  evalHitStopFrameV24,
  evalPoseTimelineV24,
  type PoseKeyframeV24,
} from '../animation/CinemaMotionV24';
import {
  BirinciLigMudStadiumV25,
  KadikoyRelegationStadiumV25,
  TurkishRebuildSignpost3D,
} from '../locations/KadikoyRelegationV25';
import {
  EmergencyPressPodium3D,
  KadikoyBullStreetV26,
  TransferSwapStageV26,
} from '../locations/KadikoyEpicWorldsV26';
import {
  FinancialCrashChart3D,
  MudSplashBurst3D,
  RollingSuitcase3D,
  Umbrella3D,
} from '../locations/OldTraffordRelegationV25';
import {
  ChampionSpotlight3D,
  GoldenTrophy3D,
} from '../locations/ChobaniStadiumApocalypseV24';
import {
  GoalkeeperGlove3D,
  GrassSprayBurst3D,
  RefereeWhistle3D,
  SoccerBall3D,
} from '../locations/LivingStadiumArenaV24';
import {
  AnimeImpactFrameV20,
  EnergyAuraV20,
  ParticleBurstV20,
  ShockwaveDomeV20,
} from '../vfx/CinemaVFXV20';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {ViralCaptionsV23, type CaptionLineV23} from '../vfx/ViralCaptionsV23';

interface FbEpicManifest {
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  voFile: string;
  lines: Array<{
    id: string;
    speaker: string;
    text: string;
    startFrame: number;
    endFrame: number;
    words: Array<{word: string; startFrame: number; endFrame: number}>;
    rms: number[];
  }>;
}

const MANIFEST = manifestJson as FbEpicManifest;
export const FB_RELEGATED_EPIC_V26_FPS = MANIFEST.fps;
export const FB_RELEGATED_EPIC_V26_DURATION = MANIFEST.totalFrames;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

// ==================== EXACT 6-ACT TIMINGS SYNCED TO 72.37s EPIC TURKISH PUCK MANIFEST ====================
// Act 1 [0..708]: 90+6' Çobaaani Stadyumu Küme Düşme!
const MISS_KICK_F = 330;
const WHISTLE_F = 448;
const RELEGATED_DROP_F = 515;

// Act 2 [708..1388]: Kadıköy Boğa Heykeli & Bağdat Caddesi Sessizliği + Sönen Stad Işıkları!
const KADIKOY_STREET_F = 708;

// Act 3 [1388..2180]: -100M€ Mali Kriz + Başkan Olağanüstü Kongre Basın Toplantısı!
const FINANCE_START_F = 1388;
const PRESS_CONGRESS_F = 1785;

// Act 4 [2180..2930]: LIVE 3D JERSEY-SWAP TRANSFER TRANSFORMATIONS (EXACT MILLISECOND SYNC TO CLUB NAMES!)
const TRANSFER_START_F = 2180;
const PSG_SWAP_F = 2468;     // Exact frame Puck says "Paris Saint-Germain'e"!
const CHELSEA_SHOT_F = 2590; // Exact frame Puck says "Archie Brown"!
const CHELSEA_SWAP_F = 2681; // Exact frame Puck says "Chelsea'ye"!
const INTER_SHOT_F = 2740;   // Exact frame Puck says "Milan Skriniar"!
const INTER_SWAP_F = 2864;   // Exact frame Puck says "Inter'e"!

// Act 5 [2930..3635]: 1. Lig Çamurlu Pazar Deplasmanı (Bandırma) + VIP Balkonda GS & BJK!
const BIRINCI_LIG_F = 2930;
const MUD_SLIP_F = 3190;
const RIVALS_VIP_F = 3365;

// Act 6 [3635..4342]: Destansı Kadıköy Gün Doğumu Diriliş Finali!
const REBUILD_START_F = 3635;

const IMPACT_FRAMES = [
  MISS_KICK_F,
  RELEGATED_DROP_F,
  FINANCE_START_F + 25,
  PSG_SWAP_F,
  CHELSEA_SWAP_F,
  INTER_SWAP_F,
  MUD_SLIP_F,
];

const STRIKER_POSES: PoseKeyframeV24[] = [
  {startFrame: 0, pose: 'footballDribbleLean', blendFrames: 0},
  {startFrame: 292, pose: 'footballKickWindup', blendFrames: 7},
  {startFrame: MISS_KICK_F, pose: 'footballStrikeFollow', blendFrames: 4},
  {startFrame: 415, pose: 'facepalm', blendFrames: 10},
  {startFrame: RELEGATED_DROP_F, pose: 'kneelDespair', blendFrames: 10},
];

const REF_POSES: PoseKeyframeV24[] = [
  {startFrame: 0, pose: 'idle', blendFrames: 0},
  {startFrame: WHISTLE_F - 14, pose: 'refereeWhistleBlow', blendFrames: 8},
  {startFrame: 530, pose: 'dramaticPoint', blendFrames: 10},
];

const FbEpicStage3D: React.FC = () => {
  const rawFrame = useCurrentFrame();
  const {effectiveFrame: f} = evalHitStopFrameV24(rawFrame, IMPACT_FRAMES, 3);

  const isKadikoyStreet = f >= KADIKOY_STREET_F && f < FINANCE_START_F;
  const isTransferStage = f >= TRANSFER_START_F && f < BIRINCI_LIG_F;
  const isBirinciLig = f >= BIRINCI_LIG_F && f < REBUILD_START_F;

  const stadiumMode: 'live' | 'relegated' | 'crisis' | 'rebuild' =
    f >= REBUILD_START_F
      ? 'rebuild'
      : f >= FINANCE_START_F
        ? 'crisis'
        : f >= RELEGATED_DROP_F
          ? 'relegated'
          : 'live';

  const activeTransferClub: 'psg' | 'chelsea' | 'inter' =
    f >= INTER_SHOT_F ? 'inter' : f >= CHELSEA_SHOT_F ? 'chelsea' : 'psg';
  const activeMorphed =
    activeTransferClub === 'psg'
      ? f >= PSG_SWAP_F
      : activeTransferClub === 'chelsea'
        ? f >= CHELSEA_SWAP_F
        : f >= INTER_SWAP_F;

  // ==================== 18-SHOT V6 EPIC CINEMA EDIT ====================
  const shots: CinemaShotV24[] = useMemo(
    () => [
      // ACT 1 [0..708]: 90+6' ÇOBAAANİ STADYUMU KÜME DÜŞME (5 SHOTS)
      {
        id: 's1a_chobani_wide',
        startFrame: 0,
        endFrame: 160,
        preset: 'orbitReveal',
        transitionIn: 'hardCut',
        fromPos: [-6.4, 5.2, 12.2],
        toPos: [-1.4, 4.0, 10.4],
        lookAt: [0, 2.8, -5.8],
        fovStart: 60,
        fovEnd: 56,
      },
      {
        id: 's1b_greenwood_face',
        startFrame: 160,
        endFrame: 265,
        preset: 'shotReverseA',
        transitionIn: 'whipPanRight',
        transitionFrames: 8,
        fromPos: [2.2, 3.1, -3.6],
        toPos: [1.5, 3.0, -2.9],
        lookAt: [0, 3.15, 2.1],
        fovStart: 52,
        fovEnd: 46,
      },
      {
        id: 's1c_miss_strike',
        startFrame: 265,
        endFrame: 430,
        preset: 'actionTrack',
        transitionIn: 'crashZoomOut',
        transitionFrames: 8,
        fromPos: [5.6, 4.0, 9.8],
        toPos: [4.0, 3.6, 6.0],
        lookAt: [-0.2, 2.4, -2.5],
        lookAtEnd: [0.6, 5.0, -11.5],
        fovStart: 58,
        fovEnd: 54,
      },
      {
        id: 's1d_ref_whistle',
        startFrame: 430,
        endFrame: 515,
        preset: 'macroInsert',
        transitionIn: 'whipPanLeft',
        transitionFrames: 7,
        fromPos: [-1.6, 2.9, 5.2],
        toPos: [-2.2, 2.85, 4.5],
        lookAt: [-4.8, 2.6, 1.0],
        fovStart: 48,
        fovEnd: 43,
      },
      {
        id: 's1e_kadikoy_kabus',
        startFrame: 515,
        endFrame: 708,
        preset: 'dutchTension',
        transitionIn: 'crashZoomOut',
        transitionFrames: 10,
        fromPos: [-3.4, 2.8, 6.2],
        toPos: [3.2, 4.2, 10.2],
        lookAt: [0, 5.4, -14.0],
        fovStart: 56,
        fovEnd: 62,
        roll: -0.055,
      },

      // ACT 2 [708..1388]: KADIKÖY BOĞA HEYKELİ & BAĞDAT CADDESİ YAĞMURLU GECE (2 SHOTS)
      {
        id: 's2a_boga_bagdat',
        startFrame: 708,
        endFrame: 1055,
        preset: 'orbitReveal',
        transitionIn: 'whipPanLeft',
        transitionFrames: 11,
        fromPos: [-5.6, 3.6, 7.2],
        toPos: [4.2, 3.4, 5.4],
        lookAt: [0, 2.6, -5.2],
        fovStart: 58,
        fovEnd: 54,
      },
      {
        id: 's2b_stadium_lights_out',
        startFrame: 1055,
        endFrame: 1388,
        preset: 'lowAngleHero',
        transitionIn: 'crashZoomOut',
        transitionFrames: 10,
        fromPos: [-3.8, 5.2, 7.6],
        toPos: [3.2, 5.6, 5.8],
        lookAt: [0, 5.2, -16.0],
        fovStart: 60,
        fovEnd: 56,
      },

      // ACT 3 [1388..2180]: -100M€ MALİ KRİZ + BAŞKAN OLAĞANÜSTÜ KONGRE BASIN TOPLANTISI (2 SHOTS)
      {
        id: 's3a_finance_crash',
        startFrame: 1388,
        endFrame: 1785,
        preset: 'dutchTension',
        transitionIn: 'whipPanRight',
        transitionFrames: 10,
        fromPos: [-4.4, 3.5, 10.6],
        toPos: [4.0, 3.2, 9.6],
        lookAt: [0, 2.6, -1.6],
        fovStart: 60,
        fovEnd: 56,
        roll: 0.04,
      },
      {
        id: 's3b_president_congress',
        startFrame: 1785,
        endFrame: 2180,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanLeft',
        transitionFrames: 10,
        fromPos: [-3.0, 3.4, 10.4],
        toPos: [2.6, 3.3, 9.4],
        lookAt: [0, 3.3, -1.8],
        fovStart: 60,
        fovEnd: 56,
      },

      // ACT 4 [2180..2930]: LIVE 3D JERSEY-SWAP TRANSFER TRANSFORMATIONS (WIDE CLEAN FRAMING — ZERO STAMP OVERLAP!)
      {
        id: 's4a_greenwood_to_psg',
        startFrame: 2180,
        endFrame: CHELSEA_SHOT_F,
        preset: 'orbitReveal',
        transitionIn: 'crashZoomIn',
        transitionFrames: 9,
        fromPos: [-3.6, 3.4, 9.6],
        toPos: [3.2, 3.2, 8.6],
        lookAt: [0, 3.1, -1.2],
        fovStart: 58,
        fovEnd: 54,
      },
      {
        id: 's4b_archie_to_chelsea',
        startFrame: CHELSEA_SHOT_F,
        endFrame: INTER_SHOT_F,
        preset: 'orbitReveal',
        transitionIn: 'whipPanRight',
        transitionFrames: 8,
        fromPos: [3.6, 3.4, 9.6],
        toPos: [-3.2, 3.2, 8.6],
        lookAt: [0, 3.1, -1.2],
        fovStart: 58,
        fovEnd: 54,
      },
      {
        id: 's4c_skriniar_to_inter',
        startFrame: INTER_SHOT_F,
        endFrame: BIRINCI_LIG_F,
        preset: 'orbitReveal',
        transitionIn: 'whipPanLeft',
        transitionFrames: 8,
        fromPos: [-3.4, 3.4, 9.6],
        toPos: [3.0, 3.2, 8.6],
        lookAt: [0, 3.1, -1.2],
        fovStart: 58,
        fovEnd: 54,
      },

      // ACT 5 [2930..3635]: 1. LİG ÇAMURLU PAZAR DEPLASMANI + VIP BALKONDA GS & BJK (3 SHOTS)
      {
        id: 's5a_bandirma_wide',
        startFrame: BIRINCI_LIG_F,
        endFrame: 3145,
        preset: 'orbitReveal',
        transitionIn: 'whipPanUp',
        transitionFrames: 11,
        fromPos: [-6.4, 4.8, 12.6],
        toPos: [3.2, 4.2, 10.8],
        lookAt: [0, 3.2, -5.0],
        fovStart: 62,
        fovEnd: 58,
      },
      {
        id: 's5b_mud_wipeout',
        startFrame: 3145,
        endFrame: RIVALS_VIP_F,
        preset: 'actionTrack',
        transitionIn: 'crashZoomIn',
        transitionFrames: 8,
        fromPos: [5.6, 3.8, 8.2],
        toPos: [4.4, 3.2, 6.8],
        lookAt: [-0.2, 1.3, 0.2],
        fovStart: 56,
        fovEnd: 52,
      },
      {
        id: 's5c_gs_bjk_vip',
        startFrame: RIVALS_VIP_F,
        endFrame: REBUILD_START_F,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanRight',
        transitionFrames: 9,
        fromPos: [1.4, 4.8, 4.2],
        toPos: [3.2, 5.2, 2.4],
        lookAt: [8.4, 5.5, -5.9],
        fovStart: 56,
        fovEnd: 50,
      },

      // ACT 6 [3635..4350]: DESTANSI KADIKÖY GÜN DOĞUMU DİRİLİŞ FİNALİ (2 SHOTS)
      {
        id: 's6a_kadikoy_rebirth',
        startFrame: REBUILD_START_F,
        endFrame: 3985,
        preset: 'orbitReveal',
        transitionIn: 'crashZoomOut',
        transitionFrames: 11,
        fromPos: [-5.4, 3.8, 11.4],
        toPos: [4.4, 3.5, 10.2],
        lookAt: [0.4, 2.9, -2.5],
        fovStart: 60,
        fovEnd: 56,
      },
      {
        id: 's6b_hero_finale',
        startFrame: 3985,
        endFrame: 4350,
        preset: 'lowAngleHero',
        transitionIn: 'crashZoomIn',
        transitionFrames: 10,
        fromPos: [-0.8, 2.9, 8.8],
        toPos: [0.2, 2.85, 7.2],
        lookAt: [0.4, 2.8, -2.2],
        fovStart: 56,
        fovEnd: 52,
      },
    ],
    [],
  );

  const optics = evalTransitionOpticsV24(rawFrame, shots, IMPACT_FRAMES);
  const strikerPose = evalPoseTimelineV24(f, STRIKER_POSES);
  const refPose = evalPoseTimelineV24(f, REF_POSES);

  // ACT 1 Ball & Striker Physics
  let ballPos: [number, number, number] = [0, 0.38, 0.2];
  let ballSpin: [number, number, number] = [0, 0, 0];
  let strikerPos: [number, number, number] = [0, 0, 3.6];
  if (f < 292) {
    strikerPos = [0, 0, lerp(4.8, 1.15, easeInOut(f / 292))];
  } else {
    strikerPos = [0.35, 0, 1.15];
  }
  if (f >= MISS_KICK_F && f < KADIKOY_STREET_F) {
    const ft = clamp01((f - MISS_KICK_F) / 96);
    ballPos = [lerp(0, 1.6, ft), lerp(0.38, 9.4, Math.pow(ft, 0.85)), lerp(0.2, -16.5, ft)];
    ballSpin = [-ft * 28, ft * 12, ft * 8];
  }

  const isMudSlipped = f >= MUD_SLIP_F && f < REBUILD_START_F;
  const slipP = isMudSlipped ? clamp01((f - MUD_SLIP_F) / 24) : 0;

  return (
    <>
      <CinemaDirectorV24 frame={rawFrame} fps={60} shots={shots} impactFrames={IMPACT_FRAMES} shakeMagnitude={0.34} />

      <CinemaLightingV23 preset="darkGlossyBoardroom" />
      <directionalLight
        position={[12, 20, 14]}
        intensity={f >= REBUILD_START_F ? 1.9 : isTransferStage ? 1.75 : 1.55}
        color={
          f >= REBUILD_START_F
            ? '#fde68a'
            : f >= FINANCE_START_F && f < TRANSFER_START_F
              ? '#fecaca'
              : '#dbeafe'
        }
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-bias={-0.0004}
      />
      <pointLight position={[0, 7.5, 5.0]} intensity={14} distance={28} decay={1.6} color="#fff7ed" />
      <directionalLight
        position={[-14, 14, -14]}
        intensity={f >= REBUILD_START_F ? 1.45 : isTransferStage ? 1.55 : 1.05}
        color={
          f >= REBUILD_START_F
            ? '#facc15'
            : isTransferStage
              ? activeTransferClub === 'psg'
                ? '#ef4444'
                : '#38bdf8'
              : '#60a5fa'
        }
      />

      {/* ==================== 4-WORLD SWITCHER ==================== */}
      {isKadikoyStreet ? (
        <KadikoyBullStreetV26
          frame={f}
          fadeLightsProgress={clamp01((f - 1030) / 310)}
        />
      ) : isTransferStage ? (
        <TransferSwapStageV26 frame={f} club={activeTransferClub} morphed={activeMorphed} />
      ) : isBirinciLig ? (
        <BirinciLigMudStadiumV25 frame={f} />
      ) : (
        <KadikoyRelegationStadiumV25
          frame={f}
          mode={stadiumMode}
          showRain={f < PRESS_CONGRESS_F || f >= REBUILD_START_F}
          hideGoal={f >= PRESS_CONGRESS_F && f < TRANSFER_START_F}
        />
      )}

      {/* ==================== ACT 1 [0..708]: 90+6' ÇOBAAANİ STADYUMU KÜME DÜŞME ==================== */}
      {f < KADIKOY_STREET_F && (
        <>
          <SoccerBall3D position={ballPos} spin={ballSpin} glowTrail={f >= MISS_KICK_F && f < 430} />
          <GrassSprayBurst3D frame={f} position={[0.1, 0.05, 0.35]} active={f >= MISS_KICK_F - 2 && f < MISS_KICK_F + 36} />
          <CinemaActorV24
            position={strikerPos}
            rotation={[0, Math.PI, 0]}
            scale={1.04}
            outfitPreset="fbMatchKit"
            jerseyNumber="11"
            headwear="shortQuiff"
            shirtColor="#facc15"
            pantsColor="#0f2964"
            shoeColor="#facc15"
            skinColor="#8d5524"
            hairColor="#14110f"
            pose={strikerPose.pose}
            blendFromPose={strikerPose.blendFromPose}
            blendAlpha={strikerPose.blendAlpha}
            mood={f >= 380 ? 'crying' : 'fireRage'}
            mouthOpen={f >= MISS_KICK_F && f < 450 ? 0.78 : 0}
            autoSpeakerLife={false}
          />
          <CinemaActorV24
            position={[0, 0, -11.2]}
            rotation={[0, 0, 0]}
            scale={1.04}
            outfitPreset="casualTee"
            headwear="messyNoGlasses"
            shirtColor="#22c55e"
            pantsColor="#0f172a"
            shoeColor="#22c55e"
            skinColor="#e5b58a"
            pose={f >= 385 ? 'cheerBounce' : 'gkReadyCrouch'}
            mood={f >= 385 ? 'hype' : 'sus'}
            autoSpeakerLife={false}
            boneProps={{
              rightHand: <GoalkeeperGlove3D color="#22c55e" palmColor="#ffffff" side="right" />,
              leftHand: <GoalkeeperGlove3D color="#22c55e" palmColor="#ffffff" side="left" />,
            }}
          />
          <CinemaActorV24
            position={[-4.8, 0, 1.0]}
            rotation={[0, Math.PI * 0.34, 0]}
            scale={0.98}
            outfitPreset="refereeKit"
            headwear="none"
            shirtColor="#f8fafc"
            pantsColor="#0f172a"
            shoeColor="#111827"
            skinColor="#ecc29c"
            pose={refPose.pose}
            blendFromPose={refPose.blendFromPose}
            blendAlpha={refPose.blendAlpha}
            mood="fireRage"
            mouthOpen={f >= WHISTLE_F - 8 && f < 515 ? 0.24 : 0}
            autoSpeakerLife={false}
            boneProps={{
              faceFront: f >= WHISTLE_F - 8 && f < 515 ? <RefereeWhistle3D frame={f} blowing={true} /> : undefined,
            }}
          />
          <ShockwaveDomeV20 frame={rawFrame} triggerFrame={MISS_KICK_F} durationFrames={32} position={[0, 0.5, 0.2]} color="#ef4444" maxRadius={5.0} />
          <ShockwaveDomeV20 frame={rawFrame} triggerFrame={RELEGATED_DROP_F} durationFrames={45} position={[0, 1.5, -2.0]} color="#dc2626" maxRadius={11.0} />
        </>
      )}

      {/* ==================== ACT 2 [708..1388]: KADIKÖY BOĞA HEYKELİ & AĞLAYAN TARAFTARLAR ==================== */}
      {isKadikoyStreet && (
        <>
          {/* Heartbroken Fenerbahçe fans walking slowly down rainy Bağdat Caddesi! */}
          {[
            {sx: -2.4, sz: -3.2, ez: 3.4, num: '10', skin: '#f2cca8', hair: 'shortQuiff' as const, umb: '#0f2964'},
            {sx: 2.6, sz: -4.2, ez: 2.2, num: '7', skin: '#e5b58a', hair: 'cap' as const, umb: '#111827'},
            {sx: -4.6, sz: -6.8, ez: -0.6, num: '19', skin: '#c98e62', hair: 'messyNoGlasses' as const, umb: null},
          ].map((fan, i) => {
            const p = clamp01((f - KADIKOY_STREET_F) / 640);
            const pz = lerp(fan.sz, fan.ez, p);
            return (
              <React.Fragment key={i}>
                {fan.umb && <Umbrella3D color={fan.umb} position={[fan.sx + 0.65, 1.82, pz + 0.2]} />}
                <CinemaActorV24
                  position={[fan.sx, 0, pz]}
                  rotation={[0, 0.08, 0]}
                  scale={1.0}
                  outfitPreset="fbMatchKit"
                  jerseyNumber={fan.num}
                  headwear={fan.hair}
                  shirtColor="#facc15"
                  pantsColor="#0f2964"
                  shoeColor="#111827"
                  skinColor={fan.skin}
                  pose="walk"
                  mood="crying"
                  mouthOpen={0.22}
                  phaseOffset={i * 1.9}
                  autoSpeakerLife={false}
                />
              </React.Fragment>
            );
          })}
        </>
      )}

      {/* ==================== ACT 3 [1388..2180]: -100M€ MALİ KRİZ + BAŞKAN OLAĞANÜSTÜ KONGRE ==================== */}
      {f >= FINANCE_START_F && f < TRANSFER_START_F && (
        <>
          {f < PRESS_CONGRESS_F ? (
            <>
              <group position={[0, 0, -3.4]} scale={0.78}>
                <FinancialCrashChart3D frame={f} position={[0, 0, 0]} progress={easeOut((f - FINANCE_START_F) / 180)} />
              </group>
              <CinemaActorV24
                position={[-2.1, 0, 0.8]}
                rotation={[0, 0.38, 0]}
                scale={0.98}
                outfitPreset="suitNavy"
                headwear="shortQuiff"
                shirtColor="#0f172a"
                pantsColor="#0f172a"
                shoeColor="#111827"
                skinColor="#f2cca8"
                hairColor="#94a3b8"
                pose="shockedBackstep"
                mood="terrified"
                mouthOpen={0.75}
                autoSpeakerLife={false}
              />
              <CinemaActorV24
                position={[lerp(1.4, 5.2, easeInOut((f - FINANCE_START_F) / 260)), 0, 1.0]}
                rotation={[0, Math.PI * 0.45, 0]}
                scale={0.98}
                outfitPreset="suitNavy"
                headwear="slickHair"
                shirtColor="#1e3a8a"
                pantsColor="#0f172a"
                shoeColor="#111827"
                skinColor="#e5b58a"
                pose="walk"
                mood="smug"
                autoSpeakerLife={false}
                boneProps={{rightHand: <RollingSuitcase3D color="#ca8a04" />}}
              />
              <ParticleBurstV20 frame={rawFrame} triggerFrame={FINANCE_START_F + 25} position={[0, 2.6, -2.5]} colors={['#ef4444', '#facc15', '#22c55e']} count={44} speed={11.5} durationFrames={68} />
            </>
          ) : (
            <>
              {/* EMERGENCY CONGRESS PRESS PODIUM + PANICKED CLUB PRESIDENT + PROTESTING FANS! */}
              <EmergencyPressPodium3D frame={f} position={[0, 0, -1.6]} />
              <CinemaActorV24
                position={[0, 0, -1.2]}
                rotation={[0, 0, 0]}
                scale={1.06}
                outfitPreset="suitNavy"
                headwear="shortQuiff"
                shirtColor="#0f172a"
                pantsColor="#0f172a"
                shoeColor="#111827"
                skinColor="#f2cca8"
                hairColor="#94a3b8"
                pose="dramaticGasp"
                mood="panicked"
                mouthOpen={0.35 + Math.abs(Math.sin(f * 0.24)) * 0.45}
                autoSpeakerLife={true}
              />
              {/* 2 Furious Protesting FB Fans behind the "YÖNETİM İSTİFA!" placards */}
              {[-3.6, 3.6].map((fx, i) => (
                <CinemaActorV24
                  key={i}
                  position={[fx, 0, -2.4]}
                  rotation={[0, i === 0 ? 0.25 : -0.25, 0]}
                  scale={0.98}
                  outfitPreset="fbMatchKit"
                  jerseyNumber={i === 0 ? '10' : '7'}
                  headwear={i === 0 ? 'cap' : 'messyNoGlasses'}
                  shirtColor="#facc15"
                  pantsColor="#0f2964"
                  shoeColor="#111827"
                  skinColor={i === 0 ? '#e5b58a' : '#c98e62'}
                  pose="flexArms"
                  mood="fireRage"
                  mouthOpen={0.75}
                  phaseOffset={i * 2.2}
                  autoSpeakerLife={false}
                />
              ))}
            </>
          )}
        </>
      )}

      {/* ==================== ACT 4 [2180..2930]: SHOWSTOPPER LIVE 3D JERSEY TRANSFORMATIONS!! ==================== */}
      {isTransferStage && (
        <>
          {/* 4A: MASON GREENWOOD #11: FENERBAHÇE -> PARIS SAINT-GERMAIN! */}
          {f < CHELSEA_SHOT_F && (
            <>
              <EnergyAuraV20
                frame={f}
                position={[0, 0, 0]}
                color={f >= PSG_SWAP_F ? '#ef4444' : '#facc15'}
                secondaryColor={f >= PSG_SWAP_F ? '#1d4ed8' : '#38bdf8'}
                scale={0.95}
                intensity={f >= PSG_SWAP_F - 20 && f < PSG_SWAP_F + 45 ? 0.92 : 0.35}
              />
              <CinemaActorV24
                position={[0, 0, 0]}
                rotation={[0, Math.sin((f - TRANSFER_START_F) * 0.03) * 0.22, 0]}
                scale={1.12}
                outfitPreset={f >= PSG_SWAP_F ? 'psgMatchKit' : 'fbMatchKit'}
                jerseyNumber="11"
                headwear="shortQuiff"
                shirtColor={f >= PSG_SWAP_F ? '#0b1d4a' : '#facc15'}
                pantsColor="#0b1d4a"
                shoeColor={f >= PSG_SWAP_F ? '#ef4444' : '#facc15'}
                skinColor="#8d5524"
                hairColor="#14110f"
                pose={f >= PSG_SWAP_F ? 'flexArms' : 'idle'}
                mood={f >= PSG_SWAP_F ? 'proud' : 'curious'}
                mouthOpen={f >= PSG_SWAP_F && f < PSG_SWAP_F + 35 ? 0.55 : 0}
                autoSpeakerLife={false}
                impactFrames={[PSG_SWAP_F]}
              />
              <ShockwaveDomeV20 frame={rawFrame} triggerFrame={PSG_SWAP_F} durationFrames={36} position={[0, 1.8, 0]} color="#ef4444" maxRadius={7.5} />
              <ParticleBurstV20 frame={rawFrame} triggerFrame={PSG_SWAP_F} position={[0, 2.2, 0]} colors={['#ef4444', '#1d4ed8', '#ffffff', '#facc15']} count={52} speed={12.0} durationFrames={54} />
            </>
          )}

          {/* 4B: ARCHIE BROWN #33: FENERBAHÇE -> CHELSEA FC! */}
          {f >= CHELSEA_SHOT_F && f < INTER_SHOT_F && (
            <>
              <EnergyAuraV20
                frame={f}
                position={[0, 0, 0]}
                color={f >= CHELSEA_SWAP_F ? '#034694' : '#facc15'}
                secondaryColor="#38bdf8"
                scale={0.95}
                intensity={f >= CHELSEA_SWAP_F - 20 && f < CHELSEA_SWAP_F + 45 ? 0.92 : 0.35}
              />
              <CinemaActorV24
                position={[0, 0, 0]}
                rotation={[0, Math.sin((f - CHELSEA_SHOT_F) * 0.03) * 0.22, 0]}
                scale={1.12}
                outfitPreset={f >= CHELSEA_SWAP_F ? 'chelseaMatchKit' : 'fbMatchKit'}
                jerseyNumber="33"
                headwear="shortQuiff"
                shirtColor={f >= CHELSEA_SWAP_F ? '#034694' : '#facc15'}
                pantsColor={f >= CHELSEA_SWAP_F ? '#034694' : '#0f2964'}
                shoeColor="#ffffff"
                skinColor="#6b3e26"
                hairColor="#111111"
                pose={f >= CHELSEA_SWAP_F ? 'cheerBounce' : 'idle'}
                mood={f >= CHELSEA_SWAP_F ? 'hype' : 'curious'}
                mouthOpen={f >= CHELSEA_SWAP_F && f < CHELSEA_SWAP_F + 35 ? 0.55 : 0}
                autoSpeakerLife={false}
                impactFrames={[CHELSEA_SWAP_F]}
              />
              <ShockwaveDomeV20 frame={rawFrame} triggerFrame={CHELSEA_SWAP_F} durationFrames={36} position={[0, 1.8, 0]} color="#38bdf8" maxRadius={7.5} />
              <ParticleBurstV20 frame={rawFrame} triggerFrame={CHELSEA_SWAP_F} position={[0, 2.2, 0]} colors={['#034694', '#38bdf8', '#ffffff', '#facc15']} count={52} speed={12.0} durationFrames={54} />
            </>
          )}

          {/* 4C: MILAN SKRINIAR #37: FENERBAHÇE -> INTER MILAN! */}
          {f >= INTER_SHOT_F && (
            <>
              <EnergyAuraV20
                frame={f}
                position={[0, 0, 0]}
                color={f >= INTER_SWAP_F ? '#1d4ed8' : '#facc15'}
                secondaryColor={f >= INTER_SWAP_F ? '#facc15' : '#38bdf8'}
                scale={0.95}
                intensity={f >= INTER_SWAP_F - 20 && f < INTER_SWAP_F + 45 ? 0.92 : 0.35}
              />
              <CinemaActorV24
                position={[0, 0, 0]}
                rotation={[0, Math.sin((f - INTER_SHOT_F) * 0.03) * 0.22, 0]}
                scale={1.12}
                outfitPreset={f >= INTER_SWAP_F ? 'interMatchKit' : 'fbMatchKit'}
                jerseyNumber="37"
                headwear="shortQuiff"
                shirtColor={f >= INTER_SWAP_F ? '#1d4ed8' : '#facc15'}
                pantsColor="#09090b"
                shoeColor="#facc15"
                skinColor="#f2cca8"
                hairColor="#4a2e1b"
                pose={f >= INTER_SWAP_F ? 'flexArms' : 'idle'}
                mood={f >= INTER_SWAP_F ? 'proud' : 'curious'}
                mouthOpen={f >= INTER_SWAP_F && f < INTER_SWAP_F + 35 ? 0.55 : 0}
                autoSpeakerLife={false}
                impactFrames={[INTER_SWAP_F]}
              />
              <ShockwaveDomeV20 frame={rawFrame} triggerFrame={INTER_SWAP_F} durationFrames={36} position={[0, 1.8, 0]} color="#1d4ed8" maxRadius={7.5} />
              <ParticleBurstV20 frame={rawFrame} triggerFrame={INTER_SWAP_F} position={[0, 2.2, 0]} colors={['#1d4ed8', '#09090b', '#facc15', '#ffffff']} count={52} speed={12.0} durationFrames={54} />
            </>
          )}
        </>
      )}

      {/* ==================== ACT 5 [2930..3635]: 1. LİG ÇAMURU + VIP BALKONDA GS & BJK ==================== */}
      {isBirinciLig && (
        <>
          <SoccerBall3D
            position={
              isMudSlipped
                ? [lerp(-0.2, -3.8, easeOut(slipP)), 0.38 + Math.sin(slipP * Math.PI) * 1.4, lerp(0.5, -2.5, slipP)]
                : [0, 0.38, lerp(3.4, 0.5, clamp01((f - BIRINCI_LIG_F) / 240))]
            }
            spin={[f * 0.25, 0, 0]}
          />
          <MudSplashBurst3D frame={f} triggerFrame={MUD_SLIP_F} position={[-0.2, 0.1, 0.5]} />
          <CinemaActorV24
            position={[
              -0.2,
              isMudSlipped ? lerp(0.0, 0.58, easeOut(slipP)) : 0,
              isMudSlipped ? lerp(0.5, 1.85, easeOut(slipP)) : lerp(4.2, 0.6, clamp01((f - BIRINCI_LIG_F) / 240)),
            ]}
            rotation={[isMudSlipped ? -easeOut(slipP) * (Math.PI * 0.48) : 0, Math.PI, 0]}
            scale={1.04}
            outfitPreset="fbMatchKit"
            jerseyNumber="19"
            headwear="shortQuiff"
            shirtColor="#facc15"
            pantsColor="#78350f"
            shoeColor="#451a03"
            skinColor="#e8be96"
            hairColor="#14110f"
            pose={isMudSlipped ? 'shockedBackstep' : 'footballDribbleLean'}
            mood={isMudSlipped ? 'crying' : 'panicked'}
            mouthOpen={isMudSlipped ? 0.8 : 0.3}
            autoSpeakerLife={false}
          />
          {[
            {x: -3.2, z: -2.4, rot: 0.45, num: '4', skin: '#f2cca8'},
            {x: 3.1, z: -2.2, rot: -0.45, num: '6', skin: '#d8a47f'},
          ].map((def, i) => (
            <CinemaActorV24
              key={i}
              position={[def.x, 0, def.z]}
              rotation={[0, def.rot, 0]}
              scale={1.06}
              outfitPreset="sportJersey"
              jerseyNumber={def.num}
              headwear="messyNoGlasses"
              shirtColor="#7f1d1d"
              pantsColor="#f8fafc"
              shoeColor="#111827"
              skinColor={def.skin}
              pose={isMudSlipped ? 'villainLaugh' : 'idle'}
              mood={isMudSlipped ? 'hype' : 'smug'}
              mouthOpen={isMudSlipped ? 0.65 : 0.1}
              phaseOffset={i * 2.0}
              autoSpeakerLife={false}
            />
          ))}
          {/* GS #9 & BJK #10 laughing on the Golden VIP Balcony! */}
          <CinemaActorV24
            position={[7.2, 3.88, -6.5]}
            rotation={[0, -0.55, 0]}
            scale={1.04}
            outfitPreset="sportJersey"
            jerseyNumber="9"
            headwear="shortQuiff"
            shirtColor="#dc2626"
            pantsColor="#facc15"
            shoeColor="#111827"
            skinColor="#f2cca8"
            hairColor="#eab308"
            pose="villainLaugh"
            mood="hype"
            mouthOpen={0.72}
            autoSpeakerLife={false}
          />
          <GoldenTrophy3D frame={f} position={[6.1, 5.2, -5.6]} scale={0.95} />
          <CinemaActorV24
            position={[9.8, 3.88, -5.4]}
            rotation={[0, -0.65, 0]}
            scale={1.04}
            outfitPreset="sportJersey"
            jerseyNumber="10"
            headwear="messyNoGlasses"
            shirtColor="#111827"
            pantsColor="#f8fafc"
            shoeColor="#111827"
            skinColor="#e5b58a"
            hairColor="#14110f"
            pose="cheerBounce"
            mood="proud"
            mouthOpen={0.68}
            phaseOffset={1.6}
            autoSpeakerLife={false}
          />
          <GoldenTrophy3D frame={f} position={[10.8, 5.2, -4.6]} scale={0.95} />
        </>
      )}

      {/* ==================== ACT 6 [3635..4342]: DESTANSI KADIKÖY DİRİLİŞ FİNALİ! ==================== */}
      {f >= REBUILD_START_F && (
        <>
          <ChampionSpotlight3D frame={f} position={[-0.4, 0, -0.8]} active={true} />
          <EnergyAuraV20 frame={f} position={[-0.4, 0, -0.4]} color="#facc15" secondaryColor="#38bdf8" scale={0.78} intensity={0.36} />
          <group position={[2.25, 0, -4.6]} rotation={[0, -0.28, 0]} scale={0.72}>
            <TurkishRebuildSignpost3D frame={f} position={[0, 0, 0]} />
          </group>
          <SoccerBall3D position={[0, 0.38, 1.35]} spin={[0, f * 0.04, 0]} />
          <CinemaActorV24
            position={[-0.4, 0, -0.4]}
            rotation={[0, 0.08, 0]}
            scale={1.02}
            outfitPreset="fbMatchKit"
            jerseyNumber="19"
            headwear="shortQuiff"
            shirtColor="#facc15"
            pantsColor="#0f2964"
            shoeColor="#facc15"
            skinColor="#e8be96"
            hairColor="#14110f"
            pose="footballPenaltyStance"
            mood="fireRage"
            mouthOpen={0}
            autoSpeakerLife={false}
          />
          <CinemaActorV24
            position={[-3.2, 0, -1.6]}
            rotation={[0, 0.25, 0]}
            scale={0.95}
            outfitPreset="fbMatchKit"
            jerseyNumber="23"
            headwear="messyNoGlasses"
            shirtColor="#facc15"
            pantsColor="#0f2964"
            shoeColor="#111827"
            skinColor="#f2cca8"
            hairColor="#5c3a21"
            pose="idle"
            mood="proud"
            phaseOffset={1.2}
            autoSpeakerLife={false}
          />
          <CinemaActorV24
            position={[-5.4, 0, -2.8]}
            rotation={[0, 0.35, 0]}
            scale={0.95}
            outfitPreset="fbMatchKit"
            jerseyNumber="53"
            headwear="shortQuiff"
            shirtColor="#facc15"
            pantsColor="#0f2964"
            shoeColor="#111827"
            skinColor="#c98e62"
            hairColor="#14110f"
            pose="flexArms"
            mood="hype"
            phaseOffset={2.4}
            autoSpeakerLife={false}
          />
        </>
      )}

      <CinemaPipelineV24
        enableAO={true}
        aoIntensity={0.36}
        aoRadius={0.44}
        bloomStrength={isTransferStage ? 0.28 : f >= REBUILD_START_F ? 0.2 : 0.24}
        bloomThreshold={1.2}
        bloomRadius={0.46}
        motionBlur={optics.motionBlur}
        zoomBlur={optics.zoomBlur}
        saturation={f >= REBUILD_START_F || isTransferStage ? 1.24 : isKadikoyStreet ? 1.08 : 1.18}
        contrast={1.1}
        sharpen={0.26}
        vignette={isKadikoyStreet ? 0.28 : 0.2}
        warmth={f >= REBUILD_START_F ? 0.065 : isKadikoyStreet ? -0.04 : 0.02}
        chromatic={0.001 + optics.chromaticBoost}
      />
    </>
  );
};

export const FBRelegatedEpicV26: React.FC = () => {
  const frame = useCurrentFrame();

  const captionLines: CaptionLineV23[] = useMemo(
    () =>
      MANIFEST.lines.map((ln) => ({
        id: ln.id,
        text: ln.text,
        startFrame: ln.startFrame,
        endFrame: ln.endFrame,
        words: ln.words,
      })),
    [],
  );

  const isSpeaking = MANIFEST.lines.some((ln) => frame >= ln.startFrame && frame <= ln.endFrame);
  const endFade =
    frame > MANIFEST.totalFrames - 30 ? Math.max(0, (MANIFEST.totalFrames - frame) / 30) : 1;
  const bgmVolume = (isSpeaking ? 0.15 : 0.26) * endFade;

  const letterboxPx =
    frame < RELEGATED_DROP_F
      ? 60
      : frame < RELEGATED_DROP_F + 14
        ? Math.round(60 * (1 - easeOut((frame - RELEGATED_DROP_F) / 14)))
        : 0;

  const hudMode: 'live' | 'relegated' | 'kadikoy' | 'crisis' | 'congress' | 'psg' | 'chelsea' | 'inter' | 'lig1' | 'rebuild' =
    frame >= REBUILD_START_F
      ? 'rebuild'
      : frame >= BIRINCI_LIG_F
        ? 'lig1'
        : frame >= INTER_SHOT_F
          ? 'inter'
          : frame >= CHELSEA_SHOT_F
            ? 'chelsea'
            : frame >= TRANSFER_START_F
              ? 'psg'
              : frame >= PRESS_CONGRESS_F
                ? 'congress'
                : frame >= FINANCE_START_F
                  ? 'crisis'
                  : frame >= KADIKOY_STREET_F
                    ? 'kadikoy'
                    : frame >= RELEGATED_DROP_F
                      ? 'relegated'
                      : 'live';

  const stamp =
    frame >= RELEGATED_DROP_F && frame < RELEGATED_DROP_F + 85
      ? {text: 'KÜME DÜŞTÜ!!', color: '#ef4444', border: '#0f172a', start: RELEGATED_DROP_F, dur: 85}
      : frame >= FINANCE_START_F + 28 && frame < FINANCE_START_F + 95
        ? {text: '-100M € KRİZ!', color: '#facc15', border: '#7f1d1d', start: FINANCE_START_F + 28, dur: 67}
        : frame >= PRESS_CONGRESS_F + 22 && frame < PRESS_CONGRESS_F + 92
          ? {text: 'YÖNETİM İSTİFA!', color: '#ef4444', border: '#0f172a', start: PRESS_CONGRESS_F + 22, dur: 70}
          : frame >= PSG_SWAP_F && frame < PSG_SWAP_F + 75
            ? {text: 'PSG #11!', color: '#ef4444', border: '#0b1d4a', start: PSG_SWAP_F, dur: 75}
            : frame >= CHELSEA_SWAP_F && frame < CHELSEA_SWAP_F + 75
              ? {text: 'CHELSEA #33!', color: '#38bdf8', border: '#034694', start: CHELSEA_SWAP_F, dur: 75}
              : frame >= INTER_SWAP_F && frame < INTER_SWAP_F + 75
                ? {text: 'INTER #37!', color: '#facc15', border: '#1d4ed8', start: INTER_SWAP_F, dur: 75}
                : frame >= MUD_SLIP_F && frame < MUD_SLIP_F + 72
                  ? {text: '1. LİG ÇAMURU!', color: '#fbbf24', border: '#451a03', start: MUD_SLIP_F, dur: 72}
                  : frame >= REBUILD_START_F + 40 && frame < REBUILD_START_F + 120
                    ? {text: 'GERİ DÖNER Mİ?', color: '#fef08a', border: '#0f2964', start: REBUILD_START_F + 40, dur: 80}
                    : null;

  const stampStyle = useMemo(() => {
    if (!stamp) return null;
    const el = frame - stamp.start;
    const pop = el < 10 ? 0.4 + Math.sin((el / 10) * Math.PI * 0.72) * 0.75 : 1.0;
    const fade = el > stamp.dur - 12 ? Math.max(0, (stamp.dur - el) / 12) : 1;
    const shakeX = el < 12 ? Math.sin(el * 3.1) * 6 : 0;
    return {
      transform: `translateX(${shakeX}px) scale(${pop}) rotate(-2.5deg)`,
      opacity: fade,
    };
  }, [frame, stamp]);

  const showSpeedLines =
    (frame >= MISS_KICK_F - 6 && frame < MISS_KICK_F + 26) ||
    (frame >= RELEGATED_DROP_F && frame < RELEGATED_DROP_F + 34) ||
    (frame >= PSG_SWAP_F - 4 && frame < PSG_SWAP_F + 26) ||
    (frame >= CHELSEA_SWAP_F - 4 && frame < CHELSEA_SWAP_F + 26) ||
    (frame >= INTER_SWAP_F - 4 && frame < INTER_SWAP_F + 26) ||
    (frame >= MUD_SLIP_F && frame < MUD_SLIP_F + 30);

  const whooshFrames = [159, 264, 429, 514, 707, 1054, 1387, 1784, 2179, 2589, 2739, 2929, 3144, 3364, 3634, 3984];

  return (
    <AbsoluteFill style={{backgroundColor: '#050814'}}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows="percentage"
        dpr={1}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
        camera={{position: [-6.4, 5.2, 12.2], fov: 60, near: 0.1, far: 200}}
      >
        <FbEpicStage3D />
      </ThreeCanvas>

      {letterboxPx > 0 && (
        <>
          <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: letterboxPx, backgroundColor: '#020617', pointerEvents: 'none'}} />
          <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: letterboxPx, backgroundColor: '#020617', pointerEvents: 'none'}} />
        </>
      )}

      {showSpeedLines && <MangaSpeedLines frame={frame} opacity={0.36} />}
      <AnimeImpactFrameV20
        triggerFrames={[MISS_KICK_F, RELEGATED_DROP_F, PSG_SWAP_F, CHELSEA_SWAP_F, INTER_SWAP_F, MUD_SLIP_F]}
        durationFrames={4}
      />

      {/* ==================== CANLI YAYIN ÜST HUD (6 BÖLÜME DİNAMİK) ==================== */}
      <div
        style={{
          position: 'absolute',
          top: 76,
          left: 48,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '12px 22px',
          borderRadius: 18,
          background:
            hudMode === 'psg'
              ? 'linear-gradient(90deg, rgba(11,29,74,0.95), rgba(185,28,28,0.92))'
              : hudMode === 'chelsea'
                ? 'linear-gradient(90deg, rgba(3,70,148,0.95), rgba(15,23,42,0.92))'
                : hudMode === 'inter'
                  ? 'linear-gradient(90deg, rgba(9,9,11,0.95), rgba(29,78,216,0.92))'
                  : hudMode === 'crisis' || hudMode === 'relegated' || hudMode === 'congress'
                    ? 'linear-gradient(90deg, rgba(127,29,29,0.94), rgba(15,23,42,0.92))'
                    : 'linear-gradient(90deg, rgba(11,29,74,0.94), rgba(15,23,42,0.9))',
          border:
            hudMode === 'psg'
              ? '3px solid #ef4444'
              : hudMode === 'chelsea'
                ? '3px solid #38bdf8'
                : '3px solid #facc15',
          boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
          fontFamily: '"Arial Black", Impact, system-ui, sans-serif',
        }}
      >
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: '50%',
            backgroundColor: hudMode === 'chelsea' ? '#38bdf8' : hudMode === 'rebuild' ? '#facc15' : '#ef4444',
            opacity: Math.sin(frame * 0.22) > -0.3 ? 1 : 0.35,
          }}
        />
        <span style={{color: '#facc15', fontSize: 27, letterSpacing: 0.7}}>
          {hudMode === 'kadikoy'
            ? 'KADIKÖY'
            : hudMode === 'crisis'
              ? 'MALİ KRİZ'
              : hudMode === 'congress'
                ? 'KONGRE'
                : hudMode === 'psg'
                  ? 'GREENWOOD'
                  : hudMode === 'chelsea'
                    ? 'ARCHIE BROWN'
                    : hudMode === 'inter'
                      ? 'SKRINIAR'
                      : hudMode === 'lig1'
                        ? 'BANDIRMA'
                        : 'FB'}
        </span>
        <span
          style={{
            backgroundColor: '#020617',
            color: '#ffffff',
            fontSize: 28,
            padding: '4px 14px',
            borderRadius: 10,
            border: '2px solid rgba(250,204,21,0.45)',
          }}
        >
          {hudMode === 'kadikoy'
            ? 'GECE'
            : hudMode === 'crisis'
              ? '-100M €'
              : hudMode === 'congress'
                ? 'ACİL'
                : hudMode === 'psg'
                  ? '-> PSG'
                  : hudMode === 'chelsea'
                    ? '-> CHELSEA'
                    : hudMode === 'inter'
                      ? '-> INTER'
                      : hudMode === 'lig1'
                        ? '2 - 0'
                        : '0 - 1'}
        </span>
        <span style={{color: '#93c5fd', fontSize: 23, letterSpacing: 0.5}}>
          {hudMode === 'live'
            ? "90+6'"
            : hudMode === 'relegated'
              ? '1. LİG'
              : hudMode === 'kadikoy'
                ? 'BOĞA'
                : hudMode === 'crisis'
                  ? 'ÇÖKÜŞ'
                  : hudMode === 'congress'
                    ? 'İSTİFA'
                    : hudMode === 'psg'
                      ? 'LIGUE 1'
                      : hudMode === 'chelsea'
                        ? 'PREMIER LİG'
                        : hudMode === 'inter'
                          ? 'SERIE A'
                          : hudMode === 'lig1'
                            ? '1. LİG'
                            : 'DİRİLİŞ?'}
        </span>
      </div>

      {/* ==================== KİNETİK ETKİ DAMGALARI (CLEAN UPPER SAFE ZONE — ZERO HEAD OVERLAP!) ==================== */}
      {stamp && stampStyle && (
        <div
          style={{
            position: 'absolute',
            top: 175,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              ...stampStyle,
              fontFamily: '"Arial Black", Impact, sans-serif',
              fontSize: stamp.text === 'KÜME DÜŞTÜ!!' ? 96 : 82,
              fontWeight: 900,
              color: stamp.color,
              letterSpacing: 2,
              textTransform: 'uppercase',
              WebkitTextStroke: `5px ${stamp.border}`,
              textShadow: `0 10px 28px rgba(0,0,0,0.88), 0 0 26px ${stamp.color}`,
            }}
          >
            {stamp.text}
          </div>
        </div>
      )}

      <ViralCaptionsV23 lines={captionLines} stylePreset="geloHighlight" bottomPx={245} />

      {/* ==================== MASTER AUDIO & EPIC BALANCED CINEMA SFX ==================== */}
      <Audio src={staticFile('audio/fb_relegated_epic_v26/bgm_master.wav')} volume={bgmVolume} />
      <Audio src={staticFile('audio/fb_relegated_epic_v26/vo_master.wav')} volume={1.0} />

      <Sequence from={0} durationInFrames={265}>
        <Audio src={staticFile('audio/fb_relegated_epic_v26/sfx_stadium_groan.wav')} volume={0.14} />
      </Sequence>
      <Sequence from={WHISTLE_F} durationInFrames={84}>
        <Audio src={staticFile('audio/fb_relegated_epic_v26/sfx_whistle_fulltime.wav')} volume={0.52} />
      </Sequence>
      <Sequence from={RELEGATED_DROP_F} durationInFrames={130}>
        <Audio src={staticFile('audio/fb_relegated_epic_v26/sfx_bass_drop.wav')} volume={0.48} />
      </Sequence>

      {/* Soft distant night rain in Kadıköy (NEVER loud!) */}
      <Sequence from={KADIKOY_STREET_F} durationInFrames={300}>
        <Audio src={staticFile('audio/fb_relegated_epic_v26/sfx_rain_waterfall.wav')} volume={0.055} />
      </Sequence>

      {/* Financial crash + Press Conference camera shutter flashes! */}
      <Sequence from={FINANCE_START_F + 18} durationInFrames={144}>
        <Audio src={staticFile('audio/fb_relegated_epic_v26/sfx_finance_crash.wav')} volume={0.44} />
      </Sequence>
      <Sequence from={PRESS_CONGRESS_F + 10} durationInFrames={165}>
        <Audio src={staticFile('audio/fb_relegated_epic_v26/sfx_press_flashes.wav')} volume={0.34} />
      </Sequence>

      {/* 3x ELECTRIC JERSEY-SWAP MORPH ZAPS (PSG -> CHELSEA -> INTER!) */}
      <Sequence from={PSG_SWAP_F - 10} durationInFrames={66}>
        <Audio src={staticFile('audio/fb_relegated_epic_v26/sfx_jersey_swap.wav')} volume={0.48} />
      </Sequence>
      <Sequence from={CHELSEA_SWAP_F - 10} durationInFrames={66}>
        <Audio src={staticFile('audio/fb_relegated_epic_v26/sfx_jersey_swap.wav')} volume={0.48} />
      </Sequence>
      <Sequence from={INTER_SWAP_F - 10} durationInFrames={66}>
        <Audio src={staticFile('audio/fb_relegated_epic_v26/sfx_jersey_swap.wav')} volume={0.48} />
      </Sequence>

      {/* Muddy 1. Lig wipeout + Epic Sunrise Rebuild Bass Swell */}
      <Sequence from={BIRINCI_LIG_F} durationInFrames={260}>
        <Audio src={staticFile('audio/fb_relegated_epic_v26/sfx_rain_waterfall.wav')} volume={0.045} />
      </Sequence>
      <Sequence from={MUD_SLIP_F - 2} durationInFrames={105}>
        <Audio src={staticFile('audio/fb_relegated_epic_v26/sfx_mud_splash.wav')} volume={0.34} />
      </Sequence>
      <Sequence from={REBUILD_START_F} durationInFrames={130}>
        <Audio src={staticFile('audio/fb_relegated_epic_v26/sfx_bass_drop.wav')} volume={0.4} />
      </Sequence>

      {whooshFrames.map((wf) => (
        <Sequence key={wf} from={wf} durationInFrames={22}>
          <Audio src={staticFile('audio/fb_relegated_epic_v26/sfx_whoosh.wav')} volume={0.18} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
