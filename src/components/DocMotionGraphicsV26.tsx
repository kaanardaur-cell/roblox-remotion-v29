import React from 'react';
import {interpolate, Loop, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ============================================================================
// 1. ANIMATED DARK-GLASS CINEMA BACKDROP (ZERO FLAT FRAMES!)
// ============================================================================
export const DocCinemaBackdropV26: React.FC<{
  accent: string;
  secondary?: string;
}> = ({accent, secondary = '#38bdf8'}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const orb1X = 18 + Math.sin(t * 0.35) * 9;
  const orb1Y = 22 + Math.cos(t * 0.28) * 8;
  const orb2X = 82 + Math.cos(t * 0.31) * 8;
  const orb2Y = 76 + Math.sin(t * 0.25) * 9;
  const gridShift = (frame * 0.6) % 72;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(145deg, #050812 0%, #0b1121 52%, #060913 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Drifting Ambient Accent Orbs */}
      <div
        style={{
          position: 'absolute',
          left: `${orb1X}%`,
          top: `${orb1Y}%`,
          width: 760,
          height: 760,
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accent}33 0%, ${accent}08 48%, transparent 72%)`,
          filter: 'blur(32px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: `${orb2X}%`,
          top: `${orb2Y}%`,
          width: 720,
          height: 720,
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${secondary}2c 0%, ${secondary}06 48%, transparent 72%)`,
          filter: 'blur(36px)',
        }}
      />

      {/* Subtle Scrolling Architectural Tech Grid */}
      <div
        style={{
          position: 'absolute',
          inset: -72,
          backgroundImage:
            'linear-gradient(rgba(148,163,184,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.055) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          transform: `translate(${gridShift}px, ${gridShift * 0.5}px)`,
        }}
      />

      {/* Cinema Edge Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at center, transparent 48%, rgba(2,6,18,0.72) 100%)',
        }}
      />
    </div>
  );
};

// ============================================================================
// 2. TOP 9-CHAPTER PROGRESS BAR (MAGNATESMEDIA / ALI ABDAAL STYLE)
// ============================================================================
export const DocChapterProgressBarV26: React.FC<{
  chapters: Array<{id: string; title: string; startFrame: number; endFrame: number}>;
  activeIndex: number;
  accent: string;
}> = ({chapters, activeIndex, accent}) => {
  const frame = useCurrentFrame();
  const active = chapters[activeIndex] ?? chapters[0];

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 60,
        padding: '18px 42px 0 42px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      {/* 9 Segmented Chapter Bars */}
      <div style={{display: 'flex', gap: 8, width: '100%'}}>
        {chapters.map((ch, idx) => {
          const prog =
            idx < activeIndex
              ? 1
              : idx > activeIndex
                ? 0
                : clamp01((frame - ch.startFrame) / Math.max(1, ch.endFrame - ch.startFrame));
          return (
            <div
              key={ch.id}
              style={{
                flex: 1,
                height: 6,
                borderRadius: 99,
                background: 'rgba(255,255,255,0.14)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${prog * 100}%`,
                  height: '100%',
                  background: idx === activeIndex ? accent : 'rgba(255,255,255,0.62)',
                  boxShadow: idx === activeIndex ? `0 0 12px ${accent}` : 'none',
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Chapter Title Pill + Channel Handle */}
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            background: 'rgba(15, 23, 42, 0.78)',
            border: `2px solid ${accent}88`,
            borderRadius: 999,
            padding: '7px 20px',
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: accent,
              boxShadow: `0 0 10px ${accent}`,
            }}
          />
          <span
            style={{
              fontFamily: '"Segoe UI", Arial, sans-serif',
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 1.2,
              color: '#f8fafc',
            }}
          >
            {active.title}
          </span>
        </div>

        <div
          style={{
            background: 'rgba(15, 23, 42, 0.72)',
            border: '2px solid rgba(255,255,255,0.18)',
            borderRadius: 999,
            padding: '7px 18px',
          }}
        >
          <span
            style={{
              fontFamily: '"Segoe UI", Arial, sans-serif',
              fontSize: 19,
              fontWeight: 800,
              color: '#e2e8f0',
              letterSpacing: 0.6,
            }}
          >
            @Bad0menlarry  •  2026 REHBERİ
          </span>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. FLOATING 3D-TILTED SMARTPHONE PLAYING REAL 3D REMOTION DEMO CLIPS!
// ============================================================================
export const Floating3DPhoneShowcaseV26: React.FC<{
  clipFile: string;
  badgeTop: string;
  badgeBottom: string;
  accent?: string;
  tiltDeg?: number;
  width?: number;
  height?: number;
  enterFrame?: number;
}> = ({
  clipFile,
  badgeTop,
  badgeBottom,
  accent = '#facc15',
  tiltDeg = -7,
  width = 355,
  height = 630,
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: {damping: 14, stiffness: 160, mass: 0.7},
    from: 0.78,
    to: 1.0,
  });
  const floatY = Math.sin(frame * 0.07) * 9;

  return (
    <div
      style={{
        position: 'relative',
        transform: `translateY(${floatY}px) scale(${pop}) perspective(1200px) rotateY(${tiltDeg}deg)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Backlight Glow Halo */}
      <div
        style={{
          position: 'absolute',
          inset: -18,
          borderRadius: 46,
          background: `radial-gradient(circle, ${accent}55 0%, transparent 72%)`,
          filter: 'blur(22px)',
          zIndex: 0,
        }}
      />

      {/* Titanium Phone Frame */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width,
          height,
          borderRadius: 38,
          padding: 10,
          background: 'linear-gradient(145deg, #334155, #0f172a)',
          border: `3px solid ${accent}aa`,
          boxShadow: '0 28px 65px rgba(0,0,0,0.72)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 28,
            overflow: 'hidden',
            position: 'relative',
            background: '#020617',
          }}
        >
          <Loop durationInFrames={405}>
            <OffthreadVideo
              src={staticFile(clipFile)}
              muted
              style={{width: '100%', height: '100%', objectFit: 'cover'}}
            />
          </Loop>
          {/* Top Notch Pill */}
          <div
            style={{
              position: 'absolute',
              top: 10,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 84,
              height: 18,
              borderRadius: 99,
              background: '#020617',
            }}
          />
        </div>
      </div>

      {/* Floating Metric Badge Top-Right */}
      <div
        style={{
          position: 'absolute',
          top: -16,
          right: -24,
          zIndex: 4,
          background: accent,
          color: '#090d16',
          fontFamily: '"Impact", "Arial Black", sans-serif',
          fontSize: 24,
          fontWeight: 900,
          letterSpacing: 1,
          padding: '8px 18px',
          borderRadius: 14,
          boxShadow: '0 10px 24px rgba(0,0,0,0.55)',
          transform: 'rotate(3deg)',
        }}
      >
        {badgeTop}
      </div>

      {/* Floating Caption Badge Bottom */}
      <div
        style={{
          position: 'absolute',
          bottom: -18,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 4,
          background: 'rgba(9, 13, 22, 0.94)',
          border: `2px solid ${accent}`,
          color: '#f8fafc',
          fontFamily: '"Segoe UI", Arial, sans-serif',
          fontSize: 19,
          fontWeight: 800,
          whiteSpace: 'nowrap',
          padding: '8px 20px',
          borderRadius: 14,
          boxShadow: '0 10px 24px rgba(0,0,0,0.55)',
        }}
      >
        {badgeBottom}
      </div>
    </div>
  );
};

// ============================================================================
// 4. GOLDEN VIP GIVEAWAY TICKET ("ÜCRETSİZ REMOTION 3D PAKETİ ÇEKİLİŞİ!")
// ============================================================================
export const GiveawayGoldenTicketV26: React.FC<{
  enterFrame: number;
  showSecretCode?: boolean;
  compact?: boolean;
}> = ({enterFrame, showSecretCode = false, compact = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: {damping: 12, stiffness: 190, mass: 0.65},
    from: 0.72,
    to: 1.0,
  });
  const shimmerX = ((frame * 14) % 1400) - 350;

  return (
    <div
      style={{
        position: 'relative',
        transform: `scale(${pop})`,
        width: compact ? '100%' : 860,
        borderRadius: 28,
        padding: compact ? '26px 28px' : '34px 40px',
        background: 'linear-gradient(135deg, rgba(30,27,75,0.94) 0%, rgba(15,23,42,0.96) 50%, rgba(69,26,3,0.92) 100%)',
        border: '4px solid #facc15',
        boxShadow: '0 24px 64px rgba(250, 204, 21, 0.28), 0 0 0 1px rgba(250,204,21,0.35)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? 14 : 20,
      }}
    >
      {/* Moving Holographic Gold Light Sweep */}
      <div
        style={{
          position: 'absolute',
          top: -80,
          left: shimmerX,
          width: 180,
          height: 600,
          background: 'linear-gradient(90deg, transparent, rgba(254,240,138,0.18), transparent)',
          transform: 'rotate(22deg)',
          pointerEvents: 'none',
        }}
      />

      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12}}>
        <span
          style={{
            background: '#facc15',
            color: '#090d16',
            fontFamily: '"Impact", "Arial Black", sans-serif',
            fontSize: compact ? 22 : 24,
            fontWeight: 900,
            letterSpacing: 1.5,
            padding: '6px 18px',
            borderRadius: 999,
          }}
        >
          ÖZEL HEDİYE ÇEKİLİŞİ
        </span>
        <span
          style={{
            color: '#4ade80',
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: compact ? 20 : 22,
            fontWeight: 900,
          }}
        >
          1 KİŞİYE %100 ÜCRETSİZ
        </span>
      </div>

      <div
        style={{
          fontFamily: '"Impact", "Arial Black", sans-serif',
          fontSize: compact ? 44 : 56,
          lineHeight: 1.06,
          letterSpacing: 1.2,
          color: '#fef08a',
          textShadow: '0 4px 18px rgba(250,204,21,0.35)',
        }}
      >
        REMOTION 3D VİDEO MOTORU PAKETİ
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: compact ? '1fr' : 'repeat(3, 1fr)',
          gap: 14,
        }}
      >
        {[
          {step: '1', label: 'KANALA ABONE OL', col: '#ef4444'},
          {step: '2', label: 'VİDEOYU BEĞEN', col: '#38bdf8'},
          {step: '3', label: showSecretCode ? "YORUMA 'REMOTION' YAZ" : 'YORUM BIRAK', col: '#4ade80'},
        ].map((item, idx) => {
          const itemPop = spring({
            frame: Math.max(0, frame - (enterFrame + 10 + idx * 9)),
            fps,
            config: {damping: 14, stiffness: 220},
            from: 0.75,
            to: 1,
          });
          return (
            <div
              key={item.step}
              style={{
                transform: `scale(${itemPop})`,
                background: 'rgba(15,23,42,0.88)',
                border: `2px solid ${item.col}`,
                borderRadius: 16,
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: item.col,
                  color: '#090d16',
                  fontFamily: '"Impact", sans-serif',
                  fontSize: 22,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {item.step}
              </div>
              <span
                style={{
                  fontFamily: '"Segoe UI", Arial, sans-serif',
                  fontSize: compact ? 22 : 20,
                  fontWeight: 900,
                  color: '#f8fafc',
                }}
              >
                {item.label}
              </span>
            </div>
          );
        })}
      </div>

      {showSecretCode && (
        <div
          style={{
            marginTop: 4,
            background: 'rgba(250, 204, 21, 0.16)',
            border: '2px dashed #facc15',
            borderRadius: 16,
            padding: '12px 22px',
            textAlign: 'center',
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: 24,
            fontWeight: 900,
            color: '#fef08a',
            letterSpacing: 1.5,
          }}
        >
          ÇEKİLİŞ ŞİFRESİ: &quot;REMOTION&quot; + AÇMAK İSTEDİĞİN NİŞ
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 5. ANIMATED HORIZONTAL FINANCIAL / RPM BAR CHART
// ============================================================================
export const AnimatedRpmBarsV26: React.FC<{
  title: string;
  enterFrame: number;
  bars: Array<{label: string; valueText: string; pct: number; color: string; sub?: string}>;
  compact?: boolean;
}> = ({title, enterFrame, bars, compact = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  return (
    <div
      style={{
        width: '100%',
        background: 'rgba(15, 23, 42, 0.86)',
        border: '2px solid rgba(148,163,184,0.28)',
        borderRadius: 26,
        padding: compact ? '24px 26px' : '30px 36px',
        boxShadow: '0 22px 54px rgba(0,0,0,0.52)',
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? 16 : 20,
      }}
    >
      <div
        style={{
          fontFamily: '"Impact", "Arial Black", sans-serif',
          fontSize: compact ? 34 : 38,
          letterSpacing: 1.2,
          color: '#f8fafc',
        }}
      >
        {title}
      </div>

      {bars.map((b, idx) => {
        const grow = spring({
          frame: Math.max(0, frame - (enterFrame + idx * 8)),
          fps,
          config: {damping: 16, stiffness: 120},
          from: 0,
          to: 1,
        });
        return (
          <div key={b.label} style={{display: 'flex', flexDirection: 'column', gap: 8}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
              <span
                style={{
                  fontFamily: '"Segoe UI", Arial, sans-serif',
                  fontSize: compact ? 22 : 24,
                  fontWeight: 800,
                  color: '#e2e8f0',
                }}
              >
                {b.label}
              </span>
              <span
                style={{
                  fontFamily: '"Impact", "Arial Black", sans-serif',
                  fontSize: compact ? 28 : 32,
                  color: b.color,
                  letterSpacing: 0.8,
                }}
              >
                {b.valueText}
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: compact ? 22 : 26,
                borderRadius: 99,
                background: 'rgba(255,255,255,0.09)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${Math.max(4, b.pct * grow)}%`,
                  height: '100%',
                  borderRadius: 99,
                  background: `linear-gradient(90deg, ${b.color}bb, ${b.color})`,
                  boxShadow: `0 0 18px ${b.color}88`,
                }}
              />
            </div>
            {b.sub && (
              <span
                style={{
                  fontFamily: '"Segoe UI", Arial, sans-serif',
                  fontSize: 17,
                  fontWeight: 600,
                  color: '#94a3b8',
                }}
              >
                {b.sub}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// 6. FROSTED GLASS BENTO FEATURE CARD
// ============================================================================
export const BentoFeatureCardV26: React.FC<{
  badge: string;
  title: string;
  points: string[];
  accent: string;
  enterFrame: number;
  bigMetric?: string;
}> = ({badge, title, points, accent, enterFrame, bigMetric}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: {damping: 14, stiffness: 175},
    from: 0.84,
    to: 1,
  });
  const op = interpolate(frame, [enterFrame, enterFrame + 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        width: '100%',
        boxSizing: 'border-box',
        transform: `scale(${pop})`,
        opacity: op,
        background: 'rgba(15, 23, 42, 0.86)',
        border: `2px solid ${accent}66`,
        borderTop: `6px solid ${accent}`,
        borderRadius: 24,
        padding: '26px 30px',
        boxShadow: '0 20px 48px rgba(0,0,0,0.48)',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <span
          style={{
            background: `${accent}24`,
            border: `1.5px solid ${accent}`,
            color: accent,
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: 17,
            fontWeight: 900,
            letterSpacing: 1.2,
            padding: '5px 14px',
            borderRadius: 999,
          }}
        >
          {badge}
        </span>
        {bigMetric && (
          <span
            style={{
              fontFamily: '"Impact", "Arial Black", sans-serif',
              fontSize: 34,
              color: accent,
              letterSpacing: 1,
            }}
          >
            {bigMetric}
          </span>
        )}
      </div>

      <div
        style={{
          fontFamily: '"Impact", "Arial Black", sans-serif',
          fontSize: 38,
          lineHeight: 1.08,
          color: '#f8fafc',
          letterSpacing: 0.8,
        }}
      >
        {title}
      </div>

      <div style={{display: 'flex', flexDirection: 'column', gap: 11, marginTop: 4}}>
        {points.map((pt, i) => {
          const pOp = interpolate(frame, [enterFrame + 8 + i * 7, enterFrame + 16 + i * 7], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <div key={i} style={{display: 'flex', alignItems: 'flex-start', gap: 12, opacity: pOp}}>
              <div
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: '50%',
                  background: accent,
                  marginTop: 9,
                  flexShrink: 0,
                  boxShadow: `0 0 8px ${accent}`,
                }}
              />
              <span
                style={{
                  fontFamily: '"Segoe UI", Arial, sans-serif',
                  fontSize: 23,
                  fontWeight: 700,
                  lineHeight: 1.32,
                  color: '#e2e8f0',
                }}
              >
                {pt}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 7. LIVE ANIMATED REMOTION 3D CODE TERMINAL WINDOW
// ============================================================================
export const RemotionCodeTerminalV26: React.FC<{enterFrame: number}> = ({enterFrame}) => {
  const frame = useCurrentFrame();
  const elapsed = Math.max(0, frame - enterFrame);
  const lines = [
    {t: '// ENGINE V26 • 3D ROBLOX-REMOTION FACTORY', c: '#64748b'},
    {t: '<ThreeCanvas width={1080} height={1920} shadows>', c: '#38bdf8'},
    {t: '  <CinemaDirectorV24 shots={17} transition="whipPan" />', c: '#facc15'},
    {t: '  <CinemaActorV24 pose="sitRelaxed" mood="mischievous" />', c: '#4ade80'},
    {t: '  <ChannelGrowthOverlayV26 channel="Bad0menlarry" />', c: '#f472b6'},
    {t: '</ThreeCanvas>', c: '#38bdf8'},
    {t: '$ npx remotion render BuKasabadaV26 --crf=16 --fps=60', c: '#fef08a'},
    {t: '✓ 4,980/4,980 kare render tamamlandı (1080x1920 60FPS)', c: '#4ade80'},
  ];

  return (
    <div
      style={{
        width: '100%',
        background: '#090d16',
        border: '2px solid #334155',
        borderRadius: 22,
        overflow: 'hidden',
        boxShadow: '0 24px 55px rgba(0,0,0,0.65)',
      }}
    >
      {/* Window Chrome */}
      <div
        style={{
          background: '#1e293b',
          padding: '12px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div style={{width: 14, height: 14, borderRadius: '50%', background: '#ef4444'}} />
        <div style={{width: 14, height: 14, borderRadius: '50%', background: '#facc15'}} />
        <div style={{width: 14, height: 14, borderRadius: '50%', background: '#22c55e'}} />
        <span
          style={{
            marginLeft: 12,
            fontFamily: 'Consolas, monospace',
            fontSize: 18,
            color: '#94a3b8',
            fontWeight: 700,
          }}
        >
          roblox-remotion / EngineV26.tsx
        </span>
      </div>

      {/* Animated Typed Code Lines */}
      <div style={{padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 11}}>
        {lines.map((ln, idx) => {
          const reveal = Math.max(0, Math.min(ln.t.length, Math.floor((elapsed - idx * 8) * 3.5)));
          const visibleText = ln.t.slice(0, reveal);
          return (
            <div
              key={idx}
              style={{
                fontFamily: 'Consolas, "Courier New", monospace',
                fontSize: 21,
                fontWeight: 700,
                color: ln.c,
                minHeight: 28,
              }}
            >
              {visibleText}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 8. ANIMATED RETENTION CURVE SVG (1.2K STUCK vs 50K+ VIRAL HOOK!)
// ============================================================================
export const RetentionCurveGraphV26: React.FC<{enterFrame: number}> = ({enterFrame}) => {
  const frame = useCurrentFrame();
  const p = clamp01((frame - enterFrame) / 36);
  const dashViral = 900 * (1 - p);
  const dashFlop = 900 * (1 - p);

  return (
    <div
      style={{
        width: '100%',
        background: 'rgba(15, 23, 42, 0.88)',
        border: '2px solid rgba(56,189,248,0.35)',
        borderRadius: 24,
        padding: '24px 30px',
        boxShadow: '0 22px 52px rgba(0,0,0,0.55)',
      }}
    >
      <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 14}}>
        <span style={{fontFamily: '"Impact", sans-serif', fontSize: 32, color: '#f8fafc'}}>
          İZLEYİCİ ELDE TUTMA (RETENTION) FARKI
        </span>
        <span style={{fontFamily: '"Segoe UI", sans-serif', fontSize: 20, fontWeight: 800, color: '#4ade80'}}>
          50K+ HAVUZU vs 1.2K DUVARI
        </span>
      </div>
      <svg width="100%" height="290" viewBox="0 0 820 290">
        {/* Grid lines */}
        {[40, 105, 170, 235].map((y, i) => (
          <line key={i} x1="55" y1={y} x2="795" y2={y} stroke="rgba(148,163,184,0.18)" strokeWidth="1.5" />
        ))}
        {/* Vertical 3-Second Hook Zone */}
        <rect x="55" y="25" width="120" height="220" fill="rgba(250,204,21,0.10)" />
        <text x="115" y="45" fill="#facc15" fontSize="16" fontWeight="900" textAnchor="middle" fontFamily="Segoe UI">
          İLK 3 SN HOOK
        </text>
        {/* Flop Curve (drops immediately to 38%) */}
        <path
          d="M 55 55 Q 145 190 260 205 T 785 232"
          fill="none"
          stroke="#ef4444"
          strokeWidth="6"
          strokeDasharray="900"
          strokeDashoffset={dashFlop}
          strokeLinecap="round"
        />
        {/* Viral 25-38s Curve (stays >84% + loops over 100%!) */}
        <path
          d="M 55 55 Q 160 72 340 82 T 785 68"
          fill="none"
          stroke="#4ade80"
          strokeWidth="7"
          strokeDasharray="900"
          strokeDashoffset={dashViral}
          strokeLinecap="round"
        />
        {/* Axis Labels */}
        <text x="10" y="60" fill="#cbd5e1" fontSize="16" fontWeight="700" fontFamily="Segoe UI">100%</text>
        <text x="16" y="175" fill="#cbd5e1" fontSize="16" fontWeight="700" fontFamily="Segoe UI">50%</text>
        <text x="775" y="274" fill="#cbd5e1" fontSize="16" fontWeight="700" textAnchor="end" fontFamily="Segoe UI">0:35 BİTİŞ</text>
        <text x="580" y="54" fill="#4ade80" fontSize="20" fontWeight="900" fontFamily="Segoe UI">
          V26 HOOK + TWIST (%102 APV)
        </text>
        <text x="560" y="218" fill="#f87171" fontSize="19" fontWeight="900" fontFamily="Segoe UI">
          YAVAŞ GİRİŞ (1.2K DUVARI)
        </text>
      </svg>
    </div>
  );
};

// ============================================================================
// 9. CINEMA DOCUMENTARY LOWER-THIRD SUBTITLE BAR (16:9 SAFE!)
// ============================================================================
export const DocSubtitleBarV26: React.FC<{
  text: string;
  accent?: string;
}> = ({text, accent = '#facc15'}) => {
  if (!text) return null;
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 36,
        left: 90,
        right: 90,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 55,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: 'rgba(5, 8, 18, 0.88)',
          border: `2px solid ${accent}66`,
          borderRadius: 18,
          padding: '14px 30px',
          boxShadow: '0 14px 36px rgba(0,0,0,0.65)',
          maxWidth: 1580,
          textAlign: 'center',
        }}
      >
        <span
          style={{
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: 30,
            fontWeight: 800,
            lineHeight: 1.28,
            color: '#f8fafc',
            textShadow: '0 2px 6px rgba(0,0,0,0.9)',
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};
