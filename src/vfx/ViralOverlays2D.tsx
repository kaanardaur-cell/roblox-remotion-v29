import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp01, easeOutBack} from '../animation/poses';

function hash01(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/* ========================================================================== *
 * 1. AnimeImpactFrames — 2-4 frame high-contrast B&W/crimson sakuga flash    *
 * ========================================================================== */
export interface AnimeImpactFramesProps {
  impactFrame: number;
  durationFrames?: number;
  accentColor?: string;
}

export const AnimeImpactFrames: React.FC<AnimeImpactFramesProps> = ({
  impactFrame,
  durationFrames = 4,
  accentColor = '#ef4444',
}) => {
  const frame = useCurrentFrame();
  const local = frame - impactFrame;
  if (local < 0 || local >= durationFrames) return null;

  const isInvert = local % 2 === 0;
  const bg = isInvert ? '#020617' : '#f8fafc';
  const spikeCol = isInvert ? '#ffffff' : accentColor;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 55,
        backgroundColor: bg,
        mixBlendMode: isInvert ? 'difference' : 'normal',
        opacity: 0.9,
      }}
    >
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {Array.from({length: 24}, (_, i) => {
          const angle = (i / 24) * Math.PI * 2 + local * 0.2;
          const r1 = 220 + hash01(i * 17 + local) * 140;
          const r2 = 1200;
          const spread = 0.05;
          const x1 = 540 + Math.cos(angle) * r1;
          const y1 = 960 + Math.sin(angle) * r1;
          const x2 = 540 + Math.cos(angle - spread) * r2;
          const y2 = 960 + Math.sin(angle - spread) * r2;
          const x3 = 540 + Math.cos(angle + spread) * r2;
          const y3 = 960 + Math.sin(angle + spread) * r2;
          return <polygon key={i} points={`${x1},${y1} ${x2},${y2} ${x3},${y3}`} fill={spikeCol} />;
        })}
      </svg>
    </div>
  );
};

/* ========================================================================== *
 * 2. GlitchRGBOverlay — Deterministic horizontal slice shift + RGB + CRT     *
 * ========================================================================== */
export interface GlitchRGBOverlayProps {
  intensity?: number;
  active?: boolean;
}

export const GlitchRGBOverlay: React.FC<GlitchRGBOverlayProps> = ({
  intensity = 0.75,
  active = true,
}) => {
  const frame = useCurrentFrame();
  if (!active || intensity <= 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 50,
        overflow: 'hidden',
      }}
    >
      {/* Scanlines */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 6px)',
          opacity: intensity * 0.65,
        }}
      />
      {/* Glitch bars */}
      {Array.from({length: 7}, (_, i) => {
        const yPct = hash01(frame * 13 + i * 19) * 92;
        const hPct = 2 + hash01(frame * 29 + i * 31) * 6;
        const shift = (hash01(frame * 37 + i * 41) - 0.5) * 90 * intensity;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: `${yPct}%`,
              height: `${hPct}%`,
              transform: `translateX(${shift}px)`,
              backgroundColor: i % 2 === 0 ? 'rgba(34,211,238,0.24)' : 'rgba(244,63,94,0.24)',
              mixBlendMode: 'screen',
            }}
          />
        );
      })}
    </div>
  );
};

/* ========================================================================== *
 * 3. VHSCamcorderOverlay — Blinking REC, timecode, brackets, tracking bar    *
 * ========================================================================== */
export interface VHSCamcorderOverlayProps {
  label?: string;
  fps?: number;
}

