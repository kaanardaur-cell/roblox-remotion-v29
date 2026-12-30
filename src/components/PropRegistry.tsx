import React, {useMemo} from 'react';
import * as THREE from 'three';

export type PropId =
  | 'beancan'
  | 'megaphone'
  | 'trumpet'
  | 'dumbbells'
  | 'basketball'
  | 'burrito'
  | 'fingerball'
  | 'trophy'
  | 'cashStack'
  | 'microphone'
  | 'chain';

function makeDumbbellMesh(): THREE.Group {
  const g = new THREE.Group();
  const bar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.85, 10),
    new THREE.MeshStandardMaterial({color: '#94a3b8', metalness: 0.6, roughness: 0.35}),
  );
  bar.rotation.z = Math.PI / 2;
  const p1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.16, 12),
    new THREE.MeshStandardMaterial({color: '#0f172a', roughness: 0.55}),
  );
  p1.rotation.z = Math.PI / 2;
  p1.position.x = -0.35;
  const p2 = p1.clone();
  p2.position.x = 0.35;
  g.add(bar, p1, p2);
  g.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = true;
  });
  return g;
}

/**
 * Builds a deterministic Three.js prop group suitable for welding onto R6 limb joints
 * or mounting standalone in a 3D scene via <WorldProp />.
 */
export function buildPropObject(propId: PropId): THREE.Group {
  const root = new THREE.Group();
  root.name = `Prop_${propId}`;

  switch (propId) {
    case 'dumbbells': {
      const db = makeDumbbellMesh();
      root.add(db);
      break;
    }
    case 'beancan': {
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.52, 14),
        new THREE.MeshStandardMaterial({color: '#dc2626', roughness: 0.45}),
      );
      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.25, 0.05, 14),
        new THREE.MeshStandardMaterial({color: '#e2e8f0', metalness: 0.6, roughness: 0.3}),
      );
      lid.position.y = 0.27;
      root.add(cyl, lid);
      break;
    }
    case 'megaphone': {
      const bell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.14, 0.9, 16),
        new THREE.MeshStandardMaterial({color: '#ef4444', roughness: 0.4}),
      );
      bell.rotation.x = Math.PI / 2;
      bell.position.z = 0.45;
      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.44, 0.44, 0.06, 16),
        new THREE.MeshStandardMaterial({color: '#f8fafc', roughness: 0.4}),
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.z = 0.9;
      root.add(bell, rim);
      break;
    }
    case 'trumpet': {
      const tube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.85, 12),
        new THREE.MeshStandardMaterial({color: '#facc15', metalness: 0.85, roughness: 0.22}),
      );
      tube.rotation.x = Math.PI / 2;
      tube.position.z = 0.42;
      const bell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.07, 0.3, 16),
        new THREE.MeshStandardMaterial({color: '#eab308', metalness: 0.85, roughness: 0.2}),
      );
      bell.rotation.x = -Math.PI / 2;
      bell.position.z = 0.92;
      root.add(tube, bell);
      break;
    }
    case 'basketball':
    case 'fingerball': {
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.5, 18, 18),
        new THREE.MeshStandardMaterial({color: '#ea580c', roughness: 0.42}),
      );
      const seamMat = new THREE.MeshStandardMaterial({color: '#1e293b', roughness: 0.6});
      const seam1 = new THREE.Mesh(new THREE.TorusGeometry(0.502, 0.022, 8, 24), seamMat);
      const seam2 = seam1.clone();
      seam2.rotation.y = Math.PI / 2;
      root.add(ball, seam1, seam2);
      break;
    }
    case 'burrito': {
      const foil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.24, 0.85, 14),
        new THREE.MeshStandardMaterial({color: '#e2e8f0', metalness: 0.65, roughness: 0.3}),
      );
      const tort = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.26, 0.42, 14),
        new THREE.MeshStandardMaterial({color: '#e6c48a', roughness: 0.8}),
      );
      tort.position.y = 0.52;
      const lettuce = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 8),
        new THREE.MeshStandardMaterial({color: '#4ade80', roughness: 0.7}),
      );
      lettuce.position.set(-0.07, 0.78, 0.04);
      const salsa = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 8, 8),
        new THREE.MeshStandardMaterial({color: '#ef4444', roughness: 0.5}),
      );
      salsa.position.set(0.08, 0.8, -0.04);
      root.add(foil, tort, lettuce, salsa);
      break;
    }
    case 'trophy': {
      const goldMat = new THREE.MeshStandardMaterial({
        color: '#facc15',
        metalness: 0.85,
        roughness: 0.18,
      });
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.22, 0.46),
        new THREE.MeshStandardMaterial({color: '#1e293b', roughness: 0.4}),
      );
      base.position.y = 0.11;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.3, 12), goldMat);
      stem.position.y = 0.35;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.14, 0.48, 16), goldMat);
      cup.position.y = 0.72;
      root.add(base, stem, cup);
      break;
    }
    case 'cashStack': {
      const greenMat = new THREE.MeshStandardMaterial({color: '#22c55e', roughness: 0.65});
      const bandMat = new THREE.MeshStandardMaterial({color: '#fef08a', roughness: 0.45});
      for (let i = 0; i < 3; i++) {
        const bill = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.28), greenMat);
        bill.position.y = i * 0.07;
        bill.rotation.y = (i - 1) * 0.05;
        root.add(bill);
      }
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.3), bandMat);
      band.position.y = 0.07;
      root.add(band);
      break;
    }
    case 'microphone': {
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.06, 0.65, 12),
        new THREE.MeshStandardMaterial({color: '#0f172a', metalness: 0.4, roughness: 0.45}),
      );
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 14, 14),
        new THREE.MeshStandardMaterial({color: '#cbd5e1', metalness: 0.8, roughness: 0.25}),
      );
      head.position.y = 0.38;
      root.add(handle, head);
      break;
    }
    case 'chain': {
      const goldMat = new THREE.MeshStandardMaterial({
        color: '#fbbf24',
        metalness: 0.9,
        roughness: 0.15,
      });
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.08, 10, 24), goldMat);
      loop.rotation.x = Math.PI / 2 - 0.35;
      const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 16), goldMat);
      medallion.rotation.x = Math.PI / 2;
      medallion.position.set(0, -0.25, 0.55);
      root.add(loop, medallion);
      break;
    }
  }

  root.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return root;
}

