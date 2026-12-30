import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';

function detHash(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

const shoeTexCache = new Map<string, THREE.CanvasTexture>();
function getCachedTex(
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const ex = shoeTexCache.get(key);
  if (ex) return ex;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeatX > 1 || repeatY > 1) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
  }
  t.anisotropy = 8;
  t.needsUpdate = true;
  shoeTexCache.set(key, t);
  return t;
}

/** Smooth rich warm brown leather texture with subtle grain + clean white stitch lines (ZERO blotchy spots!) */
export function getBootLeatherTex(rx = 4, ry = 3): THREE.CanvasTexture {
  return getCachedTex(
    `boot_leather_v2_${rx}_${ry}`,
    512,
    512,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#8d5b32');
      g.addColorStop(0.5, '#7c4e29');
      g.addColorStop(1, '#683f1f');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Very subtle fine leather grain
      for (let i = 0; i < 2400; i++) {
        const x = detHash(i * 2.7) * w;
        const y = detHash(i * 6.3) * h;
        ctx.fillStyle = detHash(i * 11.9) > 0.5 ? 'rgba(255,228,196,0.035)' : 'rgba(28,14,4,0.045)';
        ctx.fillRect(x, y, 2.5, 2.5);
      }
      // Clean white stitched horizontal seam bands (exact match to DgztbyqNZlA!)
      ctx.strokeStyle = 'rgba(248, 240, 224, 0.78)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(0, h * 0.34);
      ctx.lineTo(w, h * 0.34);
      ctx.moveTo(0, h * 0.74);
      ctx.lineTo(w, h * 0.74);
      ctx.stroke();
    },
    rx,
    ry,
  );
}

/** Detailed miniature house facade texture for the 420+ instanced canyon houses (windows + door + timber trim!) */
export function getMiniHouseWallTex(): THREE.CanvasTexture {
  return getCachedTex('mini_house_wall_v2', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(0, 0, w, h);
    // Subtle corner wood beams
    ctx.fillStyle = '#78472a';
    ctx.fillRect(0, 0, 14, h);
    ctx.fillRect(w - 14, 0, 14, h);
    ctx.fillRect(0, 0, w, 12);
    // Two crisp sunlit windows with frames
    for (const wx of [38, 142]) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(wx - 6, 44, 76, 76);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(wx, 50, 64, 64);
      ctx.fillStyle = '#78472a';
      ctx.fillRect(wx + 29, 50, 6, 64);
      ctx.fillRect(wx, 79, 64, 6);
    }
    // Small front door
    ctx.fillStyle = '#925624';
    ctx.fillRect(96, 152, 64, 104);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(146, 206, 5, 0, Math.PI * 2);
    ctx.fill();
  });
}

/** Tan grid-tiled floor texture for the Empty Second Shoe interior (exact match to f_8.jpg!) */
export function getTanSoleTileTex(rx = 8, ry = 8): THREE.CanvasTexture {
  return getCachedTex(
    `tan_sole_tile_${rx}_${ry}`,
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#d9bf9c';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#b0916b';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
    },
    rx,
    ry,
  );
}

/** White marble floor with gleaming golden grout grid lines (exact match to Rich Rim in f_3.jpg!) */
export function getGoldMarbleFloorTex(rx = 7, ry = 7): THREE.CanvasTexture {
  return getCachedTex(
    `gold_marble_${rx}_${ry}`,
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
    },
    rx,
    ry,
  );
}

/** Alternating red & white diagonal hazard stripe pole texture (exact match to f_7.jpg!) */
export function getRedWhiteStripeTex(ry = 6): THREE.CanvasTexture {
  return getCachedTex(
    `rw_stripe_${ry}`,
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 0, w, h * 0.5);
    },
    1,
    ry,
  );
}

/** Yellow triangle exclamation sign texture (exact match to f_7.jpg!) */
export function getExclamationSignTex(): THREE.CanvasTexture {
  return getCachedTex('exclam_tri_sign', 256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 14;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(w / 2, 18);
    ctx.lineTo(w - 18, h - 20);
    ctx.lineTo(18, h - 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.font = '900 135px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', w / 2, h * 0.64);
  });
}

/** Cream & terracotta brick plaza texture */
export function getPlazaBrickTex(rx = 8, ry = 8): THREE.CanvasTexture {
  return getCachedTex(
    `shoe_plaza_brick_${rx}_${ry}`,
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const cols = 4;
      const rh = h / rows;
      const cw = w / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + off + 3;
          const y = r * rh + 3;
          const shade = (detHash(r * 23 + c * 17) - 0.5) * 14;
          const R = Math.min(255, Math.max(0, 238 + shade));
          const G = Math.min(255, Math.max(0, 224 + shade));
          const B = Math.min(255, Math.max(0, 198 + shade));
          ctx.fillStyle = `rgb(${R},${G},${B})`;
          ctx.fillRect(x, y, cw - 6, rh - 6);
        }
      }
    },
    rx,
    ry,
  );
}

/** Warning sign texture: "AYAKKABIDAN ASLA ÇIKMA." */
export function getForbiddenSignTex(): THREE.CanvasTexture {
  return getCachedTex('forbidden_sign_tr', 1024, 600, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, w, 54);
    ctx.fillRect(0, h - 54, w, 54);
    ctx.fillStyle = '#ffffff';
    for (let x = -60; x < w + 60; x += 72) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 34, 0);
      ctx.lineTo(x + 12, 54);
      ctx.lineTo(x - 22, 54);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, h - 54);
      ctx.lineTo(x + 34, h - 54);
      ctx.lineTo(x + 12, h);
      ctx.lineTo(x - 22, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, w - 14, h - 14);
    const cx = w / 2;
    const cy = 175;
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(cx, cy - 38, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 10, cy - 22, 20, 40);
    ctx.fillRect(cx - 18, cy + 16, 12, 34);
    ctx.fillRect(cx + 6, cy + 16, 12, 34);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(cx - 56, cy - 56);
    ctx.lineTo(cx + 56, cy + 56);
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 84px "Arial Black", "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('AYAKKABIDAN', cx, 355);
    ctx.fillText('ASLA ÇIKMA.', cx, 458);
  });
}

/** Braided white woven shoelace cord texture */
export function getShoelaceTex(rx = 2, ry = 8): THREE.CanvasTexture {
  return getCachedTex(
    `shoelace_woven_${rx}_${ry}`,
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#f8f7f2';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(180, 175, 162, 0.55)';
      ctx.lineWidth = 6;
      for (let i = -h; i < w + h; i += 24) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(w, i + w * 0.55);
        ctx.moveTo(w, i);
        ctx.lineTo(0, i + w * 0.55);
        ctx.stroke();
      }
    },
    rx,
    ry,
  );
}

/** Crisp shingled roof tile texture tinted by roofColor */
export function getRoofTileTex(color = '#2563eb'): THREE.CanvasTexture {
  return getCachedTex(
    `roof_tile_${color}`,
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const cols = 6;
      const rh = h / rows;
      const cw = w / cols;
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 3;
      for (let r = 0; r < rows; r++) {
        const y = r * rh;
        const off = (r % 2) * (cw * 0.5);
        ctx.fillStyle = r % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
        ctx.fillRect(0, y, w, rh);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + off;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + rh);
          ctx.stroke();
        }
      }
    },
    2,
    1,
  );
}

