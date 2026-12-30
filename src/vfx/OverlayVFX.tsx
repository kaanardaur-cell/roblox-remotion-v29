import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

export interface SpeedLinesOverlayProps {
  active?: boolean;
  intensity?: number;
  color?: string;
  lineCount?: number;
}

/** Deterministic anime radial speedlines overlay for dashes, blocks, and dunks */
export const SpeedLinesOverlay: React.FC<SpeedLinesOverlayProps> = ({
  active = true,
  intensity = 0.75,
  color = 'rgba(255, 255, 255, 0.85)',
  lineCount = 34,
}) => {
  const frame = useCurrentFrame();
  if (!active || intensity <= 0.01) {
    return null;
  }

  const spinDeg = (frame * 17) % 360;

  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: Math.min(1, intensity)}}>
      <svg viewBox="0 0 1080 1920" style={{width: '100%', height: '100%'}}>
        <g transform={`translate(540, 960) rotate(${spinDeg})`}>
          {Array.from({length: lineCount}, (_, i) => {
            const angle = (i / lineCount) * Math.PI * 2;
            const innerR = 390 + ((i * 53 + frame * 11) % 140);
            const outerR = 1180;
            const width = 3 + (i % 4) * 2.2;
            const x1 = Math.cos(angle) * innerR;
            const y1 = Math.sin(angle) * innerR;
            const x2 = Math.cos(angle) * outerR;
            const y2 = Math.sin(angle) * outerR;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={color}
                strokeWidth={width}
                strokeLinecap="round"
              />
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export interface ImpactFlashOverlayProps {
  impactFrames: number[];
  flashFrames?: number;
  tintColor?: string;
  vignetteStrength?: number;
}

/** 2-3 frame pure white/tint impact flashes + subtle dark vignette pulse on hit frames */
export const ImpactFlashOverlay: React.FC<ImpactFlashOverlayProps> = ({
  impactFrames,
  flashFrames = 2,
  tintColor = '255, 255, 255',
  vignetteStrength = 0.52,
}) => {
  const frame = useCurrentFrame();

  let opacity = 0;
  for (const imp of impactFrames) {
    const d = frame - imp;
    if (d === 0) opacity = Math.max(opacity, 0.94);
    else if (d === 1) opacity = Math.max(opacity, 0.62);
    else if (flashFrames >= 3 && d === 2) opacity = Math.max(opacity, 0.28);
  }

  return (
    <>
      {vignetteStrength > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle, rgba(0,0,0,0) 48%, rgba(0,0,0,${vignetteStrength}) 100%)`,
            pointerEvents: 'none',
          }}
        />
      )}
      {opacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(${tintColor}, ${opacity})`,
            pointerEvents: 'none',
          }}
        />
      )}
    </>
  );
};
