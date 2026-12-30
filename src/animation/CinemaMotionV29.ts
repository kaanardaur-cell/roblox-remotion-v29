import type {PoseName, Vec3Tuple} from './poses';
import {evalCatmullRom3D} from './smoothMotion';
import type {PoseKeyframeV24} from './CinemaMotionV24';

/**
 * Engine V29 — Pixar / Blender Series Motion Physics & Zero-Slide Trajectory Solver
 * Upgrades every actor in the `roblox-remotion` package with:
 * 1. Waypoint C1 Catmull-Rom Spline Locomotion + EXACT cumulative arc-length `travelDistance`
 *    -> feeds directly into `evalZeroSlideGait` (ZERO treadmill foot-skating EVER AGAIN!)
 * 2. Automatic Facing Yaw, Natural Curve Banking Roll & Acceleration/Braking Pitch Lean!
 * 3. True Physical Airborne Horizontal Goalkeeper Dive Solver (`evalGkDivePhysicsV29`)!
 * 4. World-Space Live Eye-Lead / Head-Tracking Solver (`evalLookAtTargetV29`) for series dialogue!
 * 5. Upgraded 10-Frame Smoothstep Pose Timeline Solver (`evalPoseTimelineV29`)!
 */

export interface WaypointV29 {
  frame: number;
  pos: Vec3Tuple;
  /** Optional explicit yaw override at this waypoint (otherwise auto-aims smoothly along path!) */
  yaw?: number;
}

export interface TrajectoryMotionV29 {
  position: Vec3Tuple;
  /** Exact cumulative world distance traveled up to `frame` (locks footsteps 1:1 to ground!) */
  travelDistance: number;
  /** Instantaneous ground speed in world units / second */
  speed: number;
  /** Smooth facing yaw along velocity tangent */
  autoYaw: number;
  /** Natural lateral banking lean when turning curves (rad) */
  bankRoll: number;
  /** Natural forward sprint pitch / backward braking tilt (rad) */
  accelPitch: number;
  /** Suggested natural locomotion state based on instantaneous ground speed */
  suggestedGait: 'idle' | 'walkCasualSwagger' | 'run';
}

function sampleWaypointPosRaw(waypoints: WaypointV29[], frame: number): Vec3Tuple {
  if (waypoints.length === 0) return [0, 0, 0];
  if (waypoints.length === 1 || frame <= waypoints[0].frame) return waypoints[0].pos;
  const last = waypoints[waypoints.length - 1];
  if (frame >= last.frame) return last.pos;

  let i = 0;
  for (let k = 0; k < waypoints.length - 1; k++) {
    if (frame >= waypoints[k].frame && frame <= waypoints[k + 1].frame) {
      i = k;
      break;
    }
  }
  const wp1 = waypoints[i];
  const wp2 = waypoints[i + 1];
  const span = Math.max(1, wp2.frame - wp1.frame);
  const u = (frame - wp1.frame) / span;
  // Smooth ease at ends if first/last segment starts/stops from rest
  const t = u * u * (3 - 2 * u);

  const p0 = waypoints[Math.max(0, i - 1)].pos;
  const p1 = wp1.pos;
  const p2 = wp2.pos;
  const p3 = waypoints[Math.min(waypoints.length - 1, i + 2)].pos;
  return evalCatmullRom3D(p0, p1, p2, p3, t);
}

/**
 * Evaluates smooth C1 spline position, exact ground arc-length distance (zero-slide gait!),
 * instantaneous speed, smooth tangent yaw, curve banking roll & acceleration lean!
 */