/** Vibrant Pixar-daylight vertical gradient sky dome texture */
export function getSkyGradientTex(): THREE.CanvasTexture {
  return getCachedTex('sky_dome_grad_v4', 512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, '#1d4ed8');
    g.addColorStop(0.28, '#3b82f6');
    g.addColorStop(0.48, '#7dd3fc');
    g.addColorStop(0.56, '#e0f2fe');
    g.addColorStop(0.65, '#bae6fd');
    g.addColorStop(1.0, '#86efac');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Striped resort umbrella texture */
export function getUmbrellaStripeTex(color = '#facc15'): THREE.CanvasTexture {
  return getCachedTex(`umb_stripe_${color}`, 256, 128, (ctx, w, h) => {
    const bands = 8;
    const bw = w / bands;
    for (let i = 0; i < bands; i++) {
      ctx.fillStyle = i % 2 === 0 ? color : '#ffffff';
      ctx.fillRect(i * bw, 0, bw + 1, h);
    }
  });
}

/** High-detail vintage sepia photo texture showing 6 ancestors + TWO giant laced boots flanking the snow-capped purple peak */
export function getTwoShoesSepiaPhotoTex(): THREE.CanvasTexture {
  return getCachedTex('sepia_two_shoes_photo_v4', 1024, 640, (ctx, w, h) => {
    // Rich warm vintage parchment sky gradient
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f5e1b5');
    g.addColorStop(0.55, '#e2be7d');
    g.addColorStop(0.72, '#c89b56');
    g.addColorStop(1, '#a97b3b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Soft vintage hill silhouettes
    ctx.fillStyle = '#b48b4e';
    ctx.beginPath();
    ctx.moveTo(0, 420);
    ctx.quadraticCurveTo(260, 290, 520, 410);
    ctx.quadraticCurveTo(780, 290, w, 405);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Central snow-capped mountain peak
    ctx.fillStyle = '#7e5f36';
    ctx.beginPath();
    ctx.moveTo(310, 415);
    ctx.lineTo(512, 92);
    ctx.lineTo(714, 415);
    ctx.closePath();
    ctx.fill();
    // Snow cap
    ctx.fillStyle = '#f8ecd0';
    ctx.beginPath();
    ctx.moveTo(512, 92);
    ctx.lineTo(465, 168);
    ctx.lineTo(492, 155);
    ctx.lineTo(512, 178);
    ctx.lineTo(536, 154);
    ctx.lineTo(560, 170);
    ctx.closePath();
    ctx.fill();

    // TWO clearly drawn giant laced boots flanking the mountain!
    const drawBoot = (cx: number, flip: number) => {
      ctx.save();
      ctx.translate(cx, 370);
      ctx.scale(flip, 1);
      // Sole
      ctx.fillStyle = '#3f2814';
      ctx.beginPath();
      ctx.roundRect(-92, 8, 224, 24, 10);
      ctx.fill();
      // Shaft
      ctx.fillStyle = '#6d4521';
      ctx.beginPath();
      ctx.roundRect(-78, -195, 126, 210, 14);
      ctx.fill();
      // Toe box
      ctx.beginPath();
      ctx.ellipse(54, -28, 78, 52, 0, Math.PI, 0, false);
      ctx.lineTo(132, 12);
      ctx.lineTo(-24, 12);
      ctx.closePath();
      ctx.fill();
      // Collar rim
      ctx.fillStyle = '#8b5a2f';
      ctx.beginPath();
      ctx.roundRect(-84, -206, 138, 24, 10);
      ctx.fill();
      // Laces & bow
      ctx.strokeStyle = '#f8e9c6';
      ctx.lineWidth = 7;
      for (const ly of [-140, -110, -80]) {
        ctx.beginPath();
        ctx.moveTo(-4, ly);
        ctx.lineTo(44, ly + 10);
        ctx.moveTo(44, ly);
        ctx.lineTo(-4, ly + 10);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(10, -162, 14, 0, Math.PI * 2);
      ctx.arc(36, -162, 14, 0, Math.PI * 2);
      ctx.stroke();
      // Tiny stitch dots
      ctx.fillStyle = 'rgba(248,233,198,0.65)';
      for (let sx = -68; sx <= 28; sx += 16) {
        ctx.fillRect(sx, -18, 7, 3);
      }
      ctx.restore();
    };
    drawBoot(195, 1);
    drawBoot(829, -1);

    // 6 Cute rounded ancestors standing proudly in front
    const xs = [265, 365, 465, 560, 660, 758];
    xs.forEach((ax, i) => {
      const topY = 398 + (i % 2) * 10;
      ctx.fillStyle = i % 2 === 0 ? '#402914' : '#58381d';
      ctx.beginPath();
      ctx.roundRect(ax - 24, topY + 62, 48, 118, 10);
      ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? '#ebd09a' : '#cfa062';
      ctx.beginPath();
      ctx.roundRect(ax - 22, topY + 8, 44, 52, 12);
      ctx.fill();
      // Hair / grandma bun
      ctx.fillStyle = i === 3 ? '#f3e7ce' : '#3a2410';
      if (i === 3) {
        ctx.beginPath();
        ctx.arc(ax, topY - 4, 16, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.roundRect(ax - 24, topY, 48, 20, 8);
      ctx.fill();
      // Eyes & gentle smile
      ctx.fillStyle = '#24170a';
      ctx.beginPath();
      ctx.arc(ax - 8, topY + 32, 3.8, 0, Math.PI * 2);
      ctx.arc(ax + 8, topY + 32, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3a2410';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(ax, topY + 42, 8, 0.2, Math.PI - 0.2);
      ctx.stroke();
    });

    // Subtle vintage sepia vignette
    const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.62);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(72,42,14,0.34)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);

    // Polaroid cream border
    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 30;
    ctx.strokeRect(15, 15, w - 30, h - 30);
    ctx.strokeStyle = '#b48b4e';
    ctx.lineWidth = 3;
    ctx.strokeRect(30, 30, w - 60, h - 60);
  });
}

export function getCheckeredTex(c1 = '#ef4444', c2 = '#ffffff', rx = 4, ry = 4): THREE.CanvasTexture {
  return getCachedTex(
    `check_${c1}_${c2}_${rx}_${ry}`,
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = c2;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = c1;
      ctx.fillRect(0, 0, w / 2, h / 2);
      ctx.fillRect(w / 2, h / 2, w / 2, h / 2);
    },
    rx,
    ry,
  );
}

export function getStripedWallpaperTex(c1: string, c2: string, rx = 5, ry = 1): THREE.CanvasTexture {
  return getCachedTex(
    `stripe_${c1}_${c2}_${rx}_${ry}`,
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = c1;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = c2;
      ctx.fillRect(0, 0, w * 0.5, h);
    },
    rx,
    ry,
  );
}

export function getRainbowRugTex(): THREE.CanvasTexture {
  return getCachedTex('rainbow_spiral_rug', 512, 512, (ctx, w, h) => {
    const colors = ['#ec4899', '#a855f7', '#3b82f6', '#22c55e', '#facc15', '#f97316', '#ffffff'];
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, (w / 2) * (1 - i / 16), 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/**
 * HANDCRAFTED DETAILED STORYBOOK HOUSE (Replaces ugly plain boxes & cones!):
 * Features real gabled pitched roof with overhanging eaves, timber corner beams, framed multi-pane
 * glowing windows with shutters & flower boxes, paneled door + welcome mat, chimney, and optional
 * fully-supported 2nd-floor wooden balcony with posts & spindles!
 */
export const DetailedStorybookHouse3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  width?: number;
  height?: number;
  depth?: number;
  wallColor?: string;
  roofColor?: string;
  accentColor?: string;
  withBalcony?: boolean;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width = 7.4,
  height = 6.8,
  depth = 5.6,
  wallColor = '#faf4e6',
  roofColor = '#2563eb',
  accentColor = '#1d4ed8',
  withBalcony = false,
}) => {
  const gableH = 2.6;
  const gableGeom = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-width * 0.5, 0);
    sh.lineTo(width * 0.5, 0);
    sh.lineTo(0, gableH);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, {depth, bevelEnabled: false});
    g.translate(0, 0, -depth * 0.5);
    g.computeVertexNormals();
    return g;
  }, [width, depth]);

  const slopeLen = Math.sqrt((width * 0.5 + 0.6) ** 2 + gableH ** 2);
  const slopeAng = Math.atan2(gableH, width * 0.5);
  const fz = depth * 0.5;
  const roofTex = useMemo(() => getRoofTileTex(roofColor), [roofColor]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Stone Base Plinth */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.3, 0.5, depth + 0.3]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
      </mesh>
      {/* Main Stucco Body */}
      <mesh position={[0, height / 2 + 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={wallColor} roughness={0.82} />
      </mesh>
      {/* Timber Corner Posts & Floor Belt Trim */}
      {[-width / 2, width / 2].map((cx, i) => (
        <mesh key={i} position={[cx, height / 2 + 0.2, fz + 0.02]}>
          <boxGeometry args={[0.32, height + 0.1, 0.32]} />
          <meshStandardMaterial color="#78472a" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 3.6, fz + 0.06]}>
        <boxGeometry args={[width + 0.2, 0.22, 0.18]} />
        <meshStandardMaterial color="#78472a" roughness={0.85} />
      </mesh>

      {/* Pitched Gable Wall & Crisp Overhanging Roof Slopes */}
      <mesh position={[0, height + 0.2, 0]} geometry={gableGeom} castShadow>
        <meshStandardMaterial color={wallColor} roughness={0.82} />
      </mesh>
      <mesh
        position={[-width * 0.25 - 0.12, height + 0.2 + gableH * 0.52, 0]}
        rotation={[0, 0, slopeAng]}
        castShadow
      >
        <boxGeometry args={[slopeLen, 0.28, depth + 0.9]} />
        <meshStandardMaterial map={roofTex} roughness={0.62} />
      </mesh>
      <mesh
        position={[width * 0.25 + 0.12, height + 0.2 + gableH * 0.52, 0]}
        rotation={[0, 0, -slopeAng]}
        castShadow
      >
        <boxGeometry args={[slopeLen, 0.28, depth + 0.9]} />
        <meshStandardMaterial map={roofTex} roughness={0.62} />
      </mesh>
      {/* Chimney */}
      <mesh position={[width * 0.28, height + 2.2, -depth * 0.15]} castShadow>
        <boxGeometry args={[0.95, 2.2, 0.95]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
      </mesh>

      {/* Ground-Floor Framed Door + Handle + Welcome Mat */}
      <group position={[-width * 0.24, 1.75, fz + 0.08]}>
        <mesh>
          <boxGeometry args={[1.65, 3.0, 0.16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.05, 0.05]}>
          <boxGeometry args={[1.38, 2.75, 0.14]} />
          <meshStandardMaterial color={accentColor} roughness={0.68} />
        </mesh>
        <mesh position={[0.45, -0.1, 0.15]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial color="#facc15" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, -1.45, 0.85]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.8, 1.1]} />
          <meshStandardMaterial color={accentColor} roughness={0.9} />
        </mesh>
      </group>

      {/* Ground-Floor Framed Multi-Pane Window + Shutters + Flower Box! */}
      <group position={[width * 0.22, 2.0, fz + 0.08]}>
        <mesh>
          <boxGeometry args={[2.0, 1.85, 0.16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0, 0.09]}>
          <planeGeometry args={[1.68, 1.54]} />
          <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.32} roughness={0.2} />
        </mesh>
        {/* Crossbars */}
        <mesh position={[0, 0, 0.11]}>
          <boxGeometry args={[0.08, 1.58, 0.04]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 0, 0.11]}>
          <boxGeometry args={[1.72, 0.08, 0.04]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {/* Colored Side Shutters */}
        {[-1.22, 1.22].map((sx, i) => (
          <mesh key={i} position={[sx, 0, 0.04]}>
            <boxGeometry args={[0.44, 1.85, 0.1]} />
            <meshStandardMaterial color={accentColor} roughness={0.72} />
          </mesh>
        ))}
        {/* Flower Box */}
        <mesh position={[0, -1.06, 0.24]} castShadow>
          <boxGeometry args={[1.9, 0.34, 0.42]} />
          <meshStandardMaterial color="#92400e" roughness={0.85} />
        </mesh>
        {[-0.55, 0, 0.55].map((fx, i) => (
          <mesh key={i} position={[fx, -0.82, 0.26]}>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshStandardMaterial color={['#ef4444', '#facc15', '#ec4899'][i]} />
          </mesh>
        ))}
      </group>

      {/* Upper-Floor Windows / Balcony Doorway */}
      {withBalcony ? (
        <group position={[0, 3.65, fz]}>
          {/* Balcony Door behind Emir */}
          <mesh position={[0, 1.45, 0.08]}>
            <boxGeometry args={[1.65, 2.7, 0.14]} />
            <meshStandardMaterial color="#78472a" roughness={0.75} />
          </mesh>
          <mesh position={[0, 1.65, 0.16]}>
            <planeGeometry args={[1.2, 1.5]} />
            <meshStandardMaterial color="#bae6fd" emissive="#fef08a" emissiveIntensity={0.25} />
          </mesh>
          {/* Side Shutters Flanking Balcony */}
          {[-2.45, 2.45].map((wx, i) => (
            <group key={i} position={[wx, 1.65, 0.08]}>
              <mesh>
                <boxGeometry args={[1.25, 1.5, 0.14]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
              <mesh position={[0, 0, 0.09]}>
                <planeGeometry args={[0.98, 1.22]} />
                <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.3} />
              </mesh>
              <mesh position={[i === 0 ? -0.8 : 0.8, 0, 0.04]}>
                <boxGeometry args={[0.36, 1.5, 0.08]} />
                <meshStandardMaterial color={accentColor} />
              </mesh>
            </group>
          ))}
          {/* Solid Wooden Balcony Deck + Diagonal Support Corbels */}
          <mesh position={[0, 0, 1.0]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 0.28, 2.0]} />
            <meshStandardMaterial color="#a16236" roughness={0.85} />
          </mesh>
          {[-1.8, 1.8].map((bx, i) => (
            <mesh key={i} position={[bx, -0.7, 0.85]} rotation={[0.6, 0, 0]}>
              <boxGeometry args={[0.24, 1.5, 0.24]} />
              <meshStandardMaterial color="#78472a" />
            </mesh>
          ))}
          {/* Proper Top Rail + 7 Vertical Balusters + Side Rails (ZERO floating bar!) */}
          <mesh position={[0, 1.05, 1.92]} castShadow>
            <boxGeometry args={[4.5, 0.16, 0.16]} />
            <meshStandardMaterial color="#78472a" roughness={0.85} />
          </mesh>
          {[-2.1, 2.1].map((rx, i) => (
            <mesh key={i} position={[rx, 1.05, 0.96]}>
              <boxGeometry args={[0.16, 0.16, 2.0]} />
              <meshStandardMaterial color="#78472a" />
            </mesh>
          ))}
          {[-2.1, -1.4, -0.7, 0, 0.7, 1.4, 2.1].map((px, i) => (
            <mesh key={i} position={[px, 0.54, 1.92]}>
              <boxGeometry args={[0.13, 1.02, 0.13]} />
              <meshStandardMaterial color="#8b5228" />
            </mesh>
          ))}
        </group>
      ) : (
        /* Standard Upper Floor Dual Framed Windows */
        [-width * 0.24, width * 0.24].map((wx, i) => (
          <group key={i} position={[wx, 5.1, fz + 0.08]}>
            <mesh>
              <boxGeometry args={[1.55, 1.55, 0.14]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0, 0.09]}>
              <planeGeometry args={[1.28, 1.28]} />
              <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.28} />
            </mesh>
          </group>
        ))
      )}
    </group>
  );
};

