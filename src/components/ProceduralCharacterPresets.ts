import * as THREE from 'three';

export type CharacterArchetypeId =
  | 'billionaire'
  | 'judge'
  | 'cop'
  | 'doctor'
  | 'superhero'
  | 'hacker'
  | 'beggar'
  | 'grandma'
  | 'chef'
  | 'prisoner'
  | 'president'
  | 'ninja'
  | 'gamer'
  | 'scientist'
  | 'astronaut'
  | 'referee';

export type ProceduralHatType =
  | 'none'
  | 'topHat'
  | 'copCap'
  | 'chefHat'
  | 'beanie'
  | 'visor'
  | 'headband'
  | 'judgeWig'
  | 'astronautHelmet';

export interface ProceduralCostumeSpec {
  torsoColor: string;
  accentColor: string;
  pantsColor: string;
  sleeveColor: string;
  badgeText?: string;
  stripePattern?: 'vertical' | 'horizontal' | 'tie' | 'labCoat' | 'emblem';
  hatType: ProceduralHatType;
  hatColor?: string;
  capeColor?: string;
}

export const CHARACTER_ARCHETYPES: Record<CharacterArchetypeId, ProceduralCostumeSpec> = {
  billionaire: {
    torsoColor: '#0f172a',
    accentColor: '#facc15',
    pantsColor: '#020617',
    sleeveColor: '#0f172a',
    stripePattern: 'tie',
    hatType: 'topHat',
    hatColor: '#0f172a',
  },
  judge: {
    torsoColor: '#111827',
    accentColor: '#f8fafc',
    pantsColor: '#090d16',
    sleeveColor: '#111827',
    stripePattern: 'tie',
    hatType: 'judgeWig',
    hatColor: '#f1f5f9',
  },
  cop: {
    torsoColor: '#1d4ed8',
    accentColor: '#facc15',
    pantsColor: '#1e3a8a',
    sleeveColor: '#1d4ed8',
    badgeText: 'PD',
    stripePattern: 'emblem',
    hatType: 'copCap',
    hatColor: '#1e3a8a',
  },
  doctor: {
    torsoColor: '#f8fafc',
    accentColor: '#06b6d4',
    pantsColor: '#0f766e',
    sleeveColor: '#f8fafc',
    stripePattern: 'labCoat',
    hatType: 'none',
  },
  superhero: {
    torsoColor: '#dc2626',
    accentColor: '#facc15',
    pantsColor: '#1d4ed8',
    sleeveColor: '#dc2626',
    badgeText: 'S',
    stripePattern: 'emblem',
    hatType: 'none',
    capeColor: '#ef4444',
  },
  hacker: {
    torsoColor: '#090d16',
    accentColor: '#22c55e',
    pantsColor: '#0f172a',
    sleeveColor: '#090d16',
    badgeText: '</>',
    stripePattern: 'emblem',
    hatType: 'beanie',
    hatColor: '#111827',
  },
  beggar: {
    torsoColor: '#78716c',
    accentColor: '#57534e',
    pantsColor: '#44403c',
    sleeveColor: '#78716c',
    hatType: 'beanie',
    hatColor: '#57534e',
  },
  grandma: {
    torsoColor: '#f472b6',
    accentColor: '#fbcfe8',
    pantsColor: '#9d174d',
    sleeveColor: '#f472b6',
    hatType: 'none',
  },
  chef: {
    torsoColor: '#ffffff',
    accentColor: '#ef4444',
    pantsColor: '#1e293b',
    sleeveColor: '#ffffff',
    stripePattern: 'labCoat',
    hatType: 'chefHat',
    hatColor: '#ffffff',
  },
  prisoner: {
    torsoColor: '#f97316',
    accentColor: '#111827',
    pantsColor: '#ea580c',
    sleeveColor: '#f97316',
    stripePattern: 'horizontal',
    hatType: 'none',
  },
  president: {
    torsoColor: '#1e293b',
    accentColor: '#ef4444',
    pantsColor: '#0f172a',
    sleeveColor: '#1e293b',
    stripePattern: 'tie',
    hatType: 'none',
  },
  ninja: {
    torsoColor: '#0f172a',
    accentColor: '#ef4444',
    pantsColor: '#020617',
    sleeveColor: '#0f172a',
    hatType: 'headband',
    hatColor: '#ef4444',
  },
  gamer: {
    torsoColor: '#4c1d95',
    accentColor: '#22d3ee',
    pantsColor: '#1e1b4b',
    sleeveColor: '#4c1d95',
    badgeText: 'GG',
    stripePattern: 'emblem',
    hatType: 'visor',
    hatColor: '#22d3ee',
  },
  scientist: {
    torsoColor: '#f8fafc',
    accentColor: '#3b82f6',
    pantsColor: '#334155',
    sleeveColor: '#f8fafc',
    stripePattern: 'labCoat',
    hatType: 'none',
  },
  astronaut: {
    torsoColor: '#f1f5f9',
    accentColor: '#f97316',
    pantsColor: '#e2e8f0',
    sleeveColor: '#f1f5f9',
    badgeText: '★',
    stripePattern: 'emblem',
    hatType: 'astronautHelmet',
    hatColor: '#e2e8f0',
  },
  referee: {
    torsoColor: '#ffffff',
    accentColor: '#0f172a',
    pantsColor: '#0f172a',
    sleeveColor: '#ffffff',
    stripePattern: 'vertical',
    hatType: 'copCap',
    hatColor: '#0f172a',
  },
};