/** Attaches a PropId onto the target R6 character shoulder/torso joints cleanly */
export function attachPropToRig(
  propId: PropId,
  rShoulder: THREE.Object3D | undefined,
  lShoulder: THREE.Object3D | undefined,
  torso: THREE.Object3D | undefined,
): void {
  if (propId === 'dumbbells') {
    if (rShoulder) {
      const rightDb = buildPropObject('dumbbells');
      rightDb.position.set(-0.32, -1.8, 0.25);
      rShoulder.add(rightDb);
    }
    if (lShoulder) {
      const leftDb = buildPropObject('dumbbells');
      leftDb.position.set(0.32, -1.8, 0.25);
      lShoulder.add(leftDb);
    }
    return;
  }

  if (propId === 'chain' && torso) {
    const ch = buildPropObject('chain');
    ch.position.set(0, 0.85, 0.05);
    torso.add(ch);
    return;
  }

  if (propId === 'beancan' && lShoulder) {
    const can = buildPropObject('beancan');
    can.position.set(0.1, -1.82, 0.18);
    lShoulder.add(can);
    return;
  }

  if (!rShoulder) return;
  const obj = buildPropObject(propId);
  switch (propId) {
    case 'megaphone':
      obj.position.set(-0.08, -1.75, 0.1);
      obj.rotation.x = -Math.PI / 2;
      break;
    case 'trumpet':
      obj.position.set(-0.05, -1.75, 0.08);
      obj.rotation.x = -Math.PI / 2;
      break;
    case 'basketball':
      obj.position.set(-0.08, -1.95, 0.15);
      break;
    case 'burrito':
      obj.position.set(-0.1, -1.68, 0.38);
      obj.rotation.x = -Math.PI / 2 + 0.35;
      break;
    case 'fingerball':
      obj.position.set(0, -2.45, 0);
      break;
    case 'trophy':
      obj.position.set(-0.06, -1.95, 0.15);
      obj.rotation.x = -Math.PI / 2;
      break;
    case 'cashStack':
      obj.position.set(-0.06, -1.88, 0.22);
      break;
    case 'microphone':
      obj.position.set(-0.05, -1.72, 0.22);
      obj.rotation.x = -Math.PI / 3;
      break;
  }
  rShoulder.add(obj);
}

export interface WorldPropProps {
  id: PropId;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

/** Declarative Three/R3F wrapper for placing any PropId directly in 3D scenes */
export const WorldProp: React.FC<WorldPropProps> = ({
  id,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const obj = useMemo(() => buildPropObject(id), [id]);
  return (
    <primitive
      object={obj}
      position={position}
      rotation={rotation}
      scale={[scale, scale, scale]}
    />
  );
};
