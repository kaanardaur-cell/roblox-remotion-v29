import React, {useEffect, useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type SuperLigFaceStyle =
  | 'ridvan_dilmen'
  | 'erman_toroglu'
  | 'yilmaz_vural'
  | 'jose_mourinho'
  | 'fatih_terim'
  | 'street_dribbler'
  | 'leaf_diver';

export interface SuperLigFaceParams {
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
  mouthWidth: number; // -1..+1
  angerBlush?: number; // 0..1 (reddening cheeks + forehead vein for Yılmaz Vural!)
  sweatDrop?: number; // 0..1
}

interface FaceHandle {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
}

const staticTexCache = new Map<string, THREE.CanvasTexture>();

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

/* -------------------------------------------------------------------------- */
/*  1. PROCEDURAL 512PX OUTFIT, LAPTOP SCREEN & TV TEXTURES                   */
/* -------------------------------------------------------------------------- */

function getBlazerTexture(
  key: string,
  jacketColor: string,
  shirtColor: string,
  tieColor: string | null,
  badgeText: string,
  badgeAccent: string,
): THREE.CanvasTexture {
  const cached = staticTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = jacketColor;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tailored fabric shading
  const grad = ctx.createRadialGradient(256, 220, 40, 256, 256, 330);
  grad.addColorStop(0, 'rgba(255,255,255,0.08)');
  grad.addColorStop(1, 'rgba(0,0,0,0.30)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Inner shirt V-opening
  ctx.fillStyle = shirtColor;
  ctx.beginPath();
  ctx.moveTo(166, 0);
  ctx.lineTo(256, 210);
  ctx.lineTo(346, 0);
  ctx.closePath();
  ctx.fill();

  // Optional necktie
  if (tieColor) {
    ctx.fillStyle = tieColor;
    ctx.beginPath();
    ctx.moveTo(238, 12);
    ctx.lineTo(274, 12);
    ctx.lineTo(266, 54);
    ctx.lineTo(282, 188);
    ctx.lineTo(256, 216);
    ctx.lineTo(230, 188);
    ctx.lineTo(246, 54);
    ctx.closePath();
    ctx.fill();
  }

  // Suit lapels
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(148, 0);
  ctx.lineTo(256, 224);
  ctx.lineTo(364, 0);
  ctx.stroke();

  // Suit buttons
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(256, 272, 10, 0, Math.PI * 2);
  ctx.arc(256, 342, 10, 0, Math.PI * 2);
  ctx.fill();

  // Crisp broadcast nameplate ribbon so every Turkish football icon reads instantly!
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fillRect(92, 384, 328, 62);
  ctx.strokeStyle = badgeAccent;
  ctx.lineWidth = 5;
  ctx.strokeRect(92, 384, 328, 62);
  ctx.fillStyle = badgeAccent;
  ctx.font = '900 38px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, 256, 417);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  staticTexCache.set(key, tex);
  return tex;
}

function getMourinhoParkaTexture(): THREE.CanvasTexture {
  const key = 'sl_mourinho_parka';
  const cached = staticTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Sleek dark navy-black coach technical jacket
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 512);
  // Subtle quilted seams
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 4;
  for (let y = 90; y < 480; y += 78) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  // Center metallic zipper
  ctx.fillStyle = '#475569';
  ctx.fillRect(250, 0, 12, 512);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(246, 56, 20, 26);

  // Small yellow-navy club crest on left chest
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(364, 128, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Crisp gold MOURINHO label
  ctx.fillStyle = '#020617';
  ctx.fillRect(86, 366, 340, 64);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 5;
  ctx.strokeRect(86, 366, 340, 64);
  ctx.fillStyle = '#facc15';
  ctx.font = '900 38px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MOURINHO', 256, 400);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  staticTexCache.set(key, tex);
  return tex;
}

function getJerseyTexture(
  key: string,
  primary: string,
  stripe: string,
  num: string,
): THREE.CanvasTexture {
  const cached = staticTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const count = 6;
  const sw = 512 / count;
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = i % 2 === 0 ? primary : stripe;
    ctx.fillRect(i * sw, 0, sw + 1, 512);
  }
  ctx.font = '900 148px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#0f172a';
  ctx.strokeText(num, 256, 280);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(num, 256, 280);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  staticTexCache.set(key, tex);
  return tex;
}

function getMourinhoLaptopScreenTexture(): THREE.CanvasTexture {
  const key = 'sl_mourinho_var_laptop';
  const cached = staticTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;

  // Bright broadcast football pitch grass
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, 0, 512, 320);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#16a34a' : '#15803d';
    ctx.fillRect(i * 64, 0, 64, 320);
  }
  // White penalty box line
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(40, 50, 432, 220);

  // Iconic RED & BLUE VAR OFFSIDE LINES!
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(298, 20);
  ctx.lineTo(298, 300);
  ctx.stroke();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.moveTo(268, 20);
  ctx.lineTo(268, 300);
  ctx.stroke();
  ctx.setLineDash([]);

  // Two stick-figure players near the VAR line
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(266, 148, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(304, 152, 16, 0, Math.PI * 2);
  ctx.fill();

  // Broadcast VAR banner
  ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
  ctx.fillRect(0, 0, 512, 54);
  ctx.fillStyle = '#facc15';
  ctx.font = '900 28px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VAR CHECK • BIG TROUBLE', 256, 28);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  staticTexCache.set(key, tex);
  return tex;
}

/* -------------------------------------------------------------------------- */
/*  2. 1024x1024 REALISTIC ANIMATED PORTRAIT RENDERER                         */
/* -------------------------------------------------------------------------- */

