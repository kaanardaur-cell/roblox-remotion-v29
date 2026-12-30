import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill} from 'remotion';

/** Generates crisp high-res canvas texture for 3D floating YouTube/Shorts comment cards (@goopie_yt 2.4M style!) */
function getCommentCardTex(author: string, text: string, likes: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  // Rounded dark translucent YouTube card background
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(10, 10, 748, 236, 36);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Avatar circle
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.arc(82, 92, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(author.slice(1, 2).toUpperCase() || 'U', 82, 94);

  // Author handle
  ctx.textAlign = 'left';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 30px "Segoe UI", Arial, sans-serif';
  ctx.fillText(author, 146, 70);

  // Bold comment text
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px "Segoe UI", Arial, sans-serif';
  ctx.fillText(text, 146, 134);

  // Likes count pill
  ctx.fillStyle = '#fde047';
  ctx.font = '800 30px "Segoe UI", Arial, sans-serif';
  ctx.fillText(`LIKES  ${likes}`, 146, 198);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 1. Diegetic 3D Floating Social Comment Card inside the 3D World!
 */
export const CommentCard3D: React.FC<{
  frame: number;
  position: [number, number, number];
  rotation?: [number, number, number];
  author: string;
  text: string;
  likes: string;
  scale?: number;
}> = ({frame, position, rotation = [0, 0, 0], author, text, likes, scale = 1}) => {
  const tex = useMemo(() => getCommentCardTex(author, text, likes), [author, text, likes]);
  const bob = Math.sin(frame * 0.08 + position[0]) * 0.16;
  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={rotation} scale={scale}>
      <mesh castShadow>
        <boxGeometry args={[4.4, 1.5, 0.14]} />
        <meshStandardMaterial color="#0f172a" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0, 0.085]}>
        <planeGeometry args={[4.3, 1.44]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
};

/**
 * 2. Found-Footage VHS Camcorder Corner HUD + Escalating Counter (Top-Left Safe Zone!)
 */
export const FoundFootageHudV23: React.FC<{
  frame: number;
  fps?: number;
  badgeText?: string;
  alertMode?: boolean;
  showScanlines?: boolean;
}> = ({frame, fps = 60, badgeText, alertMode = false, showScanlines = true}) => {
  const sec = Math.floor(frame / fps);
  const ff = frame % fps;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 42}}>
      {showScanlines && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(0,0,0,0.07) 0px, rgba(0,0,0,0.07) 2px, transparent 2px, transparent 6px)',
            opacity: 0.36,
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          top: 34,
          left: 32,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          fontFamily: '"Consolas", "Courier New", monospace',
          textShadow: '0 3px 8px rgba(0,0,0,0.85)',
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
          <div
            style={{
              width: 15,
              height: 15,
              borderRadius: '50%',
              backgroundColor: '#ef4444',
              opacity: Math.floor(frame / 20) % 2 === 0 ? 1 : 0.25,
              boxShadow: '0 0 12px #ef4444',
            }}
          />
          <span style={{color: '#ffffff', fontSize: 25, fontWeight: 900, letterSpacing: 1.5}}>
            REC 00:{String(sec).padStart(2, '0')}:{String(ff).padStart(2, '0')}
          </span>
        </div>
        {badgeText && (
          <div
            style={{
              background: 'rgba(15, 10, 12, 0.8)',
              border: `3px solid ${alertMode ? '#ef4444' : '#facc15'}`,
              borderRadius: 10,
              padding: '4px 14px',
              alignSelf: 'flex-start',
            }}
          >
            <span
              style={{
                color: alertMode ? '#fca5a5' : '#fef08a',
                fontSize: 27,
                fontWeight: 900,
                letterSpacing: 1.5,
              }}
            >
              {badgeText}
            </span>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/**
 * 3. Horizontal VHS RGB Glitch Tear Strips (for teleport cuts & seamless end-to-start loop!)
 */
export const GlitchTearV23: React.FC<{
  frame: number;
  active: boolean;
}> = ({frame, active}) => {
  if (!active) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 48}}>
      <div
        style={{
          position: 'absolute',
          top: `${(frame * 37) % 74}%`,
          left: 0,
          right: 0,
          height: 40,
          background: 'rgba(56, 189, 248, 0.28)',
          mixBlendMode: 'screen',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: `${(frame * 53 + 24) % 78}%`,
          left: 0,
          right: 0,
          height: 24,
          background: 'rgba(244, 63, 94, 0.34)',
          mixBlendMode: 'screen',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * 4. Pattern-Interrupt Comedic Freeze-Frame B&W "CUT!" / Shock Stamp Overlay
 */
export const FreezeCutOverlayV23: React.FC<{
  active: boolean;
  label?: string;
}> = ({active, label = 'CUT!'}) => {
  if (!active) return null;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        zIndex: 52,
        backdropFilter: 'grayscale(85%) contrast(1.25)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          border: '10px solid #ef4444',
          backgroundColor: 'rgba(10, 10, 14, 0.72)',
          padding: '18px 46px',
          transform: 'rotate(-6deg)',
          boxShadow: '0 16px 40px rgba(0,0,0,0.7)',
        }}
      >
        <span
          style={{
            fontFamily: '"Impact", "Arial Black", sans-serif',
            fontSize: 108,
            fontWeight: 900,
            color: '#ffffff',
            letterSpacing: 6,
          }}
        >
          {label}
        </span>
      </div>
    </AbsoluteFill>
  );
};
