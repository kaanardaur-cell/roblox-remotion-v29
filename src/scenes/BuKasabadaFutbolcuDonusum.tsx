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
  FUTBOLCU_DONUSUM_DURATION,
  FUTBOLCU_DONUSUM_LINES,
  FUTBOLCU_DONUSUM_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/futbolcu_donusum/vo_rms.json';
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
  SergenClone3D,
} from '../props/SergenTownProps3D';
import {
  BarisAlper3D,
  BurgerCrumbsVFX3D,
  FallingLeaf3D,
  FootballTransformVFX3D,
  GiantBurger3D,
  KeremAkturkoglu3D,
  Lukaku3D,
  OuterSpaceBallCutaway3D,
  Torreira3D,
  WindGustVFX3D,
} from '../props/FootballTransformProps3D';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions, type ViralCaptionLine} from '../vfx/ViralCaptionEngine';
import {SigmaEditFlash} from '../vfx/MemeEngineV11';
import {AnimeImpactFrames, MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const BU_KASABADA_FUTBOLCU_DONUSUM_DURATION = FUTBOLCU_DONUSUM_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = FUTBOLCU_DONUSUM_TIMELINE;
const S = FUTBOLCU_DONUSUM_TIMELINE.scenes;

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

function getNarratorRms(frame: number): number {
  for (const line of FUTBOLCU_DONUSUM_LINES) {
    if (frame >= line.startFrame && frame <= line.endFrame) {
      const arr = VO_RMS[line.id];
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
  count = 6,
  step = 2.0,
): [number, number, number][] {
  if (frame <= startFrame + 1) return [];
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

const S1_SHOOTER_RUNUP: PathWaypointV14[] = [
  {frame: 0, pos: [-2.1, -4.3], facingYaw: Math.PI - 0.35, easing: 'linear'},
  {frame: 22, pos: [-1.05, -5.85], facingYaw: Math.PI - 0.35, easing: 'smooth'},
];

const MASCOT_WALK_S1: PathWaypointV14[] = [
  {frame: T.mascotCutFrame, pos: [0, -1.8], facingYaw: 0, easing: 'linear'},
  {frame: T.benHaricZoomFrame, pos: [0, 5.2], facingYaw: 0, easing: 'smooth'},
  {frame: S.s1KeremHook.end, pos: [0, 5.5], facingYaw: 0, easing: 'smooth'},
];

const MASCOT_WALK_S5: PathWaypointV14[] = [
  {frame: S.s5MascotResist.start, pos: [0, -1.0], facingYaw: 0, easing: 'linear'},
  {frame: T.hussHits[0].frame - 6, pos: [0, 4.4], facingYaw: 0, easing: 'smooth'},
  {frame: S.s5MascotResist.end, pos: [0, 4.4], facingYaw: 0, easing: 'smooth'},
];

const MASCOT_RUNUP_S6: PathWaypointV14[] = [
  {frame: 1472, pos: [-1.1, 5.4], facingYaw: Math.PI, easing: 'smooth'},
  {frame: T.mascotKickFrame - 8, pos: [0.35, 3.05], facingYaw: Math.PI, easing: 'linear'},
  {frame: S.s6MascotToSergen.end, pos: [0.35, 3.05], facingYaw: Math.PI, easing: 'smooth'},
];

const FutbolcuDonusumWorld3D: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const narratorRms = getNarratorRms(frame);

  // Engine V14 trajectory collision check for Scene 1 & Scene 5 street walks
  const s1Col = useMemo(
    () =>
      resolveTrajectoryCollisions(
        (f) => {
          const m = evalCharacterPath(MASCOT_WALK_S1, f, fps, 5.5);
          return [
            {id: 'mascot', pos: [m.x, m.z], radius: 0.95, mass: 1.5},
            {id: 'kerem_bg', pos: [-3.4, 1.0], radius: 0.9, mass: 1.0},
            {id: 'baris_bg', pos: [3.4, 0.5], radius: 0.9, mass: 1.0},
          ];
        },
        SUBURBAN_TOWN_V14_OBSTACLES,
        T.mascotCutFrame,
        Math.min(S.s1KeremHook.end, Math.max(T.mascotCutFrame, frame)),
        2,
      ),
    [frame, fps],
  );

  // Determine sky & lighting mood (bright golden day -> epic golden sunset for Sergen twist & Triple-HUSS!)
  const isTwistSunset = frame >= S.s6MascotToSergen.start;
  const skyMood: ArtisticSkyMoodV13 = isTwistSunset ? 'dreamySunset' : 'goldenDay';
  const lightingPreset: CinemaLightingPresetV13 = isTwistSunset ? 'dreamySunset' : 'goldenDay';

  // Scene 1A Shooter run-up position
  const s1ShootLoc = evalCharacterPath(S1_SHOOTER_RUNUP, frame, fps, 4.6);

  // Scene 1 Mascot position
  const s1Loc = evalCharacterPath(MASCOT_WALK_S1, frame, fps, 5.5);
  const s1MascotX = s1Col.byId.mascot ? s1Col.byId.mascot.x : s1Loc.x;
  const s1MascotZ = s1Col.byId.mascot ? s1Col.byId.mascot.z : s1Loc.z;

  // Scene 5 Mascot position
  const s5Loc = evalCharacterPath(MASCOT_WALK_S5, frame, fps, 5.2);

  // Scene 6 Mascot run-up position
  const s6RunLoc = evalCharacterPath(MASCOT_RUNUP_S6, frame, fps, 4.5);

  // Ball physics across scenes
  const evalS1MissBall = (f: number): [number, number, number] => {
    if (f < T.keremMissFrame) return [-0.25, 0.45, -6.35];
    const p = clamp01((f - T.keremMissFrame) / 34);
    // Comically slices HIGH & WIDE RIGHT completely outside the empty goal!
    return [lerp(-0.25, 6.8, p), lerp(0.45, 5.4, Math.sin(p * Math.PI * 0.68)), lerp(-6.35, -12.6, p)];
  };

  const evalS3SpaceBall = (f: number): [number, number, number] => {
    if (f < T.barisKickFrame) return [0.0, 0.45, 1.3];
    const p = clamp01((f - T.barisKickFrame) / 56);
    // Rockets straight UP into outer space!
    return [lerp(0.0, 2.2, p), lerp(0.45, 42.0, p * p * 0.4 + p * 0.6), lerp(1.3, -12.0, p)];
  };

  const evalS6FreeKickBall = (f: number): [number, number, number] => {
    if (f < T.mascotKickFrame) return [0, 0.45, 1.4];
    const fa = f - T.mascotKickFrame;
    if (fa < 22) {
      const p = fa / 22;
      return [lerp(0, 2.0, p), lerp(0.45, 25.0, p * p * 0.45 + p * 0.55), lerp(1.4, -3.5, p)];
    }
    if (fa < 44) return [2.2, 32, -5.2];
    const p = clamp01((fa - 44) / 20);
    return [lerp(2.4, 3.3, p), lerp(18.5, 3.85, p), lerp(-6.4, -10.3, p)];
  };

  // Scene 3 outer-space ball cutaway window & Scene 4 bite/inflate frames
  const spaceCutawayStart = 654;
  const isSpaceCutaway = frame >= spaceCutawayStart && frame < T.barisTransformFrame;
  const mahmutBiteFrame = 860;
  const mahmutInflateStart = 890;

  // Precision Camera Coordinates (every single shot mathematically framed — zero clipping, zero back-of-head!)
  let camPos: [number, number, number] = [0, 3.2, 12];
  let camLook: [number, number, number] = [0, 2.5, 0];
  let camFov = 45;
  let camShake = 0;

  if (frame < T.keremTransformFrame) {
    // Scene 1A: Cinematic RIGHT-3/4 wide stadium hook — FULL shooter body, unobstructed ball & kicking leg, full BOŞ KALE!
    const p = easeOutCubic(frame / T.keremTransformFrame);
    camPos = [lerp(6.4, 5.2, p), lerp(5.0, 4.6, p), lerp(6.8, 5.2, p)];
    camLook = [lerp(-0.6, 0.85, p), 2.2, -8.8];
    camFov = 58;
    camShake = frame >= T.keremMissFrame && frame < T.keremMissFrame + 12 ? 0.16 : 0;
  } else if (frame < T.mascotCutFrame) {
    // Scene 1B: Punchy front hero shot of shocked #9 Kerem Aktürkoğlu with unobstructed BOŞ KALE! behind him!
    const p = easeOutCubic((frame - T.keremTransformFrame) / 16);
    camPos = [-1.05, 3.1, lerp(3.0, 2.1, p)];
    camLook = [-1.05, 2.65, -5.85];
    camFov = lerp(45, 41, p);
    camShake = frame < T.keremTransformFrame + 14 ? 0.18 : 0;
  } else if (frame < T.benHaricZoomFrame) {
    // Scene 1C: Mascot walking calmly toward camera while footballers surround the street
    camPos = [0, 3.2, s1MascotZ + 10.6];
    camLook = [0, 2.5, s1MascotZ];
    camFov = 46;
  } else if (frame < S.s2TorreiraDive.start) {
    // Scene 1D: "Ben hariç." comfortable face zoom with generous headroom
    const p = easeOutCubic((frame - T.benHaricZoomFrame) / 14);
    camPos = [0, lerp(3.3, 3.55, p), s1MascotZ + lerp(8.0, 6.0, p)];
    camLook = [0, 3.45, s1MascotZ];
    camFov = lerp(42, 34, p);
  } else if (frame < T.torreiraTransformFrame) {
    // Scene 2A: 3/4 tracking shot clearly showing visible wind gust hitting Berk's shoulder -> flying dive -> floor writhe!
    const p = clamp01((frame - S.s2TorreiraDive.start) / (T.torreiraTransformFrame - S.s2TorreiraDive.start));
    camPos = [lerp(-2.2, -2.5, p), lerp(2.9, 2.35, p), lerp(11.8, 10.4, p)];
    camLook = [lerp(-0.45, 0.9, p), lerp(2.35, 1.2, p), 2.2];
    camFov = 48;
    camShake = frame >= T.torreiraDiveFrame + 14 && frame < T.torreiraDiveFrame + 28 ? 0.2 : 0;
  } else if (frame < S.s3BarisSpaceKick.start) {
    // Scene 2B: Track clean-shaven #34 Torreira dead-center on the asphalt during floor transform -> glide up as he stands!
    const pFloor = easeOutCubic(clamp01((frame - T.torreiraTransformFrame) / 22));
    const pStand = easeOutCubic(clamp01((frame - (T.torreiraTransformFrame + 44)) / 18));
    camPos = [
      lerp(lerp(0.1, 1.15, pFloor), 0.65, pStand),
      lerp(2.55, 2.8, pStand),
      lerp(10.6, 9.9, pStand),
    ];
    camLook = [
      lerp(1.42, 0.8, pStand),
      lerp(0.95, 2.25, pStand),
      lerp(1.4, 2.2, pStand),
    ];
    camFov = lerp(45, 43, pStand);
    camShake = frame < T.torreiraTransformFrame + 12 ? 0.14 : 0;
  } else if (frame < spaceCutawayStart) {
    // Scene 3A: Wide 3/4 kick view centering Cem + rocket ball shooting skyward!
    const p = easeOutCubic((frame - S.s3BarisSpaceKick.start) / Math.max(1, spaceCutawayStart - S.s3BarisSpaceKick.start));
    camPos = [lerp(-4.8, -3.8, p), lerp(3.9, 4.6, p), lerp(12.6, 11.6, p)];
    camLook = [lerp(0.3, 0.7, p), lerp(2.5, 4.4, p), lerp(0.4, -3.2, p)];
    camFov = 50;
  } else if (frame < T.barisTransformFrame) {
    // Scene 3A-Space: Brief outer-space cutaway watching the soccer ball rocket past Earth & Saturn!
    const spaceP = clamp01((frame - spaceCutawayStart) / (T.barisTransformFrame - spaceCutawayStart));
    camPos = [0, 140.2, 13.5];
    camLook = [lerp(-1.2, 1.4, spaceP), 140 + lerp(-0.6, 0.8, spaceP), -2.2];
    camFov = 50;
  } else if (frame < S.s4LukakuBurger.start) {
    // Scene 3B: Spacious hero shot of blond athletic #53 Barış Alper Yılmaz flexing (zero head crop!)
    const p = easeOutCubic((frame - T.barisTransformFrame) / 16);
    camPos = [0.3, 3.2, lerp(12.0, 11.0, p)];
    camLook = [0.3, 2.75, 2.8];
    camFov = lerp(45, 42, p);
    camShake = frame < T.barisTransformFrame + 12 ? 0.14 : 0;
  } else if (frame < T.lukakuTransformFrame) {
    // Scene 4A: Medium-wide shot of Bakkal Mahmut eating giant burger & inflating!
    const p = clamp01((frame - S.s4LukakuBurger.start) / (T.lukakuTransformFrame - S.s4LukakuBurger.start));
    camPos = [0, 3.15, lerp(11.8, 11.2, p)];
    camLook = [0, 2.6, 2.6];
    camFov = 45;
  } else if (frame < S.s5MascotResist.start) {
    // Scene 4B: Spacious low-angle hero shot of massive #11 Lukaku (full shoulders & head cleanly framed!)
    const p = easeOutCubic((frame - T.lukakuTransformFrame) / 18);
    camPos = [0, lerp(2.9, 3.15, p), lerp(13.0, 12.0, p)];
    camLook = [0, 2.95, 2.6];
    camFov = lerp(47, 44, p);
    camShake = frame < T.lukakuTransformFrame + 22 ? 0.22 : 0;
  } else if (frame < T.hussHits[0].frame) {
    // Scene 5A: Mascot walking calmly while all 4 footballers go wild behind him
    camPos = [0, 3.3, s5Loc.z + 10.8];
    camLook = [0, 2.6, s5Loc.z];
    camFov = 46;
  } else if (frame < S.s6MascotToSergen.start) {
    // Scene 5B: HUSS! #1 comfortable front hero zoom on Mascot
    const p = easeOutCubic((frame - T.hussHits[0].frame) / 12);
    camPos = [0, 3.3, s5Loc.z + lerp(8.8, 7.8, p)];
    camLook = [0, 3.05, s5Loc.z];
    camFov = lerp(42, 38, p);
    camShake = frame < T.hussHits[0].frame + 12 ? 0.14 : 0;
  } else if (frame < 1472) {
    // Scene 6A: Record scratch + Mascot thinking "just once..."
    const p = easeOutCubic((frame - S.s6MascotToSergen.start) / 28);
    camPos = [0.2, 3.3, lerp(10.2, 9.2, p)];
    camLook = [0.2, 3.0, 3.2];
    camFov = lerp(41, 38, p);
  } else if (frame < 1572) {
    // Scene 6B: Wide high 3/4 view of Mascot curling left-footed free kick over wall!
    const p = easeOutCubic((frame - 1472) / 60);
    camPos = [lerp(-6.8, -5.6, p), lerp(4.6, 5.2, p), lerp(11.4, 10.2, p)];
    camLook = [lerp(0.3, 1.1, p), lerp(2.5, 4.0, p), lerp(-2.5, -5.8, p)];
    camFov = 50;
  } else if (frame < T.sergenTransformFrame - 12) {
    // Scene 6C: Unobstructed angle IN FRONT of wall (z = -5.5) showing ball rocket into top-right 90!
    const p = easeOutCubic((frame - 1572) / 28);
    camPos = [lerp(-2.4, -1.6, p), 3.5, -5.5];
    camLook = [lerp(1.4, 2.1, p), 3.2, -10.3];
    camFov = 51;
    camShake = frame >= T.mascotGoalFrame && frame < T.mascotGoalFrame + 14 ? 0.22 : 0;
  } else if (frame < S.s7TripleHussWink.start) {
    // Scene 6D: EPIC TRANSFORMATION INTO #10 SERGEN YALÇIN while all 4 footballers applaud!
    const p = easeOutCubic((frame - T.sergenTransformFrame) / 24);
    camPos = [0, 3.3, lerp(12.8, 11.8, p)];
    camLook = [0, 2.75, 1.4];
    camFov = 47;
    camShake = frame >= T.sergenTransformFrame && frame < T.sergenTransformFrame + 16 ? 0.2 : 0;
  } else if (frame < T.tripleHuss2Frame) {
    // Scene 7 Beat 1 ("HUSS!" as Sergen Yalçın — spacious headroom!)
    const p = easeOutCubic((frame - T.tripleHuss1Frame) / 14);
    camPos = [lerp(-1.4, -0.9, p), lerp(2.9, 3.1, p), lerp(11.4, 10.4, p)];
    camLook = [0, 3.1, 3.1];
    camFov = lerp(43, 40, p);
    camShake = frame < T.tripleHuss1Frame + 10 ? 0.14 : 0;
  } else if (frame < T.tripleHuss3Frame) {
    // Scene 7 Beat 2 ("HUSS!!" as Sergen Yalçın!)
    const p = easeOutCubic((frame - T.tripleHuss2Frame) / 14);
    camPos = [lerp(1.3, 0.8, p), lerp(3.0, 3.15, p), lerp(10.8, 9.8, p)];
    camLook = [0, 3.15, 3.1];
    camFov = lerp(41, 38, p);
    camShake = frame < T.tripleHuss2Frame + 10 ? 0.16 : 0;
  } else if (frame < T.winkFrame - 18) {
    // Scene 7 Beat 3 ("HUSS!!!" climax + confetti!)
    const p = easeOutCubic((frame - T.tripleHuss3Frame) / 14);
    camPos = [0, 3.25, lerp(10.2, 9.2, p)];
    camLook = [0, 3.2, 3.1];
    camFov = lerp(40, 37, p);
    camShake = frame < T.tripleHuss3Frame + 14 ? 0.2 : 0;
  } else {
    // Final Deadpan Wink as #10 Sergen Yalçın!
    camPos = [0, 3.55, 8.6];
    camLook = [0, 3.45, 3.1];
    camFov = 34;
  }

  // Lukaku inflation scale AFTER Bakkal Mahmut bites the burger!
  const mahmutScale =
    frame >= mahmutInflateStart && frame < T.lukakuTransformFrame
      ? 1 + easeOutCubic((frame - mahmutInflateStart) / (T.lukakuTransformFrame - mahmutInflateStart)) * 0.36
      : 1.0;

  // Scene 6 goalkeeper dive & net ripple
  const s6KeeperDive =
    frame >= T.mascotGoalFrame - 18 && frame < S.s7TripleHussWink.start
      ? clamp01((frame - (T.mascotGoalFrame - 18)) / 20)
      : 0;
  const s6NetRipple =
    frame >= T.mascotGoalFrame && frame < S.s7TripleHussWink.start
      ? clamp01((frame - T.mascotGoalFrame) / 30)
      : 0;

  const s1Shock =
    frame >= T.keremMissFrame && frame < T.keremTransformFrame
      ? clamp01((frame - T.keremMissFrame) / 18)
      : 0;
  const s3Shock =
    frame >= T.barisKickFrame && frame < S.s4LukakuBurger.start
      ? clamp01((frame - T.barisKickFrame) / 18)
      : 0;
  const s6Shock =
    frame >= T.mascotKickFrame && frame < S.s7TripleHussWink.start
      ? clamp01((frame - T.mascotKickFrame) / 18)
      : 0;

  return (
    <>
      {!isSpaceCutaway && (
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
              frame < T.mascotCutFrame ||
              (frame >= S.s3BarisSpaceKick.start && frame < S.s4LukakuBurger.start)
            }
          />
        </>
      )}
      {isSpaceCutaway && (
        <OuterSpaceBallCutaway3D
          origin={[0, 140, 0]}
          progress={clamp01((frame - spaceCutawayStart) / (T.barisTransformFrame - spaceCutawayStart))}
          frame={frame}
        />
      )}
      <PrecisionCameraRig
        position={camPos}
        lookAt={camLook}
        fov={camFov}
        shakeAmount={camShake}
        frame={frame}
      />

      {/* ==================== SCENE 1: EMPTY GOAL MISS -> KEREM AKTÜRKOĞLU + MASCOT ==================== */}
      {frame < S.s2TorreiraDive.start && (
        <>
          <FootballGoal3D
            position={[0, 0, -10.4]}
            bannerTitle="MAHALLE ARENA"
            bannerSubtitle="BOŞ KALE!"
            bannerBg="#1e3a8a"
            bannerBorder="#facc15"
          />
          {frame < T.mascotCutFrame && (
            <>
              {/* Glowing Penalty Spot + Pulsing Golden Empty-Goal Target Ring (instant visual hook in Frame 1!) */}
              {frame < T.keremTransformFrame && (
                <>
                  <mesh position={[-0.25, 0.03, -6.35]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.25, 0.58, 24]} />
                    <meshBasicMaterial color="#fde047" transparent opacity={0.85} />
                  </mesh>
                  <group position={[0, 2.05, -10.05]}>
                    <mesh scale={1 + Math.sin(frame * 0.28) * 0.1}>
                      <ringGeometry args={[0.85, 1.12, 32]} />
                      <meshBasicMaterial
                        color="#facc15"
                        transparent
                        opacity={0.78}
                        side={THREE.DoubleSide}
                      />
                    </mesh>
                    <mesh scale={0.55 + Math.sin(frame * 0.28 + 1) * 0.08}>
                      <ringGeometry args={[0.52, 0.72, 28]} />
                      <meshBasicMaterial
                        color="#ef4444"
                        transparent
                        opacity={0.85}
                        side={THREE.DoubleSide}
                      />
                    </mesh>
                  </group>
                </>
              )}
              <CurvingSoccerBall3D
                position={evalS1MissBall(frame)}
                spin={frame >= T.keremMissFrame ? (frame - T.keremMissFrame) * 1.35 : 0}
                glowColor={frame >= T.keremMissFrame ? '#ef4444' : '#facc15'}
                trailPositions={sampleBallTrail(evalS1MissBall, frame, T.keremMissFrame, 7, 1.9)}
              />
              <KickShockwave3D position={[-0.25, 0, -6.35]} progress={s1Shock} color="#facc15" />
              {frame < T.keremTransformFrame ? (
                frame < T.keremMissFrame - 10 ? (
                  <>
                    <ModernRobloxCharacter
                      position={[s1ShootLoc.x, 0, s1ShootLoc.z]}
                      rotation={[0, Math.PI - 0.32, 0]}
                      pose={s1ShootLoc.autoPose}
                      mood="smug"
                      outfitPreset="streetHoodie"
                      headwear="cap"
                      primaryColor="#475569"
                      secondaryColor="#1e293b"
                      skinColor="#f1c7a5"
                      autoGaitDistance={s1ShootLoc.distanceTraveled}
                      autoGaitSpeed={s1ShootLoc.speed}
                    />
                    <FootstepDustVFX3D
                      position={[s1ShootLoc.x, 0, s1ShootLoc.z]}
                      facingYaw={Math.PI - 0.32}
                      speed={s1ShootLoc.speed}
                      frame={frame}
                    />
                  </>
                ) : (
                  <Sequence from={T.keremMissFrame - 10} layout="none">
                    <ModernRobloxCharacter
                      position={[-1.05, 0, -5.85]}
                      rotation={[0, Math.PI - 0.35, 0]}
                      pose="leftFootFreeKick"
                      mood={frame >= T.keremMissFrame ? 'shocked' : 'angry'}
                      outfitPreset="streetHoodie"
                      headwear="cap"
                      primaryColor="#475569"
                      secondaryColor="#1e293b"
                      skinColor="#f1c7a5"
                    />
                  </Sequence>
                )
              ) : (
                <KeremAkturkoglu3D
                  position={[-1.05, 0, -5.85]}
                  rotationY={0}
                  pose="shocked"
                  faceMood="shocked"
                />
              )}
              <GroundedShadow
                position={[
                  frame < T.keremMissFrame - 10 ? s1ShootLoc.x : -1.05,
                  0.02,
                  frame < T.keremMissFrame - 10 ? s1ShootLoc.z : -5.85,
                ]}
                radius={0.95}
              />
              <FootballTransformVFX3D
                position={[-1.05, 0, -5.85]}
                elapsedFrames={frame - T.keremTransformFrame}
                colorA="#1e3a8a"
                colorB="#facc15"
              />
              {frame >= T.keremTransformFrame && frame < T.mascotCutFrame && (
                <GoalConfettiVFX3D
                  origin={[-1.05, 3.4, -5.35]}
                  elapsedFrames={frame - T.keremTransformFrame}
                />
              )}
            </>
          )}

          {frame >= T.mascotCutFrame && (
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
              {/* Background already-transformed footballers establishing the town premise */}
              <KeremAkturkoglu3D position={[-3.4, 0, 1.0]} rotationY={0.45} pose="shocked" faceMood="shocked" />
              <BarisAlper3D position={[3.4, 0, 0.5]} rotationY={-0.45} pose="hussFlexShowoff" faceMood="smug" />
              <Torreira3D position={[-2.9, 0, -4.2]} rotationY={0.25} pose="point" faceMood="angry" />
              <Lukaku3D position={[3.2, 0, -4.6]} rotationY={-0.3} pose="smugFold" faceMood="smug" />
              <PigeonNo103D position={[2.2, 0, 3.8]} rotationY={-0.4} frame={frame} />
            </>
          )}
        </>
      )}

      {/* ==================== SCENE 2: FALLING LEAF -> REAL FLOOR DIVE & WRITHE -> CLEAN-SHAVEN TORREIRA (#34) ==================== */}
      {frame >= S.s2TorreiraDive.start && frame < S.s3BarisSpaceKick.start && (() => {
        const fDive = frame - T.torreiraDiveFrame;
        // Phase 1 (0..16): launches dramatically into air -> rotates horizontal!
        // Phase 2 (16..68): crashes flat onto asphalt (y=0.58, rotX=-Math.PI/2) & slides/writhes!
        // Phase 3 (torreiraTransform..+48): transforms ON THE FLOOR as #34 Torreira pleading for a foul -> jumps up!
        const jumpP = clamp01(fDive / 16);
        const slideP = clamp01((fDive - 16) / 48);
        const standUpP = clamp01((frame - (T.torreiraTransformFrame + 44)) / 18);

        let bodyX = 0;
        let bodyY = 0;
        let bodyRotX = 0;
        let bodyRotZ = 0;
        if (fDive >= 0 && frame < T.torreiraTransformFrame + 44) {
          if (fDive < 16) {
            bodyX = lerp(0, 0.75, jumpP);
            bodyY = Math.sin(jumpP * Math.PI) * 1.45 + jumpP * 0.58;
            bodyRotX = lerp(0, -Math.PI / 2, easeOutCubic(jumpP));
            bodyRotZ = lerp(0, -0.35, jumpP);
          } else {
            bodyX = lerp(0.75, 1.45, easeOutCubic(slideP));
            bodyY = 0.58;
            bodyRotX = -Math.PI / 2;
            bodyRotZ = -0.35 + Math.sin(fDive * 0.35) * 0.28;
          }
        } else if (frame >= T.torreiraTransformFrame + 44) {
          bodyX = lerp(1.45, 0.8, easeOutCubic(standUpP));
          bodyY = lerp(0.58, 0, easeOutCubic(standUpP));
          bodyRotX = lerp(-Math.PI / 2, 0, easeOutCubic(standUpP));
          bodyRotZ = lerp(-0.2, 0, easeOutCubic(standUpP));
        }

        return (
          <>
            {frame < T.torreiraDiveFrame + 16 && (
              <>
                <WindGustVFX3D
                  targetPosition={[0.15, 2.95, 2.25]}
                  progress={clamp01((frame - 324) / 52)}
                  frame={frame}
                />
                <FallingLeaf3D
                  position={[
                    lerp(-3.2, 0.35, clamp01((frame - 324) / 48)),
                    lerp(4.4, 2.95, clamp01((frame - 324) / 48)),
                    2.35,
                  ]}
                  frame={frame}
                />
              </>
            )}
            <group position={[bodyX, bodyY, 2.2]} rotation={[bodyRotX, 0, bodyRotZ]}>
              {frame < T.torreiraTransformFrame ? (
                <ModernRobloxCharacter
                  position={[0, 0, 0]}
                  rotation={[0, 0.15, 0]}
                  pose={fDive < 0 ? 'idle' : 'floorWrithingDive'}
                  mood={fDive < 0 ? 'chill' : 'shocked'}
                  outfitPreset="cozyCardigan"
                  headwear="shortQuiff"
                  primaryColor="#475569"
                  secondaryColor="#1e293b"
                  skinColor="#e2b48d"
                />
              ) : (
                <Torreira3D
                  position={[0, 0, 0]}
                  rotationY={0.12}
                  pose={frame < T.torreiraTransformFrame + 44 ? 'floorWrithingDive' : 'point'}
                  faceMood="angry"
                />
              )}
            </group>
            <GroundedShadow position={[bodyX, 0.02, 2.2]} radius={fDive >= 14 && standUpP < 0.5 ? 1.5 : 0.9} />
            <FootstepDustVFX3D
              position={[bodyX, 0, 2.2]}
              facingYaw={Math.PI / 2}
              speed={fDive >= 14 && fDive < 56 ? 6.5 : 0}
              frame={frame}
            />
            <FootballTransformVFX3D
              position={[bodyX, 0, 2.2]}
              elapsedFrames={frame - T.torreiraTransformFrame}
              colorA="#dc2626"
              colorB="#facc15"
            />
          </>
        );
      })()}

      {/* ==================== SCENE 3: BLASTS BALL TO SPACE -> SPACE CUTAWAY -> BARIŞ ALPER YILMAZ (#53) ==================== */}
      {frame >= S.s3BarisSpaceKick.start && frame < S.s4LukakuBurger.start && !isSpaceCutaway && (
        <>
          <FootballGoal3D
            position={[0, 0, -10.4]}
            bannerTitle="MAHALLE ARENA"
            bannerSubtitle="HEDEF KALE"
            bannerBg="#991b1b"
            bannerBorder="#facc15"
          />
          <CurvingSoccerBall3D
            position={evalS3SpaceBall(frame)}
            spin={frame >= T.barisKickFrame ? (frame - T.barisKickFrame) * 1.5 : 0}
            glowColor="#f97316"
            trailPositions={sampleBallTrail(evalS3SpaceBall, frame, T.barisKickFrame, 7, 1.8)}
          />
          <KickShockwave3D position={[0, 0, 1.3]} progress={s3Shock} color="#f97316" />

          {frame < T.barisTransformFrame ? (
            frame < T.barisKickFrame - 8 ? (
              <ModernRobloxCharacter
                position={[0.3, 0, 2.8]}
                rotation={[0, Math.PI, 0]}
                pose="idle"
                mood="smug"
                outfitPreset="varsityJacket"
                headwear="messyModern"
                hairColor="#d4a359"
                primaryColor="#334155"
                secondaryColor="#1e293b"
                skinColor="#f2caa4"
              />
            ) : (
              <Sequence from={T.barisKickFrame - 8} layout="none">
                <ModernRobloxCharacter
                  position={[0.3, 0, 2.8]}
                  rotation={[0, Math.PI, 0]}
                  pose="leftFootFreeKick"
                  mood="angry"
                  outfitPreset="varsityJacket"
                  headwear="messyModern"
                  hairColor="#d4a359"
                  primaryColor="#334155"
                  secondaryColor="#1e293b"
                  skinColor="#f2caa4"
                />
              </Sequence>
            )
          ) : (
            <BarisAlper3D
              position={[0.3, 0, 2.8]}
              rotationY={0}
              pose="hussFlexShowoff"
              faceMood="smug"
            />
          )}
          <GroundedShadow position={[0.3, 0.02, 2.8]} radius={0.95} />
          <FootballTransformVFX3D
            position={[0.3, 0, 2.8]}
            elapsedFrames={frame - T.barisTransformFrame}
            colorA="#dc2626"
            colorB="#facc15"
          />
        </>
      )}

      {/* ==================== SCENE 4: BURGER BITE -> CRUMBS -> INFLATE -> LUKAKU (#11 FENERBAHÇE) ==================== */}
      {frame >= S.s4LukakuBurger.start && frame < S.s5MascotResist.start && (
        <>
          {frame < T.lukakuTransformFrame ? (
            <group position={[0, 0, 2.6]} scale={[mahmutScale, 1 + (mahmutScale - 1) * 0.4, mahmutScale]}>
              <ModernRobloxCharacter
                position={[0, 0, 0]}
                rotation={[0, 0, 0]}
                pose={
                  frame < mahmutBiteFrame
                    ? 'burritoBite'
                    : frame < mahmutInflateStart
                      ? 'eatBite'
                      : 'shocked'
                }
                mood={frame >= mahmutInflateStart ? 'shocked' : 'happy'}
                mouthOpen={
                  frame >= mahmutBiteFrame && frame < mahmutInflateStart
                    ? Math.max(0, Math.sin((frame - mahmutBiteFrame) * 0.52)) * 0.9
                    : 0
                }
                outfitPreset="casualTee"
                headwear="shortQuiff"
                hairColor="#09090b"
                primaryColor="#475569"
                secondaryColor="#1e293b"
                skinColor="#6b442a"
                rightHandGrip="uprightCup"
                boneProps={{
                  rightHand: <GiantBurger3D scale={0.95} bitten={frame >= mahmutBiteFrame} />,
                }}
              />
            </group>
          ) : (
            <Lukaku3D
              position={[0, 0, 2.6]}
              rotationY={0}
              pose="smugFold"
              faceMood="smug"
            />
          )}
          <BurgerCrumbsVFX3D
            position={[0.1, 3.05, 3.1]}
            elapsedFrames={frame - mahmutBiteFrame}
          />
          <GroundedShadow position={[0, 0.02, 2.6]} radius={frame >= T.lukakuTransformFrame ? 1.25 : 0.95} />
          <FootballTransformVFX3D
            position={[0, 0, 2.6]}
            elapsedFrames={frame - T.lukakuTransformFrame}
            colorA="#1e3a8a"
            colorB="#facc15"
          />
        </>
      )}

      {/* ==================== SCENE 5: MASCOT RESISTS + ALL 4 FOOTBALLERS + HUSS! #1 ==================== */}
      {frame >= S.s5MascotResist.start && frame < S.s6MascotToSergen.start && (
        <>
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, 0, s5Loc.z]}
            rotation={[0, 0, 0]}
            pose={
              frame < T.hussHits[0].frame
                ? s5Loc.autoPose
                : frame < T.hussHits[0].frame + 14
                  ? 'flexDoubleBicep'
                  : frame < T.hussHits[0].frame + 28
                    ? 'hussFlexShowoff'
                    : 'chestPound'
            }
            mood={frame >= T.hussHits[0].frame ? 'smug' : 'chill'}
            mouthOpen={narratorRms}
            autoGaitDistance={s5Loc.distanceTraveled}
            autoGaitSpeed={frame >= T.hussHits[0].frame ? 0 : s5Loc.speed}
          />
          <GroundedShadow position={[0, 0.02, s5Loc.z]} radius={0.95} />
          <FootstepDustVFX3D
            position={[0, 0, s5Loc.z]}
            facingYaw={0}
            speed={frame >= T.hussHits[0].frame ? 0 : s5Loc.speed}
            frame={frame}
          />
          <KeremAkturkoglu3D position={[-3.6, 0, 0.8]} rotationY={0.4} pose="shocked" faceMood="shocked" />
          <Torreira3D position={[-2.2, 0, -2.2]} rotationY={0.2} pose="point" faceMood="angry" />
          <BarisAlper3D position={[2.3, 0, -2.0]} rotationY={-0.25} pose="hussFlexShowoff" faceMood="smug" />
          <Lukaku3D position={[3.7, 0, 0.9]} rotationY={-0.4} pose="crowdCheer" faceMood="smug" />
        </>
      )}

      {/* ==================== SCENE 6 & 7: MASCOT FREE KICK -> SERGEN YALÇIN (#10) + TRIPLE HUSS! ==================== */}
      {frame >= S.s6MascotToSergen.start && (
        <>
          <FootballGoal3D
            position={[0, 0, -10.4]}
            bannerTitle="DENİZLİ STADI"
            bannerSubtitle="DOKSANA!"
            bannerBg="#0f172a"
            bannerBorder="#fde047"
            netRipple={s6NetRipple}
          />
          {frame < S.s7TripleHussWink.start && (
            <Goalkeeper3D position={[0.4, 0, -9.9]} diveProgress={s6KeeperDive} diveDir={1} />
          )}

          {/* 4-Man Jumping Wall during Mascot's Free Kick */}
          {frame >= S.s6MascotToSergen.start && frame < T.sergenTransformFrame - 12 && (
            frame >= T.mascotKickFrame + 4 && frame < T.mascotGoalFrame ? (
              <Sequence from={T.mascotKickFrame + 4} layout="none">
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
                  pose={frame >= T.mascotGoalFrame ? 'shocked' : 'idle'}
                  mood={frame >= T.mascotGoalFrame ? 'shocked' : 'chill'}
                />
              ))
            )
          )}

          {/* Soccer Ball during Free Kick */}
          {frame < T.sergenTransformFrame && (
            <CurvingSoccerBall3D
              position={evalS6FreeKickBall(frame)}
              spin={frame >= T.mascotKickFrame ? (frame - T.mascotKickFrame) * 1.2 : 0}
              glowColor="#fde047"
              trailPositions={sampleBallTrail(evalS6FreeKickBall, frame, T.mascotKickFrame, 6, 2.0)}
            />
          )}
          <KickShockwave3D position={[0, 0, 1.4]} progress={s6Shock} color="#fde047" />

          {/* Protagonist: Mascot before transformation -> #10 SERGEN YALÇIN after top-corner goal! */}
          {frame < T.sergenTransformFrame ? (
            frame < 1472 ? (
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                position={[0.2, 0, 3.2]}
                rotation={[0, 0, 0]}
                pose="smugFold"
                mood="smug"
                mouthOpen={narratorRms}
              />
            ) : frame < T.mascotKickFrame - 8 ? (
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                position={[s6RunLoc.x, 0, s6RunLoc.z]}
                rotation={[0, s6RunLoc.facingYaw, 0]}
                pose={s6RunLoc.autoPose}
                mood="smug"
                autoGaitDistance={s6RunLoc.distanceTraveled}
                autoGaitSpeed={s6RunLoc.speed}
              />
            ) : (
              <Sequence from={T.mascotKickFrame - 8} layout="none">
                <ModernRobloxCharacter
                  {...CHANNEL_MASCOT_PROPS}
                  position={[0.35, 0, 3.05]}
                  rotation={[0, Math.PI, 0]}
                  pose="leftFootFreeKick"
                  mood="smug"
                />
              </Sequence>
            )
          ) : (
            <SergenClone3D
              position={[0, 0, 3.1]}
              rotationY={0}
              pose={
                frame < S.s7TripleHussWink.start
                  ? 'smugFold'
                  : frame < T.tripleHuss2Frame
                    ? 'flexDoubleBicep'
                    : frame < T.tripleHuss3Frame
                      ? 'hussFlexShowoff'
                      : frame < T.winkFrame - 18
                        ? 'chestPound'
                        : 'winkIdle'
              }
              faceMood={frame >= T.winkFrame - 18 ? 'chill' : 'smug'}
              speakingRms={frame < S.s7TripleHussWink.start ? narratorRms : 0}
            />
          )}
          <GroundedShadow position={[0, 0.02, 3.1]} radius={0.95} />

          {/* Dramatic Black-White-Gold Transformation Burst into #10 SERGEN YALÇIN! */}
          <FootballTransformVFX3D
            position={[0, 0, 3.1]}
            elapsedFrames={frame - T.sergenTransformFrame}
            colorA="#f8fafc"
            colorB="#fde047"
          />

          {/* Confetti on Top-Corner Goal, Sergen Transformation, and Triple-HUSS #3! */}
          {frame >= T.mascotGoalFrame && frame < T.sergenTransformFrame && (
            <GoalConfettiVFX3D origin={[2.8, 3.6, -9.8]} elapsedFrames={frame - T.mascotGoalFrame} />
          )}
          {frame >= T.sergenTransformFrame && frame < T.sergenTransformFrame + 70 && (
            <GoalConfettiVFX3D origin={[0, 3.2, 2.5]} elapsedFrames={frame - T.sergenTransformFrame} />
          )}
          {frame >= T.tripleHuss3Frame && frame < T.tripleHuss3Frame + 70 && (
            <GoalConfettiVFX3D origin={[0, 3.4, 2.2]} elapsedFrames={frame - T.tripleHuss3Frame} />
          )}

          {/* All 4 Footballers (Kerem, Torreira, Barış Alper, Lukaku) giving Standing Ovation to Sergen! */}
          {frame >= T.sergenTransformFrame - 12 && frame < T.winkFrame - 18 && (
            <>
              <KeremAkturkoglu3D position={[-4.0, 0, -1.6]} rotationY={0.4} pose="crowdCheer" faceMood="shocked" />
              <Torreira3D position={[-2.3, 0, -2.0]} rotationY={0.25} pose="crowdCheer" faceMood="shocked" />
              <BarisAlper3D position={[2.4, 0, -2.0]} rotationY={-0.25} pose="crowdCheer" faceMood="shocked" />
              <Lukaku3D position={[4.1, 0, -1.6]} rotationY={-0.4} pose="crowdCheer" faceMood="shocked" />
              <PigeonNo103D position={[-2.0, 0, 2.0]} rotationY={0.45} frame={frame} />
            </>
          )}
        </>
      )}
    </>
  );
};

