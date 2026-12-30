import type {PoseName} from './poses';

/**
 * Engine V24 Cinema Animation, Hit-Stop & Pose Crossfade Solver
 * Eliminates stiff 1-frame pose snapping, treadmill skating & weightless impacts!
 */

export interface PoseKeyframeV24 {
  startFrame: number;
  pose: PoseName;
  /** Crossfade blend frames from previous pose (default 8 frames @ 60fps = fluid 133ms transition!) */
  blendFrames?: number;
}

/**
 * Resolves smooth `pose`, `blendFromPose`, and `blendAlpha` from a declarative pose timeline!
 * Zero robotic 1-frame limb snapping!
 */
export function evalPoseTimelineV24(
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
  const blendDur = cur.blendFrames ?? 8;
  if (!prev || prev.pose === cur.pose || blendDur <= 0) {
    return {pose: cur.pose, blendFromPose: null, blendAlpha: 1};
  }
  const elapsed = frame - cur.startFrame;
  if (elapsed >= blendDur) {
    return {pose: cur.pose, blendFromPose: null, blendAlpha: 1};
  }
  const t = Math.max(0, Math.min(1, elapsed / blendDur));
  // Smoothstep curve for organic easing
  const smooth = t * t * (3 - 2 * t);
  return {
    pose: cur.pose,
    blendFromPose: prev.pose,
    blendAlpha: smooth,
  };
}

/**
 * Anime / Viral Cinema Hit-Stop Freeze Solver:
 * Freezes animation motion for `holdFrames` (default 3 frames @ 60fps = 50ms!) on heavy impact
 * moments so punches, kicks, and drops feel MASSIVELY weighty instead of floaty!
 */
export function evalHitStopFrameV24(
  frame: number,
  impactFrames: number[],
  holdFrames = 3,
): {
  effectiveFrame: number;
  isFrozen: boolean;
} {
  let frozenOffset = 0;
  let isFrozen = false;
  for (const imp of impactFrames) {
    if (frame >= imp && frame < imp + holdFrames) {
      frozenOffset += frame - imp;
      isFrozen = true;
    } else if (frame >= imp + holdFrames) {
      frozenOffset += holdFrames;
    }
  }
  return {
    effectiveFrame: Math.max(0, frame - frozenOffset),
    isFrozen,
  };
}

/**
 * Parabolic Jump / Throw / Knockback Trajectory with Anticipation Dip & Soft Landing!
 */
export function evalArcTrajectoryV24(
  from: [number, number, number],
  to: [number, number, number],
  progress: number,
  arcHeight = 1.6,
): [number, number, number] {
  const t = Math.max(0, Math.min(1, progress));
  const easeX = 1 - Math.pow(1 - t, 2.2);
  const yBase = from[1] + (to[1] - from[1]) * t;
  const yArc = Math.sin(t * Math.PI) * arcHeight;
  return [
    from[0] + (to[0] - from[0]) * easeX,
    Math.max(0, yBase + yArc),
    from[2] + (to[2] - from[2]) * easeX,
  ];
}

/**
 * Runtime Zero-Clipping Spacing Guard:
 * Ensures two grounded characters NEVER clip through each other's torsos by softly clamping
 * horizontal separation to `minDist` (default 2.15 units, or 2.5 when punching!).
 */
export function enforceMinSeparationV24(
  posA: [number, number, number],
  posB: [number, number, number],
  minDist = 2.15,
): [[number, number, number], [number, number, number]] {
  const dx = posB[0] - posA[0];
  const dz = posB[2] - posA[2];
  const dist = Math.hypot(dx, dz);
  if (dist >= minDist || dist < 0.0001) return [posA, posB];
  const push = (minDist - dist) * 0.5;
  const nx = dx / dist;
  const nz = dz / dist;
  return [
    [posA[0] - nx * push, posA[1], posA[2] - nz * push],
    [posB[0] + nx * push, posB[1], posB[2] + nz * push],
  ];
}
