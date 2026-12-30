import * as THREE from 'three';
import {clamp01, type RigPoseState, type Vec3Tuple} from './poses';
import {evalRealisticStrideJoints} from './realisticMotionV12';

// Reusable scratch objects (zero per-frame GC churn while remaining 100% deterministic)
const _eA = new THREE.Euler(0, 0, 0, 'XYZ');
const _eB = new THREE.Euler(0, 0, 0, 'XYZ');
const _qA = new THREE.Quaternion();
const _qB = new THREE.Quaternion();
const _qOut = new THREE.Quaternion();
const _eOut = new THREE.Euler(0, 0, 0, 'XYZ');

/**
 * Quaternion SLERP between two Euler XYZ rotation tuples.
 * Eliminates gimbal wobble and awkward arcs on large joint transitions.
 */
export function slerpEuler(a: Vec3Tuple, b: Vec3Tuple, alpha: number): Vec3Tuple {
  const t = clamp01(alpha);
  if (t <= 0) return [a[0], a[1], a[2]];
  if (t >= 1) return [b[0], b[1], b[2]];

  _eA.set(a[0], a[1], a[2], 'XYZ');
  _eB.set(b[0], b[1], b[2], 'XYZ');
  _qA.setFromEuler(_eA);
  _qB.setFromEuler(_eB);
  _qOut.copy(_qA).slerp(_qB, t);
  _eOut.setFromQuaternion(_qOut, 'XYZ');
  return [_eOut.x, _eOut.y, _eOut.z];
}

function lerpVec3(a: Vec3Tuple, b: Vec3Tuple, alpha: number): Vec3Tuple {
  const t = clamp01(alpha);
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

/**
 * Engine V9 Smooth Pose Blending using Quaternion SLERP on every rotational joint
 * plus smooth cubic-hermite position blending.
 */
function lerpOptNum(a: number | undefined, b: number | undefined, alpha: number): number | undefined {
  if (a === undefined && b === undefined) return undefined;
  return (a ?? 0) + ((b ?? 0) - (a ?? 0)) * alpha;
}

export function blendPosesSmooth(
  poseA: RigPoseState,
  poseB: RigPoseState,
  alpha: number,
): RigPoseState {
  const t = clamp01(alpha);
  // Subtle smoothstep S-curve for buttery easing at start & end of crossfade
  const s = t * t * (3 - 2 * t);
  return {
    torsoPosOffset: lerpVec3(poseA.torsoPosOffset, poseB.torsoPosOffset, s),
    torsoRot: slerpEuler(poseA.torsoRot, poseB.torsoRot, s),
    neckRot: slerpEuler(poseA.neckRot, poseB.neckRot, s),
    leftShoulderRot: slerpEuler(poseA.leftShoulderRot, poseB.leftShoulderRot, s),
    rightShoulderRot: slerpEuler(poseA.rightShoulderRot, poseB.rightShoulderRot, s),
    leftHipRot: slerpEuler(poseA.leftHipRot, poseB.leftHipRot, s),
    rightHipRot: slerpEuler(poseA.rightHipRot, poseB.rightHipRot, s),
    leftElbowRot: lerpOptNum(poseA.leftElbowRot, poseB.leftElbowRot, s),
    rightElbowRot: lerpOptNum(poseA.rightElbowRot, poseB.rightElbowRot, s),
    leftKneeRot: lerpOptNum(poseA.leftKneeRot, poseB.leftKneeRot, s),
    rightKneeRot: lerpOptNum(poseA.rightKneeRot, poseB.rightKneeRot, s),
  };
}

/**
 * Analytical closed-form damped harmonic spring solver (100% deterministic for any frame).
 * Supports under-damped (bouncy overshoot) and critically damped (silky settle) springs.
 */
export function evalDampedSpring(
  elapsedSec: number,
  from: number,
  to: number,
  stiffness = 190,
  damping = 16,
): number {
  if (elapsedSec <= 0) return from;
  const delta = to - from;
  if (Math.abs(delta) < 1e-6) return to;

  const w0 = Math.sqrt(Math.max(1, stiffness));
  const zeta = damping / (2 * w0);

  let decayFactor: number;
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    const e = Math.exp(-zeta * w0 * elapsedSec);
    decayFactor = e * (Math.cos(wd * elapsedSec) + ((zeta * w0) / wd) * Math.sin(wd * elapsedSec));
  } else {
    const e = Math.exp(-w0 * elapsedSec);
    decayFactor = e * (1 + w0 * elapsedSec);
  }
  return to - delta * decayFactor;
}

/**
 * Smooth C1-continuous Catmull-Rom 3D spline evaluation between p1 and p2
 * using neighboring control points p0 and p3 (eliminates sharp linear corners!).
 */
