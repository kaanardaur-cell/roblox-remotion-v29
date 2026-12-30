import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import manifestJson from '../../public/audio/man_utd_relegated_v25/manifest.json';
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
  ChampionshipMudStadiumV25,
  FinancialCrashChart3D,
  LeakingRoofWaterfall3D,
  MudSplashBurst3D,
  OldTraffordStadiumV25,
  RebuildSignpost3D,
  RollingSuitcase3D,
  TransferJet3D,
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
  ParticleBurstV20,
  ShockwaveDomeV20,
} from '../vfx/CinemaVFXV20';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {ViralCaptionsV23, type CaptionLineV23} from '../vfx/ViralCaptionsV23';
import type {ModernFaceMood} from '../components/ModernVectorFace';

interface ManUtdManifest {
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

const MANIFEST = manifestJson as ManUtdManifest;
export const MAN_UTD_RELEGATED_V25_FPS = MANIFEST.fps;
export const MAN_UTD_RELEGATED_V25_DURATION = MANIFEST.totalFrames;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

// ==================== EXACT BEAT TIMINGS SYNCED TO ENGLISH PUCK MANIFEST ====================
// Line 0 [10..620]:  90+6' missed sitter -> final whistle -> RELEGATED!
const MISS_KICK_F = 305;
const WHISTLE_FULLTIME_F = 425;
const RELEGATED_DROP_F = 475;

// Line 1 [635..1181]: -$350M Financial Crash + Old Trafford Leaking Roof Waterfall!
const FINANCE_START_F = 630;
const WATERFALL_CUT_F = 920;

// Line 2 [1196..1742]: Mass Player Exodus -> Rolling Suitcases -> Private Jet Takeoff -> #5 Left Behind!
const EXODUS_START_F = 1190;
const JET_TAKEOFF_F = 1580;

// Line 3 [1757..2257]: Rainy Tuesday Night at Stoke -> Mud Wipeout -> City & Liverpool Rivals Laughing!
const STOKE_START_F = 1750;
const MUD_SLIP_F = 1975;
const RIVALS_CUT_F = 2110;

// Line 4 [2272..2730]: Parachute Payments & Academy Kids Sunrise Rebuild!
const REBUILD_START_F = 2265;

const IMPACT_FRAMES = [MISS_KICK_F, RELEGATED_DROP_F, FINANCE_START_F + 25, MUD_SLIP_F];

// Smooth crossfaded poses for Act 1 Striker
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

const ManUtdStage3D: React.FC = () => {
  const rawFrame = useCurrentFrame();
  const {effectiveFrame: f} = evalHitStopFrameV24(rawFrame, IMPACT_FRAMES, 3);

  // Determine which 3D World Set is active!
  const isStokeWorld = f >= STOKE_START_F && f < REBUILD_START_F;
  const otMode: 'live' | 'relegated' | 'crisis' | 'rebuild' =
    f >= REBUILD_START_F
      ? 'rebuild'
      : f >= FINANCE_START_F
        ? 'crisis'
        : f >= RELEGATED_DROP_F
          ? 'relegated'
          : 'live';

  // ==================== 14-SHOT V5 "CAN ALICI" CINEMA CAMERA EDIT ====================
  const shots: CinemaShotV24[] = useMemo(
    () => [
      // ACT 1 [0..630]: 90+6' MISS & RELEGATION AT RAINY OLD TRAFFORD!
      {
        id: 's1a_ot_wide',
        startFrame: 0,
        endFrame: 175,
        preset: 'orbitReveal',
        transitionIn: 'hardCut',
        fromPos: [-6.4, 5.2, 12.2],
        toPos: [-1.4, 4.0, 10.4],
        lookAt: [0, 2.8, -5.8],
        fovStart: 60,
        fovEnd: 56,
      },
      {
        id: 's1b_sniper_miss',
        startFrame: 175,
        endFrame: 395,
        preset: 'actionTrack',
        transitionIn: 'crashZoomIn',
        transitionFrames: 9,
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

      // ACT 2 [630..1190]: -$350M FINANCIAL MELTDOWN + OLD TRAFFORD LEAKING ROOF WATERFALL!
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
        id: 's2b_leaking_roof_meme',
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

      // ACT 3 [1190..1750]: MASS PLAYER EXODUS -> SUITCASES -> PRIVATE JET -> #5 LEFT ALONE!
      {
        id: 's3a_stars_pack_bags',
        startFrame: 1190,
        endFrame: 1385,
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
        startFrame: 1385,
        endFrame: 1585,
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
        id: 's3c_maguire_left_alone',
        startFrame: 1585,
        endFrame: 1750,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanLeft',
        transitionFrames: 9,
        fromPos: [-5.2, 3.1, 10.2],
        toPos: [-3.8, 3.2, 9.0],
        lookAt: [-0.4, 3.5, -3.2],
        fovStart: 58,
        fovEnd: 56,
      },

      // ACT 4 [1750..2265]: RAINY TUESDAY NIGHT IN STOKE -> MUD WIPEOUT -> RIVALS LAUGHING!
      {
        id: 's4a_stoke_wide',
        startFrame: 1750,
        endFrame: 1940,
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
        startFrame: 1940,
        endFrame: 2110,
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
        startFrame: 2110,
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

      // ACT 5 [2265..2790]: SUNRISE ACADEMY REBUILD — PREMIER LEAGUE vs LEAGUE ONE!
      {
        id: 's5a_sunrise_rebuild',
        startFrame: 2265,
        endFrame: 2545,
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
        startFrame: 2545,
        endFrame: 2790,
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

  // ==================== ACT 1 BALL & STRIKER PHYSICS ====================
  let ballPos: [number, number, number] = [0, 0.38, 0.2];
  let ballSpin: [number, number, number] = [0, 0, 0];
  let strikerPos: [number, number, number] = [0, 0, 3.6];
  if (f < 268) {
    const t = easeInOut(f / 268);
    strikerPos = [0, 0, lerp(4.8, 1.15, t)];
  } else {
    strikerPos = [0.35, 0, 1.15];
  }
  if (f >= MISS_KICK_F && f < FINANCE_START_F) {
    // Blazes heartbreakingly OVER the crossbar into the Stretford End!
    const ft = clamp01((f - MISS_KICK_F) / 92);
    ballPos = [
      lerp(0, 1.6, ft),
      lerp(0.38, 9.4, Math.pow(ft, 0.85)),
      lerp(0.2, -16.5, ft),
    ];
    ballSpin = [-ft * 28, ft * 12, ft * 8];
  }

  // ==================== ACT 3 JET TAKEOFF & EXODUS STARS ====================
  const jetTakeoffP = f >= JET_TAKEOFF_F + 12 ? easeInOut((f - (JET_TAKEOFF_F + 12)) / 155) : 0;

  // ==================== ACT 4 MUD WIPEOUT ====================
  const isMudSlipped = f >= MUD_SLIP_F && f < REBUILD_START_F;
  const slipP = isMudSlipped ? clamp01((f - MUD_SLIP_F) / 24) : 0;

  return (
    <>
      <CinemaDirectorV24
        frame={rawFrame}
        fps={60}
        shots={shots}
        impactFrames={IMPACT_FRAMES}
        shakeMagnitude={0.34}
      />

      <CinemaLightingV23 preset="darkGlossyBoardroom" />
      <directionalLight
        position={[12, 20, 14]}
        intensity={f >= REBUILD_START_F ? 1.95 : 1.55}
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
      <pointLight position={[0, 7.5, 5.0]} intensity={14} distance={28} decay={1.6} color="#fff7ed" />
      {f >= FINANCE_START_F && f < EXODUS_START_F && (
        <pointLight position={[0, 5.0, -1.0]} intensity={26} distance={20} decay={1.5} color="#ef4444" />
      )}

      {/* ==================== WORLD SWITCHER (OLD TRAFFORD vs MUDDY STOKE) ==================== */}
      {isStokeWorld ? (
        <ChampionshipMudStadiumV25 frame={f} />
      ) : (
        <OldTraffordStadiumV25
          frame={f}
          mode={otMode}
          showRain={true}
          hideGoal={f >= EXODUS_START_F && f < STOKE_START_F}
        />
      )}

      {/* ==================== ACT 1 [0..630]: 90+6' MISSED CHANCE & FULL-TIME WHISTLE ==================== */}
      {f < FINANCE_START_F && (
        <>
          <SoccerBall3D position={ballPos} spin={ballSpin} glowTrail={f >= MISS_KICK_F && f < 405} />
          <GrassSprayBurst3D
            frame={f}
            position={[0.1, 0.05, 0.35]}
            active={f >= MISS_KICK_F - 2 && f < MISS_KICK_F + 36}
          />
          {/* Man Utd Striker #9 blazing the last-minute chance over the bar! */}
          <CinemaActorV24
            position={strikerPos}
            rotation={[0, Math.PI, 0]}
            scale={1.04}
            outfitPreset="sportJersey"
            jerseyNumber="9"
            headwear="shortQuiff"
            shirtColor="#b91c1c"
            pantsColor="#f8fafc"
            shoeColor="#111827"
            skinColor="#f2cca8"
            hairColor="#5c3a21"
            pose={strikerPose.pose}
            blendFromPose={strikerPose.blendFromPose}
            blendAlpha={strikerPose.blendAlpha}
            mood={f >= 350 ? 'crying' : 'fireRage'}
            mouthOpen={f >= MISS_KICK_F && f < 440 ? 0.78 : 0}
            autoSpeakerLife={false}
          />
          {/* Rival Goalkeeper watching it sail over & celebrating */}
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
          {/* Referee blowing the ruthless Full-Time Relegation Whistle! */}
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
              faceFront:
                f >= WHISTLE_FULLTIME_F - 8 && f < 490 ? (
                  <RefereeWhistle3D frame={f} blowing={true} />
                ) : undefined,
            }}
          />
          <ShockwaveDomeV20
            frame={rawFrame}
            triggerFrame={MISS_KICK_F}
            durationFrames={32}
            position={[0, 0.5, 0.2]}
            color="#ef4444"
            maxRadius={5.0}
          />
          <ShockwaveDomeV20
            frame={rawFrame}
            triggerFrame={RELEGATED_DROP_F}
            durationFrames={45}
            position={[0, 1.5, -2.0]}
            color="#dc2626"
            maxRadius={11.0}
          />
        </>
      )}

      {/* ==================== ACT 2 [630..1190]: -$350M CRASH + OLD TRAFFORD LEAKING ROOF ==================== */}
      {f >= FINANCE_START_F && f < EXODUS_START_F && (
        <>
          {f < WATERFALL_CUT_F ? (
            <>
              <group position={[0, 0, -3.4]} scale={0.78}>
                <FinancialCrashChart3D
                  frame={f}
                  position={[0, 0, 0]}
                  progress={easeOut((f - FINANCE_START_F) / 160)}
                />
              </group>
              {/* Panicked Man Utd Club Executive right in front-left of the plunging -$350M chart! */}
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
              {/* Sponsor Executive in navy suit walking out briskly with golden briefcase in clear view! */}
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
              <ParticleBurstV20
                frame={rawFrame}
                triggerFrame={FINANCE_START_F + 25}
                position={[0, 2.6, -2.5]}
                colors={['#ef4444', '#facc15', '#22c55e']}
                count={44}
                speed={11.5}
                durationFrames={68}
              />
            </>
          ) : (
            <>
              {/* ICONIC OLD TRAFFORD LEAKING ROOF WATERFALL MEME + WET FLOOR CONE!! */}
              <LeakingRoofWaterfall3D frame={f} position={[1.8, 0, -2.2]} active={true} />
              {/* Upright Red Umbrella held cleanly in the executive's hand (idle pose — zero arm/handle clip!) */}
              <Umbrella3D color="#dc2626" position={[-0.75, 1.75, -0.18]} />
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
              {/* Second horrified United fan looking up at the waterfall roof */}
              <CinemaActorV24
                position={[4.2, 0, 0.4]}
                rotation={[0, -0.45, 0]}
                scale={1.0}
                outfitPreset="sportJersey"
                jerseyNumber="7"
                headwear="cap"
                shirtColor="#b91c1c"
                pantsColor="#111827"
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

      {/* ==================== ACT 3 [1190..1750]: MASS PLAYER EXODUS & TRANSFER PRIVATE JET (ZERO CLIPPING!) ==================== */}
      {f >= EXODUS_START_F && f < STOKE_START_F && (
        <>
          <TransferJet3D
            frame={f}
            position={[3.6, 2.7, -10.8]}
            takeoffProgress={jetTakeoffP}
          />
          {/* 4 Star Players (#8 Bruno, #37 Mainoo, #17 Garnacho, #24 Onana) spaced >= 2.7u apart sprinting to the Jet! */}
          {[
            {sx: -1.4, sz: 2.6, ex: 1.6, ez: -5.4, delay: 0, num: '8', skin: '#e8be96', hair: 'shortQuiff' as const, hairCol: '#291c12', caseCol: '#dc2626', shirt: '#b91c1c'},
            {sx: 1.6, sz: 2.2, ex: 4.8, ez: -5.8, delay: 14, num: '37', skin: '#7c4a26', hair: 'shortQuiff' as const, hairCol: '#111111', caseCol: '#1d4ed8', shirt: '#b91c1c'},
            {sx: -2.0, sz: -0.8, ex: -1.6, ez: -6.4, delay: 26, num: '17', skin: '#f2cca8', hair: 'messyNoGlasses' as const, hairCol: '#d4a359', caseCol: '#0f172a', shirt: '#b91c1c'},
            {sx: 3.4, sz: -0.6, ex: 7.4, ez: -6.8, delay: 38, num: '24', skin: '#6b3e26', hair: 'none' as const, hairCol: '#111111', caseCol: '#eab308', shirt: '#15803d'},
          ].map((st, idx) => {
            const lf = f - (EXODUS_START_F + 20 + st.delay);
            const sp = clamp01(lf / 270);
            if (f >= JET_TAKEOFF_F + 8) return null; // Boarded the jet!
            const px = lerp(st.sx, st.ex, easeInOut(sp));
            const pz = lerp(st.sz, st.ez, easeInOut(sp));
            const rotY = Math.atan2(st.ex - st.sx, st.ez - st.sz);
            return (
              <CinemaActorV24
                key={idx}
                position={[px, 0, pz]}
                rotation={[0, rotY, 0]}
                scale={1.0}
                outfitPreset="sportJersey"
                jerseyNumber={st.num}
                headwear={st.hair}
                shirtColor={st.shirt}
                pantsColor="#f8fafc"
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

          {/* COMEDY-GOLD: Lone #5 Defender cleanly to the left under his upright black umbrella while the Jet blasts off! */}
          <Umbrella3D color="#111827" position={[-2.9, 1.85, 2.25]} />
          <CinemaActorV24
            position={[-3.6, 0, 2.0]}
            rotation={[0, f >= JET_TAKEOFF_F ? 0.35 : 0.18, 0]}
            scale={1.04}
            outfitPreset="sportJersey"
            jerseyNumber="5"
            headwear="shortQuiff"
            shirtColor="#b91c1c"
            pantsColor="#f8fafc"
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

      {/* ==================== ACT 4 [1750..2265]: RAINY TUESDAY NIGHT IN STOKE + RIVALS LAUGHING! ==================== */}
      {isStokeWorld && (
        <>
          <SoccerBall3D
            position={
              isMudSlipped
                ? [lerp(-0.2, -3.8, easeOut(slipP)), 0.38 + Math.sin(slipP * Math.PI) * 1.4, lerp(0.5, -2.5, slipP)]
                : [0, 0.38, lerp(3.4, 0.5, clamp01((f - STOKE_START_F) / 210))]
            }
            spin={[f * 0.25, 0, 0]}
          />
          <MudSplashBurst3D frame={f} triggerFrame={MUD_SLIP_F} position={[-0.2, 0.1, 0.5]} />

          {/* Man Utd Star #9 cleanly resting ON TOP of the giant Stoke mud puddle when flipped on his back! */}
          <CinemaActorV24
            position={[
              -0.2,
              isMudSlipped ? lerp(0.0, 0.58, easeOut(slipP)) : 0,
              isMudSlipped ? lerp(0.5, 1.85, easeOut(slipP)) : lerp(4.2, 0.6, clamp01((f - STOKE_START_F) / 210)),
            ]}
            rotation={[isMudSlipped ? -easeOut(slipP) * (Math.PI * 0.48) : 0, Math.PI, 0]}
            scale={1.04}
            outfitPreset="sportJersey"
            jerseyNumber="9"
            headwear="shortQuiff"
            shirtColor="#b91c1c"
            pantsColor="#78350f"
            shoeColor="#451a03"
            skinColor="#f2cca8"
            pose={isMudSlipped ? 'shockedBackstep' : 'footballDribbleLean'}
            mood={isMudSlipped ? 'crying' : 'panicked'}
            mouthOpen={isMudSlipped ? 0.8 : 0.3}
            autoSpeakerLife={false}
          />

          {/* 2 Tough Stoke Defenders cheering & laughing at the mud wipeout! */}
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
              shirtColor="#e2e8f0"
              pantsColor="#dc2626"
              shoeColor="#111827"
              skinColor={def.skin}
              pose={isMudSlipped ? 'villainLaugh' : 'idle'}
              mood={isMudSlipped ? 'hype' : 'smug'}
              mouthOpen={isMudSlipped ? 0.65 : 0.1}
              phaseOffset={i * 2.0}
              autoSpeakerLife={false}
            />
          ))}

          {/* RIVAL FANS (SKY-BLUE MAN CITY #9 + RED LIVERPOOL #11) LAUGHING FROM THE GOLDEN VIP BALCONY WITH TROPHIES!! */}
          <CinemaActorV24
            position={[7.2, 3.88, -6.5]}
            rotation={[0, -0.55, 0]}
            scale={1.04}
            outfitPreset="sportJersey"
            jerseyNumber="9"
            headwear="shortQuiff"
            shirtColor="#0284c7"
            pantsColor="#f8fafc"
            shoeColor="#0f172a"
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
            jerseyNumber="11"
            headwear="messyNoGlasses"
            shirtColor="#b91c1c"
            pantsColor="#991b1b"
            shoeColor="#f8fafc"
            skinColor="#c98e62"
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

      {/* ==================== ACT 5 [2265..2790]: SUNRISE ACADEMY REBUILD FINALE! ==================== */}
      {f >= REBUILD_START_F && (
        <>
          <ChampionSpotlight3D frame={f} position={[-0.4, 0, -0.8]} active={true} />
          <group position={[2.25, 0, -4.6]} rotation={[0, -0.28, 0]} scale={0.72}>
            <RebuildSignpost3D frame={f} position={[0, 0, 0]} />
          </group>
          <SoccerBall3D position={[0, 0.38, 1.35]} spin={[0, f * 0.04, 0]} />
          {/* 3 Determined Man Utd Academy Kids (#37, #42, #51) under the dramatic Manchester sunrise! */}
          <CinemaActorV24
            position={[-0.4, 0, -0.4]}
            rotation={[0, 0.08, 0]}
            scale={1.02}
            outfitPreset="sportJersey"
            jerseyNumber="37"
            headwear="shortQuiff"
            shirtColor="#b91c1c"
            pantsColor="#111827"
            shoeColor="#facc15"
            skinColor="#7c4a26"
            hairColor="#111111"
            pose="footballPenaltyStance"
            mood="fireRage"
            mouthOpen={0}
            autoSpeakerLife={false}
          />
          <CinemaActorV24
            position={[-3.2, 0, -1.6]}
            rotation={[0, 0.25, 0]}
            scale={0.95}
            outfitPreset="sportJersey"
            jerseyNumber="42"
            headwear="messyNoGlasses"
            shirtColor="#b91c1c"
            pantsColor="#111827"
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
            outfitPreset="sportJersey"
            jerseyNumber="51"
            headwear="shortQuiff"
            shirtColor="#b91c1c"
            pantsColor="#111827"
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

      {/* Engine V24 GPU Cinema Pipeline — Dynamic Per-Act Color Grading (Zero Neck Bloom!) */}
      <CinemaPipelineV24
        enableAO={true}
        aoIntensity={0.36}
        aoRadius={0.44}
        bloomStrength={f >= REBUILD_START_F ? 0.2 : f >= FINANCE_START_F && f < EXODUS_START_F ? 0.28 : 0.22}
        bloomThreshold={1.22}
        bloomRadius={0.46}
        motionBlur={optics.motionBlur}
        zoomBlur={optics.zoomBlur}
        saturation={f >= REBUILD_START_F ? 1.24 : isStokeWorld ? 1.08 : 1.18}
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

export const ManUtdRelegatedV25: React.FC = () => {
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
    frame > MANIFEST.totalFrames - 28
      ? Math.max(0, (MANIFEST.totalFrames - frame) / 28)
      : 1;
  const bgmVolume = (isSpeaking ? 0.15 : 0.25) * endFade;

  // IMAX Cinema Letterbox Matte (0..475) that SNAPS WIDE OPEN on the RELEGATED drop!
  const letterboxPx =
    frame < RELEGATED_DROP_F
      ? 60
      : frame < RELEGATED_DROP_F + 14
        ? Math.round(60 * (1 - easeOut((frame - RELEGATED_DROP_F) / 14)))
        : 0;

  // Live Broadcast Top-Left HUD State (switches cleanly across ALL 5 ACTS!)
  const hudMode: 'live' | 'relegated' | 'crisis' | 'exodus' | 'stoke' | 'rebuild' =
    frame >= REBUILD_START_F
      ? 'rebuild'
      : frame >= STOKE_START_F
        ? 'stoke'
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

  // Crisp Upper-Zone Kinetic Stamps (NEVER overlapping captions at bottom: 245px!)
  const stamp =
    frame >= RELEGATED_DROP_F && frame < RELEGATED_DROP_F + 80
      ? {text: 'RELEGATED!!', color: '#ef4444', border: '#18181b', start: RELEGATED_DROP_F, dur: 80}
      : frame >= FINANCE_START_F + 28 && frame < FINANCE_START_F + 102
        ? {text: '-$350M CRASH!', color: '#facc15', border: '#7f1d1d', start: FINANCE_START_F + 28, dur: 74}
        : frame >= EXODUS_START_F + 30 && frame < EXODUS_START_F + 100
          ? {text: 'MASS EXODUS!', color: '#38bdf8', border: '#0f172a', start: EXODUS_START_F + 30, dur: 70}
          : frame >= MUD_SLIP_F && frame < MUD_SLIP_F + 72
            ? {text: 'STOKE AWAY!', color: '#fbbf24', border: '#451a03', start: MUD_SLIP_F, dur: 72}
            : frame >= REBUILD_START_F + 40 && frame < REBUILD_START_F + 115
              ? {text: 'SURVIVE OR SINK?', color: '#fef08a', border: '#7f1d1d', start: REBUILD_START_F + 40, dur: 75}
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

  const whooshFrames = [174, 394, 477, 629, 919, 1189, 1384, 1584, 1749, 1939, 2109, 2264, 2544];

  return (
    <AbsoluteFill style={{backgroundColor: '#070b14'}}>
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
        <ManUtdStage3D />
      </ThreeCanvas>

      {/* IMAX Letterbox Bars (0..475) that SNAP OPEN on RELEGATED! */}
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

      {/* ==================== LIVE BROADCAST SCOREBOARD / CRISIS HUD ==================== */}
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
              : hudMode === 'stoke'
                ? 'linear-gradient(90deg, rgba(30,41,59,0.94), rgba(69,26,3,0.92))'
                : 'linear-gradient(90deg, rgba(153,27,27,0.92), rgba(15,23,42,0.9))',
          border:
            hudMode === 'rebuild'
              ? '3px solid #facc15'
              : hudMode === 'stoke'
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
        <span style={{color: '#ffffff', fontSize: 28, letterSpacing: 0.8}}>
          {hudMode === 'crisis'
            ? 'FINANCES'
            : hudMode === 'exodus'
              ? 'TRANSFERS'
              : hudMode === 'stoke'
                ? 'STOKE'
                : 'MUN'}
        </span>
        <span
          style={{
            backgroundColor: '#020617',
            color: hudMode === 'crisis' ? '#ef4444' : hudMode === 'exodus' ? '#38bdf8' : '#ffffff',
            fontSize: 30,
            padding: '4px 14px',
            borderRadius: 10,
            border: '2px solid rgba(239,68,68,0.5)',
          }}
        >
          {hudMode === 'crisis'
            ? '-$350M'
            : hudMode === 'exodus'
              ? '4 OUT'
              : hudMode === 'stoke'
                ? '2 - 0'
                : '0 - 1'}
        </span>
        <span
          style={{
            color:
              hudMode === 'rebuild'
                ? '#facc15'
                : hudMode === 'exodus' || hudMode === 'stoke'
                  ? '#93c5fd'
                  : '#fca5a5',
            fontSize: 25,
            letterSpacing: 0.6,
          }}
        >
          {hudMode === 'live'
            ? "90+6' • 18TH"
            : hudMode === 'relegated'
              ? 'RELEGATED'
              : hudMode === 'crisis'
                ? 'MELTDOWN'
                : hudMode === 'exodus'
                  ? 'MASS EXODUS'
                  : hudMode === 'stoke'
                    ? 'CHAMPIONSHIP'
                    : 'REBUILD?'}
        </span>
      </div>

      {/* ==================== SPRING-POP KINETIC IMPACT STAMPS ==================== */}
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
              fontSize: stamp.text === 'RELEGATED!!' ? 98 : 82,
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

      {/* ==================== MASTER AUDIO & BALANCED CINEMA SUB-BASS SFX (SOFT WATER!) ==================== */}
      <Audio src={staticFile('audio/man_utd_relegated_v25/bgm_master.wav')} volume={bgmVolume} />
      <Audio src={staticFile('audio/man_utd_relegated_v25/vo_master.wav')} volume={1.0} />

      {/* Rainy Old Trafford Crowd Groan */}
      <Sequence from={0} durationInFrames={265}>
        <Audio src={staticFile('audio/man_utd_relegated_v25/sfx_stadium_groan.wav')} volume={0.14} />
      </Sequence>

      {/* Full-Time Relegation Whistle + Massive Sub-Bass Drop! */}
      <Sequence from={WHISTLE_FULLTIME_F} durationInFrames={84}>
        <Audio src={staticFile('audio/man_utd_relegated_v25/sfx_whistle_fulltime.wav')} volume={0.52} />
      </Sequence>
      <Sequence from={RELEGATED_DROP_F} durationInFrames={130}>
        <Audio src={staticFile('audio/man_utd_relegated_v25/sfx_bass_drop.wav')} volume={0.48} />
      </Sequence>
      <Sequence from={RELEGATED_DROP_F + 8} durationInFrames={220}>
        <Audio src={staticFile('audio/man_utd_relegated_v25/sfx_stadium_groan.wav')} volume={0.22} />
      </Sequence>

      {/* -$350M Financial Crash Klaxon + Shatter + Bass Drop */}
      <Sequence from={FINANCE_START_F + 18} durationInFrames={144}>
        <Audio src={staticFile('audio/man_utd_relegated_v25/sfx_finance_crash.wav')} volume={0.46} />
      </Sequence>

      {/* Gentle Soft Background Rain for Old Trafford Leaking Roof (ZERO loud water roar!) */}
      <Sequence from={WATERFALL_CUT_F} durationInFrames={265}>
        <Audio src={staticFile('audio/man_utd_relegated_v25/sfx_rain_waterfall.wav')} volume={0.07} />
      </Sequence>

      {/* Private Transfer Jet Takeoff Roar (balanced under calm Puck!) */}
      <Sequence from={JET_TAKEOFF_F - 15} durationInFrames={180}>
        <Audio src={staticFile('audio/man_utd_relegated_v25/sfx_jet_takeoff.wav')} volume={0.28} />
      </Sequence>

      {/* Soft Rainy Tuesday Night in Stoke + Crisp Mud Splash Wipeout! */}
      <Sequence from={STOKE_START_F} durationInFrames={280}>
        <Audio src={staticFile('audio/man_utd_relegated_v25/sfx_rain_waterfall.wav')} volume={0.05} />
      </Sequence>
      <Sequence from={MUD_SLIP_F - 2} durationInFrames={105}>
        <Audio src={staticFile('audio/man_utd_relegated_v25/sfx_mud_splash.wav')} volume={0.34} />
      </Sequence>
      <Sequence from={MUD_SLIP_F} durationInFrames={120}>
        <Audio src={staticFile('audio/man_utd_relegated_v25/sfx_bass_drop.wav')} volume={0.38} />
      </Sequence>

      {/* Dramatic Sunrise Rebuild Sub-Bass Swell */}
      <Sequence from={REBUILD_START_F} durationInFrames={130}>
        <Audio src={staticFile('audio/man_utd_relegated_v25/sfx_bass_drop.wav')} volume={0.38} />
      </Sequence>

      {/* Crisp Transition Whooshes on Every Cut! */}
      {whooshFrames.map((wf) => (
        <Sequence key={wf} from={wf} durationInFrames={22}>
          <Audio src={staticFile('audio/man_utd_relegated_v25/sfx_whoosh.wav')} volume={0.18} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
