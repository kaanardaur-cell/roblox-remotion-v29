import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {
  ModernRobloxCharacter,
  type ModernHeadwearPreset,
  type ModernRobloxCharacterProps,
} from './ModernRobloxCharacter';
import {
  evalAutoSpeakerLifeV23,
  evalSquashImpactV23,
} from '../animation/AnimEngineV23';
import type {PoseKeyframeV24} from '../animation/CinemaMotionV24';
import {
  evalGkDivePhysicsV29,
  evalLookAtTargetV29,
  evalPoseTimelineV29,
  evalWaypointsV29,
  type WaypointV29,
} from '../animation/CinemaMotionV29';

export interface GkDiveConfigV29 {
  startFrame: number;
  durationFrames?: number;
  direction: -1 | 1;
  reachDistance?: number;
  peakHeight?: number;
}

export interface CinemaActorV29Props
  extends Omit<
    ModernRobloxCharacterProps,
    'headwear' | 'primaryColor' | 'secondaryColor' | 'accentColor'
  > {
  /** Safe expressive default (ZERO accidental sunglasses, ZERO red stoned eyes!) */
  headwear?: ModernHeadwearPreset;
  primaryColor?: string;
  shirtColor?: string;
  secondaryColor?: string;
  pantsColor?: string;
  accentColor?: string;
  shoeColor?: string;
  /** Declarative C1 smooth waypoints: auto-computes zero-slide footsteps, facing yaw & curve banking! */
  waypoints?: WaypointV29[];
  /** Automatically drive `idle` / `walkCasualSwagger` / `run` from waypoint speed when no poseTimeline overrides! */
  autoGaitPose?: boolean;
  /** Smooth 10-frame Quaternion SLERP pose timeline (zero robotic 1-frame limb snapping!) */
  poseTimeline?: PoseKeyframeV24[];
  /** True physical airborne horizontal goalkeeper dive config! */
  gkDive?: GkDiveConfigV29 | null;
  /** Live world-space `[x, y, z]` target for organic eye-lead / head-follow tracking (series dialogue!) */
  lookAtTarget?: [number, number, number] | null;
  /** Frame when actor started glancing at `lookAtTarget` (drives 3-frame eye-lead-before-head animation!) */
  lookAtStartFrame?: number;
  /** Locks vertical bounce when sitting on a sofa/chair so feet/hips never pop through cushions! */
  seatLock?: boolean;
  /** Physically pitches & anchors character flat on their back flush with `y = 0` */
  lieFlatBack?: boolean;
  /** Physically pitches & anchors character face-down flush with `y = 0` */
  lieFlatFaceDown?: boolean;
  /** Lively upper-body speaking emphasis when `mouthOpen > 0.05` */
  autoSpeakerLife?: boolean;
  /** Impact frames triggering volume-preserving squash-and-stretch */
  impactFrames?: number[];
}

/**
 * Engine V29 — Pixar / Blender Series Cinema Actor (New Flagship Default!):
 * Upgrades `CinemaActorV24` with EVERY animation studio breakthrough:
 * 1. `smoothPhysics = true` ON BY DEFAULT -> Disney follow-through hair/arm lag + micro-life breathing!
 * 2. `waypoints` -> Automatic C1 Catmull-Rom movement + 100% ZERO-SLIDE ground-locked footsteps + natural lean/banking!
 * 3. `lookAtTarget` -> Real eye-lead head-follow tracking for natural Turkish TV series dialogues!
 * 4. `gkDive` -> True airborne horizontal goalkeeper dive physics (never stiff upright sliding!).
 * 5. `seatLock` -> Guaranteed seated cushion lock (never accidentally stands up on a sofa!).
 */
