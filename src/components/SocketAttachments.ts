import * as THREE from 'three';
import {buildViralPropObject, type ViralPropId} from '../props/ViralProps3D';

export type CharacterSocketId =
  | 'mouth'
  | 'chin'
  | 'eyes'
  | 'headTop'
  | 'rightHand'
  | 'leftHand'
  | 'back';

export type BuiltinSocketItemId =
  | 'ductTapeX'
  | 'wizardBeard'
  | 'nerdGlasses'
  | 'redBowtie'
  | 'coffeeMug'
  | 'steamingCoffeeMug'
  | 'turkishTeaGlass'
  | 'ottomanKavuk'
  | 'pharaohNemes'
  | 'waterBottle'
  | 'frothyMug'
  | 'microMug'
  | 'jetpack'
  | 'haloRing';

export interface SocketAttachmentSpec {
  socket: CharacterSocketId;
  /** Either a built-in socket accessory or any ViralPropId */
  item: BuiltinSocketItemId | ViralPropId;
  /** Optional local fine-tuning offset inside the bone's coordinate space */
  offset?: [number, number, number];
  /** Optional local Euler rotation */
  rotation?: [number, number, number];
  /** Uniform scale multiplier (default 1) */
  scale?: number;
}

const BUILTIN_ITEMS = new Set<string>([
  'ductTapeX',
  'wizardBeard',
  'nerdGlasses',
  'redBowtie',
  'coffeeMug',
  'steamingCoffeeMug',
  'turkishTeaGlass',
  'ottomanKavuk',
  'pharaohNemes',
  'waterBottle',
  'frothyMug',
  'microMug',
  'jetpack',
  'haloRing',
]);

