import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import manifestJson from '../../public/audio/besiktas_sampiyon_v26/manifest.json';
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
  BesiktasMeydaniV26,
  BjkGoldenTrophy3D,
  BjkRocketVFX3D,
  DevKaraKartal3D,
  RivalCafePropsV26,
  TuprasStadiumV26,
} from '../locations/BesiktasSampiyonWorldsV26';
import {
  ChampionSpotlight3D,
  HandFlare3D,
} from '../locations/ChobaniStadiumApocalypseV24';
import {
  GoalkeeperGlove3D,
  GrassSprayBurst3D,
  RefereeWhistle3D,
  SoccerBall3D,
} from '../locations/LivingStadiumArenaV24';
import {CozyCinemaCafeV21} from '../locations/CinemaInteriorsV21';
import {
  AnimeImpactFrameV20,
  EnergyAuraV20,
  ParticleBurstV20,
  ShockwaveDomeV20,
} from '../vfx/CinemaVFXV20';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {ViralCaptionsV23, type CaptionLineV23} from '../vfx/ViralCaptionsV23';
import {ChannelGrowthOverlayV26} from '../components/ChannelGrowthOverlayV26';
import {YT_SHORTS_SAFE_ZONES} from '../config/channelProfilesV26';
import type {ModernFaceMood} from '../components/ModernVectorFace';