export const CinemaActorV29: React.FC<CinemaActorV29Props> = ({
  headwear = 'shortQuiff',
  primaryColor,
  shirtColor,
  secondaryColor,
  pantsColor,
  accentColor,
  shoeColor,
  waypoints,
  autoGaitPose = true,
  pose = 'idle',
  blendFromPose,
  blendAlpha,
  poseTimeline,
  gkDive = null,
  lookAtTarget = null,
  lookAtStartFrame = 0,
  seatLock = false,
  lieFlatBack = false,
  lieFlatFaceDown = false,
  autoSpeakerLife = true,
  impactFrames = [],
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  mouthOpen = 0,
  phaseOffset = 0,
  volumeSquashY,
  speechGestures = true,
  smoothPhysics = true,
  ...rest
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const resolvedPrimary = primaryColor ?? shirtColor ?? '#2563eb';
  const resolvedSecondary = secondaryColor ?? pantsColor ?? '#1e293b';
  const resolvedAccent = accentColor ?? shoeColor ?? '#facc15';

  // 1. Evaluate smooth waypoint trajectory + exact ground arc-length (zero treadmill skating!)
  const traj =
    waypoints && waypoints.length > 0
      ? evalWaypointsV29(waypoints, frame, fps, rotation[1])
      : null;

  const basePos: [number, number, number] = traj ? traj.position : position;
  const baseYaw = traj ? traj.autoYaw : rotation[1];

  // 2. Evaluate physical horizontal goalkeeper dive if active
  const diveState = gkDive
    ? evalGkDivePhysicsV29(
        frame,
        gkDive.startFrame,
        gkDive.durationFrames ?? 38,
        gkDive.direction,
        gkDive.reachDistance ?? 3.2,
        gkDive.peakHeight ?? 1.25,
      )
    : null;

  // 3. Resolve pose with 10-frame smooth Quaternion SLERP crossfade
  const timelineState = poseTimeline ? evalPoseTimelineV29(frame, poseTimeline) : null;
  let finalPose = diveState?.isDiving
    ? diveState.pose
    : timelineState
      ? timelineState.pose
      : traj && autoGaitPose && pose === 'idle'
        ? traj.suggestedGait
        : pose;

  // Enforce seated safety when seatLock is enabled
  if (
    seatLock &&
    finalPose !== 'sit' &&
    finalPose !== 'sitBench' &&
    finalPose !== 'sitRelaxed' &&
    finalPose !== 'sitThrone' &&
    finalPose !== 'sitTalkPassionate' &&
    finalPose !== 'sitLaughHard' &&
    finalPose !== 'sitSchemeThink'
  ) {
    finalPose = 'sitTalkPassionate';
  }

  const finalBlendFrom = diveState?.isDiving
    ? null
    : timelineState
      ? timelineState.blendFromPose
      : (blendFromPose ?? null);
  const finalBlendAlpha = diveState?.isDiving
    ? 1
    : timelineState
      ? timelineState.blendAlpha
      : (blendAlpha ?? 1);

  // 4. Lively speaker body emphasis (zero vertical pop when seatLock is active!)
  const speakerLife =
    autoSpeakerLife && !lieFlatBack && !lieFlatFaceDown && !diveState?.isDiving
      ? evalAutoSpeakerLifeV23(frame, mouthOpen, phaseOffset)
      : {bounceY: 0, leanZ: 0, yawOffset: 0, isActive: false};

  const impactSquash =
    impactFrames.length > 0 ? evalSquashImpactV23(frame, impactFrames) : 1.0;

  // 5. Live world-space eye-lead head-follow gaze solver!
  const computedGaze =
    lookAtTarget && !diveState?.isDiving
      ? {
          ...evalLookAtTargetV29(basePos, baseYaw, lookAtTarget),
          elapsedSec: Math.max(0.02, (frame - lookAtStartFrame) / Math.max(1, fps)),
        }
      : rest.gazeTarget ?? null;

  const pitchX = lieFlatBack
    ? -Math.PI / 2
    : lieFlatFaceDown
      ? Math.PI / 2
      : (traj ? traj.accelPitch : 0);
  const rollZ = (diveState ? diveState.rollZ : 0) + (traj ? traj.bankRoll : 0);
  const flatYOffset = lieFlatBack || lieFlatFaceDown ? 0.45 * scale : 0;
  const bounceY = seatLock ? 0 : speakerLife.bounceY;

  return (
    <group
      position={[
        basePos[0] + (diveState ? diveState.offsetX : 0),
        basePos[1] + flatYOffset + bounceY + (diveState ? diveState.offsetY : 0),
        basePos[2] + (seatLock ? 0 : speakerLife.leanZ),
      ]}
      rotation={[
        rotation[0] + pitchX,
        baseYaw + speakerLife.yawOffset,
        rotation[2] + rollZ,
      ]}
    >
      <ModernRobloxCharacter
        {...rest}
        position={[0, 0, 0]}
        rotation={[0, 0, 0]}
        scale={scale}
        headwear={headwear}
        primaryColor={resolvedPrimary}
        secondaryColor={resolvedSecondary}
        accentColor={resolvedAccent}
        pose={finalPose}
        blendFromPose={finalBlendFrom}
        blendAlpha={finalBlendAlpha}
        mouthOpen={mouthOpen}
        phaseOffset={phaseOffset}
        speechGestures={speechGestures}
        smoothPhysics={smoothPhysics}
        autoGaitDistance={traj ? traj.travelDistance : rest.autoGaitDistance}
        autoGaitSpeed={traj ? Math.max(1.2, traj.speed) : rest.autoGaitSpeed}
        gazeTarget={computedGaze}
        volumeSquashY={(volumeSquashY ?? 1) * impactSquash}
      />
    </group>
  );
};
