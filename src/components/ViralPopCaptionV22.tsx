import React, {useMemo} from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

export interface CaptionSegmentV22 {
  id: string;
  text: string;
  startFrame: number;
  endFrame: number;
}

export interface ViralPopCaptionV22Props {
  segments: CaptionSegmentV22[];
  /** Distance from bottom of frame in px (default 215 — safe above Shorts/Reels UI & below character faces) */
  bottom?: number;
  fontSize?: number;
  color?: string;
  strokeColor?: string;
  /** Words displayed together per beat (1 or 2, default 2) */
  wordsPerPair?: 1 | 2;
}

/**
 * Engine V22 — Dynamic Spring-Pop Viral Caption Overlay
 *
 * Renders bold outlined yellow word-by-word captions with a snappy spring-pop
 * entrance animation in the safe lower zone (zero overlap with character feet/faces).
 */
export const ViralPopCaptionV22: React.FC<ViralPopCaptionV22Props> = ({
  segments,
  bottom = 215,
  fontSize = 64,
  color = '#facc15',
  strokeColor = '#090d16',
  wordsPerPair = 2,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const active = useMemo(
    () => segments.find((s) => frame >= s.startFrame && frame <= s.endFrame) ?? null,
    [frame, segments],
  );
  if (!active) return null;

  const words = active.text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  const segDur = Math.max(1, active.endFrame - active.startFrame);
  const progress = Math.max(0, Math.min(0.999, (frame - active.startFrame) / segDur));
  const idx = Math.floor(progress * words.length);
  const pairStartIdx = wordsPerPair === 2 && idx % 2 === 1 ? idx - 1 : idx;
  const pairFrame = active.startFrame + Math.floor((pairStartIdx / words.length) * segDur);

  const pop = spring({
    frame: Math.max(0, frame - pairFrame),
    fps,
    config: {damping: 12, stiffness: 320},
  });
  const scale = 0.86 + pop * 0.14;

  const word = words[idx] ?? '';
  const prevWord = idx > 0 ? words[idx - 1] : '';
  const display = wordsPerPair === 2 && idx % 2 === 1 && prevWord ? `${prevWord} ${word}` : word;

  return (
    <div
      style={{
        position: 'absolute',
        left: 44,
        right: 44,
        bottom,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontFamily: '"Arial Black", "Montserrat", sans-serif',
          fontSize,
          fontWeight: 900,
          color,
          textAlign: 'center',
          lineHeight: 1.08,
          transform: `scale(${scale})`,
          WebkitTextStroke: `4.2px ${strokeColor}`,
          textShadow: '0 8px 22px rgba(0,0,0,0.88)',
        }}
      >
        {display}
      </div>
    </div>
  );
};