export const VHSCamcorderOverlay: React.FC<VHSCamcorderOverlayProps> = ({
  label = 'CAM-01 // EVIDENCE',
  fps = 60,
}) => {
  const frame = useCurrentFrame();
  const blink = Math.floor(frame / 20) % 2 === 0;
  const totalSec = Math.floor(frame / fps);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  const fRem = String(frame % fps).padStart(2, '0');
  const trackY = (frame * 7) % 100;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 48,
        fontFamily: 'monospace',
        color: '#f8fafc',
      }}
    >
      {/* Subtle tracking noise bar */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: `${trackY}%`,
          height: 18,
          background: 'rgba(255,255,255,0.08)',
        }}
      />
      {/* Top-left REC */}
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 52,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          fontSize: 34,
          fontWeight: 900,
          textShadow: '2px 2px 0 #000',
        }}
      >
        <div
          style={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            backgroundColor: '#ef4444',
            opacity: blink ? 1 : 0.15,
          }}
        />
        <span>REC</span>
      </div>
      {/* Top-right label */}
      <div
        style={{
          position: 'absolute',
          top: 56,
          right: 52,
          fontSize: 26,
          fontWeight: 800,
          color: '#fde047',
          textShadow: '2px 2px 0 #000',
        }}
      >
        {label}
      </div>
      {/* Bottom-left timecode */}
      <div
        style={{
          position: 'absolute',
          bottom: 72,
          left: 52,
          fontSize: 30,
          fontWeight: 800,
          textShadow: '2px 2px 0 #000',
        }}
      >
        PLAY ▶ 00:{mins}:{secs}:{fRem}
      </div>
      {/* Corner brackets */}
      <div style={{position: 'absolute', top: 36, left: 32, width: 44, height: 44, borderTop: '5px solid #fff', borderLeft: '5px solid #fff'}} />
      <div style={{position: 'absolute', top: 36, right: 32, width: 44, height: 44, borderTop: '5px solid #fff', borderRight: '5px solid #fff'}} />
      <div style={{position: 'absolute', bottom: 36, left: 32, width: 44, height: 44, borderBottom: '5px solid #fff', borderLeft: '5px solid #fff'}} />
      <div style={{position: 'absolute', bottom: 36, right: 32, width: 44, height: 44, borderBottom: '5px solid #fff', borderRight: '5px solid #fff'}} />
    </div>
  );
};

/* ========================================================================== *
 * 4. ComicPanelSplit — Dynamic diagonal manga/comic panel borders            *
 * ========================================================================== */
export interface ComicPanelSplitProps {
  mode?: '2-panel' | '3-panel';
  borderColor?: string;
}

export const ComicPanelSplit: React.FC<ComicPanelSplitProps> = ({
  mode = '2-panel',
  borderColor = '#020617',
}) => {
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 44}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {/* Outer comic frame */}
        <rect x="14" y="14" width="1052" height="1892" fill="none" stroke={borderColor} strokeWidth="28" />
        {/* Diagonal slash divider */}
        <line x1="0" y1="1020" x2="1080" y2="860" stroke={borderColor} strokeWidth="22" />
        <line x1="0" y1="1020" x2="1080" y2="860" stroke="#ffffff" strokeWidth="6" />
        {mode === '3-panel' && (
          <>
            <line x1="560" y1="935" x2="480" y2="1920" stroke={borderColor} strokeWidth="20" />
            <line x1="560" y1="935" x2="480" y2="1920" stroke="#ffffff" strokeWidth="5" />
          </>
        )}
      </svg>
    </div>
  );
};

/* ========================================================================== *
 * 5. MangaSpeedLines — Radial, horizontal, or menacing focus lines           *
 * ========================================================================== */
export interface MangaSpeedLinesProps {
  mode?: 'radial' | 'horizontal' | 'menacing';
  color?: string;
  opacity?: number;
}

