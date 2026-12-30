import * as THREE from 'three';

/**
 * Engine V13 Procedural Artistic Material Library:
 * 100% deterministic cached CanvasTexture generators (ZERO external downloads, ZERO Math.random!)
 * turning sterile single-color Three.js primitives into handcrafted Pixar/Blender-style worlds!
 */

function detHash(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

const texCache = new Map<string, THREE.CanvasTexture>();

function createRepeatTex(key: string, size: number, repeatX: number, repeatY: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void): THREE.CanvasTexture {
  const existing = texCache.get(key);
  if (existing) return existing;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/** Warm Painterly Cobblestone Pavers (for town plazas & sidewalks) */
export function getCobblestoneTexture(repeatX = 6, repeatY = 6, tint = '#e7dfd5'): THREE.CanvasTexture {
  return createRepeatTex(`cobble_${repeatX}_${repeatY}_${tint}`, 512, repeatX, repeatY, (ctx, s) => {
    ctx.fillStyle = '#948b80'; // soft mortar bed
    ctx.fillRect(0, 0, s, s);
    const rows = 8;
    const rowH = s / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 4;
      const colW = s / cols;
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const seed = r * 31 + c * 17 + 7;
        const shade = (detHash(seed) - 0.5) * 26;
        const base = new THREE.Color(tint);
        const rr = Math.min(255, Math.max(0, Math.round(base.r * 255 + shade)));
        const gg = Math.min(255, Math.max(0, Math.round(base.g * 255 + shade * 0.9)));
        const bb = Math.min(255, Math.max(0, Math.round(base.b * 255 + shade * 0.85)));
        const x = c * colW + offset + 4;
        const y = r * rowH + 4;
        const w = colW - 8;
        const h = rowH - 8;
        ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 10);
        ctx.fill();
        // Subtle warm top bevel highlight
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(x + 6, y + 4, w - 12, 5);
      }
    }
  });
}

/** Rich Stylized Asphalt Road Texture (subtle mineral grain & tire sheen) */
export function getAsphaltRoadTexture(repeatX = 3, repeatY = 10, isWet = false): THREE.CanvasTexture {
  return createRepeatTex(`asphalt_${repeatX}_${repeatY}_${isWet ? 'wet' : 'dry'}`, 512, repeatX, repeatY, (ctx, s) => {
    ctx.fillStyle = isWet ? '#141826' : '#2a3242';
    ctx.fillRect(0, 0, s, s);
    // Subtle painterly aggregate speckles
    for (let i = 0; i < 1400; i++) {
      const x = detHash(i * 3.1) * s;
      const y = detHash(i * 7.3) * s;
      const sz = 1.5 + detHash(i * 11.7) * 2.5;
      const bright = detHash(i * 19.3) > 0.5;
      ctx.fillStyle = bright
        ? isWet
          ? 'rgba(148, 163, 184, 0.09)'
          : 'rgba(226, 232, 240, 0.08)'
        : 'rgba(2, 6, 23, 0.16)';
      ctx.fillRect(x, y, sz, sz);
    }
    // Subtle longitudinal lane tire tracks
    ctx.fillStyle = isWet ? 'rgba(56, 189, 248, 0.06)' : 'rgba(15, 23, 42, 0.14)';
    ctx.fillRect(s * 0.2, 0, s * 0.12, s);
    ctx.fillRect(s * 0.68, 0, s * 0.12, s);
  });
}