function makeCostumeTorsoTex(spec: ProceduralCostumeSpec): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = spec.torsoColor;
  ctx.fillRect(0, 0, 256, 256);

  if (spec.stripePattern === 'vertical') {
    ctx.fillStyle = spec.accentColor;
    for (let x = 16; x < 256; x += 48) {
      ctx.fillRect(x, 0, 20, 256);
    }
  } else if (spec.stripePattern === 'horizontal') {
    ctx.fillStyle = spec.accentColor;
    for (let y = 24; y < 256; y += 52) {
      ctx.fillRect(0, y, 256, 22);
    }
  } else if (spec.stripePattern === 'tie') {
    // White V-shirt collar + bold tie
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(84, 0);
    ctx.lineTo(172, 0);
    ctx.lineTo(128, 96);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = spec.accentColor;
    ctx.beginPath();
    ctx.moveTo(116, 18);
    ctx.lineTo(140, 18);
    ctx.lineTo(146, 190);
    ctx.lineTo(128, 220);
    ctx.lineTo(110, 190);
    ctx.closePath();
    ctx.fill();
  } else if (spec.stripePattern === 'labCoat') {
    ctx.fillStyle = spec.accentColor;
    ctx.fillRect(102, 0, 52, 256);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(100, 0, 6, 256);
    ctx.fillRect(150, 0, 6, 256);
  } else if (spec.stripePattern === 'emblem') {
    ctx.fillStyle = spec.accentColor;
    ctx.beginPath();
    ctx.arc(128, 118, 52, 0, Math.PI * 2);
    ctx.fill();
    if (spec.badgeText) {
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 44px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(spec.badgeText, 128, 122);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildProceduralHat(type: ProceduralHatType, color = '#1e293b'): THREE.Group | null {
  if (type === 'none') return null;
  const g = new THREE.Group();
  g.name = `ProceduralHat_${type}`;

  if (type === 'topHat') {
    const mat = new THREE.MeshStandardMaterial({color, roughness: 0.45});
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 16), mat);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.58, 0.85, 16), mat);
    crown.position.y = 0.44;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.64, 0.64, 0.14, 16),
      new THREE.MeshStandardMaterial({color: '#facc15', metalness: 0.7, roughness: 0.25}),
    );
    band.position.y = 0.14;
    g.add(brim, crown, band);
    g.position.y = 0.22;
  } else if (type === 'copCap') {
    const mat = new THREE.MeshStandardMaterial({color, roughness: 0.5});
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.6, 0.34, 14), mat);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.06, 0.52),
      new THREE.MeshStandardMaterial({color: '#020617', roughness: 0.2}),
    );
    visor.position.set(0, -0.1, 0.52);
    const badge = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.18, 0.06),
      new THREE.MeshStandardMaterial({color: '#facc15', metalness: 0.8}),
    );
    badge.position.set(0, 0.02, 0.64);
    g.add(base, visor, badge);
    g.position.y = 0.24;
  } else if (type === 'chefHat') {
    const mat = new THREE.MeshStandardMaterial({color, roughness: 0.8});
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.3, 14), mat);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 12), mat);
    puff.position.y = 0.55;
    g.add(band, puff);
    g.position.y = 0.22;
  } else if (type === 'beanie') {
    const mat = new THREE.MeshStandardMaterial({color, roughness: 0.85});
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.18, 14), mat);
    g.add(dome, cuff);
    g.position.y = 0.08;
  } else if (type === 'visor') {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.26, 0.22),
      new THREE.MeshBasicMaterial({color}),
    );
    bar.position.set(0, -0.26, 0.55);
    g.add(bar);
  } else if (type === 'headband') {
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(1.24, 0.18, 1.24),
      new THREE.MeshStandardMaterial({color, roughness: 0.6}),
    );
    band.position.y = -0.02;
    g.add(band);
  } else if (type === 'judgeWig') {
    const mat = new THREE.MeshStandardMaterial({color, roughness: 0.85});
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.34, 1.28), mat);
    top.position.y = 0.12;
    const curlL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.9, 10), mat);
    curlL.position.set(-0.66, -0.25, -0.05);
    const curlR = curlL.clone();
    curlR.position.x = 0.66;
    g.add(top, curlL, curlR);
  } else if (type === 'astronautHelmet') {
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(0.86, 16, 16),
      new THREE.MeshStandardMaterial({color: '#e2e8f0', transparent: true, opacity: 0.38, roughness: 0.12, metalness: 0.4}),
    );
    shell.position.y = -0.28;
    g.add(shell);
  }

  g.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = true;
  });
  return g;
}

