import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useThree} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame} from '@react-three/fiber';
import manifestJson from '../../public/audio/ronaldo_messi_ring_v23/manifest.json';
import {CinemaPipelineV23} from '../shaders/CinemaPipelineV23';
import {CinemaLightingV23} from '../lighting/CinemaLightingV23';
import {RobloxActorV23} from '../components/RobloxActorV23';
import {
  BoxingGlove3D,
  ChampionshipBoxingArenaV23,
  DizzyStarsV23,
  GoldenWorldCup3D,
  MessiBeardTrim3D,
} from '../locations/ChampionshipBoxingArenaV23';
import {
  AnimeImpactFrameV20,
  EnergyAuraV20,
  ParticleBurstV20,
  ShockwaveDomeV20,
} from '../vfx/CinemaVFXV20';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {ViralCaptionsV23, type CaptionLineV23} from '../vfx/ViralCaptionsV23';
import type {PoseName} from '../animation/poses';
import type {FaceMood} from '../components/ModernVectorFace';

interface RingManifest {
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  voFile: string;
  lines: Array<{
    id: string;
    speaker: string;
    text: string;
    mood: string;
    sfx: string | null;
    startFrame: number;
    endFrame: number;
    words: Array<{word: string; startFrame: number; endFrame: number}>;
    rms: number[];
  }>;
}

const MANIFEST = manifestJson as RingManifest;

export const RONALDO_MESSI_RING_V23_FPS = MANIFEST.fps;
export const RONALDO_MESSI_RING_V23_DURATION = MANIFEST.totalFrames;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

// Exact shot frame boundaries locked to the 100% genuine Puck audio manifest!
const S1_END = 264;   // [0..263]    Hook staredown
const S2_END = 556;   // [264..555]  Bell + Ronaldo SIUUU shockwave!
const S3_END = 774;   // [556..773]  Ronaldo 3-hit rocket boxing combo!
const S4_END = 1086;  // [774..1085] Messi ankle-breaker dodge + lightning uppercut!
const S5_END = 1463;  // [1086..1462] Ronaldo flying bicycle dropkick!
const S6_END = 1777;  // [1463..1776] Messi pulls out blinding Golden World Cup!
const S7_END = 2178;  // [1777..2177] Final Double Mega Punch -> Ring explodes & Ref flies!
// S8: [2178..2585] Both unbroken + Dizzy KO'd Ref + "KİM ALIR?" viral CTA!

// Key impact frames for hit-stop, camera shake, VFX bursts, and squash-and-stretch
const SIUUU_LAND_F = 445;
const CR7_HIT_1 = 626;
const CR7_HIT_2 = 668;
const CR7_HIT_3 = 716;
const MESSI_HIT_1 = 928;
const MESSI_UPPERCUT = 982;
const CR7_KICK_HIT = 1295;
const WC_REVEAL_F = 1558;
const DOUBLE_CLASH_F = 1995;

const CameraRig: React.FC<{
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  shake: number;
  roll?: number;
}> = ({pos, look, fov, shake, roll = 0}) => {
  const frame = useCurrentFrame();
  useFrame(({camera}) => {
    const sx = shake > 0 ? Math.sin(frame * 1.9) * shake : 0;
    const sy = shake > 0 ? Math.cos(frame * 2.5) * shake * 0.72 : 0;
    camera.position.set(pos[0] + sx, pos[1] + sy, pos[2]);
    camera.lookAt(look[0] + sx * 0.35, look[1] + sy * 0.35, look[2]);
    if (roll !== 0) {
      camera.rotateZ(roll);
    }
    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - fov) > 0.05) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });
  return null;
};

