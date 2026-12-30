import type {PoseName} from './poses';
import {clamp01} from './poses';

export interface PathWaypointV14 {
  frame: number;
  pos: [number, number]; // [x, z] on ground plane
  /** Optional explicit facing yaw (radians) while stationary at this waypoint */
  facingYaw?: number;
  /** Optional easing curve for arriving at this waypoint (default: 'smooth') */
  easing?: 'linear' | 'smooth';
}

export interface CharacterLocomotionStateV14 {
  position: [number, number, number]; // [x, 0, z]
  x: number;
  z: number;
  facingYaw: number;
  distanceTraveled: number;
  speed: number; // world units / second
  isMoving: boolean;
  isRunning: boolean;
  /** Automatically picks 'idle', 'walk', or 'run' based on actual velocity! */
  autoPose: PoseName;
  /** Ready to pass directly into ModernRobloxCharacter.autoGaitDistance */
  autoGaitDistance: number;
  /** Ready to pass directly into ModernRobloxCharacter.autoGaitSpeed */
  autoGaitSpeed: number;
  /** Normalized step cycle phase (useful for spawning footstep dust puffs on ground contact!) */
  footstepPulse: number;
}

function smoothstep01(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * clamp01(t);
}

function sampleRawPos(waypoints: PathWaypointV14[], frame: number): [number, number] {
  if (waypoints.length === 0) return [0, 0];
  if (waypoints.length === 1 || frame <= waypoints[0].frame) {
    return [waypoints[0].pos[0], waypoints[0].pos[1]];
  }
  const last = waypoints[waypoints.length - 1];
  if (frame >= last.frame) {
    return [last.pos[0], last.pos[1]];
  }

  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const span = Math.max(1, b.frame - a.frame);
      const rawT = (frame - a.frame) / span;
      const t = b.easing === 'linear' ? rawT : smoothstep01(rawT);
      return [
        a.pos[0] + (b.pos[0] - a.pos[0]) * t,
        a.pos[1] + (b.pos[1] - a.pos[1]) * t,
      ];
    }
  }
  return [last.pos[0], last.pos[1]];
}

/**
 * Engine V14 Zero-Slide Deterministic Path Locomotion Evaluator:
 * Integrates exact world distance along `waypoints`, locks stride phase to actual ground
 * travel (zero foot sliding / moonwalking!), smoothly rotates `facingYaw` toward movement
 * direction (zero crab-walking!), and auto-selects `idle` / `walk` / `run`.
 */
