import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import manifestJson from '../../public/audio/son_penalti_v24/manifest.json';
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
  GoalkeeperGlove3D,
  GrassSprayBurst3D,
  LivingStadiumArenaV24,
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

interface PenaltiManifest {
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

const MANIFEST = manifestJson as PenaltiManifest;

export const SON_PENALTI_V24_FPS = MANIFEST.fps;
export const SON_PENALTI_V24_DURATION = MANIFEST.totalFrames;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

// Exact key action frames synced to the 32.02s audio manifest
const WHISTLE_F = 812;
const STRIKE_IMPACT_F = 1008; // Foot blasts ball + 3-frame Hit-Stop!
const GOAL_NET_HIT_F = 1218;  // Ball slams top-right corner "doksan"!
const KNEE_SLIDE_START_F = 1445;
const KNEE_SLIDE_END_F = 1625;
const IMPACT_FRAMES = [STRIKE_IMPACT_F, GOAL_NET_HIT_F];

// Smooth 8-frame crossfaded pose timelines (ZERO spinning on ball, ZERO folded GK!)
const STRIKER_POSES: PoseKeyframeV24[] = [
  {startFrame: 0, pose: 'walk', blendFrames: 0},
  {startFrame: 295, pose: 'footballPlaceBall', blendFrames: 10},
  {startFrame: 430, pose: 'walk', blendFrames: 8},
  {startFrame: 482, pose: 'footballPenaltyStance', blendFrames: 10},
  {startFrame: 892, pose: 'footballDribbleLean', blendFrames: 8},
  {startFrame: 970, pose: 'footballKickWindup', blendFrames: 7},
  {startFrame: STRIKE_IMPACT_F, pose: 'footballStrikeFollow', blendFrames: 4},
  {startFrame: 1225, pose: 'flexArms', blendFrames: 10},
  {startFrame: 1380, pose: 'run', blendFrames: 8},
  {startFrame: KNEE_SLIDE_START_F, pose: 'footballKneeSlide', blendFrames: 8},
  {startFrame: KNEE_SLIDE_END_F, pose: 'flexArms', blendFrames: 10},
  {startFrame: 1715, pose: 'dramaticPoint', blendFrames: 10},
];

const GK_POSES: PoseKeyframeV24[] = [
  {startFrame: 0, pose: 'gkReadyCrouch', blendFrames: 0},
  {startFrame: 1170, pose: 'gkDiveReach', blendFrames: 6},
  {startFrame: 1272, pose: 'facepalm', blendFrames: 12},
];

const REF_POSES: PoseKeyframeV24[] = [
  {startFrame: 0, pose: 'idle', blendFrames: 0},
  {startFrame: WHISTLE_F - 14, pose: 'refereeWhistleBlow', blendFrames: 8},
  {startFrame: 910, pose: 'idle', blendFrames: 10},
  {startFrame: GOAL_NET_HIT_F + 8, pose: 'dramaticPoint', blendFrames: 8},
];

const SonPenaltiStage3D: React.FC = () => {
  const rawFrame = useCurrentFrame();
  // Engine V24 3-frame anime/cinema Hit-Stop freeze on strike & goal net impact!
  const {effectiveFrame: f} = evalHitStopFrameV24(rawFrame, IMPACT_FRAMES, 3);

  // =========================================================================
  // 1. LITERAL FOOTBALL CHOREOGRAPHY — ZERO SPINNING, ZERO FOLDING IN HALF!
  // =========================================================================

  // --- STRIKER (#7 Crimson-Gold Hero) ---
  let strikerPos: [number, number, number] = [0, 0, 1.35];
  let strikerRotY = Math.PI; // Facing -Z (straight at goal!)
  let strikerMood: ModernFaceMood = 'fireRage';
  let strikerMouth = 0;

  if (f < 295) {
    // Walks straight from penalty arc up behind the ball (NEVER steps on the ball!)
    const t = easeInOut(f / 295);
    strikerPos = [0, 0, lerp(4.2, 1.35, t)];
    strikerRotY = Math.PI;
    strikerMood = 'neutral';
  } else if (f < 430) {
    // Clean slight athletic bend behind z=1.35 placing ball onto the white spot at z=0!
    strikerPos = [0, 0, 1.35];
    strikerRotY = Math.PI;
    strikerMood = 'curious';
  } else if (f < 482) {
    // Steps straight BACKWARD to penalty run-up distance (facing goal the whole time — ZERO spinning!)
    const t = easeOut((f - 430) / 52);
    strikerPos = [0, 0, lerp(1.35, 3.85, t)];
    strikerRotY = Math.PI;
    strikerMood = 'fireRage';
  } else if (f < 892) {
    // Iconic deep-breath wide-legged penalty stance locked straight on goal!
    strikerPos = [0, 0, 3.85];
    strikerRotY = Math.PI;
    strikerMood = 'fireRage';
  } else if (f < 972) {
    // Straight sprint approach up beside the ball (left foot plants at x=-0.42, z=1.02 — NEVER on top of ball!)
    const t = easeInOut((f - 892) / 80);
    strikerPos = [lerp(0, -0.42, t), 0, lerp(3.85, 1.02, t)];
    strikerRotY = Math.PI;
    strikerMood = 'fireRage';
  } else if (f < 1380) {
    // Clean kick windup -> explosive right-foot strike -> triumphant arms raised watching goal!
    strikerPos = [-0.42, 0, 1.02];
    strikerRotY = Math.PI;
    strikerMood = f >= GOAL_NET_HIT_F ? 'hype' : 'screaming';
    strikerMouth = f >= STRIKE_IMPACT_F && f < 1070 ? 0.85 : f >= GOAL_NET_HIT_F ? 0.92 : 0;
  } else if (f < KNEE_SLIDE_START_F) {
    // Sprints cleanly away from the penalty spot toward the right corner flag!
    const t = easeInOut((f - 1380) / (KNEE_SLIDE_START_F - 1380));
    strikerPos = [lerp(-0.42, 2.2, t), 0, lerp(1.02, -2.0, t)];
    strikerRotY = Math.atan2(2.62, -3.02); // Faces exact sprint direction!
    strikerMood = 'hype';
    strikerMouth = 0.88;
  } else if (f < KNEE_SLIDE_END_F) {
    // Smooth forward knee-slide across the green grass kicking up turf blades!
    const t = easeOut((f - KNEE_SLIDE_START_F) / (KNEE_SLIDE_END_F - KNEE_SLIDE_START_F));
    strikerPos = [lerp(2.2, 5.2, t), 0, lerp(-2.0, -5.2, t)];
    strikerRotY = 0.62; // Proudly facing camera & roaring corner fans!
    strikerMood = 'screaming';
    strikerMouth = 0.95;
  } else {
    // Stands cleanly centered in front of the blazing "SAĞ MI? SOL MU?" scoreboard!
    strikerPos = [0, 0, -4.6];
    strikerRotY = 0.06;
    strikerMood = 'proud';
    strikerMouth = f > 1650 && f < 1860 ? Math.abs(Math.sin(f * 0.3)) * 0.45 : 0;
  }

  // --- GOALKEEPER (Upright Athletic Stance -> True Full-Body Horizontal Dive -> Disappointed Stand!) ---
  let gkPos: [number, number, number] = [0, 0, -11.2];
  let gkRotY = 0; // Facing +Z (straight at striker!)
  let gkDiveRollZ = 0; // Whole-body horizontal dive rotation!
  let gkMood: ModernFaceMood = 'sus';

  if (f < 1170) {
    // Upright athletic left-right goalkeeper stance (ZERO folded-in-half squatting!)
    gkPos = [Math.sin(f * 0.055) * 0.38, 0, -11.2];
    gkRotY = 0;
    gkDiveRollZ = 0;
    gkMood = f > 800 ? 'fireRage' : 'sus';
  } else if (f < 1272) {
    // TRUE FULL-BODY HORIZONTAL AIRBORNE DIVE toward top-right corner!
    const dt = clamp01((f - 1170) / 102);
    const arcY = Math.sin(dt * Math.PI) * 1.65;
    gkPos = [lerp(0.1, 1.95, easeOut(dt)), arcY, -11.1];
    gkRotY = 0;
    // Rotate ENTIRE goalkeeper body smoothly to ~68 degrees sideways (arms & legs aligned as ONE body!)
    gkDiveRollZ = -Math.sin(Math.min(1, dt * 1.15) * Math.PI * 0.5) * 1.18;
    gkMood = 'panicked';
  } else {
    // Stands back up disappointed with hands on head (clean upright silhouette — ZERO weird leg folding!)
    gkPos = [2.25, 0, -11.1];
    gkRotY = 0.22;
    gkDiveRollZ = 0;
    gkMood = 'crying';
  }

  // --- REFEREE (Striped Kit + REAL 3D Silver Whistle at Lips + Sonic Blow Rings!) ---
  const refPos: [number, number, number] = [-4.8, 0, 1.0];
  const refRotY = Math.PI * 0.34;
  const isWhistling = f >= WHISTLE_F - 8 && f < WHISTLE_F + 75;
  const refMood: ModernFaceMood = f >= GOAL_NET_HIT_F ? 'shocked' : isWhistling ? 'fireRage' : 'neutral';
  const refMouth = isWhistling ? 0.22 : 0;

  // --- SOCCER BALL (Crisply placed on penalty spot -> curving rocket to top-right "doksan" -> net drop!) ---
  let ballPos: [number, number, number] = [0, 0.38, 0];
  let ballSpin: [number, number, number] = [0, 0, 0];
  let ballTrail = false;

  if (f < STRIKE_IMPACT_F) {
    // Ball rests cleanly on the white penalty spot! (subtle quarter-turn adjust while striker places it)
    const adj = f >= 310 && f < 395 ? ((f - 310) / 85) * 1.2 : 0;
    ballPos = [0, 0.38, 0];
    ballSpin = [0, adj, 0];
  } else if (f < GOAL_NET_HIT_F) {
    // Curving rocket straight into top-right corner ("doksan") [x=+2.95, y=2.68, z=-12.8]!
    const ft = clamp01((f - STRIKE_IMPACT_F) / (GOAL_NET_HIT_F - STRIKE_IMPACT_F));
    const curveX = Math.sin(ft * Math.PI) * 0.55;
    ballPos = [
      lerp(0, 2.95, ft) + curveX,
      lerp(0.38, 2.68, Math.pow(ft, 0.78)),
      lerp(0, -12.8, ft),
    ];
    ballSpin = [-ft * 26, ft * 18, ft * 12];
    ballTrail = true;
  } else {
    const dt = clamp01((f - GOAL_NET_HIT_F) / 55);
    const bounceY = Math.max(0.38, lerp(2.68, 0.38, dt * dt));
    ballPos = [lerp(2.95, 2.5, dt), bounceY, lerp(-12.8, -12.4, dt)];
    ballSpin = [-26 - dt * 5, 18, 12];
  }

  // Stadium live reactive states
  const netRipple =
    f >= GOAL_NET_HIT_F && f < GOAL_NET_HIT_F + 95
      ? Math.pow(1 - (f - GOAL_NET_HIT_F) / 95, 1.3)
      : 0;
  const goalCelebration =
    f >= GOAL_NET_HIT_F ? clamp01((f - GOAL_NET_HIT_F) / 40) : 0;
  const scoreboardMode: 'tie' | 'goal' | 'cta' =
    f >= 1640 ? 'cta' : f >= GOAL_NET_HIT_F ? 'goal' : 'tie';
  const crowdExcitement = f >= GOAL_NET_HIT_F ? 1.0 : f >= WHISTLE_F ? 0.7 : 0.45;

  // =========================================================================
  // 2. TRUE WIDE BROADCAST & CINEMA ANGLES (ZERO CRAMPED CLOSE-UPS!)
  // =========================================================================
  const shots: CinemaShotV24[] = useMemo(
    () => [
      // Shot 1 [0..336]: BREATHTAKING WIDE STADIUM BROADCAST — SEE STRIKER, BALL, GOALKEEPER, FULL GOAL & CROWD TOGETHER!
      {
        id: 's1_wide_broadcast',
        startFrame: 0,
        endFrame: 336,
        preset: 'orbitReveal',
        transitionIn: 'hardCut',
        fromPos: [-5.8, 4.9, 11.4],
        toPos: [5.2, 4.4, 10.2],
        lookAt: [0, 2.3, -5.2],
        fovStart: 58,
        fovEnd: 56,
      },
      // Shot 2A [336..445]: WIDE-MEDIUM SIDE SHOT — STRIKER CLEANLY ADJUSTING BALL ON PENALTY SPOT!
      {
        id: 's2a_place_ball',
        startFrame: 336,
        endFrame: 445,
        preset: 'actionTrack',
        transitionIn: 'whipPanRight',
        transitionFrames: 11,
        fromPos: [7.6, 2.75, 3.6],
        toPos: [6.4, 2.55, 2.8],
        lookAt: [0, 1.65, 0.5],
        fovStart: 54,
        fovEnd: 50,
      },
      // Shot 2B [445..569]: STRIKER STEPPING STRAIGHT BACK & DEEP BREATH STANCE!
      {
        id: 's2b_deep_breath',
        startFrame: 445,
        endFrame: 569,
        preset: 'shotReverseA',
        transitionIn: 'whipPanLeft',
        transitionFrames: 11,
        fromPos: [2.9, 2.95, -4.4],
        toPos: [1.9, 2.9, -3.2],
        lookAt: [0, 2.45, 3.85],
        fovStart: 52,
        fovEnd: 48,
      },
      // Shot 3 [569..800]: WIDE-MEDIUM FULL GOAL FRAME — UPRIGHT ATHLETIC GOALKEEPER + 3D GLOVES + LIVING STANDS!
      {
        id: 's3_gk_wide_goal',
        startFrame: 569,
        endFrame: 800,
        preset: 'orbitReveal',
        transitionIn: 'whipPanRight',
        transitionFrames: 11,
        fromPos: [-3.4, 2.95, -0.8],
        toPos: [3.0, 2.85, -1.8],
        lookAt: [0, 2.25, -11.2],
        fovStart: 56,
        fovEnd: 52,
      },
      // Shot 4A [800..892]: CLEAR FRONT SHOT — REFEREE ACTUALLY BLOWING REAL 3D SILVER WHISTLE + SOUND RINGS!
      {
        id: 's4a_whistle_blow',
        startFrame: 800,
        endFrame: 892,
        preset: 'macroInsert',
        transitionIn: 'whipPanLeft',
        transitionFrames: 10,
        fromPos: [-0.2, 2.95, 5.8],
        toPos: [-1.0, 2.85, 4.9],
        lookAt: [-4.8, 2.6, 1.0],
        fovStart: 50,
        fovEnd: 46,
      },
      // Shot 4B-5A [892..1168]: WIDE BROADCAST PENALTY KICK CAM — WATCH SPRINT, STRIKE & CURVING BALL TOGETHER!
      {
        id: 's4b_wide_kick_flight',
        startFrame: 892,
        endFrame: 1168,
        preset: 'actionTrack',
        transitionIn: 'crashZoomOut',
        transitionFrames: 10,
        fromPos: [-4.2, 4.0, 10.2],
        toPos: [-1.4, 3.4, 5.2],
        lookAt: [0, 1.95, -3.5],
        lookAtEnd: [1.8, 2.35, -11.6],
        fovStart: 58,
        fovEnd: 54,
      },
      // Shot 5B [1168..1285]: WIDE FULL GOAL MOUTH — FULL-BODY HORIZONTAL GK DIVE + BALL SMASHING TOP CORNER!
      {
        id: 's5b_wide_dive_goal',
        startFrame: 1168,
        endFrame: 1285,
        preset: 'lowAngleHero',
        transitionIn: 'matchAction',
        fromPos: [-3.8, 3.15, 0.2],
        toPos: [1.2, 2.95, -1.4],
        lookAt: [1.2, 2.15, -11.6],
        fovStart: 56,
        fovEnd: 54,
        roll: 0.02,
      },
      // Shot 5C [1285..1407]: WIDE STADIUM ERUPTION — RIPPLING NET, GOOOOOL SCOREBOARD, FLARES & CONFETTI!
      {
        id: 's5c_stadium_erupts',
        startFrame: 1285,
        endFrame: 1407,
        preset: 'macroToWide',
        transitionIn: 'crashZoomOut',
        transitionFrames: 12,
        fromPos: [-2.4, 3.8, -1.8],
        toPos: [-4.4, 5.2, 1.8],
        lookAt: [0.4, 4.2, -15.0],
        fovStart: 56,
        fovEnd: 60,
      },
      // Shot 6 [1407..1641]: WIDE SIDE TRACKING — SPRINT AWAY & CLEAN FORWARD KNEE-SLIDE ON GRASS!
      {
        id: 's6_wide_knee_slide',
        startFrame: 1407,
        endFrame: 1641,
        preset: 'orbitReveal',
        transitionIn: 'whipPanLeft',
        transitionFrames: 11,
        fromPos: [11.6, 3.3, 2.6],
        toPos: [9.4, 2.95, -0.4],
        lookAt: [2.6, 1.85, -2.6],
        lookAtEnd: [4.8, 1.75, -5.0],
        fovStart: 56,
        fovEnd: 54,
      },
      // Shot 7 [1641..1930]: WIDE-MEDIUM VIRAL OUTRO — STRIKER + FULL "SAĞ MI? SOL MU?" SCOREBOARD + CONFETTI!
      {
        id: 's7_wide_outro',
        startFrame: 1641,
        endFrame: 1930,
        preset: 'lowAngleHero',
        transitionIn: 'crashZoomIn',
        transitionFrames: 11,
        fromPos: [2.0, 2.75, 4.8],
        toPos: [-1.0, 2.85, 3.6],
        lookAt: [0, 3.05, -4.8],
        fovStart: 56,
        fovEnd: 52,
      },
    ],
    [],
  );

  // Live GPU whip-pan directional motion blur + radial crash-zoom blur!
  const optics = evalTransitionOpticsV24(rawFrame, shots, IMPACT_FRAMES);

  // Resolve smooth 8-frame crossfaded poses using Hit-Stop effective frame!
  const strikerPoseState = evalPoseTimelineV24(f, STRIKER_POSES);
  const gkPoseState = evalPoseTimelineV24(f, GK_POSES);
  const refPoseState = evalPoseTimelineV24(f, REF_POSES);

  return (
    <>
      <CinemaDirectorV24
        frame={rawFrame}
        fps={60}
        shots={shots}
        impactFrames={IMPACT_FRAMES}
        shakeMagnitude={0.28}
      />

      {/* Engine V24 Balanced Champions Night Stadium Lighting (Zero Whiteout!) */}
      <CinemaLightingV23 preset="darkGlossyBoardroom" />
      <directionalLight
        position={[12, 20, 14]}
        intensity={1.75}
        color="#fff9eb"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-bias={-0.0004}
      />
      <pointLight position={[0, 7.5, 4.5]} intensity={14} distance={26} decay={1.6} color="#fff7ed" />
      <pointLight position={[0, 6.2, -9.5]} intensity={16} distance={24} decay={1.6} color="#e0f2fe" />
      <pointLight position={[5.5, 5.5, -3.5]} intensity={14} distance={20} decay={1.6} color="#fef08a" />

      {/* 100% ALIVE 80,000-SEAT FOOTBALL STADIUM ARENA */}
      <LivingStadiumArenaV24
        frame={f}
        scoreboardMode={scoreboardMode}
        netRipple={netRipple}
        goalCelebration={goalCelebration}
        crowdExcitement={crowdExcitement}
      />

      {/* HIGH-DETAIL PENTAGON SOCCER BALL (WITH CURVING ROCKET TRAIL!) */}
      <SoccerBall3D position={ballPos} spin={ballSpin} glowTrail={ballTrail} />

      {/* FLYING GRASS BLADES SPRAY ON KNEE SLIDE! */}
      <GrassSprayBurst3D
        frame={f}
        position={[strikerPos[0], 0.15, strikerPos[2]]}
        active={f >= KNEE_SLIDE_START_F && f < KNEE_SLIDE_END_F}
      />

      {/* ==================== STRIKER (#7 CRIMSON-GOLD HERO — CinemaActorV24) ==================== */}
      <CinemaActorV24
        position={strikerPos}
        rotation={[0, strikerRotY, 0]}
        scale={1.04}
        outfitPreset="ronaldoJersey"
        headwear="shortQuiff"
        shirtColor="#c81e1e"
        pantsColor="#0f172a"
        shoeColor="#facc15"
        skinColor="#e7bc96"
        hairColor="#1b1410"
        pose={strikerPoseState.pose}
        blendFromPose={strikerPoseState.blendFromPose}
        blendAlpha={strikerPoseState.blendAlpha}
        mood={strikerMood}
        mouthOpen={strikerMouth}
        phaseOffset={0.3}
        autoSpeakerLife={false}
        impactFrames={[STRIKE_IMPACT_F]}
      />

      {/* ==================== GOALKEEPER (UPRIGHT ATHLETIC -> FULL-BODY HORIZONTAL DIVE!) ==================== */}
      <CinemaActorV24
        position={gkPos}
        rotation={[0, gkRotY, gkDiveRollZ]}
        scale={1.05}
        outfitPreset="casualTee"
        headwear="messyNoGlasses"
        shirtColor="#16a34a"
        pantsColor="#0f172a"
        shoeColor="#22c55e"
        skinColor="#f2cca8"
        hairColor="#3a2417"
        pose={gkPoseState.pose}
        blendFromPose={gkPoseState.blendFromPose}
        blendAlpha={gkPoseState.blendAlpha}
        mood={gkMood}
        mouthOpen={f >= 1170 && f < 1272 ? 0.72 : 0}
        phaseOffset={2.1}
        autoSpeakerLife={false}
        boneProps={{
          rightHand: <GoalkeeperGlove3D color="#22c55e" palmColor="#ffffff" side="right" />,
          leftHand: <GoalkeeperGlove3D color="#22c55e" palmColor="#ffffff" side="left" />,
        }}
      />

      {/* ==================== REFEREE (REAL 3D SILVER WHISTLE AT LIPS + SONIC RINGS!) ==================== */}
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

      {/* ==================== IMPACT SHOCKWAVES & GOAL BURSTS ==================== */}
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
        colors={['#facc15', '#fb923c', '#ffffff']}
        count={28}
        speed={10.5}
        durationFrames={38}
      />
      <ShockwaveDomeV20
        frame={rawFrame}
        triggerFrame={GOAL_NET_HIT_F}
        durationFrames={48}
        position={[2.95, 2.65, -12.2]}
        color="#ef4444"
        maxRadius={8.0}
      />
      <ParticleBurstV20
        frame={rawFrame}
        triggerFrame={GOAL_NET_HIT_F}
        position={[2.95, 2.65, -12.0]}
        colors={['#facc15', '#ef4444', '#ffffff']}
        count={44}
        speed={13.0}
        durationFrames={64}
      />

      {/* Engine V24 GPU Cinema Pipeline (4x MSAA + GTAO + Safe Bloom + Whip-Pan/Crash-Zoom Motion Blur!) */}
      <CinemaPipelineV24
        enableAO={true}
        aoIntensity={0.34}
        aoRadius={0.42}
        bloomStrength={0.2}
        bloomThreshold={1.2}
        bloomRadius={0.42}
        motionBlur={optics.motionBlur}
        zoomBlur={optics.zoomBlur}
        saturation={1.16}
        contrast={1.06}
        sharpen={0.24}
        vignette={0.14}
        warmth={0.025}
        chromatic={0.0009 + optics.chromaticBoost}
      />
    </>
  );
};

export const SonPenaltiV24: React.FC = () => {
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
  const bgmVolume = (isSpeaking ? 0.2 : 0.34) * endFade;

  const showSpeedLines =
    (frame >= STRIKE_IMPACT_F - 6 && frame < STRIKE_IMPACT_F + 28) ||
    (frame >= GOAL_NET_HIT_F - 6 && frame < GOAL_NET_HIT_F + 30);

  const whooshFrames = [335, 444, 568, 799, 891, 1284, 1406, 1640];

  return (
    <AbsoluteFill style={{backgroundColor: '#070b1a'}}>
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
        camera={{position: [-5.8, 4.9, 11.4], fov: 58, near: 0.1, far: 200}}
      >
        <SonPenaltiStage3D />
      </ThreeCanvas>

      {showSpeedLines && <MangaSpeedLines frame={frame} opacity={0.34} />}
      <AnimeImpactFrameV20 triggerFrames={[STRIKE_IMPACT_F, GOAL_NET_HIT_F]} durationFrames={4} />

      <ViralCaptionsV23 lines={captionLines} stylePreset="geloHighlight" bottomPx={245} />

      {/* ==================== MASTER AUDIO & REALISTIC FOOTBALL SFX ==================== */}
      <Audio src={staticFile('audio/son_penalti_v24/bgm_master.wav')} volume={bgmVolume} />
      <Audio src={staticFile('audio/son_penalti_v24/vo_master.wav')} volume={1.0} />

      <Sequence from={0} durationInFrames={360}>
        <Audio src={staticFile('audio/son_penalti_v24/sfx_crowd.wav')} volume={0.18} />
      </Sequence>
      <Sequence from={565} durationInFrames={140}>
        <Audio src={staticFile('audio/son_penalti_v24/sfx_flash.wav')} volume={0.28} />
      </Sequence>

      <Sequence from={WHISTLE_F} durationInFrames={65}>
        <Audio src={staticFile('audio/son_penalti_v24/sfx_whistle.wav')} volume={0.85} />
      </Sequence>

      <Sequence from={STRIKE_IMPACT_F - 1} durationInFrames={42}>
        <Audio src={staticFile('audio/son_penalti_v24/sfx_kick.wav')} volume={0.95} />
      </Sequence>

      <Sequence from={GOAL_NET_HIT_F - 2} durationInFrames={90}>
        <Audio src={staticFile('audio/son_penalti_v24/sfx_goal_net.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={GOAL_NET_HIT_F + 8} durationInFrames={340}>
        <Audio src={staticFile('audio/son_penalti_v24/sfx_crowd.wav')} volume={0.44} />
      </Sequence>
      <Sequence from={KNEE_SLIDE_START_F} durationInFrames={160}>
        <Audio src={staticFile('audio/son_penalti_v24/sfx_flash.wav')} volume={0.32} />
      </Sequence>

      {whooshFrames.map((wf) => (
        <Sequence key={wf} from={wf} durationInFrames={22}>
          <Audio src={staticFile('audio/son_penalti_v24/sfx_whoosh.wav')} volume={0.3} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
