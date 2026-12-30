import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {blendPoses, evaluatePose, type PoseName} from '../animation/poses';
import {
  applyMicroLifeLayer,
  blendPosesSmooth,
  evalEyeLeadHeadFollow,
  evalFollowThroughPose,
  evalVolumePreservingSquash,
  evalZeroSlideGait,
} from '../animation/smoothMotion';
import {
  buildModernCurvedFaceMesh,
  drawModernVectorFace,
  type ModernFaceMood,
  type ModernFaceRigHandle,
} from './ModernVectorFace';
import {attachSocketItemsToRig, type SocketAttachmentSpec} from './SocketAttachments';
import {buildViralPropObject, type ViralPropId} from '../props/ViralProps3D';
import {
  BonePropPortals,
  type BoneAnchorRig,
  type CharacterBoneProps,
  type HandGripType,
} from './BonePropPortal';
import {
  applyRealisticWeightV12,
  clampElbowAngle,
  clampKneeAngle,
} from '../animation/realisticMotionV12';
import {
  createHairMaterialV21,
  getDenimTwillPBRV21,
  getFabricWeavePBRV21,
  getSoftSkinMicroPBRV21,
} from '../materials/CharacterPBRV21';

export type ModernOutfitPreset =
  | 'nicheCoat'
  | 'shirtless'
  | 'chaoticTux'
  | 'varsityJacket'
  | 'techWindbreaker'
  | 'streetHoodie'
  | 'executiveSuit'
  | 'cozyCardigan'
  | 'casualTee'
  | 'mayorTux'
  | 'summerNeon'
  // Engine V14.5 Feminine & Formal Outfits
  | 'weddingGown'
  | 'chicDress'
  | 'cashierApron'
  | 'weddingTux'
  // Engine V16 Soccer / Football Kits
  | 'messiJersey'
  | 'ronaldoJersey'
  | 'refereeKit'
  // Engine V22 Turkish Süper Lig Football Kits (Native Bone-Welded!)
  | 'gsTrainingKit'
  | 'gsMatchKit'
  | 'fbMatchKit'
  | 'bjkMatchKit'
  | 'amedMatchKit'
  | 'realMadridKit'
  | 'icardiBackKit'
  // Engine V26 European Club Transfer Kits (PSG, Chelsea, Inter Milan!)
  | 'psgMatchKit'
  | 'chelseaMatchKit'
  | 'interMatchKit'
  // Engine V17 Pro Fighter Kits (Mike Tyson, Conor McGregor, Khamzat Chimaev)
  | 'tysonBoxing'
  | 'mcgregorMma'
  | 'chimaevMma';

export type ModernBodyMutation =
  | 'normal'
  | 'tinyGoblin'
  | 'giantTower'
  | 'longNeckGiraffe'
  | 'wideChonk'
  | 'bigHeadBobble'
  | 'floatingGhost';

export type ModernHeadwearPreset =
  | 'glassesMessy'
  | 'messyNoGlasses'
  | 'bucketHat'
  | 'trafficCone'
  | 'propellerHat'
  | 'pigeonOnHead'
  | 'headphonesQuiff'
  | 'backwardsCap'
  | 'starBeanie'
  | 'cap'
  | 'shortQuiff'
  | 'messyModern'
  | 'grandmaBun'
  | 'goldenCrown'
  // Engine V11 Weird/Unhinged Headwear
  | 'tvHead'
  | 'toasterHead'
  | 'sharkSneakerHat'
  | 'toiletPlunger'
  | 'tinfoilHat'
  | 'catOnHead'
  | 'italianChef'
  // Engine V14.5 Feminine Sculpted Hairstyles
  | 'longWavyHair'
  | 'highPonytail'
  | 'shoulderBob'
  | 'none';

export interface ModernRobloxCharacterProps {
  outfitPreset?: ModernOutfitPreset;
  headwear?: ModernHeadwearPreset;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  skinColor?: string;
  /** Optional crisp vector print on front of hoodie/tee (e.g. "in this town!") */
  chestPrint?: string | null;
  pose?: PoseName;
  blendFromPose?: PoseName | null;
  blendAlpha?: number;
  phaseOffset?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Minimalist modern vector face mood */
  mood?: ModernFaceMood;
  eyeLook?: [number, number];
  autoBlink?: boolean;
  winkRightEye?: boolean;
  mouthOpen?: number;
  speechGestures?: boolean;
  wearingShades?: boolean;
  /** Engine V7/V9 bone-welded props & smooth motion physics */
  socketAttachments?: SocketAttachmentSpec[];
  rightHandProp?: ViralPropId | null;
  leftHandProp?: ViralPropId | null;
  headProp?: ViralPropId | null;
  smoothPhysics?: boolean;
  autoGaitDistance?: number;
  autoGaitSpeed?: number;
  volumeSquashY?: number;
  squashStretch?: number;
  headLookAtYaw?: number;
  headLookAtPitch?: number;
  gazeTarget?: {yaw: number; pitch: number; elapsedSec: number} | null;
  /** Engine V11: Weird/absurd body proportion mutation (always foot-anchored at y=0!) */
  bodyMutation?: ModernBodyMutation;
  /** Engine V12: Mount ANY custom React 3D prop directly inside live rig bones (zero floating!) */
  boneProps?: CharacterBoneProps;
  /** Engine V12: Hand grip orientation preset for `boneProps.rightHand` */
  rightHandGrip?: HandGripType;
  /** Engine V12: Hand grip orientation preset for `boneProps.leftHand` */
  leftHandGrip?: HandGripType;
  /** Engine V14.5: Feminine curved eyelashes, blush, delicate brows & lip tint */
  feminineFace?: boolean;
  /** Engine V14.5: Custom hair color for sculpted hairstyles */
  hairColor?: string;
  /** Engine V17: Iconic fighter face tattoos & beard styles */
  faceTattoo?: 'mikeTyson';
  beardStyle?: 'gingerFull' | 'chimaevChinstrap';
  /** Engine V19: Optional rich iris tint for realistic 1024px eyes */
  irisColor?: string;
  /** Engine V21: Show soft sculpted 3D ears (auto-disabled for headwear covering sides) */
  showEars?: boolean;
  /** Engine V24: Optional jersey number override for football kits (e.g. '11' for Greenwood!) */
  jerseyNumber?: string;
}

const chestDecalCache = new Map<string, THREE.CanvasTexture>();

/** Crisp, star-free big athletic jersey number texture (e.g. "10" for Messi Argentina kit!) */
function getJerseyNumberTexture(num: string, fillColor = '#0f172a', strokeColor = '#ffffff'): THREE.CanvasTexture {
  const key = `jersey|${num}|${fillColor}|${strokeColor}`;
  const existing = chestDecalCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  ctx.font = '900 280px "Arial Black", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 28;
  ctx.lineJoin = 'round';
  ctx.strokeText(num, 256, 266);
  ctx.fillStyle = fillColor;
  ctx.fillText(num, 256, 266);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  chestDecalCache.set(key, tex);
  return tex;
}