interface BjkChampManifest {
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  voFile: string;
  bgmFile: string;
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

const MANIFEST = manifestJson as BjkChampManifest;

export const BESIKTAS_SAMPIYON_V26_FPS = MANIFEST.fps;
export const BESIKTAS_SAMPIYON_V26_DURATION = MANIFEST.totalFrames;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

// Exact event frames synchronized to the 43.97s Puck Turkish voiceover manifest!
const WHISTLE_F = 606;        // l02_orkun: "hakem düdüğü çaldı."
const RUNUP_START_F = 674;    // l03_goal: "Orkun gerildi,"
const WINDUP_START_F = 768;   // stops cleanly 1.55u BEHIND ball at (0.55, 1.55) -> windup!
const STRIKE_IMPACT_F = 808;  // l03_goal: "doksana FÜZE gibi çaktı!"
const GOAL_NET_HIT_F = 968;   // l03_goal: "TOP AĞLARDA! BEŞİKTAŞ ŞAMPİYON!"
const EAGLE_ARRIVE_F = 1134;  // l04_eagle: "Ama o an GÖKYÜZÜ YARILDI!"
const TROPHY_DROP_F = 1458;   // l04_eagle: "kupayı pençesiyle sahaya bıraktı!"
const MEYDAN_START_F = 1545;  // l05_meydan: Beşiktaş Meydanı Kartal Heykeli!
const STATUE_FLY_F = 1735;    // l05_meydan: "canlanıp GÖKYÜZÜNE UÇTU!"
const BOSPHORUS_PAN_F = 1838; // l05_meydan: "Boğaz Köprüsü SİYAH-BEYAZ oldu, vapurlar kornaya bastı!"
const CAFE_START_F = 2045;    // l06_rivals_cta: Enclosed Rival Café (GS & FB fans frozen!)
const FINALE_START_F = 2330;  // l06_rivals_cta: Hero Trophy Finale & Subscribe CTA!

const IMPACT_FRAMES = [STRIKE_IMPACT_F, GOAL_NET_HIT_F, TROPHY_DROP_F, STATUE_FLY_F + 8];

// Smooth crossfaded pose timelines (ZERO walking on ball, ZERO folded GK!)
const ORKUN_POSES: PoseKeyframeV24[] = [
  {startFrame: 0, pose: 'footballPenaltyStance', blendFrames: 0},
  {startFrame: RUNUP_START_F, pose: 'footballDribbleLean', blendFrames: 8},
  {startFrame: WINDUP_START_F, pose: 'footballKickWindup', blendFrames: 6},
  {startFrame: STRIKE_IMPACT_F, pose: 'footballStrikeFollow', blendFrames: 4},
  {startFrame: GOAL_NET_HIT_F + 8, pose: 'flexArms', blendFrames: 10},
  {startFrame: EAGLE_ARRIVE_F + 18, pose: 'dramaticGasp', blendFrames: 10},
  {startFrame: TROPHY_DROP_F + 12, pose: 'cheerBounce', blendFrames: 10},
  {startFrame: FINALE_START_F, pose: 'cheerBounce', blendFrames: 0},
];

const GK_POSES: PoseKeyframeV24[] = [
  {startFrame: 0, pose: 'gkReadyCrouch', blendFrames: 0},
  {startFrame: 865, pose: 'gkDiveReach', blendFrames: 6},
  {startFrame: 1030, pose: 'facepalm', blendFrames: 10},
  {startFrame: EAGLE_ARRIVE_F + 25, pose: 'shockedBackstep', blendFrames: 10},
];

const REF_POSES: PoseKeyframeV24[] = [
  {startFrame: 0, pose: 'idle', blendFrames: 0},
  {startFrame: WHISTLE_F - 14, pose: 'refereeWhistleBlow', blendFrames: 8},
  {startFrame: 690, pose: 'idle', blendFrames: 10},
  {startFrame: GOAL_NET_HIT_F + 6, pose: 'dramaticPoint', blendFrames: 8},
  {startFrame: EAGLE_ARRIVE_F + 20, pose: 'shocked', blendFrames: 10},
];

// 6 Pitch-invading Beşiktaş fans (strictly in outer lanes, ZERO overlap with Orkun or Trophy!)
const BJK_FANS = [
  {start: [-13.5, 0, -5.5] as [number, number, number], end: [-5.8, 0, -2.6] as [number, number, number], delay: 0, hair: 'shortQuiff' as const, skin: '#f2cca8', num: '7', flare: '#ffffff', seed: 1.1},
  {start: [13.5, 0, -5.0] as [number, number, number], end: [5.6, 0, -2.4] as [number, number, number], delay: 8, hair: 'messyNoGlasses' as const, skin: '#e5b58a', num: '9', flare: '#ef4444', seed: 2.3},
  {start: [-12.2, 0, -9.8] as [number, number, number], end: [-5.2, 0, -6.2] as [number, number, number], delay: 14, hair: 'backwardsCap' as const, skin: '#d8a47f', num: '17', flare: '#ef4444', seed: 3.4},
  {start: [12.2, 0, -9.4] as [number, number, number], end: [5.4, 0, -6.0] as [number, number, number], delay: 12, hair: 'cap' as const, skin: '#f6d7b9', num: '4', flare: '#ffffff', seed: 4.5},
  {start: [-14.0, 0, 1.8] as [number, number, number], end: [-6.8, 0, 1.4] as [number, number, number], delay: 18, hair: 'shortQuiff' as const, skin: '#ecc29c', num: '19', flare: '#ffffff', seed: 5.7},
  {start: [14.0, 0, 2.0] as [number, number, number], end: [6.6, 0, 1.6] as [number, number, number], delay: 20, hair: 'messyNoGlasses' as const, skin: '#e5b58a', num: '22', flare: '#ef4444', seed: 6.9},
];

const BesiktasStage3D: React.FC = () => {
  const rawFrame = useCurrentFrame();
  const {effectiveFrame: f} = evalHitStopFrameV24(rawFrame, IMPACT_FRAMES, 3);

  const isMeydanAct = rawFrame >= MEYDAN_START_F && rawFrame < CAFE_START_F;
  const isCafeAct = rawFrame >= CAFE_START_F && rawFrame < FINALE_START_F;
  const isStadiumAct = !isMeydanAct && !isCafeAct;
  const isFinaleAct = rawFrame >= FINALE_START_F;

  // =========================================================================
  // 1. ORKUN KÖKÇÜ #10 — MATHEMATICALLY GUARANTEED ZERO WALKING ON BALL!
  //    Ball sits strictly on painted penalty spot at [0, 0.38, 0.00].
  //    Orkun starts at z = 4.40 and STOPS strictly at [0.55, 0, 1.55]
  //    (1.64 units cleanly BEHIND & RIGHT of the ball!) before kicking!
  // =========================================================================
  let orkunPos: [number, number, number] = [0, 0, 4.40];
  let orkunRotY = Math.PI; // Facing -Z (goal!)
  let orkunMood: ModernFaceMood = 'fireRage';

  if (isFinaleAct) {
    orkunPos = [-1.75, 0, 1.35];
    orkunRotY = 0.24; // Facing front-right camera triumphantly!
    orkunMood = 'happy';
  } else if (f < RUNUP_START_F) {
    // Rock-solid penalty stance 4.40u behind ball (ZERO walking over the spot!)
    orkunPos = [0, 0, 4.40];
    orkunRotY = Math.PI;
    orkunMood = f < 347 ? 'neutral' : 'fireRage';
  } else if (f < WINDUP_START_F) {
    // Clean straight-diagonal run-up stopping strictly 1.55u BEHIND the ball!
    const t = easeInOut((f - RUNUP_START_F) / (WINDUP_START_F - RUNUP_START_F));
    orkunPos = [lerp(0, 0.55, t), 0, lerp(4.40, 1.55, t)];
    orkunRotY = Math.PI;
    orkunMood = 'fireRage';
  } else if (f < GOAL_NET_HIT_F + 8) {
    // Planted cleanly at (0.55, 1.55) for windup + follow-through strike!
    orkunPos = [0.55, 0, 1.55];
    orkunRotY = Math.PI - 0.14;
    orkunMood = 'fireRage';
  } else if (f < EAGLE_ARRIVE_F) {
    // Turns slightly toward Dolmabahçe stands flexing arms in triumph!
    const t = easeOut((f - (GOAL_NET_HIT_F + 8)) / 42);
    orkunPos = [lerp(0.55, -1.25, t), 0, lerp(1.55, 2.2, t)];
    orkunRotY = lerp(Math.PI - 0.14, 0.35, t);
    orkunMood = 'happy';
  } else {
    // Watches in awe as the 12m Dev Kara Kartal swoops down and drops the Trophy at [0, 0, -2.8]!
    orkunPos = [-2.6, 0, 2.1];
    orkunRotY = Math.PI * 0.82;
    orkunMood = f < TROPHY_DROP_F ? 'shocked' : 'happy';
  }

  // =========================================================================
  // 2. SOCCER BALL TRAJECTORY: [0, 0.38, 0.00] -> TOP-RIGHT CORNER [+4.45, 4.35, -13.6]!
  // =========================================================================
  let ballPos: [number, number, number] = [0, 0.38, 0.00];
  let ballSpin: [number, number, number] = [0, 0, 0];
  const ballInFlight = f >= STRIKE_IMPACT_F && f < GOAL_NET_HIT_F;

  if (ballInFlight) {
    const u = clamp01((f - STRIKE_IMPACT_F) / (GOAL_NET_HIT_F - STRIKE_IMPACT_F));
    const arcY = Math.sin(u * Math.PI) * 1.15;
    ballPos = [
      lerp(0, 4.45, u),
      lerp(0.38, 4.35, easeOut(u)) + arcY * 0.35,
      lerp(0.0, -13.6, u),
    ];
    ballSpin = [-u * 32, u * 18, -u * 14];
  } else if (f >= GOAL_NET_HIT_F) {
    const drop = easeOut((f - GOAL_NET_HIT_F) / 52);
    ballPos = [
      lerp(4.45, 4.15, drop),
      lerp(4.35, 0.38, drop),
      lerp(-13.6, -13.9, drop),
    ];
    ballSpin = [drop * 6, 2, -drop * 4];
  }

  // =========================================================================
  // 3. RIVAL GOALKEEPER (CLEAN FULL-ROOT HORIZONTAL DIVE — NEVER FOLDED!)
  // =========================================================================
  let gkPos: [number, number, number] = [0, 0, -11.4];
  let gkRot: [number, number, number] = [0, 0, 0];
  let gkMood: ModernFaceMood = 'angry';

  if (f >= 865 && f < 1030) {
    const d = easeOut((f - 865) / 88);
    const airtime = Math.sin(clamp01((f - 865) / 96) * Math.PI);
    gkPos = [lerp(0, 2.95, d), 0.58 * d + airtime * 0.72, -11.4];
    gkRot = [0, 0, -1.28 * d]; // Clean full-body dive toward +X!
    gkMood = 'shocked';
  } else if (f >= 1030) {
    gkPos = [3.1, 0, -11.1];
    gkRot = [0, -0.35, 0];
    gkMood = f >= EAGLE_ARRIVE_F ? 'shocked' : 'sad';
  }

  // =========================================================================
  // 4. 12-METRE DEV KARA KARTAL SWOOP + GOLDEN TROPHY DROP!
  // =========================================================================
  const eagleArriveU = clamp01((f - EAGLE_ARRIVE_F) / (TROPHY_DROP_F - EAGLE_ARRIVE_F));
  const eaglePostU = clamp01((f - TROPHY_DROP_F) / 90);
  const eagleSwoopEase = easeOut(eagleArriveU);

  const eaglePos: [number, number, number] = isFinaleAct
    ? [0, 7.35 + Math.sin(f * 0.05) * 0.25, -4.6]
    : [
        Math.sin(eagleArriveU * Math.PI) * -2.2,
        lerp(24.5, 6.2, eagleSwoopEase) + eaglePostU * 4.2,
        lerp(-24.0, -2.8, eagleSwoopEase) - eaglePostU * 3.5,
      ];
  const eagleRot: [number, number, number] = isFinaleAct
    ? [0.12, Math.sin(f * 0.03) * 0.14, 0]
    : [lerp(0.32, 0.08, eagleSwoopEase) - eaglePostU * 0.22, 0, Math.sin(eagleArriveU * Math.PI) * 0.12];

  const trophyDropped = f >= TROPHY_DROP_F;
  const trophyDropEase = easeOut((f - TROPHY_DROP_F) / 26);
  const stadiumTrophyPos: [number, number, number] = isFinaleAct
    ? [0, 1.05, 2.25] // Seated proudly atop glowing dark-marble championship plinth!
    : [0, lerp(3.05, 0.04, trophyDropEase), -2.8];

  // =========================================================================
  // 5. STADIUM FX & MEYDAN STATE
  // =========================================================================
  const netRipple = f >= GOAL_NET_HIT_F ? Math.max(0, 1 - (f - GOAL_NET_HIT_F) / 85) : 0;
  const goalCelebration = f >= GOAL_NET_HIT_F ? clamp01((f - GOAL_NET_HIT_F) / 36) : 0;
  const scoreboardMode: 'tie' | 'champ' | 'eagle' =
    f >= EAGLE_ARRIVE_F ? 'eagle' : f >= GOAL_NET_HIT_F ? 'champ' : 'tie';

  const statueTakeoff = clamp01((f - STATUE_FLY_F) / 115);
  const bosphorusCelebrate = clamp01((f - (BOSPHORUS_PAN_F - 25)) / 55);

  // =========================================================================
  // 6. 14-SHOT 60 FPS CINEMA DIRECTOR CAMERA SCRIPT (ZERO OBSTRUCTIONS!)
  // =========================================================================
  const shots = useMemo<CinemaShotV24[]>(
    () => [
      // Shot 1A [0..145]: BRIGHT HIGH-CONTRAST HOOK — TÜPRAŞ STADYUMU WIDE HERO SWEEP!
      {
        id: 's01_tupras_hook',
        startFrame: 0,
        endFrame: 145,
        preset: 'orbitReveal',
        transitionIn: 'hardCut',
        fromPos: [-5.8, 5.1, 11.4],
        toPos: [-1.4, 3.6, 9.6],
        lookAt: [0, 2.6, -5.8],
        fovStart: 58,
        fovEnd: 54,
      },
      // Shot 1B [145..265]: MACRO BALL ON EXACT WHITE PENALTY SPOT LOOKING DOWN AT GOAL & KEEPER!
      {
        id: 's01b_spot_macro',
        startFrame: 145,
        endFrame: 265,
        preset: 'lowAngleHero',
        transitionIn: 'crashZoomIn',
        transitionFrames: 8,
        fromPos: [2.2, 1.45, 3.6],
        toPos: [1.7, 1.4, 2.9],
        lookAt: [0, 0.95, -2.2],
        fovStart: 50,
        fovEnd: 46,
      },
      // Shot 1C [265..365]: STANDOFF — GOALKEEPER CROUCHED UNDER PRO-SCALE 13.4x5.65 GOAL!
      {
        id: 's01c_gk_tension',
        startFrame: 265,
        endFrame: 365,
        preset: 'shotReverseB',
        transitionIn: 'whipPanLeft',
        transitionFrames: 7,
        fromPos: [-1.8, 3.2, -5.0],
        toPos: [-0.6, 3.05, -6.0],
        lookAt: [0, 2.95, -11.4],
        fovStart: 48,
        fovEnd: 44,
      },
      // Shot 2A [365..580]: HERO CLOSE-UP — #10 ORKUN KÖKÇÜ FULL HEAD + #10 BJK CHEST CLEANLY FRAMED!
      {
        id: 's02a_orkun_focus',
        startFrame: 365,
        endFrame: 580,
        preset: 'shotReverseA',
        transitionIn: 'whipPanRight',
        transitionFrames: 8,
        fromPos: [2.8, 3.15, -2.0],
        toPos: [1.85, 3.0, -1.1],
        lookAt: [0, 2.65, 4.4],
        fovStart: 48,
        fovEnd: 44,
      },
      // Shot 2B [580..670]: REFEREE BLOWING 3D SILVER WHISTLE WITH SONIC RINGS!
      {
        id: 's02b_whistle',
        startFrame: 580,
        endFrame: 670,
        preset: 'macroInsert',
        transitionIn: 'whipPanLeft',
        transitionFrames: 7,
        fromPos: [-1.6, 2.85, 5.2],
        toPos: [-2.3, 2.8, 4.5],
        lookAt: [-4.8, 2.6, 1.2],
        fovStart: 48,
        fovEnd: 42,
      },
      // Shot 3A [670..832]: CLEAN 3/4 WIDE RUN-UP & STRIKE (SHOWING FULL ORKUN #10 + 1.55u CLEAR GAP BEHIND BALL!)
      {
        id: 's03a_clean_strike',
        startFrame: 670,
        endFrame: 832,
        preset: 'actionTrack',
        transitionIn: 'crashZoomOut',
        transitionFrames: 7,
        fromPos: [6.8, 3.3, 8.2],
        toPos: [5.6, 2.75, 5.4],
        lookAt: [0.3, 1.9, 1.4],
        lookAtEnd: [0.4, 1.75, 0.2],
        fovStart: 56,
        fovEnd: 52,
      },
      // Shot 3B [832..922]: ROCKET BALL-CHASE CAM RACING BEHIND THE SUPERSONIC SHOT TO TOP-RIGHT!
      {
        id: 's03b_ball_chase',
        startFrame: 832,
        endFrame: 922,
        preset: 'actionTrack',
        transitionIn: 'whipPanRight',
        transitionFrames: 6,
        fromPos: [-1.6, 2.4, 2.2],
        toPos: [1.8, 3.8, -5.6],
        lookAt: [3.1, 3.3, -11.6],
        lookAtEnd: [4.4, 4.2, -13.4],
        fovStart: 60,
        fovEnd: 54,
        roll: -0.05,
      },
      // Shot 3C [922..1134]: CLEAN WIDE GOAL-MOUTH DIVE + TOP-RIGHT NET EXPLOSION & BEŞİKTAŞ ŞAMPİYON!
      {
        id: 's03c_goal_explosion',
        startFrame: 922,
        endFrame: 1134,
        preset: 'lowAngleHero',
        transitionIn: 'matchAction',
        fromPos: [-3.4, 3.8, -0.2],
        toPos: [1.2, 4.1, -0.6],
        lookAt: [2.2, 3.4, -12.4],
        fovStart: 60,
        fovEnd: 62,
      },
      // Shot 4A [1134..1385]: SKY SPLITS — COLOSSAL 12M DEV KARA KARTAL SWOOPING OVER DOLMABAHÇE!
      {
        id: 's04a_eagle_swoop',
        startFrame: 1134,
        endFrame: 1385,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanUp',
        transitionFrames: 10,
        fromPos: [-4.2, 2.6, 9.8],
        toPos: [3.8, 3.4, 8.8],
        lookAt: [0, 12.0, -9.0],
        lookAtEnd: [0, 7.6, -4.5],
        fovStart: 62,
        fovEnd: 58,
      },
      // Shot 4B [1385..1545]: EAGLE RELEASES 3D GOLDEN TROPHY CLEANLY ONTO THE PITCH + FLARES!
      {
        id: 's04b_trophy_drop',
        startFrame: 1385,
        endFrame: 1545,
        preset: 'orbitReveal',
        transitionIn: 'crashZoomIn',
        transitionFrames: 8,
        fromPos: [-4.8, 3.8, 6.2],
        toPos: [4.4, 3.4, 5.6],
        lookAt: [0, 3.2, -2.8],
        lookAtEnd: [0, 2.0, -2.8],
        fovStart: 58,
        fovEnd: 54,
      },
      // Shot 5A [1545..1838]: BEŞİKTAŞ MEYDANI — BRONZE KARTAL HEYKELİ CRACKS FREE & FLIES INTO THE SKY!
      {
        id: 's05a_meydan_statue',
        startFrame: 1545,
        endFrame: 1838,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanRight',
        transitionFrames: 9,
        fromPos: [-4.4, 2.5, 7.4],
        toPos: [3.6, 3.6, 8.2],
        lookAt: [0, 4.4, -2.5],
        lookAtEnd: [0, 8.8, -5.2],
        fovStart: 58,
        fovEnd: 60,
      },
      // Shot 5B [1838..2045]: SWEEPING PAN ACROSS SİYAH-BEYAZ BOĞAZ KÖPRÜSÜ + CENTERED VAPUR HORN!
      {
        id: 's05b_bosphorus_bridge',
        startFrame: 1838,
        endFrame: 2045,
        preset: 'orbitReveal',
        transitionIn: 'whipPanLeft',
        transitionFrames: 9,
        fromPos: [-5.5, 7.2, -3.5],
        toPos: [5.5, 6.8, -4.5],
        lookAt: [0, 7.6, -38.0],
        fovStart: 62,
        fovEnd: 60,
      },
      // Shot 6A [2045..2330]: ENCLOSED CAFÉ CUTAWAY — BOTH GS & FB FANS FULL FACES + TEA + LIVE BJK TV!
      {
        id: 's06a_rival_cafe',
        startFrame: 2045,
        endFrame: 2330,
        preset: 'shotReverseA',
        transitionIn: 'whipPanRight',
        transitionFrames: 8,
        fromPos: [-0.6, 3.25, 8.2],
        toPos: [0.6, 3.15, 7.6],
        lookAt: [0, 2.8, -1.2],
        fovStart: 54,
        fovEnd: 50,
      },
      // Shot 6B [2330..2638]: HERO CHAMPIONSHIP POSTER FINALE — FULL ORKUN #10, #9, SİYAH-BEYAZ TROPHY & KARA KARTAL!
      {
        id: 's06b_hero_finale',
        startFrame: 2330,
        endFrame: BESIKTAS_SAMPIYON_V26_DURATION,
        preset: 'orbitReveal',
        transitionIn: 'crashZoomOut',
        transitionFrames: 9,
        fromPos: [-2.4, 3.7, 11.6],
        toPos: [2.0, 3.9, 11.2],
        lookAt: [0, 3.35, 0.2],
        fovStart: 56,
        fovEnd: 54,
      },
    ],
    [],
  );

  // Smoothly crossfaded bone poses
  const orkunPose = evalPoseTimelineV24(f, ORKUN_POSES);
  const gkPose = evalPoseTimelineV24(f, GK_POSES);
  const refPose = evalPoseTimelineV24(f, REF_POSES);

  // =========================================================================
  // RENDER ACTIVE 3D WORLD
  // =========================================================================
  const optics = evalTransitionOpticsV24(rawFrame, shots, IMPACT_FRAMES);

  return (
    <>
      <CinemaDirectorV24
        frame={rawFrame}
        fps={60}
        shots={shots}
        impactFrames={IMPACT_FRAMES}
        shakeMagnitude={0.28}
      />

      {/* ===================================================================
          WORLD A: TÜPRAŞ STADYUMU (Acts 1, 2 & Finale!)
         =================================================================== */}
      {isStadiumAct && (
        <group>
          <CinemaLightingV23 preset="darkGlossyBoardroom" />
          <directionalLight
            position={[12, 20, 14]}
            intensity={1.38}
            color="#fff9eb"
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-left={-16}
            shadow-camera-right={16}
            shadow-camera-top={16}
            shadow-camera-bottom={-16}
            shadow-bias={-0.0004}
          />
          <pointLight position={[0, 8.5, 5.5]} color="#f8fafc" intensity={9.5} distance={32} decay={1.6} />
          <pointLight position={[0, 11, -12]} color="#fef9c3" intensity={11.0} distance={36} decay={1.6} />
          {goalCelebration > 0.1 && (
            <pointLight
              position={[0, 9.5, -3]}
              color="#facc15"
              intensity={12.0 * goalCelebration}
              distance={34}
              decay={1.6}
            />
          )}

          <TuprasStadiumV26
            frame={f}
            scoreboardMode={scoreboardMode}
            netRipple={netRipple}
            goalCelebration={goalCelebration}
            crowdExcitement={f >= GOAL_NET_HIT_F ? 1.0 : 0.65}
            dramaticSky={f >= EAGLE_ARRIVE_F}
          />

          {/* #10 ORKUN KÖKÇÜ (Authentic Siyah-Beyaz Çubuklu bjkMatchKit!) */}
          <CinemaActorV24
            position={orkunPos}
            rotation={[0, orkunRotY, 0]}
            scale={1.04}
            outfitPreset="bjkMatchKit"
            jerseyNumber="10"
            primaryColor="#f8fafc"
            secondaryColor="#090d16"
            accentColor="#dc2626"
            skinColor="#f2cca8"
            headwear="shortQuiff"
            hairColor="#1c1917"
            mood={orkunMood}
            pose={orkunPose.pose}
            blendFromPose={orkunPose.blendFromPose}
            blendAlpha={orkunPose.blendAlpha}
            phaseOffset={1.1}
            autoSpeakerLife={false}
            impactFrames={[STRIKE_IMPACT_F]}
          />

          {/* Subtle Aura on Orkun Kökçü strictly during close-up focus (turned OFF before run-up so zero haze over ball!) */}
          {f >= 365 && f < 580 && (
            <EnergyAuraV20
              frame={f}
              position={[orkunPos[0], 0.15, orkunPos[2]]}
              color="#f8fafc"
              secondaryColor="#facc15"
              intensity={0.28}
              scale={0.85}
            />
          )}

          {/* Finale Co-Celebrator Teammate (#9) cleanly spaced 3.5u away from Orkun! */}
          {isFinaleAct && (
            <CinemaActorV24
              position={[1.75, 0, 1.35]}
              rotation={[0, -0.24, 0]}
              scale={1.03}
              outfitPreset="bjkMatchKit"
              jerseyNumber="9"
              primaryColor="#f8fafc"
              secondaryColor="#090d16"
              accentColor="#dc2626"
              skinColor="#e5b58a"
              headwear="messyNoGlasses"
              hairColor="#0f172a"
              mood="happy"
              pose="flexArms"
              phaseOffset={2.6}
              autoSpeakerLife={false}
            />
          )}

          {/* Finale Dark-Marble Siyah-Beyaz Championship Trophy Pedestal */}
          {isFinaleAct && (
            <group position={[0, 0, 2.25]}>
              <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.78, 0.92, 1.04, 16]} />
                <meshStandardMaterial color="#090d16" roughness={0.35} metalness={0.35} />
              </mesh>
              <mesh position={[0, 1.03, 0]}>
                <cylinderGeometry args={[0.84, 0.84, 0.08, 16]} />
                <meshStandardMaterial color="#facc15" emissive="#ca8a04" emissiveIntensity={0.45} metalness={0.5} roughness={0.25} />
              </mesh>
            </group>
          )}

          {/* Exact-Aligned 3D Soccer Ball + Supersonic BJK Rocket VFX */}
          {!isFinaleAct && (
            <>
              <SoccerBall3D position={ballPos} spin={ballSpin} scale={1.08} glowTrail={ballInFlight} />
              <BjkRocketVFX3D frame={f} position={ballPos} active={ballInFlight} />
            </>
          )}

          {/* Rival Goalkeeper (Neon Green Kit + Pro Latex Gloves!) */}
          {!isFinaleAct && (
            <CinemaActorV24
              position={gkPos}
              rotation={gkRot}
              scale={1.04}
              outfitPreset="casualTee"
              primaryColor="#16a34a"
              secondaryColor="#0f172a"
              accentColor="#facc15"
              skinColor="#ecc29c"
              headwear="shortQuiff"
              hairColor="#3f2818"
              mood={gkMood}
              pose={gkPose.pose}
              blendFromPose={gkPose.blendFromPose}
              blendAlpha={gkPose.blendAlpha}
              phaseOffset={3.2}
              autoSpeakerLife={false}
              boneProps={{
                rightHand: <GoalkeeperGlove3D side="right" color="#22c55e" />,
                leftHand: <GoalkeeperGlove3D side="left" color="#22c55e" />,
              }}
            />
          )}

          {/* Stadium Referee with Bone-Locked 3D Silver Whistle + Expanding Sonic Rings! */}
          {!isFinaleAct && (
            <CinemaActorV24
              position={[-4.8, 0, 1.2]}
              rotation={[0, Math.PI * 0.44, 0]}
              scale={0.98}
              outfitPreset="refereeKit"
              primaryColor="#f8fafc"
              secondaryColor="#090d16"
              accentColor="#facc15"
              skinColor="#f2cca8"
              headwear="shortQuiff"
              hairColor="#334155"
              mood={f >= GOAL_NET_HIT_F ? 'shocked' : 'neutral'}
              pose={refPose.pose}
              blendFromPose={refPose.blendFromPose}
              blendAlpha={refPose.blendAlpha}
              phaseOffset={4.4}
              autoSpeakerLife={false}
              boneProps={{
                faceFront: <RefereeWhistle3D frame={f} blowing={f >= WHISTLE_F - 8 && f <= WHISTLE_F + 56} />,
              }}
            />
          )}

          {/* COLOSSAL 12-METRE DEV KARA KARTAL SWOOPING OVER TÜPRAŞ STADYUMU! */}
          {(f >= EAGLE_ARRIVE_F || isFinaleAct) && (
            <DevKaraKartal3D
              frame={f}
              position={eaglePos}
              rotation={eagleRot}
              scale={isFinaleAct ? 1.15 : 1.28}
              flapSpeed={isFinaleAct ? 4.2 : 6.8}
              flapAmp={isFinaleAct ? 0.38 : 0.54}
              carryTrophy={!isFinaleAct && !trophyDropped}
            />
          )}

          {/* GLEAMING 3D GOLDEN SÜPER LİG TROPHY WITH SİYAH-BEYAZ RIBBONS ON THE PITCH / PEDESTAL! */}
          {(trophyDropped || isFinaleAct) && (
            <>
              <BjkGoldenTrophy3D frame={f} position={stadiumTrophyPos} scale={isFinaleAct ? 1.45 : 1.55} />
              <ChampionSpotlight3D frame={f} position={[stadiumTrophyPos[0], 0, stadiumTrophyPos[2]]} active={true} />
            </>
          )}

          {/* 6 Pitch-Invading Siyah-Beyaz Fans waving Dolmabahçe Stadium Flares! */}
          {(f >= GOAL_NET_HIT_F + 60 || isFinaleAct) &&
            BJK_FANS.map((fan, i) => {
              const u = isFinaleAct
                ? 1
                : easeOut((f - (GOAL_NET_HIT_F + 60 + fan.delay)) / 78);
              if (u <= 0) return null;
              const px = lerp(fan.start[0], fan.end[0], u);
              const pz = lerp(fan.start[2], fan.end[2], u);
              const arrived = u > 0.92;
              return (
                <CinemaActorV24
                  key={i}
                  position={[px, 0, pz]}
                  rotation={[0, arrived ? Math.atan2(-px, 4.5 - pz) : Math.atan2(fan.end[0] - fan.start[0], fan.end[2] - fan.start[2]), 0]}
                  outfitPreset="bjkMatchKit"
                  jerseyNumber={fan.num}
                  primaryColor="#f8fafc"
                  secondaryColor="#090d16"
                  accentColor="#dc2626"
                  skinColor={fan.skin}
                  headwear={fan.hair}
                  hairColor={i % 2 === 0 ? '#111827' : '#3b2414'}
                  mood="happy"
                  pose={arrived ? (i % 2 === 0 ? 'cheerBounce' : 'flexArms') : 'run'}
                  phaseOffset={fan.seed}
                  autoSpeakerLife={false}
                  boneProps={{
                    rightHand: <HandFlare3D frame={f} color={fan.flare} />,
                  }}
                />
              );
            })}

          {/* Impact VFX: Kick Burst, Grass Spray, Goal Shockwave, Trophy Drop Shockwave */}
          <GrassSprayBurst3D frame={f} position={[0.25, 0.08, 0.35]} active={f >= STRIKE_IMPACT_F && f < STRIKE_IMPACT_F + 38} />
          <ParticleBurstV20
            frame={rawFrame}
            triggerFrame={STRIKE_IMPACT_F}
            position={[0, 0.55, 0]}
            colors={['#ffffff', '#facc15', '#ef4444']}
            count={28}
            speed={10.5}
            durationFrames={40}
          />
          <ShockwaveDomeV20
            frame={rawFrame}
            triggerFrame={STRIKE_IMPACT_F}
            durationFrames={34}
            position={[0, 0.45, 0]}
            color="#ffffff"
            maxRadius={4.6}
          />
          <ParticleBurstV20
            frame={rawFrame}
            triggerFrame={GOAL_NET_HIT_F}
            position={[4.45, 4.35, -13.2]}
            colors={['#ffffff', '#090d16', '#facc15', '#ef4444']}
            count={44}
            speed={12.5}
            durationFrames={56}
          />
          <ShockwaveDomeV20
            frame={rawFrame}
            triggerFrame={GOAL_NET_HIT_F}
            durationFrames={46}
            position={[4.45, 4.35, -13.2]}
            color="#facc15"
            maxRadius={7.5}
          />
          <ShockwaveDomeV20
            frame={rawFrame}
            triggerFrame={TROPHY_DROP_F}
            durationFrames={48}
            position={[0, 0.25, -2.8]}
            color="#facc15"
            maxRadius={6.8}
          />
          <ParticleBurstV20
            frame={rawFrame}
            triggerFrame={TROPHY_DROP_F}
            position={[0, 0.6, -2.8]}
            colors={['#facc15', '#ffffff', '#ef4444']}
            count={36}
            speed={11.0}
            durationFrames={52}
          />
        </group>
      )}

