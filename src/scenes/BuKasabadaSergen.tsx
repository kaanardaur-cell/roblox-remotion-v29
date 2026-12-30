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
  SERGEN_TOWN_DURATION,
  SERGEN_TOWN_LINES,
  SERGEN_TOWN_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/sergen_town/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {
  ArtisticCinemaLightingV13,
  type CinemaLightingPresetV13,
} from '../lighting/ArtisticCinemaLightingV13';
import {ArtisticSkyDomeV13, type ArtisticSkyMoodV13} from '../locations/ArtisticSkyDomeV13';
import {CinemaLookOverlayV13} from '../locations/ArtisticWorldAssetsV13';
import {
  SUBURBAN_TOWN_V14_OBSTACLES,
  SuburbanTownV14,
} from '../locations/SuburbanTownV14';
import {
  computeLookAtAngles,
  evalCharacterPath,
  type PathWaypointV14,
} from '../animation/LocomotionEngineV14';
import {resolveTrajectoryCollisions} from '../physics/CollisionEngineV14';
import {FootstepDustVFX3D} from '../vfx/GroundAndImpactVFX3D';
import {
  CurvingSoccerBall3D,
  DenizliDefender3D,
  DenizliStadiumPitch3D,
  FootballGoal3D,
  GoalConfettiVFX3D,
  Goalkeeper3D,
  HamstringPainVFX3D,
  KickShockwave3D,
  LivingSergenTownOverlay3D,
  PigeonNo103D,
  SergenClone3D,
} from '../props/SergenTownProps3D';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions, type ViralCaptionLine} from '../vfx/ViralCaptionEngine';
import {SigmaEditFlash} from '../vfx/MemeEngineV11';
import {AnimeImpactFrames, MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const BU_KASABADA_SERGEN_DURATION = SERGEN_TOWN_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = SERGEN_TOWN_TIMELINE;
const S = SERGEN_TOWN_TIMELINE.scenes;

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

function getActiveSpeakerRms(frame: number, speaker: 'narrator' | 'sergen'): number {
  for (const line of SERGEN_TOWN_LINES) {
    if (frame >= line.startFrame && frame <= line.endFrame) {
      const match =
        (speaker === 'sergen' && line.speaker === 'sergen') ||
        (speaker === 'narrator' && line.speaker === 'narrator');
      if (!match) return 0;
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
    if (p[1] < 24) pts.push(p);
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

const S0_SERGEN_RUNUP: PathWaypointV14[] = [
  {frame: 70, pos: [1.5, 5.2], facingYaw: Math.PI, easing: 'smooth'},
  {frame: 92, pos: [0.35, 3.0], facingYaw: Math.PI, easing: 'linear'},
  {frame: S.s0DenizliHook.end, pos: [0.35, 3.0], facingYaw: Math.PI, easing: 'smooth'},
];

const MASCOT_WAYPOINTS_S1: PathWaypointV14[] = [
  {frame: S.s1TownIntro.start, pos: [0, -3.0], facingYaw: 0, easing: 'linear'},
  {frame: T.benHaricZoomFrame, pos: [0, 5.2], facingYaw: 0, easing: 'smooth'},
  {frame: S.s1TownIntro.end, pos: [0, 5.6], facingYaw: 0, easing: 'smooth'},
];

const MASCOT_WAYPOINTS_S2: PathWaypointV14[] = [
  {frame: S.s2MascotStepsUp.start, pos: [-2.8, 6.8], facingYaw: Math.PI, easing: 'smooth'},
  {frame: S.s2MascotStepsUp.start + 100, pos: [0.35, 3.1], facingYaw: Math.PI, easing: 'smooth'},
  {frame: S.s2MascotStepsUp.end, pos: [0.35, 3.1], facingYaw: Math.PI, easing: 'smooth'},
];

const MASCOT_RUNUP_S4: PathWaypointV14[] = [
  {frame: S.s4MascotGoal.start, pos: [-1.1, 5.2], facingYaw: Math.PI, easing: 'smooth'},
  {frame: T.mascotKickFrame - 8, pos: [0.38, 3.05], facingYaw: Math.PI, easing: 'linear'},
  {frame: S.s4MascotGoal.end, pos: [0.38, 3.05], facingYaw: Math.PI, easing: 'smooth'},
];

const SERGEN_RUNUP_S5: PathWaypointV14[] = [
  {frame: 1416, pos: [1.4, 5.4], facingYaw: Math.PI, easing: 'smooth'},
  {frame: T.sergenKickFrame - 8, pos: [0.35, 3.05], facingYaw: Math.PI, easing: 'linear'},
  {frame: S.s5SergenDenizli.end, pos: [0.35, 3.05], facingYaw: Math.PI, easing: 'smooth'},
];

const MASCOT_RUNUP_S6: PathWaypointV14[] = [
  {frame: 1810, pos: [-1.1, 5.5], facingYaw: Math.PI, easing: 'smooth'},
  {frame: T.mascotDenizliKickFrame - 10, pos: [0.35, 3.05], facingYaw: Math.PI, easing: 'linear'},
  {frame: S.s6MascotDenizli.end, pos: [0.35, 3.05], facingYaw: Math.PI, easing: 'smooth'},
];

/**
 * Scene 0 (0..192 = 3.20s):
 * Real Sergen YouTube voice + Ultra Sergen 3D look + Live Flashing Stadium + Jumping Denizli Wall + Top-Corner Goal + Confetti!
 */
const Scene0RobloxSergenFreeKick: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const KICK_FRAME = 100;
  const GOAL_FRAME = 156;
  const sergenIntroRms = getActiveSpeakerRms(frame, 'sergen');

  const evalS0Ball = (f: number): [number, number, number] => {
    if (f < KICK_FRAME) return [0, 0.45, 1.4];
    const fa = f - KICK_FRAME;
    if (fa < 22) {
      const p = fa / 22;
      return [lerp(0, 2.0, p), lerp(0.45, 24.5, p * p * 0.45 + p * 0.55), lerp(1.4, -3.2, p)];
    }
    if (fa < 40) return [2.2, 31.0, -5.2];
    const p = clamp01((fa - 40) / 16);
    return [lerp(2.4, 3.3, p), lerp(18.5, 3.85, p), lerp(-6.4, -10.1, p)];
  };

  const ballPos = evalS0Ball(frame);
  const ballSpin = frame >= KICK_FRAME ? (frame - KICK_FRAME) * 1.1 : 0;
  const ballTrail = sampleBallTrail(evalS0Ball, frame, KICK_FRAME, 6, 2.0);
  const keeperDive = frame >= 140 ? clamp01((frame - 140) / 20) : 0;
  const netRipple = frame >= GOAL_FRAME ? clamp01((frame - GOAL_FRAME) / 28) : 0;
  const shockProg = frame >= KICK_FRAME ? clamp01((frame - KICK_FRAME) / 18) : 0;

  const isReveal = frame < 70;
  const isRunning = frame >= 70 && frame < 92;
  const runLoc = evalCharacterPath(S0_SERGEN_RUNUP, frame, fps, 4.5);
  const sergenPos: [number, number, number] = isReveal
    ? [0.35, 0, 3.0]
    : isRunning
      ? [runLoc.x, 0, runLoc.z]
      : [0.35, 0, 3.0];

  let camPos: [number, number, number];
  let camLook: [number, number, number];
  let camFov: number;
  if (frame < 70) {
    const p = easeOutCubic(frame / 70);
    camPos = [lerp(-0.9, -0.5, p), 3.05, lerp(9.4, 8.8, p)];
    camLook = [0.35, 2.85, 3.0];
    camFov = lerp(40, 37, p);
  } else if (frame < 140) {
    const p = easeOutCubic((frame - 70) / 48);
    camPos = [lerp(-6.4, -5.2, p), lerp(5.2, 5.8, p), lerp(11.6, 10.2, p)];
    camLook = [lerp(0.4, 1.1, p), lerp(2.5, 4.1, p), lerp(-2.8, -5.8, p)];
    camFov = 49;
  } else {
    const p = easeOutCubic((frame - 140) / 26);
    camPos = [lerp(-2.4, -1.6, p), 3.4, -5.5];
    camLook = [lerp(1.2, 2.0, p), 3.1, -10.2];
    camFov = lerp(55, 50, p);
  }

  return (
    <>
      <ArtisticCinemaLightingV13 preset="neonPhonkNight" />
      <ArtisticSkyDomeV13 mood="neonPhonkNight" />
      <DenizliStadiumPitch3D frame={frame} />
      <PrecisionCameraRig
        position={camPos}
        lookAt={camLook}
        fov={camFov}
        shakeAmount={frame >= GOAL_FRAME && frame < GOAL_FRAME + 14 ? 0.22 : 0}
        frame={frame}
      />

      <FootballGoal3D
        position={[0, 0, -10.2]}
        bannerTitle="DENİZLİ STADI"
        bannerSubtitle="SÜPER LİG"
        bannerBg="#14532d"
        bannerBorder="#22c55e"
        netRipple={netRipple}
      />

      <Goalkeeper3D position={[0.4, 0, -9.8]} diveProgress={keeperDive} diveDir={1} />

      {/* 4-Man Jumping Denizlispor Wall */}
      {frame >= KICK_FRAME + 4 && frame < GOAL_FRAME ? (
        <Sequence from={KICK_FRAME + 4} layout="none">
          {[-1.7, -0.55, 0.6, 1.75].map((wx, idx) => (
            <DenizliDefender3D
              key={idx}
              position={[wx, 0, -3.8]}
              rotationY={0}
              number={String(idx + 3)}
              pose="wallJump"
              mood="chill"
            />
          ))}
        </Sequence>
      ) : (
        [-1.7, -0.55, 0.6, 1.75].map((wx, idx) => (
          <DenizliDefender3D
            key={idx}
            position={[wx, 0, -3.8]}
            rotationY={0}
            number={String(idx + 3)}
            pose={frame >= GOAL_FRAME ? 'shocked' : 'idle'}
            mood={frame >= GOAL_FRAME ? 'shocked' : 'chill'}
          />
        ))
      )}

      {/* 3D Ultra Roblox #10 SERGEN YALÇIN */}
      {isReveal ? (
        <SergenClone3D
          position={[0.35, 0, 3.0]}
          rotationY={0}
          pose="talk"
          faceMood="smug"
          speakingRms={sergenIntroRms}
        />
      ) : isRunning ? (
        <SergenClone3D
          position={sergenPos}
          rotationY={runLoc.facingYaw}
          pose={runLoc.autoPose}
          faceMood="smug"
          autoGaitDistance={runLoc.distanceTraveled}
          autoGaitSpeed={runLoc.speed}
        />
      ) : (
        <Sequence from={92} layout="none">
          <SergenClone3D
            position={[0.35, 0, 3.0]}
            rotationY={Math.PI}
            pose="leftFootFreeKick"
            faceMood="smug"
          />
        </Sequence>
      )}
      <GroundedShadow position={[sergenPos[0], 0.02, sergenPos[2]]} radius={0.95} />
      <FootstepDustVFX3D
        position={sergenPos}
        facingYaw={Math.PI}
        speed={isRunning ? runLoc.speed : 0}
        frame={frame}
      />
      <KickShockwave3D position={[0, 0, 1.4]} progress={shockProg} color="#fde047" />
      <GoalConfettiVFX3D origin={[2.8, 3.6, -9.8]} elapsedFrames={frame - GOAL_FRAME} />

      <CurvingSoccerBall3D
        position={ballPos}
        spin={ballSpin}
        glowColor="#fde047"
        trailPositions={ballTrail}
      />
    </>
  );
};

/**
 * Scenes 1–7: Vibrant Living Sergen Town + All #10 SERGEN Jerseys + Bug-Free Triple-HUSS Finale!
 */
const SergenTownWorld3D: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();

  const mascotRms = getActiveSpeakerRms(frame, 'narrator');
  const sergenRms = getActiveSpeakerRms(frame, 'sergen');

  const s1Collision = useMemo(
    () =>
      resolveTrajectoryCollisions(
        (f) => {
          const m = evalCharacterPath(MASCOT_WAYPOINTS_S1, f, fps, 5.5);
          return [
            {id: 'mascot', pos: [m.x, m.z], radius: 0.95, mass: 1.5},
            {id: 'sergen_l', pos: [-3.3, 1.5], radius: 0.9, mass: 1.0},
            {id: 'sergen_r', pos: [3.3, 0.5], radius: 0.9, mass: 1.0},
          ];
        },
        SUBURBAN_TOWN_V14_OBSTACLES,
        S.s1TownIntro.start,
        Math.min(S.s1TownIntro.end, Math.max(S.s1TownIntro.start, frame)),
        2,
      ),
    [frame, fps],
  );

  // Mascot state across Scenes 1–7 (including Triple-HUSS poses!)
  let mascotPos: [number, number, number] = [0, 0, 3.2];
  let mascotYaw = 0;
  let mascotPose: React.ComponentProps<typeof ModernRobloxCharacter>['pose'] = 'idle';
  let mascotGaitDist = 0;
  let mascotGaitSpeed = 0;
  let mascotMood: React.ComponentProps<typeof ModernRobloxCharacter>['mood'] = 'chill';
  let mascotKickSeqStart: number | null = null;

  if (frame < S.s2MascotStepsUp.start) {
    const loc = evalCharacterPath(MASCOT_WAYPOINTS_S1, frame, fps, 5.5);
    const colActor = s1Collision.byId.mascot;
    mascotPos = [colActor ? colActor.x : loc.x, 0, colActor ? colActor.z : loc.z];
    mascotYaw = 0;
    mascotPose = frame >= T.benHaricZoomFrame ? 'idle' : loc.autoPose;
    mascotGaitDist = loc.distanceTraveled;
    mascotGaitSpeed = frame >= T.benHaricZoomFrame ? 0 : loc.speed;
    mascotMood = frame >= T.benHaricZoomFrame ? 'smug' : 'chill';
  } else if (frame < S.s3YapmaBalta.start) {
    const loc = evalCharacterPath(MASCOT_WAYPOINTS_S2, frame, fps, 5.2);
    mascotPos = [loc.x, 0, loc.z];
    mascotYaw = loc.facingYaw;
    mascotPose = loc.autoPose;
    mascotGaitDist = loc.distanceTraveled;
    mascotGaitSpeed = loc.speed;
  } else if (frame < S.s4MascotGoal.start) {
    mascotPos = [1.5, 0, 3.2];
    mascotYaw = -0.65;
    mascotPose = 'smugFold';
    mascotMood = 'chill';
  } else if (frame < S.s5SergenDenizli.start) {
    if (frame >= T.hussHits[0].frame) {
      mascotPos = [0.38, 0, 3.05];
      mascotYaw = 0;
      mascotPose = 'smugFold';
      mascotMood = 'smug';
    } else if (frame < T.mascotKickFrame - 8) {
      const loc = evalCharacterPath(MASCOT_RUNUP_S4, frame, fps, 4.5);
      mascotPos = [loc.x, 0, loc.z];
      mascotYaw = loc.facingYaw;
      mascotPose = loc.autoPose;
      mascotGaitDist = loc.distanceTraveled;
      mascotGaitSpeed = loc.speed;
    } else {
      mascotPos = [0.38, 0, 3.05];
      mascotYaw = Math.PI;
      mascotPose = 'leftFootFreeKick';
      mascotKickSeqStart = T.mascotKickFrame - 8;
      mascotMood = 'smug';
    }
  } else if (frame < S.s6MascotDenizli.start) {
    mascotPos = [-2.5, 0, 3.5];
    mascotYaw = 0.55;
    mascotPose = frame >= T.sergenHamstringFrame ? 'smugFold' : 'idle';
    mascotMood =
      frame >= T.sergenHamstringFrame
        ? 'smug'
        : frame >= T.hussHits[1].frame
          ? 'shocked'
          : 'chill';
  } else if (frame < S.s7WinkFinale.start) {
    if (frame < 1810) {
      mascotPos = [0.3, 0, 3.2];
      mascotYaw = 0;
      mascotPose = 'smugFold';
      mascotMood = 'smug';
    } else if (frame < T.mascotDenizliKickFrame - 10) {
      const loc = evalCharacterPath(MASCOT_RUNUP_S6, frame, fps, 4.5);
      mascotPos = [loc.x, 0, loc.z];
      mascotYaw = loc.facingYaw;
      mascotPose = loc.autoPose;
      mascotGaitDist = loc.distanceTraveled;
      mascotGaitSpeed = loc.speed;
    } else if (frame < 1978) {
      mascotPos = [0.35, 0, 3.05];
      mascotYaw = Math.PI;
      mascotPose = 'leftFootFreeKick';
      mascotKickSeqStart = T.mascotDenizliKickFrame - 10;
      mascotMood = 'smug';
    } else {
      mascotPos = [0.0, 0, 3.1];
      mascotYaw = 0;
      mascotPose = 'smugFold';
      mascotMood = 'smug';
    }
  } else {
    // Scene 7: TRIPLE HUSS! HUSS!! HUSS!!! Trilogy -> Deadpan Wink!
    mascotPos = [0, 0, 3.2];
    mascotYaw = 0;
    if (frame < T.tripleHuss2Frame) {
      mascotPose = 'smugFold';
      mascotMood = 'smug';
    } else if (frame < T.tripleHuss3Frame) {
      mascotPose = 'hussFlexShowoff';
      mascotMood = 'smug';
    } else if (frame < 2232) {
      mascotPose = 'chestPound';
      mascotMood = 'smug';
    } else {
      mascotPose = 'idle';
      mascotMood = 'chill';
    }
  }

  // Ball trajectories + trails
  const evalS4Ball = (f: number): [number, number, number] => {
    if (f < T.mascotKickFrame) return [0, 0.45, 1.4];
    const p = clamp01((f - T.mascotKickFrame) / 44);
    return [
      interpolate(p, [0, 0.45, 1], [0, 2.3, 3.25]),
      interpolate(p, [0, 0.5, 1], [0.45, 5.1, 3.85]),
      interpolate(p, [0, 1], [1.4, -10.3]),
    ];
  };

  const evalS5Ball = (f: number): [number, number, number] => {
    if (f < T.sergenKickFrame) return [0, 0.45, 1.4];
    const fa = f - T.sergenKickFrame;
    if (fa < 22) {
      const p = fa / 22;
      return [lerp(0, 2.0, p), lerp(0.45, 24.5, p * p * 0.45 + p * 0.55), lerp(1.4, -3.5, p)];
    }
    if (fa < 44) return [2.2, 32, -5.0];
    const p = clamp01((fa - 44) / 18);
    return [lerp(2.4, 3.3, p), lerp(18.5, 3.85, p), lerp(-6.2, -10.3, p)];
  };

  const evalS6Ball = (f: number): [number, number, number] => {
    if (f < T.mascotDenizliKickFrame) return [0, 0.45, 1.4];
    const fa = f - T.mascotDenizliKickFrame;
    if (fa < 24) {
      const p = fa / 24;
      return [lerp(0, -2.0, p), lerp(0.45, 26.0, p * p * 0.45 + p * 0.55), lerp(1.4, -4.0, p)];
    }
    if (fa < 52) return [-2.2, 34, -5.5];
    const p = clamp01((fa - 52) / 18);
    return [lerp(-2.5, -3.25, p), lerp(19.0, 3.85, p), lerp(-6.4, -10.3, p)];
  };

  let ballPos: [number, number, number] = [0, 0.45, 1.4];
  let ballSpin = 0;
  let ballTrail: [number, number, number][] = [];
  const showBall = frame >= S.s2MascotStepsUp.start && frame < S.s7WinkFinale.start;

  if (frame >= S.s4MascotGoal.start && frame < S.s5SergenDenizli.start) {
    ballPos = evalS4Ball(frame);
    ballSpin = frame >= T.mascotKickFrame ? (frame - T.mascotKickFrame) * 1.1 : 0;
    ballTrail = sampleBallTrail(evalS4Ball, frame, T.mascotKickFrame, 6, 2.2);
  } else if (frame >= S.s5SergenDenizli.start && frame < S.s6MascotDenizli.start) {
    ballPos = evalS5Ball(frame);
    ballSpin = frame >= T.sergenKickFrame ? (frame - T.sergenKickFrame) * 1.2 : 0;
    ballTrail = sampleBallTrail(evalS5Ball, frame, T.sergenKickFrame, 6, 2.0);
  } else if (frame >= S.s6MascotDenizli.start && frame < S.s7WinkFinale.start) {
    ballPos = evalS6Ball(frame);
    ballSpin = frame >= T.mascotDenizliKickFrame ? (frame - T.mascotDenizliKickFrame) * 1.2 : 0;
    ballTrail = sampleBallTrail(evalS6Ball, frame, T.mascotDenizliKickFrame, 6, 2.0);
  }

  // Precision V3 Camera Choreography
  let camPos: [number, number, number] = [0, 3.2, 12];
  let camLook: [number, number, number] = [0, 2.5, 0];
  let camFov = 44;
  let camShake = 0;

  if (frame < T.benHaricZoomFrame) {
    camPos = [0, 3.2, mascotPos[2] + 10.2];
    camLook = [0, 2.5, mascotPos[2]];
    camFov = 45;
  } else if (frame < S.s2MascotStepsUp.start) {
    const p = easeOutCubic((frame - T.benHaricZoomFrame) / 14);
    camPos = [0, lerp(3.3, 3.55, p), mascotPos[2] + lerp(7.4, 5.2, p)];
    camLook = [0, 3.4, mascotPos[2]];
    camFov = lerp(41, 32, p);
  } else if (frame < S.s3YapmaBalta.start) {
    const p = clamp01((frame - S.s2MascotStepsUp.start) / (S.s2MascotStepsUp.end - S.s2MascotStepsUp.start));
    camPos = [lerp(5.4, 3.8, p), 4.3, lerp(12.6, 11.4, p)];
    camLook = [0, 2.3, -2.5];
    camFov = 48;
  } else if (frame < S.s4MascotGoal.start) {
    if (frame < 809) {
      camPos = [-0.2, 3.2, 13.0];
      camLook = [-0.2, 2.6, 2.8];
      camFov = 46;
    } else {
      const p = easeOutCubic((frame - 809) / 16);
      camPos = [lerp(-0.2, -0.3, p), 3.15, lerp(13.0, 12.0, p)];
      camLook = [-0.25, 2.65, 3.0];
      camFov = lerp(46, 44, p);
      camShake = 0.035;
    }
  } else if (frame < 1006) {
    const p = easeOutCubic((frame - S.s4MascotGoal.start) / 60);
    camPos = [lerp(-7.4, -6.8, p), lerp(3.0, 3.4, p), lerp(7.4, 6.4, p)];
    camLook = [0.2, 2.0, 1.8];
    camFov = 48;
  } else if (frame < T.hussHits[0].frame) {
    const p = easeOutCubic((frame - 1006) / 36);
    camPos = [lerp(-2.6, -1.8, p), 3.5, -5.8];
    camLook = [lerp(1.2, 2.1, p), 3.2, -10.3];
    camFov = lerp(54, 49, p);
  } else if (frame < S.s5SergenDenizli.start) {
    const p = easeOutCubic((frame - T.hussHits[0].frame) / 12);
    camPos = [0.38, 3.25, lerp(9.6, 8.6, p)];
    camLook = [0.38, 2.95, 3.05];
    camFov = lerp(40, 36, p);
    camShake = frame < T.hussHits[0].frame + 12 ? 0.14 : 0;
  } else if (frame < 1416) {
    const sway = Math.sin((frame - S.s5SergenDenizli.start) * 0.03) * 0.5;
    camPos = [-0.6 + sway, 3.2, 10.8];
    camLook = [-0.2, 2.8, 3.2];
    camFov = 43;
  } else if (frame < 1492) {
    const p = easeOutCubic((frame - 1416) / 48);
    camPos = [lerp(4.2, 3.4, p), lerp(4.2, 4.8, p), lerp(13.2, 12.2, p)];
    camLook = [lerp(0.35, 0.7, p), lerp(2.4, 3.4, p), lerp(0.5, -2.5, p)];
    camFov = 50;
  } else if (frame < T.sergenHamstringFrame) {
    const p = easeOutCubic((frame - 1492) / 28);
    camPos = [lerp(-2.4, -1.6, p), 3.6, -5.4];
    camLook = [lerp(1.4, 2.2, p), 3.3, -10.3];
    camFov = 52;
    camShake = frame >= T.hussHits[1].frame && frame < T.hussHits[1].frame + 14 ? 0.24 : 0;
  } else if (frame < S.s6MascotDenizli.start) {
    const p = easeOutCubic((frame - T.sergenHamstringFrame) / 18);
    camPos = [lerp(-0.4, -0.2, p), 3.0, lerp(12.2, 11.4, p)];
    camLook = [-0.4, 2.2, 3.2];
    camFov = 45;
    camShake = frame < T.sergenHamstringFrame + 14 ? 0.12 : 0;
  } else if (frame < 1810) {
    const p = easeOutCubic((frame - S.s6MascotDenizli.start) / 24);
    camPos = [0.3, 3.3, lerp(9.8, 8.6, p)];
    camLook = [0.3, 3.0, 3.2];
    camFov = lerp(40, 36, p);
  } else if (frame < 1924) {
    const p = easeOutCubic((frame - 1810) / 70);
    camPos = [lerp(6.8, 5.6, p), lerp(5.4, 5.8, p), lerp(12.4, 10.6, p)];
    camLook = [lerp(-0.4, -1.1, p), lerp(2.6, 4.0, p), lerp(-3.5, -6.0, p)];
    camFov = 50;
  } else if (frame < 1978) {
    const p = easeOutCubic((frame - 1924) / 28);
    camPos = [lerp(4.4, 3.4, p), 4.8, lerp(1.4, -1.2, p)];
    camLook = [lerp(-1.4, -2.2, p), 3.2, -10.3];
    camFov = 48;
    camShake = frame >= T.mascotDenizliGoalFrame && frame < T.mascotDenizliGoalFrame + 14 ? 0.2 : 0;
  } else if (frame < S.s7WinkFinale.start) {
    camPos = [0, 3.3, 12.6];
    camLook = [0, 2.6, 0.5];
    camFov = 48;
  } else if (frame < T.tripleHuss2Frame) {
    // TRIPLE HUSS Beat 1 ("HUSS!"): Clean low-left hero framing (full head & cheering crowd visible!)
    const p = easeOutCubic((frame - T.tripleHuss1Frame) / 14);
    camPos = [lerp(-1.4, -0.9, p), lerp(2.8, 3.0, p), lerp(11.0, 9.8, p)];
    camLook = [0, 3.1, 3.2];
    camFov = lerp(43, 39, p);
    camShake = frame < T.tripleHuss1Frame + 10 ? 0.14 : 0;
  } else if (frame < T.tripleHuss3Frame) {
    // TRIPLE HUSS Beat 2 ("HUSS!!"): Opposite right flex hero framing (full head & muscles in frame!)
    const p = easeOutCubic((frame - T.tripleHuss2Frame) / 14);
    camPos = [lerp(1.3, 0.8, p), lerp(3.0, 3.15, p), lerp(10.2, 9.2, p)];
    camLook = [0, 3.15, 3.2];
    camFov = lerp(41, 37, p);
    camShake = frame < T.tripleHuss2Frame + 10 ? 0.18 : 0;
  } else if (frame < 2232) {
    // TRIPLE HUSS Beat 3 ("HUSS!!!"): Center climax power zoom + 3D confetti burst!
    const p = easeOutCubic((frame - T.tripleHuss3Frame) / 14);
    camPos = [0, 3.25, lerp(9.6, 8.6, p)];
    camLook = [0, 3.2, 3.2];
    camFov = lerp(40, 36, p);
    camShake = frame < T.tripleHuss3Frame + 14 ? 0.22 : 0;
  } else {
    // Clean Deadpan Wink Close-Up
    camPos = [0, 3.55, 7.9];
    camLook = [0, 3.45, 3.2];
    camFov = 33;
  }

  const skyMood: ArtisticSkyMoodV13 =
    frame >= S.s6MascotDenizli.start ? 'dreamySunset' : 'goldenDay';
  const lightingPreset: CinemaLightingPresetV13 =
    frame >= S.s6MascotDenizli.start ? 'dreamySunset' : 'goldenDay';

  const sergenYapmaLook = computeLookAtAngles([-2.0, 0, 3.0], 0.45, mascotPos);
  const mascotLookAtYapma = computeLookAtAngles(mascotPos, mascotYaw, [-2.0, 0, 3.0]);

  const isWallFrozen = frame >= T.mascotKickFrame + 28 && frame < S.s5SergenDenizli.start;
  const isStandingOvation = frame >= T.mascotDenizliGoalFrame && frame < 2232;
  const s4KeeperDive =
    frame >= T.mascotKickFrame + 16 && frame < S.s5SergenDenizli.start
      ? clamp01((frame - (T.mascotKickFrame + 16)) / 22)
      : 0;
  const s5KeeperDive =
    frame >= T.sergenKickFrame + 42 && frame < S.s6MascotDenizli.start
      ? clamp01((frame - (T.sergenKickFrame + 42)) / 20)
      : 0;
  const s6KeeperDive =
    frame >= T.mascotDenizliGoalFrame - 16 && frame < S.s7WinkFinale.start
      ? clamp01((frame - (T.mascotDenizliGoalFrame - 16)) / 20)
      : 0;

  // Active goal net ripple
  let goalNetRipple = 0;
  if (frame >= T.mascotKickFrame + 40 && frame < S.s5SergenDenizli.start) {
    goalNetRipple = clamp01((frame - (T.mascotKickFrame + 40)) / 30);
  } else if (frame >= T.hussHits[1].frame && frame < T.sergenHamstringFrame) {
    goalNetRipple = clamp01((frame - T.hussHits[1].frame) / 30);
  } else if (frame >= T.mascotDenizliGoalFrame && frame < S.s7WinkFinale.start) {
    goalNetRipple = clamp01((frame - T.mascotDenizliGoalFrame) / 30);
  }

  // Kick shockwaves
  const s4Shock =
    frame >= T.mascotKickFrame && frame < S.s5SergenDenizli.start
      ? clamp01((frame - T.mascotKickFrame) / 18)
      : 0;
  const s5Shock =
    frame >= T.sergenKickFrame && frame < S.s6MascotDenizli.start
      ? clamp01((frame - T.sergenKickFrame) / 18)
      : 0;
  const s6Shock =
    frame >= T.mascotDenizliKickFrame && frame < S.s7WinkFinale.start
      ? clamp01((frame - T.mascotDenizliKickFrame) / 18)
      : 0;

  const s5RunLoc = evalCharacterPath(SERGEN_RUNUP_S5, frame, fps, 4.5);

  return (
    <>
      <ArtisticCinemaLightingV13 preset={lightingPreset} />
      <SuburbanTownV14
        frame={frame}
        mood={skyMood}
        lightingPreset={lightingPreset}
        showCar={false}
      />
      <LivingSergenTownOverlay3D frame={frame} />
      <PrecisionCameraRig
        position={camPos}
        lookAt={camLook}
        fov={camFov}
        shakeAmount={camShake}
        frame={frame}
      />

      {/* Football Goal (Scenes 2–6) with live net ripple! */}
      {frame >= S.s2MascotStepsUp.start && frame < S.s7WinkFinale.start && (
        <FootballGoal3D
          position={[0, 0, -10.4]}
          bannerTitle={frame >= S.s6MascotDenizli.start ? 'DENİZLİ STADI' : 'MAHALLE SAHASI'}
          bannerSubtitle={frame >= S.s6MascotDenizli.start ? 'DEPLASMAN' : 'SERGEN CUP'}
          bannerBg={frame >= S.s6MascotDenizli.start ? '#14532d' : '#111827'}
          bannerBorder={frame >= S.s6MascotDenizli.start ? '#22c55e' : '#fde047'}
          netRipple={goalNetRipple}
        />
      )}

      {/* Scene 2–4 Goalkeeper */}
      {frame >= S.s2MascotStepsUp.start && frame < S.s5SergenDenizli.start && (
        <Goalkeeper3D position={[0.3, 0, -9.9]} diveProgress={s4KeeperDive} diveDir={1} />
      )}

      {/* Scene 5 Goalkeeper + 4-Man Jumping Denizli Wall */}
      {frame >= S.s5SergenDenizli.start && frame < S.s6MascotDenizli.start && (
        <>
          <Goalkeeper3D position={[0.4, 0, -9.9]} diveProgress={s5KeeperDive} diveDir={1} />
          {frame >= T.sergenKickFrame + 4 && frame < T.hussHits[1].frame ? (
            <Sequence from={T.sergenKickFrame + 4} layout="none">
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
                pose={frame >= T.hussHits[1].frame ? 'shocked' : 'idle'}
                mood={frame >= T.hussHits[1].frame ? 'shocked' : 'chill'}
              />
            ))
          )}
        </>
      )}

      {/* Scene 6 Denizli Goalkeeper */}
      {frame >= S.s6MascotDenizli.start && frame < S.s7WinkFinale.start && (
        <Goalkeeper3D position={[-0.3, 0, -9.9]} diveProgress={s6KeeperDive} diveDir={-1} />
      )}

      {/* Mascot */}
      {mascotKickSeqStart !== null ? (
        <Sequence from={mascotKickSeqStart} layout="none">
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={mascotPos}
            rotation={[0, mascotYaw, 0]}
            pose={mascotPose}
            mood={mascotMood}
            mouthOpen={mascotRms}
          />
        </Sequence>
      ) : (
        <ModernRobloxCharacter
          {...CHANNEL_MASCOT_PROPS}
          position={mascotPos}
          rotation={[0, mascotYaw, 0]}
          pose={mascotPose}
          mood={mascotMood}
          winkRightEye={frame >= T.winkFrame}
          mouthOpen={mascotRms}
          autoGaitDistance={mascotGaitDist}
          autoGaitSpeed={mascotGaitSpeed}
          headLookAtYaw={
            frame >= S.s3YapmaBalta.start && frame < S.s4MascotGoal.start
              ? mascotLookAtYapma.headLookAtYaw
              : 0
          }
          headLookAtPitch={
            frame >= S.s3YapmaBalta.start && frame < S.s4MascotGoal.start
              ? mascotLookAtYapma.headLookAtPitch
              : 0
          }
        />
      )}
      <GroundedShadow position={[mascotPos[0], 0.02, mascotPos[2]]} radius={0.95} />
      <FootstepDustVFX3D
        position={mascotPos}
        facingYaw={mascotYaw}
        speed={mascotGaitSpeed}
        frame={frame}
      />

      {/* Kick Shockwave Rings & Goal / Triple-HUSS Confetti Bursts */}
      <KickShockwave3D position={[0, 0, 1.4]} progress={s4Shock} color="#fde047" />
      <KickShockwave3D position={[0, 0, 1.4]} progress={s5Shock} color="#fde047" />
      <KickShockwave3D position={[0, 0, 1.4]} progress={s6Shock} color="#22c55e" />
      {frame >= T.mascotKickFrame + 40 && frame < S.s5SergenDenizli.start && (
        <GoalConfettiVFX3D origin={[2.8, 3.6, -9.8]} elapsedFrames={frame - (T.mascotKickFrame + 40)} />
      )}
      {frame >= T.mascotDenizliGoalFrame && frame < S.s7WinkFinale.start && (
        <GoalConfettiVFX3D origin={[-2.8, 3.6, -9.8]} elapsedFrames={frame - T.mascotDenizliGoalFrame} />
      )}
      {frame >= T.tripleHuss3Frame && frame < 2265 && (
        <GoalConfettiVFX3D origin={[0, 3.4, 2.2]} elapsedFrames={frame - T.tripleHuss3Frame} />
      )}

      {/* Curving Soccer Ball */}
      {showBall && (
        <CurvingSoccerBall3D
          position={ballPos}
          spin={ballSpin}
          glowColor={frame >= S.s6MascotDenizli.start ? '#22c55e' : '#fde047'}
          trailPositions={ballTrail}
        />
      )}

      {/* Scene 1: Lively Neighborhood of 100% #10 SERGEN Jersey Clones & #10 Pigeon */}
      {frame < S.s2MascotStepsUp.start && (
        <>
          <SergenClone3D
            position={[-3.3, 0, 1.5]}
            rotationY={0.45}
            pose="leftFootFreeKick"
            faceMood="smug"
          />
          <SergenClone3D
            position={[3.3, 0, 0.5]}
            rotationY={-0.45}
            pose="crowdCheer"
            faceMood="smug"
          />
          <SergenClone3D
            position={[-2.9, 0, -4.5]}
            rotationY={0.2}
            pose="crowdCheer"
            faceMood="smug"
          />
          <SergenClone3D
            position={[3.1, 0, -5.0]}
            rotationY={-0.25}
            pose="leftFootFreeKick"
            faceMood="smug"
          />
          <SergenClone3D
            position={[-3.6, 0, -10.5]}
            rotationY={0.35}
            pose="cheerJump"
            faceMood="smug"
          />
          <PigeonNo103D position={[2.2, 0, 3.6]} rotationY={-0.4} frame={frame} />
        </>
      )}

      {/* Scene 2–4: 4-Man Jumping #10 SERGEN Free-Kick Wall */}
      {frame >= S.s2MascotStepsUp.start && frame < S.s5SergenDenizli.start && (
        <>
          {frame >= T.mascotKickFrame + 4 && !isWallFrozen ? (
            <Sequence from={T.mascotKickFrame + 4} layout="none">
              {[-2.2, -0.7, 0.8, 2.3].map((wx, idx) => (
                <SergenClone3D
                  key={idx}
                  position={[wx, 0, -4.5]}
                  rotationY={0}
                  pose="wallJump"
                  faceMood="smug"
                />
              ))}
            </Sequence>
          ) : (
            [-2.2, -0.7, 0.8, 2.3].map((wx, idx) => (
              <SergenClone3D
                key={idx}
                position={[wx, 0, -4.5]}
                rotationY={0}
                pose={
                  isWallFrozen
                    ? 'shocked'
                    : frame >= S.s3YapmaBalta.start && frame < S.s4MascotGoal.start
                      ? 'laughPoint'
                      : 'sergenHandsPocket'
                }
                faceMood={isWallFrozen ? 'shocked' : 'smug'}
              />
            ))
          )}
        </>
      )}

      {/* Scene 3: Angry #10 SERGEN Jersey Clone yelling "Yapma balta, yapma!" */}
      {frame >= S.s3YapmaBalta.start && frame < S.s4MascotGoal.start && (
        <SergenClone3D
          position={[-2.0, 0, 3.0]}
          rotationY={0.45}
          pose="point"
          faceMood="angry"
          speakingRms={sergenRms}
          headLookAtYaw={sergenYapmaLook.headLookAtYaw}
          headLookAtPitch={sergenYapmaLook.headLookAtPitch}
          eyeLook={sergenYapmaLook.eyeLook}
        />
      )}

      {/* Scene 5: Sergen bragging -> running up & hitting Denizli free kick -> PULLING HIS HAMSTRING! */}
      {frame >= S.s5SergenDenizli.start && frame < S.s6MascotDenizli.start && (
        <>
          {frame < 1416 ? (
            <SergenClone3D
              position={[0.2, 0, 3.2]}
              rotationY={0}
              pose="talk"
              faceMood="smug"
              speakingRms={sergenRms}
            />
          ) : frame < T.sergenKickFrame - 8 ? (
            <SergenClone3D
              position={[s5RunLoc.x, 0, s5RunLoc.z]}
              rotationY={s5RunLoc.facingYaw}
              pose={s5RunLoc.autoPose}
              faceMood="smug"
              autoGaitDistance={s5RunLoc.distanceTraveled}
              autoGaitSpeed={s5RunLoc.speed}
            />
          ) : frame < T.sergenHamstringFrame ? (
            <Sequence from={T.sergenKickFrame - 8} layout="none">
              <SergenClone3D
                position={[0.35, 0, 3.05]}
                rotationY={Math.PI}
                pose="leftFootFreeKick"
                faceMood="smug"
              />
            </Sequence>
          ) : (
            <>
              <SergenClone3D
                position={[0.5, 0, 3.2]}
                rotationY={-0.35}
                pose="hamstringPull"
                faceMood="sad"
              />
              <HamstringPainVFX3D position={[0.5, 0, 3.2]} frame={frame} />
            </>
          )}
          <PigeonNo103D position={[2.6, 0, 2.2]} rotationY={-0.5} frame={frame} />
        </>
      )}

      {/* Scene 6 & Triple-HUSS Crowd: All 100% #10 SERGEN Jersey Clones cheering + hobbling Sergen! */}
      {frame >= S.s6MascotDenizli.start && frame < 2232 && (
        <>
          {[-3.9, -2.4, 2.4].map((sx, idx) => (
            <SergenClone3D
              key={idx}
              position={[sx, 0, -2.0]}
              rotationY={sx < 0 ? 0.35 : -0.35}
              pose={isStandingOvation ? 'crowdCheer' : 'sergenHandsPocket'}
              faceMood={isStandingOvation ? 'shocked' : 'smug'}
            />
          ))}
          <SergenClone3D
            position={[3.9, 0, -1.8]}
            rotationY={-0.45}
            pose="hamstringPull"
            faceMood="shocked"
          />
          {isStandingOvation && <HamstringPainVFX3D position={[3.9, 0, -1.8]} frame={frame} />}
          <PigeonNo103D position={[-2.1, 0, 1.8]} rotationY={0.4} frame={frame} />
        </>
      )}
    </>
  );
};

