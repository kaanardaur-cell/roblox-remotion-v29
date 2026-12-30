import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export type ViralCaptionStyleV23 = 'goopiePop' | 'geloHighlight' | 'r6UpperCaps';

export interface WordTimingV23 {
  word: string;
  startFrame: number;
  endFrame: number;
  highlight?: 'yellow' | 'red' | 'cyan' | 'green';
}

export interface CaptionLineV23 {
  id: string;
  text: string;
  startFrame: number;
  endFrame: number;
  /** Optional exact WordBoundary timings from audio_pipeline_v23.py (falls back cleanly if omitted) */
  words?: WordTimingV23[];
  accentColor?: string;
}

const EMPHASIS_RE =
  /^(NEVER|EXIT|STOP|CUT|LOOP|TRAP|SECRET|MOUSE|MICE|FREE|GIANT|DIGGING|WAIT|WHAT|WHY|EVERYWHERE|FALLING|CEILING|TOWN|NO|YES|RUN|NOW|DEAD|BANNED|RICH|ZERO|\d+K?)$/i;

function stripEmojis(s: string): string {
  return s.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '').trim();
}

function buildFallbackWords(line: CaptionLineV23): WordTimingV23[] {
  const raw = stripEmojis(line.text).split(/\s+/).filter(Boolean);
  if (raw.length === 0) return [];
  const total = Math.max(1, line.endFrame - line.startFrame);
  const weights = raw.map((w) => Math.max(2, w.length));
  const sumW = weights.reduce((a, b) => a + b, 0);
  let cursor = line.startFrame;
  return raw.map((w, i) => {
    const dur = Math.max(4, Math.round((weights[i] / sumW) * total));
    const startFrame = cursor;
    const endFrame = i === raw.length - 1 ? line.endFrame : Math.min(line.endFrame, cursor + dur);
    cursor = endFrame;
    const clean = w.replace(/[^a-zA-Z0-9#]/g, '');
    const highlight = EMPHASIS_RE.test(clean)
      ? clean === 'STOP' || clean === 'NEVER' || clean === 'CUT' || clean === 'TRAP'
        ? 'red'
        : 'yellow'
      : undefined;
    return {word: w, startFrame, endFrame, highlight};
  });
}

export interface ViralCaptionsV23Props {
  lines: CaptionLineV23[];
  stylePreset?: ViralCaptionStyleV23;
  /** Safe bottom offset in pixels for lower-center presets (default 295 avoids YouTube/Reels/TikTok UI!) */
  bottomPx?: number;
  /** Safe top offset in pixels for r6UpperCaps preset */
  topPx?: number;
}

/**
 * Engine V23 Millisecond Word-Boundary Synced Viral Caption Engine:
 * - Zero emojis, zero floating head badges, strictly locked inside 9:16 social safe-zones
 * - 3 authentic multi-million-view viral styles:
 *   1. `goopiePop`: 1-word bold yellow spring-pop with thick black outline (@goopie_yt 10M)
 *   2. `geloHighlight`: 2–3 word bold white chunks with yellow/cyan/red keyword pops (@GeloStories98 17M)
 *   3. `r6UpperCaps`: Upper-center bold white with ALL-CAPS dramatic emphasis (@r6rants 9.6M)
 */
export const ViralCaptionsV23: React.FC<ViralCaptionsV23Props> = ({
  lines,
  stylePreset = 'goopiePop',
  bottomPx = 295,
  topPx = 240,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const activeLine = lines.find((l) => frame >= l.startFrame && frame <= l.endFrame);
  if (!activeLine) return null;

  const words =
    activeLine.words && activeLine.words.length > 0
      ? activeLine.words
      : buildFallbackWords(activeLine);
  if (words.length === 0) return null;

  const activeIdx = Math.max(
    0,
    words.findIndex((w) => frame >= w.startFrame && frame <= w.endFrame),
  );
  const currentWord = words[activeIdx] ?? words[words.length - 1];

  const popScale = spring({
    frame: Math.max(0, frame - currentWord.startFrame),
    fps,
    config: {damping: 12, stiffness: 280, mass: 0.45},
    from: 0.72,
    to: 1.0,
  });

  if (stylePreset === 'goopiePop') {
    const cleanWord = stripEmojis(currentWord.word);
    return (
      <AbsoluteFill style={{pointerEvents: 'none', zIndex: 55}}>
        <div
          style={{
            position: 'absolute',
            left: 56,
            right: 56,
            bottom: bottomPx,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              fontFamily: '"Impact", "Arial Black", "Segoe UI", sans-serif',
              fontSize: 94,
              fontWeight: 900,
              letterSpacing: 1.5,
              color: currentWord.highlight === 'red' ? '#f87171' : '#fde047',
              transform: `scale(${popScale})`,
              WebkitTextStroke: '10px #09090b',
              paintOrder: 'stroke fill',
              textShadow: '0 10px 24px rgba(0,0,0,0.85)',
              textAlign: 'center',
              lineHeight: 1.05,
            }}
          >
            {cleanWord}
          </span>
        </div>
      </AbsoluteFill>
    );
  }

  // Chunk into 3-word groups for geloHighlight / r6UpperCaps
  const chunkSize = 3;
  const chunkStart = Math.floor(activeIdx / chunkSize) * chunkSize;
  const chunk = words.slice(chunkStart, chunkStart + chunkSize);

  const isUpper = stylePreset === 'r6UpperCaps';

  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 55}}>
      <div
        style={{
          position: 'absolute',
          left: 52,
          right: 52,
          ...(isUpper ? {top: topPx} : {bottom: bottomPx}),
          display: 'flex',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 24,
        }}
      >
        {chunk.map((w, ci) => {
          const globalIdx = chunkStart + ci;
          const isActive = globalIdx === activeIdx;
          const clean = stripEmojis(w.word);
          const isEmph = Boolean(w.highlight) || EMPHASIS_RE.test(clean.replace(/[^a-zA-Z0-9]/g, ''));
          const color =
            w.highlight === 'red'
              ? '#ef4444'
              : w.highlight === 'cyan'
                ? '#38bdf8'
                : w.highlight === 'green'
                  ? '#4ade80'
                  : isActive || (stylePreset === 'geloHighlight' && isEmph)
                    ? '#fde047'
                    : '#ffffff';

          return (
            <span
              key={globalIdx}
              style={{
                fontFamily: '"Arial Black", "Impact", "Segoe UI", sans-serif',
                fontSize: isActive ? 74 : 68,
                fontWeight: 900,
                textTransform: isUpper && isEmph ? 'uppercase' : 'none',
                color,
                transform: isActive ? `scale(${popScale * 1.06})` : 'scale(1)',
                WebkitTextStroke: '8px #09090b',
                paintOrder: 'stroke fill',
                textShadow: '0 8px 20px rgba(0,0,0,0.85)',
                lineHeight: 1.1,
              }}
            >
              {clean}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
