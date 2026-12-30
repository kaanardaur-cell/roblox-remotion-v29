import * as THREE from 'three';

export type FaceEffectId =
  | 'none'
  | 'dollarEyes'
  | 'glowingEyes'
  | 'sweatDrop'
  | 'angerVein'
  | 'heartEyes'
  | 'dizzySpiral'
  | 'cryingWaterfall'
  | 'laserEyes'
  | 'blushLines'
  | 'shockedJawDrop'
  | 'sunglassesDrop'
  | 'haloRing';

function makePlaneTex(
  size: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  draw(ctx);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

export function buildTalkingMouthGroup(skinColor = '#F2CCA8'): THREE.Group {
  const g = new THREE.Group();
  g.name = 'TalkingMouthOverlay';

  // CleanFaceComposer: lighting-matched skin mask cleanly covers any static mouth drawn on the underlying PNG
  const mask = new THREE.Mesh(
    new THREE.PlaneGeometry(0.54, 0.3),
    new THREE.MeshStandardMaterial({
      color: skinColor,
      roughness: 0.75,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    }),
  );
  mask.position.set(0, -0.2, 0.032);
  mask.renderOrder = 14;

  const outer = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.26),
    new THREE.MeshBasicMaterial({
      color: '#111827',
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    }),
  );
  outer.position.set(0, -0.2, 0.036);
  outer.renderOrder = 15;

  const tongue = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.14),
    new THREE.MeshBasicMaterial({
      color: '#ef4444',
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -5,
    }),
  );
  tongue.position.set(0, -0.24, 0.04);
  tongue.renderOrder = 16;

  g.add(mask, outer, tongue);
  g.visible = false;
  return g;
}

export function updateTalkingMouth(group: THREE.Object3D | undefined, mouthOpen: number | undefined): void {
  if (!group) return;
  if (mouthOpen === undefined || mouthOpen <= 0.03) {
    group.visible = false;
    return;
  }
  group.visible = true;
  const open = Math.max(0.15, Math.min(0.85, mouthOpen));
  group.scale.set(0.75 + open * 0.2, 0.22 + open * 0.72, 1);
}