export function evalCatmullRom3D(
  p0: Vec3Tuple,
  p1: Vec3Tuple,
  p2: Vec3Tuple,
  p3: Vec3Tuple,
  tRaw: number,
): Vec3Tuple {
  const t = clamp01(tRaw);
  const t2 = t * t;
  const t3 = t2 * t;

  const evalAxis = (v0: number, v1: number, v2: number, v3: number) =>
    0.5 *
    (2 * v1 +
      (-v0 + v2) * t +
      (2 * v0 - 5 * v1 + 4 * v2 - v3) * t2 +
      (-v0 + 3 * v1 - 3 * v2 + v3) * t3);

  return [
    evalAxis(p0[0], p1[0], p2[0], p3[0]),
    evalAxis(p0[1], p1[1], p2[1], p3[1]),
    evalAxis(p0[2], p1[2], p2[2], p3[2]),
  ];
}

export interface FollowThroughResult {
  pose: RigPoseState;
  /** Subtle spring-damped secondary lag rotation for HairMount / hats / capes */
  hairSwayRot: Vec3Tuple;
}

/**
 * Disney Follow-Through & Overlapping Action solver:
 * - Torso leads at frame `f`
 * - Head/Neck trails smoothly by `headLagFrames` (default 2.5 frames)
 * - Arms trail by `armLagFrames` (default 3.5 frames)
 * - Legs trail slightly by `legLagFrames` (default 1.5 frames)
 * - Hair/Hat receives velocity-driven inertial sway from torso & neck delta!
 */
export function evalFollowThroughPose(
  sampleAtFrame: (f: number) => RigPoseState,
  frame: number,
  opts?: {
    headLagFrames?: number;
    armLagFrames?: number;
    legLagFrames?: number;
  },
): FollowThroughResult {
  const headLag = opts?.headLagFrames ?? 2.5;
  const armLag = opts?.armLagFrames ?? 3.5;
  const legLag = opts?.legLagFrames ?? 1.5;

  const pNow = sampleAtFrame(frame);
  const pHead = sampleAtFrame(Math.max(0, frame - headLag));
  const pArm = sampleAtFrame(Math.max(0, frame - armLag));
  const pLeg = sampleAtFrame(Math.max(0, frame - legLag));
  const pPrev = sampleAtFrame(Math.max(0, frame - 4.5));

  // Derive inertial hair/hat secondary bounce from recent torso+head velocity
  const velY = pNow.torsoPosOffset[1] - pPrev.torsoPosOffset[1];
  const velYaw = (pNow.torsoRot[1] + pNow.neckRot[1]) - (pPrev.torsoRot[1] + pPrev.neckRot[1]);
  const velPitch = (pNow.torsoRot[0] + pNow.neckRot[0]) - (pPrev.torsoRot[0] + pPrev.neckRot[0]);

  const hairSwayRot: Vec3Tuple = [
    Math.max(-0.22, Math.min(0.22, -velY * 0.45 - velPitch * 0.35)),
    Math.max(-0.25, Math.min(0.25, -velYaw * 0.42)),
    Math.max(-0.18, Math.min(0.18, velYaw * 0.2)),
  ];

  return {
    pose: {
      torsoPosOffset: pNow.torsoPosOffset,
      torsoRot: pNow.torsoRot,
      neckRot: pHead.neckRot,
      leftShoulderRot: pArm.leftShoulderRot,
      rightShoulderRot: pArm.rightShoulderRot,
      leftHipRot: pLeg.leftHipRot,
      rightHipRot: pLeg.rightHipRot,
      leftElbowRot: pArm.leftElbowRot,
      rightElbowRot: pArm.rightElbowRot,
      leftKneeRot: pLeg.leftKneeRot,
      rightKneeRot: pLeg.rightKneeRot,
    },
    hairSwayRot,
  };
}

/**
 * Continuous organic micro-life layer (subtle breathing + figure-8 idle weight shift)
 * so characters NEVER look mathematically frozen between beats.
 */
export function applyMicroLifeLayer(
  base: RigPoseState,
  tSec: number,
  phaseOffset = 0,
  intensity = 1.0,
): RigPoseState {
  const t = tSec + phaseOffset;
  const breath = Math.sin(t * 2.05) * 0.032 * intensity;
  const weightSwayZ = Math.sin(t * 1.15) * 0.028 * intensity;
  const microHeadYaw = Math.sin(t * 0.78 + 0.6) * 0.038 * intensity;
  const microHeadPitch = Math.cos(t * 1.35) * 0.022 * intensity;
  const shoulderBreath = Math.sin(t * 2.05 - 0.35) * 0.035 * intensity;

  return {
    torsoPosOffset: [
      base.torsoPosOffset[0],
      base.torsoPosOffset[1] + breath,
      base.torsoPosOffset[2],
    ],
    torsoRot: [
      base.torsoRot[0] + breath * 0.4,
      base.torsoRot[1],
      base.torsoRot[2] + weightSwayZ,
    ],
    neckRot: [
      base.neckRot[0] + microHeadPitch,
      base.neckRot[1] + microHeadYaw,
      base.neckRot[2] - weightSwayZ * 0.5,
    ],
    leftShoulderRot: [
      base.leftShoulderRot[0],
      base.leftShoulderRot[1],
      base.leftShoulderRot[2] - shoulderBreath,
    ],
    rightShoulderRot: [
      base.rightShoulderRot[0],
      base.rightShoulderRot[1],
      base.rightShoulderRot[2] + shoulderBreath,
    ],
    leftHipRot: base.leftHipRot,
    rightHipRot: base.rightHipRot,
    leftElbowRot: base.leftElbowRot,
    rightElbowRot: base.rightElbowRot,
    leftKneeRot: base.leftKneeRot,
    rightKneeRot: base.rightKneeRot,
  };
}

