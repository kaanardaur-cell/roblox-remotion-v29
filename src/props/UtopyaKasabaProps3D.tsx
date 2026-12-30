import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type UtopyaFaceStyle =
  | 'mike_tyson'
  | 'sergen_yalcin'
  | 'candas_tolga'
  | 'irfan_can'
  | 'fatih_terim';

export interface UtopyaFaceParams {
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
/*  1. PROCEDURAL 512PX OUTFIT & ARENA TEXTURES                               */
/* -------------------------------------------------------------------------- */

function getBesiktasSergenTexture(): THREE.CanvasTexture {
  const key = 'utopya_sergen_bjk10';
  const cached = staticTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Classic crisp black & white Beşiktaş stripes
  const stripes = 6;
  const sw = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#f8fafc' : '#0f172a';
    ctx.fillRect(i * sw, 0, sw + 1, 512);
  }
  // Collar V-neck trim
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(186, 0);
  ctx.lineTo(256, 72);
  ctx.lineTo(326, 0);
  ctx.closePath();
  ctx.fill();

  // Red/white club badge on chest
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.roundRect(336, 90, 56, 66, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 22px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BJK', 364, 123);

  // Iconic "SERGEN" nameplate ribbon + bold #10 chest print!
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(114, 174, 284, 54);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.strokeRect(114, 174, 284, 54);
  ctx.fillStyle = '#facc15';
  ctx.font = '900 40px "Arial Black", sans-serif';
  ctx.fillText('SERGEN', 256, 203);

  ctx.font = '900 144px "Arial Black", sans-serif';
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#0f172a';
  ctx.strokeText('10', 256, 326);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('10', 256, 326);

  // Subtle fabric fold vignette
  const v = ctx.createRadialGradient(256, 240, 80, 256, 256, 330);
  v.addColorStop(0, 'rgba(255,255,255,0.06)');
  v.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  staticTexCache.set(key, tex);
  return tex;
}

function getRefereeShirtTexture(): THREE.CanvasTexture {
  const key = 'utopya_candas_referee';
  const cached = staticTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const stripes = 10;
  const sw = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#f8fafc' : '#111827';
    ctx.fillRect(i * sw, 0, sw + 1, 512);
  }
  // Black referee collar & button placket
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(236, 0, 40, 150);
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(256, 62, 7, 0, Math.PI * 2);
  ctx.arc(256, 110, 7, 0, Math.PI * 2);
  ctx.fill();

  // Bold gold HAKEM patch + crisp CANDAŞ nameplate on referee chest
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.roundRect(326, 98, 76, 68, 10);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 19px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HAKEM', 364, 133);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(108, 214, 296, 56);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(108, 214, 296, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px "Arial Black", sans-serif';
  ctx.fillText('CANDAŞ', 256, 244);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  staticTexCache.set(key, tex);
  return tex;
}

function getFenerIrfanTexture(): THREE.CanvasTexture {
  const key = 'utopya_irfan_fb17';
  const cached = staticTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Classic Fenerbahçe yellow & navy çubuklu stripes
  const stripes = 6;
  const sw = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#facc15' : '#0f2557';
    ctx.fillRect(i * sw, 0, sw + 1, 512);
  }
  // Navy crew collar
  ctx.fillStyle = '#0f2557';
  ctx.beginPath();
  ctx.arc(256, 0, 74, 0, Math.PI);
  ctx.fill();

  // FB crest badge
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(360, 128, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f2557';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = '#eab308';
  ctx.font = '900 22px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FB', 360, 129);

  // Number 17 on chest
  ctx.font = '900 124px "Arial Black", sans-serif';
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#0f2557';
  ctx.strokeText('17', 256, 290);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('17', 256, 290);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  staticTexCache.set(key, tex);
  return tex;
}

function getTysonTorsoTexture(): THREE.CanvasTexture {
  const key = 'utopya_tyson_torso';
  const cached = staticTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Sculpted dark-brown muscular boxer skin base
  ctx.fillStyle = '#5c3824';
  ctx.fillRect(0, 0, 512, 512);

  // Pectoral highlights & muscular contours
  for (const cx of [162, 350]) {
    const pec = ctx.createRadialGradient(cx, 148, 18, cx, 160, 105);
    pec.addColorStop(0, 'rgba(136, 86, 56, 0.58)');
    pec.addColorStop(0.7, 'rgba(72, 42, 26, 0.15)');
    pec.addColorStop(1, 'rgba(30, 16, 8, 0.42)');
    ctx.fillStyle = pec;
    ctx.beginPath();
    ctx.ellipse(cx, 160, 96, 76, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Center sternum & abs definition
  ctx.strokeStyle = 'rgba(28, 14, 8, 0.48)';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(256, 88);
  ctx.lineTo(256, 420);
  ctx.stroke();

  for (let row = 0; row < 3; row++) {
    const ay = 266 + row * 56;
    for (const ax of [198, 314]) {
      const ab = ctx.createRadialGradient(ax, ay, 8, ax, ay, 48);
      ab.addColorStop(0, 'rgba(128, 80, 52, 0.42)');
      ab.addColorStop(1, 'rgba(32, 16, 8, 0.30)');
      ctx.fillStyle = ab;
      ctx.beginPath();
      ctx.ellipse(ax, ay, 46, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Iconic gold/black championship waist trim at bottom
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 444, 512, 68);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 444, 512, 10);
  ctx.font = '900 32px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('IRON MIKE', 256, 482);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  staticTexCache.set(key, tex);
  return tex;
}

function getFatihMilanSweaterTexture(): THREE.CanvasTexture {
  const key = 'utopya_fatih_milan_sweater';
  const cached = staticTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Iconic baby-blue / periwinkle Milan cashmere crewneck sweater (matching fatih1_grid.jpg 1:1!)
  ctx.fillStyle = '#89b4dc';
  ctx.fillRect(0, 0, 512, 512);

  // Fine horizontal cashmere knit texture lines
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let y = 0; y < 512; y += 6) {
    ctx.fillRect(0, y, 512, 2);
  }
  // Soft chest shading
  const grad = ctx.createRadialGradient(256, 200, 50, 256, 256, 330);
  grad.addColorStop(0, 'rgba(224, 242, 254, 0.22)');
  grad.addColorStop(1, 'rgba(30, 58, 95, 0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Ribbed crewneck rim
  ctx.strokeStyle = '#6c99c4';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(256, 8, 86, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  // Crisp white dress shirt collar peeking out neatly at top!
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(176, 0);
  ctx.lineTo(256, 76);
  ctx.lineTo(336, 0);
  ctx.closePath();
  ctx.fill();
  // Collar lapel folds
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(192, 0);
  ctx.lineTo(256, 62);
  ctx.lineTo(320, 0);
  ctx.stroke();

  // Subtle ribbed sweater hem at waist
  ctx.fillStyle = '#739ec8';
  ctx.fillRect(0, 456, 512, 56);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
  for (let x = 0; x < 512; x += 12) {
    ctx.fillRect(x, 456, 3, 56);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  staticTexCache.set(key, tex);
  return tex;
}

function getRingApronTexture(): THREE.CanvasTexture {
  const key = 'utopya_ring_apron';
  const cached = staticTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1024, 256);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 1024, 28);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 228, 1024, 28);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 84px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ÜTOPYA ARENA', 512, 128);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  staticTexCache.set(key, tex);
  return tex;
}

function getSprayCanTexture(): THREE.CanvasTexture {
  const key = 'utopya_spray_can_label';
  const cached = staticTexCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 140, 512, 180);
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 126, 512, 16);
  ctx.fillRect(0, 318, 512, 16);

  ctx.fillStyle = '#111827';
  ctx.font = '900 64px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BÖCEK', 256, 200);
  ctx.fillText('İLACI', 256, 268);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px "Arial Black", sans-serif';
  ctx.fillText('ULTRA 17', 256, 76);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  staticTexCache.set(key, tex);
  return tex;
}

