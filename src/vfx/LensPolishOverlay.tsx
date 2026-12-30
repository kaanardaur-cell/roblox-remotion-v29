import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

export type LensPolishPreset = 'warmSun' | 'neonBloom' | 'subtleFilm';

export interface LensPolishOverlayProps {
  preset?: LensPolishPreset;
  /** Position of the light source in screen percentage [x%, y%] */
  sunPosPct?: [number, number];
  /** Overall optical intensity multiplier (0..1.5, default 0.85) */
  intensity?: number;
}

/**
 * Engine V8 2D Cinema Lens Polish Overlay.
 * Adds subtle anamorphic sun/neon flare streaks, secondary ghost rings, and a delicate film vignette.
 */
export const LensPolishOverlay: React.FC<LensPolishOverlayProps> = ({
  preset = 'warmSun',
  sunPosPct = [78, 16],
  intensity = 0.85,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(1, fps);

  const breathe = 0.92 + 0.08 * Math.sin(t * 1.9);
  const alpha = Math.max(0, Math.min(1.5, intensity)) * breathe;
  const [sx, sy] = sunPosPct;

  // Opposite ghost positions along axis through center (50, 50)
  const ghost1X = 50 + (50 - sx) * 0.45;
  const ghost1Y = 50 + (50 - sy) * 0.45;
  const ghost2X = 50 + (50 - sx) * 0.95;
  const ghost2Y = 50 + (50 - sy) * 0.95;

  const isWarm = preset === 'warmSun';
  const isNeon = preset === 'neonBloom';

  const coreColor = isNeon
    ? 'rgba(84, 232, 255, 0.36)'
    : isWarm
      ? 'rgba(255, 236, 178, 0.42)'
      : 'rgba(255, 248, 230, 0.16)';

  const streakColor = isNeon
    ? 'rgba(255, 68, 178, 0.34)'
    : isWarm
      ? 'rgba(255, 206, 120, 0.32)'
      : 'rgba(255, 255, 255, 0.12)';

  const ghostColorA = isNeon
    ? 'rgba(139, 92, 246, 0.22)'
    : 'rgba(255, 198, 108, 0.18)';

  const ghostColorB = isNeon
    ? 'rgba(56, 189, 248, 0.18)'
    : 'rgba(125, 211, 252, 0.14)';

  const vignetteStrength = isNeon ? 0.38 : isWarm ? 0.24 : 0.3;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {/* Soft radial bloom halo */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at ${sx}% ${sy}%, ${coreColor} 0%, rgba(255,255,255,0) 44%)`,
          mixBlendMode: 'screen',
          opacity: alpha,
        }}
      />

      {/* Horizontal anamorphic lens flare streak */}
      {preset !== 'subtleFilm' && (
        <div
          style={{
            position: 'absolute',
            left: `${sx - 44}%`,
            top: `${sy - 0.9}%`,
            width: '88%',
            height: '2.0%',
            background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, ${streakColor} 40%, ${coreColor} 50%, ${streakColor} 60%, rgba(255,255,255,0) 100%)`,
            filter: 'blur(9px)',
            mixBlendMode: 'screen',
            opacity: alpha * 0.9,
          }}
        />
      )}

      {/* Secondary optical flare rings */}
      {preset !== 'subtleFilm' && (
        <>
          <div
            style={{
              position: 'absolute',
              left: `${ghost1X}%`,
              top: `${ghost1Y}%`,
              width: 110,
              height: 110,
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(255,255,255,0) 48%, ${ghostColorA} 74%, rgba(255,255,255,0) 100%)`,
              mixBlendMode: 'screen',
              opacity: alpha * 0.75,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: `${ghost2X}%`,
              top: `${ghost2Y}%`,
              width: 170,
              height: 170,
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(255,255,255,0) 56%, ${ghostColorB} 80%, rgba(255,255,255,0) 100%)`,
              mixBlendMode: 'screen',
              opacity: alpha * 0.65,
            }}
          />
        </>
      )}

      {/* Subtle corner cinema vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 56%, rgba(8,10,18,${vignetteStrength}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};