function buildSocketAccessory(item: BuiltinSocketItemId | ViralPropId): THREE.Group {
  if (!BUILTIN_ITEMS.has(item)) {
    return buildViralPropObject(item as ViralPropId);
  }

  const g = new THREE.Group();
  g.name = `SocketItem_${item}`;

  switch (item as BuiltinSocketItemId) {
    case 'ductTapeX': {
      const m1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.14, 0.04),
        new THREE.MeshStandardMaterial({color: '#cbd5e1', metalness: 0.55, roughness: 0.35}),
      );
      m1.rotation.z = 0.44;
      const m2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.14, 0.04),
        new THREE.MeshStandardMaterial({color: '#e2e8f0', metalness: 0.55, roughness: 0.35}),
      );
      m2.rotation.z = -0.44;
      m2.position.z = 0.01;
      g.add(m1, m2);
      break;
    }
    case 'wizardBeard': {
      const mat = new THREE.MeshStandardMaterial({color: '#f8fafc', roughness: 0.9});
      const stache = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.16, 0.16), mat);
      stache.position.set(0, 0.08, 0.12);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.85, 0.28), mat);
      upper.position.set(0, -0.95, 0.18);
      upper.castShadow = true;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.65, 4), mat);
      tip.position.set(0, -2.18, 0.18);
      g.add(stache, upper, tip);
      break;
    }
    case 'nerdGlasses': {
      const frameMat = new THREE.MeshStandardMaterial({color: '#0f172a', roughness: 0.3});
      const lensL = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 8, 16), frameMat);
      lensL.position.set(-0.2, 0, 0.05);
      const lensR = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 8, 16), frameMat);
      lensR.position.set(0.2, 0, 0.05);
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.04), frameMat);
      bridge.position.set(0, 0.02, 0.05);
      g.add(lensL, lensR, bridge);
      break;
    }
    case 'redBowtie': {
      const red = new THREE.MeshStandardMaterial({color: '#ef4444', roughness: 0.45});
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.08), red);
      l.position.set(-0.16, 0, 0);
      l.rotation.z = -0.3;
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.08), red);
      r.position.set(0.16, 0, 0);
      r.rotation.z = 0.3;
      const knot = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.11, 0.1),
        new THREE.MeshStandardMaterial({color: '#b91c1c'}),
      );
      g.add(l, r, knot);
      break;
    }
    case 'coffeeMug': {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.21, 0.48, 14),
        new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.25}),
      );
      const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.14, 0.04, 8, 12),
        new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.25}),
      );
      handle.position.x = 0.26;
      const liquid = new THREE.Mesh(
        new THREE.CircleGeometry(0.205, 16),
        new THREE.MeshStandardMaterial({color: '#451a03', roughness: 0.2}),
      );
      liquid.rotation.x = -Math.PI / 2;
      liquid.position.y = 0.244;
      g.add(cup, handle, liquid);
      break;
    }
    case 'steamingCoffeeMug': {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.21, 0.52, 16),
        new THREE.MeshStandardMaterial({color: '#f8fafc', roughness: 0.3}),
      );
      cup.position.y = 0.14;
      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.248, 0.23, 0.2, 16),
        new THREE.MeshStandardMaterial({color: '#78350f', roughness: 0.75}),
      );
      sleeve.position.y = 0.13;
      const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.13, 0.04, 8, 14, Math.PI),
        new THREE.MeshStandardMaterial({color: '#f8fafc', roughness: 0.3}),
      );
      handle.position.set(0.24, 0.14, 0);
      handle.rotation.z = -Math.PI / 2;
      const liquid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.21, 0.21, 0.025, 14),
        new THREE.MeshStandardMaterial({color: '#3b1d0a', roughness: 0.2}),
      );
      liquid.position.y = 0.405;
      // Stylized rising steam puffs attached above mug
      const steamMat = new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      });
      const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), steamMat);
      p1.position.set(-0.04, 0.58, 0);
      const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), steamMat);
      p2.position.set(0.05, 0.8, 0.02);
      const p3 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), steamMat);
      p3.position.set(-0.03, 1.02, -0.02);
      g.add(cup, sleeve, handle, liquid, p1, p2, p3);
      break;
    }
    case 'turkishTeaGlass': {
      const saucer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.24, 0.06, 16),
        new THREE.MeshStandardMaterial({color: '#f8fafc', roughness: 0.25}),
      );
      saucer.position.y = -0.06;
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.02, 6, 16),
        new THREE.MeshStandardMaterial({color: '#dc2626', roughness: 0.35}),
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -0.03;
      const lower = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.15, 0.22, 14),
        new THREE.MeshStandardMaterial({color: '#b91c1c', roughness: 0.18}),
      );
      lower.position.y = 0.08;
      const upper = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.12, 0.24, 14),
        new THREE.MeshStandardMaterial({color: '#dc2626', transparent: true, opacity: 0.9, roughness: 0.15}),
      );
      upper.position.y = 0.3;
      const steamMat = new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      });
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), steamMat);
      s1.position.set(0.02, 0.56, 0);
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), steamMat);
      s2.position.set(-0.04, 0.76, 0);
      g.add(saucer, rim, lower, upper, s1, s2);
      break;
    }
    case 'ottomanKavuk': {
      // Positioned cleanly atop HairMount (headTop basePos y=+0.52 -> offset y=-0.44 sits right at y=5.06!)
      const wrap = new THREE.Group();
      wrap.position.set(0, -0.44, 0);
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.76, 0.64, 0.52, 16),
        new THREE.MeshStandardMaterial({color: '#f8fafc', roughness: 0.6}),
      );
      body.position.y = 0.08;
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.66, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({color: '#f1f5f9', roughness: 0.6}),
      );
      dome.position.y = 0.34;
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.38, 0.25, 14),
        new THREE.MeshStandardMaterial({color: '#991b1b', roughness: 0.5}),
      );
      crown.position.y = 0.44;
      const goldBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.68, 0.1, 16),
        new THREE.MeshStandardMaterial({color: '#eab308', metalness: 0.5, roughness: 0.3}),
      );
      goldBand.position.y = -0.08;
      wrap.add(body, dome, crown, goldBand);
      g.add(wrap);
      break;
    }
    case 'pharaohNemes': {
      // Positioned cleanly atop HairMount (headTop basePos y=+0.52 -> offset y=-0.58 sits right at y=4.92!)
      const wrap = new THREE.Group();
      wrap.position.set(0, -0.58, 0);
      const top = new THREE.Mesh(
        new THREE.BoxGeometry(1.48, 0.52, 1.2),
        new THREE.MeshStandardMaterial({color: '#eab308', roughness: 0.35, metalness: 0.35}),
      );
      top.position.set(0, 0.2, -0.04);
      const flapL = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 1.05, 0.78),
        new THREE.MeshStandardMaterial({color: '#1d4ed8', roughness: 0.4}),
      );
      flapL.position.set(-0.72, -0.35, 0.04);
      flapL.rotation.z = 0.14;
      const flapR = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 1.05, 0.78),
        new THREE.MeshStandardMaterial({color: '#1d4ed8', roughness: 0.4}),
      );
      flapR.position.set(0.72, -0.35, 0.04);
      flapR.rotation.z = -0.14;
      const stripe1 = new THREE.Mesh(
        new THREE.BoxGeometry(1.42, 0.12, 0.04),
        new THREE.MeshStandardMaterial({color: '#1d4ed8'}),
      );
      stripe1.position.set(0, 0.14, 0.58);
      const stripe2 = new THREE.Mesh(
        new THREE.BoxGeometry(1.42, 0.1, 0.04),
        new THREE.MeshStandardMaterial({color: '#1d4ed8'}),
      );
      stripe2.position.set(0, 0.32, 0.58);
      const cobra = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.36, 0.12),
        new THREE.MeshStandardMaterial({color: '#facc15', metalness: 0.8, roughness: 0.2}),
      );
      cobra.position.set(0, 0.36, 0.62);
      wrap.add(top, flapL, flapR, stripe1, stripe2, cobra);
      g.add(wrap);
      break;
    }
    case 'waterBottle': {
      // Crystal-blue H2O bottle oriented cleanly upright when mounted in hand socket
      const inner = new THREE.Group();
      inner.rotation.x = -Math.PI / 2;
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.78, 12),
        new THREE.MeshStandardMaterial({color: '#38bdf8', transparent: true, opacity: 0.82, roughness: 0.14}),
      );
      body.position.y = 0.15;
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.232, 0.232, 0.26, 12),
        new THREE.MeshStandardMaterial({color: '#e0f2fe', roughness: 0.35}),
      );
      band.position.y = 0.15;
      const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.17, 0.16, 10),
        new THREE.MeshStandardMaterial({color: '#7dd3fc', roughness: 0.18}),
      );
      neck.position.y = 0.62;
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.12, 10),
        new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.3}),
      );
      cap.position.y = 0.74;
      inner.add(body, band, neck, cap);
      g.add(inner);
      break;
    }
    case 'frothyMug':
    case 'microMug': {
      const s = item === 'microMug' ? 0.36 : 1.0;
      const inner = new THREE.Group();
      inner.rotation.x = -Math.PI / 2;
      inner.scale.set(s, s, s);
      const mug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.28, 0.82, 14),
        new THREE.MeshStandardMaterial({color: '#f59e0b', roughness: 0.18, metalness: 0.08}),
      );
      mug.position.y = 0.18;
      const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.19, 0.055, 8, 14),
        new THREE.MeshStandardMaterial({color: '#fde68a', roughness: 0.2}),
      );
      handle.position.set(0.35, 0.18, 0);
      inner.add(mug, handle);
      const foamMat = new THREE.MeshStandardMaterial({color: '#fffbeb', roughness: 0.82});
      const blobs: [number, number, number, number][] = [
        [0, 0.65, 0, 0.27],
        [-0.17, 0.61, 0.11, 0.19],
        [0.17, 0.62, -0.09, 0.19],
        [0.04, 0.6, -0.17, 0.17],
      ];
      for (const [bx, by, bz, br] of blobs) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(br, 10, 8), foamMat);
        b.position.set(bx, by, bz);
        inner.add(b);
      }
      g.add(inner);
      break;
    }
    case 'jetpack': {
      const metal = new THREE.MeshStandardMaterial({color: '#94a3b8', metalness: 0.75, roughness: 0.25});
      const tankL = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.35, 12), metal);
      tankL.position.set(-0.38, 0, 0);
      const tankR = tankL.clone();
      tankR.position.x = 0.38;
      const nozzleL = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.5, 10),
        new THREE.MeshBasicMaterial({color: '#fb923c'}),
      );
      nozzleL.position.set(-0.38, -0.92, 0);
      nozzleL.rotation.x = Math.PI;
      const nozzleR = nozzleL.clone();
      nozzleR.position.x = 0.38;
      g.add(tankL, tankR, nozzleL, nozzleR);
      break;
    }
    case 'haloRing': {
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.06, 8, 24),
        new THREE.MeshBasicMaterial({color: '#facc15'}),
      );
      halo.rotation.x = Math.PI / 2;
      g.add(halo);
      break;
    }
  }

  g.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = true;
  });
  return g;
}