function drawSuperLigPortraitFace(
  ctx: CanvasRenderingContext2D,
  style: SuperLigFaceStyle,
  f: SuperLigFaceParams,
): void {
  ctx.save();
  ctx.clearRect(0, 0, 1024, 1024);
  ctx.scale(2, 2);

  const eyeYPos = 212;
  const leftEyeX = 170;
  const rightEyeX = 342;
  const lookDx = clamp(f.eyeX, -1, 1) * 16;
  const lookDy = clamp(f.eyeY, -1, 1) * -10;
  const smilePos = clamp(f.smile, 0, 1);
  const smileNeg = clamp(-f.smile, 0, 1);
  const squint = clamp(f.squint, 0, 1);
  const eyeWide = clamp(f.eyeWide, 0, 1);
  const blink = clamp(f.blink, 0, 1);
  const open = clamp(f.mouthOpen, 0, 1);
  const blushAmt = clamp(f.angerBlush ?? 0, 0, 1);
  const sweatAmt = clamp(f.sweatDrop ?? 0, 0, 1);

  // --- 1. Eye socket shading & cheek volume ---
  for (const cx of [leftEyeX, rightEyeX]) {
    const sock = ctx.createRadialGradient(cx, eyeYPos + 5, 16, cx, eyeYPos + 7, 64);
    sock.addColorStop(
      0,
      style === 'fatih_terim' || style === 'jose_mourinho'
        ? 'rgba(98, 54, 38, 0.34)'
        : 'rgba(116, 66, 46, 0.24)',
    );
    sock.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sock;
    ctx.beginPath();
    ctx.ellipse(cx, eyeYPos + 7, 64, 46, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Anger redness for Yılmaz Vural meltdown!
  if (blushAmt > 0.05) {
    for (const cx of [126, 386]) {
      const rGrad = ctx.createRadialGradient(cx, 286, 12, cx, 286, 86);
      rGrad.addColorStop(0, `rgba(220, 38, 38, ${0.52 * blushAmt})`);
      rGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = rGrad;
      ctx.beginPath();
      ctx.ellipse(cx, 286, 84, 58, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Forehead rage flush + anime-style subtle stress vein
    const fRed = ctx.createRadialGradient(256, 118, 20, 256, 118, 130);
    fRed.addColorStop(0, `rgba(220, 38, 38, ${0.38 * blushAmt})`);
    fRed.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = fRed;
    ctx.beginPath();
    ctx.ellipse(256, 118, 130, 62, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Forehead expression creases
  if (
    style === 'fatih_terim' ||
    style === 'jose_mourinho' ||
    style === 'yilmaz_vural' ||
    style === 'erman_toroglu'
  ) {
    ctx.strokeStyle = 'rgba(104, 56, 38, 0.36)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      const yy = 104 + k * 15;
      ctx.beginPath();
      ctx.moveTo(186 + k * 10, yy);
      ctx.quadraticCurveTo(256, yy - 7, 326 - k * 10, yy);
      ctx.stroke();
    }
  }

  // Authoritative nasolabial lines for older legends
  if (style === 'fatih_terim' || style === 'ridvan_dilmen' || style === 'yilmaz_vural') {
    ctx.strokeStyle = 'rgba(98, 52, 34, 0.36)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(190, 296);
    ctx.quadraticCurveTo(164, 352, 168, 398);
    ctx.moveTo(322, 296);
    ctx.quadraticCurveTo(348, 352, 344, 398);
    ctx.stroke();
  }

  // --- 2. Signature Facial Hair (Erman Mustache & Mourinho Stubble!) ---
  if (style === 'erman_toroglu') {
    // ICONIC THICK BUSHY WHITE-GRAY ERMAN TOROĞLU MUSTACHE!
    ctx.save();
    const mGrad = ctx.createLinearGradient(156, 308, 356, 356);
    mGrad.addColorStop(0, '#cbd5e1');
    mGrad.addColorStop(0.5, '#f1f5f9');
    mGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.moveTo(160, 348);
    ctx.quadraticCurveTo(188, 306, 256, 314);
    ctx.quadraticCurveTo(324, 306, 352, 348);
    ctx.quadraticCurveTo(318, 358, 256, 346);
    ctx.quadraticCurveTo(194, 358, 160, 348);
    ctx.closePath();
    ctx.fill();

    // Bristle hair strokes on Erman's mustache
    ctx.lineCap = 'round';
    for (let i = 0; i < 48; i++) {
      const u = i / 47;
      const mx = 166 + u * 180;
      const my = 326 + Math.abs(u - 0.5) * 18;
      ctx.strokeStyle = i % 3 === 0 ? '#64748b' : '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(mx, my - 6);
      ctx.lineTo(mx + (u < 0.5 ? -4 : 4), my + 12);
      ctx.stroke();
    }
    ctx.restore();
  } else if (style === 'jose_mourinho') {
    // Signature Mourinho refined salt-and-pepper designer stubble!
    const sGrad = ctx.createRadialGradient(256, 412, 34, 256, 404, 154);
    sGrad.addColorStop(0, 'rgba(71, 85, 105, 0.42)');
    sGrad.addColorStop(0.65, 'rgba(71, 85, 105, 0.22)');
    sGrad.addColorStop(1, 'rgba(71, 85, 105, 0)');
    ctx.fillStyle = sGrad;
    ctx.beginPath();
    ctx.ellipse(256, 406, 152, 86, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 190; i++) {
      const ang = ((i * 137.5) % 360) * (Math.PI / 180);
      const rad = Math.sqrt(((i * 53) % 100) / 100);
      const gx = 256 + Math.cos(ang) * rad * 132;
      const gy = 408 + Math.sin(ang) * rad * 64;
      if (gy < 352 && Math.abs(gx - 256) < 60) continue;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(203, 213, 225, 0.62)' : 'rgba(51, 65, 85, 0.56)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + 5);
      ctx.stroke();
    }
  } else if (style === 'yilmaz_vural') {
    // Classic clean-shaven / slight gray shadow + neat short mustache accent
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(202, 330);
    ctx.quadraticCurveTo(256, 318, 310, 330);
    ctx.stroke();
  }

  // Glabella furrow ("11")
  if (f.browFurrow > 0.08) {
    ctx.strokeStyle = `rgba(94, 48, 34, ${0.56 * f.browFurrow})`;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(243, 146);
    ctx.lineTo(246, 184);
    ctx.moveTo(269, 146);
    ctx.lineTo(266, 184);
    ctx.stroke();
  }

  // --- 3. Nose Shadow & Nostrils ---
  const underNose = ctx.createRadialGradient(256, 294, 4, 256, 294, 34);
  underNose.addColorStop(0, 'rgba(104, 58, 38, 0.36)');
  underNose.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = underNose;
  ctx.beginPath();
  ctx.ellipse(256, 294, 34, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(72, 34, 24, 0.62)';
  ctx.beginPath();
  ctx.ellipse(242, 290, 6.2, 3.4, -0.22, 0, Math.PI * 2);
  ctx.ellipse(270, 290, 6.2, 3.4, 0.22, 0, Math.PI * 2);
  ctx.fill();

  // --- 4. Expressive Eyes ---
  const drawEye = (cx: number, isRight: boolean) => {
    const dir = isRight ? 1 : -1;
    const eyeW = 37 + eyeWide * 4;
    const baseH = 26 + eyeWide * 12;

    const upperClose = clamp(blink + squint * 0.36 - eyeWide * 0.22, 0, 1);
    const lowerRise = clamp(squint * 0.54 + smilePos * 0.22 - eyeWide * 0.18, 0, 0.85);
    const openFrac = clamp(1 - upperClose - lowerRise * 0.5, 0, 1);

    const foldY = lerp(eyeYPos - baseH - 12, eyeYPos - 2, upperClose * 0.65);
    ctx.strokeStyle = 'rgba(102, 56, 40, 0.46)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - eyeW - 2, eyeYPos - 2 + upperClose * 6);
    ctx.quadraticCurveTo(cx, foldY, cx + eyeW + 2, eyeYPos - 1 + upperClose * 6);
    ctx.stroke();

    if (openFrac < 0.14) {
      const arch = squint * 18 + smilePos * 10;
      ctx.strokeStyle = '#181210';
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(cx - eyeW + 4, eyeYPos + 6);
      ctx.quadraticCurveTo(cx, eyeYPos + 6 - arch, cx + eyeW - 4, eyeYPos + 6);
      ctx.stroke();
      return;
    }

    const topY = lerp(eyeYPos - baseH, eyeYPos + 6, upperClose);
    const botY = lerp(eyeYPos + baseH * 0.9, eyeYPos - 2, lowerRise);
    const innerX = cx - dir * eyeW;
    const outerX = cx + dir * eyeW;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(innerX, eyeYPos + 3);
    ctx.quadraticCurveTo(cx, topY - 8, outerX, eyeYPos - 1);
    ctx.quadraticCurveTo(cx, botY + 8, innerX, eyeYPos + 3);
    ctx.closePath();
    ctx.clip();

    const sclGrad = ctx.createRadialGradient(cx, eyeYPos + 2, 6, cx, eyeYPos + 2, eyeW + 10);
    sclGrad.addColorStop(0, '#ffffff');
    sclGrad.addColorStop(0.75, '#f1f5f9');
    sclGrad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = sclGrad;
    ctx.fillRect(cx - eyeW - 6, eyeYPos - baseH - 12, eyeW * 2 + 12, baseH * 2 + 24);

    const irisX = cx + lookDx;
    const irisY = eyeYPos + 1 + lookDy;
    const irisCol =
      style === 'jose_mourinho'
        ? '#475569' // Piercing Mourinho slate-hazel eyes!
        : style === 'fatih_terim'
          ? '#5b4632'
          : '#3d281a';
    ctx.fillStyle = irisCol;
    ctx.beginPath();
    ctx.arc(irisX, irisY, 17.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(irisX, irisY, 8.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.beginPath();
    ctx.arc(irisX - 5.5, irisY - 5.5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(irisX + 5.5, irisY + 4.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#140f0c';
    ctx.lineWidth = 6.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(innerX, eyeYPos + 3);
    ctx.quadraticCurveTo(cx, topY - 8, outerX, eyeYPos - 1);
    ctx.stroke();
  };
  drawEye(leftEyeX, false);
  drawEye(rightEyeX, true);

  // --- 5. Character Eyebrows ---
  const browCol =
    style === 'fatih_terim' || style === 'jose_mourinho' || style === 'ridvan_dilmen'
      ? '#64748b'
      : style === 'erman_toroglu'
        ? '#334155'
        : '#1e1612';
  const drawBrow = (cx: number, isRight: boolean, lift: number) => {
    const dir = isRight ? 1 : -1;
    const baseLift = -lift * 16;
    const furrowDrop = f.browFurrow * 16;
    const innerX = cx - dir * 36;
    const outerX = cx + dir * 42;
    const innerY = 160 + baseLift + furrowDrop;
    const midY = 148 + baseLift - Math.abs(lift) * 4;
    const outerY = 160 + baseLift - furrowDrop * 0.25;

    ctx.strokeStyle = browCol;
    ctx.lineWidth = style === 'erman_toroglu' || style === 'fatih_terim' ? 15 : 12.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(innerX, innerY);
    ctx.quadraticCurveTo(cx, midY, outerX, outerY);
    ctx.stroke();
  };
  drawBrow(leftEyeX, false, f.browL);
  drawBrow(rightEyeX, true, f.browR);

  // --- 6. Lip-Synced Mouth ---
  const mouthY = 372;
  const halfW = 52 + f.mouthWidth * 18 + smilePos * 12;
  const cornerDy = -smilePos * 20 + smileNeg * 18;
  const openH = open * 38;

  if (open > 0.06) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(256 - halfW, mouthY + cornerDy);
    ctx.quadraticCurveTo(256, mouthY - 8 - openH * 0.28, 256 + halfW, mouthY + cornerDy);
    ctx.quadraticCurveTo(256, mouthY + 12 + openH * 1.15, 256 - halfW, mouthY + cornerDy);
    ctx.closePath();
    ctx.fillStyle = '#381016';
    ctx.fill();
    ctx.clip();

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(256 - halfW * 0.78, mouthY - 10, halfW * 1.56, 16);
    ctx.fillStyle = '#be4b5a';
    ctx.beginPath();
    ctx.ellipse(256, mouthY + openH * 0.85 + 10, halfW * 0.56, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#7f3c36';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(256 - halfW, mouthY + cornerDy);
    ctx.quadraticCurveTo(256, mouthY - 8 - openH * 0.28, 256 + halfW, mouthY + cornerDy);
    ctx.quadraticCurveTo(256, mouthY + 12 + openH * 1.15, 256 - halfW, mouthY + cornerDy);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#6e322c';
    ctx.lineWidth = 6.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256 - halfW, mouthY + cornerDy);
    ctx.quadraticCurveTo(256, mouthY + (smilePos > 0.2 ? 8 : -2), 256 + halfW, mouthY + cornerDy);
    ctx.stroke();
  }

  // Optional glistening panic/rage sweat drop on temple
  if (sweatAmt > 0.1) {
    ctx.save();
    ctx.globalAlpha = sweatAmt;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(418, 122);
    ctx.quadraticCurveTo(436, 152, 418, 168);
    ctx.quadraticCurveTo(400, 152, 418, 122);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(414, 148, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/*  3. 3D CELEBRITY CHARACTER COMPONENT (`SuperLigCharacter3D`)               */
/* -------------------------------------------------------------------------- */

export interface SuperLigCharacterProps {
  style: SuperLigFaceStyle;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  face: SuperLigFaceParams;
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
  lLegPitch?: number;
  rLegPitch?: number;
  seated?: boolean;
  rightHandNode?: React.ReactNode;
  leftHandNode?: React.ReactNode;
}

const CHAR_CFG: Record<
  SuperLigFaceStyle,
  {
    skin: string;
    sleeve: string;
    forearmSameAsSleeve?: boolean;
    pants: string;
    shoes: string;
    hair: string;
    glasses?: 'bold' | 'thin';
    recedingHair?: boolean;
    scarf?: boolean;
  }
> = {
  ridvan_dilmen: {
    skin: '#deb08e',
    sleeve: '#1e293b',
    forearmSameAsSleeve: true,
    pants: '#0f172a',
    shoes: '#111827',
    hair: '#94a3b8',
  },
  erman_toroglu: {
    skin: '#d9a482',
    sleeve: '#3f1d28', // Iconic burgundy-charcoal blazer
    forearmSameAsSleeve: true,
    pants: '#1e293b',
    shoes: '#111827',
    hair: '#cbd5e1',
    glasses: 'bold',
  },
  yilmaz_vural: {
    skin: '#e0ad8c',
    sleeve: '#1f2937',
    forearmSameAsSleeve: true,
    pants: '#111827',
    shoes: '#09090b',
    hair: '#94a3b8',
    glasses: 'thin',
    recedingHair: true,
  },
  jose_mourinho: {
    skin: '#d8a382',
    sleeve: '#0f172a',
    forearmSameAsSleeve: true,
    pants: '#0f172a',
    shoes: '#1e293b',
    hair: '#9ca3af',
  },
  fatih_terim: {
    skin: '#d9a480',
    sleeve: '#1e293b',
    forearmSameAsSleeve: true,
    pants: '#0f172a',
    shoes: '#18181b',
    hair: '#cbd5e1',
    scarf: true,
  },
  street_dribbler: {
    skin: '#e0ae8a',
    sleeve: '#facc15',
    pants: '#15803d',
    shoes: '#f8fafc',
    hair: '#261b15',
  },
  leaf_diver: {
    skin: '#e2b290',
    sleeve: '#dc2626',
    pants: '#f8fafc',
    shoes: '#111827',
    hair: '#292524',
  },
};

const SHARED_CHAR_GEOS = {
  head: new RoundedBoxGeometry(0.68, 0.72, 0.66, 5, 0.16),
  torso: new RoundedBoxGeometry(0.86, 0.94, 0.46, 4, 0.1),
  upperArm: new RoundedBoxGeometry(0.28, 0.48, 0.28, 3, 0.08),
  foreArm: new RoundedBoxGeometry(0.25, 0.44, 0.25, 3, 0.07),
  leg: new RoundedBoxGeometry(0.32, 0.88, 0.34, 3, 0.08),
  thigh: new RoundedBoxGeometry(0.32, 0.46, 0.34, 3, 0.08),
  shin: new RoundedBoxGeometry(0.30, 0.48, 0.32, 3, 0.08),
  shoe: new RoundedBoxGeometry(0.34, 0.16, 0.46, 3, 0.05),
};

export const SuperLigCharacter3D: React.FC<SuperLigCharacterProps> = ({
  style,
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
  lLegPitch = 0,
  rLegPitch = 0,
  seated = false,
  rightHandNode,
  leftHandNode,
}) => {
  const cfg = CHAR_CFG[style];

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
    drawSuperLigPortraitFace(faceHandle.ctx, style, face);
    faceHandle.texture.needsUpdate = true;
  }, [
    faceHandle,
    style,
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
    face.mouthWidth,
    face.angerBlush,
    face.sweatDrop,
  ]);

  const torsoTex = useMemo(() => {
    switch (style) {
      case 'ridvan_dilmen':
        return getBlazerTexture('sl_ridvan_suit', '#1e293b', '#f8fafc', '#0ea5e9', 'RIDVAN', '#38bdf8');
      case 'erman_toroglu':
        return getBlazerTexture('sl_erman_suit', '#3f1d28', '#f8fafc', null, 'ERMAN HOCA', '#facc15');
      case 'yilmaz_vural':
        return getBlazerTexture('sl_yilmaz_suit', '#1f2937', '#f8fafc', '#dc2626', 'YILMAZ HOCA', '#f87171');
      case 'jose_mourinho':
        return getMourinhoParkaTexture();
      case 'fatih_terim':
        return getBlazerTexture('sl_terim_suit', '#1e293b', '#f8fafc', '#b91c1c', 'İMPARATOR', '#fde047');
      case 'street_dribbler':
        return getJerseyTexture('sl_dribbler_j', '#facc15', '#16a34a', '10');
      case 'leaf_diver':
        return getJerseyTexture('sl_diver_j', '#dc2626', '#f8fafc', '9');
    }
  }, [style]);

  const geos = SHARED_CHAR_GEOS;
  // Seated hip rests cleanly atop sofa cushion (y = 0.65); thigh projects forward & shin bends down!
  const seatHipY = seated ? 0.68 : 0.94;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* LEGS */}
      {seated ? (
        <>
          {[-0.2, 0.2].map((lx, li) => (
            <group key={li} position={[lx, seatHipY, 0.05]} rotation={[-1.52, 0, 0]}>
              {/* Thigh resting cleanly on top of sofa cushion */}
              <mesh position={[0, -0.22, 0]} geometry={geos.thigh} castShadow receiveShadow>
                <meshStandardMaterial color={cfg.pants} roughness={0.65} />
              </mesh>
              {/* Bent knee + shin dropping down in front of sofa cushion! */}
              <group position={[0, -0.44, 0]} rotation={[1.45, 0, 0]}>
                <mesh position={[0, -0.22, 0]} geometry={geos.shin} castShadow receiveShadow>
                  <meshStandardMaterial color={cfg.pants} roughness={0.65} />
                </mesh>
                <mesh position={[0, -0.44, 0.06]} geometry={geos.shoe} castShadow receiveShadow>
                  <meshStandardMaterial color={cfg.shoes} roughness={0.45} />
                </mesh>
              </group>
            </group>
          ))}
        </>
      ) : (
        <>
          <group position={[-0.2, seatHipY, 0]} rotation={[lLegPitch, 0, 0]}>
            <mesh position={[0, -0.44, 0]} geometry={geos.leg} castShadow receiveShadow>
              <meshStandardMaterial color={cfg.pants} roughness={0.65} />
            </mesh>
            <mesh position={[0, -0.86, 0.05]} geometry={geos.shoe} castShadow receiveShadow>
              <meshStandardMaterial color={cfg.shoes} roughness={0.45} />
            </mesh>
          </group>
          <group position={[0.2, seatHipY, 0]} rotation={[rLegPitch, 0, 0]}>
            <mesh position={[0, -0.44, 0]} geometry={geos.leg} castShadow receiveShadow>
              <meshStandardMaterial color={cfg.pants} roughness={0.65} />
            </mesh>
            <mesh position={[0, -0.86, 0.05]} geometry={geos.shoe} castShadow receiveShadow>
              <meshStandardMaterial color={cfg.shoes} roughness={0.45} />
            </mesh>
          </group>
        </>
      )}

      {/* UPPER BODY */}
      <group position={[0, seatHipY, 0]} rotation={[torsoPitch, torsoYaw, torsoRoll]}>
        <mesh position={[0, 0.48, 0]} geometry={geos.torso} castShadow receiveShadow>
          <meshStandardMaterial map={torsoTex} roughness={0.66} />
        </mesh>

        {/* Signature Crimson-Gold Coach Scarf for Fatih Terim (horizontal neck torus!) */}
        {cfg.scarf && (
          <group position={[0, 0.94, 0.03]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.26, 0.075, 10, 20]} />
              <meshStandardMaterial color="#b91c1c" roughness={0.75} />
            </mesh>
            <mesh position={[0.16, -0.24, 0.24]} rotation={[0, 0, -0.06]}>
              <boxGeometry args={[0.15, 0.42, 0.06]} />
              <meshStandardMaterial color="#eab308" roughness={0.75} />
            </mesh>
          </group>
        )}

        {/* HEAD */}
        <group position={[0, 1.0, 0]} rotation={[headPitch, headYaw, headRoll]}>
          <mesh position={[0, 0.05, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.18, 0.2, 14]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.44, 0]} geometry={geos.head} castShadow receiveShadow>
            <meshStandardMaterial color={cfg.skin} roughness={0.52} />
          </mesh>
          <mesh position={[-0.36, 0.43, -0.02]} castShadow>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.55} />
          </mesh>
          <mesh position={[0.36, 0.43, -0.02]} castShadow>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.55} />
          </mesh>

          {/* 1024px Live Portrait Face Plane */}
          <mesh position={[0, 0.44, 0.335]}>
            <planeGeometry args={[0.64, 0.68]} />
            <meshBasicMaterial map={faceHandle.texture} transparent depthWrite={false} />
          </mesh>

          {/* 3D Sculpted Nose Bridge */}
          <mesh position={[0, 0.4, 0.345]} castShadow>
            <boxGeometry args={[0.085, 0.12, 0.085]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.52} />
          </mesh>

          {/* Glasses (Bold dark rim for Erman Toroğlu / Thin metallic for Yılmaz Vural) */}
          {cfg.glasses && (
            <group position={[0, 0.49, 0.355]}>
              {[-0.145, 0.145].map((gx, gi) => {
                const rimCol = cfg.glasses === 'bold' ? '#0f172a' : '#64748b';
                const rimT = cfg.glasses === 'bold' ? 0.026 : 0.014;
                return (
                  <group key={gi} position={[gx, 0, 0]}>
                    <mesh>
                      <boxGeometry args={[0.22, 0.13, 0.01]} />
                      <meshBasicMaterial color="#e0f2fe" transparent opacity={0.07} depthWrite={false} />
                    </mesh>
                    <mesh position={[0, 0.068, 0.008]}>
                      <boxGeometry args={[0.24, rimT, 0.02]} />
                      <meshStandardMaterial color={rimCol} roughness={0.35} />
                    </mesh>
                    <mesh position={[0, -0.068, 0.008]}>
                      <boxGeometry args={[0.24, rimT, 0.02]} />
                      <meshStandardMaterial color={rimCol} roughness={0.35} />
                    </mesh>
                    <mesh position={[-0.112, 0, 0.008]}>
                      <boxGeometry args={[rimT, 0.15, 0.02]} />
                      <meshStandardMaterial color={rimCol} roughness={0.35} />
                    </mesh>
                    <mesh position={[0.112, 0, 0.008]}>
                      <boxGeometry args={[rimT, 0.15, 0.02]} />
                      <meshStandardMaterial color={rimCol} roughness={0.35} />
                    </mesh>
                  </group>
                );
              })}
              <mesh position={[0, 0.015, 0.008]}>
                <boxGeometry args={[0.075, 0.02, 0.02]} />
                <meshStandardMaterial color="#0f172a" roughness={0.35} />
              </mesh>
            </group>
          )}

          {/* Hair Styles */}
          <group>
            {/* Back hair */}
            <mesh position={[0, 0.56, -0.34]} castShadow>
              <boxGeometry args={[0.7, 0.44, 0.1]} />
              <meshStandardMaterial color={cfg.hair} roughness={0.7} />
            </mesh>
            {/* Side temples */}
            <mesh position={[-0.35, 0.6, -0.08]} castShadow>
              <boxGeometry args={[0.08, 0.28, 0.52]} />
              <meshStandardMaterial color={cfg.hair} roughness={0.7} />
            </mesh>
            <mesh position={[0.35, 0.6, -0.08]} castShadow>
              <boxGeometry args={[0.08, 0.28, 0.52]} />
              <meshStandardMaterial color={cfg.hair} roughness={0.7} />
            </mesh>
            {/* Top cap — receding high forehead for Yılmaz Vural! */}
            {cfg.recedingHair ? (
              <mesh position={[0, 0.79, -0.14]} castShadow>
                <boxGeometry args={[0.68, 0.14, 0.44]} />
                <meshStandardMaterial color={cfg.hair} roughness={0.72} />
              </mesh>
            ) : (
              <mesh position={[0, 0.77, -0.02]} castShadow>
                <boxGeometry args={[0.72, 0.18, 0.7]} />
                <meshStandardMaterial color={cfg.hair} roughness={0.7} />
              </mesh>
            )}
            {/* Styled signature crest waves */}
            {(style === 'fatih_terim' || style === 'jose_mourinho') && (
              <mesh position={[0, 0.85, 0.06]} rotation={[-0.18, 0, 0]} castShadow>
                <boxGeometry args={[0.64, 0.14, 0.54]} />
                <meshStandardMaterial
                  color={style === 'fatih_terim' ? '#e2e8f0' : '#9ca3af'}
                  roughness={0.58}
                />
              </mesh>
            )}
          </group>
        </group>

        {/* LEFT ARM (x = +0.56) */}
        <group position={[0.56, 0.82, 0]} rotation={[lArmPitch, 0, lArmRoll]}>
          <mesh position={[0, -0.22, 0]} geometry={geos.upperArm} castShadow>
            <meshStandardMaterial color={cfg.sleeve} roughness={0.62} />
          </mesh>
          <group position={[0, -0.44, 0]} rotation={[lElbowPitch, 0, 0]}>
            <mesh position={[0, -0.2, 0]} geometry={geos.foreArm} castShadow>
              <meshStandardMaterial
                color={cfg.forearmSameAsSleeve ? cfg.sleeve : cfg.skin}
                roughness={0.6}
              />
            </mesh>
            <mesh position={[0, -0.44, 0]} castShadow>
              <sphereGeometry args={[0.12, 12, 12]} />
              <meshStandardMaterial color={cfg.skin} roughness={0.55} />
            </mesh>
            {leftHandNode && <group position={[0, -0.46, 0.08]}>{leftHandNode}</group>}
          </group>
        </group>

        {/* RIGHT ARM (x = -0.56) */}
        <group position={[-0.56, 0.82, 0]} rotation={[rArmPitch, 0, rArmRoll]}>
          <mesh position={[0, -0.22, 0]} geometry={geos.upperArm} castShadow>
            <meshStandardMaterial color={cfg.sleeve} roughness={0.62} />
          </mesh>
          <group position={[0, -0.44, 0]} rotation={[rElbowPitch, 0, 0]}>
            <mesh position={[0, -0.2, 0]} geometry={geos.foreArm} castShadow>
              <meshStandardMaterial
                color={cfg.forearmSameAsSleeve ? cfg.sleeve : cfg.skin}
                roughness={0.6}
              />
            </mesh>
            <mesh position={[0, -0.44, 0]} castShadow>
              <sphereGeometry args={[0.12, 12, 12]} />
              <meshStandardMaterial color={cfg.skin} roughness={0.55} />
            </mesh>
            {rightHandNode && <group position={[0, -0.46, 0.08]}>{rightHandNode}</group>}
          </group>
        </group>
      </group>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/*  4. VIRAL 3D PROPS (MEGAPHONE, MOURINHO LAPTOP, PRESS MIC, TEA, GOAL)      */
/* -------------------------------------------------------------------------- */

export const Megaphone3D: React.FC = () => (
  <group rotation={[1.38, 0.18, 0]} scale={0.76}>
    {/* Handle */}
    <mesh position={[0, -0.14, -0.05]}>
      <boxGeometry args={[0.09, 0.26, 0.09]} />
      <meshStandardMaterial color="#0f172a" roughness={0.5} />
    </mesh>
    {/* Red-White Cone Horn pointing forward (+Z) cleanly beside Erman's mustache */}
    <mesh position={[0, 0.12, 0.16]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.24, 0.08, 0.54, 18]} />
      <meshStandardMaterial color="#dc2626" roughness={0.35} />
    </mesh>
    {/* Yellow Rim Accent */}
    <mesh position={[0, 0.12, 0.43]}>
      <torusGeometry args={[0.23, 0.03, 10, 22]} />
      <meshStandardMaterial color="#facc15" roughness={0.35} />
    </mesh>
  </group>
);

export const MourinhoLaptop3D: React.FC<{scale?: number; rotation?: [number, number, number]}> = ({
  scale = 1,
  rotation = [1.35, 0, 0],
}) => {
  const screenTex = useMemo(() => getMourinhoLaptopScreenTexture(), []);
  return (
    <group rotation={rotation} scale={scale}>
      {/* Aluminum Keyboard Base */}
      <mesh position={[0, 0, 0.18]} castShadow>
        <boxGeometry args={[0.92, 0.045, 0.62]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.28} />
      </mesh>
      {/* Keyboard Dark Keys */}
      <mesh position={[0, 0.026, 0.16]}>
        <boxGeometry args={[0.78, 0.01, 0.36]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} />
      </mesh>
      {/* Open Lid facing forward (+Z) toward the TV camera! */}
      <group position={[0, 0.31, -0.12]} rotation={[-0.08, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.92, 0.60, 0.04]} />
          <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.3} />
        </mesh>
        {/* Glowing VAR Offside Screen Texture facing viewer (+Z) */}
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[0.84, 0.52]} />
          <meshBasicMaterial map={screenTex} />
        </mesh>
      </group>
    </group>
  );
};

export const PressConferenceDesk3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => (
  <group position={position}>
    {/* Desk Table */}
    <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.5, 1.1, 0.85]} />
      <meshStandardMaterial color="#0f172a" roughness={0.55} />
    </mesh>
    {/* Gold Trim Strip */}
    <mesh position={[0, 1.06, 0.43]}>
      <boxGeometry args={[2.52, 0.08, 0.03]} />
      <meshStandardMaterial color="#facc15" metalness={0.5} roughness={0.35} />
    </mesh>
    {/* 2 Broadcast Microphones on Desk */}
    {[-0.28, 0.28].map((mx, i) => (
      <group key={i} position={[mx, 1.1, 0.1]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.09, 0.11, 0.04, 12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.22, -0.04]} rotation={[-0.25, 0, 0]}>
          <cylinderGeometry args={[0.015, 0.018, 0.42, 8]} />
          <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.42, -0.09]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color={i === 0 ? '#dc2626' : '#0ea5e9'} roughness={0.7} />
        </mesh>
      </group>
    ))}
  </group>
);

