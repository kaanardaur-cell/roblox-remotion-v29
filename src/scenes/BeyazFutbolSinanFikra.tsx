import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import rms61Data from '../../public/audio/sinan_fikra/rms_61s.json';
import {
  BeyazFutbolBooth3D,
  type BeyazFaceParams,
  type BeyazHostId,
  type BeyazHostPose,
} from '../props/BeyazFutbolStudio3D';

export const BEYAZ_FUTBOL_SINAN_FIKRA_FPS = 60;
export const BEYAZ_FUTBOL_SINAN_FIKRA_DURATION = 3660; // Exact 61.00 seconds (00:00 - 01:01)

const RMS_ARRAY = rms61Data as number[];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function clamp01(v: number): number {
  return clamp(v, 0, 1);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(1e-5, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function pulse(t: number, tIn0: number, tIn1: number, tOut0: number, tOut1: number): number {
  return smoothstep(tIn0, tIn1, t) * (1 - smoothstep(tOut0, tOut1, t));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function lerpVec3(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  const k = clamp01(t);
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

/** Multi-frequency irrational human micro-drift (never feels like a robotic metronome!) */
function humanDrift(t: number, seed: number): number {
  return (
    Math.sin(t * 0.73 + seed * 1.9) * 0.52 +
    Math.sin(t * 1.31 + seed * 4.1) * 0.31 +
    Math.sin(t * 2.17 + seed * 7.3) * 0.17
  );
}

/** Natural double/single deterministic human blink with asymmetric cadence */
function evalHumanBlink(t: number, seed: number): number {
  const slot = Math.floor((t + seed) / 3.4);
  const offset = ((Math.sin(slot * 12.9898 + seed) * 43758.5453) % 1 + 1) % 1;
  const blinkStart = slot * 3.4 - seed + 0.6 + offset * 2.1;
  const dt = t - blinkStart;
  if (dt >= 0 && dt < 0.065) return smoothstep(0, 0.065, dt);
  if (dt >= 0.065 && dt < 0.17) return 1 - smoothstep(0.065, 0.17, dt);
  return 0;
}

/**
 * Deterministic natural eye saccade (real human eyes make small quick shifts
 * every 1.2–2.8 seconds and hold, rather than gliding linearly like a robot!)
 */
function evalSaccade(t: number, seed: number, amp = 0.16): number {
  const step = Math.floor(t / 1.85 + seed);
  const frac = (t / 1.85 + seed) - step;
  const cur = Math.sin(step * 17.3 + seed * 5.1) * amp;
  const prev = Math.sin((step - 1) * 17.3 + seed * 5.1) * amp;
  return lerp(prev, cur, smoothstep(0, 0.08, frac));
}

interface CaptionBeat {
  startSec: number;
  endSec: number;
  speaker: BeyazHostId;
  text: string;
}

const CAPTION_BEATS: CaptionBeat[] = [
  {startSec: 0.0, endSec: 1.78, speaker: 'sinan', text: 'Temel mezarlıkta işe başlamış.'},
  {startSec: 1.8, endSec: 2.3, speaker: 'ahmet', text: 'Tamam.'},
  {
    startSec: 2.9,
    endSec: 5.35,
    speaker: 'sinan',
    text: 'Her gün muntazam gidiyor geliyor, gidiyor geliyor.',
  },
  {startSec: 8.05, endSec: 9.85, speaker: 'sinan', text: 'Ertesi, bir iki gün geçmiş...'},
  {startSec: 10.5, endSec: 11.65, speaker: 'sinan', text: 'Gitmemeye başlamış.'},
  {
    startSec: 12.15,
    endSec: 14.85,
    speaker: 'sinan',
    text: 'Kahvede gitmiş oturmuş, çayını içiyor geceleyin.',
  },
  {startSec: 15.7, endSec: 16.85, speaker: 'sinan', text: 'Arkadaşları gelmiş.'},
  {
    startSec: 17.85,
    endSec: 20.35,
    speaker: 'sinan',
    text: 'Temel demiş, hayırdır ne yapıyorsun burada demiş.',
  },
  {startSec: 21.2, endSec: 22.45, speaker: 'sinan', text: 'İşe niye gitmedin demiş.'},
  {
    startSec: 23.0,
    endSec: 25.25,
    speaker: 'sinan',
    text: 'Ya demiş, gitmeyeceğim artık bundan sonra demiş.',
  },
  {
    startSec: 25.95,
    endSec: 29.1,
    speaker: 'sinan',
    text: 'Ben devamlı çalışıyorum, onlar hep yatıyor demiş.',
  },
  {
    startSec: 29.75,
    endSec: 31.1,
    speaker: 'sinan',
    text: 'Onun için artık gitmiyorum demiş.',
  },
  {
    startSec: 35.45,
    endSec: 37.95,
    speaker: 'abdulkerim',
    text: 'Kim yatıyor? Diğer mezarcı arkadaşlar?',
  },
  {startSec: 37.96, endSec: 38.45, speaker: 'sinan', text: 'Yok.'},
  {startSec: 38.5, endSec: 39.58, speaker: 'ahmet', text: 'Mezarda çalışanlar?'},
  {startSec: 39.6, endSec: 40.68, speaker: 'sinan', text: 'Ölenler, rahmetliler.'},
  {
    startSec: 40.72,
    endSec: 42.58,
    speaker: 'ahmet',
    text: 'Ama rahmetliler yatar zaten Sinan!',
  },
  {startSec: 42.65, endSec: 43.18, speaker: 'sinan', text: 'İşte öyle.'},
  {startSec: 43.2, endSec: 43.8, speaker: 'abdulkerim', text: 'Bu kadar mı?'},
  {startSec: 43.82, endSec: 44.45, speaker: 'sinan', text: 'Fıkra işte bu.'},
  {startSec: 45.12, endSec: 45.8, speaker: 'abdulkerim', text: 'Ha fıkra bu kadar mı?'},
  {startSec: 45.82, endSec: 46.25, speaker: 'sinan', text: 'He.'},
  {
    startSec: 46.85,
    endSec: 49.45,
    speaker: 'sinan',
    text: "IQ'su yüksek olanların anladığı fıkra!",
  },
  {
    startSec: 49.5,
    endSec: 52.15,
    speaker: 'sinan',
    text: 'İçeride rejide herkes gülüyor, siz gülmüyorsunuz!',
  },
  {
    startSec: 52.7,
    endSec: 54.32,
    speaker: 'ahmet',
    text: 'Bir de bunu Zafer Şener anlar.',
  },
  {
    startSec: 54.35,
    endSec: 56.12,
    speaker: 'ahmet',
    text: '143 Zafer anlar bunu!',
  },
  {
    startSec: 56.15,
    endSec: 58.35,
    speaker: 'abdulkerim',
    text: "Anlıyor ama ya Temel'i o zaman...",
  },
  {
    startSec: 58.38,
    endSec: 60.95,
    speaker: 'abdulkerim',
    text: 'Eşek gibi çalışıyorsa...',
  },
];

function getRms(frame: number): number {
  if (frame < 0 || frame >= RMS_ARRAY.length) return 0;
  return RMS_ARRAY[frame] ?? 0;
}

/** Smoothed phrase-level speech energy (for natural head emphasis & brow lifts!) */
function getSmoothRms(frame: number, radius = 8): number {
  let sum = 0;
  let count = 0;
  for (let i = -radius; i <= radius; i += 2) {
    sum += getRms(frame + i);
    count++;
  }
  return count > 0 ? sum / count : 0;
}

function isHostSpeaking(t: number, who: BeyazHostId): boolean {
  if (who === 'sinan') {
    return (
      (t >= 0.0 && t <= 1.78) ||
      (t >= 2.85 && t <= 5.35) ||
      (t >= 8.0 && t <= 31.15) ||
      (t >= 37.9 && t <= 38.45) ||
      (t >= 39.55 && t <= 40.68) ||
      (t >= 42.6 && t <= 43.18) ||
      (t >= 43.8 && t <= 44.45) ||
      (t >= 45.8 && t <= 46.25) ||
      (t >= 46.8 && t <= 52.2) ||
      (t >= 56.1 && t <= 57.6)
    );
  }
  if (who === 'ahmet') {
    return (
      (t >= 1.78 && t <= 2.2) ||
      (t >= 38.48 && t <= 39.58) ||
      (t >= 40.7 && t <= 42.58) ||
      (t >= 52.68 && t <= 56.15) ||
      (t >= 58.6 && t <= 60.95)
    );
  }
  if (who === 'abdulkerim') {
    return (
      (t >= 35.42 && t <= 37.95) ||
      (t >= 43.18 && t <= 43.8) ||
      (t >= 45.1 && t <= 45.8) ||
      (t >= 56.15 && t <= 60.95)
    );
  }
  return false;
}

/**
 * Multi-shape speech articulation: produces realistic syllable jaw opening,
 * rounded-vs-wide vowel modulation (O/U vs A/E), and accented syllable pulses!
 */
function evalSpeechArticulation(
  frame: number,
  t: number,
  who: BeyazHostId,
  seed: number,
): {mouthOpen: number; mouthWidth: number; phraseEnergy: number; accent: number} {
  if (!isHostSpeaking(t, who)) {
    return {mouthOpen: 0, mouthWidth: 0, phraseEnergy: 0, accent: 0};
  }
  const raw = getRms(frame);
  const phraseEnergy = getSmoothRms(frame, 10);
  if (raw < 0.065) {
    return {mouthOpen: 0, mouthWidth: 0, phraseEnergy: phraseEnergy * 0.4, accent: 0};
  }
  // Natural consonant/syllable cadence modulation so lips visibly shape words (zero nutcracker flap!)
  const syllMod = 0.72 + 0.28 * Math.sin(t * 21.5 + seed) * Math.cos(t * 9.3 + seed * 2);
  const mouthOpen = clamp01(raw * 1.12 * syllMod);
  // Vowel width oscillates smoothly between rounded "o/u" (-0.45) and open "a/e" (+0.55)
  const mouthWidth =
    Math.sin(t * 13.7 + seed * 3.1) * 0.42 +
    Math.cos(t * 7.4 + seed) * 0.22;
  const accent = clamp01((raw - phraseEnergy * 0.65) * 2.2);
  return {mouthOpen, mouthWidth, phraseEnergy, accent};
}

/**
 * ULTRA-REALISTIC, ORGANIC SINAN ENGİN PERFORMANCE (00:00 – 01:01)
 * Asymmetric relaxed studio posture, continuous Duchenne smile/squint blending,
 * eye-lead -> head-follow -> torso-follow, speech-coupled eyebrows & conversational
 * hands, authentic shoulder laughter bounces, and 1:1 gestures from the original video!
 */
function evalSinanPose(t: number, frame: number): BeyazHostPose {
  const sp = evalSpeechArticulation(frame, t, 'sinan', 1.3);

  // Organic breathing & weight shift (asymmetric & alive every single frame!)
  const breath = Math.sin(t * 1.75) * 0.5 + 0.5;
  const driftA = humanDrift(t, 1.1);
  const driftB = humanDrift(t, 3.7);
  const talkPulse = sp.phraseEnergy * Math.sin(t * 5.2 + 0.4);
  const accentNod = sp.accent * 0.048;

  // Naturally ASYMMETRIC relaxed seated base (right hand slightly more active/forward than left!)
  let rSh: [number, number, number] = [
    -0.56 - sp.phraseEnergy * 0.18 + Math.sin(t * 3.4) * 0.04 * sp.phraseEnergy,
    0.06,
    0.26 + Math.cos(t * 2.7) * 0.05 * sp.phraseEnergy,
  ];
  let rEl: [number, number, number] = [
    -0.68 - sp.phraseEnergy * 0.22 + Math.sin(t * 4.8) * 0.09 * sp.phraseEnergy,
    -0.06,
    0.16,
  ];
  let rWr: [number, number, number] = [
    0.1 + sp.accent * 0.25,
    0.15 * Math.sin(t * 3.8),
    0.12,
  ];

  let lSh: [number, number, number] = [
    -0.46 - sp.phraseEnergy * 0.09,
    -0.05,
    -0.19 - Math.sin(t * 2.9 + 1.1) * 0.04 * sp.phraseEnergy,
  ];
  let lEl: [number, number, number] = [
    -0.58 - sp.phraseEnergy * 0.14,
    0.05,
    -0.15,
  ];
  let lWr: [number, number, number] = [0.06, -0.1 * Math.sin(t * 3.1), -0.1];

  // Continuous gaze/head/torso choreography (eye leads head by ~0.12s, torso lags ~0.14s!)
  const gazeTargetYaw = (tt: number): number => {
    // 0.0–1.0s: glances right introducing joke
    if (tt < 1.1) return 0.28 * (1 - smoothstep(0.35, 1.1, tt));
    // 2.9–5.3s: leans slightly right addressing Ahmet/Abdülkerim
    if (tt < 5.6) return 0.16 * pulse(tt, 2.8, 3.4, 4.8, 5.5);
    // 8.0–17.0s: warm storytelling looking smoothly between camera & studio panel
    if (tt < 17.4) return 0.05 + 0.13 * Math.sin(tt * 0.62);
    // 17.5–25.5s: character acting — friends (right) vs Temel (left)!
    if (tt < 21.0) return 0.18 * pulse(tt, 17.6, 18.2, 20.1, 20.9);
    if (tt < 25.5) return -0.17 * pulse(tt, 22.8, 23.4, 24.8, 25.4);
    // 25.8–30.9s: Punchline build-up ("ben çalışıyorum" left -> "onlar hep yatıyor" right)
    if (tt < 28.0) return -0.14 * pulse(tt, 25.9, 26.5, 27.5, 28.0);
    if (tt < 30.9) return 0.18 * pulse(tt, 27.6, 28.2, 30.3, 30.9);
    // 31.0–35.4s: THE 4.5s SILENCE! Looks right expecting laughs -> checks left -> checks right!
    if (tt < 35.5) {
      return (
        0.34 * pulse(tt, 30.9, 31.4, 32.3, 33.1) -
        0.16 * pulse(tt, 33.2, 33.8, 34.4, 35.0) +
        0.18 * smoothstep(34.7, 35.4, tt)
      );
    }
    // 35.5–46.8s: banter back & forth with Abdülkerim (right) & Ahmet (left)
    if (tt < 46.8) return 0.12 * Math.sin(tt * 0.95);
    // 46.8–52.8s: looks LEFT toward Reji (47.5–49.3s), then turns RIGHT accusing studio!
    if (tt < 53.0) {
      return (
        -0.36 * pulse(tt, 47.4, 48.0, 49.0, 49.6) +
        0.22 * pulse(tt, 49.6, 50.2, 52.1, 52.9)
      );
    }
    // 53.0–61.0s: laughs looking slightly left/down on shrug (56.6s), then bright right look!
    return (
      -0.22 * pulse(tt, 56.3, 56.9, 57.8, 58.5) +
      0.22 * smoothstep(58.3, 59.6, tt)
    );
  };

  const yawLead = gazeTargetYaw(t + 0.12);
  const yawHead = gazeTargetYaw(t);
  const yawTorso = gazeTargetYaw(t - 0.16);

  let headYaw = yawHead + driftA * 0.055;
  let headPitch = 0.025 + driftB * 0.03 + accentNod + talkPulse * 0.035;
  let headRoll = driftB * 0.045 + Math.sin(t * 1.15) * 0.03 * (0.4 + sp.phraseEnergy);

  let torsoYaw = yawTorso * 0.36 + driftA * 0.04;
  let torsoPitch = 0.04 + breath * 0.018 + sp.phraseEnergy * 0.04;
  let torsoRoll = driftB * 0.028;
  let torsoY = breath * 0.014;
  let shoulderLiftR = breath * 0.016 + sp.accent * 0.015;
  let shoulderLiftL = breath * 0.014 + sp.accent * 0.012;

  // Continuous Facial Parameters with independent L/R smile asymmetry & wide-eye range!
  let smileL = 0.06;
  let smileR = 0.1;
  let squint = 0.04;
  let deadpanLid = 0.0;
  let eyeWide = sp.accent * 0.25;
  let browL = 0.08 + sp.accent * 0.52 + sp.phraseEnergy * 0.14;
  let browR = 0.05 + sp.accent * 0.4 + sp.phraseEnergy * 0.11;
  let browFurrow = 0.0;
  let eyeX = clamp((yawLead - headYaw) * 2.8 + evalSaccade(t, 0.7, 0.18), -0.88, 0.88);
  let eyeY = clamp(-headPitch * 0.9 + evalSaccade(t, 2.3, 0.09), -0.35, 0.35);
  let blink = evalHumanBlink(t, 0.5);
  let lipPress = 0.0;

  // --- BEAT-BY-BEAT 1:1 HUMAN GESTURES & EXPRESSIONS ---

  // 0.0–1.1s (Tile 1): Opening squint + warm confident storytelling half-smile
  const wOpen = 1 - smoothstep(0.25, 1.0, t);
  if (wOpen > 0.001) {
    squint = lerp(squint, 0.75, wOpen);
    smileL = lerp(smileL, 0.22, wOpen);
    smileR = lerp(smileR, 0.36, wOpen);
    headPitch -= 0.05 * wOpen;
  }

  // 2.9–5.4s (Tile 3): Expressive right-hand open-palm "muntazam gidiyor geliyor" gesture!
  const wTile3 = pulse(t, 2.85, 3.45, 4.7, 5.45);
  if (wTile3 > 0.001) {
    const wave = Math.sin((t - 2.9) * 6.2);
    rSh = lerpVec3(rSh, [-1.14 + wave * 0.08, 0.16, 0.24 + wave * 0.12], wTile3);
    rEl = lerpVec3(rEl, [-0.94 + wave * 0.22, -0.22, 0.24], wTile3);
    rWr = lerpVec3(rWr, [0.35 + wave * 0.28, 0.45, 0.2], wTile3);
    shoulderLiftR += 0.024 * wTile3;
    headRoll += wave * 0.06 * wTile3;
    eyeWide = lerp(eyeWide, 0.3, wTile3);
  }

  // 12.1–14.9s ("Kahvede gitmiş oturmuş, çayını içiyor geceleyin"): warm casual double-hand storytelling!
  const wKahve = pulse(t, 12.1, 12.7, 14.2, 14.9);
  if (wKahve > 0.001) {
    const g = Math.sin((t - 12.1) * 4.5);
    rSh = lerpVec3(rSh, [-0.96, 0.1, 0.22], wKahve);
    rEl = lerpVec3(rEl, [-0.88 + g * 0.14, -0.15, 0.2], wKahve);
    rWr = lerpVec3(rWr, [0.28, 0.35, 0.15], wKahve);
    lSh = lerpVec3(lSh, [-0.78, -0.08, -0.18], wKahve);
    lEl = lerpVec3(lEl, [-0.78 - g * 0.1, 0.12, -0.16], wKahve);
    torsoPitch += 0.045 * wKahve;
    smileR = lerp(smileR, 0.28, wKahve);
  }

  // 17.8–25.3s: Expressive dialogue acting ("Temel demiş hayırdır... Ya demiş gitmeyeceğim artık...")
  const wFriends = pulse(t, 17.8, 18.4, 21.8, 22.5);
  if (wFriends > 0.001) {
    // Questioning friend voice: wide earnest eyes + high asymmetric brow + open right hand!
    browL += 0.48 * wFriends;
    browR += 0.22 * wFriends;
    eyeWide = lerp(eyeWide, 0.55, wFriends);
    headRoll += 0.09 * wFriends;
    rSh = lerpVec3(rSh, [-0.98, 0.14, 0.18], wFriends);
    rEl = lerpVec3(rEl, [-0.84 + Math.sin(t * 5.6) * 0.14, -0.2, 0.22], wFriends);
    rWr = lerpVec3(rWr, [0.35, 0.4, 0.2], wFriends);
  }
  const wTemel = pulse(t, 22.9, 23.5, 24.8, 25.4);
  if (wTemel > 0.001) {
    // Temel's dismissive shrug ("Ya demiş gitmeyeceğim artık bundan sonra")!
    shoulderLiftR += 0.045 * wTemel;
    shoulderLiftL += 0.04 * wTemel;
    headRoll -= 0.11 * wTemel;
    browFurrow = lerp(browFurrow, 0.36, wTemel);
    smileL = lerp(smileL, -0.14, wTemel);
    smileR = lerp(smileR, -0.06, wTemel);
    rSh = lerpVec3(rSh, [-0.92, -0.1, -0.06], wTemel);
    rEl = lerpVec3(rEl, [-0.78, -0.15, 0.12], wTemel);
    lSh = lerpVec3(lSh, [-0.88, 0.1, 0.04], wTemel);
    lEl = lerpVec3(lEl, [-0.76, 0.15, -0.12], wTemel);
  }

  // 25.9–31.1s (Tiles 16–18): Punchline build-up ("Ben devamlı çalışıyorum, onlar hep yatıyor!")
  const wPunch = pulse(t, 25.9, 26.5, 30.6, 31.2);
  if (wPunch > 0.001) {
    torsoPitch += 0.07 * wPunch;
    const alt = Math.sin((t - 26.0) * 3.8);
    headRoll += alt * 0.11 * wPunch;
    rSh = lerpVec3(rSh, [-1.04, 0.12, 0.26], wPunch * clamp01(0.6 + alt * 0.5));
    rEl = lerpVec3(rEl, [-0.92, -0.15, 0.22], wPunch * clamp01(0.6 + alt * 0.5));
    lSh = lerpVec3(lSh, [-0.96, -0.12, -0.22], wPunch * clamp01(0.5 - alt * 0.5));
    lEl = lerpVec3(lEl, [-0.86, 0.15, -0.2], wPunch * clamp01(0.5 - alt * 0.5));
    browFurrow = lerp(browFurrow, 0.28, wPunch);
    eyeWide = lerp(eyeWide, 0.28, wPunch);
  }

  // 31.1–35.5s (Tiles 19–21): THE 4.5s SILENCE! Iconic Sinan Engin cocky ASYMMETRIC half-smirk -> proud grin!
  const wSil = pulse(t, 31.0, 32.0, 35.2, 35.8);
  if (wSil > 0.001) {
    const grinBuild = smoothstep(31.3, 33.4, t);
    // Asymmetric cocky smirk early (right corner lifts higher!), expanding into full proud grin!
    smileL = lerp(smileL, 0.24 + grinBuild * 0.58, wSil);
    smileR = lerp(smileR, 0.54 + grinBuild * 0.36, wSil);
    squint = lerp(squint, 0.2 + grinBuild * 0.38, wSil);
    browL = lerp(browL, 0.44, wSil);
    browR = lerp(browR, 0.18, wSil);
    shoulderLiftR += 0.018 * grinBuild * wSil;
    shoulderLiftL += 0.018 * grinBuild * wSil;
  }

  // 35.5–46.8s (Tiles 22–27): Proud beaming chuckle & laughing at his own joke!
  const wProud = pulse(t, 35.3, 36.0, 46.2, 47.0);
  if (wProud > 0.001) {
    const laughPeak = Math.max(
      pulse(t, 35.5, 36.2, 37.5, 38.4),
      pulse(t, 41.8, 42.6, 44.2, 45.2),
    );
    const laughBounce = Math.sin(t * 14.5) * 0.5 + 0.5;
    smileL = lerp(smileL, 0.58 + laughPeak * 0.42, wProud);
    smileR = lerp(smileR, 0.68 + laughPeak * 0.32, wProud);
    squint = lerp(squint, 0.42 + laughPeak * 0.52, wProud);
    browL = lerp(browL, 0.42 + laughPeak * 0.25, wProud);
    browR = lerp(browR, 0.38 + laughPeak * 0.25, wProud);
    torsoY += laughPeak * laughBounce * 0.022;
    shoulderLiftR += laughPeak * laughBounce * 0.032;
    shoulderLiftL += laughPeak * laughBounce * 0.032;
    headPitch += -0.04 * laughPeak + laughPeak * laughBounce * 0.035;
    const wShrug = pulse(t, 42.4, 42.9, 44.2, 44.8);
    if (wShrug > 0.001) {
      rSh = lerpVec3(rSh, [-0.92, -0.05, 0.05], wShrug);
      rEl = lerpVec3(rEl, [-0.82, -0.15, 0.16], wShrug);
      rWr = lerpVec3(rWr, [0.35, 0.5, 0.25], wShrug);
    }
  }

  // 46.8–53.0s (Tiles 28–31): "IQ'su yüksek olanlar... içeride rejide herkes gülüyor, siz gülmüyorsunuz!"
  const wIQ = pulse(t, 46.6, 47.2, 52.6, 53.3);
  if (wIQ > 0.001) {
    smileL = lerp(smileL, 0.46, wIQ);
    smileR = lerp(smileR, 0.68, wIQ);
    squint = lerp(squint, 0.38, wIQ);
    browL = lerp(browL, 0.46 + sp.accent * 0.36, wIQ);
    browR = lerp(browR, 0.32 + sp.accent * 0.32, wIQ);
    const wReji = pulse(t, 47.5, 48.1, 49.0, 49.6);
    if (wReji > 0.001) {
      rSh = lerpVec3(rSh, [-1.06, -0.25, -0.32], wReji);
      rEl = lerpVec3(rEl, [-0.72, -0.1, 0.1], wReji);
      rWr = lerpVec3(rWr, [0.2, 0.3, -0.2], wReji);
    }
    const wSweep = pulse(t, 49.5, 50.1, 52.1, 52.8);
    if (wSweep > 0.001) {
      const wave = Math.sin((t - 49.5) * 7.8) * 0.2;
      rSh = lerpVec3(rSh, [-1.18, -0.34, -0.52 + wave * 0.45], wSweep);
      rEl = lerpVec3(rEl, [-0.52 + wave, -0.12, 0.14], wSweep);
      rWr = lerpVec3(rWr, [0.42 + wave * 0.4, 0.45, 0.18], wSweep);
      torsoPitch += 0.05 * wSweep;
      shoulderLiftR += 0.03 * wSweep;
    }
  }

  // 53.0–61.0s (Tiles 32–36): Ahmet's "143 Zafer anlar!" -> Genuine belly laugh with real shoulder bounce!
  const wEnd = smoothstep(52.8, 53.6, t);
  if (wEnd > 0.001) {
    const bigLaugh1 = pulse(t, 53.5, 54.3, 56.1, 56.9);
    const shrugBeat = pulse(t, 56.5, 57.0, 57.9, 58.6);
    const bigLaugh2 = smoothstep(58.4, 59.3, t);
    const laughAmt = Math.max(bigLaugh1, bigLaugh2 * 0.94);
    const laughOsc = Math.sin(t * 15.2) * 0.5 + 0.5;

    smileL = lerp(smileL, 0.46 + laughAmt * 0.54 - shrugBeat * 0.22, wEnd);
    smileR = lerp(smileR, 0.52 + laughAmt * 0.48 - shrugBeat * 0.1, wEnd);
    squint = lerp(squint, 0.26 + laughAmt * 0.72 - shrugBeat * 0.12, wEnd);
    browL = lerp(browL, 0.42 + laughAmt * 0.28 + shrugBeat * 0.3, wEnd);
    browR = lerp(browR, 0.38 + laughAmt * 0.26, wEnd);

    torsoY += laughAmt * laughOsc * 0.028;
    shoulderLiftR += laughAmt * laughOsc * 0.042 + shrugBeat * 0.045;
    shoulderLiftL += laughAmt * laughOsc * 0.042 + shrugBeat * 0.04;
    headPitch += -0.07 * laughAmt + laughAmt * laughOsc * 0.045 + shrugBeat * 0.12;
    headRoll += shrugBeat * -0.09 + laughAmt * Math.sin(t * 5.2) * 0.05;
    torsoPitch += -0.05 * laughAmt + 0.03 * shrugBeat;

    const wFinalHand = smoothstep(58.5, 59.4, t);
    if (wFinalHand > 0.001) {
      rSh = lerpVec3(rSh, [-0.94, 0.12, 0.2], wFinalHand);
      rEl = lerpVec3(rEl, [-0.88 + Math.sin(t * 6.5) * 0.15, -0.15, 0.2], wFinalHand);
    }
  }

  const smileAvg = (smileL + smileR) * 0.5;
  const laughMouth = clamp01((smileAvg - 0.68) * 2.4) * (0.5 + 0.28 * Math.sin(t * 15.2));
  const finalMouthOpen = Math.max(sp.mouthOpen, laughMouth);

  const face: BeyazFaceParams = {
    smileL: clamp(smileL, -1, 1),
    smileR: clamp(smileR, -1, 1),
    squint: clamp01(squint),
    deadpanLid: clamp01(deadpanLid),
    eyeWide: clamp01(eyeWide),
    browL: clamp(browL, -1, 1),
    browR: clamp(browR, -1, 1),
    browFurrow: clamp01(browFurrow),
    eyeX,
    eyeY,
    blink,
    mouthOpen: finalMouthOpen,
    mouthWidth: clamp(sp.mouthWidth + smileAvg * 0.48, -1, 1),
    lipPress,
  };

  return {
    torsoYaw,
    torsoPitch,
    torsoRoll,
    shoulderLiftL,
    shoulderLiftR,
    torsoY,
    headYaw,
    headPitch,
    headRoll,
    rightShoulder: rSh,
    rightElbow: rEl,
    rightWrist: rWr,
    leftShoulder: lSh,
    leftElbow: lEl,
    leftWrist: lWr,
    face,
  };
}

/**
 * ULTRA-REALISTIC AHMET ÇAKAR PERFORMANCE (00:00 – 01:01)
 * Authentic chin-on-fist listening, iconic forehead/eye rub (5.4–8.8s),
 * devastating stone-cold deadpan freeze with tiny awkward eye-dart during silence,
 * and sarcastic Zafer Şener roast!
 */
function evalAhmetPose(t: number, frame: number): BeyazHostPose {
  const sp = evalSpeechArticulation(frame, t, 'ahmet', 4.1);
  const breath = Math.sin(t * 1.55 + 1.2) * 0.5 + 0.5;
  const drift = humanDrift(t, 5.2);

  // Relaxed folded-arms base on desk
  let rSh: [number, number, number] = [-0.62, 0.02, 0.36];
  let rEl: [number, number, number] = [-0.75, 0.0, 0.45];
  let rWr: [number, number, number] = [0.05, 0.1, 0.1];
  let lSh: [number, number, number] = [-0.60, -0.02, -0.36];
  let lEl: [number, number, number] = [-0.73, 0.0, -0.45];
  let lWr: [number, number, number] = [0.05, -0.1, -0.1];

  let headYaw = 0.06 + drift * 0.035;
  let headPitch = 0.035 + sp.accent * 0.04;
  let headRoll = drift * 0.022;
  let torsoYaw = drift * 0.02;
  let torsoPitch = 0.06 + breath * 0.012;
  let torsoRoll = 0;
  let torsoY = breath * 0.01;
  let shoulderLiftR = breath * 0.012;
  let shoulderLiftL = breath * 0.012;

  let smile = -0.05;
  let squint = 0.05;
  let deadpanLid = 0.25;
  let browL = -0.05 + sp.accent * 0.25;
  let browR = -0.05 + sp.accent * 0.22;
  let browFurrow = 0.12;
  let eyeX = 0.16 + evalSaccade(t, 3.1, 0.12);
  let eyeY = 0.0;
  let blink = evalHumanBlink(t, 2.1);
  let lipPress = 0.15;

  // 0.0–5.4s (Tiles 1–3): Chin resting on right hand, nod on "Tamam" (1.9s)
  const wChin1 = 1 - smoothstep(5.0, 5.6, t);
  if (wChin1 > 0.001) {
    rSh = lerpVec3(rSh, [-1.18, 0.14, 0.32], wChin1);
    rEl = lerpVec3(rEl, [-1.22, 0.0, 0.22], wChin1);
    rWr = lerpVec3(rWr, [0.22, 0.25, 0.15], wChin1);
    const nod = pulse(t, 1.72, 1.92, 2.02, 2.35);
    headPitch += 0.16 * nod;
  }

  // 5.4–8.8s (Tiles 4–5): Iconic Ahmet forehead/eye rub!
  const wRub = pulse(t, 5.2, 5.9, 8.2, 8.9);
  if (wRub > 0.001) {
    const rubOsc = Math.sin((t - 5.4) * 5.2) * 0.08;
    rSh = lerpVec3(rSh, [-1.52, 0.12, 0.3 + rubOsc], wRub);
    rEl = lerpVec3(rEl, [-1.32, 0.0, 0.18], wRub);
    headPitch = lerp(headPitch, 0.24, wRub);
    blink = Math.max(blink, wRub * 0.92);
  }

  // 8.8–11.8s (Tiles 6–7): Hands near chin again
  const wChin2 = pulse(t, 8.6, 9.2, 11.4, 12.1);
  if (wChin2 > 0.001) {
    rSh = lerpVec3(rSh, [-1.16, 0.1, 0.34], wChin2);
    rEl = lerpVec3(rEl, [-1.18, 0.0, 0.26], wChin2);
    lSh = lerpVec3(lSh, [-1.05, -0.08, -0.34], wChin2);
    lEl = lerpVec3(lEl, [-1.1, 0.0, -0.26], wChin2);
  }

  // 12.0–13.6s (Tile 8): Quick low hand settle
  const wWave = pulse(t, 11.9, 12.3, 13.1, 13.7);
  if (wWave > 0.001) {
    rSh = lerpVec3(rSh, [-0.95, 0.1, 0.12], wWave);
    rEl = lerpVec3(rEl, [-0.7, 0.0, 0.1], wWave);
  }

  // 24.0–37.6s: Escalating deadpan skepticism -> FULL DEADPAN SILENCE FREEZE (31.0–35.5s)!
  const wDead = pulse(t, 24.5, 28.0, 37.2, 37.9);
  if (wDead > 0.001) {
    deadpanLid = lerp(deadpanLid, 0.72, wDead);
    lipPress = lerp(lipPress, 0.65, wDead);
    smile = lerp(smile, -0.14, wDead);
    browFurrow = lerp(browFurrow, 0.28, wDead);
  }
  if (t >= 31.0 && t <= 35.5) {
    // Still as a rock, EXCEPT one hilarious awkward sideways eye-dart at 33.0–34.3s!
    headYaw = 0.04;
    headPitch = 0.03;
    headRoll = 0;
    const awkGlance = pulse(t, 32.8, 33.15, 34.1, 34.5);
    eyeX = lerp(0.12, 0.62, awkGlance);
    blink = pulse(t, 32.5, 32.58, 32.62, 32.72);
  }

  // 37.8–39.8s (Tile 23): Lifts right hand asking "Mezarda çalışanlar?"
  const wAsk = pulse(t, 37.7, 38.3, 39.4, 40.0);
  if (wAsk > 0.001) {
    rSh = lerpVec3(rSh, [-1.24, 0.14, 0.3], wAsk);
    rEl = lerpVec3(rEl, [-1.18, 0.0, 0.24], wAsk);
    browL += 0.32 * wAsk;
    browFurrow = lerp(browFurrow, 0.45, wAsk);
    deadpanLid = lerp(deadpanLid, 0.18, wAsk);
  }

  // 44.6–52.5s (Tiles 27–30): Deadpan unimpressed stare with subtle head shake
  const wUnimp = pulse(t, 44.5, 45.2, 52.0, 52.6);
  if (wUnimp > 0.001) {
    deadpanLid = lerp(deadpanLid, 0.68, wUnimp);
    smile = lerp(smile, -0.12, wUnimp);
    lipPress = lerp(lipPress, 0.55, wUnimp);
    headYaw += Math.sin(t * 2.1) * 0.055 * wUnimp;
  }

  // 52.5–61.0s (Tiles 31–36): "Bir de bunu Zafer Şener anlar! 143 Zafer anlar bunu!"
  const wRoast = smoothstep(52.5, 53.2, t);
  if (wRoast > 0.001) {
    const gest = Math.sin((t - 52.5) * 4.8) * 0.15;
    rSh = lerpVec3(rSh, [-0.94, 0.08, 0.24 + gest * 0.3], wRoast);
    rEl = lerpVec3(rEl, [-0.88 + gest, -0.1, 0.28], wRoast);
    rWr = lerpVec3(rWr, [0.28 + gest * 0.4, 0.3, 0.12], wRoast);
    torsoPitch = lerp(torsoPitch, 0.11, wRoast);
    headYaw = 0.12 + 0.08 * Math.sin(t * 2.1);
    headPitch = 0.02 + sp.accent * 0.07;
    deadpanLid = lerp(deadpanLid, 0.18, wRoast);
    // Subtle wry smirk creeping in at 57–61s!
    smile = lerp(smile, 0.28 * smoothstep(56.5, 58.2, t), wRoast);
    squint = lerp(squint, 0.2 * smoothstep(56.5, 58.2, t), wRoast);
    browL += 0.25 * wRoast;
  }

  return {
    torsoYaw,
    torsoPitch,
    torsoRoll,
    shoulderLiftL,
    shoulderLiftR,
    torsoY,
    headYaw,
    headPitch,
    headRoll,
    rightShoulder: rSh,
    rightElbow: rEl,
    rightWrist: rWr,
    leftShoulder: lSh,
    leftElbow: lEl,
    leftWrist: lWr,
    face: {
      smileL: clamp(smile - 0.06, -1, 1),
      smileR: clamp(smile + 0.04, -1, 1),
      squint: clamp01(squint),
      deadpanLid: clamp01(deadpanLid),
      eyeWide: 0,
      browL: clamp(browL, -1, 1),
      browR: clamp(browR - 0.08, -1, 1),
      browFurrow: clamp01(browFurrow),
      eyeX: clamp(eyeX, -0.85, 0.85),
      eyeY,
      blink,
      mouthOpen: sp.mouthOpen,
      mouthWidth: clamp(sp.mouthWidth + smile * 0.3, -1, 1),
      lipPress,
    },
  };
}

/** ERTEM ŞENER (39.3s – 44.6s, Tiles 24–26): Hands clasped, silent incredulous disbelief! */
function evalErtemPose(t: number): BeyazHostPose {
  const breath = Math.sin(t * 1.85 + 0.5) * 0.5 + 0.5;
  const tilt = Math.sin((t - 39.3) * 0.95) * 0.04;
  return {
    torsoYaw: 0.04,
    torsoPitch: 0.11 + breath * 0.012,
    torsoRoll: -0.02,
    shoulderLiftL: breath * 0.012,
    shoulderLiftR: breath * 0.012,
    torsoY: breath * 0.008,
    headYaw: 0.14 + tilt,
    headPitch: 0.045,
    headRoll: -0.05,
    rightShoulder: [-1.18, 0.12, 0.36],
    rightElbow: [-1.16, 0.0, 0.34],
    rightWrist: [0.15, 0.25, 0.1],
    leftShoulder: [-1.18, -0.12, -0.36],
    leftElbow: [-1.16, 0.0, -0.34],
    leftWrist: [0.15, -0.25, -0.1],
    face: {
      smileL: -0.18,
      smileR: -0.06,
      squint: 0.2,
      deadpanLid: 0.62,
      eyeWide: 0,
      browL: -0.12,
      browR: 0.24, // Iconic one-brow disbelief!
      browFurrow: 0.45,
      eyeX: 0.42 + evalSaccade(t, 6.2, 0.14),
      eyeY: 0.02,
      blink: evalHumanBlink(t, 1.7),
      mouthOpen: 0,
      mouthWidth: -0.1,
      lipPress: 0.72,
    },
  };
}

/**
 * ULTRA-REALISTIC ABDÜLKERİM DURMAZ PERFORMANCE (00:00 – 01:01)
 * Cheek rest (18.5s), hands clasped under chin deadpan freeze (21.5–35.4s) with
 * awkward side glance, baffled "Kim yatıyor? / Bu kadar mı?" open-palm gestures,
 * and lively studio laugh/debate!
 */
function evalAbdulkerimPose(t: number, frame: number): BeyazHostPose {
  const sp = evalSpeechArticulation(frame, t, 'abdulkerim', 7.9);
  const breath = Math.sin(t * 1.65 + 2.4) * 0.5 + 0.5;
  const drift = humanDrift(t, 8.4);

  let rSh: [number, number, number] = [-0.48, 0.0, 0.18];
  let rEl: [number, number, number] = [-0.55, 0.0, 0.12];
  let rWr: [number, number, number] = [0.08, 0.1, 0.1];
  let lSh: [number, number, number] = [-0.46, 0.0, -0.18];
  let lEl: [number, number, number] = [-0.54, 0.0, -0.12];
  let lWr: [number, number, number] = [0.06, -0.1, -0.1];

  let headYaw = -0.06 + drift * 0.04;
  let headPitch = 0.02 + sp.accent * 0.045;
  let headRoll = drift * 0.025;
  let torsoYaw = drift * 0.022;
  let torsoPitch = 0.04 + breath * 0.012;
  let torsoRoll = 0;
  let torsoY = breath * 0.01;
  let shoulderLiftR = breath * 0.012;
  let shoulderLiftL = breath * 0.012;

  let smile = 0.0;
  let squint = 0.04;
  let deadpanLid = 0.08;
  let browL = 0.05 + sp.accent * 0.3;
  let browR = 0.05 + sp.accent * 0.28;
  let browFurrow = 0.08;
  let eyeX = -0.22 + evalSaccade(t, 5.4, 0.14);
  let eyeY = 0;
  let blink = evalHumanBlink(t, 3.3);
  let lipPress = 0.08;

  // 16.5–18.4s (Tile 11): Brief low hand gesture
  const wBrief = pulse(t, 16.5, 17.1, 17.9, 18.5);
  if (wBrief > 0.001) {
    rSh = lerpVec3(rSh, [-0.88, 0.05, 0.25], wBrief);
    rEl = lerpVec3(rEl, [-0.85, 0.0, 0.2], wBrief);
  }

  // 18.5–21.4s (Tiles 12–13): Hand resting thoughtfully on cheek/jaw
  const wCheek = pulse(t, 18.4, 19.1, 21.1, 21.8);
  if (wCheek > 0.001) {
    rSh = lerpVec3(rSh, [-1.24, 0.1, 0.34], wCheek);
    rEl = lerpVec3(rEl, [-1.26, 0.0, 0.26], wCheek);
    headRoll = lerp(headRoll, -0.07, wCheek);
  }

  // 21.5–35.4s (Tiles 14–21): BOTH HANDS CLASPED UNDER CHIN — FROZEN DEADPAN THROUGH SILENCE!
  const wClasp = pulse(t, 21.3, 22.1, 35.1, 35.6);
  if (wClasp > 0.001) {
    rSh = lerpVec3(rSh, [-1.22, 0.12, 0.38], wClasp);
    rEl = lerpVec3(rEl, [-1.24, 0.0, 0.34], wClasp);
    lSh = lerpVec3(lSh, [-1.22, -0.12, -0.38], wClasp);
    lEl = lerpVec3(lEl, [-1.24, 0.0, -0.34], wClasp);
    torsoPitch = lerp(torsoPitch, 0.08, wClasp);
    const deadAmt = smoothstep(28.5, 31.2, t) * wClasp;
    deadpanLid = lerp(deadpanLid, 0.64, deadAmt);
    lipPress = lerp(lipPress, 0.55, deadAmt);
    browFurrow = lerp(browFurrow, 0.3, deadAmt);
    if (t >= 31.0 && t <= 35.4) {
      headYaw = -0.05;
      headPitch = 0.03;
      headRoll = 0;
      // Hilarious subtle sideways eye-dart toward Ahmet during the silence!
      const awk = pulse(t, 33.4, 33.7, 34.6, 35.0);
      eyeX = lerp(-0.18, -0.68, awk);
      blink = pulse(t, 33.9, 33.98, 34.02, 34.12);
    }
  }

  // 35.4–46.4s (Tiles 22–27): BAFFLED QUESTIONING ("Kim yatıyor? / Bu kadar mı?")
  const wBaf = pulse(t, 35.3, 35.8, 46.0, 46.6);
  if (wBaf > 0.001) {
    const talkGest = Math.sin((t - 35.4) * 5.4) * 0.16 * (sp.phraseEnergy > 0.08 ? 1 : 0.35);
    rSh = lerpVec3(rSh, [-1.05, 0.14, 0.24 + talkGest * 0.4], wBaf);
    rEl = lerpVec3(rEl, [-0.95 + talkGest, -0.14, 0.24], wBaf);
    rWr = lerpVec3(rWr, [0.42 + talkGest * 0.5, 0.5, 0.22], wBaf);
    const wBoth = pulse(t, 36.4, 37.2, 39.8, 40.5);
    lSh = lerpVec3(lSh, [-0.86, -0.1, -0.22], wBoth * wBaf);
    lEl = lerpVec3(lEl, [-0.88, 0.1, -0.2], wBoth * wBaf);
    lWr = lerpVec3(lWr, [0.32, -0.4, -0.18], wBoth * wBaf);
    // Genuine baffled asymmetric brows!
    browL = lerp(browL, 0.42, wBaf);
    browR = lerp(browR, -0.1, wBaf);
    browFurrow = lerp(browFurrow, 0.52, wBaf);
    smile = lerp(smile, -0.12, wBaf);
    headRoll += 0.08 * Math.sin(t * 2.3) * wBaf;
  }

  // 46.5–61.0s (Tiles 28–36): Lively studio reaction, chuckle & animated debate!
  const wReact = smoothstep(46.5, 47.2, t);
  if (wReact > 0.001) {
    const gest = Math.sin((t - 46.5) * 6.0) * 0.18;
    rSh = lerpVec3(rSh, [-1.08, 0.12, 0.2 + gest * 0.35], wReact);
    rEl = lerpVec3(rEl, [-0.92 + gest, -0.14, 0.2], wReact);
    rWr = lerpVec3(rWr, [0.38 + gest * 0.4, 0.45, 0.2], wReact);
    const wFinal = smoothstep(54.0, 54.8, t);
    lSh = lerpVec3(lSh, [-0.98, -0.12, -0.24 - gest * 0.3], wFinal);
    lEl = lerpVec3(lEl, [-0.88 - gest * 0.7, 0.12, -0.2], wFinal);
    lWr = lerpVec3(lWr, [0.35 - gest * 0.3, -0.45, -0.18], wFinal);

    const laughHit = pulse(t, 54.3, 55.0, 56.6, 57.5);
    smile = lerp(smile, -0.05 + laughHit * 0.65, wReact);
    squint = lerp(squint, 0.08 + laughHit * 0.48, wReact);
    browL = lerp(browL, 0.32 + sp.accent * 0.28, wReact);
    browR = lerp(browR, 0.16 + sp.accent * 0.24, wReact);
    headYaw = -0.1 + 0.1 * Math.sin(t * 2.5);
    shoulderLiftR += laughHit * 0.025;
    shoulderLiftL += laughHit * 0.025;
  }

  return {
    torsoYaw,
    torsoPitch,
    torsoRoll,
    shoulderLiftL,
    shoulderLiftR,
    torsoY,
    headYaw,
    headPitch,
    headRoll,
    rightShoulder: rSh,
    rightElbow: rEl,
    rightWrist: rWr,
    leftShoulder: lSh,
    leftElbow: lEl,
    leftWrist: lWr,
    face: {
      smileL: clamp(smile, -1, 1),
      smileR: clamp(smile + 0.05, -1, 1),
      squint: clamp01(squint),
      deadpanLid: clamp01(deadpanLid),
      eyeWide: clamp01(wBaf * 0.48),
      browL: clamp(browL, -1, 1),
      browR: clamp(browR, -1, 1),
      browFurrow: clamp01(browFurrow),
      eyeX: clamp(eyeX, -0.85, 0.85),
      eyeY,
      blink,
      mouthOpen: sp.mouthOpen,
      mouthWidth: clamp(sp.mouthWidth + smile * 0.35, -1, 1),
      lipPress,
    },
  };
}

/**
 * Single-WebGL-Context 3-Viewport Split-Screen Studio Renderer!
 */
const SplitScreenStudioScene: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  const {gl, scene} = useThree();

  const openPush = 1 - smoothstep(0.0, 3.2, t);
  const silenceZoom =
    smoothstep(31.0, 34.5, t) * (1 - smoothstep(35.4, 36.2, t)) * 0.18;

  // Exact cut to Ertem Şener in Bottom-Left panel matching Tiles 24–26 (39.3s -> 44.6s)
  const showErtem = t >= 39.3 && t < 44.6;

  const sinanPose = evalSinanPose(t, frame);
  const ahmetPose = evalAhmetPose(t, frame);
  const ertemPose = evalErtemPose(t);
  const abdulkerimPose = evalAbdulkerimPose(t, frame);

  const cameras = useMemo(() => {
    const camTop = new THREE.PerspectiveCamera(31, 1080 / 1112, 0.1, 40);
    const camBL = new THREE.PerspectiveCamera(32, 536 / 800, 0.1, 40);
    const camBR = new THREE.PerspectiveCamera(32, 536 / 800, 0.1, 40);
    return {camTop, camBL, camBR};
  }, []);

  useFrame(() => {
    const W = 1080;
    const H = 1920;
    const divider = 8;
    const bottomH = 800;
    const topY = bottomH + divider;
    const topH = H - topY;
    const halfW = (W - divider) / 2;

    gl.setScissorTest(false);
    gl.setViewport(0, 0, W, H);
    gl.setClearColor('#05070e', 1);
    gl.clear(true, true, true);

    gl.setScissorTest(true);

    // Subtle handheld broadcast camera micro-drift (feels like real live TV cameras!)
    const tvSwayX = Math.sin(t * 0.41) * 0.014;
    const tvSwayY = Math.cos(t * 0.53) * 0.009;

    // --- VIEWPORT 1: TOP PANEL (SINAN ENGİN at X = 0) ---
    cameras.camTop.aspect = W / topH;
    cameras.camTop.position.set(
      tvSwayX,
      1.16 + tvSwayY,
      3.92 - openPush * 0.16 - silenceZoom,
    );
    cameras.camTop.lookAt(0, 1.0, 0);
    cameras.camTop.updateProjectionMatrix();
    cameras.camTop.updateMatrixWorld();
    gl.setViewport(0, topY, W, topH);
    gl.setScissor(0, topY, W, topH);
    gl.render(scene, cameras.camTop);

    // --- VIEWPORT 2: BOTTOM-LEFT PANEL (AHMET ÇAKAR at X=30 OR ERTEM ŞENER at X=60) ---
    const blX = showErtem ? 60 : 30;
    cameras.camBL.aspect = halfW / bottomH;
    cameras.camBL.position.set(
      blX - tvSwayX * 0.6,
      1.12 + tvSwayY * 0.6,
      (showErtem ? 3.82 : 4.02) - silenceZoom * 0.65,
    );
    cameras.camBL.lookAt(blX + (showErtem ? 0.04 : 0.08), 1.04, 0);
    cameras.camBL.updateProjectionMatrix();
    cameras.camBL.updateMatrixWorld();
    gl.setViewport(0, 0, halfW, bottomH);
    gl.setScissor(0, 0, halfW, bottomH);
    gl.render(scene, cameras.camBL);

    // --- VIEWPORT 3: BOTTOM-RIGHT PANEL (ABDÜLKERİM DURMAZ at X = 90) ---
    cameras.camBR.aspect = halfW / bottomH;
    cameras.camBR.position.set(
      90 + tvSwayX * 0.6,
      1.12 - tvSwayY * 0.6,
      4.02 - silenceZoom * 0.65,
    );
    cameras.camBR.lookAt(90 - 0.06, 1.04, 0);
    cameras.camBR.updateProjectionMatrix();
    cameras.camBR.updateMatrixWorld();
    gl.setViewport(halfW + divider, 0, halfW, bottomH);
    gl.setScissor(halfW + divider, 0, halfW, bottomH);
    gl.render(scene, cameras.camBR);

    gl.setScissorTest(false);
  }, 1);

  return (
    <>
      {/* Rich 3-Point TV Broadcast Studio Lighting (Sculpted Skin Depth + Warm Key + Cyan Rim!) */}
      <ambientLight intensity={0.44} color="#e2e8f0" />
      <hemisphereLight args={['#fff1e6', '#0f172a', 0.56]} />
      <directionalLight position={[2.8, 4.6, 5.2]} intensity={1.75} color="#fff3e0" />
      <directionalLight position={[-4.2, 2.2, 3.2]} intensity={0.72} color="#7dd3fc" />
      <directionalLight position={[0.4, 3.4, -4.5]} intensity={1.15} color="#38bdf8" />

      <BeyazFutbolBooth3D who="sinan" position={[0, 0, 0]} pose={sinanPose} hostRotY={0.0} />
      <BeyazFutbolBooth3D who="ahmet" position={[30, 0, 0]} pose={ahmetPose} hostRotY={0.28} />
      <BeyazFutbolBooth3D who="ertem" position={[60, 0, 0]} pose={ertemPose} hostRotY={0.32} />
      <BeyazFutbolBooth3D
        who="abdulkerim"
        position={[90, 0, 0]}
        pose={abdulkerimPose}
        hostRotY={-0.3}
      />
    </>
  );
};

export const BeyazFutbolSinanFikra: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const activeCaption = CAPTION_BEATS.find((c) => t >= c.startSec && t <= c.endSec);

  const hookOpacity = interpolate(t, [0.0, 0.25, 3.1, 3.7], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const silenceOpacity = interpolate(t, [31.3, 31.8, 34.8, 35.3], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const speakerMeta = (
    sp: CaptionBeat['speaker'],
  ): {label: string; color: string; bg: string} => {
    if (sp === 'sinan') return {label: 'SİNAN ENGİN', color: '#fde047', bg: 'rgba(15, 23, 42, 0.88)'};
    if (sp === 'ahmet') return {label: 'AHMET ÇAKAR', color: '#a3e635', bg: 'rgba(15, 23, 42, 0.88)'};
    if (sp === 'abdulkerim')
      return {label: 'ABDÜLKERİM DURMAZ', color: '#38bdf8', bg: 'rgba(15, 23, 42, 0.88)'};
    return {label: 'ERTEM ŞENER', color: '#f472b6', bg: 'rgba(15, 23, 42, 0.88)'};
  };

  return (
    <AbsoluteFill style={{backgroundColor: '#05070e'}}>
      <Audio src={staticFile('audio/sinan_fikra/original_audio_61s.wav')} volume={1.0} />

      <ThreeCanvas
        width={1080}
        height={1920}
        dpr={1}
        gl={{antialias: true, powerPreference: 'high-performance'}}
      >
        <SplitScreenStudioScene t={t} frame={frame} />
      </ThreeCanvas>

      {/* Crisp TV Split-Screen Overlay Borders */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1112,
          height: 8,
          backgroundColor: '#05070e',
          boxShadow: '0 0 14px rgba(14, 165, 233, 0.45)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 536,
          top: 1120,
          bottom: 0,
          width: 8,
          backgroundColor: '#05070e',
        }}
      />

      {/* Broadcast "BEYAZ FUTBOL" Pill */}
      <div
        style={{
          position: 'absolute',
          top: 42,
          left: 38,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: 'rgba(10, 15, 36, 0.78)',
          border: '2px solid rgba(56, 189, 248, 0.55)',
          borderRadius: 12,
          padding: '8px 16px',
        }}
      >
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: 999,
            backgroundColor: '#ef4444',
            opacity: 0.55 + 0.45 * Math.sin(t * 5.0),
          }}
        />
        <span
          style={{
            fontFamily: '"Montserrat", "Arial Black", sans-serif',
            fontWeight: 900,
            fontSize: 24,
            letterSpacing: 1.4,
            color: '#f8fafc',
          }}
        >
          BEYAZ FUTBOL
        </span>
      </div>

      {/* First 3-Second Viral Hook Title Banner (on Sinan's black sweater chest — zero overlap!) */}
      {hookOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 680,
            left: 54,
            right: 54,
            opacity: hookOpacity,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(15,23,42,0.92), rgba(30,58,138,0.92))',
              border: '3px solid #38bdf8',
              borderRadius: 18,
              padding: '14px 26px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.65)',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontFamily: '"Montserrat", "Arial Black", sans-serif',
                fontWeight: 900,
                fontSize: 36,
                lineHeight: 1.15,
                color: '#ffffff',
                textShadow: '0 3px 0 #000000',
              }}
            >
              SİNAN ENGİN FIKRA ANLATTI
              <br />
              <span style={{color: '#fde047'}}>STÜDYO DONDU KALDI</span>
            </div>
          </div>
        </div>
      )}

      {/* Dead-Silence Whisper Badge (31.3s – 35.3s) */}
      {silenceOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            bottom: 822,
            left: 0,
            right: 0,
            opacity: silenceOpacity,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.92)',
              border: '3px solid #38bdf8',
              borderRadius: 16,
              padding: '10px 28px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.75)',
            }}
          >
            <span
              style={{
                fontFamily: '"Montserrat", "Arial Black", sans-serif',
                fontWeight: 900,
                fontSize: 34,
                letterSpacing: 1.5,
                color: '#7dd3fc',
                textShadow: '0 3px 0 #000000',
              }}
            >
              ... STÜDYO DONDU KALDI ...
            </span>
          </div>
        </div>
      )}

      {/* Crisp Center-Seam Turkish Subtitles */}
      {activeCaption && (
        <div
          style={{
            position: 'absolute',
            bottom: 820,
            left: 36,
            right: 36,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              background: speakerMeta(activeCaption.speaker).bg,
              border: `3px solid ${speakerMeta(activeCaption.speaker).color}`,
              borderRadius: 18,
              padding: '9px 22px 11px',
              maxWidth: 960,
              textAlign: 'center',
              boxShadow: '0 10px 28px rgba(0, 0, 0, 0.78)',
            }}
          >
            <div
              style={{
                fontFamily: '"Montserrat", "Arial Black", sans-serif',
                fontWeight: 900,
                fontSize: 19,
                letterSpacing: 1.8,
                color: speakerMeta(activeCaption.speaker).color,
                marginBottom: 3,
              }}
            >
              {speakerMeta(activeCaption.speaker).label}
            </div>
            <div
              style={{
                fontFamily: '"Montserrat", "Arial Black", sans-serif',
                fontWeight: 900,
                fontSize: 35,
                lineHeight: 1.16,
                color: '#ffffff',
                textShadow: '0 3px 0 #000000',
              }}
            >
              {activeCaption.text}
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