/**
 * Rich People's Luxury White & Gold Mansion with Classical Columns, Palm Trees & Striped Resort Umbrellas (f_3.jpg 1:1!)
 */
export const RichRimMansion3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, -7.5],
}) => {
  const yellowUmbTex = useMemo(() => getUmbrellaStripeTex('#facc15'), []);
  const blueUmbTex = useMemo(() => getUmbrellaStripeTex('#2563eb'), []);
  return (
    <group position={position}>
      {/* Main White Villa Body + Timber/Gold Frame Trim */}
      <mesh position={[0, 4.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[14.5, 8.8, 7.2]} />
        <meshStandardMaterial color="#ffffff" roughness={0.46} />
      </mesh>
      {/* Golden Lower Base Band */}
      <mesh position={[0, 0.45, 0.05]}>
        <boxGeometry args={[15.0, 0.9, 7.6]} />
        <meshStandardMaterial color="#facc15" metalness={0.55} roughness={0.28} />
      </mesh>
      {/* Classical Front Columns */}
      {[-6.2, -2.8, 2.8, 6.2].map((cx, i) => (
        <mesh key={i} position={[cx, 4.4, 3.8]} castShadow>
          <cylinderGeometry args={[0.38, 0.44, 8.8, 14]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
      ))}
      {/* Framed Luxury Windows + Grand Double Entryway */}
      {[-4.5, 0, 4.5].map((wx, i) => (
        <group key={i} position={[wx, 6.0, 3.66]}>
          <mesh>
            <boxGeometry args={[2.3, 2.4, 0.16]} />
            <meshStandardMaterial color="#eab308" metalness={0.68} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0, 0.1]}>
            <planeGeometry args={[1.95, 2.05]} />
            <meshStandardMaterial color="#7dd3fc" emissive="#fef08a" emissiveIntensity={0.2} roughness={0.12} metalness={0.45} />
          </mesh>
        </group>
      ))}
      {/* Golden Pitched Roof & Chimney */}
      <mesh position={[0, 9.6, 0]} castShadow>
        <boxGeometry args={[15.4, 1.6, 8.0]} />
        <meshStandardMaterial color="#eab308" metalness={0.62} roughness={0.24} />
      </mesh>
      <mesh position={[0, 11.4, -0.5]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[9.8, 3.2, 4]} />
        <meshStandardMaterial color="#facc15" metalness={0.5} roughness={0.28} />
      </mesh>
      <mesh position={[2.2, 12.2, -1.0]} castShadow>
        <boxGeometry args={[1.2, 2.8, 1.2]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      {/* Curved Lush Palm Trees Framing Left & Right! */}
      {[-7.4, 7.4].map((px, side) => (
        <group key={side} position={[px, 0, 5.2]}>
          <mesh position={[0, 3.6, 0]} rotation={[0, 0, side === 0 ? 0.14 : -0.14]} castShadow>
            <cylinderGeometry args={[0.24, 0.42, 7.4, 10]} />
            <meshStandardMaterial color="#92400e" roughness={0.88} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((fi) => {
            const ang = (fi / 6) * Math.PI * 2;
            return (
              <mesh
                key={fi}
                position={[Math.cos(ang) * 1.45, 7.2, Math.sin(ang) * 1.45]}
                rotation={[Math.sin(ang) * 0.52, -ang, -Math.cos(ang) * 0.52]}
              >
                <boxGeometry args={[2.9, 0.16, 0.78]} />
                <meshStandardMaterial color={fi % 2 === 0 ? '#22c55e' : '#16a34a'} roughness={0.65} />
              </mesh>
            );
          })}
        </group>
      ))}
      {/* Real Striped Resort Umbrellas (Yellow/White & Blue/White!) */}
      {[-5.2, 5.2].map((ux, i) => (
        <group key={i} position={[ux, 0, 6.2]}>
          <mesh position={[0, 2.4, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 4.8, 8]} />
            <meshStandardMaterial color="#eab308" metalness={0.78} roughness={0.2} />
          </mesh>
          <mesh position={[0, 4.7, 0]}>
            <coneGeometry args={[2.8, 0.95, 16]} />
            <meshStandardMaterial map={i === 0 ? yellowUmbTex : blueUmbTex} roughness={0.55} />
          </mesh>
        </group>
      ))}
      {/* Sparkling Turquoise Mini Pool Deck Beside Mansion */}
      <group position={[0, 0.08, 4.9]}>
        <mesh position={[-5.2, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.4, 2.2]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.25} roughness={0.12} metalness={0.35} />
        </mesh>
        <mesh position={[5.2, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.4, 2.2]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.25} roughness={0.12} metalness={0.35} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Bright Storybook Roblox Sunlight + Sky + Clouds + Emerald Hills + Purple Wizard Peak
 * Fixed warm-sand hemisphere bounce so character skin tones NEVER look greenish inside shaded boots!
 */
export const ShoeValleyBackdrop3D: React.FC<{showPurplePeak?: boolean; showRiver?: boolean}> = ({
  showPurplePeak = true,
  showRiver = true,
}) => {
  const skyGradTex = useMemo(() => getSkyGradientTex(), []);
  const treeRef = useRef<THREE.InstancedMesh>(null);
  const treeTopRef = useRef<THREE.InstancedMesh>(null);
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const treeCount = 190;

  useLayoutEffect(() => {
    if (!treeRef.current || !treeTopRef.current || !trunkRef.current) return;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const topCol = new THREE.Color();
    const palette = ['#22c55e', '#16a34a', '#15803d', '#4ade80', '#ec4899', '#f472b6'];
    for (let i = 0; i < treeCount; i++) {
      const ang = detHash(i * 1.9 + 5) * Math.PI * 2;
      const rad = 34 + detHash(i * 3.7 + 11) * 76;
      const x = Math.cos(ang) * rad;
      const z = Math.sin(ang) * rad;
      const s = 0.9 + detHash(i * 5.3) * 1.75;
      const hillY = Math.max(0, (rad - 54) * 0.24);

      dummy.position.set(x, hillY + 1.2 * s, z);
      dummy.scale.set(s, s, s);
      dummy.rotation.set(0, ang, 0);
      dummy.updateMatrix();
      trunkRef.current.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, hillY + 2.9 * s, z);
      dummy.scale.set(s * 1.28, s * 1.05, s * 1.28);
      dummy.updateMatrix();
      treeRef.current.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x + 0.35 * s, hillY + 4.15 * s, z - 0.25 * s);
      dummy.scale.set(s * 0.88, s * 0.85, s * 0.88);
      dummy.updateMatrix();
      treeTopRef.current.setMatrixAt(i, dummy.matrix);

      const isPink = detHash(i * 13.7) > 0.82;
      const base = isPink ? palette[4 + (i % 2)] : palette[i % 4];
      col.set(base);
      topCol.set(base).offsetHSL(0, 0.04, 0.1);
      treeRef.current.setColorAt(i, col);
      treeTopRef.current.setColorAt(i, topCol);
    }
    trunkRef.current.instanceMatrix.needsUpdate = true;
    treeRef.current.instanceMatrix.needsUpdate = true;
    treeTopRef.current.instanceMatrix.needsUpdate = true;
    if (treeRef.current.instanceColor) treeRef.current.instanceColor.needsUpdate = true;
    if (treeTopRef.current.instanceColor) treeTopRef.current.instanceColor.needsUpdate = true;
  }, []);

  return (
    <group>
      {/* Vibrant Gradient Sky Dome + Glowing Sun Disc */}
      <mesh>
        <sphereGeometry args={[240, 32, 24]} />
        <meshBasicMaterial map={skyGradTex} side={THREE.BackSide} />
      </mesh>
      <fog attach="fog" args={['#cfeaff', 120, 260]} />
      <group position={[72, 92, -135]}>
        <mesh>
          <sphereGeometry args={[12, 20, 20]} />
          <meshBasicMaterial color="#fffbeb" />
        </mesh>
        <mesh>
          <sphereGeometry args={[20, 20, 20]} />
          <meshBasicMaterial color="#fef08a" transparent opacity={0.28} depthWrite={false} />
        </mesh>
      </group>

      {/* Rich 3-Point Warm Pixar Daylight + Cool Sky Rim */}
      <ambientLight intensity={0.66} color="#fffcf5" />
      <hemisphereLight args={['#a5d8ff', '#ebd6b6', 0.65]} />
      <directionalLight
        position={[38, 68, 36]}
        intensity={1.75}
        color="#fff8e1"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-55}
        shadow-camera-right={55}
        shadow-camera-top={55}
        shadow-camera-bottom={-55}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-42, 32, -36]} intensity={0.45} color="#93c5fd" />

      {/* Puffy Soft Multi-Sphere Clouds (ZERO boxy rectangles!) */}
      {[
        [-42, 48, -88, 1.35],
        [8, 54, -98, 1.6],
        [52, 44, -82, 1.25],
        [-68, 42, -38, 1.15],
        [68, 50, -34, 1.3],
      ].map(([cx, cy, cz, cs], i) => (
        <group key={i} position={[cx, cy, cz]} scale={cs}>
          <mesh position={[-4.2, -0.4, 0]} scale={[1.2, 0.78, 0.85]}>
            <sphereGeometry args={[3.2, 14, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.96} />
          </mesh>
          <mesh position={[0, 1.2, 0.2]} scale={[1.35, 0.92, 0.95]}>
            <sphereGeometry args={[3.9, 14, 12]} />
            <meshStandardMaterial color="#ffffff" roughness={0.96} />
          </mesh>
          <mesh position={[4.1, -0.2, -0.2]} scale={[1.15, 0.76, 0.85]}>
            <sphereGeometry args={[3.1, 14, 12]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.96} />
          </mesh>
          <mesh position={[1.8, 0.4, 1.2]} scale={[1.0, 0.7, 0.8]}>
            <sphereGeometry args={[2.6, 12, 10]} />
            <meshStandardMaterial color="#ffffff" roughness={0.96} />
          </mesh>
        </group>
      ))}

      {/* Lush Emerald Green Valley Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[340, 340]} />
        <meshStandardMaterial color="#38c148" roughness={0.88} />
      </mesh>

      {showRiver && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 12]}>
          <ringGeometry args={[36, 40.5, 48, 1, 0, Math.PI * 1.1]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={0.18} roughness={0.18} metalness={0.25} />
        </mesh>
      )}

      {/* Surrounding Layered Emerald Mountains */}
      {[
        [-72, 0, -82, 46, 38, '#2cb140'],
        [-12, 0, -104, 56, 44, '#36c246'],
        [56, 0, -88, 48, 40, '#2bb03d'],
        [-88, 0, -18, 42, 32, '#34bd44'],
        [90, 0, -14, 44, 34, '#34bd44'],
      ].map(([mx, my, mz, mr, mh, mc], idx) => (
        <mesh key={idx} position={[mx as number, (my as number) + (mh as number) * 0.45, mz as number]}>
          <coneGeometry args={[mr as number, mh as number, 16]} />
          <meshStandardMaterial color={mc as string} roughness={0.9} />
        </mesh>
      ))}

      {/* Signature Purple Snowy Wizard-Hat Peak */}
      {showPurplePeak && (
        <group position={[-20, 0, -90]}>
          <mesh position={[0, 24, 0]}>
            <coneGeometry args={[18, 48, 16]} />
            <meshStandardMaterial color="#6d5d96" roughness={0.84} />
          </mesh>
          <mesh position={[0.4, 42.5, 0]}>
            <coneGeometry args={[6.8, 13.5, 14]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.88} />
          </mesh>
        </group>
      )}

      <instancedMesh ref={trunkRef} args={[undefined, undefined, treeCount]}>
        <cylinderGeometry args={[0.3, 0.44, 2.4, 8]} />
        <meshStandardMaterial color="#78472a" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={treeRef} args={[undefined, undefined, treeCount]}>
        <icosahedronGeometry args={[1.6, 1]} />
        <meshStandardMaterial roughness={0.82} />
      </instancedMesh>
      <instancedMesh ref={treeTopRef} args={[undefined, undefined, treeCount]}>
        <icosahedronGeometry args={[1.35, 1]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
    </group>
  );
};

