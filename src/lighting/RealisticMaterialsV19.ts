import * as THREE from 'three';

/**
 * Engine V19 Photorealistic Procedural PBR Texture + Bump/Roughness Map Pack:
 * 100% deterministic cached CanvasTextures (ZERO external downloads, ZERO Math.random)
 * giving asphalt, herringbone pavers, concrete stucco, slate stone walls, and alpine terrain
 * crisp architectural micro-detail under Future Lighting!
 */

export interface PBRMapPair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

function detHash(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

const pbrPairCache = new Map<string, PBRMapPair>();
const singleTexCache = new Map<string, THREE.CanvasTexture>();

function createPBRPair(
  key: string,
  size: number,
  repeatX: number,
  repeatY: number,
  drawColor: (ctx: CanvasRenderingContext2D, s: number) => void,
  drawBump: (ctx: CanvasRenderingContext2D, s: number) => void,
): PBRMapPair {
  const existing = pbrPairCache.get(key);
  if (existing) return existing;

  const cColor = document.createElement('canvas');
  cColor.width = size;
  cColor.height = size;
  drawColor(cColor.getContext('2d')!, size);

  const cBump = document.createElement('canvas');
  cBump.width = size;
  cBump.height = size;
  drawBump(cBump.getContext('2d')!, size);

  const map = new THREE.CanvasTexture(cColor);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.anisotropy = 8;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeatX, repeatY);
  bumpMap.anisotropy = 8;
  bumpMap.needsUpdate = true;

  const pair = {map, bumpMap};
  pbrPairCache.set(key, pair);
  return pair;
}

/**
 * Photographic Fine-Aggregate Asphalt Road PBR (Color + Bump):
 * Crisp salt-and-pepper gravel aggregate, subtle longitudinal wheel wear, realistic micro-roughness!
 */
export function getPhotorealAsphaltPBR(repeatX = 3, repeatY = 10, wet = false): PBRMapPair {
  return createPBRPair(
    `v19_asphalt_${repeatX}_${repeatY}_${wet ? 'w' : 'd'}`,
    512,
    repeatX,
    repeatY,
    (ctx, s) => {
      ctx.fillStyle = wet ? '#282d35' : '#4a5059';
      ctx.fillRect(0, 0, s, s);
      // Soft macro mottling (asphalt wear patches)
      for (let i = 0; i < 65; i++) {
        const x = detHash(i * 4.1) * s;
        const y = detHash(i * 8.7) * s;
        const r = 24 + detHash(i * 12.3) * 60;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        const dark = detHash(i * 17.1) > 0.5;
        g.addColorStop(0, dark ? 'rgba(18, 22, 28, 0.14)' : 'rgba(215, 224, 234, 0.08)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      // Dense photographic mineral stone aggregate speckles
      for (let i = 0; i < 9500; i++) {
        const x = detHash(i * 2.17 + 1) * s;
        const y = detHash(i * 5.31 + 3) * s;
        const sz = 1.0 + detHash(i * 9.73) * 2.1;
        const h = detHash(i * 13.37);
        if (h > 0.62) {
          ctx.fillStyle = wet ? 'rgba(180,192,208,0.18)' : 'rgba(205,212,222,0.22)';
        } else if (h < 0.34) {
          ctx.fillStyle = 'rgba(14,18,24,0.28)';
        } else {
          ctx.fillStyle = 'rgba(98,106,118,0.16)';
        }
        ctx.fillRect(x, y, sz, sz);
      }
    },
    (ctx, s) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 9500; i++) {
        const x = detHash(i * 2.17 + 1) * s;
        const y = detHash(i * 5.31 + 3) * s;
        const sz = 1.1 + detHash(i * 9.73) * 2.0;
        const v = Math.floor(80 + detHash(i * 13.37) * 140);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, sz, sz);
      }
    },
  );
}

/**
 * Architectural Herringbone Interlocking Brick Pavers PBR (Color + Bump):
 * Crisp diagonal interlocking town plaza pavers with dark recessed grout seams!
 */
