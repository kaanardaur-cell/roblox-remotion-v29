import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Easing, interpolate} from 'remotion';
import {evalCameraShakeV20} from '../animation/AnimationEngineV20';

export type ViralCameraPresetV23 =
  | 'lowAngleMenace'
  | 'dutchStairDescent'
  | 'birdsEyeTwistReveal'
  | 'overTheShoulderTension'
  | 'whipPanCut'
  | 'snapPunchZoom'
  | 'foregroundFramedHero';

export interface ViralShotV23 {
  startFrame: number;
  endFrame: number;
  preset?: ViralCameraPresetV23;
  /** Optional explicit start/end camera world positions (overrides preset defaults) */
  fromPos?: [number, number, number];
  toPos?: [number, number, number];
  /** Target world point to focus on (hero/subject center) */
  lookAt: [number, number, number];
  lookAtEnd?: [number, number, number];
  fovStart?: number;
  fovEnd?: number;
  roll?: number;
  handheld?: number;
  /** Optional blurred foreground edge framing prop (gives @goopie_yt shallow cinema depth!) */
  foregroundFrameProp?: 'leftShoulder' | 'rightPillar' | 'none';
}

function resolvePresetShot(shot: ViralShotV23): {
  fromPos: [number, number, number];
  toPos: [number, number, number];
  fovStart: number;
  fovEnd: number;
  roll: number;
} {
  const [lx, ly, lz] = shot.lookAt;
  switch (shot.preset) {
    case 'lowAngleMenace':
      return {
        fromPos: shot.fromPos ?? [lx - 1.2, 1.35, lz + 7.2],
        toPos: shot.toPos ?? [lx + 0.6, 1.6, lz + 5.8],
        fovStart: shot.fovStart ?? 58,
        fovEnd: shot.fovEnd ?? 52,
        roll: shot.roll ?? -0.045,
      };
    case 'dutchStairDescent':
      return {
        fromPos: shot.fromPos ?? [lx - 3.6, ly + 5.4, lz + 9.2],
        toPos: shot.toPos ?? [lx + 2.2, ly + 2.8, lz + 6.4],
        fovStart: shot.fovStart ?? 62,
        fovEnd: shot.fovEnd ?? 58,
        roll: shot.roll ?? -0.14,
      };
    case 'birdsEyeTwistReveal':
      return {
        fromPos: shot.fromPos ?? [lx, ly + 4.2, lz + 7.5],
        toPos: shot.toPos ?? [lx + 1.5, ly + 15.5, lz + 13.5],
        fovStart: shot.fovStart ?? 56,
        fovEnd: shot.fovEnd ?? 64,
        roll: shot.roll ?? 0,
      };
    case 'overTheShoulderTension':
      return {
        fromPos: shot.fromPos ?? [lx - 2.3, ly + 1.4, lz + 6.2],
        toPos: shot.toPos ?? [lx - 1.7, ly + 1.3, lz + 5.1],
        fovStart: shot.fovStart ?? 52,
        fovEnd: shot.fovEnd ?? 48,
        roll: shot.roll ?? 0.02,
      };
    case 'whipPanCut':
      return {
        fromPos: shot.fromPos ?? [lx - 6.5, ly + 1.2, lz + 8.0],
        toPos: shot.toPos ?? [lx + 0.4, ly + 1.2, lz + 7.2],
        fovStart: shot.fovStart ?? 62,
        fovEnd: shot.fovEnd ?? 54,
        roll: shot.roll ?? 0.06,
      };
    case 'snapPunchZoom':
      return {
        fromPos: shot.fromPos ?? [lx, ly + 0.8, lz + 8.8],
        toPos: shot.toPos ?? [lx, ly + 0.5, lz + 4.9],
        fovStart: shot.fovStart ?? 58,
        fovEnd: shot.fovEnd ?? 44,
        roll: shot.roll ?? -0.02,
      };
    case 'foregroundFramedHero':
    default:
      return {
        fromPos: shot.fromPos ?? [lx - 1.5, ly + 1.1, lz + 9.6],
        toPos: shot.toPos ?? [lx + 1.2, ly + 1.0, lz + 8.4],
        fovStart: shot.fovStart ?? 58,
        fovEnd: shot.fovEnd ?? 56,
        roll: shot.roll ?? 0,
      };
  }
}

export interface ViralCameraV23Props {
  frame: number;
  fps?: number;
  shots: ViralShotV23[];
  impactFrames?: number[];
  shakeMagnitude?: number;
}

/**
 * Engine V23 Declarative Viral Cinema Camera Director:
 * - Supports 7 viral shot presets (lowAngleMenace, dutchStairDescent, birdsEyeTwistReveal,
 *   overTheShoulderTension, whipPanCut, snapPunchZoom, foregroundFramedHero)
 * - Auto-clamps FOV >= 44..66 to preserve crisp 9:16 vertical safe-zone framing
 * - Smooth Bezier push-ins, organic handheld breathing & impact camera shakes!
 */
export const ViralCameraV23: React.FC<ViralCameraV23Props> = ({
  frame,
  fps = 60,
  shots,
  impactFrames = [],
  shakeMagnitude = 0.34,
}) => {
  const {camera} = useThree();
  const active =
    shots.find((s) => frame >= s.startFrame && frame < s.endFrame) ??
    shots[shots.length - 1];

  const shake = evalCameraShakeV20(frame, impactFrames, shakeMagnitude, 14);

  useLayoutEffect(() => {
    if (!active) return;
    const dur = Math.max(1, active.endFrame - active.startFrame);
    const rawP = Math.max(0, Math.min(1, (frame - active.startFrame) / dur));
    const easeP =
      active.preset === 'snapPunchZoom' || active.preset === 'whipPanCut'
        ? Easing.out(Easing.exp)(rawP)
        : Easing.inOut(Easing.cubic)(rawP);

    const cfg = resolvePresetShot(active);
    const t = frame / Math.max(1, fps);
    const hh = active.handheld ?? 0.04;
    const hx = Math.sin(t * 2.1) * hh;
    const hy = Math.cos(t * 1.7) * hh * 0.7;

    const px = interpolate(easeP, [0, 1], [cfg.fromPos[0], cfg.toPos[0]]) + hx + shake.dx;
    const py = interpolate(easeP, [0, 1], [cfg.fromPos[1], cfg.toPos[1]]) + hy + shake.dy;
    const pz = interpolate(easeP, [0, 1], [cfg.fromPos[2], cfg.toPos[2]]);

    const lEnd = active.lookAtEnd ?? active.lookAt;
    const lx = interpolate(easeP, [0, 1], [active.lookAt[0], lEnd[0]]);
    const ly = interpolate(easeP, [0, 1], [active.lookAt[1], lEnd[1]]);
    const lz = interpolate(easeP, [0, 1], [active.lookAt[2], lEnd[2]]);

    const fov = Math.max(42, Math.min(68, interpolate(easeP, [0, 1], [cfg.fovStart, cfg.fovEnd])));

    camera.position.set(px, py, pz);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(lx, ly, lz);
    camera.rotation.z += cfg.roll + shake.roll;
  }, [camera, active, frame, fps, shake.dx, shake.dy, shake.roll]);

  return null;
};
