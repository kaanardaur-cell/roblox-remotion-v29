import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {
  buildModernCurvedFaceMesh,
  drawModernVectorFace,
  type ModernFaceMood,
  type ModernFaceRigHandle,
} from './ModernVectorFace';
import {
  blendBlenderPoseV22,
  evalBlenderPoseV22,
  type BlenderPoseV22,
} from '../animation/BlenderAnimV22';

export type BlenderHairStyleV22 =
  | 'spikyHero'
  | 'layeredBob'
  | 'slickQuiff'
  | 'topHatRich'
  | 'coolShadesBob';

export type BlenderOutfitStyleV22 =
  | 'starHeroTee'
  | 'richSuit'
  | 'streetJacket'
  | 'goldChainTee'
  | 'cuteCardigan';

export interface BlenderRobloxCharacterV22Props {
  outfit?: BlenderOutfitStyleV22;
  hairStyle?: BlenderHairStyleV22;
  shirtColor?: string;
  pantsColor?: string;
  accentColor?: string;
  shoeColor?: string;
  skinColor?: string;
  hairColor?: string;
  pose?: BlenderPoseV22;
  blendFromPose?: BlenderPoseV22 | null;
  blendAlpha?: number;
  mood?: ModernFaceMood;
  mouthOpen?: number;
  eyeLook?: [number, number];
  autoBlink?: boolean;
  feminineFace?: boolean;
  irisColor?: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  phaseOffset?: number;
}

const texCacheV22 = new Map<string, THREE.CanvasTexture>();