      {/* ===================================================================
          WORLD B: BEŞİKTAŞ MEYDANI & BOĞAZ KÖPRÜSÜ (Act 3!)
         =================================================================== */}
      {isMeydanAct && (
        <group>
          <CinemaLightingV23 preset="darkGlossyBoardroom" />
          <directionalLight
            position={[14, 22, 16]}
            intensity={1.35}
            color="#fff7ed"
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-left={-18}
            shadow-camera-right={18}
            shadow-camera-top={18}
            shadow-camera-bottom={-18}
            shadow-bias={-0.0004}
          />
          <pointLight position={[0, 10, 5]} color="#fef9c3" intensity={11} distance={38} decay={1.6} />
          <pointLight position={[0, 9, -12]} color="#e2e8f0" intensity={9} distance={48} decay={1.6} />

          <BesiktasMeydaniV26
            frame={f}
            statueTakeoff={statueTakeoff}
            bosphorusCelebrate={bosphorusCelebrate}
          />

          {/* 3 Cheering Beşiktaş Fans in the Plaza watching the Bronze Eagle Statue take flight! */}
          {[
            {pos: [-4.6, 0, 1.8] as [number, number, number], rotY: 2.55, num: '10', hair: 'shortQuiff' as const, flare: '#ffffff'},
            {pos: [4.8, 0, 1.6] as [number, number, number], rotY: -2.55, num: '7', hair: 'backwardsCap' as const, flare: '#ef4444'},
            {pos: [-6.6, 0, -4.6] as [number, number, number], rotY: 1.9, num: '19', hair: 'messyNoGlasses' as const, flare: '#ffffff'},
          ].map((pf, pi) => (
            <CinemaActorV24
              key={pi}
              position={pf.pos}
              rotation={[0, pf.rotY, 0]}
              outfitPreset="bjkMatchKit"
              jerseyNumber={pf.num}
              primaryColor="#f8fafc"
              secondaryColor="#090d16"
              accentColor="#dc2626"
              skinColor={pi === 1 ? '#e5b58a' : '#f2cca8'}
              headwear={pf.hair}
              hairColor="#1c1917"
              mood={statueTakeoff > 0.1 ? 'shocked' : 'happy'}
              pose={statueTakeoff > 0.15 ? 'dramaticGasp' : 'cheerBounce'}
              phaseOffset={pi * 1.7 + 0.5}
              autoSpeakerLife={false}
              boneProps={{rightHand: <HandFlare3D frame={f} color={pf.flare} />}}
            />
          ))}

          <ShockwaveDomeV20
            frame={rawFrame}
            triggerFrame={STATUE_FLY_F}
            durationFrames={48}
            position={[0, 4.2, -2.5]}
            color="#fef08a"
            maxRadius={7.5}
          />
          <ParticleBurstV20
            frame={rawFrame}
            triggerFrame={STATUE_FLY_F}
            position={[0, 4.4, -2.5]}
            colors={['#facc15', '#ffffff', '#fb923c']}
            count={40}
            speed={11.5}
            durationFrames={52}
          />
        </group>
      )}