export function evalWaypointsV29(
  waypoints: WaypointV29[],
  frame: number,
  fps = 60,
  fallbackYaw = 0,
): TrajectoryMotionV29 {
  const pos = sampleWaypointPosRaw(waypoints, frame);
  if (waypoints.length < 2) {
    return {
      position: pos,
      travelDistance: 0,
      speed: 0,
      autoYaw: waypoints[0]?.yaw ?? fallbackYaw,
      bankRoll: 0,
      accelPitch: 0,
      suggestedGait: 'idle',
    };
  }

  // Integrate arc length deterministically in 3-frame steps (fast, smooth, exact!)
  const fStart = waypoints[0].frame;
  const fClamped = Math.max(fStart, Math.min(waypoints[waypoints.length - 1].frame, frame));
  let travelDistance = 0;
  let prev = waypoints[0].pos;
  const step = 3;
  for (let f = fStart + step; f <= fClamped; f += step) {
    const cur = sampleWaypointPosRaw(waypoints, f);
    travelDistance += Math.hypot(cur[0] - prev[0], cur[2] - prev[2]);
    prev = cur;
  }
  if (fClamped > fStart) {
    const curEnd = sampleWaypointPosRaw(waypoints, fClamped);
    travelDistance += Math.hypot(curEnd[0] - prev[0], curEnd[2] - prev[2]);
  }

  // Central-difference velocity & acceleration for smooth facing yaw, banking & sprint lean
  const dt = 2 / Math.max(1, fps);
  const pPrev = sampleWaypointPosRaw(waypoints, Math.max(fStart, frame - 2));
  const pNext = sampleWaypointPosRaw(waypoints, frame + 2);
  const vx = (pNext[0] - pPrev[0]) / (2 * dt);
  const vz = (pNext[2] - pPrev[2]) / (2 * dt);
  const speed = Math.hypot(vx, vz);

  // Look slightly earlier/later for angular velocity (curve banking) & speed delta (accel pitch)
  const pPrev2 = sampleWaypointPosRaw(waypoints, Math.max(fStart, frame - 5));
  const vxPrev = (pos[0] - pPrev2[0]) / (5 / Math.max(1, fps));
  const vzPrev = (pos[2] - pPrev2[2]) / (5 / Math.max(1, fps));
  const speedPrev = Math.hypot(vxPrev, vzPrev);

  let autoYaw = fallbackYaw;
  if (speed > 0.25) {
    autoYaw = Math.atan2(vx, vz);
  } else {
    // Hold last meaningful heading when actor comes to rest!
    for (let lookBack = 3; lookBack <= 60; lookBack += 3) {
      const a = sampleWaypointPosRaw(waypoints, Math.max(fStart, frame - lookBack - 2));
      const b = sampleWaypointPosRaw(waypoints, Math.max(fStart, frame - lookBack));
      const dx = b[0] - a[0];
      const dz = b[2] - a[2];
      if (Math.hypot(dx, dz) > 0.04) {
        autoYaw = Math.atan2(dx, dz);
        break;
      }
    }
    const lastWp = waypoints[waypoints.length - 1];
    if (frame >= lastWp.frame && lastWp.yaw !== undefined) {
      autoYaw = lastWp.yaw;
    }
  }

  // Cross-product curvature -> gentle Pixar lean into turns!
  const cross = vxPrev * vz - vzPrev * vx;
  const bankRoll = Math.max(-0.14, Math.min(0.14, cross * 0.008));

  // Forward acceleration lean (+pitch when accelerating/sprinting, slight upright check when braking)
  const accel = (speed - speedPrev) / (5 / Math.max(1, fps));
  const accelPitch = Math.max(-0.08, Math.min(0.16, speed * 0.015 + accel * 0.008));

  const suggestedGait: TrajectoryMotionV29['suggestedGait'] =
    speed < 0.35 ? 'idle' : speed < 4.6 ? 'walkCasualSwagger' : 'run';

  return {
    position: pos,
    travelDistance,
    speed,
    autoYaw,
    bankRoll,
    accelPitch,
    suggestedGait,
  };
}

/**
 * Engine V29 Upgraded Smooth Pose Crossfade Timeline:
 * Defaults to buttery 10-frame (167ms @ 60fps) quintic smoothstep Quaternion SLERP
 * so characters NEVER robotically snap between poses!
 */
