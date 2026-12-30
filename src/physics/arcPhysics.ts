import type {Vec3Tuple} from '../animation/poses';

export interface BounceArcState {
  position: Vec3Tuple;
  rotation: Vec3Tuple;
  bounceCount: number;
  justBounced: boolean;
}

/**
 * Pure deterministic parabolic bounce solver for thrown props, crowns, cash, or launched characters.
 * Guarantees `position[1] >= floorY` on every frame.
 */
export function evaluateBounceArc(
  elapsedSec: number,
  startPos: Vec3Tuple,
  initialVel: Vec3Tuple,
  gravity = -24.0,
  floorY = 0.05,
  restitution = 0.58,
): BounceArcState {
  if (elapsedSec <= 0) {
    return {
      position: [startPos[0], Math.max(floorY, startPos[1]), startPos[2]],
      rotation: [0, 0, 0],
      bounceCount: 0,
      justBounced: false,
    };
  }

  const g = Math.abs(gravity);
  const dtStep = 1 / 120;
  const steps = Math.min(1800, Math.floor(elapsedSec / dtStep));

  let x = startPos[0];
  let y = Math.max(floorY, startPos[1]);
  let z = startPos[2];
  let vx = initialVel[0];
  let vy = initialVel[1];
  let vz = initialVel[2];
  let bounceCount = 0;
  let lastBounceStep = -99;

  for (let s = 0; s < steps; s++) {
    vy -= g * dtStep;
    x += vx * dtStep;
    y += vy * dtStep;
    z += vz * dtStep;
    if (y <= floorY) {
      y = floorY;
      if (vy < -0.6) {
        vy = -vy * restitution;
        vx *= 0.84;
        vz *= 0.84;
        bounceCount++;
        lastBounceStep = s;
      } else {
        vy = 0;
        vx *= 0.94;
        vz *= 0.94;
      }
    }
  }

  const justBounced = steps - lastBounceStep <= 3 && bounceCount > 0;
  const airSpin = bounceCount < 3 ? elapsedSec * 5.2 : 0;

  return {
    position: [x, y, z],
    rotation: [airSpin, airSpin * 0.6, airSpin * 0.4],
    bounceCount,
    justBounced,
  };
}

export interface RagdollTumbleState {
  position: Vec3Tuple;
  rotation: Vec3Tuple;
  poseAlpha: number;
  bounceCount: number;
}

/**
 * Deterministic slapstick ragdoll knockback: character cartwheels through the air,
 * bounces cleanly on `floorY` (never sinking), and skids to a comical stop.
 */
export function evaluateRagdollTumble(
  elapsedSec: number,
  startPos: Vec3Tuple,
  impulseVel: Vec3Tuple,
  floorY = 0.05,
): RagdollTumbleState {
  const arc = evaluateBounceArc(elapsedSec, startPos, impulseVel, -28.0, floorY, 0.45);
  const spinDecay = Math.max(0, 1 - arc.bounceCount * 0.35);
  const tumbleX = elapsedSec * 7.5 * spinDecay;
  const tumbleZ = elapsedSec * 4.8 * spinDecay;
  const poseAlpha = Math.min(1, elapsedSec * 2.5);

  return {
    position: arc.position,
    rotation: [tumbleX, elapsedSec * 2.2 * spinDecay, tumbleZ],
    poseAlpha,
    bounceCount: arc.bounceCount,
  };
}
