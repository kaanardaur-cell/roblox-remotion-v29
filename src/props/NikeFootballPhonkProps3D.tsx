import React, {useEffect, useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type FootballStarId = 'ronaldo' | 'messi' | 'neymar' | 'mbappe' | 'neuer' | 'buffon';

export interface StarFaceParams {
  smile: number; // -1..+1
  squint: number; // 0..1
  eyeWide: number; // 0..1
  browL: number; // -1..+1
  browR: number; // -1..+1
  browFurrow: number; // 0..1
  eyeX: number; // -1..+1
  eyeY: number; // -1..+1
  blink: number; // 0..1
  mouthOpen: number; // 0..1
  glowEyesColor?: string;
  glowEyesStrength?: number; // 0..1
}

interface FaceHandle {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
}

const texCache = new Map<string, THREE.CanvasTexture>();

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

/* -------------------------------------------------------------------------- */
/*  0. BIOMECHANICAL ATHLETIC SPRINT & DRIBBLE RIG EVALUATOR                  */
/* -------------------------------------------------------------------------- */

export interface SprintRigPose {
  lHipPitch: number;
  lKneePitch: number;
  rHipPitch: number;
  rKneePitch: number;
  lArmPitch: number;
  lElbowPitch: number;
  rArmPitch: number;
  rElbowPitch: number;
  torsoPitch: number;
  torsoYaw: number;
  bounceY: number;
}

/**
 * Produces realistic, silky-smooth athletic football running mechanics:
 * - Forward leg drives thigh up (-hipPitch) with knee bent, then extends cleanly before strike
 * - Trailing leg sweeps back (+hipPitch) with high heel recovery kick (+kneePitch)
 * - Counter-swinging bent elbows, forward athletic lean, torso counter-rotation, & float bounce!
 * - `weight` smoothly blends 0 (planted idle) -> 1 (full sprint) with zero snapping!
 */
export function evalSprintRig(phase: number, weight: number, intensity = 1.0): SprintRigPose {
  const w = clamp(weight, 0, 1) * intensity;
  const sL = Math.sin(phase);
  const cL = Math.cos(phase);
  const sR = -sL;
  const cR = -cL;

  // Forward swing (-hipPitch) + trailing drive (+hipPitch)
  const lHipPitch = -sL * 0.84 * w;
  const rHipPitch = -sR * 0.84 * w;

  // High heel-kick recovery when leg sweeps back/up (always >= 0.08 natural flex)
  const lKneePitch = lerp(0.1, clamp(0.18 + Math.max(0, -cL) * 1.15 + Math.max(0, sL) * 0.25, 0.08, 1.38), w);
  const rKneePitch = lerp(0.1, clamp(0.18 + Math.max(0, -cR) * 1.15 + Math.max(0, sR) * 0.25, 0.08, 1.38), w);

  // Opposite counter-swinging athletic arms with bent elbows!
  const lArmPitch = lerp(-0.14, sL * 0.78 - 0.18, w);
  const rArmPitch = lerp(-0.14, sR * 0.78 - 0.18, w);
  const lElbowPitch = lerp(-0.18, -1.08 - Math.max(0, -sL) * 0.25, w);
  const rElbowPitch = lerp(-0.18, -1.08 - Math.max(0, -sR) * 0.25, w);

  const torsoPitch = 0.24 * w;
  const torsoYaw = sL * 0.17 * w;
  const bounceY = Math.abs(Math.cos(phase)) * 0.11 * w;

  return {
    lHipPitch,
    lKneePitch,
    rHipPitch,
    rKneePitch,
    lArmPitch,
    lElbowPitch,
    rArmPitch,
    rElbowPitch,
    torsoPitch,
    torsoYaw,
    bounceY,
  };
}

/* -------------------------------------------------------------------------- */
/*  1. SLEEK ATHLETIC SLIM R15 GEOMETRIES (SHARED — ZERO GPU LEAKS!)          */
/* -------------------------------------------------------------------------- */

const ATHLETIC_GEOS = {
  head: new RoundedBoxGeometry(0.54, 0.60, 0.52, 5, 0.16),
  torso: new RoundedBoxGeometry(0.68, 0.92, 0.36, 4, 0.11),
  shortsHip: new RoundedBoxGeometry(0.66, 0.24, 0.36, 3, 0.08),
  upperArm: new RoundedBoxGeometry(0.20, 0.44, 0.20, 3, 0.07),
  foreArm: new RoundedBoxGeometry(0.175, 0.40, 0.175, 3, 0.06),
  thigh: new RoundedBoxGeometry(0.235, 0.48, 0.245, 3, 0.08),
  shin: new RoundedBoxGeometry(0.19, 0.48, 0.205, 3, 0.07),
  cleat: new RoundedBoxGeometry(0.22, 0.13, 0.42, 3, 0.05),
  gkGlove: new RoundedBoxGeometry(0.21, 0.24, 0.13, 3, 0.05),
  gkCuff: new THREE.CylinderGeometry(0.105, 0.11, 0.09, 10),
  handSphere: new THREE.SphereGeometry(0.088, 10, 10),
  earSphere: new THREE.SphereGeometry(0.064, 10, 10),
  neckCyl: new THREE.CylinderGeometry(0.125, 0.145, 0.18, 12),
  noseBox: new THREE.BoxGeometry(0.065, 0.095, 0.06),
  facePlane: new THREE.PlaneGeometry(0.51, 0.56),
  sockBand: new THREE.CylinderGeometry(0.102, 0.102, 0.055, 12),
  cleatStripe: new THREE.BoxGeometry(0.02, 0.045, 0.24),
  auraInner: new THREE.TorusGeometry(0.62, 0.026, 8, 32),
  auraOuter: new THREE.TorusGeometry(0.84, 0.017, 8, 32),
};

const FX_UNIT_SPHERE = new THREE.SphereGeometry(1, 12, 12);
const FX_RING_GEO = new THREE.RingGeometry(0.44, 0.52, 28);
const FX_SHARD_GEO = new THREE.BoxGeometry(0.48, 0.038, 0.025);
const FX_SPLASH_GEO = new THREE.BoxGeometry(0.08, 0.14, 0.04);
const FX_RAIN_GEO = new THREE.BoxGeometry(0.016, 0.72, 0.016);
const FX_SHARD_IDS = [0, 1, 2, 3, 4, 5, 6, 7];
const FX_SPLASH_IDS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const RAIN_SEEDS = Array.from({length: 34}, (_, i) => ({
  x: (((i * 73) % 100) / 100 - 0.5) * 14,
  z: -10 + (((i * 41) % 100) / 100) * 16,
  offset: ((i * 29) % 100) / 100,
  speed: 1.25 + (i % 4) * 0.22,
}));

/* -------------------------------------------------------------------------- */
/*  2. PROCEDURAL 512PX ICONIC SUPERSTAR & GOALKEEPER JERSEYS                 */
/* -------------------------------------------------------------------------- */

function getJerseyTex(star: FootballStarId): THREE.CanvasTexture {
  const key = `nike_v2_kit_${star}`;
  const cached = texCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (star === 'ronaldo') {
    const g = ctx.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, '#991b1b');
    g.addColorStop(0.55, '#dc2626');
    g.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 396, 512, 116);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 386, 512, 12);
    ctx.beginPath();
    ctx.moveTo(192, 0);
    ctx.lineTo(256, 68);
    ctx.lineTo(320, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(130, 126);
    ctx.quadraticCurveTo(160, 148, 210, 108);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.font = '900 44px "Arial Black", sans-serif';
    ctx.fillText('RONALDO', 256, 198);
    ctx.font = '900 168px "Arial Black", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 12;
    ctx.strokeText('7', 256, 318);
    ctx.fillText('7', 256, 318);
  } else if (star === 'messi') {
    const stripes = 5;
    const sw = 512 / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#38bdf8' : '#f8fafc';
      ctx.fillRect(i * sw, 0, sw + 1, 512);
    }
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(196, 0);
    ctx.lineTo(256, 64);
    ctx.lineTo(316, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.font = '900 30px "Arial Black", sans-serif';
    ctx.fillText('★ ★ ★', 356, 104);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(114, 152, 284, 52);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 40px "Arial Black", sans-serif';
    ctx.fillText('MESSI', 256, 180);
    ctx.font = '900 156px "Arial Black", sans-serif';
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 14;
    ctx.strokeText('10', 256, 326);
    ctx.fillStyle = '#0f172a';
    ctx.fillText('10', 256, 326);
  } else if (star === 'neymar') {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 0, 26, 512);
    ctx.fillRect(486, 0, 26, 512);
    ctx.beginPath();
    ctx.moveTo(192, 0);
    ctx.lineTo(256, 66);
    ctx.lineTo(320, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#15803d';
    ctx.font = '900 44px "Arial Black", sans-serif';
    ctx.fillText('NEYMAR', 256, 186);
    ctx.font = '900 164px "Arial Black", sans-serif';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 12;
    ctx.strokeText('10', 256, 328);
    ctx.fillStyle = '#15803d';
    ctx.fillText('10', 256, 328);
  } else if (star === 'mbappe') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, 512, 165);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(0, 165, 512, 16);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 181, 512, 12);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 42px "Arial Black", sans-serif';
    ctx.fillText('MBAPPÉ', 256, 232);
    ctx.font = '900 168px "Arial Black", sans-serif';
    ctx.fillText('9', 256, 356);
  } else if (star === 'neuer') {
    // Manuel Neuer (#1) — Electric Neon-Lime & Obsidian German GK Kit!
    const g = ctx.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, '#84cc16');
    g.addColorStop(0.65, '#65a30d');
    g.addColorStop(1, '#365314');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 38, 512);
    ctx.fillRect(474, 0, 38, 512);
    ctx.beginPath();
    ctx.moveTo(192, 0);
    ctx.lineTo(256, 68);
    ctx.lineTo(320, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#09090b';
    ctx.fillRect(110, 152, 292, 54);
    ctx.fillStyle = '#bef264';
    ctx.font = '900 42px "Arial Black", sans-serif';
    ctx.fillText('NEUER', 256, 180);
    ctx.font = '900 176px "Arial Black", sans-serif';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 12;
    ctx.strokeText('1', 256, 330);
    ctx.fillStyle = '#09090b';
    ctx.fillText('1', 256, 330);
  } else {
    // Gianluigi Buffon (#1) — Iconic Italian Royal-Blue & Gold GK Legend Kit!
    const g = ctx.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, '#1e3a8a');
    g.addColorStop(0.6, '#2563eb');
    g.addColorStop(1, '#172554');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 26, 512);
    ctx.fillRect(486, 0, 26, 512);
    // Italian Tricolore chest accent
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(348, 86, 20, 44);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(368, 86, 20, 44);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(388, 86, 20, 44);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 44px "Arial Black", sans-serif';
    ctx.fillText('BUFFON', 256, 186);
    ctx.font = '900 176px "Arial Black", sans-serif';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 14;
    ctx.strokeText('1', 256, 330);
    ctx.fillStyle = '#facc15';
    ctx.fillText('1', 256, 330);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/* -------------------------------------------------------------------------- */
