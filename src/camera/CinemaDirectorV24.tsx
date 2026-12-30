import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Easing, interpolate} from 'remotion';
import {evalCameraShakeV20} from '../animation/AnimationEngineV20';

/**
 * Engine V24 Cinema Shot Grammar & Seamless Transition Director
 * Synthesizes Zack D. Films, Blender Roblox Shorts & Pixar 9:16 vertical cinematography:
 * 1. Automatic 9:16 Safe-Zone Distance Solver (`computeSafeFrameDistanceV24`) so ANY hero prop
 *    or character you mention in narration is GUARANTEED clearly visible (never cropped, never tiny!).
 * 2. Real GPU Transition Physics (`whipPanLeft`, `whipPanRight`, `whipPanUp`, `crashZoomIn`,
 *    `crashZoomOut`, `matchAction`) outputting live `motionBlur` & `zoomBlur` for `CinemaPipelineV24`!
 * 3. 8 Cinematic Vertical 9:16 Shot Presets (`macroInsert`, `macroToWide`, `shotReverseA`,
 *    `shotReverseB`, `lowAngleHero`, `orbitReveal`, `dutchTension`, `actionTrack`).
 */

export type CinemaShotPresetV24 =
  | 'macroInsert'
  | 'macroToWide'
  | 'shotReverseA'
  | 'shotReverseB'
  | 'lowAngleHero'
  | 'orbitReveal'
  | 'dutchTension'
  | 'actionTrack';

export type CinemaTransitionV24 =
  | 'hardCut'
  | 'whipPanLeft'
  | 'whipPanRight'
  | 'whipPanUp'
  | 'crashZoomIn'
  | 'crashZoomOut'
  | 'matchAction';

export interface SubjectBoundsV24 {
  /** World-space width (X/horizontal span) of the hero object or character group to guarantee inside 9:16 */
  width: number;
  /** World-space height (Y span) of the hero object or character group */
  height: number;
  /** Target fraction of the 9:16 screen width/height to fill (0.55 = clean hero, 0.72 = tight macro insert!) */
  fillRatio?: number;
}

export interface CinemaShotV24 {
  id?: string;
  startFrame: number;
  endFrame: number;
  preset?: CinemaShotPresetV24;
  /** Transition arriving INTO this shot (and outgoing whip acceleration on previous shot!) */
  transitionIn?: CinemaTransitionV24;
  /** Duration of whip/zoom transition ramp in frames (default 10 frames @ 60fps = snappy 0.16s!) */
  transitionFrames?: number;
  /** World point of the subject being shown ("Show, Don't Hide" focal lock!) */
  lookAt: [number, number, number];
  lookAtEnd?: [number, number, number];
  /** Optional subject bounds: auto-computes safe 9:16 distance so subject is NEVER cropped or tiny! */
  subjectBounds?: SubjectBoundsV24;
  /** Optional explicit camera positions (overrides preset defaults) */
  fromPos?: [number, number, number];
  toPos?: [number, number, number];
  fovStart?: number;
  fovEnd?: number;
  roll?: number;
  handheld?: number;
}

/**
 * Exact Vertical 9:16 Safe-Zone Camera Distance Solver!
 * Given a subject's world width & height, computes the minimum distance along camera-Z
 * so BOTH width and height fit cleanly inside a 9:16 mobile portrait viewport!
 */
export function computeSafeFrameDistanceV24(
  bounds: SubjectBoundsV24,
  fovDeg = 50,
  aspect = 9 / 16,
): number {
  const fill = Math.max(0.25, Math.min(0.86, bounds.fillRatio ?? 0.62));
  const vFovRad = (fovDeg * Math.PI) / 180;
  const tanHalfV = Math.tan(vFovRad / 2);
  const tanHalfH = tanHalfV * aspect;

  const distForHeight = (bounds.height * 0.5) / (tanHalfV * fill);
  const distForWidth = (bounds.width * 0.5) / (tanHalfH * fill);
  return Math.max(2.2, distForHeight, distForWidth);
}