export const InceBelliCay3D: React.FC<{rotation?: [number, number, number]}> = ({
  rotation = [1.5, 0, 0],
}) => (
  <group rotation={rotation}>
    {/* White Porcelain Saucer */}
    <mesh position={[0, -0.02, 0]}>
      <cylinderGeometry args={[0.13, 0.09, 0.025, 16]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.22} />
    </mesh>
    {/* Turkish Tulip Tea Glass filled with rich crimson-amber tea! */}
    <mesh position={[0, 0.09, 0]}>
      <cylinderGeometry args={[0.068, 0.052, 0.19, 14]} />
      <meshStandardMaterial color="#9a3412" roughness={0.18} metalness={0.1} />
    </mesh>
    <mesh position={[0, 0.19, 0]}>
      <cylinderGeometry args={[0.072, 0.066, 0.03, 14]} />
      <meshStandardMaterial color="#e2e8f0" transparent opacity={0.45} roughness={0.1} />
    </mesh>
  </group>
);

export const RocketSoccerBall3D: React.FC<{
  position: [number, number, number];
  fireTrail: number; // 0..1
  time: number;
}> = ({position, fireTrail, time}) => (
  <group position={position} rotation={[time * 12, time * 8, 0]}>
    <mesh castShadow>
      <icosahedronGeometry args={[0.22, 1]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.42} />
    </mesh>
    <mesh scale={1.015}>
      <icosahedronGeometry args={[0.22, 1]} />
      <meshBasicMaterial color="#0f172a" wireframe />
    </mesh>
    {fireTrail > 0.05 && (
      <group rotation={[0, 0, 0]}>
        <mesh position={[0, 0, 0.35]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.28 * fireTrail, 0.95 * fireTrail, 14]} />
          <meshBasicMaterial color="#f97316" transparent opacity={0.72 * fireTrail} />
        </mesh>
        <mesh position={[0, 0, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.18 * fireTrail, 0.62 * fireTrail, 12]} />
          <meshBasicMaterial color="#fef08a" transparent opacity={0.85 * fireTrail} />
        </mesh>
      </group>
    )}
  </group>
);