export function getHerringboneBrickPBR(
  repeatX = 10,
  repeatY = 10,
  baseHex = '#b7bec6',
): PBRMapPair {
  const drawGrid = (ctx: CanvasRenderingContext2D, s: number, isBump: boolean) => {
    ctx.fillStyle = isBump ? '#1e1e1e' : '#4a525d'; // recessed dark mortar grout
    ctx.fillRect(0, 0, s, s);

    const step = s / 8; // 64px unit cell -> 8x8 seamless tile
    const brickL = step * 2;
    const brickW = step;
    const gap = 3.2;
    const baseCol = new THREE.Color(baseHex);

    const drawTile = (x: number, y: number, w: number, h: number, seed: number) => {
      if (isBump) {
        const v = Math.floor(195 + (detHash(seed) - 0.5) * 34);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x + gap, y + gap, w - gap * 2, h - gap * 2);
        // Subtle beveled top edge in bump
        ctx.strokeStyle = 'rgba(130,130,130,0.8)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + gap + 1, y + gap + 1, w - gap * 2 - 2, h - gap * 2 - 2);
      } else {
        const shade = (detHash(seed) - 0.5) * 26;
        const r = Math.min(255, Math.max(0, Math.round(baseCol.r * 255 + shade)));
        const g = Math.min(255, Math.max(0, Math.round(baseCol.g * 255 + shade)));
        const b = Math.min(255, Math.max(0, Math.round(baseCol.b * 255 + shade * 1.05)));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x + gap, y + gap, w - gap * 2, h - gap * 2);
        // Crisp sunlit bevel highlight on top/left edge
        ctx.fillStyle = 'rgba(255,255,255,0.20)';
        ctx.fillRect(x + gap, y + gap, w - gap * 2, 2.5);
        ctx.fillStyle = 'rgba(15,23,42,0.14)';
        ctx.fillRect(x + gap, y + h - gap - 2.5, w - gap * 2, 2.5);
      }
    };

    // Classic 90-degree interlocking herringbone pattern (rotated 45 deg feel via stepped pairs)
    for (let row = -2; row < 10; row++) {
      for (let col = -2; col < 10; col++) {
        const parity = (((row + col) % 2) + 2) % 2;
        const bx = col * step;
        const by = row * step;
        const seed = row * 73 + col * 37 + 11;
        if (parity === 0 && (((row - col) % 4) + 4) % 4 === 0) {
          drawTile(bx, by, brickL, brickW, seed);
        } else if (parity === 1 && (((row - col) % 4) + 4) % 4 === 1) {
          drawTile(bx, by, brickW, brickL, seed + 5);
        } else if (parity === 0 && (((row - col) % 4) + 4) % 4 === 2) {
          drawTile(bx, by, brickL, brickW, seed + 9);
        } else if (parity === 1 && (((row - col) % 4) + 4) % 4 === 3) {
          drawTile(bx, by, brickW, brickL, seed + 13);
        }
      }
    }

    // Fine surface stone grain speckles
    for (let i = 0; i < 1800; i++) {
      const gx = detHash(i * 3.13) * s;
      const gy = detHash(i * 7.77) * s;
      ctx.fillStyle = isBump
        ? 'rgba(150,150,150,0.16)'
        : detHash(i * 11.1) > 0.5
          ? 'rgba(255,255,255,0.06)'
          : 'rgba(15,23,42,0.08)';
      ctx.fillRect(gx, gy, 1.8, 1.8);
    }
  };

  return createPBRPair(
    `v19_herringbone_${repeatX}_${repeatY}_${baseHex}`,
    512,
    repeatX,
    repeatY,
    (ctx, s) => drawGrid(ctx, s, false),
    (ctx, s) => drawGrid(ctx, s, true),
  );
}

/**
 * Architectural Stucco / Smooth Concrete Wall PBR (Color + Bump):
 * Subtle ambient weathering, fine concrete mottling, crisp architectural look (zero flat plastic!).
 */
export function getArchitecturalStuccoPBR(
  baseHex = '#eef1f5',
  repeatX = 2,
  repeatY = 2,
): PBRMapPair {
  return createPBRPair(
    `v19_stucco_${baseHex}_${repeatX}_${repeatY}`,
    512,
    repeatX,
    repeatY,
    (ctx, s) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, s, s);
      // Soft architectural concrete clouding
      for (let i = 0; i < 90; i++) {
        const x = detHash(i * 3.7) * s;
        const y = detHash(i * 6.9) * s;
        const r = 20 + detHash(i * 11.3) * 55;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        const bright = detHash(i * 17.7) > 0.52;
        g.addColorStop(0, bright ? 'rgba(255,255,255,0.08)' : 'rgba(55,68,85,0.06)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      // Fine stucco sand grain
      for (let i = 0; i < 3200; i++) {
        const x = detHash(i * 2.9) * s;
        const y = detHash(i * 5.1) * s;
        ctx.fillStyle =
          detHash(i * 8.3) > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(30,41,59,0.06)';
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    },
    (ctx, s) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 3600; i++) {
        const x = detHash(i * 2.9) * s;
        const y = detHash(i * 5.1) * s;
        const v = Math.floor(105 + detHash(i * 8.3) * 50);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 2, 2);
      }
    },
  );
}

/**
 * Rough Dark Slate / Stone Masonry Wall PBR (for planters, retaining walls & building plinths)
 */
