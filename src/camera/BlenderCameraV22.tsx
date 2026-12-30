import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {easeInOutCubic} from '../animation/BlenderAnimV22';

export interface BlenderShotSpecV22 {
  startFrame: number;
  endFrame: number;
  posStart: [number, number, number];
  posEnd: [number, number, number];
  lookStart: [number, number, number];
  lookEnd: [number, number, number];
  fovStart?: number;
  fovEnd?: number;
  roll?: number;
  /** Subtle organic handheld breathing amplitude (0 = locked tripod, 0.04 = natural cinema) */
  handheld?: number;
}

/**
 * Engine V22 Declarative Cinema Camera Director:
 * Supports all 6 @goopie.yt viral shot grammars (Low-Angle Tilt-Up, High-Angle Bird's-Eye Crane,
 * Over-the-Shoulder Walk, Intimate Window 3/4, Dining Table Foreground Depth, and Red-Carpet Wide)!
 */
export const BlenderCameraDirectorV22: React.FC<{
  frame: number;
  fps: number;
  shots: BlenderShotSpecV22[];
}> = ({frame, fps, shots}) => {
  const {camera} = useThree();

  let active = shots[0];
  for (const s of shots) {
    if (frame >= s.startFrame && frame < s.endFrame) {
      active = s;
      break;
    }
    if (frame >= s.startFrame) active = s;
  }

  const dur = Math.max(1, active.endFrame - active.startFrame);
  const rawP = Math.max(0, Math.min(1, (frame - active.startFrame) / dur));
  const p = easeInOutCubic(rawP);
  const t = frame / Math.max(1, fps);

  const lerp = (a: number, b: number) => a + (b - a) * p;
  const hh = active.handheld ?? 0.025;
  const hx = Math.sin(t * 1.9) * hh;
  const hy = Math.cos(t * 2.3) * hh * 0.7;

  const px = lerp(active.posStart[0], active.posEnd[0]) + hx;
  const py = lerp(active.posStart[1], active.posEnd[1]) + hy;
  const pz = lerp(active.posStart[2], active.posEnd[2]);

  const lx = lerp(active.lookStart[0], active.lookEnd[0]);
  const ly = lerp(active.lookStart[1], active.lookEnd[1]);
  const lz = lerp(active.lookStart[2], active.lookEnd[2]);

  const fov = lerp(active.fovStart ?? 54, active.fovEnd ?? active.fovStart ?? 54);
  const roll = active.roll ?? 0;

  useLayoutEffect(() => {
    camera.position.set(px, py, pz);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(lx, ly, lz);
    if (roll !== 0) camera.rotation.z += roll;
  }, [camera, px, py, pz, lx, ly, lz, fov, roll]);

  return null;
};