function getTorsoTextureV22(
  outfit: BlenderOutfitStyleV22,
  shirtColor: string,
  accentColor: string,
  skinColor: string,
): THREE.CanvasTexture {
  const key = `torso|${outfit}|${shirtColor}|${accentColor}|${skinColor}`;
  const hit = texCacheV22.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Rich base fabric with subtle top-to-bottom Blender AO shading
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, shirtColor);
  grad.addColorStop(0.85, shirtColor);
  grad.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = shirtColor;
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle side-seam shading for crisp 3D garment depth
  const sideGradL = ctx.createLinearGradient(0, 0, 44, 0);
  sideGradL.addColorStop(0, 'rgba(0,0,0,0.16)');
  sideGradL.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sideGradL;
  ctx.fillRect(0, 0, 44, 512);

  const sideGradR = ctx.createLinearGradient(468, 0, 512, 0);
  sideGradR.addColorStop(0, 'rgba(0,0,0,0)');
  sideGradR.addColorStop(1, 'rgba(0,0,0,0.16)');
  ctx.fillStyle = sideGradR;
  ctx.fillRect(468, 0, 44, 512);

  // Authentic Roblox neckline scoop + stitched collar rim
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.arc(256, 8, 72, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 8, 76, 0.08, Math.PI - 0.08);
  ctx.stroke();

  if (outfit === 'starHeroTee') {
    // Iconic vibrant 5-point yellow star emblem + crisp stitched waist belt & gold buckle!
    ctx.save();
    ctx.translate(256, 245);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 114 : 48;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = accentColor;
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(15,23,42,0.25)';
    ctx.stroke();
    ctx.restore();
  } else if (outfit === 'richSuit') {
    // Crisp white inner dress shirt + bowtie + dark blazer lapels
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(186, 0);
    ctx.lineTo(326, 0);
    ctx.lineTo(256, 290);
    ctx.closePath();
    ctx.fill();
    // Bowtie
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(212, 86);
    ctx.lineTo(256, 108);
    ctx.lineTo(212, 130);
    ctx.closePath();
    ctx.moveTo(300, 86);
    ctx.lineTo(256, 108);
    ctx.lineTo(300, 130);
    ctx.closePath();
    ctx.fill();
    // Gold buttons
    ctx.fillStyle = accentColor;
    for (const by of [320, 382]) {
      ctx.beginPath();
      ctx.arc(256, by, 13, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (outfit === 'goldChainTee') {
    // Bold V-neck + thick shiny golden chain + pendant!
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(256, 48, 96, 0.22, Math.PI - 0.22);
    ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(256, 152, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 6;
    ctx.stroke();
  } else if (outfit === 'streetJacket') {
    // Open layered streetwear jacket over crisp white tee + horizontal zip pockets
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(194, 48, 124, 410);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(186, 48, 10, 410);
    ctx.fillRect(316, 48, 10, 410);
    ctx.fillStyle = accentColor;
    ctx.fillRect(58, 330, 96, 18);
    ctx.fillRect(358, 330, 96, 18);
  } else {
    // Cute cardigan with pearl buttons & bow trim
    ctx.fillStyle = '#fff1f2';
    ctx.fillRect(196, 54, 120, 410);
    ctx.fillStyle = accentColor;
    for (const by of [145, 235, 325]) {
      ctx.beginPath();
      ctx.arc(172, by, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Crisp Roblox Waist Belt + Golden Buckle along bottom hem of torso!
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 456, 512, 56);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(216, 462, 80, 44);
  ctx.fillStyle = '#18181b';
  ctx.fillRect(232, 474, 48, 20);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  texCacheV22.set(key, tex);
  return tex;
}

function getArmTextureV22(
  shirtColor: string,
  skinColor: string,
  longSleeve: boolean,
): THREE.CanvasTexture {
  const key = `arm|${shirtColor}|${skinColor}|${longSleeve}`;
  const hit = texCacheV22.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = skinColor;
  ctx.fillRect(0, 0, 256, 512);

  // Clean classic Roblox T-shirt short sleeve (top 38%) or full sleeve (top 76%)
  const sleeveH = longSleeve ? 390 : 196;
  ctx.fillStyle = shirtColor;
  ctx.fillRect(0, 0, 256, sleeveH);

  // Crisp sleeve hem shadow & stitch line
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, sleeveH - 12, 256, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, sleeveH, 256, 10);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  texCacheV22.set(key, tex);
  return tex;
}

function getLegTextureV22(pantsColor: string, shoeColor: string): THREE.CanvasTexture {
  const key = `leg|${pantsColor}|${shoeColor}`;
  const hit = texCacheV22.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Clean trousers / denim wrap
  ctx.fillStyle = pantsColor;
  ctx.fillRect(0, 0, 256, 404);
  // Subtle pants cuff shadow
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, 392, 256, 14);

  // Bold high-contrast Blender Roblox Sneakers (like @goopie.yt's crisp red-and-white sneakers!)
  ctx.fillStyle = shoeColor;
  ctx.fillRect(0, 404, 256, 76);
  // Crisp white shoelace tongue accent on center
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(78, 412, 100, 14);
  ctx.fillRect(88, 434, 80, 12);
  // Thick crisp white sneaker midsole & dark outsole edge!
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 476, 256, 26);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 502, 256, 10);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  texCacheV22.set(key, tex);
  return tex;
}

/**
 * Authentic Roblox Classic Cylindrical-Domed Head (matches Blender-imported Roblox Studio head silhouette!)
 */
function buildClassicRobloxHeadGeomV22(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.56),
    new THREE.Vector2(0.36, -0.56),
    new THREE.Vector2(0.49, -0.51),
    new THREE.Vector2(0.555, -0.38),
    new THREE.Vector2(0.565, 0.0),
    new THREE.Vector2(0.555, 0.38),
    new THREE.Vector2(0.49, 0.51),
    new THREE.Vector2(0.36, 0.56),
    new THREE.Vector2(0.0, 0.57),
  ];
  return new THREE.LatheGeometry(pts, 40);
}

/**
 * TRUE Sculpted Multi-Tuft Blender 3D Hair Builder (zero flat blocky chocolate loaves!):
 * Uses glossy clearcoated tapered cones & sweeping curved strands fanning organically from crown!
 */