      {/* ===================================================================
          WORLD C: ENCLOSED RIVAL CAFÉ CUTAWAY (GS & FB Fans Frozen in Shock!)
         =================================================================== */}
      {isCafeAct && (
        <group>
          <CozyCinemaCafeV21 frame={f} />
          <RivalCafePropsV26 frame={f} />

          {/* Galatasaray Fan seated naturally (sitRelaxed!) on left café chair in deadpan shock! */}
          <CinemaActorV24
            position={[-1.55, 0.22, -0.78]}
            rotation={[0, 0.12, 0]}
            outfitPreset="gsMatchKit"
            jerseyNumber="9"
            primaryColor="#dc2626"
            secondaryColor="#111827"
            accentColor="#facc15"
            skinColor="#f2cca8"
            headwear="messyNoGlasses"
            hairColor="#1c1917"
            mood="thousandYardStare"
            pose="sitRelaxed"
            phaseOffset={1.3}
            autoSpeakerLife={false}
          />

          {/* Fenerbahçe Fan seated naturally (sitRelaxed!) on right café chair frozen in shock! */}
          <CinemaActorV24
            position={[1.55, 0.22, -0.78]}
            rotation={[0, -0.12, 0]}
            outfitPreset="fbMatchKit"
            jerseyNumber="10"
            primaryColor="#facc15"
            secondaryColor="#0f2964"
            accentColor="#1d4ed8"
            skinColor="#e5b58a"
            headwear="shortQuiff"
            hairColor="#27170e"
            mood="shocked"
            pose="sitRelaxed"
            phaseOffset={2.9}
            autoSpeakerLife={false}
          />
        </group>
      )}

