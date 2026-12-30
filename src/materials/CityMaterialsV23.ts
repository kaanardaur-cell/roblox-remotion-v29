import * as THREE from 'three';

const texCache = new Map<string, THREE.CanvasTexture>();

function cachedTex(key: string, builder: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w = 512, h = 512, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const existing = texCache.get(key);
  if (existing) return existing;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  builder(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  texCache.set(key, tex);
  return tex;
}

/** Procedural aggregate urban asphalt with subtle tire wear, cracks & manhole cover */
export function getCityAsphaltTexV23(rainy = false): THREE.CanvasTexture {
  return cachedTex(
    `asphalt_${rainy ? 'wet' : 'dry'}`,
    (ctx, w, h) => {
      ctx.fillStyle = rainy ? '#1e2633' : '#2d3542';
      ctx.fillRect(0, 0, w, h);
      // Fine aggregate speckle
      for (let i = 0; i < 4200; i++) {
        const x = (i * 197) % w;
        const y = (i * 313) % h;
        const v = (i % 5) * 9 + 34;
        ctx.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
        ctx.fillRect(x, y, 2, 2);
      }
      // Subtle wheel-track wear bands
      ctx.fillStyle = rainy ? 'rgba(10,15,24,0.34)' : 'rgba(15,23,42,0.22)';
      ctx.fillRect(96, 0, 72, h);
      ctx.fillRect(344, 0, 72, h);
      // Subtle hairline crack
      ctx.strokeStyle = 'rgba(10, 14, 22, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(40, 110);
      ctx.lineTo(130, 155);
      ctx.lineTo(180, 130);
      ctx.stroke();
      // Detailed cast-iron manhole cover
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(385, 256, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.stroke();
    },
    512,
    512,
    1,
    12,
  );
}

/** Procedural interlocking paving-stone sidewalk texture */
export function getSidewalkPaverTexV23(): THREE.CanvasTexture {
  return cachedTex(
    'sidewalk_paver',
    (ctx, w, h) => {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const cols = 4;
      const bh = h / rows;
      const bw = w / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (bw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const d = ((r * 7 + c * 11) % 5) * 6;
          ctx.fillStyle = `rgb(${182 + d}, ${192 + d}, ${204 + d})`;
          ctx.fillRect(c * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
        }
      }
    },
    512,
    512,
    1,
    14,
  );
}

/** Procedural multi-tone city building facade (brick, plaster, or timber) */
export function getFacadeTexV23(variant: 'brick' | 'plaster' | 'timber', baseHex: string): THREE.CanvasTexture {
  return cachedTex(
    `facade_${variant}_${baseHex}`,
    (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);
      if (variant === 'brick') {
        const rows = 14;
        const cols = 7;
        const bh = h / rows;
        const bw = w / cols;
        for (let r = 0; r < rows; r++) {
          const off = (r % 2) * (bw * 0.5);
          for (let c = -1; c <= cols; c++) {
            const alpha = ((r * 5 + c * 9) % 4) * 0.04;
            ctx.fillStyle = `rgba(0,0,0,${0.06 + alpha})`;
            ctx.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
          }
        }
      } else if (variant === 'timber') {
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        for (let y = 0; y < h; y += 32) {
          ctx.fillRect(0, y, w, 3);
        }
      } else {
        // Subtle stucco grain + horizontal floor trim lines
        for (let i = 0; i < 1600; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
          ctx.fillRect((i * 131) % w, (i * 257) % h, 3, 3);
        }
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(0, 250, w, 10);
      }
    },
    512,
    512,
    2,
    2,
  );
}

/** Skyscraper curtain-wall glass grid texture (day reflection vs glowing night lit windows!) */
export function getSkyscraperGridTexV23(nightLit: boolean, tintHex = '#38bdf8'): THREE.CanvasTexture {
  return cachedTex(
    `skyscraper_${nightLit ? 'night' : 'day'}_${tintHex}`,
    (ctx, w, h) => {
      ctx.fillStyle = nightLit ? '#0f172a' : '#1e3a5f';
      ctx.fillRect(0, 0, w, h);
      const cols = 8;
      const rows = 16;
      const cw = w / cols;
      const ch = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hash = (r * 37 + c * 17) % 11;
          if (nightLit) {
            if (hash < 5) {
              ctx.fillStyle = hash === 0 ? '#fde047' : hash < 3 ? '#fef08a' : '#7dd3fc';
            } else {
              ctx.fillStyle = '#1e293b';
            }
          } else {
            ctx.fillStyle = hash < 3 ? '#bae6fd' : hash < 7 ? tintHex : '#0284c7';
          }
          ctx.fillRect(c * cw + 4, r * ch + 4, cw - 8, ch - 8);
        }
      }
    },
    512,
    1024,
    1,
    1,
  );
}

/** Crisp glowing storefront sign texture (CAFE, BAKERY, MARKET, ARCADE, BURGER) */
export function getStorefrontSignTexV23(label: string, bgHex: string, textHex: string, borderHex: string): THREE.CanvasTexture {
  return cachedTex(
    `sign_${label}_${bgHex}`,
    (ctx, w, h) => {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = borderHex;
      ctx.lineWidth = 14;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = textHex;
      ctx.font = '900 84px "Impact", "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, w / 2, h / 2 + 4);
    },
    512,
    160,
    1,
    1,
  );
}

/** Glowing city bus-stop / rooftop billboard texture */
export function getBillboardTexV23(title: string, sub: string, bgHex: string, accentHex: string): THREE.CanvasTexture {
  return cachedTex(
    `billboard_${title}_${bgHex}`,
    (ctx, w, h) => {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 0, 28, h);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 68px "Arial Black", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 54, h * 0.4);
      ctx.fillStyle = accentHex;
      ctx.font = '800 38px "Segoe UI", Arial, sans-serif';
      ctx.fillText(sub, 54, h * 0.72);
    },
    512,
    256,
    1,
    1,
  );
}

/** Striped cafe awning fabric texture */
export function getAwningStripeTexV23(colorA: string, colorB = '#ffffff'): THREE.CanvasTexture {
  return cachedTex(
    `awning_${colorA}_${colorB}`,
    (ctx, w, h) => {
      const stripes = 8;
      const sw = w / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
        ctx.fillRect(i * sw, 0, sw, h);
      }
    },
    256,
    256,
    1,
    1,
  );
}
