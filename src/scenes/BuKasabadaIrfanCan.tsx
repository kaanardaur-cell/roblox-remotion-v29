import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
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
  IRFAN_CAN_DURATION,
  IRFAN_CAN_LINES,
  IRFAN_CAN_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/irfan_can/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {
  ArtisticCinemaLightingV13,
  type CinemaLightingPresetV13,
} from '../lighting/ArtisticCinemaLightingV13';
import {type ArtisticSkyMoodV13} from '../locations/ArtisticSkyDomeV13';
import {CinemaLookOverlayV13} from '../locations/ArtisticWorldAssetsV13';
import {
  SUBURBAN_TOWN_V14_OBSTACLES,
  SuburbanTownV14,
} from '../locations/SuburbanTownV14';
import {
  evalCharacterPath,
  type PathWaypointV14,
} from '../animation/LocomotionEngineV14';
import {resolveTrajectoryCollisions} from '../physics/CollisionEngineV14';
import {FootstepDustVFX3D} from '../vfx/GroundAndImpactVFX3D';
import {
  CurvingSoccerBall3D,
  DenizliDefender3D,
  FootballGoal3D,
  GoalConfettiVFX3D,
  Goalkeeper3D,
  KickShockwave3D,
  LivingSergenTownOverlay3D,
  PigeonNo103D,
} from '../props/SergenTownProps3D';
import {
  IrfanCan3D,
  OpponentDefender3D,
  PodcastStudio3D,
  TurkishCoffeeCup3D,
  UCLNightStadiumPitch3D,
  UCLScoreboard3D,
} from '../props/IrfanCanProps3D';
import {
  FootballTransformVFX3D,
  KeremAkturkoglu3D,
} from '../props/FootballTransformProps3D';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions, type ViralCaptionLine} from '../vfx/ViralCaptionEngine';
import {SigmaEditFlash} from '../vfx/MemeEngineV11';
import {AnimeImpactFrames, MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const BU_KASABADA_IRFAN_CAN_DURATION = IRFAN_CAN_DURATION;

const T = IRFAN_CAN_TIMELINE;
const S = T.scenes;
const RMS_MAP = voRmsJson as Record<string, number[]>;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function getPodcastRms(frame: number): number {
  const arr = RMS_MAP.podcast_intro;
  if (!arr || frame < T.podcastStart) return 0;
  const idx = frame - T.podcastStart;
  if (idx < 0 || idx >= arr.length) return 0;
  return arr[idx] ?? 0;
}

function getSpeakerRms(frame: number, speaker: 'narrator' | 'irfan'): number {
  for (const line of IRFAN_CAN_LINES) {
    if (line.id === 'podcast_intro_a' || line.id === 'podcast_intro_b') continue;
    if (line.speaker !== speaker) continue;
    if (frame >= line.startFrame && frame <= line.endFrame) {
      const arr = RMS_MAP[line.id];
      if (!arr || arr.length === 0) return 0.35;
      const idx = Math.min(arr.length - 1, Math.max(0, frame - line.startFrame));
      return arr[idx] ?? 0;
    }
  }
  return 0;
}

function sampleBallTrail(
  evalPosAt: (f: number) => [number, number, number],
  frame: number,
  startFrame: number,
  count: number,
  step = 2,
): [number, number, number][] {
  if (frame <= startFrame) return [];
  const pts: [number, number, number][] = [];
  for (let i = count; i >= 1; i--) {
    const f = Math.max(startFrame, frame - i * step);
    const p = evalPosAt(f);
    if (p[1] < 28) pts.push(p);
  }
  return pts;
}

const PrecisionCameraRig: React.FC<{
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  shakeAmount?: number;
  frame: number;
}> = ({position, lookAt, fov, shakeAmount = 0, frame}) => {
  const {camera} = useThree();

  useLayoutEffect(() => {
    const sx = shakeAmount > 0 ? Math.sin(frame * 2.7) * shakeAmount : 0;
    const sy = shakeAmount > 0 ? Math.cos(frame * 3.5) * shakeAmount * 0.7 : 0;
    camera.position.set(position[0] + sx, position[1] + sy, position[2]);
    camera.lookAt(lookAt[0] + sx * 0.35, lookAt[1] + sy * 0.35, lookAt[2]);
    if ((camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
      const pCam = camera as THREE.PerspectiveCamera;
      pCam.fov = fov;
      pCam.near = 0.03;
      pCam.far = 2500;
      pCam.updateProjectionMatrix();
    }
  }, [camera, position, lookAt, fov, shakeAmount, frame]);

  return null;
};

// Scene 1: Mascot walks calmly down the sunlit morning street surrounded by #17 İrfan Cans sipping Turkish coffee!
const MASCOT_WALK_S1: PathWaypointV14[] = [
  {frame: S.s1TownIntro.start, pos: [0, -1.8], facingYaw: 0, easing: 'linear'},
  {frame: T.benHaricZoomFrame - 4, pos: [0, 5.2], facingYaw: 0, easing: 'smooth'},
  {frame: S.s1TownIntro.end, pos: [0, 5.4], facingYaw: 0, easing: 'smooth'},
];

// Scene 2: #17 İrfan Can jogs over from the left right beside Mascot to shout "Hadi lan, kıracaksın benim rekoru!"
const IRFAN_APPROACH_S2: PathWaypointV14[] = [
  {frame: S.s2FreeKickRekor.start + 50, pos: [-4.6, 2.2], facingYaw: Math.PI / 2, easing: 'linear'},
  {frame: T.irfanRekorFrame - 10, pos: [-1.45, 2.75], facingYaw: 0.75, easing: 'smooth'},
  {frame: S.s2FreeKickRekor.end, pos: [-1.85, 2.75], facingYaw: 0.5, easing: 'smooth'},
];

// Scene 5: Mascot runs up to smash the completely open empty goal (then hilariously misses -> becomes #9 Kerem Aktürkoğlu!)
const MASCOT_RUNUP_S5: PathWaypointV14[] = [
  {frame: T.s5MascotKickFrame - 42, pos: [-2.1, -4.3], facingYaw: Math.PI - 0.35, easing: 'linear'},
  {frame: T.s5MascotKickFrame - 10, pos: [-1.05, -5.85], facingYaw: Math.PI - 0.35, easing: 'smooth'},
];

const IrfanCanWorld3D: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();

  const isPodcast = frame < S.s1TownIntro.start;
  const isUCLNight = frame >= S.s3AtleticoRovesata.start && frame < S.s5CoffeeFreeKick.start;
  const isSunsetFinale = frame >= S.s5CoffeeFreeKick.start;

  const skyMood: ArtisticSkyMoodV13 = isSunsetFinale ? 'dreamySunset' : 'goldenDay';
  const lightingPreset: CinemaLightingPresetV13 = isSunsetFinale ? 'dreamySunset' : 'goldenDay';

  const podcastRms = getPodcastRms(frame);
  const merihRms =
    frame < T.podcastIrfanCut || frame >= T.podcastLaughCut ? podcastRms : 0;
  const podcastIrfanRms =
    frame >= T.podcastIrfanCut && frame < T.podcastLaughCut ? podcastRms : 0;

  const narratorRms = getSpeakerRms(frame, 'narrator');
  const irfanRms = getSpeakerRms(frame, 'irfan');

  // Collision-safe Scene 1 walk
  const s1Col = useMemo(
    () =>
      resolveTrajectoryCollisions(
        (f) => {
          const m = evalCharacterPath(MASCOT_WALK_S1, f, fps, 5.4);
          return [
            {id: 'mascot', pos: [m.x, m.z], radius: 0.95, mass: 1.5},
            {id: 'irfan_l1', pos: [-3.4, 0.8], radius: 0.9, mass: 1.0},
            {id: 'irfan_r1', pos: [3.4, 0.5], radius: 0.9, mass: 1.0},
          ];
        },
        SUBURBAN_TOWN_V14_OBSTACLES,
        S.s1TownIntro.start,
        Math.min(S.s1TownIntro.end, Math.max(S.s1TownIntro.start, frame)),
        2,
      ),
    [frame, fps],
  );

  const s1Loc = evalCharacterPath(MASCOT_WALK_S1, frame, fps, 5.4);
  const s1MascotX = s1Col.byId.mascot ? s1Col.byId.mascot.x : s1Loc.x;
  const s1MascotZ = s1Col.byId.mascot ? s1Col.byId.mascot.z : s1Loc.z;

  const s2IrfanLoc = evalCharacterPath(IRFAN_APPROACH_S2, frame, fps, 4.8);
  const s5RunLoc = evalCharacterPath(MASCOT_RUNUP_S5, frame, fps, 4.4);

  // Ball physics
  const evalS2FreeKickBall = (f: number): [number, number, number] => {
    if (f < T.s2MascotKickFrame) return [0.0, 0.45, 1.35];
    const p = clamp01((f - T.s2MascotKickFrame) / (T.s2MascotGoalFrame - T.s2MascotKickFrame));
    const curveX = Math.sin(p * Math.PI) * 1.9 + lerp(0, 2.9, p);
    const arcY = lerp(0.45, 3.7, p) + Math.sin(p * Math.PI) * 2.85;
    const z = lerp(1.35, -10.25, p);
    return [curveX, arcY, z];
  };

  // Scene 3: Cross arcs in from right wing -> #17 İrfan Can hits 360° bicycle kick into top-left 90!
  const evalS3RovesataBall = (f: number): [number, number, number] => {
    if (f < T.s3RovesataKickFrame) {
      const p = clamp01((f - (T.s3RovesataKickFrame - 68)) / 68);
      return [lerp(8.5, 0.25, p), lerp(0.8, 3.35, Math.sin(p * Math.PI * 0.62)) + p * 0.4, lerp(-1.5, -1.2, p)];
    }
    const p = clamp01((f - T.s3RovesataKickFrame) / (T.s3RovesataGoalFrame - T.s3RovesataKickFrame));
    return [
      lerp(0.25, -2.95, p),
      lerp(3.55, 3.75, p) + Math.sin(p * Math.PI) * 1.15,
      lerp(-1.2, -10.25, p),
    ];
  };

  // Scene 5: Mascot comically slices the ball HIGH & WIDE RIGHT past the completely open empty goal!
  const evalS5EmptyMissBall = (f: number): [number, number, number] => {
    if (f < T.s5MascotKickFrame) return [-0.25, 0.45, -6.35];
    const p = clamp01((f - T.s5MascotKickFrame) / 44);
    return [lerp(-0.25, 6.9, p), lerp(0.45, 5.5, Math.sin(p * Math.PI * 0.68)), lerp(-6.35, -12.6, p)];
  };

  // Precision Camera Rig across all 7 Scenes
  let camPos: [number, number, number] = [0, 3.2, 12];
  let camLook: [number, number, number] = [0, 2.5, 0];
  let camFov = 45;
  let camShake = 0;

  if (frame < T.podcastIrfanCut) {
    // Scene 0A (0..159): Authentic T8coYOM4qVE medium shot on Merih Demiral with generous headroom & desk below!
    const p = clamp01(frame / T.podcastIrfanCut);
    camPos = [-2.25 + p * 0.15, 120 + 2.95, 6.45 - p * 0.35];
    camLook = [-2.85, 120 + 2.75, 0.1];
    camFov = 39;
  } else if (frame < T.podcastLaughCut) {
    // Scene 0B (159..261): Sharp cut to deadpan İrfan Can Kahveci with generous headroom for badge & coffee cup visible!
    const p = clamp01((frame - T.podcastIrfanCut) / (T.podcastLaughCut - T.podcastIrfanCut));
    camPos = [2.25 - p * 0.12, 120 + 2.95, 6.4 - p * 0.4];
    camLook = [2.85, 120 + 2.75, 0.1];
    camFov = 38;
  } else if (frame < S.s1TownIntro.start) {
    // Scene 0C (261..319): Fast punchy laugh zoom on Merih Demiral ("HAHAHA!") -> bass drop!
    const p = easeOutCubic((frame - T.podcastLaughCut) / (S.s1TownIntro.start - T.podcastLaughCut));
    camPos = [-2.35, 120 + 3.0, lerp(5.8, 4.5, p)];
    camLook = [-2.95, 120 + 2.85, 0.1];
    camFov = lerp(37, 33, p);
    camShake = 0.08;
  } else if (frame < T.benHaricZoomFrame) {
    // Scene 1A: Mascot walking calmly through town surrounded by #17 İrfan Cans sipping coffee
    camPos = [0, 3.25, s1MascotZ + 10.6];
    camLook = [0, 2.5, s1MascotZ];
    camFov = 46;
  } else if (frame < S.s2FreeKickRekor.start) {
    // Scene 1B: "Ben hariç." crisp hero face zoom
    const p = easeOutCubic((frame - T.benHaricZoomFrame) / 14);
    camPos = [0, lerp(3.3, 3.55, p), s1MascotZ + lerp(8.0, 6.0, p)];
    camLook = [0, 3.45, s1MascotZ];
    camFov = lerp(42, 34, p);
  } else if (frame < T.irfanRekorFrame - 12) {
    // Scene 2A: Wide clear 3/4 view showing Mascot at ball, wall, goal & #17 İrfan Can jogging in!
    const p = clamp01((frame - S.s2FreeKickRekor.start) / (T.irfanRekorFrame - 12 - S.s2FreeKickRekor.start));
    camPos = [lerp(-5.6, -3.6, p), lerp(4.4, 3.6, p), lerp(11.6, 10.6, p)];
    camLook = [lerp(-0.4, -0.5, p), 2.5, lerp(-1.5, 2.2, p)];
    camFov = 50;
  } else if (frame < T.s2MascotKickFrame - 18) {
    // Scene 2B: Spacious 2-shot framing BOTH #17 İrfan Can & Mascot cleanly with side margins!
    const p = easeOutCubic((frame - (T.irfanRekorFrame - 12)) / 24);
    camPos = [-0.55, 3.15, lerp(12.2, 11.4, p)];
    camLook = [-0.55, 2.75, 2.8];
    camFov = 46;
  } else if (frame < T.s2MascotGoalFrame - 12) {
    // Scene 2C: Wide elevated 3/4 kick view of Mascot curling left-footed free kick over wall!
    const p = clamp01((frame - (T.s2MascotKickFrame - 18)) / 50);
    camPos = [lerp(5.8, 4.8, p), lerp(4.6, 5.0, p), lerp(10.6, 9.2, p)];
    camLook = [lerp(0.2, 1.4, p), lerp(2.4, 3.8, p), lerp(-2.5, -7.2, p)];
    camFov = 52;
    camShake = frame >= T.s2MascotKickFrame && frame < T.s2MascotKickFrame + 10 ? 0.14 : 0;
  } else if (frame < S.s3AtleticoRovesata.start) {
    // Scene 2D: Clean goal-cam in front of wall showing ball smash top-right 90!
    const p = easeOutCubic((frame - (T.s2MascotGoalFrame - 12)) / 26);
    camPos = [lerp(-2.4, -1.6, p), 3.4, -5.2];
    camLook = [lerp(1.4, 2.2, p), 3.2, -10.3];
    camFov = 50;
    camShake = frame >= T.s2MascotGoalFrame && frame < T.s2MascotGoalFrame + 14 ? 0.2 : 0;
  } else if (frame < T.s3RovesataKickFrame - 42) {
    // Scene 3A: Dramatic UCL Night Establishing shot — giant glowing "ATLETİCO MADRİD 7 - 0 İRFAN CAN | 89'" scoreboard!
    const p = clamp01((frame - S.s3AtleticoRovesata.start) / (T.s3RovesataKickFrame - 42 - S.s3AtleticoRovesata.start));
    camPos = [lerp(-4.8, -2.6, p), lerp(5.4, 4.4, p), lerp(11.8, 9.4, p)];
    camLook = [0, lerp(4.6, 3.2, p), lerp(-10.5, -4.0, p)];
    camFov = 54;
  } else if (frame < T.s3RovesataGoalFrame + 28) {
    // Scene 3B: Wide epic side-3/4 shot framing ENTIRE inverted #17 İrfan Can bicycle kick + glowing 7-0 scoreboard + goal!
    const p = clamp01((frame - (T.s3RovesataKickFrame - 42)) / 92);
    camPos = [lerp(9.2, 7.0, p), lerp(4.2, 4.9, p), lerp(7.2, 4.8, p)];
    camLook = [lerp(-0.4, -0.8, p), lerp(3.4, 3.8, p), lerp(-2.2, -8.5, p)];
    camFov = 56;
    camShake =
      (frame >= T.s3RovesataKickFrame && frame < T.s3RovesataKickFrame + 12) ||
      (frame >= T.s3RovesataGoalFrame && frame < T.s3RovesataGoalFrame + 14)
        ? 0.2
        : 0;
  } else if (frame < S.s4CoolWaveDribble.start) {
    // Scene 3C: Iconic Turkish Coffee Sip Celebration hero shot with glowing "7 - 1" scoreboard cleanly above his head!
    const p = easeOutCubic((frame - (T.s3RovesataGoalFrame + 28)) / 24);
    camPos = [0.15, 3.25, lerp(11.4, 10.4, p)];
    camLook = [0.15, 3.2, 1.8];
    camFov = 46;
  } else if (frame < T.s4CoolWaveFrame - 12) {
    // Scene 4A: Dynamic pitch-level derby shot of red-yellow defender sliding flat while #17 İrfan Can spins past!
    const p = clamp01((frame - S.s4CoolWaveDribble.start) / (T.s4CoolWaveFrame - 12 - S.s4CoolWaveDribble.start));
    camPos = [lerp(-5.2, -1.6, p), lerp(3.1, 2.85, p), lerp(10.8, 9.6, p)];
    camLook = [lerp(-0.4, 0.3, p), 2.15, 2.2];
    camFov = 48;
  } else if (frame < S.s5CoffeeFreeKick.start) {
    // Scene 4B: Exact ST7oJUS-pxc hero framing — #17 İrfan Can standing smugly waving right hand + full sprawled defender behind!
    const p = easeOutCubic((frame - (T.s4CoolWaveFrame - 12)) / 18);
    camPos = [0.15, 3.0, lerp(11.6, 10.6, p)];
    camLook = [0.15, 2.75, 2.5];
    camFov = lerp(46, 43, p);
  } else if (frame < T.s5MascotKickFrame - 42) {
    // Scene 5A: Golden sunset record-scratch twist — Mascot smiling calmly before lining up at the empty goal!
    const p = easeOutCubic((frame - S.s5CoffeeFreeKick.start) / 28);
    camPos = [0.1, 3.25, lerp(10.6, 9.6, p)];
    camLook = [0.1, 2.95, 3.1];
    camFov = lerp(42, 38, p);
  } else if (frame < T.s5KeremTransformFrame) {
    // Scene 5B: Wide unobstructed RIGHT-3/4 angle watching Mascot miss the wide-open BOŞ KALE!
    const p = clamp01((frame - (T.s5MascotKickFrame - 42)) / (T.s5KeremTransformFrame - (T.s5MascotKickFrame - 42)));
    camPos = [lerp(6.4, 5.2, p), lerp(5.0, 4.6, p), lerp(6.8, 5.2, p)];
    camLook = [lerp(-0.6, 0.85, p), 2.2, -8.8];
    camFov = 58;
    camShake = frame >= T.s5MascotKickFrame && frame < T.s5MascotKickFrame + 12 ? 0.16 : 0;
  } else if (frame < T.s5KolKolaFrame) {
    // Scene 5C: BOOM! Mascot transforms right into shocked #9 KEREM AKTÜRKOĞLU in front of BOŞ KALE!
    const p = easeOutCubic((frame - T.s5KeremTransformFrame) / 18);
    camPos = [-1.05, 3.1, lerp(3.4, 2.4, p)];
    camLook = [-1.05, 2.65, -5.85];
    camFov = lerp(45, 41, p);
    camShake = frame < T.s5KeremTransformFrame + 14 ? 0.2 : 0;
  } else if (frame < S.s6TripleHussWink.start) {
    // Scene 5D: #9 KEREM AKTÜRKOĞLU & #17 İRFAN CAN KAHVECİ stand arm-in-arm (kol kola) closing the town!
    const p = easeOutCubic((frame - T.s5KolKolaFrame) / 26);
    camPos = [0, 3.2, lerp(12.2, 11.2, p)];
    camLook = [0, 2.75, 2.6];
    camFov = 47;
  } else if (frame < T.tripleHuss2Frame) {
    // Scene 6 Beat 1 ("HUSS!") — Full #9 Kerem & #17 İrfan Can arm-in-arm cleanly inside frame!
    const p = easeOutCubic((frame - T.tripleHuss1Frame) / 14);
    camPos = [lerp(-1.1, -0.7, p), lerp(3.0, 3.15, p), lerp(12.4, 11.6, p)];
    camLook = [0, 2.95, 3.1];
    camFov = lerp(47, 45, p);
    camShake = frame < T.tripleHuss1Frame + 10 ? 0.14 : 0;
  } else if (frame < T.tripleHuss3Frame) {
    // Scene 6 Beat 2 ("HUSS!!") — Full #9 Kerem & #17 İrfan Can arm-in-arm cleanly inside frame!
    const p = easeOutCubic((frame - T.tripleHuss2Frame) / 14);
    camPos = [lerp(1.1, 0.7, p), lerp(3.05, 3.15, p), lerp(12.0, 11.3, p)];
    camLook = [0, 3.0, 3.1];
    camFov = lerp(46, 44, p);
    camShake = frame < T.tripleHuss2Frame + 10 ? 0.16 : 0;
  } else if (frame < T.winkFrame - 18) {
    // Scene 6 Beat 3 ("HUSS!!!" climax + confetti!)
    const p = easeOutCubic((frame - T.tripleHuss3Frame) / 14);
    camPos = [0, 3.2, lerp(11.8, 11.1, p)];
    camLook = [0, 3.05, 3.1];
    camFov = lerp(46, 44, p);
    camShake = frame < T.tripleHuss3Frame + 14 ? 0.2 : 0;
  } else {
    // Final Buddy Arm-in-Arm Wink Close-Up (#9 Kerem & #17 İrfan Can — both full faces & jerseys cleanly framed!)
    camPos = [0, 3.3, 10.6];
    camLook = [0, 3.15, 3.1];
    camFov = 42;
  }

  // Goalkeeper dives & goal ripples
  const s2KeeperDive =
    frame >= T.s2MascotGoalFrame - 16 && frame < S.s3AtleticoRovesata.start
      ? clamp01((frame - (T.s2MascotGoalFrame - 16)) / 20)
      : 0;
  const s2NetRipple =
    frame >= T.s2MascotGoalFrame && frame < S.s3AtleticoRovesata.start
      ? clamp01((frame - T.s2MascotGoalFrame) / 30)
      : 0;
  const s3KeeperDive =
    frame >= T.s3RovesataGoalFrame - 16 && frame < S.s4CoolWaveDribble.start
      ? clamp01((frame - (T.s3RovesataGoalFrame - 16)) / 20)
      : 0;
  const s3NetRipple =
    frame >= T.s3RovesataGoalFrame && frame < S.s4CoolWaveDribble.start
      ? clamp01((frame - T.s3RovesataGoalFrame) / 30)
      : 0;

  return (
    <>
      {/* Isolated Scene 0: Red-Neon Podcast Studio (Exact T8coYOM4qVE Recreation!) */}
      {isPodcast && (
        <PodcastStudio3D
          origin={[0, 120, 0]}
          frame={frame}
          merihRms={merihRms}
          irfanRms={podcastIrfanRms}
          isMerihLaughing={frame >= T.podcastLaughCut}
        />
      )}

      {/* Living Town Environment (Scenes 1, 2, 5, 6) — zero obstructing garlands in front of goals! */}
      {!isPodcast && !isUCLNight && (
        <>
          <ArtisticCinemaLightingV13 preset={lightingPreset} />
          <SuburbanTownV14
            frame={frame}
            mood={skyMood}
            lightingPreset={lightingPreset}
            showCar={false}
          />
          <LivingSergenTownOverlay3D
            frame={frame}
            hideGarlands={
              frame < S.s5CoffeeFreeKick.start ||
              (frame >= S.s5CoffeeFreeKick.start && frame < T.s5KolKolaFrame)
            }
          />
        </>
      )}

      {/* Floodlit Night Champions League / Derby Pitch (Scenes 3 & 4) */}
      {isUCLNight && <UCLNightStadiumPitch3D frame={frame} />}

      <PrecisionCameraRig
        position={camPos}
        lookAt={camLook}
        fov={camFov}
        shakeAmount={camShake}
        frame={frame}
      />

      {/* ==================== SCENE 1: TOWN FULL OF #17 İRFAN CAN KAHVECİ SIPPING COFFEE AT 05:00 ==================== */}
      {frame >= S.s1TownIntro.start && frame < S.s2FreeKickRekor.start && (
        <>
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[s1MascotX, 0, s1MascotZ]}
            rotation={[0, 0, 0]}
            pose={frame >= T.benHaricZoomFrame ? 'idle' : s1Loc.autoPose}
            mood={frame >= T.benHaricZoomFrame ? 'smug' : 'chill'}
            mouthOpen={narratorRms}
            autoGaitDistance={s1Loc.distanceTraveled}
            autoGaitSpeed={frame >= T.benHaricZoomFrame ? 0 : s1Loc.speed}
          />
          <GroundedShadow position={[s1MascotX, 0.02, s1MascotZ]} radius={0.95} />
          <FootstepDustVFX3D
            position={[s1MascotX, 0, s1MascotZ]}
            facingYaw={0}
            speed={frame >= T.benHaricZoomFrame ? 0 : s1Loc.speed}
            frame={frame}
          />
          {/* Surrounding #17 İrfan Cans casually sipping Turkish coffee & flexing at 5 AM! */}
          <IrfanCan3D
            position={[-3.4, 0, 0.8]}
            rotationY={0.45}
            pose="coffeeSipCelebration"
            faceMood="smug"
            rightHandGrip="uprightCup"
            rightHandProp={<TurkishCoffeeCup3D frame={frame} scale={0.95} handMounted />}
          />
          <IrfanCan3D
            position={[3.4, 0, 0.5]}
            rotationY={-0.45}
            pose="irfanCoolWave"
            faceMood="happy"
          />
          <IrfanCan3D
            position={[-3.1, 0, -4.4]}
            rotationY={0.25}
            pose="coffeeSipCelebration"
            faceMood="chill"
            rightHandGrip="uprightCup"
            rightHandProp={<TurkishCoffeeCup3D frame={frame} scale={0.95} handMounted />}
          />
          <IrfanCan3D
            position={[3.1, 0, -4.8]}
            rotationY={-0.3}
            pose="smugFold"
            faceMood="smug"
          />
          <PigeonNo103D position={[2.2, 0, 3.8]} rotationY={-0.4} frame={frame} />
        </>
      )}

      {/* ==================== SCENE 2: IMMEDIATE FREE KICK + "HADİ LAN KIRACAKSIN BENİM REKORU!" ==================== */}
      {frame >= S.s2FreeKickRekor.start && frame < S.s3AtleticoRovesata.start && (
        <>
          <FootballGoal3D
            position={[0, 0, -10.4]}
            bannerTitle="KAHVECİ ARENA"
            bannerSubtitle="05:00 FRİKİK!"
            bannerBg="#1e3a8a"
            bannerBorder="#facc15"
            netRipple={s2NetRipple}
          />
          <Goalkeeper3D position={[0.3, 0, -9.9]} diveProgress={s2KeeperDive} diveDir={1} />
          {/* 4-Man Free Kick Wall */}
          {frame >= T.s2MascotKickFrame + 4 && frame < T.s2MascotGoalFrame ? (
            <Sequence from={T.s2MascotKickFrame + 4} layout="none">
              {[-1.9, -0.65, 0.65, 1.9].map((wx, idx) => (
                <DenizliDefender3D
                  key={idx}
                  position={[wx, 0, -4.5]}
                  rotationY={0}
                  number={String(idx + 3)}
                  pose="wallJump"
                  mood="chill"
                />
              ))}
            </Sequence>
          ) : (
            [-1.9, -0.65, 0.65, 1.9].map((wx, idx) => (
              <DenizliDefender3D
                key={idx}
                position={[wx, 0, -4.5]}
                rotationY={0}
                number={String(idx + 3)}
                pose={frame >= T.s2MascotGoalFrame ? 'shocked' : 'idle'}
                mood={frame >= T.s2MascotGoalFrame ? 'shocked' : 'chill'}
              />
            ))
          )}

          {/* Soccer Ball + Shockwave */}
          <CurvingSoccerBall3D
            position={evalS2FreeKickBall(frame)}
            spin={frame >= T.s2MascotKickFrame ? (frame - T.s2MascotKickFrame) * 1.25 : 0}
            glowColor="#facc15"
            trailPositions={sampleBallTrail(evalS2FreeKickBall, frame, T.s2MascotKickFrame, 7, 1.8)}
          />
          <KickShockwave3D
            position={[0, 0, 1.35]}
            progress={frame >= T.s2MascotKickFrame ? clamp01((frame - T.s2MascotKickFrame) / 18) : 0}
            color="#facc15"
          />

          {/* Mascot lining up -> turning mildly toward İrfan Can -> smashing left-footed free kick! */}
          {frame < T.s2MascotKickFrame - 10 ? (
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[0.35, 0, 3.05]}
              rotation={[0, frame >= T.irfanRekorFrame - 10 && frame < T.s2MascotKickFrame - 18 ? -0.35 : Math.PI, 0]}
              pose="smugFold"
              mood="chill"
              mouthOpen={narratorRms}
            />
          ) : (
            <Sequence from={T.s2MascotKickFrame - 10} layout="none">
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                position={[0.35, 0, 3.05]}
                rotation={[0, Math.PI, 0]}
                pose="leftFootFreeKick"
                mood="smug"
              />
            </Sequence>
          )}
          <GroundedShadow position={[0.35, 0.02, 3.05]} radius={0.95} />

          {/* #17 İrfan Can jogging up right beside Mascot: "Hadi lan, kıracaksın benim rekoru!" */}
          <IrfanCan3D
            position={[s2IrfanLoc.x, 0, s2IrfanLoc.z]}
            rotationY={
              frame < T.irfanRekorFrame - 10
                ? s2IrfanLoc.facingYaw
                : frame < T.s2MascotKickFrame - 18
                  ? 0.42
                  : Math.PI - 0.35
            }
            pose={
              frame < T.irfanRekorFrame - 10
                ? s2IrfanLoc.autoPose
                : frame < T.s2MascotKickFrame - 18
                  ? 'laughPoint'
                  : frame >= T.s2MascotGoalFrame
                    ? 'shocked'
                    : 'smugFold'
            }
            faceMood={
              frame >= T.s2MascotGoalFrame
                ? 'shocked'
                : frame >= T.irfanRekorFrame - 10
                  ? 'laugh'
                  : 'smug'
            }
            speakingRms={irfanRms}
            autoGaitDistance={s2IrfanLoc.distanceTraveled}
            autoGaitSpeed={frame < T.irfanRekorFrame - 10 ? s2IrfanLoc.speed : 0}
          />
          <GroundedShadow position={[s2IrfanLoc.x, 0.02, s2IrfanLoc.z]} radius={0.95} />

          {frame >= T.s2MascotGoalFrame && (
            <GoalConfettiVFX3D origin={[2.8, 3.6, -9.8]} elapsedFrames={frame - T.s2MascotGoalFrame} />
          )}
        </>
      )}

      {/* ==================== SCENE 3: CHAMPIONS LEAGUE NIGHT — ATLETİCO 7-0 UP -> RÖVEŞATA (7-1) + COFFEE SIP! ==================== */}
      {frame >= S.s3AtleticoRovesata.start && frame < S.s4CoolWaveDribble.start && (
        <>
          <FootballGoal3D
            position={[0, 0, -10.4]}
            bannerTitle="CHAMPIONS LEAGUE"
            bannerSubtitle="89. DAKİKA"
            bannerBg="#0f172a"
            bannerBorder="#38bdf8"
            netRipple={s3NetRipple}
          />
          {/* Giant Glowing Scoreboard: ATLETİCO MADRİD 7 - 0 İRFAN CAN -> flips to 7 - 1! */}
          <UCLScoreboard3D position={[0, 8.9, -13.2]} scored={frame >= T.s3RovesataGoalFrame} />
          <Goalkeeper3D position={[-0.3, 0, -9.9]} diveProgress={s3KeeperDive} diveDir={-1} />

          {/* Atletico Madrid Red-White Striped Defenders stunned in the box! */}
          <OpponentDefender3D
            position={[-2.6, 0, -3.2]}
            rotation={[0, 0.35, 0]}
            style="atletico"
            number="2"
            pose={frame >= T.s3RovesataKickFrame ? 'shocked' : 'idle'}
            mood={frame >= T.s3RovesataKickFrame ? 'shocked' : 'smug'}
          />
          <OpponentDefender3D
            position={[2.7, 0, -3.6]}
            rotation={[0, -0.35, 0]}
            style="atletico"
            number="15"
            pose={frame >= T.s3RovesataKickFrame ? 'shocked' : 'idle'}
            mood={frame >= T.s3RovesataKickFrame ? 'shocked' : 'smug'}
          />

          {/* Crossed Ball -> Overhead Bicycle Kick Rocket into Top-Left 90! */}
          {frame < T.s3RovesataGoalFrame + 28 && (
            <CurvingSoccerBall3D
              position={evalS3RovesataBall(frame)}
              spin={frame >= T.s3RovesataKickFrame ? (frame - T.s3RovesataKickFrame) * 1.6 : frame * 0.4}
              glowColor="#f97316"
              trailPositions={sampleBallTrail(evalS3RovesataBall, frame, T.s3RovesataKickFrame - 40, 7, 1.7)}
            />
          )}
          <KickShockwave3D
            position={[0.25, 2.8, -1.2]}
            progress={frame >= T.s3RovesataKickFrame ? clamp01((frame - T.s3RovesataKickFrame) / 18) : 0}
            color="#facc15"
          />

          {/* #17 İrfan Can: Launches 360° Bicycle Kick Röveşata -> Runs Forward & Sips Steaming Turkish Coffee at 7-1! */}
          {frame < T.s3RovesataKickFrame - 32 ? (
            <IrfanCan3D position={[0.2, 0, -1.1]} rotationY={0.2} pose="idle" faceMood="smug" />
          ) : frame < T.s3RovesataGoalFrame + 28 ? (
            <Sequence from={T.s3RovesataKickFrame - 32} layout="none">
              <IrfanCan3D
                position={[0.2, 0, -1.1]}
                rotationY={0.18}
                pose="bicycleKickRovesata"
                faceMood="angry"
              />
            </Sequence>
          ) : (
            <Sequence from={T.s3RovesataGoalFrame + 28} layout="none">
              <IrfanCan3D
                position={[0.15, 0, 1.8]}
                rotationY={0}
                pose="coffeeSipCelebration"
                faceMood="smug"
                rightHandGrip="uprightCup"
                rightHandProp={<TurkishCoffeeCup3D frame={frame} scale={1.12} handMounted />}
              />
            </Sequence>
          )}
          <GroundedShadow
            position={[0.15, 0.02, frame < T.s3RovesataGoalFrame + 28 ? -1.1 : 1.8]}
            radius={1.0}
          />
          {frame >= T.s3RovesataGoalFrame && (
            <GoalConfettiVFX3D origin={[-2.6, 3.6, -9.8]} elapsedFrames={frame - T.s3RovesataGoalFrame} />
          )}
        </>
      )}

      {/* ==================== SCENE 4: ST7oJUS-pxc ICONIC SPIN-DRIBBLE + COOL HAND WAVE! ==================== */}
      {frame >= S.s4CoolWaveDribble.start && frame < S.s5CoffeeFreeKick.start && (() => {
        const fSpin = frame - T.s4DribbleSpinFrame;
        const spinP = clamp01(fSpin / 52);
        const irfanX = lerp(-2.2, 0.25, easeOutCubic(spinP));
        const irfanZ = lerp(3.4, 2.5, easeOutCubic(spinP));
        const irfanSpinYaw = fSpin < 0 ? 0.5 : lerp(0.5, Math.PI * 2, easeOutCubic(spinP));

        // Red-yellow derby defender charges in and slides flat onto the grass behind İrfan Can!
        const defSlideP = clamp01((fSpin - 4) / 40);
        const defX = lerp(2.8, -0.55, easeOutCubic(defSlideP));
        const defZ = lerp(2.9, 0.55, easeOutCubic(defSlideP));
        const defFallP = clamp01((fSpin - 14) / 18);
        const defRotX = lerp(0, -Math.PI / 2, easeOutCubic(defFallP));
        const defY = lerp(0, 0.56, easeOutCubic(defFallP));

        return (
          <>
            <FootballGoal3D
              position={[0, 0, -10.4]}
              bannerTitle="DERBİ GECESİ"
              bannerSubtitle="#17 KAHVECİ"
              bannerBg="#1e3a8a"
              bannerBorder="#facc15"
            />
            {/* Soccer ball controlled cleanly at İrfan Can's feet */}
            <CurvingSoccerBall3D
              position={[irfanX + 0.65, 0.45, irfanZ + 0.55]}
              spin={fSpin > 0 && frame < T.s4CoolWaveFrame ? fSpin * 0.6 : 0}
              glowColor="#facc15"
              trailPositions={[]}
            />

            {/* Sliding Derby Defender sprawled helplessly on the turf behind İrfan Can (Exact ST7oJUS-pxc visual!) */}
            <OpponentDefender3D
              position={[defX, defY, defZ]}
              rotation={[defRotX, -0.45, defFallP * 0.28]}
              style="derby"
              number="4"
              pose={defFallP > 0.3 ? 'floorWrithingDive' : 'run'}
              mood="shocked"
            />
            <GroundedShadow position={[defX, 0.02, defZ]} radius={defFallP > 0.4 ? 1.4 : 0.9} />
            <FootstepDustVFX3D
              position={[defX, 0, defZ]}
              facingYaw={-Math.PI / 2}
              speed={fSpin >= 14 && fSpin < 54 ? 6.0 : 0}
              frame={frame}
            />

            {/* #17 İrfan Can spinning cleanly -> turning to camera with exact ST7oJUS-pxc Cool Hand Wave! */}
            <IrfanCan3D
              position={[irfanX, 0, irfanZ]}
              rotationY={frame >= T.s4CoolWaveFrame - 12 ? 0 : irfanSpinYaw}
              pose={frame >= T.s4CoolWaveFrame - 12 ? 'irfanCoolWave' : 'dribble'}
              faceMood={frame >= T.s4CoolWaveFrame - 12 ? 'happy' : 'smug'}
            />
            <GroundedShadow position={[irfanX, 0.02, irfanZ]} radius={0.95} />
          </>
        );
      })()}

      {/* ==================== SCENE 5 & 6: EMPTY-GOAL MISS -> #9 KEREM AKTÜRKOĞLU -> KOL KOLA WITH #17 İRFAN CAN + TRIPLE HUSS! ==================== */}
      {frame >= S.s5CoffeeFreeKick.start && (
        <>
          <FootballGoal3D
            position={[0, 0, -10.4]}
            bannerTitle="MAHALLE ARENA"
            bannerSubtitle="BOŞ KALE!"
            bannerBg="#1e3a8a"
            bannerBorder="#facc15"
            netRipple={0}
          />

          {/* Glowing Penalty Spot + Pulsing Golden Empty-Goal Target Ring during empty-goal miss! */}
          {frame >= T.s5MascotKickFrame - 42 && frame < T.s5KeremTransformFrame && (
            <>
              <mesh position={[-0.25, 0.03, -6.35]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.25, 0.58, 24]} />
                <meshBasicMaterial color="#fde047" transparent opacity={0.85} />
              </mesh>
              <group position={[0, 2.05, -10.05]}>
                <mesh scale={1 + Math.sin(frame * 0.28) * 0.1}>
                  <ringGeometry args={[0.85, 1.12, 32]} />
                  <meshBasicMaterial color="#facc15" transparent opacity={0.78} side={THREE.DoubleSide} />
                </mesh>
                <mesh scale={0.55 + Math.sin(frame * 0.28 + 1) * 0.08}>
                  <ringGeometry args={[0.52, 0.72, 28]} />
                  <meshBasicMaterial color="#ef4444" transparent opacity={0.85} side={THREE.DoubleSide} />
                </mesh>
              </group>
              <CurvingSoccerBall3D
                position={evalS5EmptyMissBall(frame)}
                spin={frame >= T.s5MascotKickFrame ? (frame - T.s5MascotKickFrame) * 1.4 : 0}
                glowColor={frame >= T.s5MascotKickFrame ? '#ef4444' : '#facc15'}
                trailPositions={sampleBallTrail(evalS5EmptyMissBall, frame, T.s5MascotKickFrame, 7, 1.9)}
              />
              <KickShockwave3D
                position={[-0.25, 0, -6.35]}
                progress={frame >= T.s5MascotKickFrame ? clamp01((frame - T.s5MascotKickFrame) / 18) : 0}
                color="#facc15"
              />
            </>
          )}

          {/* Phase 5A: Mascot smugly deciding to shoot at the empty goal */}
          {frame < T.s5MascotKickFrame - 42 && (
            <>
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                position={[0.1, 0, 3.1]}
                rotation={[0, 0, 0]}
                pose="smugFold"
                mood="smug"
                mouthOpen={narratorRms}
              />
              <GroundedShadow position={[0.1, 0.02, 3.1]} radius={0.95} />
            </>
          )}

          {/* Phase 5B: Mascot runs up & slices the open goal wide right! */}
          {frame >= T.s5MascotKickFrame - 42 && frame < T.s5KeremTransformFrame && (
            <>
              {frame < T.s5MascotKickFrame - 10 ? (
                <>
                  <ModernRobloxCharacter
                    {...CHANNEL_MASCOT_PROPS}
                    position={[s5RunLoc.x, 0, s5RunLoc.z]}
                    rotation={[0, s5RunLoc.facingYaw, 0]}
                    pose={s5RunLoc.autoPose}
                    mood="smug"
                    autoGaitDistance={s5RunLoc.distanceTraveled}
                    autoGaitSpeed={s5RunLoc.speed}
                  />
                  <FootstepDustVFX3D
                    position={[s5RunLoc.x, 0, s5RunLoc.z]}
                    facingYaw={s5RunLoc.facingYaw}
                    speed={s5RunLoc.speed}
                    frame={frame}
                  />
                </>
              ) : (
                <Sequence from={T.s5MascotKickFrame - 10} layout="none">
                  <ModernRobloxCharacter
                    {...CHANNEL_MASCOT_PROPS}
                    position={[-1.05, 0, -5.85]}
                    rotation={[0, Math.PI - 0.35, 0]}
                    pose="leftFootFreeKick"
                    mood={frame >= T.s5MascotKickFrame ? 'shocked' : 'angry'}
                  />
                </Sequence>
              )}
              <GroundedShadow
                position={[
                  frame < T.s5MascotKickFrame - 10 ? s5RunLoc.x : -1.05,
                  0.02,
                  frame < T.s5MascotKickFrame - 10 ? s5RunLoc.z : -5.85,
                ]}
                radius={0.95}
              />
            </>
          )}

          {/* Phase 5C: BOOM! Mascot transforms into shocked #9 KEREM AKTÜRKOĞLU! */}
          {frame >= T.s5KeremTransformFrame && frame < T.s5KolKolaFrame && (
            <>
              <KeremAkturkoglu3D
                position={[-1.05, 0, -5.85]}
                rotationY={0}
                pose="shocked"
                faceMood="shocked"
                speakingRms={narratorRms}
              />
              <GroundedShadow position={[-1.05, 0.02, -5.85]} radius={0.95} />
              <FootballTransformVFX3D
                position={[-1.05, 0, -5.85]}
                elapsedFrames={frame - T.s5KeremTransformFrame}
                colorA="#1e3a8a"
                colorB="#facc15"
              />
              <GoalConfettiVFX3D
                origin={[-1.05, 3.4, -5.35]}
                elapsedFrames={frame - T.s5KeremTransformFrame}
              />
            </>
          )}

          {/* Phase 5D & Scene 6: #9 KEREM AKTÜRKOĞLU & #17 İRFAN CAN KAHVECİ ARM-IN-ARM (KOL KOLA) + TRIPLE HUSS! */}
          {frame >= T.s5KolKolaFrame && (
            <>
              {/* Viewer-left: #9 KEREM AKTÜRKOĞLU (draping arm around İrfan Can's shoulder!) */}
              <KeremAkturkoglu3D
                position={[-0.95, 0, 3.1]}
                rotationY={0}
                pose="armInArmLeft"
                faceMood="happy"
                speakingRms={frame < S.s6TripleHussWink.start ? narratorRms : 0}
              />
              <GroundedShadow position={[-0.95, 0.02, 3.1]} radius={0.92} />

              {/* Viewer-right: #17 İRFAN CAN KAHVECİ (draping arm around Kerem's shoulder + cool wave!) */}
              <IrfanCan3D
                position={[0.95, 0, 3.1]}
                rotationY={0}
                pose="armInArmRight"
                faceMood="happy"
              />
              <GroundedShadow position={[0.95, 0.02, 3.1]} radius={0.92} />

              {/* Cheering Town Crowd of #17 İrfan Cans raising Turkish coffee cups behind the kol-kola duo! */}
              {frame < T.winkFrame - 18 && (
                <>
                  <IrfanCan3D
                    position={[-4.0, 0, -1.6]}
                    rotationY={0.4}
                    pose="crowdCheer"
                    faceMood="happy"
                    rightHandGrip="uprightCup"
                    rightHandProp={<TurkishCoffeeCup3D frame={frame} scale={0.9} handMounted />}
                  />
                  <IrfanCan3D
                    position={[4.0, 0, -1.6]}
                    rotationY={-0.4}
                    pose="crowdCheer"
                    faceMood="happy"
                    rightHandGrip="uprightCup"
                    rightHandProp={<TurkishCoffeeCup3D frame={frame} scale={0.9} handMounted />}
                  />
                  <PigeonNo103D position={[-2.5, 0, 2.2]} rotationY={0.45} frame={frame} />
                </>
              )}

              {frame >= T.tripleHuss3Frame && frame < T.tripleHuss3Frame + 70 && (
                <GoalConfettiVFX3D origin={[0, 3.5, 2.2]} elapsedFrames={frame - T.tripleHuss3Frame} />
              )}
            </>
          )}
        </>
      )}
    </>
  );
};

