import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp01, easeOutBack, easeOutCubic} from '../animation/poses';

/* ========================================================================== *
 * 1. AuraCounterHUD — Live "+10,000 AURA" / "-999,999 AURA" meme counter     *
 * ========================================================================== */
export interface AuraCounterHUDProps {
  delta: number;
  startFrame: number;
  durationFrames?: number;
  label?: string;
  topPx?: number;
}

export const AuraCounterHUD: React.FC<AuraCounterHUDProps> = ({
  delta,
  startFrame,
  durationFrames = 90,
  label = 'AURA',
  topPx = 112,
}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const isGain = delta >= 0;
  const pop = easeOutBack(clamp01(local / 10));
  const countT = easeOutCubic(clamp01(local / 24));
  const curVal = Math.round(delta * countT);
  const fade = local > durationFrames - 10 ? clamp01((durationFrames - local) / 10) : 1;
  const shakeX = !isGain && local < 22 ? Math.sin(local * 2.9) * (1 - local / 22) * 14 : 0;

  return (
    <div
      style={{
        position: 'absolute',
        top: topPx,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 62,
        opacity: fade,
      }}
    >
      <div
        style={{
          transform: `translateX(${shakeX}px) scale(${pop})`,
          padding: '14px 34px',
          borderRadius: 999,
          background: isGain ? 'rgba(6, 36, 22, 0.88)' : 'rgba(55, 8, 16, 0.9)',
          border: `3px solid ${isGain ? '#4ade80' : '#f87171'}`,
          boxShadow: isGain
            ? '0 0 36px rgba(74, 222, 128, 0.48)'
            : '0 0 36px rgba(248, 113, 113, 0.55)',
          fontFamily: 'Impact, "Arial Black", system-ui, sans-serif',
          fontSize: 44,
          letterSpacing: 1.8,
          color: isGain ? '#86efac' : '#fca5a5',
          textShadow: '0 4px 12px rgba(0,0,0,0.85)',
        }}
      >
        {isGain ? `+${curVal.toLocaleString()}` : curVal.toLocaleString()} {label}
      </div>
    </div>
  );
};

/* ========================================================================== *
 * 2. GtaStatusBanner — Classic slow-mo "WASTED" / "BRO IS COOKED" / "LOCKED" *
 * ========================================================================== */
export interface GtaStatusBannerProps {
  title: string;
  subtitle?: string;
  startFrame: number;
  durationFrames?: number;
  accentColor?: string;
}