/* -------------------------------------------------------------------------- */
/*  2. 1024x1024 REALISTIC ANIMATED CELEBRITY PORTRAIT RENDERER               */
/* -------------------------------------------------------------------------- */

function drawUtopyaPortraitFace(
  ctx: CanvasRenderingContext2D,
  style: UtopyaFaceStyle,
  f: UtopyaFaceParams,
): void {
  ctx.save();
  ctx.clearRect(0, 0, 1024, 1024);
  ctx.scale(2, 2); // 512x512 logical drawn at 1024x1024 retina!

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
  const isDarkSkin = style === 'mike_tyson';

  // --- 1. Anatomical eye sockets & cheek structure ---
  for (const cx of [leftEyeX, rightEyeX]) {
    const sock = ctx.createRadialGradient(cx, eyeYPos + 5, 18, cx, eyeYPos + 7, 64);
    sock.addColorStop(
      0,
      isDarkSkin
        ? 'rgba(18, 8, 4, 0.42)'
        : style === 'fatih_terim'
          ? 'rgba(104, 56, 36, 0.30)'
          : 'rgba(116, 64, 44, 0.22)',
    );
    sock.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sock;
    ctx.beginPath();
    ctx.ellipse(cx, eyeYPos + 7, 64, 46, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Forehead highlight
  const foreHi = ctx.createRadialGradient(256, 112, 12, 256, 112, 116);
  foreHi.addColorStop(0, isDarkSkin ? 'rgba(255, 220, 190, 0.18)' : 'rgba(255, 240, 224, 0.26)');
  foreHi.addColorStop(1, 'rgba(255, 240, 224, 0)');
  ctx.fillStyle = foreHi;
  ctx.beginPath();
  ctx.ellipse(256, 112, 116, 56, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- 2. ICONIC MIKE TYSON FACIAL TRIBAL TATTOO (around his left eye = viewer right!) ---
  if (style === 'mike_tyson') {
    ctx.save();
    ctx.strokeStyle = 'rgba(12, 14, 18, 0.88)';
    ctx.fillStyle = 'rgba(12, 14, 18, 0.86)';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Upper sweeping tribal crescent curving from forehead temple over eye down to cheek
    ctx.beginPath();
    ctx.moveTo(306, 134);
    ctx.bezierCurveTo(368, 126, 434, 152, 452, 214);
    ctx.bezierCurveTo(462, 258, 436, 314, 380, 336);
    ctx.bezierCurveTo(362, 344, 344, 340, 334, 326);
    ctx.bezierCurveTo(376, 316, 418, 274, 412, 220);
    ctx.bezierCurveTo(408, 178, 366, 158, 316, 158);
    ctx.closePath();
    ctx.fill();

    // Inner tribal spike flourish below cheek & temple hook
    ctx.beginPath();
    ctx.moveTo(396, 152);
    ctx.quadraticCurveTo(446, 124, 476, 154);
    ctx.quadraticCurveTo(444, 154, 414, 178);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(410, 286);
    ctx.quadraticCurveTo(458, 294, 472, 336);
    ctx.quadraticCurveTo(436, 322, 396, 312);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // --- 3. Character-Specific Wrinkles, Stubble & Facial Hair ---
  if (style === 'fatih_terim') {
    // Distinguished commanding laugh/wisdom lines & subtle forehead creases
    ctx.strokeStyle = 'rgba(104, 58, 38, 0.34)';
    ctx.lineWidth = 3.0;
    ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      const yy = 104 + k * 16;
      ctx.beginPath();
      ctx.moveTo(188 + k * 8, yy);
      ctx.quadraticCurveTo(256, yy - 6, 324 - k * 8, yy);
      ctx.stroke();
    }
    // Nasolabial authoritative lines
    ctx.strokeStyle = 'rgba(98, 52, 34, 0.36)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(192, 300);
    ctx.quadraticCurveTo(166, 356, 168, 404);
    ctx.moveTo(320, 300);
    ctx.quadraticCurveTo(346, 356, 344, 404);
    ctx.stroke();
  }

  if (style === 'sergen_yalcin') {
    // Distinctive Sergen Yalçın look: warm cheek contours, laugh lines, iconic neat salt-and-pepper goatee + jawline stubble!
    ctx.strokeStyle = 'rgba(110, 58, 36, 0.36)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    // Signature Sergen laugh / nasolabial creases
    ctx.beginPath();
    ctx.moveTo(188, 294);
    ctx.quadraticCurveTo(164, 344, 168, 392);
    ctx.moveTo(324, 294);
    ctx.quadraticCurveTo(348, 344, 344, 392);
    ctx.stroke();

    // Soft cheek-to-jaw stubble base
    const jawGrad = ctx.createRadialGradient(256, 412, 46, 256, 400, 178);
    jawGrad.addColorStop(0, 'rgba(38, 36, 42, 0.58)');
    jawGrad.addColorStop(0.55, 'rgba(48, 44, 50, 0.34)');
    jawGrad.addColorStop(1, 'rgba(48, 44, 50, 0.0)');
    ctx.fillStyle = jawGrad;
    ctx.beginPath();
    ctx.ellipse(256, 404, 174, 96, 0, 0, Math.PI * 2);
    ctx.fill();

    // Richer dark-charcoal + silver goatee & chin beard
    const goateeGrad = ctx.createRadialGradient(256, 426, 20, 256, 418, 96);
    goateeGrad.addColorStop(0, 'rgba(30, 28, 34, 0.82)');
    goateeGrad.addColorStop(0.75, 'rgba(44, 42, 50, 0.55)');
    goateeGrad.addColorStop(1, 'rgba(44, 42, 50, 0.0)');
    ctx.fillStyle = goateeGrad;
    ctx.beginPath();
    ctx.ellipse(256, 422, 92, 62, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp salt-and-pepper beard hairs along chin, jaw & sideburns
    for (let i = 0; i < 260; i++) {
      const ang = ((i * 137.5) % 360) * (Math.PI / 180);
      const rad = Math.sqrt(((i * 53) % 100) / 100);
      const gx = 256 + Math.cos(ang) * rad * 156;
      const gy = 406 + Math.sin(ang) * rad * 72;
      if (gy < 350 && Math.abs(gx - 256) < 62) continue;
      ctx.strokeStyle =
        i % 4 === 0 ? 'rgba(210, 218, 228, 0.68)' : 'rgba(22, 20, 26, 0.72)';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + 6.5);
      ctx.stroke();
    }
    // Signature defined Sergen mustache connecting neatly to goatee
    ctx.strokeStyle = 'rgba(28, 26, 32, 0.86)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(186, 332);
    ctx.quadraticCurveTo(256, 312, 326, 332);
    ctx.stroke();
  } else if (style === 'irfan_can') {
    // Ultra-natural feathered light 3-day stubble for İrfan Can Kahveci
    const iGrad = ctx.createRadialGradient(256, 412, 26, 256, 408, 138);
    iGrad.addColorStop(0, 'rgba(64, 46, 36, 0.24)');
    iGrad.addColorStop(0.65, 'rgba(64, 46, 36, 0.12)');
    iGrad.addColorStop(1, 'rgba(64, 46, 36, 0.0)');
    ctx.fillStyle = iGrad;
    ctx.beginPath();
    ctx.ellipse(256, 408, 136, 76, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 110; i++) {
      const ang = ((i * 137.5) % 360) * (Math.PI / 180);
      const rad = Math.sqrt(((i * 41) % 100) / 100);
      const gx = 256 + Math.cos(ang) * rad * 110;
      const gy = 410 + Math.sin(ang) * rad * 56;
      if (gy < 354 && Math.abs(gx - 256) < 58) continue;
      ctx.fillStyle = 'rgba(46, 32, 24, 0.28)';
      ctx.fillRect(gx, gy, 2.0, 3.6);
    }
  } else if (style === 'candas_tolga') {
    // Iconic Candaş Tolga Işık full neatly trimmed dark brown journalist beard & mustache!
    const bGrad = ctx.createLinearGradient(0, 290, 0, 488);
    bGrad.addColorStop(0, 'rgba(42, 30, 24, 0.52)');
    bGrad.addColorStop(0.45, 'rgba(34, 24, 18, 0.84)');
    bGrad.addColorStop(1, 'rgba(24, 16, 12, 0.94)');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(86, 272);
    ctx.lineTo(118, 286);
    ctx.quadraticCurveTo(138, 350, 194, 348);
    ctx.quadraticCurveTo(256, 330, 318, 348);
    ctx.quadraticCurveTo(374, 350, 394, 286);
    ctx.lineTo(426, 272);
    ctx.quadraticCurveTo(428, 406, 364, 462);
    ctx.quadraticCurveTo(256, 492, 148, 462);
    ctx.quadraticCurveTo(84, 406, 86, 272);
    ctx.closePath();
    ctx.fill();

    // Fine realistic beard hair strokes
    ctx.lineCap = 'round';
    for (let i = 0; i < 240; i++) {
      const u = ((i * 37) % 240) / 240;
      const gx = 98 + u * 316;
      const d = Math.abs(gx - 256) / 160;
      const maxY = 474 - d * d * 60;
      const gy = 342 + (((i * 29) % 100) / 100) * Math.max(18, maxY - 350);
      ctx.strokeStyle = i % 5 === 0 ? 'rgba(92, 72, 60, 0.52)' : 'rgba(20, 14, 10, 0.68)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + 8);
      ctx.stroke();
    }
    // Crisp dark connected mustache
    ctx.strokeStyle = 'rgba(26, 18, 14, 0.92)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(182, 326);
    ctx.quadraticCurveTo(256, 306, 330, 326);
    ctx.stroke();
  } else if (style === 'mike_tyson') {
    // Subtle dark goatee stubble on chin
    ctx.fillStyle = 'rgba(18, 12, 10, 0.36)';
    ctx.beginPath();
    ctx.ellipse(256, 422, 68, 42, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glabella furrow ("11") when angry / intense
  if (f.browFurrow > 0.08) {
    ctx.strokeStyle = isDarkSkin
      ? `rgba(14, 6, 2, ${0.62 * f.browFurrow})`
      : `rgba(94, 48, 34, ${0.52 * f.browFurrow})`;
    ctx.lineWidth = 4.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(243, 146);
    ctx.lineTo(246, 184);
    ctx.moveTo(269, 146);
    ctx.lineTo(266, 184);
    ctx.stroke();
  }

  // --- 4. Shaded Anatomical Nose & Nostrils ---
  const underNose = ctx.createRadialGradient(256, 294, 4, 256, 294, 34);
  underNose.addColorStop(0, isDarkSkin ? 'rgba(14, 6, 4, 0.52)' : 'rgba(104, 58, 38, 0.36)');
  underNose.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = underNose;
  ctx.beginPath();
  ctx.ellipse(256, 294, 36, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isDarkSkin ? 'rgba(10, 4, 2, 0.78)' : 'rgba(72, 34, 24, 0.62)';
  ctx.beginPath();
  ctx.ellipse(241, 290, 6.8, 3.6, -0.22, 0, Math.PI * 2);
  ctx.ellipse(271, 290, 6.8, 3.6, 0.22, 0, Math.PI * 2);
  ctx.fill();

  // --- 5. Expressive Eyes ---
  const drawEye = (cx: number, isRight: boolean) => {
    const dir = isRight ? 1 : -1;
    const eyeW = 37 + eyeWide * 4;
    const baseH = 26 + eyeWide * 12;

    const upperClose = clamp(blink + squint * 0.34 - eyeWide * 0.22, 0, 1);
    const lowerRise = clamp(squint * 0.56 + smilePos * 0.22 - eyeWide * 0.18, 0, 0.85);
    const openFrac = clamp(1 - upperClose - lowerRise * 0.5, 0, 1);

    // Upper eyelid crease
    const foldY = lerp(eyeYPos - baseH - 12, eyeYPos - 2, upperClose * 0.65);
    ctx.strokeStyle = isDarkSkin ? 'rgba(16, 8, 4, 0.54)' : 'rgba(102, 56, 40, 0.45)';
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

    // Sclera gradient
    const sclGrad = ctx.createRadialGradient(cx, eyeYPos + 2, 6, cx, eyeYPos + 2, eyeW + 10);
    sclGrad.addColorStop(0, '#ffffff');
    sclGrad.addColorStop(0.75, '#f1f5f9');
    sclGrad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = sclGrad;
    ctx.fillRect(cx - eyeW - 6, eyeYPos - baseH - 12, eyeW * 2 + 12, baseH * 2 + 24);

    // Iris + pupil + dual studio catchlights
    const irisX = cx + lookDx;
    const irisY = eyeYPos + 1 + lookDy;
    const irisR = 17.5;
    const irisCol =
      style === 'fatih_terim'
        ? '#5b4632'
        : style === 'mike_tyson'
          ? '#261810'
          : '#3d281a';
    ctx.fillStyle = irisCol;
    ctx.beginPath();
    ctx.arc(irisX, irisY, irisR, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(irisX, irisY, 8.8, 0, Math.PI * 2);
    ctx.fill();

    // Crisp catchlights
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(irisX - 5.5, irisY - 5.5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(irisX + 5.5, irisY + 4.5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Upper lash line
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

  // --- 6. Character-Specific Eyebrows ---
  const browColor =
    style === 'fatih_terim'
      ? '#64748b' // Silver-gray commanding Terim brows!
      : style === 'sergen_yalcin'
        ? '#1f232b' // Bold dark expressive Sergen brows!
        : '#1a1310';
  const drawBrow = (cx: number, isRight: boolean, lift: number) => {
    const dir = isRight ? 1 : -1;
    const baseLift = -lift * 16;
    const furrowDrop = f.browFurrow * 16;
    const innerX = cx - dir * 36;
    const outerX = cx + dir * 42;
    const innerY = 160 + baseLift + furrowDrop;
    const midY = 148 + baseLift - Math.abs(lift) * 4;
    const outerY = 160 + baseLift - furrowDrop * 0.25;

    ctx.strokeStyle = browColor;
    ctx.lineWidth =
      style === 'fatih_terim' ||
      style === 'mike_tyson' ||
      style === 'sergen_yalcin' ||
      style === 'candas_tolga'
        ? 14.5
        : 11.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(innerX, innerY);
    ctx.quadraticCurveTo(cx, midY, outerX, outerY);
    ctx.stroke();
  };
  drawBrow(leftEyeX, false, f.browL);
  drawBrow(rightEyeX, true, f.browR);

  // --- 7. Expressive Lip-Synced Mouth ---
  const mouthY = 368;
  const halfW = 54 + f.mouthWidth * 18 + smilePos * 12;
  const cornerDy = -smilePos * 20 + smileNeg * 18;
  const openH = open * 36;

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

    // Upper teeth row (with Tyson's famous subtle gap!)
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(256 - halfW * 0.78, mouthY - 10, halfW * 1.56, 16);
    if (style === 'mike_tyson') {
      ctx.fillStyle = '#381016';
      ctx.fillRect(252.5, mouthY - 10, 7, 17); // Iconic Tyson front-tooth gap!
    }
    // Tongue
    ctx.fillStyle = '#be4b5a';
    ctx.beginPath();
    ctx.ellipse(256, mouthY + openH * 0.85 + 10, halfW * 0.56, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Lip outline
    ctx.strokeStyle = isDarkSkin ? '#2b1612' : '#7f3c36';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(256 - halfW, mouthY + cornerDy);
    ctx.quadraticCurveTo(256, mouthY - 8 - openH * 0.28, 256 + halfW, mouthY + cornerDy);
    ctx.quadraticCurveTo(256, mouthY + 12 + openH * 1.15, 256 - halfW, mouthY + cornerDy);
    ctx.stroke();
  } else {
    ctx.strokeStyle = isDarkSkin ? '#24120e' : '#6e322c';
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
/*  3. 3D CELEBRITY CHARACTER COMPONENT (`UtopyaCharacter3D`)                 */
/* -------------------------------------------------------------------------- */

export interface UtopyaCharacterProps {
  style: UtopyaFaceStyle;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  face: UtopyaFaceParams;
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
  boxingGloves?: 'none' | 'red' | 'white';
  rightHandNode?: React.ReactNode;
  leftHandNode?: React.ReactNode;
}

const STYLE_CONFIG: Record<
  UtopyaFaceStyle,
  {
    skin: string;
    sleeve: string;
    pants: string;
    shoes: string;
    hair: string;
    bald?: boolean;
    glasses?: boolean;
    whistle?: boolean;
    muscular?: boolean;
  }
> = {
  mike_tyson: {
    skin: '#5c3824',
    sleeve: '#5c3824', // Bare muscular boxer arms!
    pants: '#0f172a',
    shoes: '#111827',
    hair: '#111827',
    bald: true,
    muscular: true,
  },
  sergen_yalcin: {
    skin: '#d49a76', // Warm tanned Sergen skin tone
    sleeve: '#f8fafc',
    pants: '#0f172a',
    shoes: '#f8fafc',
    hair: '#2a2b32', // Real dark charcoal-brown Sergen hair (with silver temples added below!)
  },
  candas_tolga: {
    skin: '#dba684', // Natural warm Candaş skin tone
    sleeve: '#f8fafc',
    pants: '#111827',
    shoes: '#1e293b',
    hair: '#221814', // Rich dark-brown journalist hair
    glasses: true,
    whistle: true,
  },
  irfan_can: {
    skin: '#e2b090',
    sleeve: '#0f2557',
    pants: '#0f2557',
    shoes: '#facc15',
    hair: '#261b15',
  },
  fatih_terim: {
    skin: '#d9a480',
    sleeve: '#89b4dc', // Iconic Milan baby-blue sweater sleeves!
    pants: '#1e293b',
    shoes: '#271c19',
    hair: '#94a3b8', // Iconic silver-gray Emperor hair!
  },
};

export const UtopyaCharacter3D: React.FC<UtopyaCharacterProps> = ({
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
  boxingGloves = 'none',
  rightHandNode,
  leftHandNode,
}) => {
  const cfg = STYLE_CONFIG[style];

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

  useLayoutEffect(() => {
    drawUtopyaPortraitFace(faceHandle.ctx, style, face);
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
  ]);

  const torsoTex = useMemo(() => {
    switch (style) {
      case 'mike_tyson':
        return getTysonTorsoTexture();
      case 'sergen_yalcin':
        return getBesiktasSergenTexture();
      case 'candas_tolga':
        return getRefereeShirtTexture();
      case 'irfan_can':
        return getFenerIrfanTexture();
      case 'fatih_terim':
        return getFatihMilanSweaterTexture();
    }
  }, [style]);

  const geos = useMemo(() => {
    const wMult = cfg.muscular ? 1.16 : 1.0;
    return {
      head: new RoundedBoxGeometry(0.68, 0.72, 0.66, 5, 0.16),
      torso: new RoundedBoxGeometry(0.86 * wMult, 0.94, 0.46 * wMult, 4, 0.1),
      upperArm: new RoundedBoxGeometry(0.28 * wMult, 0.48, 0.28 * wMult, 3, 0.08),
      foreArm: new RoundedBoxGeometry(0.25 * wMult, 0.44, 0.25 * wMult, 3, 0.07),
      leg: new RoundedBoxGeometry(0.32, 0.88, 0.34, 3, 0.08),
      shoe: new RoundedBoxGeometry(0.34, 0.16, 0.46, 3, 0.05),
      glove: new RoundedBoxGeometry(0.34, 0.32, 0.38, 4, 0.12),
    };
  }, [cfg.muscular]);

  const gloveColor = boxingGloves === 'red' ? '#dc2626' : '#f8fafc';
  const gloveTrim = boxingGloves === 'red' ? '#facc15' : '#0f172a';
  const armOffsetX = cfg.muscular ? 0.62 : 0.56;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* LEGS (pivoted at hip y = 0.94) */}
      <group position={[-0.2, 0.94, 0]} rotation={[lLegPitch, 0, 0]}>
        <mesh position={[0, -0.44, 0]} geometry={geos.leg} castShadow receiveShadow>
          <meshStandardMaterial color={cfg.pants} roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.86, 0.05]} geometry={geos.shoe} castShadow receiveShadow>
          <meshStandardMaterial color={cfg.shoes} roughness={0.45} />
        </mesh>
      </group>
      <group position={[0.2, 0.94, 0]} rotation={[rLegPitch, 0, 0]}>
        <mesh position={[0, -0.44, 0]} geometry={geos.leg} castShadow receiveShadow>
          <meshStandardMaterial color={cfg.pants} roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.86, 0.05]} geometry={geos.shoe} castShadow receiveShadow>
          <meshStandardMaterial color={cfg.shoes} roughness={0.45} />
        </mesh>
      </group>

      {/* UPPER BODY (pivoted at waist y = 0.94) */}
      <group position={[0, 0.94, 0]} rotation={[torsoPitch, torsoYaw, torsoRoll]}>
        {/* Torso */}
        <mesh position={[0, 0.48, 0]} geometry={geos.torso} castShadow receiveShadow>
          <meshStandardMaterial map={torsoTex} roughness={cfg.muscular ? 0.45 : 0.68} />
        </mesh>

        {/* Referee Whistle Lanyard for Candaş Tolga Işık */}
        {cfg.whistle && (
          <group position={[0, 0.72, 0.25]}>
            <mesh position={[-0.08, 0.12, 0]} rotation={[0, 0, 0.42]}>
              <cylinderGeometry args={[0.012, 0.012, 0.28, 8]} />
              <meshStandardMaterial color="#0f172a" roughness={0.8} />
            </mesh>
            <mesh position={[0.08, 0.12, 0]} rotation={[0, 0, -0.42]}>
              <cylinderGeometry args={[0.012, 0.012, 0.28, 8]} />
              <meshStandardMaterial color="#0f172a" roughness={0.8} />
            </mesh>
            <mesh position={[0, -0.02, 0.02]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.045, 0.045, 0.12, 12]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.18} />
            </mesh>
          </group>
        )}

        {/* NECK + HEAD (y = 1.0) */}
        <group position={[0, 1.0, 0]} rotation={[headPitch, headYaw, headRoll]}>
          {/* Neck */}
          <mesh position={[0, 0.05, 0]} castShadow>
            <cylinderGeometry args={[cfg.muscular ? 0.2 : 0.16, cfg.muscular ? 0.23 : 0.18, 0.2, 14]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.55} />
          </mesh>
          {/* Head Base */}
          <mesh position={[0, 0.44, 0]} geometry={geos.head} castShadow receiveShadow>
            <meshStandardMaterial color={cfg.skin} roughness={0.52} />
          </mesh>
          {/* Ears */}
          <mesh position={[-0.36, 0.43, -0.02]} castShadow>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.55} />
          </mesh>
          <mesh position={[0.36, 0.43, -0.02]} castShadow>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.55} />
          </mesh>

          {/* 1024px Animated Portrait Face Plane */}
          <mesh position={[0, 0.44, 0.335]}>
            <planeGeometry args={[0.64, 0.68]} />
            <meshBasicMaterial map={faceHandle.texture} transparent depthWrite={false} />
          </mesh>

          {/* 3D Sculpted Nose Bridge for Realistic Depth */}
          <mesh position={[0, 0.40, 0.345]} castShadow>
            <boxGeometry args={[0.085, 0.12, 0.085]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.52} />
          </mesh>

          {/* Iconic 3D Rectangular Glasses for Candaş Tolga Işık */}
          {cfg.glasses && (
            <group position={[0, 0.49, 0.355]}>
              {/* Left & Right Frame Rings */}
              {[-0.145, 0.145].map((gx, gi) => (
                <group key={gi} position={[gx, 0, 0]}>
                  <mesh>
                    <boxGeometry args={[0.22, 0.13, 0.014]} />
                    <meshBasicMaterial color="#e0f2fe" transparent opacity={0.07} depthWrite={false} />
                  </mesh>
                  {/* Top/Bottom/Left/Right dark rims */}
                  <mesh position={[0, 0.068, 0.008]}>
                    <boxGeometry args={[0.24, 0.022, 0.024]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.35} />
                  </mesh>
                  <mesh position={[0, -0.068, 0.008]}>
                    <boxGeometry args={[0.24, 0.022, 0.024]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.35} />
                  </mesh>
                  <mesh position={[-0.112, 0, 0.008]}>
                    <boxGeometry args={[0.022, 0.15, 0.024]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.35} />
                  </mesh>
                  <mesh position={[0.112, 0, 0.008]}>
                    <boxGeometry args={[0.022, 0.15, 0.024]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.35} />
                  </mesh>
                </group>
              ))}
              {/* Bridge */}
              <mesh position={[0, 0.015, 0.008]}>
                <boxGeometry args={[0.075, 0.022, 0.024]} />
                <meshStandardMaterial color="#0f172a" roughness={0.35} />
              </mesh>
              {/* Side temples */}
              <mesh position={[-0.33, 0.01, -0.18]} rotation={[0, 0.15, 0]}>
                <boxGeometry args={[0.02, 0.022, 0.36]} />
                <meshStandardMaterial color="#0f172a" roughness={0.35} />
              </mesh>
              <mesh position={[0.33, 0.01, -0.18]} rotation={[0, -0.15, 0]}>
                <boxGeometry args={[0.02, 0.022, 0.36]} />
                <meshStandardMaterial color="#0f172a" roughness={0.35} />
              </mesh>
            </group>
          )}

          {/* Hair Styles */}
          {!cfg.bald && (
            <group>
              {/* Main top cap */}
              <mesh position={[0, 0.77, -0.02]} castShadow>
                <boxGeometry args={[0.72, 0.18, 0.7]} />
                <meshStandardMaterial color={cfg.hair} roughness={0.72} />
              </mesh>
              {/* Back hair */}
              <mesh position={[0, 0.56, -0.34]} castShadow>
                <boxGeometry args={[0.7, 0.44, 0.1]} />
                <meshStandardMaterial color={cfg.hair} roughness={0.72} />
              </mesh>
              {/* Side temples */}
              <mesh position={[-0.35, 0.62, -0.08]} castShadow>
                <boxGeometry args={[0.08, 0.28, 0.52]} />
                <meshStandardMaterial color={cfg.hair} roughness={0.72} />
              </mesh>
              <mesh position={[0.35, 0.62, -0.08]} castShadow>
                <boxGeometry args={[0.08, 0.28, 0.52]} />
                <meshStandardMaterial color={cfg.hair} roughness={0.72} />
              </mesh>
              {/* Styled front volume for Fatih Terim (silver combed-back wave) & İrfan Can */}
              {style === 'fatih_terim' && (
                <mesh position={[0, 0.85, 0.06]} rotation={[-0.18, 0, 0]} castShadow>
                  <boxGeometry args={[0.66, 0.14, 0.54]} />
                  <meshStandardMaterial color="#cbd5e1" roughness={0.58} />
                </mesh>
              )}
              {style === 'irfan_can' && (
                <mesh position={[0.06, 0.85, 0.14]} rotation={[-0.14, 0, -0.12]} castShadow>
                  <boxGeometry args={[0.56, 0.13, 0.42]} />
                  <meshStandardMaterial color="#261b15" roughness={0.68} />
                </mesh>
              )}
              {style === 'sergen_yalcin' && (
                <>
                  {/* Short dark swept-up Sergen top + signature silver-gray salt-and-pepper temples! */}
                  <mesh position={[0, 0.85, 0.04]} rotation={[-0.1, 0, 0]} castShadow>
                    <boxGeometry args={[0.62, 0.13, 0.56]} />
                    <meshStandardMaterial color="#27272e" roughness={0.7} />
                  </mesh>
                  <mesh position={[-0.36, 0.60, 0.02]} castShadow>
                    <boxGeometry args={[0.075, 0.22, 0.26]} />
                    <meshStandardMaterial color="#94a3b8" roughness={0.72} />
                  </mesh>
                  <mesh position={[0.36, 0.60, 0.02]} castShadow>
                    <boxGeometry args={[0.075, 0.22, 0.26]} />
                    <meshStandardMaterial color="#94a3b8" roughness={0.72} />
                  </mesh>
                </>
              )}
              {style === 'candas_tolga' && (
                <>
                  {/* Distinctive Candaş Tolga Işık swept side-parted volume top */}
                  <mesh position={[0.05, 0.86, 0.08]} rotation={[-0.14, 0, -0.1]} castShadow>
                    <boxGeometry args={[0.62, 0.15, 0.52]} />
                    <meshStandardMaterial color="#261b15" roughness={0.68} />
                  </mesh>
                  <mesh position={[-0.22, 0.84, 0.12]} rotation={[-0.08, 0, 0.12]} castShadow>
                    <boxGeometry args={[0.24, 0.11, 0.36]} />
                    <meshStandardMaterial color="#1e1510" roughness={0.7} />
                  </mesh>
                </>
              )}
            </group>
          )}
        </group>

        {/* LEFT ARM (viewer right when facing +Z: x = +armOffsetX) */}
        <group position={[armOffsetX, 0.82, 0]} rotation={[lArmPitch, 0, lArmRoll]}>
          <mesh position={[0, -0.22, 0]} geometry={geos.upperArm} castShadow>
            <meshStandardMaterial color={cfg.sleeve} roughness={0.6} />
          </mesh>
          <group position={[0, -0.44, 0]} rotation={[lElbowPitch, 0, 0]}>
            <mesh position={[0, -0.2, 0]} geometry={geos.foreArm} castShadow>
              <meshStandardMaterial
                color={style === 'fatih_terim' ? cfg.sleeve : cfg.skin}
                roughness={0.58}
              />
            </mesh>
            {boxingGloves !== 'none' ? (
              <group position={[0, -0.46, 0.04]}>
                <mesh geometry={geos.glove} castShadow>
                  <meshStandardMaterial color={gloveColor} roughness={0.28} metalness={0.1} />
                </mesh>
                <mesh position={[0, 0.14, 0]}>
                  <cylinderGeometry args={[0.14, 0.15, 0.12, 12]} />
                  <meshStandardMaterial color={gloveTrim} roughness={0.5} />
                </mesh>
              </group>
            ) : (
              <mesh position={[0, -0.44, 0]} castShadow>
                <sphereGeometry args={[0.12, 12, 12]} />
                <meshStandardMaterial color={cfg.skin} roughness={0.55} />
              </mesh>
            )}
            {leftHandNode && <group position={[0, -0.46, 0.08]}>{leftHandNode}</group>}
          </group>
        </group>

        {/* RIGHT ARM (viewer left when facing +Z: x = -armOffsetX) */}
        <group position={[-armOffsetX, 0.82, 0]} rotation={[rArmPitch, 0, rArmRoll]}>
          <mesh position={[0, -0.22, 0]} geometry={geos.upperArm} castShadow>
            <meshStandardMaterial color={cfg.sleeve} roughness={0.6} />
          </mesh>
          <group position={[0, -0.44, 0]} rotation={[rElbowPitch, 0, 0]}>
            <mesh position={[0, -0.2, 0]} geometry={geos.foreArm} castShadow>
              <meshStandardMaterial
                color={style === 'fatih_terim' ? cfg.sleeve : cfg.skin}
                roughness={0.58}
              />
            </mesh>
            {boxingGloves !== 'none' ? (
              <group position={[0, -0.46, 0.04]}>
                <mesh geometry={geos.glove} castShadow>
                  <meshStandardMaterial color={gloveColor} roughness={0.28} metalness={0.1} />
                </mesh>
                <mesh position={[0, 0.14, 0]}>
                  <cylinderGeometry args={[0.14, 0.15, 0.12, 12]} />
                  <meshStandardMaterial color={gloveTrim} roughness={0.5} />
                </mesh>
              </group>
            ) : (
              <mesh position={[0, -0.44, 0]} castShadow>
                <sphereGeometry args={[0.12, 12, 12]} />
                <meshStandardMaterial color={cfg.skin} roughness={0.55} />
              </mesh>
            )}
            {rightHandNode && <group position={[0, -0.46, 0.08]}>{rightHandNode}</group>}
          </group>
        </group>
      </group>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/*  4. CHAMPIONSHIP BOXING RING 3D (`BoxingRing3D`)                           */
/* -------------------------------------------------------------------------- */

export const BoxingRing3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => {
  const apronTex = useMemo(() => getRingApronTexture(), []);
  const size = 6.4;
  const half = size / 2;
  const matY = 0.85;
  const postH = 1.95;

  const corners: Array<{pos: [number, number]; color: string}> = [
    {pos: [-half + 0.18, -half + 0.18], color: '#dc2626'},
    {pos: [half - 0.18, -half + 0.18], color: '#2563eb'},
    {pos: [-half + 0.18, half - 0.18], color: '#f8fafc'},
    {pos: [half - 0.18, half - 0.18], color: '#f8fafc'},
  ];

  const ropeHeights = [matY + 0.45, matY + 0.92, matY + 1.38];
  const ropeColors = ['#dc2626', '#f8fafc', '#2563eb'];

  return (
    <group position={position}>
      {/* Ring Platform Base + Printed Apron */}
      <mesh position={[0, matY / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[size, matY, size]} />
        <meshStandardMaterial map={apronTex} roughness={0.75} />
      </mesh>
      {/* Top Padded Canvas Mat */}
      <mesh position={[0, matY + 0.03, 0]} receiveShadow>
        <boxGeometry args={[size - 0.08, 0.06, size - 0.08]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.85} />
      </mesh>
      {/* Center Boxing Ring Emblem Circle */}
      <mesh position={[0, matY + 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.05, 1.28, 36]} />
        <meshBasicMaterial color="#dc2626" />
      </mesh>

      {/* 4 Corner Steel Posts + Turnbuckle Pads */}
      {corners.map((c, idx) => (
        <group key={idx} position={[c.pos[0], matY, c.pos[1]]}>
          <mesh position={[0, postH / 2, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.12, postH, 14]} />
            <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.3} />
          </mesh>
          <mesh position={[0, postH * 0.52, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 1.25, 14]} />
            <meshStandardMaterial color={c.color} roughness={0.45} />
          </mesh>
          <mesh position={[0, postH + 0.05, 0]}>
            <sphereGeometry args={[0.13, 12, 12]} />
            <meshStandardMaterial color="#facc15" metalness={0.7} roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* 3 Taut Ring Ropes on Back, Left & Right (Front has only lower rope so faces never get blocked!) */}
      {ropeHeights.map((ry, rIdx) => {
        const span = size - 0.36;
        const rCol = ropeColors[rIdx];
        return (
          <group key={rIdx}>
            {/* Back rope */}
            <mesh position={[0, ry, -half + 0.18]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.035, 0.035, span, 10]} />
              <meshStandardMaterial color={rCol} roughness={0.5} />
            </mesh>
            {/* Left rope */}
            <mesh position={[-half + 0.18, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.035, 0.035, span, 10]} />
              <meshStandardMaterial color={rCol} roughness={0.5} />
            </mesh>
            {/* Right rope */}
            <mesh position={[half - 0.18, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.035, 0.035, span, 10]} />
              <meshStandardMaterial color={rCol} roughness={0.5} />
            </mesh>
            {/* Front lower rope only (keeps fighter faces 100% clear for portrait camera!) */}
            {rIdx === 0 && (
              <mesh position={[0, ry, half - 0.18]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.035, 0.035, span, 10]} />
                <meshStandardMaterial color={rCol} roughness={0.5} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Overhead Championship Truss Light Rig (high at y=5.6 so it frames top cleanly) */}
      <group position={[0, 5.6, 0]}>
        <mesh>
          <boxGeometry args={[4.4, 0.18, 4.4]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[3.6, 0.08, 3.6]} />
          <meshBasicMaterial color="#fef9c3" />
        </mesh>
      </group>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/*  5. VIRAL DANCING GIANT BUG 3D (`ViralBug3D`)                              */
/* -------------------------------------------------------------------------- */

export interface ViralBugProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  time: number;
  seed: number;
  sprayedProgress: number; // 0 = healthy viral dancing bug, 0..1 = hit by spray & flipping!
}

export const ViralBug3D: React.FC<ViralBugProps> = ({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  time,
  seed,
  sprayedProgress,
}) => {
  const sp = clamp(sprayedProgress, 0, 1);
  // Viral spinning dancing roach wobble when healthy; belly-up twitch when sprayed!
  const danceBob = sp < 0.05 ? Math.abs(Math.sin(time * 9.5 + seed)) * 0.22 : 0;
  const danceTilt = sp < 0.05 ? Math.sin(time * 8.0 + seed) * 0.28 : 0;
  const danceSpin = sp < 0.05 ? Math.sin(time * 3.8 + seed) * 0.55 : sp * Math.PI * 2.5;
  const flipZ = sp * Math.PI; // Flips belly-up onto back!
  const popArcY = Math.sin(sp * Math.PI) * 0.95; // Pops into the air when sprayed!
  const twitch = sp > 0.2 ? Math.sin(time * 38 + seed) * 0.38 : Math.sin(time * 16 + seed) * 0.25;

  return (
    <group
      position={[position[0], position[1] + danceBob + popArcY + (sp > 0.5 ? 0.34 : 0.42), position[2]]}
      rotation={[rotation[0], rotation[1] + danceSpin, rotation[2] + danceTilt + flipZ]}
      scale={scale}
    >
      {/* Glossy Segmented Chestnut-Brown Exoskeleton Body */}
      <mesh position={[0, 0, 0]} scale={[0.92, 0.58, 1.48]} castShadow>
        <sphereGeometry args={[0.42, 18, 16]} />
        <meshStandardMaterial color="#5b2c13" roughness={0.18} metalness={0.35} />
      </mesh>
      {/* Wing Casing Mid-Ridge */}
      <mesh position={[0, 0.16, -0.08]} scale={[0.82, 0.36, 1.25]} castShadow>
        <sphereGeometry args={[0.38, 16, 12]} />
        <meshStandardMaterial color="#7c3a18" roughness={0.14} metalness={0.42} />
      </mesh>
      {/* Thorax Collar */}
      <mesh position={[0, 0.06, 0.42]} scale={[0.84, 0.62, 0.72]} castShadow>
        <sphereGeometry args={[0.32, 14, 12]} />
        <meshStandardMaterial color="#3e1b0a" roughness={0.22} metalness={0.3} />
      </mesh>
      {/* Head + Goofy Bulging Viral Meme Eyes */}
      <group position={[0, 0.04, 0.66]}>
        <mesh scale={[0.85, 0.78, 0.78]} castShadow>
          <sphereGeometry args={[0.24, 14, 12]} />
          <meshStandardMaterial color="#2a1106" roughness={0.25} />
        </mesh>
        {/* Bulging White-Black Cartoon-Viral Eyes */}
        {[-0.12, 0.12].map((ex, ei) => (
          <group key={ei} position={[ex, 0.09, 0.14]}>
            <mesh>
              <sphereGeometry args={[0.088, 12, 12]} />
              <meshStandardMaterial color={sp > 0.3 ? '#fef08a' : '#ffffff'} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0, 0.068]}>
              <sphereGeometry args={[0.042, 10, 10]} />
              <meshBasicMaterial color="#09090b" />
            </mesh>
          </group>
        ))}
        {/* Long Whippy Oscillating Antennae */}
        {[-1, 1].map((side) => (
          <group
            key={side}
            position={[side * 0.1, 0.14, 0.16]}
            rotation={[0.35 + Math.sin(time * 14 + seed + side) * 0.25, side * 0.42, side * 0.28]}
          >
            <mesh position={[0, 0.26, 0.12]} rotation={[0.45, 0, 0]}>
              <cylinderGeometry args={[0.012, 0.022, 0.56, 8]} />
              <meshStandardMaterial color="#2a1106" roughness={0.35} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 6 Articulated Frantically Kicking Bug Legs */}
      {[-0.3, 0.02, 0.32].map((lz, lIdx) => (
        <React.Fragment key={lIdx}>
          {[-1, 1].map((side) => {
            const kick = twitch * (lIdx % 2 === 0 ? 1 : -1) * side;
            return (
              <group
                key={`${lIdx}_${side}`}
                position={[side * 0.32, -0.06, lz]}
                rotation={[kick, 0, side * (0.45 + Math.abs(kick) * 0.35)]}
              >
                <mesh position={[side * 0.22, -0.1, 0]} rotation={[0, 0, side * 0.7]}>
                  <cylinderGeometry args={[0.024, 0.032, 0.46, 8]} />
                  <meshStandardMaterial color="#2a1106" roughness={0.35} />
                </mesh>
              </group>
            );
          })}
        </React.Fragment>
      ))}

      {/* Dizzy Stars & Green Spray Sparkles when Sprayed! */}
      {sp > 0.2 && (
        <group position={[0, -0.58, 0]} rotation={[0, time * 5.2, 0]}>
          {[0, 1, 2].map((s) => {
            const a = (s * Math.PI * 2) / 3;
            return (
              <mesh key={s} position={[Math.cos(a) * 0.44, 0, Math.sin(a) * 0.44]}>
                <octahedronGeometry args={[0.085, 0]} />
                <meshBasicMaterial color="#fde047" />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/*  6. 3D BUG SPRAY AEROSOL CAN + VOLUMETRIC MIST (`BugSprayCan3D`)           */
/* -------------------------------------------------------------------------- */

export const BugSprayCan3D: React.FC<{sprayIntensity: number; time: number}> = ({
  sprayIntensity,
  time,
}) => {
  const canTex = useMemo(() => getSprayCanTexture(), []);
  const s = clamp(sprayIntensity, 0, 1);

  // Compensate for arm pitched forward ~-1.45 rad so the spray can stands upright
  // and its green aerosol mist shoots FORWARD (+Z) and SLIGHTLY DOWNWARD onto the bug!
  return (
    <group rotation={[1.45, 0, 0]}>
      {/* Aerosol Cylinder Can */}
      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.105, 0.105, 0.44, 18]} />
        <meshStandardMaterial map={canTex} roughness={0.32} metalness={0.22} />
      </mesh>
      {/* Metallic Dome Top */}
      <mesh position={[0, 0.33, 0]}>
        <sphereGeometry args={[0.105, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* White Press-Button Nozzle */}
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.04, 0.044, 0.08, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>

      {/* Volumetric Vivid Green-White Aerosol Spray Mist Cone aimed FORWARD-DOWNWARD at the bug! */}
      {s > 0.03 && (
        <group position={[0, 0.44, 0.06]} rotation={[1.92, 0, 0]}>
          {/* Inner fast mist core */}
          <mesh position={[0, 0.85 * s, 0]}>
            <coneGeometry args={[0.48 * s, 1.7 * s, 16, 1, true]} />
            <meshBasicMaterial
              color="#bef264"
              transparent
              opacity={0.58 * s}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          {/* Expanding puff cloud spheres */}
          {[0.34, 0.72, 1.15, 1.58, 1.96].map((dist, idx) => {
            const pulse = 0.88 + Math.sin(time * 28 + idx * 1.9) * 0.18;
            return (
              <mesh
                key={idx}
                position={[
                  Math.sin(time * 19 + idx * 2.4) * 0.1 * dist,
                  dist * s,
                  Math.cos(time * 22 + idx * 1.7) * 0.1 * dist,
                ]}
              >
                <sphereGeometry args={[(0.14 + dist * 0.21) * s * pulse, 12, 10]} />
                <meshBasicMaterial
                  color={idx % 2 === 0 ? '#ecfccb' : '#a3e635'}
                  transparent
                  opacity={(0.62 - idx * 0.09) * s}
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
/*  7. MILAN BOULEVARD ARCHWAY OVERLAY (`MilanBoulevardSet3D`)                */
/* -------------------------------------------------------------------------- */

export const MilanBoulevardSet3D: React.FC = () => {
  const pillarsZ = [-10, -6.5, -3.0, 0.5, 4.0];

  return (
    <group>
      {/* Classic European Cobblestone Avenue Runner (elevated cleanly to y=0.08 to eliminate Z-fighting!) */}
      <mesh position={[0, 0.04, -3.5]} receiveShadow>
        <boxGeometry args={[7.2, 0.08, 26]} />
        <meshStandardMaterial color="#c4b5a0" roughness={0.9} />
      </mesh>
      {/* Subtle Milanese Sandstone Center Crosswalk Strips */}
      {[-11, -7, -3, 1, 5].map((cz, ci) => (
        <mesh key={ci} position={[0, 0.085, cz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6.6, 0.45]} />
          <meshStandardMaterial color="#ded3c0" roughness={0.88} />
        </mesh>
      ))}
      {/* Warm Cream-Sandstone Milanese Sidewalk Curbs */}
      {[-4.1, 4.1].map((sx, si) => (
        <mesh key={si} position={[sx, 0.14, -3.5]} receiveShadow>
          <boxGeometry args={[1.6, 0.24, 26]} />
          <meshStandardMaterial color="#ece1cf" roughness={0.85} />
        </mesh>
      ))}

      {/* Elegant Galleria-Style Cream Colonnade Columns & Vintage Milan Lampposts */}
      {[-4.2, 4.2].map((cx, sIdx) => (
        <group key={sIdx}>
          {/* Upper Entablature Cornice Beam */}
          <mesh position={[cx, 5.2, -3.5]} castShadow>
            <boxGeometry args={[0.95, 0.65, 20]} />
            <meshStandardMaterial color="#ede3d2" roughness={0.78} />
          </mesh>
          {pillarsZ.map((pz, pIdx) => (
            <group key={pIdx} position={[cx, 0, pz]}>
              {/* Classical Column */}
              <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.26, 0.3, 4.8, 14]} />
                <meshStandardMaterial color="#f3eadb" roughness={0.75} />
              </mesh>
              <mesh position={[0, 0.25, 0]}>
                <boxGeometry args={[0.74, 0.45, 0.74]} />
                <meshStandardMaterial color="#ddd0bc" roughness={0.82} />
              </mesh>
              {/* Warm Vintage Milan Street Lamp on Alternating Columns */}
              {pIdx % 2 === 1 && (
                <group position={[cx > 0 ? -0.65 : 0.65, 3.6, 0]}>
                  <mesh>
                    <boxGeometry args={[0.55, 0.08, 0.08]} />
                    <meshStandardMaterial color="#1f2937" metalness={0.65} roughness={0.35} />
                  </mesh>
                  <mesh position={[cx > 0 ? -0.22 : 0.22, 0.16, 0]}>
                    <sphereGeometry args={[0.16, 12, 12]} />
                    <meshBasicMaterial color="#fef08a" />
                  </mesh>
                </group>
              )}
            </group>
          ))}
        </group>
      ))}
    </group>
  );
};