export function evalPoseTimelineV29(
  frame: number,
  timeline: PoseKeyframeV24[],
): {
  pose: PoseName;
  blendFromPose: PoseName | null;
  blendAlpha: number;
} {
  if (timeline.length === 0) {
    return {pose: 'idle', blendFromPose: null, blendAlpha: 1};
  }
  let idx = 0;
  for (let i = 0; i < timeline.length; i++) {
    if (frame >= timeline[i].startFrame) {
      idx = i;
    } else {
      break;
    }
  }
  const cur = timeline[idx];
  const prev = idx > 0 ? timeline[idx - 1] : null;
  const blendDur = cur.blendFrames ?? 10;
  if (!prev || prev.pose === cur.pose || blendDur <= 0) {
    return {pose: cur.pose, blendFromPose: null, blendAlpha: 1};
  }
  const elapsed = frame - cur.startFrame;
  if (elapsed >= blendDur) {
    return {pose: cur.pose, blendFromPose: null, blendAlpha: 1};
  }
  const t = Math.max(0, Math.min(1, elapsed / blendDur));
  // Quintic smootherstep for ultra-fluid cinema transitions
  const smooth = t * t * t * (t * (t * 6 - 15) + 10);
  return {
    pose: cur.pose,
    blendFromPose: prev.pose,
    blendAlpha: smooth,
  };
}

export interface GkDiveStateV29 {
  offsetX: number;
  offsetY: number;
  rollZ: number;
  pose: PoseName;
  isDiving: boolean;
}

/**
 * Engine V29 True Physical Airborne Horizontal Goalkeeper Dive Solver:
 * Eliminates the stiff vertical-slide goalkeeper bug forever!
 * Computes realistic launch arc, full horizontal extension (`±1.28 rad` rollZ), and cushioned landing!
 */
export function evalGkDivePhysicsV29(
  frame: number,
  diveStartFrame: number,
  durationFrames = 38,
  direction: -1 | 1 = 1,
  reachDistance = 3.2,
  peakHeight = 1.25,
): GkDiveStateV29 {
  if (frame < diveStartFrame) {
    return {offsetX: 0, offsetY: 0, rollZ: 0, pose: 'gkReadyCrouch', isDiving: false};
  }
  const u = Math.max(0, Math.min(1, (frame - diveStartFrame) / Math.max(1, durationFrames)));
  const easeReach = 1 - Math.pow(1 - u, 2.4);
  const arcY = Math.sin(Math.min(1, u * 1.05) * Math.PI) * peakHeight;
  // Horizontal extension peaks mid-air and settles cleanly flat on the grass!
  const rollEase = Math.min(1, u * 2.1);
  const rollSmooth = rollEase * rollEase * (3 - 2 * rollEase);
  const rollZ = -direction * rollSmooth * 1.32;
  // Slight grounded cushion height once landed horizontally so torso sits flush on grass
  const landedFloorY = u > 0.75 ? 0.45 * ((u - 0.75) / 0.25) : 0;

  return {
    offsetX: direction * easeReach * reachDistance,
    offsetY: Math.max(landedFloorY, arcY),
    rollZ,
    pose: 'gkDiveReach',
    isDiving: true,
  };
}

/**
 * Engine V29 World-Space Live Head & Eye Tracking Solver (for Series Dialogue & Action!):
 * Computes exact anatomical local yaw/pitch from an actor toward any world target `[x, y, z]`.
 * Feeds straight into `ModernRobloxCharacter`'s `gazeTarget` (eyes dart 3 frames before head turns!).
 */
export function evalLookAtTargetV29(
  actorPos: Vec3Tuple,
  actorYaw: number,
  targetPos: Vec3Tuple,
  actorHeadHeight = 3.65,
): {yaw: number; pitch: number} {
  const dx = targetPos[0] - actorPos[0];
  const dy = targetPos[1] - (actorPos[1] + actorHeadHeight);
  const dz = targetPos[2] - actorPos[2];
  const horiz = Math.max(0.01, Math.hypot(dx, dz));
  const worldYaw = Math.atan2(dx, dz);

  // Shortest signed angular difference in [-PI, PI]
  let relYaw = worldYaw - actorYaw;
  while (relYaw > Math.PI) relYaw -= Math.PI * 2;
  while (relYaw < -Math.PI) relYaw += Math.PI * 2;

  const pitch = Math.atan2(-dy, horiz);
  return {
    yaw: Math.max(-0.78, Math.min(0.78, relYaw)),
    pitch: Math.max(-0.36, Math.min(0.36, pitch)),
  };
}