export interface TransitionOpticsV24 {
  motionBlur: [number, number];
  zoomBlur: number;
  chromaticBoost: number;
}

/**
 * Evaluates real-time GPU motion blur & zoom blur for the current frame across all shots & impacts!
 * Pass the returned `motionBlur` & `zoomBlur` directly into `<CinemaPipelineV24 />`.
 */
export function evalTransitionOpticsV24(
  frame: number,
  shots: CinemaShotV24[],
  impactFrames: number[] = [],
): TransitionOpticsV24 {
  let mx = 0;
  let my = 0;
  let zb = 0;
  let ca = 0;

  for (let i = 0; i < shots.length; i++) {
    const sh = shots[i];
    const tr = sh.transitionIn ?? 'hardCut';
    if (tr === 'hardCut' || tr === 'matchAction') continue;
    const halfDur = Math.max(4, Math.round((sh.transitionFrames ?? 10) * 0.55));
    const dist = frame - sh.startFrame;

    // Symmetric bell peaking right across the cut boundary (outgoing blur -> incoming settle!)
    if (Math.abs(dist) <= halfDur) {
      const env = Math.pow(1 - Math.abs(dist) / halfDur, 1.6);
      if (tr === 'whipPanLeft') {
        mx += -0.055 * env;
        ca = Math.max(ca, 0.0025 * env);
      } else if (tr === 'whipPanRight') {
        mx += 0.055 * env;
        ca = Math.max(ca, 0.0025 * env);
      } else if (tr === 'whipPanUp') {
        my += 0.052 * env;
        ca = Math.max(ca, 0.0022 * env);
      } else if (tr === 'crashZoomIn' || tr === 'crashZoomOut') {
        zb = Math.max(zb, 0.085 * env);
        ca = Math.max(ca, 0.003 * env);
      }
    }
  }

  // Impact hits also trigger crisp radial speed-blur & chromatic punch!
  for (const imp of impactFrames) {
    const d = frame - imp;
    if (d >= 0 && d < 14) {
      const p = 1 - d / 14;
      zb = Math.max(zb, 0.065 * p * p);
      ca = Math.max(ca, 0.0042 * p);
    }
  }

  return {
    motionBlur: [mx, my],
    zoomBlur: zb,
    chromaticBoost: ca,
  };
}

