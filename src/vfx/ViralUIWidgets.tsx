import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp01, easeOutBack} from '../animation/poses';

/* ========================================================================== *
 * 1. BreakingNewsOverlay — Live News Banner + Scrolling Bottom Ticker        *
 * ========================================================================== */
export interface BreakingNewsOverlayProps {
  headline: string;
  tickerText: string;
  channelTag?: string;
}

export const BreakingNewsOverlay: React.FC<BreakingNewsOverlayProps> = ({
  headline,
  tickerText,
  channelTag = 'BLOX NEWS LIVE',
}) => {
  const frame = useCurrentFrame();
  const blink = Math.floor(frame / 18) % 2 === 0;
  const scrollX = -((frame * 5) % 1800);

  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 51}}>
      {/* Top-left LIVE badge */}
      <div
        style={{
          position: 'absolute',
          top: 64,
          left: 44,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          backgroundColor: '#dc2626',
          color: '#ffffff',
          padding: '10px 20px',
          borderRadius: 10,
          border: '3px solid #ffffff',
          fontFamily: 'Impact, "Arial Black", sans-serif',
          fontSize: 30,
          letterSpacing: 1.5,
          boxShadow: '0 8px 20px rgba(0,0,0,0.45)',
        }}
      >
        <div
          style={{
            width: 16,
            height: 16,
            borderRadius: '50%',
            backgroundColor: '#fef08a',
            opacity: blink ? 1 : 0.2,
          }}
        />
        <span>{channelTag}</span>
      </div>

      {/* Bottom Breaking News Bar (positioned cleanly above bottom edge) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 42,
          fontFamily: 'Impact, "Arial Black", sans-serif',
        }}
      >
        <div
          style={{
            backgroundColor: '#dc2626',
            color: '#ffffff',
            padding: '10px 32px',
            fontSize: 36,
            letterSpacing: 1.5,
            borderTop: '4px solid #fef08a',
          }}
        >
          BREAKING: {headline}
        </div>
        <div
          style={{
            backgroundColor: '#0f172a',
            color: '#fde047',
            padding: '8px 0',
            fontSize: 28,
            overflow: 'hidden',
            whiteSpace: 'nowrap',
          }}
        >
          <div style={{transform: `translateX(${scrollX}px)`, display: 'inline-block'}}>
            {`${tickerText}   •   ${tickerText}   •   ${tickerText}`}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================== *
 * 2. PhoneNotificationStack — Dropping iOS-style Bank / Alert Notifications  *
 * ========================================================================== */
export interface PhoneNotificationItem {
  app: string;
  title: string;
  body: string;
  startFrame: number;
  endFrame?: number;
  accentColor?: string;
}

export const PhoneNotificationStack: React.FC<{notifications: PhoneNotificationItem[]}> = ({
  notifications,
}) => {
  const frame = useCurrentFrame();
  const visible = notifications.filter(
    (n) => frame >= n.startFrame && frame < (n.endFrame ?? 999999),
  );
  if (visible.length === 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: 120,
        left: 56,
        right: 56,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        pointerEvents: 'none',
        zIndex: 54,
      }}
    >
      {visible.map((n, idx) => {
        const pop = easeOutBack(clamp01((frame - n.startFrame) / 10));
        return (
          <div
            key={idx}
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.94)',
              border: `4px solid ${n.accentColor ?? '#ef4444'}`,
              borderRadius: 24,
              padding: '18px 26px',
              color: '#ffffff',
              fontFamily: 'Arial, sans-serif',
              boxShadow: '0 14px 32px rgba(0,0,0,0.55)',
              transform: `translateY(${(1 - pop) * -45}px) scale(${0.88 + pop * 0.12})`,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 22,
                fontWeight: 800,
                color: n.accentColor ?? '#fca5a5',
                marginBottom: 4,
              }}
            >
              <span>{n.app.toUpperCase()}</span>
              <span>now</span>
            </div>
            <div style={{fontSize: 34, fontWeight: 900}}>{n.title}</div>
            <div style={{fontSize: 26, color: '#cbd5e1', marginTop: 2}}>{n.body}</div>
          </div>
        );
      })}
    </div>
  );
};

/* ========================================================================== *
 * 3. RobloxLeaderboardHUD — Live Classic Top-Right Roblox Player List        *
 * ========================================================================== */
export interface LeaderboardEntry {
  name: string;
  stat: string;
  highlight?: boolean;
}

export const RobloxLeaderboardHUD: React.FC<{
  statHeader?: string;
  entries: LeaderboardEntry[];
}> = ({statHeader = 'CASH', entries}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 56,
        right: 36,
        width: 390,
        backgroundColor: 'rgba(15, 23, 42, 0.84)',
        border: '3px solid rgba(255,255,255,0.22)',
        borderRadius: 16,
        padding: '12px 18px',
        color: '#f8fafc',
        fontFamily: 'Arial, sans-serif',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 22,
          fontWeight: 900,
          color: '#94a3b8',
          borderBottom: '2px solid rgba(255,255,255,0.16)',
          paddingBottom: 6,
          marginBottom: 8,
        }}
      >
        <span>PLAYERS</span>
        <span>{statHeader}</span>
      </div>
      {entries.map((e, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 26,
            fontWeight: e.highlight ? 900 : 700,
            color: e.highlight ? '#fde047' : '#ffffff',
            padding: '4px 0',
          }}
        >
          <span>{e.name}</span>
          <span style={{color: e.stat.startsWith('-') ? '#f87171' : '#4ade80'}}>{e.stat}</span>
        </div>
      ))}
    </div>
  );
};

/* ========================================================================== *
 * 4. CountdownTimerHUD — Urgent Pulsing Countdown Clock                      *
 * ========================================================================== */
export const CountdownTimerHUD: React.FC<{
  startFrame: number;
  seconds: number;
  fps?: number;
  label?: string;
}> = ({startFrame, seconds, fps = 60, label = 'SILENCE CHALLENGE'}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;
  const elapsed = (frame - startFrame) / fps;
  const rem = Math.max(0, seconds - elapsed);
  const pulse = rem < 3 ? 1 + Math.abs(Math.sin(frame * 0.35)) * 0.14 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        top: 64,
        left: '50%',
        transform: `translateX(-50%) scale(${pulse})`,
        backgroundColor: rem < 3 ? '#dc2626' : 'rgba(15, 23, 42, 0.9)',
        border: '4px solid #fef08a',
        borderRadius: 18,
        padding: '10px 28px',
        color: '#ffffff',
        textAlign: 'center',
        fontFamily: 'Impact, "Arial Black", sans-serif',
        pointerEvents: 'none',
        zIndex: 52,
      }}
    >
      <div style={{fontSize: 22, color: '#fde047', letterSpacing: 1.5}}>{label}</div>
      <div style={{fontSize: 54}}>{rem.toFixed(1)}s</div>
    </div>
  );
};
