import { useMemo } from 'react';
import * as THREE from 'three';

export type RobloxPBRSurfaceKind =
  | 'studPlastic'
  | 'wetAsphalt'
  | 'brickWall'
  | 'woodPlanks'
  | 'polishedMarble';

export interface RobloxPBRSurfaceResult {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpScale: number;
  roughness: number;
  metalness: number;
}

const DEFAULT_BASE_COLORS: Record<RobloxPBRSurfaceKind, string> = {
  studPlastic: '#3b82f6',
  wetAsphalt: '#242933',
  brickWall: '#b84b39',
  woodPlanks: '#9a6539',
  polishedMarble: '#e6ecf5',
};

const DEFAULT_MATERIAL_PROPS: Record<
  RobloxPBRSurfaceKind,
  { bumpScale: number; roughness: number; metalness: number }
> = {
  studPlastic: { bumpScale: 0.08, roughness: 0.36, metalness: 0.06 },
  wetAsphalt: { bumpScale: 0.11, roughness: 0.52, metalness: 0.12 },
  brickWall: { bumpScale: 0.14, roughness: 0.86, metalness: 0.02 },
  woodPlanks: { bumpScale: 0.09, roughness: 0.68, metalness: 0.04 },
  polishedMarble: { bumpScale: 0.03, roughness: 0.22, metalness: 0.14 },
};

const surfaceCache = new Map<string, RobloxPBRSurfaceResult>();

function hash2d(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function hexToRgb(hex: string): [number, number, number] {
  const col = new THREE.Color(hex);
  return [
    clampByte(col.r * 255),
    clampByte(col.g * 255),
    clampByte(col.b * 255),
  ];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D context for PBRSurfacePack');
  }
  return [canvas, ctx];
}

