import React, {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {clamp01, easeInOutCubic, easeOutBack, easeOutCubic} from '../animation/poses';

export type CinemaShotPreset =
  | 'dollyZoom'
  | 'lowAngleHero'
  | 'birdEyeDrop'
  | 'orbit360'
  | 'crashZoom'
  | 'dutchAngleTension'
  | 'overTheShoulder'
  | 'handheldChaos'
  | 'whipPanCut'
  | 'trackingSideScroll'
  | 'craneReveal'
  | 'microEyeCloseUp'
  | 'povFirstPerson'
  | 'dramaticPullBack'
  | 'spiralKnockout'
  | 'modernFraming'
  // Engine V11 Viral "In This Town" Camera Angles
  | 'fisheyeCloseUp'
  | 'securityCctv'
  | 'crowdWalkThrough'
  | 'snapZoomTriple'
  | 'overheadGodSpin'
  | 'wormEyeSkyline'
  | 'peekingCorner'
  | 'dialoguePingPong'
  | 'drunkSpinChaos'
  | 'carDashCam';

export interface FrameTargetBox {
  pos: [number, number, number];
  width?: number;
  height?: number;
}

export interface CinemaShotCue {
  id?: string;
  preset: CinemaShotPreset;
  startFrame: number;
  endFrame: number;
  /** Primary subject world position (feet/center, default [0, 2.2, 0]) */
  target?: [number, number, number] | ((frame: number, localFrame: number) => [number, number, number]);
  /** Secondary subject for overTheShoulder or whipPanCut */
  secondaryTarget?: [number, number, number] | ((frame: number, localFrame: number) => [number, number, number]);
  /** Optional scale multiplier for distance (default 1) */
  distanceScale?: number;
  /** Optional shake multiplier (default 1) */
  shakeScale?: number;
  /** Base FOV override */
  baseFov?: number;
  /** Extra yaw angle in radians */
  yawOffset?: number;
  /**
   * Engine V5 Auto-Framing: world height of subject (e.g. `5.2 * scale` for an R6 character).
   * Guarantees the camera stays at least far enough back to frame the full subject cleanly inside 9:16!
   */
  autoFrameSubjectHeight?: number;
  /** Target fraction of vertical screen height filled by subject (default 0.56) */
  autoFrameFillRatio?: number;
  /**
   * Engine V7 Multi-Target Auto-Framing: pass 2+ actors/props to automatically center & compute
   * exact safe camera distance fitting ALL targets horizontally & vertically inside 9:16!
   */
  frameTargets?: FrameTargetBox[];
}

/**
 * Computes exact camera center & minimum safe distance so ALL `targets` fit cleanly inside
 * a vertical `aspect` (default 9/16) frame without cropping left/right or top/bottom edges.
 */
export function computeMultiTargetFrame(
  targets: FrameTargetBox[],
  fovDeg = 46,
  aspect = 9 / 16,
  fillRatio = 0.72,
): {center: [number, number, number]; minDistance: number} {
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;

  for (const t of targets) {
    const hw = (t.width ?? 2.2) * 0.5;
    const hh = (t.height ?? 5.4) * 0.5;
    minX = Math.min(minX, t.pos[0] - hw);
    maxX = Math.max(maxX, t.pos[0] + hw);
    minY = Math.min(minY, t.pos[1] - hh);
    maxY = Math.max(maxY, t.pos[1] + hh);
    minZ = Math.min(minZ, t.pos[2] - hw);
    maxZ = Math.max(maxZ, t.pos[2] + hw);
  }

  const center: [number, number, number] = [
    (minX + maxX) * 0.5,
    (minY + maxY) * 0.5,
    (minZ + maxZ) * 0.5,
  ];
  const spanX = Math.max(0.5, maxX - minX);
  const spanY = Math.max(0.5, maxY - minY);
  const halfFovV = (Math.max(15, Math.min(110, fovDeg)) * Math.PI) / 360;
  const tanV = Math.tan(halfFovV);
  const tanH = tanV * Math.max(0.25, aspect);
  const safeFill = Math.max(0.2, Math.min(0.88, fillRatio));

  const distV = spanY / (2 * tanV * safeFill);
  const distH = spanX / (2 * tanH * safeFill);
  return {center, minDistance: Math.max(distV, distH) + (maxZ - minZ) * 0.5};
}

/**
 * Computes exact camera distance so a subject of height `subjectHeight` fills `fillRatio`
 * of the vertical frame at vertical FOV `fovDeg`.
 */
export function computeAutoFrameDistance(
  subjectHeight: number,
  fovDeg = 46,
  fillRatio = 0.56,
): number {
  const halfFovRad = (Math.max(15, Math.min(110, fovDeg)) * Math.PI) / 360;
  const clampedFill = Math.max(0.15, Math.min(0.92, fillRatio));
  return subjectHeight / (2 * Math.tan(halfFovRad) * clampedFill);
}

export interface EvaluatedCinemaCamera {
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  roll: number;
}

function resolveTarget(
  target: CinemaShotCue['target'],
  frame: number,
  localFrame: number,
  fallback: [number, number, number],
): [number, number, number] {
  if (!target) return fallback;
  return typeof target === 'function' ? target(frame, localFrame) : target;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Evaluates a CinemaShotCue at a given frame for vertical 1080x1920 Shorts framing.
 */
export function evaluateCinemaShot(
  frame: number,
  cue: CinemaShotCue,
  impactFrames: number[] = [],
): EvaluatedCinemaCamera {
  const dur = Math.max(1, cue.endFrame - cue.startFrame);
  const localFrame = Math.max(0, frame - cue.startFrame);
  const t = clamp01(localFrame / dur);
  const eInOut = easeInOutCubic(t);
  const eOut = easeOutCubic(t);
  const eBack = easeOutBack(t);

  const tgt = resolveTarget(cue.target, frame, localFrame, [0, 2.4, 0]);
  const sec = resolveTarget(cue.secondaryTarget, frame, localFrame, [3.2, 2.4, 0]);
  const dScale = cue.distanceScale ?? 1;
  const sScale = cue.shakeScale ?? 1;
  const yaw = cue.yawOffset ?? 0;

  let pos: [number, number, number] = [tgt[0], tgt[1] + 0.5, tgt[2] + 9 * dScale];
  let lookAt: [number, number, number] = [...tgt];
  let fov = cue.baseFov ?? 46;
  let roll = 0;

  switch (cue.preset) {
    case 'dollyZoom': {
      // Vertigo/Jaws effect: FOV widens as camera moves closer (or vice versa) keeping subject size constant
      const fovStart = 68;
      const fovEnd = 26;
      fov = lerp(fovStart, fovEnd, eInOut);
      const baseDist = 6.8 * dScale;
      const dist = baseDist * (Math.tan((fovStart * Math.PI) / 360) / Math.tan((fov * Math.PI) / 360));
      pos = [
        tgt[0] + Math.sin(yaw) * dist,
        tgt[1] + 0.4,
        tgt[2] + Math.cos(yaw) * dist,
      ];
      lookAt = [tgt[0], tgt[1] + 0.2, tgt[2]];
      break;
    }

    case 'lowAngleHero': {
      const dist = lerp(7.4, 5.6, eOut) * dScale;
      pos = [
        tgt[0] + Math.sin(yaw + 0.25) * dist,
        Math.max(0.35, tgt[1] - 1.7 + eOut * 0.25),
        tgt[2] + Math.cos(yaw + 0.25) * dist,
      ];
      lookAt = [tgt[0], tgt[1] + 1.0, tgt[2]];
      fov = lerp(52, 46, eOut);
      roll = -0.04;
      break;
    }

    case 'birdEyeDrop': {
      const y = lerp(24 * dScale, 6.2 * dScale, eOut);
      pos = [tgt[0] + Math.sin(yaw) * 0.6, tgt[1] + y, tgt[2] + 1.6];
      lookAt = [tgt[0], tgt[1], tgt[2]];
      fov = lerp(56, 42, eOut);
      roll = lerp(0.35, 0, eOut);
      break;
    }

    case 'orbit360': {
      const angle = yaw + t * Math.PI * 2;
      const radius = 8.2 * dScale;
      pos = [
        tgt[0] + Math.sin(angle) * radius,
        tgt[1] + 0.9 + Math.sin(t * Math.PI * 2) * 0.6,
        tgt[2] + Math.cos(angle) * radius,
      ];
      lookAt = [tgt[0], tgt[1] + 0.3, tgt[2]];
      fov = 44;
      roll = Math.sin(t * Math.PI * 2) * 0.05;
      break;
    }

    case 'crashZoom': {
      const snap = clamp01(localFrame / 6);
      const overshoot = easeOutBack(snap);
      const dist = lerp(12.5, 4.1, overshoot) * dScale;
      pos = [
        tgt[0] + Math.sin(yaw) * dist,
        tgt[1] + 1.15,
        tgt[2] + Math.cos(yaw) * dist,
      ];
      lookAt = [tgt[0], tgt[1] + 1.1, tgt[2]];
      fov = lerp(56, 33, overshoot);
      roll = lerp(0, 0.06, overshoot);
      break;
    }

    case 'dutchAngleTension': {
      const dist = lerp(8.5, 5.4, eInOut) * dScale;
      pos = [
        tgt[0] + Math.sin(yaw - 0.3) * dist,
        tgt[1] + 0.5,
        tgt[2] + Math.cos(yaw - 0.3) * dist,
      ];
      lookAt = [tgt[0], tgt[1] + 0.4, tgt[2]];
      fov = lerp(48, 38, eInOut);
      roll = lerp(0.14, 0.26, eInOut);
      break;
    }

    case 'overTheShoulder': {
      const dx = sec[0] - tgt[0];
      const dz = sec[2] - tgt[2];
      const len = Math.max(0.01, Math.hypot(dx, dz));
      const nx = dx / len;
      const nz = dz / len;
      // Right vector
      const rx = -nz;
      const rz = nx;
      const back = 3.6 * dScale;
      const side = 1.6 * dScale;
      pos = [
        tgt[0] - nx * back + rx * side + Math.sin(t * 1.5) * 0.2,
        tgt[1] + 1.55,
        tgt[2] - nz * back + rz * side,
      ];
      lookAt = [sec[0], sec[1] + 0.9, sec[2]];
      fov = 40;
      roll = -0.03;
      break;
    }

    case 'handheldChaos': {
      const dist = 7.2 * dScale;
      const jx = (Math.sin(frame * 0.71) * 0.35 + Math.cos(frame * 1.43) * 0.2) * sScale;
      const jy = (Math.cos(frame * 0.89) * 0.28 + Math.sin(frame * 1.77) * 0.16) * sScale;
      pos = [
        tgt[0] + Math.sin(yaw) * dist + jx,
        tgt[1] + 0.8 + jy,
        tgt[2] + Math.cos(yaw) * dist,
      ];
      lookAt = [tgt[0] + jx * 0.4, tgt[1] + 0.4 + jy * 0.4, tgt[2]];
      fov = 48 + Math.sin(frame * 0.55) * 2.5;
      roll = Math.sin(frame * 0.63) * 0.08 * sScale;
      break;
    }

    case 'whipPanCut': {
      const whipT = clamp01(localFrame / Math.min(10, dur));
      const wEase = easeInOutCubic(whipT);
      const midX = lerp(tgt[0], sec[0], wEase);
      const midY = lerp(tgt[1], sec[1], wEase);
      const midZ = lerp(tgt[2], sec[2], wEase);
      const dist = 7.0 * dScale;
      const blurArc = Math.sin(whipT * Math.PI) * 2.5;
      pos = [midX + blurArc, midY + 0.6, midZ + dist];
      lookAt = [midX, midY + 0.5, midZ];
      fov = 46 + Math.sin(whipT * Math.PI) * 14;
      roll = Math.sin(whipT * Math.PI) * 0.14;
      break;
    }

    case 'trackingSideScroll': {
      const dist = 8.4 * dScale;
      pos = [tgt[0] + 0.8, tgt[1] + 0.8, tgt[2] + dist];
      lookAt = [tgt[0] + 0.6, tgt[1] + 0.5, tgt[2]];
      fov = 44;
      roll = -0.025;
      break;
    }

    case 'craneReveal': {
      const y = lerp(1.1, 12.5 * dScale, eInOut);
      const dist = lerp(6.0, 14.5, eInOut) * dScale;
      pos = [
        tgt[0] + Math.sin(yaw + eInOut * 0.35) * dist,
        tgt[1] + y,
        tgt[2] + Math.cos(yaw + eInOut * 0.35) * dist,
      ];
      lookAt = [tgt[0], tgt[1] + lerp(0.8, 2.2, eInOut), tgt[2]];
      fov = lerp(42, 52, eInOut);
      break;
    }

    case 'microEyeCloseUp': {
      const dist = lerp(3.4, 2.6, eOut) * dScale;
      pos = [tgt[0] + Math.sin(yaw) * dist, tgt[1] + 1.5, tgt[2] + Math.cos(yaw) * dist];
      lookAt = [tgt[0], tgt[1] + 1.48, tgt[2]];
      fov = 30;
      roll = 0.03;
      break;
    }

    case 'povFirstPerson': {
      const bobY = Math.sin(frame * 0.55) * 0.16 * sScale;
      const bobX = Math.cos(frame * 0.275) * 0.12 * sScale;
      pos = [tgt[0] + bobX, tgt[1] + 1.55 + bobY, tgt[2] + 0.35];
      lookAt = [sec[0], sec[1] + 1.1, sec[2]];
      fov = 66;
      roll = Math.sin(frame * 0.275) * 0.05 * sScale;
      break;
    }

    case 'dramaticPullBack': {
      const dist = lerp(4.6, 17.5, eOut) * dScale;
      pos = [
        tgt[0] + Math.sin(yaw) * dist,
        tgt[1] + lerp(1.2, 5.2, eOut),
        tgt[2] + Math.cos(yaw) * dist,
      ];
      lookAt = [tgt[0], tgt[1] + 1.0, tgt[2]];
      fov = lerp(38, 56, eOut);
      break;
    }

    case 'spiralKnockout': {
      const spin = t * Math.PI * 1.5;
      const dist = lerp(5.2, 10.5, eBack) * dScale;
      pos = [
        tgt[0] + Math.sin(spin) * dist,
        tgt[1] + 1.2 + Math.sin(t * Math.PI) * 2.2,
        tgt[2] + Math.cos(spin) * dist,
      ];
      lookAt = [tgt[0], tgt[1] + 0.5, tgt[2]];
      fov = lerp(42, 54, eOut);
      roll = Math.sin(t * Math.PI * 2) * 0.32;
      break;
    }

    case 'modernFraming': {
      // Engine V10 balanced medium-shot framing (~52% vertical character fill + breathing room for suburban world!)
      const dist = lerp(12.2, 11.4, eInOut) * dScale;
      const driftX = lerp(-0.85, 0.85, eInOut);
      pos = [
        tgt[0] + Math.sin(yaw) * dist + driftX,
        tgt[1] + 1.35,
        tgt[2] + Math.cos(yaw) * dist,
      ];
      lookAt = [tgt[0], tgt[1] + 0.75, tgt[2]];
      fov = lerp(44, 42, eInOut);
      break;
    }

    // ===== ENGINE V11 VIRAL "IN THIS TOWN" CAMERA ANGLES =====
    case 'fisheyeCloseUp': {
      // Ultra-wide 82-deg Gen-Z 0.5x panic close-up right in front of the face
      const dist = lerp(3.4, 2.85, eOut) * dScale;
      const wobX = Math.sin(frame * 0.45) * 0.14 * sScale;
      const wobY = Math.cos(frame * 0.58) * 0.1 * sScale;
      pos = [
        tgt[0] + Math.sin(yaw) * dist + wobX,
        tgt[1] + 1.45 + wobY,
        tgt[2] + Math.cos(yaw) * dist,
      ];
      lookAt = [tgt[0], tgt[1] + 1.25, tgt[2]];
      fov = 82;
      roll = Math.sin(frame * 0.32) * 0.06 * sScale;
      break;
    }

    case 'securityCctv': {
      // High corner surveillance camera looking down at street/store chaos
      const dist = 14.5 * dScale;
      const panSweep = Math.sin(t * Math.PI) * 0.28 + yaw;
      pos = [
        tgt[0] + Math.sin(panSweep - 0.52) * dist,
        tgt[1] + 8.8 * dScale,
        tgt[2] + Math.cos(panSweep - 0.52) * dist,
      ];
      lookAt = [tgt[0], tgt[1] + 0.6, tgt[2]];
      fov = 52;
      roll = -0.05;
      break;
    }

    case 'crowdWalkThrough': {
      // Iconic "In this town..." backward dolly leading the hero down a chaotic street
      const dist = lerp(11.4, 10.2, eInOut) * dScale;
      const stepBob = Math.sin(frame * 0.26) * 0.1 * sScale;
      pos = [
        tgt[0] + Math.sin(yaw) * dist,
        tgt[1] + 1.15 + stepBob,
        tgt[2] + Math.cos(yaw) * dist,
      ];
      lookAt = [tgt[0], tgt[1] + 0.85, tgt[2]];
      fov = 46;
      break;
    }

    case 'snapZoomTriple': {
      // 3-step rhythmic punch zoom-in ("DUN-DUN-DUN!") synced to comedic reveals
      const step = t < 0.33 ? 0 : t < 0.66 ? 1 : 2;
      const stepLocal = (t - step * 0.333) / 0.333;
      const punch = easeOutBack(clamp01(stepLocal * 4.5));
      const baseDists = [12.5, 8.8, 5.8];
      const prevDist = step === 0 ? 13.5 : baseDists[step - 1];
      const dist = lerp(prevDist, baseDists[step], punch) * dScale;
      pos = [
        tgt[0] + Math.sin(yaw) * dist,
        tgt[1] + 1.15 + step * 0.18,
        tgt[2] + Math.cos(yaw) * dist,
      ];
      lookAt = [tgt[0], tgt[1] + 0.8 + step * 0.22, tgt[2]];
      fov = [46, 40, 34][step];
      roll = (step === 1 ? 0.04 : step === 2 ? -0.06 : 0) * sScale;
      break;
    }

    case 'overheadGodSpin': {
      // 90-deg top-down bird's-eye view slowly spinning over a crowded intersection
      const h = lerp(17.5, 14.5, eInOut) * dScale;
      const spin = yaw + t * Math.PI * 0.85;
      pos = [tgt[0] + Math.sin(spin) * 1.4, tgt[1] + h, tgt[2] + Math.cos(spin) * 1.4];
      lookAt = [tgt[0], tgt[1], tgt[2]];
      fov = 48;
      roll = spin;
      break;
    }

    case 'wormEyeSkyline': {
      // Ultra-low ground-level dramatic tilt looking up at towering characters & skyscrapers
      const dist = lerp(9.5, 8.2, eOut) * dScale;
      pos = [
        tgt[0] + Math.sin(yaw + 0.18) * dist,
        0.38,
        tgt[2] + Math.cos(yaw + 0.18) * dist,
      ];
      lookAt = [tgt[0], tgt[1] + 3.4, tgt[2]];
      fov = 58;
      roll = -0.04;
      break;
    }

    case 'peekingCorner': {
      // Voyeuristic side-offset framing peeking around a building corner at weird NPCs
      const dist = 10.5 * dScale;
      const peekX = lerp(-2.6, -1.65, eInOut);
      pos = [tgt[0] + peekX, tgt[1] + 1.3, tgt[2] + dist];
      lookAt = [tgt[0] + 0.4, tgt[1] + 0.9, tgt[2]];
      fov = 38;
      roll = 0.04;
      break;
    }

    case 'dialoguePingPong': {
      // Snappy alternating 2-actor over-shoulder cuts between target & secondaryTarget
      const swap = Math.floor(localFrame / Math.max(18, Math.floor(dur / 3))) % 2 === 1;
      const focus = swap ? sec : tgt;
      const other = swap ? tgt : sec;
      const side = swap ? -1.8 : 1.8;
      const dist = 6.8 * dScale;
      pos = [other[0] + side, other[1] + 1.5, other[2] + dist];
      lookAt = [focus[0], focus[1] + 1.1, focus[2]];
      fov = 40;
      break;
    }

    case 'drunkSpinChaos': {
      // Disorienting rolling Dutch-tilt orbit for unhinged brainrot moments
      const spin = yaw + t * Math.PI * 2.0;
      const dist = (8.5 + Math.sin(t * Math.PI * 4) * 1.4) * dScale;
      pos = [
        tgt[0] + Math.sin(spin) * dist,
        tgt[1] + 1.6 + Math.cos(t * Math.PI * 3) * 0.9,
        tgt[2] + Math.cos(spin) * dist,
      ];
      lookAt = [tgt[0], tgt[1] + 0.9, tgt[2]];
      fov = 54 + Math.sin(t * Math.PI * 6) * 8;
      roll = Math.sin(t * Math.PI * 4) * 0.28 * sScale;
      break;
    }

    case 'carDashCam': {
      // Low windshield-height forward dashcam view watching street chaos unfold ahead
      const dist = lerp(13.0, 9.2, eInOut) * dScale;
      const roadVib = Math.sin(frame * 1.6) * 0.04 * sScale;
      pos = [tgt[0] + 0.35, 1.85 + roadVib, tgt[2] + dist];
      lookAt = [tgt[0], tgt[1] + 0.9, tgt[2] - 4.0];
      fov = 62;
      break;
    }
  }

  // Optional impact-frame directional shake & punch-zoom
  let activeImpactIdx = -1;
  let impactOffset = 999;
  for (let i = 0; i < impactFrames.length; i++) {
    const diff = frame - impactFrames[i];
    if (diff >= 0 && diff < 14 && diff < impactOffset) {
      impactOffset = diff;
      activeImpactIdx = i;
    }
  }
  if (activeImpactIdx >= 0) {
    const decay = 1 - impactOffset / 14;
    const sign = activeImpactIdx % 2 === 0 ? 1 : -1;
    const shake = Math.sin(frame * 2.7) * 0.48 * decay * sign * sScale;
    pos = [pos[0] + shake, pos[1] + Math.abs(shake) * 0.4, pos[2]];
    fov = Math.max(22, fov - decay * 6.5);
    roll += decay * sign * 0.045;
  }

  // Engine V7 Multi-Target Auto-Framing guard: centers & pulls camera back so ALL targets fit inside 9:16
  if (cue.frameTargets && cue.frameTargets.length > 0) {
    const multi = computeMultiTargetFrame(cue.frameTargets, fov, 9 / 16, cue.autoFrameFillRatio ?? 0.72);
    lookAt = multi.center;
    const dx = pos[0] - lookAt[0];
    const dy = pos[1] - lookAt[1];
    const dz = pos[2] - lookAt[2];
    const curDist = Math.max(0.001, Math.hypot(dx, dy, dz));
    if (curDist < multi.minDistance) {
      const ratio = multi.minDistance / curDist;
      pos = [
        lookAt[0] + dx * ratio,
        Math.max(0.45, lookAt[1] + dy * ratio),
        lookAt[2] + dz * ratio,
      ];
    }
  } else if (cue.autoFrameSubjectHeight && cue.autoFrameSubjectHeight > 0) {
    // Engine V5 Single-Subject Auto-Framing guard
    const minDist = computeAutoFrameDistance(
      cue.autoFrameSubjectHeight,
      fov,
      cue.autoFrameFillRatio ?? 0.56,
    );
    const dx = pos[0] - lookAt[0];
    const dy = pos[1] - lookAt[1];
    const dz = pos[2] - lookAt[2];
    const curDist = Math.max(0.001, Math.hypot(dx, dy, dz));
    if (curDist < minDist) {
      const ratio = minDist / curDist;
      pos = [
        lookAt[0] + dx * ratio,
        Math.max(0.45, lookAt[1] + dy * ratio),
        lookAt[2] + dz * ratio,
      ];
    }
  }

  return {position: pos, lookAt, fov, roll};
}

export interface CinemaCameraRigProps {
  shots: CinemaShotCue[];
  impactFrames?: number[];
  near?: number;
  far?: number;
  /** Engine V9: Deterministic inertial camera damping within each shot (resets cleanly on shot cuts) */
  smoothDamping?: boolean;
  /** Number of trailing frames for causal exponential camera damping (default 8) */
  dampingFrames?: number;
}

/**
 * Declarative Cinema Camera Director inside ThreeCanvas.
 * Drives PerspectiveCamera position, lookAt, FOV, roll, near/far clipping planes, and beat shakes.
 */
export const CinemaCameraRig: React.FC<CinemaCameraRigProps> = ({
  shots,
  impactFrames = [],
  near = 0.03,
  far = 2500,
  smoothDamping = false,
  dampingFrames = 8,
}) => {
  const frame = useCurrentFrame();
  const {camera} = useThree();

  const activeCue =
    shots.find((s) => frame >= s.startFrame && frame < s.endFrame) ?? shots[shots.length - 1];

  let state = evaluateCinemaShot(frame, activeCue, impactFrames);
  if (smoothDamping && dampingFrames > 1) {
    const startF = Math.max(activeCue.startFrame, frame - dampingFrames + 1);
    let wSum = 0;
    let px = 0;
    let py = 0;
    let pz = 0;
    let lx = 0;
    let ly = 0;
    let lz = 0;
    let fovAcc = 0;
    let rollAcc = 0;
    for (let f = startF; f <= frame; f++) {
      const age = frame - f;
      const w = Math.exp(-age * 0.42);
      const st = evaluateCinemaShot(f, activeCue, impactFrames);
      px += st.position[0] * w;
      py += st.position[1] * w;
      pz += st.position[2] * w;
      lx += st.lookAt[0] * w;
      ly += st.lookAt[1] * w;
      lz += st.lookAt[2] * w;
      fovAcc += st.fov * w;
      rollAcc += st.roll * w;
      wSum += w;
    }
    if (wSum > 0) {
      state = {
        position: [px / wSum, py / wSum, pz / wSum],
        lookAt: [lx / wSum, ly / wSum, lz / wSum],
        fov: fovAcc / wSum,
        roll: rollAcc / wSum,
      };
    }
  }

  useLayoutEffect(() => {
    camera.position.set(state.position[0], state.position[1], state.position[2]);
    camera.lookAt(state.lookAt[0], state.lookAt[1], state.lookAt[2]);
    if (Math.abs(state.roll) > 0.0001) {
      camera.rotateZ(state.roll);
    }
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = state.fov;
      camera.near = near;
      camera.far = far;
      camera.updateProjectionMatrix();
    }
  }, [camera, state.position, state.lookAt, state.fov, state.roll, near, far]);

  return null;
};

/**
 * Alias helper for declarative shot timelines.
 */
export const ShotTimeline: React.FC<CinemaCameraRigProps> = (props) => <CinemaCameraRig {...props} />;

export interface CinematicLetterboxProps {
  /** Height of each black bar as % of screen height (default 10) */
  barPercent?: number;
  startFrame?: number;
  endFrame?: number;
  slideFrames?: number;
}

/**
 * Animated cinematic widescreen black bars (top + bottom) for epic Shorts moments.
 */
export const CinematicLetterbox: React.FC<CinematicLetterboxProps> = ({
  barPercent = 10,
  startFrame = 0,
  endFrame = 999999,
  slideFrames = 10,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame >= endFrame) return null;

  const enterT = clamp01((frame - startFrame) / Math.max(1, slideFrames));
  const exitT = clamp01((endFrame - frame) / Math.max(1, slideFrames));
  const progress = Math.min(easeOutCubic(enterT), easeOutCubic(exitT));
  const heightPct = barPercent * progress;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 45,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: `${heightPct}%`,
          backgroundColor: '#020617',
          borderBottom: '2px solid rgba(255,255,255,0.12)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: `${heightPct}%`,
          backgroundColor: '#020617',
          borderTop: '2px solid rgba(255,255,255,0.12)',
        }}
      />
    </div>
  );
};