export const MangaSpeedLines: React.FC<MangaSpeedLinesProps> = ({
  mode = 'radial',
  color = '#ffffff',
  opacity = 0.65,
}) => {
  const frame = useCurrentFrame();

  if (mode === 'horizontal') {
    return (
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 42, opacity}}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          {Array.from({length: 26}, (_, i) => {
            const y = hash01(i * 19 + Math.floor(frame / 2)) * 1920;
            const len = 300 + hash01(i * 31 + frame) * 780;
            const x = hash01(i * 43 + Math.floor(frame / 2)) * 500;
            return (
              <rect
                key={i}
                x={x}
                y={y}
                width={len}
                height={4 + (i % 3) * 3}
                fill={color}
                opacity={0.7}
              />
            );
          })}
        </svg>
      </div>
    );
  }

  const count = mode === 'menacing' ? 40 : 32;
  const lineCol = mode === 'menacing' ? '#0f172a' : color;

  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 42, opacity}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {Array.from({length: count}, (_, i) => {
          const angle = (i / count) * Math.PI * 2 + (frame % 3) * 0.04;
          const rStart = mode === 'menacing' ? 440 : 360 + (i % 4) * 55;
          const rEnd = 1280;
          const x1 = 540 + Math.cos(angle) * rStart;
          const y1 = 960 + Math.sin(angle) * rStart;
          const x2 = 540 + Math.cos(angle) * rEnd;
          const y2 = 960 + Math.sin(angle) * rEnd;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={lineCol}
              strokeWidth={mode === 'menacing' ? 8 + (i % 3) * 4 : 3 + (i % 3) * 2}
            />
          );
        })}
      </svg>
    </div>
  );
};

/* ========================================================================== *
 * 6. PowerScouterHUD — Animated VS bar / rising stat counter with 9999+ crack*
 * ========================================================================== */
export interface PowerScouterHUDProps {
  label?: string;
  value: number;
  maxValue?: number;
  unit?: string;
  overflowThreshold?: number;
}

