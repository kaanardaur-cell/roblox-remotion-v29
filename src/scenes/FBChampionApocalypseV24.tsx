import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import manifestJson from '../../public/audio/fb_champ_apocalypse_v24/manifest.json';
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
  AlienVisitor3D,
  ChampionSpotlight3D,
  ChobaniStadiumApocalypseV24,
  GoldenTrophy3D,
  HandFlare3D,
  PenaltyRocketVFX3D,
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
import type {ModernFaceMood} from '../components/ModernVectorFace';

interface FbApocManifest {
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  voFile: string;
  lines: Array<{
    id: string;
    speaker: string;
    text: string;
    mood: string;
    sfx: string | null;
    startFrame: number;
    endFrame: number;
    words: Array<{word: string; startFrame: number; endFrame: number}>;
    rms: number[];
  }>;
}

const MANIFEST = manifestJson as FbApocManifest;

export const FB_CHAMP_APOCALYPSE_V24_FPS = MANIFEST.fps;
export const FB_CHAMP_APOCALYPSE_V24_DURATION = MANIFEST.totalFrames;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

// Exact event frames synced to the 42.93s manifest!
const WHISTLE_F = 612;        // s02_greenwood: "hakem düdüğü çaldı!"
const STRIKE_IMPACT_F = 832;  // s03_goal: "sol köşeye füze gibi çaktı!"
const GOAL_NET_HIT_F = 992;   // s03_goal: "gol! Fenerbahçe şampiyon!"
const QUAKE_START_F = 1145;   // s04_earthquake: ground cracks open with lava!
const UFO_START_F = 1506;     // s05_aliens: 3 UFOs descend + alien beams down!
const INVASION_START_F = 1829;// s06_chaos: Fenerbahçe fans storm the pitch!
const IMPACT_FRAMES = [STRIKE_IMPACT_F, GOAL_NET_HIT_F, QUAKE_START_F + 35];

// Smooth crossfaded pose timelines (ZERO 5s treadmill walk, ZERO spinning on ball, ZERO folded GK!)
const GREENWOOD_POSES: PoseKeyframeV24[] = [
  {startFrame: 0, pose: 'walk', blendFrames: 0},
  {startFrame: 96, pose: 'footballPlaceBall', blendFrames: 10},
  {startFrame: 175, pose: 'walk', blendFrames: 8},
  {startFrame: 238, pose: 'footballPenaltyStance', blendFrames: 10},
  {startFrame: 715, pose: 'footballDribbleLean', blendFrames: 8},
  {startFrame: 795, pose: 'footballKickWindup', blendFrames: 7},
  {startFrame: STRIKE_IMPACT_F, pose: 'footballStrikeFollow', blendFrames: 4},
  {startFrame: GOAL_NET_HIT_F + 10, pose: 'flexArms', blendFrames: 10},
  {startFrame: QUAKE_START_F + 15, pose: 'shockedBackstep', blendFrames: 8},
  {startFrame: QUAKE_START_F + 95, pose: 'shocked', blendFrames: 10},
  {startFrame: UFO_START_F + 25, pose: 'dramaticGasp', blendFrames: 10},
  {startFrame: INVASION_START_F + 95, pose: 'flexArms', blendFrames: 10},
  {startFrame: 2264, pose: 'cheerBounce', blendFrames: 10},
];

const GK_POSES: PoseKeyframeV24[] = [
  {startFrame: 0, pose: 'gkReadyCrouch', blendFrames: 0},
  {startFrame: 940, pose: 'gkDiveReach', blendFrames: 6},
  {startFrame: 1045, pose: 'facepalm', blendFrames: 12},
  {startFrame: QUAKE_START_F + 25, pose: 'run', blendFrames: 8},
  {startFrame: UFO_START_F + 38, pose: 'shockedBackstep', blendFrames: 10},
];

const REF_POSES: PoseKeyframeV24[] = [
  {startFrame: 0, pose: 'idle', blendFrames: 0},
  {startFrame: WHISTLE_F - 14, pose: 'refereeWhistleBlow', blendFrames: 8},
  {startFrame: 710, pose: 'idle', blendFrames: 10},
  {startFrame: GOAL_NET_HIT_F + 8, pose: 'dramaticPoint', blendFrames: 8},
  {startFrame: QUAKE_START_F + 30, pose: 'shockedBackstep', blendFrames: 8},
  {startFrame: UFO_START_F + 20, pose: 'cower', blendFrames: 10},
];

// 10 Articulated Pitch-Invading Fenerbahçe Fans — unique squad numbers, clean anti-overlap spacing, 6 waving burning flares!
const INVADER_SPECS = [
  {start: [-14.0, 0, -6.5] as [number, number, number], end: [-5.6, 0, -2.0] as [number, number, number], delay: 0, hair: 'shortQuiff' as const, skin: '#f2cca8', num: '10', flare: '#facc15', seed: 1.1},
  {start: [14.0, 0, -5.5] as [number, number, number], end: [4.8, 0, -1.6] as [number, number, number], delay: 8, hair: 'messyNoGlasses' as const, skin: '#e5b58a', num: '7', flare: '#ef4444', seed: 2.3},
  {start: [-12.5, 0, -11.5] as [number, number, number], end: [-4.2, 0, -5.8] as [number, number, number], delay: 16, hair: 'cap' as const, skin: '#c98e62', num: '9', flare: '#ef4444', seed: 3.7},
  {start: [12.5, 0, -11.0] as [number, number, number], end: [5.4, 0, -5.6] as [number, number, number], delay: 12, hair: 'shortQuiff' as const, skin: '#f6d7b9', num: '17', flare: '#facc15', seed: 4.5},
  {start: [-14.5, 0, 2.2] as [number, number, number], end: [-6.4, 0, 1.8] as [number, number, number], delay: 22, hair: 'messyNoGlasses' as const, skin: '#e2b48d', num: '53', flare: '#ef4444', seed: 5.2},
  {start: [14.5, 0, 2.4] as [number, number, number], end: [5.8, 0, 2.2] as [number, number, number], delay: 18, hair: 'backwardsCap' as const, skin: '#f2cca8', num: '8', flare: '#facc15', seed: 6.4},
  {start: [-10.0, 0, -13.5] as [number, number, number], end: [-2.8, 0, -8.2] as [number, number, number], delay: 28, hair: 'shortQuiff' as const, skin: '#ecc29c', num: '19', flare: null, seed: 7.1},
  {start: [10.0, 0, -13.5] as [number, number, number], end: [6.4, 0, -8.4] as [number, number, number], delay: 24, hair: 'messyNoGlasses' as const, skin: '#d8a47f', num: '21', flare: null, seed: 8.3},
  {start: [-15.0, 0, -2.5] as [number, number, number], end: [-7.4, 0, -4.4] as [number, number, number], delay: 32, hair: 'backwardsCap' as const, skin: '#f2cca8', num: '4', flare: null, seed: 9.1},
  {start: [15.0, 0, -2.5] as [number, number, number], end: [7.6, 0, -3.6] as [number, number, number], delay: 30, hair: 'cap' as const, skin: '#d8a47f', num: '13', flare: null, seed: 9.9},
];

