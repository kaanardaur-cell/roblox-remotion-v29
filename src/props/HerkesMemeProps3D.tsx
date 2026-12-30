import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type MemeFaceStyle =
  | 'kanimiz_boy'
  | 'icardi_can'
  | 'paranoid_abi'
  | 'normal_town'
  | 'hero_mascot';

export interface MemeFaceParams {
  smile: number; // -1..+1
  squint: number; // 0..1
  deadpanLid: number; // 0..1 (tired/heavy eyelids for "Geç oldu Okanım"!)
  eyeWide: number; // 0..1 (bulging paranoid eyes!)
  browL: number; // -1..+1
  browR: number; // -1..+1
  browFurrow: number; // 0..1
  eyeX: number; // -1..+1
  eyeY: number; // -1..+1
  blink: number; // 0..1
  mouthOpen: number; // 0..1
  mouthWidth: number; // -1..+1
  sweatDrop?: number; // 0..1 (glistening panic sweat drop!)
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

/**
 * Authentic Red "5 1" T-Shirt Texture matching `nqroaQ_mKFQ` ("Kanımız dondu!") 1:1!
 */
function getRed51ShirtTexture(): THREE.CanvasTexture {
  const key = 'herkes_meme_red_51_shirt';
  const cached = staticTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Rich crimson red cotton tee base
  ctx.fillStyle = '#a8131d';
  ctx.fillRect(0, 0, 512, 512);
  // Subtle fabric vignette shading
  const grad = ctx.createRadialGradient(256, 220, 60, 256, 256, 320);
  grad.addColorStop(0, 'rgba(255, 110, 110, 0.14)');
  grad.addColorStop(1, 'rgba(30, 0, 0, 0.34)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Small gold header line above crest
  ctx.fillStyle = '#fbbf24';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 22px "Montserrat", "Arial Black", sans-serif';
  ctx.fillText('11.05.2005', 256, 98);

  // Subtle dark-gold crest silhouette between 5 and 1
  ctx.fillStyle = 'rgba(69, 10, 10, 0.45)';
  ctx.beginPath();
  ctx.ellipse(256, 225, 62, 76, 0, 0, Math.PI * 2);
  ctx.fill();

  // Iconic bright yellow-gold "5" and "1" flanking the chest!
  ctx.fillStyle = '#facc15';
  ctx.font = '900 132px "Montserrat", "Arial Black", sans-serif';
  ctx.fillText('5', 142, 260);
  ctx.fillText('1', 370, 260);

  // Small white/gold club crest badge on viewer-right upper chest
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(374, 152, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.arc(374, 152, 13, 0, Math.PI * 2);
  ctx.fill();

  // Slanted gold banner text along lower chest (matching original tee print!)
  ctx.save();
  ctx.translate(256, 368);
  ctx.rotate(-0.11);
  ctx.fillStyle = '#fde047';
  ctx.font = '900 32px "Montserrat", "Arial Black", sans-serif';
  ctx.fillText('KANIMIZ DONDU', 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  staticTexCache.set(key, tex);
  return tex;
}

/**
 * Galatasaray Black/Red Bench Tracksuit Texture for Mauro Icardi ("Geç oldu Okanım")!
 */
function getIcardiBenchJacketTexture(): THREE.CanvasTexture {
  const key = 'herkes_meme_icardi_jacket';
  const cached = staticTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Matte charcoal-black bench coat
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 512, 512);
  // Subtle deep crimson shoulder panels
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(0, 0, 128, 175);
  ctx.fillRect(384, 0, 128, 175);
  // Center vertical zipper strip with gold pull
  ctx.fillStyle = '#334155';
  ctx.fillRect(250, 0, 12, 512);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(247, 56, 18, 28);

  // Subtle yellow-red club crest badge on left chest (viewer-right)
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.roundRect(334, 118, 56, 68, 12);
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.font = '900 28px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GS', 362, 152);

  // Gold sponsor stripe across chest
  ctx.fillStyle = 'rgba(250, 204, 21, 0.85)';
  ctx.fillRect(108, 250, 296, 10);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  staticTexCache.set(key, tex);
  return tex;
}

/**
 * 1024x1024 High-Detail Realistic Portrait Face Renderer for all Meme Characters!
 */
function drawMemePortraitFace(
  ctx: CanvasRenderingContext2D,
  style: MemeFaceStyle,
  f: MemeFaceParams,
): void {
  ctx.save();
  ctx.clearRect(0, 0, 1024, 1024);
  ctx.scale(2, 2); // 512x512 logical space rendered at 1024x1024 retina!

  const eyeYPos = 212;
  const leftEyeX = 170;
  const rightEyeX = 342;
  const lookDx = clamp(f.eyeX, -1, 1) * 16;
  const lookDy = clamp(f.eyeY, -1, 1) * -10;
  const smilePos = clamp(f.smile, 0, 1);
  const smileNeg = clamp(-f.smile, 0, 1);
  const squint = clamp(f.squint, 0, 1);
  const deadpan = clamp(f.deadpanLid, 0, 1);
  const eyeWide = clamp(f.eyeWide, 0, 1);
  const blink = clamp(f.blink, 0, 1);
  const open = clamp(f.mouthOpen, 0, 1);

  const isDarkSkin = style === 'kanimiz_boy';

  // --- 1. Anatomical Skin Shading & Eye Sockets ---
  for (const cx of [leftEyeX, rightEyeX]) {
    const sock = ctx.createRadialGradient(cx, eyeYPos + 5, 18, cx, eyeYPos + 7, 62);
    sock.addColorStop(
      0,
      style === 'paranoid_abi'
        ? 'rgba(32, 26, 48, 0.44)' // Intense paranoid dark under-eye stress circles!
        : style === 'icardi_can'
          ? 'rgba(66, 42, 46, 0.34)' // Tired 03:14 sleepless eye circles!
          : isDarkSkin
            ? 'rgba(20, 10, 6, 0.34)'
            : 'rgba(116, 64, 44, 0.22)',
    );
    sock.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sock;
    ctx.beginPath();
    ctx.ellipse(cx, eyeYPos + 7, 62, 45, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle cheekbone & forehead highlights
  const foreHi = ctx.createRadialGradient(256, 114, 12, 256, 114, 110);
  foreHi.addColorStop(0, isDarkSkin ? 'rgba(255, 224, 200, 0.16)' : 'rgba(255, 240, 226, 0.28)');
  foreHi.addColorStop(1, 'rgba(255, 240, 226, 0)');
  ctx.fillStyle = foreHi;
  ctx.beginPath();
  ctx.ellipse(256, 114, 115, 56, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm cheek blush for smiling/normal/hero characters
  if (!isDarkSkin && style !== 'paranoid_abi') {
    const blushA = 0.12 + smilePos * 0.22;
    for (const cx of [118, 394]) {
      const blush = ctx.createRadialGradient(cx, 282 - smilePos * 10, 8, cx, 282 - smilePos * 10, 56);
      blush.addColorStop(0, `rgba(224, 98, 82, ${blushA})`);
      blush.addColorStop(1, 'rgba(224, 98, 82, 0)');
      ctx.fillStyle = blush;
      ctx.beginPath();
      ctx.ellipse(cx, 282 - smilePos * 10, 54, 34, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Forehead stress / expression creases
  if (style === 'paranoid_abi' || style === 'icardi_can' || f.browFurrow > 0.2) {
    const wAlpha = style === 'paranoid_abi' ? 0.52 : 0.28;
    ctx.strokeStyle = isDarkSkin ? `rgba(18, 8, 4, ${wAlpha})` : `rgba(104, 58, 42, ${wAlpha})`;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const yy = 108 + k * 14;
      ctx.beginPath();
      ctx.moveTo(186 + k * 8, yy);
      ctx.quadraticCurveTo(256, yy - 8, 326 - k * 8, yy);
      ctx.stroke();
    }
  }

  // Glabella furrow lines ("11")
  if (f.browFurrow > 0.08) {
    ctx.strokeStyle = isDarkSkin
      ? `rgba(16, 8, 4, ${0.55 * f.browFurrow})`
      : `rgba(98, 52, 38, ${0.5 * f.browFurrow})`;
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(243, 148);
    ctx.lineTo(246, 184);
    ctx.moveTo(269, 148);
    ctx.lineTo(266, 184);
    ctx.stroke();
  }

  // --- 2. Realistic Beards (Icardi short brown beard & Paranoid Abi salt-and-pepper beard!) ---
  if (style === 'icardi_can') {
    const bGrad = ctx.createLinearGradient(0, 300, 0, 486);
    bGrad.addColorStop(0, 'rgba(66, 46, 34, 0.55)');
    bGrad.addColorStop(0.55, 'rgba(54, 36, 26, 0.80)');
    bGrad.addColorStop(1, 'rgba(42, 28, 20, 0.90)');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(88, 272);
    ctx.lineTo(120, 280);
    ctx.quadraticCurveTo(138, 348, 192, 350);
    ctx.quadraticCurveTo(256, 336, 320, 350);
    ctx.quadraticCurveTo(374, 348, 392, 280);
    ctx.lineTo(424, 272);
    ctx.quadraticCurveTo(424, 400, 362, 456);
    ctx.quadraticCurveTo(256, 486, 150, 456);
    ctx.quadraticCurveTo(88, 400, 88, 272);
    ctx.closePath();
    ctx.fill();

    ctx.lineCap = 'round';
    for (let i = 0; i < 160; i++) {
      const u = ((i * 43) % 160) / 160;
      const gx = 104 + u * 304;
      const distC = Math.abs(gx - 256) / 156;
      const maxY = 466 - distC * distC * 58;
      const gy = 352 + (((i * 29) % 100) / 100) * Math.max(16, maxY - 360);
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(92, 66, 48, 0.45)' : 'rgba(34, 22, 16, 0.45)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + 8);
      ctx.stroke();
    }
    // Neat Icardi mustache
    ctx.strokeStyle = 'rgba(52, 34, 24, 0.82)';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(186, 326);
    ctx.quadraticCurveTo(256, 306, 326, 326);
    ctx.stroke();
  } else if (style === 'paranoid_abi') {
    // Authentic ehAq0kpLQD4 rugged salt-and-pepper beard & thick mustache!
    const bGrad = ctx.createLinearGradient(0, 286, 0, 490);
    bGrad.addColorStop(0, 'rgba(64, 70, 80, 0.72)');
    bGrad.addColorStop(0.5, 'rgba(48, 54, 64, 0.88)');
    bGrad.addColorStop(1, 'rgba(32, 36, 44, 0.95)');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(80, 260);
    ctx.lineTo(114, 268);
    ctx.quadraticCurveTo(132, 344, 186, 348);
    ctx.quadraticCurveTo(256, 332, 326, 348);
    ctx.quadraticCurveTo(380, 344, 398, 268);
    ctx.lineTo(432, 260);
    ctx.quadraticCurveTo(434, 404, 368, 462);
    ctx.quadraticCurveTo(256, 496, 144, 462);
    ctx.quadraticCurveTo(78, 404, 80, 260);
    ctx.closePath();
    ctx.fill();

    ctx.lineCap = 'round';
    for (let i = 0; i < 240; i++) {
      const u = ((i * 37) % 240) / 240;
      const gx = 94 + u * 324;
      const distC = Math.abs(gx - 256) / 165;
      const maxY = 474 - distC * distC * 64;
      const gy = 346 + (((i * 53) % 100) / 100) * Math.max(18, maxY - 356);
      ctx.strokeStyle =
        i % 4 === 0
          ? 'rgba(203, 213, 225, 0.65)'
          : i % 2 === 0
            ? 'rgba(30, 41, 59, 0.65)'
            : 'rgba(100, 116, 139, 0.52)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + 10);
      ctx.stroke();
    }
    // Rugged thick salt-and-pepper mustache
    for (let i = 0; i < 56; i++) {
      const u = i / 55;
      const mx = 168 + u * 176;
      const arch = Math.sin(u * Math.PI) * 18;
      const my = 328 - arch;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(186, 196, 210, 0.82)' : 'rgba(28, 32, 40, 0.88)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(mx, my - 5);
      ctx.lineTo(mx + (u < 0.5 ? -5 : 5), my + 12);
      ctx.stroke();
    }
  }

  // --- 3. Anatomical Shaded Nose & Nostrils ---
  const underNose = ctx.createRadialGradient(256, 294, 4, 256, 294, 34);
  underNose.addColorStop(0, isDarkSkin ? 'rgba(16, 6, 4, 0.44)' : 'rgba(104, 58, 38, 0.36)');
  underNose.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = underNose;
  ctx.beginPath();
  ctx.ellipse(256, 294, 34, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isDarkSkin ? 'rgba(12, 4, 2, 0.72)' : 'rgba(72, 34, 24, 0.62)';
  ctx.beginPath();
  ctx.ellipse(242, 290, 6.2, 3.4, -0.22, 0, Math.PI * 2);
  ctx.ellipse(270, 290, 6.2, 3.4, 0.22, 0, Math.PI * 2);
  ctx.fill();

  // --- 4. Ultra-Expressive Anatomical Eyes ---
  const drawEye = (cx: number, isRight: boolean) => {
    const dir = isRight ? 1 : -1;
    const eyeW = 37 + eyeWide * 4;
    const baseH = 26 + eyeWide * 14; // Bulges dramatically on paranoid meme!

    const upperClose = clamp(blink + deadpan * 0.52 + squint * 0.28 - eyeWide * 0.24, 0, 1);
    const lowerRise = clamp(squint * 0.66 + smilePos * 0.24 - eyeWide * 0.2, 0, 0.88);
    const openFrac = clamp(1 - upperClose - lowerRise * 0.55, 0, 1);

    // Lower lid stress bag / smiling pouch
    const pouchY = eyeYPos + 28 + eyeWide * 6 - lowerRise * 10;
    ctx.strokeStyle =
      style === 'paranoid_abi'
        ? 'rgba(42, 30, 56, 0.65)'
        : isDarkSkin
          ? 'rgba(20, 8, 4, 0.42)'
          : `rgba(110, 62, 44, ${0.22 + deadpan * 0.35 + squint * 0.4})`;
    ctx.lineWidth = style === 'paranoid_abi' ? 4.2 : 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - eyeW + 6, pouchY - 4);
    ctx.quadraticCurveTo(cx, pouchY + 9, cx + eyeW - 6, pouchY - 2);
    ctx.stroke();

    // Upper eyelid fold crease
    const foldY = lerp(eyeYPos - baseH - 12, eyeYPos - 2, upperClose * 0.65);
    ctx.strokeStyle = isDarkSkin ? 'rgba(18, 8, 4, 0.48)' : 'rgba(102, 56, 40, 0.45)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - eyeW - 2, eyeYPos - 2 + upperClose * 6);
    ctx.quadraticCurveTo(cx, foldY, cx + eyeW + 2, eyeYPos - 1 + upperClose * 6);
    ctx.stroke();

    if (openFrac < 0.13) {
      const arch = squint * 19 + smilePos * 10;
      ctx.strokeStyle = '#181210';
      ctx.lineWidth = 7.5 + squint * 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - eyeW + 4, eyeYPos + 6 + squint * 4);
      ctx.quadraticCurveTo(cx, eyeYPos + 6 - arch, cx + eyeW - 4, eyeYPos + 6 + squint * 4);
      ctx.stroke();
      return;
    }

    const topY = lerp(eyeYPos - baseH, eyeYPos + 6, upperClose);
    const botY = lerp(eyeYPos + baseH * 0.9, eyeYPos - 2, lowerRise);
    const innerX = cx - dir * eyeW;
    const outerX = cx + dir * eyeW;
    const innerY = eyeYPos + 4 + squint * 3;
    const outerY = eyeYPos + 1 + squint * 4;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(innerX, innerY);
    ctx.quadraticCurveTo(cx - dir * 4, topY - 10 * (1 - deadpan * 0.72), outerX, outerY);
    ctx.quadraticCurveTo(cx + dir * 4, botY + 10 * (1 - lowerRise), innerX, innerY);
    ctx.closePath();
    ctx.clip();

    // Sclera (tiny red stress veins on paranoid_abi!)
    const scleraGrad = ctx.createRadialGradient(cx, eyeYPos + 4, 8, cx, eyeYPos + 4, eyeW + 6);
    scleraGrad.addColorStop(0, '#ffffff');
    scleraGrad.addColorStop(0.8, style === 'paranoid_abi' ? '#fef2f2' : '#f1f5f9');
    scleraGrad.addColorStop(1, style === 'paranoid_abi' ? '#fecaca' : '#e2d5d0');
    ctx.fillStyle = scleraGrad;
    ctx.fillRect(cx - eyeW - 8, eyeYPos - baseH - 18, eyeW * 2 + 16, baseH * 2 + 36);

    if (style === 'paranoid_abi') {
      // Subtle comedic bloodshot tension veins at outer corners!
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(outerX - dir * 2, outerY);
      ctx.lineTo(outerX - dir * 14, outerY - 5);
      ctx.moveTo(outerX - dir * 3, outerY + 4);
      ctx.lineTo(outerX - dir * 13, outerY + 7);
      ctx.stroke();
    }

    // Pink inner tear duct
    ctx.fillStyle = 'rgba(214, 128, 122, 0.72)';
    ctx.beginPath();
    ctx.arc(innerX + dir * 3, innerY, 6.2, 0, Math.PI * 2);
    ctx.fill();

    // Striated Iris (smaller shrunk pupil when wide-eyed paranoid — instant comic panic!)
    const ix = cx + lookDx;
    const iy = eyeYPos + lookDy;
    const irisR = style === 'paranoid_abi' ? 14.5 : 18.0;
    const irisGrad = ctx.createRadialGradient(ix, iy + 2, 3, ix, iy, irisR);
    if (style === 'icardi_can') {
      irisGrad.addColorStop(0, '#785233');
      irisGrad.addColorStop(0.6, '#4a301e');
      irisGrad.addColorStop(1, '#111113');
    } else if (isDarkSkin) {
      irisGrad.addColorStop(0, '#3b2012');
      irisGrad.addColorStop(0.65, '#1f0e08');
      irisGrad.addColorStop(1, '#070505');
    } else {
      irisGrad.addColorStop(0, '#7c4e32');
      irisGrad.addColorStop(0.6, '#472a1a');
      irisGrad.addColorStop(1, '#09090b');
    }
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
    ctx.fill();

    // Deep pupil (pinpoint panic pupil on paranoid_abi!)
    ctx.fillStyle = '#070709';
    ctx.beginPath();
    ctx.arc(ix, iy, style === 'paranoid_abi' ? 5.8 : 8.2, 0, Math.PI * 2);
    ctx.fill();

    // Upper-lid shadow cast onto top of eyeball
    const lidShade = ctx.createLinearGradient(0, topY - 4, 0, topY + 18);
    lidShade.addColorStop(0, 'rgba(20, 12, 10, 0.56)');
    lidShade.addColorStop(1, 'rgba(20, 12, 10, 0)');
    ctx.fillStyle = lidShade;
    ctx.fillRect(cx - eyeW - 4, topY - 6, eyeW * 2 + 8, 24);

    // Glossy dual catchlights
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.beginPath();
    ctx.ellipse(ix - 4.8, iy - 4.8, 4.6, 3.6, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(186, 230, 253, 0.65)';
    ctx.beginPath();
    ctx.arc(ix + 4.8, iy + 4.5, 2.0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Lash line & waterline
    ctx.strokeStyle = '#140f0d';
    ctx.lineWidth = 6.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(innerX, innerY);
    ctx.quadraticCurveTo(cx - dir * 4, topY - 10 * (1 - deadpan * 0.72), outerX, outerY);
    ctx.stroke();
  };

  drawEye(leftEyeX, false);
  drawEye(rightEyeX, true);

  // --- 5. Multi-Hair Anatomical Eyebrows (36 Individual Hair Strokes Per Brow!) ---
  const drawNaturalBrow = (cx: number, isRight: boolean, liftVal: number) => {
    const dir = isRight ? 1 : -1;
    const baseY = 156 - liftVal * 20;
    const innerDrop = f.browFurrow * 18 - liftVal * 7;
    const outerLift = -liftVal * 10 + smileNeg * 6;
    const archPeak = -13 - Math.max(0, liftVal) * 12 + deadpan * 10;

    const x0 = cx - dir * 38;
    const y0 = baseY + 8 + innerDrop;
    const x1 = cx + dir * 6;
    const y1 = baseY + archPeak;
    const x2 = cx + dir * 44;
    const y2 = baseY + 7 + outerLift;

    const rgb =
      style === 'paranoid_abi'
        ? [82, 88, 98]
        : style === 'icardi_can'
          ? [68, 48, 34]
          : [28, 22, 20];

    ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.34)`;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x1, y1, x2, y2);
    ctx.stroke();

    for (let i = 0; i < 36; i++) {
      const u = i / 35;
      const omt = 1 - u;
      const bx = omt * omt * x0 + 2 * omt * u * x1 + u * u * x2;
      const by = omt * omt * y0 + 2 * omt * u * y1 + u * u * y2;
      const thick = (1 - u * 0.5) * 10;
      const yOff = (((i * 19) % 11) / 10 - 0.5) * thick;
      const len = 8 + (1 - u * 0.4) * 5;
      const sv = i % 4 === 0 ? 32 : 0;
      ctx.strokeStyle = `rgba(${clamp(rgb[0] + sv, 10, 240)}, ${clamp(rgb[1] + sv, 10, 240)}, ${clamp(rgb[2] + sv, 10, 240)}, 0.84)`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(bx, by + yOff);
      ctx.lineTo(bx + dir * (0.35 + u * 0.65) * len, by + yOff + (-0.5 + u * 0.7) * len);
      ctx.stroke();
    }
  };

  drawNaturalBrow(leftEyeX, false, f.browL);
  drawNaturalBrow(rightEyeX, true, f.browR);

  // --- 6. Realistic Sculpted Lips, Separated Teeth & Tongue ---
  const mY = 358;
  const cornerUp = f.smile * 22;
  const halfW = clamp(46 + smilePos * 30 + clamp(f.mouthWidth, -1, 1) * 16, 26, 84);
  const openH = open * (42 + smilePos * 16);
  const cornerY = mY + 2 - cornerUp;
  const upperLipCol = isDarkSkin ? '#5c3128' : '#b86e62';
  const lowerLipCol = isDarkSkin ? '#734034' : '#cc8072';

  if (openH > 5.0) {
    const topLipY = mY - 9 - openH * 0.24 - smilePos * 5;
    const botLipY = mY + 10 + openH * 0.92;

    ctx.fillStyle = upperLipCol;
    ctx.beginPath();
    ctx.moveTo(256 - halfW - 3, cornerY);
    ctx.quadraticCurveTo(256, topLipY - 9, 256 + halfW + 3, cornerY);
    ctx.quadraticCurveTo(256, topLipY + 4, 256 - halfW - 3, cornerY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = lowerLipCol;
    ctx.beginPath();
    ctx.moveTo(256 - halfW - 2, cornerY);
    ctx.quadraticCurveTo(256, botLipY + 13, 256 + halfW + 2, cornerY);
    ctx.quadraticCurveTo(256, botLipY - 2, 256 - halfW - 2, cornerY);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(256 - halfW, cornerY);
    ctx.quadraticCurveTo(256, topLipY + 2, 256 + halfW, cornerY);
    ctx.quadraticCurveTo(256 + halfW * 0.65, botLipY, 256, botLipY);
    ctx.quadraticCurveTo(256 - halfW * 0.65, botLipY, 256 - halfW, cornerY);
    ctx.closePath();
    ctx.fillStyle = '#3b090e';
    ctx.fill();
    ctx.clip();

    if (openH > 9) {
      const teethH = 12 + smilePos * 6;
      const tWidth = halfW * 1.62;
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(256 - tWidth * 0.5, topLipY - 1, tWidth, teethH, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
      ctx.lineWidth = 1.6;
      for (const tx of [-30, -15, 0, 15, 30]) {
        if (Math.abs(tx) < tWidth * 0.44) {
          ctx.beginPath();
          ctx.moveTo(256 + tx, topLipY + 1);
          ctx.lineTo(256 + tx, topLipY + teethH - 2);
          ctx.stroke();
        }
      }
    }

    if (openH > 16) {
      ctx.fillStyle = '#d4505d';
      ctx.beginPath();
      ctx.ellipse(256, botLipY - 4, halfW * 0.54, Math.min(18, openH * 0.42), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = 'rgba(30, 12, 10, 0.62)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
  } else {
    const midY = mY + 4 + smilePos * 13 - smileNeg * 7;
    ctx.fillStyle = lowerLipCol;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.ellipse(256, midY + 6, halfW * 0.62, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;

    ctx.strokeStyle = isDarkSkin ? '#24100c' : '#3d1e1a';
    ctx.lineWidth = 5.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256 - halfW, cornerY);
    ctx.quadraticCurveTo(256, midY, 256 + halfW, cornerY);
    ctx.stroke();
  }

  // --- 7. Glistening Panic Sweat Drop on Temple (Paranoid Mahmut!) ---
  if ((f.sweatDrop ?? 0) > 0.05) {
    const sw = clamp(f.sweatDrop ?? 0, 0, 1);
    const sx = 414;
    const sy = 152 + sw * 28;
    ctx.save();
    ctx.globalAlpha = sw * 0.92;
    const dropGrad = ctx.createLinearGradient(sx, sy - 20, sx, sy + 20);
    dropGrad.addColorStop(0, '#e0f2fe');
    dropGrad.addColorStop(1, '#38bdf8');
    ctx.fillStyle = dropGrad;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 22);
    ctx.quadraticCurveTo(sx + 16, sy + 6, sx, sy + 20);
    ctx.quadraticCurveTo(sx - 16, sy + 6, sx, sy - 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(sx - 4, sy + 2, 3.2, 6.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Full-Body Articulated Roblox Character with 1024px Realistic Portrait Face!
 * Supports standing, walking, seated bench slump, hand-holding, HUSS flexing,
 * and custom 3D hair & meme outfits!
 */
export interface MemeCharacterRigProps {
  style: MemeFaceStyle;
  skinColor: string;
  shirtColor: string;
  pantsColor: string;
  shirtTexture?: 'none' | 'red51' | 'icardiJacket';
  hairStyle: 'buzz' | 'icardiBlonde' | 'paranoidGray' | 'shortBrown' | 'heroMessy';
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  seated?: boolean;
  /** Walk phase in radians (0 = standing still) */
  walkPhase?: number;
  walkAmp?: number;
  torsoPitch?: number;
  torsoYaw?: number;
  torsoRoll?: number;
  headPitch?: number;
  headYaw?: number;
  headRoll?: number;
  rightShoulder?: [number, number, number];
  rightElbow?: [number, number, number];
  leftShoulder?: [number, number, number];
  leftElbow?: [number, number, number];
  face: MemeFaceParams;
  rightHandItem?: 'none' | 'phone' | 'groceryBag';
  leftHandItem?: 'none' | 'groceryBag';
}

export const MemeCharacter3D: React.FC<MemeCharacterRigProps> = ({
  style,
  skinColor,
  shirtColor,
  pantsColor,
  shirtTexture = 'none',
  hairStyle,
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  seated = false,
  walkPhase = 0,
  walkAmp = 0,
  torsoPitch = 0,
  torsoYaw = 0,
  torsoRoll = 0,
  headPitch = 0,
  headYaw = 0,
  headRoll = 0,
  rightShoulder = [-0.15, 0, 0.08],
  rightElbow = [-0.22, 0, 0],
  leftShoulder = [-0.15, 0, -0.08],
  leftElbow = [-0.22, 0, 0],
  face,
  rightHandItem = 'none',
  leftHandItem = 'none',
}) => {
  const geoms = useMemo(() => {
    const head = new RoundedBoxGeometry(0.66, 0.70, 0.62, 6, 0.2);
    const torso = new RoundedBoxGeometry(0.92, 1.02, 0.46, 4, 0.1);
    const upperLimb = new RoundedBoxGeometry(0.27, 0.50, 0.27, 4, 0.075);
    const lowerLimb = new RoundedBoxGeometry(0.24, 0.48, 0.24, 4, 0.07);
    const legUpper = new RoundedBoxGeometry(0.36, 0.54, 0.36, 4, 0.08);
    const legLower = new RoundedBoxGeometry(0.33, 0.52, 0.34, 4, 0.075);
    const shoe = new RoundedBoxGeometry(0.35, 0.16, 0.48, 3, 0.05);
    const palm = new RoundedBoxGeometry(0.21, 0.21, 0.13, 4, 0.05);
    const hairCap = new RoundedBoxGeometry(0.66, 0.17, 0.62, 4, 0.065);
    const hairSide = new RoundedBoxGeometry(0.10, 0.30, 0.50, 3, 0.04);
    const hairBack = new RoundedBoxGeometry(0.64, 0.38, 0.11, 3, 0.045);

    const faceGeo = new THREE.PlaneGeometry(0.60, 0.60, 10, 10);
    const posAttr = faceGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      posAttr.setZ(i, -0.056 * (vx * vx * 3.8) - 0.026 * (vy * vy * 2.8));
    }
    faceGeo.computeVertexNormals();
    return {
      head,
      torso,
      upperLimb,
      lowerLimb,
      legUpper,
      legLower,
      shoe,
      palm,
      hairCap,
      hairSide,
      hairBack,
      faceGeo,
    };
  }, []);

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
    drawMemePortraitFace(faceHandle.ctx, style, face);
    faceHandle.texture.needsUpdate = true;
  }, [
    faceHandle,
    style,
    face.smile,
    face.squint,
    face.deadpanLid,
    face.eyeWide,
    face.browL,
    face.browR,
    face.browFurrow,
    face.eyeX,
    face.eyeY,
    face.blink,
    face.mouthOpen,
    face.mouthWidth,
    face.sweatDrop,
  ]);

  const frontShirtTex = useMemo(() => {
    if (shirtTexture === 'red51') return getRed51ShirtTexture();
    if (shirtTexture === 'icardiJacket') return getIcardiBenchJacketTexture();
    return null;
  }, [shirtTexture]);

  // Real sinusoidal knee-bend walk gait (zero skate!)
  const legSwingR = seated ? -1.42 : Math.sin(walkPhase) * 0.62 * walkAmp;
  const legSwingL = seated ? -1.42 : -Math.sin(walkPhase) * 0.62 * walkAmp;
  const kneeBendR = seated ? 1.44 : Math.max(0, -Math.cos(walkPhase)) * 0.58 * walkAmp;
  const kneeBendL = seated ? 1.44 : Math.max(0, Math.cos(walkPhase)) * 0.58 * walkAmp;
  const walkBob = seated ? 0 : Math.abs(Math.sin(walkPhase)) * 0.06 * walkAmp;

  // Pelvis height: seated = 0.66 on bench seat, standing = 1.04 feet flush at y = 0!
  const hipY = seated ? 0.64 : 1.04 + walkBob;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <group position={[0, hipY, 0]}>
        {/* --- LEGS --- */}
        {/* Right Leg (-X) */}
        <group position={[-0.23, -0.02, 0]} rotation={[legSwingR, 0, 0]}>
          <mesh geometry={geoms.legUpper} position={[0, -0.26, 0]} castShadow>
            <meshStandardMaterial color={pantsColor} roughness={0.74} />
          </mesh>
          <group position={[0, -0.52, 0]} rotation={[kneeBendR, 0, 0]}>
            <mesh geometry={geoms.legLower} position={[0, -0.24, 0]} castShadow>
              <meshStandardMaterial color={pantsColor} roughness={0.74} />
            </mesh>
            <mesh geometry={geoms.shoe} position={[0, -0.46, 0.06]} castShadow>
              <meshStandardMaterial color="#18181b" roughness={0.5} />
            </mesh>
          </group>
        </group>

        {/* Left Leg (+X) */}
        <group position={[0.23, -0.02, 0]} rotation={[legSwingL, 0, 0]}>
          <mesh geometry={geoms.legUpper} position={[0, -0.26, 0]} castShadow>
            <meshStandardMaterial color={pantsColor} roughness={0.74} />
          </mesh>
          <group position={[0, -0.52, 0]} rotation={[kneeBendL, 0, 0]}>
            <mesh geometry={geoms.legLower} position={[0, -0.24, 0]} castShadow>
              <meshStandardMaterial color={pantsColor} roughness={0.74} />
            </mesh>
            <mesh geometry={geoms.shoe} position={[0, -0.46, 0.06]} castShadow>
              <meshStandardMaterial color="#18181b" roughness={0.5} />
            </mesh>
          </group>
        </group>

        {/* --- TORSO --- */}
        <group rotation={[torsoPitch, torsoYaw, torsoRoll]}>
          <mesh geometry={geoms.torso} position={[0, 0.50, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={shirtColor} roughness={0.68} />
          </mesh>

          {/* Front Printed Shirt Plane (Red "5 1" Tee or Icardi Bench Jacket!) */}
          {frontShirtTex && (
            <mesh position={[0, 0.50, 0.234]}>
              <planeGeometry args={[0.84, 0.94]} />
              <meshStandardMaterial map={frontShirtTex} roughness={0.64} />
            </mesh>
          )}

          {/* Neck & Head */}
          <mesh position={[0, 1.06, 0]}>
            <cylinderGeometry args={[0.14, 0.16, 0.16, 14]} />
            <meshStandardMaterial color={skinColor} roughness={0.48} />
          </mesh>

          <group position={[0, 1.14, 0]} rotation={[headPitch, headYaw, headRoll]}>
            <mesh geometry={geoms.head} position={[0, 0.35, 0]} castShadow>
              <meshStandardMaterial color={skinColor} roughness={0.44} />
            </mesh>

            {/* Subtle sculpted 3D nose tip */}
            <mesh position={[0, 0.32, 0.312]} scale={[0.72, 1.06, 0.42]}>
              <sphereGeometry args={[0.039, 12, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.44} />
            </mesh>

            {/* Ears */}
            <mesh position={[-0.33, 0.34, -0.01]} scale={[0.52, 1.1, 0.78]}>
              <sphereGeometry args={[0.085, 12, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.5} />
            </mesh>
            <mesh position={[0.33, 0.34, -0.01]} scale={[0.52, 1.1, 0.78]}>
              <sphereGeometry args={[0.085, 12, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.5} />
            </mesh>

            {/* 1024px Live Realistic Portrait Face */}
            <mesh geometry={geoms.faceGeo} position={[0, 0.34, 0.316]}>
              <meshBasicMaterial
                map={faceHandle.texture}
                transparent
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>

            {/* --- 3D Hair Per Character --- */}
            {hairStyle === 'buzz' && (
              <mesh geometry={geoms.hairCap} position={[0, 0.65, -0.02]} scale={[0.98, 0.72, 0.96]}>
                <meshStandardMaterial color="#181210" roughness={0.86} />
              </mesh>
            )}

            {hairStyle === 'icardiBlonde' && (
              <group>
                {/* Iconic Mauro Icardi platinum-blonde styled top hair! */}
                <mesh geometry={geoms.hairCap} position={[0, 0.68, -0.01]} scale={[1.02, 1.12, 1.02]}>
                  <meshStandardMaterial color="#fde68a" roughness={0.62} />
                </mesh>
                <mesh position={[0.04, 0.75, 0.16]} rotation={[0.14, 0, -0.1]}>
                  <boxGeometry args={[0.48, 0.12, 0.24]} />
                  <meshStandardMaterial color="#fef08a" roughness={0.58} />
                </mesh>
                {/* Darker faded sides like real Icardi! */}
                <mesh geometry={geoms.hairSide} position={[-0.31, 0.49, -0.03]} scale={[0.85, 0.85, 0.92]}>
                  <meshStandardMaterial color="#786246" roughness={0.78} />
                </mesh>
                <mesh geometry={geoms.hairSide} position={[0.31, 0.49, -0.03]} scale={[0.85, 0.85, 0.92]}>
                  <meshStandardMaterial color="#786246" roughness={0.78} />
                </mesh>
                <mesh geometry={geoms.hairBack} position={[0, 0.48, -0.29]}>
                  <meshStandardMaterial color="#786246" roughness={0.8} />
                </mesh>
              </group>
            )}

            {hairStyle === 'paranoidGray' && (
              <group>
                <mesh geometry={geoms.hairCap} position={[0, 0.66, -0.02]}>
                  <meshStandardMaterial color="#64748b" roughness={0.84} />
                </mesh>
                <mesh geometry={geoms.hairSide} position={[-0.31, 0.48, -0.02]}>
                  <meshStandardMaterial color="#94a3b8" roughness={0.84} />
                </mesh>
                <mesh geometry={geoms.hairSide} position={[0.31, 0.48, -0.02]}>
                  <meshStandardMaterial color="#94a3b8" roughness={0.84} />
                </mesh>
                <mesh geometry={geoms.hairBack} position={[0, 0.47, -0.29]}>
                  <meshStandardMaterial color="#475569" roughness={0.86} />
                </mesh>
              </group>
            )}

            {hairStyle === 'shortBrown' && (
              <group>
                <mesh geometry={geoms.hairCap} position={[0, 0.67, -0.01]}>
                  <meshStandardMaterial color="#3b2618" roughness={0.76} />
                </mesh>
                <mesh geometry={geoms.hairSide} position={[-0.31, 0.49, -0.02]}>
                  <meshStandardMaterial color="#3b2618" roughness={0.78} />
                </mesh>
                <mesh geometry={geoms.hairSide} position={[0.31, 0.49, -0.02]}>
                  <meshStandardMaterial color="#3b2618" roughness={0.78} />
                </mesh>
                <mesh geometry={geoms.hairBack} position={[0, 0.48, -0.29]}>
                  <meshStandardMaterial color="#2b1b11" roughness={0.8} />
                </mesh>
              </group>
            )}

            {hairStyle === 'heroMessy' && (
              <group>
                <mesh geometry={geoms.hairCap} position={[0, 0.68, -0.01]} scale={[1.04, 1.15, 1.04]}>
                  <meshStandardMaterial color="#1f1714" roughness={0.72} />
                </mesh>
                <mesh position={[-0.14, 0.75, 0.19]} rotation={[0.2, 0.2, 0.25]}>
                  <boxGeometry args={[0.22, 0.12, 0.22]} />
                  <meshStandardMaterial color="#1f1714" roughness={0.72} />
                </mesh>
                <mesh position={[0.14, 0.76, 0.16]} rotation={[0.15, -0.2, -0.2]}>
                  <boxGeometry args={[0.24, 0.13, 0.24]} />
                  <meshStandardMaterial color="#291f1b" roughness={0.72} />
                </mesh>
                <mesh geometry={geoms.hairSide} position={[-0.31, 0.49, -0.02]}>
                  <meshStandardMaterial color="#1f1714" roughness={0.76} />
                </mesh>
                <mesh geometry={geoms.hairSide} position={[0.31, 0.49, -0.02]}>
                  <meshStandardMaterial color="#1f1714" roughness={0.76} />
                </mesh>
                <mesh geometry={geoms.hairBack} position={[0, 0.48, -0.29]}>
                  <meshStandardMaterial color="#1f1714" roughness={0.78} />
                </mesh>
              </group>
            )}
          </group>

          {/* --- RIGHT ARM (-X, viewer-left when facing +Z) --- */}
          <group position={[-0.56, 0.88, 0]} rotation={rightShoulder}>
            <mesh geometry={geoms.upperLimb} position={[0, -0.21, 0]} castShadow>
              <meshStandardMaterial
                color={style === 'kanimiz_boy' ? shirtColor : shirtColor}
                roughness={0.68}
              />
            </mesh>
            <group position={[0, -0.44, 0]} rotation={rightElbow}>
              <mesh geometry={geoms.lowerLimb} position={[0, -0.20, 0]} castShadow>
                <meshStandardMaterial
                  color={shirtTexture === 'red51' ? skinColor : shirtColor}
                  roughness={0.58}
                />
              </mesh>
              <mesh geometry={geoms.palm} position={[0, -0.46, 0.01]} castShadow>
                <meshStandardMaterial color={skinColor} roughness={0.48} />
              </mesh>

              {/* Smartphone prop welded cleanly into right hand */}
              {rightHandItem === 'phone' && (
                <group position={[0.02, -0.50, 0.10]} rotation={[0.35, -0.15, 0]}>
                  <mesh castShadow>
                    <boxGeometry args={[0.17, 0.30, 0.028]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.25} metalness={0.6} />
                  </mesh>
                  <mesh position={[0, 0, 0.016]}>
                    <planeGeometry args={[0.145, 0.265]} />
                    <meshBasicMaterial color="#38bdf8" />
                  </mesh>
                </group>
              )}

              {/* Innocent grocery bag prop (yellow-blue market bag with baguette!) */}
              {rightHandItem === 'groceryBag' && (
                <group position={[0, -0.76, 0.04]}>
                  <mesh castShadow>
                    <boxGeometry args={[0.38, 0.44, 0.24]} />
                    <meshStandardMaterial color="#facc15" roughness={0.55} />
                  </mesh>
                  {/* Blue market stripe */}
                  <mesh position={[0, 0.02, 0.122]}>
                    <planeGeometry args={[0.32, 0.12]} />
                    <meshStandardMaterial color="#1d4ed8" roughness={0.5} />
                  </mesh>
                  {/* Baguette peeking out! */}
                  <mesh position={[-0.08, 0.30, 0]} rotation={[0, 0, 0.22]}>
                    <capsuleGeometry args={[0.055, 0.22, 6, 10]} />
                    <meshStandardMaterial color="#d97706" roughness={0.7} />
                  </mesh>
                  {/* Bag handles */}
                  <mesh position={[0, 0.26, 0]}>
                    <torusGeometry args={[0.09, 0.018, 8, 16, Math.PI]} />
                    <meshStandardMaterial color="#eab308" roughness={0.5} />
                  </mesh>
                </group>
              )}
            </group>
          </group>

          {/* --- LEFT ARM (+X, viewer-right when facing +Z) --- */}
          <group position={[0.56, 0.88, 0]} rotation={leftShoulder}>
            <mesh geometry={geoms.upperLimb} position={[0, -0.21, 0]} castShadow>
              <meshStandardMaterial color={shirtColor} roughness={0.68} />
            </mesh>
            <group position={[0, -0.44, 0]} rotation={leftElbow}>
              <mesh geometry={geoms.lowerLimb} position={[0, -0.20, 0]} castShadow>
                <meshStandardMaterial
                  color={shirtTexture === 'red51' ? skinColor : shirtColor}
                  roughness={0.58}
                />
              </mesh>
              <mesh geometry={geoms.palm} position={[0, -0.46, 0.01]} castShadow>
                <meshStandardMaterial color={skinColor} roughness={0.48} />
              </mesh>

              {leftHandItem === 'groceryBag' && (
                <group position={[0, -0.76, 0.04]}>
                  <mesh castShadow>
                    <boxGeometry args={[0.38, 0.44, 0.24]} />
                    <meshStandardMaterial color="#ef4444" roughness={0.55} />
                  </mesh>
                  <mesh position={[0, 0.02, 0.122]}>
                    <planeGeometry args={[0.32, 0.12]} />
                    <meshStandardMaterial color="#f8fafc" roughness={0.5} />
                  </mesh>
                  <mesh position={[0.07, 0.28, 0]} rotation={[0, 0, -0.18]}>
                    <boxGeometry args={[0.11, 0.24, 0.11]} />
                    <meshStandardMaterial color="#38bdf8" roughness={0.4} />
                  </mesh>
                  <mesh position={[0, 0.26, 0]}>
                    <torusGeometry args={[0.09, 0.018, 8, 16, Math.PI]} />
                    <meshStandardMaterial color="#dc2626" roughness={0.5} />
                  </mesh>
                </group>
              )}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

/**
 * Dramatic Gray Spotlight Studio for "Kanımız Dondu!" (1:1 `nqroaQ_mKFQ` atmosphere!)
 */
export const KanimizDonduStudio3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => {
  const wallTex = useMemo(() => {
    const key = 'kanimiz_studio_wall';
    const cached = staticTexCache.get(key);
    if (cached) return cached;
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(256, 200, 30, 256, 256, 360);
    g.addColorStop(0, '#9ca3af');
    g.addColorStop(0.55, '#4b5563');
    g.addColorStop(1, '#111827');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    staticTexCache.set(key, t);
    return t;
  }, []);

  return (
    <group position={position}>
      {/* Vignetted dramatic gray backdrop */}
      <mesh position={[0, 2.2, -2.2]}>
        <planeGeometry args={[12, 10]} />
        <meshBasicMaterial map={wallTex} />
      </mesh>
      {/* Matte studio floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#1f2937" roughness={0.85} />
      </mesh>
      {/* Soft overhead theatrical spotlight cone */}
      <mesh position={[0, 3.4, -0.3]} rotation={[0, 0, 0]}>
        <coneGeometry args={[2.6, 5.2, 24, 1, true]} />
        <meshBasicMaterial
          color="#e5e7eb"
          transparent
          opacity={0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};

/**
 * Night Football Stadium Dugout / Yedek Kulübesi for "Geç Oldu Okanım..."!
 * Includes transparent plexiglass canopy, 3 cushioned bench seats, glowing night
 * stadium floodlight towers, pitch grass edge, and animated rain streaks!
 */
export const YedekKulubesi3D: React.FC<{
  position?: [number, number, number];
  t: number;
}> = ({position = [0, 0, 0], t}) => {
  const rainDrops = useMemo(() => {
    const arr: {x: number; y0: number; z: number; speed: number; len: number}[] = [];
    for (let i = 0; i < 42; i++) {
      arr.push({
        x: -3.4 + ((i * 73) % 68) / 10,
        y0: ((i * 41) % 50) / 10,
        z: -1.2 + ((i * 29) % 34) / 10,
        speed: 4.5 + (i % 4) * 1.1,
        len: 0.28 + (i % 3) * 0.08,
      });
    }
    return arr;
  }, []);

  return (
    <group position={position}>
      {/* Night sky backdrop */}
      <mesh position={[0, 5.5, -14]}>
        <planeGeometry args={[40, 24]} />
        <meshBasicMaterial color="#050b18" />
      </mesh>

      {/* Stadium Pitch Grass & White Sideline */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color="#14532d" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.01, 2.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 0.14]} />
        <meshBasicMaterial color="#f8fafc" />
      </mesh>

      {/* Distant Stadium Stands Silhouette + Glowing Advertising Boards */}
      <mesh position={[0, 2.2, -7.5]}>
        <boxGeometry args={[24, 4.4, 2.5]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.55, -6.1]}>
        <planeGeometry args={[22, 0.72]} />
        <meshBasicMaterial color="#991b1b" />
      </mesh>
      <mesh position={[0, 0.55, -6.08]}>
        <planeGeometry args={[8, 0.35]} />
        <meshBasicMaterial color="#facc15" />
      </mesh>

      {/* Twin Towering Night Stadium Floodlights */}
      {[-5.2, 5.2].map((fx, idx) => (
        <group key={idx} position={[fx, 0, -9.2]}>
          <mesh position={[0, 4.2, 0]}>
            <cylinderGeometry args={[0.14, 0.22, 8.4, 10]} />
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, 8.4, 0.2]} rotation={[0.28, 0, 0]}>
            <boxGeometry args={[1.9, 1.0, 0.25]} />
            <meshBasicMaterial color="#e0f2fe" />
          </mesh>
        </group>
      ))}

      {/* --- THE YEDEK KULÜBESİ (PLEXIGLASS DUGOUT SHELTER) --- */}
      {/* Concrete base pad */}
      <mesh position={[0, 0.05, -0.35]}>
        <boxGeometry args={[4.4, 0.1, 1.9]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} />
      </mesh>

      {/* Transparent Blue-Tinted Plexiglass Back Wall & Curved Roof */}
      <mesh position={[0, 1.55, -1.18]}>
        <boxGeometry args={[4.2, 2.8, 0.06]} />
        <meshPhysicalMaterial
          color="#bae6fd"
          transparent
          opacity={0.22}
          roughness={0.12}
          metalness={0.1}
        />
      </mesh>
      <mesh position={[0, 2.92, -0.32]} rotation={[0.14, 0, 0]}>
        <boxGeometry args={[4.26, 0.07, 1.85]} />
        <meshPhysicalMaterial
          color="#7dd3fc"
          transparent
          opacity={0.26}
          roughness={0.14}
        />
      </mesh>
      {/* Left & right plexiglass side shields */}
      {[-2.1, 2.1].map((sx, i) => (
        <mesh key={i} position={[sx, 1.52, -0.35]}>
          <boxGeometry args={[0.06, 2.75, 1.68]} />
          <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.18} roughness={0.15} />
        </mesh>
      ))}

      {/* Brushed Aluminum Structural Pillars & Roof Frame */}
      {[-2.1, -0.72, 0.72, 2.1].map((px, i) => (
        <mesh key={i} position={[px, 1.52, -1.16]}>
          <boxGeometry args={[0.09, 2.88, 0.09]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0, 2.82, 0.56]}>
        <boxGeometry args={[4.3, 0.1, 0.1]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.28} />
      </mesh>

      {/* 3 Cushioned Black & Red Stadium Bench Bucket Seats (middle seat at x=0 for Can/Hero!) */}
      {[-1.25, 0, 1.25].map((bx, i) => (
        <group key={i} position={[bx, 0, -0.35]}>
          {/* Seat metal pedestal */}
          <mesh position={[0, 0.24, 0]}>
            <boxGeometry args={[0.24, 0.42, 0.24]} />
            <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* Seat cushion (top at y = 0.50 -> seated hips at 0.64 sit cleanly ON TOP!) */}
          <mesh position={[0, 0.45, 0.05]} castShadow>
            <boxGeometry args={[0.92, 0.12, 0.72]} />
            <meshStandardMaterial color="#111827" roughness={0.55} />
          </mesh>
          {/* Racing-style red-trimmed seat backrest */}
          <mesh position={[0, 1.05, -0.28]} rotation={[-0.08, 0, 0]} castShadow>
            <boxGeometry args={[0.88, 1.15, 0.14]} />
            <meshStandardMaterial color="#111827" roughness={0.55} />
          </mesh>
          {/* Red side bolsters */}
          <mesh position={[-0.41, 1.05, -0.22]} rotation={[-0.08, 0, 0]}>
            <boxGeometry args={[0.10, 1.12, 0.18]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.5} />
          </mesh>
          <mesh position={[0.41, 1.05, -0.22]} rotation={[-0.08, 0, 0]}>
            <boxGeometry args={[0.10, 1.12, 0.18]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.5} />
          </mesh>
          {/* Yellow headrest strip */}
          <mesh position={[0, 1.54, -0.25]}>
            <boxGeometry args={[0.52, 0.14, 0.16]} />
            <meshStandardMaterial color="#facc15" roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Subtle Night Drizzle Rain Streaks for Dramatic Atmosphere */}
      {rainDrops.map((r, i) => {
        const y = 4.6 - ((r.y0 + t * r.speed) % 4.6);
        return (
          <mesh key={i} position={[r.x, y, r.z]} rotation={[0, 0, 0.08]}>
            <boxGeometry args={[0.014, r.len, 0.014]} />
            <meshBasicMaterial color="#bae6fd" transparent opacity={0.32} />
          </mesh>
        );
      })}
    </group>
  );
};
