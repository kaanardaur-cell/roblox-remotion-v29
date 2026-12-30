import React, {useEffect, useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type FighterStyle = 'mike_tyson' | 'sergen_yalcin' | 'candas_coach';

export interface FighterFaceParams {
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
  sweatLevel?: number; // 0..1 (glistening animated sweat drops!)
  sweatTime?: number; // seconds for falling drops
  bruiseLevel?: number; // 0..1 (swollen cheek bruise after Tyson punches!)
  koStunned?: number; // 0..1 (dazed X-eyes when Tyson is knocked out!)
  goldenEyes?: number; // 0..1 (Sergen's Round 3 Denizli Free-Kick ultra-instinct glow!)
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
/*  1. SHARED MODULE-LEVEL GEOMETRIES (ZERO GPU LEAKS)                        */
/* -------------------------------------------------------------------------- */

const BOXER_GEOS = {
  head: new RoundedBoxGeometry(0.68, 0.72, 0.66, 5, 0.16),
  torsoNormal: new RoundedBoxGeometry(0.86, 0.94, 0.46, 4, 0.1),
  torsoMuscular: new RoundedBoxGeometry(1.02, 0.96, 0.54, 4, 0.12),
  upperArmNormal: new RoundedBoxGeometry(0.28, 0.48, 0.28, 3, 0.08),
  upperArmMuscular: new RoundedBoxGeometry(0.34, 0.48, 0.34, 3, 0.09),
  foreArmNormal: new RoundedBoxGeometry(0.25, 0.44, 0.25, 3, 0.07),
  foreArmMuscular: new RoundedBoxGeometry(0.30, 0.44, 0.30, 3, 0.08),
  leg: new RoundedBoxGeometry(0.32, 0.88, 0.34, 3, 0.08),
  shoe: new RoundedBoxGeometry(0.34, 0.16, 0.46, 3, 0.05),
  glove: new RoundedBoxGeometry(0.35, 0.33, 0.39, 4, 0.13),
};

/* -------------------------------------------------------------------------- */
/*  2. PROCEDURAL 512/1024PX COSTUME, STAGE & ARENA TEXTURES                  */
/* -------------------------------------------------------------------------- */

function getTysonTorsoTex(): THREE.CanvasTexture {
  const key = 'tvs_tyson_torso';
  const c0 = texCache.get(key);
  if (c0) return c0;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#5c3824';
  ctx.fillRect(0, 0, 512, 512);

  for (const cx of [158, 354]) {
    const pec = ctx.createRadialGradient(cx, 148, 16, cx, 160, 110);
    pec.addColorStop(0, 'rgba(146, 92, 60, 0.62)');
    pec.addColorStop(0.7, 'rgba(72, 42, 26, 0.15)');
    pec.addColorStop(1, 'rgba(26, 12, 6, 0.45)');
    ctx.fillStyle = pec;
    ctx.beginPath();
    ctx.ellipse(cx, 160, 100, 78, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(24, 12, 6, 0.5)';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(256, 86);
  ctx.lineTo(256, 420);
  ctx.stroke();

  for (let row = 0; row < 3; row++) {
    const ay = 264 + row * 56;
    for (const ax of [196, 316]) {
      const ab = ctx.createRadialGradient(ax, ay, 8, ax, ay, 48);
      ab.addColorStop(0, 'rgba(136, 84, 54, 0.45)');
      ab.addColorStop(1, 'rgba(28, 14, 6, 0.34)');
      ctx.fillStyle = ab;
      ctx.beginPath();
      ctx.ellipse(ax, ay, 46, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Clean skin bottom (3D IRON MIKE trunks waistband mesh sits cleanly on waist with zero top-edge UV bleed!)
  ctx.fillStyle = '#5c3824';
  ctx.fillRect(0, 434, 512, 78);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

function getSergenBoxerTex(): THREE.CanvasTexture {
  const key = 'tvs_sergen_bjk10';
  const c0 = texCache.get(key);
  if (c0) return c0;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const stripes = 6;
  const sw = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#f8fafc' : '#0f172a';
    ctx.fillRect(i * sw, 0, sw + 1, 512);
  }
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(186, 0);
  ctx.lineTo(256, 72);
  ctx.lineTo(326, 0);
  ctx.closePath();
  ctx.fill();

  // Red BJK badge
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.roundRect(336, 86, 56, 64, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 22px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BJK', 364, 118);

  // SERGEN banner + #10
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(104, 168, 304, 56);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 5;
  ctx.strokeRect(104, 168, 304, 56);
  ctx.fillStyle = '#facc15';
  ctx.font = '900 40px "Arial Black", sans-serif';
  ctx.fillText('SERGEN', 256, 198);

  ctx.font = '900 144px "Arial Black", sans-serif';
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#0f172a';
  ctx.strokeText('10', 256, 326);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('10', 256, 326);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

function getCandasCoachTex(): THREE.CanvasTexture {
  const key = 'tvs_candas_coach';
  const c0 = texCache.get(key);
  if (c0) return c0;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Sleek black boxing cornerman coach tracksuit with white-gold side stripes!
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(20, 0, 18, 512);
  ctx.fillRect(474, 0, 18, 512);
  ctx.fillStyle = '#334155';
  ctx.fillRect(250, 0, 12, 512);

  // Gold COACH crest
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.roundRect(334, 96, 74, 62, 10);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 22px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KOÇ', 371, 128);

  // Bold CANDAŞ chest banner (positioned cleanly below shorter cornerman towel tails!)
  ctx.fillStyle = '#020617';
  ctx.fillRect(76, 286, 360, 74);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.strokeRect(76, 286, 360, 74);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px "Arial Black", sans-serif';
  ctx.fillText('KOÇ CANDAŞ', 256, 324);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

function getPpvBackdropTex(): THREE.CanvasTexture {
  const key = 'tvs_ppv_backdrop';
  const c0 = texCache.get(key);
  if (c0) return c0;

  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, 1024, 512);
  g.addColorStop(0, '#450a0a');
  g.addColorStop(0.5, '#0f172a');
  g.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);

  // Diagonal championship gold light streaks
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.16)';
  ctx.lineWidth = 18;
  for (let i = -2; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 180, 0);
    ctx.lineTo(i * 180 + 260, 512);
    ctx.stroke();
  }

  // Center PPV title sized cleanly inside the red/gold light columns in 9:16!
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#facc15';
  ctx.font = '900 28px "Arial Black", sans-serif';
  ctx.fillText('★ FACE-OFF • MAIN EVENT ★', 512, 154);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px "Arial Black", sans-serif';
  ctx.fillText('TYSON  vs  SERGEN', 512, 214);

  // Subtle sponsor grid below
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.font = '900 20px "Arial Black", sans-serif';
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      const txt = (row + col) % 2 === 0 ? 'PPV LIVE' : '3. RAUNT';
      ctx.fillText(txt, 140 + col * 186, 294 + row * 64);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

function getArenaApronTex(): THREE.CanvasTexture {
  const key = 'tvs_arena_apron';
  const c0 = texCache.get(key);
  if (c0) return c0;

  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, 1024, 256);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 1024, 28);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 228, 1024, 28);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 72px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TYSON vs SERGEN', 512, 128);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

function getJumbotronTex(label: string, accent: string): THREE.CanvasTexture {
  const key = `tvs_jumbo_${label}_${accent}`;
  const c0 = texCache.get(key);
  if (c0) return c0;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 220;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, 512, 220);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, 496, 204);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 28px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TYSON  vs  SERGEN', 256, 54);

  ctx.fillStyle = accent;
  ctx.font = '900 84px "Arial Black", sans-serif';
  ctx.fillText(label, 256, 146);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

function getDarkArenaCrowdTex(): THREE.CanvasTexture {
  const key = 'tvs_arena_crowd';
  const c0 = texCache.get(key);
  if (c0) return c0;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#070913';
  ctx.fillRect(0, 0, 512, 256);

  const colors = ['#475569', '#64748b', '#991b1b', '#eab308', '#e2e8f0', '#334155'];
  for (let row = 0; row < 14; row++) {
    const ry = 12 + row * 17;
    for (let col = 0; col < 40; col++) {
      const rx = 6 + col * 12.6 + (row % 2) * 6;
      const isFlash = (row * 19 + col * 13) % 37 === 0;
      ctx.fillStyle = isFlash ? '#fef9c3' : colors[(row * 23 + col * 11) % colors.length];
      ctx.beginPath();
      ctx.arc(rx, ry, isFlash ? 5.2 : 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/* -------------------------------------------------------------------------- */
/*  3. 1024x1024 ULTRA-REALISTIC FIGHTER & COACH FACE ENGINE                  */
/* -------------------------------------------------------------------------- */

function drawFighterFace(
  ctx: CanvasRenderingContext2D,
  style: FighterStyle,
  f: FighterFaceParams,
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
  const sweat = clamp(f.sweatLevel ?? 0, 0, 1);
  const sweatT = f.sweatTime ?? 0;
  const bruise = clamp(f.bruiseLevel ?? 0, 0, 1);
  const koStunned = clamp(f.koStunned ?? 0, 0, 1);
  const goldenEyes = clamp(f.goldenEyes ?? 0, 0, 1);
  const isDarkSkin = style === 'mike_tyson';

  // --- 1. Eye socket depth & forehead specular ---
  for (const cx of [leftEyeX, rightEyeX]) {
    const sock = ctx.createRadialGradient(cx, eyeYPos + 5, 16, cx, eyeYPos + 7, 64);
    sock.addColorStop(0, isDarkSkin ? 'rgba(18, 8, 4, 0.44)' : 'rgba(116, 64, 44, 0.25)');
    sock.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sock;
    ctx.beginPath();
    ctx.ellipse(cx, eyeYPos + 7, 64, 46, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const foreHi = ctx.createRadialGradient(256, 112, 12, 256, 112, 120);
  foreHi.addColorStop(0, isDarkSkin ? 'rgba(255, 224, 194, 0.20)' : 'rgba(255, 240, 224, 0.26)');
  foreHi.addColorStop(1, 'rgba(255, 240, 224, 0)');
  ctx.fillStyle = foreHi;
  ctx.beginPath();
  ctx.ellipse(256, 112, 116, 56, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- 2. ICONIC MIKE TYSON TRIBAL FACE TATTOO ---
  if (style === 'mike_tyson') {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 12, 16, 0.90)';
    ctx.beginPath();
    ctx.moveTo(304, 132);
    ctx.bezierCurveTo(368, 124, 434, 150, 454, 214);
    ctx.bezierCurveTo(464, 258, 436, 316, 380, 338);
    ctx.bezierCurveTo(362, 346, 344, 340, 334, 326);
    ctx.bezierCurveTo(376, 316, 418, 274, 412, 220);
    ctx.bezierCurveTo(408, 178, 366, 158, 314, 158);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(396, 150);
    ctx.quadraticCurveTo(446, 122, 478, 154);
    ctx.quadraticCurveTo(444, 154, 414, 178);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(410, 286);
    ctx.quadraticCurveTo(458, 294, 472, 338);
    ctx.quadraticCurveTo(436, 322, 396, 312);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // --- 3. Character Beards, Stubble & Bruises ---
  if (style === 'sergen_yalcin') {
    // Sergen laugh lines
    ctx.strokeStyle = 'rgba(110, 58, 36, 0.36)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(188, 294);
    ctx.quadraticCurveTo(164, 344, 168, 392);
    ctx.moveTo(324, 294);
    ctx.quadraticCurveTo(348, 344, 344, 392);
    ctx.stroke();

    // Salt-and-pepper goatee + jaw stubble
    const jawGrad = ctx.createRadialGradient(256, 412, 46, 256, 400, 178);
    jawGrad.addColorStop(0, 'rgba(38, 36, 42, 0.60)');
    jawGrad.addColorStop(0.55, 'rgba(48, 44, 50, 0.34)');
    jawGrad.addColorStop(1, 'rgba(48, 44, 50, 0)');
    ctx.fillStyle = jawGrad;
    ctx.beginPath();
    ctx.ellipse(256, 404, 174, 96, 0, 0, Math.PI * 2);
    ctx.fill();

    const goateeGrad = ctx.createRadialGradient(256, 426, 20, 256, 418, 96);
    goateeGrad.addColorStop(0, 'rgba(30, 28, 34, 0.84)');
    goateeGrad.addColorStop(0.75, 'rgba(44, 42, 50, 0.56)');
    goateeGrad.addColorStop(1, 'rgba(44, 42, 50, 0)');
    ctx.fillStyle = goateeGrad;
    ctx.beginPath();
    ctx.ellipse(256, 422, 92, 62, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 250; i++) {
      const ang = ((i * 137.5) % 360) * (Math.PI / 180);
      const rad = Math.sqrt(((i * 53) % 100) / 100);
      const gx = 256 + Math.cos(ang) * rad * 156;
      const gy = 406 + Math.sin(ang) * rad * 72;
      if (gy < 350 && Math.abs(gx - 256) < 62) continue;
      ctx.strokeStyle = i % 4 === 0 ? 'rgba(210, 218, 228, 0.68)' : 'rgba(22, 20, 26, 0.72)';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + 6.5);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(28, 26, 32, 0.86)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(186, 332);
    ctx.quadraticCurveTo(256, 312, 326, 332);
    ctx.stroke();

    // Swollen Cheek Bruise & Band-Aid during Rounds 1-2!
    if (bruise > 0.05) {
      const br = ctx.createRadialGradient(132, 276, 10, 132, 276, 62);
      br.addColorStop(0, `rgba(126, 34, 206, ${0.58 * bruise})`);
      br.addColorStop(0.55, `rgba(220, 38, 38, ${0.42 * bruise})`);
      br.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = br;
      ctx.beginPath();
      ctx.ellipse(132, 276, 58, 36, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === 'candas_coach') {
    // Full neatly trimmed Candaş journalist/coach beard
    const bGrad = ctx.createLinearGradient(0, 290, 0, 488);
    bGrad.addColorStop(0, 'rgba(42, 30, 24, 0.54)');
    bGrad.addColorStop(0.45, 'rgba(34, 24, 18, 0.86)');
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

    ctx.lineCap = 'round';
    for (let i = 0; i < 230; i++) {
      const u = ((i * 37) % 230) / 230;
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
    ctx.strokeStyle = 'rgba(26, 18, 14, 0.92)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(182, 326);
    ctx.quadraticCurveTo(256, 306, 330, 326);
    ctx.stroke();
  } else if (style === 'mike_tyson') {
    ctx.fillStyle = 'rgba(18, 12, 10, 0.36)';
    ctx.beginPath();
    ctx.ellipse(256, 422, 68, 42, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glabella furrow
  if (f.browFurrow > 0.08) {
    ctx.strokeStyle = isDarkSkin
      ? `rgba(14, 6, 2, ${0.64 * f.browFurrow})`
      : `rgba(94, 48, 34, ${0.52 * f.browFurrow})`;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(243, 146);
    ctx.lineTo(246, 184);
    ctx.moveTo(269, 146);
    ctx.lineTo(266, 184);
    ctx.stroke();
  }

  // --- 4. Nose shadow & nostrils ---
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

  // --- 5. Eyes (Normal / Golden Ultra-Instinct / KO X-Eyes!) ---
  const drawEye = (cx: number, isRight: boolean) => {
    if (koStunned > 0.45) {
      // Hilarious Knocked-Out X-Eyes on Mike Tyson!
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 26, eyeYPos - 24);
      ctx.lineTo(cx + 26, eyeYPos + 24);
      ctx.moveTo(cx + 26, eyeYPos - 24);
      ctx.lineTo(cx - 26, eyeYPos + 24);
      ctx.stroke();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 5;
      ctx.stroke();
      return;
    }

    const dir = isRight ? 1 : -1;
    const eyeW = 37 + eyeWide * 4;
    const baseH = 26 + eyeWide * 14;
    const upperClose = clamp(blink + squint * 0.34 - eyeWide * 0.22, 0, 1);
    const lowerRise = clamp(squint * 0.56 + smilePos * 0.22 - eyeWide * 0.18, 0, 0.85);
    const openFrac = clamp(1 - upperClose - lowerRise * 0.5, 0, 1);

    if (openFrac < 0.14) {
      ctx.strokeStyle = '#181210';
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(cx - eyeW + 4, eyeYPos + 6);
      ctx.quadraticCurveTo(cx, eyeYPos + 6 - squint * 18, cx + eyeW - 4, eyeYPos + 6);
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

    ctx.fillStyle = goldenEyes > 0.3 ? '#fef08a' : '#ffffff';
    ctx.fillRect(cx - eyeW - 6, eyeYPos - baseH - 12, eyeW * 2 + 12, baseH * 2 + 24);

    const irisX = cx + lookDx;
    const irisY = eyeYPos + 1 + lookDy;
    ctx.fillStyle = goldenEyes > 0.3 ? '#f59e0b' : isDarkSkin ? '#261810' : '#3d281a';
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

  // --- 6. Eyebrows ---
  const drawBrow = (cx: number, isRight: boolean, lift: number) => {
    const dir = isRight ? 1 : -1;
    const baseLift = -lift * 16;
    const furrowDrop = f.browFurrow * 16;
    ctx.strokeStyle = '#1b1614';
    ctx.lineWidth = 14.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - dir * 36, 160 + baseLift + furrowDrop);
    ctx.quadraticCurveTo(cx, 148 + baseLift - Math.abs(lift) * 4, cx + dir * 42, 160 + baseLift - furrowDrop * 0.25);
    ctx.stroke();
  };
  drawBrow(leftEyeX, false, f.browL);
  drawBrow(rightEyeX, true, f.browR);

  // --- 7. Lip-Synced Mouth (with Mike Tyson's iconic tooth gap!) ---
  const mouthY = 368;
  const halfW = 54 + f.mouthWidth * 18 + smilePos * 12;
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
    if (style === 'mike_tyson') {
      ctx.fillStyle = '#381016';
      ctx.fillRect(252.5, mouthY - 10, 7, 17); // Iconic Tyson front-tooth gap!
    }
    ctx.fillStyle = '#be4b5a';
    ctx.beginPath();
    ctx.ellipse(256, mouthY + openH * 0.85 + 10, halfW * 0.56, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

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

  // --- 8. ANIMATED GLISTENING SWEAT DROPS (Sergen sweating at Face-Off & Rounds!) ---
  if (sweat > 0.08) {
    const drops = [
      {x: 108, baseY: 96, speed: 78, scale: 1.32, phase: 0.0},
      {x: 404, baseY: 92, speed: 88, scale: 1.38, phase: 0.35},
      {x: 368, baseY: 122, speed: 66, scale: 1.08, phase: 0.68},
      {x: 146, baseY: 118, speed: 72, scale: 1.02, phase: 0.85},
    ];
    for (const d of drops) {
      const cyc = (sweatT * 1.15 + d.phase) % 1;
      const dy = d.baseY + cyc * d.speed;
      const alpha = sweat * (1 - Math.max(0, (cyc - 0.78) / 0.22));
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(d.x, dy);
      ctx.scale(d.scale, d.scale);
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.quadraticCurveTo(18, 8, 0, 24);
      ctx.quadraticCurveTo(-18, 8, 0, -20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f0f9ff';
      ctx.beginPath();
      ctx.arc(-4.5, 4, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/*  4. 3D FIGHTER / COACH CHARACTER COMPONENT (`TysonSergenCharacter3D`)      */
/* -------------------------------------------------------------------------- */

export interface TysonSergenCharacterProps {
  style: FighterStyle;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  face: FighterFaceParams;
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
  boxingGloves?: 'none' | 'red' | 'white' | 'gold';
  koStarsTime?: number; // > 0 renders spinning KO stars above head!
  rightHandNode?: React.ReactNode;
}

const F_CFG: Record<
  FighterStyle,
  {
    skin: string;
    sleeve: string;
    pants: string;
    shoes: string;
    hair: string;
    bald?: boolean;
    muscular?: boolean;
    glasses?: boolean;
    coachTowel?: boolean;
  }
> = {
  mike_tyson: {
    skin: '#5c3824',
    sleeve: '#5c3824',
    pants: '#09090b',
    shoes: '#111827',
    hair: '#111827',
    bald: true,
    muscular: true,
  },
  sergen_yalcin: {
    skin: '#d49a76',
    sleeve: '#f8fafc',
    pants: '#0f172a',
    shoes: '#f8fafc',
    hair: '#2a2b32',
  },
  candas_coach: {
    skin: '#dba684',
    sleeve: '#111827',
    pants: '#0f172a',
    shoes: '#1e293b',
    hair: '#221814',
    glasses: true,
    coachTowel: true,
  },
};

export const TysonSergenCharacter3D: React.FC<TysonSergenCharacterProps> = ({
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
  koStarsTime = 0,
  rightHandNode,
}) => {
  const cfg = F_CFG[style];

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
    drawFighterFace(faceHandle.ctx, style, face);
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
    face.sweatLevel,
    face.sweatTime,
    face.bruiseLevel,
    face.koStunned,
    face.goldenEyes,
  ]);

  const torsoTex = useMemo(() => {
    if (style === 'mike_tyson') return getTysonTorsoTex();
    if (style === 'sergen_yalcin') return getSergenBoxerTex();
    return getCandasCoachTex();
  }, [style]);

  const torsoGeo = cfg.muscular ? BOXER_GEOS.torsoMuscular : BOXER_GEOS.torsoNormal;
  const upperArmGeo = cfg.muscular ? BOXER_GEOS.upperArmMuscular : BOXER_GEOS.upperArmNormal;
  const foreArmGeo = cfg.muscular ? BOXER_GEOS.foreArmMuscular : BOXER_GEOS.foreArmNormal;
  const armOffsetX = cfg.muscular ? 0.64 : 0.56;

  const gloveColor =
    boxingGloves === 'red' ? '#dc2626' : boxingGloves === 'gold' ? '#facc15' : '#f8fafc';
  const gloveTrim = boxingGloves === 'red' ? '#facc15' : '#0f172a';

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* LEGS */}
      <group position={[-0.2, 0.94, 0]} rotation={[lLegPitch, 0, 0]}>
        <mesh position={[0, -0.44, 0]} geometry={BOXER_GEOS.leg} castShadow receiveShadow>
          <meshStandardMaterial color={cfg.pants} roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.86, 0.05]} geometry={BOXER_GEOS.shoe} castShadow receiveShadow>
          <meshStandardMaterial color={cfg.shoes} roughness={0.45} />
        </mesh>
      </group>
      <group position={[0.2, 0.94, 0]} rotation={[rLegPitch, 0, 0]}>
        <mesh position={[0, -0.44, 0]} geometry={BOXER_GEOS.leg} castShadow receiveShadow>
          <meshStandardMaterial color={cfg.pants} roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.86, 0.05]} geometry={BOXER_GEOS.shoe} castShadow receiveShadow>
          <meshStandardMaterial color={cfg.shoes} roughness={0.45} />
        </mesh>
      </group>

      {/* UPPER BODY */}
      <group position={[0, 0.94, 0]} rotation={[torsoPitch, torsoYaw, torsoRoll]}>
        <mesh position={[0, 0.48, 0]} geometry={torsoGeo} castShadow receiveShadow>
          <meshStandardMaterial map={torsoTex} roughness={cfg.muscular ? 0.42 : 0.65} />
        </mesh>

        {/* 3D Championship Boxing Trunks Waistband for Mike Tyson (zero top-shoulder UV repeat!) */}
        {style === 'mike_tyson' && (
          <group position={[0, 0.09, 0]}>
            <mesh>
              <boxGeometry args={[1.04, 0.22, 0.56]} />
              <meshStandardMaterial color="#09090b" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.11, 0]}>
              <boxGeometry args={[1.05, 0.04, 0.57]} />
              <meshStandardMaterial color="#facc15" roughness={0.35} metalness={0.3} />
            </mesh>
          </group>
        )}

        {/* White Boxing Cornerman Towel draped cleanly around Coach Candaş's neck (clear of KOÇ CANDAŞ!) */}
        {cfg.coachTowel && (
          <group position={[0, 0.94, 0.03]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.26, 0.072, 10, 20]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.85} />
            </mesh>
            <mesh position={[-0.27, -0.17, 0.23]}>
              <boxGeometry args={[0.12, 0.30, 0.06]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.85} />
            </mesh>
            <mesh position={[0.27, -0.17, 0.23]}>
              <boxGeometry args={[0.12, 0.30, 0.06]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.85} />
            </mesh>
          </group>
        )}

        {/* HEAD */}
        <group position={[0, 1.0, 0]} rotation={[headPitch, headYaw, headRoll]}>
          <mesh position={[0, 0.05, 0]} castShadow>
            <cylinderGeometry args={[cfg.muscular ? 0.21 : 0.16, cfg.muscular ? 0.24 : 0.18, 0.2, 14]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.44, 0]} geometry={BOXER_GEOS.head} castShadow receiveShadow>
            <meshStandardMaterial color={cfg.skin} roughness={0.5} />
          </mesh>
          <mesh position={[-0.36, 0.43, -0.02]} castShadow>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.55} />
          </mesh>
          <mesh position={[0.36, 0.43, -0.02]} castShadow>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.55} />
          </mesh>

          {/* 1024px Animated Portrait Plane */}
          <mesh position={[0, 0.44, 0.335]}>
            <planeGeometry args={[0.64, 0.68]} />
            <meshBasicMaterial map={faceHandle.texture} transparent depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.4, 0.345]} castShadow>
            <boxGeometry args={[0.085, 0.12, 0.085]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.52} />
          </mesh>

          {/* Coach Candaş Iconic Rectangular Glasses */}
          {cfg.glasses && (
            <group position={[0, 0.49, 0.355]}>
              {[-0.145, 0.145].map((gx, gi) => (
                <group key={gi} position={[gx, 0, 0]}>
                  <mesh>
                    <boxGeometry args={[0.22, 0.13, 0.012]} />
                    <meshBasicMaterial color="#e0f2fe" transparent opacity={0.07} depthWrite={false} />
                  </mesh>
                  <mesh position={[0, 0.068, 0.008]}>
                    <boxGeometry args={[0.24, 0.022, 0.022]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.35} />
                  </mesh>
                  <mesh position={[0, -0.068, 0.008]}>
                    <boxGeometry args={[0.24, 0.022, 0.022]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.35} />
                  </mesh>
                  <mesh position={[-0.112, 0, 0.008]}>
                    <boxGeometry args={[0.022, 0.15, 0.022]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.35} />
                  </mesh>
                  <mesh position={[0.112, 0, 0.008]}>
                    <boxGeometry args={[0.022, 0.15, 0.022]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.35} />
                  </mesh>
                </group>
              ))}
              <mesh position={[0, 0.015, 0.008]}>
                <boxGeometry args={[0.075, 0.022, 0.022]} />
                <meshStandardMaterial color="#0f172a" roughness={0.35} />
              </mesh>
            </group>
          )}

          {/* Hair */}
          {!cfg.bald && (
            <group>
              <mesh position={[0, 0.77, -0.02]} castShadow>
                <boxGeometry args={[0.72, 0.18, 0.7]} />
                <meshStandardMaterial color={cfg.hair} roughness={0.7} />
              </mesh>
              <mesh position={[0, 0.56, -0.34]} castShadow>
                <boxGeometry args={[0.7, 0.44, 0.1]} />
                <meshStandardMaterial color={cfg.hair} roughness={0.7} />
              </mesh>
              <mesh position={[-0.35, 0.62, -0.08]} castShadow>
                <boxGeometry args={[0.08, 0.28, 0.52]} />
                <meshStandardMaterial color={cfg.hair} roughness={0.7} />
              </mesh>
              <mesh position={[0.35, 0.62, -0.08]} castShadow>
                <boxGeometry args={[0.08, 0.28, 0.52]} />
                <meshStandardMaterial color={cfg.hair} roughness={0.7} />
              </mesh>
              {style === 'sergen_yalcin' && (
                <>
                  <mesh position={[0, 0.85, 0.04]} rotation={[-0.1, 0, 0]} castShadow>
                    <boxGeometry args={[0.62, 0.13, 0.56]} />
                    <meshStandardMaterial color="#27272e" roughness={0.7} />
                  </mesh>
                  <mesh position={[-0.36, 0.6, 0.02]} castShadow>
                    <boxGeometry args={[0.075, 0.22, 0.26]} />
                    <meshStandardMaterial color="#94a3b8" roughness={0.72} />
                  </mesh>
                  <mesh position={[0.36, 0.6, 0.02]} castShadow>
                    <boxGeometry args={[0.075, 0.22, 0.26]} />
                    <meshStandardMaterial color="#94a3b8" roughness={0.72} />
                  </mesh>
                </>
              )}
              {style === 'candas_coach' && (
                <mesh position={[0.05, 0.86, 0.08]} rotation={[-0.14, 0, -0.1]} castShadow>
                  <boxGeometry args={[0.62, 0.15, 0.52]} />
                  <meshStandardMaterial color="#261b15" roughness={0.68} />
                </mesh>
              )}
            </group>
          )}

          {/* Spinning Yellow KO Dizzy Stars around Tyson's knocked-out head! */}
          {koStarsTime > 0 && (
            <group position={[0, 1.02, 0]} rotation={[0, koStarsTime * 5.2, 0]}>
              {[0, 1, 2, 3].map((si) => {
                const a = (si * Math.PI * 2) / 4;
                return (
                  <mesh key={si} position={[Math.cos(a) * 0.48, 0, Math.sin(a) * 0.48]}>
                    <octahedronGeometry args={[0.1, 0]} />
                    <meshBasicMaterial color={si % 2 === 0 ? '#facc15' : '#fef08a'} />
                  </mesh>
                );
              })}
            </group>
          )}
        </group>

        {/* LEFT ARM (x = +armOffsetX) */}
        <group position={[armOffsetX, 0.82, 0]} rotation={[lArmPitch, 0, lArmRoll]}>
          <mesh position={[0, -0.22, 0]} geometry={upperArmGeo} castShadow>
            <meshStandardMaterial color={cfg.sleeve} roughness={0.58} />
          </mesh>
          <group position={[0, -0.44, 0]} rotation={[lElbowPitch, 0, 0]}>
            <mesh position={[0, -0.2, 0]} geometry={foreArmGeo} castShadow>
              <meshStandardMaterial
                color={style === 'candas_coach' ? cfg.sleeve : cfg.skin}
                roughness={0.55}
              />
            </mesh>
            {boxingGloves !== 'none' ? (
              <group position={[0, -0.46, 0.04]}>
                <mesh geometry={BOXER_GEOS.glove} castShadow>
                  <meshStandardMaterial color={gloveColor} roughness={0.25} metalness={0.12} />
                </mesh>
                <mesh position={[0, 0.14, 0]}>
                  <cylinderGeometry args={[0.14, 0.15, 0.12, 12]} />
                  <meshStandardMaterial color={gloveTrim} roughness={0.45} />
                </mesh>
              </group>
            ) : (
              <mesh position={[0, -0.44, 0]} castShadow>
                <sphereGeometry args={[0.12, 12, 12]} />
                <meshStandardMaterial color={cfg.skin} roughness={0.55} />
              </mesh>
            )}
          </group>
        </group>

        {/* RIGHT ARM (x = -armOffsetX) */}
        <group position={[-armOffsetX, 0.82, 0]} rotation={[rArmPitch, 0, rArmRoll]}>
          <mesh position={[0, -0.22, 0]} geometry={upperArmGeo} castShadow>
            <meshStandardMaterial color={cfg.sleeve} roughness={0.58} />
          </mesh>
          <group position={[0, -0.44, 0]} rotation={[rElbowPitch, 0, 0]}>
            <mesh position={[0, -0.2, 0]} geometry={foreArmGeo} castShadow>
              <meshStandardMaterial
                color={style === 'candas_coach' ? cfg.sleeve : cfg.skin}
                roughness={0.55}
              />
            </mesh>
            {boxingGloves !== 'none' ? (
              <group position={[0, -0.46, 0.04]}>
                <mesh geometry={BOXER_GEOS.glove} castShadow>
                  <meshStandardMaterial color={gloveColor} roughness={0.25} metalness={0.12} />
                </mesh>
                <mesh position={[0, 0.14, 0]}>
                  <cylinderGeometry args={[0.14, 0.15, 0.12, 12]} />
                  <meshStandardMaterial color={gloveTrim} roughness={0.45} />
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
/*  5. REAL PPV WEIGH-IN / FACE-OFF STAGE (`PpvFaceOffStage3D`)               */
/* -------------------------------------------------------------------------- */

export const PpvFaceOffStage3D: React.FC<{time: number}> = ({time}) => {
  const wallTex = useMemo(() => getPpvBackdropTex(), []);
  const flash = Math.sin(time * 13.5) > 0.86 ? 1 : 0;

  return (
    <group>
      {/* Polished Black Stage Floor with Gold Trim */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial color="#090d16" roughness={0.25} metalness={0.4} />
      </mesh>
      {/* Glowing Crimson-Gold Stage Center Platform (deep enough to fill bottom of 9:16 cleanly!) */}
      <mesh position={[0, 0.14, 0.9]} receiveShadow>
        <boxGeometry args={[7.4, 0.28, 5.4]} />
        <meshStandardMaterial color="#18181b" roughness={0.35} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.29, 2.2]}>
        <boxGeometry args={[7.42, 0.07, 0.08]} />
        <meshBasicMaterial color="#facc15" />
      </mesh>

      {/* Towering Full-Height PPV Sponsor Wall Backdrop (fills top-to-bottom of 9:16!) */}
      <mesh position={[0, 3.4, -1.75]}>
        <boxGeometry args={[8.4, 6.6, 0.18]} />
        <meshStandardMaterial map={wallTex} roughness={0.55} />
      </mesh>

      {/* Dual Red & Gold Glowing Side Light Columns framing the 9:16 Face-Off cleanly */}
      <mesh position={[-2.28, 3.3, -1.55]}>
        <boxGeometry args={[0.14, 6.4, 0.14]} />
        <meshBasicMaterial color="#dc2626" />
      </mesh>
      <mesh position={[2.28, 3.3, -1.55]}>
        <boxGeometry args={[0.14, 6.4, 0.14]} />
        <meshBasicMaterial color="#facc15" />
      </mesh>

      {/* Overhead Stage Spot Truss */}
      <mesh position={[0, 5.6, 0.2]}>
        <boxGeometry args={[6.4, 0.22, 0.5]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Permanent Photographer Flash Light (intensity animated without shader recompile!) */}
      <pointLight position={[1.2, 2.5, 4.2]} intensity={flash * 3.0} distance={10} color="#ffffff" />
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/*  6. REAL VEGAS / ISTANBUL PPV CHAMPIONSHIP BOXING ARENA                    */
/* -------------------------------------------------------------------------- */

export const ChampionshipBoxingArena3D: React.FC<{
  roundLabel: string;
  roundAccent: string;
  time: number;
}> = ({roundLabel, roundAccent, time}) => {
  const apronTex = useMemo(() => getArenaApronTex(), []);
  const jumboTex = useMemo(() => getJumbotronTex(roundLabel, roundAccent), [roundLabel, roundAccent]);
  const crowdTex = useMemo(() => getDarkArenaCrowdTex(), []);

  const size = 6.4;
  const half = size / 2;
  const matY = 0.88;
  const postH = 1.92;

  const corners: Array<{pos: [number, number]; color: string}> = [
    {pos: [-half + 0.18, -half + 0.18], color: '#dc2626'},
    {pos: [half - 0.18, -half + 0.18], color: '#f8fafc'},
    {pos: [-half + 0.18, half - 0.18], color: '#dc2626'},
    {pos: [half - 0.18, half - 0.18], color: '#f8fafc'},
  ];

  const ropeHeights = [matY + 0.45, matY + 0.92, matY + 1.38];
  const ropeColors = ['#dc2626', '#f8fafc', '#facc15'];

  return (
    <group>
      {/* Dark Arena Floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 32]} />
        <meshStandardMaterial color="#05070e" roughness={0.7} />
      </mesh>

      {/* Packed Dark Arena Crowd Tiers with Twinkling Flashes */}
      <group position={[0, 0, -9.2]}>
        <mesh position={[0, 2.5, 0]} rotation={[-0.25, 0, 0]}>
          <boxGeometry args={[24, 4.4, 1.4]} />
          <meshStandardMaterial map={crowdTex} roughness={0.85} />
        </mesh>
        <mesh position={[0, 6.2, -1.6]} rotation={[-0.3, 0, 0]}>
          <boxGeometry args={[26, 4.2, 1.4]} />
          <meshStandardMaterial map={crowdTex} roughness={0.85} />
        </mesh>
      </group>

      {/* Ring Platform & Printed Apron */}
      <mesh position={[0, matY / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[size, matY, size]} />
        <meshStandardMaterial map={apronTex} roughness={0.72} />
      </mesh>
      {/* Championship Canvas Mat */}
      <mesh position={[0, matY + 0.03, 0]} receiveShadow>
        <boxGeometry args={[size - 0.08, 0.06, size - 0.08]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.85} />
      </mesh>
      <mesh position={[0, matY + 0.064, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.1, 1.34, 36]} />
        <meshBasicMaterial color="#dc2626" />
      </mesh>

      {/* 4 Corner Posts + Turnbuckles */}
      {corners.map((c, idx) => (
        <group key={idx} position={[c.pos[0], matY, c.pos[1]]}>
          <mesh position={[0, postH / 2, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.12, postH, 14]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, postH * 0.52, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 1.25, 14]} />
            <meshStandardMaterial color={c.color} roughness={0.42} />
          </mesh>
          <mesh position={[0, postH + 0.05, 0]}>
            <sphereGeometry args={[0.13, 12, 12]} />
            <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* Ring Ropes (front upper ropes open so fighter faces NEVER get obstructed!) */}
      {ropeHeights.map((ry, rIdx) => {
        const span = size - 0.36;
        const rCol = ropeColors[rIdx];
        return (
          <group key={rIdx}>
            <mesh position={[0, ry, -half + 0.18]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.035, 0.035, span, 10]} />
              <meshStandardMaterial color={rCol} roughness={0.45} />
            </mesh>
            <mesh position={[-half + 0.18, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.035, 0.035, span, 10]} />
              <meshStandardMaterial color={rCol} roughness={0.45} />
            </mesh>
            <mesh position={[half - 0.18, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.035, 0.035, span, 10]} />
              <meshStandardMaterial color={rCol} roughness={0.45} />
            </mesh>
            {rIdx === 0 && (
              <mesh position={[0, ry, half - 0.18]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.035, 0.035, span, 10]} />
                <meshStandardMaterial color={rCol} roughness={0.45} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Overhead Glowing PPV Jumbotron (positioned at y=4.60 cleanly below HTML top badge!) */}
      <group position={[0, 4.6, -3.2]}>
        <mesh>
          <boxGeometry args={[3.4, 1.45, 0.26]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.15]}>
          <planeGeometry args={[3.15, 1.28]} />
          <meshBasicMaterial map={jumboTex} />
        </mesh>
      </group>

      {/* Volumetric Spotlight Cones Streaming Down onto the Ring */}
      {[-1.8, 1.8].map((sx, si) => (
        <mesh
          key={si}
          position={[sx, 4.2, -0.5]}
          rotation={[0, 0, sx > 0 ? 0.22 : -0.22]}
        >
          <coneGeometry args={[1.9, 6.2, 16, 1, true]} />
          <meshBasicMaterial
            color={si === 0 ? '#fecaca' : '#fef08a'}
            transparent
            opacity={0.07 + Math.sin(time * 4 + si) * 0.015}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/*  7. PUNCH IMPACT SHOCKWAVE & GOLDEN KO EXPLOSION (`PunchImpactBurst3D`)    */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/*  8. WORLD-SPACE HORIZONTAL KO DIZZY STARS HALO (`WorldKoDizzyStars3D`)     */
/* -------------------------------------------------------------------------- */

export const WorldKoDizzyStars3D: React.FC<{
  position: [number, number, number];
  time: number;
}> = ({position, time}) => (
  <group position={position} rotation={[0, time * 5.2, 0]}>
    {[0, 1, 2, 3].map((si) => {
      const a = (si * Math.PI * 2) / 4;
      return (
        <mesh key={si} position={[Math.cos(a) * 0.46, Math.sin(time * 8 + si) * 0.05, Math.sin(a) * 0.46]}>
          <octahedronGeometry args={[0.11, 0]} />
          <meshBasicMaterial color={si % 2 === 0 ? '#facc15' : '#fef08a'} />
        </mesh>
      );
    })}
  </group>
);

export const PunchImpactBurst3D: React.FC<{
  position: [number, number, number];
  progress: number; // 0..1
  color?: string;
  mega?: boolean;
}> = ({position, progress, color = '#facc15', mega = false}) => {
  const p = clamp(progress, 0, 1);
  if (p <= 0.01 || p >= 0.99) return null;
  const s = (mega ? 1.85 : 1.0) * (0.25 + p * 1.45);
  const op = (1 - p) * (mega ? 0.95 : 0.82);

  return (
    <group position={position}>
      <mesh scale={[s, s, s]}>
        <ringGeometry args={[0.35, 0.56, 24]} />
        <meshBasicMaterial color={color} transparent opacity={op} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i * Math.PI * 2) / 6 + p * 0.6;
        const r = s * 0.55;
        return (
          <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation={[0, 0, a]}>
            <boxGeometry args={[mega ? 0.42 : 0.24, mega ? 0.09 : 0.055, 0.04]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#ffffff' : color} transparent opacity={op} />
          </mesh>
        );
      })}
    </group>
  );
};
