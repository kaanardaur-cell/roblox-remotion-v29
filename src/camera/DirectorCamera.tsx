import React, {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {useCurrentFrame} from 'remotion';
import {clamp01, easeInOutCubic, easeOutBack, easeOutCubic} from '../animation/poses';

export type CameraEase = 'linear' | 'easeOut' | 'easeInOut' | 'whip' | 'back';

export interface ShotCue {
  id?: string;
  startFrame: number;
  endFrame: number;
  fromPos: [number, number, number];
  toPos: [number, number, number];
  fromLookAt: [number, number, number];
  toLookAt: [number, number, number];
  fovFrom?: number;
  fovTo?: number;
  rollFrom?: number;
  rollTo?: number;
  ease?: CameraEase;
  handheldAmount?: number;
}

export interface DirectorCameraState {
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  roll: number;
  impactDecay: number;
}

function applyEase(t: number, ease: CameraEase = 'easeInOut'): number {
  const c = clamp01(t);
  switch (ease) {
    case 'linear':
      return c;
    case 'easeOut':
      return easeOutCubic(c);
    case 'whip':
      return c < 0.5 ? 8 * c * c * c * c : 1 - Math.pow(-2 * c + 2, 4) / 2;
    case 'back':
      return easeOutBack(c);
    case 'easeInOut':
    default:
      return easeInOutCubic(c);
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerp3(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export function evaluateDirectorShot(
  frame: number,
  shots: ShotCue[],
  impactFrames: number[] = [],
  shakeStrength = 0.55,
  punchZoomFov = 7.0,
): DirectorCameraState {
  const activeShot =
    shots.find((s) => frame >= s.startFrame && frame < s.endFrame) ?? shots[shots.length - 1];

  const dur = Math.max(1, activeShot.endFrame - activeShot.startFrame);
  const rawT = clamp01((frame - activeShot.startFrame) / dur);
  const t = applyEase(rawT, activeShot.ease ?? 'easeInOut');

  const basePos = lerp3(activeShot.fromPos, activeShot.toPos, t);
  const baseLook = lerp3(activeShot.fromLookAt, activeShot.toLookAt, t);
  const baseFov = lerp(activeShot.fovFrom ?? 48, activeShot.fovTo ?? activeShot.fovFrom ?? 48, t);
  const baseRoll = lerp(activeShot.rollFrom ?? 0, activeShot.rollTo ?? activeShot.rollFrom ?? 0, t);

  // Latest impact frame within 16 frames triggers punch-zoom + directional shake
  let activeImpactIdx = -1;
  let impactOffset = 999;
  for (let i = 0; i < impactFrames.length; i++) {
    const diff = frame - impactFrames[i];
    if (diff >= 0 && diff < 16 && diff < impactOffset) {
      impactOffset = diff;
      activeImpactIdx = i;
    }
  }
  const impactDecay = activeImpactIdx >= 0 ? Math.max(0, 1 - impactOffset / 16) : 0;
  const dirSign = activeImpactIdx % 2 === 1 ? -1 : 1;
  const impactShake = impactDecay > 0 ? Math.sin(frame * 2.5) * shakeStrength * impactDecay * dirSign : 0;

  const hh = activeShot.handheldAmount ?? 0;
  const hhX = hh > 0 ? Math.sin(frame * 0.43) * hh : 0;
  const hhY = hh > 0 ? Math.cos(frame * 0.67) * hh * 0.7 : 0;

  return {
    pos: [basePos[0] + impactShake + hhX, basePos[1] + Math.abs(impactShake) * 0.45 + hhY, basePos[2]],
    lookAt: baseLook,
    fov: Math.max(22, baseFov - impactDecay * punchZoomFov),
    roll: baseRoll + impactDecay * dirSign * 0.045,
    impactDecay,
  };
}

export interface DirectorCameraProps {
  shots: ShotCue[];
  impactFrames?: number[];
  shakeStrength?: number;
  punchZoomFov?: number;
}

/**
 * Reusable declarative camera controller inside ThreeCanvas.
 * Drives position, target, FOV, Dutch tilt/roll, handheld jitter, and beat-impact shake/punch.
 */
export const DirectorCamera: React.FC<DirectorCameraProps> = ({
  shots,
  impactFrames = [],
  shakeStrength = 0.55,
  punchZoomFov = 7.0,
}) => {
  const frame = useCurrentFrame();
  const {camera, gl, scene} = useThree();
  const state = evaluateDirectorShot(frame, shots, impactFrames, shakeStrength, punchZoomFov);

  useLayoutEffect(() => {
    camera.position.set(state.pos[0], state.pos[1], state.pos[2]);
    if ('fov' in camera && typeof camera.fov === 'number') {
      (camera as {fov: number}).fov = state.fov;
    }
    camera.lookAt(state.lookAt[0], state.lookAt[1], state.lookAt[2]);
    if (state.roll !== 0) {
      camera.rotateZ(state.roll);
    }
    camera.updateProjectionMatrix();
    gl.render(scene, camera);
  }, [
    camera,
    gl,
    scene,
    state.pos[0],
    state.pos[1],
    state.pos[2],
    state.lookAt[0],
    state.lookAt[1],
    state.lookAt[2],
    state.fov,
    state.roll,
  ]);

  return null;
};