      {/* GPU Post-Processing Cinema Pipeline (Bloom threshold 1.32 prevents ANY white washout!) */}
      <CinemaPipelineV24
        enableAO={true}
        aoIntensity={0.36}
        aoRadius={0.44}
        bloomStrength={f >= GOAL_NET_HIT_F ? 0.18 : 0.14}
        bloomThreshold={1.32}
        bloomRadius={0.42}
        motionBlur={optics.motionBlur}
        zoomBlur={optics.zoomBlur}
        saturation={isCafeAct ? 1.14 : 1.18}
        contrast={1.08}
        sharpen={0.28}
        vignette={isCafeAct ? 0.16 : 0.19}
        warmth={isCafeAct ? 0.042 : 0.025}
        chromatic={0.0009 + optics.zoomBlur * 0.018}
      />
    </>
  );
};

// Safe-zone kinetic stamp overlay (positioned cleanly at top: 256px below HUD & YT Shorts UI!)
const KineticStampV26: React.FC<{
  frame: number;
  start: number;
  end: number;
  text: string;
  color: string;
  border?: string;
}> = ({frame, start, end, text, color, border = '#ffffff'}) => {
  if (frame < start || frame > end) return null;
  const age = frame - start;
  const scale = age < 10 ? 0.55 + (age / 10) * 0.55 : age < 16 ? 1.1 - ((age - 10) / 6) * 0.1 : 1.0;
  const op = frame > end - 10 ? Math.max(0, (end - frame) / 10) : 1;
  return (
    <div
      style={{
        position: 'absolute',
        top: YT_SHORTS_SAFE_ZONES.stampTopPx,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 42,
        opacity: op,
        transform: `scale(${scale}) rotate(-1.5deg)`,
      }}
    >
      <div
        style={{
          background: 'rgba(9, 13, 22, 0.88)',
          border: `4px solid ${border}`,
          borderRadius: 18,
          padding: '10px 28px',
          fontFamily: '"Impact", "Arial Black", sans-serif',
          fontSize: 54,
          fontWeight: 900,
          letterSpacing: 1.8,
          color,
          textShadow: '0 4px 12px rgba(0,0,0,0.75)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.55)',
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const BesiktasSampiyonV26: React.FC = () => {
  const frame = useCurrentFrame();

  const captionLines = useMemo<CaptionLineV23[]>(
    () =>
      MANIFEST.lines.map((ln) => ({
        id: ln.id,
        speaker: ln.speaker,
        text: ln.text,
        mood: ln.mood,
        startFrame: ln.startFrame,
        endFrame: ln.endFrame,
        words: ln.words,
      })),
    [],
  );

  // Dynamic safe-zone live scoreboard HUD matching the active story moment!
  const hudLabel =
    frame < GOAL_NET_HIT_F
      ? "TÜPRAŞ STADYUMU • 90+4'"
      : frame < MEYDAN_START_F
        ? 'DOLMABAHÇE • TARİHİ AN'
        : frame < CAFE_START_F
          ? 'BEŞİKTAŞ MEYDANI • BOĞAZ'
          : frame < FINALE_START_F
            ? 'KARŞI KAFE • CANLI TEPKİ'
            : 'BEŞİKTAŞ • 1903';
  const hudValue =
    frame < GOAL_NET_HIT_F
      ? 'BJK 1 - 1'
      : frame < MEYDAN_START_F
        ? 'BJK 2 - 1 ŞAMPİYON'
        : frame < CAFE_START_F
          ? 'KARTAL UÇTU!'
          : frame < FINALE_START_F
            ? 'DONDU KALDILAR'
            : 'ŞAMPİYON KARTAL';
  const hudAccent =
    frame < GOAL_NET_HIT_F ? '#ef4444' : frame < CAFE_START_F ? '#facc15' : '#f8fafc';

  const speedLinesActive =
    (frame >= STRIKE_IMPACT_F && frame < GOAL_NET_HIT_F + 28) ||
    (frame >= STATUE_FLY_F && frame < STATUE_FLY_F + 48);

  return (
    <AbsoluteFill style={{backgroundColor: '#050814'}}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows="percentage"
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
        camera={{fov: 56, near: 0.1, far: 300}}
      >
        <BesiktasStage3D />
      </ThreeCanvas>

      {/* Dynamic Anime Speed Lines & Crisp 2-Frame Impact Flash on Kick / Goal / Eagle Takeoff! */}
      {speedLinesActive && <MangaSpeedLines mode="radial" color="#ffffff" opacity={0.32} />}
      <AnimeImpactFrameV20 triggerFrames={[STRIKE_IMPACT_F, GOAL_NET_HIT_F, STATUE_FLY_F]} durationFrames={4} />

      {/* Safe-Zone Kinetic Event Stamps (strictly where background is clean sky — ZERO TV/Jumbotron overlap!) */}
      <KineticStampV26 frame={frame} start={GOAL_NET_HIT_F} end={1125} text="BEŞİKTAŞ ŞAMPİYON!" color="#facc15" border="#ffffff" />
      <KineticStampV26 frame={frame} start={1320} end={1525} text="12M DEV KARA KARTAL" color="#ffffff" border="#facc15" />
      <KineticStampV26 frame={frame} start={1740} end={1950} text="KARTAL HEYKELİ UÇTU!" color="#facc15" border="#ffffff" />

      {/* @Bad0menlarry V26 Safe-Zone HUD, Handle Pill & Final 4.2s Subscribe + Part-2 End-Card! */}
      <ChannelGrowthOverlayV26
        channel="Bad0menlarry"
        totalFrames={BESIKTAS_SAMPIYON_V26_DURATION}
        hudLabel={hudLabel}
        hudValue={hudValue}
        hudAccent={hudAccent}
        hudPulse={frame >= GOAL_NET_HIT_F}
        endCtaHeadline="ABONE OL + SIRADAKİ TAKIMI YAZ!"
        endCtaSubline="GS mi? Trabzonspor mu? Yorumlarda seç!"
        endCtaSeconds={4.2}
      />

      {/* Safe-Zone Viral Word-by-Word Captions (bottom: 345px — ZERO YT Shorts button occlusion!) */}
      <ViralCaptionsV23
        lines={captionLines}
        stylePreset="geloHighlight"
        bottomPx={YT_SHORTS_SAFE_ZONES.captionBottomPx}
      />

      {/* MASTER AUDIO MIX: Calm Turkish Puck VO + Stadium Anthem BGM + Bespoke Beşiktaş Foley SFX! */}
      <Audio src={staticFile(MANIFEST.voFile)} volume={1.0} />
      <Audio src={staticFile(MANIFEST.bgmFile)} volume={0.22} />

      <Sequence from={WHISTLE_F} durationInFrames={45}>
        <Audio src={staticFile('audio/besiktas_sampiyon_v26/sfx_whistle.wav')} volume={0.58} />
      </Sequence>
      <Sequence from={STRIKE_IMPACT_F} durationInFrames={65}>
        <Audio src={staticFile('audio/besiktas_sampiyon_v26/sfx_kick_rocket.wav')} volume={0.78} />
      </Sequence>
      <Sequence from={GOAL_NET_HIT_F} durationInFrames={220}>
        <Audio src={staticFile('audio/besiktas_sampiyon_v26/sfx_goal_roar.wav')} volume={0.62} />
      </Sequence>
      <Sequence from={EAGLE_ARRIVE_F + 25} durationInFrames={175}>
        <Audio src={staticFile('audio/besiktas_sampiyon_v26/sfx_eagle_swoop.wav')} volume={0.68} />
      </Sequence>
      <Sequence from={STATUE_FLY_F - 5} durationInFrames={135}>
        <Audio src={staticFile('audio/besiktas_sampiyon_v26/sfx_statue_fly.wav')} volume={0.66} />
      </Sequence>
      <Sequence from={BOSPHORUS_PAN_F + 40} durationInFrames={120}>
        <Audio src={staticFile('audio/besiktas_sampiyon_v26/sfx_ferry_horn.wav')} volume={0.56} />
      </Sequence>
      <Sequence from={CAFE_START_F + 12} durationInFrames={55}>
        <Audio src={staticFile('audio/besiktas_sampiyon_v26/sfx_cafe_record.wav')} volume={0.54} />
      </Sequence>

      {/* Crisp Camera Whip-Pan Air Whooshes */}
      {[365, 580, 670, 1134, 1545, 1838, 2045, 2330].map((wf) => (
        <Sequence key={wf} from={wf} durationInFrames={20}>
          <Audio src={staticFile('audio/besiktas_sampiyon_v26/sfx_whoosh.wav')} volume={0.34} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
