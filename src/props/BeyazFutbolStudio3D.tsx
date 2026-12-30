import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type BeyazHostId = 'sinan' | 'ahmet' | 'abdulkerim' | 'ertem';

/**
 * High-expressiveness continuous facial rig parameters with independent
 * left/right smile asymmetry, brow asymmetry, cheek puff, and vowel rounding!
 */
export interface BeyazFaceParams {
  /** Left mouth corner lift (-1 frown .. +1 wide grin) */
  smileL: number;
  /** Right mouth corner lift (-1 frown .. +1 wide grin) */
  smileR: number;
  /** 0 = relaxed open eyes, 1 = deep laughing Duchenne squint + lower lid bulge */
  squint: number;
  /** 0 = relaxed, 1 = heavy hooded deadpan upper-eyelid droop */
  deadpanLid: number;
  /** 0 = normal, 1 = wide surprised/earnest eye opening */
  eyeWide: number;
  /** -1 = furrowed down, 0 = neutral, +1 = raised expressive left brow */
  browL: number;
  /** -1 = furrowed down, 0 = neutral, +1 = raised expressive right brow */
  browR: number;
  /** 0 = relaxed brow bridge, 1 = deep inner brow pinch (confusion/skepticism) */
  browFurrow: number;
  /** Eye gaze X (-1 viewer-left .. +1 viewer-right) */
  eyeX: number;
  /** Eye gaze Y (-1 down .. +1 up) */
  eyeY: number;
  /** 0 = open, 1 = closed blink */
  blink: number;
  /** 0 = closed mouth, 1 = wide open speaking/laughing jaw */
  mouthOpen: number;
  /** -1 = rounded "O/U" pucker, 0 = natural, +1 = wide "E/A/grin" stretch */
  mouthWidth: number;
  /** 0 = normal, 1 = tight pressed skeptical lips (Ahmet/Ertem disbelief) */
  lipPress: number;
}

export interface BeyazHostPose {
  torsoYaw: number;
  torsoPitch: number;
  torsoRoll: number;
  shoulderLiftL: number;
  shoulderLiftR: number;
  torsoY: number;
  headYaw: number;
  headPitch: number;
  headRoll: number;
  /** Character's RIGHT arm (at -X, viewer-left when facing +Z) */
  rightShoulder: [number, number, number];
  rightElbow: [number, number, number];
  rightWrist: [number, number, number];
  /** Character's LEFT arm (at +X, viewer-right when facing +Z) */
  leftShoulder: [number, number, number];
  leftElbow: [number, number, number];
  leftWrist: [number, number, number];
  face: BeyazFaceParams;
}