export const GtaStatusBanner: React.FC<GtaStatusBannerProps> = ({
  title,
  subtitle,
  startFrame,
  durationFrames = 90,
  accentColor = '#ef4444',
}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const slam = easeOutBack(clamp01(local / 8));
  const fade = local > durationFrames - 10 ? clamp01((durationFrames - local) / 10) : 1;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        zIndex: 66,
        opacity: fade,
        backdropFilter: 'grayscale(82%) contrast(1.18)',
        backgroundColor: 'rgba(2, 6, 23, 0.25)',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          padding: '44px 24px',
          background: 'rgba(2, 6, 23, 0.78)',
          borderTop: `4px solid ${accentColor}`,
          borderBottom: `4px solid ${accentColor}`,
          textAlign: 'center',
          transform: `scale(${slam})`,
        }}
      >
        <div
          style={{
            fontFamily: 'Impact, "Arial Black", sans-serif',
            fontSize: 108,
            letterSpacing: 6,
            color: accentColor,
            WebkitTextStroke: '4px #020617',
            textShadow: '0 8px 28px rgba(0,0,0,0.9)',
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              marginTop: 8,
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontWeight: 800,
              fontSize: 34,
              color: '#f8fafc',
              letterSpacing: 1.5,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ========================================================================== *
 * 3. EmergencyMeetingBanner — Among Us / Town Alert diagonal hazard strip    *
 * ========================================================================== */
export interface EmergencyMeetingBannerProps {
  text?: string;
  startFrame: number;
  durationFrames?: number;
}

export const EmergencyMeetingBanner: React.FC<EmergencyMeetingBannerProps> = ({
  text = 'EMERGENCY TOWN MEETING',
  startFrame,
  durationFrames = 65,
}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const pop = easeOutBack(clamp01(local / 7));
  const flash = Math.sin(local * 0.65) > 0 ? 0.24 : 0.06;
  const fade = local > durationFrames - 8 ? clamp01((durationFrames - local) / 8) : 1;

  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 64, opacity: fade}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: `rgba(220, 38, 38, ${flash})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 230,
          left: -40,
          right: -40,
          transform: `rotate(-3deg) scale(${pop})`,
          background:
            'repeating-linear-gradient(45deg, #b91c1c 0px, #b91c1c 28px, #7f1d1d 28px, #7f1d1d 56px)',
          borderTop: '8px solid #fef08a',
          borderBottom: '8px solid #fef08a',
          padding: '24px 32px',
          textAlign: 'center',
          boxShadow: '0 16px 40px rgba(0,0,0,0.65)',
        }}
      >
        <div
          style={{
            fontFamily: 'Impact, "Arial Black", sans-serif',
            fontSize: 64,
            letterSpacing: 3,
            color: '#ffffff',
            WebkitTextStroke: '3px #020617',
          }}
        >
          🚨 {text} 🚨
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ========================================================================== *
 * 4. BrainrotMeterHUD — Overflowing "BRAINROT LEVEL: 999%" side meter        *
 * ========================================================================== */
export interface BrainrotMeterHUDProps {
  startFrame: number;
  durationFrames?: number;
  label?: string;
  targetPercent?: number;
}

export const BrainrotMeterHUD: React.FC<BrainrotMeterHUDProps> = ({
  startFrame,
  durationFrames = 120,
  label = 'BRAINROT',
  targetPercent = 999,
}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const pct = Math.round(easeOutCubic(clamp01(local / 45)) * targetPercent);
  const fillPct = Math.min(100, pct);
  const overload = pct > 100;
  const jitter = overload ? Math.sin(local * 3.2) * 5 : 0;

  return (
    <div
      style={{
        position: 'absolute',
        top: 220,
        right: 36,
        transform: `translate(${jitter}px, ${-jitter * 0.5}px)`,
        width: 220,
        padding: '14px 16px',
        borderRadius: 16,
        background: 'rgba(10, 14, 28, 0.85)',
        border: `2.5px solid ${overload ? '#ef4444' : '#38bdf8'}`,
        pointerEvents: 'none',
        zIndex: 61,
      }}
    >
      <div
        style={{
          fontFamily: 'ui-monospace, monospace',
          fontWeight: 900,
          fontSize: 22,
          color: overload ? '#fca5a5' : '#e0f2fe',
          marginBottom: 8,
          textAlign: 'center',
        }}
      >
        {label}: {pct}%
      </div>
      <div
        style={{
          height: 18,
          borderRadius: 999,
          background: '#1e293b',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${fillPct}%`,
            height: '100%',
            background: overload
              ? 'linear-gradient(90deg, #f97316, #ef4444)'
              : 'linear-gradient(90deg, #38bdf8, #a855f7)',
          }}
        />
      </div>
    </div>
  );
};

/* ========================================================================== *
 * 5. ThousandYardStareVignette — Haunted B&W trauma realization vignette     *
 * ========================================================================== */
export interface ThousandYardStareVignetteProps {
  startFrame: number;
  durationFrames?: number;
}

export const ThousandYardStareVignette: React.FC<ThousandYardStareVignetteProps> = ({
  startFrame,
  durationFrames = 90,
}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const intensity = interpolate(local, [0, 20, durationFrames - 10, durationFrames], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        zIndex: 58,
        backdropFilter: `grayscale(${Math.round(intensity * 92)}%) contrast(${1 + intensity * 0.28})`,
        background: `radial-gradient(circle at 50% 42%, transparent 28%, rgba(2, 6, 23, ${0.78 * intensity}) 100%)`,
      }}
    />
  );
};

/* ========================================================================== *
 * 6. SigmaEditFlash — Crisp phonk/sigma beat flash overlay                   *
 * ========================================================================== */
export interface SigmaEditFlashProps {
  beatFrames: number[];
  tintColor?: string;
}