/**
 * COLOSSAL GIANT BROWN LEATHER BOOT (Upgraded with windowed instanced houses & smooth rich leather!)
 */
export const GiantBrownBoot3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  populated?: boolean;
  popRatio?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, populated = true, popRatio = 1}) => {
  const leatherTex = useMemo(() => getBootLeatherTex(5, 3), []);
  const laceTex = useMemo(() => getShoelaceTex(1, 6), []);
  const miniWallTex = useMemo(() => getMiniHouseWallTex(), []);
  const tanTileTex = useMemo(() => getTanSoleTileTex(8, 8), []);
  const houseBodyRef = useRef<THREE.InstancedMesh>(null);
  const houseRoofRef = useRef<THREE.InstancedMesh>(null);
  const totalHouses = 420;

  useLayoutEffect(() => {
    if (!populated || !houseBodyRef.current || !houseRoofRef.current) return;
    const dummy = new THREE.Object3D();
    const bodyCol = new THREE.Color();
    const roofCol = new THREE.Color();
    const roofs = ['#ef4444', '#3b82f6', '#eab308', '#22c55e', '#a855f7', '#f97316', '#06b6d4'];
    const walls = ['#ffffff', '#fef9c3', '#e0f2fe', '#fce7f3', '#f1f5f9'];

    const activeCount = Math.floor(totalHouses * Math.max(0, Math.min(1, popRatio)));
    for (let i = 0; i < totalHouses; i++) {
      if (i >= activeCount) {
        dummy.position.set(0, -999, 0);
        dummy.scale.set(0.001, 0.001, 0.001);
        dummy.updateMatrix();
        houseBodyRef.current.setMatrixAt(i, dummy.matrix);
        houseRoofRef.current.setMatrixAt(i, dummy.matrix);
        continue;
      }
      const isInterior = i < 290;
      const isRim = i >= 380;
      let x = 0;
      let y = 0;
      let z = 0;
      let rotY = 0;
      let hs = 1.0;

      if (isRim) {
        const k = i - 380;
        const ang = (k / 40) * Math.PI * 1.72 + 0.42;
        const r = 13.7;
        x = Math.cos(ang) * r;
        z = Math.sin(ang) * r;
        y = 26.8;
        rotY = -ang;
        hs = 1.25;
      } else if (isInterior) {
        const colIdx = i % 26;
        const floorIdx = Math.floor(i / 26);
        const ang = (colIdx / 26) * Math.PI * 1.85 + 0.28;
        const r = 12.1;
        x = Math.cos(ang) * r;
        z = Math.sin(ang) * r;
        y = 1.8 + floorIdx * 2.15 + (detHash(i * 3.1) - 0.5) * 0.3;
        rotY = -ang + Math.PI;
        hs = 0.88 + detHash(i * 5.7) * 0.25;
      } else {
        const k = i - 290;
        const colIdx = k % 18;
        const floorIdx = Math.floor(k / 18);
        const ang = (colIdx / 18) * Math.PI * 1.45 + 0.55;
        const r = 14.3;
        x = Math.cos(ang) * r;
        z = Math.sin(ang) * r;
        y = 3.2 + floorIdx * 3.8 + detHash(i * 2.9) * 1.1;
        rotY = -ang;
        hs = 0.92;
      }

      dummy.position.set(x, y, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(hs, hs, hs);
      dummy.updateMatrix();
      houseBodyRef.current.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 1.05 * hs, z);
      dummy.rotation.set(0, rotY + Math.PI / 4, 0);
      dummy.scale.set(hs * 1.15, hs * 0.85, hs * 1.15);
      dummy.updateMatrix();
      houseRoofRef.current.setMatrixAt(i, dummy.matrix);

      bodyCol.set(walls[i % walls.length]);
      roofCol.set(roofs[(i * 3) % roofs.length]);
      houseBodyRef.current.setColorAt(i, bodyCol);
      houseRoofRef.current.setColorAt(i, roofCol);
    }
    houseBodyRef.current.instanceMatrix.needsUpdate = true;
    houseRoofRef.current.instanceMatrix.needsUpdate = true;
    if (houseBodyRef.current.instanceColor) houseBodyRef.current.instanceColor.needsUpdate = true;
    if (houseRoofRef.current.instanceColor) houseRoofRef.current.instanceColor.needsUpdate = true;
  }, [populated, popRatio]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Heavy Dark Brown Rubber Boot Sole */}
      <mesh position={[0, 0.9, 5.5]} castShadow receiveShadow>
        <boxGeometry args={[28.5, 1.8, 43.0]} />
        <meshStandardMaterial color="#3c2615" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.9, 27.0]} castShadow receiveShadow>
        <cylinderGeometry args={[14.25, 14.25, 1.8, 28]} />
        <meshStandardMaterial color="#3c2615" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.9, -15.5]} castShadow receiveShadow>
        <cylinderGeometry args={[14.25, 14.25, 1.8, 28]} />
        <meshStandardMaterial color="#3c2615" roughness={0.92} />
      </mesh>

      {/* Main Hollow Open-Top Boot Shaft */}
      <mesh position={[0, 14.0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[13.6, 14.1, 24.8, 36, 1, true]} />
        <meshStandardMaterial map={leatherTex} roughness={0.82} side={THREE.DoubleSide} />
      </mesh>

      {/* Sculpted Rounded Brown Leather Toe Box extending +Z */}
      <mesh position={[0, 7.2, 18.0]} scale={[1.0, 0.62, 1.38]} castShadow receiveShadow>
        <sphereGeometry args={[13.8, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <meshStandardMaterial map={leatherTex} roughness={0.8} />
      </mesh>

      {/* Wooden Walkway Rim Collar */}
      <mesh position={[0, 26.3, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[13.6, 1.25, 12, 36]} />
        <meshStandardMaterial color="#b47442" roughness={0.84} />
      </mesh>

      {/* Golden Metallic Lace Eyelets + Crisscrossed White Shoelaces */}
      {[9.5, 12.6, 15.7, 18.8, 21.9].map((ey, idx) => (
        <React.Fragment key={idx}>
          <mesh position={[-4.5, ey, 13.6]} rotation={[0, -0.35, 0]}>
            <torusGeometry args={[1.15, 0.34, 10, 18]} />
            <meshStandardMaterial color="#eab308" metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh position={[4.5, ey, 13.6]} rotation={[0, 0.35, 0]}>
            <torusGeometry args={[1.15, 0.34, 10, 18]} />
            <meshStandardMaterial color="#eab308" metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh position={[0, ey + 0.8, 14.2]} rotation={[0, 0, 0.34]} castShadow>
            <cylinderGeometry args={[0.88, 0.88, 10.2, 12]} />
            <meshStandardMaterial map={laceTex} roughness={0.78} />
          </mesh>
          <mesh position={[0, ey + 0.8, 14.5]} rotation={[0, 0, -0.34]} castShadow>
            <cylinderGeometry args={[0.88, 0.88, 10.2, 12]} />
            <meshStandardMaterial map={laceTex} roughness={0.78} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Giant Tied Braided White Shoelace Bow — Tails Rest Cleanly ON TOP of Toe Box (ZERO poking underneath!) */}
      <group position={[0, 23.6, 14.6]}>
        <mesh castShadow>
          <sphereGeometry args={[2.0, 16, 14]} />
          <meshStandardMaterial map={laceTex} color="#f5f3ec" roughness={0.76} />
        </mesh>
        <mesh position={[-4.9, 1.35, 0.7]} rotation={[0.2, 0.28, 0.45]} castShadow>
          <torusGeometry args={[4.2, 1.05, 12, 24]} />
          <meshStandardMaterial map={laceTex} roughness={0.76} />
        </mesh>
        <mesh position={[4.9, 1.35, 0.7]} rotation={[0.2, -0.28, -0.45]} castShadow>
          <torusGeometry args={[4.2, 1.05, 12, 24]} />
          <meshStandardMaterial map={laceTex} roughness={0.76} />
        </mesh>
        <mesh position={[-2.9, -2.55, 2.3]} rotation={[0.65, 0, 0.42]} castShadow>
          <cylinderGeometry args={[0.88, 0.82, 6.2, 12]} />
          <meshStandardMaterial map={laceTex} roughness={0.76} />
        </mesh>
        <mesh position={[2.9, -2.55, 2.3]} rotation={[0.65, 0, -0.42]} castShadow>
          <cylinderGeometry args={[0.88, 0.82, 6.2, 12]} />
          <meshStandardMaterial map={laceTex} roughness={0.76} />
        </mesh>
      </group>

      {/* Interior Ground Sole (Grid-Tiled Tan Sole for Empty 2nd Shoe!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.82, 0]} receiveShadow>
        <circleGeometry args={[13.6, 36]} />
        <meshStandardMaterial
          map={populated ? undefined : tanTileTex}
          color={populated ? '#9ca3af' : '#ffffff'}
          roughness={0.88}
        />
      </mesh>

      {/* 420+ Instanced Windowed Stacked Colorful Houses! */}
      {populated && (
        <>
          <instancedMesh ref={houseBodyRef} args={[undefined, undefined, totalHouses]}>
            <boxGeometry args={[1.45, 1.45, 1.45]} />
            <meshStandardMaterial map={miniWallTex} roughness={0.78} />
          </instancedMesh>
          <instancedMesh ref={houseRoofRef} args={[undefined, undefined, totalHouses]}>
            <coneGeometry args={[1.2, 1.05, 4]} />
            <meshStandardMaterial roughness={0.72} />
          </instancedMesh>
        </>
      )}
    </group>
  );
};

/** Nine's Iconic White House with Bright Purple Roof Trim & White Picket Porch */
export const NinesPurpleHouse3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const gable = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-4.6, 0);
    sh.lineTo(4.6, 0);
    sh.lineTo(0, 3.3);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, {depth: 6.4, bevelEnabled: false});
    g.translate(0, 0, -3.2);
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.25, 1.0]} castShadow receiveShadow>
        <boxGeometry args={[9.2, 0.5, 8.6]} />
        <meshStandardMaterial color="#b97b45" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.35, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[8.6, 4.0, 6.2]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
      </mesh>
      <mesh position={[0, 4.35, -0.3]} geometry={gable} castShadow>
        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
      </mesh>
      <mesh position={[-2.45, 6.1, -0.3]} rotation={[0, 0, 0.62]} castShadow>
        <boxGeometry args={[6.1, 0.32, 7.2]} />
        <meshStandardMaterial color="#7c3aed" roughness={0.62} />
      </mesh>
      <mesh position={[2.45, 6.1, -0.3]} rotation={[0, 0, -0.62]} castShadow>
        <boxGeometry args={[6.1, 0.32, 7.2]} />
        <meshStandardMaterial color="#7c3aed" roughness={0.62} />
      </mesh>
      <mesh position={[0, 4.7, 3.8]} castShadow>
        <boxGeometry args={[9.6, 0.36, 2.8]} />
        <meshStandardMaterial color="#7c3aed" roughness={0.62} />
      </mesh>
      {[-4.2, -1.6, 1.6, 4.2].map((px, i) => (
        <mesh key={i} position={[px, 2.5, 4.85]} castShadow>
          <boxGeometry args={[0.28, 4.3, 0.28]} />
          <meshStandardMaterial color="#ffffff" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[-2.9, 1.1, 4.85]}>
        <boxGeometry args={[2.5, 1.1, 0.16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.72} />
      </mesh>
      <mesh position={[2.9, 1.1, 4.85]}>
        <boxGeometry args={[2.5, 1.1, 0.16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.9, 2.84]}>
        <boxGeometry args={[1.65, 2.9, 0.14]} />
        <meshStandardMaterial color="#925624" roughness={0.75} />
      </mesh>
      {[-2.6, 2.6].map((wx, i) => (
        <mesh key={i} position={[wx, 2.35, 2.85]}>
          <boxGeometry args={[1.8, 1.75, 0.12]} />
          <meshStandardMaterial color="#bae6fd" emissive="#fef08a" emissiveIntensity={0.25} roughness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, 5.45, 2.95]}>
        <boxGeometry args={[0.95, 0.95, 0.12]} />
        <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.45} />
      </mesh>
      <mesh position={[2.4, 6.9, -1.4]} castShadow>
        <boxGeometry args={[1.0, 2.4, 1.0]} />
        <meshStandardMaterial color="#d6d3d1" roughness={0.85} />
      </mesh>
    </group>
  );
};

/** Giant House-Sized Bubbling Cast-Iron Soup Cauldron with Wood Fire, Round Sliced Veggies & Layered Soft Steam! */
export const GiantSoupCauldron3D: React.FC<{
  position?: [number, number, number];
  frame: number;
}> = ({position = [0, 0, 0], frame}) => (
  <group position={position}>
    <mesh position={[0, 3.6, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[6.8, 6.8, 0.5, 28]} />
      <meshStandardMaterial color="#b47442" roughness={0.85} />
    </mesh>
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const a = (i / 8) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 5.9, 1.8, Math.sin(a) * 5.9]} castShadow>
          <cylinderGeometry args={[0.26, 0.3, 3.6, 8]} />
          <meshStandardMaterial color="#78472a" roughness={0.9} />
        </mesh>
      );
    })}
    {/* Warm Crackling Wood Fire Underneath the Cauldron! */}
    <group position={[0, 3.9, 0]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} rotation={[0, (i * Math.PI) / 4, Math.PI / 2]} position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 4.4, 8]} />
          <meshStandardMaterial color="#5c361a" roughness={0.92} />
        </mesh>
      ))}
      <mesh position={[0, 0.5, 0]} scale={[1 + Math.sin(frame * 0.25) * 0.08, 1 + Math.cos(frame * 0.3) * 0.12, 1]}>
        <coneGeometry args={[1.9, 1.2, 10]} />
        <meshBasicMaterial color="#f97316" />
      </mesh>
      <mesh position={[0, 0.38, 0]} scale={[0.9 + Math.cos(frame * 0.32) * 0.1, 1.0, 0.9]}>
        <coneGeometry args={[1.3, 0.85, 10]} />
        <meshBasicMaterial color="#fde047" />
      </mesh>
    </group>
    {/* Flared Cast-Iron Cauldron Pot with Handles & Rim */}
    <mesh position={[0, 5.4, 0]} castShadow>
      <cylinderGeometry args={[4.05, 3.35, 2.7, 32]} />
      <meshStandardMaterial color="#272c35" roughness={0.44} metalness={0.62} />
    </mesh>
    <mesh position={[0, 6.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[4.05, 0.28, 14, 32]} />
      <meshStandardMaterial color="#181c22" roughness={0.38} metalness={0.7} />
    </mesh>
    {[-4.2, 4.2].map((hx, i) => (
      <mesh key={i} position={[hx, 5.8, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.62, 0.14, 8, 14, Math.PI]} />
        <meshStandardMaterial color="#111827" metalness={0.78} roughness={0.35} />
      </mesh>
    ))}
    {/* Simmering Rich Golden-Orange Soup Surface */}
    <mesh position={[0, 6.78, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[3.85, 32]} />
      <meshStandardMaterial color="#f59e0b" emissive="#ea580c" emissiveIntensity={0.38} roughness={0.18} />
    </mesh>
    {/* Round Carrot Slices, Golden Potatoes, Green Herbs & Rising Soup Bubbles! */}
    {[
      [-1.7, 0.7, '#f97316', 'carrot'],
      [1.3, -0.8, '#fef08a', 'potato'],
      [0.4, 1.6, '#22c55e', 'herb'],
      [-0.9, -1.5, '#f97316', 'carrot'],
      [2.0, 0.85, '#22c55e', 'herb'],
      [-2.1, -0.6, '#fef08a', 'potato'],
      [0.15, -0.25, '#f97316', 'carrot'],
      [-0.45, 1.0, '#fef08a', 'potato'],
      [1.05, 0.15, '#22c55e', 'herb'],
      [-1.25, 1.45, '#f97316', 'carrot'],
    ].map(([vx, vz, vc, kind], i) => {
      const bob = Math.sin(frame * 0.14 + i * 1.3) * 0.1;
      return (
        <mesh
          key={i}
          position={[vx as number, 6.86 + bob, vz as number]}
          rotation={[kind === 'herb' ? -Math.PI / 2 : 0.25, frame * 0.03 + i, 0.15]}
        >
          {kind === 'carrot' ? (
            <cylinderGeometry args={[0.34, 0.34, 0.14, 14]} />
          ) : kind === 'potato' ? (
            <dodecahedronGeometry args={[0.32, 0]} />
          ) : (
            <circleGeometry args={[0.3, 8]} />
          )}
          <meshStandardMaterial color={vc as string} roughness={0.48} />
        </mesh>
      );
    })}
    {/* Boiling Soup Bubbles */}
    {[0, 1, 2, 3, 4].map((i) => {
      const cyc = (frame * 0.04 + i * 0.21) % 1;
      const r = 0.12 + cyc * 0.22;
      return (
        <mesh
          key={i}
          position={[Math.sin(i * 3.1) * 2.1, 6.82, Math.cos(i * 2.7) * 1.9]}
          scale={[r, r * 0.6, r]}
        >
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#fde68a" emissive="#fb923c" emissiveIntensity={0.45} transparent opacity={1 - cyc} />
        </mesh>
      );
    })}
    {/* Soft Layered Translucent Rising Steam Wisps */}
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const cycle = (frame * 0.014 + i * 0.167) % 1;
      const sy = 7.1 + cycle * 4.8;
      const sc = 0.55 + Math.sin(cycle * Math.PI) * 1.05;
      return (
        <mesh
          key={i}
          position={[Math.sin(i * 2.3 + frame * 0.035) * 1.45, sy, Math.cos(i * 1.9 + frame * 0.025) * 1.1]}
          scale={[sc * 1.25, sc * 0.65, sc]}
        >
          <sphereGeometry args={[0.72, 12, 10]} />
          <meshStandardMaterial color="#fffbeb" transparent opacity={(1 - cycle) * 0.34} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

/** NEW V4: Soft Layered Green Stink Cloud + Cartoon Wavy Fumes + Tiny Orbiting Flies! */
export const SoftStinkClouds3D: React.FC<{
  position: [number, number, number];
  frame: number;
  scale?: number;
}> = ({position, frame, scale = 1}) => (
  <group position={position} scale={scale}>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const cyc = (frame * 0.02 + i * 0.17) % 1;
      const y = cyc * 4.2;
      const x = Math.sin(cyc * 7.5 + i * 1.7) * 0.6 + (i % 3 - 1) * 0.48;
      const z = Math.cos(cyc * 6.0 + i) * 0.38;
      const sc = 0.4 + Math.sin(cyc * Math.PI) * 0.65;
      return (
        <mesh key={i} position={[x, y, z]} scale={[sc * 1.2, sc * 0.85, sc]}>
          <sphereGeometry args={[0.62, 10, 10]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#84cc16' : '#a3e635'}
            emissive="#4d7c0f"
            emissiveIntensity={0.35}
            transparent
            opacity={(1 - cyc) * 0.52}
            depthWrite={false}
          />
        </mesh>
      );
    })}
    {/* Tiny Orbiting Black Stink Flies */}
    {[0, 1, 2].map((fi) => {
      const a = frame * 0.14 + fi * 2.1;
      return (
        <mesh
          key={`fly_${fi}`}
          position={[Math.cos(a) * 1.15, 2.2 + Math.sin(a * 1.7) * 0.65, Math.sin(a) * 0.9]}
        >
          <sphereGeometry args={[0.075, 6, 6]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
      );
    })}
  </group>
);

/** NEW V4: Rounded Detailed Orange Adventure Backpack (front pocket + zipper + top handle + straps) */
export const DetailedBackpack3D: React.FC<{position?: [number, number, number]; scale?: number}> = ({
  position = [0, 2.35, -0.52],
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    <mesh castShadow>
      <boxGeometry args={[0.96, 1.16, 0.44]} />
      <meshStandardMaterial color="#f97316" roughness={0.62} />
    </mesh>
    {/* Top rounded dome flap */}
    <mesh position={[0, 0.52, 0]} scale={[1.0, 0.48, 0.92]}>
      <sphereGeometry args={[0.48, 12, 10]} />
      <meshStandardMaterial color="#ea580c" roughness={0.6} />
    </mesh>
    {/* Front zippered pocket */}
    <mesh position={[0, -0.18, -0.24]}>
      <boxGeometry args={[0.72, 0.56, 0.14]} />
      <meshStandardMaterial color="#fb923c" roughness={0.65} />
    </mesh>
    <mesh position={[0, 0.04, -0.32]}>
      <boxGeometry args={[0.68, 0.05, 0.04]} />
      <meshStandardMaterial color="#334155" metalness={0.6} />
    </mesh>
    {/* Top carry handle loop */}
    <mesh position={[0, 0.8, 0]}>
      <torusGeometry args={[0.16, 0.045, 6, 12, Math.PI]} />
      <meshStandardMaterial color="#1e293b" />
    </mesh>
    {/* Shoulder straps */}
    {[-0.32, 0.32].map((sx, i) => (
      <mesh key={i} position={[sx, 0.04, 0.25]}>
        <boxGeometry args={[0.15, 1.05, 0.08]} />
        <meshStandardMaterial color="#c2410c" roughness={0.72} />
      </mesh>
    ))}
  </group>
);

/** NEW V4: 3D Stemmed & Swaying Wildflower Cluster */
export const WildflowerCluster3D: React.FC<{
  position: [number, number, number];
  color?: string;
  frame?: number;
  phase?: number;
}> = ({position, color = '#ec4899', frame = 0, phase = 0}) => (
  <group position={position} rotation={[0, 0, Math.sin(frame * 0.05 + phase) * 0.08]}>
    <mesh position={[0, 0.32, 0]}>
      <cylinderGeometry args={[0.035, 0.045, 0.64, 6]} />
      <meshStandardMaterial color="#16a34a" />
    </mesh>
    {[0, 1, 2, 3, 4].map((p) => {
      const a = (p / 5) * Math.PI * 2;
      return (
        <mesh key={p} position={[Math.cos(a) * 0.14, 0.65, Math.sin(a) * 0.14]}>
          <sphereGeometry args={[0.11, 7, 7]} />
          <meshStandardMaterial color={color} roughness={0.55} />
        </mesh>
      );
    })}
    <mesh position={[0, 0.67, 0]}>
      <sphereGeometry args={[0.09, 7, 7]} />
      <meshStandardMaterial color="#facc15" />
    </mesh>
  </group>
);

/** NEW V4: Ribboned Gift Box with Bow */
export const RibbonedGiftBox3D: React.FC<{
  position: [number, number, number];
  color?: string;
  ribbonColor?: string;
}> = ({position, color = '#2563eb', ribbonColor = '#facc15'}) => (
  <group position={position}>
    <mesh castShadow>
      <boxGeometry args={[0.78, 0.72, 0.78]} />
      <meshStandardMaterial color={color} roughness={0.52} />
    </mesh>
    <mesh>
      <boxGeometry args={[0.81, 0.75, 0.14]} />
      <meshStandardMaterial color={ribbonColor} roughness={0.35} metalness={0.25} />
    </mesh>
    <mesh>
      <boxGeometry args={[0.14, 0.75, 0.81]} />
      <meshStandardMaterial color={ribbonColor} roughness={0.35} metalness={0.25} />
    </mesh>
    <mesh position={[-0.14, 0.44, 0]} rotation={[0, 0, 0.45]}>
      <torusGeometry args={[0.12, 0.04, 6, 12]} />
      <meshStandardMaterial color={ribbonColor} />
    </mesh>
    <mesh position={[0.14, 0.44, 0]} rotation={[0, 0, -0.45]}>
      <torusGeometry args={[0.12, 0.04, 6, 12]} />
      <meshStandardMaterial color={ribbonColor} />
    </mesh>
  </group>
);

/** NEW V4: Glowing Vintage Street Lamp */
export const StreetLamp3D: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 2.2, 0]} castShadow>
      <cylinderGeometry args={[0.09, 0.14, 4.4, 8]} />
      <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.38} />
    </mesh>
    <mesh position={[0, 4.55, 0]}>
      <sphereGeometry args={[0.38, 12, 10]} />
      <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.9} />
    </mesh>
  </group>
);

