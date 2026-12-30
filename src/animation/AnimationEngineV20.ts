import {clamp01, type RigPoseState, type Vec3Tuple} from './poses';

/**
 * Engine V20 — 12 Principles of Animation Deterministic Motion Toolkit
 * Zero Math.random(), 100% frame-reproducible for Remotion 60fps rendering!
 */

/**
 * Anticipation + Snappy Action + Elastic Overshoot curve (0 -> dip negative -> overshoot > 1 -> settle at 1).
 * Ideal for dramatic zooms, jumps, punches, hand pops, and viral transitions!
 */
export function evalAnticipationOvershoot(
  progressRaw: number,
  anticipationAmt = 0.16,
  overshootAmt = 0.14,
): number {
  const t = clamp01(progressRaw);
  if (t < 0.22) {
    // Wind-up dip in opposite direction (Anticipation)
    const u = t / 0.22;
    return -Math.sin(u * Math.PI) * anticipationAmt;
  }
  const u = (t - 0.22) / 0.78;
  // Fast acceleration + damped spring overshoot settle
  const settle = 1 - Math.exp(-6.2 * u) * Math.cos(u * Math.PI * 2.15);
  return settle + Math.sin(Math.min(1, u * 1.6) * Math.PI) * overshootAmt * (1 - u);
}

/**
 * Volume-Preserving Beat Squash & Stretch (sx = sz = 1 / sqrt(sy))
 * Syncs character bounce cleanly to song BPM and/or audio RMS!
 */
export function evalBeatBounceV20(
  frame: number,
  fps = 60,
  bpm = 128,
  beatRms = 0,
  intensity = 0.11,
): {scale: Vec3Tuple; liftY: number; beatPhase: number} {
  const sec = frame / Math.max(1, fps);
  const beats = (sec * bpm) / 60;
  const phase = beats - Math.floor(beats);
  // Crisp down-squash on beat hit (phase ~ 0.0..0.18), elastic stretch on rebound (phase ~ 0.2..0.55)
  const hit = Math.exp(-phase * 10);
  const rebound = Math.sin(Math.min(1, phase * 1.8) * Math.PI);
  const rmsBoost = 1 + Math.min(1, beatRms) * 0.55;
  const sy = Math.max(
    0.78,
    Math.min(1.24, 1 - hit * intensity * rmsBoost + rebound * intensity * 0.85 * rmsBoost),
  );
  const sxz = 1 / Math.sqrt(sy);
  const liftY = Math.max(0, rebound * 0.16 * rmsBoost);
  return {
    scale: [sxz, sy, sxz],
    liftY,
    beatPhase: phase,
  };
}

/**
 * Secondary Motion & Follow-Through Layer:
 * Computes rotational inertia lag on neck, shoulders, and torso counter-twist from velocity delta
 * between `currPose` and `prevPose` (sampled ~2 frames earlier).
 */
export function evalSecondaryFollowThrough(
  currPose: RigPoseState,
  prevPose: RigPoseState,
  whipFactor = 0.24,
): RigPoseState {
  const dTorsoY = currPose.torsoRot[1] - prevPose.torsoRot[1];
  const dTorsoZ = currPose.torsoRot[2] - prevPose.torsoRot[2];
  const dHeadY = currPose.neckRot[1] - prevPose.neckRot[1];

  return {
    ...currPose,
    neckRot: [
      currPose.neckRot[0],
      currPose.neckRot[1] - dTorsoY * whipFactor * 1.15 - dHeadY * whipFactor * 0.35,
      currPose.neckRot[2] - dTorsoZ * whipFactor * 0.9,
    ],
    leftShoulderRot: [
      currPose.leftShoulderRot[0],
      currPose.leftShoulderRot[1] - dTorsoY * whipFactor * 0.7,
      currPose.leftShoulderRot[2] - dTorsoZ * whipFactor * 0.65,
    ],
    rightShoulderRot: [
      currPose.rightShoulderRot[0],
      currPose.rightShoulderRot[1] - dTorsoY * whipFactor * 0.7,
      currPose.rightShoulderRot[2] - dTorsoZ * whipFactor * 0.65,
    ],
  };
}

/**
 * Deterministic Organic Camera Trauma / Impact Shake (layered multi-frequency sines, zero Math.random!)
 */
export function evalCameraShakeV20(
  frame: number,
  triggerFrames: number[],
  intensity = 0.32,
  decayFrames = 14,
): {dx: number; dy: number; roll: number} {
  let trauma = 0;
  for (const tf of triggerFrames) {
    const d = frame - tf;
    if (d >= 0 && d < decayFrames) {
      const p = 1 - d / decayFrames;
      trauma = Math.max(trauma, p * p);
    }
  }
  if (trauma <= 0.001) return {dx: 0, dy: 0, roll: 0};

  const dx = (Math.sin(frame * 1.93) * 0.65 + Math.sin(frame * 3.71) * 0.35) * intensity * trauma;
  const dy = (Math.cos(frame * 2.37) * 0.6 + Math.sin(frame * 4.19) * 0.4) * intensity * trauma;
  const roll = Math.sin(frame * 2.89) * 0.045 * intensity * trauma;
  return {dx, dy, roll};
}

/**
 * Snappy Elastic Scale Punch for 2D/3D UI pop-ins, impact captions, and prop reveals.
 */
export function evalElasticPunch(elapsedFrames: number, settleFrames = 14): number {
  if (elapsedFrames <= 0) return 0;
  const t = clamp01(elapsedFrames / Math.max(1, settleFrames));
  return 1 - Math.exp(-7.2 * t) * Math.cos(t * Math.PI * 2.4);
}