export const BuKasabadaIrfanCan: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const captionLines: ViralCaptionLine[] = useMemo(
    () =>
      IRFAN_CAN_LINES.map((l) => ({
        id: l.id,
        startFrame: l.startFrame,
        endFrame: l.endFrame,
        text: l.text,
        speaker: l.speaker,
      })),
    [],
  );

  // Zero-overlap active HUSS lookup
  const activeHuss = T.hussHits.find(
    (h) => frame >= h.frame && frame < h.frame + h.duration,
  );
  const hussScale = activeHuss
    ? spring({
        frame: frame - activeHuss.frame,
        fps,
        config: {damping: 10, stiffness: 280},
      })
    : 0;

  const hussAngle =
    activeHuss?.label === 'HUSS!!!' ? -9 : activeHuss?.label === 'HUSS!!' ? 6 : -6;
  const hussFontSize =
    activeHuss?.label === 'HUSS!!!' ? 148 : activeHuss?.label === 'HUSS!!' ? 136 : 124;

  const blackFadeOpacity =
    frame >= T.fadeOutStartFrame
      ? interpolate(
          frame,
          [T.fadeOutStartFrame, IRFAN_CAN_DURATION - 4],
          [0, 1],
          {easing: Easing.inOut(Easing.cubic), extrapolateRight: 'clamp'},
        )
      : 0;

  const isPodcast = frame < S.s1TownIntro.start;
  const isSilentTwist =
    frame >= T.recordScratchFrame && frame < S.s5CoffeeFreeKick.start + 22;
  const isAnySpeech = IRFAN_CAN_LINES.some(
    (l) => frame >= l.startFrame && frame <= l.endFrame,
  );
  // Keep BGM silent during authentic podcast audio & record-scratch beat
  const bgmVolume = isPodcast || isSilentTwist ? 0 : isAnySpeech ? 0.08 : 0.16;

  // Dynamic top HUD badge cleanly positioned at top 4.5% (zero face overlap!)
  let topBadge: {label: string; bg: string; border: string} | null = null;
  if (frame >= T.podcastIrfanCut && frame < T.podcastLaughCut) {
    topBadge = {label: '🎙️ İRFAN CAN KAHVECİ', bg: '#991b1b', border: '#ffffff'};
  } else if (frame >= T.irfanRekorFrame && frame < T.s2MascotKickFrame - 12) {
    topBadge = {label: '⚡ "HADİ LAN KIRACAKSIN REKORU!"', bg: '#1e3a8a', border: '#facc15'};
  } else if (frame >= S.s3AtleticoRovesata.start + 12 && frame < T.s3RovesataGoalFrame) {
    topBadge = {label: "★ UCL 89' • ATLETİCO 7 - 0 İRFAN CAN", bg: '#0f172a', border: '#38bdf8'};
  } else if (frame >= T.s3RovesataGoalFrame && frame < T.s3RovesataGoalFrame + 28) {
    topBadge = {label: '🔥 RÖVEŞATA! (ATLETİCO 7 - 1)', bg: '#b91c1c', border: '#fde047'};
  } else if (frame >= T.s3RovesataGoalFrame + 28 && frame < S.s4CoolWaveDribble.start) {
    topBadge = {label: '☕ 7-1 KAHVE SEVİNCİ', bg: '#1e3a8a', border: '#facc15'};
  } else if (frame >= T.s4CoolWaveFrame - 10 && frame < S.s5CoffeeFreeKick.start) {
    topBadge = {label: '👋 #17 BALLI BALLI POZU', bg: '#1e3a8a', border: '#facc15'};
  } else if (frame >= T.s5MascotKickFrame + 10 && frame < T.s5KeremTransformFrame) {
    topBadge = {label: '❌ BOŞ KALEYE KAÇIRDI!', bg: '#b91c1c', border: '#fde047'};
  } else if (frame >= T.s5KeremTransformFrame && frame < T.s5KolKolaFrame) {
    topBadge = {label: '⚡ #9 KEREM AKTÜRKOĞLU', bg: '#1e3a8a', border: '#facc15'};
  } else if (frame >= T.s5KolKolaFrame && frame < S.s6TripleHussWink.start) {
    topBadge = {label: '🤝 #9 KEREM & #17 İRFAN CAN', bg: '#1e3a8a', border: '#facc15'};
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#05080f'}}>
      {/* Background Music (muted during authentic podcast intro!) */}
      <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVolume} loop />

      {/* Authentic Extracted T8coYOM4qVE Podcast Intro Audio (plays once cleanly 0.0s–5.22s!) */}
      <Sequence from={T.podcastStart} durationInFrames={317}>
        <Audio src={staticFile('audio/irfan_can/podcast_intro.wav')} volume={1.0} />
      </Sequence>

      {/* Turkish Narrator & İrfan Can Voiceover Lines */}
      {IRFAN_CAN_LINES.filter((l) => l.id !== 'podcast_intro_a' && l.id !== 'podcast_intro_b').map(
        (line) => (
          <Sequence
            key={line.id}
            from={line.startFrame}
            durationInFrames={line.endFrame - line.startFrame + 8}
          >
            <Audio src={staticFile(line.file)} volume={1.0} />
          </Sequence>
        ),
      )}

      {/* Scene Transitions, Morning Alarm, Kicks, Röveşata, Coffee Sip & Goal SFX */}
      <Sequence from={S.s1TownIntro.start} durationInFrames={44}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.85} />
      </Sequence>
      <Sequence from={S.s1TownIntro.start + 18} durationInFrames={34}>
        <Audio src={staticFile('audio/irfan_can/sfx_alarm_ring.wav')} volume={0.58} />
      </Sequence>
      <Sequence from={T.s2MascotKickFrame} durationInFrames={30}>
        <Audio src={staticFile('audio/sergen_town/sfx_kick_thump.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={T.s2MascotKickFrame + 6} durationInFrames={35}>
        <Audio src={staticFile('audio/sergen_town/sfx_ball_whoosh.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={T.s2MascotGoalFrame} durationInFrames={70}>
        <Audio src={staticFile('audio/sergen_town/sfx_goal_cheer.wav')} volume={0.82} />
      </Sequence>
      <Sequence from={T.s3RovesataKickFrame} durationInFrames={30}>
        <Audio src={staticFile('audio/sergen_town/sfx_kick_thump.wav')} volume={0.98} />
      </Sequence>
      <Sequence from={T.s3RovesataKickFrame + 4} durationInFrames={36}>
        <Audio src={staticFile('audio/sergen_town/sfx_ball_whoosh.wav')} volume={0.92} />
      </Sequence>
      <Sequence from={T.s3RovesataGoalFrame} durationInFrames={80}>
        <Audio src={staticFile('audio/sergen_town/sfx_goal_cheer.wav')} volume={0.88} />
      </Sequence>
      <Sequence from={T.s3CoffeeSipFrame} durationInFrames={38}>
        <Audio src={staticFile('audio/irfan_can/sfx_coffee_sip.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={T.s4DribbleSpinFrame + 16} durationInFrames={32}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.s4CoolWaveFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.88} />
      </Sequence>
      <Sequence from={T.recordScratchFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.s5MascotKickFrame} durationInFrames={30}>
        <Audio src={staticFile('audio/sergen_town/sfx_kick_thump.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={T.s5MascotKickFrame + 16} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.s5KeremTransformFrame} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.95} />
      </Sequence>
      <Sequence from={T.s5KolKolaFrame} durationInFrames={70}>
        <Audio src={staticFile('audio/sergen_town/sfx_goal_cheer.wav')} volume={0.78} />
      </Sequence>
      <Sequence from={T.winkFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.88} />
      </Sequence>

      {/* Complete Uncut Triple HUSS! -> HUSS!! -> HUSS!!! Trilogy */}
      {T.hussHits.map((h, i) => (
        <React.Fragment key={i}>
          <Sequence from={h.frame} durationInFrames={h.duration}>
            <Audio src={staticFile(h.file)} volume={0.94} />
          </Sequence>
          {h.hasBoom && (
            <Sequence from={h.frame} durationInFrames={44}>
              <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.95} />
            </Sequence>
          )}
        </React.Fragment>
      ))}

      {/* Unified 3D Engine V14 Canvas */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{fov: 45, near: 0.03, far: 2500}}
      >
        <IrfanCanWorld3D frame={frame} />
      </ThreeCanvas>

      {/* Clean Top Context Badge (top 4.5%, strictly above all faces!) */}
      {topBadge && (
        <div
          style={{
            position: 'absolute',
            top: '4.5%',
            left: '5%',
            right: '5%',
            textAlign: 'center',
            pointerEvents: 'none',
            zIndex: 25,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              background: topBadge.bg,
              color: '#ffffff',
              fontFamily: '"Montserrat", "Arial Black", sans-serif',
              fontWeight: 900,
              fontSize: 34,
              padding: '12px 24px',
              borderRadius: 16,
              border: `4px solid ${topBadge.border}`,
              boxShadow: '0 12px 30px rgba(0,0,0,0.72)',
            }}
          >
            {topBadge.label}
          </div>
        </div>
      )}

      {/* Cinema Color & Impact VFX (strictly below zIndex: 999 HUSS popup!) */}
      <CinemaLookOverlayV13 />
      <ChromaticImpactOverlay
        impactFrames={[
          S.s1TownIntro.start,
          T.s2MascotGoalFrame,
          T.s3RovesataKickFrame,
          T.s3RovesataGoalFrame,
          T.s4CoolWaveFrame,
          T.s5MascotKickFrame,
          T.s5KeremTransformFrame,
          T.tripleHuss1Frame,
          T.tripleHuss2Frame,
          T.tripleHuss3Frame,
        ]}
      />
      <SigmaEditFlash
        beatFrames={[
          S.s1TownIntro.start,
          T.s3RovesataGoalFrame,
          T.s5KeremTransformFrame,
          T.tripleHuss1Frame,
          T.tripleHuss2Frame,
          T.tripleHuss3Frame,
        ]}
      />
      <AnimeImpactFrames impactFrame={T.tripleHuss3Frame} durationFrames={16} />
      {((frame >= T.s3RovesataKickFrame && frame < T.s3RovesataGoalFrame + 16) ||
        (frame >= T.s5MascotKickFrame && frame < T.s5KeremTransformFrame) ||
        (frame >= T.tripleHuss1Frame && frame < T.winkFrame - 18)) && (
        <MangaSpeedLines mode="radial" opacity={0.42} />
      )}

      {/* Angled Bold Yellow HUSS! / HUSS!! / HUSS!!! Popup (zIndex: 999, top 14% cleanly above face!) */}
      {activeHuss && (
        <div
          style={{
            position: 'absolute',
            top: '14%',
            left: 0,
            right: 0,
            textAlign: 'center',
            pointerEvents: 'none',
            zIndex: 999,
            transform: `scale(${0.62 + hussScale * 0.5}) rotate(${hussAngle}deg)`,
          }}
        >
          <span
            style={{
              fontFamily: '"Montserrat", "Arial Black", sans-serif',
              fontWeight: 900,
              fontSize: hussFontSize,
              color: '#FFE600',
              WebkitTextStroke: '10px #000000',
              textShadow: '0 14px 36px rgba(0,0,0,0.88)',
              letterSpacing: 4,
            }}
          >
            {activeHuss.label}
          </span>
        </div>
      )}

      {/* Boxless 1-2 Word Turkish Viral Captions */}
      <ViralCaptions lines={captionLines} maxWordsPerChunk={2} bottom="27%" locale="tr-TR" />

      {/* Final Wink Star Glint */}
      {frame >= T.winkFrame && frame < T.winkFrame + 26 && (
        <div
          style={{
            position: 'absolute',
            top: '40%',
            left: '57%',
            pointerEvents: 'none',
            zIndex: 30,
            fontSize: 82,
            color: '#FFE600',
            textShadow: '0 0 24px #fde047, 0 0 8px #ffffff',
            transform: `translate(-50%, -50%) scale(${Math.sin(((frame - T.winkFrame) / 26) * Math.PI) * 1.3}) rotate(${(frame - T.winkFrame) * 10}deg)`,
          }}
        >
          ✦
        </div>
      )}

      {/* Smooth Cinematic Black Fade-Out */}
      {blackFadeOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#000000',
            opacity: blackFadeOpacity,
            pointerEvents: 'none',
            zIndex: 1200,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