export const BuKasabadaFutbolcuDonusum: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const captionLines: ViralCaptionLine[] = useMemo(
    () =>
      FUTBOLCU_DONUSUM_LINES.map((l) => ({
        id: l.id,
        startFrame: l.startFrame,
        endFrame: l.endFrame,
        text: l.text,
        speaker: l.speaker,
      })),
    [],
  );

  // Zero-overlap active HUSS lookup (Scene 5 cycles HUSS! -> HUSS!! -> HUSS!!! across the 3 beats of huss_068.wav)
  const activeHuss = T.hussHits.find(
    (h) => frame >= h.frame && frame < h.frame + h.duration,
  );
  const isS5Huss = activeHuss && activeHuss.frame === T.hussHits[0].frame;
  const s5SubBeat = isS5Huss ? Math.min(2, Math.floor((frame - activeHuss.frame) / 14)) : 0;
  const activeHussLabel = isS5Huss
    ? (['HUSS!', 'HUSS!!', 'HUSS!!!'][s5SubBeat] as string)
    : activeHuss?.label ?? '';
  const activeHussPulseStart = isS5Huss
    ? activeHuss.frame + s5SubBeat * 14
    : activeHuss?.frame ?? frame;
  const hussScale = activeHuss
    ? spring({
        frame: frame - activeHussPulseStart,
        fps,
        config: {damping: 10, stiffness: 280},
      })
    : 0;

  const hussAngle =
    activeHussLabel === 'HUSS!!!' ? -9 : activeHussLabel === 'HUSS!!' ? 6 : -6;
  const hussFontSize =
    activeHussLabel === 'HUSS!!!' ? 148 : activeHussLabel === 'HUSS!!' ? 136 : 124;

  const blackFadeOpacity =
    frame >= T.fadeOutStartFrame
      ? interpolate(
          frame,
          [T.fadeOutStartFrame, FUTBOLCU_DONUSUM_DURATION - 4],
          [0, 1],
          {easing: Easing.inOut(Easing.cubic), extrapolateRight: 'clamp'},
        )
      : 0;

  const isSilentTwist =
    frame >= T.recordScratchFrame && frame < S.s6MascotToSergen.start + 24;
  const isAnySpeech = FUTBOLCU_DONUSUM_LINES.some(
    (l) => frame >= l.startFrame && frame <= l.endFrame,
  );
  const bgmVolume = isSilentTwist ? 0 : isAnySpeech ? 0.08 : 0.16;

  // Dynamic footballer name badge when each transformation hits!
  let transformBadge: {label: string; bg: string; border: string} | null = null;
  if (frame >= T.keremMissFrame + 8 && frame < T.keremTransformFrame) {
    transformBadge = {label: '❌ BOŞ KALEYE KAÇIRDI!', bg: '#b91c1c', border: '#fde047'};
  } else if (frame >= T.keremTransformFrame && frame < T.mascotCutFrame) {
    transformBadge = {label: '⚡ #9 KEREM AKTÜRKOĞLU', bg: '#1e3a8a', border: '#facc15'};
  } else if (frame >= T.torreiraTransformFrame && frame < S.s3BarisSpaceKick.start) {
    transformBadge = {label: '⚡ #34 TORREIRA', bg: '#991b1b', border: '#facc15'};
  } else if (frame >= T.barisKickFrame + 14 && frame < T.barisTransformFrame) {
    transformBadge = {label: '🚀 TOP UZAYA ÇIKTI!', bg: '#dc2626', border: '#fde047'};
  } else if (frame >= T.barisTransformFrame && frame < S.s4LukakuBurger.start) {
    transformBadge = {label: '⚡ #53 BARIŞ ALPER YILMAZ', bg: '#991b1b', border: '#facc15'};
  } else if (frame >= T.lukakuTransformFrame && frame < S.s5MascotResist.start) {
    transformBadge = {label: '⚡ #11 LUKAKU', bg: '#1e3a8a', border: '#facc15'};
  } else if (frame >= T.sergenTransformFrame && frame < S.s7TripleHussWink.start) {
    transformBadge = {label: '⚡ #10 SERGEN YALÇIN', bg: '#0f172a', border: '#fde047'};
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#05080f'}}>
      {/* Background Music */}
      <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVolume} loop />

      {/* Turkish Voiceover Lines */}
      {FUTBOLCU_DONUSUM_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame + 8}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Scene 1–6 Comedy, Kick & Transformation SFX */}
      <Sequence from={T.keremMissFrame} durationInFrames={26}>
        <Audio src={staticFile('audio/sergen_town/sfx_kick_thump.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={T.keremTransformFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.9} />
      </Sequence>
      <Sequence from={324} durationInFrames={52}>
        <Audio src={staticFile('audio/futbolcu_donusum/sfx_wind_breeze.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={T.torreiraDiveFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.torreiraTransformFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.9} />
      </Sequence>
      <Sequence from={T.barisKickFrame} durationInFrames={30}>
        <Audio src={staticFile('audio/sergen_town/sfx_kick_thump.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={T.barisKickFrame + 6} durationInFrames={35}>
        <Audio src={staticFile('audio/sergen_town/sfx_ball_whoosh.wav')} volume={0.9} />
      </Sequence>
      <Sequence from={654} durationInFrames={44}>
        <Audio src={staticFile('audio/sergen_town/sfx_ball_whoosh.wav')} volume={0.62} />
      </Sequence>
      <Sequence from={T.barisTransformFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.9} />
      </Sequence>
      <Sequence from={860} durationInFrames={24}>
        <Audio src={staticFile('audio/futbolcu_donusum/sfx_burger_bite.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={890} durationInFrames={38}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.lukakuTransformFrame} durationInFrames={44}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.9} />
      </Sequence>
      <Sequence from={T.recordScratchFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.mascotKickFrame} durationInFrames={30}>
        <Audio src={staticFile('audio/sergen_town/sfx_kick_thump.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={T.mascotKickFrame + 10} durationInFrames={35}>
        <Audio src={staticFile('audio/sergen_town/sfx_ball_whoosh.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={T.mascotGoalFrame} durationInFrames={80}>
        <Audio src={staticFile('audio/sergen_town/sfx_goal_cheer.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={T.sergenTransformFrame} durationInFrames={44}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.95} />
      </Sequence>
      <Sequence from={T.winkFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.88} />
      </Sequence>

      {/* Zero-Overlap HUSS! #1 + Final Triple HUSS! HUSS!! HUSS!!! Trilogy */}
      {T.hussHits.map((h, i) => (
        <React.Fragment key={i}>
          <Sequence from={h.frame} durationInFrames={h.duration}>
            <Audio src={staticFile(h.file)} volume={0.92} />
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
        <FutbolcuDonusumWorld3D frame={frame} />
      </ThreeCanvas>

      {/* Footballer Transformation HUD Card (positioned cleanly at top 4.5% above all heads!) */}
      {transformBadge && (
        <div
          style={{
            position: 'absolute',
            top: '4.5%',
            left: '6%',
            right: '6%',
            textAlign: 'center',
            pointerEvents: 'none',
            zIndex: 25,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              background: transformBadge.bg,
              color: '#ffffff',
              fontFamily: '"Montserrat", "Arial Black", sans-serif',
              fontWeight: 900,
              fontSize: 36,
              padding: '12px 26px',
              borderRadius: 16,
              border: `4px solid ${transformBadge.border}`,
              boxShadow: '0 12px 30px rgba(0,0,0,0.7)',
            }}
          >
            {transformBadge.label}
          </div>
        </div>
      )}

      {/* Cinema Color & Impact VFX (strictly below zIndex: 999 HUSS popup!) */}
      <CinemaLookOverlayV13 />
      <ChromaticImpactOverlay
        impactFrames={[
          T.keremMissFrame,
          T.keremTransformFrame,
          T.torreiraTransformFrame,
          T.barisTransformFrame,
          T.lukakuTransformFrame,
          T.hussHits[0].frame,
          T.sergenTransformFrame,
          T.tripleHuss1Frame,
          T.tripleHuss2Frame,
          T.tripleHuss3Frame,
        ]}
      />
      <SigmaEditFlash beatFrames={[T.keremTransformFrame, T.sergenTransformFrame, T.tripleHuss1Frame, T.tripleHuss2Frame, T.tripleHuss3Frame]} />
      <AnimeImpactFrames impactFrame={T.tripleHuss3Frame} durationFrames={16} />
      {((frame >= T.keremMissFrame && frame < T.keremTransformFrame) ||
        (frame >= T.barisKickFrame && frame < T.barisTransformFrame) ||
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
            {activeHussLabel}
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

      {/* Smooth Pure-Black End Fade */}
      {blackFadeOpacity > 0 && (
        <AbsoluteFill style={{backgroundColor: '#000000', opacity: blackFadeOpacity, zIndex: 1200}} />
      )}
    </AbsoluteFill>
  );
};
