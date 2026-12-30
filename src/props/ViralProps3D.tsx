import React, {useMemo} from 'react';
import * as THREE from 'three';

export type ViralPropId =
  | 'microphone'
  | 'goldenTrophy'
  | 'megaphone'
  | 'katana'
  | 'cashStack'
  | 'giantHammer'
  | 'smartphone'
  | 'throneChair'
  | 'laptop'
  | 'crown';

export function buildViralPropObject(propId: ViralPropId): THREE.Group {
  const g = new THREE.Group();
  g.name = `ViralProp_${propId}`;

  switch (propId) {
    case 'microphone': {
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.06, 0.72, 10),
        new THREE.MeshStandardMaterial({color: '#1e293b', roughness: 0.4}),
      );
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 12),
        new THREE.MeshStandardMaterial({color: '#94a3b8', metalness: 0.7, roughness: 0.25}),
      );
      head.position.y = 0.44;
      g.add(handle, head);
      break;
    }
    case 'goldenTrophy': {
      const gold = new THREE.MeshStandardMaterial({color: '#facc15', metalness: 0.8, roughness: 0.2});
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.22, 0.55),
        new THREE.MeshStandardMaterial({color: '#451a03', roughness: 0.6}),
      );
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.35, 10), gold);
      stem.position.y = 0.26;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.16, 0.48, 14), gold);
      cup.position.y = 0.66;
      g.add(base, stem, cup);
      break;
    }
    case 'megaphone': {
      const cone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.12, 0.75, 14),
        new THREE.MeshStandardMaterial({color: '#ef4444', roughness: 0.4}),
      );
      cone.rotation.x = Math.PI / 2;
      const handle = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.34, 0.14),
        new THREE.MeshStandardMaterial({color: '#0f172a'}),
      );
      handle.position.set(0, -0.22, -0.1);
      g.add(cone, handle);
      break;
    }
    case 'katana': {
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 2.3, 0.16),
        new THREE.MeshStandardMaterial({color: '#e2e8f0', metalness: 0.9, roughness: 0.15}),
      );
      blade.position.y = 1.25;
      const guard = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.08, 0.36),
        new THREE.MeshStandardMaterial({color: '#facc15', metalness: 0.7}),
      );
      guard.position.y = 0.12;
      const hilt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.07, 0.55, 8),
        new THREE.MeshStandardMaterial({color: '#1e293b'}),
      );
      hilt.position.y = -0.18;
      g.add(blade, guard, hilt);
      break;
    }
    case 'cashStack': {
      const bills = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.32, 0.4),
        new THREE.MeshStandardMaterial({color: '#22c55e', roughness: 0.6}),
      );
      const band = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.34, 0.42),
        new THREE.MeshStandardMaterial({color: '#fef08a', roughness: 0.5}),
      );
      g.add(bills, band);
      break;
    }
    case 'giantHammer': {
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 2.6, 10),
        new THREE.MeshStandardMaterial({color: '#78350f', roughness: 0.7}),
      );
      handle.position.y = 1.1;
      const head = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.85, 0.85),
        new THREE.MeshStandardMaterial({color: '#64748b', metalness: 0.6, roughness: 0.35}),
      );
      head.position.y = 2.4;
      g.add(handle, head);
      break;
    }
    case 'smartphone': {
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.68, 0.05),
        new THREE.MeshStandardMaterial({color: '#0f172a', roughness: 0.3}),
      );
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.31, 0.6, 0.015),
        new THREE.MeshBasicMaterial({color: '#38bdf8'}),
      );
      screen.position.z = 0.03;
      g.add(body, screen);
      break;
    }
    case 'throneChair': {
      const wood = new THREE.MeshStandardMaterial({color: '#7f1d1d', roughness: 0.5});
      const gold = new THREE.MeshStandardMaterial({color: '#facc15', metalness: 0.75, roughness: 0.25});
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 2.0), wood);
      seat.position.y = 1.1;
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.8, 0.45), wood);
      back.position.set(0, 2.8, -0.8);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 0.5), gold);
      trim.position.set(0, 4.7, -0.8);
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.8, 2.0), gold);
      armL.position.set(-1.1, 1.75, 0);
      const armR = armL.clone();
      armR.position.x = 1.1;
      g.add(seat, back, trim, armL, armR);
      break;
    }
    case 'laptop': {
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.06, 0.65),
        new THREE.MeshStandardMaterial({color: '#94a3b8', metalness: 0.5}),
      );
      const lid = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.62, 0.05),
        new THREE.MeshStandardMaterial({color: '#64748b', metalness: 0.5}),
      );
      lid.position.set(0, 0.31, -0.32);
      lid.rotation.x = -0.15;
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.84, 0.52),
        new THREE.MeshBasicMaterial({color: '#22d3ee'}),
      );
      screen.position.set(0, 0.31, -0.29);
      screen.rotation.x = -0.15;
      g.add(base, lid, screen);
      break;
    }
    case 'crown': {
      const gold = new THREE.MeshStandardMaterial({color: '#facc15', metalness: 0.85, roughness: 0.2});
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.52, 0.24, 12), gold);
      g.add(band);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.35, 4), gold);
        spike.position.set(Math.cos(a) * 0.45, 0.26, Math.sin(a) * 0.45);
        g.add(spike);
      }
      break;
    }
  }

  g.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = true;
  });
  return g;
}

export interface ViralProp3DProps {
  propId: ViralPropId;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

export const ViralProp3D: React.FC<ViralProp3DProps> = ({
  propId,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const obj = useMemo(() => buildViralPropObject(propId), [propId]);
  return <primitive object={obj} position={position} rotation={rotation} scale={scale} />;
};