/**
 * Distance-Locked Zero-Foot-Slide Walk/Run Gait Generator.
 * Ties stride phase directly to actual world distance traveled so feet NEVER slide on the floor!
 */
export function evalZeroSlideGait(
  distanceTraveled: number,
  speedUnitsPerSec: number,
  strideLength?: number,
): RigPoseState {
  const speedNorm = clamp01(speedUnitsPerSec / 7.5);
  // Calibrated to v13Compact (0.86x) Roblox leg length so 1 full stride cycle matches real world distance!
  const calibratedStride = strideLength ?? (2.35 + speedNorm * 1.15);
  const phase = (distanceTraveled / Math.max(0.5, calibratedStride)) * Math.PI * 2;
  const swing = Math.sin(phase);
  const doubleBounce = Math.abs(Math.cos(phase)); // peaks at passing pose, stays >= 0 on contact (zero floor sink!)

  const legAmp = 0.28 + speedNorm * 0.66;
  const armAmp = 0.24 + speedNorm * 0.62;
  const leanFwd = 0.04 + speedNorm * 0.2;
  const counterTwist = -swing * (0.06 + speedNorm * 0.11);
  const hipBounce = doubleBounce * (0.07 + speedNorm * 0.13);

  const strideJoints = evalRealisticStrideJoints(phase, speedNorm);
  return {
    torsoPosOffset: [0, hipBounce, 0],
    torsoRot: [leanFwd, counterTwist, Math.cos(phase) * 0.032 * (0.4 + speedNorm)],
    neckRot: [-leanFwd * 0.55, -counterTwist * 0.65, 0],
    // Positive Z on left shoulder & negative Z on right shoulder keep arms cleanly outside torso!
    leftShoulderRot: [swing * armAmp, 0, 0.09 + speedNorm * 0.05],
    rightShoulderRot: [-swing * armAmp, 0, -0.09 - speedNorm * 0.05],
    leftHipRot: [-swing * legAmp, 0, 0],
    rightHipRot: [swing * legAmp, 0, 0],
    leftElbowRot: strideJoints.leftElbowRot,
    rightElbowRot: strideJoints.rightElbowRot,
    leftKneeRot: strideJoints.leftKneeRot,
    rightKneeRot: strideJoints.rightKneeRot,
  };
}

/**
 * True Disney volume-preserving squash-and-stretch scale vector:
 * stretchY > 1 stretches tall & narrows horizontally; stretchY < 1 squashes wide & short.
 */
export function evalVolumePreservingSquash(stretchY: number): Vec3Tuple {
  const sy = Math.max(0.68, Math.min(1.38, stretchY));
  const sXZ = 1 / Math.sqrt(sy);
  return [sXZ, sy, sXZ];
}

/**
 * Eye-Leads-Head Gaze Solver:
 * Eyes dart smoothly to target first (~0.06s), then the head follows with spring inertia (~0.24s).
 */
export function evalEyeLeadHeadFollow(
  targetYaw: number,
  targetPitch: number,
  elapsedSec: number,
): {
  eyeLook: [number, number];
  headYaw: number;
  headPitch: number;
} {
  // Fast crisp eye saccade
  const eyeProgress = clamp01(evalDampedSpring(elapsedSec, 0, 1, 520, 38));
  // Smooth spring-damped head follow lagging behind eyes
  const headProgress = evalDampedSpring(Math.max(0, elapsedSec - 0.045), 0, 1, 140, 16);

  const headYaw = targetYaw * headProgress;
  const headPitch = targetPitch * headProgress;

  // Residual angle that eyes lead ahead of head, mapped cleanly to [-1, 1]
  const eyeLeadYaw = targetYaw * eyeProgress - headYaw * 0.55;
  const eyeLeadPitch = targetPitch * eyeProgress - headPitch * 0.55;

  return {
    eyeLook: [
      Math.max(-1, Math.min(1, eyeLeadYaw * 1.45)),
      Math.max(-1, Math.min(1, eyeLeadPitch * 1.45)),
    ],
    headYaw,
    headPitch,
  };
}