function buildSculptedBlenderHairV22(
  style: BlenderHairStyleV22,
  hairColor: string,
  accentColor: string,
): THREE.Group {
  const group = new THREE.Group();
  const hairMat = new THREE.MeshPhysicalMaterial({
    color: hairColor,
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.72,
    clearcoatRoughness: 0.16,
  });

  if (style === 'topHatRich') {
    // Clean upper hair fringe strictly above eyebrows (y >= 0.24)
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
      hairMat,
    );
    cap.scale.set(1.04, 0.68, 1.04);
    cap.position.set(0, 0.34, -0.02);
    group.add(cap);

    // Tall Glossy Satin Top Hat (matches @goopie.yt red-carpet rich boss!)
    const hatMat = new THREE.MeshPhysicalMaterial({
      color: '#111827',
      roughness: 0.24,
      clearcoat: 0.8,
      clearcoatRoughness: 0.12,
    });
    const bandMat = new THREE.MeshPhysicalMaterial({
      color: '#f8fafc',
      roughness: 0.3,
      clearcoat: 0.5,
    });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.09, 28), bandMat);
    brim.position.y = 0.56;
    brim.castShadow = true;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.58, 0.88, 28), hatMat);
    crown.position.y = 1.0;
    crown.castShadow = true;
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.16, 28), bandMat);
    ribbon.position.y = 0.7;
    group.add(brim, crown, ribbon);
    return group;
  }

  // Full fitted upper hair crown cap strictly ABOVE eyebrows (covers 100% of top of head, ZERO bald crown, ZERO eye overlap!)
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.625, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.54),
    hairMat,
  );
  dome.scale.set(1.06, 0.76, 1.08);
  dome.position.set(0, 0.28, -0.04);
  dome.castShadow = true;
  group.add(dome);

  // Back hair shell strictly on back arc (-Z) connecting smoothly from crown cap down to nape!
  const backShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.635, 0.59, 0.76, 24, 1, false, Math.PI * 0.62, Math.PI * 0.76),
    hairMat,
  );
  backShell.position.set(0, -0.02, -0.03);
  backShell.castShadow = true;
  group.add(backShell);

  if (style === 'spikyHero') {
    // Iconic @goopie.yt Sculpted Chunky Spiky Chestnut Hair!
    // 1) Lush sculpted overlapping crown tufts & chunky rounded spikes fanning organically!
    const crownTufts: Array<[number, number, number, number, number, number, number, number]> = [
      // [x, y, z, rx, ry, rz, radius, height]
      [0.0, 0.78, 0.02, 0.14, 0, -0.1, 0.3, 0.58],
      [-0.28, 0.74, 0.08, 0.18, 0.2, 0.36, 0.27, 0.52],
      [0.28, 0.74, 0.06, 0.16, -0.2, -0.36, 0.27, 0.52],
      [-0.48, 0.56, 0.02, 0.12, 0.25, 0.68, 0.24, 0.48],
      [0.48, 0.56, 0.02, 0.12, -0.25, -0.68, 0.24, 0.48],
      [0.06, 0.72, -0.28, -0.38, 0, -0.1, 0.32, 0.56],
      [-0.32, 0.62, -0.28, -0.34, 0.2, 0.42, 0.27, 0.5],
      [0.32, 0.62, -0.28, -0.34, -0.2, -0.42, 0.27, 0.5],
      [0.0, 0.58, 0.28, 0.45, 0, 0.05, 0.28, 0.44],
    ];
    for (const [x, y, z, rx, ry, rz, r, h] of crownTufts) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), hairMat);
      spike.position.set(x, y, z);
      spike.rotation.set(rx, ry, rz);
      spike.castShadow = true;
      group.add(spike);
    }

    // 2) Sweeping front forehead bangs sitting cleanly ABOVE eyebrows (y = 0.34..0.52)!
    const bangs: Array<[number, number, number, number, number, number, number, number]> = [
      [-0.38, 0.38, 0.5, 2.65, 0.18, 0.35, 0.18, 0.38],
      [-0.14, 0.41, 0.54, 2.62, 0.06, 0.14, 0.2, 0.4],
      [0.14, 0.41, 0.54, 2.62, -0.06, -0.16, 0.2, 0.4],
      [0.38, 0.38, 0.5, 2.65, -0.18, -0.35, 0.18, 0.38],
    ];
    for (const [x, y, z, rx, ry, rz, r, h] of bangs) {
      const bang = new THREE.Mesh(new THREE.ConeGeometry(r, h, 12), hairMat);
      bang.position.set(x, y, z);
      bang.rotation.set(rx, ry, rz);
      bang.castShadow = true;
      group.add(bang);
    }

    // 3) Snug sideburn locks hugging the sides behind cheekbones (zero triangles sticking sideways!)
    for (const side of [-1, 1]) {
      const lock = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.52, 0.34, 3, 0.07), hairMat);
      lock.position.set(side * 0.56, 0.06, -0.04);
      lock.castShadow = true;
      group.add(lock);
    }
  } else if (style === 'layeredBob' || style === 'coolShadesBob') {
    // Sleek glossy layered bob with sweeping side locks & fringe!
    for (const side of [-1, 1]) {
      const sideLock = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.88, 0.48, 4, 0.1), hairMat);
      sideLock.position.set(side * 0.58, -0.08, -0.04);
      sideLock.rotation.z = side * 0.06;
      sideLock.castShadow = true;
      group.add(sideLock);
    }
    // Curved curtain bangs strictly above brow line
    for (const [bx, rz] of [
      [-0.26, 0.24],
      [0.0, 0.04],
      [0.26, -0.24],
    ]) {
      const fr = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.36, 12), hairMat);
      fr.position.set(bx, 0.4, 0.52);
      fr.rotation.set(2.6, 0, rz);
      fr.castShadow = true;
      group.add(fr);
    }

    if (style === 'coolShadesBob') {
      // Bold glossy sunglasses (like @goopie.yt's gold-shirt character!)
      const frameMat = new THREE.MeshPhysicalMaterial({color: '#111827', roughness: 0.15, clearcoat: 0.9});
      const lensMat = new THREE.MeshPhysicalMaterial({color: accentColor, roughness: 0.08, metalness: 0.65, clearcoat: 1.0});
      const shades = new THREE.Group();
      shades.position.set(0, 0.06, 0.58);
      for (const sx of [-0.22, 0.22]) {
        const box = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.22, 0.06, 2, 0.03), frameMat);
        box.position.x = sx;
        const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.15), lensMat);
        lens.position.set(sx, 0, 0.035);
        shades.add(box, lens);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.05), frameMat);
      shades.add(bridge);
      group.add(shades);
    }
  } else {
    // slickQuiff: swept sculpted glossy pompadour strands
    for (let i = 0; i < 5; i++) {
      const u = (i - 2) * 0.18;
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.54, 12), hairMat);
      tuft.position.set(u, 0.72 - Math.abs(u) * 0.18, 0.18 - Math.abs(u) * 0.14);
      tuft.rotation.set(-0.62, 0, -u * 0.65);
      tuft.castShadow = true;
      group.add(tuft);
    }
  }

  return group;
}