export function evalCharacterPath(
  waypoints: PathWaypointV14[],
  frame: number,
  fps = 60,
  runSpeedThreshold = 4.6,
): CharacterLocomotionStateV14 {
  const [x, z] = sampleRawPos(waypoints, frame);

  // Deterministically integrate true arc length from first waypoint up to `frame`
  const startF = waypoints.length > 0 ? waypoints[0].frame : 0;
  let dist = 0;
  if (frame > startF && waypoints.length > 1) {
    let prev = sampleRawPos(waypoints, startF);
    const step = 2; // 2-frame integration gives sub-millimeter precision & O(N) fast speed
    for (let f = startF + step; f < frame; f += step) {
      const cur = sampleRawPos(waypoints, f);
      dist += Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
      prev = cur;
    }
    dist += Math.hypot(x - prev[0], z - prev[1]);
  }

  // Instantaneous velocity via symmetric finite difference
  const pPrev = sampleRawPos(waypoints, Math.max(0, frame - 1));
  const pNext = sampleRawPos(waypoints, frame + 1);
  const vx = ((pNext[0] - pPrev[0]) * fps) / 2;
  const vz = ((pNext[1] - pPrev[1]) * fps) / 2;
  const speed = Math.hypot(vx, vz);
  const isMoving = speed > 0.16;
  const isRunning = speed >= runSpeedThreshold;

  // Smooth facing yaw derived from velocity direction (or explicit waypoint facingYaw when stopped)
  let facingYaw = waypoints[0]?.facingYaw ?? 0;
  if (isMoving) {
    const targetYaw = Math.atan2(vx, vz);
    // Look 4 frames back to smooth sharp turns
    const pBackPrev = sampleRawPos(waypoints, Math.max(0, frame - 5));
    const pBackNext = sampleRawPos(waypoints, Math.max(0, frame - 3));
    const bvx = pBackNext[0] - pBackPrev[0];
    const bvz = pBackNext[1] - pBackPrev[1];
    if (Math.hypot(bvx, bvz) > 0.005) {
      facingYaw = lerpAngle(Math.atan2(bvx, bvz), targetYaw, 0.55);
    } else {
      facingYaw = targetYaw;
    }
  } else {
    // Hold last movement heading or explicit waypoint facingYaw when stopped
    for (let i = waypoints.length - 1; i >= 0; i--) {
      if (frame >= waypoints[i].frame) {
        if (waypoints[i].facingYaw !== undefined) {
          facingYaw = waypoints[i].facingYaw!;
        } else if (i > 0) {
          const dx = waypoints[i].pos[0] - waypoints[i - 1].pos[0];
          const dz = waypoints[i].pos[1] - waypoints[i - 1].pos[1];
          if (Math.hypot(dx, dz) > 0.02) {
            facingYaw = Math.atan2(dx, dz);
          }
        }
        break;
      }
    }
  }

  const autoPose: PoseName = !isMoving ? 'idle' : isRunning ? 'run' : 'walk';
  const strideLen = 2.35 + clamp01(speed / 7.5) * 1.15;
  const phase = (dist / strideLen) * Math.PI * 2;
  const footstepPulse = isMoving ? Math.pow(Math.abs(Math.sin(phase)), 6.0) : 0;

  return {
    position: [x, 0, z],
    x,
    z,
    facingYaw,
    distanceTraveled: dist,
    speed,
    isMoving,
    isRunning,
    autoPose,
    autoGaitDistance: dist,
    autoGaitSpeed: Math.max(0.5, speed),
    footstepPulse,
  };
}

/**
 * Computes natural clamped head & eye angles so a character automatically looks
 * at another character, prop, or the camera in world space!
 */
export function computeLookAtAngles(
  selfPos: [number, number, number],
  selfYaw: number,
  targetPos: [number, number, number],
): {
  headLookAtYaw: number;
  headLookAtPitch: number;
  eyeLook: [number, number];
} {
  const dx = targetPos[0] - selfPos[0];
  const dy = targetPos[1] - (selfPos[1] + 3.4);
  const dz = targetPos[2] - selfPos[2];
  const horiz = Math.max(0.05, Math.hypot(dx, dz));
  const worldYaw = Math.atan2(dx, dz);

  let relYaw = ((worldYaw - selfYaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  if (relYaw < -Math.PI) relYaw += Math.PI * 2;

  const headYaw = Math.max(-0.68, Math.min(0.68, relYaw * 0.72));
  const rawPitch = -Math.atan2(dy, horiz);
  const headPitch = Math.max(-0.45, Math.min(0.45, rawPitch * 0.65));

  // Eyes lead the remaining yaw/pitch naturally!
  const eyeX = Math.max(-0.85, Math.min(0.85, (relYaw - headYaw) * 1.4));
  const eyeY = Math.max(-0.65, Math.min(0.65, -rawPitch * 0.8));

  return {
    headLookAtYaw: headYaw,
    headLookAtPitch: headPitch,
    eyeLook: [eyeX, eyeY],
  };
}

/**
 * Helper for buttery Quaternion SLERP pose crossfades on any state switch (e.g. walk -> bumpRecoil -> idle).
 */
export function evalAutoCrossfade(
  prevPose: PoseName,
  switchFrame: number,
  frame: number,
  blendDurationFrames = 10,
): {blendFromPose: PoseName | null; blendAlpha: number} {
  const elapsed = frame - switchFrame;
  if (elapsed < 0 || elapsed >= blendDurationFrames) {
    return {blendFromPose: null, blendAlpha: 1};
  }
  return {
    blendFromPose: prevPose,
    blendAlpha: clamp01(elapsed / Math.max(1, blendDurationFrames)),
  };
}
