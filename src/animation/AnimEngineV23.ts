import type {ModernFaceMood} from '../components/ModernVectorFace';

/**
 * Engine V23 12-Principles Snappy Viral Spring Curve (Anticipation + Overshoot + Settle)
 */
export function evalSnapSpringV23(progress: number, overshoot = 1.16): number {
  const t = Math.max(0, Math.min(1, progress));
  if (t < 0.14) {
    // Brief anticipation dip
    return -0.06 * Math.sin((t / 0.14) * Math.PI);
  }
  const u = (t - 0.14) / 0.86;
  const c1 = 1.70158 * overshoot;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
}

/**
 * Automatic Volume-Preserving Squash-and-Stretch Impulse on Impact/Landing/Shock Frames
 * Returns `volumeSquashY` (1.0 neutral, <1 compressed squash, >1 stretched pop)
 */
export function evalSquashImpactV23(
  frame: number,
  impactFrames: number[],
  strength = 0.24,
  duration = 16,
): number {
  let offset = 0;
  for (const imp of impactFrames) {
    const dt = frame - imp;
    if (dt >= 0 && dt < duration) {
      const p = dt / duration;
      // Fast squash down then elastic stretch rebound
      const wave = -Math.sin(p * Math.PI * 2.2) * Math.exp(-p * 3.4);
      offset += wave * strength;
    }
  }
  return Math.max(0.72, Math.min(1.28, 1 + offset));
}

/**
 * Automatic Active-Speaker Lively Body Motion (Zero Statue Talking!)
 */
export function evalAutoSpeakerLifeV23(
  frame: number,
  mouthOpen: number,
  seed = 0,
): {
  bounceY: number;
  leanZ: number;
  yawOffset: number;
  isActive: boolean;
} {
  const energy = mouthOpen > 0.06 ? Math.min(1, mouthOpen * 1.15) : 0;
  if (energy <= 0) {
    return {bounceY: 0, leanZ: 0, yawOffset: 0, isActive: false};
  }
  return {
    bounceY: Math.abs(Math.sin(frame * 0.38 + seed * 1.7)) * 0.1 * energy,
    leanZ: Math.sin(frame * 0.28 + seed) * 0.08 * energy,
    yawOffset: Math.sin(frame * 0.22 + seed * 2.3) * 0.065 * energy,
    isActive: true,
  };
}

/**
 * Zero-Treadmill Locomotion Solver:
 * Computes physical world position + facing yaw + exact stride distance so feet NEVER skate in place!
 */
export function evalZeroSlideTranslateV23(
  startPos: [number, number, number],
  endPos: [number, number, number],
  progress: number,
): {
  position: [number, number, number];
  rotY: number;
  distanceTraveled: number;
} {
  const t = Math.max(0, Math.min(1, progress));
  const dx = endPos[0] - startPos[0];
  const dy = endPos[1] - startPos[1];
  const dz = endPos[2] - startPos[2];
  const totalDist = Math.hypot(dx, dz);
  return {
    position: [startPos[0] + dx * t, startPos[1] + dy * t, startPos[2] + dz * t],
    rotY: totalDist > 0.001 ? Math.atan2(dx, dz) : 0,
    distanceTraveled: totalDist * t,
  };
}

export interface Face3DRigStateV23 {
  browLY: number;
  browRY: number;
  browLRotZ: number;
  browRRotZ: number;
  browPopZ: number;
  upperLidDropL: number; // 0 = wide open, 1 = fully closed
  upperLidDropR: number;
  lowerLidLift: number;
  mouthDepthOpen: number; // 0 = closed (2D face handles subtle smile/frown), >0.2 = 3D recessed cavity + teeth/tongue!
  mouthWidth: number;
  showTeeth: boolean;
  showTongue: boolean;
}

/**
 * Engine V23 Hybrid 3D Facial Rig Solver (inspired by @goopie_yt 10M-view Blender 3D Roblox expressions):
 * Drives sculpted 3D eyebrows, curved 3D eyelids (half-lidded sarcasm / wide shock / smooth blink),
 * and recessed 3D open mouth cavity with 3D teeth & tongue!
 */