/** NEW V4: Festive Triangular Pennant Bunting String */
export const BuntingString3D: React.FC<{position: [number, number, number]; width?: number}> = ({
  position,
  width = 16,
}) => {
  const colors = ['#ef4444', '#facc15', '#3b82f6', '#22c55e', '#ec4899', '#a855f7'];
  const count = Math.max(4, Math.floor(width / 1.4));
  return (
    <group position={position}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, width, 6]} />
        <meshBasicMaterial color="#1e293b" />
      </mesh>
      {Array.from({length: count}, (_, i) => {
        const x = -width * 0.46 + (i / (count - 1)) * width * 0.92;
        return (
          <mesh key={i} position={[x, -0.45, 0]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.42, 0.85, 3]} />
            <meshStandardMaterial color={colors[i % colors.length]} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
};

/** NEW V4: Crackling Campfire with Logs & Stones */
export const Campfire3D: React.FC<{position: [number, number, number]; frame: number}> = ({position, frame}) => (
  <group position={position}>
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const a = (i / 8) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 1.1, 0.16, Math.sin(a) * 1.1]}>
          <dodecahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial color="#64748b" roughness={0.9} />
        </mesh>
      );
    })}
    {[0, 1, 2].map((i) => (
      <mesh key={i} rotation={[0, (i * Math.PI) / 3, Math.PI / 2]} position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 1.9, 8]} />
        <meshStandardMaterial color="#5c361a" roughness={0.92} />
      </mesh>
    ))}
    <mesh position={[0, 0.65, 0]} scale={[1 + Math.sin(frame * 0.24) * 0.08, 1 + Math.cos(frame * 0.28) * 0.15, 1]}>
      <coneGeometry args={[0.72, 1.3, 10]} />
      <meshBasicMaterial color="#f97316" />
    </mesh>
    <mesh position={[0, 0.52, 0]} scale={[0.9, 1 + Math.sin(frame * 0.35) * 0.16, 0.9]}>
      <coneGeometry args={[0.45, 0.9, 10]} />
      <meshBasicMaterial color="#fde047" />
    </mesh>
    <pointLight position={[0, 1.4, 0]} color="#fb923c" intensity={1.8} distance={10} />
  </group>
);