/**
 * Applies a clean procedural costume shell, optional cape, and hat onto an R6 GLB rig.
 */
export function applyProceduralCostumeToRig(
  body: THREE.Object3D,
  archetype: CharacterArchetypeId,
): void {
  const spec = CHARACTER_ARCHETYPES[archetype];
  const rShoulder = body.getObjectByName('RightShoulder');
  const lShoulder = body.getObjectByName('LeftShoulder');
  const torso = body.getObjectByName('Torso');
  const hairMount = body.getObjectByName('HairMount');

  // Bug-prevention: Make underlying GLB outfit body/limb meshes non-rendering via `material.visible = false`
  // NEVER set `obj.visible = false` on parent joints (like Torso), because Three.js hides child limbs/Head too!
  const invisibleMat = new THREE.MeshBasicMaterial({visible: false});
  const replacedNames = new Set([
    'Torso',
    'TorsoMesh',
    'LeftArm',
    'RightArm',
    'LeftLeg',
    'RightLeg',
  ]);
  body.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const n = obj.name || '';
      const parentName = obj.parent?.name || '';
      if (
        !n.includes('Head') &&
        !n.includes('Face') &&
        !n.includes('Blink') &&
        !n.includes('Wink') &&
        (replacedNames.has(n) ||
          parentName === 'LeftShoulder' ||
          parentName === 'RightShoulder' ||
          parentName === 'LeftHip' ||
          parentName === 'RightHip')
      ) {
        obj.material = invisibleMat;
        obj.castShadow = false;
      }
    }
  });

  // Shift shoulders cleanly outside torso shell so arms never clip
  if (lShoulder) lShoulder.position.x += 0.1;
  if (rShoulder) rShoulder.position.x -= 0.1;

  if (torso) {
    const tex = makeCostumeTorsoTex(spec);
    const shell = new THREE.Mesh(
      new THREE.BoxGeometry(2.06, 2.04, 1.06),
      new THREE.MeshStandardMaterial({map: tex, roughness: 0.6}),
    );
    shell.castShadow = true;
    torso.add(shell);

    if (spec.capeColor) {
      const cape = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 2.8, 0.08),
        new THREE.MeshStandardMaterial({color: spec.capeColor, roughness: 0.7}),
      );
      cape.position.set(0, -0.4, -0.62);
      cape.rotation.x = 0.16;
      cape.castShadow = true;
      torso.add(cape);
    }
  }

  for (const arm of [lShoulder, rShoulder]) {
    if (arm) {
      const sleeve = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 2.04, 1.1),
        new THREE.MeshStandardMaterial({color: spec.sleeveColor, roughness: 0.65}),
      );
      sleeve.position.set(0, -0.51, 0);
      sleeve.castShadow = true;
      const hand = new THREE.Mesh(
        new THREE.BoxGeometry(1.08, 0.52, 1.08),
        new THREE.MeshStandardMaterial({color: '#F2CCA8', roughness: 0.72}),
      );
      hand.position.set(0, -1.78, 0);
      hand.castShadow = true;
      arm.add(sleeve, hand);
    }
  }

  for (const hipName of ['LeftHip', 'RightHip']) {
    const hip = body.getObjectByName(hipName);
    if (hip) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 2.02, 1.05),
        new THREE.MeshStandardMaterial({color: spec.pantsColor, roughness: 0.7}),
      );
      leg.position.set(0, -1.01, 0);
      leg.castShadow = true;
      hip.add(leg);
    }
  }

  if (hairMount && spec.hatType !== 'none') {
    const hat = buildProceduralHat(spec.hatType, spec.hatColor);
    if (hat) hairMount.add(hat);
  }
}
