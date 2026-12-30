import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import manifestJson from '../../public/audio/derbi_yanlis_tribun_v26/manifest.json';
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
  DerbyPenaltyPitchV26,
  LeftBehindTeaCup3D,
  MegaphoneHandProp3D,
  RivalDerbyStandV26,
  SweatDrops3D,
  TeaCupHandProp3D,
} from '../locations/DerbiYanlisTribunWorldsV26';
import {HandFlare3D, PenaltyRocketVFX3D} from '../locations/ChobaniStadiumApocalypseV24';
import {
  GoalkeeperGlove3D,
  GrassSprayBurst3D,
  SoccerBall3D,
} from '../locations/LivingStadiumArenaV24';
import {
  AnimeImpactFrameV20,
  ParticleBurstV20,
  ShockwaveDomeV20,
} from '../vfx/CinemaVFXV20';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {ViralCaptionsV23, type CaptionLineV23} from '../vfx/ViralCaptionsV23';
import {ChannelGrowthOverlayV26} from '../components/ChannelGrowthOverlayV26';
import {YT_SHORTS_SAFE_ZONES} from '../config/channelProfilesV26';

interface DerbiManifest {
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

const MANIFEST = manifestJson as DerbiManifest;

export const DERBI_YANLIS_TRIBUN_V26_FPS = MANIFEST.fps;
export const DERBI_YANLIS_TRIBUN_V26_DURATION = MANIFEST.totalFrames;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

// Exact event frames synced to the 43.70s unified Puck Turkish manifest!
const CROWD_LEADER_F = 544;    // l02: "Sağımda 40 yıllık tribün lideri,"
const FLARE_BRO_F = 656;       // l02: "solumda meşaleli fanatik abi..."
const BJK_SPY_F = 768;         // l02: "Arkamda ise bir BEŞİKTAŞLI..."
const PITCH_CUT_F = 1053;      // l03: "Tam maç bitsin diye dua ederken FB PENALTI kazandı!"
const WHISTLE_F = 1176;        // l03: "FB PENALTI kazandı!"
const RUNUP_START_F = 1190;    // Striker sprints cleanly from z=4.2 -> stops at z=1.55 (1.55u BEHIND ball!)
const WINDUP_F = 1236;         // Windup cleanly anchored at (0.55, 1.55)
const STRIKE_IMPACT_F = 1254;  // l03: "Top doksana FÜZE gibi gidince"
const GOAL_NET_HIT_F = 1356;   // Ball rockets into top-right net!
const MERT_JUMP_F = 1388;      // l03: "refleksle fırlayıp 'GOOOL BE!' diye bağırdım!"
const DEAD_SILENCE_F = 1575;   // l04: "O saniye bütün tribünde ÇIT ÇIKMADI..."
const HEAD_TURN_F = 1720;      // l04: "Bütün Galatasaraylılar aynı anda AĞIR ÇEKİMDE kafayı bana çevirdi!"
const BJK_ESCAPE_F = 1936;     // l04: "Beşiktaşlı abi çayı bırakıp ÇOKTAN TÜYDÜ!"
const STAIR_CHASE_F = 2085;    // l05: "Benimse merdivenlerde ömrümün EN HIZLI DEPARI başladı!"
const CTA_HERO_F = 2310;       // l05: "Sen olsan golde SEVİNİR MİYDİN, yoksa SUSAR MIYDIN?"

const IMPACT_FRAMES = [STRIKE_IMPACT_F, GOAL_NET_HIT_F, DEAD_SILENCE_F];

const STRIKER_POSES: PoseKeyframeV24[] = [
  {startFrame: 0, pose: 'footballPenaltyStance', blendFrames: 0},
  {startFrame: RUNUP_START_F, pose: 'footballDribbleLean', blendFrames: 6},
  {startFrame: WINDUP_F, pose: 'footballKickWindup', blendFrames: 5},
  {startFrame: STRIKE_IMPACT_F, pose: 'footballStrikeFollow', blendFrames: 4},
];

const GK_POSES: PoseKeyframeV24[] = [
  {startFrame: 0, pose: 'gkReadyCrouch', blendFrames: 0},
  {startFrame: 1295, pose: 'gkDiveReach', blendFrames: 5},
];

// 14 Surrounding Galatasaray Derby Fans seated cleanly across Rows 1, 2 & 3 (2.2u spacing = ZERO clipping!)
interface StandFanSpec {
  id: string;
  rowY: number;
  x: number;
  z: number;
  num: string;
  hair: 'shortQuiff' | 'messyNoGlasses' | 'backwardsCap' | 'cap';
  skin: string;
  role?: 'leader' | 'flare';
  seed: number;
}

const GS_STAND_FANS: StandFanSpec[] = [
  // Row 1 (y=0.0, z=1.8)
  {id: 'r1_1', rowY: 0.0, x: -4.4, z: 1.8, num: '9', hair: 'cap', skin: '#e5b58a', seed: 1.1},
  {id: 'r1_2', rowY: 0.0, x: -2.2, z: 1.8, num: '10', hair: 'shortQuiff', skin: '#f2cca8', seed: 1.7},
  {id: 'r1_3', rowY: 0.0, x: 0.0, z: 1.8, num: '34', hair: 'messyNoGlasses', skin: '#d8a47f', seed: 2.3},
  {id: 'r1_4', rowY: 0.0, x: 2.2, z: 1.8, num: '1', hair: 'backwardsCap', skin: '#f6d7b9', seed: 2.9},
  {id: 'r1_5', rowY: 0.0, x: 4.4, z: 1.8, num: '53', hair: 'shortQuiff', skin: '#ecc29c', seed: 3.4},
  // Row 2 (y=1.6, z=-0.8) — flanking Mert (#10 FB at x=0.0)!
  {id: 'r2_1', rowY: 1.6, x: -4.4, z: -0.8, num: '11', hair: 'backwardsCap', skin: '#e5b58a', seed: 4.1},
  {id: 'r2_flare', rowY: 1.6, x: -2.2, z: -0.8, num: '9', hair: 'messyNoGlasses', skin: '#d8a47f', role: 'flare', seed: 4.8},
  {id: 'r2_leader', rowY: 1.6, x: 2.2, z: -0.8, num: '10', hair: 'shortQuiff', skin: '#ecc29c', role: 'leader', seed: 5.5},
  {id: 'r2_5', rowY: 1.6, x: 4.4, z: -0.8, num: '4', hair: 'cap', skin: '#f2cca8', seed: 6.2},
  // Row 3 (y=3.2, z=-3.4) — flanking Sneaky Beşiktaş #10 fan (at x=0.0)!
  {id: 'r3_1', rowY: 3.2, x: -4.4, z: -3.4, num: '7', hair: 'shortQuiff', skin: '#f2cca8', seed: 6.9},
  {id: 'r3_2', rowY: 3.2, x: -2.2, z: -3.4, num: '8', hair: 'cap', skin: '#e5b58a', seed: 7.4},
  {id: 'r3_4', rowY: 3.2, x: 2.2, z: -3.4, num: '22', hair: 'messyNoGlasses', skin: '#f6d7b9', seed: 8.1},
  {id: 'r3_5', rowY: 3.2, x: 4.4, z: -3.4, num: '45', hair: 'backwardsCap', skin: '#d8a47f', seed: 8.8},
];

const DerbiStage3D: React.FC = () => {
  const rawFrame = useCurrentFrame();
  const {effectiveFrame: f} = evalHitStopFrameV24(rawFrame, IMPACT_FRAMES, 3);

  const isPitchCut = rawFrame >= PITCH_CUT_F && rawFrame < MERT_JUMP_F;
  const isStandScene = !isPitchCut;
  const isChaseAct = rawFrame >= STAIR_CHASE_F;

  // =========================================================================
  // 1. STAND CHOREOGRAPHY: MERT (#10 FB), 13 GS ULTRAS & SNEAKY BEŞİKTAŞLI (#10)!
  // =========================================================================
  const goalScored = f >= GOAL_NET_HIT_F;
  const silenceTension = f >= DEAD_SILENCE_F && f < STAIR_CHASE_F ? clamp01((f - DEAD_SILENCE_F) / 24) : 0;
  const headTurnU = easeInOut(clamp01((f - HEAD_TURN_F) / 56));

  // Sneaky BJK #10 fan calmly sips tea at [0, 3.36, -3.4], then runs cleanly to LEFT exit balcony [8.0, 5.4, -6.6]!
  const bjkRunU = easeInOut(clamp01((f - BJK_ESCAPE_F) / 110));
  const bjkPos: [number, number, number] =
    f < BJK_ESCAPE_F
      ? [0.0, 3.36, -3.4]
      : [lerp(0.0, 8.0, bjkRunU), lerp(3.2, 5.4, bjkRunU), lerp(-3.4, -6.6, bjkRunU)];
  const bjkRotY = f < BJK_ESCAPE_F ? 0.0 : bjkRunU < 0.92 ? Math.PI / 2 : 0.25;

  // Mert (#10 FB): sits sweating -> leaps UP yelling GOOOL BE -> freezes -> sprints UP exit stairs -> stands at [10.8, 5.4, -6.2]!
  const chaseU = clamp01((f - STAIR_CHASE_F) / 225);
  let mertPos: [number, number, number] = [0.0, 1.76, -0.8];
  let mertRotY = 0.0;
  let mertPose: 'sitRelaxed' | 'cheerBounce' | 'shockedBackstep' | 'run' = 'sitRelaxed';
  let mertMood: 'thousandYardStare' | 'happy' | 'shocked' = 'thousandYardStare';

  if (f < MERT_JUMP_F) {
    mertPos = [0.0, 1.76, -0.8];
    mertPose = 'sitRelaxed';
    mertMood = 'thousandYardStare';
  } else if (f < DEAD_SILENCE_F) {
    mertPos = [0.0, 1.6, -0.32];
    mertPose = 'cheerBounce';
    mertMood = 'happy';
  } else if (f < STAIR_CHASE_F) {
    // Frozen in pure dread with subtle terrified micro-shiver under the Noir spotlight!
    const shiverX = Math.sin(f * 2.1) * 0.032 * silenceTension;
    mertPos = [shiverX, 1.6, -0.32];
    mertPose = 'shockedBackstep';
    mertMood = 'shocked';
  } else if (f < CTA_HERO_F) {
    mertPos = [10.4, lerp(0.25, 5.3, chaseU), lerp(2.0, -6.0, chaseU)];
    mertRotY = Math.PI;
    mertPose = 'run';
    mertMood = 'shocked';
  } else {
    // Clean 2.8u to the right of sneaky BJK #10 fan (ZERO overlap!) facing camera in comedic panic!
    mertPos = [10.8, 5.35, -6.2];
    mertRotY = -0.15;
    mertPose = 'shockedBackstep';
    mertMood = 'shocked';
  }

  // =========================================================================
  // 2. PENALTY PITCH CHOREOGRAPHY (ZERO WALKING ON BALL — STOPS 1.55u BEHIND!)
  // =========================================================================
  let strikerPos: [number, number, number] = [0.0, 0, 4.2];
  if (f >= RUNUP_START_F && f < WINDUP_F) {
    const u = easeInOut((f - RUNUP_START_F) / (WINDUP_F - RUNUP_START_F));
    strikerPos = [lerp(0.0, 0.55, u), 0, lerp(4.2, 1.55, u)];
  } else if (f >= WINDUP_F) {
    strikerPos = [0.55, 0, 1.55]; // Mathematically locked 1.55u BEHIND ball at [0, 0.38, 0.0]!
  }

  let ballPos: [number, number, number] = [0, 0.38, 0.0];
  let ballSpin: [number, number, number] = [0, 0, 0];
  const ballInFlight = f >= STRIKE_IMPACT_F && f < GOAL_NET_HIT_F;
  if (ballInFlight) {
    const u = clamp01((f - STRIKE_IMPACT_F) / (GOAL_NET_HIT_F - STRIKE_IMPACT_F));
    ballPos = [
      lerp(0, 4.45, u),
      lerp(0.38, 4.35, easeOut(u)) + Math.sin(u * Math.PI) * 0.4,
      lerp(0, -13.6, u),
    ];
    ballSpin = [-u * 30, u * 16, -u * 12];
  } else if (f >= GOAL_NET_HIT_F) {
    ballPos = [4.35, 3.85, -13.7];
  }

  let gkPos: [number, number, number] = [0, 0, -11.4];
  let gkRotZ = 0;
  if (f >= 1295) {
    const d = easeOut((f - 1295) / 60);
    gkPos = [lerp(0, 2.85, d), 0.58 * d + Math.sin(d * Math.PI) * 0.55, -11.4];
    gkRotZ = -1.25 * d;
  }

  const strikerPose = evalPoseTimelineV24(f, STRIKER_POSES);
  const gkPose = evalPoseTimelineV24(f, GK_POSES);
  const netRipple = f >= GOAL_NET_HIT_F ? Math.max(0, 1 - (f - GOAL_NET_HIT_F) / 60) : 0;

  // =========================================================================
  // 3. 14-SHOT 60 FPS CINEMA DIRECTOR CAMERA SCRIPT (ZERO OBSTRUCTIONS!)
  // =========================================================================
  const shots = useMemo<CinemaShotV24[]>(
    () => [
      // Shot 1 [0..265]: INSTANT 0-SECOND VISUAL HOOK — MERT IN YELLOW-NAVY SURROUNDED BY SEA OF RED-YELLOW!
      {
        id: 's01_wrong_stand_hook',
        startFrame: 0,
        endFrame: 265,
        preset: 'orbitReveal',
        transitionIn: 'hardCut',
        fromPos: [-3.2, 5.2, 8.6],
        toPos: [2.4, 4.9, 8.2],
        lookAt: [0.0, 3.8, -0.8],
        fovStart: 56,
        fovEnd: 52,
      },
      // Shot 2 [265..544]: TIGHT PUSH-IN ON SWEATING MERT (#10 FB) TRAPPED BETWEEN GS ULTRAS!
      {
        id: 's02_mert_trapped',
        startFrame: 265,
        endFrame: CROWD_LEADER_F,
        preset: 'shotReverseA',
        transitionIn: 'crashZoomIn',
        transitionFrames: 7,
        fromPos: [0.8, 4.6, 5.6],
        toPos: [-0.4, 4.45, 4.5],
        lookAt: [0.0, 4.15, -0.8],
        fovStart: 50,
        fovEnd: 46,
      },
      // Shot 3 [544..656]: HIGH CLEAN CLOSE-UP ON 40-YEAR GS TRİBÜN LİDERİ WITH MEGAPHONE (ZERO ROW-1 CAP BLOCK!)
      {
        id: 's03_tribun_lideri',
        startFrame: CROWD_LEADER_F,
        endFrame: FLARE_BRO_F,
        preset: 'shotReverseB',
        transitionIn: 'whipPanRight',
        transitionFrames: 6,
        fromPos: [2.8, 5.45, 3.3],
        toPos: [2.3, 5.35, 2.7],
        lookAt: [2.2, 4.25, -0.8],
        fovStart: 48,
        fovEnd: 44,
      },
      // Shot 4 [656..768]: HIGH CLEAN CLOSE-UP ON FLARE-WAVING FANATİK ABİ (FULL HEAD + FLARE FRAMED!)
      {
        id: 's04_flare_ultra',
        startFrame: FLARE_BRO_F,
        endFrame: BJK_SPY_F,
        preset: 'shotReverseA',
        transitionIn: 'whipPanLeft',
        transitionFrames: 6,
        fromPos: [-2.9, 5.75, 4.3],
        toPos: [-2.4, 5.65, 3.7],
        lookAt: [-2.2, 4.95, -0.8],
        fovStart: 50,
        fovEnd: 46,
      },
      // Shot 5 [768..1053]: VIRAL EASTER EGG — SNEAKY BEŞİKTAŞ #10 WEARING SHADES SIPPING TEA IN ROW 3!
      {
        id: 's05_sneaky_bjk_tea',
        startFrame: BJK_SPY_F,
        endFrame: PITCH_CUT_F,
        preset: 'macroInsert',
        transitionIn: 'crashZoomIn',
        transitionFrames: 7,
        fromPos: [-1.4, 6.2, 2.8],
        toPos: [0.9, 6.05, 1.8],
        lookAt: [0.0, 5.7, -3.4],
        fovStart: 48,
        fovEnd: 44,
      },
      // Shot 6 [1053..1280]: DERBY PITCH 90+4' PENALTY — FULL UNCROPPED FB #11 + 1.55u CLEAR GAP BEHIND BALL!
      {
        id: 's06_penalty_strike',
        startFrame: PITCH_CUT_F,
        endFrame: 1280,
        preset: 'actionTrack',
        transitionIn: 'whipPanRight',
        transitionFrames: 7,
        fromPos: [7.2, 3.5, 8.6],
        toPos: [6.4, 3.0, 6.4],
        lookAt: [0.4, 1.9, 1.3],
        lookAtEnd: [0.4, 1.8, 0.2],
        fovStart: 56,
        fovEnd: 52,
      },
      // Shot 7 [1280..1388]: TOP-RIGHT CORNER ROCKET GOAL PAST DIVING GS KEEPER!
      {
        id: 's07_penalty_goal',
        startFrame: 1280,
        endFrame: MERT_JUMP_F,
        preset: 'lowAngleHero',
        transitionIn: 'matchAction',
        fromPos: [-2.8, 3.7, 0.2],
        toPos: [1.0, 4.0, -0.4],
        lookAt: [2.2, 3.4, -12.4],
        fovStart: 58,
        fovEnd: 60,
      },
      // Shot 8 [1388..1575]: MERT LEAPS OFF SEAT SHOUTING "GOOOL BE!!" IN MIDDLE OF GS STAND!
      {
        id: 's08_mert_celebrates',
        startFrame: MERT_JUMP_F,
        endFrame: DEAD_SILENCE_F,
        preset: 'lowAngleHero',
        transitionIn: 'crashZoomOut',
        transitionFrames: 6,
        fromPos: [-1.4, 4.6, 7.4],
        toPos: [1.2, 4.8, 6.8],
        lookAt: [0.0, 4.2, -0.4],
        fovStart: 54,
        fovEnd: 50,
      },
      // Shot 9 [1575..1720]: DEAD SILENCE HORROR FREEZE — MERT REALIZES WHAT HE JUST DID!
      {
        id: 's09_oh_no_freeze',
        startFrame: DEAD_SILENCE_F,
        endFrame: HEAD_TURN_F,
        preset: 'dutchTension',
        transitionIn: 'crashZoomIn',
        transitionFrames: 5,
        fromPos: [0.8, 4.7, 5.8],
        toPos: [-0.6, 4.6, 4.8],
        lookAt: [0.0, 4.3, -0.35],
        fovStart: 48,
        fovEnd: 44,
        roll: -0.055,
      },
      // Shot 10 [1720..1936]: THE 2.6M-VIEW SIGNATURE SHOT — ALL GS ULTRAS SLOWLY TURN HEADS AT MERT!
      {
        id: 's10_synchronized_glare',
        startFrame: HEAD_TURN_F,
        endFrame: BJK_ESCAPE_F,
        preset: 'orbitReveal',
        transitionIn: 'crashZoomOut',
        transitionFrames: 7,
        fromPos: [-3.6, 5.5, 9.2],
        toPos: [3.4, 5.4, 9.0],
        lookAt: [0.0, 4.1, -0.8],
        fovStart: 58,
        fovEnd: 56,
      },
      // Shot 11 [1936..2085]: SNEAKY BEŞİKTAŞLI ABİ BOLTING CLEANLY TOWARD GREEN ÇIKIŞ TUNNEL!
      {
        id: 's11_bjk_escapes',
        startFrame: BJK_ESCAPE_F,
        endFrame: STAIR_CHASE_F,
        preset: 'actionTrack',
        transitionIn: 'whipPanRight',
        transitionFrames: 6,
        fromPos: [3.8, 6.4, 4.8],
        toPos: [6.8, 6.8, 3.6],
        lookAt: [5.2, 5.6, -4.4],
        lookAtEnd: [9.4, 6.6, -6.2],
        fovStart: 54,
        fovEnd: 52,
      },
      // Shot 12 [2085..2310]: OPEN STAIRCASE AXIS SPRINT CHASE (ZERO YELLOW HANDRAIL BLOCK!)
      {
        id: 's12_stair_chase',
        startFrame: STAIR_CHASE_F,
        endFrame: CTA_HERO_F,
        preset: 'actionTrack',
        transitionIn: 'whipPanRight',
        transitionFrames: 6,
        fromPos: [11.8, 3.8, 6.6],
        toPos: [11.4, 7.2, 1.8],
        lookAt: [10.0, 3.2, -1.0],
        lookAtEnd: [9.8, 6.4, -6.2],
        fovStart: 58,
        fovEnd: 54,
      },
      // Shot 13 [2310..2622]: CLEAN HERO CTA FINALE — MERT (+10.8) & SMUG BJK (+8.0) UNDER ÇIKIŞ TUNNEL (ZERO OVERLAP!)
      {
        id: 's13_comedy_cta_finale',
        startFrame: CTA_HERO_F,
        endFrame: DERBI_YANLIS_TRIBUN_V26_DURATION,
        preset: 'lowAngleHero',
        transitionIn: 'crashZoomIn',
        transitionFrames: 7,
        fromPos: [11.8, 8.2, 0.4],
        toPos: [9.4, 8.3, 0.2],
        lookAt: [9.5, 7.3, -6.2],
        fovStart: 56,
        fovEnd: 54,
      },
    ],
    [],
  );

  const optics = evalTransitionOpticsV24(rawFrame, shots, IMPACT_FRAMES);

  return (
    <>
      <CinemaDirectorV24
        frame={rawFrame}
        fps={60}
        shots={shots}
        impactFrames={IMPACT_FRAMES}
        shakeMagnitude={0.26}
      />

      {/* ===================================================================
          WORLD A: 3-TIERED GALATASARAY DERBY STAND + ESCAPE STAIRS!
         =================================================================== */}
      {isStandScene && (
        <group>
          <CinemaLightingV23 preset="darkGlossyBoardroom" />
          {/* Dynamic Stadium -> Noir Interrogation Lighting Shift during Dead-Silence Head Turn! */}
          <directionalLight
            position={[10, 20, 14]}
            intensity={lerp(1.42, 0.36, silenceTension)}
            color={silenceTension > 0.3 ? '#fca5a5' : '#fff9eb'}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-left={-16}
            shadow-camera-right={16}
            shadow-camera-top={16}
            shadow-camera-bottom={-16}
            shadow-bias={-0.0004}
          />
          <pointLight
            position={[0, 10, 6]}
            color="#f8fafc"
            intensity={lerp(10.5, 2.4, silenceTension)}
            distance={34}
            decay={1.6}
          />
          <pointLight position={[10, 9, -2]} color="#fef9c3" intensity={9.5} distance={28} decay={1.6} />

          {/* DRAMATIC NOIR INTERROGATION SPOTLIGHT + CRIMSON RIM BACKLIGHT ON MERT & 13 GS ULTRAS! */}
          {silenceTension > 0.08 && (
            <>
              <pointLight
                position={[0, 6.8, 0.8]}
                color="#fffbeb"
                intensity={10.5 * silenceTension}
                distance={14}
                decay={1.7}
              />
              <pointLight
                position={[-6, 6.5, -4.5]}
                color="#ef4444"
                intensity={16 * silenceTension}
                distance={24}
                decay={1.5}
              />
              <pointLight
                position={[6, 6.5, -4.5]}
                color="#ef4444"
                intensity={16 * silenceTension}
                distance={24}
                decay={1.5}
              />
            </>
          )}

          <RivalDerbyStandV26
            frame={f}
            goalScored={goalScored}
            silenceTension={silenceTension}
          />

          {/* MERT — OUR HERO IN BRIGHT YELLOW-NAVY FENERBAHÇE #10 JERSEY + ANIMATED PANIC SWEAT DROPS! */}
          <CinemaActorV24
            position={mertPos}
            rotation={[0, mertRotY, 0]}
            outfitPreset="fbMatchKit"
            jerseyNumber="10"
            primaryColor="#facc15"
            secondaryColor="#0f2964"
            accentColor="#1d4ed8"
            skinColor="#f2cca8"
            headwear="shortQuiff"
            hairColor="#1c1917"
            mood={mertMood}
            pose={mertPose}
            mouthOpen={f >= MERT_JUMP_F && f < DEAD_SILENCE_F ? 0.85 : f >= DEAD_SILENCE_F ? 0.55 : 0}
            phaseOffset={0.6}
            autoSpeakerLife={false}
            boneProps={{
              faceFront: (
                <SweatDrops3D
                  frame={f}
                  active={f < MERT_JUMP_F || (f >= DEAD_SILENCE_F && f < STAIR_CHASE_F) || f >= CTA_HERO_F}
                />
              ),
            }}
          />

          {/* SNEAKY BEŞİKTAŞLI ABİ (#10 Siyah-Beyaz + Sunglasses + Steaming Turkish Tea!) */}
          <CinemaActorV24
            position={bjkPos}
            rotation={[0, bjkRotY, 0]}
            outfitPreset="bjkMatchKit"
            jerseyNumber="10"
            primaryColor="#f8fafc"
            secondaryColor="#090d16"
            accentColor="#dc2626"
            skinColor="#e5b58a"
            headwear="backwardsCap"
            hairColor="#111827"
            wearingShades={true}
            mood={f >= BJK_ESCAPE_F ? 'smug' : 'neutral'}
            pose={f < BJK_ESCAPE_F ? 'sitRelaxed' : bjkRunU < 0.92 ? 'run' : 'wave'}
            phaseOffset={2.2}
            autoSpeakerLife={false}
            boneProps={{
              rightHand: f < BJK_ESCAPE_F ? <TeaCupHandProp3D frame={f} /> : undefined,
            }}
          />

          {/* COMEDIC DETAIL: Abandoned Steaming Tea Glass left cleanly on Row 3 seat after Beşiktaş #10 bolts! */}
          {f >= BJK_ESCAPE_F && <LeftBehindTeaCup3D frame={f} position={[0.0, 4.36, -3.38]} />}

          {/* 13 SURROUNDING GALATASARAY ULTRAS (All turn heads in slow-motion unison at HEAD_TURN_F!) */}
          {GS_STAND_FANS.map((fan) => {
            const targetYaw = Math.atan2(0 - fan.x, -0.32 - fan.z);
            const curRotY = lerp(0, targetYaw, headTurnU);
            const isLeader = fan.role === 'leader';
            const isFlare = fan.role === 'flare';

            return (
              <CinemaActorV24
                key={fan.id}
                position={[fan.x, fan.rowY + 0.16, fan.z]}
                rotation={[0, curRotY, 0]}
                outfitPreset="gsMatchKit"
                jerseyNumber={fan.num}
                primaryColor="#dc2626"
                secondaryColor="#111827"
                accentColor="#facc15"
                skinColor={fan.skin}
                headwear={fan.hair}
                hairColor={fan.seed % 2 > 1 ? '#1c1917' : '#3b2414'}
                mood={f >= HEAD_TURN_F ? 'fireRage' : isLeader || isFlare ? 'angry' : 'happy'}
                pose={isFlare && f >= FLARE_BRO_F - 20 && f < HEAD_TURN_F ? 'wave' : 'sitRelaxed'}
                phaseOffset={fan.seed}
                autoSpeakerLife={false}
                boneProps={{
                  rightHand: isLeader ? (
                    <MegaphoneHandProp3D frame={f} roaring={f < DEAD_SILENCE_F} />
                  ) : isFlare ? (
                    <HandFlare3D frame={f} color="#ef4444" />
                  ) : undefined,
                }}
              />
            );
          })}

          {/* 5 FURIOUS CHASING GALATASARAY ULTRAS STORMING UP THE CONCRETE STAIRS BEHIND MERT! */}
          {isChaseAct &&
            [
              {lag: 0.20, maxU: 0.56, num: '10', xOff: -0.78, prop: 'flare' as const, seed: 1.4},
              {lag: 0.30, maxU: 0.46, num: '9', xOff: 0.78, prop: 'megaphone' as const, seed: 2.7},
              {lag: 0.42, maxU: 0.36, num: '53', xOff: -0.15, prop: 'flare' as const, seed: 3.9},
              {lag: 0.54, maxU: 0.24, num: '7', xOff: -0.82, prop: 'none' as const, seed: 5.1},
              {lag: 0.64, maxU: 0.14, num: '34', xOff: 0.72, prop: 'flare' as const, seed: 6.3},
            ].map((ch, ci) => {
              const cu = Math.min(ch.maxU, clamp01(chaseU - ch.lag));
              if (cu <= 0) return null;
              return (
                <CinemaActorV24
                  key={`chase_${ci}`}
                  position={[10.0 + ch.xOff, lerp(0.1, 4.3, cu), lerp(2.6, -4.4, cu)]}
                  rotation={[0, Math.PI, 0]}
                  outfitPreset="gsMatchKit"
                  jerseyNumber={ch.num}
                  primaryColor="#dc2626"
                  secondaryColor="#111827"
                  accentColor="#facc15"
                  skinColor={ci % 2 === 1 ? '#d8a47f' : '#e5b58a'}
                  headwear={ci % 3 === 0 ? 'shortQuiff' : ci % 3 === 1 ? 'messyNoGlasses' : 'cap'}
                  hairColor="#1c1917"
                  mood="fireRage"
                  pose="run"
                  phaseOffset={ch.seed}
                  autoSpeakerLife={false}
                  boneProps={{
                    rightHand:
                      ch.prop === 'flare' ? (
                        <HandFlare3D frame={f} color={ci % 2 === 0 ? '#ef4444' : '#facc15'} />
                      ) : ch.prop === 'megaphone' ? (
                        <MegaphoneHandProp3D frame={f} roaring={true} />
                      ) : undefined,
                  }}
                />
              );
            })}
        </group>
      )}

      {/* ===================================================================
          WORLD B: 90+4' DERBY PENALTY CUTAWAY (ZERO WALKING ON BALL!)
         =================================================================== */}
      {isPitchCut && (
        <group>
          <CinemaLightingV23 preset="darkGlossyBoardroom" />
          <directionalLight position={[12, 20, 14]} intensity={1.4} color="#fff9eb" castShadow />
          <pointLight position={[0, 9, 5]} color="#f8fafc" intensity={10} distance={32} decay={1.6} />
          <pointLight position={[0, 11, -12]} color="#fef9c3" intensity={11} distance={36} decay={1.6} />

          <DerbyPenaltyPitchV26 frame={f} netRipple={netRipple} />

          {/* FB #11 Striker stopping cleanly 1.55u BEHIND the ball before blasting top-right! */}
          <CinemaActorV24
            position={strikerPos}
            rotation={[0, Math.PI - 0.12, 0]}
            scale={1.04}
            outfitPreset="fbMatchKit"
            jerseyNumber="11"
            primaryColor="#facc15"
            secondaryColor="#0f2964"
            accentColor="#facc15"
            skinColor="#8d5524"
            headwear="shortQuiff"
            hairColor="#111827"
            mood="fireRage"
            pose={strikerPose.pose}
            blendFromPose={strikerPose.blendFromPose}
            blendAlpha={strikerPose.blendAlpha}
            phaseOffset={0.4}
            autoSpeakerLife={false}
          />

          <SoccerBall3D position={ballPos} spin={ballSpin} scale={1.08} glowTrail={ballInFlight} />
          <PenaltyRocketVFX3D frame={f} position={ballPos} active={ballInFlight} />
          <GrassSprayBurst3D
            frame={f}
            position={[0.25, 0.08, 0.35]}
            active={f >= STRIKE_IMPACT_F && f < STRIKE_IMPACT_F + 36}
          />

          {/* GS Goalkeeper full-root horizontal dive! */}
          <CinemaActorV24
            position={gkPos}
            rotation={[0, 0, gkRotZ]}
            scale={1.04}
            outfitPreset="casualTee"
            primaryColor="#16a34a"
            secondaryColor="#0f172a"
            accentColor="#facc15"
            skinColor="#ecc29c"
            headwear="shortQuiff"
            hairColor="#3b2414"
            mood={f >= 1295 ? 'shocked' : 'angry'}
            pose={gkPose.pose}
            blendFromPose={gkPose.blendFromPose}
            blendAlpha={gkPose.blendAlpha}
            phaseOffset={2.2}
            autoSpeakerLife={false}
            boneProps={{
              rightHand: <GoalkeeperGlove3D side="right" color="#22c55e" />,
              leftHand: <GoalkeeperGlove3D side="left" color="#22c55e" />,
            }}
          />

          <ShockwaveDomeV20
            frame={rawFrame}
            triggerFrame={STRIKE_IMPACT_F}
            durationFrames={32}
            position={[0, 0.45, 0]}
            color="#facc15"
            maxRadius={4.5}
          />
          <ParticleBurstV20
            frame={rawFrame}
            triggerFrame={GOAL_NET_HIT_F}
            position={[4.45, 4.35, -13.2]}
            colors={['#facc15', '#1d4ed8', '#ffffff']}
            count={40}
            speed={12.0}
            durationFrames={48}
          />
        </group>
      )}

      {/* GPU Post-Processing Cinema Pipeline (Bloom threshold 1.32 prevents ANY white washout!) */}
      <CinemaPipelineV24
        enableAO={true}
        aoIntensity={0.34}
        aoRadius={0.42}
        bloomStrength={silenceTension > 0.2 ? 0.19 : 0.15}
        bloomThreshold={1.32}
        bloomRadius={0.42}
        motionBlur={optics.motionBlur}
        zoomBlur={optics.zoomBlur}
        saturation={silenceTension > 0.3 ? 1.05 : 1.18}
        contrast={silenceTension > 0.3 ? 1.12 : 1.07}
        sharpen={0.28}
        vignette={silenceTension > 0.2 ? 0.28 : 0.18}
        warmth={0.025}
        chromatic={0.0009 + optics.zoomBlur * 0.02}
      />
    </>
  );
};

// Safe-zone kinetic stamp overlay (top: 256px — ZERO HUD/caption overlap!)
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
          background: 'rgba(9, 13, 22, 0.90)',
          border: `4px solid ${border}`,
          borderRadius: 18,
          padding: '10px 26px',
          fontFamily: '"Impact", "Arial Black", sans-serif',
          fontSize: 52,
          fontWeight: 900,
          letterSpacing: 1.5,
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

export const DerbiYanlisTribunV26: React.FC = () => {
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

  // Live Derby Scoreboard & Tension HUD in verified YT Shorts Safe Zone!
  const hudLabel =
    frame < GOAL_NET_HIT_F
      ? "SÜPER LİG DERBİSİ • 90+4'"
      : frame < DEAD_SILENCE_F
        ? 'PENALTI GOLÜ!!'
        : frame < STAIR_CHASE_F
          ? 'TRİBÜNDE ÇIT YOK...'
          : 'KAÇIŞ BAŞLADI!!';
  const hudValue =
    frame < GOAL_NET_HIT_F
      ? 'GS 1 - 1 FB'
      : frame < DEAD_SILENCE_F
        ? 'GS 1 - 2 FB'
        : frame < STAIR_CHASE_F
          ? 'YAKALANDI!'
          : 'EN HIZLI DEPAR!';
  const hudAccent =
    frame < GOAL_NET_HIT_F ? '#facc15' : frame < DEAD_SILENCE_F ? '#38bdf8' : '#ef4444';

  const speedLinesActive =
    (frame >= STRIKE_IMPACT_F && frame < GOAL_NET_HIT_F + 20) ||
    (frame >= STAIR_CHASE_F && frame < CTA_HERO_F);

  // IMAX Cinema Letterbox Bars slam IN during dead-silence head turn -> SNAP WIDE OPEN on stair chase!
  const letterboxPx =
    frame >= DEAD_SILENCE_F && frame < STAIR_CHASE_F
      ? Math.round(lerp(0, 92, easeOut((frame - DEAD_SILENCE_F) / 14)))
      : frame >= STAIR_CHASE_F && frame < STAIR_CHASE_F + 12
        ? Math.round(lerp(92, 0, easeOut((frame - STAIR_CHASE_F) / 12)))
        : 0;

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
          toneMappingExposure: 1.03,
        }}
        camera={{fov: 54, near: 0.1, far: 300}}
      >
        <DerbiStage3D />
      </ThreeCanvas>

      {/* Dynamic IMAX Cinema Letterbox Bars during the Chilling 13-Man Head Turn! */}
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
              zIndex: 38,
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
              zIndex: 38,
              pointerEvents: 'none',
            }}
          />
        </>
      )}

      {/* Chilling Red Dread Vignette During Synchronized 13-Man Glare! */}
      {frame >= DEAD_SILENCE_F && frame < STAIR_CHASE_F && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            boxShadow: `inset 0 0 155px 34px rgba(185, 28, 28, ${0.30 + Math.sin(frame * 0.25) * 0.1})`,
          }}
        />
      )}

      {speedLinesActive && <MangaSpeedLines mode="radial" color="#facc15" opacity={0.30} />}
      <AnimeImpactFrameV20 triggerFrames={[STRIKE_IMPACT_F, GOAL_NET_HIT_F, DEAD_SILENCE_F]} durationFrames={3} />

      {/* Safe-Zone Kinetic Event Stamps */}
      <KineticStampV26 frame={frame} start={BJK_SPY_F + 20} end={1030} text="GİZLİ BEŞİKTAŞLI?!" color="#f8fafc" border="#facc15" />
      <KineticStampV26 frame={frame} start={MERT_JUMP_F + 20} end={DEAD_SILENCE_F - 8} text="GOOOOL BE!!" color="#facc15" border="#1d4ed8" />
      <KineticStampV26 frame={frame} start={HEAD_TURN_F + 10} end={BJK_ESCAPE_F - 10} text="HERKES BANA BAKTI..." color="#ef4444" border="#ffffff" />

      {/* @Bad0menlarry V26 Safe-Zone HUD, Handle Pill & Final 4.5s Subscribe + Comment War CTA! */}
      <ChannelGrowthOverlayV26
        channel="Bad0menlarry"
        totalFrames={DERBI_YANLIS_TRIBUN_V26_DURATION}
        hudLabel={hudLabel}
        hudValue={hudValue}
        hudAccent={hudAccent}
        hudPulse={frame >= DEAD_SILENCE_F}
        endCtaHeadline="TAKIMINI YAZ + ABONE OL >>"
        endCtaSubline="SEVİNİR MİYDİN, YOKSA SUSAR MIYDIN?"
        endCtaSeconds={4.5}
      />

      {/* Safe-Zone Viral Word-by-Word Captions */}
      <ViralCaptionsV23
        lines={captionLines}
        stylePreset="geloHighlight"
        bottomPx={YT_SHORTS_SAFE_ZONES.captionBottomPx}
      />

      {/* EPIC 5-LAYER HOLLYWOOD AUDIO MIX: Puck VO + 52K Crowd Bed + Orchestral Score + Horror Braam + Heartbeat! */}
      <Audio src={staticFile(MANIFEST.voFile)} volume={1.0} />
      <Audio src={staticFile('audio/derbi_yanlis_tribun_v26/bgm_epic_derby.wav')} volume={0.25} />
      <Audio src={staticFile('audio/derbi_yanlis_tribun_v26/sfx_crowd_roar_bed.wav')} volume={0.28} />

      <Sequence from={WHISTLE_F} durationInFrames={36}>
        <Audio src={staticFile('audio/derbi_yanlis_tribun_v26/sfx_whistle.wav')} volume={0.58} />
      </Sequence>
      <Sequence from={STRIKE_IMPACT_F} durationInFrames={76}>
        <Audio src={staticFile('audio/derbi_yanlis_tribun_v26/sfx_kick_goal.wav')} volume={0.78} />
      </Sequence>
      <Sequence from={DEAD_SILENCE_F - 6} durationInFrames={168}>
        <Audio src={staticFile('audio/derbi_yanlis_tribun_v26/sfx_epic_horror_braam.wav')} volume={0.76} />
      </Sequence>
      <Sequence from={DEAD_SILENCE_F + 32} durationInFrames={380}>
        <Audio src={staticFile('audio/derbi_yanlis_tribun_v26/sfx_heartbeat_dread.wav')} volume={0.62} />
      </Sequence>
      <Sequence from={STAIR_CHASE_F} durationInFrames={160}>
        <Audio src={staticFile('audio/derbi_yanlis_tribun_v26/sfx_sprint_chase.wav')} volume={0.64} />
      </Sequence>

      {[CROWD_LEADER_F, FLARE_BRO_F, BJK_SPY_F, PITCH_CUT_F, MERT_JUMP_F, BJK_ESCAPE_F, STAIR_CHASE_F].map((sw) => (
        <Sequence key={`sw_${sw}`} from={sw} durationInFrames={16}>
          <Audio src={staticFile('audio/derbi_yanlis_tribun_v26/sfx_whoosh.wav')} volume={0.32} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