export function getSlateStoneWallPBR(repeatX = 3, repeatY = 1, baseHex = '#626c75'): PBRMapPair {
  return createPBRPair(
    `v19_slate_${repeatX}_${repeatY}_${baseHex}`,
    512,
    repeatX,
    repeatY,
    (ctx, s) => {
      const base = new THREE.Color(baseHex);
      ctx.fillStyle = '#2d333b';
      ctx.fillRect(0, 0, s, s);
      // Organic rocky mineral strata & fractured stone patches
      for (let i = 0; i < 160; i++) {
        const x = detHash(i * 3.1) * s;
        const y = detHash(i * 6.7) * s;
        const rw = 16 + detHash(i * 9.3) * 58;
        const rh = 12 + detHash(i * 13.7) * 42;
        const delta = (detHash(i * 19.1) - 0.5) * 64;
        const r = Math.min(255, Math.max(0, Math.round(base.r * 255 + delta)));
        const g = Math.min(255, Math.max(0, Math.round(base.g * 255 + delta)));
        const b = Math.min(255, Math.max(0, Math.round(base.b * 255 + delta * 1.05)));
        ctx.fillStyle = `rgba(${r},${g},${b},0.78)`;
        ctx.beginPath();
        ctx.roundRect(x - rw * 0.5, y - rh * 0.5, rw, rh, 4);
        ctx.fill();
      }
      // Sharp craggy shadow flecks
      for (let i = 0; i < 2600; i++) {
        const x = detHash(i * 2.3) * s;
        const y = detHash(i * 4.7) * s;
        ctx.fillStyle = detHash(i * 11.7) > 0.5 ? 'rgba(220,230,240,0.12)' : 'rgba(10,14,20,0.22)';
        ctx.fillRect(x, y, 2.2, 2.2);
      }
    },
    (ctx, s) => {
      ctx.fillStyle = '#555555';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 160; i++) {
        const x = detHash(i * 3.1) * s;
        const y = detHash(i * 6.7) * s;
        const rw = 16 + detHash(i * 9.3) * 58;
        const rh = 12 + detHash(i * 13.7) * 42;
        const v = Math.floor(110 + detHash(i * 19.1) * 120);
        ctx.fillStyle = `rgba(${v},${v},${v},0.8)`;
        ctx.fillRect(x - rw * 0.5, y - rh * 0.5, rw, rh);
      }
    },
  );
}

/**
 * Realistic Architectural Multi-Pane Window Glass Texture (sky reflection + crisp blinds/mullions!)
 */
export function getArchitecturalWindowTex(
  isNight = false,
  cols = 2,
  rows = 2,
  frameColor = '#f1f5f9',
): THREE.CanvasTexture {
  const key = `v19_win_${isNight ? 'n' : 'd'}_${cols}_${rows}_${frameColor}`;
  const existing = singleTexCache.get(key);
  if (existing) return existing;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Base interior depth + subtle sky reflection gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (isNight) {
    grad.addColorStop(0, '#451a03');
    grad.addColorStop(0.35, '#f59e0b');
    grad.addColorStop(0.8, '#fde68a');
    grad.addColorStop(1, '#fffbeb');
  } else {
    grad.addColorStop(0, '#2c415c');
    grad.addColorStop(0.45, '#476585');
    grad.addColorStop(0.78, '#7798b8');
    grad.addColorStop(1, '#314459');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle interior venetian blind slats (gives authentic architectural realism like Frame 2!)
  ctx.fillStyle = isNight ? 'rgba(120, 53, 15, 0.14)' : 'rgba(15, 23, 42, 0.22)';
  for (let y = 16; y < 512; y += 22) {
    ctx.fillRect(0, y, 512, 6);
  }

  // Diagonal soft cloud sky reflection streak across glass
  ctx.fillStyle = isNight ? 'rgba(255,255,255,0.08)' : 'rgba(225, 240, 255, 0.22)';
  ctx.beginPath();
  ctx.moveTo(60, 0);
  ctx.lineTo(220, 0);
  ctx.lineTo(0, 290);
  ctx.lineTo(0, 140);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(310, 0);
  ctx.lineTo(390, 0);
  ctx.lineTo(80, 512);
  ctx.lineTo(20, 512);
  ctx.closePath();
  ctx.fill();

  // Crisp architectural frame border + mullions
  ctx.strokeStyle = frameColor;
  ctx.lineWidth = 26;
  ctx.strokeRect(13, 13, 486, 486);

  ctx.fillStyle = frameColor;
  for (let i = 1; i < cols; i++) {
    ctx.fillRect((512 * i) / cols - 8, 0, 16, 512);
  }
  for (let j = 1; j < rows; j++) {
    ctx.fillRect(0, (512 * j) / rows - 7, 512, 14);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  singleTexCache.set(key, tex);
  return tex;
}

/**
 * Contact AO Ground Strip Texture (soft dark gradient that anchors buildings & curbs seamlessly to ground!)
 */
export function getLinearContactAOTex(): THREE.CanvasTexture {
  const key = 'v19_linear_ao';
  const existing = singleTexCache.get(key);
  if (existing) return existing;

  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(15, 23, 38, 0.52)');
  g.addColorStop(0.35, 'rgba(15, 23, 38, 0.22)');
  g.addColorStop(1, 'rgba(15, 23, 38, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 128);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  singleTexCache.set(key, tex);
  return tex;
}
