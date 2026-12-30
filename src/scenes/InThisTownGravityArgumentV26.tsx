import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import manifestJson from '../../public/audio/gravity_argument_v26/manifest.json';
import {CinemaPipelineV24} from '../shaders/CinemaPipelineV24';
import {
  CinemaDirectorV24,
  evalTransitionOpticsV24,
  type CinemaShotV24,
} from '../camera/CinemaDirectorV24';
import {CinemaActorV24} from '../components/CinemaActorV24';
import {
  evalHitStopFrameV24,
  type PoseKeyframeV24,
} from '../animation/CinemaMotionV24';
import {LivingMetropolisV23} from '../locations/LivingMetropolisV23';
import {CozyCinemaCafeV21} from '../locations/CinemaInteriorsV21';
import {
  BreakawayCafeFloorV26,
  GravityKitchenInteriorV26,
  NuggetCorgi3D,
  PhoneScreenshotProp3D,
  PizzaSlice3D,
  SidewalkCrackRing3D,
  TetheredHydrantRope3D,
  WrongClubUndergroundV26,
} from '../locations/GravityArgumentWorldsV26';
import {
  AnimeImpactFrameV20,
  ParticleBurstV20,
  ShockwaveDomeV20,
} from '../vfx/CinemaVFXV20';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {ViralCaptionsV23, type CaptionLineV23} from '../vfx/ViralCaptionsV23';
import type {ModernFaceMood} from '../components/ModernVectorFace';

interface GravityManifest {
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
    startFrame: number;
    endFrame: number;
    words: Array<{word: string; startFrame: number; endFrame: number}>;
    rms: number[];
  }>;
}

const MANIFEST = manifestJson as GravityManifest;
export const GRAVITY_ARGUMENT_V26_FPS = MANIFEST.fps;
export const GRAVITY_ARGUMENT_V26_DURATION = MANIFEST.totalFrames;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeIn = (t: number) => Math.pow(clamp01(t), 2.4);

// ==================== EXACT SYNCED CUE FRAMES FROM PUCK MANIFEST ====================
const SPOON_SLAM_F = 40;
const PANCAKE_START_F = 720;

const STREET_START_F = 902;
const GUS_STOMP_1_F = 1238;
const GUS_STOMP_2_F = 1295;
const GUS_STOMP_3_F = 1352;

const TEACHER_START_F = 1411;
const NUGGET_START_F = 1934;

const CAFE_START_F = 2420;
const PHONE_REVEAL_F = 2775;
const CAFE_VOTE_F = 2945;
const SPIKE_4096_F = 3075;
const FLOOR_SMASH_F = 3168;

const CLUB_START_F = 3321;
const KITCHEN_TWIST_START_F = 4130;
const DAD_DROP_KITCHEN_F = 4350;
const DAD_COUCH_LAND_F = 4376;
const FINALE_START_F = 4540;

const IMPACT_FRAMES = [SPOON_SLAM_F, FLOOR_SMASH_F, DAD_COUCH_LAND_F];

// Small clean blocky 3D hot dog prop held smugly by the 5-year-old
const HotDogProp3D: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position} rotation={[0.15, 0.3, -0.12]}>
    <mesh castShadow>
      <capsuleGeometry args={[0.14, 0.42, 6, 12]} />
      <meshStandardMaterial color="#f59e0b" roughness={0.72} />
    </mesh>
    <mesh position={[0, 0.05, 0.05]} castShadow>
      <capsuleGeometry args={[0.095, 0.48, 6, 12]} />
      <meshStandardMaterial color="#b91c1c" roughness={0.48} />
    </mesh>
    <mesh position={[0, 0.13, 0.09]}>
      <boxGeometry args={[0.05, 0.42, 0.04]} />
      <meshStandardMaterial color="#facc15" roughness={0.4} />
    </mesh>
  </group>
);

