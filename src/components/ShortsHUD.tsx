import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export interface KaraokeWord {
  text: string;
  startFrame: number;
  endFrame: number;
  color?: string;
}

export interface CaptionCue {
  text: string;
  startFrame: number;
  endFrame: number;
  highlight?: boolean;
  /** Optional word-by-word karaoke timing inside the caption window */
  words?: KaraokeWord[];
}

export const ShortsHUD: React.FC<{
  captions: CaptionCue[];
  topPercent?: number;
  /** Max words shown simultaneously so captions never cover actors or bottom tickers (default 4) */
  maxWordsPerChunk?: number;
}> = ({captions, topPercent = 70, maxWordsPerChunk = 4}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const active = captions.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) {
    return null;
  }

  const localFrame = Math.max(0, frame - active.startFrame);
  const pop = spring({
    frame: localFrame,
    fps,
    config: {damping: 14, stiffness: 280, mass: 0.45},
    from: 0.86,
    to: 1.0,
  });

  const baseStyle: React.CSSProperties = {
    fontFamily: '"Inter", "Segoe UI", "Arial Black", sans-serif',
    fontSize: active.highlight ? 88 : 76,
    fontWeight: 900,
    lineHeight: 1.08,
    textAlign: 'center',
    letterSpacing: '-0.01em',
    WebkitTextStroke: '15px #000000',
    paintOrder: 'stroke fill',
    textShadow: '0 8px 24px rgba(0, 0, 0, 0.85)',
    userSelect: 'none',
  };

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: `${topPercent}%`,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 48px',
          transform: `scale(${pop})`,
        }}
      >
        {active.words && active.words.length > 0 ? (
          (() => {
            // Auto-chunk long lines into crisp 3-4 word viral Shorts pages so captions never overflow
            const chunkSize = Math.max(2, maxWordsPerChunk);
            let currentWordIdx = active.words.findIndex(
              (w) => frame >= w.startFrame && frame <= w.endFrame,
            );
            if (currentWordIdx === -1) {
              // Pick latest spoken word or 0
              currentWordIdx = active.words.reduce(
                (acc, w, idx) => (frame >= w.startFrame ? idx : acc),
                0,
              );
            }
            const chunkStart = Math.floor(currentWordIdx / chunkSize) * chunkSize;
            const visibleWords = active.words.slice(chunkStart, chunkStart + chunkSize);

            return (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: '16px 38px',
                }}
              >
                {visibleWords.map((w, idx) => {
                  const isCurrent = frame >= w.startFrame && frame <= w.endFrame;
                  const isSpoken = frame > w.endFrame;
                  const wordPop = isCurrent
                    ? spring({
                        frame: Math.max(0, frame - w.startFrame),
                        fps,
                        config: {damping: 11, stiffness: 320, mass: 0.35},
                        from: 0.92,
                        to: 1.12,
                      })
                    : 1.0;
                  return (
                    <span
                      key={`${chunkStart}-${idx}`}
                      style={{
                        ...baseStyle,
                        display: 'inline-block',
                        padding: '0 6px',
                        color: isCurrent
                          ? w.color ?? '#FFE135'
                          : isSpoken
                            ? '#FFFFFF'
                            : 'rgba(241, 245, 249, 0.85)',
                        transform: `scale(${wordPop})`,
                      }}
                    >
                      {w.text}
                    </span>
                  );
                })}
              </div>
            );
          })()
        ) : (
          <span
            style={{
              ...baseStyle,
              color: active.highlight ? '#FFE135' : '#FFFFFF',
            }}
          >
            {active.text}
          </span>
        )}
      </div>
    </AbsoluteFill>
  );
};
