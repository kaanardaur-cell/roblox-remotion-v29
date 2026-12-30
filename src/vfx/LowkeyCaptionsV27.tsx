import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

export interface LowkeyWordV27 {
  word: string;
  startFrame: number;
  endFrame: number;
}

export interface LowkeyCaptionBeatV27 {
  id: string;
  startFrame: number;
  endFrame: number;
  words: LowkeyWordV27[];
  /** Optional accent mode: 'redPunch' highlights keywords in crimson fill, 'goldQuote' uses warm gold outline */
  mode?: 'default' | 'redPunch' | 'goldQuote' | 'cyanQuote';
  /** Specific uppercase tokens rendered in bold crimson fill (`KANUNMUŞ`, `SOLA`, `HOP!`, etc.) */
  redWords?: string[];
}

export interface LowkeyCaptionsV27Props {
  beats: LowkeyCaptionBeatV27[];
  bottomPx?: number;
}

/**
 * Engine V27 — Pure `@lowkey_turkish` Subtitle Renderer
 * - ZERO cluttered top HUD pills, ZERO channel watermarks, ZERO "Abone Ol" spam!
 * - Displays 1–3 punchy chunky words at a time in the lower ~22% safe zone
 * - Thick crisp black outline (or gold/cyan outline for spoken dialogue), with bold RED FILL
 *   on unhinged absurdity punch words (`KANUNMUŞ`, `BEDAVA`, `SOLA`, `HOP!`, `İSMAİL`)!
 */
export const LowkeyCaptionsV27: React.FC<LowkeyCaptionsV27Props> = ({
  beats,
  bottomPx = 340,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Find active beat
  const activeBeat = beats.find((b) => frame >= b.startFrame && frame < b.endFrame);
  if (!activeBeat || activeBeat.words.length === 0) return null;

  // Group words into rapid 1–3 word chunks (exactly like @lowkey_turkish's crisp 1.2s rhythm!)
  const chunks: Array<{words: LowkeyWordV27[]; start: number; end: number}> = [];
  let i = 0;
  while (i < activeBeat.words.length) {
    const w0 = activeBeat.words[i];
    const isShortBreak =
      w0.word.endsWith('.') || w0.word.endsWith('!') || w0.word.endsWith('?');
    let take = 1;
    if (!isShortBreak && i + 1 < activeBeat.words.length) {
      take = 2;
      const w1 = activeBeat.words[i + 1];
      const combinedLen = w0.word.length + w1.word.length;
      if (
        combinedLen <= 11 &&
        !w1.word.endsWith('.') &&
        !w1.word.endsWith('!') &&
        i + 2 < activeBeat.words.length
      ) {
        take = 3;
      }
    }
    const slice = activeBeat.words.slice(i, i + take);
    chunks.push({
      words: slice,
      start: slice[0].startFrame,
      end: slice[slice.length - 1].endFrame + 2,
    });
    i += take;
  }

  const activeChunk =
    chunks.find((c) => frame >= c.start && frame < c.end) ?? chunks[chunks.length - 1];
  if (!activeChunk) return null;

  const pop = spring({
    frame: Math.max(0, frame - activeChunk.start),
    fps,
    config: {damping: 14, stiffness: 320, mass: 0.42},
    from: 0.86,
    to: 1.0,
  });

  const strokeColor =
    activeBeat.mode === 'goldQuote'
      ? '#b45309'
      : activeBeat.mode === 'cyanQuote'
        ? '#0369a1'
        : '#090d16';

  const redSet = new Set((activeBeat.redWords ?? []).map((s) => s.toLocaleUpperCase('tr-TR')));

  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        bottom: bottomPx,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '0 18px',
          transform: `scale(${pop})`,
          textAlign: 'center',
          lineHeight: 1.08,
        }}
      >
        {activeChunk.words.map((w, idx) => {
          const cleanUpper = w.word
            .replace(/[.,!?"'’“”]/g, '')
            .toLocaleUpperCase('tr-TR');
          const isRed =
            activeBeat.mode === 'redPunch' ||
            redSet.has(cleanUpper);
          return (
            <span
              key={`${idx}_${w.startFrame}`}
              style={{
                fontFamily: '"Arial Black", "Impact", "Segoe UI", sans-serif',
                fontSize: 78,
                fontWeight: 900,
                letterSpacing: 1.2,
                color: isRed ? '#ef4444' : '#ffffff',
                WebkitTextStroke: `15px ${strokeColor}`,
                paintOrder: 'stroke fill',
                textShadow: '0 8px 20px rgba(0,0,0,0.65)',
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