/** Nine's Cozy Portrait Gallery Interior */
export const NinePortraitGalleryInterior3D: React.FC<{showPhotoOnTable?: boolean}> = ({
  showPhotoOnTable = true,
}) => {
  const wallTex = useMemo(() => getStripedWallpaperTex('#f5f3ff', '#ddd6fe', 6, 1), []);
  const rugTex = useMemo(() => getRainbowRugTex(), []);
  const checkTex = useMemo(() => getCheckeredTex('#c084fc', '#ffffff', 5, 5), []);
  const sepiaTex = useMemo(() => getTwoShoesSepiaPhotoTex(), []);

  const portraits = useMemo(() => {
    const items: Array<{x: number; y: number; z: number; rotY: number; shirt: string; frame: string}> = [];
    const shirts = ['#ef4444', '#3b82f6', '#22c55e', '#f97316', '#a855f7', '#0f172a', '#06b6d4'];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        if (r === 1 && c >= 2 && c <= 3) continue;
        items.push({
          x: -4.2 + c * 1.65,
          y: 1.55 + r * 1.45,
          z: -4.12,
          rotY: 0,
          shirt: shirts[(r * 6 + c) % shirts.length],
          frame: (r + c) % 2 === 0 ? '#78350f' : '#eab308',
        });
      }
    }
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        items.push({
          x: -5.12,
          y: 1.55 + r * 1.45,
          z: -3.2 + c * 1.6,
          rotY: Math.PI / 2,
          shirt: shirts[(r * 5 + c + 2) % shirts.length],
          frame: (r + c) % 2 === 0 ? '#eab308' : '#78350f',
        });
      }
    }
    return items;
  }, []);

  return (
    <group>
      <ambientLight intensity={0.78} color="#fff7ed" />
      <hemisphereLight args={['#f5f3ff', '#b47442', 0.55]} />
      <directionalLight position={[6, 10, 8]} intensity={1.15} color="#fffbeb" castShadow />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial color="#9c6438" roughness={0.82} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.02, 0.6]} receiveShadow>
        <circleGeometry args={[2.35, 32]} />
        <meshStandardMaterial map={rugTex} roughness={0.9} />
      </mesh>

      <mesh position={[0, 3.0, -4.2]} receiveShadow>
        <boxGeometry args={[11.2, 6.2, 0.2]} />
        <meshStandardMaterial map={wallTex} roughness={0.85} />
      </mesh>
      <mesh position={[-5.2, 3.0, 0.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[9.6, 6.2, 0.2]} />
        <meshStandardMaterial map={wallTex} roughness={0.85} />
      </mesh>
      <mesh position={[5.2, 3.0, 0.5]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[9.6, 6.2, 0.2]} />
        <meshStandardMaterial map={wallTex} roughness={0.85} />
      </mesh>
      <mesh position={[0, 6.0, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[11.2, 10]} />
        <meshStandardMaterial color="#e7dfc8" roughness={0.9} />
      </mesh>

      <group position={[0.2, 2.9, -4.08]}>
        <mesh>
          <boxGeometry args={[3.4, 2.35, 0.14]} />
          <meshStandardMaterial color="#ffffff" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0, 0.08]}>
          <planeGeometry args={[2.95, 1.9]} />
          <meshBasicMaterial color="#7dd3fc" />
        </mesh>
        <mesh position={[0.5, -0.2, 0.09]}>
          <circleGeometry args={[0.75, 16]} />
          <meshBasicMaterial color="#22c55e" />
        </mesh>
        <mesh position={[0, 1.32, 0.12]}>
          <boxGeometry args={[3.7, 0.45, 0.22]} />
          <meshStandardMaterial color="#c4b5fd" roughness={0.75} />
        </mesh>
      </group>

      <mesh position={[-5.02, 3.85, 0.5]}>
        <boxGeometry args={[0.32, 0.18, 9.0]} />
        <meshStandardMaterial color="#7c3aed" roughness={0.6} />
      </mesh>
      {portraits.map((p, i) => (
        <group key={i} position={[p.x, p.y, p.z]} rotation={[0, p.rotY, 0]}>
          <mesh>
            <boxGeometry args={[0.85, 0.95, 0.07]} />
            <meshStandardMaterial color={p.frame} roughness={0.65} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[0.68, 0.78]} />
            <meshBasicMaterial color="#fffbeb" />
          </mesh>
          <mesh position={[0, 0.12, 0.048]}>
            <planeGeometry args={[0.26, 0.26]} />
            <meshBasicMaterial color="#f5cba7" />
          </mesh>
          <mesh position={[0, -0.18, 0.048]}>
            <planeGeometry args={[0.42, 0.34]} />
            <meshBasicMaterial color={p.shirt} />
          </mesh>
        </group>
      ))}

      <mesh position={[3.2, 1.4, -3.55]} castShadow>
        <boxGeometry args={[1.65, 2.8, 1.1]} />
        <meshStandardMaterial color="#7c4722" roughness={0.78} />
      </mesh>
      {/* Cozy Padded Plum Sofa for Nine & Emir (with Backrest, Armrests & Throw Pillows!) */}
      <group position={[0.2, 0, -3.25]}>
        <mesh position={[0, 0.62, 0]} castShadow>
          <boxGeometry args={[4.4, 0.55, 1.45]} />
          <meshStandardMaterial color="#9333ea" roughness={0.72} />
        </mesh>
        <mesh position={[0, 1.42, -0.58]} castShadow>
          <boxGeometry args={[4.4, 1.35, 0.36]} />
          <meshStandardMaterial color="#7e22ce" roughness={0.74} />
        </mesh>
        {[-2.15, 2.15].map((ax, i) => (
          <mesh key={i} position={[ax, 1.0, 0]} castShadow>
            <boxGeometry args={[0.38, 0.95, 1.48]} />
            <meshStandardMaterial color="#7e22ce" roughness={0.72} />
          </mesh>
        ))}
        {/* Cute Yellow & Pink Accent Pillows */}
        <mesh position={[-1.55, 1.15, -0.2]} rotation={[0.2, 0.25, 0]}>
          <boxGeometry args={[0.62, 0.58, 0.22]} />
          <meshStandardMaterial color="#facc15" roughness={0.8} />
        </mesh>
        <mesh position={[1.55, 1.15, -0.2]} rotation={[0.2, -0.25, 0]}>
          <boxGeometry args={[0.62, 0.58, 0.22]} />
          <meshStandardMaterial color="#ec4899" roughness={0.8} />
        </mesh>
        {[-1.9, 1.9].map((lx, i) => (
          <mesh key={i} position={[lx, 0.2, 0]}>
            <cylinderGeometry args={[0.1, 0.08, 0.4, 8]} />
            <meshStandardMaterial color="#78472a" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {showPhotoOnTable && (
        <group position={[0, 0, 1.2]}>
          <mesh position={[0, 1.55, 0]} castShadow>
            <boxGeometry args={[2.8, 0.18, 1.75]} />
            <meshStandardMaterial map={checkTex} roughness={0.75} />
          </mesh>
          {[
            [-1.2, -0.7],
            [1.2, -0.7],
            [-1.2, 0.7],
            [1.2, 0.7],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.78, lz]}>
              <cylinderGeometry args={[0.08, 0.08, 1.55, 8]} />
              <meshStandardMaterial color="#78472a" roughness={0.85} />
            </mesh>
          ))}
          <mesh position={[-0.35, 1.7, 0]}>
            <boxGeometry args={[0.95, 0.1, 0.72]} />
            <meshStandardMaterial color="#78350f" roughness={0.8} />
          </mesh>
          <mesh position={[0.45, 1.72, 0.1]} rotation={[-Math.PI / 2, 0, 0.15]}>
            <planeGeometry args={[0.78, 0.56]} />
            <meshBasicMaterial map={sepiaTex} />
          </mesh>
        </group>
      )}
    </group>
  );
};
