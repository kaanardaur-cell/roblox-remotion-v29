import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export interface CalloutCue {
  text: string;
  startFrame: number;
  durationFrames?: number;
  xPercent?: number;
  yPercent?: number;
  rotateDeg?: number;
  color?: string;
  badgeColor?: string;
  fontSize?: number;
}

export const ComicCallout: React.FC<CalloutCue> = ({
  text,
  startFrame,
  durationFrames = 28,
  xPercent = 50,
  yPercent = 24,
  rotateDeg = -7,
  color = '#FFE135',
  badgeColor = '#dc2626',
  fontSize = 96,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const elapsed = frame - startFrame;
  if (elapsed < 0 || elapsed >= durationFrames) {
    return null;
  }

  const pop = spring({
    frame: elapsed,
    fps,
    config: {damping: 10, stiffness: 340, mass: 0.4},
    from: 0.25,
    to: 1.0,
  });

  const fadeOut =
    elapsed > durationFrames - 6 ? Math.max(0, (durationFrames - elapsed) / 6) : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: `${xPercent}%`,
        top: `${yPercent}%`,
        transform: `translate(-50%, -50%) rotate(${rotateDeg}deg) scale(${pop})`,
        opacity: fadeOut,
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          padding: '10px 28px',
          backgroundColor: badgeColor,
          border: '7px solid #000000',
          borderRadius: 18,
          boxShadow: '10px 10px 0px #000000',
        }}
      >
        <span
          style={{
            fontFamily: '"Inter", "Segoe UI", "Arial Black", sans-serif',
            fontSize,
            fontWeight: 900,
            letterSpacing: '-0.02em',
            color,
            WebkitTextStroke: '12px #000000',
            paintOrder: 'stroke fill',
            lineHeight: 1.0,
            whiteSpace: 'nowrap',
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};

export const ComicCalloutLayer: React.FC<{callouts: CalloutCue[]}> = ({callouts}) => (
  <AbsoluteFill style={{pointerEvents: 'none', zIndex: 40}}>
    {callouts.map((c, idx) => (
      <ComicCallout key={idx} {...c} />
    ))}
  </AbsoluteFill>
);