/** Engine V17 Procedural Conor McGregor Iconic Chest Gorilla + Crown Tattoo Decal */
function getMcGregorChestTattooTexture(): THREE.CanvasTexture {
  const key = 'mcgregor_chest_tattoo_v17';
  const existing = chestDecalCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  // Dark stylized chest gorilla silhouette + golden crown + "NOTORIOUS" belly script
  ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.lineWidth = 10;
  // Gorilla head silhouette
  ctx.beginPath();
  ctx.ellipse(256, 224, 96, 108, 0, 0, Math.PI * 2);
  ctx.fill();
  // Roaring jaw highlight
  ctx.fillStyle = 'rgba(185, 28, 28, 0.85)';
  ctx.beginPath();
  ctx.ellipse(256, 268, 48, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  // Fierce eyes
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(218, 200, 12, 0, Math.PI * 2);
  ctx.arc(294, 200, 12, 0, Math.PI * 2);
  ctx.fill();
  // Golden Crown sitting on gorilla's head
  ctx.fillStyle = '#ca8a04';
  ctx.beginPath();
  ctx.moveTo(192, 134);
  ctx.lineTo(204, 86);
  ctx.lineTo(234, 114);
  ctx.lineTo(256, 76);
  ctx.lineTo(278, 114);
  ctx.lineTo(308, 86);
  ctx.lineTo(320, 134);
  ctx.closePath();
  ctx.fill();
  // Belly script banner
  ctx.font = '900 44px "Arial Black", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillText('MCGREGOR', 256, 412);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  chestDecalCache.set(key, tex);
  return tex;
}

function getChestPrintTexture(text: string, accentColor: string): THREE.CanvasTexture {
  const key = `${text}|${accentColor}`;
  const existing = chestDecalCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  // Cute scattered mini stars (matching @larpniverse hoodie vibe!)
  const stars = [
    [95, 130, 12, accentColor],
    [418, 145, 10, '#f472b6'],
    [130, 340, 9, '#93c5fd'],
    [395, 310, 13, accentColor],
    [256, 118, 10, '#fde047'],
    [88, 250, 8, '#ffffff'],
    [426, 232, 9, '#fde047'],
  ] as const;

  for (const [sx, sy, sr, col] of stars) {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? sr : sr * 0.45;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = sx + Math.cos(a) * r;
      const py = sy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Crisp vector title print across chest
  ctx.font = '900 62px "Trebuchet MS", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accentColor;
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 8;
  ctx.strokeText(text, 256, 256);
  ctx.fillText(text, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  chestDecalCache.set(key, tex);
  return tex;
}

function getTurkishKitDecalTexture(
  kind: 'gsSixt' | 'gsCrest7' | 'fbCrest10' | 'bjkCrest10' | 'icardi9',
  numOverride?: string,
): THREE.CanvasTexture {
  const numStr = numOverride ?? (kind === 'gsCrest7' ? '7' : kind === 'icardi9' ? '9' : '10');
  const key = `tr_kit_${kind}_${numStr}`;
  const cached = chestDecalCache.get(key);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (kind === 'gsSixt') {
    ctx.fillStyle = '#facc15';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(320 + i * 24, 110, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(356, 162, 34, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.font = '900 36px Georgia, serif';
    ctx.fillText('GS', 356, 166);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 124px "Arial Black", sans-serif';
    ctx.fillText('SIXT', 256, 326);
  } else if (kind === 'gsCrest7') {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(358, 128, 34, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 34px Georgia, serif';
    ctx.fillText('GS', 358, 132);
    ctx.font = '900 205px "Arial Black", sans-serif';
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeText(numStr, 256, 336);
    ctx.fillStyle = '#111827';
    ctx.fillText(numStr, 256, 336);
  } else if (kind === 'fbCrest10') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(362, 126, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#172554';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(362, 126, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(362, 132, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '900 176px "Arial Black", sans-serif';
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#0f172a';
    ctx.strokeText(numStr, 256, 336);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(numStr, 256, 336);
  } else if (kind === 'bjkCrest10') {
    // Classic Beşiktaş J.K. Black-White-Red Shield Crest on upper chest
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(326, 84, 72, 86, 14);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 7;
    ctx.stroke();
    // Black left/right stripes inside shield
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(333, 92, 16, 70);
    ctx.fillRect(375, 92, 16, 70);
    // Iconic red Turkish star badge in center of shield
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(362, 127, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 17px "Arial Black", sans-serif';
    ctx.fillText('★', 362, 129);
    // Bold crisp jersey number on chest (high contrast crimson-gold outline + white fill!)
    ctx.font = '900 178px "Arial Black", sans-serif';
    ctx.lineWidth = 16;
    ctx.strokeStyle = '#090d16';
    ctx.strokeText(numStr, 256, 336);
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(numStr, 256, 336);
  } else {
    ctx.fillStyle = '#7f1d1d';
    ctx.font = '900 250px "Arial Black", sans-serif';
    ctx.fillText('9', 256, 238);
    ctx.font = '900 66px "Arial Black", sans-serif';
    ctx.fillText('ICARDI', 256, 408);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  chestDecalCache.set(key, tex);
  return tex;
}

/**
 * Engine V13: Smooth 36-segment rounded dome/jaw Roblox head geometry (radius 0.62 flush with curved vector face!).
 */
function buildBeveledRobloxHeadGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.62),
    new THREE.Vector2(0.36, -0.62),
    new THREE.Vector2(0.50, -0.57),
    new THREE.Vector2(0.58, -0.46),
    new THREE.Vector2(0.618, -0.30),
    new THREE.Vector2(0.62, 0.0),
    new THREE.Vector2(0.618, 0.30),
    new THREE.Vector2(0.58, 0.46),
    new THREE.Vector2(0.48, 0.58),
    new THREE.Vector2(0.32, 0.63),
    new THREE.Vector2(0.0, 0.64),
  ];
  return new THREE.LatheGeometry(pts, 36);
}

/**
 * Builds a crisp 5-point 3D golden star mesh for the iconic starBeanie.
 */
function buildStarBadgeMesh(color: string): THREE.Mesh {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.16 : 0.07;
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geom = new THREE.ExtrudeGeometry(shape, {depth: 0.05, bevelEnabled: false});
  const mesh = new THREE.Mesh(
    geom,
    new THREE.MeshStandardMaterial({color, roughness: 0.35, metalness: 0.25}),
  );
  mesh.castShadow = true;
  return mesh;
}

interface ModernRigBuilt extends BoneAnchorRig {
  root: THREE.Group;
  torso: THREE.Group;
  neck: THREE.Group;
  hairMount: THREE.Group;
  lShoulder: THREE.Group;
  rShoulder: THREE.Group;
  lElbow: THREE.Group;
  rElbow: THREE.Group;
  lHip: THREE.Group;
  rHip: THREE.Group;
  lKnee: THREE.Group;
  rKnee: THREE.Group;
  skirtPivot: THREE.Group | null;
  faceHandle: ModernFaceRigHandle;
}

function buildModernRig(opts: {
  outfitPreset: ModernOutfitPreset;
  headwear: ModernHeadwearPreset;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  skinColor: string;
  hairColor: string;
  chestPrint: string | null;
  wearingShades: boolean;
  socketAttachments: SocketAttachmentSpec[];
  rightHandProp: ViralPropId | null;
  leftHandProp: ViralPropId | null;
  headProp: ViralPropId | null;
  bodyMutation: ModernBodyMutation;
  showEars: boolean;
  jerseyNumber?: string;
}): ModernRigBuilt {
  const root = new THREE.Group();
  root.name = 'ModernRobloxRoot';

  const matte = (color: string, roughness = 0.64, metalness = 0.03) =>
    new THREE.MeshStandardMaterial({color, roughness, metalness});

  // Engine V21 Cinema PBR Materials: Procedural fabric weave, denim twill & warm Pixar subsurface-feel skin!
  const skinPbr = getSoftSkinMicroPBRV21();
  const fabricPbr = getFabricWeavePBRV21();
  const denimPbr = getDenimTwillPBRV21();

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: opts.skinColor,
    roughness: 0.44,
    metalness: 0.01,
    bumpMap: skinPbr.bumpMap,
    bumpScale: 0.006,
    roughnessMap: skinPbr.roughnessMap,
    clearcoat: 0.22,
    clearcoatRoughness: 0.42,
    sheen: 0.24,
    sheenRoughness: 0.62,
    sheenColor: new THREE.Color('#ffcab0'),
  });
  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: opts.primaryColor,
    roughness: 0.78,
    metalness: 0.02,
    bumpMap: fabricPbr.bumpMap,
    bumpScale: 0.018,
    roughnessMap: fabricPbr.roughnessMap,
    sheen: 0.48,
    sheenRoughness: 0.68,
    sheenColor: new THREE.Color('#ffffff'),
  });
  const pantsMat = new THREE.MeshPhysicalMaterial({
    color: opts.secondaryColor,
    roughness: 0.82,
    metalness: 0.02,
    bumpMap: denimPbr.bumpMap,
    bumpScale: 0.02,
    roughnessMap: denimPbr.roughnessMap,
    sheen: 0.3,
    sheenRoughness: 0.78,
    sheenColor: new THREE.Color('#e2e8f0'),
  });
  const accentMat = new THREE.MeshPhysicalMaterial({
    color: opts.accentColor,
    roughness: 0.42,
    metalness: 0.08,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
  });
  const whiteMat = new THREE.MeshPhysicalMaterial({
    color: '#f8fafc',
    roughness: 0.38,
    metalness: 0.04,
    clearcoat: 0.28,
    clearcoatRoughness: 0.3,
  });
  const darkMat = new THREE.MeshPhysicalMaterial({
    color: '#1e293b',
    roughness: 0.46,
    metalness: 0.08,
    clearcoat: 0.3,
    clearcoatRoughness: 0.32,
  });

  // Torso pivot sits cleanly at y = 2.86 (soles at y = 0!)
  const torso = new THREE.Group();
  torso.name = 'Torso';
  torso.position.set(0, 2.86, 0);
  root.add(torso);

  // Engine V13 / V14.5 Ultra-Rounded sleek torso (slightly slimmer feminine bodice for dresses/apron!)
  const isFeminineOutfit =
    opts.outfitPreset === 'weddingGown' ||
    opts.outfitPreset === 'chicDress' ||
    opts.outfitPreset === 'cashierApron';
  const torsoMat =
    opts.outfitPreset === 'shirtless' || opts.outfitPreset === 'mcgregorMma'
      ? skinMat
      : opts.outfitPreset === 'cashierApron'
        ? whiteMat
        : primaryMat;
  const torsoMesh = new THREE.Mesh(
    new RoundedBoxGeometry(
      isFeminineOutfit ? 1.56 : 1.72,
      isFeminineOutfit ? 1.82 : 1.88,
      isFeminineOutfit ? 0.84 : 0.9,
      5,
      0.17,
    ),
    torsoMat,
  );
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torso.add(torsoMesh);

  let skirtPivot: THREE.Group | null = null;

  // Engine V12 Torso Bone Mounts (ChestFront & Back)
  const chestFrontMount = new THREE.Group();
  chestFrontMount.name = 'ChestFrontMount';
  chestFrontMount.position.set(0, 0.02, 0.50);
  torso.add(chestFrontMount);

  const backMount = new THREE.Group();
  backMount.name = 'BackMount';
  backMount.position.set(0, 0.02, -0.52);
  torso.add(backMount);

  // Real 3D Layered Outfit Details!
  if (opts.outfitPreset === 'shirtless') {
    // Athletic stylized torso definition (clean, family-friendly David Goggins training look)
    const shadeMat = matte('#d6a880', 0.58, 0.04);
    for (const px of [-0.38, 0.38]) {
      const pec = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.44, 0.08, 3, 0.03), shadeMat);
      pec.position.set(px, 0.36, 0.45);
      torso.add(pec);
    }
    for (const ay of [-0.08, -0.34, -0.58]) {
      for (const ax of [-0.22, 0.22]) {
        const ab = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.18, 0.06, 2, 0.025), shadeMat);
        ab.position.set(ax, ay, 0.45);
        torso.add(ab);
      }
    }
    // Athletic shorts waistband at bottom of torso
    const band = new THREE.Mesh(new RoundedBoxGeometry(1.86, 0.22, 0.96, 2, 0.04), pantsMat);
    band.position.set(0, -0.86, 0);
    torso.add(band);
  } else if (opts.outfitPreset === 'nicheCoat') {
    // Characteristic indie/niche human narrator: open camel/olive overshirt-coat over dark turtleneck + subtle silver chain
    const turtleneck = new THREE.Mesh(new RoundedBoxGeometry(0.84, 1.88, 0.1, 2, 0.03), darkMat);
    turtleneck.position.set(0, 0.02, 0.44);
    torso.add(turtleneck);
    // Cozy raised turtleneck collar ring
    const neckCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.22, 18), darkMat);
    neckCollar.position.set(0, 0.96, 0);
    torso.add(neckCollar);
    // Subtle open coat lapels flanking the turtleneck
    for (const lx of [-0.52, 0.52]) {
      const lapel = new THREE.Mesh(new RoundedBoxGeometry(0.24, 1.78, 0.1, 2, 0.03), primaryMat);
      lapel.position.set(lx, -0.02, 0.46);
      torso.add(lapel);
    }
    // Minimalist silver chain accent over the black turtleneck
    const chain = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.024, 8, 20, Math.PI),
      new THREE.MeshStandardMaterial({color: '#e2e8f0', roughness: 0.25, metalness: 0.85}),
    );
    chain.position.set(0, 0.56, 0.5);
    chain.rotation.z = Math.PI;
    torso.add(chain);
    // Single minimalist brass coat button + chest pocket flap
    const pocketFlap = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.12, 0.06, 2, 0.02), accentMat);
    pocketFlap.position.set(0.56, 0.28, 0.49);
    torso.add(pocketFlap);
  } else if (opts.outfitPreset === 'chaoticTux') {
    // Absurd comedy mascot: bright formal jacket + COMICALLY GIANT 3D BOWTIE + mismatched buttons!
    const shirt = new THREE.Mesh(new RoundedBoxGeometry(0.68, 1.48, 0.1, 2, 0.02), whiteMat);
    shirt.position.set(0, 0.16, 0.44);
    torso.add(shirt);
    // Comically oversized 3D crimson/neon bowtie
    const bowMat = matte('#ef4444', 0.42, 0.12);
    const bowL = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.34, 0.14, 2, 0.05), bowMat);
    bowL.position.set(-0.34, 0.68, 0.54);
    bowL.rotation.z = -0.22;
    const bowR = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.34, 0.14, 2, 0.05), bowMat);
    bowR.position.set(0.34, 0.68, 0.54);
    bowR.rotation.z = 0.22;
    const bowKnot = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.22, 0.18, 2, 0.05), accentMat);
    bowKnot.position.set(0, 0.68, 0.56);
    torso.add(bowL, bowR, bowKnot);
    // Oversized goofy gold buttons
    for (const by of [0.12, -0.34]) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), accentMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0, by, 0.5);
      torso.add(btn);
    }
    // Bright neon pocket handkerchief sticking way out
    const hanky = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.26, 0.07, 2, 0.02), accentMat);
    hanky.position.set(0.54, 0.36, 0.48);
    hanky.rotation.z = 0.28;
    torso.add(hanky);
  } else if (opts.outfitPreset === 'varsityJacket') {
    // Original two-tone varsity bomber jacket: crisp white snap placket, collar/hem trim & chest patch
    const placket = new THREE.Mesh(new RoundedBoxGeometry(0.24, 1.86, 0.08, 2, 0.03), whiteMat);
    placket.position.set(0, 0, 0.45);
    torso.add(placket);
    for (const by of [0.58, 0.22, -0.14, -0.5]) {
      const snap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.06, 10), accentMat);
      snap.rotation.x = Math.PI / 2;
      snap.position.set(0, by, 0.49);
      torso.add(snap);
    }
    // Ribbed bottom hem stripe
    const hem = new THREE.Mesh(new RoundedBoxGeometry(1.86, 0.2, 0.96, 2, 0.04), accentMat);
    hem.position.set(0, -0.84, 0);
    torso.add(hem);
    // Clean geometric diamond emblem on left chest (no copied text/stars!)
    const badge = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.32, 0.06, 2, 0.03), accentMat);
    badge.position.set(0.46, 0.38, 0.46);
    badge.rotation.z = Math.PI / 4;
    torso.add(badge);
    // Side welt pockets
    for (const px of [-0.52, 0.52]) {
      const p = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.1, 0.08, 2, 0.02), whiteMat);
      p.position.set(px, -0.38, 0.45);
      p.rotation.z = px < 0 ? 0.35 : -0.35;
      torso.add(p);
    }
  } else if (opts.outfitPreset === 'techWindbreaker') {
    // Modern colorblock streetwear windbreaker with center zip
    const upperBlock = new THREE.Mesh(new RoundedBoxGeometry(1.85, 0.78, 0.95, 3, 0.08), accentMat);
    upperBlock.position.set(0, 0.56, 0);
    torso.add(upperBlock);
    const zip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.84, 0.06), darkMat);
    zip.position.set(0, 0, 0.46);
    torso.add(zip);
    const pull = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.08), whiteMat);
    pull.position.set(0, 0.62, 0.49);
    torso.add(pull);
  } else if (opts.outfitPreset === 'streetHoodie') {
    // 3D front kangaroo pocket
    const pocket = new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.56, 0.14, 3, 0.05), primaryMat);
    pocket.position.set(0, -0.52, 0.44);
    pocket.castShadow = true;
    torso.add(pocket);

    // 3D bunched hood behind collar
    const hood = new THREE.Mesh(new RoundedBoxGeometry(1.22, 0.44, 0.48, 3, 0.14), primaryMat);
    hood.position.set(0, 0.88, -0.32);
    hood.castShadow = true;
    torso.add(hood);

    // 3D dual drawstrings with aglet tips
    for (const dx of [-0.24, 0.24]) {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.62, 8), accentMat);
      cord.position.set(dx, 0.56, 0.49);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), accentMat);
      tip.position.set(dx, 0.24, 0.49);
      torso.add(cord, tip);
    }

    // Optional crisp vector chest print ("in this town!" + stars)
    if (opts.chestPrint) {
      const tex = getChestPrintTexture(opts.chestPrint, opts.accentColor);
      const printPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(1.58, 1.48),
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
      );
      printPlane.position.set(0, 0.05, 0.472);
      torso.add(printPlane);
    }
  } else if (opts.outfitPreset === 'executiveSuit' || opts.outfitPreset === 'mayorTux') {
    // Crisp white shirt V-front
    const shirt = new THREE.Mesh(new RoundedBoxGeometry(0.66, 1.4, 0.1, 2, 0.02), whiteMat);
    shirt.position.set(0, 0.2, 0.44);
    torso.add(shirt);
    // 3D Tie or Bowtie
    if (opts.outfitPreset === 'mayorTux') {
      const bowL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), accentMat);
      bowL.position.set(-0.14, 0.74, 0.51);
      bowL.rotation.z = -0.25;
      const bowR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), accentMat);
      bowR.position.set(0.14, 0.74, 0.51);
      bowR.rotation.z = 0.25;
      torso.add(bowL, bowR);
    } else {
      const tie = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.96, 0.08, 2, 0.02), accentMat);
      tie.position.set(0, 0.26, 0.5);
      torso.add(tie);
    }
    // Pocket square
    const sq = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.06), whiteMat);
    sq.position.set(0.54, 0.36, 0.47);
    torso.add(sq);
  } else if (opts.outfitPreset === 'cozyCardigan') {
    const inner = new THREE.Mesh(new RoundedBoxGeometry(0.76, 1.82, 0.08, 2, 0.02), whiteMat);
    inner.position.set(0, 0, 0.44);
    torso.add(inner);
    for (const by of [0.35, -0.05, -0.45]) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 10), accentMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0.22, by, 0.49);
      torso.add(btn);
    }
  } else if (opts.outfitPreset === 'summerNeon') {
    const stripe = new THREE.Mesh(new RoundedBoxGeometry(1.86, 0.32, 0.95, 2, 0.04), accentMat);
    stripe.position.set(0, 0.12, 0);
    torso.add(stripe);
  } else if (opts.outfitPreset === 'weddingGown') {
    // Engine V14.5 Sculpted Fairytale 3D Wedding Gown: sweetheart lace neckline, pearl necklace, satin waist sash + back bow & wide flared A-line skirt!
    const bridalSatin = new THREE.MeshPhysicalMaterial({
      color: opts.primaryColor,
      roughness: 0.36,
      metalness: 0.02,
      sheen: 0.5,
      sheenRoughness: 0.65,
      clearcoat: 0.18,
      clearcoatRoughness: 0.42,
      side: THREE.DoubleSide,
    });
    const tulleMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.42,
      metalness: 0.01,
      sheen: 0.65,
      sheenRoughness: 0.55,
      side: THREE.DoubleSide,
    });
    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: '#fffbeb',
      roughness: 0.14,
      metalness: 0.12,
      clearcoat: 0.95,
    });

    // Subtle bare collarbone neckline panel at top of chest for feminine sweetheart silhouette
    const necklineSkin = new THREE.Mesh(new RoundedBoxGeometry(0.96, 0.34, 0.1, 3, 0.05), skinMat);
    necklineSkin.position.set(0, 0.76, 0.39);
    torso.add(necklineSkin);

    // Delicate sweetheart bodice lace trim curves
    for (const side of [-1, 1]) {
      const sweetArc = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 16, Math.PI), tulleMat);
      sweetArc.position.set(side * 0.23, 0.56, 0.43);
      torso.add(sweetArc);
    }

    // String of 7 glossy white bridal pearls around neckline
    for (let pi = -3; pi <= 3; pi++) {
      const angle = (pi / 3) * 0.85;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), pearlMat);
      pearl.position.set(Math.sin(angle) * 0.38, 0.78 - Math.cos(angle) * 0.14, 0.45);
      torso.add(pearl);
    }

    // Satin ribbon waist sash + 3D back bow with trailing ribbon tails
    const sash = new THREE.Mesh(new RoundedBoxGeometry(1.66, 0.24, 0.94, 4, 0.08), accentMat);
    sash.position.set(0, -0.72, 0);
    sash.castShadow = true;
    torso.add(sash);
    for (const side of [-1, 1]) {
      const bowLoop = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.24, 0.14, 3, 0.07), accentMat);
      bowLoop.position.set(side * 0.24, -0.72, -0.52);
      bowLoop.rotation.z = side * 0.24;
      const bowTail = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.56, 0.06, 2, 0.02), accentMat);
      bowTail.position.set(side * 0.16, -1.06, -0.52);
      bowTail.rotation.z = -side * 0.18;
      torso.add(bowLoop, bowTail);
    }

    // Wide sculpted A-line ballgown skirt anchored at waist (generous inner radius prevents leg clipping while running!)
    skirtPivot = new THREE.Group();
    skirtPivot.name = 'WeddingGownSkirt';
    skirtPivot.position.set(0, -0.74, 0);
    torso.add(skirtPivot);

    // Profile ordered BOTTOM-TO-TOP so Three.js LatheGeometry normals face OUTWARD (100% solid opaque gown!)
    const skirtProfile: THREE.Vector2[] = [
      new THREE.Vector2(1.48, -1.78),
      new THREE.Vector2(1.62, -1.8),
      new THREE.Vector2(1.58, -1.52),
      new THREE.Vector2(1.42, -1.06),
      new THREE.Vector2(1.18, -0.58),
      new THREE.Vector2(0.95, -0.2),
      new THREE.Vector2(0.84, 0.0),
    ];
    const mainSkirt = new THREE.Mesh(new THREE.LatheGeometry(skirtProfile, 32), bridalSatin);
    mainSkirt.scale.set(1.02, 1.0, 0.9);
    mainSkirt.castShadow = true;
    mainSkirt.receiveShadow = true;
    skirtPivot.add(mainSkirt);

    // Sculpted layered upper tulle peplum overskirt & plush scalloped hem ruffle flush on skirt edge
    const peplum = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 1.24, 0.58, 28, 1, true), tulleMat);
    peplum.position.set(0, -0.29, 0);
    peplum.scale.set(1.04, 1.0, 0.92);
    skirtPivot.add(peplum);

    const hemRuffle = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.095, 10, 32), tulleMat);
    hemRuffle.rotation.x = Math.PI / 2;
    hemRuffle.position.set(0, -1.76, 0);
    hemRuffle.scale.set(1.02, 0.9, 1.0);
    hemRuffle.castShadow = true;
    skirtPivot.add(hemRuffle);
  } else if (opts.outfitPreset === 'chicDress') {
    // Engine V14.5 Chic Feminine Designer Dress (Rich Girl / Stylish Town Ladies)
    const goldMat = new THREE.MeshStandardMaterial({color: '#facc15', roughness: 0.22, metalness: 0.88});
    const necklineSkin = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.3, 0.1, 3, 0.05), skinMat);
    necklineSkin.position.set(0, 0.76, 0.39);
    torso.add(necklineSkin);

    // Golden designer chain + heart pendant
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 8, 20, Math.PI), goldMat);
    chain.position.set(0, 0.72, 0.44);
    chain.rotation.z = Math.PI;
    const pendant = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), goldMat);
    pendant.position.set(0, 0.44, 0.46);
    torso.add(chain, pendant);

    // Sleek waist belt + golden rectangular buckle
    const belt = new THREE.Mesh(new RoundedBoxGeometry(1.64, 0.2, 0.92, 3, 0.05), accentMat);
    belt.position.set(0, -0.68, 0);
    const buckle = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.24, 0.1, 2, 0.03), goldMat);
    buckle.position.set(0, -0.68, 0.46);
    torso.add(belt, buckle);

    // Flared knee-length skater skirt anchored at waist (BOTTOM-TO-TOP profile + DoubleSide -> 100% solid opaque!)
    const chicSkirtMat = new THREE.MeshPhysicalMaterial({
      color: opts.primaryColor,
      roughness: 0.68,
      metalness: 0.02,
      sheen: 0.3,
      sheenRoughness: 0.8,
      side: THREE.DoubleSide,
    });
    skirtPivot = new THREE.Group();
    skirtPivot.name = 'ChicDressSkirt';
    skirtPivot.position.set(0, -0.72, 0);
    torso.add(skirtPivot);

    const skaterProfile: THREE.Vector2[] = [
      new THREE.Vector2(1.16, -0.98),
      new THREE.Vector2(1.24, -0.94),
      new THREE.Vector2(1.06, -0.46),
      new THREE.Vector2(0.82, 0.0),
    ];
    const skaterSkirt = new THREE.Mesh(new THREE.LatheGeometry(skaterProfile, 28), chicSkirtMat);
    skaterSkirt.scale.set(1.02, 1.0, 0.9);
    skaterSkirt.castShadow = true;
    skaterSkirt.receiveShadow = true;
    skirtPivot.add(skaterSkirt);

    const hemTrim = new THREE.Mesh(new THREE.TorusGeometry(1.21, 0.055, 8, 28), accentMat);
    hemTrim.rotation.x = Math.PI / 2;
    hemTrim.position.set(0, -0.95, 0);
    hemTrim.scale.set(1.02, 0.9, 1.0);
    skirtPivot.add(hemTrim);
  } else if (opts.outfitPreset === 'cashierApron') {
    // Engine V14.5 Supermarket Cashier: crisp white blouse + bright green grocery bib apron + name badge!
    const apronBib = new THREE.Mesh(new RoundedBoxGeometry(1.28, 1.46, 0.12, 3, 0.04), primaryMat);
    apronBib.position.set(0, -0.14, 0.41);
    apronBib.castShadow = true;
    torso.add(apronBib);
    // Waist apron tie wrap
    const apronTie = new THREE.Mesh(new RoundedBoxGeometry(1.64, 0.18, 0.9, 3, 0.04), primaryMat);
    apronTie.position.set(0, -0.66, 0);
    torso.add(apronTie);
    // Neck loop strap
    const neckLoop = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 8, 16, Math.PI), primaryMat);
    neckLoop.position.set(0, 0.62, 0.36);
    torso.add(neckLoop);
    // Front pocket + crisp yellow/gold cashier name tag on left chest
    const apronPocket = new THREE.Mesh(new RoundedBoxGeometry(0.88, 0.4, 0.08, 2, 0.03), primaryMat);
    apronPocket.position.set(0, -0.46, 0.47);
    const nameBadge = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.18, 0.05, 2, 0.02), accentMat);
    nameBadge.position.set(0.36, 0.28, 0.48);
    torso.add(apronPocket, nameBadge);
  } else if (opts.outfitPreset === 'weddingTux') {
    // Engine V14.5 Sleek Formal Black Wedding Tuxedo (clean tailored lapels, proportional bow tie, ZERO clown shoes!)
    const satinLapelMat = new THREE.MeshPhysicalMaterial({
      color: '#090d16',
      roughness: 0.22,
      metalness: 0.15,
      clearcoat: 0.6,
    });
    // Crisp white dress shirt V-front
    const shirt = new THREE.Mesh(new RoundedBoxGeometry(0.68, 1.54, 0.1, 2, 0.02), whiteMat);
    shirt.position.set(0, 0.16, 0.44);
    torso.add(shirt);
    // Tailored satin peak lapels flanking the white shirt
    for (const side of [-1, 1]) {
      const lapel = new THREE.Mesh(new RoundedBoxGeometry(0.24, 1.24, 0.1, 2, 0.03), satinLapelMat);
      lapel.position.set(side * 0.42, 0.26, 0.46);
      lapel.rotation.z = side * 0.14;
      torso.add(lapel);
    }
    // Neat proportional black satin bow tie
    const bowL = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.14, 0.08, 2, 0.03), satinLapelMat);
    bowL.position.set(-0.14, 0.74, 0.51);
    bowL.rotation.z = -0.22;
    const bowR = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.14, 0.08, 2, 0.03), satinLapelMat);
    bowR.position.set(0.14, 0.74, 0.51);
    bowR.rotation.z = 0.22;
    const bowKnot = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.1, 0.1, 2, 0.03), satinLapelMat);
    bowKnot.position.set(0, 0.74, 0.52);
    torso.add(bowL, bowR, bowKnot);
    // Tiny formal tuxedo shirt studs
    for (const by of [0.42, 0.16, -0.1]) {
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), satinLapelMat);
      stud.position.set(0, by, 0.5);
      torso.add(stud);
    }
    // Crisp white pocket square + small rose boutonniere on left lapel
    const sq = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.1, 0.06, 2, 0.02), whiteMat);
    sq.position.set(0.52, 0.34, 0.48);
    const rose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), matte('#f43f5e', 0.45));
    rose.position.set(-0.44, 0.42, 0.52);
    torso.add(sq, rose);
  } else if (opts.outfitPreset === 'messiJersey') {
    // Engine V16 Iconic Argentina Sky-Blue & White Striped #10 Soccer Jersey!
    const skyStripeMat = matte('#38bdf8', 0.55);
    const goldCrestMat = new THREE.MeshStandardMaterial({color: '#facc15', roughness: 0.25, metalness: 0.8});
    // Vertical sky-blue stripes wrapping front & back over crisp white torso
    for (const sx of [-0.52, 0, 0.52]) {
      const fStripe = new THREE.Mesh(new RoundedBoxGeometry(0.3, 1.84, 0.08, 2, 0.02), skyStripeMat);
      fStripe.position.set(sx, 0, 0.44);
      const bStripe = new THREE.Mesh(new RoundedBoxGeometry(0.3, 1.84, 0.08, 2, 0.02), skyStripeMat);
      bStripe.position.set(sx, 0, -0.44);
      torso.add(fStripe, bStripe);
    }
    // Crisp dark collar trim + golden 3-star crest on left chest
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.16, 18), darkMat);
    collar.position.set(0, 0.92, 0);
    const crest = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.28, 0.05, 2, 0.03), goldCrestMat);
    crest.position.set(0.46, 0.42, 0.48);
    torso.add(collar, crest);

    // Bold crisp "10" front & back athletic jersey number decal (ZERO random dots/stars!)
    const numTex = getJerseyNumberTexture('10', '#0f172a', '#ffffff');
    for (const [pz, ry] of [
      [0.495, 0],
      [-0.495, Math.PI],
    ] as const) {
      const numPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(1.18, 1.18),
        new THREE.MeshBasicMaterial({
          map: numTex,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -3,
        }),
      );
      numPlane.position.set(0, -0.06, pz);
      numPlane.rotation.y = ry;
      torso.add(numPlane);
    }
  } else if (opts.outfitPreset === 'ronaldoJersey') {
    // Engine V16.5 Iconic Portugal Crimson-Red & Emerald-Green #7 Ronaldo Soccer Jersey!
    const greenTrimMat = matte('#15803d', 0.52);
    const goldCrestMat = new THREE.MeshStandardMaterial({color: '#facc15', roughness: 0.25, metalness: 0.8});
    // Emerald-green lower hem band + collar trim
    const lowerHem = new THREE.Mesh(new RoundedBoxGeometry(1.78, 0.42, 0.94, 3, 0.06), greenTrimMat);
    lowerHem.position.set(0, -0.72, 0);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.16, 18), greenTrimMat);
    collar.position.set(0, 0.92, 0);
    const crest = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.28, 0.05, 2, 0.03), goldCrestMat);
    crest.position.set(0.46, 0.42, 0.48);
    torso.add(lowerHem, collar, crest);

    // Bold crisp golden "7" front & back athletic jersey number decal (ZERO random dots/stars!)
    const numTex = getJerseyNumberTexture('7', '#facc15', '#0f172a');
    for (const [pz, ry] of [
      [0.495, 0],
      [-0.495, Math.PI],
    ] as const) {
      const numPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(1.18, 1.18),
        new THREE.MeshBasicMaterial({
          map: numTex,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -3,
        }),
      );
      numPlane.position.set(0, 0.02, pz);
      numPlane.rotation.y = ry;
      torso.add(numPlane);
    }
  } else if (opts.outfitPreset === 'gsTrainingKit') {
    // Engine V22 Native Bone-Welded GS Burgundy SIXT Training Kit!
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.16, 18), matte('#facc15', 0.55));
    collar.position.set(0, 0.92, 0);
    const decal = new THREE.Mesh(
      new THREE.PlaneGeometry(1.52, 1.52),
      new THREE.MeshBasicMaterial({
        map: getTurkishKitDecalTexture('gsSixt'),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    decal.position.set(0, -0.02, 0.495);
    torso.add(collar, decal);
  } else if (opts.outfitPreset === 'gsMatchKit') {
    // Engine V22 Native Bone-Welded Sarı-Kırmızı Parçalı #7 GS Jersey!
    const yellowHalfMat = matte('#facc15', 0.54);
    const fHalf = new THREE.Mesh(new RoundedBoxGeometry(0.84, 1.84, 0.1, 2, 0.03), yellowHalfMat);
    fHalf.position.set(0.41, 0, 0.44);
    const bHalf = new THREE.Mesh(new RoundedBoxGeometry(0.84, 1.84, 0.1, 2, 0.03), yellowHalfMat);
    bHalf.position.set(-0.41, 0, -0.44);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.16, 18), yellowHalfMat);
    collar.position.set(0, 0.92, 0);
    const gsNum = opts.jerseyNumber ?? '7';
    const frontDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(1.52, 1.52),
      new THREE.MeshBasicMaterial({
        map: getTurkishKitDecalTexture('gsCrest7', gsNum),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    frontDecal.position.set(0, -0.02, 0.505);
    const backNum = new THREE.Mesh(
      new THREE.PlaneGeometry(1.22, 1.22),
      new THREE.MeshBasicMaterial({
        map: getJerseyNumberTexture(gsNum, '#111827', '#ffffff'),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    backNum.position.set(0, -0.04, -0.505);
    backNum.rotation.y = Math.PI;
    torso.add(fHalf, bHalf, collar, frontDecal, backNum);
  } else if (opts.outfitPreset === 'fbMatchKit') {
    // Engine V22 Native Bone-Welded Sarı-Lacivert Çubuklu #10 Fenerbahçe Jersey!
    const navyStripeMat = matte('#172554', 0.52);
    for (const sx of [-0.54, 0, 0.54]) {
      const fStripe = new THREE.Mesh(new RoundedBoxGeometry(0.28, 1.84, 0.09, 2, 0.02), navyStripeMat);
      fStripe.position.set(sx, 0, 0.445);
      const bStripe = new THREE.Mesh(new RoundedBoxGeometry(0.28, 1.84, 0.09, 2, 0.02), navyStripeMat);
      bStripe.position.set(sx, 0, -0.445);
      torso.add(fStripe, bStripe);
    }
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.16, 18), navyStripeMat);
    collar.position.set(0, 0.92, 0);
    const fbNum = opts.jerseyNumber ?? '10';
    const frontDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(1.52, 1.52),
      new THREE.MeshBasicMaterial({
        map: getTurkishKitDecalTexture('fbCrest10', fbNum),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    frontDecal.position.set(0, -0.02, 0.505);
    const backNum = new THREE.Mesh(
      new THREE.PlaneGeometry(1.22, 1.22),
      new THREE.MeshBasicMaterial({
        map: getJerseyNumberTexture(fbNum, '#ffffff', '#0f172a'),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    backNum.position.set(0, -0.04, -0.505);
    backNum.rotation.y = Math.PI;
    torso.add(collar, frontDecal, backNum);
  } else if (opts.outfitPreset === 'bjkMatchKit') {
    // Engine V26 Native Bone-Welded Siyah-Beyaz Çubuklu Beşiktaş Jersey!
    const bjkBlackMat = matte('#090d16', 0.48);
    const bjkRedMat = matte('#dc2626', 0.44);
    for (const sx of [-0.54, 0, 0.54]) {
      const fStripe = new THREE.Mesh(new RoundedBoxGeometry(0.28, 1.84, 0.09, 2, 0.02), bjkBlackMat);
      fStripe.position.set(sx, 0, 0.445);
      const bStripe = new THREE.Mesh(new RoundedBoxGeometry(0.28, 1.84, 0.09, 2, 0.02), bjkBlackMat);
      bStripe.position.set(sx, 0, -0.445);
      torso.add(fStripe, bStripe);
    }
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.16, 18), bjkBlackMat);
    collar.position.set(0, 0.92, 0);
    const redCollarPiping = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.03, 8, 22), bjkRedMat);
    redCollarPiping.rotation.x = Math.PI / 2;
    redCollarPiping.position.set(0, 0.85, 0);
    const bjkNum = opts.jerseyNumber ?? '10';
    const frontDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(1.52, 1.52),
      new THREE.MeshBasicMaterial({
        map: getTurkishKitDecalTexture('bjkCrest10', bjkNum),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    frontDecal.position.set(0, -0.02, 0.505);
    const backNum = new THREE.Mesh(
      new THREE.PlaneGeometry(1.24, 1.24),
      new THREE.MeshBasicMaterial({
        map: getJerseyNumberTexture(bjkNum, '#dc2626', '#ffffff'),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    backNum.position.set(0, -0.04, -0.505);
    backNum.rotation.y = Math.PI;
    torso.add(collar, redCollarPiping, frontDecal, backNum);
  } else if (opts.outfitPreset === 'amedMatchKit') {
    // Engine V27 Native Bone-Welded Green & Red Striped Amedspor Match Jersey!
    const amedRedMat = matte('#dc2626', 0.44);
    const amedGreenMat = matte('#15803d', 0.46);
    for (const sx of [-0.54, 0, 0.54]) {
      const fStripe = new THREE.Mesh(new RoundedBoxGeometry(0.30, 1.84, 0.09, 2, 0.02), amedRedMat);
      fStripe.position.set(sx, 0, 0.445);
      const bStripe = new THREE.Mesh(new RoundedBoxGeometry(0.30, 1.84, 0.09, 2, 0.02), amedRedMat);
      bStripe.position.set(sx, 0, -0.445);
      torso.add(fStripe, bStripe);
    }
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.16, 18), amedGreenMat);
    collar.position.set(0, 0.92, 0);
    const whitePiping = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.032, 8, 22), whiteMat);
    whitePiping.rotation.x = Math.PI / 2;
    whitePiping.position.set(0, 0.85, 0);
    // Clean white-outlined crest + jersey number on chest & back
    const amedNum = opts.jerseyNumber ?? '26';
    const frontNum = new THREE.Mesh(
      new THREE.PlaneGeometry(1.12, 1.12),
      new THREE.MeshBasicMaterial({
        map: getJerseyNumberTexture(amedNum, '#ffffff', '#090d16'),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    frontNum.position.set(0, -0.05, 0.505);
    const backNum = new THREE.Mesh(
      new THREE.PlaneGeometry(1.24, 1.24),
      new THREE.MeshBasicMaterial({
        map: getJerseyNumberTexture(amedNum, '#ffffff', '#090d16'),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    backNum.position.set(0, -0.04, -0.505);
    backNum.rotation.y = Math.PI;
    torso.add(collar, whitePiping, frontNum, backNum);
  } else if (opts.outfitPreset === 'realMadridKit') {
    // Engine V27 Native Bone-Welded Real Madrid White & Gold UCL Jersey!
    const rmGoldMat = matte('#eab308', 0.36);
    const rmNavyMat = matte('#0f172a', 0.48);
    // Iconic 3-stripe shoulder trim + crisp gold collar piping
    for (const sx of [-0.74, 0.74]) {
      const trim = new THREE.Mesh(new RoundedBoxGeometry(0.14, 1.82, 0.94, 2, 0.02), rmGoldMat);
      trim.position.set(sx, 0, 0);
      torso.add(trim);
    }
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.16, 18), rmNavyMat);
    collar.position.set(0, 0.92, 0);
    const goldPiping = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.035, 8, 22), rmGoldMat);
    goldPiping.rotation.x = Math.PI / 2;
    goldPiping.position.set(0, 0.85, 0);
    const rmNum = opts.jerseyNumber ?? '7';
    const frontNum = new THREE.Mesh(
      new THREE.PlaneGeometry(1.06, 1.06),
      new THREE.MeshBasicMaterial({
        map: getJerseyNumberTexture(rmNum, '#0f172a', '#eab308'),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    frontNum.position.set(0, -0.05, 0.505);
    const backNum = new THREE.Mesh(
      new THREE.PlaneGeometry(1.22, 1.22),
      new THREE.MeshBasicMaterial({
        map: getJerseyNumberTexture(rmNum, '#0f172a', '#eab308'),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    backNum.position.set(0, -0.04, -0.505);
    backNum.rotation.y = Math.PI;
    torso.add(collar, goldPiping, frontNum, backNum);
  } else if (opts.outfitPreset === 'icardiBackKit') {
    // Engine V22 Native Bone-Welded #9 ICARDI Yellow-Orange Jersey!
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.16, 18), matte('#7f1d1d', 0.55));
    collar.position.set(0, 0.92, 0);
    const backDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(1.52, 1.52),
      new THREE.MeshBasicMaterial({
        map: getTurkishKitDecalTexture('icardi9'),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    backDecal.position.set(0, -0.02, -0.505);
    backDecal.rotation.y = Math.PI;
    torso.add(collar, backDecal);
  } else if (opts.outfitPreset === 'refereeKit') {
    // Engine V16 Classic Black-and-White Vertical Striped Referee Shirt + Pocket!
    for (const sx of [-0.62, -0.22, 0.22, 0.62]) {
      const fBar = new THREE.Mesh(new RoundedBoxGeometry(0.18, 1.84, 0.08, 2, 0.02), darkMat);
      fBar.position.set(sx, 0, 0.44);
      const bBar = new THREE.Mesh(new RoundedBoxGeometry(0.18, 1.84, 0.08, 2, 0.02), darkMat);
      bBar.position.set(sx, 0, -0.44);
      torso.add(fBar, bBar);
    }
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.18, 18), darkMat);
    collar.position.set(0, 0.92, 0);
    const cardPeek = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.24, 0.05, 2, 0.02), matte('#ef4444', 0.4));
    cardPeek.position.set(0.46, 0.34, 0.48);
    torso.add(collar, cardPeek);
  } else if (opts.outfitPreset === 'sportJersey' && opts.jerseyNumber) {
    // Engine V25 Pro Club Football Kit (crisp non-blooming collar, golden club crest & bold front/back squad number!)
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, 0.16, 18), matte('#e2e8f0', 0.78));
    collar.position.set(0, 0.92, 0);
    const crestRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.04, 16),
      new THREE.MeshStandardMaterial({color: '#facc15', roughness: 0.25, metalness: 0.7}),
    );
    crestRing.rotation.x = Math.PI / 2;
    crestRing.position.set(0.42, 0.44, 0.475);
    const crestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16), matte('#7f1d1d', 0.4));
    crestCore.rotation.x = Math.PI / 2;
    crestCore.position.set(0.42, 0.44, 0.48);
    const numTex = getJerseyNumberTexture(opts.jerseyNumber, '#ffffff', '#0f172a');
    const frontNum = new THREE.Mesh(
      new THREE.PlaneGeometry(1.08, 1.08),
      new THREE.MeshBasicMaterial({map: numTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3}),
    );
    frontNum.position.set(0, -0.1, 0.49);
    const backNum = new THREE.Mesh(
      new THREE.PlaneGeometry(1.24, 1.24),
      new THREE.MeshBasicMaterial({map: numTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3}),
    );
    backNum.position.set(0, -0.02, -0.49);
    backNum.rotation.y = Math.PI;
    torso.add(collar, crestRing, crestCore, frontNum, backNum);
  } else if (opts.outfitPreset === 'psgMatchKit') {
    // Engine V26 Iconic Paris Saint-Germain Navy Kit + Bold Red Hechter Center Stripe + White Trim + Gold Crest!
    const redMat = matte('#dc2626', 0.48);
    const whiteMat = matte('#e2e8f0', 0.65);
    const fRed = new THREE.Mesh(new RoundedBoxGeometry(0.46, 1.84, 0.09, 2, 0.02), redMat);
    fRed.position.set(0, 0, 0.445);
    for (const sx of [-0.28, 0.28]) {
      const fW = new THREE.Mesh(new RoundedBoxGeometry(0.08, 1.84, 0.092, 2, 0.01), whiteMat);
      fW.position.set(sx, 0, 0.446);
      torso.add(fW);
    }
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, 0.16, 18), redMat);
    collar.position.set(0, 0.92, 0);
    const crestRing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 16), whiteMat);
    crestRing.rotation.x = Math.PI / 2;
    crestRing.position.set(0.46, 0.44, 0.475);
    const crestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16), matte('#1d4ed8', 0.4));
    crestCore.rotation.x = Math.PI / 2;
    crestCore.position.set(0.46, 0.44, 0.48);
    const numTex = getJerseyNumberTexture(opts.jerseyNumber ?? '11', '#ffffff', '#0b1d4a');
    const frontNum = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.96), new THREE.MeshBasicMaterial({map: numTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}));
    frontNum.position.set(0, -0.14, 0.495);
    const backNum = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.24), new THREE.MeshBasicMaterial({map: numTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}));
    backNum.position.set(0, -0.02, -0.495);
    backNum.rotation.y = Math.PI;
    torso.add(fRed, collar, crestRing, crestCore, frontNum, backNum);
  } else if (opts.outfitPreset === 'chelseaMatchKit') {
    // Engine V26 Iconic Chelsea FC Royal Blue Kit + Crisp White Collar & Gold-White Lion Crest!
    const whiteMat = matte('#e2e8f0', 0.65);
    const goldMat = new THREE.MeshStandardMaterial({color: '#facc15', roughness: 0.25, metalness: 0.72});
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, 0.16, 18), whiteMat);
    collar.position.set(0, 0.92, 0);
    for (const sx of [-0.74, 0.74]) {
      const sideTrim = new THREE.Mesh(new RoundedBoxGeometry(0.1, 1.8, 0.88, 2, 0.02), whiteMat);
      sideTrim.position.set(sx, 0, 0);
      torso.add(sideTrim);
    }
    const crestRing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 16), goldMat);
    crestRing.rotation.x = Math.PI / 2;
    crestRing.position.set(0.44, 0.44, 0.475);
    const crestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16), matte('#034694', 0.4));
    crestCore.rotation.x = Math.PI / 2;
    crestCore.position.set(0.44, 0.44, 0.48);
    const numTex = getJerseyNumberTexture(opts.jerseyNumber ?? '33', '#ffffff', '#0b1d4a');
    const frontNum = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.06), new THREE.MeshBasicMaterial({map: numTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}));
    frontNum.position.set(0, -0.1, 0.495);
    const backNum = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.24), new THREE.MeshBasicMaterial({map: numTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}));
    backNum.position.set(0, -0.02, -0.495);
    backNum.rotation.y = Math.PI;
    torso.add(collar, crestRing, crestCore, frontNum, backNum);
  } else if (opts.outfitPreset === 'interMatchKit') {
    // Engine V26 Iconic Inter Milan Nerazzurri Black & Royal Blue Vertical Striped Kit + Golden Star Crest!
    const blackMat = matte('#09090b', 0.52);
    const goldMat = new THREE.MeshStandardMaterial({color: '#facc15', roughness: 0.25, metalness: 0.75});
    for (const sx of [-0.56, 0, 0.56]) {
      const fS = new THREE.Mesh(new RoundedBoxGeometry(0.28, 1.84, 0.09, 2, 0.02), blackMat);
      fS.position.set(sx, 0, 0.445);
      const bS = new THREE.Mesh(new RoundedBoxGeometry(0.28, 1.84, 0.09, 2, 0.02), blackMat);
      bS.position.set(sx, 0, -0.445);
      torso.add(fS, bS);
    }
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, 0.16, 18), blackMat);
    collar.position.set(0, 0.92, 0);
    const crestRing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 16), goldMat);
    crestRing.rotation.x = Math.PI / 2;
    crestRing.position.set(0.44, 0.44, 0.475);
    const crestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16), matte('#1d4ed8', 0.4));
    crestCore.rotation.x = Math.PI / 2;
    crestCore.position.set(0.44, 0.44, 0.48);
    const numTex = getJerseyNumberTexture(opts.jerseyNumber ?? '37', '#facc15', '#09090b');
    const frontNum = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.06), new THREE.MeshBasicMaterial({map: numTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}));
    frontNum.position.set(0, -0.1, 0.495);
    const backNum = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.24), new THREE.MeshBasicMaterial({map: numTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}));
    backNum.position.set(0, -0.02, -0.495);
    backNum.rotation.y = Math.PI;
    torso.add(collar, crestRing, crestCore, frontNum, backNum);
  } else if (opts.outfitPreset === 'tysonBoxing') {
    // Engine V17 Iconic Mike Tyson Black Boxing Tank + Heavy Gold Chain + Championship Waistband!
    const goldMat = new THREE.MeshStandardMaterial({color: '#facc15', roughness: 0.22, metalness: 0.9});
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 10, 24, Math.PI), goldMat);
    chain.position.set(0, 0.72, 0.44);
    chain.rotation.z = Math.PI;
    const belt = new THREE.Mesh(new RoundedBoxGeometry(1.78, 0.28, 0.94, 3, 0.06), goldMat);
    belt.position.set(0, -0.82, 0);
    const buckle = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.34, 0.14, 3, 0.05), goldMat);
    buckle.position.set(0, -0.82, 0.48);
    torso.add(chain, belt, buckle);
  } else if (opts.outfitPreset === 'mcgregorMma') {
    // Engine V17 Iconic Conor McGregor Shirtless Gorilla Chest Tattoo + Emerald/Gold UFC Fight Waistband!
    const tatTex = getMcGregorChestTattooTexture();
    const tatPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.36, 1.36),
      new THREE.MeshBasicMaterial({
        map: tatTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
      }),
    );
    tatPlane.position.set(0, 0.08, 0.485);
    const waistband = new THREE.Mesh(new RoundedBoxGeometry(1.78, 0.3, 0.94, 3, 0.06), matte('#15803d', 0.48));
    waistband.position.set(0, -0.8, 0);
    const goldTrim = new THREE.Mesh(
      new RoundedBoxGeometry(0.62, 0.22, 0.1, 2, 0.03),
      new THREE.MeshStandardMaterial({color: '#facc15', roughness: 0.25, metalness: 0.85}),
    );
    goldTrim.position.set(0, -0.8, 0.47);
    torso.add(tatPlane, waistband, goldTrim);
  } else if (opts.outfitPreset === 'chimaevMma') {
    // Engine V17 Iconic Khamzat Chimaev Black & Gold UFC Athletic Fight Rashguard!
    const goldMat = new THREE.MeshStandardMaterial({color: '#facc15', roughness: 0.26, metalness: 0.82});
    for (const sx of [-0.66, 0.66]) {
      const shStripe = new THREE.Mesh(new RoundedBoxGeometry(0.24, 1.84, 0.92, 2, 0.03), goldMat);
      shStripe.position.set(sx, 0, 0);
      torso.add(shStripe);
    }
    const chestBar = new THREE.Mesh(new RoundedBoxGeometry(1.32, 0.22, 0.08, 2, 0.02), goldMat);
    chestBar.position.set(0, 0.34, 0.46);
    const belt = new THREE.Mesh(new RoundedBoxGeometry(1.78, 0.24, 0.94, 3, 0.05), goldMat);
    belt.position.set(0, -0.8, 0);
    torso.add(chestBar, belt);
  } else if (opts.outfitPreset === 'casualTee') {
    // Engine V21 Sculpted Crew-Neck Collar Ring + Crisp Bottom Hem Trim + Subtle Waist Belt!
    const crewCollar = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.068, 10, 22), accentMat);
    crewCollar.rotation.x = Math.PI / 2;
    crewCollar.position.set(0, 0.92, 0.02);
    torso.add(crewCollar);

    const teeHem = new THREE.Mesh(new RoundedBoxGeometry(1.76, 0.14, 0.93, 3, 0.04), primaryMat);
    teeHem.position.set(0, -0.84, 0);
    torso.add(teeHem);

    if (opts.chestPrint) {
      const tex = getChestPrintTexture(opts.chestPrint, opts.accentColor);
      const printPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(1.38, 1.28),
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
      );
      printPlane.position.set(0, 0.08, 0.468);
      torso.add(printPlane);
    }
  }

  // Engine V21 Subtle Sculpted Waist Belt & Brushed Buckle on Casual/Streetwear Outfits
  if (
    opts.outfitPreset === 'streetHoodie' ||
    opts.outfitPreset === 'techWindbreaker' ||
    opts.outfitPreset === 'nicheCoat'
  ) {
    const beltMat = new THREE.MeshPhysicalMaterial({
      color: '#18181b',
      roughness: 0.36,
      metalness: 0.12,
      clearcoat: 0.35,
    });
    const metalBuckleMat = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.24,
      metalness: 0.88,
    });
    const waistBelt = new THREE.Mesh(new RoundedBoxGeometry(1.77, 0.16, 0.94, 3, 0.04), beltMat);
    waistBelt.position.set(0, -0.9, 0);
    const buckle = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.18, 0.09, 2, 0.03), metalBuckleMat);
    buckle.position.set(0, -0.9, 0.47);
    torso.add(waistBelt, buckle);
  }

  // Engine V21 Smooth Anatomical Neck Cylinder connecting Torso & Head cleanly (zero floating-head gap!)
  if (opts.bodyMutation !== 'longNeckGiraffe') {
    const neckPost = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.31, 0.44, 18), skinMat);
    neckPost.position.set(0, 1.04, 0);
    neckPost.castShadow = true;
    torso.add(neckPost);
  }

  // NeckPivot + Smooth Beveled Cylindrical Head (supports Engine V11 bodyMutation!)
  const neck = new THREE.Group();
  neck.name = 'NeckPivot';
  const neckExtraY = opts.bodyMutation === 'longNeckGiraffe' ? 1.55 : 0;
  neck.position.set(0, 0.98 + neckExtraY, 0);
  if (opts.bodyMutation === 'bigHeadBobble') {
    neck.scale.set(1.75, 1.75, 1.75);
  }
  torso.add(neck);

  if (opts.bodyMutation === 'longNeckGiraffe') {
    const longNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.75, 16), skinMat);
    longNeck.position.set(0, 1.75, 0);
    longNeck.castShadow = true;
    torso.add(longNeck);
  }

  const headMesh = new THREE.Mesh(buildBeveledRobloxHeadGeometry(), skinMat);
  headMesh.name = 'Head';
  headMesh.position.set(0, 0.64, 0);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  neck.add(headMesh);

  // Engine V21 Soft Sculpted 3D Pixar-Roblox Ears (auto-hidden when headwear covers sides)
  const earBlockingHeadwear: ModernHeadwearPreset[] = [
    'headphonesQuiff',
    'longWavyHair',
    'shoulderBob',
    'tvHead',
    'toasterHead',
    'none',
  ];
  if (opts.showEars && !earBlockingHeadwear.includes(opts.headwear)) {
    const innerEarMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(opts.skinColor).multiplyScalar(0.84),
      roughness: 0.56,
      metalness: 0.01,
    });
    for (const side of [-1, 1]) {
      const earOuter = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), skinMat);
      earOuter.scale.set(0.55, 1.05, 0.72);
      earOuter.position.set(side * 0.615, 0.61, -0.02);
      earOuter.castShadow = true;
      const earInner = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), innerEarMat);
      earInner.scale.set(0.42, 0.85, 0.55);
      earInner.position.set(side * 0.635, 0.61, 0.015);
      neck.add(earOuter, earInner);
    }
  }

  // FaceMount (matches SocketAttachments contract) + Curved Vector Face
  const faceMount = new THREE.Group();
  faceMount.name = 'FaceMount';
  faceMount.position.set(0, 0.64, 0);
  neck.add(faceMount);

  const faceHandle = buildModernCurvedFaceMesh();
  faceMount.add(faceHandle.mesh);

  if (opts.wearingShades) {
    const shades = new THREE.Group();
    shades.position.set(0, 0.1, 0.64);
    const lensL = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.24, 0.07, 2, 0.03), darkMat);
    lensL.position.x = -0.25;
    const lensR = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.24, 0.07, 2, 0.03), darkMat);
    lensR.position.x = 0.25;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.06), darkMat);
    shades.add(lensL, lensR, bridge);
    faceMount.add(shades);
  }

  // HairMount + Modern 3D Headwear
  const hairMount = new THREE.Group();
  hairMount.name = 'HairMount';
  hairMount.position.set(0, 1.18, 0);
  neck.add(hairMount);

  if (opts.headwear === 'tvHead') {
    // Retro CRT TV head with glowing cyan/green static screen & rabbit-ear antennas!
    const tvBox = new THREE.Mesh(new RoundedBoxGeometry(1.56, 1.38, 1.38, 3, 0.14), darkMat);
    tvBox.position.set(0, -0.52, 0);
    tvBox.castShadow = true;
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 0.92),
      new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0ea5e9',
        emissiveIntensity: 1.5,
        roughness: 0.2,
      }),
    );
    screen.position.set(0, -0.5, 0.705);
    const dial1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 10), accentMat);
    dial1.rotation.x = Math.PI / 2;
    dial1.position.set(0.56, -0.96, 0.7);
    // Rabbit-ear antennas
    for (const sign of [-1, 1]) {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8), whiteMat);
      ant.position.set(sign * 0.34, 0.52, 0);
      ant.rotation.z = -sign * 0.45;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), matte('#ef4444', 0.4));
      tip.position.set(sign * 0.56, 0.94, 0);
      hairMount.add(ant, tip);
    }
    hairMount.add(tvBox, screen, dial1);
  } else if (opts.headwear === 'toasterHead') {
    // Chrome toaster perched on head with 2 animated popping toast slices!
    const chromeMat = new THREE.MeshStandardMaterial({color: '#cbd5e1', roughness: 0.18, metalness: 0.85});
    const toaster = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.92, 0.96, 3, 0.14), chromeMat);
    toaster.position.set(0, 0.32, 0);
    toaster.castShadow = true;
    const slot = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 0.46), darkMat);
    slot.position.set(0, 0.78, 0);
    const lever = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.12, 0.14, 2, 0.03), matte('#ef4444', 0.4));
    lever.position.set(0.76, 0.36, 0);
    const toastGroup = new THREE.Group();
    toastGroup.name = 'PoppingToast';
    toastGroup.position.set(0, 0.78, 0);
    const breadMat = matte('#d97706', 0.8);
    for (const tz of [-0.14, 0.14]) {
      const slice = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.62, 0.12, 2, 0.04), breadMat);
      slice.position.set(0, 0.18, tz);
      toastGroup.add(slice);
    }
    hairMount.add(toaster, slot, lever, toastGroup);
  } else if (opts.headwear === 'sharkSneakerHat') {
    // 2025-2026 Italian Brainrot nod: cute blue shark head/fin with tiny sneakers perched on top!
    const sharkMat = matte('#2563eb', 0.52);
    const bellyMat = matte('#e0f2fe', 0.6);
    const body = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.56, 1.38, 3, 0.18), sharkMat);
    body.position.set(0, 0.24, 0.08);
    body.castShadow = true;
    const belly = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.16, 1.1, 2, 0.06), bellyMat);
    belly.position.set(0, -0.02, 0.12);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.56, 4), sharkMat);
    fin.position.set(0, 0.72, -0.06);
    fin.rotation.x = -0.25;
    // Tiny iconic blue-white sneakers sticking off the sides of the shark!
    for (const sx of [-0.46, 0.46]) {
      const miniShoe = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.18, 0.42, 2, 0.04), matte('#38bdf8', 0.45));
      miniShoe.position.set(sx, 0.04, 0.18);
      const miniSole = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.06, 0.44, 2, 0.02), whiteMat);
      miniSole.position.set(sx, -0.06, 0.18);
      hairMount.add(miniShoe, miniSole);
    }
    hairMount.add(body, belly, fin);
  } else if (opts.headwear === 'toiletPlunger') {
    // Bright red rubber plunger stuck comically at an angle on top of the head!
    const pg = new THREE.Group();
    pg.position.set(0.08, 0.04, 0);
    pg.rotation.z = -0.22;
    const cup = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      matte('#dc2626', 0.42),
    );
    cup.position.set(0, 0.02, 0);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.48, 10), matte('#b45309', 0.72));
    stick.position.set(0, 0.96, 0);
    pg.add(cup, stick);
    hairMount.add(pg);
  } else if (opts.headwear === 'tinfoilHat') {
    // Shiny metallic conspiracy-theorist pyramid tinfoil hat!
    const foilMat = new THREE.MeshStandardMaterial({color: '#e2e8f0', roughness: 0.22, metalness: 0.92});
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.86, 1.25, 6), foilMat);
    cone.position.set(0, 0.45, 0);
    cone.castShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.1, 8, 12), foilMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, -0.1, 0);
    hairMount.add(cone, rim);
  } else if (opts.headwear === 'catOnHead') {
    // Chubby deadpan orange tabby cat loafing on top of the head!
    const catMat = matte('#fb923c', 0.68);
    const cg = new THREE.Group();
    cg.position.set(0, 0.22, 0.04);
    const loaf = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.48, 0.98, 3, 0.16), catMat);
    loaf.castShadow = true;
    for (const ex of [-0.26, 0.26]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 4), catMat);
      ear.position.set(ex, 0.34, 0.26);
      cg.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), darkMat);
      eye.position.set(ex * 0.72, 0.08, 0.5);
      cg.add(eye);
    }
    const tail = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.14, 0.55, 2, 0.05), catMat);
    tail.position.set(0, 0.08, -0.68);
    tail.rotation.x = 0.38;
    cg.add(loaf, tail);
    hairMount.add(cg);
  } else if (opts.headwear === 'glassesMessy' || opts.headwear === 'messyNoGlasses') {
    // Characteristic niche human look: Engine V21 glossy Pixar-strand tousled hair with side fringe
    const hairMat = createHairMaterialV21(opts.hairColor || '#1f1a17');
    const crown = new THREE.Mesh(new RoundedBoxGeometry(1.34, 0.44, 1.34, 3, 0.18), hairMat);
    crown.position.set(0, -0.04, -0.04);
    crown.castShadow = true;
    // Asymmetric tousled bangs falling subtly across forehead
    const bang1 = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.3, 0.42, 3, 0.12), hairMat);
    bang1.position.set(-0.24, 0.04, 0.48);
    bang1.rotation.set(0.16, 0.12, 0.18);
    bang1.castShadow = true;
    const bang2 = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.26, 0.38, 3, 0.11), hairMat);
    bang2.position.set(0.32, 0.08, 0.44);
    bang2.rotation.set(0.12, -0.15, -0.14);
    bang2.castShadow = true;
    const backHair = new THREE.Mesh(new RoundedBoxGeometry(1.26, 0.56, 0.42, 3, 0.14), hairMat);
    backHair.position.set(0, -0.32, -0.52);
    hairMount.add(crown, bang1, bang2, backHair);

    if (opts.headwear === 'glassesMessy') {
      // Sleek dark round sunglasses mounted cleanly on faceMount (cool niche narrator signature!)
      const frameMat = new THREE.MeshStandardMaterial({color: '#18181b', roughness: 0.25, metalness: 0.75});
      const lensMat = new THREE.MeshStandardMaterial({
        color: '#090d16',
        roughness: 0.12,
        metalness: 0.65,
      });
      const glintMat = new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
      });
      const glasses = new THREE.Group();
      glasses.position.set(0, 0.08, 0.655);
      for (const gx of [-0.24, 0.24]) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 10, 24), frameMat);
        rim.position.set(gx, 0, 0);
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.18, 22), lensMat);
        lens.position.set(gx, 0, -0.002);
        // Subtle diagonal sunglass reflection glint
        const glint = new THREE.Mesh(new THREE.PlaneGeometry(0.055, 0.22), glintMat);
        glint.position.set(gx - 0.05, 0.02, 0.004);
        glint.rotation.z = -0.55;
        glasses.add(rim, lens, glint);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.028, 0.028), frameMat);
      bridge.position.set(0, 0.02, 0);
      glasses.add(bridge);
      faceMount.add(glasses);
    }
  } else if (opts.headwear === 'bucketHat') {
    // Cozy niche streetwear bucket hat with subtle brim + neat hair peeking at sides
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 0.52, 24), primaryMat);
    crown.position.set(0, 0.12, 0);
    crown.castShadow = true;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.94, 0.18, 24), primaryMat);
    brim.position.set(0, -0.14, 0);
    brim.castShadow = true;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.68, 0.1, 24), accentMat);
    band.position.set(0, -0.04, 0);
    hairMount.add(crown, brim, band);
  } else if (opts.headwear === 'trafficCone') {
    // ABSURD VIRAL MASCOT: Tilted bright-orange 3D Traffic Cone with reflective white stripes + messy hair tufts!
    const coneGroup = new THREE.Group();
    coneGroup.position.set(0.06, 0.02, 0.02);
    coneGroup.rotation.set(0.06, 0.12, -0.18);
    const orangeMat = matte('#f97316', 0.42, 0.06);
    const base = new THREE.Mesh(new RoundedBoxGeometry(1.56, 0.14, 1.56, 2, 0.04), orangeMat);
    base.position.set(0, -0.02, 0);
    base.castShadow = true;
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.58, 1.48, 22), orangeMat);
    cone.position.set(0, 0.72, 0);
    cone.castShadow = true;
    // Two crisp reflective white cone bands
    const band1 = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.44, 0.22, 22), whiteMat);
    band1.position.set(0, 0.54, 0);
    const band2 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.18, 22), whiteMat);
    band2.position.set(0, 0.96, 0);
    coneGroup.add(base, cone, band1, band2);
    // Goofy messy hair tufts poking out from under the cone
    const tuftMat = matte('#3f2a1d', 0.75);
    for (const [tx, tz, rotZ] of [
      [-0.58, 0.36, 0.45],
      [0.54, 0.34, -0.4],
      [-0.48, -0.35, 0.3],
    ]) {
      const tuft = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.22, 0.26, 2, 0.08), tuftMat);
      tuft.position.set(tx, -0.14, tz);
      tuft.rotation.z = rotZ;
      hairMount.add(tuft);
    }
    hairMount.add(coneGroup);
  } else if (opts.headwear === 'propellerHat') {
    // Goofy multi-color propeller beanie with spinning yellow 3D propeller!
    const domeRed = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 18, 14, 0, Math.PI, 0, Math.PI * 0.54),
      matte('#ef4444', 0.55),
    );
    const domeBlue = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 18, 14, Math.PI, Math.PI, 0, Math.PI * 0.54),
      matte('#3b82f6', 0.55),
    );
    domeRed.position.y = -0.07;
    domeBlue.position.y = -0.07;
    const brim = new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.1, 0.64, 2, 0.04), matte('#22c55e', 0.55));
    brim.position.set(0, -0.08, 0.5);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.28, 10), darkMat);
    stem.position.set(0, 0.66, 0);
    const propGroup = new THREE.Group();
    propGroup.name = 'SpinningPropeller';
    propGroup.position.set(0, 0.8, 0);
    const blade = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.06, 0.18, 2, 0.02), accentMat);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), matte('#ef4444', 0.4));
    propGroup.add(blade, hub);
    hairMount.add(domeRed, domeBlue, brim, stem, propGroup);
  } else if (opts.headwear === 'pigeonOnHead') {
    // Round chubby 3D pigeon perched proudly on top of the character's head!
    const pg = new THREE.Group();
    pg.position.set(0, 0.26, 0.04);
    const body = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.52, 0.84, 3, 0.18), matte('#94a3b8', 0.65));
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), matte('#64748b', 0.6));
    head.position.set(0, 0.34, 0.28);
    const neckRing = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.1, 14), matte('#10b981', 0.45));
    neckRing.position.set(0, 0.18, 0.24);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 8), matte('#f59e0b', 0.4));
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.32, 0.54);
    pg.add(body, head, neckRing, beak);
    hairMount.add(pg);
  } else if (opts.headwear === 'headphonesQuiff') {
    // Original modern mascot headwear: Engine V21 glossy hair + sleek 3D over-ear headphones!
    const hairMat = createHairMaterialV21(opts.hairColor || '#29201a');
    const cap = new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.42, 1.3, 3, 0.16), hairMat);
    cap.position.set(0, -0.04, -0.04);
    cap.castShadow = true;
    const quiff = new THREE.Mesh(new RoundedBoxGeometry(0.94, 0.36, 0.64, 3, 0.14), hairMat);
    quiff.position.set(0.06, 0.16, 0.34);
    quiff.rotation.x = -0.22;
    quiff.castShadow = true;
    // Headphone arch band over the crown
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.72, 0.075, 10, 24, Math.PI),
      darkMat,
    );
    band.position.set(0, -0.22, -0.02);
    band.castShadow = true;
    // Left & Right soft over-ear cups + vibrant accent ring
    for (const side of [-1, 1]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 16), darkMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(side * 0.7, -0.5, -0.02);
      cup.castShadow = true;
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 16), accentMat);
      ring.rotation.z = Math.PI / 2;
      ring.position.set(side * 0.72, -0.5, -0.02);
      hairMount.add(cup, ring);
    }
    hairMount.add(cap, quiff, band);
  } else if (opts.headwear === 'backwardsCap') {
    // Original reversed street cap with contrasting front stripe + back brim
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.54),
      primaryMat,
    );
    dome.position.set(0, -0.07, 0);
    dome.castShadow = true;
    const brim = new THREE.Mesh(new RoundedBoxGeometry(1.14, 0.1, 0.68, 2, 0.04), accentMat);
    brim.position.set(0, -0.1, -0.54);
    brim.castShadow = true;
    const patch = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.22, 0.08, 2, 0.03), accentMat);
    patch.position.set(0, -0.02, 0.65);
    hairMount.add(dome, brim, patch);
  } else if (opts.headwear === 'starBeanie') {
    // Cozy rounded knit beanie dome + folded cuff + golden star emblem!
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
      primaryMat,
    );
    dome.position.set(0, -0.08, 0);
    dome.castShadow = true;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.7, 0.28, 24), primaryMat);
    cuff.position.set(0, -0.14, 0);
    cuff.castShadow = true;
    const star = buildStarBadgeMesh(opts.accentColor);
    star.position.set(0, -0.14, 0.69);
    hairMount.add(dome, cuff, star);
  } else if (opts.headwear === 'cap') {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.67, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      primaryMat,
    );
    dome.position.set(0, -0.06, 0);
    const brim = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.1, 0.72, 2, 0.04), primaryMat);
    brim.position.set(0, -0.08, 0.52);
    hairMount.add(dome, brim);
  } else if (opts.headwear === 'shortQuiff' || opts.headwear === 'messyModern') {
    const hairMat = matte(
      opts.hairColor && opts.hairColor !== '#291d16'
        ? opts.hairColor
        : opts.headwear === 'shortQuiff'
          ? '#3f2a1d'
          : '#18181b',
      0.72,
    );
    const cap = new THREE.Mesh(new RoundedBoxGeometry(1.32, 0.44, 1.32, 3, 0.16), hairMat);
    cap.position.set(0, -0.04, -0.04);
    cap.castShadow = true;
    const quiff = new THREE.Mesh(new RoundedBoxGeometry(0.96, 0.36, 0.62, 3, 0.14), hairMat);
    quiff.position.set(0.08, 0.16, 0.36);
    quiff.rotation.x = -0.22;
    quiff.castShadow = true;
    hairMount.add(cap, quiff);
  } else if (opts.headwear === 'grandmaBun') {
    const hairMat = matte('#e2e8f0', 0.75);
    const base = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat,
    );
    base.position.set(0, -0.08, -0.02);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), hairMat);
    bun.position.set(0, 0.42, -0.34);
    hairMount.add(base, bun);
  } else if (opts.headwear === 'goldenCrown') {
    const crown = buildViralPropObject('crown');
    crown.position.set(0, 0.16, 0);
    hairMount.add(crown);
  } else if (opts.headwear === 'italianChef') {
    // Tall crisp white pleated chef toque firmly locked to hairMount (zero floating during run!)
    const toqueBand = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.63, 0.36, 18), whiteMat);
    toqueBand.position.set(0, 0.05, 0);
    toqueBand.castShadow = true;
    const puffMain = new THREE.Mesh(new THREE.SphereGeometry(0.76, 16, 14), whiteMat);
    puffMain.position.set(0, 0.56, 0);
    puffMain.castShadow = true;
    const puffL = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 10), whiteMat);
    puffL.position.set(-0.36, 0.48, 0.14);
    const puffR = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 10), whiteMat);
    puffR.position.set(0.36, 0.48, 0.14);
    hairMount.add(toqueBand, puffMain, puffL, puffR);

    // Classic curled dark handlebar mustache locked to faceMount (moves with head turn/tilt!)
    const stacheMat = matte('#18181b', 0.6);
    const stacheL = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.11, 0.08, 2, 0.03), stacheMat);
    stacheL.position.set(-0.17, -0.14, 0.64);
    stacheL.rotation.z = 0.22;
    const stacheR = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.11, 0.08, 2, 0.03), stacheMat);
    stacheR.position.set(0.17, -0.14, 0.64);
    stacheR.rotation.z = -0.22;
    faceMount.add(stacheL, stacheR);
  } else if (opts.headwear === 'longWavyHair') {
    // Engine V21 Glossy Pixar Feminine Long Flowing Wavy Hair
    const femHairMat = createHairMaterialV21(opts.hairColor);
    // Smooth rounded crown dome
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.69, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
      femHairMat,
    );
    crown.position.set(0, -0.06, -0.02);
    crown.castShadow = true;
    hairMount.add(crown);

    // Soft side-parted curtain bangs framing the forehead cleanly above the eyes (flush, sleek silhouette!)
    const bangL = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.24, 0.24, 3, 0.1), femHairMat);
    bangL.position.set(-0.3, 0.07, 0.42);
    bangL.rotation.set(0.14, 0.28, 0.34);
    bangL.castShadow = true;
    const bangR = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.22, 0.22, 3, 0.1), femHairMat);
    bangR.position.set(0.32, 0.09, 0.41);
    bangR.rotation.set(0.12, -0.28, -0.3);
    bangR.castShadow = true;
    hairMount.add(bangL, bangR);

    // Flowing cheek-framing side locks cascading smoothly past the shoulders
    for (const side of [-1, 1]) {
      const upperLock = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.92, 0.48, 4, 0.14), femHairMat);
      upperLock.position.set(side * 0.64, -0.56, -0.02);
      upperLock.rotation.z = side * 0.06;
      upperLock.castShadow = true;

      const lowerWave = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.88, 0.44, 4, 0.15), femHairMat);
      lowerWave.position.set(side * 0.7, -1.24, -0.14);
      lowerWave.rotation.set(0.12, 0, side * -0.1);
      lowerWave.castShadow = true;
      hairMount.add(upperLock, lowerWave);
    }

    // Lush layered wavy back hair flowing gracefully behind head & upper back (z = -0.60 clears torso cleanly!)
    const backUpper = new THREE.Mesh(new RoundedBoxGeometry(1.38, 1.05, 0.44, 4, 0.18), femHairMat);
    backUpper.position.set(0, -0.58, -0.54);
    backUpper.castShadow = true;
    const backMid = new THREE.Mesh(new RoundedBoxGeometry(1.52, 0.96, 0.42, 4, 0.18), femHairMat);
    backMid.position.set(0, -1.28, -0.62);
    backMid.rotation.x = 0.12;
    backMid.castShadow = true;
    const backTip = new THREE.Mesh(new RoundedBoxGeometry(1.32, 0.62, 0.34, 4, 0.15), femHairMat);
    backTip.position.set(0, -1.82, -0.68);
    backTip.rotation.x = 0.16;
    hairMount.add(backUpper, backMid, backTip);
  } else if (opts.headwear === 'highPonytail') {
    // Engine V14.5 Energetic Feminine High Ponytail with Scrunchie & Bouncy Cascading Tail!
    const femHairMat = new THREE.MeshPhysicalMaterial({
      color: opts.hairColor,
      roughness: 0.5,
      metalness: 0.04,
      sheen: 0.45,
      sheenRoughness: 0.62,
    });
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
      femHairMat,
    );
    crown.position.set(0, -0.06, -0.02);
    crown.castShadow = true;
    // Sleek back wrap covering back of head
    const backWrap = new THREE.Mesh(new RoundedBoxGeometry(1.24, 0.72, 0.44, 4, 0.18), femHairMat);
    backWrap.position.set(0, -0.44, -0.48);
    // Cute side-swept bangs + delicate cheek wisps
    const bang = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.24, 0.34, 3, 0.11), femHairMat);
    bang.position.set(-0.14, 0.04, 0.49);
    bang.rotation.set(0.16, 0.14, 0.22);
    hairMount.add(crown, backWrap, bang);

    for (const side of [-1, 1]) {
      const wisp = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.62, 0.24, 3, 0.1), femHairMat);
      wisp.position.set(side * 0.62, -0.44, 0.12);
      wisp.rotation.z = side * 0.12;
      hairMount.add(wisp);
    }

    // Colorful satin scrunchie at high back crown
    const scrunchie = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.085, 10, 18), accentMat);
    scrunchie.position.set(0, 0.28, -0.58);
    scrunchie.rotation.x = Math.PI / 2 - 0.55;
    hairMount.add(scrunchie);

    // Sculpted 3-segment bouncy high ponytail cascading behind head
    const tailTop = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), femHairMat);
    tailTop.position.set(0, 0.26, -0.8);
    tailTop.scale.set(0.95, 1.15, 1.1);
    tailTop.castShadow = true;
    const tailMid = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.78, 0.44, 4, 0.2), femHairMat);
    tailMid.position.set(0, -0.24, -0.94);
    tailMid.rotation.x = 0.22;
    tailMid.castShadow = true;
    const tailEnd = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.62, 14), femHairMat);
    tailEnd.position.set(0, -0.82, -1.02);
    tailEnd.rotation.x = Math.PI + 0.18;
    tailEnd.castShadow = true;
    hairMount.add(tailTop, tailMid, tailEnd);
  } else if (opts.headwear === 'shoulderBob') {
    // Engine V14.5 Chic Chin/Shoulder-Length Feminine Bob with Soft Curled Tips
    const femHairMat = new THREE.MeshPhysicalMaterial({
      color: opts.hairColor,
      roughness: 0.5,
      metalness: 0.04,
      sheen: 0.45,
      sheenRoughness: 0.65,
    });
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.69, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
      femHairMat,
    );
    crown.position.set(0, -0.06, -0.02);
    crown.castShadow = true;
    // Soft side-part bangs
    const bangL = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.26, 0.34, 3, 0.12), femHairMat);
    bangL.position.set(-0.28, 0.03, 0.48);
    bangL.rotation.set(0.18, 0.2, 0.3);
    const bangR = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.24, 0.32, 3, 0.11), femHairMat);
    bangR.position.set(0.38, 0.06, 0.45);
    bangR.rotation.set(0.16, -0.25, -0.26);
    hairMount.add(crown, bangL, bangR);

    for (const side of [-1, 1]) {
      const bobSide = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.96, 0.62, 4, 0.16), femHairMat);
      bobSide.position.set(side * 0.65, -0.58, -0.06);
      bobSide.rotation.z = side * -0.08;
      bobSide.castShadow = true;
      hairMount.add(bobSide);
    }

    const backBob = new THREE.Mesh(new RoundedBoxGeometry(1.36, 0.98, 0.46, 4, 0.18), femHairMat);
    backBob.position.set(0, -0.58, -0.52);
    backBob.castShadow = true;
    hairMount.add(backBob);
  }

  if (opts.headProp) {
    const hp = buildViralPropObject(opts.headProp);
    hp.position.set(0, 0.38, 0);
    hairMount.add(hp);
  }

  // Engine V12 HeadTop Bone Mount (locked cleanly to head tilt & hair sway!)
  const headTopMount = new THREE.Group();
  headTopMount.name = 'HeadTopMount';
  headTopMount.position.set(0, 0.22, 0);
  hairMount.add(headTopMount);

  // Engine V13 / V14.5 Ultra-Rounded Articulated 2-Segment Arms (Soft Shoulder Cap -> Elbow Cap -> Rounded Hand!)
  const buildArm = (isRight: boolean) => {
    const pivot = new THREE.Group();
    pivot.name = isRight ? 'RightShoulder' : 'LeftShoulder';
    pivot.position.set(isRight ? (isFeminineOutfit ? 1.14 : 1.24) : isFeminineOutfit ? -1.14 : -1.24, 0.72, 0);
    torso.add(pivot);

    const isShortSleeve =
      opts.outfitPreset === 'casualTee' ||
      opts.outfitPreset === 'summerNeon' ||
      opts.outfitPreset === 'shirtless' ||
      opts.outfitPreset === 'weddingGown' ||
      opts.outfitPreset === 'chicDress' ||
      opts.outfitPreset === 'cashierApron' ||
      opts.outfitPreset === 'messiJersey' ||
      opts.outfitPreset === 'ronaldoJersey' ||
      opts.outfitPreset === 'refereeKit' ||
      opts.outfitPreset === 'gsTrainingKit' ||
      opts.outfitPreset === 'gsMatchKit' ||
      opts.outfitPreset === 'fbMatchKit' ||
      opts.outfitPreset === 'bjkMatchKit' ||
      opts.outfitPreset === 'amedMatchKit' ||
      opts.outfitPreset === 'realMadridKit' ||
      opts.outfitPreset === 'icardiBackKit' ||
      opts.outfitPreset === 'tysonBoxing' ||
      opts.outfitPreset === 'mcgregorMma' ||
      opts.outfitPreset === 'chimaevMma';
    const isBareUpperArm =
      opts.outfitPreset === 'shirtless' ||
      opts.outfitPreset === 'weddingGown' ||
      opts.outfitPreset === 'tysonBoxing' ||
      opts.outfitPreset === 'mcgregorMma';
    const sleeveMat =
      opts.outfitPreset === 'shirtless' || opts.outfitPreset === 'mcgregorMma'
        ? skinMat
        : opts.outfitPreset === 'varsityJacket' ||
            opts.outfitPreset === 'cashierApron' ||
            opts.outfitPreset === 'messiJersey' ||
            opts.outfitPreset === 'refereeKit'
          ? whiteMat
          : primaryMat;

    // Sleek flush shoulder cap (or cute puffed bridal shoulder sleeve for weddingGown!)
    const shoulderCap = new THREE.Mesh(
      new THREE.SphereGeometry(opts.outfitPreset === 'weddingGown' ? 0.42 : 0.3, 16, 14),
      opts.outfitPreset === 'shirtless' || opts.outfitPreset === 'tysonBoxing' || opts.outfitPreset === 'mcgregorMma'
        ? skinMat
        : sleeveMat,
    );
    shoulderCap.position.set(0, opts.outfitPreset === 'weddingGown' ? -0.14 : -0.1, 0);
    shoulderCap.castShadow = opts.outfitPreset === 'weddingGown';
    pivot.add(shoulderCap);

    // Upper arm segment (bare muscular arm on fighters/shirtless!)
    const upperMat = isBareUpperArm ? skinMat : sleeveMat;
    const armW = isFeminineOutfit ? 0.58 : 0.68;
    const upperMesh = new THREE.Mesh(
      new RoundedBoxGeometry(armW, 0.86, armW, 5, 0.16),
      upperMat,
    );
    upperMesh.position.set(0, -0.36, 0);
    upperMesh.castShadow = true;
    pivot.add(upperMesh);

    // Smooth rounded elbow cap sphere so 130° elbow bends NEVER expose hollow gaps!
    const elbowCap = new THREE.Mesh(
      new THREE.SphereGeometry(isFeminineOutfit ? 0.27 : 0.31, 16, 14),
      isShortSleeve ? skinMat : sleeveMat,
    );
    elbowCap.position.set(0, -0.82, 0);
    pivot.add(elbowCap);

    // Articulated Elbow Pivot (bends forward/upward on X axis)
    const elbow = new THREE.Group();
    elbow.name = isRight ? 'RightElbow' : 'LeftElbow';
    elbow.position.set(0, -0.82, 0);
    pivot.add(elbow);

    if (isShortSleeve) {
      const foreW = isFeminineOutfit ? 0.54 : 0.64;
      const forearm = new THREE.Mesh(new RoundedBoxGeometry(foreW, 0.92, foreW, 5, 0.16), skinMat);
      forearm.position.set(0, -0.44, 0);
      forearm.castShadow = true;
      elbow.add(forearm);
    } else {
      const lowerSleeve = new THREE.Mesh(new RoundedBoxGeometry(0.67, 0.48, 0.67, 5, 0.15), sleeveMat);
      lowerSleeve.position.set(0, -0.22, 0);
      lowerSleeve.castShadow = true;
      elbow.add(lowerSleeve);

      if (opts.outfitPreset === 'varsityJacket') {
        const cuff = new THREE.Mesh(new RoundedBoxGeometry(0.71, 0.15, 0.71, 3, 0.05), primaryMat);
        cuff.position.set(0, -0.42, 0);
        elbow.add(cuff);
      }

      const handMesh = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.52, 0.62, 5, 0.16), skinMat);
      handMesh.position.set(0, -0.66, 0);
      handMesh.castShadow = true;
      elbow.add(handMesh);
    }

    // Subtle sculpted rounded thumb clasp (or chunky 3D Boxing / MMA Gloves for Pro Fighters!)
    if (opts.outfitPreset === 'tysonBoxing') {
      const gloveMat = new THREE.MeshPhysicalMaterial({
        color: '#dc2626',
        roughness: 0.28,
        metalness: 0.08,
        clearcoat: 0.55,
      });
      const glove = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.72, 0.84, 5, 0.26), gloveMat);
      glove.position.set(0, -0.78, 0.04);
      glove.castShadow = true;
      const tape = new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.22, 0.7, 3, 0.06), whiteMat);
      tape.position.set(0, -0.44, 0);
      elbow.add(glove, tape);
    } else if (opts.outfitPreset === 'mcgregorMma' || opts.outfitPreset === 'chimaevMma') {
      const mmaGloveMat = matte('#111827', 0.35, 0.12);
      const mmaPad = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.42, 0.74, 4, 0.14), mmaGloveMat);
      mmaPad.position.set(0, -0.68, 0.04);
      mmaPad.castShadow = true;
      const wristWrap = new THREE.Mesh(
        new RoundedBoxGeometry(0.68, 0.18, 0.68, 3, 0.05),
        opts.outfitPreset === 'chimaevMma' ? accentMat : whiteMat,
      );
      wristWrap.position.set(0, -0.46, 0);
      elbow.add(mmaPad, wristWrap);
    } else {
      const thumb = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.24, 0.22, 3, 0.08), skinMat);
      thumb.position.set(isRight ? -0.3 : 0.3, -0.78, 0.15);
      elbow.add(thumb);
    }

    // Dedicated Palm Grip Anchor (`RightHandGrip` / `LeftHandGrip`)
    const handGrip = new THREE.Group();
    handGrip.name = isRight ? 'RightHandGrip' : 'LeftHandGrip';
    handGrip.position.set(0, -0.84, 0.16);
    elbow.add(handGrip);

    return {shoulder: pivot, elbow, handGrip};
  };

  const leftArm = buildArm(false);
  const rightArm = buildArm(true);
  const lShoulder = leftArm.shoulder;
  const rShoulder = rightArm.shoulder;
  const lElbow = leftArm.elbow;
  const rElbow = rightArm.elbow;
  const lHandGrip = leftArm.handGrip;
  const rHandGrip = rightArm.handGrip;

  if (opts.headwear === 'italianChef') {
    // Wooden rolling pin cleanly gripped inside RightHandGrip (bends naturally with elbow & shoulder!)
    const pinGroup = new THREE.Group();
    pinGroup.position.set(0, -0.06, 0.22);
    pinGroup.rotation.set(Math.PI / 2 - 0.25, 0, 0);
    const woodMat = matte('#d97706', 0.62);
    const handleMat = matte('#92400e', 0.7);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.96, 12), woodMat);
    barrel.castShadow = true;
    const hTop = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.32, 10), handleMat);
    hTop.position.set(0, 0.6, 0);
    const hBot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.32, 10), handleMat);
    hBot.position.set(0, -0.6, 0);
    pinGroup.add(barrel, hTop, hBot);
    rHandGrip.add(pinGroup);
  }

  if (opts.rightHandProp) {
    const p = buildViralPropObject(opts.rightHandProp);
    p.position.set(0, -0.04, 0.2);
    p.rotation.set(Math.PI / 2, 0, 0);
    rHandGrip.add(p);
  }
  if (opts.leftHandProp) {
    const p = buildViralPropObject(opts.leftHandProp);
    p.position.set(0, -0.04, 0.2);
    p.rotation.set(Math.PI / 2, 0, 0);
    lHandGrip.add(p);
  }

  // Engine V13 / V14.5 Ultra-Rounded Articulated 2-Segment Legs (soles strictly at y = 0.00!)
  const isDressLegs = opts.outfitPreset === 'weddingGown' || opts.outfitPreset === 'chicDress';
  const legMat = isDressLegs ? skinMat : pantsMat;
  const legW = isFeminineOutfit ? 0.66 : 0.76;

  const buildLeg = (isRight: boolean) => {
    const hip = new THREE.Group();
    hip.name = isRight ? 'RightHip' : 'LeftHip';
    hip.position.set(isRight ? (isFeminineOutfit ? 0.38 : 0.43) : isFeminineOutfit ? -0.38 : -0.43, 1.9, 0);
    root.add(hip);

    // Soft spherical hip cap
    const hipCap = new THREE.Mesh(new THREE.SphereGeometry(isFeminineOutfit ? 0.3 : 0.34, 16, 14), legMat);
    hipCap.position.set(0, -0.06, 0);
    hip.add(hipCap);

    // Upper thigh (sleek rounded radius 0.16!)
    const thighMesh = new THREE.Mesh(new RoundedBoxGeometry(legW, 0.86, legW, 5, 0.16), legMat);
    thighMesh.position.set(0, -0.42, 0);
    thighMesh.castShadow = true;
    thighMesh.receiveShadow = true;
    hip.add(thighMesh);

    // Rounded knee cap sphere so 90° sitting & sprint knee bends NEVER show seams!
    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(isFeminineOutfit ? 0.29 : 0.34, 16, 14), legMat);
    kneeCap.position.set(0, -0.84, 0);
    hip.add(kneeCap);

    // Articulated Knee Pivot (bends backward on +X axis)
    const knee = new THREE.Group();
    knee.name = isRight ? 'RightKnee' : 'LeftKnee';
    knee.position.set(0, -0.84, 0);
    hip.add(knee);

    // Lower shin (sleek rounded radius 0.15!)
    const shinW = isFeminineOutfit ? 0.62 : 0.74;
    const shinMesh = new THREE.Mesh(new RoundedBoxGeometry(shinW, 0.8, shinW, 5, 0.15), legMat);
    shinMesh.position.set(0, -0.38, 0);
    shinMesh.castShadow = true;
    shinMesh.receiveShadow = true;
    knee.add(shinMesh);

    // Footwear (sole bottom strictly at y = 1.90 - 0.84 - 1.00 - 0.06 = 0.00!)
    const isChaotic = opts.outfitPreset === 'chaoticTux';
    const isFormalTux = opts.outfitPreset === 'weddingTux';
    const isBridalShoe = opts.outfitPreset === 'weddingGown';
    const isChicShoe = opts.outfitPreset === 'chicDress';

    const dressShoeBlack = new THREE.MeshPhysicalMaterial({
      color: '#090d16',
      roughness: 0.18,
      metalness: 0.12,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
    });

    const shoeUpperMat = isChaotic
      ? matte('#facc15', 0.48)
      : isFormalTux
        ? dressShoeBlack
        : isBridalShoe
          ? whiteMat
          : isChicShoe
            ? primaryMat
            : darkMat;
    const shoeSoleMat = isChaotic
      ? matte('#f97316', 0.5)
      : isFormalTux
        ? dressShoeBlack
        : isBridalShoe
          ? matte('#f8fafc', 0.5)
          : whiteMat;

    const shoeUpperW = isChaotic ? 0.94 : isBridalShoe || isChicShoe ? 0.68 : isFormalTux ? 0.78 : 0.82;
    const shoeUpperH = isChaotic ? 0.34 : isBridalShoe || isChicShoe ? 0.24 : 0.29;
    const shoeUpperD = isChaotic ? 1.16 : isBridalShoe || isChicShoe ? 0.86 : 0.98;

    const shoeUpper = new THREE.Mesh(
      new RoundedBoxGeometry(shoeUpperW, shoeUpperH, shoeUpperD, 4, 0.12),
      shoeUpperMat,
    );
    shoeUpper.position.set(0, isBridalShoe || isChicShoe ? -0.84 : -0.82, isChaotic ? 0.14 : 0.07);
    shoeUpper.castShadow = true;
    const shoeSole = new THREE.Mesh(
      new RoundedBoxGeometry(shoeUpperW + 0.04, 0.12, shoeUpperD + 0.04, 3, 0.05),
      shoeSoleMat,
    );
    shoeSole.position.set(0, -1.0, isChaotic ? 0.14 : 0.07);
    shoeSole.castShadow = true;
    knee.add(shoeUpper, shoeSole);

    // Engine V21 Detailed 3D Pixar Sneakers (toe-cap, 3D shoelaces, snug padded ankle cuff!)
    if (!isFormalTux && !isBridalShoe && !isChicShoe && !isChaotic) {
      const toeCap = new THREE.Mesh(
        new RoundedBoxGeometry(shoeUpperW * 0.84, shoeUpperH * 0.46, 0.3, 3, 0.08),
        whiteMat,
      );
      toeCap.position.set(0, -0.89, 0.42);
      knee.add(toeCap);

      // 3 crisp 3D shoelace bars across instep
      for (const lz of [0.12, 0.22, 0.32]) {
        const lace = new THREE.Mesh(
          new RoundedBoxGeometry(shoeUpperW * 0.5, 0.034, 0.042, 2, 0.015),
          whiteMat,
        );
        lace.position.set(0, -0.682, lz);
        knee.add(lace);
      }

      // Snug contrasting padded ankle collar cuff
      const collarCuff = new THREE.Mesh(
        new RoundedBoxGeometry(shoeUpperW * 0.96, 0.08, 0.68, 3, 0.035),
        accentMat,
      );
      collarCuff.position.set(0, -0.695, -0.02);
      knee.add(collarCuff);
    }

    return {hip, knee};
  };

  const leftLeg = buildLeg(false);
  const rightLeg = buildLeg(true);
  const lHip = leftLeg.hip;
  const rHip = rightLeg.hip;
  const lKnee = leftLeg.knee;
  const rKnee = rightLeg.knee;

  if (opts.socketAttachments.length > 0) {
    attachSocketItemsToRig(root, opts.socketAttachments);
  }

  return {
    root,
    torso,
    neck,
    hairMount,
    lShoulder,
    rShoulder,
    lElbow,
    rElbow,
    lHip,
    rHip,
    lKnee,
    rKnee,
    rHandGrip,
    lHandGrip,
    headTopMount,
    faceMount,
    chestFrontMount,
    backMount,
    skirtPivot,
    faceHandle,
  };
}

