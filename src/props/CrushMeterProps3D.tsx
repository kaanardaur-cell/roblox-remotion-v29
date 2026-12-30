import React, {useEffect, useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type CrushActorStyle =
  | 'mascot'
  | 'fake_bro'
  | 'barista'
  | 'rich_flexer'
  | 'dream_crush'
  | 'townsfolk_a'
  | 'townsfolk_b'
  | 'townsfolk_c';

export interface CrushFaceParams {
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
  blushLevel?: number; // 0..1 (vibrant pink/red anime crush blush!)
  sweatLevel?: number; // 0..1 (glistening nervous sweat drops!)
  sweatTime?: number;
  heartEyes?: number; // 0..1 (sparkling pink heart highlight!)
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

const ACTOR_GEOS = {
  head: new RoundedBoxGeometry(0.68, 0.72, 0.66, 5, 0.16),
  torso: new RoundedBoxGeometry(0.86, 0.94, 0.46, 4, 0.1),
  torsoSlim: new RoundedBoxGeometry(0.76, 0.90, 0.42, 4, 0.1),
  upperArm: new RoundedBoxGeometry(0.27, 0.46, 0.27, 3, 0.08),
  foreArm: new RoundedBoxGeometry(0.24, 0.42, 0.24, 3, 0.07),
  leg: new RoundedBoxGeometry(0.31, 0.88, 0.33, 3, 0.08),
  shoe: new RoundedBoxGeometry(0.33, 0.16, 0.45, 3, 0.05),
};

// Reusable 3D Heart Shape for 999,999% Crush Explosion!
const HEART_GEO = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0.18);
  s.bezierCurveTo(0, 0.36, -0.32, 0.36, -0.32, 0.1);
  s.bezierCurveTo(-0.32, -0.14, 0, -0.28, 0, -0.44);
  s.bezierCurveTo(0, -0.28, 0.32, -0.14, 0.32, 0.1);
  s.bezierCurveTo(0.32, 0.36, 0, 0.36, 0, 0.18);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  g.center();
  return g;
})();

/* -------------------------------------------------------------------------- */
/*  2. PROCEDURAL 512PX OUTFIT TEXTURES (VIBRANT STORYBOOK ROBLOX STYLE)      */
/* -------------------------------------------------------------------------- */

function getActorTorsoTex(style: CrushActorStyle): THREE.CanvasTexture {
  const key = `cm27_torso_${style}`;
  const cached = texCache.get(key);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  if (style === 'mascot') {
    // Official @townytinybabu Mascot: Camel overshirt coat over sleek dark charcoal turtleneck + silver chain!
    ctx.fillStyle = '#c28b52';
    ctx.fillRect(0, 0, 512, 512);
    // Open dark inner turtleneck center panel
    ctx.fillStyle = '#18181b';
    ctx.fillRect(148, 0, 216, 512);
    // Crisp coat lapels
    ctx.fillStyle = '#a16b36';
    ctx.fillRect(128, 0, 24, 512);
    ctx.fillRect(360, 0, 24, 512);
    // Subtle silver chain U-loop on dark turtleneck
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(256, 78, 66, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    // Coat pocket stitching
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 286, 72, 86);
    ctx.strokeRect(404, 286, 72, 86);
  } else if (style === 'fake_bro') {
    // Emerald & cream varsity jacket ("DAY ONE BRO" college vibe)
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(244, 0, 24, 512);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(256, 60 + i * 76, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Varsity "B" patch
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.roundRect(318, 96, 118, 124, 16);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.fillStyle = '#14532d';
    ctx.font = '900 84px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('B', 377, 162);
    // Striped bottom rib trim
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 452, 512, 22);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 474, 512, 18);
  } else if (style === 'barista') {
    // Warm cream café shirt + dark espresso barista apron with coffee cup logo!
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 0, 512, 512);
    // Espresso brown apron bib
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(88, 108, 336, 404);
    // Apron neck straps
    ctx.fillRect(114, 0, 32, 124);
    ctx.fillRect(366, 0, 32, 124);
    // Golden coffee emblem
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(256, 232, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.font = '900 32px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CAFE', 256, 234);
    // Apron pocket
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 6;
    ctx.strokeRect(138, 344, 236, 98);
  } else if (style === 'rich_flexer') {
    // Flashy black & metallic gold designer flexer jacket!
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(24, 0, 26, 512);
    ctx.fillRect(462, 0, 26, 512);
    ctx.fillRect(246, 0, 20, 512);
    // Big gold VIP badge
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.roundRect(142, 236, 228, 86, 16);
    ctx.fill();
    ctx.fillStyle = '#09090b';
    ctx.font = '900 48px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RICH $$$', 256, 280);
  } else if (style === 'dream_crush') {
    // Adorable stylish pastel rose-pink knit cardigan + crisp white collar + gold heart button!
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(0, 0, 512, 512);
    // Soft knit subtle stripes
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let x = 0; x < 512; x += 44) {
      ctx.fillRect(x, 0, 10, 512);
    }
    // Crisp white blouse V-collar
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(136, 0);
    ctx.lineTo(256, 146);
    ctx.lineTo(376, 0);
    ctx.closePath();
    ctx.fill();
    // Cute rose ribbon bow at collar
    ctx.fillStyle = '#db2777';
    ctx.beginPath();
    ctx.ellipse(226, 128, 34, 18, -0.2, 0, Math.PI * 2);
    ctx.ellipse(286, 128, 34, 18, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(256, 128, 16, 0, Math.PI * 2);
    ctx.fill();
    // Pearl buttons
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#fff1f2';
      ctx.beginPath();
      ctx.arc(256, 224 + i * 74, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    // Dark pleated skirt hem hint at bottom
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 442, 512, 70);
  } else {
    // Colorful vibrant townsfolk hoodies!
    const bg =
      style === 'townsfolk_a' ? '#38bdf8' : style === 'townsfolk_b' ? '#a855f7' : '#f97316';
    const trim =
      style === 'townsfolk_a' ? '#e0f2fe' : style === 'townsfolk_b' ? '#f3e8ff' : '#ffedd5';
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);
    // Hoodie drawstrings + front pocket
    ctx.fillStyle = trim;
    ctx.fillRect(204, 0, 14, 178);
    ctx.fillRect(294, 0, 14, 178);
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.roundRect(112, 314, 288, 132, 24);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/* -------------------------------------------------------------------------- */
/*  3. 1024x1024 ULTRA-EXPRESSIVE PIXAR/ANIME ROBLOX FACE ENGINE              */
/* -------------------------------------------------------------------------- */