// Real Wooden Cafe Debate Table + 2 Iced Coffees (inside CozyCinemaCafeV21)
const CafeDebateTableV26: React.FC<{slideT: number}> = ({slideT}) => {
  const cupShift = clamp01(slideT) * 0.45;
  return (
    <group position={[0, 0, 0.4]}>
      <mesh position={[0, 1.92, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.15, 0.16, 1.55]} />
        <meshPhysicalMaterial color="#78350f" roughness={0.35} clearcoat={0.32} />
      </mesh>
      <mesh position={[0, 0.94, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.22, 1.88, 12]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.72, 0.78, 0.12, 16]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
      </mesh>
      {/* Left & Right Iced Coffee Cups (slide toward Leo during 4096G pull!) */}
      {[-0.58, 0.58].map((cx, i) => (
        <group key={i} position={[cx - cupShift, 2.25, i === 0 ? 0.18 : -0.15]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.14, 0.1, 0.48, 12]} />
            <meshPhysicalMaterial color="#d97706" roughness={0.18} clearcoat={0.85} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.05, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} />
          </mesh>
          <mesh position={[0.02, 0.42, 0]} rotation={[0, 0, 0.14]}>
            <cylinderGeometry args={[0.016, 0.016, 0.36, 8]} />
            <meshStandardMaterial color="#16a34a" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

function evalNarratorMouth(frame: number): number {
  for (const ln of MANIFEST.lines) {
    if (frame >= ln.startFrame && frame < ln.endFrame) {
      const idx = frame - ln.startFrame;
      return ln.rms[idx] ?? 0;
    }
  }
  return 0;
}

const LEO_CAFE_POSES: PoseKeyframeV24[] = [
  {startFrame: CAFE_START_F, pose: 'talk', blendFrames: 0},
  {startFrame: 2545, pose: 'dramaticPoint', blendFrames: 8},
  {startFrame: 2654, pose: 'smugFold', blendFrames: 8},
  {startFrame: PHONE_REVEAL_F, pose: 'shockedBackstep', blendFrames: 7},
  {startFrame: SPIKE_4096_F, pose: 'cower', blendFrames: 6},
  {startFrame: FLOOR_SMASH_F, pose: 'studioFallArmsOut', blendFrames: 4},
];

const GravityArgumentStage3D: React.FC = () => {
  const rawFrame = useCurrentFrame();
  const {effectiveFrame: f} = evalHitStopFrameV24(rawFrame, IMPACT_FRAMES, 3);
  const mouth = evalNarratorMouth(rawFrame);
  const t = f / 60;

  // Which of the 4 enclosed/360° worlds is currently active
  const activeWorld: 'kitchen' | 'street' | 'cafe' | 'club' =
    f < STREET_START_F || (f >= KITCHEN_TWIST_START_F && f < DAD_COUCH_LAND_F - 8)
      ? 'kitchen'
      : f < CAFE_START_F
        ? 'street'
        : f < CLUB_START_F
          ? 'cafe'
          : 'club';

  // ==================== 18-SHOT V26 RAPID VIRAL CINEMA EDIT ====================
  const shots: CinemaShotV24[] = useMemo(
    () => [
      // ACT 1: ENCLOSED SUNNY KITCHEN (0..902)
      {
        id: 's01_spoon_crater',
        startFrame: 0,
        endFrame: 150,
        preset: 'macroToWide',
        transitionIn: 'hardCut',
        fromPos: [-0.45, 3.05, 2.35],
        toPos: [-0.85, 4.1, 6.2],
        lookAt: [-0.2, 2.25, 0.25],
        lookAtEnd: [0.0, 2.15, -1.2],
        fovStart: 46,
        fovEnd: 54,
        handheld: 0.2,
      },
      {
        id: 's02_leo_rule',
        startFrame: 150,
        endFrame: 267,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanRight',
        transitionFrames: 9,
        fromPos: [2.6, 2.85, 3.6],
        toPos: [3.2, 2.95, 2.8],
        lookAt: [3.1, 2.65, -1.4],
        fovStart: 50,
        fovEnd: 46,
      },
      {
        id: 's03a_dad_mom_2019',
        startFrame: 267,
        endFrame: 475,
        preset: 'shotReverseA',
        transitionIn: 'whipPanLeft',
        transitionFrames: 9,
        fromPos: [-1.75, 3.35, 7.1],
        toPos: [-1.85, 3.2, 6.4],
        lookAt: [-1.7, 2.35, -1.45],
        fovStart: 58,
        fovEnd: 55,
      },
      {
        id: 's03b_dad_deadpan_zoom',
        startFrame: 475,
        endFrame: 690,
        preset: 'macroInsert',
        transitionIn: 'crashZoomIn',
        transitionFrames: 8,
        fromPos: [0.45, 3.1, 3.1],
        toPos: [0.22, 2.95, 2.35],
        lookAt: [0.0, 2.55, -1.55],
        fovStart: 48,
        fovEnd: 44,
      },
      {
        id: 's04_pancake_slide',
        startFrame: 690,
        endFrame: STREET_START_F,
        preset: 'macroInsert',
        transitionIn: 'whipPanLeft',
        transitionFrames: 9,
        fromPos: [-5.1, 2.15, 1.65],
        toPos: [-3.1, 1.95, 1.55],
        lookAt: [-3.1, 1.0, -1.45],
        lookAtEnd: [-1.35, 0.85, -1.5],
        fovStart: 54,
        fovEnd: 50,
      },

      // ACT 2: 360° SUNNY LIVING METROPOLIS (902..2420)
      {
        id: 's05a_gus_argues_kid',
        startFrame: STREET_START_F,
        endFrame: 1085,
        preset: 'shotReverseA',
        transitionIn: 'whipPanRight',
        transitionFrames: 10,
        fromPos: [1.85, 2.7, 6.4],
        toPos: [1.45, 2.6, 5.8],
        lookAt: [-3.8, 1.95, 2.85],
        fovStart: 56,
        fovEnd: 53,
      },
      {
        id: 's05b_toddler_smug_win',
        startFrame: 1085,
        endFrame: 1210,
        preset: 'macroInsert',
        transitionIn: 'crashZoomIn',
        transitionFrames: 8,
        fromPos: [-0.6, 1.95, 3.6],
        toPos: [-1.1, 1.85, 3.9],
        lookAt: [-3.8, 1.35, 4.45],
        fovStart: 48,
        fovEnd: 44,
      },
      {
        id: 's06_gus_stomp_quake',
        startFrame: 1210,
        endFrame: TEACHER_START_F,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanRight',
        transitionFrames: 9,
        fromPos: [1.3, 2.65, 7.6],
        toPos: [1.5, 2.75, 15.2],
        lookAt: [-3.8, 2.05, 2.7],
        lookAtEnd: [-3.8, 2.05, 9.8],
        fovStart: 58,
        fovEnd: 58,
        handheld: 0.4,
      },
      {
        id: 's07a_hydrant_tilt_up',
        startFrame: TEACHER_START_F,
        endFrame: 1645,
        preset: 'macroToWide',
        transitionIn: 'whipPanUp',
        transitionFrames: 10,
        fromPos: [1.2, 1.65, 2.4],
        toPos: [-0.8, 5.2, 3.6],
        lookAt: [5.2, 1.25, 0.5],
        lookAtEnd: [5.2, 6.45, 0.5],
        fovStart: 50,
        fovEnd: 52,
      },
      {
        id: 's07b_teacher_orbit',
        startFrame: 1645,
        endFrame: 1785,
        preset: 'orbitReveal',
        transitionIn: 'hardCut',
        fromPos: [0.6, 6.8, 3.4],
        toPos: [0.8, 7.1, -2.0],
        lookAt: [5.2, 6.75, 0.5],
        fovStart: 48,
        fovEnd: 46,
      },
      {
        id: 's07c_hydrant_full_height',
        startFrame: 1785,
        endFrame: NUGGET_START_F,
        preset: 'lowAngleHero',
        transitionIn: 'crashZoomOut',
        transitionFrames: 9,
        fromPos: [-2.6, 2.8, 4.4],
        toPos: [-3.2, 3.4, 5.2],
        lookAt: [5.2, 4.25, 0.5],
        fovStart: 58,
        fovEnd: 60,
      },
      {
        id: 's08a_leo_and_nugget',
        startFrame: NUGGET_START_F,
        endFrame: 2145,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanLeft',
        transitionFrames: 9,
        fromPos: [0.4, 2.45, 1.6],
        toPos: [0.8, 2.35, 1.0],
        lookAt: [5.1, 1.95, -0.35],
        fovStart: 52,
        fovEnd: 48,
      },
      {
        id: 's08b_dave_trash_talk',
        startFrame: 2145,
        endFrame: 2295,
        preset: 'shotReverseB',
        transitionIn: 'whipPanRight',
        transitionFrames: 8,
        fromPos: [1.4, 2.75, 0.8],
        toPos: [1.8, 2.7, 1.2],
        lookAt: [5.2, 2.55, 3.0],
        fovStart: 50,
        fovEnd: 46,
      },
      {
        id: 's08c_nugget_macro',
        startFrame: 2295,
        endFrame: CAFE_START_F,
        preset: 'macroInsert',
        transitionIn: 'crashZoomIn',
        transitionFrames: 8,
        fromPos: [0.95, 1.42, 1.45],
        toPos: [1.45, 1.32, 1.25],
        lookAt: [4.9, 0.88, 0.82],
        fovStart: 44,
        fovEnd: 40,
      },

      // ACT 3: ENCLOSED 3D COFFEE SHOP & 4,096G SMASH (2420..3321)
      {
        id: 's09a_cafe_debate_wide',
        startFrame: CAFE_START_F,
        endFrame: 2565,
        preset: 'shotReverseA',
        transitionIn: 'whipPanLeft',
        transitionFrames: 10,
        fromPos: [-0.4, 3.25, 6.4],
        toPos: [0.4, 3.1, 5.8],
        lookAt: [0.0, 2.35, 0.3],
        fovStart: 56,
        fovEnd: 52,
      },
      {
        id: 's09b_leo_winning',
        startFrame: 2565,
        endFrame: PHONE_REVEAL_F,
        preset: 'shotReverseB',
        transitionIn: 'whipPanRight',
        transitionFrames: 8,
        fromPos: [1.4, 2.95, 4.1],
        toPos: [0.9, 2.85, 3.6],
        lookAt: [-1.85, 2.65, 0.4],
        fovStart: 50,
        fovEnd: 46,
      },
      {
        id: 's11_phone_meme_macro',
        startFrame: PHONE_REVEAL_F,
        endFrame: CAFE_VOTE_F,
        preset: 'macroInsert',
        transitionIn: 'crashZoomIn',
        transitionFrames: 9,
        fromPos: [0.1, 3.15, 6.85],
        toPos: [0.1, 3.15, 6.25],
        lookAt: [0.1, 3.15, 2.45],
        fovStart: 48,
        fovEnd: 46,
      },
      {
        id: 's12_cafe_jury_votes',
        startFrame: CAFE_VOTE_F,
        endFrame: SPIKE_4096_F,
        preset: 'orbitReveal',
        transitionIn: 'whipPanLeft',
        transitionFrames: 8,
        fromPos: [-2.4, 3.45, 5.2],
        toPos: [2.0, 3.35, 5.4],
        lookAt: [0.4, 2.6, -2.5],
        fovStart: 58,
        fovEnd: 54,
      },
      {
        id: 's13_smash_4096g',
        startFrame: SPIKE_4096_F,
        endFrame: CLUB_START_F,
        preset: 'dutchTension',
        transitionIn: 'crashZoomOut',
        transitionFrames: 9,
        fromPos: [-1.6, 3.4, 5.8],
        toPos: [-1.85, 4.6, 5.0],
        lookAt: [-1.85, 2.1, 0.4],
        lookAtEnd: [-1.85, 0.4, 0.4],
        fovStart: 54,
        fovEnd: 62,
        roll: 0.06,
        handheld: 0.75,
      },

      // ACT 4: SECRET UNDERGROUND VIP LOUNGE & REFRAMING TWIST (3321..4810)
      {
        id: 's14a_rug_landing',
        startFrame: CLUB_START_F,
        endFrame: 3485,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanUp',
        transitionFrames: 10,
        fromPos: [0.2, 2.45, 6.2],
        toPos: [-1.6, 3.1, 5.8],
        lookAt: [0.0, 1.45, 0.8],
        lookAtEnd: [0.0, 2.6, 0.8],
        fovStart: 54,
        fovEnd: 52,
      },
      {
        id: 's14b_wrong_club_neon',
        startFrame: 3485,
        endFrame: 3670,
        preset: 'orbitReveal',
        transitionIn: 'crashZoomOut',
        transitionFrames: 9,
        fromPos: [-2.8, 3.8, 6.8],
        toPos: [2.6, 4.4, 6.6],
        lookAt: [0.0, 4.2, -5.8],
        fovStart: 58,
        fovEnd: 60,
      },
      {
        id: 's14c_pizza_dads',
        startFrame: 3670,
        endFrame: 3800,
        preset: 'macroToWide',
        transitionIn: 'whipPanLeft',
        transitionFrames: 8,
        fromPos: [0.4, 2.4, 1.45],
        toPos: [1.6, 3.1, 2.8],
        lookAt: [0.1, 1.25, -1.55],
        lookAtEnd: [0.0, 2.3, -4.1],
        fovStart: 48,
        fovEnd: 54,
      },
      {
        id: 's15_tv_sanctuary',
        startFrame: 3800,
        endFrame: 3977,
        preset: 'orbitReveal',
        transitionIn: 'whipPanRight',
        transitionFrames: 9,
        fromPos: [3.2, 3.8, 3.4],
        toPos: [1.4, 4.1, 4.2],
        lookAt: [-6.5, 3.9, -2.5],
        fovStart: 56,
        fovEnd: 54,
      },
      {
        id: 's16a_grandpa_secret',
        startFrame: 3977,
        endFrame: KITCHEN_TWIST_START_F,
        preset: 'shotReverseA',
        transitionIn: 'crashZoomIn',
        transitionFrames: 8,
        fromPos: [2.1, 3.15, 4.3],
        toPos: [2.4, 3.05, 3.5],
        lookAt: [3.0, 2.85, 0.2],
        fovStart: 46,
        fovEnd: 42,
      },
      {
        id: 's16b_kitchen_callback',
        startFrame: KITCHEN_TWIST_START_F,
        endFrame: DAD_COUCH_LAND_F - 8,
        preset: 'shotReverseA',
        transitionIn: 'whipPanUp',
        transitionFrames: 9,
        fromPos: [-0.9, 3.15, 4.4],
        toPos: [-1.45, 3.05, 3.7],
        lookAt: [-0.9, 2.6, -1.5],
        fovStart: 52,
        fovEnd: 46,
      },
      {
        id: 's17_dad_couch_drop',
        startFrame: DAD_COUCH_LAND_F - 8,
        endFrame: FINALE_START_F,
        preset: 'lowAngleHero',
        transitionIn: 'crashZoomOut',
        transitionFrames: 8,
        fromPos: [0.55, 3.85, 5.1],
        toPos: [0.2, 3.35, 4.4],
        lookAt: [0.0, 2.65, -4.3],
        fovStart: 56,
        fovEnd: 52,
        handheld: 0.35,
      },
      {
        id: 's18_finale_hotdogs',
        startFrame: FINALE_START_F,
        endFrame: GRAVITY_ARGUMENT_V26_DURATION,
        preset: 'macroToWide',
        transitionIn: 'whipPanRight',
        transitionFrames: 9,
        fromPos: [0.0, 3.25, 8.8],
        toPos: [0.0, 3.15, 8.0],
        lookAt: [0.0, 2.75, 1.8],
        fovStart: 50,
        fovEnd: 48,
      },
    ],
    [],
  );

  const optics = evalTransitionOpticsV24(rawFrame, shots, IMPACT_FRAMES);

  // Dynamic per-act GPU color grading (bloomThreshold=1.20 prevents whiteout!)
  const grade =
    activeWorld === 'club'
      ? {bloom: 0.28, sat: 1.18, contrast: 1.1, warmth: 0.032, vig: 0.24}
      : activeWorld === 'cafe' && f >= SPIKE_4096_F
        ? {bloom: 0.3, sat: 1.12, contrast: 1.14, warmth: 0.045, vig: 0.28}
        : activeWorld === 'street'
          ? {bloom: 0.16, sat: 1.2, contrast: 1.06, warmth: 0.022, vig: 0.12}
          : {bloom: 0.18, sat: 1.16, contrast: 1.06, warmth: 0.028, vig: 0.14};

  // ==================== ANIMATED STORY STATE ====================
  // Act 1 Kitchen dynamics
  const spoonSlamP = f < 24 ? 0 : easeIn((f - 24) / (SPOON_SLAM_F - 24));
  const pancakeSlideT = f >= PANCAKE_START_F ? easeOut((f - PANCAKE_START_F) / 95) : 0;

  // Act 4 Kitchen Callback dynamics (calibrated for sitRelaxed natural downward knees!)
  const isKitchenTwist = f >= KITCHEN_TWIST_START_F && f < DAD_COUCH_LAND_F - 8;
  const dadKitchenOpen = isKitchenTwist && f >= DAD_DROP_KITCHEN_F ? easeOut((f - DAD_DROP_KITCHEN_F) / 8) : 0;
  const dadKitchenY =
    isKitchenTwist && f >= DAD_DROP_KITCHEN_F
      ? -0.36 - easeIn((f - DAD_DROP_KITCHEN_F) / 14) * 6.5
      : -0.36;

  // Act 2 Street dynamics: ZERO-TREADMILL Gus locomotion (`3.1 u/s`)
  const gusWalkElapsed = Math.max(0, (f - 1210) / 60);
  const gusZ = f < 1210 ? 1.6 : 1.6 + gusWalkElapsed * 3.1;
  const gusMood: ModernFaceMood = f < 1165 ? 'angry' : 'panicked';

  // Floating Math Teacher tethered to fire hydrant
  const teacherY = 4.65 + Math.sin(t * 2.4) * 0.28;
  const teacherWaistY = teacherY + 1.82;

  // Act 3 Cafe 4,096G smash dynamics
  const cafeCrack = f >= SPIKE_4096_F ? easeOut((f - SPIKE_4096_F) / 60) : 0;
  const cafeShatter = f >= FLOOR_SMASH_F ? easeOut((f - FLOOR_SMASH_F) / 36) : 0;
  const leoCafeY = f >= FLOOR_SMASH_F ? -easeIn((f - FLOOR_SMASH_F) / 22) * 9.5 : 0;
  const leoCafeMood: ModernFaceMood =
    f < 2654 ? 'angry' : f < PHONE_REVEAL_F ? 'proud' : f < SPIKE_4096_F ? 'shocked' : 'terrified';

  // Act 4 Underground Lounge dynamics
  const leoClubLying = f >= CLUB_START_F && f < CLUB_START_F + 72;
  const leoClubX = f >= FINALE_START_F ? 0.0 : -0.6;
  const leoClubZ = f >= FINALE_START_F ? 1.8 : 0.8;
  const leoClubRotY = f >= FINALE_START_F ? 0 : f < 3500 ? 0.25 : 0.65;
  const leoClubMood: ModernFaceMood =
    f < 3465 ? 'shocked' : f < FINALE_START_F ? 'happy' : 'mischievous';

  // Dad landing squarely onto center leather couch cushion (`sitRelaxed` at y = 0.04!) at DAD_COUCH_LAND_F!
  const dadDropT = f >= DAD_COUCH_LAND_F - 8 ? easeOut((f - (DAD_COUCH_LAND_F - 8)) / 10) : 0;
  const dadClubY = 10.5 - dadDropT * (10.5 - 0.04);

  return (
    <>
      <CinemaDirectorV24 frame={rawFrame} shots={shots} impactFrames={IMPACT_FRAMES} />
      <CinemaPipelineV24
        enableAO
        aoIntensity={0.34}
        aoRadius={0.38}
        bloomStrength={grade.bloom}
        bloomThreshold={1.2}
        bloomRadius={0.4}
        motionBlur={optics.motionBlur}
        zoomBlur={optics.zoomBlur}
        saturation={grade.sat}
        contrast={grade.contrast}
        sharpen={0.25}
        vignette={grade.vig}
        warmth={grade.warmth}
        chromatic={0.0008 + optics.chromaticBoost}
      />

      {/* ==================== WORLD 1: ENCLOSED SUNNY KITCHEN ==================== */}
      {activeWorld === 'kitchen' && (
        <group>
          <GravityKitchenInteriorV26
            frame={f}
            spoonSlamProgress={isKitchenTwist ? 1 : spoonSlamP}
            pancakeSlideT={isKitchenTwist ? 1 : pancakeSlideT}
            dadFloorOpen={dadKitchenOpen}
          />

          {/* Dad (Arthur) stuck stoically in radial floor crater (sitRelaxed -> natural downward knees!) */}
          <CinemaActorV24
            position={[0, dadKitchenY, -1.55]}
            rotation={[0, isKitchenTwist ? -0.35 : 0, 0]}
            shirtColor="#D97706"
            pantsColor="#475569"
            shoeColor="#334155"
            headwear="shortQuiff"
            pose={isKitchenTwist && f >= DAD_DROP_KITCHEN_F ? 'studioFallArmsOut' : 'sitRelaxed'}
            mood={isKitchenTwist ? 'mischievous' : 'deadpan'}
            mouthOpen={isKitchenTwist && f > 4215 && f < 4345 ? 0.5 : 0}
            autoSpeakerLife={false}
            impactFrames={[SPOON_SLAM_F]}
          />

          {/* Leo standing cleanly beside table (Shot 01–04, >= 3.7u separation — zero sleeve edge in Shot 01!) */}
          {!isKitchenTwist && (
            <CinemaActorV24
              position={[3.75, 0, -1.35]}
              rotation={[0, -0.38, 0]}
              shirtColor="#2563EB"
              pantsColor="#1E293B"
              shoeColor="#F8FAFC"
              headwear="shortQuiff"
              pose={f >= 150 && f < 267 ? 'talk' : 'idle'}
              mood="deadpan"
              mouthOpen={f >= 150 && f < 267 ? mouth : 0}
            />
          )}

          {/* Mom (Claire) — smug in Shot 03, sliding pancakes in Shot 04, fierce sideEye in Shot 16b! */}
          <CinemaActorV24
            position={[f >= 690 && !isKitchenTwist ? -4.45 : -3.55, 0, f >= 690 && !isKitchenTwist ? -1.45 : -1.35]}
            rotation={[0, isKitchenTwist ? 0.72 : 0.78, 0]}
            shirtColor="#0D9488"
            pantsColor="#1F2937"
            shoeColor="#E2E8F0"
            headwear="shoulderBob"
            pose={
              isKitchenTwist
                ? f >= 4315
                  ? 'dramaticPoint'
                  : 'smugFold'
                : f >= 690
                  ? 'point'
                  : 'smugFold'
            }
            mood={isKitchenTwist && f >= 4310 ? 'fireRage' : isKitchenTwist ? 'sideEye' : 'smug'}
            mouthOpen={0}
          />

          {/* Impact Sparks when Spoon Slams Straight Through Oak Table! */}
          {!isKitchenTwist && f >= SPOON_SLAM_F && f < SPOON_SLAM_F + 26 && (
            <ParticleBurstV20
              frame={f}
              triggerFrame={SPOON_SLAM_F}
              position={[-0.36, 2.2, 0.37]}
              colors={['#fde047', '#f59e0b', '#ffffff']}
              count={22}
            />
          )}
          {/* Flash Burst when Mom's Glare Triggers Dad's 2019 Exit Drop! */}
          {isKitchenTwist && f >= DAD_DROP_KITCHEN_F && (
            <ShockwaveDomeV20
              frame={f}
              triggerFrame={DAD_DROP_KITCHEN_F}
              position={[0, 0.4, -1.6]}
              color="#f97316"
              maxRadius={3.4}
            />
          )}
        </group>
      )}

      {/* ==================== WORLD 2: 360° SUNNY LIVING METROPOLIS ==================== */}
      {activeWorld === 'street' && (
        <group>
          <LivingMetropolisV23 frame={f} atmosphere="sunnyMetropolis" />

          {/* Shots 05–06: Gus vs 5-Year-Old -> Heavy 16G Stomp in Clear Boulevard Lane (x = -3.8, ZERO streetlamp poles!) */}
          {f < TEACHER_START_F && (
            <group>
              <CinemaActorV24
                position={[-3.8, 0, gusZ]}
                rotation={[0, 0, 0]}
                shirtColor="#DC2626"
                pantsColor="#1E3A8A"
                shoeColor="#FACC15"
                headwear="messyNoGlasses"
                pose={f < 1180 ? 'talk' : f < 1210 ? 'shockedBackstep' : 'march'}
                mood={gusMood}
                mouthOpen={f < 1160 ? 0.55 : 0}
                impactFrames={[GUS_STOMP_1_F, GUS_STOMP_2_F, GUS_STOMP_3_F]}
              />

              {/* Tiny 0.56x 5-Year-Old holding Hot Dog smugly (2.85u ahead of Gus!) */}
              {f < 1215 && (
                <group>
                  <CinemaActorV24
                    position={[-3.8, 0, 4.45]}
                    rotation={[0, Math.PI, 0]}
                    scale={0.56}
                    shirtColor="#10B981"
                    pantsColor="#0F172A"
                    shoeColor="#FFFFFF"
                    headwear="cap"
                    pose="smugFold"
                    mood="proud"
                    mouthOpen={0}
                  />
                  <HotDogProp3D position={[-3.25, 1.38, 4.28]} />
                </group>
              )}

              {/* 3 Real-Time Sidewalk Earthquake Crack Rings under Gus's Heavy Steps! */}
              <SidewalkCrackRing3D position={[-3.8, 0, 2.55]} ageFrames={f - GUS_STOMP_1_F} />
              <SidewalkCrackRing3D position={[-3.8, 0, 5.45]} ageFrames={f - GUS_STOMP_2_F} />
              <SidewalkCrackRing3D position={[-3.8, 0, 8.4]} ageFrames={f - GUS_STOMP_3_F} />

              {[
                [GUS_STOMP_1_F, 2.55],
                [GUS_STOMP_2_F, 5.45],
                [GUS_STOMP_3_F, 8.4],
              ].map(([sf, sz], idx) =>
                f >= sf && f < sf + 28 ? (
                  <ParticleBurstV20
                    key={idx}
                    frame={f}
                    triggerFrame={sf}
                    position={[-3.8, 0.25, sz]}
                    colors={['#cbd5e1', '#94a3b8', '#f8fafc']}
                    count={18}
                  />
                ) : null,
              )}
            </group>
          )}

          {/* Shots 07a–07c: Math Teacher Floating 5u Up, Cleanly Tethered at Curb x = 5.2 (ZERO pedestrian collision!) */}
          {f >= TEACHER_START_F && f < NUGGET_START_F && (
            <group>
              <TetheredHydrantRope3D x={5.2} z={0.5} teacherWaistY={teacherWaistY} />
              <CinemaActorV24
                position={[5.2, teacherY, 0.5]}
                rotation={[0, -Math.PI * 0.45, Math.sin(t * 1.9) * 0.04]}
                shirtColor="#6D28D9"
                pantsColor="#374151"
                shoeColor="#111827"
                headwear="shortQuiff"
                pose={f > 1650 && f < 1790 ? 'wave' : 'idle'}
                mood="proud"
                mouthOpen={0}
                autoSpeakerLife={false}
              />
            </group>
          )}

          {/* Shots 08a–08c: Normal 1G Leo + Adorable Golden Corgi Nugget Facing Camera + Smug Neighbor Dave */}
          {f >= NUGGET_START_F && (
            <group>
              <CinemaActorV24
                position={[5.2, 0, -1.4]}
                rotation={[0, -0.32, 0]}
                shirtColor="#2563EB"
                pantsColor="#1E293B"
                shoeColor="#F8FAFC"
                headwear="shortQuiff"
                pose={f < 2150 ? 'idle' : 'shockedBackstep'}
                mood={f < 2150 ? 'chill' : 'shocked'}
                mouthOpen={f < 2150 ? mouth : 0}
              />
              <NuggetCorgi3D position={[4.9, 0, 0.8]} rotationY={-Math.PI * 0.45} frame={f} scale={0.92} />
              <CinemaActorV24
                position={[5.2, 0, 3.0]}
                rotation={[0, Math.PI + 0.35, 0]}
                shirtColor="#16A34A"
                pantsColor="#1E293B"
                shoeColor="#FFFFFF"
                headwear="messyModern"
                pose="point"
                mood="sideEye"
                mouthOpen={f >= 2145 && f < 2295 ? 0.5 : 0}
              />
            </group>
          )}
        </group>
      )}

      {/* ==================== WORLD 3: ENCLOSED 3D COFFEE SHOP ==================== */}
      {activeWorld === 'cafe' && (
        <group>
          <CozyCinemaCafeV21 frame={f} />
          <CafeDebateTableV26 slideT={cafeCrack} />

          {/* Breakaway 4,096G Cracked Floor & Exploding Oak Splinters beneath Leo! */}
          <BreakawayCafeFloorV26
            position={[-1.85, 0, 0.4]}
            crackIntensity={cafeCrack}
            shatterProgress={cafeShatter}
          />

          {/* Leo on Left Side of Café Table — Faces Camera Slightly During 4,096G Smash! */}
          <CinemaActorV24
            position={[-1.85, leoCafeY, 0.4]}
            rotation={[0, f >= SPIKE_4096_F ? 0.48 : Math.PI / 2, 0]}
            shirtColor="#2563EB"
            pantsColor="#1E293B"
            shoeColor="#F8FAFC"
            headwear="shortQuiff"
            poseTimeline={LEO_CAFE_POSES}
            mood={leoCafeMood}
            mouthOpen={f < PHONE_REVEAL_F ? mouth : 0}
            impactFrames={[SPIKE_4096_F, FLOOR_SMASH_F]}
          />

          {/* Smug Neighbor Dave on Right Side of Café Table (3.7u from Leo!) */}
          <CinemaActorV24
            position={[1.85, 0, 0.4]}
            rotation={[0, -Math.PI / 2, 0]}
            shirtColor="#16A34A"
            pantsColor="#1E293B"
            shoeColor="#FFFFFF"
            headwear="messyModern"
            pose={f >= PHONE_REVEAL_F ? 'smugFold' : 'talk'}
            mood={f >= PHONE_REVEAL_F ? 'smug' : 'scheming'}
            mouthOpen={f < 2565 ? 0.45 : 0}
          />

          {/* Clean World-Space 3D Smartphone Centered Clear of Dave's Arm for Shot 11 Macro Insert! */}
          {f >= PHONE_REVEAL_F && f < CAFE_VOTE_F + 20 && (
            <PhoneScreenshotProp3D
              position={[0.1, 3.15, 2.45]}
              rotation={[0, 0, Math.sin(t * 4) * 0.02]}
              scale={1.06}
            />
          )}

          {/* 4 Café Jury Patrons Spaced >= 3.2u Apart — All Pointing at Dave at CAFE_VOTE_F! */}
          {[
            {x: -5.2, z: -2.6, shirt: '#E11D48', hair: 'longWavyHair' as const, fem: true},
            {x: -1.8, z: -3.2, shirt: '#F59E0B', hair: 'shortQuiff' as const, fem: false},
            {x: 2.0, z: -3.2, shirt: '#7C3AED', hair: 'shoulderBob' as const, fem: true},
            {x: 5.2, z: -2.6, shirt: '#0EA5E9', hair: 'backwardsCap' as const, fem: false},
          ].map((p, idx) => (
            <CinemaActorV24
              key={idx}
              position={[p.x, 0, p.z]}
              rotation={[0, p.x < 1.5 ? 0.42 : -0.38, 0]}
              shirtColor={p.shirt}
              pantsColor="#1E293B"
              shoeColor="#F8FAFC"
              headwear={p.hair}
              pose={f >= CAFE_VOTE_F ? 'dramaticPoint' : 'idle'}
              mood={f >= CAFE_VOTE_F ? 'laugh' : 'curious'}
              mouthOpen={0}
              phaseOffset={idx * 17}
            />
          ))}

          {/* 4,096G Shockwave Dome & Floor Splinter Spark Burst! */}
          {f >= FLOOR_SMASH_F && (
            <>
              <ShockwaveDomeV20
                frame={f}
                triggerFrame={FLOOR_SMASH_F}
                position={[-1.85, 0.5, 0.4]}
                color="#f59e0b"
                maxRadius={6.2}
              />
              <ParticleBurstV20
                frame={f}
                triggerFrame={FLOOR_SMASH_F}
                position={[-1.85, 0.4, 0.4]}
                colors={['#fbbf24', '#f97316', '#9a6539']}
                count={32}
              />
            </>
          )}
        </group>
      )}

      {/* ==================== WORLD 4: SECRET UNDERGROUND VIP LOUNGE ==================== */}
      {activeWorld === 'club' && (
        <group>
          <WrongClubUndergroundV26 frame={f} />

          {/* Leo: Clean Root-Rotated Rug Landing (`lieFlatBack`) -> Stunned Tour -> Finale Smirk + Pizza! */}
          {f < DAD_COUCH_LAND_F - 8 || f >= FINALE_START_F ? (
            <CinemaActorV24
              position={[leoClubX, leoClubLying ? 0.14 : 0, leoClubZ]}
              rotation={[0, leoClubRotY, 0]}
              shirtColor="#2563EB"
              pantsColor="#1E293B"
              shoeColor="#F8FAFC"
              headwear="shortQuiff"
              lieFlatBack={leoClubLying}
              pose={
                leoClubLying
                  ? 'studioLyingFlat'
                  : f < 3495
                    ? 'shockedBackstep'
                    : f >= FINALE_START_F
                      ? 'talk'
                      : 'idle'
              }
              mood={leoClubMood}
              mouthOpen={f >= FINALE_START_F ? mouth : 0}
            />
          ) : null}

          {/* Clean Welded Pepperoni Pizza Slice Held Neatly Beside Leo's Right Hand in Finale */}
          {f >= FINALE_START_F && (
            <PizzaSlice3D
              position={[1.02, 1.98, 2.65]}
              rotation={[0.48, -0.25, 0.06]}
              scale={0.95}
            />
          )}

          {/* Grandpa Earl (Club Founder in Maroon Robe & Cool Shades) */}
          <CinemaActorV24
            position={[f >= DAD_COUCH_LAND_F - 8 && f < FINALE_START_F ? 3.8 : 3.0, 0, f >= DAD_COUCH_LAND_F - 8 && f < FINALE_START_F ? -3.4 : 0.2]}
            rotation={[0, f >= DAD_COUCH_LAND_F - 8 && f < FINALE_START_F ? -0.65 : -0.45, 0]}
            shirtColor="#7C2D12"
            pantsColor="#1E1B4B"
            shoeColor="#F59E0B"
            headwear="glassesMessy"
            pose={
              f >= 3977 && f < KITCHEN_TWIST_START_F
                ? 'smugFold'
                : f >= DAD_COUCH_LAND_F
                  ? 'cheerBounce'
                  : 'wave'
            }
            mood={f >= 3977 && f < KITCHEN_TWIST_START_F ? 'mischievous' : 'proud'}
            mouthOpen={f >= 3977 && f < KITCHEN_TWIST_START_F ? mouth : 0}
          />

          {/* 2 Relaxed VIP Club Dads on Left & Right Cushions (sitRelaxed -> natural downward knees!) */}
          <CinemaActorV24
            position={[-2.65, 0.04, -4.3]}
            rotation={[0, 0.16, 0]}
            shirtColor="#0F766E"
            pantsColor="#1E293B"
            shoeColor="#CBD5E1"
            headwear="shortQuiff"
            pose="sitRelaxed"
            mood="happy"
            mouthOpen={0}
            phaseOffset={11}
          />
          <CinemaActorV24
            position={[2.65, 0.04, -4.3]}
            rotation={[0, -0.16, 0]}
            shirtColor="#B45309"
            pantsColor="#334155"
            shoeColor="#F8FAFC"
            headwear="cap"
            pose="sitRelaxed"
            mood="laugh"
            mouthOpen={0}
            phaseOffset={23}
          />

          {/* DAD (ARTHUR) ROCKETS STRAIGHT ONTO CENTER LEATHER COUCH CUSHION IN SHOT 17!! */}
          {f >= DAD_COUCH_LAND_F - 8 && (
            <group>
              <CinemaActorV24
                position={[0, dadClubY, -4.3]}
                rotation={[0, 0, 0]}
                shirtColor="#D97706"
                pantsColor="#475569"
                shoeColor="#334155"
                headwear="shortQuiff"
                pose={f < DAD_COUCH_LAND_F ? 'studioFallArmsOut' : 'sitRelaxed'}
                mood="proud"
                mouthOpen={0}
                impactFrames={[DAD_COUCH_LAND_F]}
              />
              {f >= DAD_COUCH_LAND_F && (
                <PizzaSlice3D position={[0.0, 1.38, -3.2]} rotation={[0.18, 0.2, 0]} scale={1.15} />
              )}
              {f >= DAD_COUCH_LAND_F && f < DAD_COUCH_LAND_F + 32 && (
                <>
                  <ShockwaveDomeV20
                    frame={f}
                    triggerFrame={DAD_COUCH_LAND_F}
                    position={[0, 1.25, -4.3]}
                    color="#fbbf24"
                    maxRadius={4.6}
                  />
                  <ParticleBurstV20
                    frame={f}
                    triggerFrame={DAD_COUCH_LAND_F}
                    position={[0, 1.4, -4.3]}
                    colors={['#fde047', '#fbbf24', '#ffffff']}
                    count={26}
                  />
                </>
              )}
            </group>
          )}
        </group>
      )}
    </>
  );
};

// ==================== DIEGETIC GRAVITY METER HUD (TOP-LEFT SAFE ZONE: top=76px) ====================
const GravityMeterHudV26: React.FC = () => {
  const frame = useCurrentFrame();

  let subject = 'DAD (ARTHUR)';
  let gText = '64 G';
  let accent = '#f59e0b';
  let pulse = false;

  if (frame >= STREET_START_F && frame < TEACHER_START_F) {
    subject = 'BEST FRIEND GUS';
    gText = frame < 1183 ? '1.0 G' : '16 G';
    accent = frame < 1183 ? '#38bdf8' : '#ef4444';
    pulse = frame >= 1183;
  } else if (frame >= TEACHER_START_F && frame < NUGGET_START_F) {
    subject = 'MATH TEACHER';
    gText = '0.001 G';
    accent = '#a855f7';
  } else if (frame >= NUGGET_START_F && frame < SPIKE_4096_F) {
    subject = 'LEO (ME)';
    gText = '1.0 G';
    accent = '#22c55e';
  } else if (frame >= SPIKE_4096_F && frame < CLUB_START_F) {
    subject = 'LEO — OVERLOAD';
    gText = '4,096 G!!';
    accent = '#ef4444';
    pulse = true;
  } else if (frame >= CLUB_START_F && frame < KITCHEN_TWIST_START_F) {
    subject = 'THE WRONG CLUB';
    gText = 'VIP LOUNGE';
    accent = '#facc15';
  } else if (frame >= KITCHEN_TWIST_START_F && frame < DAD_COUCH_LAND_F - 8) {
    subject = 'DAD (2019 EXIT)';
    gText = '128 G!!';
    accent = '#f97316';
    pulse = true;
  } else if (frame >= DAD_COUCH_LAND_F - 8) {
    subject = 'THE WRONG CLUB';
    gText = 'FREE PIZZA';
    accent = '#facc15';
  }

  const beat = pulse ? 1 + Math.sin(frame * 0.45) * 0.04 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        top: 76,
        left: 42,
        zIndex: 42,
        pointerEvents: 'none',
        transform: `scale(${beat})`,
        transformOrigin: 'left top',
        background: 'rgba(15, 23, 42, 0.84)',
        border: `3px solid ${accent}`,
        borderRadius: 18,
        padding: '12px 22px',
        boxShadow: '0 8px 26px rgba(0,0,0,0.48)',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      <span
        style={{
          fontFamily: '"Segoe UI", Arial, sans-serif',
          fontSize: 20,
          fontWeight: 800,
          letterSpacing: 1.6,
          color: '#cbd5e1',
        }}
      >
        {subject}
      </span>
      <span
        style={{
          fontFamily: '"Impact", "Arial Black", sans-serif',
          fontSize: 44,
          fontWeight: 900,
          letterSpacing: 1.4,
          color: accent,
          lineHeight: 1.05,
        }}
      >
        {gText}
      </span>
    </div>
  );
};

// ==================== KINETIC IMPACT STAMPS (SAFE TOP ZONE: top=175px — ZERO FOREHEAD OVERLAP!) ====================
const STAMPS: Array<{start: number; end: number; text: string; color: string}> = [
  {start: 510, end: 645, text: '2019 GPS DEBATE', color: '#facc15'},
  {start: 1232, end: 1385, text: '16 G EARTHQUAKE', color: '#ef4444'},
  {start: 1520, end: 1710, text: '40-0 WIN STREAK', color: '#c084fc'},
  {start: 2295, end: 2410, text: '"MID?!"', color: '#fb7185'},
  {start: 2435, end: 2545, text: 'HOUR 1', color: '#38bdf8'},
  {start: 2565, end: 2685, text: 'HOUR 4 — ROUND 12', color: '#fbbf24'},
  {start: SPIKE_4096_F, end: CLUB_START_F - 10, text: '4,096 G!!', color: '#ef4444'},
  {start: 3715, end: 3860, text: 'FREE PIZZA • ZERO TAXES', color: '#facc15'},
  {start: DAD_COUCH_LAND_F, end: FINALE_START_F - 12, text: 'MISSION ACCOMPLISHED', color: '#4ade80'},
  {start: 4595, end: GRAVITY_ARGUMENT_V26_DURATION - 10, text: 'PROVE ME WRONG', color: '#facc15'},
];

const KineticStampsV26: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const active = STAMPS.find((s) => frame >= s.start && frame <= s.end);
  if (!active) return null;

  const pop = spring({
    frame: Math.max(0, frame - active.start),
    fps,
    config: {damping: 11, stiffness: 260, mass: 0.45},
    from: 0.55,
    to: 1.0,
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 175,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 48,
      }}
    >
      <div
        style={{
          transform: `scale(${pop}) rotate(-2deg)`,
          background: 'rgba(9, 13, 22, 0.88)',
          border: `4px solid ${active.color}`,
          borderRadius: 16,
          padding: '10px 28px',
          boxShadow: `0 10px 30px rgba(0,0,0,0.55)`,
        }}
      >
        <span
          style={{
            fontFamily: '"Impact", "Arial Black", sans-serif',
            fontSize: 52,
            fontWeight: 900,
            letterSpacing: 2,
            color: active.color,
            textShadow: '0 4px 0 #000000',
          }}
        >
          {active.text}
        </span>
      </div>
    </div>
  );
};

