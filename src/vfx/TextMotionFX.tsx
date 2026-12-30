import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp01, easeOutBack, easeOutCubic} from '../animation/poses';

/* ========================================================================== *
 * 1. FloatingPopText — Rising RPG/anime damage & stat popups                 *
 * ========================================================================== */
export interface FloatingPopTextProps {
  text: string;
  startFrame: number;
  durationFrames?: number;
  x?: number;
  y?: number;
  color?: string;
  fontSize?: number;
}

export const FloatingPopText: React.FC<FloatingPopTextProps> = ({
  text,
  startFrame,
  durationFrames = 38,
  x = 540,
  y = 780,
  color = '#4ade80',
  fontSize = 68,
}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const t = clamp01(local / durationFrames);
  const pop = easeOutBack(clamp01(local / 8));
  const riseY = y - easeOutCubic(t) * 140;
  const opacity = local > durationFrames - 10 ? clamp01((durationFrames - local) / 10) : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: riseY,
        transform: `translate(-50%, -50%) scale(${pop})`,
        opacity,
        pointerEvents: 'none',
        zIndex: 54,
        fontFamily: 'Impact, "Arial Black", sans-serif',
        fontSize,
        color,
        WebkitTextStroke: '4px #020617',
        textShadow: '0 8px 18px rgba(0,0,0,0.55)',
        whiteSpace: 'nowrap',
        letterSpacing: 2,
      }}
    >
      {text}
    </div>
  );
};

/* ========================================================================== *
 * 2. ComicOnomatopoeia — Tilted comic punch words ("BAM!", "WHOOSH!", etc.)  *
 * ========================================================================== */
export interface ComicOnomatopoeiaProps {
  word: string;
  startFrame: number;
  durationFrames?: number;
  x?: number;
  y?: number;
  rotateDeg?: number;
  color?: string;
  fontSize?: number;
}

export const ComicOnomatopoeia: React.FC<ComicOnomatopoeiaProps> = ({
  word,
  startFrame,
  durationFrames = 24,
  x = 540,
  y = 520,
  rotateDeg = -12,
  color = '#facc15',
  fontSize = 118,
}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const pop = easeOutBack(clamp01(local / 6));
  const fade = local > durationFrames - 6 ? clamp01((durationFrames - local) / 6) : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotateDeg}deg) scale(${pop})`,
        opacity: fade,
        pointerEvents: 'none',
        zIndex: 54,
        fontFamily: 'Impact, "Arial Black", sans-serif',
        fontSize,
        fontStyle: 'italic',
        color,
        WebkitTextStroke: '6px #020617',
        textShadow: '10px 10px 0 #ef4444',
        whiteSpace: 'nowrap',
        letterSpacing: 3,
      }}
    >
      {word}
    </div>
  );
};

/* ========================================================================== *
 * 3. KineticWordPop — Per-word spring scale + highlight caption engine       *
 * ========================================================================== */
export interface KineticWordPopProps {
  words: string[];
  startFrame: number;
  framesPerWord?: number;
  highlightColor?: string;
  bottomOffset?: number;
}

export const KineticWordPop: React.FC<KineticWordPopProps> = ({
  words,
  startFrame,
  framesPerWord = 10,
  highlightColor = '#facc15',
  bottomOffset = 220,
}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || words.length === 0) return null;

  const activeIdx = Math.min(words.length - 1, Math.floor(local / Math.max(1, framesPerWord)));

  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        bottom: bottomOffset,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '10px 18px',
        pointerEvents: 'none',
        zIndex: 52,
      }}
    >
      {words.map((w, idx) => {
        if (idx > activeIdx) return null;
        const wordAge = local - idx * framesPerWord;
        const pop = easeOutBack(clamp01(wordAge / 6));
        const isCurrent = idx === activeIdx;
        return (
          <span
            key={idx}
            style={{
              fontFamily: 'Impact, "Arial Black", sans-serif',
              fontSize: 64,
              color: isCurrent ? highlightColor : '#ffffff',
              WebkitTextStroke: '4px #020617',
              textShadow: '0 6px 14px rgba(0,0,0,0.6)',
              transform: `scale(${isCurrent ? pop * 1.12 : 1})`,
              display: 'inline-block',
              letterSpacing: 1.5,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};