const FbApocalypseStage3D: React.FC = () => {
  const rawFrame = useCurrentFrame();
  const {effectiveFrame: f} = evalHitStopFrameV24(rawFrame, IMPACT_FRAMES, 3);

  // =========================================================================
  // 1. MASON GREENWOOD #11 (REAL MATCHED WALK SPEED — ZERO 5s TREADMILL!)
  // =========================================================================
  let gwPos: [number, number, number] = [0, 0, 1.35];
  let gwRotY = Math.PI; // Facing -Z (goal!)
  let gwMood: ModernFaceMood = 'fireRage';
  let gwMouth = 0;

  if (f < 96) {
    // Walks at authentic 2.8 u/s speed cleanly up behind the penalty spot (0..1.6s!)
    const t = easeInOut(f / 96);
    gwPos = [0, 0, lerp(5.4, 1.35, t)];
    gwRotY = Math.PI;
    gwMood = 'neutral';
  } else if (f < 175) {
    // Clean slight athletic bend adjusting ball on spot (1.6s..2.9s)
    gwPos = [0, 0, 1.35];
    gwRotY = Math.PI;
    gwMood = 'curious';
  } else if (f < 238) {
    // Steps straight BACKWARD at matching speed to z=3.85 (2.9s..4.0s!)
    const t = easeOut((f - 175) / 63);
    gwPos = [0, 0, lerp(1.35, 3.85, t)];
    gwRotY = Math.PI;
    gwMood = 'fireRage';
  } else if (f < 715) {
    // Rock-solid grounded wide-legged deep-breath penalty stance from 4.0s..11.9s (ZERO treadmill at 5s or 7s!)
    gwPos = [0, 0, 3.85];
    gwRotY = Math.PI;
    gwMood = 'fireRage';
  } else if (f < 795) {
    // Straight sprint approach up beside the ball (plants at x=+0.38, z=1.02)
    const t = easeInOut((f - 715) / 80);
    gwPos = [lerp(0, 0.38, t), 0, lerp(3.85, 1.02, t)];
    gwRotY = Math.PI;
    gwMood = 'fireRage';
  } else if (f < QUAKE_START_F + 15) {
    // Explosive strike -> triumphant championship celebration!
    gwPos = [0.38, 0, 1.02];
    gwRotY = Math.PI;
    gwMood = f >= GOAL_NET_HIT_F ? 'hype' : 'screaming';
    gwMouth = f >= STRIKE_IMPACT_F && f < 885 ? 0.82 : f >= GOAL_NET_HIT_F ? 0.92 : 0;
  } else if (f < UFO_START_F) {
    // Ground cracks open -> Greenwood jumps swiftly left onto wide solid turf (far clear of lava slabs!)
    const t = easeOut((f - (QUAKE_START_F + 4)) / 42);
    gwPos = [lerp(0.38, -3.15, t), 0, lerp(1.02, 0.55, t)];
    gwRotY = lerp(Math.PI, 1.05, t);
    gwMood = 'terrified';
    gwMouth = 0.72;
  } else if (f < INVASION_START_F + 80) {
    // Looks up in disbelief as 3 giant UFOs descend over Chobani Stadyumu!
    gwPos = [-3.15, 0, 0.55];
    gwRotY = 0.52;
    gwMood = 'shocked';
    gwMouth = 0.65;
  } else {
    // Joins the chaotic Kadıköy pitch invasion smiling proudly at camera!
    gwPos = [-2.95, 0, 0.65];
    gwRotY = 0.22;
    gwMood = f >= 2264 ? 'proud' : 'hype';
    gwMouth = f >= 1950 && f < 2480 ? Math.abs(Math.sin(f * 0.28)) * 0.45 : 0;
  }

  // =========================================================================
  // 2. RIVAL GOALKEEPER (UPRIGHT -> HORIZONTAL DIVE -> PANIC RUN -> ABDUCTED BY UFO BEAM!!)
  // =========================================================================
  let gkPos: [number, number, number] = [0, 0, -11.2];
  let gkRotY = 0;
  let gkDiveRollZ = 0;
  let gkMood: ModernFaceMood = 'sus';

  if (f < 940) {
    gkPos = [Math.sin(f * 0.055) * 0.36, 0, -11.2];
    gkRotY = 0;
    gkDiveRollZ = 0;
    gkMood = f > 500 ? 'fireRage' : 'sus';
  } else if (f < 1045) {
    // Smooth full-body horizontal dive arc & smooth upright landing
    const dt = clamp01((f - 940) / 105);
    const arcY = Math.sin(dt * Math.PI) * 2.25;
    gkPos = [lerp(-0.15, -3.75, easeOut(dt)), arcY, -11.1];
    gkRotY = 0;
    gkDiveRollZ = Math.sin(dt * Math.PI) * 1.22;
    gkMood = 'panicked';
  } else if (f < QUAKE_START_F + 25) {
    gkPos = [-3.85, 0, -11.1];
    gkRotY = -0.18;
    gkDiveRollZ = 0;
    gkMood = 'crying';
  } else if (f < UFO_START_F + 38) {
    // Runs straight into the wrong spot (under the Mothership!) as ground splits!
    const rt = easeInOut((f - (QUAKE_START_F + 25)) / (UFO_START_F + 38 - (QUAKE_START_F + 25)));
    gkPos = [lerp(-3.85, -0.35, rt), 0, lerp(-11.1, -7.2, rt)];
    gkRotY = 0.25;
    gkDiveRollZ = 0;
    gkMood = 'terrified';
  } else {
    // COMEDY-GOLD VIRAL CLIMAX: UFO EMERALD TRACTOR BEAM ABDUCTS THE RIVAL GOALKEEPER INTO THE SKY!!
    const abT = clamp01((f - (UFO_START_F + 38)) / 260);
    const floatY = lerp(0.2, 8.2, easeInOut(abT)) + Math.sin(f * 0.14) * 0.35;
    gkPos = [
      -0.35 + Math.sin(f * 0.08) * 0.45,
      floatY,
      -7.2 + Math.cos(f * 0.07) * 0.35,
    ];
    gkRotY = (f - (UFO_START_F + 38)) * 0.045;
    gkDiveRollZ = Math.sin(f * 0.12) * 0.42;
    gkMood = 'terrified';
  }

  // =========================================================================
  // 3. REFEREE (REAL 3D SILVER WHISTLE + SONIC RINGS -> PANICS AT ALIENS!)
  // =========================================================================
  const refStepBack = f >= QUAKE_START_F + 30 ? easeOut((f - (QUAKE_START_F + 30)) / 70) : 0;
  const refPos: [number, number, number] = [lerp(-4.8, -7.2, refStepBack), 0, lerp(1.0, 2.6, refStepBack)];
  const refRotY = Math.PI * 0.34;
  const isWhistling = f >= WHISTLE_F - 8 && f < WHISTLE_F + 75;
  const refMood: ModernFaceMood =
    f >= QUAKE_START_F ? 'terrified' : isWhistling ? 'fireRage' : 'neutral';
  const refMouth = isWhistling ? 0.22 : f >= QUAKE_START_F ? 0.72 : 0;

  // =========================================================================
  // 4. SOCCER BALL (CURVING ROCKET INTO TOP-LEFT CORNER "SOL KÖŞE"!)
  // =========================================================================
  let ballPos: [number, number, number] = [0, 0.38, 0];
  let ballSpin: [number, number, number] = [0, 0, 0];
  let ballTrail = false;

  if (f < STRIKE_IMPACT_F) {
    const adj = f >= 100 && f < 165 ? ((f - 100) / 65) * 1.2 : 0;
    ballPos = [0, 0.38, 0];
    ballSpin = [0, adj, 0];
  } else if (f < GOAL_NET_HIT_F) {
    // Curving rocket straight into top-left corner ("doksan") of the BIG 13.4w x 5.65h goal [-5.2, 4.65, -13.6]!
    const ft = clamp01((f - STRIKE_IMPACT_F) / (GOAL_NET_HIT_F - STRIKE_IMPACT_F));
    const curveX = -Math.sin(ft * Math.PI) * 0.85;
    ballPos = [
      lerp(0, -5.2, ft) + curveX,
      lerp(0.38, 4.65, Math.pow(ft, 0.78)),
      lerp(0, -13.6, ft),
    ];
    ballSpin = [-ft * 28, -ft * 18, -ft * 14];
    ballTrail = true;
  } else {
    const dt = clamp01((f - GOAL_NET_HIT_F) / 55);
    const bounceY = Math.max(0.38, lerp(4.65, 0.38, dt * dt));
    ballPos = [lerp(-5.2, -4.6, dt), bounceY, lerp(-13.6, -13.0, dt)];
    ballSpin = [-28 - dt * 5, -18, -14];
  }

  // =========================================================================
  // 5. APOCALYPSE WORLD CURVES (NET RIPPLE, LAVA CRACK, UFOs, ALIENS!)
  // =========================================================================
  const netRipple =
    f >= GOAL_NET_HIT_F && f < GOAL_NET_HIT_F + 95
      ? Math.pow(1 - (f - GOAL_NET_HIT_F) / 95, 1.3)
      : 0;
  const goalCelebration = f >= GOAL_NET_HIT_F ? clamp01((f - GOAL_NET_HIT_F) / 36) : 0;
  const groundCrack = f >= QUAKE_START_F ? easeOut((f - QUAKE_START_F) / 95) : 0;
  const ufoArrival = f >= UFO_START_F ? easeOut((f - UFO_START_F) / 115) : 0;
  const alienBeamP = f >= UFO_START_F + 75 ? easeOut((f - (UFO_START_F + 75)) / 90) : 0;

  const scoreboardMode: 'tie' | 'champ' | 'chaos' =
    f >= QUAKE_START_F + 60 ? 'chaos' : f >= GOAL_NET_HIT_F ? 'champ' : 'tie';
  const crowdExcitement = f >= GOAL_NET_HIT_F ? 1.0 : f >= WHISTLE_F ? 0.72 : 0.48;

  // =========================================================================
  // 6. ENGINE V24 IMAX 14-SHOT STANDOFF + BALL-CHASE + UFO ABDUCTION CINEMA EDIT!
  // =========================================================================
  const shots: CinemaShotV24[] = useMemo(
    () => [
      // Shot 1A [0..195]: DRAMATIC WIDE CHOBANİ STADYUMU SWEEP (FIRST 3s VIRAL HOOK!)
      {
        id: 's1a_chobani_wide',
        startFrame: 0,
        endFrame: 195,
        preset: 'orbitReveal',
        transitionIn: 'hardCut',
        fromPos: [-6.6, 5.4, 12.2],
        toPos: [-1.8, 3.8, 10.2],
        lookAt: [0, 2.8, -5.8],
        fovStart: 60,
        fovEnd: 56,
      },
      // Shot 1B [195..396]: INTENSE LOW-ANGLE BEHIND-THE-BALL SNIPER POV LOOKING DOWN AT GOAL & KEEPER!
      {
        id: 's1b_sniper_pov',
        startFrame: 195,
        endFrame: 396,
        preset: 'lowAngleHero',
        transitionIn: 'crashZoomIn',
        transitionFrames: 9,
        fromPos: [2.2, 1.55, 7.2],
        toPos: [1.85, 1.85, 5.2],
        lookAt: [-0.2, 2.35, -11.4],
        fovStart: 54,
        fovEnd: 48,
      },
      // Shot 2A [396..508]: STANDOFF #1 — GREENWOOD #11 EYES LOCKED IN WITH GOLDEN AURA!
      {
        id: 's2a_greenwood_stance',
        startFrame: 396,
        endFrame: 508,
        preset: 'shotReverseA',
        transitionIn: 'whipPanRight',
        transitionFrames: 8,
        fromPos: [2.4, 2.75, -2.0],
        toPos: [1.25, 2.7, -1.0],
        lookAt: [0, 2.45, 3.85],
        fovStart: 48,
        fovEnd: 42,
      },
      // Shot 2B [508..582]: STANDOFF #2 — EXTREME RIVAL GOALKEEPER CLOSE-UP GRITTING TEETH (EYES & GLOVES CENTERED!)
      {
        id: 's2b_keeper_stare',
        startFrame: 508,
        endFrame: 582,
        preset: 'shotReverseB',
        transitionIn: 'whipPanLeft',
        transitionFrames: 7,
        fromPos: [-1.4, 3.25, -4.8],
        toPos: [-0.5, 3.15, -5.7],
        lookAt: [0, 3.05, -11.2],
        fovStart: 48,
        fovEnd: 44,
      },
      // Shot 2C [582..664]: STANDOFF #3 — REFEREE BLOWING 3D SILVER WHISTLE WITH SONIC RINGS!
      {
        id: 's2c_whistle',
        startFrame: 582,
        endFrame: 664,
        preset: 'macroInsert',
        transitionIn: 'whipPanRight',
        transitionFrames: 7,
        fromPos: [-1.5, 2.9, 5.3],
        toPos: [-2.2, 2.85, 4.6],
        lookAt: [-4.8, 2.6, 1.0],
        fovStart: 48,
        fovEnd: 42,
      },
      // Shot 2D [664..720]: STANDOFF #4 — EXTREME MACRO ON PENALTY BALL AS GREENWOOD LAUNCHES SPRINT!
      {
        id: 's2d_ball_macro',
        startFrame: 664,
        endFrame: 720,
        preset: 'macroInsert',
        transitionIn: 'crashZoomIn',
        transitionFrames: 6,
        fromPos: [2.4, 0.95, 2.4],
        toPos: [1.85, 0.85, 1.75],
        lookAt: [0, 0.6, 0],
        fovStart: 42,
        fovEnd: 38,
      },
      // Shot 3A [720..852]: EXPLOSIVE RUN-UP & STRIKE IMPACT (LETTERBOX SNAPS OPEN + HIT-STOP AT f=832!)
      {
        id: 's3a_wide_kick',
        startFrame: 720,
        endFrame: 852,
        preset: 'actionTrack',
        transitionIn: 'crashZoomOut',
        transitionFrames: 8,
        fromPos: [5.4, 4.1, 9.8],
        toPos: [4.2, 3.3, 4.6],
        lookAt: [0.0, 2.0, 0.2],
        lookAtEnd: [-0.8, 2.2, -3.5],
        fovStart: 56,
        fovEnd: 50,
      },
      // Shot 3B [852..948]: HIGH-OCTANE BALL-CHASE ROCKET CAM RACING BEHIND THE FLAMING BALL TOWARD TOP-LEFT!
      {
        id: 's3b_ball_chase',
        startFrame: 852,
        endFrame: 948,
        preset: 'actionTrack',
        transitionIn: 'whipPanLeft',
        transitionFrames: 6,
        fromPos: [1.8, 2.5, 2.2],
        toPos: [-1.4, 3.8, -5.6],
        lookAt: [-2.8, 3.2, -11.8],
        lookAtEnd: [-4.4, 4.2, -13.2],
        fovStart: 62,
        fovEnd: 56,
        roll: 0.055,
      },
      // Shot 3C [948..1133]: CLEAN WIDE GOAL-MOUTH DIVE + CHAMPIONSHIP TOP-CORNER GOAL!
      {
        id: 's3c_goal_champ',
        startFrame: 948,
        endFrame: 1133,
        preset: 'lowAngleHero',
        transitionIn: 'matchAction',
        fromPos: [3.4, 3.8, 0.2],
        toPos: [-1.4, 4.2, -0.4],
        lookAt: [-2.2, 3.5, -12.4],
        fovStart: 60,
        fovEnd: 62,
      },
      // Shot 4 [1133..1506]: DUTCH-ANGLE SEISMIC ERUPTION — METEORS, TILTING SCOREBOARD, LAVA GEYSERS & LIGHTNING!
      {
        id: 's4_lava_crack',
        startFrame: 1133,
        endFrame: 1506,
        preset: 'dutchTension',
        transitionIn: 'crashZoomOut',
        transitionFrames: 10,
        fromPos: [-5.6, 5.0, 7.8],
        toPos: [4.8, 4.1, 8.6],
        lookAt: [-0.3, 2.2, -2.6],
        fovStart: 58,
        fovEnd: 64,
        roll: -0.072,
      },
      // Shot 5 [1506..1829]: GIANT MOTHERSHIP UFO ABDUCTING THE RIVAL GOALKEEPER STRAIGHT INTO THE SKY!!
      {
        id: 's5_ufo_invasion',
        startFrame: 1506,
        endFrame: 1829,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanUp',
        transitionFrames: 11,
        fromPos: [-3.4, 2.2, 11.2],
        toPos: [3.6, 3.4, 11.8],
        lookAt: [0, 8.2, -7.8],
        lookAtEnd: [0, 5.6, -7.2],
        fovStart: 62,
        fovEnd: 58,
      },
      // Shot 6 [1829..2264]: FULL KADIKÖY CHAOS ORBIT — 10 FANS WITH FLARES, FIREWORKS, METEORS, LAVA & UFOs!
      {
        id: 's6_pitch_invasion_chaos',
        startFrame: 1829,
        endFrame: 2264,
        preset: 'orbitReveal',
        transitionIn: 'whipPanLeft',
        transitionFrames: 11,
        fromPos: [-8.8, 4.6, 10.6],
        toPos: [8.6, 4.4, 9.6],
        lookAt: [0, 3.1, -4.6],
        fovStart: 60,
        fovEnd: 58,
      },
      // Shot 7 [2264..2580]: GOD-RAY HERO FINALE — GREENWOOD HOLDING 3D GOLDEN TROPHY, ABDUCTED GK, ALIENS & FIREWORKS!
      {
        id: 's7_viral_outro',
        startFrame: 2264,
        endFrame: 2580,
        preset: 'lowAngleHero',
        transitionIn: 'crashZoomIn',
        transitionFrames: 10,
        fromPos: [-2.6, 3.2, 9.4],
        toPos: [-1.8, 2.95, 7.0],
        lookAt: [-1.2, 2.85, -2.5],
        fovStart: 58,
        fovEnd: 52,
      },
    ],
    [],
  );

  // Earthquake sustained tremor during Shot 4 + impact shakes!
  const quakeTremor =
    f >= QUAKE_START_F && f < QUAKE_START_F + 260
      ? 0.16 * Math.sin(clamp01((f - QUAKE_START_F) / 260) * Math.PI)
      : 0;
  const optics = evalTransitionOpticsV24(rawFrame, shots, IMPACT_FRAMES);

  const gwPoseState = evalPoseTimelineV24(f, GREENWOOD_POSES);
  const gkPoseState = evalPoseTimelineV24(f, GK_POSES);
  const refPoseState = evalPoseTimelineV24(f, REF_POSES);

  return (
    <>
      <CinemaDirectorV24
        frame={rawFrame}
        fps={60}
        shots={shots}
        impactFrames={IMPACT_FRAMES}
        shakeMagnitude={0.3 + quakeTremor}
      />

      {/* Balanced Stadium -> Apocalypse Dynamic Lighting (Zero Whiteout!) */}
      <CinemaLightingV23 preset="darkGlossyBoardroom" />
      <directionalLight
        position={[12, 20, 14]}
        intensity={1.65}
        color={ufoArrival > 0.3 ? '#dcfce7' : '#fff9eb'}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-bias={-0.0004}
      />
      <pointLight position={[0, 7.5, 5.0]} intensity={14} distance={26} decay={1.6} color="#fff7ed" />
      {/* Warm orange magma under-glow when earth cracks open! */}
      {groundCrack > 0.05 && (
        <pointLight
          position={[0, 1.8, -1.5]}
          intensity={28 * groundCrack}
          distance={18}
          decay={1.6}
          color="#f97316"
        />
      )}
      {/* Eerie neon-green UFO overhead glow when saucers descend! */}
      {ufoArrival > 0.1 && (
        <pointLight
          position={[0, 10.5, -7.2]}
          intensity={32 * ufoArrival}
          distance={24}
          decay={1.5}
          color="#4ade80"
        />
      )}

      {/* FULL CHOBANİ STADYUMU + LAVA CHASM + 3 UFOs + 156 SARI-LACİVERT FANS */}
      <ChobaniStadiumApocalypseV24
        frame={f}
        scoreboardMode={scoreboardMode}
        netRipple={netRipple}
        goalCelebration={goalCelebration}
        groundCrack={groundCrack}
        ufoArrival={ufoArrival}
        crowdExcitement={crowdExcitement}
      />

      {/* HIGH-DETAIL SOCCER BALL + SUPERSONIC ROCKET CONE VFX + REAL GRASS TURF SPRAY ON STRIKE! */}
      <SoccerBall3D position={ballPos} spin={ballSpin} glowTrail={ballTrail} />
      <PenaltyRocketVFX3D frame={f} position={ballPos} active={ballTrail} />
      <GrassSprayBurst3D
        frame={f}
        position={[0.1, 0.05, 0.25]}
        active={f >= STRIKE_IMPACT_F - 2 && f < STRIKE_IMPACT_F + 38}
      />

      {/* DRAMATIC GOLDEN GOD-RAY SPOTLIGHT ON GREENWOOD #11 IN THE TROPHY FINALE! */}
      <ChampionSpotlight3D frame={f} position={gwPos} active={f >= 2240} />

      {/* GOLDEN FENERBAHÇE POWER-UP AURA AROUND GREENWOOD RIGHT BEFORE & ON STRIKE! */}
      {f >= 460 && f < 885 && (
        <EnergyAuraV20
          frame={f}
          position={gwPos}
          color="#facc15"
          secondaryColor="#38bdf8"
          scale={0.86}
          intensity={
            f < 720
              ? clamp01((f - 460) / 140) * 0.42
              : f < 850
                ? 0.78
                : clamp01((885 - f) / 35) * 0.78
          }
        />
      )}

      {/* ==================== MASON GREENWOOD #11 (FENERBAHÇE ÇUBUKLU + GOLDEN TROPHY FINALE!) ==================== */}
      <CinemaActorV24
        position={gwPos}
        rotation={[0, gwRotY, 0]}
        scale={1.04}
        outfitPreset="fbMatchKit"
        jerseyNumber="11"
        headwear="shortQuiff"
        shirtColor="#facc15"
        pantsColor="#0f2964"
        shoeColor="#facc15"
        skinColor="#8d5524"
        hairColor="#14110f"
        pose={gwPoseState.pose}
        blendFromPose={gwPoseState.blendFromPose}
        blendAlpha={gwPoseState.blendAlpha}
        mood={gwMood}
        mouthOpen={gwMouth}
        phaseOffset={0.3}
        autoSpeakerLife={false}
        impactFrames={[STRIKE_IMPACT_F]}
      />

      {/* SHINY 3D GOLDEN CHAMPIONSHIP TROPHY HELD UPRIGHT BESIDE GREENWOOD IN THE FINALE! */}
      {f >= 2240 && (
        <GoldenTrophy3D
          frame={f}
          position={[
            gwPos[0] + 1.02,
            2.45 + Math.abs(Math.sin((f / 60) * 6.5)) * 0.22,
            gwPos[2] + 0.35,
          ]}
          scale={1.15}
        />
      )}

      {/* ==================== RIVAL GOALKEEPER (UPRIGHT -> FULL-BODY HORIZONTAL DIVE!) ==================== */}
      <CinemaActorV24
        position={gkPos}
        rotation={[0, gkRotY, gkDiveRollZ]}
        scale={1.05}
        outfitPreset="casualTee"
        headwear="messyNoGlasses"
        shirtColor="#ea580c"
        pantsColor="#0f172a"
        shoeColor="#f97316"
        skinColor="#f2cca8"
        hairColor="#3a2417"
        pose={gkPoseState.pose}
        blendFromPose={gkPoseState.blendFromPose}
        blendAlpha={gkPoseState.blendAlpha}
        mood={gkMood}
        mouthOpen={f >= 940 && f < 1045 ? 0.72 : f >= QUAKE_START_F ? 0.85 : 0}
        phaseOffset={2.1}
        autoSpeakerLife={false}
        boneProps={{
          rightHand: <GoalkeeperGlove3D color="#f97316" palmColor="#ffffff" side="right" />,
          leftHand: <GoalkeeperGlove3D color="#f97316" palmColor="#ffffff" side="left" />,
        }}
      />

      {/* ==================== REFEREE (REAL 3D SILVER WHISTLE + SONIC RINGS!) ==================== */}
      <CinemaActorV24
        position={refPos}
        rotation={[0, refRotY, 0]}
        scale={0.98}
        outfitPreset="refereeKit"
        headwear="none"
        shirtColor="#f8fafc"
        pantsColor="#0f172a"
        shoeColor="#111827"
        skinColor="#ecc29c"
        pose={refPoseState.pose}
        blendFromPose={refPoseState.blendFromPose}
        blendAlpha={refPoseState.blendAlpha}
        mood={refMood}
        mouthOpen={refMouth}
        phaseOffset={4.2}
        autoSpeakerLife={false}
        boneProps={{
          faceFront: isWhistling ? <RefereeWhistle3D frame={f} blowing={true} /> : undefined,
        }}
      />

      {/* ==================== 4 GREEN ALIEN VISITORS BEAMING DOWN WAVING FB FLAGS! ==================== */}
      {alienBeamP > 0.02 && (
        <>
          <AlienVisitor3D
            frame={f}
            position={[2.4, lerp(11.5, 0, alienBeamP), -5.8]}
            rotationY={-0.3}
            scale={1.1}
            wavingFlag={true}
          />
          <AlienVisitor3D
            frame={f}
            position={[-6.8, lerp(13.0, 0, alienBeamP), -8.8]}
            rotationY={0.45}
            scale={1.0}
            wavingFlag={true}
          />
          <AlienVisitor3D
            frame={f}
            position={[7.6, lerp(13.5, 0, alienBeamP), -8.4]}
            rotationY={-0.55}
            scale={0.96}
            wavingFlag={true}
          />
          <AlienVisitor3D
            frame={f}
            position={[0.6, lerp(12.2, 0, alienBeamP), -9.6]}
            rotationY={0.05}
            scale={0.95}
            wavingFlag={true}
          />
        </>
      )}

      {/* ==================== 8 ARTICULATED PITCH-INVADING FENERBAHÇE FANS! ==================== */}
      {f >= INVASION_START_F &&
        INVADER_SPECS.map((inv, idx) => {
          const localF = f - (INVASION_START_F + inv.delay);
          if (localF < 0) return null;
          const runDur = 92;
          const rp = clamp01(localF / runDur);
          const pos: [number, number, number] = [
            lerp(inv.start[0], inv.end[0], easeOut(rp)),
            0,
            lerp(inv.start[2], inv.end[2], easeOut(rp)),
          ];
          const dx = inv.end[0] - inv.start[0];
          const dz = inv.end[2] - inv.start[2];
          // Face run direction while sprinting, then turn toward camera/Greenwood cheering!
          const rotY = rp < 0.96 ? Math.atan2(dx, dz) : Math.atan2(-pos[0] * 0.25, 10 - pos[2]);
          const fanPose =
            rp < 0.96 ? 'run' : idx % 3 === 0 ? 'cheerBounce' : idx % 3 === 1 ? 'flexArms' : 'dramaticPoint';
          return (
            <CinemaActorV24
              key={idx}
              position={pos}
              rotation={[0, rotY, 0]}
              scale={0.96}
              outfitPreset="fbMatchKit"
              jerseyNumber={inv.num}
              headwear={inv.hair}
              shirtColor="#facc15"
              pantsColor="#0f2964"
              shoeColor="#111827"
              skinColor={inv.skin}
              pose={fanPose}
              mood="hype"
              mouthOpen={0.55}
              phaseOffset={inv.seed}
              autoSpeakerLife={false}
              rightHandGrip={inv.flare ? 'uprightCup' : 'none'}
              boneProps={
                inv.flare
                  ? {rightHand: <HandFlare3D frame={f} color={inv.flare} />}
                  : undefined
              }
            />
          );
        })}

      {/* ==================== IMPACT SHOCKWAVES & APOCALYPSE BURSTS ==================== */}
      <ShockwaveDomeV20
        frame={rawFrame}
        triggerFrame={STRIKE_IMPACT_F}
        durationFrames={34}
        position={[0, 0.5, 0]}
        color="#facc15"
        maxRadius={5.2}
      />
      <ParticleBurstV20
        frame={rawFrame}
        triggerFrame={STRIKE_IMPACT_F}
        position={[0, 0.65, -0.2]}
        colors={['#facc15', '#38bdf8', '#ffffff']}
        count={28}
        speed={10.5}
        durationFrames={38}
      />
      <ShockwaveDomeV20
        frame={rawFrame}
        triggerFrame={GOAL_NET_HIT_F}
        durationFrames={48}
        position={[-5.2, 4.65, -13.0]}
        color="#facc15"
        maxRadius={9.0}
      />
      <ParticleBurstV20
        frame={rawFrame}
        triggerFrame={GOAL_NET_HIT_F}
        position={[-5.2, 4.65, -12.8]}
        colors={['#facc15', '#1d4ed8', '#ffffff']}
        count={46}
        speed={13.0}
        durationFrames={64}
      />
      {/* Magma eruption shockwave when ground cracks open! */}
      <ShockwaveDomeV20
        frame={rawFrame}
        triggerFrame={QUAKE_START_F + 35}
        durationFrames={55}
        position={[0, 0.25, -1.5]}
        color="#f97316"
        maxRadius={11.0}
      />
      <ParticleBurstV20
        frame={rawFrame}
        triggerFrame={QUAKE_START_F + 35}
        position={[0, 0.4, -1.5]}
        colors={['#f97316', '#facc15', '#ef4444']}
        count={48}
        speed={12.0}
        durationFrames={72}
      />

      {/* Engine V24 GPU Cinema Pipeline — Dynamic Per-Act Color Grading & Impact Chromatic Punch! */}
      <CinemaPipelineV24
        enableAO={true}
        aoIntensity={0.36}
        aoRadius={0.44}
        bloomStrength={
          f >= GOAL_NET_HIT_F && f < QUAKE_START_F
            ? 0.34
            : f >= UFO_START_F
              ? 0.3
              : 0.24
        }
        bloomThreshold={1.16}
        bloomRadius={0.48}
        motionBlur={optics.motionBlur}
        zoomBlur={optics.zoomBlur}
        saturation={f >= UFO_START_F ? 1.25 : f >= QUAKE_START_F ? 1.22 : 1.19}
        contrast={f >= QUAKE_START_F ? 1.11 : 1.09}
        sharpen={0.26}
        vignette={f >= QUAKE_START_F && f < UFO_START_F ? 0.24 : 0.18}
        warmth={
          f >= QUAKE_START_F && f < UFO_START_F
            ? 0.075
            : f >= GOAL_NET_HIT_F && f < QUAKE_START_F
              ? 0.045
              : 0.02
        }
        chromatic={
          0.0011 +
          optics.chromaticBoost +
          (f >= QUAKE_START_F && f < QUAKE_START_F + 95 ? 0.0028 : 0)
        }
      />
    </>
  );
};

