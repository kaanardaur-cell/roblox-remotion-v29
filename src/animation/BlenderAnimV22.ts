/**
 * Engine V22 Fluid Blender-Grade Character Animation System:
 * - Authentic snappy Roblox/Blender R6/R15 choreography with anticipation, overshoot & secondary head follow-through
 * - Supports smooth pose cross-fading (`blendBlenderPoseV22`) so transitions never snap mechanically!
 */

export type BlenderPoseV22 =
  | 'idle'
  | 'talk'
  | 'excitedWave'
  | 'tableLean'
  | 'windowAdmire'
  | 'walk'
  | 'run'
  | 'shockedGasp'
  | 'dramaticPoint'
  | 'celebrateJump'
  | 'smugBoss'
  | 'danceGroove';

export interface BlenderRigPoseV22 {
  bodyY: number;
  bodyRotX: number;
  bodyRotY: number;
  bodyRotZ: number;
  headRotX: number;
  headRotY: number;
  headRotZ: number;
  lArmRotX: number;
  lArmRotZ: number;
  rArmRotX: number;
  rArmRotZ: number;
  lLegRotX: number;
  lLegRotZ: number;
  rLegRotX: number;
  rLegRotZ: number;
}

const ZERO_POSE: BlenderRigPoseV22 = {
  bodyY: 0,
  bodyRotX: 0,
  bodyRotY: 0,
  bodyRotZ: 0,
  headRotX: 0,
  headRotY: 0,
  headRotZ: 0,
  lArmRotX: 0,
  lArmRotZ: -0.06,
  rArmRotX: 0,
  rArmRotZ: 0.06,
  lLegRotX: 0,
  lLegRotZ: 0,
  rLegRotX: 0,
  rLegRotZ: 0,
};

/** Smooth S-curve easing helper */
export function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** Crisp Blender overshoot curve (slight elastic settle at end!) */
export function easeOutBack(t: number, overshoot = 1.45): number {
  const x = Math.max(0, Math.min(1, t));
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
}