export const PowerScouterHUD: React.FC<PowerScouterHUDProps> = ({
  label = 'AURA LEVEL',
  value,
  maxValue = 9999,
  unit = '',
  overflowThreshold = 9999,
}) => {
  const frame = useCurrentFrame();
  const isOverflow = value > overflowThreshold;
  const pct = clamp01(value / Math.max(1, maxValue)) * 100;
  const jitterX = isOverflow ? Math.sin(frame * 2.1) * 6 : 0;
  const jitterY = isOverflow ? Math.cos(frame * 2.7) * 4 : 0;

  return (
    <div
      style={{
        position: 'absolute',
        top: 120,
        left: 70,
        right: 70,
        zIndex: 52,
        pointerEvents: 'none',
        transform: `translate(${jitterX}px, ${jitterY}px)`,
      }}
    >
      <div
        style={{
          background: isOverflow ? 'rgba(127, 29, 29, 0.92)' : 'rgba(15, 23, 42, 0.88)',
          border: `4px solid ${isOverflow ? '#ef4444' : '#38bdf8'}`,
          borderRadius: 18,
          padding: '16px 24px',
          boxShadow: isOverflow ? '0 0 36px rgba(239,68,68,0.8)' : '0 10px 28px rgba(0,0,0,0.45)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: '#f8fafc',
            fontFamily: 'Impact, "Arial Black", sans-serif',
            letterSpacing: 1.5,
          }}
        >
          <span style={{fontSize: 32, color: isOverflow ? '#fca5a5' : '#7dd3fc'}}>{label}</span>
          <span style={{fontSize: 48, color: isOverflow ? '#fde047' : '#ffffff'}}>
            {Math.round(value).toLocaleString()}
            {unit}
            {isOverflow ? ' !! OVERFLOW !!' : ''}
          </span>
        </div>
        <div
          style={{
            marginTop: 10,
            height: 20,
            borderRadius: 10,
            backgroundColor: '#1e293b',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${pct}%`,
              height: '100%',
              background: isOverflow
                ? 'linear-gradient(90deg, #ef4444, #facc15)'
                : 'linear-gradient(90deg, #06b6d4, #3b82f6)',
            }}
          />
        </div>
      </div>
    </div>
  );
};

/* ========================================================================== *
 * 7. ReactionStickerPop — Spring-popping comedy badges                       *
 * ========================================================================== */
export type StickerType =
  | 'skull'
  | 'alert'
  | 'crown'
  | 'fire'
  | 'heartbreak'
  | '100'
  | 'questionMarks'
  | 'menacingKanji';

const STICKER_CONFIG: Record<StickerType, {text: string; bg: string; fg: string}> = {
  skull: {text: '💀', bg: '#0f172a', fg: '#ffffff'},
  alert: {text: '⚠️', bg: '#dc2626', fg: '#fde047'},
  crown: {text: '👑', bg: '#ca8a04', fg: '#ffffff'},
  fire: {text: '🔥', bg: '#ea580c', fg: '#ffffff'},
  heartbreak: {text: '💔', bg: '#be185d', fg: '#ffffff'},
  '100': {text: '100', bg: '#dc2626', fg: '#ffffff'},
  questionMarks: {text: '?!?', bg: '#7c3aed', fg: '#fde047'},
  menacingKanji: {text: 'ゴゴゴ', bg: '#3b0764', fg: '#e879f9'},
};

export interface ReactionStickerPopProps {
  type: StickerType;
  startFrame: number;
  endFrame?: number;
  x?: number;
  y?: number;
  size?: number;
  rotateDeg?: number;
}

export const ReactionStickerPop: React.FC<ReactionStickerPopProps> = ({
  type,
  startFrame,
  endFrame = 999999,
  x = 800,
  y = 420,
  size = 130,
  rotateDeg = -10,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame >= endFrame) return null;

  const pop = easeOutBack(clamp01((frame - startFrame) / 10));
  const cfg = STICKER_CONFIG[type];

  return (
    <div
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: 28,
        backgroundColor: cfg.bg,
        border: '5px solid #ffffff',
        boxShadow: '0 12px 28px rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: cfg.fg,
        fontFamily: 'Impact, "Arial Black", sans-serif',
        fontSize: type === 'menacingKanji' ? size * 0.28 : size * 0.5,
        transform: `scale(${pop}) rotate(${rotateDeg}deg)`,
        zIndex: 53,
        pointerEvents: 'none',
      }}
    >
      {cfg.text}
    </div>
  );
};

/* ========================================================================== *
 * 8. MoodColorGrade — Clean screen-level cinematic grading presets           *
 * ========================================================================== */
export type MoodGradePreset =
  | 'flashbackSepia'
  | 'dramaticNoir'
  | 'redAlertPulse'
  | 'heavenlyBloom'
  | 'cyberpunkNeon'
  | 'freezeDesaturate';

export interface MoodColorGradeProps {
  preset: MoodGradePreset;
  intensity?: number;
}

export const MoodColorGrade: React.FC<MoodColorGradeProps> = ({preset, intensity = 1}) => {
  const frame = useCurrentFrame();

  let bg = 'transparent';
  let blend: React.CSSProperties['mixBlendMode'] = 'normal';
  let opacity = 0.35 * intensity;

  switch (preset) {
    case 'flashbackSepia':
      bg = 'rgba(180, 120, 48, 0.45)';
      blend = 'color';
      opacity = 0.7 * intensity;
      break;
    case 'dramaticNoir':
      bg = 'radial-gradient(circle, rgba(15,23,42,0.12) 40%, rgba(2,6,23,0.72) 100%)';
      opacity = 0.85 * intensity;
      break;
    case 'redAlertPulse': {
      const pulse = 0.2 + Math.abs(Math.sin(frame * 0.22)) * 0.35;
      bg = `radial-gradient(circle, rgba(239,68,68,0.08) 45%, rgba(220,38,38,${pulse}) 100%)`;
      opacity = intensity;
      break;
    }
    case 'heavenlyBloom':
      bg = 'radial-gradient(circle at 50% 25%, rgba(254,249,195,0.45), rgba(56,189,248,0.12) 70%)';
      blend = 'screen';
      opacity = 0.65 * intensity;
      break;
    case 'cyberpunkNeon':
      bg = 'linear-gradient(135deg, rgba(236,72,153,0.22), rgba(34,211,238,0.22))';
      blend = 'screen';
      opacity = 0.7 * intensity;
      break;
    case 'freezeDesaturate':
      bg = 'rgba(148, 163, 184, 0.48)';
      blend = 'saturation';
      opacity = 0.85 * intensity;
      break;
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 41,
        background: bg,
        mixBlendMode: blend,
        opacity,
      }}
    />
  );
};