export const FBChampionApocalypseV24: React.FC = () => {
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
    frame > MANIFEST.totalFrames - 24
      ? Math.max(0, (MANIFEST.totalFrames - frame) / 24)
      : 1;
  const bgmVolume = (isSpeaking ? 0.14 : 0.24) * endFade;

  const showSpeedLines =
    (frame >= STRIKE_IMPACT_F - 8 && frame < STRIKE_IMPACT_F + 34) ||
    (frame >= GOAL_NET_HIT_F - 6 && frame < GOAL_NET_HIT_F + 38) ||
    (frame >= QUAKE_START_F + 28 && frame < QUAKE_START_F + 74) ||
    (frame >= UFO_START_F + 8 && frame < UFO_START_F + 42);

  const whooshFrames = [194, 395, 507, 581, 663, 719, 851, 1132, 1505, 1828, 2263];

  // Dramatic IMAX Cinema Letterbox Bars (0..832) that SNAP WIDE OPEN on Greenwood's Penalty Strike!
  const letterboxPx =
    frame < STRIKE_IMPACT_F
      ? 62
      : frame < STRIKE_IMPACT_F + 14
        ? Math.round(62 * (1 - easeOut((frame - STRIKE_IMPACT_F) / 14)))
        : 0;

  // Dynamic Live Broadcast Scoreboard State + Kinetic Impact Stamps!
  const hudMode: 'tie' | 'champ' | 'chaos' =
    frame >= QUAKE_START_F + 35 ? 'chaos' : frame >= GOAL_NET_HIT_F ? 'champ' : 'tie';
  const hudFlipPulse =
    frame >= GOAL_NET_HIT_F && frame < GOAL_NET_HIT_F + 20
      ? 1 + Math.sin(((frame - GOAL_NET_HIT_F) / 20) * Math.PI) * 0.16
      : frame >= QUAKE_START_F + 35 && frame < QUAKE_START_F + 55
        ? 1 + Math.sin(((frame - (QUAKE_START_F + 35)) / 20) * Math.PI) * 0.14
        : 1;

  // Kinetic Stamp definitions (positioned in upper-middle safe zone — zero caption overlap!)
  const stamp =
    frame >= STRIKE_IMPACT_F && frame < STRIKE_IMPACT_F + 44
      ? {text: 'FÜZE!!', color: '#facc15', border: '#0f2964', start: STRIKE_IMPACT_F, dur: 44}
      : frame >= GOAL_NET_HIT_F && frame < GOAL_NET_HIT_F + 82
        ? {text: 'GOOOOL!!', color: '#fef08a', border: '#0f2964', start: GOAL_NET_HIT_F, dur: 82}
        : frame >= QUAKE_START_F + 32 && frame < QUAKE_START_F + 102
          ? {text: 'YER YARILIYOR!', color: '#fb923c', border: '#7f1d1d', start: QUAKE_START_F + 32, dur: 70}
          : frame >= UFO_START_F + 28 && frame < UFO_START_F + 98
            ? {text: 'UZAYLILAR İNDİ!', color: '#4ade80', border: '#052e16', start: UFO_START_F + 28, dur: 70}
            : null;

  const stampStyle = useMemo(() => {
    if (!stamp) return null;
    const el = frame - stamp.start;
    const popIn = el < 10 ? 0.4 + Math.sin((el / 10) * Math.PI * 0.72) * 0.75 : 1.0;
    const fadeOut = el > stamp.dur - 12 ? Math.max(0, (stamp.dur - el) / 12) : 1;
    const shakeX = el < 14 ? Math.sin(el * 3.1) * 7 : 0;
    return {
      transform: `translateX(${shakeX}px) scale(${popIn}) rotate(-3deg)`,
      opacity: fadeOut,
    };
  }, [frame, stamp]);

  // Subtle edge emergency glow during Quake (fiery red) and UFO (neon emerald)
  const edgeGlowColor =
    frame >= UFO_START_F && frame < INVASION_START_F + 60
      ? `rgba(34, 197, 94, ${0.18 + Math.sin(frame * 0.25) * 0.08})`
      : frame >= QUAKE_START_F && frame < UFO_START_F
        ? `rgba(239, 68, 68, ${0.22 + Math.sin(frame * 0.35) * 0.1})`
        : null;

  return (
    <AbsoluteFill style={{backgroundColor: '#060c1f'}}>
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
        camera={{position: [-6.6, 5.4, 12.2], fov: 60, near: 0.1, far: 200}}
      >
        <FbApocalypseStage3D />
      </ThreeCanvas>

      {/* IMAX Cinema Letterbox Bars that SNAP OPEN on Greenwood's Penalty Strike! */}
      {letterboxPx > 0 && (
        <>
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: letterboxPx,
              backgroundColor: '#020617',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: letterboxPx,
              backgroundColor: '#020617',
              pointerEvents: 'none',
            }}
          />
        </>
      )}

      {/* Subtle Dynamic Apocalypse Edge Glow Vignette */}
      {edgeGlowColor && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            boxShadow: `inset 0 0 130px 28px ${edgeGlowColor}`,
          }}
        />
      )}

      {showSpeedLines && <MangaSpeedLines frame={frame} opacity={0.4} />}
      <AnimeImpactFrameV20
        triggerFrames={[STRIKE_IMPACT_F, GOAL_NET_HIT_F, QUAKE_START_F + 35, UFO_START_F + 14]}
        durationFrames={4}
      />

      {/* ==================== LIVE BROADCAST MATCH SCOREBOARD HUD (TOP SAFE ZONE!) ==================== */}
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
            hudMode === 'chaos'
              ? 'linear-gradient(90deg, rgba(127,29,29,0.92), rgba(15,23,42,0.92))'
              : hudMode === 'champ'
                ? 'linear-gradient(90deg, rgba(15,41,100,0.95), rgba(202,138,4,0.92))'
                : 'linear-gradient(90deg, rgba(11,29,74,0.92), rgba(15,23,42,0.88))',
          border:
            hudMode === 'chaos'
              ? '3px solid #ef4444'
              : '3px solid #facc15',
          boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
          transform: `scale(${hudFlipPulse})`,
          transformOrigin: 'left center',
          fontFamily: '"Arial Black", Impact, system-ui, sans-serif',
        }}
      >
        {/* Live pulsing dot */}
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: '50%',
            backgroundColor: hudMode === 'chaos' ? '#4ade80' : '#ef4444',
            boxShadow: `0 0 12px ${hudMode === 'chaos' ? '#4ade80' : '#ef4444'}`,
            opacity: Math.sin(frame * 0.22) > -0.3 ? 1 : 0.35,
          }}
        />
        <span style={{color: '#facc15', fontSize: 30, letterSpacing: 1}}>
          {hudMode === 'chaos' ? 'KIYAMET' : 'FB'}
        </span>
        <span
          style={{
            backgroundColor: '#020617',
            color: '#ffffff',
            fontSize: 32,
            padding: '4px 14px',
            borderRadius: 10,
            border: '2px solid rgba(250,204,21,0.5)',
          }}
        >
          {hudMode === 'tie' ? '1 - 1' : '2 - 1'}
        </span>
        <span
          style={{
            color: hudMode === 'chaos' ? '#fca5a5' : hudMode === 'champ' ? '#fef08a' : '#38bdf8',
            fontSize: 26,
            letterSpacing: 0.6,
          }}
        >
          {hudMode === 'chaos'
            ? 'SİSTEM ÇÖKTÜ'
            : hudMode === 'champ'
              ? 'ŞAMPİYON!'
              : "90+5'"}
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
              fontSize: stamp.text === 'GOOOOL!!' ? 112 : 84,
              fontWeight: 900,
              color: stamp.color,
              letterSpacing: 2,
              textTransform: 'uppercase',
              WebkitTextStroke: `5px ${stamp.border}`,
              textShadow: `0 10px 28px rgba(0,0,0,0.85), 0 0 28px ${stamp.color}`,
            }}
          >
            {stamp.text}
          </div>
        </div>
      )}

      <ViralCaptionsV23 lines={captionLines} stylePreset="geloHighlight" bottomPx={245} />

      {/* ==================== MASTER AUDIO & PUNCHY CINEMA SUB-BASS SFX ==================== */}
      <Audio src={staticFile('audio/fb_champ_apocalypse_v24/bgm_master.wav')} volume={bgmVolume} />
      <Audio src={staticFile('audio/fb_champ_apocalypse_v24/vo_master.wav')} volume={0.96} />

      {/* Kadıköy Stadium Crowd Bed */}
      <Sequence from={0} durationInFrames={360}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_crowd.wav')} volume={0.14} />
      </Sequence>

      {/* Referee Whistle */}
      <Sequence from={WHISTLE_F} durationInFrames={65}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_whistle.wav')} volume={0.62} />
      </Sequence>

      {/* Deep Hans-Zimmer Style Tension Heartbeat during the 4-Shot Penalty Standoff! */}
      <Sequence from={396} durationInFrames={310}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_heartbeat_tension.wav')} volume={0.46} />
      </Sequence>

      {/* Tension Heartbeat Riser building directly into Greenwood's kick! */}
      <Sequence from={STRIKE_IMPACT_F - 118} durationInFrames={120}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_riser.wav')} volume={0.44} />
      </Sequence>

      {/* Greenwood Power-Kick Boom + Sub-Bass Drop! */}
      <Sequence from={STRIKE_IMPACT_F - 1} durationInFrames={42}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_kick.wav')} volume={0.76} />
      </Sequence>
      <Sequence from={STRIKE_IMPACT_F} durationInFrames={110}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_bass_drop.wav')} volume={0.46} />
      </Sequence>

      {/* Championship Goal Net Swish + Sub-Bass Drop + Massive Kadıköy Crowd Roar + Fireworks! */}
      <Sequence from={GOAL_NET_HIT_F - 2} durationInFrames={90}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_goal_net.wav')} volume={0.76} />
      </Sequence>
      <Sequence from={GOAL_NET_HIT_F} durationInFrames={120}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_bass_drop.wav')} volume={0.5} />
      </Sequence>
      <Sequence from={GOAL_NET_HIT_F + 8} durationInFrames={220}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_crowd.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={GOAL_NET_HIT_F + 30} durationInFrames={185}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_fireworks.wav')} volume={0.38} />
      </Sequence>

      {/* Seismic Earthquake Ground-Split Rumble + Sub-Bass Drop + Thunderclap! */}
      <Sequence from={QUAKE_START_F} durationInFrames={195}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_earthquake.wav')} volume={0.68} />
      </Sequence>
      <Sequence from={QUAKE_START_F + 30} durationInFrames={125}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_bass_drop.wav')} volume={0.54} />
      </Sequence>
      <Sequence from={QUAKE_START_F + 32} durationInFrames={95}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_thunder.wav')} volume={0.56} />
      </Sequence>

      {/* Alien Mothership Sci-Fi Horn + Tractor Beam Hum + Hilarious Keeper Abduction Warble + Lightning! */}
      <Sequence from={UFO_START_F} durationInFrames={185}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_ufo_beam.wav')} volume={0.56} />
      </Sequence>
      <Sequence from={UFO_START_F + 12} durationInFrames={165}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_ufo_horn.wav')} volume={0.46} />
      </Sequence>
      <Sequence from={UFO_START_F + 40} durationInFrames={235}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_abduction_beam.wav')} volume={0.36} />
      </Sequence>
      <Sequence from={UFO_START_F + 40} durationInFrames={95}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_thunder.wav')} volume={0.5} />
      </Sequence>

      {/* Pitch Invasion Roaring Kadıköy Chaos + Sky Fireworks + Camera Flashes! */}
      <Sequence from={INVASION_START_F} durationInFrames={360}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_crowd.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={INVASION_START_F + 35} durationInFrames={185}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_fireworks.wav')} volume={0.38} />
      </Sequence>
      <Sequence from={INVASION_START_F + 25} durationInFrames={150}>
        <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_flash.wav')} volume={0.26} />
      </Sequence>

      {/* Crisp Whip-Pan / Crash-Zoom Transition Whooshes */}
      {whooshFrames.map((wf) => (
        <Sequence key={wf} from={wf} durationInFrames={22}>
          <Audio src={staticFile('audio/fb_champ_apocalypse_v24/sfx_whoosh.wav')} volume={0.24} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
