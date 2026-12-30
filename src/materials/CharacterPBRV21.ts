import * as THREE from 'three';

/**
 * Engine V21 Procedural Micro-PBR Texture Cache for Cinema-Grade Roblox Characters:
 * - Zero external downloads, deterministic canvas synthesis, cached globally for 60fps render speed!
 * - Gives hoodies/jackets/tees genuine woven cotton/fleece tactile bump & micro-roughness.
 * - Gives pants authentic diagonal denim/twill weave.
 * - Gives hair directional Pixar strand sheen & clearcoat breakup.
 * - Gives skin soft micro-grain & subtle warm subsurface-like sheen.
 */

interface CachedPBRSet {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const pbrCache = new Map<string, CachedPBRSet>();

function detRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function configureTiling(tex: THREE.CanvasTexture, rx: number, ry: number): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 8;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Woven cotton / cozy fleece micro-texture (used for hoodies, jackets, tees, jerseys).
 */
export function getFabricWeavePBRV21(): CachedPBRSet {
  const key = 'fabric_weave_v21';
  const hit = pbrCache.get(key);
  if (hit) return hit;

  const size = 256;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#c8c8c8';
  rctx.fillRect(0, 0, size, size);

  // Fine cross-hatch knit weave pattern
  const step = 4;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const parity = ((x / step) + (y / step)) % 2 === 0;
      const jitter = Math.floor((detRand(x * 13 + y * 37) - 0.5) * 18);
      const bVal = Math.max(40, Math.min(220, (parity ? 150 : 104) + jitter));
      bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bctx.fillRect(x, y, step - 1, step - 1);

      const rVal = Math.max(150, Math.min(242, (parity ? 196 : 218) + jitter));
      rctx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rctx.fillRect(x, y, step, step);
    }
  }

  // Subtle horizontal knit rib streaks for natural garment depth
  bctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let y = 0; y < size; y += 8) {
    bctx.fillRect(0, y, size, 1);
  }

  const set: CachedPBRSet = {
    bumpMap: configureTiling(new THREE.CanvasTexture(bumpCanvas), 5, 5),
    roughnessMap: configureTiling(new THREE.CanvasTexture(roughCanvas), 5, 5),
  };
  pbrCache.set(key, set);
  return set;
}

/**
 * Diagonal denim / heavy twill weave micro-texture (used for pants, shorts, cargo).
 */
export function getDenimTwillPBRV21(): CachedPBRSet {
  const key = 'denim_twill_v21';
  const hit = pbrCache.get(key);
  if (hit) return hit;

  const size = 256;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  bctx.fillStyle = '#787878';
  bctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#d4d4d4';
  rctx.fillRect(0, 0, size, size);

  // Classic 45-degree diagonal denim twill ribs
  bctx.lineWidth = 2;
  rctx.lineWidth = 2;
  for (let i = -size; i < size * 2; i += 6) {
    const shade = 148 + Math.floor((detRand(i * 19.3) - 0.5) * 24);
    bctx.strokeStyle = `rgb(${shade},${shade},${shade})`;
    bctx.beginPath();
    bctx.moveTo(i, 0);
    bctx.lineTo(i + size, size);
    bctx.stroke();

    const rShade = 195 + Math.floor((detRand(i * 7.1) - 0.5) * 28);
    rctx.strokeStyle = `rgb(${rShade},${rShade},${rShade})`;
    rctx.beginPath();
    rctx.moveTo(i, 0);
    rctx.lineTo(i + size, size);
    rctx.stroke();
  }

  // Subtle vertical denim warp thread grain
  bctx.fillStyle = 'rgba(20,20,20,0.08)';
  for (let x = 0; x < size; x += 4) {
    bctx.fillRect(x, 0, 1, size);
  }

  const set: CachedPBRSet = {
    bumpMap: configureTiling(new THREE.CanvasTexture(bumpCanvas), 4, 4),
    roughnessMap: configureTiling(new THREE.CanvasTexture(roughCanvas), 4, 4),
  };
  pbrCache.set(key, set);
  return set;
}

/**
 * Directional brushed Pixar hair-strand bump & roughness map for glossy sculptural hair highlights.
 */
export function getHairStrandPBRV21(): CachedPBRSet {
  const key = 'hair_strand_v21';
  const hit = pbrCache.get(key);
  if (hit) return hit;

  const size = 256;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#909090';
  rctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 160; i++) {
    const x = (i / 160) * size;
    const w = 1 + detRand(i * 5.7) * 2.5;
    const bVal = Math.floor(85 + detRand(i * 11.3) * 115);
    bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bctx.fillRect(x, 0, w, size);

    const rVal = Math.floor(70 + detRand(i * 23.1) * 90);
    rctx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
    rctx.fillRect(x, 0, w, size);
  }

  const set: CachedPBRSet = {
    bumpMap: configureTiling(new THREE.CanvasTexture(bumpCanvas), 3, 2),
    roughnessMap: configureTiling(new THREE.CanvasTexture(roughCanvas), 3, 2),
  };
  pbrCache.set(key, set);
  return set;
}

/**
 * Subtle warm micro-grain vinyl/skin PBR texture (prevents sterile flat CG plastic look!).
 */
export function getSoftSkinMicroPBRV21(): CachedPBRSet {
  const key = 'soft_skin_v21';
  const hit = pbrCache.get(key);
  if (hit) return hit;

  const size = 128;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  const bImg = bctx.createImageData(size, size);
  const rImg = rctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const n = detRand(i * 1.37 + 17);
    const b = Math.floor(118 + n * 20);
    const r = Math.floor(132 + n * 26);
    const idx = i * 4;
    bImg.data[idx] = b;
    bImg.data[idx + 1] = b;
    bImg.data[idx + 2] = b;
    bImg.data[idx + 3] = 255;

    rImg.data[idx] = r;
    rImg.data[idx + 1] = r;
    rImg.data[idx + 2] = r;
    rImg.data[idx + 3] = 255;
  }
  bctx.putImageData(bImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const set: CachedPBRSet = {
    bumpMap: configureTiling(new THREE.CanvasTexture(bumpCanvas), 3, 3),
    roughnessMap: configureTiling(new THREE.CanvasTexture(roughCanvas), 3, 3),
  };
  pbrCache.set(key, set);
  return set;
}

/**
 * Builds an Engine V21 Pixar glossy hair MeshPhysicalMaterial with strand bump & clearcoat.
 */
export function createHairMaterialV21(color: string): THREE.MeshPhysicalMaterial {
  const hairPbr = getHairStrandPBRV21();
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.42,
    metalness: 0.04,
    bumpMap: hairPbr.bumpMap,
    bumpScale: 0.022,
    roughnessMap: hairPbr.roughnessMap,
    clearcoat: 0.58,
    clearcoatRoughness: 0.24,
    sheen: 0.28,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color('#fff5eb'),
  });
}