export function eval3DFaceRigV23(
  mood: ModernFaceMood,
  mouthOpen: number,
  blink: number,
  frame: number,
  seed = 0,
): Face3DRigStateV23 {
  const micro = Math.sin(frame * 0.25 + seed * 3.1) * 0.014;
  let browLY = 0.255;
  let browRY = 0.255;
  let browLRotZ = 0.04;
  let browRRotZ = -0.04;
  let browPopZ = 0.642;
  let upperLidDropL = 0.06;
  let upperLidDropR = 0.06;
  let lowerLidLift = 0.0;
  let mouthDepthOpen = Math.max(0, mouthOpen - 0.16) * 1.15;
  let mouthWidth = 1.0;
  let showTeeth = true;
  let showTongue = mouthOpen > 0.35;

  switch (mood) {
    case 'angry':
    case 'fireRage':
      browLY = 0.205;
      browRY = 0.205;
      browLRotZ = -0.34;
      browRRotZ = 0.34;
      browPopZ = 0.658;
      upperLidDropL = 0.32;
      upperLidDropR = 0.32;
      lowerLidLift = 0.22;
      mouthDepthOpen = Math.max(mouthDepthOpen, 0.55);
      mouthWidth = 1.18;
      showTeeth = true;
      showTongue = true;
      break;
    case 'shocked':
    case 'terrified':
    case 'screaming':
    case 'panicked':
      browLY = 0.325 + Math.abs(micro);
      browRY = 0.325 + Math.abs(micro);
      browLRotZ = 0.22;
      browRRotZ = -0.22;
      browPopZ = 0.665;
      upperLidDropL = 0.0;
      upperLidDropR = 0.0;
      lowerLidLift = 0.0;
      mouthDepthOpen = Math.max(mouthDepthOpen, mood === 'screaming' ? 0.92 : 0.62);
      mouthWidth = mood === 'screaming' ? 1.05 : 0.78;
      showTeeth = true;
      showTongue = true;
      break;
    case 'smug':
    case 'sus':
    case 'sideEye':
    case 'scheming':
    case 'mischievous':
      browLY = 0.22;
      browRY = 0.295;
      browLRotZ = -0.18;
      browRRotZ = -0.12;
      browPopZ = 0.65;
      upperLidDropL = 0.46; // Classic @goopie_yt half-lidded deadpan/smug gaze!
      upperLidDropR = 0.34;
      lowerLidLift = 0.16;
      mouthWidth = 0.92;
      break;
    case 'exhausted':
    case 'disgusted':
      browLY = 0.225;
      browRY = 0.225;
      browLRotZ = 0.14;
      browRRotZ = -0.14;
      upperLidDropL = 0.54;
      upperLidDropR = 0.54;
      lowerLidLift = 0.18;
      break;
    case 'worried':
    case 'crying':
    case 'embarrassed':
      browLY = 0.275;
      browRY = 0.275;
      browLRotZ = 0.28;
      browRRotZ = -0.28;
      upperLidDropL = 0.16;
      upperLidDropR = 0.16;
      lowerLidLift = mood === 'crying' ? 0.2 : 0.06;
      break;
    case 'curious':
      browLY = 0.295;
      browRY = 0.235;
      browLRotZ = 0.14;
      browRRotZ = 0.08;
      upperLidDropL = 0.04;
      upperLidDropR = 0.14;
      break;
    case 'hype':
    case 'proud':
    case 'happy':
      browLY = 0.29 + micro;
      browRY = 0.29 + micro;
      browLRotZ = 0.1;
      browRRotZ = -0.1;
      upperLidDropL = 0.04;
      upperLidDropR = 0.04;
      mouthWidth = 1.1;
      break;
    case 'cursedSmile':
      browLY = 0.31;
      browRY = 0.31;
      browLRotZ = 0.04;
      browRRotZ = -0.04;
      upperLidDropL = 0.0;
      upperLidDropR = 0.0;
      mouthDepthOpen = Math.max(mouthDepthOpen, 0.34);
      mouthWidth = 1.25;
      showTeeth = true;
      showTongue = false;
      break;
    default:
      browLY = 0.255 + micro;
      browRY = 0.255 + micro;
      break;
  }

  // Smooth blink overrides upper lid drop cleanly
  const b = Math.max(0, Math.min(1, blink));
  return {
    browLY: browLY + (mouthOpen > 0.15 ? 0.02 * mouthOpen : 0),
    browRY: browRY + (mouthOpen > 0.15 ? 0.02 * mouthOpen : 0),
    browLRotZ,
    browRRotZ,
    browPopZ,
    upperLidDropL: Math.max(upperLidDropL, b),
    upperLidDropR: Math.max(upperLidDropR, b),
    lowerLidLift,
    mouthDepthOpen: Math.max(0, Math.min(1, mouthDepthOpen)),
    mouthWidth,
    showTeeth,
    showTongue,
  };
}