function drawCrushFace(
  ctx: CanvasRenderingContext2D,
  style: CrushActorStyle,
  f: CrushFaceParams,
): void {
  ctx.save();
  ctx.clearRect(0, 0, 1024, 1024);
  ctx.scale(2, 2);

  const eyeYPos = 216;
  const leftEyeX = 168;
  const rightEyeX = 344;
  const lookDx = clamp(f.eyeX, -1, 1) * 18;
  const lookDy = clamp(f.eyeY, -1, 1) * -12;
  const smilePos = clamp(f.smile, 0, 1);
  const smileNeg = clamp(-f.smile, 0, 1);
  const squint = clamp(f.squint, 0, 1);
  const eyeWide = clamp(f.eyeWide, 0, 1);
  const blink = clamp(f.blink, 0, 1);
  const open = clamp(f.mouthOpen, 0, 1);
  const blush = clamp(f.blushLevel ?? 0, 0, 1);
  const sweat = clamp(f.sweatLevel ?? 0, 0, 1);
  const sweatT = f.sweatTime ?? 0;
  const heartEyes = clamp(f.heartEyes ?? 0, 0, 1);
  const isFemale = style === 'dream_crush' || style === 'townsfolk_b';

  // Soft warm cheek blush (or FULL BRIGHT TOMATO-RED PANIC BLUSH on 999,999% reveal!)
  const baseBlush = isFemale ? 0.24 : 0.08;
  const totalBlush = clamp(baseBlush + blush * 0.82, 0, 1);
  if (totalBlush > 0.05) {
    for (const cx of [118, 394]) {
      const bg = ctx.createRadialGradient(cx, 294, 8, cx, 294, 62 + blush * 28);
      bg.addColorStop(0, `rgba(244, 63, 94, ${totalBlush * 0.78})`);
      bg.addColorStop(0.6, `rgba(251, 113, 133, ${totalBlush * 0.42})`);
      bg.addColorStop(1, 'rgba(251, 113, 133, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(cx, 294, 62 + blush * 26, 36 + blush * 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Cute anime diagonal blush hash-marks when super flustered!
    if (blush > 0.45) {
      ctx.strokeStyle = `rgba(225, 29, 72, ${(blush - 0.35) * 0.95})`;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      for (const bx of [100, 374]) {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(bx + i * 16, 306);
          ctx.lineTo(bx + i * 16 + 10, 282);
          ctx.stroke();
        }
      }
    }
  }

  // Subtle soft nose shadow
  ctx.fillStyle = 'rgba(130, 74, 52, 0.24)';
  ctx.beginPath();
  ctx.ellipse(256, 286, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- Glossy Expressive Eyes ---
  const drawEye = (cx: number, isRight: boolean) => {
    const dir = isRight ? 1 : -1;
    const eyeW = (isFemale ? 44 : 40) + eyeWide * 8;
    const baseH = (isFemale ? 36 : 30) + eyeWide * 18;
    const upperClose = clamp(blink + squint * 0.38 - eyeWide * 0.25, 0, 1);
    const lowerRise = clamp(squint * 0.55 + smilePos * 0.2 - eyeWide * 0.18, 0, 0.85);
    const openFrac = clamp(1 - upperClose - lowerRise * 0.5, 0, 1);

    if (openFrac < 0.15) {
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - eyeW + 4, eyeYPos + 4);
      ctx.quadraticCurveTo(cx, eyeYPos + 4 - (smilePos > 0.3 ? 18 : -6), cx + eyeW - 4, eyeYPos + 4);
      ctx.stroke();
      return;
    }

    const topY = lerp(eyeYPos - baseH, eyeYPos + 4, upperClose);
    const botY = lerp(eyeYPos + baseH * 0.92, eyeYPos - 2, lowerRise);
    const innerX = cx - dir * eyeW;
    const outerX = cx + dir * eyeW;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(innerX, eyeYPos + 2);
    ctx.quadraticCurveTo(cx, topY - 10, outerX, eyeYPos - 2);
    ctx.quadraticCurveTo(cx, botY + 10, innerX, eyeYPos + 2);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - eyeW - 10, eyeYPos - baseH - 16, eyeW * 2 + 20, baseH * 2 + 32);

    const irisX = cx + lookDx;
    const irisY = eyeYPos + 1 + lookDy;
    const irisR = (isFemale ? 23 : 20) * (1 - eyeWide * 0.18);

    const irisCol =
      style === 'dream_crush'
        ? '#be185d'
        : style === 'rich_flexer'
          ? '#b45309'
          : style === 'fake_bro'
            ? '#166534'
            : '#27272a';

    ctx.fillStyle = irisCol;
    ctx.beginPath();
    ctx.arc(irisX, irisY, irisR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(irisX, irisY, irisR * 0.54, 0, Math.PI * 2);
    ctx.fill();

    // Sparkling double catchlights (or glowing pink heart gleam!)
    if (heartEyes > 0.4) {
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(irisX - 5, irisY - 5, 6.5, 0, Math.PI * 2);
      ctx.arc(irisX + 5, irisY - 5, 6.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(irisX - 6.5, irisY - 7, 6.2, 0, Math.PI * 2);
      ctx.arc(irisX + 6, irisY + 6, 3.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Crisp upper lid outline + cute winged eyelashes for Dream Crush!
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = isFemale ? 8.5 : 6.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(innerX, eyeYPos + 2);
    ctx.quadraticCurveTo(cx, topY - 10, outerX, eyeYPos - 2);
    ctx.stroke();

    if (isFemale) {
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      ctx.moveTo(outerX - dir * 2, eyeYPos - 2);
      ctx.lineTo(outerX + dir * 16, eyeYPos - 14);
      ctx.moveTo(outerX - dir * 8, eyeYPos - 9);
      ctx.lineTo(outerX + dir * 8, eyeYPos - 22);
      ctx.stroke();
    }
  };
  drawEye(leftEyeX, false);
  drawEye(rightEyeX, true);

  // --- Expressive Eyebrows ---
  const drawBrow = (cx: number, isRight: boolean, lift: number) => {
    const dir = isRight ? 1 : -1;
    const baseLift = -lift * 18;
    const furrowDrop = f.browFurrow * 18;
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = isFemale ? 10 : 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - dir * 36, 152 + baseLift + furrowDrop);
    ctx.quadraticCurveTo(cx, 140 + baseLift - Math.abs(lift) * 4, cx + dir * 40, 152 + baseLift - furrowDrop * 0.25);
    ctx.stroke();
  };
  drawBrow(leftEyeX, false, f.browL);
  drawBrow(rightEyeX, true, f.browR);

  // --- Lip-Synced Expressive Mouth ---
  const mouthY = 356;
  const halfW = (isFemale ? 42 : 52) + f.mouthWidth * 18 + smilePos * 14;
  const cornerDy = -smilePos * 22 + smileNeg * 20;
  const openH = open * 46;

  if (open > 0.06) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(256 - halfW, mouthY + cornerDy);
    ctx.quadraticCurveTo(256, mouthY - 8 - openH * 0.25, 256 + halfW, mouthY + cornerDy);
    ctx.quadraticCurveTo(256, mouthY + 14 + openH * 1.18, 256 - halfW, mouthY + cornerDy);
    ctx.closePath();
    ctx.fillStyle = '#4c0519';
    ctx.fill();
    ctx.clip();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(256 - halfW * 0.82, mouthY - 12, halfW * 1.64, 18);
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(256, mouthY + openH * 0.85 + 12, halfW * 0.56, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = isFemale ? '#9f1239' : '#27272a';
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.moveTo(256 - halfW, mouthY + cornerDy);
    ctx.quadraticCurveTo(256, mouthY - 8 - openH * 0.25, 256 + halfW, mouthY + cornerDy);
    ctx.quadraticCurveTo(256, mouthY + 14 + openH * 1.18, 256 - halfW, mouthY + cornerDy);
    ctx.stroke();
  } else {
    ctx.strokeStyle = isFemale ? '#be123c' : '#27272a';
    ctx.lineWidth = 7.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256 - halfW, mouthY + cornerDy);
    ctx.quadraticCurveTo(256, mouthY + (smilePos > 0.2 ? 12 : -4), 256 + halfW, mouthY + cornerDy);
    ctx.stroke();
  }

  // --- Animated Glistening Sweat Drops (nervous Fake Bro / panicked Crush!) ---
  if (sweat > 0.08) {
    const drops = [
      {x: 102, baseY: 94, speed: 78, scale: 1.35, phase: 0.0},
      {x: 410, baseY: 90, speed: 84, scale: 1.4, phase: 0.4},
    ];
    for (const d of drops) {
      const cyc = (sweatT * 1.2 + d.phase) % 1;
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
      ctx.moveTo(0, -18);
      ctx.quadraticCurveTo(16, 8, 0, 22);
      ctx.quadraticCurveTo(-16, 8, 0, -18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f0f9ff';
      ctx.beginPath();
      ctx.arc(-4, 4, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/*  4. 3D EXPRESSIVE CHARACTER COMPONENT (`CrushMeterActor3D`)                */
/* -------------------------------------------------------------------------- */

const ACTOR_CFG: Record<
  CrushActorStyle,
  {
    skin: string;
    sleeve: string;
    pants: string;
    shoes: string;
    hair: string;
    slim?: boolean;
    longHair?: boolean;
    bowColor?: string;
    sunglasses?: boolean;
    goldChain?: boolean;
    capColor?: string;
  }
> = {
  mascot: {
    skin: '#e4ae86',
    sleeve: '#c28b52',
    pants: '#18181b',
    shoes: '#f8fafc',
    hair: '#1c1917',
    sunglasses: true,
  },
  fake_bro: {
    skin: '#dba379',
    sleeve: '#f8fafc',
    pants: '#1e3a8a',
    shoes: '#15803d',
    hair: '#3b2416',
    capColor: '#15803d',
  },
  barista: {
    skin: '#cc946a',
    sleeve: '#fef3c7',
    pants: '#292524',
    shoes: '#1c1917',
    hair: '#27272a',
    capColor: '#3b2416',
  },
  rich_flexer: {
    skin: '#d89f74',
    sleeve: '#09090b',
    pants: '#09090b',
    shoes: '#facc15',
    hair: '#f59e0b',
    goldChain: true,
  },
  dream_crush: {
    skin: '#f1bfa0',
    sleeve: '#f472b6',
    pants: '#1e293b',
    shoes: '#f472b6',
    hair: '#2e1a18',
    slim: true,
    longHair: true,
    bowColor: '#ec4899',
  },
  townsfolk_a: {
    skin: '#e2ae88',
    sleeve: '#38bdf8',
    pants: '#334155',
    shoes: '#ffffff',
    hair: '#451a03',
  },
  townsfolk_b: {
    skin: '#dda482',
    sleeve: '#a855f7',
    pants: '#1e293b',
    shoes: '#f472b6',
    hair: '#78350f',
    slim: true,
    longHair: true,
    bowColor: '#c084fc',
  },
  townsfolk_c: {
    skin: '#b87e55',
    sleeve: '#f97316',
    pants: '#1e293b',
    shoes: '#f8fafc',
    hair: '#18181b',
  },
};

export interface CrushMeterActorProps {
  style: CrushActorStyle;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  face: CrushFaceParams;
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
  /** Slides mascot's dark round sunglasses smoothly down his nose (0 = wearing, 1 = smug drop!) */
  glassesDrop?: number;
  /** Optional coffee cup in right hand (barista!) */
  holdCoffee?: boolean;
  /** Time for spinning gold flex chain */
  time?: number;
}

export const CrushMeterActor3D: React.FC<CrushMeterActorProps> = ({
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
  lElbowPitch = -0.15,
  rArmPitch = 0,
  rArmRoll = -0.08,
  rElbowPitch = -0.15,
  lLegPitch = 0,
  rLegPitch = 0,
  glassesDrop = 0,
  holdCoffee = false,
  time = 0,
}) => {
  const cfg = ACTOR_CFG[style];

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
    drawCrushFace(faceHandle.ctx, style, face);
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
    face.blushLevel,
    face.sweatLevel,
    face.sweatTime,
    face.heartEyes,
  ]);

  const torsoTex = useMemo(() => getActorTorsoTex(style), [style]);
  const torsoGeo = cfg.slim ? ACTOR_GEOS.torsoSlim : ACTOR_GEOS.torso;
  const armOffsetX = cfg.slim ? 0.51 : 0.56;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* LEGS (exact anatomical parity with Left=+X, Right=-X arms for natural opposite stride!) */}
      <group position={[0.19, 0.94, 0]} rotation={[lLegPitch, 0, 0]}>
        <mesh position={[0, -0.44, 0]} geometry={ACTOR_GEOS.leg} castShadow receiveShadow>
          <meshStandardMaterial color={cfg.pants} roughness={0.62} />
        </mesh>
        <mesh position={[0, -0.86, 0.05]} geometry={ACTOR_GEOS.shoe} castShadow receiveShadow>
          <meshStandardMaterial color={cfg.shoes} roughness={0.42} />
        </mesh>
      </group>
      <group position={[-0.19, 0.94, 0]} rotation={[rLegPitch, 0, 0]}>
        <mesh position={[0, -0.44, 0]} geometry={ACTOR_GEOS.leg} castShadow receiveShadow>
          <meshStandardMaterial color={cfg.pants} roughness={0.62} />
        </mesh>
        <mesh position={[0, -0.86, 0.05]} geometry={ACTOR_GEOS.shoe} castShadow receiveShadow>
          <meshStandardMaterial color={cfg.shoes} roughness={0.42} />
        </mesh>
      </group>

      {/* UPPER BODY */}
      <group position={[0, 0.94, 0]} rotation={[torsoPitch, torsoYaw, torsoRoll]}>
        <mesh position={[0, 0.48, 0]} geometry={torsoGeo} castShadow receiveShadow>
          <meshStandardMaterial map={torsoTex} roughness={0.58} />
        </mesh>

        {/* Giant Chunky 3D Gold Dollar Chain for Rich Flexer (U hangs downward to vertical coin medallion!) */}
        {cfg.goldChain && (
          <group position={[0, 0.86, 0.25]}>
            <mesh rotation={[0.18, 0, Math.PI]}>
              <torusGeometry args={[0.24, 0.042, 10, 20, Math.PI]} />
              <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.18} />
            </mesh>
            <group position={[0, -0.26, 0.06]} rotation={[0, Math.sin(time * 4.5) * 0.45, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.17, 0.17, 0.055, 20]} />
                <meshStandardMaterial
                  color="#fde047"
                  emissive="#ca8a04"
                  emissiveIntensity={0.35}
                  metalness={0.9}
                  roughness={0.15}
                />
              </mesh>
              <mesh position={[0, 0, 0.032]}>
                <torusGeometry args={[0.118, 0.018, 8, 20]} />
                <meshStandardMaterial color="#a16207" metalness={0.85} roughness={0.2} />
              </mesh>
            </group>
          </group>
        )}

        {/* HEAD */}
        <group position={[0, 0.98, 0]} rotation={[headPitch, headYaw, headRoll]}>
          <mesh position={[0, 0.05, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.17, 0.18, 12]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.52} />
          </mesh>
          <mesh position={[0, 0.44, 0]} geometry={ACTOR_GEOS.head} castShadow receiveShadow>
            <meshStandardMaterial color={cfg.skin} roughness={0.48} />
          </mesh>
          {/* Ears */}
          <mesh position={[-0.35, 0.43, -0.02]} castShadow>
            <sphereGeometry args={[0.078, 10, 10]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.52} />
          </mesh>
          <mesh position={[0.35, 0.43, -0.02]} castShadow>
            <sphereGeometry args={[0.078, 10, 10]} />
            <meshStandardMaterial color={cfg.skin} roughness={0.52} />
          </mesh>

          {/* 1024px Animated Pixar/Roblox Face Plane */}
          <mesh position={[0, 0.44, 0.335]}>
            <planeGeometry args={[0.64, 0.68]} />
            <meshBasicMaterial map={faceHandle.texture} transparent depthWrite={false} />
          </mesh>

          {/* Mascot's Iconic Articulated Dark Round Sunglasses (eyes peek OVER & mouth clear BELOW!) */}
          {cfg.sunglasses && (
            <group
              position={[0, lerp(0.49, 0.38, glassesDrop), lerp(0.365, 0.405, glassesDrop)]}
              rotation={[lerp(0, 0.24, glassesDrop), 0, 0]}
            >
              {[-0.142, 0.142].map((gx, gi) => (
                <group key={gi} position={[gx, 0, 0]}>
                  <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.102, 0.102, 0.024, 20]} />
                    <meshStandardMaterial color="#09090b" roughness={0.12} metalness={0.65} />
                  </mesh>
                  {/* Crisp diagonal white anime glass reflection! */}
                  <mesh position={[-0.026, 0.022, 0.016]} rotation={[0, 0, -0.55]}>
                    <planeGeometry args={[0.032, 0.11]} />
                    <meshBasicMaterial color="#ffffff" transparent opacity={0.78} />
                  </mesh>
                </group>
              ))}
              {/* Bridge */}
              <mesh position={[0, 0.015, 0]}>
                <boxGeometry args={[0.09, 0.024, 0.024]} />
                <meshStandardMaterial color="#18181b" metalness={0.7} roughness={0.25} />
              </mesh>
            </group>
          )}

          {/* Hair / Cap / Ribbon */}
          <group>
            <mesh position={[0, 0.78, -0.02]} castShadow>
              <boxGeometry args={[0.72, 0.18, 0.7]} />
              <meshStandardMaterial color={cfg.hair} roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.56, -0.34]} castShadow>
              <boxGeometry args={[0.72, 0.46, 0.12]} />
              <meshStandardMaterial color={cfg.hair} roughness={0.65} />
            </mesh>
            {/* Tousled bangs for mascot / flexer */}
            {(style === 'mascot' || style === 'rich_flexer') && (
              <>
                <mesh position={[0.04, 0.85, 0.08]} rotation={[-0.14, 0, -0.08]} castShadow>
                  <boxGeometry args={[0.64, 0.16, 0.56]} />
                  <meshStandardMaterial color={cfg.hair} roughness={0.62} />
                </mesh>
                <mesh position={[-0.14, 0.74, 0.30]} rotation={[0.12, 0, 0.2]} castShadow>
                  <boxGeometry args={[0.24, 0.12, 0.12]} />
                  <meshStandardMaterial color={cfg.hair} roughness={0.62} />
                </mesh>
              </>
            )}
            {/* Long flowing hair + cute side strands + pastel bow for Dream Crush! */}
            {cfg.longHair && (
              <>
                <mesh position={[0, 0.18, -0.35]} castShadow>
                  <boxGeometry args={[0.76, 0.74, 0.14]} />
                  <meshStandardMaterial color={cfg.hair} roughness={0.58} />
                </mesh>
                <mesh position={[-0.36, 0.32, 0.06]} castShadow>
                  <boxGeometry args={[0.11, 0.68, 0.24]} />
                  <meshStandardMaterial color={cfg.hair} roughness={0.58} />
                </mesh>
                <mesh position={[0.36, 0.32, 0.06]} castShadow>
                  <boxGeometry args={[0.11, 0.68, 0.24]} />
                  <meshStandardMaterial color={cfg.hair} roughness={0.58} />
                </mesh>
                {/* Cute front bangs framing forehead */}
                <mesh position={[0, 0.72, 0.31]} castShadow>
                  <boxGeometry args={[0.66, 0.11, 0.1]} />
                  <meshStandardMaterial color={cfg.hair} roughness={0.58} />
                </mesh>
                {/* Cute Pink Ribbon Bow on Crown! */}
                {cfg.bowColor && (
                  <group position={[0.22, 0.90, 0.12]} rotation={[0, 0, -0.25]}>
                    <mesh position={[-0.1, 0, 0]} rotation={[0, 0, 0.35]}>
                      <boxGeometry args={[0.16, 0.09, 0.06]} />
                      <meshStandardMaterial color={cfg.bowColor} roughness={0.4} />
                    </mesh>
                    <mesh position={[0.1, 0, 0]} rotation={[0, 0, -0.35]}>
                      <boxGeometry args={[0.16, 0.09, 0.06]} />
                      <meshStandardMaterial color={cfg.bowColor} roughness={0.4} />
                    </mesh>
                    <mesh>
                      <sphereGeometry args={[0.055, 10, 10]} />
                      <meshStandardMaterial color="#ffffff" roughness={0.3} />
                    </mesh>
                  </group>
                )}
              </>
            )}
            {/* Stylish Cap for Fake Bro / Barista */}
            {cfg.capColor && (
              <group position={[0, 0.86, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[0.74, 0.16, 0.72]} />
                  <meshStandardMaterial color={cfg.capColor} roughness={0.55} />
                </mesh>
                <mesh position={[0, -0.04, style === 'fake_bro' ? -0.44 : 0.44]} castShadow>
                  <boxGeometry args={[0.62, 0.05, 0.28]} />
                  <meshStandardMaterial color={cfg.capColor} roughness={0.55} />
                </mesh>
              </group>
            )}
          </group>
        </group>

        {/* LEFT ARM (x = +armOffsetX) */}
        <group position={[armOffsetX, 0.82, 0]} rotation={[lArmPitch, 0, lArmRoll]}>
          <mesh position={[0, -0.22, 0]} geometry={ACTOR_GEOS.upperArm} castShadow>
            <meshStandardMaterial color={cfg.sleeve} roughness={0.55} />
          </mesh>
          <group position={[0, -0.43, 0]} rotation={[lElbowPitch, 0, 0]}>
            <mesh position={[0, -0.2, 0]} geometry={ACTOR_GEOS.foreArm} castShadow>
              <meshStandardMaterial color={cfg.skin} roughness={0.52} />
            </mesh>
            <mesh position={[0, -0.42, 0]} castShadow>
              <sphereGeometry args={[0.115, 10, 10]} />
              <meshStandardMaterial color={cfg.skin} roughness={0.52} />
            </mesh>
          </group>
        </group>

        {/* RIGHT ARM (x = -armOffsetX) */}
        <group position={[-armOffsetX, 0.82, 0]} rotation={[rArmPitch, 0, rArmRoll]}>
          <mesh position={[0, -0.22, 0]} geometry={ACTOR_GEOS.upperArm} castShadow>
            <meshStandardMaterial color={cfg.sleeve} roughness={0.55} />
          </mesh>
          <group position={[0, -0.43, 0]} rotation={[rElbowPitch, 0, 0]}>
            <mesh position={[0, -0.2, 0]} geometry={ACTOR_GEOS.foreArm} castShadow>
              <meshStandardMaterial color={cfg.skin} roughness={0.52} />
            </mesh>
            <mesh position={[0, -0.42, 0]} castShadow>
              <sphereGeometry args={[0.115, 10, 10]} />
              <meshStandardMaterial color={cfg.skin} roughness={0.52} />
            </mesh>
            {/* Takeaway Coffee Cup for Barista! */}
            {holdCoffee && (
              <group position={[0, -0.45, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.11, 0.08, 0.28, 14]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.45} />
                </mesh>
                <mesh position={[0, 0.02, 0]}>
                  <cylinderGeometry args={[0.105, 0.095, 0.11, 14]} />
                  <meshStandardMaterial color="#b45309" roughness={0.75} />
                </mesh>
                <mesh position={[0, 0.15, 0]}>
                  <cylinderGeometry args={[0.12, 0.12, 0.04, 14]} />
                  <meshStandardMaterial color="#18181b" roughness={0.35} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/*  5. GLOWING 3D FLOATING HOLOGRAPHIC CRUSH METER (`FloatingCrushMeter3D`)   */
/* -------------------------------------------------------------------------- */

function drawMeterCanvas(
  ctx: CanvasRenderingContext2D,
  valueText: string,
  subText: string,
  fillRatio: number,
  accent: string,
  megaGlow: boolean,
): void {
  ctx.clearRect(0, 0, 640, 260);

  // Outer neon glow backdrop
  ctx.save();
  ctx.shadowColor = accent;
  ctx.shadowBlur = megaGlow ? 32 : 18;
  ctx.fillStyle = megaGlow ? 'rgba(30, 6, 26, 0.96)' : 'rgba(9, 13, 24, 0.93)';
  ctx.beginPath();
  ctx.roundRect(22, 18, 596, 212, 34);
  ctx.fill();
  ctx.lineWidth = megaGlow ? 11 : 8;
  ctx.strokeStyle = accent;
  ctx.stroke();
  ctx.restore();

  // Small pointer triangle at bottom center
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(298, 228);
  ctx.lineTo(342, 228);
  ctx.lineTo(320, 254);
  ctx.closePath();
  ctx.fill();

  // Top sub-label (e.g. "REAL FEELING" / "OBSESSED ❤️🔥")
  ctx.fillStyle = megaGlow ? '#fde047' : '#cbd5e1';
  ctx.font = '900 28px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(subText, 320, 56);

  // Giant razor-sharp Percentage Number!
  ctx.fillStyle = megaGlow ? '#ffffff' : accent;
  ctx.font =
    valueText.length > 7
      ? '900 68px "Arial Black", sans-serif'
      : '900 84px "Arial Black", sans-serif';
  ctx.fillText(valueText, 320, 126);

  // Sleek progress bar track & neon fill
  const barX = 60;
  const barY = 178;
  const barW = 520;
  const barH = 28;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 14);
  ctx.fill();

  const fw = Math.max(14, barW * clamp(fillRatio, 0, 1));
  const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  if (megaGlow) {
    grad.addColorStop(0, '#ec4899');
    grad.addColorStop(0.5, '#f43f5e');
    grad.addColorStop(1, '#facc15');
  } else {
    grad.addColorStop(0, accent);
    grad.addColorStop(1, accent);
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(barX, barY, fw, barH, 14);
  ctx.fill();
}

export interface FloatingCrushMeterProps {
  position: [number, number, number];
  valueText: string;
  subText: string;
  fillRatio: number; // 0..1
  accent: string;
  scale?: number;
  megaGlow?: boolean;
  time?: number;
  jitter?: number; // 0..1 glitch shake!
  rotationY?: number;
}

export const FloatingCrushMeter3D: React.FC<FloatingCrushMeterProps> = ({
  position,
  valueText,
  subText,
  fillRatio,
  accent,
  scale = 1,
  megaGlow = false,
  time = 0,
  jitter = 0,
  rotationY = 0,
}) => {
  const handle = useMemo<FaceHandle>(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 260;
    const ctx = canvas.getContext('2d')!;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return {canvas, ctx, texture};
  }, []);

  useEffect(() => {
    return () => {
      handle.texture.dispose();
    };
  }, [handle]);

  useLayoutEffect(() => {
    drawMeterCanvas(handle.ctx, valueText, subText, fillRatio, accent, megaGlow);
    handle.texture.needsUpdate = true;
  }, [handle, valueText, subText, fillRatio, accent, megaGlow]);

  const bob = Math.sin(time * 3.8 + position[0]) * 0.06;
  const jx = jitter > 0 ? Math.sin(time * 95) * 0.09 * jitter : 0;
  const jy = jitter > 0 ? Math.cos(time * 82) * 0.07 * jitter : 0;
  const pulse = megaGlow ? 1 + Math.sin(time * 12) * 0.055 : 1;

  return (
    <group
      position={[position[0] + jx, position[1] + bob + jy, position[2]]}
      rotation={[0, rotationY, jitter > 0 ? Math.sin(time * 75) * 0.08 * jitter : 0]}
      scale={scale * pulse}
    >
      <mesh renderOrder={12}>
        <planeGeometry args={[1.65, 0.67]} />
        <meshBasicMaterial map={handle.texture} transparent side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/*  6. 999,999% HEART & SHATTER EXPLOSION BURST (`HeartExplosionBurst3D`)     */
/* -------------------------------------------------------------------------- */

export const HeartExplosionBurst3D: React.FC<{
  position: [number, number, number];
  progress: number; // 0..1
}> = ({position, progress}) => {
  const p = clamp(progress, 0, 1);
  if (p <= 0.01 || p >= 0.99) return null;

  const ringS = 0.35 + p * 3.8;
  const ringOp = (1 - p) * 0.9;

  return (
    <group position={position}>
      {/* Dual Neon Pink + Gold Expanding Shockwaves */}
      <mesh scale={[ringS, ringS, ringS]}>
        <ringGeometry args={[0.38, 0.56, 28]} />
        <meshBasicMaterial color="#ec4899" transparent opacity={ringOp} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh scale={[ringS * 0.72, ringS * 0.72, ringS * 0.72]} position={[0, 0, 0.05]}>
        <ringGeometry args={[0.32, 0.44, 24]} />
        <meshBasicMaterial color="#facc15" transparent opacity={ringOp} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* 12 Sculpted 3D Glowing Hearts Erupting Skyward! */}
      {Array.from({length: 12}).map((_, idx) => {
        const ang = (idx / 12) * Math.PI * 2 + 0.25;
        const speed = 1.6 + (idx % 3) * 0.55;
        const hx = Math.cos(ang) * p * speed;
        const hy = Math.sin(ang) * p * speed * 0.8 + p * 1.45;
        const hz = ((idx % 4) - 1.5) * 0.25 * p;
        const s = (0.34 + (idx % 3) * 0.14) * (1 - p * 0.45);
        return (
          <mesh
            key={idx}
            geometry={HEART_GEO}
            position={[hx, hy, hz]}
            rotation={[0, p * 4 + idx, Math.sin(ang) * 0.3]}
            scale={s}
          >
            <meshBasicMaterial color={idx % 3 === 0 ? '#facc15' : idx % 2 === 0 ? '#f43f5e' : '#f472b6'} />
          </mesh>
        );
      })}
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/*  7. COZY SIDEWALK ARTISAN COFFEE CART (`StreetCoffeeCart3D`)               */
/* -------------------------------------------------------------------------- */

function getCoffeeCartSignTex(): THREE.CanvasTexture {
  const key = 'cm27_coffee_cart_sign';
  const cached = texCache.get(key);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 176);
  ctx.fillStyle = '#fef3c7';
  ctx.font = '900 44px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SAKURA CAFE', 256, 74);
  ctx.fillStyle = '#fbbf24';
  ctx.font = '900 30px "Arial Black", sans-serif';
  ctx.fillText('ICED LATTE • $4', 256, 134);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

export const StreetCoffeeCart3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => {
  const signTex = useMemo(() => getCoffeeCartSignTex(), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Warm Wood Counter Base */}
      <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 1.16, 0.96]} />
        <meshStandardMaterial color="#78350f" roughness={0.68} />
      </mesh>
      {/* Cream Marble Countertop */}
      <mesh position={[0, 1.19, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.24, 0.08, 1.1]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.35} />
      </mesh>
      {/* Front Sign Board */}
      <mesh position={[0, 0.62, 0.49]}>
        <planeGeometry args={[1.68, 0.62]} />
        <meshBasicMaterial map={signTex} />
      </mesh>
      {/* Chrome Espresso Machine */}
      <mesh position={[-0.55, 1.48, -0.05]} castShadow>
        <boxGeometry args={[0.56, 0.52, 0.46]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.75} roughness={0.22} />
      </mesh>
      {/* Awning Support Poles */}
      {[-0.96, 0.96].map((px, pi) => (
        <mesh key={pi} position={[px, 1.98, 0.36]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 1.64, 10]} />
          <meshStandardMaterial color="#18181b" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      {/* Striped Pink & Cream Café Awning */}
      <mesh position={[0, 2.74, 0.05]} rotation={[0.18, 0, 0]} castShadow>
        <boxGeometry args={[2.4, 0.12, 1.38]} />
        <meshStandardMaterial color="#ec4899" roughness={0.55} />
      </mesh>
      {[-0.8, 0, 0.8].map((sx, si) => (
        <mesh key={si} position={[sx, 2.755, 0.05]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[0.38, 0.125, 1.39]} />
          <meshStandardMaterial color="#fff1f2" roughness={0.55} />
        </mesh>
      ))}
    </group>
  );
};