/**
 * Welds a list of SocketAttachmentSpecs directly onto exact R6 anatomical bones
 * (`FaceMount`, `HairMount`, `RightShoulder`, `LeftShoulder`, `Torso`) so accessories
 * follow jumps, sits, head nods, and scale changes with 0.00 mm drift!
 */
export function attachSocketItemsToRig(
  body: THREE.Object3D,
  attachments: SocketAttachmentSpec[],
): void {
  const faceMount = body.getObjectByName('FaceMount');
  const hairMount = body.getObjectByName('HairMount');
  const rShoulder = body.getObjectByName('RightShoulder');
  const lShoulder = body.getObjectByName('LeftShoulder');
  const torso = body.getObjectByName('Torso');

  for (const spec of attachments) {
    const obj = buildSocketAccessory(spec.item);
    const sc = spec.scale ?? 1;
    obj.scale.set(sc, sc, sc);

    let parent: THREE.Object3D | undefined;
    let basePos: [number, number, number] = [0, 0, 0];
    let baseRot: [number, number, number] = [0, 0, 0];

    switch (spec.socket) {
      case 'mouth':
        parent = faceMount;
        basePos = [0, -0.2, 0.07];
        break;
      case 'chin':
        parent = faceMount;
        basePos = [0, -0.42, 0.08];
        break;
      case 'eyes':
        parent = faceMount;
        basePos = [0, 0.1, 0.07];
        break;
      case 'headTop':
        parent = hairMount;
        basePos = [0, 0.52, 0];
        break;
      case 'rightHand':
        parent = rShoulder;
        basePos = [0, -1.78, 0.42];
        baseRot = [Math.PI / 2, 0, 0];
        break;
      case 'leftHand':
        parent = lShoulder;
        basePos = [0, -1.78, 0.42];
        baseRot = [Math.PI / 2, 0, 0];
        break;
      case 'back':
        parent = torso;
        basePos = [0, 0.1, -0.78];
        break;
    }

    if (!parent) continue;
    const off = spec.offset ?? [0, 0, 0];
    const rot = spec.rotation ?? [0, 0, 0];
    obj.position.set(basePos[0] + off[0], basePos[1] + off[1], basePos[2] + off[2]);
    obj.rotation.set(baseRot[0] + rot[0], baseRot[1] + rot[1], baseRot[2] + rot[2]);
    parent.add(obj);
  }
}