/**
 * Engine V10 Modern Soft-Beveled Stylized Roblox Character (`@larpniverse` aesthetic).
 * 100% procedural, zero external GLB downloads, crisp 3D clothing/beanie, curved vector face,
 * and full V7/V8/V9 smooth animation & socket compatibility.
 */
export const ModernRobloxCharacter: React.FC<ModernRobloxCharacterProps> = ({
  outfitPreset = 'nicheCoat',
  headwear = 'glassesMessy',
  primaryColor = '#c28b52',
  secondaryColor = '#27272a',
  accentColor = '#78350f',
  skinColor = '#F2CCA8',
  chestPrint = null,
  pose = 'idle',
  blendFromPose = null,
  blendAlpha = 1,
  phaseOffset = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  mood = 'happy',
  eyeLook = [0, 0],
  autoBlink = true,
  winkRightEye = false,
  mouthOpen = 0,
  speechGestures = true,
  wearingShades = false,
  socketAttachments = [],
  rightHandProp = null,
  leftHandProp = null,
  headProp = null,
  smoothPhysics = true,
  autoGaitDistance,
  autoGaitSpeed = 4.0,
  volumeSquashY = 1,
  squashStretch = 0,
  headLookAtYaw = 0,
  headLookAtPitch = 0,
  gazeTarget = null,
  bodyMutation = 'normal',
  boneProps,
  rightHandGrip = 'none',
  leftHandGrip = 'none',
  feminineFace = false,
  hairColor = '#291d16',
  faceTattoo,
  beardStyle,
  irisColor,
  showEars = true,
  jerseyNumber,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const socketKey = JSON.stringify(socketAttachments);
  const rig = useMemo(
    () =>
      buildModernRig({
        outfitPreset,
        headwear,
        primaryColor,
        secondaryColor,
        accentColor,
        skinColor,
        hairColor,
        chestPrint,
        wearingShades,
        socketAttachments,
        rightHandProp,
        leftHandProp,
        headProp,
        bodyMutation,
        showEars,
        jerseyNumber,
      }),
    [
      outfitPreset,
      headwear,
      primaryColor,
      secondaryColor,
      accentColor,
      skinColor,
      hairColor,
      chestPrint,
      wearingShades,
      socketKey,
      rightHandProp,
      leftHandProp,
      headProp,
      bodyMutation,
      showEars,
      jerseyNumber,
    ],
  );

  // Ensure initial face texture is drawn synchronously before first ThreeCanvas frame (prevents blank-face mount frames)
  const initTimeSec = frame / Math.max(1, fps);
  drawModernVectorFace(rig.faceHandle.ctx, {
    mood,
    eyeX: eyeLook[0],
    eyeY: eyeLook[1],
    blink: 0,
    mouthOpen,
    winkRight: winkRightEye,
    feminine: feminineFace,
    faceTattoo,
    beardStyle,
    faceTime: initTimeSec,
    speechPhase: initTimeSec * 14 + phaseOffset * 5,
    irisColor,
  });
  rig.faceHandle.texture.needsUpdate = true;

  useLayoutEffect(() => {
    const samplePoseAt = (f: number) => {
      const isLocomotionGait =
        pose === 'walk' ||
        pose === 'run' ||
        pose === 'walkCasualSwagger' ||
        pose === 'footballDribbleLean';
      const target =
        autoGaitDistance !== undefined && isLocomotionGait
          ? evalZeroSlideGait(
              Math.max(0, autoGaitDistance - ((frame - f) / Math.max(1, fps)) * autoGaitSpeed),
              autoGaitSpeed,
            )
          : evaluatePose(pose, f, fps, phaseOffset);

      if (blendFromPose && blendAlpha < 1) {
        const from = evaluatePose(blendFromPose, f, fps, phaseOffset);
        return smoothPhysics ? blendPosesSmooth(from, target, blendAlpha) : blendPoses(from, target, blendAlpha);
      }
      return target;
    };

    let p = samplePoseAt(frame);
    let hairSway: [number, number, number] = [0, 0, 0];
    if (smoothPhysics) {
      const ft = evalFollowThroughPose(samplePoseAt, frame);
      p = applyMicroLifeLayer(ft.pose, frame / Math.max(1, fps), phaseOffset, 1.0);
      hairSway = ft.hairSwayRot;
    }
    p = applyRealisticWeightV12(p, frame / Math.max(1, fps), phaseOffset);

    const timeSec = frame / Math.max(1, fps);
    const gaze = gazeTarget
      ? evalEyeLeadHeadFollow(gazeTarget.yaw, gazeTarget.pitch, gazeTarget.elapsedSec)
      : null;

    // Engine V19: Subtle organic eye micro-saccades so eyes stay subtly alive instead of frozen mannequins
    const hasCustomEye = Math.abs(eyeLook[0]) > 0.02 || Math.abs(eyeLook[1]) > 0.02 || gaze !== null;
    const saccadeStep = Math.floor(timeSec * 0.85 + phaseOffset * 3.1);
    const microSaccX = !hasCustomEye ? Math.sin(saccadeStep * 12.7 + phaseOffset) * 0.14 : 0;
    const microSaccY = !hasCustomEye ? Math.cos(saccadeStep * 7.3 + phaseOffset) * 0.08 : 0;

    const activeEyeLook: [number, number] = gaze
      ? gaze.eyeLook
      : [eyeLook[0] + microSaccX, eyeLook[1] + microSaccY];
    // Subtle sly head angle on bombastic sideEye mood
    const moodYawBonus = mood === 'sideEye' ? -0.14 : 0;
    const activeHeadYaw = headLookAtYaw + (gaze ? gaze.headYaw : 0) + moodYawBonus;
    const activeHeadPitch = headLookAtPitch + (gaze ? gaze.headPitch : 0);

    // Engine V19: Natural varied-interval human blinking (including occasional realistic double-blink!)
    const blinkCycle = Math.floor(fps * 3.6);
    const localBlink = (frame + Math.round(phaseOffset * 31)) % blinkCycle;
    const isDoubleBlinkCycle = Math.floor((frame + Math.round(phaseOffset * 31)) / blinkCycle) % 3 === 1;
    const blinkDur = Math.max(5, Math.round(fps * 0.14));
    let smoothBlink = 0;
    if (!winkRightEye && autoBlink) {
      if (localBlink >= 0 && localBlink < blinkDur) {
        smoothBlink = Math.sin((localBlink / (blinkDur - 1)) * Math.PI);
      } else if (
        isDoubleBlinkCycle &&
        localBlink >= blinkDur + 4 &&
        localBlink < blinkDur * 2 + 4
      ) {
        smoothBlink = Math.sin(((localBlink - (blinkDur + 4)) / (blinkDur - 1)) * Math.PI) * 0.92;
      }
    }

    drawModernVectorFace(rig.faceHandle.ctx, {
      mood,
      eyeX: activeEyeLook[0],
      eyeY: activeEyeLook[1],
      blink: smoothBlink,
      mouthOpen,
      winkRight: winkRightEye,
      feminine: feminineFace,
      faceTattoo,
      beardStyle,
      faceTime: timeSec,
      speechPhase: timeSec * 14 + phaseOffset * 5,
      irisColor,
    });
    rig.faceHandle.texture.needsUpdate = true;

    const talkEnergy = speechGestures && mouthOpen > 0.06 ? mouthOpen : 0;
    const talkHeadPitch = talkEnergy > 0 ? Math.sin(frame * 0.42) * 0.08 * talkEnergy : 0;
    const talkHeadYaw = talkEnergy > 0 ? Math.cos(frame * 0.28) * 0.06 * talkEnergy : 0;
    const talkHeadRoll = talkEnergy > 0 ? Math.sin(frame * 0.22 + phaseOffset) * 0.045 * talkEnergy : 0;
    const talkArmAccent = talkEnergy > 0 ? Math.sin(frame * 0.36) * 0.14 * talkEnergy : 0;

    // Engine V21 Organic Human Breathing Micro-Chest Expand & Expressive Mood Head Tilt!
    const breath = Math.sin(timeSec * 2.35 + phaseOffset * 2.1);
    const moodHeadTilt =
      mood === 'curious'
        ? 0.14
        : mood === 'mischievous' || mood === 'smug'
          ? -0.07
          : mood === 'embarrassed'
            ? 0.09
            : mood === 'proud'
              ? -0.04
              : 0;
    const moodHeadPitch =
      mood === 'proud' ? -0.1 : mood === 'embarrassed' ? 0.12 : 0;

    rig.torso.position.set(p.torsoPosOffset[0], 2.86 + p.torsoPosOffset[1] + breath * 0.012, p.torsoPosOffset[2]);
    rig.torso.scale.set(1 + breath * 0.011, 1 + breath * 0.007, 1 + breath * 0.015);
    rig.torso.rotation.set(p.torsoRot[0], p.torsoRot[1], p.torsoRot[2]);
    rig.neck.rotation.set(
      p.neckRot[0] + activeHeadPitch + talkHeadPitch + moodHeadPitch,
      p.neckRot[1] + activeHeadYaw + talkHeadYaw,
      p.neckRot[2] + talkHeadRoll + moodHeadTilt,
    );
    if (smoothPhysics) {
      rig.hairMount.rotation.set(hairSway[0], hairSway[1], hairSway[2]);
    }
    const propeller = rig.hairMount.getObjectByName('SpinningPropeller');
    if (propeller) {
      propeller.rotation.y = (frame / Math.max(1, fps)) * 16.0;
    }
    const poppingToast = rig.hairMount.getObjectByName('PoppingToast');
    if (poppingToast) {
      const popCycle = (frame % 48) / 48;
      const popY = popCycle < 0.25 ? Math.sin((popCycle / 0.25) * Math.PI) * 0.42 : 0;
      poppingToast.position.y = 0.78 + popY;
    }
    rig.lShoulder.rotation.set(p.leftShoulderRot[0] - talkArmAccent, p.leftShoulderRot[1], p.leftShoulderRot[2]);
    rig.rShoulder.rotation.set(p.rightShoulderRot[0] + talkArmAccent, p.rightShoulderRot[1], p.rightShoulderRot[2]);
    rig.lElbow.rotation.set(clampElbowAngle(p.leftElbowRot), 0, 0);
    rig.rElbow.rotation.set(clampElbowAngle(p.rightElbowRot), 0, 0);
    // Keep hips anchored to torso jump/recoil offsets so the waist NEVER separates mid-air!
    const hipOffsetY = p.torsoPosOffset[1] > 0 ? p.torsoPosOffset[1] : p.torsoPosOffset[1] * 0.45;
    const femHipX =
      outfitPreset === 'weddingGown' || outfitPreset === 'chicDress' || outfitPreset === 'cashierApron'
        ? 0.38
        : 0.43;
    const gownLegDamp =
      outfitPreset === 'weddingGown' ? 0.62 : outfitPreset === 'chicDress' ? 0.66 : 1.0;
    rig.lHip.position.set(-femHipX + p.torsoPosOffset[0], 1.9 + hipOffsetY, p.torsoPosOffset[2]);
    rig.rHip.position.set(femHipX + p.torsoPosOffset[0], 1.9 + hipOffsetY, p.torsoPosOffset[2]);
    rig.lHip.rotation.set(p.leftHipRot[0] * gownLegDamp, p.leftHipRot[1], p.leftHipRot[2]);
    rig.rHip.rotation.set(p.rightHipRot[0] * gownLegDamp, p.rightHipRot[1], p.rightHipRot[2]);
    rig.lKnee.rotation.set(clampKneeAngle((p.leftKneeRot ?? 0) * gownLegDamp), 0, 0);
    rig.rKnee.rotation.set(clampKneeAngle((p.rightKneeRot ?? 0) * gownLegDamp), 0, 0);
    if (rig.skirtPivot) {
      // Graceful live fabric sway synced to stride so flared skirts look alive with ZERO leg clipping!
      const strideDelta = p.leftHipRot[0] - p.rightHipRot[0];
      rig.skirtPivot.rotation.set(-p.torsoRot[0] * 0.45 + Math.abs(strideDelta) * 0.04, 0, strideDelta * 0.08);
    }
  }, [
    rig,
    frame,
    fps,
    pose,
    blendFromPose,
    blendAlpha,
    phaseOffset,
    mood,
    eyeLook,
    autoBlink,
    winkRightEye,
    mouthOpen,
    speechGestures,
    smoothPhysics,
    autoGaitDistance,
    autoGaitSpeed,
    headLookAtYaw,
    headLookAtPitch,
    gazeTarget,
    feminineFace,
    outfitPreset,
    faceTattoo,
    beardStyle,
    irisColor,
  ]);

  const sq = Math.max(0, Math.min(1, squashStretch));
  const [vsx, vsy, vsz] = volumeSquashY !== 1 ? evalVolumePreservingSquash(volumeSquashY) : [1, 1, 1];
  const mutScale: [number, number, number] =
    bodyMutation === 'tinyGoblin'
      ? [0.52, 0.48, 0.52]
      : bodyMutation === 'giantTower'
        ? [1.55, 1.75, 1.55]
        : bodyMutation === 'wideChonk'
          ? [1.58, 0.94, 1.38]
          : [1, 1, 1];
  const ghostHoverY =
    bodyMutation === 'floatingGhost' ? 0.65 + Math.sin((frame / Math.max(1, fps)) * 3.8 + phaseOffset) * 0.28 : 0;
  // Engine V13 Compact Eye-Pleasing Scale (0.86x more compact, charming proportions while keeping y=0 grounded!)
  const v13Compact = 0.86;
  const finalScale: [number, number, number] = [
    scale * v13Compact * mutScale[0] * vsx * (1 + sq * 0.1),
    scale * v13Compact * mutScale[1] * vsy * (1 - sq * 0.16),
    scale * v13Compact * mutScale[2] * vsz * (1 + sq * 0.1),
  ];

  return (
    <group
      position={[position[0], position[1] + ghostHoverY, position[2]]}
      rotation={rotation}
      scale={finalScale}
    >
      <primitive object={rig.root} />
      <BonePropPortals
        rig={rig}
        boneProps={boneProps}
        rightHandGrip={rightHandGrip}
        leftHandGrip={leftHandGrip}
      />
    </group>
  );
};