interface BuiltBlenderRigV22 {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  lArmPivot: THREE.Group;
  rArmPivot: THREE.Group;
  lLegPivot: THREE.Group;
  rLegPivot: THREE.Group;
  faceHandle: ModernFaceRigHandle;
}

function buildBlenderRobloxRigV22(opts: {
  outfit: BlenderOutfitStyleV22;
  hairStyle: BlenderHairStyleV22;
  shirtColor: string;
  pantsColor: string;
  accentColor: string;
  shoeColor: string;
  skinColor: string;
  hairColor: string;
}): BuiltBlenderRigV22 {
  const root = new THREE.Group();
  root.name = 'BlenderRobloxV22Root';

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 1.88, 0);
  root.add(bodyPivot);

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: opts.skinColor,
    roughness: 0.42,
    metalness: 0.01,
    clearcoat: 0.22,
    clearcoatRoughness: 0.36,
  });

  const longSleeve = opts.outfit === 'richSuit' || opts.outfit === 'streetJacket' || opts.outfit === 'cuteCardigan';
  const torsoTex = getTorsoTextureV22(opts.outfit, opts.shirtColor, opts.accentColor, opts.skinColor);
  const armTex = getArmTextureV22(opts.shirtColor, opts.skinColor, longSleeve);
  const legTex = getLegTextureV22(opts.pantsColor, opts.shoeColor);

  const torsoFrontMat = new THREE.MeshPhysicalMaterial({
    map: torsoTex,
    roughness: 0.56,
    metalness: 0.02,
    clearcoat: 0.12,
    clearcoatRoughness: 0.48,
  });
  const torsoSideMat = new THREE.MeshPhysicalMaterial({
    color: opts.shirtColor,
    roughness: 0.58,
    metalness: 0.02,
    clearcoat: 0.1,
  });

  // 1. Crisp Authentic Roblox Torso (tight Blender bevel 0.06, ZERO bloated pillow look!)
  const torsoMesh = new THREE.Mesh(
    new RoundedBoxGeometry(1.86, 1.88, 0.94, 4, 0.06),
    torsoSideMat,
  );
  torsoMesh.position.set(0, 0.94, 0);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  bodyPivot.add(torsoMesh);

  // Crisp printed front & back graphic panels flush on torso
  const frontPanel = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.8), torsoFrontMat);
  frontPanel.position.set(0, 0.94, 0.474);
  bodyPivot.add(frontPanel);

  // Crisp anatomical neck cylinder connecting torso to head seamlessly
  const neckCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.28, 20), skinMat);
  neckCyl.position.set(0, 1.96, 0);
  neckCyl.castShadow = true;
  bodyPivot.add(neckCyl);

  // 2. Head Pivot + Authentic Classic Roblox Cylindrical-Domed Head + Sculpted Blender Hair!
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 2.02, 0);
  bodyPivot.add(headPivot);

  const headMesh = new THREE.Mesh(buildClassicRobloxHeadGeomV22(), skinMat);
  headMesh.position.set(0, 0.56, 0);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  // Flush 2048x2048 4x-Retina Curved Face Decal scaled cleanly for 0.565 classic head radius!
  const faceHandle = buildModernCurvedFaceMesh();
  faceHandle.mesh.position.set(0, 0.56, 0);
  faceHandle.mesh.scale.set(0.91, 0.91, 0.91);
  headPivot.add(faceHandle.mesh);

  // Sculpted Multi-Tuft Glossy Blender 3D Hair
  const hairGroup = buildSculptedBlenderHairV22(opts.hairStyle, opts.hairColor, opts.accentColor);
  hairGroup.position.set(0, 0.56, 0);
  headPivot.add(hairGroup);

  // 3. Classic Crisp Blocky Roblox Arms (tight 0.055 bevel, pure shirt top + pure skin palm bottom!)
  const armSideMat = new THREE.MeshPhysicalMaterial({
    map: armTex,
    roughness: 0.5,
    metalness: 0.02,
    clearcoat: 0.16,
    clearcoatRoughness: 0.42,
  });
  const armTopMat = new THREE.MeshPhysicalMaterial({
    color: opts.shirtColor,
    roughness: 0.52,
    metalness: 0.02,
    clearcoat: 0.14,
  });
  // Box UV face order: +X, -X, +Y (shoulder top), -Y (hand palm), +Z, -Z
  const armMats = [armSideMat, armSideMat, armTopMat, skinMat, armSideMat, armSideMat];
  const buildArm = (isRight: boolean) => {
    const pivot = new THREE.Group();
    pivot.position.set(isRight ? 1.4 : -1.4, 1.76, 0);
    bodyPivot.add(pivot);

    const mesh = new THREE.Mesh(new RoundedBoxGeometry(0.88, 1.86, 0.88, 4, 0.055), armMats);
    mesh.position.set(0, -0.82, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    pivot.add(mesh);
    return pivot;
  };
  const lArmPivot = buildArm(false);
  const rArmPivot = buildArm(true);

  // 4. Classic Crisp Blocky Roblox Legs with Bold Wrapped Sneakers (soles flush at y = 0.00!)
  const legMat = new THREE.MeshPhysicalMaterial({
    map: legTex,
    roughness: 0.56,
    metalness: 0.02,
    clearcoat: 0.15,
    clearcoatRoughness: 0.45,
  });
  const soleRimMat = new THREE.MeshPhysicalMaterial({
    color: '#f8fafc',
    roughness: 0.38,
    clearcoat: 0.25,
  });
  const buildLeg = (isRight: boolean) => {
    const pivot = new THREE.Group();
    pivot.position.set(isRight ? 0.465 : -0.465, 1.88, 0);
    root.add(pivot);

    const legMesh = new THREE.Mesh(new RoundedBoxGeometry(0.9, 1.86, 0.92, 4, 0.05), legMat);
    legMesh.position.set(0, -0.94, 0);
    legMesh.castShadow = true;
    legMesh.receiveShadow = true;
    pivot.add(legMesh);

    // Subtle chunky white sneaker sole trim along bottom (strictly grounded at y = 0!)
    const soleRim = new THREE.Mesh(new RoundedBoxGeometry(0.93, 0.1, 0.96, 3, 0.03), soleRimMat);
    soleRim.position.set(0, -1.83, 0.02);
    soleRim.castShadow = true;
    pivot.add(soleRim);
    return pivot;
  };
  const lLegPivot = buildLeg(false);
  const rLegPivot = buildLeg(true);

  return {
    root,
    bodyPivot,
    headPivot,
    lArmPivot,
    rArmPivot,
    lLegPivot,
    rLegPivot,
    faceHandle,
  };
}

