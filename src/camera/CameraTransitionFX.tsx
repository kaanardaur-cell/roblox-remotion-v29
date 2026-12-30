import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp01, easeInOutCubic, easeOutCubic} from '../animation/poses';

export type CameraTransitionType = 'irisWipe' | 'zoomBlurWhip' | 'glitchCut' | 'impactFlashCut';

export interface CameraTransitionFXProps {
  type: CameraTransitionType;
  /** Center frame of the cut */
  cutFrame: number;
  /** Total duration in frames (default 14) */
  durationFrames?: number;
  color?: string;
}

/**
 * Snappy 2D post-process transition overlay centered around a scene cut frame.
 */
export const CameraTransitionFX: React.FC<CameraTransitionFXProps> = ({
  type,
  cutFrame,
  durationFrames = 14,
  color = '#ffffff',
}) => {
  const frame = useCurrentFrame();
  const half = Math.max(2, Math.floor(durationFrames / 2));
  const start = cutFrame - half;
  const end = cutFrame + half;

  if (frame < start || frame > end) return null;

  const t = clamp01((frame - start) / Math.max(1, end - start));
  // Peaks at 1 right at cutFrame (t = 0.5)
  const peak = 1 - Math.abs(t - 0.5) * 2;

  if (type === 'impactFlashCut') {
    const alpha = Math.pow(peak, 1.3) * 0.92;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 60,
          backgroundColor: color,
          opacity: alpha,
        }}
      />
    );
  }

  if (type === 'irisWipe') {
    // Closes down to 0% radius at cutFrame, then opens back to 120%
    const radiusPct = (1 - easeInOutCubic(peak)) * 115;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 60,
          background: `radial-gradient(circle at 50% 50%, transparent ${radiusPct}%, #020617 ${radiusPct + 4}%)`,
        }}
      />
    );
  }

  if (type === 'zoomBlurWhip') {
    const streak = easeOutCubic(peak);
    const shiftX = (t - 0.5) * 160;
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 60,
          opacity: streak * 0.78,
          background: `repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 14px, transparent 14px, transparent 42px)`,
          transform: `translateX(${shiftX}px) scaleX(${1 + streak * 0.35})`,
          backdropFilter: `blur(${(streak * 6).toFixed(1)}px)`,
        }}
      />
    );
  }

  // glitchCut
  const sliceCount = 8;
  const intensity = peak;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 60,
        overflow: 'hidden',
      }}
    >
      {Array.from({length: sliceCount}, (_, i) => {
        const seed = Math.sin((frame + 1) * 12.9898 + i * 78.233) * 43758.5453;
        const frac = seed - Math.floor(seed);
        const offset = (frac - 0.5) * 140 * intensity;
        const isCyan = i % 2 === 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: `${(i / sliceCount) * 100}%`,
              height: `${100 / sliceCount + 0.5}%`,
              transform: `translateX(${offset}px)`,
              backgroundColor: isCyan ? 'rgba(34,211,238,0.28)' : 'rgba(244,63,94,0.28)',
              mixBlendMode: 'screen',
              opacity: intensity * 0.9,
            }}
          />
        );
      })}
    </div>
  );
};