// ==================== IMAX LETTERBOX BARS (SNAP IN AT VOTE -> SNAP WIDE OPEN ON 4096G SMASH!) ====================
const ImaxLetterboxV26: React.FC = () => {
  const frame = useCurrentFrame();
  let barH = 0;
  if (frame >= CAFE_VOTE_F && frame < FLOOR_SMASH_F) {
    barH = easeOut((frame - CAFE_VOTE_F) / 14) * 140;
  } else if (frame >= FLOOR_SMASH_F && frame < FLOOR_SMASH_F + 16) {
    barH = (1 - easeOut((frame - FLOOR_SMASH_F) / 12)) * 140;
  }
  if (barH <= 1) return null;

  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 38}}>
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: barH, background: '#000'}} />
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: barH, background: '#000'}} />
    </AbsoluteFill>
  );
};

// ==================== MAIN COMPOSITION ====================
export const InThisTownGravityArgumentV26: React.FC = () => {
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

  // Whip-pan cut frames for crisp air whooshes
  const whooshFrames = [150, 267, 690, STREET_START_F, 1210, TEACHER_START_F, NUGGET_START_F, CAFE_START_F, CLUB_START_F, KITCHEN_TWIST_START_F, FINALE_START_F];

  const showSpeedLines =
    (frame >= SPIKE_4096_F && frame < CLUB_START_F) ||
    (frame >= DAD_DROP_KITCHEN_F && frame < DAD_COUCH_LAND_F + 14);

  return (
    <AbsoluteFill style={{backgroundColor: '#090d16'}}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows="percentage"
        dpr={1}
        gl={{antialias: true, powerPreference: 'high-performance'}}
      >
        <GravityArgumentStage3D />
      </ThreeCanvas>

      {/* Cinema Speed Lines & Brief White Impact Flash on Major Climax Hits */}
      {showSpeedLines && <MangaSpeedLines opacity={0.28} />}
      <AnimeImpactFrameV20 triggerFrames={[FLOOR_SMASH_F, DAD_COUCH_LAND_F]} />

      {/* IMAX Letterbox, Live Gravity Meter HUD, Kinetic Stamps & Word-Synced Captions */}
      <ImaxLetterboxV26 />
      <GravityMeterHudV26 />
      <KineticStampsV26 />
      <ViralCaptionsV23 lines={captionLines} stylePreset="goopiePop" bottomPx={245} />

      {/* ==================== MASTER AUDIO & LAYERED CINEMA FOLEY ==================== */}
      {/* 1. Calm Deadpan English Puck Narration (-16 LUFS) */}
      <Audio src={staticFile(MANIFEST.voFile)} volume={1.0} />

      {/* 2. Iconic "In This Town" Theme Song (TEMPOREX - Numbers, mute-drop on Nugget Trash Photo!) */}
      <Audio
        src={staticFile('song/TEMPOREX - Numbers-(147k).mp3')}
        loop
        volume={(f) => (f >= PHONE_REVEAL_F && f < CLUB_START_F ? 0 : 0.23)}
      />

      {/* 3. Bespoke Foley & Sub-Bass Drops Synced to Exact Visual Frames */}
      <Sequence from={SPOON_SLAM_F - 2} durationInFrames={55}>
        <Audio src={staticFile('audio/gravity_argument_v26/sfx_spoon_clang.wav')} volume={0.28} />
      </Sequence>
      <Sequence from={PANCAKE_START_F + 12} durationInFrames={75}>
        <Audio src={staticFile('audio/gravity_argument_v26/sfx_plate_slide.wav')} volume={0.22} />
      </Sequence>
      {[GUS_STOMP_1_F, GUS_STOMP_2_F, GUS_STOMP_3_F].map((sf, idx) => (
        <Sequence key={`stomp_${idx}`} from={sf - 2} durationInFrames={46}>
          <Audio src={staticFile('audio/gravity_argument_v26/sfx_stomp_crack.wav')} volume={0.26} />
        </Sequence>
      ))}
      <Sequence from={1800} durationInFrames={75}>
        <Audio src={staticFile('audio/gravity_argument_v26/sfx_rope_creak.wav')} volume={0.18} />
      </Sequence>
      <Sequence from={PHONE_REVEAL_F} durationInFrames={36}>
        <Audio src={staticFile('audio/gravity_argument_v26/sfx_record_scratch.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={FLOOR_SMASH_F - 2} durationInFrames={148}>
        <Audio src={staticFile('audio/gravity_argument_v26/sfx_sub_drop_4096.wav')} volume={0.42} />
      </Sequence>
      <Sequence from={DAD_COUCH_LAND_F - 6} durationInFrames={88}>
        <Audio src={staticFile('audio/gravity_argument_v26/sfx_couch_land.wav')} volume={0.38} />
      </Sequence>
      {/* Ultra-soft neon lounge tone (strictly 0.05 max — zero loud background noise!) */}
      <Sequence from={CLUB_START_F} durationInFrames={240}>
        <Audio src={staticFile('audio/gravity_argument_v26/sfx_lounge_hum.wav')} volume={0.05} />
      </Sequence>
      {/* Crisp Whip-Pan Transition Whooshes */}
      {whooshFrames.map((wf, i) => (
        <Sequence key={`wh_${i}`} from={Math.max(0, wf - 6)} durationInFrames={24}>
          <Audio src={staticFile('audio/gravity_argument_v26/sfx_whoosh.wav')} volume={0.19} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