export const StreetGoalAndBrazilBurst3D: React.FC<{
  brazilIntensity: number;
  time: number;
}> = ({brazilIntensity, time}) => {
  const b = clamp(brazilIntensity, 0, 1);

  return (
    <group>
      {/* Crisp Street Football Goal Frame at z = -4.5 */}
      <group position={[0, 0, -4.5]}>
        {/* Left & Right Goalposts + Crossbar */}
        <mesh position={[-2.2, 1.35, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 2.7, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        <mesh position={[2.2, 1.35, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 2.7, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        <mesh position={[0, 2.7, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 4.54, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        {/* Translucent White Goal Net */}
        <mesh position={[0, 1.35, -0.55]}>
          <boxGeometry args={[4.35, 2.65, 1.1]} />
          <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.42} />
        </mesh>
      </group>

      {/* Penalty Box Painted Street Lines (elevated cleanly to y=0.06 to avoid Z-fighting!) */}
      <mesh position={[0, 0.06, -1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.12, 0.22, 18]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0.055, -0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.4, 0.14]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* EXPLOSIVE BRAZIL MODE ("ALLAH'IM BREZİLYA MI?!") */}
      {b > 0.02 && (
        <group scale={[b, b, b]}>
          {/* Swaying Tropical Palm Trees flanking the street (tight x=±1.85 so visible in 9:16!) */}
          {[-1.85, 1.85].map((px, idx) => (
            <group
              key={idx}
              position={[px, 0, -1.2]}
              rotation={[0, 0, Math.sin(time * 5 + idx * 2) * 0.08]}
            >
              <mesh position={[0, 1.9, 0]} castShadow>
                <cylinderGeometry args={[0.14, 0.22, 3.8, 10]} />
                <meshStandardMaterial color="#92400e" roughness={0.85} />
              </mesh>
              {[0, 1, 2, 3, 4].map((li) => {
                const a = (li * Math.PI * 2) / 5 + time * 0.4;
                return (
                  <mesh
                    key={li}
                    position={[Math.cos(a) * 0.72, 3.85, Math.sin(a) * 0.72]}
                    rotation={[0.45 * Math.sin(a), -a, -0.45 * Math.cos(a)]}
                  >
                    <boxGeometry args={[1.35, 0.08, 0.36]} />
                    <meshStandardMaterial color="#16a34a" roughness={0.55} />
                  </mesh>
                );
              })}
            </group>
          ))}
          {/* Falling Yellow-Green Brazil Confetti! */}
          {Array.from({length: 18}).map((_, ci) => {
            const cx = Math.sin(ci * 2.7) * 2.6;
            const cy = 0.6 + ((4.8 - (time * 1.9 + ci * 0.45)) % 4.5 + 4.5) % 4.5;
            const cz = -1.5 + Math.cos(ci * 1.9) * 2.4;
            return (
              <mesh
                key={ci}
                position={[cx, cy, cz]}
                rotation={[time * 6 + ci, time * 5, ci]}
              >
                <boxGeometry args={[0.14, 0.14, 0.02]} />
                <meshBasicMaterial color={ci % 2 === 0 ? '#facc15' : '#22c55e'} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

export const AutumnLeaf3D: React.FC<{position: [number, number, number]; time: number}> = ({
  position,
  time,
}) => (
  <group position={position} rotation={[Math.sin(time * 5) * 0.5, time * 3, Math.cos(time * 4) * 0.6]}>
    <mesh scale={[1.3, 0.15, 0.9]}>
      <sphereGeometry args={[0.16, 10, 8]} />
      <meshStandardMaterial color="#ea580c" roughness={0.55} />
    </mesh>
    <mesh position={[-0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.012, 0.012, 0.14, 6]} />
      <meshStandardMaterial color="#78350f" />
    </mesh>
  </group>
);

export const LivingRoomTwistSet3D: React.FC<{doorOpen: number}> = ({doorOpen}) => {
  const tvTex = useMemo(() => getMourinhoLaptopScreenTexture(), []);
  return (
    <group>
      {/* Warm Hardwood Floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#a16207" roughness={0.82} />
      </mesh>
      {/* Cozy Cream-Red Turkish Living Room Rug */}
      <mesh position={[0, 0.02, 0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.4, 3.8]} />
        <meshStandardMaterial color="#991b1b" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.025, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.3, 1.5, 4]} />
        <meshBasicMaterial color="#fde68a" />
      </mesh>

      {/* Cozy Cream Back & Side Walls */}
      <mesh position={[0, 3.5, -2.2]} receiveShadow>
        <boxGeometry args={[12, 7, 0.25]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.88} />
      </mesh>
      <mesh position={[-4.5, 3.5, 1.5]} receiveShadow>
        <boxGeometry args={[0.25, 7, 9]} />
        <meshStandardMaterial color="#fde68a" roughness={0.88} />
      </mesh>
      <mesh position={[4.5, 3.5, 1.5]} receiveShadow>
        <boxGeometry args={[0.25, 7, 9]} />
        <meshStandardMaterial color="#fde68a" roughness={0.88} />
      </mesh>

      {/* Framed Soccer Jersey / Painting on Back Wall */}
      <mesh position={[0, 3.3, -2.04]}>
        <boxGeometry args={[2.2, 1.2, 0.08]} />
        <meshStandardMaterial color="#78350f" roughness={0.6} />
      </mesh>
      <mesh position={[0, 3.3, -1.99]}>
        <planeGeometry args={[1.95, 0.96]} />
        <meshBasicMaterial map={tvTex} />
      </mesh>

      {/* Wide Plush 3-Seater Sofa for Fatih Terim, Mourinho & Yılmaz Vural! */}
      <group position={[0, 0, -0.9]}>
        {/* Seat cushion */}
        <mesh position={[0, 0.42, 0.1]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 0.46, 1.3]} />
          <meshStandardMaterial color="#334155" roughness={0.85} />
        </mesh>
        {/* Backrest */}
        <mesh position={[0, 1.05, -0.45]} castShadow>
          <boxGeometry args={[4.4, 1.2, 0.34]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>
        {/* Armrests */}
        {[-2.15, 2.15].map((ax, i) => (
          <mesh key={i} position={[ax, 0.72, 0.05]} castShadow>
            <boxGeometry args={[0.32, 0.72, 1.35]} />
            <meshStandardMaterial color="#1e293b" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Low Wooden Coffee Table with Teapot (Çaydanlık) */}
      <group position={[0, 0, 1.05]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 0.1, 0.95]} />
          <meshStandardMaterial color="#78350f" roughness={0.65} />
        </mesh>
        {[-1.1, 1.1].map((lx, i) => (
          <React.Fragment key={i}>
            <mesh position={[lx, 0.22, -0.34]}>
              <boxGeometry args={[0.1, 0.44, 0.1]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>
            <mesh position={[lx, 0.22, 0.34]}>
              <boxGeometry args={[0.1, 0.44, 0.1]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>
          </React.Fragment>
        ))}
        {/* Silver Turkish Çaydanlık (Double Teapot) */}
        <mesh position={[0, 0.64, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.2, 0.28, 16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.88, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.15, 0.22, 16]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.82} roughness={0.2} />
        </mesh>
      </group>

      {/* Swinging Wooden Front Door Frame on Right Side (visible inside 9:16 frame!) */}
      <group position={[2.25, 0, 1.55]} rotation={[0, -doorOpen * 1.15, 0]}>
        <mesh position={[-0.62, 1.55, 0]} castShadow>
          <boxGeometry args={[1.24, 3.1, 0.12]} />
          <meshStandardMaterial color="#7c2d12" roughness={0.7} />
        </mesh>
        <mesh position={[-1.08, 1.48, 0.1]}>
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
};