/**
 * Engine V22 Authentic Blender-Grade Roblox Character (`@goopie.yt` / Roblox Studio Cycles aesthetic):
 * - Crisp tight-beveled authentic Roblox proportions (ZERO puffy sausage limbs / bubble joints!)
 * - Sculpted multi-tuft glossy 3D hair (`spikyHero`, `layeredBob`, `topHatRich`, `coolShadesBob`, `slickQuiff`)
 * - High-contrast wrapped outfit & sneaker textures + 2048x2048 live human micro-expressions & multi-visemes!
 */
export const BlenderRobloxCharacterV22: React.FC<BlenderRobloxCharacterV22Props> = ({
  outfit = 'starHeroTee',
  hairStyle = 'spikyHero',
  shirtColor = '#1d74f5',
  pantsColor = '#273549',
  accentColor = '#fbbf24',
  shoeColor = '#dc2626',
  skinColor = '#f4c79c',
  hairColor = '#6b3a1e',
  pose = 'idle',
  blendFromPose = null,
  blendAlpha = 1,
  mood = 'happy',
  mouthOpen = 0,
  eyeLook = [0, 0],
  autoBlink = true,
  feminineFace = false,
  irisColor = '#1e293b',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 0.86,
  phaseOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const rig = useMemo(
    () =>
      buildBlenderRobloxRigV22({
        outfit,
        hairStyle,
        shirtColor,
        pantsColor,
        accentColor,
        shoeColor,
        skinColor,
        hairColor,
      }),
    [outfit, hairStyle, shirtColor, pantsColor, accentColor, shoeColor, skinColor, hairColor],
  );

  useLayoutEffect(() => {
    const timeSec = frame / Math.max(1, fps);
    const targetPose = evalBlenderPoseV22(pose, frame, fps, phaseOffset, mouthOpen);
    const p =
      blendFromPose && blendAlpha < 1
        ? blendBlenderPoseV22(
            evalBlenderPoseV22(blendFromPose, frame, fps, phaseOffset, mouthOpen),
            targetPose,
            blendAlpha,
          )
        : targetPose;

    rig.bodyPivot.position.set(0, 1.88 + p.bodyY, 0);
    rig.bodyPivot.rotation.set(p.bodyRotX, p.bodyRotY, p.bodyRotZ);
    rig.headPivot.rotation.set(p.headRotX, p.headRotY, p.headRotZ);
    rig.lArmPivot.rotation.set(p.lArmRotX, 0, p.lArmRotZ);
    rig.rArmPivot.rotation.set(p.rArmRotX, 0, p.rArmRotZ);
    rig.lLegPivot.position.set(-0.465, 1.88 + p.bodyY, 0);
    rig.rLegPivot.position.set(0.465, 1.88 + p.bodyY, 0);
    rig.lLegPivot.rotation.set(p.lLegRotX, 0, p.lLegRotZ);
    rig.rLegPivot.rotation.set(p.rLegRotX, 0, p.rLegRotZ);

    // Organic human blink + subtle eye saccades
    const blinkCycle = Math.floor(fps * 3.4);
    const localB = (frame + Math.round(phaseOffset * 29)) % blinkCycle;
    const blinkDur = Math.max(5, Math.round(fps * 0.13));
    const blink =
      autoBlink && localB >= 0 && localB < blinkDur
        ? Math.sin((localB / (blinkDur - 1)) * Math.PI)
        : 0;
    const saccStep = Math.floor(timeSec * 0.9 + phaseOffset * 2.7);
    const ex = eyeLook[0] + (Math.abs(eyeLook[0]) < 0.02 ? Math.sin(saccStep * 11.3) * 0.12 : 0);
    const ey = eyeLook[1] + (Math.abs(eyeLook[1]) < 0.02 ? Math.cos(saccStep * 6.7) * 0.06 : 0);

    drawModernVectorFace(rig.faceHandle.ctx, {
      mood,
      eyeX: ex,
      eyeY: ey,
      blink,
      mouthOpen,
      feminine: feminineFace,
      faceTime: timeSec,
      speechPhase: timeSec * 14 + phaseOffset * 5,
      irisColor,
    });
    rig.faceHandle.texture.needsUpdate = true;
  }, [
    rig,
    frame,
    fps,
    pose,
    blendFromPose,
    blendAlpha,
    mood,
    mouthOpen,
    eyeLook,
    autoBlink,
    feminineFace,
    irisColor,
    phaseOffset,
  ]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <primitive object={rig.root} />
    </group>
  );
};