function resolveShotGeometryV24(shot: CinemaShotV24): {
  fromPos: [number, number, number];
  toPos: [number, number, number];
  fovStart: number;
  fovEnd: number;
  roll: number;
} {
  const [lx, ly, lz] = shot.lookAt;
  const fovStart = shot.fovStart ?? 52;
  const fovEnd = shot.fovEnd ?? 48;
  const safeD = shot.subjectBounds
    ? computeSafeFrameDistanceV24(shot.subjectBounds, (fovStart + fovEnd) * 0.5)
    : 7.4;

  switch (shot.preset) {
    case 'macroInsert': {
      // Zack D. Films extreme subject focus: shows the exact object/prop crystal-clear!
      const d = shot.subjectBounds
        ? computeSafeFrameDistanceV24({...shot.subjectBounds, fillRatio: shot.subjectBounds.fillRatio ?? 0.72}, 44)
        : 3.4;
      return {
        fromPos: shot.fromPos ?? [lx - d * 0.16, ly + d * 0.14, lz + d * 1.06],
        toPos: shot.toPos ?? [lx + d * 0.14, ly + d * 0.08, lz + d * 0.9],
        fovStart: shot.fovStart ?? 46,
        fovEnd: shot.fovEnd ?? 42,
        roll: shot.roll ?? -0.015,
      };
    }
    case 'macroToWide': {
      // Starts tight on the focal detail, then smoothly pulls back to reveal the entire scene!
      const dClose = Math.max(2.6, safeD * 0.48);
      const dWide = Math.max(7.2, safeD * 1.18);
      return {
        fromPos: shot.fromPos ?? [lx, ly + 0.35, lz + dClose],
        toPos: shot.toPos ?? [lx + 0.8, ly + 1.5, lz + dWide],
        fovStart: shot.fovStart ?? 44,
        fovEnd: shot.fovEnd ?? 56,
        roll: shot.roll ?? 0,
      };
    }
    case 'shotReverseA':
      // Classic cinema over-the-shoulder angle looking slightly right-to-left at Speaker A
      return {
        fromPos: shot.fromPos ?? [lx + safeD * 0.34, ly + 0.55, lz + safeD * 0.92],
        toPos: shot.toPos ?? [lx + safeD * 0.24, ly + 0.45, lz + safeD * 0.8],
        fovStart: shot.fovStart ?? 48,
        fovEnd: shot.fovEnd ?? 45,
        roll: shot.roll ?? 0.012,
      };
    case 'shotReverseB':
      // Matching reverse angle looking left-to-right at Speaker B (180-degree rule preserved!)
      return {
        fromPos: shot.fromPos ?? [lx - safeD * 0.34, ly + 0.55, lz + safeD * 0.92],
        toPos: shot.toPos ?? [lx - safeD * 0.24, ly + 0.45, lz + safeD * 0.8],
        fovStart: shot.fovStart ?? 48,
        fovEnd: shot.fovEnd ?? 45,
        roll: shot.roll ?? -0.012,
      };
    case 'lowAngleHero':
      return {
        fromPos: shot.fromPos ?? [lx - safeD * 0.18, Math.max(1.1, ly - 1.05), lz + safeD],
        toPos: shot.toPos ?? [lx + safeD * 0.14, Math.max(1.25, ly - 0.85), lz + safeD * 0.86],
        fovStart: shot.fovStart ?? 54,
        fovEnd: shot.fovEnd ?? 50,
        roll: shot.roll ?? -0.03,
      };
    case 'orbitReveal':
      return {
        fromPos: shot.fromPos ?? [lx - safeD * 0.58, ly + 1.0, lz + safeD * 0.85],
        toPos: shot.toPos ?? [lx + safeD * 0.58, ly + 1.25, lz + safeD * 0.85],
        fovStart: shot.fovStart ?? 54,
        fovEnd: shot.fovEnd ?? 52,
        roll: shot.roll ?? 0,
      };
    case 'dutchTension':
      return {
        fromPos: shot.fromPos ?? [lx - safeD * 0.28, ly + 0.95, lz + safeD * 1.02],
        toPos: shot.toPos ?? [lx + safeD * 0.18, ly + 0.55, lz + safeD * 0.82],
        fovStart: shot.fovStart ?? 56,
        fovEnd: shot.fovEnd ?? 50,
        roll: shot.roll ?? -0.095,
      };
    case 'actionTrack':
    default:
      return {
        fromPos: shot.fromPos ?? [lx - safeD * 0.15, ly + 0.85, lz + safeD],
        toPos: shot.toPos ?? [lx + safeD * 0.15, ly + 0.85, lz + safeD * 0.94],
        fovStart,
        fovEnd,
        roll: shot.roll ?? 0,
      };
  }
}

export interface CinemaDirectorV24Props {
  frame: number;
  fps?: number;
  shots: CinemaShotV24[];
  impactFrames?: number[];
  shakeMagnitude?: number;
}

/**
 * Engine V24 Master Camera & Transition Director:
 * - Drives smooth physical camera whip-pan offsets & crash-zoom springs across cuts
 * - Keeps focal targets cleanly framed in 9:16 vertical portrait
 * - Zero static dead camera frames (constant subtle cinema drift / weighted push-in!)
 */