export const SigmaEditFlash: React.FC<SigmaEditFlashProps> = ({
  beatFrames,
  tintColor = '#fef08a',
}) => {
  const frame = useCurrentFrame();
  let peak = 0;
  for (const bf of beatFrames) {
    const dt = frame - bf;
    if (dt >= 0 && dt < 7) {
      peak = Math.max(peak, 1 - dt / 7);
    }
  }
  if (peak <= 0) return null;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        zIndex: 63,
        backgroundColor: tintColor,
        opacity: peak * 0.42,
        mixBlendMode: 'screen',
      }}
    />
  );
};

/* ========================================================================== *
 * 7. LoadingBrainWheel — Spinning "BUFFERING... 0%" indicator                *
 * ========================================================================== */
export interface LoadingBrainWheelProps {
  startFrame: number;
  durationFrames?: number;
  xPct?: number;
  yPct?: number;
  caption?: string;
}

export const LoadingBrainWheel: React.FC<LoadingBrainWheelProps> = ({
  startFrame,
  durationFrames = 90,
  xPct = 50,
  yPct = 28,
  caption = 'BRAIN BUFFERING... 0%',
}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const spin = local * 10;
  const pop = easeOutBack(clamp01(local / 8));

  return (
    <div
      style={{
        position: 'absolute',
        left: `${xPct}%`,
        top: `${yPct}%`,
        transform: `translate(-50%, -50%) scale(${pop})`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
        pointerEvents: 'none',
        zIndex: 65,
      }}
    >
      <svg width="86" height="86" viewBox="0 0 86 86" style={{transform: `rotate(${spin}deg)`}}>
        <circle cx="43" cy="43" r="32" fill="rgba(2,6,23,0.7)" stroke="rgba(255,255,255,0.22)" strokeWidth="9" />
        <path
          d="M 43 11 A 32 32 0 0 1 75 43"
          fill="none"
          stroke="#facc15"
          strokeWidth="9"
          strokeLinecap="round"
        />
      </svg>
      <div
        style={{
          background: 'rgba(2, 6, 23, 0.84)',
          color: '#fef08a',
          padding: '6px 18px',
          borderRadius: 10,
          fontFamily: 'ui-monospace, monospace',
          fontWeight: 900,
          fontSize: 24,
          border: '2px solid rgba(250, 204, 21, 0.65)',
        }}
      >
        {caption}
      </div>
    </div>
  );
};

/* ========================================================================== *
 * 8. CctvTimestampOverlay — Security camera REC HUD + green/mono scanlines   *
 * ========================================================================== */
export interface CctvTimestampOverlayProps {
  cameraName?: string;
  startFrame?: number;
  endFrame?: number;
}

export const CctvTimestampOverlay: React.FC<CctvTimestampOverlayProps> = ({
  cameraName = 'CAM-04 // METRO SQUARE',
  startFrame = 0,
  endFrame = 999999,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame >= endFrame) return null;

  const blink = Math.floor(frame / 18) % 2 === 0;
  const secs = Math.floor(frame / 60);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  const ff = String(frame % 60).padStart(2, '0');

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        zIndex: 60,
        background:
          'repeating-linear-gradient(0deg, rgba(0, 24, 12, 0.22) 0px, rgba(0, 24, 12, 0.22) 2px, transparent 2px, transparent 6px)',
        boxShadow: 'inset 0 0 140px rgba(0, 0, 0, 0.72)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 48,
          fontFamily: 'ui-monospace, monospace',
          fontWeight: 900,
          fontSize: 30,
          color: '#e2e8f0',
          textShadow: '0 2px 8px #000',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <span
          style={{
            width: 18,
            height: 18,
            borderRadius: 999,
            backgroundColor: '#ef4444',
            opacity: blink ? 1 : 0.2,
            display: 'inline-block',
          }}
        />
        REC · {cameraName}
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 96,
          right: 48,
          fontFamily: 'ui-monospace, monospace',
          fontWeight: 800,
          fontSize: 28,
          color: '#bbf7d0',
          textShadow: '0 2px 8px #000',
        }}
      >
        03:14:{mm}:{ss}:{ff}
      </div>
    </AbsoluteFill>
  );
};