/*  3. 1024x1024 NIKE-COMMERCIAL SUPERSTAR & GOALKEEPER FACE ENGINE           */
/* -------------------------------------------------------------------------- */

function drawStarFace(
  ctx: CanvasRenderingContext2D,
  star: FootballStarId,
  f: StarFaceParams,
): void {
  ctx.save();
  ctx.clearRect(0, 0, 1024, 1024);
  ctx.scale(2, 2);

  const eyeYPos = 212;
  const leftEyeX = 168;
  const rightEyeX = 344;
  const lookDx = clamp(f.eyeX, -1, 1) * 16;
  const lookDy = clamp(f.eyeY, -1, 1) * -10;
  const smilePos = clamp(f.smile, 0, 1);
  const smileNeg = clamp(-f.smile, 0, 1);
  const squint = clamp(f.squint, 0, 1);
  const eyeWide = clamp(f.eyeWide, 0, 1);
  const blink = clamp(f.blink, 0, 1);
  const open = clamp(f.mouthOpen, 0, 1);
  const glowStr = clamp(f.glowEyesStrength ?? 0, 0, 1);
  const glowCol = f.glowEyesColor ?? '#38bdf8';
  const isDarkSkin = star === 'mbappe';

  // Sculpted athletic cheekbones + subtle forehead floodlight specular
  for (const cx of [118, 394]) {
    const chk = ctx.createRadialGradient(cx, 310, 12, cx, 310, 74);
    chk.addColorStop(0, isDarkSkin ? 'rgba(18, 10, 6, 0.35)' : 'rgba(124, 72, 48, 0.22)');
    chk.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = chk;
    ctx.beginPath();
    ctx.ellipse(cx, 310, 70, 44, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const foreHi = ctx.createRadialGradient(256, 108, 14, 256, 108, 118);
  foreHi.addColorStop(0, 'rgba(255, 246, 234, 0.22)');
  foreHi.addColorStop(1, 'rgba(255, 246, 234, 0)');
  ctx.fillStyle = foreHi;
  ctx.beginPath();
  ctx.ellipse(256, 108, 114, 52, 0, 0, Math.PI * 2);
  ctx.fill();

  // Iconic facial hair per legend
  if (star === 'messi') {
    const bGrad = ctx.createLinearGradient(0, 290, 0, 492);
    bGrad.addColorStop(0, 'rgba(72, 46, 30, 0.48)');
    bGrad.addColorStop(0.5, 'rgba(60, 38, 24, 0.86)');
    bGrad.addColorStop(1, 'rgba(46, 28, 18, 0.94)');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(82, 276);
    ctx.lineTo(114, 292);
    ctx.quadraticCurveTo(138, 354, 194, 348);
    ctx.quadraticCurveTo(256, 330, 318, 348);
    ctx.quadraticCurveTo(374, 354, 398, 292);
    ctx.lineTo(430, 276);
    ctx.quadraticCurveTo(432, 412, 366, 468);
    ctx.quadraticCurveTo(256, 498, 146, 468);
    ctx.quadraticCurveTo(80, 412, 82, 276);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 200; i++) {
      const u = ((i * 37) % 200) / 200;
      const gx = 96 + u * 320;
      const d = Math.abs(gx - 256) / 160;
      const maxY = 478 - d * d * 58;
      const gy = 342 + (((i * 29) % 100) / 100) * Math.max(16, maxY - 350);
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(116, 76, 48, 0.56)' : 'rgba(38, 22, 14, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + 7);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(54, 34, 22, 0.92)';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(182, 326);
    ctx.quadraticCurveTo(256, 308, 330, 326);
    ctx.stroke();
  } else if (star === 'buffon') {
    // Buffon refined Italian jawline stubble & mustache shadow
    const jg = ctx.createRadialGradient(256, 415, 42, 256, 405, 165);
    jg.addColorStop(0, 'rgba(38, 32, 30, 0.58)');
    jg.addColorStop(0.6, 'rgba(48, 40, 38, 0.30)');
    jg.addColorStop(1, 'rgba(48, 40, 38, 0)');
    ctx.fillStyle = jg;
    ctx.beginPath();
    ctx.ellipse(256, 408, 165, 90, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(36, 28, 26, 0.68)';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(192, 332);
    ctx.quadraticCurveTo(256, 318, 320, 332);
    ctx.stroke();
  } else if (star === 'neymar') {
    ctx.strokeStyle = 'rgba(32, 22, 18, 0.72)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(192, 330);
    ctx.quadraticCurveTo(256, 316, 320, 330);
    ctx.stroke();
    ctx.fillStyle = 'rgba(32, 22, 18, 0.65)';
    ctx.beginPath();
    ctx.ellipse(256, 434, 58, 32, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (star === 'mbappe') {
    ctx.fillStyle = 'rgba(18, 12, 10, 0.44)';
    ctx.beginPath();
    ctx.ellipse(256, 436, 52, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Intense glabella furrow
  if (f.browFurrow > 0.08) {
    ctx.strokeStyle = isDarkSkin
      ? `rgba(14, 6, 2, ${0.65 * f.browFurrow})`
      : `rgba(98, 52, 36, ${0.55 * f.browFurrow})`;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(244, 146);
    ctx.lineTo(247, 182);
    ctx.moveTo(268, 146);
    ctx.lineTo(265, 182);
    ctx.stroke();
  }

  // Sharp nose shadow
  ctx.fillStyle = isDarkSkin ? 'rgba(12, 6, 4, 0.48)' : 'rgba(104, 56, 38, 0.30)';
  ctx.beginPath();
  ctx.ellipse(256, 290, 22, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- Intense Focused Eyes ---
  const drawEye = (cx: number, isRight: boolean) => {
    const dir = isRight ? 1 : -1;
    const eyeW = 38 + eyeWide * 6;
    const baseH = 25 + eyeWide * 14;
    const upperClose = clamp(blink + squint * 0.4 - eyeWide * 0.2, 0, 1);
    const lowerRise = clamp(squint * 0.52 + smilePos * 0.18 - eyeWide * 0.15, 0, 0.82);
    const openFrac = clamp(1 - upperClose - lowerRise * 0.5, 0, 1);

    if (openFrac < 0.14) {
      ctx.strokeStyle = '#14100e';
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(cx - eyeW + 4, eyeYPos + 4);
      ctx.quadraticCurveTo(cx, eyeYPos + 4, cx + eyeW - 4, eyeYPos + 4);
      ctx.stroke();
      return;
    }

    const topY = lerp(eyeYPos - baseH, eyeYPos + 5, upperClose);
    const botY = lerp(eyeYPos + baseH * 0.9, eyeYPos - 2, lowerRise);
    const innerX = cx - dir * eyeW;
    const outerX = cx + dir * eyeW;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(innerX, eyeYPos + 2);
    ctx.quadraticCurveTo(cx, topY - 8, outerX, eyeYPos - 2);
    ctx.quadraticCurveTo(cx, botY + 8, innerX, eyeYPos + 2);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = glowStr > 0.35 ? glowCol : '#ffffff';
    ctx.fillRect(cx - eyeW - 8, eyeYPos - baseH - 12, eyeW * 2 + 16, baseH * 2 + 24);

    const irisX = cx + lookDx;
    const irisY = eyeYPos + 1 + lookDy;
    const irisCol =
      glowStr > 0.35
        ? '#ffffff'
        : star === 'neuer'
          ? '#2563eb'
          : isDarkSkin
            ? '#241610'
            : '#3a2418';
    ctx.fillStyle = irisCol;
    ctx.beginPath();
    ctx.arc(irisX, irisY, 17, 0, Math.PI * 2);
    ctx.fill();

    if (glowStr <= 0.35) {
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(irisX, irisY, 8.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(irisX - 5.5, irisY - 5.5, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (glowStr > 0.35) {
      ctx.save();
      ctx.shadowColor = glowCol;
      ctx.shadowBlur = 24;
      ctx.strokeStyle = glowCol;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(innerX, eyeYPos + 2);
      ctx.lineTo(outerX + dir * 24, eyeYPos - 10);
      ctx.stroke();
      ctx.restore();
    }

    ctx.strokeStyle = '#120e0c';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(innerX, eyeYPos + 2);
    ctx.quadraticCurveTo(cx, topY - 8, outerX, eyeYPos - 2);
    ctx.stroke();
  };
  drawEye(leftEyeX, false);
  drawEye(rightEyeX, true);

  // Sharp Eyebrows
  const drawBrow = (cx: number, isRight: boolean, lift: number) => {
    const dir = isRight ? 1 : -1;
    const baseLift = -lift * 16;
    const furrowDrop = f.browFurrow * 18;
    ctx.strokeStyle = star === 'neuer' ? '#715636' : '#1a1412';
    ctx.lineWidth = star === 'ronaldo' ? 15.5 : 13.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - dir * 36, 158 + baseLift + furrowDrop);
    ctx.quadraticCurveTo(cx, 145 + baseLift, cx + dir * 42, 156 + baseLift - furrowDrop * 0.25);
    ctx.stroke();
  };
  drawBrow(leftEyeX, false, f.browL);
  drawBrow(rightEyeX, true, f.browR);

  // Mouth (Clean Retraced Outline — Zero Stray Circle Artifact!)
  const mouthY = 368;
  const halfW = 50 + smilePos * 14;
  const cornerDy = -smilePos * 20 + smileNeg * 16;
  const openH = open * 44;

  if (open > 0.06) {
    const traceMouth = () => {
      ctx.beginPath();
      ctx.moveTo(256 - halfW, mouthY + cornerDy);
      ctx.quadraticCurveTo(256, mouthY - 8 - openH * 0.28, 256 + halfW, mouthY + cornerDy);
      ctx.quadraticCurveTo(256, mouthY + 12 + openH * 1.15, 256 - halfW, mouthY + cornerDy);
      ctx.closePath();
    };
    ctx.save();
    traceMouth();
    ctx.fillStyle = '#381016';
    ctx.fill();
    ctx.clip();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(256 - halfW * 0.8, mouthY - 10, halfW * 1.6, 16);
    ctx.fillStyle = '#be4b5a';
    ctx.beginPath();
    ctx.ellipse(256, mouthY + openH * 0.85 + 10, halfW * 0.56, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    traceMouth();
    ctx.strokeStyle = isDarkSkin ? '#2b1612' : '#6e322c';
    ctx.lineWidth = 4.6;
    ctx.stroke();
  } else {
    ctx.strokeStyle = isDarkSkin ? '#24120e' : '#5e2c26';
    ctx.lineWidth = 6.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256 - halfW, mouthY + cornerDy);
    ctx.quadraticCurveTo(256, mouthY + (smilePos > 0.2 ? 8 : -2), 256 + halfW, mouthY + cornerDy);
    ctx.stroke();
  }

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/*  4. ATHLETIC SLIM SUPERSTAR & GOALKEEPER COMPONENT (`NikeFootballActor3D`) */
/* -------------------------------------------------------------------------- */

const STAR_CFG: Record<
  FootballStarId,
  {
    skin: string;
    sleeve: string;
    shorts: string;
    socks: string;
    sockBand: string;
    cleat: string;
    cleatAccent: string;
    hair: string;
    aura: string;
    scale: number;
    gkGloveColor?: string;
    gkPalmColor?: string;
  }
> = {
  ronaldo: {
    skin: '#d99e75',
    sleeve: '#b91c1c',
    shorts: '#14532d',
    socks: '#991b1b',
    sockBand: '#facc15',
    cleat: '#09090b',
    cleatAccent: '#facc15',
    hair: '#1e1612',
    aura: '#ef4444',
    scale: 1.04,
  },
  messi: {
    skin: '#e6b28d',
    sleeve: '#38bdf8',
    shorts: '#0f172a',
    socks: '#f8fafc',
    sockBand: '#38bdf8',
    cleat: '#facc15',
    cleatAccent: '#38bdf8',
    hair: '#3a2418',
    aura: '#38bdf8',
    scale: 0.94,
  },
  neymar: {
    skin: '#d69c72',
    sleeve: '#facc15',
    shorts: '#1d4ed8',
    socks: '#f8fafc',
    sockBand: '#15803d',
    cleat: '#fde047',
    cleatAccent: '#15803d',
    hair: '#fde047',
    aura: '#facc15',
    scale: 0.97,
  },
  mbappe: {
    skin: '#6e452e',
    sleeve: '#1d4ed8',
    shorts: '#0f172a',
    socks: '#dc2626',
    sockBand: '#f8fafc',
    cleat: '#38bdf8',
    cleatAccent: '#facc15',
    hair: '#111113',
    aura: '#3b82f6',
    scale: 1.0,
  },
  neuer: {
    skin: '#e8b996',
    sleeve: '#65a30d',
    shorts: '#09090b',
    socks: '#84cc16',
    sockBand: '#09090b',
    cleat: '#f97316',
    cleatAccent: '#ffffff',
    hair: '#ca9a54',
    aura: '#84cc16',
    scale: 1.07,
    gkGloveColor: '#f97316',
    gkPalmColor: '#ffffff',
  },
  buffon: {
    skin: '#dfb08a',
    sleeve: '#1d4ed8',
    shorts: '#0f172a',
    socks: '#1e3a8a',
    sockBand: '#facc15',
    cleat: '#f8fafc',
    cleatAccent: '#facc15',
    hair: '#241a16',
    aura: '#60a5fa',
    scale: 1.07,
    gkGloveColor: '#f8fafc',
    gkPalmColor: '#facc15',
  },
};

export interface NikeFootballActorProps {
  star: FootballStarId;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  face: StarFaceParams;
  headYaw?: number;
  headPitch?: number;
  headRoll?: number;
  torsoPitch?: number;
  torsoYaw?: number;
  torsoRoll?: number;
  lArmPitch?: number;
  lArmRoll?: number;
  lElbowPitch?: number;
  rArmPitch?: number;
  rArmRoll?: number;
  rElbowPitch?: number;
  lHipPitch?: number;
  lHipRoll?: number;
  lKneePitch?: number;
  rHipPitch?: number;
  rHipRoll?: number;
  rKneePitch?: number;
  auraStrength?: number;
  time?: number;
}

export const NikeFootballActor3D: React.FC<NikeFootballActorProps> = ({
  star,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  face,
  headYaw = 0,
  headPitch = 0,
  headRoll = 0,
  torsoPitch = 0,
  torsoYaw = 0,
  torsoRoll = 0,
  lArmPitch = 0,
  lArmRoll = 0.08,
  lElbowPitch = -0.18,
  rArmPitch = 0,
  rArmRoll = -0.08,
  rElbowPitch = -0.18,
  lHipPitch = 0,
  lHipRoll = 0,
  lKneePitch = 0.08,
  rHipPitch = 0,
  rHipRoll = 0,
  rKneePitch = 0.08,
  auraStrength = 0,
  time = 0,
}) => {
  const cfg = STAR_CFG[star];
  const finalScale = scale * cfg.scale;
  const isGk = Boolean(cfg.gkGloveColor);

  const faceHandle = useMemo<FaceHandle>(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return {canvas, ctx, texture};
  }, []);

  useEffect(() => {
    return () => {
      faceHandle.texture.dispose();
    };
  }, [faceHandle]);

  useLayoutEffect(() => {
    drawStarFace(faceHandle.ctx, star, face);
    faceHandle.texture.needsUpdate = true;
  }, [
    faceHandle,
    star,
    face.smile,
    face.squint,
    face.eyeWide,
    face.browL,
    face.browR,
    face.browFurrow,
    face.eyeX,
    face.eyeY,
    face.blink,
    face.mouthOpen,
    face.glowEyesColor,
    face.glowEyesStrength,
  ]);

  const jerseyTex = useMemo(() => getJerseyTex(star), [star]);

  return (
    <group position={position} rotation={rotation} scale={finalScale}>
      {/* Hip / Shorts Pelvis Block */}
      <mesh position={[0, 1.0, 0]} geometry={ATHLETIC_GEOS.shortsHip} castShadow receiveShadow>
        <meshStandardMaterial color={cfg.shorts} roughness={0.6} />
      </mesh>

      {/* LEFT LEG (x = +0.16, Articulated Hip -> Knee -> Sock + Tape -> Nike Cleat!) */}
      <group position={[0.16, 0.96, 0]} rotation={[lHipPitch, 0, lHipRoll]}>
        <mesh position={[0, -0.22, 0]} geometry={ATHLETIC_GEOS.thigh} castShadow>
          <meshStandardMaterial color={cfg.shorts} roughness={0.6} />
        </mesh>
        <group position={[0, -0.46, 0]} rotation={[lKneePitch, 0, 0]}>
          <mesh position={[0, -0.22, 0]} geometry={ATHLETIC_GEOS.shin} castShadow>
            <meshStandardMaterial color={cfg.socks} roughness={0.52} />
          </mesh>
          <mesh position={[0, -0.08, 0]} geometry={ATHLETIC_GEOS.sockBand}>
            <meshStandardMaterial color={cfg.sockBand} roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.44, 0.08]} geometry={ATHLETIC_GEOS.cleat} castShadow>
            <meshStandardMaterial color={cfg.cleat} roughness={0.26} metalness={0.25} />
          </mesh>
          <mesh position={[0.115, -0.44, 0.08]} geometry={ATHLETIC_GEOS.cleatStripe}>
            <meshBasicMaterial color={cfg.cleatAccent} />
          </mesh>
        </group>
      </group>

      {/* RIGHT LEG (x = -0.16, Articulated Hip -> Knee -> Sock + Tape -> Nike Cleat!) */}
      <group position={[-0.16, 0.96, 0]} rotation={[rHipPitch, 0, rHipRoll]}>
        <mesh position={[0, -0.22, 0]} geometry={ATHLETIC_GEOS.thigh} castShadow>
          <meshStandardMaterial color={cfg.shorts} roughness={0.6} />
        </mesh>
        <group position={[0, -0.46, 0]} rotation={[rKneePitch, 0, 0]}>
          <mesh position={[0, -0.22, 0]} geometry={ATHLETIC_GEOS.shin} castShadow>
            <meshStandardMaterial color={cfg.socks} roughness={0.52} />
          </mesh>
          <mesh position={[0, -0.08, 0]} geometry={ATHLETIC_GEOS.sockBand}>
            <meshStandardMaterial color={cfg.sockBand} roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.44, 0.08]} geometry={ATHLETIC_GEOS.cleat} castShadow>
            <meshStandardMaterial color={cfg.cleat} roughness={0.26} metalness={0.25} />
          </mesh>
          <mesh position={[-0.115, -0.44, 0.08]} geometry={ATHLETIC_GEOS.cleatStripe}>
            <meshBasicMaterial color={cfg.cleatAccent} />
          </mesh>
        </group>
      </group>

      {/* SLIM ATHLETIC UPPER BODY */}
      <group position={[0, 1.06, 0]} rotation={[torsoPitch, torsoYaw, torsoRoll]}>
        <mesh position={[0, 0.46, 0]} geometry={ATHLETIC_GEOS.torso} castShadow receiveShadow>
          <meshStandardMaterial map={jerseyTex} roughness={0.48} />
        </mesh>

        {/* HEAD */}
        <group position={[0, 0.94, 0]} rotation={[headPitch, headYaw, headRoll]}>
          <mesh position={[0, 0.06, 0]} geometry={ATHLETIC_GEOS.neckCyl} castShadow>
            <meshStandardMaterial color={cfg.skin} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.39, 0]} geometry={ATHLETIC_GEOS.head} castShadow receiveShadow>
            <meshStandardMaterial color={cfg.skin} roughness={0.46} />
          </mesh>
          <mesh position={[-0.28, 0.38, -0.02]} geometry={ATHLETIC_GEOS.earSphere} castShadow>
            <meshStandardMaterial color={cfg.skin} roughness={0.5} />
          </mesh>
          <mesh position={[0.28, 0.38, -0.02]} geometry={ATHLETIC_GEOS.earSphere} castShadow>
            <meshStandardMaterial color={cfg.skin} roughness={0.5} />
          </mesh>
          {/* Subtle Sculpted 3D Nose Bridge for Richer Floodlight Depth */}
          <mesh position={[0, 0.36, 0.275]} geometry={ATHLETIC_GEOS.noseBox}>
            <meshStandardMaterial color={cfg.skin} roughness={0.48} />
          </mesh>

          {/* 1024px Animated Portrait Face Plane */}
          <mesh position={[0, 0.39, 0.266]} geometry={ATHLETIC_GEOS.facePlane}>
            <meshBasicMaterial map={faceHandle.texture} transparent depthWrite={false} />
          </mesh>

          {/* Iconic Superstar & Goalkeeper Hairstyles */}
          {star === 'ronaldo' && (
            <group>
              <mesh position={[0, 0.69, 0.01]} rotation={[-0.14, 0, 0]} castShadow>
                <boxGeometry args={[0.54, 0.16, 0.54]} />
                <meshStandardMaterial color="#1e1612" roughness={0.42} />
              </mesh>
              <mesh position={[0.04, 0.77, 0.12]} rotation={[-0.26, 0, -0.08]} castShadow>
                <boxGeometry args={[0.42, 0.12, 0.34]} />
                <meshStandardMaterial color="#2b1e16" roughness={0.38} />
              </mesh>
              <mesh position={[0.08, 0.78, 0.22]} rotation={[-0.2, 0, -0.1]}>
                <boxGeometry args={[0.16, 0.07, 0.14]} />
                <meshStandardMaterial color="#d4a359" roughness={0.45} />
              </mesh>
              <mesh position={[0, 0.5, -0.27]} castShadow>
                <boxGeometry args={[0.54, 0.34, 0.09]} />
                <meshStandardMaterial color="#1e1612" roughness={0.5} />
              </mesh>
            </group>
          )}
          {star === 'messi' && (
            <group>
              <mesh position={[0, 0.68, -0.01]} castShadow>
                <boxGeometry args={[0.58, 0.15, 0.56]} />
                <meshStandardMaterial color="#3a2418" roughness={0.6} />
              </mesh>
              <mesh position={[-0.06, 0.74, 0.08]} rotation={[-0.12, 0, 0.1]} castShadow>
                <boxGeometry args={[0.48, 0.11, 0.44]} />
                <meshStandardMaterial color="#4a2e1e" roughness={0.58} />
              </mesh>
              <mesh position={[0, 0.48, -0.28]} castShadow>
                <boxGeometry args={[0.56, 0.38, 0.1]} />
                <meshStandardMaterial color="#3a2418" roughness={0.6} />
              </mesh>
              <mesh position={[-0.28, 0.54, -0.04]} castShadow>
                <boxGeometry args={[0.07, 0.22, 0.42]} />
                <meshStandardMaterial color="#3a2418" roughness={0.6} />
              </mesh>
              <mesh position={[0.28, 0.54, -0.04]} castShadow>
                <boxGeometry args={[0.07, 0.22, 0.42]} />
                <meshStandardMaterial color="#3a2418" roughness={0.6} />
              </mesh>
            </group>
          )}
          {star === 'neymar' && (
            <group>
              <mesh position={[0, 0.66, -0.02]} castShadow>
                <boxGeometry args={[0.55, 0.11, 0.52]} />
                <meshStandardMaterial color="#1c1917" roughness={0.65} />
              </mesh>
              <mesh position={[0, 0.76, 0.03]} rotation={[-0.1, 0, 0]} castShadow>
                <boxGeometry args={[0.36, 0.18, 0.48]} />
                <meshStandardMaterial color="#fde047" roughness={0.52} />
              </mesh>
              <mesh position={[0.04, 0.84, 0.14]} rotation={[-0.22, 0, -0.1]}>
                <boxGeometry args={[0.24, 0.1, 0.28]} />
                <meshStandardMaterial color="#fef08a" roughness={0.48} />
              </mesh>
            </group>
          )}
          {star === 'mbappe' && (
            <group>
              <mesh position={[0, 0.67, -0.01]} castShadow>
                <boxGeometry args={[0.54, 0.12, 0.53]} />
                <meshStandardMaterial color="#111113" roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.52, -0.27]} castShadow>
                <boxGeometry args={[0.52, 0.26, 0.07]} />
                <meshStandardMaterial color="#111113" roughness={0.78} />
              </mesh>
            </group>
          )}
          {star === 'neuer' && (
            <group>
              {/* Manuel Neuer iconic blonde German side-swept hair! */}
              <mesh position={[0, 0.68, 0.0]} castShadow>
                <boxGeometry args={[0.57, 0.15, 0.55]} />
                <meshStandardMaterial color="#ca9a54" roughness={0.55} />
              </mesh>
              <mesh position={[0.05, 0.74, 0.08]} rotation={[-0.1, 0, -0.12]} castShadow>
                <boxGeometry args={[0.48, 0.11, 0.46]} />
                <meshStandardMaterial color="#ddb16b" roughness={0.52} />
              </mesh>
              <mesh position={[0, 0.49, -0.27]} castShadow>
                <boxGeometry args={[0.55, 0.34, 0.09]} />
                <meshStandardMaterial color="#b68744" roughness={0.58} />
              </mesh>
            </group>
          )}
          {star === 'buffon' && (
            <group>
              {/* Gianluigi Buffon iconic Italian swept-back dark hair! */}
              <mesh position={[0, 0.69, -0.02]} rotation={[0.12, 0, 0]} castShadow>
                <boxGeometry args={[0.58, 0.16, 0.58]} />
                <meshStandardMaterial color="#241a16" roughness={0.48} />
              </mesh>
              <mesh position={[0, 0.46, -0.29]} castShadow>
                <boxGeometry args={[0.58, 0.42, 0.11]} />
                <meshStandardMaterial color="#241a16" roughness={0.5} />
              </mesh>
              <mesh position={[-0.28, 0.52, -0.05]} castShadow>
                <boxGeometry args={[0.075, 0.28, 0.42]} />
                <meshStandardMaterial color="#241a16" roughness={0.52} />
              </mesh>
              <mesh position={[0.28, 0.52, -0.05]} castShadow>
                <boxGeometry args={[0.075, 0.28, 0.42]} />
                <meshStandardMaterial color="#241a16" roughness={0.52} />
              </mesh>
            </group>
          )}
        </group>

        {/* LEFT ARM (x = +0.44 — Full Long Sleeve + Sculpted GK Gloves for Neuer/Buffon!) */}
        <group position={[0.44, 0.78, 0]} rotation={[lArmPitch, 0, lArmRoll]}>
          <mesh position={[0, -0.19, 0]} geometry={ATHLETIC_GEOS.upperArm} castShadow>
            <meshStandardMaterial color={cfg.sleeve} roughness={0.5} />
          </mesh>
          <group position={[0, -0.39, 0]} rotation={[lElbowPitch, 0, 0]}>
            <mesh position={[0, -0.18, 0]} geometry={ATHLETIC_GEOS.foreArm} castShadow>
              <meshStandardMaterial color={isGk ? cfg.sleeve : cfg.skin} roughness={0.5} />
            </mesh>
            {isGk ? (
              <group position={[0, -0.4, 0.02]}>
                <mesh position={[0, 0.08, 0]} geometry={ATHLETIC_GEOS.gkCuff}>
                  <meshStandardMaterial color="#09090b" roughness={0.45} />
                </mesh>
                <mesh geometry={ATHLETIC_GEOS.gkGlove} castShadow>
                  <meshStandardMaterial color={cfg.gkGloveColor} roughness={0.35} />
                </mesh>
                <mesh position={[0, -0.02, 0.068]}>
                  <planeGeometry args={[0.17, 0.19]} />
                  <meshBasicMaterial color={cfg.gkPalmColor} />
                </mesh>
              </group>
            ) : (
              <mesh position={[0, -0.38, 0]} geometry={ATHLETIC_GEOS.handSphere} castShadow>
                <meshStandardMaterial color={cfg.skin} roughness={0.5} />
              </mesh>
            )}
          </group>
        </group>

        {/* RIGHT ARM (x = -0.44) */}
        <group position={[-0.44, 0.78, 0]} rotation={[rArmPitch, 0, rArmRoll]}>
          <mesh position={[0, -0.19, 0]} geometry={ATHLETIC_GEOS.upperArm} castShadow>
            <meshStandardMaterial color={cfg.sleeve} roughness={0.5} />
          </mesh>
          <group position={[0, -0.39, 0]} rotation={[rElbowPitch, 0, 0]}>
            <mesh position={[0, -0.18, 0]} geometry={ATHLETIC_GEOS.foreArm} castShadow>
              <meshStandardMaterial color={isGk ? cfg.sleeve : cfg.skin} roughness={0.5} />
            </mesh>
            {isGk ? (
              <group position={[0, -0.4, 0.02]}>
                <mesh position={[0, 0.08, 0]} geometry={ATHLETIC_GEOS.gkCuff}>
                  <meshStandardMaterial color="#09090b" roughness={0.45} />
                </mesh>
                <mesh geometry={ATHLETIC_GEOS.gkGlove} castShadow>
                  <meshStandardMaterial color={cfg.gkGloveColor} roughness={0.35} />
                </mesh>
                <mesh position={[0, -0.02, 0.068]}>
                  <planeGeometry args={[0.17, 0.19]} />
                  <meshBasicMaterial color={cfg.gkPalmColor} />
                </mesh>
              </group>
            ) : (
              <mesh position={[0, -0.38, 0]} geometry={ATHLETIC_GEOS.handSphere} castShadow>
                <meshStandardMaterial color={cfg.skin} roughness={0.5} />
              </mesh>
            )}
          </group>
        </group>
      </group>

      {/* GROUND-LEVEL NEON PHONK ENERGY RINGS (Cleanly frames player feet, NEVER cuts across face!) */}
      {auraStrength > 0.05 && (
        <group position={[0, 0.08, 0]}>
          <mesh geometry={ATHLETIC_GEOS.auraInner} rotation={[Math.PI / 2, 0, time * 2.4]}>
            <meshBasicMaterial
              color={cfg.aura}
              transparent
              opacity={clamp(auraStrength * 0.7, 0, 0.8)}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 0.06, 0]} geometry={ATHLETIC_GEOS.auraOuter} rotation={[Math.PI / 2, 0, -time * 3.1]}>
            <meshBasicMaterial
              color={cfg.aura}
              transparent
              opacity={clamp(auraStrength * 0.4, 0, 0.5)}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/*  5. NIKE "WINNER STAYS" FLOODLIT RAIN-MISTED NIGHT STADIUM (V2 UPGRADE!)   */
/* -------------------------------------------------------------------------- */

function getNikePitchTex(): THREE.CanvasTexture {
  const key = 'nike_v2_pitch_turf';
  const c0 = texCache.get(key);
  if (c0) return c0;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  const stripes = 14;
  const sh = 1024 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#114a27' : '#166033';
    ctx.fillRect(0, i * sh, 1024, sh + 1);
  }
  // Fine wet grass blade grain for extra cinematic texture!
  for (let i = 0; i < 4500; i++) {
    const x = ((i * 197) % 1024);
    const y = ((i * 353) % 1024);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(5, 35, 16, 0.18)' : 'rgba(134, 239, 172, 0.09)';
    ctx.fillRect(x, y, 2, 6);
  }
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.92)';
  ctx.lineWidth = 9;
  ctx.strokeRect(56, 70, 912, 890);
  ctx.strokeRect(216, 70, 592, 340);
  ctx.strokeRect(346, 70, 332, 130);
  ctx.beginPath();
  ctx.arc(512, 340, 140, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(56, 720);
  ctx.lineTo(968, 720);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(512, 720, 125, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(512, 310, 10, 0, Math.PI * 2);
  ctx.arc(512, 720, 10, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  texCache.set(key, tex);
  return tex;
}

function getNikeLedTex(text: string, accent: string): THREE.CanvasTexture {
  const key = `nike_v2_led_${text}_${accent}`;
  const c0 = texCache.get(key);
  if (c0) return c0;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, 1024, 128);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 1024, 12);
  ctx.fillRect(0, 116, 1024, 12);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 52px "Arial Black", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 512, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

function getNightCrowdTex(): THREE.CanvasTexture {
  const key = 'nike_v2_night_crowd';
  const c0 = texCache.get(key);
  if (c0) return c0;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#040712';
  ctx.fillRect(0, 0, 512, 256);
  const cols = ['#334155', '#475569', '#dc2626', '#38bdf8', '#facc15', '#e2e8f0'];
  for (let row = 0; row < 15; row++) {
    const ry = 10 + row * 16.5;
    for (let col = 0; col < 44; col++) {
      const rx = 5 + col * 11.6 + (row % 2) * 5;
      const isFlash = (row * 17 + col * 29) % 31 === 0;
      ctx.fillStyle = isFlash ? '#fef9c3' : cols[(row * 13 + col * 7) % cols.length];
      ctx.beginPath();
      ctx.arc(rx, ry, isFlash ? 5.2 : 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

function getGoalNetTex(): THREE.CanvasTexture {
  const key = 'nike_v2_goal_net';
  const c0 = texCache.get(key);
  if (c0) return c0;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.74)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 256; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 2);
  texCache.set(key, tex);
  return tex;
}

export const NikeNightStadium3D: React.FC<{
  ledText: string;
  ledAccent: string;
  floodlightPower: number;
  bassPulse: number;
  netRipple?: number;
  time: number;
}> = ({ledText, ledAccent, floodlightPower, bassPulse, netRipple = 0, time}) => {
  const pitchTex = useMemo(() => getNikePitchTex(), []);
  const ledTex = useMemo(() => getNikeLedTex(ledText, ledAccent), [ledText, ledAccent]);
  const crowdTex = useMemo(() => getNightCrowdTex(), []);
  const netTex = useMemo(() => getGoalNetTex(), []);

  const goalZ = -11.5;
  const goalW = 6.4;
  const goalH = 2.7;
  const bulge = Math.sin(time * 28) * 0.3 * netRipple;

  return (
    <group>
      {/* Wet Floodlight-Sheen Championship Turf Pitch */}
      <mesh position={[0, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 28]} />
        <meshStandardMaterial map={pitchTex} roughness={0.62} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.02, -2.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[52, 56]} />
        <meshStandardMaterial color="#040712" roughness={0.9} />
      </mesh>

      {/* Championship Goal Frame + Rear Stanchions + Glowing Goal-Line LED + Rippling Net */}
      <group position={[0, 0, goalZ]}>
        <mesh position={[-goalW / 2, goalH / 2, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.085, goalH, 12]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.35} roughness={0.25} />
        </mesh>
        <mesh position={[goalW / 2, goalH / 2, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.085, goalH, 12]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.35} roughness={0.25} />
        </mesh>
        <mesh position={[0, goalH, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.085, 0.085, goalW + 0.16, 12]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.35} roughness={0.25} />
        </mesh>
        {/* Rear Goal Net Stanchions (World Cup / Champions League Structure!) */}
        {[-goalW / 2, goalW / 2].map((sx, si) => (
          <group key={si}>
            <mesh position={[sx, goalH / 2, -1.7]}>
              <cylinderGeometry args={[0.045, 0.045, goalH, 8]} />
              <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[sx, goalH, -0.85]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 1.7, 8]} />
              <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
            </mesh>
          </group>
        ))}
        {/* Glowing Neon Goal-Line Strip */}
        <mesh position={[0, 0.025, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[goalW, 0.14]} />
          <meshBasicMaterial color={netRipple > 0.05 ? ledAccent : '#ffffff'} />
        </mesh>
        {/* Dynamic Rippling Diamond Mesh Net */}
        <mesh position={[0, goalH / 2, -1.65 - bulge]}>
          <planeGeometry args={[goalW, goalH]} />
          <meshBasicMaterial map={netTex} transparent side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position={[-goalW / 2, goalH / 2, -0.82]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.65, goalH]} />
          <meshBasicMaterial map={netTex} transparent side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position={[goalW / 2, goalH / 2, -0.82]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.65, goalH]} />
          <meshBasicMaterial map={netTex} transparent side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position={[0, goalH, -0.82]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[goalW, 1.65]} />
          <meshBasicMaterial map={netTex} transparent side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>

      {/* Fluttering Stadium Corner Flags! */}
      {[-10.4, 10.4].map((cx, ci) => (
        <group key={ci} position={[cx, 0, -11.5]}>
          <mesh position={[0, 0.72, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 1.44, 8]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0.22, 1.25, 0]} rotation={[0, Math.sin(time * 9 + ci) * 0.35, 0]}>
            <planeGeometry args={[0.42, 0.28]} />
            <meshBasicMaterial color={ci === 0 ? '#ef4444' : '#38bdf8'} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Live Glowing LED Perimeter Boards */}
      <mesh position={[0, 0.65, -14.6]}>
        <boxGeometry args={[22, 1.25, 0.25]} />
        <meshBasicMaterial map={ledTex} />
      </mesh>
      <mesh position={[-11.8, 0.65, -3.5]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[22, 1.25, 0.25]} />
        <meshBasicMaterial map={ledTex} />
      </mesh>
      <mesh position={[11.8, 0.65, -3.5]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[22, 1.25, 0.25]} />
        <meshBasicMaterial map={ledTex} />
      </mesh>

      {/* Packed 80,000-Seat Night Stadium Stands (360° North & South Ends so reverse angles NEVER see black void!) */}
      <group position={[0, 0, -17.8]}>
        <mesh position={[0, 3.6, 0]} rotation={[-0.28, 0, 0]}>
          <boxGeometry args={[34, 6.2, 1.8]} />
          <meshStandardMaterial map={crowdTex} roughness={0.85} />
        </mesh>
        <mesh position={[0, 8.6, -2.2]} rotation={[-0.32, 0, 0]}>
          <boxGeometry args={[38, 5.8, 1.8]} />
          <meshStandardMaterial map={crowdTex} roughness={0.85} />
        </mesh>
        <mesh position={[0, 11.4, -2.0]}>
          <boxGeometry args={[36, 0.42, 1.2]} />
          <meshBasicMaterial color={ledAccent} />
        </mesh>
      </group>
      {/* South-End Matching Stadium Stands & Glowing LED Board (at z = +16.5 facing -Z!) */}
      <group position={[0, 0, 15.2]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 0.65, -2.4]}>
          <boxGeometry args={[24, 1.25, 0.25]} />
          <meshBasicMaterial map={ledTex} />
        </mesh>
        <mesh position={[0, 3.6, -5.2]} rotation={[-0.28, 0, 0]}>
          <boxGeometry args={[34, 6.2, 1.8]} />
          <meshStandardMaterial map={crowdTex} roughness={0.85} />
        </mesh>
        <mesh position={[0, 8.6, -7.4]} rotation={[-0.32, 0, 0]}>
          <boxGeometry args={[38, 5.8, 1.8]} />
          <meshStandardMaterial map={crowdTex} roughness={0.85} />
        </mesh>
        <mesh position={[0, 11.4, -7.2]}>
          <boxGeometry args={[36, 0.42, 1.2]} />
          <meshBasicMaterial color={ledAccent} />
        </mesh>
      </group>

      {/* Towering Nike Floodlight Pylons + Volumetric Mist Beams */}
      {[-9.5, 9.5].map((fx, fi) => (
        <group key={fi} position={[fx, 0, -15.5]}>
          <mesh position={[0, 7.2, 0]}>
            <cylinderGeometry args={[0.22, 0.34, 14.4, 10]} />
            <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.3} />
          </mesh>
          <mesh position={[0, 14.2, 0.35]} rotation={[0.45, 0, 0]}>
            <boxGeometry args={[2.8, 1.2, 0.28]} />
            <meshBasicMaterial color={floodlightPower > 0.1 ? '#fef9c3' : '#334155'} />
          </mesh>
          {floodlightPower > 0.05 && (
            <mesh
              position={[fx > 0 ? -3.4 : 3.4, 7.2, 5.6]}
              rotation={[0.46, 0, fx > 0 ? -0.32 : 0.32]}
            >
              <coneGeometry args={[3.8, 16.5, 18, 1, true]} />
              <meshBasicMaterial
                color={fi === 0 ? '#e0f2fe' : '#fef3c7'}
                transparent
                opacity={(0.055 + bassPulse * 0.05) * floodlightPower}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>
      ))}

      {/* Nike Commercial Rain-Mist Streaks Shimmering Through Floodlights! */}
      {floodlightPower > 0.3 && (
        <group>
          {RAIN_SEEDS.map((r, ri) => {
            const ry = 8.5 - (((time * r.speed + r.offset) % 1) * 9.0);
            return (
              <mesh
                key={ri}
                geometry={FX_RAIN_GEO}
                position={[r.x, ry, r.z]}
                rotation={[0, 0, -0.09]}
              >
                <meshBasicMaterial
                  color="#bae6fd"
                  transparent
                  opacity={0.14 + bassPulse * 0.08}
                  depthWrite={false}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/*  6. GLOWING MATCH BALL, COMET TRAIL, CLASH SHOCKWAVE & GLOVE/TURF SPARKS   */
/* -------------------------------------------------------------------------- */

function getFootballTex(): THREE.CanvasTexture {
  const key = 'nike_v2_match_ball';
  const c0 = texCache.get(key);
  if (c0) return c0;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#0f172a';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(44 + i * 86, 68 + (i % 2) * 116, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.quadraticCurveTo(128, 32, 256, 128);
  ctx.quadraticCurveTo(384, 224, 512, 128);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

export const GlowingMatchBall3D: React.FC<{
  position: [number, number, number];
  trailPoints?: Array<[number, number, number]>;
  trailColor?: string;
  spinTime: number;
  glowIntensity?: number;
}> = ({position, trailPoints = [], trailColor = '#facc15', spinTime, glowIntensity = 0.6}) => {
  const ballTex = useMemo(() => getFootballTex(), []);
  return (
    <group>
      <group position={position} rotation={[spinTime * 14, spinTime * 9, spinTime * 6]}>
        <mesh castShadow>
          <sphereGeometry args={[0.21, 18, 18]} />
          <meshStandardMaterial map={ballTex} roughness={0.26} metalness={0.14} />
        </mesh>
        {glowIntensity > 0.1 && (
          <mesh geometry={FX_UNIT_SPHERE} scale={0.26}>
            <meshBasicMaterial
              color={trailColor}
              transparent
              opacity={clamp(glowIntensity * 0.34, 0, 0.44)}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>
      {trailPoints.map((pt, idx) => {
        const frac = (idx + 1) / (trailPoints.length + 1);
        return (
          <mesh key={idx} position={pt} geometry={FX_UNIT_SPHERE} scale={0.185 * frac}>
            <meshBasicMaterial
              color={trailColor}
              transparent
              opacity={frac * 0.58 * glowIntensity}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export const LightningClashFX3D: React.FC<{
  position: [number, number, number];
  progress: number;
  colorA?: string;
  colorB?: string;
}> = ({position, progress, colorA = '#ef4444', colorB = '#38bdf8'}) => {
  if (progress < 0 || progress >= 1) return null;
  const p = clamp(progress, 0, 1);
  const ringS = 0.45 + p * 2.4;
  const op = clamp((1 - p * 0.82) * 0.74, 0, 0.78);

  return (
    <group position={position}>
      <mesh geometry={FX_RING_GEO} scale={[ringS, ringS, ringS]}>
        <meshBasicMaterial color={colorA} transparent opacity={op} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh geometry={FX_RING_GEO} scale={[ringS * 0.74, ringS * 0.74, ringS * 0.74]} position={[0, 0, 0.04]}>
        <meshBasicMaterial color={colorB} transparent opacity={op} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh geometry={FX_UNIT_SPHERE} scale={0.22 + Math.sin(p * Math.PI) * 0.24}>
        <meshBasicMaterial color="#ffffff" transparent opacity={op * 0.85} depthWrite={false} />
      </mesh>
      {FX_SHARD_IDS.map((i) => {
        const a = (i / FX_SHARD_IDS.length) * Math.PI * 2 + p * 0.9;
        const r = 0.35 + p * 1.35;
        return (
          <mesh key={i} geometry={FX_SHARD_GEO} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation={[0, 0, a]}>
            <meshBasicMaterial color={i % 2 === 0 ? colorA : colorB} transparent opacity={op} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

export const TurfSplashFX3D: React.FC<{
  position: [number, number, number];
  progress: number;
  color?: string;
}> = ({position, progress, color = '#4ade80'}) => {
  if (progress < 0 || progress >= 1) return null;
  const p = clamp(progress, 0, 1);
  const op = clamp(1 - p, 0, 1);

  return (
    <group position={position}>
      {FX_SPLASH_IDS.map((i) => {
        const a = (i / FX_SPLASH_IDS.length) * Math.PI * 2;
        const rad = 0.15 + p * (0.85 + (i % 3) * 0.32);
        const h = Math.sin(p * Math.PI) * (0.45 + (i % 4) * 0.18);
        return (
          <mesh
            key={i}
            geometry={FX_SPLASH_GEO}
            position={[Math.cos(a) * rad, h, Math.sin(a) * rad]}
            rotation={[p * 6 + i, p * 4, i]}
            scale={1 - p * 0.5}
          >
            <meshBasicMaterial color={i % 2 === 0 ? color : '#fef08a'} transparent opacity={op} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};