const RingFightStage3D: React.FC = () => {
  const frame = useCurrentFrame();

  // Compute dynamic camera per shot
  let camPos: [number, number, number] = [0, 3.3, 8.6];
  let camLook: [number, number, number] = [0, 2.35, 0];
  let camFov = 50;
  let camShake = 0;
  let camRoll = 0;

  // Fighter & Referee states
  let cr7Pos: [number, number, number] = [-1.45, 0, 0];
  let cr7RotY = Math.PI / 2;
  let cr7Pose: PoseName = 'boxingCombo';
  let cr7Mood: FaceMood = 'fireRage';
  let cr7Mouth = 0;

  let lm10Pos: [number, number, number] = [1.45, 0, 0];
  let lm10RotY = -Math.PI / 2;
  let lm10Pose: PoseName = 'boxingCombo';
  let lm10Mood: FaceMood = 'fireRage';
  let lm10Mouth = 0;
  let messiHoldsWorldCup = false;

  let refPos: [number, number, number] = [0, 0, -2.5];
  let refRotX = 0;
  let refRotY = 0;
  let refPose: PoseName = 'idle';
  let refMood: FaceMood = 'focused';
  let refMouth = 0;

  let jumbotronMode: 'vs' | 'siuuu' | 'worldcup' | 'whoWins' = 'vs';
  let flashBoost = 0;
  let cr7Aura = 0;
  let lm10Aura = 0;

  // =========================================================================
  // SHOT 1 [0..263]: EXPLOSIVE STAREDOWN IN CHAMPIONSHIP BOXING RING
  // =========================================================================
  if (frame < S1_END) {
    jumbotronMode = 'vs';
    flashBoost = 0.6;
    const t = easeInOut(frame / S1_END);
    if (frame < 135) {
      // Dramatic sweeping low-angle orbit framing both legends face-to-face + Jumbotron above!
      const lt = easeInOut(frame / 135);
      const ang = lerp(-0.48, 0.42, lt);
      camPos = [Math.sin(ang) * 9.2, lerp(3.0, 3.45, lt), Math.cos(ang) * 9.2];
      camLook = [0, 2.75, -0.2];
      camFov = 54;
    } else {
      // Intense push-in framing nose-to-nose gloves up + referee between them in back
      const lt = easeInOut((frame - 135) / (S1_END - 135));
      camPos = [lerp(1.4, -0.35, lt), lerp(3.25, 2.95, lt), lerp(8.4, 7.3, lt)];
      camLook = [0, 2.6, -0.1];
      camFov = 52;
      camShake = 0.022;
    }

    // Both step in slightly toward center during first 50 frames (zero treadmill!)
    const stepT = easeOut(frame / 48);
    cr7Pos = [lerp(-2.35, -1.45, stepT), 0, 0];
    lm10Pos = [lerp(2.35, 1.45, stepT), 0, 0];
    cr7Pose = frame < 48 ? 'walk' : frame < 150 ? 'boxingCombo' : 'jojoMenacing';
    lm10Pose = frame < 48 ? 'walk' : frame < 150 ? 'boxingCombo' : 'boxingCombo';
    cr7Mood = 'fireRage';
    lm10Mood = 'fireRage';
    cr7Mouth = frame > 140 && frame < 210 ? Math.abs(Math.sin(frame * 0.35)) * 0.65 : 0;
    lm10Mouth = frame > 180 && frame < 245 ? Math.abs(Math.sin(frame * 0.38)) * 0.55 : 0;

    refPos = [0, 0, -2.15];
    refRotY = 0;
    refPose = frame > 130 ? 'dramaticPoint' : 'talk';
    refMood = 'hype';
    refMouth = Math.abs(Math.sin(frame * 0.28)) * 0.6;
  }
  // =========================================================================
  // SHOT 2 [264..555]: DING-DING! ROUND 1 — RONALDO'S LEGENDARY SIUUU BLAST!
  // =========================================================================
  else if (frame < S2_END) {
    jumbotronMode = 'siuuu';
    flashBoost = 0.85;
    const f = frame - S1_END; // 0..291

    // Referee leaps back at bell [0..50]
    const refBackT = easeOut(f / 46);
    refPos = [0, Math.sin(refBackT * Math.PI) * 0.45, lerp(-2.15, -4.3, refBackT)];
    refPose = f < 46 ? 'shockedBackstep' : 'shocked';
    refMood = f > 175 ? 'terrified' : 'hype';

    // Ronaldo hops back into center-left launch spot, jumps high [135..181], lands SIUUU at frame 445 (f=181)!
    if (f < 80) {
      const t = easeOut(f / 70);
      cr7Pos = [lerp(-1.45, -1.9, t), 0, 0];
      cr7Pose = f < 65 ? 'boxingCombo' : 'animePowerUp';
      cr7Aura = lerp(0, 0.85, f / 80);
    } else if (f < 181) {
      // High spinning SIUUU leap arc!
      const jt = clamp01((f - 125) / 56);
      const jumpY = f < 125 ? 0 : Math.sin(jt * Math.PI) * 2.45;
      cr7Pos = [lerp(-1.9, -1.2, jt), jumpY, 0];
      cr7RotY = f < 125 ? Math.PI / 2 : Math.PI / 2 + jt * Math.PI * 2;
      cr7Pose = f < 125 ? 'animePowerUp' : 'cheerJump';
      cr7Aura = 1.0;
    } else {
      // LANDS ICONIC SIUUU POSE facing front-right with shockwave!
      cr7Pos = [-1.2, 0, 0];
      cr7RotY = 0.35;
      cr7Pose = 'siuuuLand';
      cr7Mood = 'screaming';
      cr7Mouth = 0.95;
      cr7Aura = clamp01(1 - (f - 181) / 95);
    }

    // Messi braces & slides slightly back when SIUUU shockwave hits!
    const blowT = easeOut((f - 181) / 48);
    lm10Pos = [lerp(1.75, 3.15, blowT), 0, 0];
    lm10Pose = f >= 181 ? 'recoil' : 'boxingCombo';
    lm10Mood = f >= 181 ? 'shocked' : 'focused';

    // Camera: hero focus on Ronaldo's leap -> explosive wide push-back on SIUUU impact!
    if (f < 175) {
      const lt = easeInOut(f / 175);
      camPos = [lerp(-0.5, -2.2, lt), lerp(2.8, 3.55, lt), lerp(5.9, 6.8, lt)];
      camLook = [lerp(-1.4, -1.2, lt), lerp(2.4, 3.1, lt), 0];
      camFov = 50;
    } else {
      const lt = easeOut((f - 175) / 70);
      camPos = [lerp(-1.6, 0.2, lt), lerp(2.55, 3.4, lt), lerp(6.2, 8.2, lt)];
      camLook = [lerp(-1.1, 0.2, lt), 2.45, 0];
      camFov = 54;
      camShake = f >= 181 && f < 228 ? 0.24 * (1 - (f - 181) / 47) : 0.02;
    }
  }
  // =========================================================================
  // SHOT 3 [556..773]: RONALDO'S 3-HIT ROCKET BOXING COMBO!
  // =========================================================================
  else if (frame < S3_END) {
    jumbotronMode = 'vs';
    const f = frame - S2_END; // 0..217

    // Ronaldo dashes in [0..52], then unleashes Left-Right-Heavy combo!
    if (f < 52) {
      const dt = easeOut(f / 52);
      cr7Pos = [lerp(-1.2, 0.55, dt), 0, 0];
      cr7Pose = 'run';
      cr7RotY = Math.PI / 2;
      lm10Pos = [3.05, 0, 0];
      lm10Pose = 'boxingCombo';
      lm10Mood = 'focused';
    } else if (f < 102) {
      // Hit 1 (frame 626 => f=70)
      cr7Pos = [0.65, 0, 0];
      cr7Pose = 'rapidPunchRight';
      cr7Mood = 'fireRage';
      const push = easeOut((f - 70) / 28);
      lm10Pos = [lerp(3.05, 3.35, push), 0, 0];
      lm10Pose = f >= 70 ? 'hitStaggerGrounded' : 'boxingCombo';
      lm10Mood = f >= 70 ? 'shocked' : 'focused';
    } else if (f < 148) {
      // Hit 2 (frame 668 => f=112)
      cr7Pos = [0.95, 0, 0];
      cr7Pose = 'rapidPunchLeft';
      cr7Mood = 'fireRage';
      const push = easeOut((f - 112) / 28);
      lm10Pos = [lerp(3.35, 3.7, push), 0, 0];
      lm10Pose = f >= 112 ? 'recoil' : 'boxingCombo';
      lm10Mood = 'worried';
    } else {
      // Hit 3 Heavy Hook (frame 716 => f=160) pushing Messi to the ropes!
      cr7Pos = [1.25, 0, 0];
      cr7Pose = f < 160 ? 'heavyPunchWindup' : 'rapidPunchRight';
      cr7Mood = 'screaming';
      cr7Mouth = 0.8;
      const push = easeOut((f - 160) / 42);
      lm10Pos = [lerp(3.7, 4.45, push), 0, 0];
      lm10Pose = f >= 160 ? 'hitStaggerGrounded' : 'recoil';
      lm10Mood = 'panicked';
    }

    refPos = [-2.2, 0, -3.5];
    refRotY = 0.55;
    refPose = 'shocked';
    refMood = 'shocked';

    // Tight dynamic side-angle ring camera tracking BOTH fighters cleanly in 9:16
    const ct = easeInOut(f / 217);
    camPos = [lerp(1.5, 2.45, ct), lerp(3.25, 3.05, ct), lerp(8.9, 8.1, ct)];
    camLook = [lerp(1.75, 2.65, ct), 2.35, 0];
    camFov = 54;
    camRoll = -0.022;
    for (const hf of [CR7_HIT_1, CR7_HIT_2, CR7_HIT_3]) {
      if (frame >= hf && frame < hf + 18) {
        camShake = Math.max(camShake, 0.2 * (1 - (frame - hf) / 18));
      }
    }
  }
  // =========================================================================
  // SHOT 4 [774..1085]: MESSI'S ANKLE-BREAKER DODGE + LIGHTNING UPPERCUT!
  // =========================================================================
  else if (frame < S4_END) {
    jumbotronMode = 'vs';
    const f = frame - S3_END; // 0..311

    if (f < 88) {
      // Messi grins, glows sky-blue, dodges side-step past Ronaldo's whiff!
      const dt = easeInOut(f / 88);
      lm10Aura = clamp01(f / 40);
      lm10Pos = [lerp(4.45, 2.2, dt), 0, Math.sin(dt * Math.PI) * 1.45];
      lm10RotY = -Math.PI / 2;
      lm10Pose = f < 35 ? 'smugFold' : 'ankleBreak';
      lm10Mood = 'mischievous';

      // Ronaldo lunges forward and whiffs!
      const wt = easeOut((f - 20) / 55);
      cr7Pos = [lerp(1.25, 2.55, wt), 0, lerp(0, -0.85, wt)];
      cr7Pose = f < 45 ? 'heavyPunchWindup' : 'shockedBackstep';
      cr7Mood = f > 48 ? 'shocked' : 'fireRage';
    } else if (f < 195) {
      // Messi zips around into clean counter range & fires rapid left + right!
      const rt = easeOut((f - 88) / 45);
      lm10Aura = 0.95;
      lm10Pos = [lerp(2.2, 1.35, rt), 0, lerp(0.55, 0, rt)];
      lm10RotY = -Math.PI / 2;
      lm10Pose = f < 130 ? 'boxingCombo' : f < 165 ? 'rapidPunchLeft' : 'rapidPunchRight';
      lm10Mood = 'fireRage';

      const stagger = easeOut((f - 154) / 36);
      cr7Pos = [lerp(-0.95, -1.55, stagger), 0, 0];
      cr7RotY = Math.PI / 2;
      cr7Pose = f >= 154 ? 'hitStaggerGrounded' : 'boxingCombo';
      cr7Mood = f >= 154 ? 'shocked' : 'angry';
    } else {
      // MASSIVE SKY-BLUE COUNTER UPPERCUT (frame 982 => f=208)!
      lm10Aura = clamp01(1 - (f - 208) / 80);
      lm10Pos = [1.15, 0, 0];
      lm10RotY = -Math.PI / 2;
      lm10Pose = f < 208 ? 'heavyPunchWindup' : 'uppercutLaunch';
      lm10Mood = 'screaming';
      lm10Mouth = 0.85;

      const knockT = easeOut((f - 208) / 55);
      const liftY = f >= 208 && f < 252 ? Math.sin(((f - 208) / 44) * Math.PI) * 0.72 : 0;
      cr7Pos = [lerp(-1.55, -3.55, knockT), liftY, 0];
      cr7RotY = Math.PI / 2;
      cr7Pose = f >= 208 ? 'recoil' : 'hitStaggerGrounded';
      cr7Mood = 'terrified';
    }

    refPos = [0.2, 0, -3.7];
    refRotY = 0;
    refPose = 'dramaticGasp';
    refMood = 'shocked';

    // Camera focuses on Messi's flashy dodge -> crisp full-body view of sky-blue uppercut!
    if (f < 185) {
      const ct = easeInOut(f / 185);
      camPos = [lerp(2.6, 0.2, ct), lerp(3.1, 3.35, ct), lerp(8.6, 9.2, ct)];
      camLook = [lerp(2.1, 0.1, ct), 2.35, 0];
      camFov = 54;
    } else {
      const ct = easeOut((f - 185) / 85);
      camPos = [lerp(0.5, -0.8, ct), lerp(3.0, 3.3, ct), lerp(8.8, 9.6, ct)];
      camLook = [lerp(-0.2, -0.9, ct), 2.45, 0];
      camFov = 54;
      camRoll = 0.025;
    }
    for (const hf of [MESSI_HIT_1, MESSI_UPPERCUT]) {
      if (frame >= hf && frame < hf + 22) {
        camShake = Math.max(camShake, 0.24 * (1 - (frame - hf) / 22));
      }
    }
  }
  // =========================================================================
  // SHOT 5 [1086..1462]: RONALDO'S FLYING BICYCLE DROPKICK!
  // =========================================================================
  else if (frame < S5_END) {
    jumbotronMode = 'vs';
    const f = frame - S4_END; // 0..376

    if (f < 120) {
      // Ronaldo boils with rage, ignites crimson-gold lightning!
      cr7Aura = clamp01(f / 75);
      cr7Pos = [-3.55, 0, 0];
      cr7RotY = Math.PI / 2;
      cr7Pose = f < 55 ? 'stompRage' : 'animePowerUp';
      cr7Mood = 'fireRage';
      cr7Mouth = 0.75;

      lm10Pos = [1.85, 0, 0];
      lm10RotY = -Math.PI / 2;
      lm10Pose = 'boxingCombo';
      lm10Mood = 'worried';
    } else if (f < 209) {
      // Ronaldo sprints and launches a soaring flying dropkick toward Messi! (hit at frame 1295 => f=209)
      const ft = clamp01((f - 120) / 89);
      cr7Aura = 1.0;
      const flyArc = ft < 0.35 ? 0 : Math.sin(((ft - 0.35) / 0.65) * Math.PI * 0.82) * 1.95;
      cr7Pos = [lerp(-3.55, -0.35, easeInOut(ft)), flyArc, 0];
      cr7RotY = Math.PI / 2;
      cr7Pose = ft < 0.35 ? 'run' : 'dropkick';
      cr7Mood = 'screaming';
      cr7Mouth = 0.9;

      lm10Pos = [1.95, 0, 0];
      lm10RotY = -Math.PI / 2;
      lm10Pose = 'boxingCombo';
      lm10Mood = 'panicked';
    } else {
      // IMPACT! Ronaldo lands cleanly back on canvas, Messi skids hard to right corner!
      const lt = easeOut((f - 209) / 60);
      cr7Aura = clamp01(1 - (f - 209) / 85);
      cr7Pos = [lerp(-0.35, -1.15, lt), Math.max(0, (1 - lt) * 0.95), 0];
      cr7RotY = Math.PI / 2;
      cr7Pose = f < 255 ? 'heroLand' : 'flexArms';
      cr7Mood = 'proud';

      const skidT = easeOut((f - 209) / 68);
      lm10Pos = [lerp(1.95, 4.15, skidT), 0, 0];
      lm10RotY = -Math.PI / 2;
      lm10Pose = f < 295 ? 'hitStaggerGrounded' : 'recoil';
      lm10Mood = 'shocked';
    }

    refPos = [-0.4, 0, -4.1];
    refRotY = 0;
    refPose = f >= 209 ? 'cower' : 'shocked';
    refMood = 'terrified';

    // Camera: low heroic close-up on Ronaldo raging -> wide dramatic tracking shot of the flying kick!
    if (f < 115) {
      const ct = easeInOut(f / 115);
      camPos = [lerp(-1.2, -1.8, ct), lerp(2.7, 3.05, ct), lerp(5.4, 6.2, ct)];
      camLook = [-3.35, 2.55, 0];
      camFov = 48;
    } else {
      const ct = easeInOut((f - 115) / 260);
      camPos = [lerp(-0.8, 1.1, ct), lerp(3.1, 3.5, ct), lerp(7.6, 8.6, ct)];
      camLook = [lerp(-0.8, 1.3, ct), 2.45, 0];
      camFov = 54;
      camRoll = f >= 150 && f < 235 ? -0.045 : 0;
    }
    if (frame >= CR7_KICK_HIT && frame < CR7_KICK_HIT + 28) {
      camShake = 0.28 * (1 - (frame - CR7_KICK_HIT) / 28);
    }
  }
  // =========================================================================
  // SHOT 6 [1463..1776]: PLOT TWIST! MESSI PULLS OUT THE GOLDEN WORLD CUP!
  // =========================================================================
  else if (frame < S6_END) {
    jumbotronMode = 'worldcup';
    flashBoost = 1.0;
    const f = frame - S5_END; // 0..313

    messiHoldsWorldCup = f >= 72; // Pulls it out right as announcer says "Dünya Kupası'nı çıkardı!"
    lm10Aura = f >= 72 ? 1.0 : 0.35;
    lm10Pos = [1.85, 0, 0];
    lm10RotY = -Math.PI / 2 + (f > 95 ? 0.36 : 0);
    lm10Pose = f < 72 ? 'smugFold' : 'victorySpin';
    lm10Mood = f < 72 ? 'mischievous' : 'proud';
    lm10Mouth = f > 80 && f < 220 ? 0.55 : 0;

    // Ronaldo freezes in absolute hilarious disbelief and backs away!
    const backT = easeOut((f - 95) / 70);
    cr7Pos = [lerp(-1.1, -1.95, backT), 0, 0];
    cr7RotY = Math.PI / 2 - (f > 110 ? 0.28 : 0);
    cr7Pose = f < 95 ? 'idle' : 'shockedBackstep';
    cr7Mood = f < 95 ? 'curious' : 'terrified';
    cr7Mouth = f >= 95 ? 0.92 : 0;

    refPos = [0, 0, -3.4];
    refRotY = 0;
    refPose = f >= 95 ? 'facepalm' : 'idle';
    refMood = 'shocked';

    // Camera: close-up hero reveal of Messi raising gleaming Golden World Cup -> wide comedic reaction showing BOTH!
    if (f < 165) {
      const ct = easeInOut(f / 165);
      camPos = [lerp(1.4, 1.85, ct), lerp(3.0, 3.25, ct), lerp(6.8, 6.2, ct)];
      camLook = [1.85, 2.75, 0];
      camFov = 50;
    } else {
      const ct = easeInOut((f - 165) / 148);
      camPos = [lerp(0.2, 0, ct), lerp(3.3, 3.4, ct), lerp(10.8, 10.2, ct)];
      camLook = [0, 2.55, 0];
      camFov = 54;
    }
    if (frame >= WC_REVEAL_F && frame < WC_REVEAL_F + 20) {
      camShake = 0.14 * (1 - (frame - WC_REVEAL_F) / 20);
    }
  }
  // =========================================================================
  // SHOT 7 [1777..2177]: FINAL DOUBLE MEGA PUNCH — RING EXPLODES & REF FLIES!
  // =========================================================================
  else if (frame < S7_END) {
    jumbotronMode = 'vs';
    flashBoost = 1.0;
    const f = frame - S6_END; // 0..400
    const clashF = DOUBLE_CLASH_F - S6_END; // 218

    if (f < 145) {
      // Dual Anime Power-Up Charge!
      cr7Aura = clamp01(f / 70);
      lm10Aura = clamp01(f / 70);
      cr7Pos = [-3.65, 0, 0];
      lm10Pos = [3.65, 0, 0];
      cr7RotY = Math.PI / 2;
      lm10RotY = -Math.PI / 2;
      cr7Pose = 'kamehamehaCharge';
      lm10Pose = 'kamehamehaCharge';
      cr7Mood = 'fireRage';
      lm10Mood = 'fireRage';
      cr7Mouth = 0.85;
      lm10Mouth = 0.85;

      refPos = [0, 0, -1.9];
      refRotY = 0;
      refPose = 'cower';
      refMood = 'panicked';
    } else if (f < clashF) {
      // Full-speed sprint lunge toward dead center!
      const st = easeInOut((f - 145) / (clashF - 145));
      cr7Aura = 1.0;
      lm10Aura = 1.0;
      cr7Pos = [lerp(-3.65, -1.18, st), 0, 0];
      lm10Pos = [lerp(3.65, 1.18, st), 0, 0];
      cr7RotY = Math.PI / 2;
      lm10RotY = -Math.PI / 2;
      cr7Pose = st < 0.72 ? 'run' : 'rapidPunchRight';
      lm10Pose = st < 0.72 ? 'run' : 'rapidPunchLeft';
      cr7Mood = 'screaming';
      lm10Mood = 'screaming';
      cr7Mouth = 1.0;
      lm10Mouth = 1.0;

      refPos = [0, 0, -1.9];
      refRotY = 0;
      refPose = 'cower';
      refMood = 'terrified';
    } else {
      // EXPLOSIVE COLLISION! Both fighters blast back onto their feet; Referee launches flying backward & crashes flat!
      const bt = easeOut((f - clashF) / 75);
      cr7Aura = clamp01(1 - (f - clashF) / 75);
      lm10Aura = clamp01(1 - (f - clashF) / 75);
      cr7Pos = [lerp(-1.18, -2.55, bt), Math.sin(clamp01((f - clashF) / 36) * Math.PI) * 0.45, 0];
      lm10Pos = [lerp(1.18, 2.55, bt), Math.sin(clamp01((f - clashF) / 36) * Math.PI) * 0.45, 0];
      cr7RotY = Math.PI / 2;
      lm10RotY = -Math.PI / 2;
      cr7Pose = f < clashF + 28 ? 'rapidPunchRight' : 'hitStaggerGrounded';
      lm10Pose = f < clashF + 28 ? 'rapidPunchLeft' : 'hitStaggerGrounded';
      cr7Mood = 'screaming';
      lm10Mood = 'screaming';

      // Referee launched up & back, lands truly flat on his back on the canvas!
      const refFlyT = clamp01((f - clashF) / 68);
      const refY = refFlyT < 1 ? Math.sin(refFlyT * Math.PI) * 3.1 + 0.45 * refFlyT : 0.45;
      refPos = [0, refY, lerp(-1.9, -2.5, easeOut(refFlyT))];
      refRotX = lerp(0, -Math.PI / 2, easeOut(refFlyT));
      refRotY = refFlyT < 1 ? refFlyT * Math.PI * 2 : 0.15;
      refPose = refFlyT < 0.85 ? 'studioFallArmsOut' : 'idle';
      refMood = 'terrified';
    }

    // Dramatic zoom-in to center clash -> huge pull-back on ring explosion!
    if (f < clashF) {
      const ct = easeInOut(f / clashF);
      camPos = [Math.sin(ct * 1.4) * 1.2, lerp(3.6, 3.0, ct), lerp(10.4, 8.2, ct)];
      camLook = [0, 2.45, 0];
      camFov = lerp(55, 52, ct);
      camShake = f > 120 ? 0.05 : 0.015;
    } else {
      const ct = easeOut((f - clashF) / 95);
      camPos = [0, lerp(3.1, 4.25, ct), lerp(8.2, 10.6, ct)];
      camLook = [0, lerp(2.4, 2.15, ct), lerp(0, -1.0, ct)];
      camFov = 55;
      camShake = f < clashF + 42 ? 0.3 * (1 - (f - clashF) / 42) : 0.02;
    }
  }
  // =========================================================================
  // SHOT 8 [2178..2585]: BOTH UNBROKEN + DIZZY REFEREE FLAT ON MAT + "KİM ALIR?" CTA!
  // =========================================================================
  else {
    jumbotronMode = 'whoWins';
    flashBoost = 0.75;
    const f = frame - S7_END; // 0..407
    const ct = easeInOut(f / 380);

    // Heroic dual framing: CR7 on left facing camera, LM10 on right facing camera, KO'd Referee flat on mat between them!
    cr7Pos = [-1.62, 0, 0.35];
    cr7RotY = 0.22;
    cr7Pose = f % 140 < 70 ? 'boxingCombo' : 'flexArms';
    cr7Mood = 'fireRage';
    cr7Aura = 0.38;

    lm10Pos = [1.62, 0, 0.35];
    lm10RotY = -0.22;
    lm10Pose = f % 140 < 70 ? 'boxingCombo' : 'smugFold';
    lm10Mood = 'proud';
    lm10Aura = 0.38;

    refPos = [0, 0.45, -1.85];
    refRotX = -Math.PI / 2;
    refRotY = 0.12;
    refPose = 'idle';
    refMood = 'exhausted';

    camPos = [Math.sin(ct * Math.PI) * 0.45, lerp(3.6, 3.25, ct), lerp(10.2, 9.2, ct)];
    camLook = [0, 2.45, -0.15];
    camFov = 54;
  }

  // Hide front ropes only when camera sits near/outside front rope plane so ropes never bisect faces!
  const hideFrontRopes = camPos[2] > 4.4;

  // Impact chromatic surge for V23 GPU CinemaPipeline
  const activeImpactPulse = [
    SIUUU_LAND_F,
    CR7_HIT_1,
    CR7_HIT_2,
    CR7_HIT_3,
    MESSI_HIT_1,
    MESSI_UPPERCUT,
    CR7_KICK_HIT,
    DOUBLE_CLASH_F,
  ].reduce((acc, imf) => {
    const d = frame - imf;
    return d >= 0 && d < 16 ? Math.max(acc, 1 - d / 16) : acc;
  }, 0);

  return (
    <>
      <CameraRig pos={camPos} look={camLook} fov={camFov} shake={camShake} roll={camRoll} />

      {/* Engine V23 Dark Arena Cinema IBL + Balanced PPV Ringside Lights (Zero Whiteout!) */}
      <CinemaLightingV23 preset="darkGlossyBoardroom" />
      <directionalLight
        position={[0, 14, 7]}
        intensity={1.35}
        color="#fff9ef"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0004}
      />
      {/* Gentle front face fill so 3D mimics, #7 crimson and #10 Argentina kits stay vivid */}
      <pointLight position={[0, 4.6, 8.6]} intensity={9.5} distance={22} decay={1.7} color="#fff7ed" />
      {/* Iconic Red-Gold CR7 Rim & Sky-Blue LM10 Rim */}
      <pointLight position={[-6.4, 5.0, -2.5]} intensity={14} distance={18} decay={1.7} color="#ef4444" />
      <pointLight position={[6.4, 5.0, -2.5]} intensity={14} distance={18} decay={1.7} color="#38bdf8" />

      {/* Full Packed Championship Boxing Arena & Stadium */}
      <ChampionshipBoxingArenaV23
        frame={frame}
        jumbotronMode={jumbotronMode}
        hideFrontRopes={hideFrontRopes}
        flashBoost={flashBoost}
      />

      {/* ==================== CRISTIANO RONALDO (#7 CR7) ==================== */}
      <RobloxActorV23
        position={cr7Pos}
        rotation={[0, cr7RotY, 0]}
        scale={1.06}
        outfitPreset="ronaldoJersey"
        headwear="shortQuiff"
        primaryColor="#c81e1e"
        secondaryColor="#15803d"
        accentColor="#facc15"
        skinColor="#e2b48d"
        hairColor="#1b1410"
        pose={cr7Pose}
        mood={cr7Mood}
        mouthOpen={cr7Mouth}
        phaseOffset={0.2}
        autoSpeakerLife={false}
        impactFrames={[SIUUU_LAND_F, MESSI_HIT_1, MESSI_UPPERCUT, DOUBLE_CLASH_F]}
        boneProps={{
          rightHand: <BoxingGlove3D color="#dc2626" cuffColor="#ffffff" side="right" />,
          leftHand: <BoxingGlove3D color="#dc2626" cuffColor="#ffffff" side="left" />,
        }}
      />

      {/* ==================== LIONEL MESSI (#10 LM10) ==================== */}
      <RobloxActorV23
        position={lm10Pos}
        rotation={[0, lm10RotY, 0]}
        scale={0.95}
        outfitPreset="messiJersey"
        headwear="messyNoGlasses"
        primaryColor="#ffffff"
        secondaryColor="#0f172a"
        accentColor="#38bdf8"
        skinColor="#f2cca8"
        hairColor="#3a2417"
        pose={lm10Pose}
        mood={lm10Mood}
        mouthOpen={lm10Mouth}
        phaseOffset={1.7}
        autoSpeakerLife={false}
        impactFrames={[SIUUU_LAND_F, CR7_HIT_1, CR7_HIT_2, CR7_HIT_3, CR7_KICK_HIT, DOUBLE_CLASH_F]}
        rightHandGrip={messiHoldsWorldCup ? 'uprightCup' : 'none'}
        boneProps={{
          rightHand: messiHoldsWorldCup ? (
            <GoldenWorldCup3D glowIntensity={1.15} />
          ) : (
            <BoxingGlove3D color="#0284c7" cuffColor="#ffffff" side="right" />
          ),
          leftHand: <BoxingGlove3D color="#0284c7" cuffColor="#ffffff" side="left" />,
          faceFront: <MessiBeardTrim3D />,
        }}
      />

      {/* ==================== CHAMPIONSHIP REFEREE ==================== */}
      <RobloxActorV23
        position={refPos}
        rotation={[refRotX, refRotY, 0]}
        scale={0.98}
        outfitPreset="refereeKit"
        headwear="none"
        primaryColor="#f8fafc"
        secondaryColor="#0f172a"
        accentColor="#111827"
        skinColor="#ecc29c"
        hairColor="#334155"
        pose={refPose}
        mood={refMood}
        mouthOpen={refMouth}
        phaseOffset={3.1}
        autoSpeakerLife={false}
      />

      {/* Orbiting Golden Dizzy Stars above KO'd Referee's head on canvas! */}
      {frame >= DOUBLE_CLASH_F + 68 && (
        <DizzyStarsV23 frame={frame} position={[refPos[0], 1.25, refPos[2] - 2.65]} />
      )}

      {/* ==================== ENGINE V20/V23 COMBAT VFX ==================== */}
      {/* Ronaldo Crimson-Gold Energy Aura */}
      {cr7Aura > 0.04 && (
        <EnergyAuraV20
          frame={frame}
          position={cr7Pos}
          color="#ef4444"
          secondaryColor="#facc15"
          scale={1.08}
          intensity={cr7Aura}
        />
      )}

      {/* Messi Sky-Blue & Gold Energy Aura */}
      {lm10Aura > 0.04 && (
        <EnergyAuraV20
          frame={frame}
          position={lm10Pos}
          color="#38bdf8"
          secondaryColor="#fde047"
          scale={1.02}
          intensity={lm10Aura}
        />
      )}

      {/* SIUUU Shockwave + Golden Sparks */}
      <ShockwaveDomeV20
        frame={frame}
        triggerFrame={SIUUU_LAND_F}
        durationFrames={44}
        position={[-1.2, 0.2, 0]}
        color="#facc15"
        maxRadius={7.5}
      />
      <ParticleBurstV20
        frame={frame}
        triggerFrame={SIUUU_LAND_F}
        position={[-1.2, 1.8, 0]}
        colors={['#facc15', '#ef4444', '#ffffff']}
        count={32}
        speed={10.5}
        durationFrames={48}
      />

      {/* CR7 3-Hit Combo Sparks */}
      {[CR7_HIT_1, CR7_HIT_2, CR7_HIT_3].map((hf, idx) => (
        <ParticleBurstV20
          key={hf}
          frame={frame}
          triggerFrame={hf}
          position={[lm10Pos[0] - 0.6, 2.55, 0.2]}
          colors={['#ef4444', '#facc15', '#ffffff']}
          count={idx === 2 ? 28 : 18}
          speed={idx === 2 ? 9.5 : 7.2}
          durationFrames={28}
        />
      ))}

      {/* Messi Counter Combo & Sky-Blue Uppercut Explosion */}
      <ParticleBurstV20
        frame={frame}
        triggerFrame={MESSI_HIT_1}
        position={[cr7Pos[0] + 0.65, 2.4, 0.2]}
        colors={['#38bdf8', '#ffffff', '#fde047']}
        count={22}
        speed={7.5}
        durationFrames={28}
      />
      <ShockwaveDomeV20
        frame={frame}
        triggerFrame={MESSI_UPPERCUT}
        durationFrames={36}
        position={[0.1, 2.2, 0]}
        color="#38bdf8"
        maxRadius={5.8}
      />
      <ParticleBurstV20
        frame={frame}
        triggerFrame={MESSI_UPPERCUT}
        position={[0.1, 2.5, 0.15]}
        colors={['#38bdf8', '#fde047', '#ffffff']}
        count={30}
        speed={10.0}
        durationFrames={42}
      />

      {/* Ronaldo Flying Bicycle Dropkick Explosion */}
      <ShockwaveDomeV20
        frame={frame}
        triggerFrame={CR7_KICK_HIT}
        durationFrames={40}
        position={[0.8, 2.1, 0]}
        color="#ef4444"
        maxRadius={6.8}
      />
      <ParticleBurstV20
        frame={frame}
        triggerFrame={CR7_KICK_HIT}
        position={[0.8, 2.2, 0.2]}
        colors={['#facc15', '#ef4444', '#ffffff']}
        count={34}
        speed={11.0}
        durationFrames={46}
      />

      {/* Messi World Cup Blinding Golden Flash Burst */}
      <ShockwaveDomeV20
        frame={frame}
        triggerFrame={WC_REVEAL_F}
        durationFrames={38}
        position={[1.85, 2.9, 0.3]}
        color="#fde047"
        maxRadius={5.5}
      />

      {/* FINAL DOUBLE MEGA PUNCH — DUAL SHOCKWAVE & SPARK SUPERNOVA! */}
      <ShockwaveDomeV20
        frame={frame}
        triggerFrame={DOUBLE_CLASH_F}
        durationFrames={56}
        position={[0, 2.2, 0]}
        color="#facc15"
        maxRadius={9.5}
      />
      <ShockwaveDomeV20
        frame={frame}
        triggerFrame={DOUBLE_CLASH_F + 4}
        durationFrames={50}
        position={[0, 2.2, 0]}
        color="#38bdf8"
        maxRadius={8.2}
      />
      <ParticleBurstV20
        frame={frame}
        triggerFrame={DOUBLE_CLASH_F}
        position={[0, 2.4, 0.1]}
        colors={['#ef4444', '#38bdf8', '#facc15', '#ffffff']}
        count={46}
        speed={13.5}
        durationFrames={64}
      />

      {/* Engine V23 Full GPU Cinema Pipeline (4x MSAA + GTAO Contact Shadows + Controlled Bloom + Clarity) */}
      <CinemaPipelineV23
        enableAO={true}
        aoIntensity={0.34}
        aoRadius={0.42}
        bloomStrength={0.18 + activeImpactPulse * 0.16}
        bloomThreshold={1.22}
        bloomRadius={0.42}
        saturation={1.16}
        contrast={1.06}
        sharpen={0.22}
        vignette={0.14}
        warmth={0.02}
        chromatic={0.0008 + activeImpactPulse * 0.0038}
      />
    </>
  );
};