export function evalBlenderPoseV22(
  pose: BlenderPoseV22,
  frame: number,
  fps: number,
  phaseOffset = 0,
  mouthOpen = 0,
): BlenderRigPoseV22 {
  const t = frame / Math.max(1, fps) + phaseOffset;
  const p: BlenderRigPoseV22 = {...ZERO_POSE};

  // Organic breathing & subtle weight shift present on all poses
  const breath = Math.sin(t * 2.4);
  const microSway = Math.sin(t * 1.15) * 0.025;

  switch (pose) {
    case 'idle': {
      p.bodyY = breath * 0.015;
      p.bodyRotZ = microSway;
      p.headRotY = Math.sin(t * 0.9) * 0.06;
      p.headRotX = breath * 0.025;
      p.lArmRotZ = -0.08 - breath * 0.02;
      p.rArmRotZ = 0.08 + breath * 0.02;
      p.lArmRotX = Math.sin(t * 1.2) * 0.04;
      p.rArmRotX = -Math.sin(t * 1.2) * 0.04;
      break;
    }
    case 'talk': {
      const talk = Math.max(0.25, mouthOpen);
      const g1 = Math.sin(t * 5.2);
      const g2 = Math.cos(t * 3.8);
      p.bodyY = Math.abs(g1) * 0.03 * talk;
      p.bodyRotY = g2 * 0.08 * talk;
      p.bodyRotX = 0.04;
      p.headRotX = Math.sin(t * 6.4) * 0.07 * talk;
      p.headRotY = g2 * 0.1 * talk;
      p.headRotZ = Math.sin(t * 3.1) * 0.06 * talk;
      // Expressive lively animated Roblox hand gestures
      p.rArmRotX = -0.75 - Math.abs(g1) * 0.45 * talk;
      p.rArmRotZ = 0.22 + g2 * 0.14;
      p.lArmRotX = -0.45 - Math.abs(g2) * 0.35 * talk;
      p.lArmRotZ = -0.18 - g1 * 0.12;
      break;
    }
    case 'excitedWave': {
      const wave = Math.sin(t * 10.5);
      p.bodyY = Math.abs(Math.sin(t * 5.2)) * 0.08;
      p.bodyRotZ = Math.sin(t * 5.2) * 0.06;
      p.headRotZ = -0.08 + wave * 0.05;
      p.rArmRotX = -2.55 + Math.sin(t * 5.2) * 0.1;
      p.rArmRotZ = 0.32 + wave * 0.35;
      p.lArmRotX = -0.35;
      p.lArmRotZ = -0.25;
      break;
    }
    case 'tableLean': {
      // Iconic @goopie.yt dining table posture: arms resting forward onto tablecloth, animated head!
      p.bodyRotX = 0.12;
      p.headRotX = -0.08 + Math.sin(t * 4.5) * 0.05 * Math.max(0.3, mouthOpen);
      p.headRotY = Math.sin(t * 1.8) * 0.12;
      p.headRotZ = Math.cos(t * 2.1) * 0.05;
      p.lArmRotX = -1.25 + Math.sin(t * 3.6) * 0.06;
      p.rArmRotX = -1.25 - Math.sin(t * 3.6) * 0.06;
      p.lArmRotZ = -0.12;
      p.rArmRotZ = 0.12;
      break;
    }
    case 'windowAdmire': {
      // Iconic 3/4 stance gazing proudly with slight heroic chest lift!
      p.bodyRotY = 0.22;
      p.bodyY = breath * 0.018;
      p.headRotY = -0.14 + Math.sin(t * 1.4) * 0.08;
      p.headRotX = -0.04 + breath * 0.025;
      p.lArmRotX = -0.18;
      p.lArmRotZ = -0.16;
      p.rArmRotX = -0.24 + Math.sin(t * 2.2) * 0.06;
      p.rArmRotZ = 0.18;
      break;
    }
    case 'walk': {
      // Snappy lively Blender Roblox R6/R15 walk cycle with crisp bounce & counter-swing!
      const cyc = t * 7.8;
      const s = Math.sin(cyc);
      p.bodyY = Math.abs(Math.cos(cyc)) * 0.1;
      p.bodyRotX = 0.07;
      p.bodyRotY = s * 0.08;
      p.bodyRotZ = s * 0.04;
      p.headRotX = -0.04;
      p.headRotY = -s * 0.05;
      p.lLegRotX = s * 0.68;
      p.rLegRotX = -s * 0.68;
      p.lArmRotX = -s * 0.62;
      p.rArmRotX = s * 0.62;
      p.lArmRotZ = -0.1;
      p.rArmRotZ = 0.1;
      break;
    }
    case 'run': {
      const cyc = t * 13.0;
      const s = Math.sin(cyc);
      p.bodyY = Math.abs(Math.cos(cyc)) * 0.22;
      p.bodyRotX = 0.22;
      p.bodyRotY = s * 0.12;
      p.headRotX = -0.16;
      p.lLegRotX = s * 1.05;
      p.rLegRotX = -s * 1.05;
      p.lArmRotX = -s * 1.05;
      p.rArmRotX = s * 1.05;
      p.lArmRotZ = -0.18;
      p.rArmRotZ = 0.18;
      break;
    }
    case 'shockedGasp': {
      const vib = Math.sin(t * 28) * 0.025;
      p.bodyY = 0.06;
      p.bodyRotX = -0.12;
      p.headRotX = -0.08;
      p.headRotZ = vib;
      p.lArmRotX = -2.15;
      p.rArmRotX = -2.15;
      p.lArmRotZ = -0.42 + vib;
      p.rArmRotZ = 0.42 - vib;
      break;
    }
    case 'dramaticPoint': {
      p.bodyRotY = -0.22;
      p.bodyRotX = 0.08;
      p.headRotY = 0.18;
      p.rArmRotX = -1.62 + Math.sin(t * 6) * 0.05;
      p.rArmRotZ = 0.12;
      p.lArmRotX = 0.22;
      p.lArmRotZ = -0.24;
      p.lLegRotX = -0.15;
      p.rLegRotX = 0.15;
      break;
    }
    case 'celebrateJump': {
      const jump = Math.abs(Math.sin(t * 6.5));
      p.bodyY = jump * 0.55;
      p.bodyRotZ = Math.sin(t * 6.5) * 0.09;
      p.lArmRotX = -2.65;
      p.rArmRotX = -2.65;
      p.lArmRotZ = -0.35 - jump * 0.2;
      p.rArmRotZ = 0.35 + jump * 0.2;
      p.lLegRotZ = -0.14 * jump;
      p.rLegRotZ = 0.14 * jump;
      break;
    }
    case 'smugBoss': {
      p.bodyRotY = -0.18;
      p.bodyRotX = -0.05;
      p.headRotY = 0.16;
      p.headRotX = -0.06;
      p.lArmRotX = -0.45;
      p.rArmRotX = -0.45;
      p.lArmRotZ = 0.22;
      p.rArmRotZ = -0.22;
      break;
    }
    case 'danceGroove': {
      const beat = t * 8.4;
      const sw = Math.sin(beat);
      p.bodyY = Math.abs(Math.cos(beat)) * 0.16;
      p.bodyRotZ = sw * 0.14;
      p.bodyRotY = Math.cos(beat * 0.5) * 0.18;
      p.headRotZ = -sw * 0.12;
      p.lArmRotX = -1.35 + sw * 0.55;
      p.rArmRotX = -1.35 - sw * 0.55;
      p.lArmRotZ = -0.35 + Math.cos(beat) * 0.25;
      p.rArmRotZ = 0.35 - Math.cos(beat) * 0.25;
      p.lLegRotX = sw * 0.32;
      p.rLegRotX = -sw * 0.32;
      break;
    }
  }

  return p;
}

export function blendBlenderPoseV22(
  a: BlenderRigPoseV22,
  b: BlenderRigPoseV22,
  alpha: number,
): BlenderRigPoseV22 {
  const k = easeInOutCubic(alpha);
  const lerp = (u: number, v: number) => u + (v - u) * k;
  return {
    bodyY: lerp(a.bodyY, b.bodyY),
    bodyRotX: lerp(a.bodyRotX, b.bodyRotX),
    bodyRotY: lerp(a.bodyRotY, b.bodyRotY),
    bodyRotZ: lerp(a.bodyRotZ, b.bodyRotZ),
    headRotX: lerp(a.headRotX, b.headRotX),
    headRotY: lerp(a.headRotY, b.headRotY),
    headRotZ: lerp(a.headRotZ, b.headRotZ),
    lArmRotX: lerp(a.lArmRotX, b.lArmRotX),
    lArmRotZ: lerp(a.lArmRotZ, b.lArmRotZ),
    rArmRotX: lerp(a.rArmRotX, b.rArmRotX),
    rArmRotZ: lerp(a.rArmRotZ, b.rArmRotZ),
    lLegRotX: lerp(a.lLegRotX, b.lLegRotX),
    lLegRotZ: lerp(a.lLegRotZ, b.lLegRotZ),
    rLegRotX: lerp(a.rLegRotX, b.rLegRotX),
    rLegRotZ: lerp(a.rLegRotZ, b.rLegRotZ),
  };
}