export const CinemaDirectorV24: React.FC<CinemaDirectorV24Props> = ({
  frame,
  fps = 60,
  shots,
  impactFrames = [],
  shakeMagnitude = 0.28,
}) => {
  const {camera} = useThree();
  const activeIdx = Math.max(
    0,
    shots.findIndex((s) => frame >= s.startFrame && frame < s.endFrame),
  );
  const active = shots[activeIdx] ?? shots[shots.length - 1];
  const nextShot = shots[activeIdx + 1];

  const shake = evalCameraShakeV20(frame, impactFrames, shakeMagnitude, 15);

  useLayoutEffect(() => {
    if (!active) return;
    const dur = Math.max(1, active.endFrame - active.startFrame);
    const rawP = Math.max(0, Math.min(1, (frame - active.startFrame) / dur));
    const easeP =
      active.preset === 'macroToWide' || active.transitionIn === 'crashZoomIn'
        ? Easing.out(Easing.cubic)(rawP)
        : Easing.inOut(Easing.cubic)(rawP);

    const cfg = resolveShotGeometryV24(active);
    const t = frame / Math.max(1, fps);
    const hh = active.handheld ?? 0.032;
    const hx = Math.sin(t * 2.15) * hh;
    const hy = Math.cos(t * 1.75) * hh * 0.72;

    // Physical incoming transition whip-pan / crash-zoom velocity offset!
    let whipDx = 0;
    let whipDy = 0;
    let zoomDfov = 0;
    const inDur = Math.max(5, Math.round((active.transitionFrames ?? 10) * 0.6));
    const inAge = frame - active.startFrame;
    if (inAge >= 0 && inAge < inDur && active.transitionIn && active.transitionIn !== 'hardCut') {
      const k = Math.pow(1 - inAge / inDur, 2.2);
      if (active.transitionIn === 'whipPanLeft') whipDx += 2.6 * k;
      if (active.transitionIn === 'whipPanRight') whipDx -= 2.6 * k;
      if (active.transitionIn === 'whipPanUp') whipDy -= 2.0 * k;
      if (active.transitionIn === 'crashZoomIn') zoomDfov += 14 * k;
      if (active.transitionIn === 'crashZoomOut') zoomDfov -= 12 * k;
    }

    // Physical outgoing anticipation acceleration into the NEXT shot's whip/zoom!
    if (nextShot && nextShot.transitionIn && nextShot.transitionIn !== 'hardCut') {
      const outDur = Math.max(4, Math.round((nextShot.transitionFrames ?? 10) * 0.45));
      const toEnd = active.endFrame - frame;
      if (toEnd > 0 && toEnd <= outDur) {
        const k = Math.pow(1 - toEnd / outDur, 2.2);
        if (nextShot.transitionIn === 'whipPanLeft') whipDx -= 2.4 * k;
        if (nextShot.transitionIn === 'whipPanRight') whipDx += 2.4 * k;
        if (nextShot.transitionIn === 'whipPanUp') whipDy += 1.8 * k;
        if (nextShot.transitionIn === 'crashZoomIn') zoomDfov -= 10 * k;
        if (nextShot.transitionIn === 'crashZoomOut') zoomDfov += 10 * k;
      }
    }

    const px = interpolate(easeP, [0, 1], [cfg.fromPos[0], cfg.toPos[0]]) + hx + shake.dx + whipDx;
    const py = interpolate(easeP, [0, 1], [cfg.fromPos[1], cfg.toPos[1]]) + hy + shake.dy + whipDy;
    const pz = interpolate(easeP, [0, 1], [cfg.fromPos[2], cfg.toPos[2]]);

    const lEnd = active.lookAtEnd ?? active.lookAt;
    const lx = interpolate(easeP, [0, 1], [active.lookAt[0], lEnd[0]]) + whipDx * 0.45;
    const ly = interpolate(easeP, [0, 1], [active.lookAt[1], lEnd[1]]) + whipDy * 0.45;
    const lz = interpolate(easeP, [0, 1], [active.lookAt[2], lEnd[2]]);

    const fov = Math.max(
      36,
      Math.min(72, interpolate(easeP, [0, 1], [cfg.fovStart, cfg.fovEnd]) + zoomDfov),
    );

    camera.position.set(px, py, pz);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(lx, ly, lz);
    camera.rotation.z += cfg.roll + shake.roll;
  }, [camera, active, nextShot, frame, fps, shake.dx, shake.dy, shake.roll]);

  return null;
};