export const BuKasabadaSergen: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const captionLines: ViralCaptionLine[] = useMemo(
    () =>
      SERGEN_TOWN_LINES.map((l) => ({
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

  const blackFadeOpacity =
    frame >= T.fadeOutStartFrame
      ? interpolate(
          frame,
          [T.fadeOutStartFrame, SERGEN_TOWN_DURATION - 4],
          [0, 1],
          {easing: Easing.inOut(Easing.cubic), extrapolateRight: 'clamp'},
        )
      : 0;

  const isSilentTwist = frame >= T.recordScratchFrame && frame < S.s6MascotDenizli.start + 24;
  const isAnySpeech = SERGEN_TOWN_LINES.some(
    (l) => frame >= l.startFrame && frame <= l.endFrame,
  );
  const bgmVolume = isSilentTwist ? 0 : isAnySpeech ? 0.08 : 0.16;

  const isScene0 = frame < S.s1TownIntro.start;
  const isScene6 = frame >= S.s6MascotDenizli.start && frame < S.s7WinkFinale.start;
  const isHamstringBeat =
    frame >= T.sergenHamstringFrame && frame < S.s6MascotDenizli.start;
  const s0Pulse = 1 + Math.sin(frame * 0.25) * 0.04;
  const isBallOffscreenS5 = frame >= T.sergenKickFrame + 16 && frame < T.sergenKickFrame + 48;

  // Dynamic tilt & size escalation across HUSS! -> HUSS!! -> HUSS!!!
  const hussAngle =
    activeHuss?.label === 'HUSS!!!' ? -9 : activeHuss?.label === 'HUSS!!' ? 6 : -6;
  const hussFontSize =
    activeHuss?.label === 'HUSS!!!' ? 148 : activeHuss?.label === 'HUSS!!' ? 136 : 124;

  return (
    <AbsoluteFill style={{backgroundColor: '#05080f'}}>
      {/* Background Music */}
      <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVolume} loop />

      {/* Scene 0 SFX */}
      <Sequence from={100} durationInFrames={30}>
        <Audio src={staticFile('audio/sergen_town/sfx_kick_thump.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={106} durationInFrames={35}>
        <Audio src={staticFile('audio/sergen_town/sfx_ball_whoosh.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={154} durationInFrames={38}>
        <Audio src={staticFile('audio/sergen_town/sfx_goal_cheer.wav')} volume={0.85} />
      </Sequence>

      {/* Voiceover & Clipped Real Sergen Voices */}
      {SERGEN_TOWN_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame + 8}
        >
          <Audio
            src={staticFile(line.file)}
            volume={line.id === 'yapma_balta' || line.id === 'sergen_denizli_intro' ? 1.08 : 1.0}
          />
        </Sequence>
      ))}

      {/* Football & Comedy SFX */}
      <Sequence from={T.mascotKickFrame} durationInFrames={30}>
        <Audio src={staticFile('audio/sergen_town/sfx_kick_thump.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={T.mascotKickFrame + 28} durationInFrames={90}>
        <Audio src={staticFile('audio/sergen_town/sfx_goal_cheer.wav')} volume={0.78} />
      </Sequence>
      <Sequence from={T.sergenKickFrame} durationInFrames={30}>
        <Audio src={staticFile('audio/sergen_town/sfx_kick_thump.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={T.sergenKickFrame + 12} durationInFrames={35}>
        <Audio src={staticFile('audio/sergen_town/sfx_ball_whoosh.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={T.sergenHamstringFrame} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.95} />
      </Sequence>
      <Sequence from={T.sergenHamstringFrame + 10} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.75} />
      </Sequence>
      <Sequence from={T.mascotDenizliKickFrame} durationInFrames={30}>
        <Audio src={staticFile('audio/sergen_town/sfx_kick_thump.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={T.mascotDenizliKickFrame + 12} durationInFrames={35}>
        <Audio src={staticFile('audio/sergen_town/sfx_ball_whoosh.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={T.mascotDenizliGoalFrame} durationInFrames={90}>
        <Audio src={staticFile('audio/sergen_town/sfx_goal_cheer.wav')} volume={0.85} />
      </Sequence>

      {/* Viral SFX: Record Scratch, Wink Ding, Zero-Overlap HUSS + Triple-HUSS Trilogy! */}
      <Sequence from={T.recordScratchFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.winkFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.85} />
      </Sequence>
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

      {/* Unified 3D Canvas */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{fov: 44, near: 0.03, far: 2500}}
      >
        {isScene0 ? (
          <Scene0RobloxSergenFreeKick frame={frame} />
        ) : (
          <SergenTownWorld3D frame={frame} />
        )}
      </ThreeCanvas>

      {/* Scene 0 Broadcast Hook HUD */}
      {isScene0 && (
        <>
          <div
            style={{
              position: 'absolute',
              top: '7.5%',
              left: '5%',
              right: '5%',
              textAlign: 'center',
              transform: `scale(${s0Pulse})`,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                display: 'inline-block',
                background: frame >= 112 ? '#dc2626' : '#111827',
                color: '#ffffff',
                fontFamily: '"Montserrat", "Arial Black", sans-serif',
                fontWeight: 900,
                fontSize: 36,
                padding: '12px 24px',
                borderRadius: 16,
                border: '4px solid #fde047',
                boxShadow: '0 10px 30px rgba(0,0,0,0.65)',
              }}
            >
              {frame >= 154
                ? '⚽ DOKSANA ÇAKTI!!'
                : frame >= 112
                  ? '⬆️ TOP KADRAJDAN ÇIKTI?!'
                  : '#10 SERGEN YALÇIN — DENİZLİ FRİKİĞİ'}
            </div>
          </div>
          {frame >= 112 && frame < 154 && <MangaSpeedLines mode="radial" opacity={0.45} />}
        </>
      )}

      {/* Scene 5 Off-screen Ball Indicator */}
      {isBallOffscreenS5 && (
        <div
          style={{
            position: 'absolute',
            top: '9%',
            left: '8%',
            right: '8%',
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              display: 'inline-block',
              background: '#dc2626',
              color: '#ffffff',
              fontFamily: '"Montserrat", "Arial Black", sans-serif',
              fontWeight: 900,
              fontSize: 36,
              padding: '10px 24px',
              borderRadius: 14,
              border: '4px solid #fde047',
              boxShadow: '0 10px 25px rgba(0,0,0,0.6)',
            }}
          >
            ⬆️ TOP KADRAJDAN ÇIKTI!
          </div>
        </div>
      )}

      {/* Scene 5 Hamstring Pull Comedy Banner */}
      {isHamstringBeat && (
        <div
          style={{
            position: 'absolute',
            top: '11%',
            left: '6%',
            right: '6%',
            textAlign: 'center',
            pointerEvents: 'none',
            zIndex: 25,
            transform: `scale(${1 + Math.sin((frame - T.sergenHamstringFrame) * 0.4) * 0.05}) rotate(-2deg)`,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              background: '#b91c1c',
              color: '#FFE600',
              fontFamily: '"Montserrat", "Arial Black", sans-serif',
              fontWeight: 900,
              fontSize: 40,
              padding: '14px 28px',
              borderRadius: 18,
              border: '5px solid #FFE600',
              boxShadow: '0 14px 36px rgba(0,0,0,0.75)',
            }}
          >
            ⚠️ SERGEN&apos;İN ADALESİ ATTI!
          </div>
        </div>
      )}

      {/* Scene 6 Broadcast TV Match Scoreboard HUD */}
      {isScene6 && (
        <div
          style={{
            position: 'absolute',
            top: '7%',
            left: '8%',
            right: '8%',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              background: 'rgba(15, 23, 42, 0.92)',
              border: `4px solid ${frame >= T.mascotDenizliGoalFrame ? '#fde047' : '#22c55e'}`,
              borderRadius: 16,
              padding: '10px 26px',
              boxShadow: '0 12px 28px rgba(0,0,0,0.65)',
              fontFamily: '"Montserrat", "Arial Black", sans-serif',
              fontWeight: 900,
              fontSize: 32,
              color: '#ffffff',
            }}
          >
            <span style={{color: '#4ade80'}}>DENİZLİ</span>
            <span
              style={{
                background: '#1e293b',
                padding: '4px 16px',
                borderRadius: 10,
                color: '#fde047',
              }}
            >
              {frame >= T.mascotDenizliGoalFrame ? '0 - 1' : '0 - 0'}
            </span>
            <span style={{color: '#f8fafc'}}>MASKOT</span>
          </div>
        </div>
      )}

      {/* Cinema Color & Impact VFX (strictly below zIndex: 30 HUSS popup!) */}
      <CinemaLookOverlayV13 />
      <ChromaticImpactOverlay
        impactFrames={[
          156,
          T.hussHits[0].frame,
          T.hussHits[1].frame,
          T.tripleHuss1Frame,
          T.tripleHuss2Frame,
          T.tripleHuss3Frame,
        ]}
      />
      <SigmaEditFlash beatFrames={[T.hussHits[1].frame, T.tripleHuss3Frame]} />
      <AnimeImpactFrames impactFrame={T.hussHits[1].frame} durationFrames={14} />
      <AnimeImpactFrames impactFrame={T.tripleHuss3Frame} durationFrames={16} />
      {((frame >= T.mascotDenizliKickFrame && frame < T.mascotDenizliGoalFrame + 16) ||
        (frame >= T.tripleHuss1Frame && frame < 2232)) && (
        <MangaSpeedLines mode="radial" opacity={0.42} />
      )}

      {/* Angled Bold Yellow HUSS! / HUSS!! / HUSS!!! Popup (zIndex: 999 — strictly above ALL impact rays!) */}
      {activeHuss && (
        <div
          style={{
            position: 'absolute',
            top: '20%',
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

      {/* Crisp cartoon wink star glint over Mascot's right sunglass lens during Scene 7 wink! */}
      {frame >= T.winkFrame && frame < T.winkFrame + 26 && (
        <div
          style={{
            position: 'absolute',
            top: '41%',
            left: '57%',
            pointerEvents: 'none',
            zIndex: 25,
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
