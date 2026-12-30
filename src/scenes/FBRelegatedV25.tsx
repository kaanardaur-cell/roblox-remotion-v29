import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import manifestJson from '../../public/audio/fb_relegated_v25/manifest.json';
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
  TurkishTransferJet3D,
} from '../locations/KadikoyRelegationV25';
import {
  FinancialCrashChart3D,
  LeakingRoofWaterfall3D,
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

interface FbRelManifest {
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

const MANIFEST = manifestJson as FbRelManifest;
export const FB_RELEGATED_V25_FPS = MANIFEST.fps;
export const FB_RELEGATED_V25_DURATION = MANIFEST.totalFrames;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

// ==================== EXACT BEAT TIMINGS SYNCED TO TURKISH PUCK MANIFEST ====================
// Line 0 [10..623]: 90+6' missed sitter -> final whistle -> KÜME DÜŞTÜ!!
const MISS_KICK_F = 305;
const WHISTLE_FULLTIME_F = 425;
const RELEGATED_DROP_F = 478;

// Line 1 [638..1181]: -100M€ Mali Kriz + Chobani Akan Çatı!
const FINANCE_START_F = 630;
const WATERFALL_CUT_F = 920;

// Line 2 [1196..1702]: Yıldızların Kaçışı -> Valizler -> Özel Uçak -> #17 Yalnız Kalır!
const EXODUS_START_F = 1190;
const JET_TAKEOFF_F = 1550;

// Line 3 [1717..2258]: Yağmurlu 1. Lig Deplasmanı (Bandırma 2-0 FB) -> Çamur Düşüşü -> GS & BJK Gülüşü!
const BIRINCI_LIG_START_F = 1712;
const MUD_SLIP_F = 1945;
const RIVALS_CUT_F = 2095;

// Line 4 [2273..2693]: Altyapı Gençleriyle Gün Doğumu Finali!
const REBUILD_START_F = 2265;

const IMPACT_FRAMES = [MISS_KICK_F, RELEGATED_DROP_F, FINANCE_START_F + 25, MUD_SLIP_F];

const STRIKER_POSES: PoseKeyframeV24[] = [
  {startFrame: 0, pose: 'footballDribbleLean', blendFrames: 0},
  {startFrame: 268, pose: 'footballKickWindup', blendFrames: 7},
  {startFrame: MISS_KICK_F, pose: 'footballStrikeFollow', blendFrames: 4},
  {startFrame: 390, pose: 'facepalm', blendFrames: 10},
  {startFrame: RELEGATED_DROP_F, pose: 'kneelDespair', blendFrames: 10},
];

const REF_ACT1_POSES: PoseKeyframeV24[] = [
  {startFrame: 0, pose: 'idle', blendFrames: 0},
  {startFrame: WHISTLE_FULLTIME_F - 14, pose: 'refereeWhistleBlow', blendFrames: 8},
  {startFrame: 515, pose: 'dramaticPoint', blendFrames: 10},
];

const FbRelegatedStage3D: React.FC = () => {
  const rawFrame = useCurrentFrame();
  const {effectiveFrame: f} = evalHitStopFrameV24(rawFrame, IMPACT_FRAMES, 3);

  const isBirinciLig = f >= BIRINCI_LIG_START_F && f < REBUILD_START_F;
  const kadikoyMode: 'live' | 'relegated' | 'crisis' | 'rebuild' =
    f >= REBUILD_START_F
      ? 'rebuild'
      : f >= FINANCE_START_F
        ? 'crisis'
        : f >= RELEGATED_DROP_F
          ? 'relegated'
          : 'live';

  const shots: CinemaShotV24[] = useMemo(
    () => [
      // ACT 1 [0..630]: 5-SHOT V6 STANDOFF — CHOBANİ WIDE -> GREENWOOD CLOSE-UP -> SKYED MISS -> WHISTLE -> KABUS!
      {
        id: 's1a_kadikoy_wide',
        startFrame: 0,
        endFrame: 155,
        preset: 'orbitReveal',
        transitionIn: 'hardCut',
        fromPos: [-6.4, 5.2, 12.2],
        toPos: [-1.4, 4.0, 10.4],
        lookAt: [0, 2.8, -5.8],
        fovStart: 60,
        fovEnd: 56,
      },
      {
        id: 's1b_greenwood_intense',
        startFrame: 155,
        endFrame: 245,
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
        id: 's1c_sniper_miss',
        startFrame: 245,
        endFrame: 395,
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
        id: 's1c_ref_whistle',
        startFrame: 395,
        endFrame: 478,
        preset: 'macroInsert',
        transitionIn: 'whipPanLeft',
        transitionFrames: 8,
        fromPos: [-1.6, 2.9, 5.2],
        toPos: [-2.2, 2.85, 4.5],
        lookAt: [-4.8, 2.6, 1.0],
        fovStart: 48,
        fovEnd: 43,
      },
      {
        id: 's1d_relegated_nightmare',
        startFrame: 478,
        endFrame: 630,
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

      // ACT 2 [630..1190]: -100M€ MALİ KRİZ + AKAN ÇATI & KAYGAN ZEMİN!
      {
        id: 's2a_finance_crash',
        startFrame: 630,
        endFrame: 920,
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
        id: 's2b_leaking_roof',
        startFrame: 920,
        endFrame: 1190,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanLeft',
        transitionFrames: 10,
        fromPos: [-4.0, 3.2, 9.6],
        toPos: [2.0, 3.5, 8.6],
        lookAt: [0.2, 3.0, -1.4],
        fovStart: 58,
        fovEnd: 54,
      },

      // ACT 3 [1190..1712]: YILDIZLARIN KAÇIŞI -> VALİZLER -> ÖZEL UÇAK -> YALNIZ KALAN #17!
      {
        id: 's3a_stars_pack_bags',
        startFrame: 1190,
        endFrame: 1370,
        preset: 'shotReverseA',
        transitionIn: 'whipPanRight',
        transitionFrames: 10,
        fromPos: [-3.2, 3.4, 10.8],
        toPos: [2.2, 3.3, 10.0],
        lookAt: [0.4, 2.5, -2.0],
        fovStart: 60,
        fovEnd: 56,
      },
      {
        id: 's3b_sprint_to_jet',
        startFrame: 1370,
        endFrame: 1555,
        preset: 'actionTrack',
        transitionIn: 'crashZoomOut',
        transitionFrames: 9,
        fromPos: [-3.4, 4.4, 11.8],
        toPos: [2.6, 4.4, 10.2],
        lookAt: [1.8, 2.8, -5.8],
        lookAtEnd: [2.8, 3.4, -8.4],
        fovStart: 60,
        fovEnd: 58,
      },
      {
        id: 's3c_left_behind_alone',
        startFrame: 1555,
        endFrame: 1712,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanLeft',
        transitionFrames: 9,
        fromPos: [-5.2, 3.1, 10.2],
        toPos: [-3.8, 3.2, 9.0],
        lookAt: [-0.4, 3.5, -3.2],
        fovStart: 58,
        fovEnd: 56,
      },

      // ACT 4 [1712..2265]: 1. LİG ÇAMURLU DEPLASMAN -> SIRT ÜSTÜ DÜŞÜŞ -> GS & BJK KAHKAHASI!
      {
        id: 's4a_bandirma_wide',
        startFrame: 1712,
        endFrame: 1915,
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
        id: 's4b_mud_wipeout',
        startFrame: 1915,
        endFrame: 2095,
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
        id: 's4c_rivals_laughing',
        startFrame: 2095,
        endFrame: 2265,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanRight',
        transitionFrames: 9,
        fromPos: [1.4, 4.8, 4.2],
        toPos: [3.2, 5.2, 2.4],
        lookAt: [8.4, 5.5, -5.9],
        fovStart: 56,
        fovEnd: 50,
      },

      // ACT 5 [2265..2760]: GÜN DOĞUMU ALTYAPI DİRİLİŞİ — SÜPER LİG vs 2. LİG!
      {
        id: 's5a_sunrise_rebuild',
        startFrame: 2265,
        endFrame: 2515,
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
        id: 's5b_hero_outro',
        startFrame: 2515,
        endFrame: 2760,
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
  const refPose = evalPoseTimelineV24(f, REF_ACT1_POSES);

  // ACT 1 Ball & Striker Physics
  let ballPos: [number, number, number] = [0, 0.38, 0.2];
  let ballSpin: [number, number, number] = [0, 0, 0];
  let strikerPos: [number, number, number] = [0, 0, 3.6];
  if (f < 268) {
    strikerPos = [0, 0, lerp(4.8, 1.15, easeInOut(f / 268))];
  } else {
    strikerPos = [0.35, 0, 1.15];
  }
  if (f >= MISS_KICK_F && f < FINANCE_START_F) {
    const ft = clamp01((f - MISS_KICK_F) / 92);
    ballPos = [lerp(0, 1.6, ft), lerp(0.38, 9.4, Math.pow(ft, 0.85)), lerp(0.2, -16.5, ft)];
    ballSpin = [-ft * 28, ft * 12, ft * 8];
  }

  const jetTakeoffP = f >= JET_TAKEOFF_F + 10 ? easeInOut((f - (JET_TAKEOFF_F + 10)) / 145) : 0;
  const isMudSlipped = f >= MUD_SLIP_F && f < REBUILD_START_F;
  const slipP = isMudSlipped ? clamp01((f - MUD_SLIP_F) / 24) : 0;

  return (
    <>
      <CinemaDirectorV24 frame={rawFrame} fps={60} shots={shots} impactFrames={IMPACT_FRAMES} shakeMagnitude={0.34} />

      <CinemaLightingV23 preset="darkGlossyBoardroom" />
      <directionalLight
        position={[12, 20, 14]}
        intensity={f >= REBUILD_START_F ? 1.9 : 1.55}
        color={f >= REBUILD_START_F ? '#fde68a' : f >= FINANCE_START_F && f < EXODUS_START_F ? '#fecaca' : '#dbeafe'}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-bias={-0.0004}
      />
      {/* Pixar Dual-Rim Cinema Lighting Rig (Warm Key + Cool Storm/Golden Back Rim!) */}
      <pointLight position={[0, 7.5, 5.0]} intensity={14} distance={28} decay={1.6} color="#fff7ed" />
      <directionalLight
        position={[-14, 14, -14]}
        intensity={f >= REBUILD_START_F ? 1.45 : 1.05}
        color={f >= REBUILD_START_F ? '#facc15' : f >= FINANCE_START_F && f < EXODUS_START_F ? '#f87171' : '#60a5fa'}
      />
      {f >= FINANCE_START_F && f < EXODUS_START_F && (
        <pointLight position={[0, 5.0, -1.0]} intensity={24} distance={20} decay={1.5} color="#ef4444" />
      )}

      {/* WORLD SWITCHER (CHOBANİ STADYUMU vs ÇAMURLU 1. LİG DEPLASMANI) */}
      {isBirinciLig ? (
        <BirinciLigMudStadiumV25 frame={f} />
      ) : (
        <KadikoyRelegationStadiumV25
          frame={f}
          mode={kadikoyMode}
          showRain={true}
          hideGoal={f >= EXODUS_START_F && f < BIRINCI_LIG_START_F}
        />
      )}

      {/* ==================== ACT 1 [0..630]: 90+6' KAÇAN ŞANS & DÜDÜK ==================== */}
      {f < FINANCE_START_F && (
        <>
          <SoccerBall3D position={ballPos} spin={ballSpin} glowTrail={f >= MISS_KICK_F && f < 405} />
          <GrassSprayBurst3D frame={f} position={[0.1, 0.05, 0.35]} active={f >= MISS_KICK_F - 2 && f < MISS_KICK_F + 36} />
          {/* Greenwood #11 in Fenerbahçe Çubuklu blasting the 90+6' chance over the bar! */}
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
            mood={f >= 350 ? 'crying' : 'fireRage'}
            mouthOpen={f >= MISS_KICK_F && f < 440 ? 0.78 : 0}
            autoSpeakerLife={false}
          />
          {/* Rival Goalkeeper celebrating */}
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
            pose={f >= 360 ? 'cheerBounce' : 'gkReadyCrouch'}
            mood={f >= 360 ? 'hype' : 'sus'}
            autoSpeakerLife={false}
            boneProps={{
              rightHand: <GoalkeeperGlove3D color="#22c55e" palmColor="#ffffff" side="right" />,
              leftHand: <GoalkeeperGlove3D color="#22c55e" palmColor="#ffffff" side="left" />,
            }}
          />
          {/* Referee blowing the Full-Time Relegation Whistle */}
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
            mouthOpen={f >= WHISTLE_FULLTIME_F - 8 && f < 490 ? 0.24 : 0}
            autoSpeakerLife={false}
            boneProps={{
              faceFront: f >= WHISTLE_FULLTIME_F - 8 && f < 490 ? <RefereeWhistle3D frame={f} blowing={true} /> : undefined,
            }}
          />
          <ShockwaveDomeV20 frame={rawFrame} triggerFrame={MISS_KICK_F} durationFrames={32} position={[0, 0.5, 0.2]} color="#ef4444" maxRadius={5.0} />
          <ShockwaveDomeV20 frame={rawFrame} triggerFrame={RELEGATED_DROP_F} durationFrames={45} position={[0, 1.5, -2.0]} color="#dc2626" maxRadius={11.0} />
        </>
      )}

      {/* ==================== ACT 2 [630..1190]: -100M€ MALİ KRİZ + AKAN ÇATI ==================== */}
      {f >= FINANCE_START_F && f < EXODUS_START_F && (
        <>
          {f < WATERFALL_CUT_F ? (
            <>
              <group position={[0, 0, -3.4]} scale={0.78}>
                <FinancialCrashChart3D frame={f} position={[0, 0, 0]} progress={easeOut((f - FINANCE_START_F) / 160)} />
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
                position={[lerp(1.4, 5.2, easeInOut((f - FINANCE_START_F) / 240)), 0, 1.0]}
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
              <LeakingRoofWaterfall3D frame={f} position={[1.8, 0, -2.2]} active={true} />
              <Umbrella3D color="#0f2964" position={[-0.75, 1.75, -0.18]} />
              <CinemaActorV24
                position={[-1.4, 0, -0.4]}
                rotation={[0, 0.25, 0]}
                scale={1.02}
                outfitPreset="suitNavy"
                headwear="shortQuiff"
                shirtColor="#0f172a"
                pantsColor="#0f172a"
                shoeColor="#111827"
                skinColor="#f2cca8"
                hairColor="#94a3b8"
                pose="idle"
                mood="panicked"
                mouthOpen={0.68}
                autoSpeakerLife={false}
              />
              <CinemaActorV24
                position={[4.2, 0, 0.4]}
                rotation={[0, -0.45, 0]}
                scale={1.0}
                outfitPreset="fbMatchKit"
                jerseyNumber="10"
                headwear="cap"
                shirtColor="#facc15"
                pantsColor="#0f2964"
                shoeColor="#111827"
                skinColor="#c98e62"
                pose="facepalm"
                mood="crying"
                autoSpeakerLife={false}
              />
            </>
          )}
        </>
      )}

      {/* ==================== ACT 3 [1190..1712]: YILDIZLARIN KAÇIŞI & ÖZEL TRANSFER UÇAĞI ==================== */}
      {f >= EXODUS_START_F && f < BIRINCI_LIG_START_F && (
        <>
          <TurkishTransferJet3D frame={f} position={[3.6, 2.7, -10.8]} takeoffProgress={jetTakeoffP} />
          {/* #11 Greenwood, #33 Archie Brown, #37 Skriniar & GK sprinting with suitcases to the jet! */}
          {[
            {sx: -1.4, sz: 2.6, ex: 1.6, ez: -5.4, delay: 0, num: '11', skin: '#8d5524', hair: 'shortQuiff' as const, hairCol: '#14110f', caseCol: '#facc15', preset: 'fbMatchKit' as const, shirt: '#facc15'},
            {sx: 1.6, sz: 2.2, ex: 4.8, ez: -5.8, delay: 14, num: '33', skin: '#6b3e26', hair: 'shortQuiff' as const, hairCol: '#111111', caseCol: '#1d4ed8', preset: 'fbMatchKit' as const, shirt: '#facc15'},
            {sx: -2.0, sz: -0.8, ex: -1.6, ez: -6.4, delay: 24, num: '37', skin: '#f2cca8', hair: 'shortQuiff' as const, hairCol: '#4a2e1b', caseCol: '#0f172a', preset: 'fbMatchKit' as const, shirt: '#facc15'},
            {sx: 3.4, sz: -0.6, ex: 7.4, ez: -6.8, delay: 34, num: '1', skin: '#e8be96', hair: 'shortQuiff' as const, hairCol: '#3a2417', caseCol: '#dc2626', preset: 'sportJersey' as const, shirt: '#15803d'},
          ].map((st, idx) => {
            const lf = f - (EXODUS_START_F + 18 + st.delay);
            const sp = clamp01(lf / 255);
            if (f >= JET_TAKEOFF_F + 6) return null;
            const px = lerp(st.sx, st.ex, easeInOut(sp));
            const pz = lerp(st.sz, st.ez, easeInOut(sp));
            const rotY = Math.atan2(st.ex - st.sx, st.ez - st.sz);
            return (
              <CinemaActorV24
                key={idx}
                position={[px, 0, pz]}
                rotation={[0, rotY, 0]}
                scale={1.0}
                outfitPreset={st.preset}
                jerseyNumber={st.num}
                headwear={st.hair}
                shirtColor={st.shirt}
                pantsColor="#0f2964"
                shoeColor="#111827"
                skinColor={st.skin}
                hairColor={st.hairCol}
                pose={lf > 0 ? 'run' : 'shocked'}
                mood={lf > 0 ? 'panicked' : 'shocked'}
                mouthOpen={0.45}
                phaseOffset={idx * 1.4}
                autoSpeakerLife={false}
                boneProps={{rightHand: <RollingSuitcase3D color={st.caseCol} />}}
              />
            );
          })}

          {/* COMEDY-GOLD: Lone #8 veteran left behind in the pouring rain under his black umbrella as the jet blasts off! */}
          <Umbrella3D color="#111827" position={[-2.9, 1.85, 2.25]} />
          <CinemaActorV24
            position={[-3.6, 0, 2.0]}
            rotation={[0, f >= JET_TAKEOFF_F ? 0.35 : 0.18, 0]}
            scale={1.04}
            outfitPreset="fbMatchKit"
            jerseyNumber="8"
            headwear="shortQuiff"
            shirtColor="#facc15"
            pantsColor="#0f2964"
            shoeColor="#111827"
            skinColor="#f2cca8"
            hairColor="#4a2e1b"
            pose="idle"
            mood={f >= JET_TAKEOFF_F ? 'sad' : 'curious'}
            mouthOpen={0.18}
            autoSpeakerLife={false}
          />
        </>
      )}

      {/* ==================== ACT 4 [1712..2265]: 1. LİG ÇAMURU + GÜLEN GS & BJK TARAFTARLARI! ==================== */}
      {isBirinciLig && (
        <>
          <SoccerBall3D
            position={
              isMudSlipped
                ? [lerp(-0.2, -3.8, easeOut(slipP)), 0.38 + Math.sin(slipP * Math.PI) * 1.4, lerp(0.5, -2.5, slipP)]
                : [0, 0.38, lerp(3.4, 0.5, clamp01((f - BIRINCI_LIG_START_F) / 215))]
            }
            spin={[f * 0.25, 0, 0]}
          />
          <MudSplashBurst3D frame={f} triggerFrame={MUD_SLIP_F} position={[-0.2, 0.1, 0.5]} />

          {/* FB #11 cleanly flipping FLAT ON HIS BACK onto the Bandırma mud puddle! */}
          <CinemaActorV24
            position={[
              -0.2,
              isMudSlipped ? lerp(0.0, 0.58, easeOut(slipP)) : 0,
              isMudSlipped ? lerp(0.5, 1.85, easeOut(slipP)) : lerp(4.2, 0.6, clamp01((f - BIRINCI_LIG_START_F) / 215)),
            ]}
            rotation={[isMudSlipped ? -easeOut(slipP) * (Math.PI * 0.48) : 0, Math.PI, 0]}
            scale={1.04}
            outfitPreset="fbMatchKit"
            jerseyNumber="11"
            headwear="shortQuiff"
            shirtColor="#facc15"
            pantsColor="#78350f"
            shoeColor="#451a03"
            skinColor="#8d5524"
            hairColor="#14110f"
            pose={isMudSlipped ? 'shockedBackstep' : 'footballDribbleLean'}
            mood={isMudSlipped ? 'crying' : 'panicked'}
            mouthOpen={isMudSlipped ? 0.8 : 0.3}
            autoSpeakerLife={false}
          />

          {/* 2 Bandırma 1. Lig defenders laughing at the mud wipeout */}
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

          {/* GALATASARAY (#9 SARI-KIRMIZI) & BEŞİKTAŞ (#10 SİYAH-BEYAZ) TARAFTARLARI VIP BALKONDA KUPALARLA GÜLÜYOR!! */}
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

      {/* ==================== ACT 5 [2265..2760]: GÜN DOĞUMU ALTYAPI DİRİLİŞİ FİNALİ! ==================== */}
      {f >= REBUILD_START_F && (
        <>
          <ChampionSpotlight3D frame={f} position={[-0.4, 0, -0.8]} active={true} />
          <EnergyAuraV20 frame={f} position={[-0.4, 0, -0.4]} color="#facc15" secondaryColor="#38bdf8" scale={0.78} intensity={0.34} />
          <group position={[2.25, 0, -4.6]} rotation={[0, -0.28, 0]} scale={0.72}>
            <TurkishRebuildSignpost3D frame={f} position={[0, 0, 0]} />
          </group>
          <SoccerBall3D position={[0, 0.38, 1.35]} spin={[0, f * 0.04, 0]} />
          {/* 3 Determined FB Academy Kids (#19, #23, #53) */}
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
        bloomStrength={f >= REBUILD_START_F ? 0.2 : f >= FINANCE_START_F && f < EXODUS_START_F ? 0.28 : 0.22}
        bloomThreshold={1.22}
        bloomRadius={0.46}
        motionBlur={optics.motionBlur}
        zoomBlur={optics.zoomBlur}
        saturation={f >= REBUILD_START_F ? 1.24 : isBirinciLig ? 1.08 : 1.18}
        contrast={1.1}
        sharpen={0.26}
        vignette={f >= FINANCE_START_F && f < EXODUS_START_F ? 0.25 : 0.19}
        warmth={
          f >= REBUILD_START_F
            ? 0.065
            : f >= FINANCE_START_F && f < EXODUS_START_F
              ? 0.045
              : -0.02
        }
        chromatic={
          0.001 +
          optics.chromaticBoost +
          (f >= RELEGATED_DROP_F && f < RELEGATED_DROP_F + 75 ? 0.0028 : 0)
        }
      />
    </>
  );
};

export const FBRelegatedV25: React.FC = () => {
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
    frame > MANIFEST.totalFrames - 28 ? Math.max(0, (MANIFEST.totalFrames - frame) / 28) : 1;
  const bgmVolume = (isSpeaking ? 0.15 : 0.25) * endFade;

  const letterboxPx =
    frame < RELEGATED_DROP_F
      ? 60
      : frame < RELEGATED_DROP_F + 14
        ? Math.round(60 * (1 - easeOut((frame - RELEGATED_DROP_F) / 14)))
        : 0;

  const hudMode: 'live' | 'relegated' | 'crisis' | 'exodus' | 'lig1' | 'rebuild' =
    frame >= REBUILD_START_F
      ? 'rebuild'
      : frame >= BIRINCI_LIG_START_F
        ? 'lig1'
        : frame >= EXODUS_START_F
          ? 'exodus'
          : frame >= FINANCE_START_F
            ? 'crisis'
            : frame >= RELEGATED_DROP_F
              ? 'relegated'
              : 'live';

  const hudPulse =
    (frame >= RELEGATED_DROP_F && frame < RELEGATED_DROP_F + 20) ||
    (frame >= FINANCE_START_F && frame < FINANCE_START_F + 20)
      ? 1 + Math.sin(((frame % 20) / 20) * Math.PI) * 0.14
      : 1;

  const stamp =
    frame >= RELEGATED_DROP_F && frame < RELEGATED_DROP_F + 80
      ? {text: 'KÜME DÜŞTÜ!!', color: '#ef4444', border: '#0f172a', start: RELEGATED_DROP_F, dur: 80}
      : frame >= FINANCE_START_F + 28 && frame < FINANCE_START_F + 102
        ? {text: '-100M € KRİZ!', color: '#facc15', border: '#7f1d1d', start: FINANCE_START_F + 28, dur: 74}
        : frame >= EXODUS_START_F + 30 && frame < EXODUS_START_F + 100
          ? {text: 'YILDIZLAR KAÇTI!', color: '#38bdf8', border: '#0f172a', start: EXODUS_START_F + 30, dur: 70}
          : frame >= MUD_SLIP_F && frame < MUD_SLIP_F + 72
            ? {text: '1. LİG ÇAMURU!', color: '#fbbf24', border: '#451a03', start: MUD_SLIP_F, dur: 72}
            : frame >= REBUILD_START_F + 40 && frame < REBUILD_START_F + 115
              ? {text: 'GERİ DÖNER Mİ?', color: '#fef08a', border: '#0f2964', start: REBUILD_START_F + 40, dur: 75}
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
    (frame >= FINANCE_START_F + 20 && frame < FINANCE_START_F + 56) ||
    (frame >= MUD_SLIP_F && frame < MUD_SLIP_F + 30);

  const edgeGlow =
    frame >= FINANCE_START_F && frame < EXODUS_START_F
      ? `rgba(239, 68, 68, ${0.22 + Math.sin(frame * 0.32) * 0.09})`
      : frame >= RELEGATED_DROP_F && frame < FINANCE_START_F
        ? `rgba(220, 38, 38, 0.24)`
        : null;

  const whooshFrames = [154, 244, 394, 477, 629, 919, 1189, 1369, 1554, 1711, 1914, 2094, 2264, 2514];

  return (
    <AbsoluteFill style={{backgroundColor: '#050a18'}}>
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
        <FbRelegatedStage3D />
      </ThreeCanvas>

      {letterboxPx > 0 && (
        <>
          <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: letterboxPx, backgroundColor: '#020617', pointerEvents: 'none'}} />
          <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: letterboxPx, backgroundColor: '#020617', pointerEvents: 'none'}} />
        </>
      )}

      {edgeGlow && (
        <AbsoluteFill style={{pointerEvents: 'none', boxShadow: `inset 0 0 130px 28px ${edgeGlow}`}} />
      )}

      {showSpeedLines && <MangaSpeedLines frame={frame} opacity={0.36} />}
      <AnimeImpactFrameV20
        triggerFrames={[MISS_KICK_F, RELEGATED_DROP_F, FINANCE_START_F + 25, MUD_SLIP_F]}
        durationFrames={4}
      />

      {/* ==================== CANLI YAYIN SKOR / KRİZ BANDI ==================== */}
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
            hudMode === 'crisis' || hudMode === 'relegated'
              ? 'linear-gradient(90deg, rgba(127,29,29,0.94), rgba(15,23,42,0.92))'
              : hudMode === 'lig1'
                ? 'linear-gradient(90deg, rgba(30,41,59,0.94), rgba(69,26,3,0.92))'
                : 'linear-gradient(90deg, rgba(11,29,74,0.94), rgba(15,23,42,0.9))',
          border:
            hudMode === 'rebuild' || hudMode === 'live'
              ? '3px solid #facc15'
              : hudMode === 'lig1'
                ? '3px solid #94a3b8'
                : '3px solid #ef4444',
          boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
          transform: `scale(${hudPulse})`,
          transformOrigin: 'left center',
          fontFamily: '"Arial Black", Impact, system-ui, sans-serif',
        }}
      >
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: '50%',
            backgroundColor: hudMode === 'rebuild' ? '#facc15' : '#ef4444',
            boxShadow: `0 0 12px ${hudMode === 'rebuild' ? '#facc15' : '#ef4444'}`,
            opacity: Math.sin(frame * 0.22) > -0.3 ? 1 : 0.35,
          }}
        />
        <span style={{color: '#facc15', fontSize: 28, letterSpacing: 0.8}}>
          {hudMode === 'crisis'
            ? 'MALİ KRİZ'
            : hudMode === 'exodus'
              ? 'TRANSFER'
              : hudMode === 'lig1'
                ? 'BANDIRMA'
                : 'FB'}
        </span>
        <span
          style={{
            backgroundColor: '#020617',
            color: hudMode === 'crisis' ? '#ef4444' : hudMode === 'exodus' ? '#38bdf8' : '#ffffff',
            fontSize: 30,
            padding: '4px 14px',
            borderRadius: 10,
            border: '2px solid rgba(250,204,21,0.45)',
          }}
        >
          {hudMode === 'crisis'
            ? '-100M €'
            : hudMode === 'exodus'
              ? '4 AYRILIK'
              : hudMode === 'lig1'
                ? '2 - 0'
                : '0 - 1'}
        </span>
        <span
          style={{
            color:
              hudMode === 'rebuild'
                ? '#facc15'
                : hudMode === 'exodus' || hudMode === 'lig1'
                  ? '#93c5fd'
                  : '#fca5a5',
            fontSize: 24,
            letterSpacing: 0.6,
          }}
        >
          {hudMode === 'live'
            ? "90+6' • 16."
            : hudMode === 'relegated'
              ? 'KÜME DÜŞTÜ'
              : hudMode === 'crisis'
                ? 'ÇÖKÜŞ'
                : hudMode === 'exodus'
                  ? 'KAÇIŞ'
                  : hudMode === 'lig1'
                    ? '1. LİG'
                    : 'DİRİLİŞ?'}
        </span>
      </div>

      {/* ==================== KİNETİK ETKİ DAMGALARI ==================== */}
      {stamp && stampStyle && (
        <div
          style={{
            position: 'absolute',
            top: 265,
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
              fontSize: stamp.text === 'KÜME DÜŞTÜ!!' ? 96 : 80,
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

      {/* ==================== MASTER AUDIO & YUMUŞAK DENGELİ SİNEMA SFX ==================== */}
      <Audio src={staticFile('audio/fb_relegated_v25/bgm_master.wav')} volume={bgmVolume} />
      <Audio src={staticFile('audio/fb_relegated_v25/vo_master.wav')} volume={1.0} />

      <Sequence from={0} durationInFrames={265}>
        <Audio src={staticFile('audio/fb_relegated_v25/sfx_stadium_groan.wav')} volume={0.14} />
      </Sequence>

      <Sequence from={WHISTLE_FULLTIME_F} durationInFrames={84}>
        <Audio src={staticFile('audio/fb_relegated_v25/sfx_whistle_fulltime.wav')} volume={0.52} />
      </Sequence>
      <Sequence from={RELEGATED_DROP_F} durationInFrames={130}>
        <Audio src={staticFile('audio/fb_relegated_v25/sfx_bass_drop.wav')} volume={0.48} />
      </Sequence>
      <Sequence from={RELEGATED_DROP_F + 8} durationInFrames={220}>
        <Audio src={staticFile('audio/fb_relegated_v25/sfx_stadium_groan.wav')} volume={0.22} />
      </Sequence>

      <Sequence from={FINANCE_START_F + 18} durationInFrames={144}>
        <Audio src={staticFile('audio/fb_relegated_v25/sfx_finance_crash.wav')} volume={0.46} />
      </Sequence>

      {/* Ultra-Soft Background Rain (ZERO loud water roar!) */}
      <Sequence from={WATERFALL_CUT_F} durationInFrames={265}>
        <Audio src={staticFile('audio/fb_relegated_v25/sfx_rain_waterfall.wav')} volume={0.07} />
      </Sequence>

      <Sequence from={JET_TAKEOFF_F - 15} durationInFrames={180}>
        <Audio src={staticFile('audio/fb_relegated_v25/sfx_jet_takeoff.wav')} volume={0.28} />
      </Sequence>

      <Sequence from={BIRINCI_LIG_START_F} durationInFrames={280}>
        <Audio src={staticFile('audio/fb_relegated_v25/sfx_rain_waterfall.wav')} volume={0.05} />
      </Sequence>
      <Sequence from={MUD_SLIP_F - 2} durationInFrames={105}>
        <Audio src={staticFile('audio/fb_relegated_v25/sfx_mud_splash.wav')} volume={0.34} />
      </Sequence>
      <Sequence from={MUD_SLIP_F} durationInFrames={120}>
        <Audio src={staticFile('audio/fb_relegated_v25/sfx_bass_drop.wav')} volume={0.38} />
      </Sequence>

      <Sequence from={REBUILD_START_F} durationInFrames={130}>
        <Audio src={staticFile('audio/fb_relegated_v25/sfx_bass_drop.wav')} volume={0.38} />
      </Sequence>

      {whooshFrames.map((wf) => (
        <Sequence key={wf} from={wf} durationInFrames={22}>
          <Audio src={staticFile('audio/fb_relegated_v25/sfx_whoosh.wav')} volume={0.18} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