/** Handcrafted Warm Plaster / Stucco Wall Texture (zero flat plastic buildings!) */
export function getArtisticPlasterTexture(baseHex: string, repeatX = 2, repeatY = 2): THREE.CanvasTexture {
  return createRepeatTex(`plaster_${baseHex}_${repeatX}_${repeatY}`, 512, repeatX, repeatY, (ctx, s) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, s, s);
    // Subtle sunlit vertical plaster gradient
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, 'rgba(255,255,255,0.14)');
    g.addColorStop(0.6, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(30,20,10,0.14)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    // Painterly brush dabs
    for (let i = 0; i < 420; i++) {
      const x = detHash(i * 5.7) * s;
      const y = detHash(i * 9.3) * s;
      const r = 8 + detHash(i * 13.1) * 26;
      ctx.fillStyle =
        detHash(i * 17.9) > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(30,20,15,0.045)';
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.6, detHash(i * 23) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** Warm Stylized Hardwood Planks (interiors, decks, balconies) */
export function getWoodPlankTexture(baseHex = '#b87a4b', repeatX = 3, repeatY = 3): THREE.CanvasTexture {
  return createRepeatTex(`wood_${baseHex}_${repeatX}_${repeatY}`, 512, repeatX, repeatY, (ctx, s) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, s, s);
    const planks = 6;
    const ph = s / planks;
    for (let i = 0; i < planks; i++) {
      const y = i * ph;
      const delta = (detHash(i * 13.7) - 0.5) * 18;
      ctx.fillStyle = delta > 0 ? `rgba(255,245,230,${delta / 160})` : `rgba(45,20,5,${-delta / 140})`;
      ctx.fillRect(0, y, s, ph);
      // Plank seam
      ctx.fillStyle = 'rgba(35,18,6,0.34)';
      ctx.fillRect(0, y, s, 3);
      // Subtle wood grain waves
      ctx.strokeStyle = 'rgba(65,30,10,0.12)';
      ctx.lineWidth = 2;
      for (let g = 0; g < 3; g++) {
        ctx.beginPath();
        const gy = y + ph * (0.25 + g * 0.25);
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(s * 0.33, gy + 4, s * 0.66, gy - 4, s, gy);
        ctx.stroke();
      }
    }
  });
}

/** Polished Cream & Gold Marble Vein Texture (for villas, mansions & penthouses!) */
export function getMarbleVeinTexture(repeatX = 2, repeatY = 2): THREE.CanvasTexture {
  return createRepeatTex(`marble_${repeatX}_${repeatY}`, 512, repeatX, repeatY, (ctx, s) => {
    ctx.fillStyle = '#faf8f5';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 12; i++) {
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(217, 175, 76, 0.28)' : 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 2 + detHash(i * 7.1) * 4;
      ctx.beginPath();
      const y0 = detHash(i * 11.3) * s;
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(
        s * 0.3,
        y0 + (detHash(i * 17.7) - 0.5) * 180,
        s * 0.7,
        y0 + (detHash(i * 23.1) - 0.5) * 180,
        s,
        detHash(i * 29.3) * s,
      );
      ctx.stroke();
    }
  });
}

/** Artistic Window Pane with Warm Interior Glow / Sky Reflection & Curtain Silhouette! */
export function getArtisticWindowTexture(isNight = false, tint = '#fef08a'): THREE.CanvasTexture {
  return createRepeatTex(`win_${isNight ? 'night' : 'day'}_${tint}`, 256, 1, 1, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    if (isNight) {
      g.addColorStop(0, '#f59e0b');
      g.addColorStop(0.55, tint);
      g.addColorStop(1, '#fffbeb');
    } else {
      g.addColorStop(0, '#38bdf8');
      g.addColorStop(0.55, '#bae6fd');
      g.addColorStop(1, '#fef3c7');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    // Soft curtain folds on sides
    ctx.fillStyle = isNight ? 'rgba(124, 45, 18, 0.32)' : 'rgba(255, 255, 255, 0.45)';
    ctx.fillRect(0, 0, s * 0.16, s);
    ctx.fillRect(s * 0.84, 0, s * 0.16, s);
    // Diagonal sunlit glass glint
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.moveTo(s * 0.22, 0);
    ctx.lineTo(s * 0.44, 0);
    ctx.lineTo(0, s * 0.65);
    ctx.lineTo(0, s * 0.42);
    ctx.closePath();
    ctx.fill();
    // Crisp window mullion crossbars
    ctx.fillStyle = isNight ? '#1e293b' : '#ffffff';
    ctx.fillRect(s * 0.48, 0, s * 0.04, s);
    ctx.fillRect(0, s * 0.48, s, s * 0.04);
  });
}