interface HostFaceHandle {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

/**
 * Renders a 1024x1024 high-detail realistic stylized Roblox celebrity portrait face!
 * Coordinates are designed on a 512-unit logical grid scaled 2x for razor-sharp
 * individual brow hairs, striated irises, teardrop tear ducts, realistic lower-lid
 * Duchenne squint pouches, shaded cheekbones, anatomical nostrils, Cupid's bow lips,
 * separated upper/lower teeth, and rich multi-tone salt-and-pepper beards.
 */
function drawUltraRealisticBeyazFace(
  ctx: CanvasRenderingContext2D,
  who: BeyazHostId,
  f: BeyazFaceParams,
): void {
  const S = 1024;
  ctx.save();
  ctx.clearRect(0, 0, S, S);
  // Work in crisp 512x512 logical space rendered at 2x retina (1024x1024)!
  ctx.scale(2, 2);

  const eyeYPos = 212;
  const leftEyeX = 170;
  const rightEyeX = 342;
  const lookDx = clamp(f.eyeX, -1, 1) * 16;
  const lookDy = clamp(f.eyeY, -1, 1) * -10;

  const smileAvg = (f.smileL + f.smileR) * 0.5;
  const smilePos = clamp(smileAvg, 0, 1);
  const smileNeg = clamp(-smileAvg, 0, 1);
  const squint = clamp(f.squint, 0, 1);
  const deadpan = clamp(f.deadpanLid, 0, 1);
  const eyeWide = clamp(f.eyeWide, 0, 1);
  const blink = clamp(f.blink, 0, 1);
  const open = clamp(f.mouthOpen, 0, 1);
  const widthFactor = clamp(f.mouthWidth, -1, 1);

  // --- 1. ANATOMICAL SUBSURFACE SKIN CONTOURING & CHEEKBONE MODELING ---
  // Soft temple & jawline ambient depth (sculpts flat Roblox face into realistic portrait!)
  const templeL = ctx.createRadialGradient(54, 240, 12, 54, 240, 105);
  templeL.addColorStop(0, 'rgba(128, 72, 48, 0.24)');
  templeL.addColorStop(1, 'rgba(128, 72, 48, 0)');
  ctx.fillStyle = templeL;
  ctx.fillRect(0, 110, 170, 290);

  const templeR = ctx.createRadialGradient(458, 240, 12, 458, 240, 105);
  templeR.addColorStop(0, 'rgba(128, 72, 48, 0.24)');
  templeR.addColorStop(1, 'rgba(128, 72, 48, 0)');
  ctx.fillStyle = templeR;
  ctx.fillRect(342, 110, 170, 290);

  // Subtle forehead specular dome warmth (makes Sinan & Ahmet look softly lit!)
  const foreGlow = ctx.createRadialGradient(256, 112, 14, 256, 112, 120);
  foreGlow.addColorStop(0, 'rgba(255, 238, 224, 0.28)');
  foreGlow.addColorStop(1, 'rgba(255, 238, 224, 0)');
  ctx.fillStyle = foreGlow;
  ctx.beginPath();
  ctx.ellipse(256, 112, 125, 62, 0, 0, Math.PI * 2);
  ctx.fill();

  // Deep anatomical orbital eye sockets (creates authentic 3D brow-ridge depth!)
  for (const cx of [leftEyeX, rightEyeX]) {
    const sock = ctx.createRadialGradient(cx, eyeYPos + 3, 20, cx, eyeYPos + 6, 62);
    sock.addColorStop(0, 'rgba(116, 64, 44, 0.26)');
    sock.addColorStop(0.6, 'rgba(116, 64, 44, 0.10)');
    sock.addColorStop(1, 'rgba(116, 64, 44, 0)');
    ctx.fillStyle = sock;
    ctx.beginPath();
    ctx.ellipse(cx, eyeYPos + 6, 62, 44, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm rose-peach cheek apples + specular cheekbone highlights (lift naturally when smiling!)
  const cheekLiftY = -smilePos * 14 - squint * 6;
  const cheekAlpha =
    who === 'sinan'
      ? 0.2 + smilePos * 0.26
      : who === 'ahmet'
        ? 0.1 + smilePos * 0.16
        : 0.12 + smilePos * 0.18;
  for (const cx of [118, 394]) {
    const blush = ctx.createRadialGradient(
      cx,
      284 + cheekLiftY,
      10,
      cx,
      284 + cheekLiftY,
      62,
    );
    blush.addColorStop(0, `rgba(224, 98, 82, ${cheekAlpha})`);
    blush.addColorStop(0.65, `rgba(224, 98, 82, ${cheekAlpha * 0.35})`);
    blush.addColorStop(1, 'rgba(224, 98, 82, 0)');
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.ellipse(cx, 284 + cheekLiftY, 60, 38, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft cheekbone studio highlight right above cheek apple
    const hi = ctx.createRadialGradient(
      cx + (cx < 256 ? 12 : -12),
      258 + cheekLiftY,
      4,
      cx + (cx < 256 ? 12 : -12),
      258 + cheekLiftY,
      36,
    );
    hi.addColorStop(0, `rgba(255, 240, 228, ${0.18 + smilePos * 0.22})`);
    hi.addColorStop(1, 'rgba(255, 240, 228, 0)');
    ctx.fillStyle = hi;
    ctx.beginPath();
    ctx.ellipse(cx + (cx < 256 ? 12 : -12), 258 + cheekLiftY, 34, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dynamic forehead wrinkles (3 organic curved creases deepening when brows rise!)
  const avgBrowRaise = clamp((f.browL + f.browR) * 0.5, 0, 1);
  if (who === 'sinan' || who === 'ahmet' || who === 'abdulkerim') {
    const baseWrinkle = who === 'sinan' ? 0.22 : who === 'ahmet' ? 0.2 : 0.14;
    const wAlpha = baseWrinkle + avgBrowRaise * 0.36;
    const lift = avgBrowRaise * 9;
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const yy = 104 + k * 14 - lift * (1 - k * 0.18);
      const span = 72 - k * 8;
      // Soft shadow crease
      ctx.strokeStyle = `rgba(118, 66, 44, ${wAlpha * (1 - k * 0.18)})`;
      ctx.lineWidth = 3.2 - k * 0.4;
      ctx.beginPath();
      ctx.moveTo(256 - span, yy);
      ctx.quadraticCurveTo(256, yy - 8 - avgBrowRaise * 5, 256 + span, yy);
      ctx.stroke();
      // Tiny light ridge just below crease for 3D skin fold illusion
      ctx.strokeStyle = `rgba(255, 232, 214, ${wAlpha * 0.45})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(256 - span + 8, yy + 3);
      ctx.quadraticCurveTo(256, yy - 5 - avgBrowRaise * 5, 256 + span - 8, yy + 3);
      ctx.stroke();
    }
  }

  // Glabella "11" vertical frown creases between eyebrows
  if (f.browFurrow > 0.06) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(108, 60, 42, ${0.48 * f.browFurrow})`;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(243, 148);
    ctx.quadraticCurveTo(245, 166, 247, 184);
    ctx.moveTo(269, 148);
    ctx.quadraticCurveTo(267, 166, 265, 184);
    ctx.stroke();
  }

  // Deep realistic nasolabial smile folds + subtle cheek jowl shading (Sinan & Ahmet!)
  if (who === 'sinan' || who === 'ahmet') {
    const foldL = clamp(
      (who === 'ahmet' ? 0.3 : 0.16) + Math.max(0, f.smileL) * 0.44 + open * 0.1,
      0,
      0.72,
    );
    const foldR = clamp(
      (who === 'ahmet' ? 0.3 : 0.16) + Math.max(0, f.smileR) * 0.44 + open * 0.1,
      0,
      0.72,
    );
    const spreadL = Math.max(0, f.smileL) * 18;
    const spreadR = Math.max(0, f.smileR) * 18;

    // Left fold (shadow + highlight rim)
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(116, 66, 46, ${foldL})`;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(194 - spreadL * 0.25, 284);
    ctx.quadraticCurveTo(150 - spreadL, 324, 158 - spreadL * 0.55, 384 - Math.max(0, f.smileL) * 12);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 232, 214, ${foldL * 0.4})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(189 - spreadL * 0.25, 286);
    ctx.quadraticCurveTo(145 - spreadL, 326, 153 - spreadL * 0.55, 382 - Math.max(0, f.smileL) * 12);
    ctx.stroke();

    // Right fold
    ctx.strokeStyle = `rgba(116, 66, 46, ${foldR})`;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(318 + spreadR * 0.25, 284);
    ctx.quadraticCurveTo(362 + spreadR, 324, 354 + spreadR * 0.55, 384 - Math.max(0, f.smileR) * 12);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 232, 214, ${foldR * 0.4})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(323 + spreadR * 0.25, 286);
    ctx.quadraticCurveTo(367 + spreadR, 326, 359 + spreadR * 0.55, 382 - Math.max(0, f.smileR) * 12);
    ctx.stroke();

    // Mature under-mouth marionette shadow for Ahmet Çakar's deadpan gravitas
    if (who === 'ahmet') {
      ctx.strokeStyle = `rgba(112, 64, 46, ${0.26 + smileNeg * 0.28})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(194, 376);
      ctx.quadraticCurveTo(188, 404, 198, 424);
      ctx.moveTo(318, 376);
      ctx.quadraticCurveTo(324, 404, 314, 424);
      ctx.stroke();
    }
  }

  // Philtrum (subtle vertical dimple between nose and Cupid's bow)
  if (who === 'sinan' || who === 'ahmet') {
    ctx.strokeStyle = 'rgba(128, 76, 54, 0.22)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(248, 304);
    ctx.lineTo(245, 332);
    ctx.moveTo(264, 304);
    ctx.lineTo(267, 332);
    ctx.stroke();
  }

  // --- 2. RICH MULTI-LAYERED HAIR-STROKE BEARDS & MUSTACHES ---
  if (who === 'abdulkerim') {
    // Soft shadow under beard contour so it sits naturally on the face
    const beardGrad = ctx.createLinearGradient(0, 284, 0, 488);
    beardGrad.addColorStop(0, 'rgba(186, 196, 210, 0.84)');
    beardGrad.addColorStop(0.45, 'rgba(154, 166, 182, 0.94)');
    beardGrad.addColorStop(1, 'rgba(112, 124, 140, 0.98)');
    ctx.fillStyle = beardGrad;
    ctx.beginPath();
    ctx.moveTo(78, 256);
    ctx.lineTo(116, 266);
    ctx.quadraticCurveTo(132, 344, 186, 346);
    ctx.quadraticCurveTo(256, 330, 326, 346);
    ctx.quadraticCurveTo(380, 344, 396, 266);
    ctx.lineTo(434, 256);
    ctx.quadraticCurveTo(436, 402, 370, 462);
    ctx.quadraticCurveTo(256, 496, 142, 462);
    ctx.quadraticCurveTo(76, 402, 78, 256);
    ctx.closePath();
    ctx.fill();

    // 260 fine layered multi-tone salt-and-pepper beard hair strands!
    ctx.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
      const u = ((i * 37) % 260) / 260;
      const gx = 92 + u * 328 + Math.sin(i * 7.3) * 5;
      const distC = Math.abs(gx - 256) / 168;
      const minY = distC > 0.72 ? 276 : 344;
      const maxY = 476 - distC * distC * 68;
      if (maxY <= minY + 14) continue;
      const v = ((i * 53) % 100) / 100;
      const gy = minY + v * (maxY - minY - 12);
      const tone = i % 5;
      ctx.strokeStyle =
        tone === 0
          ? 'rgba(248, 250, 252, 0.72)'
          : tone === 1
            ? 'rgba(226, 232, 240, 0.62)'
            : tone === 2
              ? 'rgba(148, 163, 184, 0.55)'
              : tone === 3
                ? 'rgba(100, 116, 139, 0.48)'
                : 'rgba(51, 65, 85, 0.36)';
      ctx.lineWidth = 2.0 + (i % 3) * 0.6;
      const slant = (gx - 256) * 0.014;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + slant, gy + 11 + (i % 5));
      ctx.stroke();
    }

    // Layered natural salt-and-pepper mustache (lifts smoothly with smile!)
    const stacheLift = smilePos * 7;
    for (let i = 0; i < 64; i++) {
      const u = i / 63; // 0..1 left to right
      const mx = 166 + u * 180;
      const arch = Math.sin(u * Math.PI) * 20;
      const my = 330 - arch - stacheLift * (0.4 + 0.6 * Math.abs(u - 0.5) * 2);
      const dir = u < 0.5 ? -1 : 1;
      ctx.strokeStyle =
        i % 3 === 0
          ? 'rgba(241, 245, 249, 0.88)'
          : i % 3 === 1
            ? 'rgba(148, 163, 184, 0.84)'
            : 'rgba(100, 116, 139, 0.68)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(mx, my - 5);
      ctx.lineTo(mx + dir * 6, my + 12);
      ctx.stroke();
    }
  } else if (who === 'ertem') {
    // Crisp sculpted short dark charcoal salt-and-pepper beard
    const beardGrad = ctx.createLinearGradient(0, 296, 0, 486);
    beardGrad.addColorStop(0, 'rgba(38, 42, 50, 0.62)');
    beardGrad.addColorStop(0.45, 'rgba(28, 32, 40, 0.84)');
    beardGrad.addColorStop(1, 'rgba(20, 24, 32, 0.94)');
    ctx.fillStyle = beardGrad;
    ctx.beginPath();
    ctx.moveTo(84, 270);
    ctx.lineTo(118, 278);
    ctx.quadraticCurveTo(136, 348, 190, 350);
    ctx.quadraticCurveTo(256, 336, 322, 350);
    ctx.quadraticCurveTo(376, 348, 394, 278);
    ctx.lineTo(428, 270);
    ctx.quadraticCurveTo(428, 402, 366, 458);
    ctx.quadraticCurveTo(256, 488, 146, 458);
    ctx.quadraticCurveTo(84, 402, 84, 270);
    ctx.closePath();
    ctx.fill();

    // 200 fine short dark-charcoal & silver-fleck stubble hairs
    ctx.lineCap = 'round';
    for (let i = 0; i < 200; i++) {
      const u = ((i * 41) % 200) / 200;
      const gx = 98 + u * 316 + Math.sin(i * 8.1) * 4;
      const distC = Math.abs(gx - 256) / 160;
      const minY = distC > 0.72 ? 286 : 352;
      const maxY = 468 - distC * distC * 62;
      if (maxY <= minY + 12) continue;
      const v = ((i * 59) % 100) / 100;
      const gy = minY + v * (maxY - minY - 10);
      ctx.strokeStyle =
        i % 6 === 0
          ? 'rgba(148, 163, 184, 0.42)'
          : i % 2 === 0
            ? 'rgba(15, 23, 42, 0.55)'
            : 'rgba(51, 65, 85, 0.42)';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + 8);
      ctx.stroke();
    }

    // Crisp dark trimmed mustache
    for (let i = 0; i < 48; i++) {
      const u = i / 47;
      const mx = 178 + u * 156;
      const arch = Math.sin(u * Math.PI) * 16;
      const my = 328 - arch;
      ctx.strokeStyle = i % 5 === 0 ? 'rgba(100, 116, 139, 0.7)' : 'rgba(24, 28, 36, 0.88)';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(mx, my - 4);
      ctx.lineTo(mx + (u < 0.5 ? -3 : 3), my + 9);
      ctx.stroke();
    }
  }

  // --- 3. REALISTIC SHADED ANATOMICAL NOSE (Soft Bridge, Highlighted Tip, Nostrils & Cast Shadow) ---
  // Soft shadow underneath the nose tip
  const underNose = ctx.createRadialGradient(256, 294, 4, 256, 294, 34);
  underNose.addColorStop(0, 'rgba(106, 58, 38, 0.38)');
  underNose.addColorStop(0.55, 'rgba(106, 58, 38, 0.15)');
  underNose.addColorStop(1, 'rgba(106, 58, 38, 0)');
  ctx.fillStyle = underNose;
  ctx.beginPath();
  ctx.ellipse(256, 294, 34, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Left & right soft nose-bridge side shading
  const bridgeL = ctx.createLinearGradient(234, 256, 250, 256);
  bridgeL.addColorStop(0, 'rgba(124, 72, 50, 0)');
  bridgeL.addColorStop(1, 'rgba(124, 72, 50, 0.24)');
  ctx.fillStyle = bridgeL;
  ctx.fillRect(234, 218, 16, 66);

  const bridgeR = ctx.createLinearGradient(262, 256, 278, 256);
  bridgeR.addColorStop(0, 'rgba(124, 72, 50, 0.16)');
  bridgeR.addColorStop(1, 'rgba(124, 72, 50, 0)');
  ctx.fillStyle = bridgeR;
  ctx.fillRect(262, 218, 16, 66);

  // Subtle nose-bridge & tip specular highlight (catches studio key light!)
  const tipHi = ctx.createRadialGradient(256, 276, 2, 256, 276, 18);
  tipHi.addColorStop(0, 'rgba(255, 242, 232, 0.52)');
  tipHi.addColorStop(1, 'rgba(255, 242, 232, 0)');
  ctx.fillStyle = tipHi;
  ctx.beginPath();
  ctx.ellipse(256, 276, 15, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle anatomical nostrils & curved alar wings (nose widens slightly on wide laugh!)
  const flare = smilePos * 4;
  ctx.fillStyle = 'rgba(72, 34, 24, 0.62)';
  ctx.beginPath();
  ctx.ellipse(242 - flare * 0.5, 290, 6.2, 3.4, -0.25, 0, Math.PI * 2);
  ctx.ellipse(270 + flare * 0.5, 290, 6.2, 3.4, 0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(116, 66, 46, 0.44)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(238 - flare * 0.5, 286, 11, Math.PI * 0.55, Math.PI * 1.25);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(274 + flare * 0.5, 286, 11, -Math.PI * 0.25, Math.PI * 0.45);
  ctx.stroke();

  // --- 4. ULTRA-REALISTIC ANATOMICAL EYES (Striated Iris, Tear Duct, Upper Lid Shadow, Duchenne Pouch!) ---
  const drawEye = (cx: number, isRight: boolean) => {
    const dir = isRight ? 1 : -1;
    const eyeW = 37;
    const baseH = 26 + eyeWide * 7;

    const upperClose = clamp(blink + deadpan * 0.44 + squint * 0.26 - eyeWide * 0.14, 0, 1);
    const lowerRise = clamp(squint * 0.68 + smilePos * 0.26, 0, 0.88);
    const openFrac = clamp(1 - upperClose - lowerRise * 0.58, 0, 1);

    // Lower-eyelid muscular puff (orbicularis oculi pouch — the #1 secret to realistic smiling eyes!)
    const pouchAlpha = clamp(
      (who === 'ahmet' ? 0.34 : 0.14) + squint * 0.46 + smilePos * 0.24,
      0,
      0.65,
    );
    const pouchY = eyeYPos + 28 - lowerRise * 10;
    const pouchGrad = ctx.createRadialGradient(cx, pouchY - 4, 6, cx, pouchY - 4, 34);
    pouchGrad.addColorStop(0, `rgba(255, 236, 222, ${0.24 * (squint + smilePos * 0.5)})`);
    pouchGrad.addColorStop(1, 'rgba(255, 236, 222, 0)');
    ctx.fillStyle = pouchGrad;
    ctx.beginPath();
    ctx.ellipse(cx, pouchY - 4, 34, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(110, 62, 44, ${pouchAlpha})`;
    ctx.lineWidth = who === 'ahmet' ? 3.8 : 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - eyeW + 6, pouchY - 4);
    ctx.quadraticCurveTo(cx, pouchY + 9, cx + eyeW - 6, pouchY - 2);
    ctx.stroke();

    // Natural crow's feet laugh lines radiating from outer corner
    const crowAlpha = clamp(squint * 0.72 + smilePos * 0.34, 0, 0.7);
    if (crowAlpha > 0.08) {
      ctx.strokeStyle = `rgba(112, 64, 44, ${crowAlpha})`;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + dir * (eyeW + 1), eyeYPos + 1);
      ctx.quadraticCurveTo(cx + dir * (eyeW + 12), eyeYPos - 5, cx + dir * (eyeW + 22), eyeYPos - 10);
      ctx.moveTo(cx + dir * (eyeW + 2), eyeYPos + 8);
      ctx.quadraticCurveTo(cx + dir * (eyeW + 13), eyeYPos + 9, cx + dir * (eyeW + 23), eyeYPos + 12);
      ctx.moveTo(cx + dir * (eyeW + 1), eyeYPos + 14);
      ctx.quadraticCurveTo(cx + dir * (eyeW + 10), eyeYPos + 18, cx + dir * (eyeW + 17), eyeYPos + 24);
      ctx.stroke();
    }

    // Dynamic upper eyelid skin fold crease (drops naturally when eyelids droop/blink!)
    const foldY = lerp(eyeYPos - baseH - 12, eyeYPos - 2, upperClose * 0.65);
    ctx.strokeStyle = `rgba(104, 58, 40, ${0.42 + deadpan * 0.24})`;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - eyeW - 2, eyeYPos - 2 + upperClose * 6);
    ctx.quadraticCurveTo(cx, foldY, cx + eyeW + 2, eyeYPos - 1 + upperClose * 6);
    ctx.stroke();

    if (openFrac < 0.13) {
      // Closed eye: smooth smiling squint curve or relaxed blink line
      const arch = squint * 19 + smilePos * 11;
      ctx.strokeStyle = '#1c1512';
      ctx.lineWidth = 7.5 + squint * 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - eyeW + 4, eyeYPos + 6 + squint * 4);
      ctx.quadraticCurveTo(cx, eyeYPos + 6 - arch, cx + eyeW - 4, eyeYPos + 6 + squint * 4);
      ctx.stroke();
      return;
    }

    // Anatomical almond eye aperture (inner tear duct slightly lower, outer corner slightly lifted!)
    const topY = lerp(eyeYPos - baseH, eyeYPos + 6, upperClose);
    const botY = lerp(eyeYPos + baseH * 0.88, eyeYPos - 2, lowerRise);
    const innerX = cx - dir * eyeW;
    const outerX = cx + dir * eyeW;
    const innerY = eyeYPos + 5 + squint * 3;
    const outerY = eyeYPos + 1 + squint * 4;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(innerX, innerY);
    ctx.quadraticCurveTo(cx - dir * 4, topY - 10 * (1 - deadpan * 0.72), outerX, outerY);
    ctx.quadraticCurveTo(cx + dir * 4, botY + 9 * (1 - lowerRise), innerX, innerY);
    ctx.closePath();
    ctx.clip();

    // Realistic slightly shaded eyeball sclera (subtle pink corners + top lid cast shadow!)
    const scleraGrad = ctx.createRadialGradient(cx, eyeYPos + 4, 8, cx, eyeYPos + 4, eyeW + 6);
    scleraGrad.addColorStop(0, '#ffffff');
    scleraGrad.addColorStop(0.76, '#f1f5f9');
    scleraGrad.addColorStop(1, '#e2d5d0');
    ctx.fillStyle = scleraGrad;
    ctx.fillRect(cx - eyeW - 6, eyeYPos - baseH - 16, eyeW * 2 + 12, baseH * 2 + 32);

    // Subtle pink inner tear duct (caruncle) — huge jump in realism!
    ctx.fillStyle = 'rgba(214, 128, 122, 0.72)';
    ctx.beginPath();
    ctx.arc(innerX + dir * 3, innerY, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Rich anatomically detailed Iris with outer limbal ring & inner warm fibers!
    const ix = cx + lookDx;
    const iy = eyeYPos + lookDy;
    const irisR = 18.5;

    // Outer dark limbal ring
    const outerIris =
      who === 'ahmet' ? '#1f2d36' : who === 'sinan' ? '#2c1810' : '#1f1612';
    const midIris =
      who === 'ahmet' ? '#3d5563' : who === 'sinan' ? '#633c26' : '#4a3123';
    const innerIris =
      who === 'ahmet' ? '#5c7685' : who === 'sinan' ? '#8c5a3c' : '#6e4c36';

    const irisGrad = ctx.createRadialGradient(ix, iy + 3, 4, ix, iy, irisR);
    irisGrad.addColorStop(0, innerIris);
    irisGrad.addColorStop(0.58, midIris);
    irisGrad.addColorStop(0.84, outerIris);
    irisGrad.addColorStop(1, '#09090b');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
    ctx.fill();

    // Subtle radial iris fibers (gives real glassy depth!)
    ctx.strokeStyle = 'rgba(255, 224, 196, 0.16)';
    ctx.lineWidth = 1.2;
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(ix + Math.cos(ang) * 7, iy + Math.sin(ang) * 7);
      ctx.lineTo(ix + Math.cos(ang) * 15.5, iy + Math.sin(ang) * 15.5);
      ctx.stroke();
    }

    // Crisp dark pupil
    ctx.fillStyle = '#070709';
    ctx.beginPath();
    ctx.arc(ix, iy, 8.2, 0, Math.PI * 2);
    ctx.fill();

    // Realistic cast shadow from upper eyelid onto top of sclera & iris!
    const lidShadow = ctx.createLinearGradient(0, topY - 4, 0, topY + 18);
    lidShadow.addColorStop(0, 'rgba(25, 16, 14, 0.56)');
    lidShadow.addColorStop(1, 'rgba(25, 16, 14, 0)');
    ctx.fillStyle = lidShadow;
    ctx.fillRect(cx - eyeW - 4, topY - 6, eyeW * 2 + 8, 24);

    // Bright studio softbox key catchlight + tiny lower cyan bounce catchlight!
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.beginPath();
    ctx.ellipse(ix - 5.8, iy - 5.6, 5.2, 4.0, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(186, 230, 253, 0.65)';
    ctx.beginPath();
    ctx.arc(ix + 5.6, iy + 5.2, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Realistic tapered upper lash line (thicker toward outer corner!)
    ctx.strokeStyle = '#181210';
    ctx.lineWidth = 6.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(innerX, innerY);
    ctx.quadraticCurveTo(cx - dir * 4, topY - 10 * (1 - deadpan * 0.72), outerX, outerY);
    ctx.stroke();

    // Soft natural lower waterline rim
    ctx.strokeStyle = `rgba(112, 66, 52, ${0.42 + squint * 0.3})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(innerX + dir * 3, innerY + 1);
    ctx.quadraticCurveTo(cx + dir * 4, botY + 9 * (1 - lowerRise), outerX - dir * 2, outerY + 1);
    ctx.stroke();
  };

  drawEye(leftEyeX, false);
  drawEye(rightEyeX, true);

  // --- 5. MULTI-HAIR ANATOMICAL EYEBROWS (42 Layered Hairs Per Brow — ZERO Flat Marker Bars!) ---
  const drawNaturalBrow = (cx: number, isRight: boolean, liftVal: number) => {
    const dir = isRight ? 1 : -1;
    const baseY = 158 - liftVal * 19;
    const innerDrop = f.browFurrow * 18 - liftVal * 7;
    const outerLift = -liftVal * 10 + smileNeg * 6;
    const archPeak = -13 - Math.max(0, liftVal) * 12 + deadpan * 10;

    const x0 = cx - dir * 38;
    const y0 = baseY + 8 + innerDrop;
    const x1 = cx + dir * 6;
    const y1 = baseY + archPeak;
    const x2 = cx + dir * 44;
    const y2 = baseY + 7 + outerLift;

    const baseRgb =
      who === 'abdulkerim'
        ? [178, 188, 202]
        : who === 'ahmet'
          ? [144, 152, 164]
          : who === 'sinan'
            ? [66, 48, 38]
            : [28, 30, 36];

    // Soft feathered skin-under-brow shadow
    ctx.strokeStyle = `rgba(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]}, 0.32)`;
    ctx.lineWidth = who === 'abdulkerim' ? 16 : 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x1, y1, x2, y2);
    ctx.stroke();

    // 42 individual directional tapered eyebrow hairs!
    for (let i = 0; i < 42; i++) {
      const u = i / 41;
      const omt = 1 - u;
      const bx = omt * omt * x0 + 2 * omt * u * x1 + u * u * x2;
      const by = omt * omt * y0 + 2 * omt * u * y1 + u * u * y2;
      // Brow tapers thinner toward outer tail
      const thickness = (1 - u * 0.52) * (who === 'abdulkerim' ? 12 : 10);
      const yOff = (((i * 19) % 11) / 10 - 0.5) * thickness;
      const len = 8 + (1 - u * 0.45) * 6;
      // Inner hairs angle upward, middle/outer hairs sweep outward
      const angleX = dir * (0.35 + u * 0.65) * len;
      const angleY = (-0.55 + u * 0.72) * len;

      const shadeVar = i % 4 === 0 ? 34 : i % 3 === 0 ? -18 : 0;
      const rr = clamp(baseRgb[0] + shadeVar, 10, 245);
      const gg = clamp(baseRgb[1] + shadeVar, 10, 245);
      const bb = clamp(baseRgb[2] + shadeVar, 10, 245);

      ctx.strokeStyle = `rgba(${rr}, ${gg}, ${bb}, ${0.78 - u * 0.14})`;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(bx, by + yOff);
      ctx.lineTo(bx + angleX, by + yOff + angleY);
      ctx.stroke();
    }
  };

  drawNaturalBrow(leftEyeX, false, f.browL);
  drawNaturalBrow(rightEyeX, true, f.browR);

  // --- 6. REALISTIC SCULPTED LIPS, ASYMMETRIC SMIRK, SEPARATED TEETH & TONGUE ---
  const mY = 358;
  const cornerUpL = f.smileL * 24;
  const cornerUpR = f.smileR * 24;
  const halfW = clamp(
    48 + smilePos * 34 + widthFactor * 18 - f.lipPress * 7,
    24,
    88,
  );
  const openH =
    open * (40 + smilePos * 18) + (smilePos > 0.45 ? (smilePos - 0.45) * 44 : 0);

  const cornerYL = mY + 2 - cornerUpL;
  const cornerYR = mY + 2 - cornerUpR;
  const upperLipBase =
    who === 'sinan' ? '#be6e62' : who === 'ahmet' ? '#b36e64' : '#b87066';
  const lowerLipBase =
    who === 'sinan' ? '#cf8274' : who === 'ahmet' ? '#c27e72' : '#c88074';

  if (openH > 5.0) {
    const topLipY = mY - 9 - openH * 0.24 - smilePos * 6;
    const botLipY = mY + 10 + openH * 0.94;

    // Outer realistic upper lip Cupid's bow + fuller lower lip cushion BEFORE clipping cavity!
    ctx.fillStyle = upperLipBase;
    ctx.beginPath();
    ctx.moveTo(256 - halfW - 3, cornerYL);
    ctx.quadraticCurveTo(256 - halfW * 0.35, topLipY - 9, 256 - 10, topLipY - 6);
    ctx.lineTo(256, topLipY - 3);
    ctx.lineTo(256 + 10, topLipY - 6);
    ctx.quadraticCurveTo(256 + halfW * 0.35, topLipY - 9, 256 + halfW + 3, cornerYR);
    ctx.quadraticCurveTo(256, topLipY + 5, 256 - halfW - 3, cornerYL);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = lowerLipBase;
    ctx.beginPath();
    ctx.moveTo(256 - halfW - 2, cornerYL);
    ctx.quadraticCurveTo(256, botLipY + 13, 256 + halfW + 2, cornerYR);
    ctx.quadraticCurveTo(256, botLipY - 2, 256 - halfW - 2, cornerYL);
    ctx.closePath();
    ctx.fill();

    // Soft glossy highlight on lower lip
    ctx.fillStyle = 'rgba(255, 232, 224, 0.36)';
    ctx.beginPath();
    ctx.ellipse(256, botLipY + 5, halfW * 0.38, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Inner mouth cavity clip
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(256 - halfW, cornerYL);
    ctx.quadraticCurveTo(256, topLipY + 2, 256 + halfW, cornerYR);
    ctx.quadraticCurveTo(256 + halfW * 0.65, botLipY, 256, botLipY);
    ctx.quadraticCurveTo(256 - halfW * 0.65, botLipY, 256 - halfW, cornerYL);
    ctx.closePath();

    const cavGrad = ctx.createLinearGradient(0, topLipY, 0, botLipY);
    cavGrad.addColorStop(0, '#2c0609');
    cavGrad.addColorStop(0.55, '#4d0d13');
    cavGrad.addColorStop(1, '#6e171e');
    ctx.fillStyle = cavGrad;
    ctx.fill();
    ctx.clip();

    // Realistic Upper Teeth Row with subtle natural tooth separators & gum tint!
    const teethVis = clamp((openH - 4) / 12 + smilePos * 0.72, 0, 1);
    if (teethVis > 0.1) {
      const teethH = 13 + smilePos * 8;
      const tWidth = halfW * 1.66;
      const tLeft = 256 - tWidth * 0.5;
      const teethGrad = ctx.createLinearGradient(tLeft, 0, tLeft + tWidth, 0);
      teethGrad.addColorStop(0, '#cbd5e1');
      teethGrad.addColorStop(0.22, '#f8fafc');
      teethGrad.addColorStop(0.5, '#ffffff');
      teethGrad.addColorStop(0.78, '#f8fafc');
      teethGrad.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = teethGrad;
      ctx.beginPath();
      ctx.roundRect(tLeft, topLipY - 1, tWidth, teethH, 7);
      ctx.fill();

      // Subtle vertical tooth divisions (makes teeth look genuinely human, not a white bar!)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
      ctx.lineWidth = 1.6;
      for (const tx of [-38, -22, -8, 8, 22, 38]) {
        if (Math.abs(tx) < tWidth * 0.44) {
          ctx.beginPath();
          ctx.moveTo(256 + tx, topLipY + 1);
          ctx.lineTo(256 + tx, topLipY + teethH - 2);
          ctx.stroke();
        }
      }
    }

    // Subtle lower teeth peek on big roaring laugh!
    if (openH > 32) {
      ctx.fillStyle = 'rgba(241, 245, 249, 0.82)';
      ctx.beginPath();
      ctx.roundRect(256 - halfW * 0.6, botLipY - 9, halfW * 1.2, 10, 4);
      ctx.fill();
    }

    // Warm anatomically shaded tongue with subtle center groove
    if (openH > 15) {
      const tongueGrad = ctx.createRadialGradient(256, botLipY - 6, 4, 256, botLipY - 4, halfW * 0.62);
      tongueGrad.addColorStop(0, '#e36470');
      tongueGrad.addColorStop(1, '#a83340');
      ctx.fillStyle = tongueGrad;
      ctx.beginPath();
      ctx.ellipse(256, botLipY - 4, halfW * 0.56, Math.min(20, openH * 0.44), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120, 24, 34, 0.35)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(256, botLipY - Math.min(18, openH * 0.4));
      ctx.lineTo(256, botLipY);
      ctx.stroke();
    }
    ctx.restore();

    // Crisp subtle inner mouth border
    ctx.strokeStyle = 'rgba(42, 16, 14, 0.62)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(256 - halfW, cornerYL);
    ctx.quadraticCurveTo(256, topLipY + 2, 256 + halfW, cornerYR);
    ctx.quadraticCurveTo(256 + halfW * 0.65, botLipY, 256, botLipY);
    ctx.quadraticCurveTo(256 - halfW * 0.65, botLipY, 256 - halfW, cornerYL);
    ctx.stroke();
  } else {
    // Closed realistic lips: upper Cupid's bow + fuller lower lip + dimple pockets!
    const midY = mY + 4 + smilePos * 14 - smileNeg * 6;

    // Upper lip shape
    ctx.fillStyle = `rgba(186, 106, 96, ${0.52 - f.lipPress * 0.16})`;
    ctx.beginPath();
    ctx.moveTo(256 - halfW, cornerYL);
    ctx.quadraticCurveTo(256 - halfW * 0.35, midY - 10, 256 - 9, midY - 8);
    ctx.lineTo(256, midY - 5);
    ctx.lineTo(256 + 9, midY - 8);
    ctx.quadraticCurveTo(256 + halfW * 0.35, midY - 10, 256 + halfW, cornerYR);
    ctx.quadraticCurveTo(256, midY + 2, 256 - halfW, cornerYL);
    ctx.closePath();
    ctx.fill();

    // Lower lip fullness + subtle glossy highlight
    ctx.fillStyle = `rgba(204, 122, 110, ${0.55 - f.lipPress * 0.18})`;
    ctx.beginPath();
    ctx.moveTo(256 - halfW * 0.88, cornerYL + 1);
    ctx.quadraticCurveTo(256, midY + 14, 256 + halfW * 0.88, cornerYR + 1);
    ctx.quadraticCurveTo(256, midY + 1, 256 - halfW * 0.88, cornerYL + 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 232, 224, 0.34)';
    ctx.beginPath();
    ctx.ellipse(256, midY + 7, halfW * 0.34, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Natural center lip parting line
    ctx.strokeStyle = '#3d1e1a';
    ctx.lineWidth = 4.6 - f.lipPress * 0.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256 - halfW, cornerYL);
    ctx.quadraticCurveTo(256, midY, 256 + halfW, cornerYR);
    ctx.stroke();

    // Soft mouth-corner dimple shadows (makes smirks look SO human!)
    for (const [cx, cy, sVal] of [
      [256 - halfW - 2, cornerYL + 1, f.smileL],
      [256 + halfW + 2, cornerYR + 1, f.smileR],
    ] as const) {
      const dimp = ctx.createRadialGradient(cx, cy, 1, cx, cy, 11);
      dimp.addColorStop(0, `rgba(96, 52, 38, ${0.34 + Math.max(0, sVal) * 0.3})`);
      dimp.addColorStop(1, 'rgba(96, 52, 38, 0)');
      ctx.fillStyle = dimp;
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Soft lower-lip cast shadow & rounded chin dimple modeling
  if (who === 'sinan' || who === 'ahmet') {
    const chinShade = ctx.createRadialGradient(256, 396 + openH * 0.35, 4, 256, 396 + openH * 0.35, 34);
    chinShade.addColorStop(0, 'rgba(116, 66, 46, 0.30)');
    chinShade.addColorStop(1, 'rgba(116, 66, 46, 0)');
    ctx.fillStyle = chinShade;
    ctx.beginPath();
    ctx.ellipse(256, 396 + openH * 0.35, 32, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Articulated 3D Roblox Beyaz Futbol Host sitting at the studio desk.
 * Features 1024x1024 realistic celebrity portrait face, subtle 3D sculpted nose & ear depth,
 * independent shoulder lifts, wrist articulation + palm/thumb hands, and bespoke 3D outfits.
 */
export const BeyazFutbolHost3D: React.FC<{
  who: BeyazHostId;
  pose: BeyazHostPose;
  position?: [number, number, number];
  rotationY?: number;
}> = ({who, pose, position = [0, 0, 0], rotationY = 0}) => {
  const skinColor =
    who === 'sinan'
      ? '#efc2a6'
      : who === 'ahmet'
        ? '#e7bda4'
        : who === 'abdulkerim'
          ? '#e7bca2'
          : '#e4b79b';

  const shirtColor =
    who === 'sinan'
      ? '#141720'
      : who === 'ahmet'
        ? '#7b7a5e'
        : who === 'abdulkerim'
          ? '#f1f5f9'
          : '#111827';

  const sleeveColor = shirtColor;

  const geoms = useMemo(() => {
    const head = new RoundedBoxGeometry(0.68, 0.72, 0.64, 6, 0.21);
    const torso = new RoundedBoxGeometry(0.96, 1.05, 0.48, 4, 0.11);
    const upperArm = new RoundedBoxGeometry(0.28, 0.54, 0.28, 4, 0.08);
    const lowerArm = new RoundedBoxGeometry(0.25, 0.52, 0.25, 4, 0.075);
    const palm = new RoundedBoxGeometry(0.22, 0.22, 0.12, 4, 0.05);
    const thumb = new RoundedBoxGeometry(0.085, 0.12, 0.085, 3, 0.035);
    const hairTopCap = new RoundedBoxGeometry(0.68, 0.16, 0.64, 4, 0.065);
    const hairSideBlock = new RoundedBoxGeometry(0.1, 0.32, 0.52, 3, 0.04);
    const hairBackBlock = new RoundedBoxGeometry(0.66, 0.4, 0.11, 3, 0.045);

    const faceGeo = new THREE.PlaneGeometry(0.62, 0.62, 12, 12);
    const posAttr = faceGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const curveZ = -0.058 * (vx * vx * 3.8) - 0.028 * (vy * vy * 2.8);
      posAttr.setZ(i, curveZ);
    }
    faceGeo.computeVertexNormals();
    return {
      head,
      torso,
      upperArm,
      lowerArm,
      palm,
      thumb,
      hairTopCap,
      hairSideBlock,
      hairBackBlock,
      faceGeo,
    };
  }, []);

  // 1024x1024 retina canvas texture for razor-sharp eyebrows, irises, teeth & beard strands!
  const faceHandle = useMemo<HostFaceHandle>(() => {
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
    drawUltraRealisticBeyazFace(faceHandle.ctx, who, pose.face);
    faceHandle.texture.needsUpdate = true;
  }, [
    faceHandle,
    who,
    pose.face.smileL,
    pose.face.smileR,
    pose.face.squint,
    pose.face.deadpanLid,
    pose.face.eyeWide,
    pose.face.browL,
    pose.face.browR,
    pose.face.browFurrow,
    pose.face.eyeX,
    pose.face.eyeY,
    pose.face.blink,
    pose.face.mouthOpen,
    pose.face.mouthWidth,
    pose.face.lipPress,
  ]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group
        position={[0, pose.torsoY, 0]}
        rotation={[pose.torsoPitch, pose.torsoYaw, pose.torsoRoll]}
      >
        {/* Main Torso */}
        <mesh geometry={geoms.torso} position={[0, 0.52, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={shirtColor} roughness={0.68} metalness={0.04} />
        </mesh>

        {/* --- Outfit Details --- */}
        {who === 'sinan' && (
          <group position={[0, 1.02, 0.03]}>
            <mesh position={[0, 0.03, -0.01]}>
              <cylinderGeometry args={[0.21, 0.24, 0.14, 16]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.45} />
            </mesh>
            <mesh position={[-0.14, 0.0, 0.21]} rotation={[0.2, 0.25, -0.45]}>
              <boxGeometry args={[0.14, 0.09, 0.04]} />
              <meshStandardMaterial color="#ffffff" roughness={0.4} />
            </mesh>
            <mesh position={[0.14, 0.0, 0.21]} rotation={[0.2, -0.25, 0.45]}>
              <boxGeometry args={[0.14, 0.09, 0.04]} />
              <meshStandardMaterial color="#ffffff" roughness={0.4} />
            </mesh>
          </group>
        )}

        {who === 'ahmet' && (
          <group position={[0, 0.96, 0.02]}>
            <mesh position={[-0.15, 0.06, 0.22]} rotation={[0.18, 0.2, -0.42]}>
              <boxGeometry args={[0.16, 0.11, 0.04]} />
              <meshStandardMaterial color="#8a896b" roughness={0.65} />
            </mesh>
            <mesh position={[0.15, 0.06, 0.22]} rotation={[0.18, -0.2, 0.42]}>
              <boxGeometry args={[0.16, 0.11, 0.04]} />
              <meshStandardMaterial color="#8a896b" roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.01, 0.225]}>
              <boxGeometry args={[0.14, 0.16, 0.03]} />
              <meshStandardMaterial color={skinColor} roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.34, 0.245]}>
              <boxGeometry args={[0.07, 0.62, 0.02]} />
              <meshStandardMaterial color="#6d6c52" roughness={0.7} />
            </mesh>
            <mesh position={[-0.08, -0.18, 0.265]}>
              <boxGeometry args={[0.045, 0.065, 0.03]} />
              <meshStandardMaterial color="#09090b" roughness={0.4} />
            </mesh>
          </group>
        )}

        {who === 'abdulkerim' && (
          <group position={[0, 1.0, 0.02]}>
            <mesh position={[0, 0.04, -0.01]}>
              <cylinderGeometry args={[0.21, 0.24, 0.14, 16]} />
              <meshStandardMaterial color="#1e293b" roughness={0.55} />
            </mesh>
            <mesh position={[-0.13, 0.01, 0.21]} rotation={[0.2, 0.25, -0.42]}>
              <boxGeometry args={[0.13, 0.08, 0.04]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>
            <mesh position={[0.13, 0.01, 0.21]} rotation={[0.2, -0.25, 0.42]}>
              <boxGeometry args={[0.13, 0.08, 0.04]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>
            <mesh position={[0.02, -0.22, 0.255]}>
              <boxGeometry args={[0.045, 0.07, 0.035]} />
              <meshStandardMaterial color="#09090b" roughness={0.35} />
            </mesh>
          </group>
        )}

        {who === 'ertem' && (
          <group position={[0, 0.72, 0.235]}>
            <mesh position={[0, 0.14, 0.005]}>
              <boxGeometry args={[0.26, 0.44, 0.025]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.06, 0.02]}>
              <boxGeometry args={[0.075, 0.36, 0.02]} />
              <meshStandardMaterial color="#09090b" roughness={0.35} metalness={0.12} />
            </mesh>
            <mesh position={[-0.17, 0.12, 0.02]} rotation={[0, 0, -0.22]}>
              <boxGeometry args={[0.11, 0.48, 0.035]} />
              <meshStandardMaterial color="#1e293b" roughness={0.55} />
            </mesh>
            <mesh position={[0.17, 0.12, 0.02]} rotation={[0, 0, 0.22]}>
              <boxGeometry args={[0.11, 0.48, 0.035]} />
              <meshStandardMaterial color="#1e293b" roughness={0.55} />
            </mesh>
            <mesh position={[-0.16, 0.04, 0.045]}>
              <boxGeometry args={[0.04, 0.06, 0.025]} />
              <meshStandardMaterial color="#09090b" roughness={0.35} />
            </mesh>
          </group>
        )}

        {/* --- Neck & Head Group --- */}
        <mesh position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.15, 0.17, 0.18, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.48} />
        </mesh>

        <group
          position={[0, 1.18, 0]}
          rotation={[pose.headPitch, pose.headYaw, pose.headRoll]}
        >
          {/* Roblox Head with realistic warm skin roughness */}
          <mesh geometry={geoms.head} position={[0, 0.36, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              color={skinColor}
              roughness={who === 'sinan' ? 0.36 : 0.48}
              metalness={who === 'sinan' ? 0.04 : 0.02}
            />
          </mesh>

          {/* Subtle sculpted 3D Nose Bridge/Tip catching studio light naturally (blends seamlessly with painted nostrils!) */}
          <mesh position={[0, 0.332, 0.322]} scale={[0.74, 1.08, 0.42]}>
            <sphereGeometry args={[0.04, 14, 14]} />
            <meshStandardMaterial color={skinColor} roughness={0.44} metalness={0.02} />
          </mesh>

          {/* Realistic sculpted ears (slightly flattened anatomically with inner shade!) */}
          <group position={[-0.345, 0.34, -0.01]}>
            <mesh scale={[0.55, 1.15, 0.8]}>
              <sphereGeometry args={[0.09, 14, 14]} />
              <meshStandardMaterial color={skinColor} roughness={0.5} />
            </mesh>
            <mesh position={[-0.01, 0, 0.025]} scale={[0.45, 0.72, 0.55]}>
              <sphereGeometry args={[0.06, 10, 10]} />
              <meshStandardMaterial color="#c9957b" roughness={0.62} />
            </mesh>
          </group>
          <group position={[0.345, 0.34, -0.01]}>
            <mesh scale={[0.55, 1.15, 0.8]}>
              <sphereGeometry args={[0.09, 14, 14]} />
              <meshStandardMaterial color={skinColor} roughness={0.5} />
            </mesh>
            <mesh position={[0.01, 0, 0.025]} scale={[0.45, 0.72, 0.55]}>
              <sphereGeometry args={[0.06, 10, 10]} />
              <meshStandardMaterial color="#c9957b" roughness={0.62} />
            </mesh>
          </group>

          {/* 1024px Live Realistic Roblox Celebrity Portrait Face */}
          <mesh geometry={geoms.faceGeo} position={[0, 0.35, 0.326]}>
            <meshBasicMaterial
              map={faceHandle.texture}
              transparent
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          {/* --- Bespoke 3D Hair / Baldness --- */}
          {who === 'ahmet' && (
            <group>
              <mesh
                geometry={geoms.hairSideBlock}
                position={[-0.315, 0.46, -0.04]}
                scale={[0.9, 0.78, 0.88]}
              >
                <meshStandardMaterial color="#d1d5db" roughness={0.78} />
              </mesh>
              <mesh
                geometry={geoms.hairSideBlock}
                position={[0.315, 0.46, -0.04]}
                scale={[0.9, 0.78, 0.88]}
              >
                <meshStandardMaterial color="#d1d5db" roughness={0.78} />
              </mesh>
              <mesh
                geometry={geoms.hairBackBlock}
                position={[0, 0.45, -0.29]}
                scale={[1.0, 0.84, 1.0]}
              >
                <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
              </mesh>
            </group>
          )}

          {who === 'abdulkerim' && (
            <group>
              <mesh geometry={geoms.hairTopCap} position={[0, 0.67, -0.02]}>
                <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
              </mesh>
              <mesh geometry={geoms.hairSideBlock} position={[-0.32, 0.49, -0.02]}>
                <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
              </mesh>
              <mesh geometry={geoms.hairSideBlock} position={[0.32, 0.49, -0.02]}>
                <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
              </mesh>
              <mesh geometry={geoms.hairBackBlock} position={[0, 0.48, -0.3]}>
                <meshStandardMaterial color="#94a3b8" roughness={0.85} />
              </mesh>
            </group>
          )}

          {who === 'ertem' && (
            <group>
              <mesh
                geometry={geoms.hairTopCap}
                position={[0, 0.68, -0.01]}
                scale={[1.0, 1.05, 1.0]}
              >
                <meshStandardMaterial color="#27272a" roughness={0.74} />
              </mesh>
              <mesh geometry={geoms.hairSideBlock} position={[-0.32, 0.5, -0.02]}>
                <meshStandardMaterial color="#3f3f46" roughness={0.78} />
              </mesh>
              <mesh geometry={geoms.hairSideBlock} position={[0.32, 0.5, -0.02]}>
                <meshStandardMaterial color="#3f3f46" roughness={0.78} />
              </mesh>
              <mesh geometry={geoms.hairBackBlock} position={[0, 0.48, -0.3]}>
                <meshStandardMaterial color="#27272a" roughness={0.8} />
              </mesh>
            </group>
          )}
        </group>

        {/* --- CHARACTER'S RIGHT ARM (at -X = Viewer-Left when facing +Z) --- */}
        <group
          position={[-0.58, 0.9 + pose.shoulderLiftR, 0]}
          rotation={pose.rightShoulder}
        >
          <mesh geometry={geoms.upperArm} position={[0, -0.22, 0]} castShadow>
            <meshStandardMaterial color={sleeveColor} roughness={0.68} />
          </mesh>
          <group position={[0, -0.46, 0]} rotation={pose.rightElbow}>
            <mesh geometry={geoms.lowerArm} position={[0, -0.22, 0]} castShadow>
              <meshStandardMaterial color={sleeveColor} roughness={0.68} />
            </mesh>
            {who === 'ertem' && (
              <mesh position={[0, -0.45, 0]}>
                <boxGeometry args={[0.25, 0.06, 0.25]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.45} />
              </mesh>
            )}
            <group position={[0, -0.48, 0]} rotation={pose.rightWrist}>
              <mesh geometry={geoms.palm} position={[0, -0.08, 0.01]} castShadow>
                <meshStandardMaterial color={skinColor} roughness={0.48} />
              </mesh>
              <mesh
                geometry={geoms.thumb}
                position={[0.11, -0.04, 0.05]}
                rotation={[0.2, 0, -0.45]}
              >
                <meshStandardMaterial color={skinColor} roughness={0.48} />
              </mesh>
            </group>
          </group>
        </group>

        {/* --- CHARACTER'S LEFT ARM (at +X = Viewer-Right when facing +Z) --- */}
        <group
          position={[0.58, 0.9 + pose.shoulderLiftL, 0]}
          rotation={pose.leftShoulder}
        >
          <mesh geometry={geoms.upperArm} position={[0, -0.22, 0]} castShadow>
            <meshStandardMaterial color={sleeveColor} roughness={0.68} />
          </mesh>
          <group position={[0, -0.46, 0]} rotation={pose.leftElbow}>
            <mesh geometry={geoms.lowerArm} position={[0, -0.22, 0]} castShadow>
              <meshStandardMaterial color={sleeveColor} roughness={0.68} />
            </mesh>
            {who === 'ertem' && (
              <mesh position={[0, -0.45, 0]}>
                <boxGeometry args={[0.25, 0.06, 0.25]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.45} />
              </mesh>
            )}
            <group position={[0, -0.48, 0]} rotation={pose.leftWrist}>
              <mesh geometry={geoms.palm} position={[0, -0.08, 0.01]} castShadow>
                <meshStandardMaterial color={skinColor} roughness={0.48} />
              </mesh>
              <mesh
                geometry={geoms.thumb}
                position={[-0.11, -0.04, 0.05]}
                rotation={[0.2, 0, 0.45]}
              >
                <meshStandardMaterial color={skinColor} roughness={0.48} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

/**
 * Authentic Beyaz Futbol TV Studio Booth (cobalt/cyan vertical LED panels,
 * studio desk, signature host mug/cup, dark leather studio chair).
 */
export const BeyazFutbolBooth3D: React.FC<{
  who: BeyazHostId;
  position: [number, number, number];
  pose: BeyazHostPose;
  hostRotY?: number;
}> = ({who, position, pose, hostRotY = 0}) => {
  return (
    <group position={position}>
      <group position={[0, 1.2, -1.85]}>
        <mesh position={[0, 0, -0.1]}>
          <planeGeometry args={[10, 7]} />
          <meshBasicMaterial color="#0b1b6b" />
        </mesh>

        {who === 'ertem' ? (
          <>
            <mesh position={[-1.4, 0, 0]}>
              <planeGeometry args={[1.25, 6.2]} />
              <meshBasicMaterial color="#0ea5e9" />
            </mesh>
            <mesh position={[0.05, 0, 0]}>
              <planeGeometry args={[1.0, 6.2]} />
              <meshBasicMaterial color="#1d4ed8" />
            </mesh>
            <mesh position={[1.05, 0, 0.01]}>
              <planeGeometry args={[0.92, 6.2]} />
              <meshBasicMaterial color="#e0f2fe" />
            </mesh>
            <mesh position={[2.1, 0, 0]}>
              <planeGeometry args={[1.1, 6.2]} />
              <meshBasicMaterial color="#0284c7" />
            </mesh>
          </>
        ) : (
          <>
            <mesh position={[-2.1, 0, 0]}>
              <planeGeometry args={[1.15, 6.2]} />
              <meshBasicMaterial color="#1d4ed8" />
            </mesh>
            <mesh position={[-0.95, 0, 0.01]}>
              <planeGeometry args={[0.95, 6.2]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
            <mesh position={[-0.1, 0, 0.02]}>
              <planeGeometry args={[0.24, 6.2]} />
              <meshBasicMaterial color="#1e3a8a" />
            </mesh>
            <mesh position={[0.68, 0, 0.01]}>
              <planeGeometry args={[1.1, 6.2]} />
              <meshBasicMaterial color="#22d3ee" />
            </mesh>
            <mesh position={[1.55, 0, 0.02]}>
              <planeGeometry args={[0.32, 6.2]} />
              <meshBasicMaterial color="#1e40af" />
            </mesh>
            <mesh position={[2.35, 0, 0]}>
              <planeGeometry args={[1.15, 6.2]} />
              <meshBasicMaterial color="#0284c7" />
            </mesh>
          </>
        )}

        {[-1.55, -0.32, 1.32].map((mx, idx) => (
          <mesh key={idx} position={[mx, 0, 0.04]}>
            <boxGeometry args={[0.07, 6.2, 0.05]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.5} />
          </mesh>
        ))}

        <mesh position={[0, -0.5, 0.03]}>
          <planeGeometry args={[8.5, 0.14]} />
          <meshBasicMaterial color="#7dd3fc" transparent opacity={0.45} />
        </mesh>
      </group>

      <mesh position={[0, 0.55, -0.42]}>
        <boxGeometry args={[0.88, 1.05, 0.14]} />
        <meshStandardMaterial color="#0f172a" roughness={0.65} />
      </mesh>

      <BeyazFutbolHost3D who={who} pose={pose} position={[0, 0, 0]} rotationY={hostRotY} />

      <group position={[0, 0.02, 0.72]}>
        <mesh position={[0, 0, 0]} receiveShadow>
          <boxGeometry args={[4.4, 0.1, 0.92]} />
          <meshStandardMaterial color="#0b1020" roughness={0.28} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.052, -0.42]}>
          <boxGeometry args={[4.4, 0.012, 0.03]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      </group>

      {who === 'sinan' && (
        <group position={[-0.95, 0.24, 0.62]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.11, 0.095, 0.34, 18]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.22} metalness={0.55} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.105, 0.105, 0.03, 18]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.18} metalness={0.3} />
          </mesh>
        </group>
      )}

      {who === 'ahmet' && (
        <group position={[0.38, 0.2, 0.72]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.115, 0.11, 0.27, 20]} />
            <meshStandardMaterial color="#facc15" roughness={0.32} metalness={0.08} />
          </mesh>
          <mesh position={[0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.068, 0.018, 10, 18, Math.PI]} />
            <meshStandardMaterial color="#eab308" roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.141, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.094, 20]} />
            <meshStandardMaterial color="#451a03" roughness={0.22} />
          </mesh>
        </group>
      )}

      {who === 'abdulkerim' && (
        <group position={[0.26, 0.21, 0.72]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.105, 0.095, 0.29, 18]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.0, 0]}>
            <cylinderGeometry args={[0.107, 0.101, 0.13, 18]} />
            <meshStandardMaterial color="#7e22ce" roughness={0.42} />
          </mesh>
        </group>
      )}
    </group>
  );
};
