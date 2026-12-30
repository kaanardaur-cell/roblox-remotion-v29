import React from 'react';
import {useCurrentFrame} from 'remotion';
import {easeOutCubic} from '../animation/poses';

export interface ShockwaveRingProps {
  triggerFrame: number;
  durationFrames?: number;
  position: [number, number, number];
  rotation?: [number, number, number];
  startScale?: number;
  endScale?: number;
  color?: string;
}

/** Deterministic expanding 3D ring triggered at `triggerFrame` */
export const ShockwaveRing: React.FC<ShockwaveRingProps> = ({
  triggerFrame,
  durationFrames = 26,
  position,
  rotation = [0, 0, 0],
  startScale = 0.6,
  endScale = 7.8,
  color = '#ffffff',
}) => {
  const frame = useCurrentFrame();
  const elapsed = frame - triggerFrame;
  if (elapsed < 0 || elapsed >= durationFrames) {
    return null;
  }

  const u = easeOutCubic(elapsed / durationFrames);
  const scale = startScale + (endScale - startScale) * u;
  const opacity = Math.max(0, 0.92 * (1 - u));

  return (
    <mesh position={position} rotation={rotation} scale={[scale, scale, 1]}>
      <ringGeometry args={[0.76, 1.05, 36]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} side={2} />
    </mesh>
  );
};