export const RonaldoVsMessiRingV23: React.FC = () => {
  const frame = useCurrentFrame();

  const captionLines: CaptionLineV23[] = useMemo(
    () =>
      MANIFEST.lines.map((ln) => ({
        id: ln.id,
        text: ln.text,
        startFrame: ln.startFrame,
        endFrame: ln.endFrame,
        words: ln.words,
      })),
    [],
  );

  // Dynamic BGM ducking slightly while Puck announcer speaks
  const isSpeaking = MANIFEST.lines.some((ln) => frame >= ln.startFrame && frame <= ln.endFrame);
  const endFade =
    frame > MANIFEST.totalFrames - 24
      ? Math.max(0, (MANIFEST.totalFrames - frame) / 24)
      : 1;
  const bgmVolume = (isSpeaking ? 0.2 : 0.34) * endFade;

  const showSpeedLines =
    (frame >= SIUUU_LAND_F - 8 && frame < SIUUU_LAND_F + 32) ||
    (frame >= CR7_KICK_HIT - 14 && frame < CR7_KICK_HIT + 24) ||
    (frame >= DOUBLE_CLASH_F - 18 && frame < DOUBLE_CLASH_F + 38);

  return (
    <AbsoluteFill style={{backgroundColor: '#090d16'}}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows="percentage"
        dpr={1}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
        camera={{position: [0, 3.3, 8.6], fov: 50, near: 0.1, far: 180}}
      >
        <RingFightStage3D />
      </ThreeCanvas>

      {/* Anime Speed Lines & Impact Flash on Peak Signatures */}
      {showSpeedLines && <MangaSpeedLines frame={frame} opacity={0.42} />}
      <AnimeImpactFrameV20 triggerFrames={[SIUUU_LAND_F, CR7_KICK_HIT, DOUBLE_CLASH_F]} durationFrames={5} />

      {/* Engine V23 Word-Synced Clean Bold Captions (Zero Emojis, Safe-Zone Locked) */}
      <ViralCaptionsV23 lines={captionLines} stylePreset="geloHighlight" bottomPx={245} />

      {/* ==================== MASTER AUDIO & FIGHT SFX LAYER ==================== */}
      {/* 1. Hype Championship Fight Arena BGM */}
      <Audio
        src={staticFile('audio/ronaldo_messi_ring_v23/bgm_master.wav')}
        volume={bgmVolume}
      />

      {/* 2. 100% Genuine Puck Emotional Turkish Announcer Voiceover */}
      <Audio
        src={staticFile('audio/ronaldo_messi_ring_v23/vo_master.wav')}
        volume={1.0}
      />

      {/* 3. Opening Stadium Crowd Roar & Camera Flashes */}
      <Sequence from={0} durationInFrames={220}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_crowd.wav')} volume={0.28} />
      </Sequence>
      <Sequence from={30} durationInFrames={90}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_flash.wav')} volume={0.35} />
      </Sequence>

      {/* 4. Championship Boxing Bell (DING-DING-DING!) at Start of Round 1 */}
      <Sequence from={S1_END + 4} durationInFrames={105}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_bell.wav')} volume={0.85} />
      </Sequence>

      {/* 5. REAL RONALDO "SIUUU!" BLAST + Shockwave */}
      <Sequence from={SIUUU_LAND_F - 8} durationInFrames={120}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_siuuu.wav')} volume={0.95} />
      </Sequence>

      {/* 6. Ronaldo 3-Hit Rocket Boxing Combo Punch SFX */}
      <Sequence from={CR7_HIT_1 - 2} durationInFrames={36}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_punch.wav')} volume={0.78} />
      </Sequence>
      <Sequence from={CR7_HIT_2 - 2} durationInFrames={36}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_punch.wav')} volume={0.82} />
      </Sequence>
      <Sequence from={CR7_HIT_3 - 2} durationInFrames={42}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_punch.wav')} volume={0.92} />
      </Sequence>

      {/* 7. Messi Ankle-Breaker Whoosh + Counter Combo & Uppercut */}
      <Sequence from={S3_END + 30} durationInFrames={42}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_whoosh.wav')} volume={0.58} />
      </Sequence>
      <Sequence from={MESSI_HIT_1 - 2} durationInFrames={36}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_punch.wav')} volume={0.8} />
      </Sequence>
      <Sequence from={MESSI_UPPERCUT - 2} durationInFrames={46}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_punch.wav')} volume={0.95} />
      </Sequence>

      {/* 8. Ronaldo Flying Bicycle Kick Power-Up + Impact */}
      <Sequence from={S4_END + 50} durationInFrames={65}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_powerup.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={CR7_KICK_HIT - 2} durationInFrames={55}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_double_ko.wav')} volume={0.82} />
      </Sequence>

      {/* 9. Messi Golden World Cup Twist Shimmer + Camera Flashes */}
      <Sequence from={WC_REVEAL_F - 8} durationInFrames={68}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_powerup.wav')} volume={0.68} />
      </Sequence>
      <Sequence from={WC_REVEAL_F} durationInFrames={90}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_flash.wav')} volume={0.48} />
      </Sequence>

      {/* 10. FINAL DOUBLE MEGA PUNCH EXPLOSION + STADIUM CROWD ROAR! */}
      <Sequence from={S6_END + 60} durationInFrames={70}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_powerup.wav')} volume={0.62} />
      </Sequence>
      <Sequence from={DOUBLE_CLASH_F - 3} durationInFrames={90}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_double_ko.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={DOUBLE_CLASH_F + 24} durationInFrames={220}>
        <Audio src={staticFile('audio/ronaldo_messi_ring_v23/sfx_crowd.wav')} volume={0.34} />
      </Sequence>
    </AbsoluteFill>
  );
};