function generateSurfaceBundle(
  kind: RobloxPBRSurfaceKind,
  baseColor: string,
  repeatX: number,
  repeatY: number,
): RobloxPBRSurfaceResult {
  const size = 256;
  const [albedoCanvas, aCtx] = makeCanvas(size);
  const [bumpCanvas, bCtx] = makeCanvas(size);
  const [roughCanvas, rCtx] = makeCanvas(size);

  const [br, bg, bb] = hexToRgb(baseColor);

  // Neutral baseline fills
  aCtx.fillStyle = `rgb(${br},${bg},${bb})`;
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = 'rgb(150,150,150)';
  rCtx.fillRect(0, 0, size, size);

  if (kind === 'studPlastic') {
    // Classic Roblox 4x4 circular stud plastic grid with specular bevels
    const cells = 4;
    const step = size / cells;
    rCtx.fillStyle = 'rgb(112,112,112)';
    rCtx.fillRect(0, 0, size, size);

    for (let gy = 0; gy < cells; gy++) {
      for (let gx = 0; gx < cells; gx++) {
        const cx = (gx + 0.5) * step;
        const cy = (gy + 0.5) * step;
        const rad = step * 0.27;
        const microVar = (hash2d(gx, gy, 11) - 0.5) * 10;

        // Subtle tile bevel
        aCtx.strokeStyle = 'rgba(0,0,0,0.08)';
        aCtx.lineWidth = 2;
        aCtx.strokeRect(gx * step + 1, gy * step + 1, step - 2, step - 2);

        // Stud shadow ring
        aCtx.fillStyle = 'rgba(0,0,0,0.22)';
        aCtx.beginPath();
        aCtx.arc(cx + 2, cy + 3, rad + 1.5, 0, Math.PI * 2);
        aCtx.fill();

        // Stud body
        aCtx.fillStyle = `rgb(${clampByte(br + 14 + microVar)},${clampByte(bg + 14 + microVar)},${clampByte(bb + 14 + microVar)})`;
        aCtx.beginPath();
        aCtx.arc(cx, cy, rad, 0, Math.PI * 2);
        aCtx.fill();

        // Top-left rim sheen
        aCtx.strokeStyle = 'rgba(255,255,255,0.28)';
        aCtx.lineWidth = 2;
        aCtx.beginPath();
        aCtx.arc(cx - 1, cy - 1, rad - 1.5, Math.PI * 0.9, Math.PI * 1.85);
        aCtx.stroke();

        // Bump map raised circular stud
        const bGrad = bCtx.createRadialGradient(cx, cy, rad * 0.2, cx, cy, rad + 3);
        bGrad.addColorStop(0, 'rgb(245,245,245)');
        bGrad.addColorStop(0.78, 'rgb(225,225,225)');
        bGrad.addColorStop(1, 'rgb(110,110,110)');
        bCtx.fillStyle = bGrad;
        bCtx.beginPath();
        bCtx.arc(cx, cy, rad + 3, 0, Math.PI * 2);
        bCtx.fill();

        // Glossy stud top in roughness map (darker = glossier)
        rCtx.fillStyle = 'rgb(74,74,74)';
        rCtx.beginPath();
        rCtx.arc(cx, cy, rad, 0, Math.PI * 2);
        rCtx.fill();
      }
    }
  } else if (kind === 'wetAsphalt') {
    // Granular road asphalt with glossy rain puddles (low roughness patches)
    const block = 4;
    for (let y = 0; y < size; y += block) {
      for (let x = 0; x < size; x += block) {
        const n = hash2d(x, y, 23);
        const delta = Math.round((n - 0.5) * 30);
        aCtx.fillStyle = `rgb(${clampByte(br + delta)},${clampByte(bg + delta)},${clampByte(bb + delta)})`;
        aCtx.fillRect(x, y, block, block);

        const bv = clampByte(115 + (n - 0.5) * 90);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(x, y, block, block);

        const rv = clampByte(185 + (n - 0.5) * 35);
        rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rCtx.fillRect(x, y, block, block);
      }
    }

    // 5 smooth reflective rain puddles
    for (let i = 0; i < 5; i++) {
      const px = hash2d(i, 1, 77) * size;
      const py = hash2d(i, 2, 77) * size;
      const rx = 26 + hash2d(i, 3, 77) * 44;
      const ry = 18 + hash2d(i, 4, 77) * 34;

      const aGrad = aCtx.createRadialGradient(px, py, 4, px, py, Math.max(rx, ry));
      aGrad.addColorStop(0, 'rgba(10,14,22,0.42)');
      aGrad.addColorStop(1, 'rgba(10,14,22,0)');
      aCtx.fillStyle = aGrad;
      aCtx.beginPath();
      aCtx.ellipse(px, py, rx, ry, i * 0.6, 0, Math.PI * 2);
      aCtx.fill();

      // Flat puddle bump
      const bGrad = bCtx.createRadialGradient(px, py, 4, px, py, Math.max(rx, ry));
      bGrad.addColorStop(0, 'rgb(126,126,126)');
      bGrad.addColorStop(1, 'rgba(126,126,126,0)');
      bCtx.fillStyle = bGrad;
      bCtx.beginPath();
      bCtx.ellipse(px, py, rx, ry, i * 0.6, 0, Math.PI * 2);
      bCtx.fill();

      // Mirror-slick roughness patch
      const rGrad = rCtx.createRadialGradient(px, py, 2, px, py, Math.max(rx, ry));
      rGrad.addColorStop(0, 'rgb(22,22,22)');
      rGrad.addColorStop(0.75, 'rgb(52,52,52)');
      rGrad.addColorStop(1, 'rgba(180,180,180,0)');
      rCtx.fillStyle = rGrad;
      rCtx.beginPath();
      rCtx.ellipse(px, py, rx, ry, i * 0.6, 0, Math.PI * 2);
      rCtx.fill();
    }
  } else if (kind === 'brickWall') {
    const rows = 8;
    const cols = 4;
    const rowH = size / rows;
    const colW = size / cols;
    const mortar = 4;

    // Mortar base
    aCtx.fillStyle = 'rgb(208,200,188)';
    aCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = 'rgb(55,55,55)';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = 'rgb(235,235,235)';
    rCtx.fillRect(0, 0, size, size);

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * colW + offset;
        const y = r * rowH;
        const tint = (hash2d(c + 5, r, 41) - 0.5) * 34;

        aCtx.fillStyle = `rgb(${clampByte(br + tint)},${clampByte(bg + tint * 0.7)},${clampByte(bb + tint * 0.6)})`;
        aCtx.fillRect(x + mortar * 0.5, y + mortar * 0.5, colW - mortar, rowH - mortar);

        // Subtle highlight edge on top of brick
        aCtx.fillStyle = 'rgba(255,255,255,0.12)';
        aCtx.fillRect(x + mortar * 0.5, y + mortar * 0.5, colW - mortar, 3);

        const bv = clampByte(195 + (hash2d(c + 5, r, 43) - 0.5) * 30);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(x + mortar * 0.5, y + mortar * 0.5, colW - mortar, rowH - mortar);

        const rv = clampByte(178 + (hash2d(c + 5, r, 47) - 0.5) * 30);
        rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rCtx.fillRect(x + mortar * 0.5, y + mortar * 0.5, colW - mortar, rowH - mortar);
      }
    }
  } else if (kind === 'woodPlanks') {
    const planks = 6;
    const plankH = size / planks;
    rCtx.fillStyle = 'rgb(165,165,165)';
    rCtx.fillRect(0, 0, size, size);

    for (let p = 0; p < planks; p++) {
      const y0 = p * plankH;
      const shade = (hash2d(p, 3, 61) - 0.5) * 26;
      aCtx.fillStyle = `rgb(${clampByte(br + shade)},${clampByte(bg + shade * 0.8)},${clampByte(bb + shade * 0.6)})`;
      aCtx.fillRect(0, y0, size, plankH);

      // Wood grain streaks
      for (let g = 0; g < 18; g++) {
        const gy = y0 + hash2d(p, g, 67) * plankH;
        const alpha = 0.06 + hash2d(g, p, 71) * 0.12;
        aCtx.strokeStyle = g % 2 === 0 ? `rgba(38,18,6,${alpha})` : `rgba(255,228,184,${alpha * 0.7})`;
        aCtx.lineWidth = 1 + hash2d(p, g, 73) * 2;
        aCtx.beginPath();
        aCtx.moveTo(0, gy);
        aCtx.bezierCurveTo(
          size * 0.33,
          gy + (hash2d(p, g, 79) - 0.5) * 6,
          size * 0.66,
          gy - (hash2d(p, g, 83) - 0.5) * 6,
          size,
          gy,
        );
        aCtx.stroke();

        bCtx.strokeStyle = 'rgba(170,170,170,0.45)';
        bCtx.lineWidth = 1.5;
        bCtx.beginPath();
        bCtx.moveTo(0, gy);
        bCtx.lineTo(size, gy);
        bCtx.stroke();
      }

      // Plank seam
      aCtx.fillStyle = 'rgba(20,10,4,0.55)';
      aCtx.fillRect(0, y0, size, 2.5);
      bCtx.fillStyle = 'rgb(42,42,42)';
      bCtx.fillRect(0, y0, size, 3);
      rCtx.fillStyle = 'rgb(235,235,235)';
      rCtx.fillRect(0, y0, size, 3);
    }
  } else {
    // polishedMarble
    aCtx.fillStyle = `rgb(${br},${bg},${bb})`;
    aCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = 'rgb(52,52,52)';
    rCtx.fillRect(0, 0, size, size);

    // Subtle cloudy veins
    for (let v = 0; v < 9; v++) {
      const startX = hash2d(v, 1, 91) * size;
      const startY = hash2d(v, 2, 91) * size;
      aCtx.strokeStyle = `rgba(110,124,148,${0.14 + hash2d(v, 3, 91) * 0.18})`;
      aCtx.lineWidth = 1.2 + hash2d(v, 4, 91) * 2.6;
      aCtx.beginPath();
      aCtx.moveTo(startX, startY);
      aCtx.bezierCurveTo(
        (startX + 75) % size,
        (startY + 42) % size,
        (startX + 145) % size,
        (startY - 25 + size) % size,
        (startX + 210) % size,
        (startY + 80) % size,
      );
      aCtx.stroke();

      rCtx.strokeStyle = 'rgba(128,128,128,0.45)';
      rCtx.lineWidth = 2;
      rCtx.beginPath();
      rCtx.moveTo(startX, startY);
      rCtx.lineTo((startX + 180) % size, (startY + 70) % size);
      rCtx.stroke();
    }

    // Tile grid seams
    aCtx.strokeStyle = 'rgba(130,142,162,0.35)';
    aCtx.lineWidth = 2;
    aCtx.strokeRect(1, 1, size - 2, size - 2);
    aCtx.beginPath();
    aCtx.moveTo(size / 2, 0);
    aCtx.lineTo(size / 2, size);
    aCtx.moveTo(0, size / 2);
    aCtx.lineTo(size, size / 2);
    aCtx.stroke();

    bCtx.strokeStyle = 'rgb(92,92,92)';
    bCtx.lineWidth = 2;
    bCtx.strokeRect(1, 1, size - 2, size - 2);
  }

  const defaults = DEFAULT_MATERIAL_PROPS[kind];
  return {
    map: configureTexture(albedoCanvas, repeatX, repeatY, true),
    bumpMap: configureTexture(bumpCanvas, repeatX, repeatY, false),
    roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false),
    bumpScale: defaults.bumpScale,
    roughness: defaults.roughness,
    metalness: defaults.metalness,
  };
}

/**
 * Deterministic cached PBR texture pack (albedo + bump + roughness) for Roblox surfaces.
 * Attach via `<meshStandardMaterial {...pbr} />`.
 */
export function useRobloxPBRSurface(
  kind: RobloxPBRSurfaceKind,
  baseColor?: string,
  repeatX = 2,
  repeatY = 2,
): RobloxPBRSurfaceResult {
  const color = baseColor ?? DEFAULT_BASE_COLORS[kind];
  return useMemo(() => {
    const key = `${kind}|${color}|${repeatX}|${repeatY}`;
    const existing = surfaceCache.get(key);
    if (existing) return existing;
    const created = generateSurfaceBundle(kind, color, repeatX, repeatY);
    surfaceCache.set(key, created);
    return created;
  }, [kind, color, repeatX, repeatY]);
}