export function buildFaceEffectGroup(effect: FaceEffectId): THREE.Group | null {
  if (effect === 'none') return null;
  const g = new THREE.Group();
  g.name = 'FaceFXOverlay';

  const makeEyeSprite = (tex: THREE.CanvasTexture, x: number, y: number, w = 0.28, h = 0.28) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
      }),
    );
    m.position.set(x, y, 0.045);
    m.renderOrder = 15;
    return m;
  };

  if (effect === 'dollarEyes') {
    const tex = makePlaneTex(128, (ctx) => {
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(64, 64, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.font = '900 84px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', 64, 68);
    });
    g.add(makeEyeSprite(tex, -0.18, 0.08), makeEyeSprite(tex, 0.18, 0.08));
  } else if (effect === 'glowingEyes') {
    const tex = makePlaneTex(128, (ctx) => {
      const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, '#38bdf8');
      grad.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    });
    g.add(makeEyeSprite(tex, -0.18, 0.08, 0.38, 0.38), makeEyeSprite(tex, 0.18, 0.08, 0.38, 0.38));
  } else if (effect === 'heartEyes') {
    const tex = makePlaneTex(128, (ctx) => {
      ctx.fillStyle = '#ec4899';
      ctx.font = '900 92px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('♥', 64, 68);
    });
    g.add(makeEyeSprite(tex, -0.18, 0.08), makeEyeSprite(tex, 0.18, 0.08));
  } else if (effect === 'dizzySpiral') {
    const tex = makePlaneTex(128, (ctx) => {
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 10;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 5; a += 0.2) {
        const r = a * 3.4;
        const px = 64 + Math.cos(a) * r;
        const py = 64 + Math.sin(a) * r;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    });
    const left = makeEyeSprite(tex, -0.18, 0.08, 0.3, 0.3);
    left.name = 'SpiralL';
    const right = makeEyeSprite(tex, 0.18, 0.08, 0.3, 0.3);
    right.name = 'SpiralR';
    g.add(left, right);
  } else if (effect === 'sweatDrop') {
    const tex = makePlaneTex(128, (ctx) => {
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(64, 16);
      ctx.quadraticCurveTo(106, 74, 64, 112);
      ctx.quadraticCurveTo(22, 74, 64, 16);
      ctx.fill();
      ctx.stroke();
    });
    const drop = makeEyeSprite(tex, 0.42, 0.28, 0.26, 0.32);
    drop.name = 'SweatDrop';
    g.add(drop);
  } else if (effect === 'angerVein') {
    const tex = makePlaneTex(128, (ctx) => {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      for (let q = 0; q < 4; q++) {
        ctx.save();
        ctx.translate(64, 64);
        ctx.rotate((q * Math.PI) / 2);
        ctx.beginPath();
        ctx.moveTo(14, 14);
        ctx.quadraticCurveTo(20, 32, 42, 34);
        ctx.stroke();
        ctx.restore();
      }
    });
    const vein = makeEyeSprite(tex, 0.36, 0.34, 0.32, 0.32);
    vein.name = 'AngerVein';
    g.add(vein);
  } else if (effect === 'cryingWaterfall') {
    const tex = makePlaneTex(128, (ctx) => {
      const grad = ctx.createLinearGradient(0, 0, 0, 128);
      grad.addColorStop(0, '#bae6fd');
      grad.addColorStop(1, '#0284c7');
      ctx.fillStyle = grad;
      ctx.fillRect(24, 0, 80, 128);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(36, 12, 16, 100);
      ctx.fillRect(76, 18, 12, 92);
    });
    const tearL = makeEyeSprite(tex, -0.18, -0.08, 0.14, 0.36);
    tearL.name = 'TearL';
    const tearR = makeEyeSprite(tex, 0.18, -0.08, 0.14, 0.36);
    tearR.name = 'TearR';
    g.add(tearL, tearR);
  } else if (effect === 'laserEyes') {
    const tex = makePlaneTex(128, (ctx) => {
      const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, '#ef4444');
      grad.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    });
    g.add(makeEyeSprite(tex, -0.18, 0.08, 0.4, 0.4), makeEyeSprite(tex, 0.18, 0.08, 0.4, 0.4));
    const beamMat = new THREE.MeshBasicMaterial({color: '#ef4444', transparent: true, opacity: 0.85});
    const beamL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 4.5, 8), beamMat);
    beamL.rotation.x = Math.PI / 2;
    beamL.position.set(-0.18, 0.08, 2.3);
    const beamR = beamL.clone();
    beamR.position.set(0.18, 0.08, 2.3);
    g.add(beamL, beamR);
  } else if (effect === 'blushLines') {
    const tex = makePlaneTex(128, (ctx) => {
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(22 + i * 32, 92);
        ctx.lineTo(44 + i * 32, 36);
        ctx.stroke();
      }
    });
    g.add(makeEyeSprite(tex, -0.28, -0.06, 0.28, 0.2), makeEyeSprite(tex, 0.28, -0.06, 0.28, 0.2));
  } else if (effect === 'shockedJawDrop') {
    const tex = makePlaneTex(128, (ctx) => {
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(64, 64, 42, 54, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    const jaw = makeEyeSprite(tex, 0, -0.25, 0.34, 0.42);
    jaw.name = 'ShockedJaw';
    g.add(jaw);
  } else if (effect === 'sunglassesDrop') {
    const shades = new THREE.Group();
    shades.name = 'ShadesGroup';
    const mat = new THREE.MeshBasicMaterial({color: '#020617'});
    const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.05), mat);
    lensL.position.set(-0.2, 0.08, 0.06);
    const lensR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.05), mat);
    lensR.position.set(0.2, 0.08, 0.06);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.05), mat);
    bridge.position.set(0, 0.11, 0.06);
    shades.add(lensL, lensR, bridge);
    g.add(shades);
  } else if (effect === 'haloRing') {
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.06, 8, 24),
      new THREE.MeshBasicMaterial({color: '#facc15'}),
    );
    halo.name = 'HaloRing';
    halo.rotation.x = Math.PI / 2;
    halo.position.set(0, 0.85, -0.45);
    g.add(halo);
  }

  return g;
}

export function updateFaceEffect(
  group: THREE.Object3D | undefined,
  effect: FaceEffectId,
  frame: number,
  fps: number,
): void {
  if (!group) return;
  const t = frame / fps;
  if (effect === 'dizzySpiral') {
    const l = group.getObjectByName('SpiralL');
    const r = group.getObjectByName('SpiralR');
    if (l) l.rotation.z = t * 9.0;
    if (r) r.rotation.z = -t * 9.0;
  } else if (effect === 'sweatDrop') {
    const d = group.getObjectByName('SweatDrop');
    if (d) d.position.y = 0.32 - ((t * 0.8) % 0.28);
  } else if (effect === 'angerVein') {
    const v = group.getObjectByName('AngerVein');
    if (v) {
      const s = 0.9 + Math.abs(Math.sin(t * 10)) * 0.35;
      v.scale.set(s, s, 1);
    }
  } else if (effect === 'cryingWaterfall') {
    const tl = group.getObjectByName('TearL');
    const tr = group.getObjectByName('TearR');
    const bob = -0.16 - Math.abs(Math.sin(t * 12)) * 0.06;
    if (tl) tl.position.y = bob;
    if (tr) tr.position.y = bob;
  } else if (effect === 'sunglassesDrop') {
    const sh = group.getObjectByName('ShadesGroup');
    if (sh) {
      const drop = Math.max(0, 0.65 - t * 2.2);
      sh.position.y = drop;
    }
  } else if (effect === 'haloRing') {
    const h = group.getObjectByName('HaloRing');
    if (h) {
      h.position.y = 0.85 + Math.sin(t * 3.5) * 0.06;
      h.rotation.z = t * 1.8;
    }
  }
}
