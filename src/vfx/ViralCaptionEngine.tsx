import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp01, easeOutBack} from '../animation/poses';

export interface ViralCaptionLine {
  id: string;
  startFrame: number;
  endFrame: number;
  text: string;
  speaker?: 'narrator' | 'cashier' | 'mascot' | string;
}

export interface ViralCaptionsProps {
  lines: ViralCaptionLine[];
  /** Max words shown on screen at once: 1 = pure single-word pop, 2 = crisp 1-2 word viral chunks (default 2) */
  maxWordsPerChunk?: 1 | 2;
  /** Vertical placement from bottom (default '14%') */
  bottom?: string;
  /** Locale for uppercase formatting (e.g., 'en-US' vs 'tr-TR') */
  locale?: string;
}

interface CaptionChunk {
  words: string[];
  startFrame: number;
  endFrame: number;
  index: number;
}

/**
 * Splits a spoken line into crisp 1–2 word viral Shorts chunks weighted by word character
 * length so timing hugs speech cadence tightly without bulky multi-line subtitle boxes.
 */
function buildChunksForLine(line: ViralCaptionLine, maxWords: 1 | 2): CaptionChunk[] {
  const rawWords = line.text.trim().split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return [];

  const groups: string[][] = [];
  let i = 0;
  while (i < rawWords.length) {
    const w = rawWords[i];
    const endsPause = /[.,!?:]$/.test(w);
    const isLong = w.length >= 8;
    if (maxWords === 1 || endsPause || isLong || i + 1 >= rawWords.length) {
      groups.push([w]);
      i += 1;
    } else {
      const next = rawWords[i + 1];
      // Pair only if combined length stays super punchy (<= 13 chars)
      if (w.length + next.length <= 13) {
        groups.push([w, next]);
        i += 2;
      } else {
        groups.push([w]);
        i += 1;
      }
    }
  }

  const weights = groups.map((g) => {
    const joined = g.join(' ');
    const pauseBoost = /[.!?]$/.test(joined) ? 4 : /[,:]$/.test(joined) ? 2 : 0;
    return Math.max(3, joined.length + pauseBoost);
  });
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const totalDur = Math.max(1, line.endFrame - line.startFrame);

  const chunks: CaptionChunk[] = [];
  let cursor = line.startFrame;
  for (let idx = 0; idx < groups.length; idx++) {
    const isLast = idx === groups.length - 1;
    const dur = isLast
      ? Math.max(1, line.endFrame - cursor)
      : Math.max(4, Math.round((weights[idx] / totalWeight) * totalDur));
    chunks.push({
      words: groups[idx],
      startFrame: cursor,
      endFrame: isLast ? line.endFrame : cursor + dur,
      index: idx,
    });
    cursor += dur;
  }
  return chunks;
}

/**
 * Reusable Engine V11 Word-by-Word Viral Shorts Captions:
 * - Zero bulky dark boxes blocking the 3D scene!
 * - Punchy 1–2 word chunks synced to speech cadence with crisp spring pop-in
 * - Thick dark outline + vivid active-word highlight (yellow / red / ice blue)
 */
export const ViralCaptions: React.FC<ViralCaptionsProps> = ({
  lines,
  maxWordsPerChunk = 2,
  bottom = '27%',
  locale = 'tr-TR',
}) => {
  const frame = useCurrentFrame();
  const activeLine = lines.find((l) => frame >= l.startFrame && frame <= l.endFrame);
  if (!activeLine) return null;

  const chunks = buildChunksForLine(activeLine, maxWordsPerChunk);
  const chunk =
    chunks.find((c) => frame >= c.startFrame && frame <= c.endFrame) ??
    chunks[chunks.length - 1];
  if (!chunk) return null;

  const local = frame - chunk.startFrame;
  const pop = 0.82 + 0.18 * easeOutBack(clamp01(local / 5));
  const chunkProg = clamp01(local / Math.max(1, chunk.endFrame - chunk.startFrame));
  const activeWordIdx = Math.min(chunk.words.length - 1, Math.floor(chunkProg * chunk.words.length));

  const isCashier = activeLine.speaker === 'cashier';
  const isMascotDrop = activeLine.speaker === 'mascot';
  const tiltDeg = chunk.index % 2 === 0 ? -1.4 : 1.4;

  const highlightColor = isCashier ? '#38bdf8' : isMascotDrop ? '#ef4444' : '#facc15';
  const fontSize = isMascotDrop ? 96 : chunk.words.length === 1 ? 84 : 74;

  return (
    <div
      style={{
        position: 'absolute',
        bottom,
        left: '5%',
        right: '5%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 72,
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: 18,
          justifyContent: 'center',
          alignItems: 'center',
          flexWrap: 'nowrap',
          transform: `scale(${pop}) rotate(${tiltDeg}deg)`,
        }}
      >
        {chunk.words.map((word, idx) => {
          const isActive = idx === activeWordIdx || chunk.words.length === 1;
          const color = isActive ? highlightColor : '#ffffff';
          return (
            <span
              key={idx}
              style={{
                fontFamily: '"Arial Black", "Montserrat", "Noto Sans", system-ui, sans-serif',
                fontWeight: 900,
                fontSize,
                lineHeight: 1.05,
                letterSpacing: 1.4,
                color,
                WebkitTextStroke: '4px #020617',
                textShadow:
                  '0 6px 0 #020617, 0 12px 26px rgba(0, 0, 0, 0.85), -3px -3px 0 #020617, 3px -3px 0 #020617',
                transform: isActive ? 'scale(1.07)' : 'scale(0.96)',
              }}
            >
              {word.toLocaleUpperCase(locale)}
            </span>
          );
        })}
      </div>
    </div>
  );
};
