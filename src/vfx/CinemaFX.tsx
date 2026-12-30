import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export interface ChromaticImpactOverlayProps {
  impactFrames: number[];
  durationFrames?: number;
}

/** Brief 4-frame RGB split + radial edge glow kick triggered on impactFrames */
export const ChromaticImpactOverlay: React.FC<ChromaticImpactOverlayProps> = ({
  impactFrames,
  durationFrames = 4,
}) => {
  const frame = useCurrentFrame();
  let strength = 0;
  for (const imp of impactFrames) {
    const d = frame - imp;
    if (d >= 0 && d < durationFrames) {
      strength = Math.max(strength, 1 - d / durationFrames);
    }
  }
  if (strength <= 0.01) return null;

  const px = Math.round(strength * 14);
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        zIndex: 35,
        boxShadow: `inset ${px}px 0 ${px * 2}px rgba(239,68,68,${0.42 * strength}), inset -${px}px 0 ${px * 2}px rgba(56,189,248,${0.42 * strength})`,
        backdropFilter: `contrast(${1 + strength * 0.22}) saturate(${1 + strength * 0.35})`,
      }}
    />
  );
};

export interface FreezeFrameCardProps {
  startFrame: number;
  durationFrames?: number;
  label?: string;
  accentColor?: string;
}

/** Viral TikTok/Shorts freeze-frame border + halftone tint + comic narration card */
export const FreezeFrameCard: React.FC<FreezeFrameCardProps> = ({
  startFrame,
  durationFrames = 32,
  label = 'IT WAS AT THIS MOMENT...',
  accentColor = '#facc15',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const elapsed = frame - startFrame;
  if (elapsed < 0 || elapsed >= durationFrames) return null;

  const pop = spring({
    frame: elapsed,
    fps,
    config: {damping: 11, stiffness: 320, mass: 0.4},
    from: 0.72,
    to: 1.0,
  });

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        zIndex: 45,
        border: `22px solid ${accentColor}`,
        boxSizing: 'border-box',
        backgroundColor: 'rgba(15, 23, 42, 0.22)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '14%',
          left: '50%',
          transform: `translate(-50%, -50%) rotate(-4deg) scale(${pop})`,
          backgroundColor: '#090d16',
          border: `6px solid ${accentColor}`,
          borderRadius: 18,
          padding: '16px 34px',
          boxShadow: '10px 10px 0px #000000',
        }}
      >
        <span
          style={{
            fontFamily: '"Inter", "Arial Black", sans-serif',
            fontSize: 52,
            fontWeight: 900,
            color: accentColor,
            whiteSpace: 'nowrap',
            letterSpacing: '0.02em',
          }}
        >
          {label}
        </span>
      </div>
    </AbsoluteFill>
  );
};

export interface WhipPanOverlayProps {
  triggerFrames: number[];
  durationFrames?: number;
  direction?: 'horizontal' | 'vertical';
}

/** Directional motion-streak sweep across fast scene transitions */
export const WhipPanOverlay: React.FC<WhipPanOverlayProps> = ({
  triggerFrames,
  durationFrames = 6,
  direction = 'horizontal',
}) => {
  const frame = useCurrentFrame();
  let prog = -1;
  for (const tf of triggerFrames) {
    const d = frame - tf;
    if (d >= 0 && d < durationFrames) {
      prog = d / durationFrames;
      break;
    }
  }
  if (prog < 0) return null;

  const opacity = Math.sin(prog * Math.PI) * 0.55;
  const grad =
    direction === 'horizontal'
      ? 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.65) 50%, rgba(255,255,255,0) 100%)'
      : 'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.65) 50%, rgba(255,255,255,0) 100%)';

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        zIndex: 38,
        background: grad,
        opacity,
      }}
    />
  );
};
