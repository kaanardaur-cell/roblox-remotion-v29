import {clamp01, type RigPoseState} from './poses';

/**
 * Engine V12 Articulated Limb Limits & Realistic Weight/Stride Solver:
 * - Elbows bend strictly forward/upward (`[-2.35, +0.08]` rad)
 * - Knees bend strictly backward (`[-0.08, +2.15]` rad)
 * - Prevents unnatural hyper-extension or mannequin stiffness!
 */
export function clampElbowAngle(rad: number | undefined): number {
  if (rad === undefined || Number.isNaN(rad)) return 0;
  return Math.max(-2.35, Math.min(0.08, rad));
}

export function clampKneeAngle(rad: number | undefined): number {
  if (rad === undefined || Number.isNaN(rad)) return 0;
  return Math.max(-0.08, Math.min(2.15, rad));
}

/**
 * Evaluates anatomical knee & elbow flexion for natural human walking/running cycles.
 * Trailing/swinging legs bend cleanly at the knee during recovery and straighten for heel strike;
 * arms bend athletically at the elbow proportional to movement speed.
 */
export function evalRealisticStrideJoints(
  phaseRad: number,
  speedNorm: number,
): {
  leftElbowRot: number;
  rightElbowRot: number;
  leftKneeRot: number;
  rightKneeRot: number;
} {
  const s = clamp01(speedNorm);
  const swing = Math.sin(phaseRad);
  const pass = Math.cos(phaseRad);

  // Knee bends most when lifting behind/passing through mid-swing, straightens at contact
  const maxKnee = 0.58 + s * 0.85; // ~33 deg walk -> ~82 deg full sprint!
  const leftKnee = Math.max(0.04, (0.5 - 0.5 * pass + Math.max(0, swing) * 0.45) * maxKnee);
  const rightKnee = Math.max(0.04, (0.5 + 0.5 * pass + Math.max(0, -swing) * 0.45) * maxKnee);

  // Elbows stay softly bent in walk (-0.35 rad) and fold athletically in sprint (-1.30 rad)
  const baseElbow = -0.32 - s * 0.96;
  const elbowPulse = 0.14 + s * 0.18;
  const leftElbow = baseElbow - Math.max(0, -swing) * elbowPulse;
  const rightElbow = baseElbow - Math.max(0, swing) * elbowPulse;

  return {
    leftElbowRot: clampElbowAngle(leftElbow),
    rightElbowRot: clampElbowAngle(rightElbow),
    leftKneeRot: clampKneeAngle(leftKnee),
    rightKneeRot: clampKneeAngle(rightKnee),
  };
}

/**
 * Subtle natural weight & anti-stiffness micro-articulation layer:
 * Adds gentle relaxed elbow micro-bend when arms hang idle so characters never look
 * like rigid T-pose plastic bricks, while preserving deliberate prop-holding angles!
 */
export function applyRealisticWeightV12(
  pose: RigPoseState,
  tSec: number,
  phaseOffset = 0,
): RigPoseState {
  const t = tSec + phaseOffset;
  const breathElbow = Math.sin(t * 2.05 - 0.4) * 0.03;

  const baseLElbow = pose.leftElbowRot !== undefined ? pose.leftElbowRot : -0.14;
  const baseRElbow = pose.rightElbowRot !== undefined ? pose.rightElbowRot : -0.14;
  const baseLKnee = pose.leftKneeRot !== undefined ? pose.leftKneeRot : 0.03;
  const baseRKnee = pose.rightKneeRot !== undefined ? pose.rightKneeRot : 0.03;

  return {
    ...pose,
    leftElbowRot: clampElbowAngle(baseLElbow + breathElbow),
    rightElbowRot: clampElbowAngle(baseRElbow + breathElbow),
    leftKneeRot: clampKneeAngle(baseLKnee),
    rightKneeRot: clampKneeAngle(baseRKnee),
  };
}
