import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import timelineJson from '../../public/audio/nike_phonk_vs/timeline_data.json';
import beatEnergyJson from '../../public/audio/nike_phonk_vs/beat_energy.json';
import voRmsJson from '../../public/audio/nike_phonk_vs/vo_rms.json';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {YT_SHORTS_SAFE_ZONES} from '../config/channelProfilesV26';
import {
  evalSprintRig,
  GlowingMatchBall3D,
  LightningClashFX3D,
  NikeFootballActor3D,
  NikeNightStadium3D,
  TurfSplashFX3D,
  type StarFaceParams,
} from '../props/NikeFootballPhonkProps3D';

const TIMELINE = timelineJson as {
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  dropFrame: number;
  durations: Record<string, number>;
  frames: {
    ronaldoLineStart: number;
    messiLineStart: number;
    dropFrame: number;
    act2Start: number;
    neymarFlickF: number;
    neymarShotF: number;
    neuerSaveF: number;
    act3Start: number;
    mbappeShotF: number;
    buffonSaveF: number;
    act4Start: number;
    crossLaunchF: number;
    bicycleApexF: number;
    bicycleGoalF: number;
    siuuuStartF: number;
    act5Start: number;
    nutmegF: number;
    tackleDodgeF: number;
    messiStrikeF: number;
    messiGoalF: number;
    act6Start: number;
    act6SwitchF: number;
    act6StandoffF: number;
    act7Start: number;
    clashJumpF: number;
    clashImpactF: number;
    dropBeat2F: number;
    dropBeatCR7F: number;
    dropBeatMessiF: number;
    dropBeatWideF: number;
    finalDropBeats: number[];
  };
};

const F = TIMELINE.frames;
const BEAT_ENERGY = beatEnergyJson as number[];
const RMS_MAP = voRmsJson as Record<string, number[]>;

function evalFinalDropBeat(frame: number): {
  active: boolean;
  beatIndex: number;
  localF: number;
  hitPulse: number;
  ringProgress: number;
} {
  const beats = F.finalDropBeats;
  if (!beats || beats.length === 0 || frame < beats[0]) {
    return {active: false, beatIndex: -1, localF: 0, hitPulse: 0, ringProgress: 1};
  }
  let idx = 0;
  for (let i = 0; i < beats.length; i++) {
    if (frame >= beats[i]) idx = i;
  }
  const localF = frame - beats[idx];
  const hitPulse = localF < 18 ? Math.pow(1 - localF / 18, 1.85) : 0;
  const ringProgress = localF < 36 ? (localF + 1) / 36 : 1;
  return {active: true, beatIndex: idx, localF, hitPulse, ringProgress};
}

export const NIKE_PHONK_SHOWDOWN_FPS = 60;
export const NIKE_PHONK_SHOWDOWN_DURATION = TIMELINE.totalFrames;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function clamp01(v: number): number {
  return clamp(v, 0, 1);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function smoothstep(e0: number, e1: number, x: number): number {
  const k = clamp01((x - e0) / Math.max(1e-5, e1 - e0));
  return k * k * (3 - 2 * k);
}

function evalBlink(t: number, seed: number): number {
  const cyc = (t + seed) % 3.5;
  if (cyc < 0.06) return cyc / 0.06;
  if (cyc < 0.13) return 1 - (cyc - 0.06) / 0.07;
  return 0;
}

function sampleRms(clip: string, localFrame: number): number {
  const arr = RMS_MAP[clip];
  if (!arr || localFrame < 0 || localFrame >= arr.length) return 0;
  return arr[localFrame] ?? 0;
}

function makeStarFace(overrides: Partial<StarFaceParams> = {}): StarFaceParams {
  return {
    smile: 0,
    squint: 0.15,
    eyeWide: 0,
    browL: 0,
    browR: 0,
    browFurrow: 0.35,
    eyeX: 0,
    eyeY: 0,
    blink: 0,
    mouthOpen: 0,
    glowEyesColor: '#38bdf8',
    glowEyesStrength: 0,
    ...overrides,
  };
}

/* -------------------------------------------------------------------------- */
/*  CAMERA RIG (Synced in both useLayoutEffect + useFrame for 100% still sync)*/
/* -------------------------------------------------------------------------- */

const CameraRig: React.FC<{
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov?: number;
}> = ({pos, lookAt, fov = 44}) => {
  const {camera} = useThree();
  const targetVec = useMemo(() => new THREE.Vector3(), []);

  const syncCam = () => {
    camera.position.set(pos[0], pos[1], pos[2]);
    targetVec.set(lookAt[0], lookAt[1], lookAt[2]);
    camera.lookAt(targetVec);
    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  };

  useLayoutEffect(syncCam, [camera, targetVec, pos[0], pos[1], pos[2], lookAt[0], lookAt[1], lookAt[2], fov]);
  useFrame(syncCam);
  return null;
};

/* -------------------------------------------------------------------------- */
/*  REUSABLE DIVING GOALKEEPER HELPER (NEUER & BUFFON FULL-STRETCH SAVES!)    */
/* -------------------------------------------------------------------------- */

const DivingGoalkeeper3D: React.FC<{
  star: 'neuer' | 'buffon';
  diveDir: -1 | 1; // -1 = dives toward -X (goal left), +1 = dives toward +X (goal right)
  diveProgress: number; // 0 = poised ready on line, 1 = full outstretched horizontal dive!
  peakY: number; // pelvis height at dive apex (e.g. 1.50 top corner, 0.96 low laser)
  reachX: number; // horizontal pelvis travel staying strictly inside +-3.20m goalposts!
  time: number;
  shocked?: boolean;
}> = ({star, diveDir, diveProgress, peakY, reachX, time, shocked = false}) => {
  const d = clamp01(diveProgress);
  const arc = Math.sin(d * Math.PI);
  const rollFrac = smoothstep(0, 0.72, d);
  const rollZ = -diveDir * 1.36 * rollFrac;
  const piv = 1.12;
  const baseY = lerp(piv + 0.015, 0.76, d);
  const worldPivY = Math.max(
    piv * Math.cos(Math.abs(rollZ)) + 0.18 * d,
    baseY + arc * (peakY - baseY),
  );
  const posX = diveDir * reachX * smoothstep(0, 0.78, d);

  return (
    <group position={[posX, worldPivY, -11.05]} rotation={[0, 0, rollZ]}>
      <NikeFootballActor3D
        star={star}
        position={[0, -piv, 0]}
        torsoPitch={lerp(0.18, 0.04, d)}
        lHipPitch={lerp(-0.18, 0.12, d)}
        lKneePitch={lerp(0.38, 0.25, d)}
        rHipPitch={lerp(-0.18, -0.15, d)}
        rKneePitch={lerp(0.38, 0.18, d)}
        // Both gloved hands converge together overhead for a true 2-hand fingertip parry!
        lArmPitch={lerp(-0.95, -2.95, smoothstep(0, 0.55, d))}
        lArmRoll={lerp(0.35, -0.32, d)}
        lElbowPitch={lerp(-0.75, -0.06, d)}
        rArmPitch={lerp(-0.95, -2.95, smoothstep(0, 0.55, d))}
        rArmRoll={lerp(-0.35, 0.32, d)}
        rElbowPitch={lerp(-0.75, -0.06, d)}
        auraStrength={d > 0.15 ? 0 : 0.65}
        time={time}
        face={makeStarFace({
          browFurrow: 0.95,
          eyeWide: shocked ? 0.92 : d > 0.1 ? 0.45 : 0.15,
          mouthOpen: d > 0.1 ? 0.65 : 0.1,
          glowEyesColor: star === 'neuer' ? '#84cc16' : '#60a5fa',
          glowEyesStrength: d > 0.1 && !shocked ? 0.85 : 0,
        })}
      />
    </group>
  );
};

/* -------------------------------------------------------------------------- */
/*  MAIN 3D 7-ACT COLLISION-FREE NIKE STADIUM SHOWDOWN                        */
/* -------------------------------------------------------------------------- */

const NikeShowdownStage3D: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const t = frame / fps;
  const bassRaw = BEAT_ENERGY[clamp(frame, 0, BEAT_ENERGY.length - 1)] ?? 0;
  const finalDrop = evalFinalDropBeat(frame);
  const dropBeatPulse = finalDrop.hitPulse;
  const bassPulse = finalDrop.active
    ? Math.max(Math.pow(clamp01(bassRaw), 1.35), dropBeatPulse)
    : frame >= F.dropFrame
      ? Math.pow(clamp01(bassRaw), 1.6)
      : bassRaw * 0.25;

  // --- 7 Distinct High-Octane Act Boundaries ---
  const isAct1Intro = frame < F.act2Start; // 0..167 (2.80s Nike Cold Open!)
  const isAct2Neuer = frame >= F.act2Start && frame < F.act3Start; // 168..509 (Neymar Sprint + Flick + Neuer Save!)
  const isAct3Buffon = frame >= F.act3Start && frame < F.act4Start; // 510..829 (Mbappe Sprint + Shot + Buffon Save!)
  const isAct4CR7 = frame >= F.act4Start && frame < F.act5Start; // 830..1229 (Ronaldo Bicycle Kick vs Buffon + SIUUU!)
  const isAct5Messi = frame >= F.act5Start && frame < F.act6Start; // 1230..1689 (Messi 1v2 Outside Nutmeg + Banana vs Neuer!)
  const isAct6Sprint = frame >= F.act6Start && frame < F.act7Start; // 1690..2149 (Counter Sprints + 6-Legend Breakdown Standoff!)
  const isAct7Clash = frame >= F.act7Start; // 2150..2723 (Synchronized Launch -> NUCLEAR 63.60s 9-Beat Phonk Drop Clash!)

  // --- Real Lip-Sync RMS ---
  const ronTalkRms = sampleRms('real_ronaldo_toogood', frame - F.ronaldoLineStart);
  const mesTalkRms = sampleRms('real_messi_enjoy', frame - F.messiLineStart);
  const siuuuRms = sampleRms('real_ronaldo_siuuu', frame - F.siuuuStartF);

  // Moody breakdown floodlight dim -> rising charge -> NUCLEAR DROP OVERDRIVE!
  const floodlightPower = (() => {
    if (frame < 10) return 0.28;
    if (frame < 28) return 0.62;
    if (frame < 48) return 0.86;
    if (frame >= F.act6StandoffF && frame < F.clashJumpF) {
      return lerp(1.0, 0.54, smoothstep(F.act6StandoffF, F.act7Start + 70, frame));
    }
    if (frame >= F.clashJumpF && frame < F.clashImpactF) {
      return lerp(0.54, 0.92, smoothstep(F.clashJumpF, F.clashImpactF - 4, frame));
    }
    if (frame >= F.clashImpactF) {
      return 1.18 + dropBeatPulse * 0.42;
    }
    return 1.0;
  })();

  // Dynamic Stadium LED Board Text
  let ledText = 'NIKE FOOTBALL  •  WINNER STAYS  •  LEGENDS';
  let ledAccent = '#facc15';
  if (isAct2Neuer && frame >= F.neuerSaveF) {
    ledText = 'MANUEL NEUER  •  WHAT A SAVE!!  •  WALL #1';
    ledAccent = '#84cc16';
  } else if (isAct3Buffon && frame >= F.buffonSaveF) {
    ledText = 'GIANLUIGI BUFFON  •  SUPERMAN PARRY!!  •  #1';
    ledAccent = '#3b82f6';
  } else if (isAct4CR7 && frame >= F.bicycleGoalF) {
    ledText = 'CR7  •  SIUUUUU!!  •  1 - 0  •  GOOOOOL!!';
    ledAccent = '#ef4444';
  } else if (isAct5Messi && frame >= F.messiGoalF) {
    ledText = 'LIONEL MESSI  •  G.O.A.T  •  1 - 1  •  MAGIC!';
    ledAccent = '#38bdf8';
  } else if (frame >= F.act6StandoffF && frame < F.clashImpactF) {
    ledText = '1 - 1  •  NEXT GOAL WINS  •  FINAL SHOT!';
    ledAccent = '#facc15';
  } else if (isAct7Clash && frame >= F.clashImpactF) {
    ledText =
      frame >= F.dropBeatCR7F && frame < F.dropBeatMessiF
        ? 'CRISTIANO RONALDO  •  #7  •  UNSTOPPABLE!'
        : frame >= F.dropBeatMessiF && frame < F.dropBeatWideF
          ? 'LIONEL MESSI  •  #10  •  PURE MAGIC!'
          : 'WHO WINS?  •  MESSI vs RONALDO  •  FINAL SHOT!';
    ledAccent =
      frame >= F.dropBeatCR7F && frame < F.dropBeatMessiF
        ? '#ef4444'
        : frame >= F.dropBeatMessiF && frame < F.dropBeatWideF
          ? '#38bdf8'
          : '#facc15';
  }

  // Goal Net Ripple Decay
  const netRipple = Math.max(
    isAct4CR7 && frame >= F.bicycleGoalF ? Math.max(0, 1 - (frame - F.bicycleGoalF) / 58) : 0,
    isAct5Messi && frame >= F.messiGoalF ? Math.max(0, 1 - (frame - F.messiGoalF) / 58) : 0,
  );

  // Impact Camera Shakes (Including EVERY SINGLE ONE of the 9 Nuclear Drop Kicks!)
  const camShake =
    (frame >= F.dropFrame && frame < F.dropFrame + 16 ? Math.sin(t * 85) * 0.12 * (1 - (frame - F.dropFrame) / 16) : 0) +
    (frame >= F.neuerSaveF && frame < F.neuerSaveF + 16 ? Math.sin(t * 84) * 0.13 * (1 - (frame - F.neuerSaveF) / 16) : 0) +
    (frame >= F.buffonSaveF && frame < F.buffonSaveF + 16 ? Math.sin(t * 84) * 0.13 * (1 - (frame - F.buffonSaveF) / 16) : 0) +
    (frame >= F.bicycleApexF && frame < F.bicycleApexF + 18 ? Math.sin(t * 90) * 0.14 * (1 - (frame - F.bicycleApexF) / 18) : 0) +
    (frame >= F.messiStrikeF && frame < F.messiStrikeF + 16 ? Math.sin(t * 88) * 0.13 * (1 - (frame - F.messiStrikeF) / 16) : 0) +
    (finalDrop.active ? Math.sin(t * 98) * (finalDrop.beatIndex === 0 ? 0.24 : 0.14) * dropBeatPulse : 0);

  // --- Collision-Free Actor Positions & Distance-Locked Biomechanical Sprints (ZERO Treadmill!) ---
  // Act 2: Neymar sprints cleanly along RIGHT channel x=+1.15 (1.50m clear of Ronaldo at x=-0.35!)
  const neySprintU = clamp01((frame - F.act2Start) / Math.max(1, F.neymarShotF - 6 - F.act2Start));
  const neySprintP = smoothstep(F.act2Start, F.neymarShotF - 6, frame);
  const neyZ = lerp(3.4, -5.6, neySprintP);
  const neySpeedW = isAct2Neuer ? Math.min(1, 6 * neySprintU * (1 - neySprintU) * 1.45) : 0;
  const neyRig = evalSprintRig(Math.abs(neyZ - 3.4) * 2.35, neySpeedW);
  const neyFlickBoost =
    smoothstep(F.neymarFlickF - 10, F.neymarFlickF + 4, frame) *
    (1 - smoothstep(F.neymarFlickF + 14, F.neymarFlickF + 32, frame));
  const neyShotWind =
    smoothstep(F.neymarShotF - 14, F.neymarShotF - 5, frame) *
    (1 - smoothstep(F.neymarShotF + 16, F.neymarShotF + 34, frame));
  const neyShotKick = smoothstep(F.neymarShotF - 5, F.neymarShotF + 4, frame);
  const neyLookUp = smoothstep(F.neymarFlickF - 4, F.neymarFlickF + 10, frame);
  const neuerSaveDive = smoothstep(F.neymarShotF + 12, F.neuerSaveF + 34, frame);

  // Act 3: Mbappé sprints cleanly down wide LEFT channel x=-2.25 -> -1.05 (distance-locked!)
  const mbaSprintU = clamp01((frame - F.act3Start) / Math.max(1, F.mbappeShotF - 6 - F.act3Start));
  const mbaSprintP = smoothstep(F.act3Start, F.mbappeShotF - 6, frame);
  const mbaX = lerp(-2.25, -1.05, mbaSprintP);
  const mbaZ = lerp(2.6, -5.7, mbaSprintP);
  const mbaSpeedW = isAct3Buffon ? Math.min(1, 6 * mbaSprintU * (1 - mbaSprintU) * 1.45) : 0;
  const mbaRig = evalSprintRig(Math.hypot(mbaX + 2.25, mbaZ - 2.6) * 2.35, mbaSpeedW, 1.08);
  const mbaShotWind =
    smoothstep(F.mbappeShotF - 14, F.mbappeShotF - 5, frame) *
    (1 - smoothstep(F.mbappeShotF + 16, F.mbappeShotF + 34, frame));
  const mbaShotKick = smoothstep(F.mbappeShotF - 5, F.mbappeShotF + 4, frame);
  const buffonSaveDive = smoothstep(F.mbappeShotF + 12, F.buffonSaveF + 34, frame);

  // Act 4: Ronaldo Sky-High Bicycle Kick past Buffon + SIUUU (pose switches invisibly on cut f=1052!)
  const bikeJumpP = clamp01((frame - (F.bicycleApexF - 46)) / 92);
  const flipBlend = isAct4CR7 && frame < F.siuuuStartF - 14 ? Math.sin(bikeJumpP * Math.PI) : 0;
  const bikeArcY = flipBlend * 0.46;
  const bikeFlip = flipBlend * -2.15;
  const bikeStrikeLeg =
    smoothstep(F.bicycleApexF - 18, F.bicycleApexF, frame) *
    (1 - smoothstep(F.bicycleApexF + 14, F.bicycleApexF + 34, frame));
  const buffonGoalDive = smoothstep(F.bicycleApexF + 6, F.bicycleGoalF + 28, frame);
  const siuuuLeapP = clamp01((frame - (F.siuuuStartF - 14)) / 32);
  const siuuuY = isAct4CR7 && frame >= F.siuuuStartF - 14 ? Math.sin(siuuuLeapP * Math.PI) * 0.82 : 0;
  const siuuuLandBlend = isAct4CR7 ? smoothstep(F.siuuuStartF + 10, F.siuuuStartF + 20, frame) : 0;
  const mbaCrossKick =
    smoothstep(F.crossLaunchF - 8, F.crossLaunchF + 4, frame) *
    (1 - smoothstep(F.crossLaunchF + 16, F.crossLaunchF + 30, frame));

  // Act 5: Messi ZERO-COLLISION Outside-Curve Nutmeg (>=1.15m around Mbappé) + 1.24m Hop RIGHT OVER Ronaldo Slide at z=-3.32!
  const messiRunP = clamp01((frame - F.act5Start) / Math.max(1, F.messiStrikeF - F.act5Start));
  const messiZ = lerp(1.9, -5.65, messiRunP);
  const nutmegCurve = Math.sin(clamp01((frame - (F.nutmegF - 52)) / 116) * Math.PI) * 1.42;
  const messiX = lerp(0.15, 0.92, messiRunP) + nutmegCurve * 0.92;
  const messiHopY = Math.sin(clamp01((frame - (F.tackleDodgeF - 14)) / 34) * Math.PI) * 1.26;
  const messiSpeedW =
    isAct5Messi && frame < F.messiStrikeF - 10
      ? smoothstep(F.act5Start, F.act5Start + 12, frame) * (1 - smoothstep(F.messiStrikeF - 20, F.messiStrikeF - 10, frame)) * (1 - clamp01(messiHopY * 0.8))
      : 0;
  const messiRig = evalSprintRig(Math.abs(messiZ - 1.9) * 2.3, messiSpeedW);
  const messiStrikeBlend = smoothstep(F.messiStrikeF - 18, F.messiStrikeF - 8, frame);
  const messiWindP = smoothstep(F.messiStrikeF - 14, F.messiStrikeF - 4, frame);
  const messiFollowP = smoothstep(F.messiStrikeF - 4, F.messiStrikeF + 12, frame);
  const messiLeftLeg = lerp(
    messiRig.lHipPitch,
    lerp(lerp(0, 0.88, messiWindP), -1.38, messiFollowP),
    messiStrikeBlend,
  );
  const slideIn = smoothstep(F.tackleDodgeF - 26, F.tackleDodgeF - 10, frame);
  const ronSlideP = smoothstep(F.tackleDodgeF - 24, F.tackleDodgeF + 26, frame);
  const neuerGoalDive = smoothstep(F.messiStrikeF + 12, F.messiGoalF + 30, frame);

  // Act 6: High-Tempo Counter Sprint Montage + 6-Legend Breakdown Tension Standoff!
  const a6p1 = clamp01((frame - F.act6Start) / Math.max(1, F.act6SwitchF - F.act6Start));
  const a6p2 = clamp01((frame - F.act6SwitchF) / Math.max(1, F.act6StandoffF - F.act6SwitchF));
  const a6z1 = lerp(5.2, -6.2, a6p1);
  const a6z2 = lerp(5.2, -6.2, a6p2);
  const a6MessiRig = evalSprintRig(Math.abs(a6z1 - 5.2) * 2.3, isAct6Sprint && frame < F.act6SwitchF ? 1 : 0, 1.05);
  const a6NeyRig = evalSprintRig(Math.abs(a6z1 - 5.2) * 2.3 + 1.4, isAct6Sprint && frame < F.act6SwitchF ? 1 : 0, 1.0);
  const a6RonRig = evalSprintRig(Math.abs(a6z2 - 5.2) * 2.3, isAct6Sprint && frame >= F.act6SwitchF && frame < F.act6StandoffF ? 1 : 0, 1.06);
  const a6MbaRig = evalSprintRig(Math.abs(a6z2 - 5.2) * 2.3 + 1.4, isAct6Sprint && frame >= F.act6SwitchF && frame < F.act6StandoffF ? 1 : 0, 1.08);

  // Act 7: Synchronized Launch on 62.38s Swell -> NUCLEAR 63.60s 9-Beat Phonk Drop Clash!
  const clashApproachP = smoothstep(F.act7Start + 18, F.clashImpactF, frame);
  const clashJumpP = smoothstep(F.clashJumpF, F.clashImpactF, frame);
  const clashRunW = isAct7Clash ? (1 - clashJumpP) * smoothstep(F.act7Start + 16, F.act7Start + 36, frame) : 0;
  const clashDist = lerp(0, 3.34, clashApproachP);
  const clashRonSprint = evalSprintRig(clashDist * 2.4, clashRunW);
  const clashMesSprint = evalSprintRig(clashDist * 2.4 + 1.5, clashRunW);
  const clashSlowDrift =
    frame >= F.clashImpactF
      ? clamp((frame - F.clashImpactF) * 0.00045, 0, 0.14) + dropBeatPulse * 0.08
      : 0;
  const clashBurstP = (frame - F.clashImpactF + 1) / 72;

  // --- Mathematically Continuous 7-Act Ball Trajectory & Plasma Trails ---
  const evalBallAt = (f: number): {pos: [number, number, number]; color: string; glow: number} => {
    if (f < F.act2Start) {
      if (f >= F.dropFrame - 16) return {pos: [0, 0.21, 1.55], color: '#facc15', glow: 0.95};
      const bounce = Math.abs(Math.sin((f / 60) * 6.5)) * 0.44;
      return {pos: [0.13, 0.32 + bounce, 2.02], color: '#38bdf8', glow: 0.78};
    }
    if (f < F.act3Start) {
      // Act 2: Neymar dribble -> Rainbow flick arc -> Dipping curler -> Manuel Neuer fingertip parry!
      if (f < F.neymarFlickF) {
        const p = smoothstep(F.act2Start, F.neymarFlickF, f);
        return {pos: [1.12, 0.22, lerp(3.0, -0.5, p)], color: '#facc15', glow: 0.85};
      }
      if (f < F.neymarShotF) {
        const p = clamp01((f - F.neymarFlickF) / (F.neymarShotF - F.neymarFlickF));
        const arcY = 0.26 + Math.sin(p * Math.PI) * 3.1;
        return {pos: [lerp(1.12, 1.15, p) - Math.sin(p * Math.PI) * 0.65, arcY, lerp(-0.5, -5.8, p)], color: '#facc15', glow: 1.0};
      }
      if (f < F.neuerSaveF) {
        const p = clamp01((f - F.neymarShotF) / (F.neuerSaveF - F.neymarShotF));
        return {
          pos: [lerp(1.15, 2.25, p), lerp(0.35, 1.98, p) + Math.sin(p * Math.PI) * 0.55, lerp(-5.8, -10.85, p)],
          color: '#facc15',
          glow: 1.0,
        };
      }
      // Deflected wide off Neuer's orange glove!
      const p = clamp01((f - F.neuerSaveF) / (F.act3Start - F.neuerSaveF));
      return {pos: [lerp(2.25, 4.9, p), lerp(1.98, 3.2, p), lerp(-10.85, -10.2, p)], color: '#84cc16', glow: 0.95};
    }
    if (f < F.act4Start) {
      // Act 3: Mbappé blue turbo sprint -> Low laser shot -> Gianluigi Buffon reflex parry!
      if (f < F.mbappeShotF) {
        const p = smoothstep(F.act3Start, F.mbappeShotF, f);
        return {pos: [lerp(-2.25, -1.05, p), 0.22, lerp(2.0, -5.9, p)], color: '#3b82f6', glow: 0.95};
      }
      if (f < F.buffonSaveF) {
        const p = clamp01((f - F.mbappeShotF) / (F.buffonSaveF - F.mbappeShotF));
        return {pos: [lerp(-1.05, -2.05, p), lerp(0.32, 0.95, p), lerp(-5.9, -10.85, p)], color: '#3b82f6', glow: 1.0};
      }
      // Parried wide left off Buffon's gold glove!
      const p = clamp01((f - F.buffonSaveF) / (F.act4Start - F.buffonSaveF));
      return {pos: [lerp(-2.05, -4.6, p), lerp(0.95, 2.35, p), lerp(-10.85, -8.5, p)], color: '#60a5fa', glow: 0.95};
    }
    if (f < F.act5Start) {
      // Act 4: Mbappé Cross -> Ronaldo Sky-High Bicycle Kick Apex -> Crimson Rocket Past Buffon!
      if (f < F.bicycleApexF) {
        const p = clamp01((f - F.crossLaunchF) / Math.max(1, F.bicycleApexF - F.crossLaunchF));
        return {
          pos: [lerp(-2.6, 0.12, p), lerp(0.35, 2.55, p) + Math.sin(p * Math.PI) * 0.85, lerp(-5.8, -6.5, p)],
          color: '#38bdf8',
          glow: 0.88,
        };
      }
      if (f < F.bicycleGoalF) {
        const p = clamp01((f - F.bicycleApexF) / Math.max(1, F.bicycleGoalF - F.bicycleApexF));
        return {pos: [lerp(0.12, 2.32, p), lerp(2.55, 2.2, p), lerp(-6.5, -12.4, p)], color: '#ef4444', glow: 1.0};
      }
      const dropP = clamp01((f - F.bicycleGoalF) / 28);
      return {pos: [2.32, lerp(2.2, 0.22, dropP), -12.4], color: '#ef4444', glow: 0.45};
    }
    if (f < F.act6Start) {
      // Act 5: Ball goes straight through Mbappé's legs (x=-0.15) while Messi curves around outside -> Banana Curl past Neuer!
      if (f < F.nutmegF) {
        const p = clamp01((f - F.act5Start) / Math.max(1, F.nutmegF - F.act5Start));
        return {pos: [-0.15, 0.22, lerp(1.6, -1.8, p)], color: '#38bdf8', glow: 0.9};
      }
      if (f < F.messiStrikeF) {
        const p = clamp01((f - F.nutmegF) / Math.max(1, F.messiStrikeF - F.nutmegF));
        return {pos: [lerp(-0.15, 0.92, p), 0.22, lerp(-1.8, -5.85, p)], color: '#38bdf8', glow: 0.95};
      }
      if (f < F.messiGoalF) {
        const p = clamp01((f - F.messiStrikeF) / Math.max(1, F.messiGoalF - F.messiStrikeF));
        const curlX = lerp(0.92, -2.35, p) + Math.sin(p * Math.PI) * 2.05;
        const arcY = lerp(0.32, 2.28, p) + Math.sin(p * Math.PI) * 0.65;
        return {pos: [curlX, arcY, lerp(-5.85, -12.4, p)], color: '#38bdf8', glow: 1.0};
      }
      const dropP = clamp01((f - F.messiGoalF) / 28);
      return {pos: [-2.35, lerp(2.28, 0.22, dropP), -12.4], color: '#38bdf8', glow: 0.45};
    }
    if (f < F.act7Start) {
      // Act 6: High-speed counter-attack dribbling balls + center standoff ball!
      if (f < F.act6SwitchF) {
        const p = clamp01((f - F.act6Start) / Math.max(1, F.act6SwitchF - F.act6Start));
        return {pos: [-0.35, 0.22, lerp(4.8, -6.5, p)], color: '#38bdf8', glow: 0.95};
      }
      if (f < F.act6StandoffF) {
        const p = clamp01((f - F.act6SwitchF) / Math.max(1, F.act6StandoffF - F.act6SwitchF));
        return {pos: [0.25, 0.22, lerp(4.8, -6.5, p)], color: '#ef4444', glow: 0.95};
      }
      return {pos: [0, 0.21, -2.5], color: '#facc15', glow: 0.85};
    }
    // Act 7: High center lob -> suspended & violently vibrating on EVERY nuclear drop beat!
    if (f < F.clashImpactF) {
      const p = clamp01((f - F.act7Start) / Math.max(1, F.clashImpactF - F.act7Start));
      return {pos: [0, lerp(0.32, 2.18, p) + Math.sin(p * Math.PI) * 0.78, -2.5], color: '#facc15', glow: 1.0};
    }
    const vib = (0.018 + evalFinalDropBeat(f).hitPulse * 0.048);
    return {
      pos: [Math.sin(f * 2.1) * vib, 2.18 + Math.cos(f * 2.7) * vib, -2.5],
      color: '#facc15',
      glow: 1.0 + evalFinalDropBeat(f).hitPulse * 0.45,
    };
  };

  const ballNow = evalBallAt(frame);
  const trailPts: Array<[number, number, number]> = [];
  if (frame >= F.dropFrame && !(isAct7Clash && frame >= F.clashImpactF)) {
    for (let k = 6; k >= 1; k--) {
      trailPts.push(evalBallAt(Math.max(0, frame - k * 2)).pos);
    }
  }

  // --- Silky-Smooth 100% Unobstructed Camera Choreography Across All 7 Acts ---
  let camPos: [number, number, number] = [0, 1.85, 6.0];
  let camLook: [number, number, number] = [0, 1.6, 0];
  let camFov = 45;

  if (isAct1Intro) {
    if (frame < F.messiLineStart - 4) {
      const p = smoothstep(0, F.messiLineStart - 4, frame);
      camPos = [lerp(0.24, -0.08, p), 1.68, lerp(6.0, 5.35, p)];
      camLook = [0, 1.72, 1.6];
      camFov = 43;
    } else if (frame < F.dropFrame - 16) {
      const p = smoothstep(F.messiLineStart - 4, F.dropFrame - 16, frame);
      camPos = [lerp(-0.22, 0.12, p), 1.55, lerp(6.6, 6.05, p)];
      camLook = [0, 1.38, 1.6];
      camFov = 45;
    } else {
      // Wide 6-Legend Staggered Lineup (ALL 6 faces 100% unobstructed inside 9:16!)
      camPos = [0, 2.15, 11.8];
      camLook = [0, 1.55, 0.4];
      camFov = 47;
    }
  } else if (isAct2Neuer) {
    if (frame < F.neymarShotF - 8) {
      // Clean wide open right-side tracking camera keeping Neymar 100% inside 9:16!
      const p = smoothstep(F.act2Start, F.neymarShotF - 8, frame);
      camPos = [lerp(4.1, 4.3, p) + camShake, 2.05, lerp(5.2, -1.6, p)];
      camLook = [lerp(0.95, 1.1, p), 1.65, lerp(1.0, -4.8, p)];
      camFov = 47 - bassPulse * 1.6;
    } else {
      // Verified diagonal cross-box angle: Neuer's FULL dive + gloves + ball strictly in NDC [-0.86..+0.74]!
      const p = smoothstep(F.neymarShotF - 8, F.act3Start, frame);
      camPos = [lerp(-1.4, -1.6, p) + camShake, 1.85, lerp(-5.0, -5.2, p)];
      camLook = [1.45, 1.55, -11.05];
      camFov = 47 - bassPulse * 1.8;
    }
  } else if (isAct3Buffon) {
    if (frame < F.mbappeShotF - 8) {
      const p = smoothstep(F.act3Start, F.mbappeShotF - 8, frame);
      camPos = [lerp(-4.6, -4.4, p), 1.98, lerp(4.2, -2.2, p)];
      camLook = [mbaX, 1.45, mbaZ];
      camFov = 47 - bassPulse * 1.8;
    } else {
      // Verified diagonal cross-box angle: Buffon's FULL dive + gloves + ball strictly in NDC [-0.79..+0.80]!
      const p = smoothstep(F.mbappeShotF - 8, F.act4Start, frame);
      camPos = [lerp(1.4, 1.6, p) + camShake, 1.75, lerp(-5.0, -5.2, p)];
      camLook = [-1.35, 1.25, -11.05];
      camFov = 47 - bassPulse * 1.8;
    }
  } else if (isAct4CR7) {
    if (frame < F.bicycleApexF + 22) {
      const p = smoothstep(F.act4Start, F.bicycleApexF + 14, frame);
      camPos = [lerp(3.6, 3.2, p) + camShake, lerp(1.85, 1.75, p), lerp(-1.4, -2.1, p)];
      camLook = [lerp(-0.2, 0.1, p), lerp(1.65, 1.95, p), -6.5];
      camFov = 47 - bassPulse * 1.6;
    } else if (frame < F.siuuuStartF - 14) {
      // Verified clean cross-box goal angle: Buffon + rocket ball inside NDC [-0.82..+0.89], Ronaldo clear!
      const p = smoothstep(F.bicycleApexF + 22, F.siuuuStartF - 14, frame);
      camPos = [lerp(-1.2, -1.4, p), 1.9, lerp(-5.4, -5.6, p)];
      camLook = [1.35, 1.65, -11.2];
      camFov = 47 - bassPulse * 1.8;
    } else {
      const p = smoothstep(F.siuuuStartF - 14, F.act5Start, frame);
      camPos = [lerp(-0.35, 0.25, p), 1.68, lerp(-0.5, -1.25, p)];
      camLook = [0, 1.58, -6.2];
      camFov = 45 - bassPulse * 1.8;
    }
  } else if (isAct5Messi) {
    if (frame < F.messiStrikeF - 14) {
      const p = smoothstep(F.act5Start, F.messiStrikeF - 14, frame);
      camPos = [lerp(-2.6, -2.3, p), 1.95, messiZ - 4.4];
      camLook = [lerp(0.25, 0.75, p), 1.42, messiZ];
      camFov = 47 - bassPulse * 1.8;
    } else if (frame < F.messiGoalF + 24) {
      const p = smoothstep(F.messiStrikeF - 14, F.messiGoalF + 24, frame);
      camPos = [lerp(2.3, 0.65, p) + camShake, 1.95, lerp(-0.4, -3.6, p)];
      camLook = [lerp(0.4, -1.25, p), 1.55, lerp(-6.5, -11.2, p)];
      camFov = 48 - bassPulse * 2.0;
    } else {
      const p = smoothstep(F.messiGoalF + 24, F.act6Start, frame);
      camPos = [lerp(1.05, 0.35, p), 1.68, lerp(-2.35, -2.95, p)];
      camLook = [0.65, 1.65, -6.0];
      camFov = 45 - bassPulse * 1.6;
    }
  } else if (isAct6Sprint) {
    if (frame < F.act6SwitchF) {
      camPos = [-2.5, 1.72, a6z1 - 4.2];
      camLook = [0.35, 1.38, a6z1];
      camFov = 46 - bassPulse * 2.2;
    } else if (frame < F.act6StandoffF) {
      camPos = [2.5, 1.72, a6z2 - 4.2];
      camLook = [-0.4, 1.38, a6z2];
      camFov = 46 - bassPulse * 2.2;
    } else {
      // 6-Legend Moody Breakdown Standoff push-in before the storm!
      const p = smoothstep(F.act6StandoffF, F.act7Start, frame);
      camPos = [lerp(-0.45, 0.45, p), lerp(2.05, 1.75, p), lerp(8.8, 7.1, p)];
      camLook = [0, 1.48, -2.8];
      camFov = lerp(47, 42, p);
    }
  } else {
    // Act 7: Synchronized Build-Up -> NUCLEAR 9-BEAT PHONK DROP CLASH & HERO BEAT-CUTS!
    if (frame < F.clashJumpF) {
      // Sprint buildup under dark rain as ball rises!
      const p = smoothstep(F.act7Start, F.clashJumpF, frame);
      camPos = [0, lerp(1.92, 2.1, p), lerp(8.9, 8.2, p)];
      camLook = [0, lerp(1.55, 1.98, p), -2.5];
      camFov = lerp(48, 45.5, p);
    } else if (frame < F.clashImpactF) {
      // 62.38s Bass Swell Launch! Aggressive push-in right into the pre-drop fill!
      const p = smoothstep(F.clashJumpF, F.clashImpactF, frame);
      camPos = [0, lerp(2.1, 2.18, p), lerp(8.2, 6.95, p)];
      camLook = [0, lerp(1.98, 2.18, p), -2.5];
      camFov = lerp(45.5, 40.5, p) - bassPulse * 1.4;
    } else if (frame < F.dropBeatCR7F) {
      // NUCLEAR BEATS #1-#2 (f=2403..2474): Full Wide Double-Volley Impact Explosion (rad=11.4 keeps BOTH heads 100% clear even on peak beat zoom!)
      const orb = (frame - F.clashImpactF) / 72;
      const ang = lerp(-0.14, 0.08, orb);
      const rad = 11.4;
      camPos = [Math.sin(ang) * rad + camShake, 2.24 + camShake * 0.42, -2.5 + Math.cos(ang) * rad];
      camLook = [0, 2.22, -2.5];
      camFov = 48.0 - dropBeatPulse * 5.2;
    } else if (frame < F.dropBeatMessiF) {
      // NUCLEAR BEAT #3 (f=2475..2510): SNAP BEAT-CUT HERO 3/4 FRONT CLOSE-UP ON RONALDO (FULL HEAD + BLAZING RED EYES + BOOT ON BALL!)
      const p = (frame - F.dropBeatCR7F) / 36;
      camPos = [lerp(0.28, -0.05, p) + camShake * 0.35, 2.42 + camShake * 0.2, lerp(3.35, 2.95, p)];
      camLook = [-1.18, 2.38, -2.58];
      camFov = 44.5 - dropBeatPulse * 4.2;
    } else if (frame < F.dropBeatWideF) {
      // NUCLEAR BEAT #4 (f=2511..2546): SNAP BEAT-CUT HERO 3/4 FRONT CLOSE-UP ON MESSI (FULL HEAD + BLAZING CYAN EYES + BOOT ON BALL!)
      const p = (frame - F.dropBeatMessiF) / 36;
      camPos = [lerp(-0.28, 0.05, p) + camShake * 0.35, 2.42 + camShake * 0.2, lerp(3.35, 2.95, p)];
      camLook = [1.18, 2.38, -2.58];
      camFov = 44.5 - dropBeatPulse * 4.2;
    } else {
      // NUCLEAR BEATS #5-#9 (f=2547..2723): EPIC WIDE BULLET-TIME CLIMAX ORBIT (rad=11.4 keeps BOTH heads 100% clear on peak beat zoom!)
      const orb = (frame - F.dropBeatWideF) / Math.max(1, TIMELINE.totalFrames - F.dropBeatWideF);
      const ang = lerp(-0.18, 0.2, orb);
      const rad = 11.4;
      camPos = [Math.sin(ang) * rad + camShake, 2.24 + camShake * 0.38, -2.5 + Math.cos(ang) * rad];
      camLook = [0, 2.22, -2.5];
      camFov = 48.0 - dropBeatPulse * 5.2;
    }
  }

  const messiTap = Math.pow(1 - Math.abs(Math.sin(t * 6.5)), 2.5);

  return (
    <>
      <CameraRig pos={camPos} lookAt={camLook} fov={camFov} />

      {/* Dramatic Floodlit Night Rain Stadium Lights (Permanent — Zero Recompile!) */}
      <ambientLight intensity={0.48 * floodlightPower + 0.14} color="#dbeafe" />
      <directionalLight
        position={[8, 16, 10]}
        intensity={(1.48 + bassPulse * 0.35) * floodlightPower}
        color="#fffbeb"
        castShadow
      />
      <directionalLight position={[-9, 13, 6]} intensity={0.72 * floodlightPower} color="#bae6fd" />
      <pointLight
        position={[-2.2, 3.2, -3.5]}
        intensity={isAct4CR7 || isAct7Clash ? 2.4 + bassPulse * 1.4 : 0.65}
        distance={15}
        color="#ef4444"
      />
      <pointLight
        position={[2.2, 3.2, -3.5]}
        intensity={isAct5Messi || isAct7Clash ? 2.4 + bassPulse * 1.4 : 0.65}
        distance={15}
        color="#38bdf8"
      />

      {/* FLOODLIT RAIN-MISTED NIKE NIGHT STADIUM (V2) */}
      <NikeNightStadium3D
        ledText={ledText}
        ledAccent={ledAccent}
        floodlightPower={floodlightPower}
        bassPulse={bassPulse}
        netRipple={netRipple}
        time={t}
      />

      {/* GLOWING CHAMPIONSHIP FOOTBALL & CURVED PLASMA COMET TRAIL */}
      {!(isAct1Intro && frame < F.messiLineStart - 4) && (
        <GlowingMatchBall3D
          position={ballNow.pos}
          trailPoints={trailPts}
          trailColor={ballNow.color}
          spinTime={t}
          glowIntensity={ballNow.glow}
        />
      )}

      {/* ================================================================== */}
      {/* ACT 1: CAN-ALICI 2.8s NIKE COLD OPEN                               */}
      {/* ================================================================== */}
      {isAct1Intro && frame < F.messiLineStart - 4 && (
        <group>
          <NikeFootballActor3D
            star="ronaldo"
            position={[0, 0.015, 1.6]}
            rotation={[0, 0.06, 0]}
            torsoPitch={0.05}
            headPitch={0.06}
            lArmPitch={-0.18}
            rArmPitch={-0.18}
            auraStrength={0.55 + bassPulse * 0.4}
            time={t}
            face={makeStarFace({
              smile: 0.25,
              squint: 0.35,
              browFurrow: 0.85,
              blink: evalBlink(t, 0.4),
              mouthOpen: ronTalkRms * 0.88,
              glowEyesColor: '#ef4444',
              glowEyesStrength: smoothstep(52, 84, frame) * 0.88,
            })}
          />
          <GroundedShadow position={[0, 0.02, 1.6]} radius={0.62} opacity={0.48} />
        </group>
      )}

      {isAct1Intro && frame >= F.messiLineStart - 4 && frame < F.dropFrame - 16 && (
        <group>
          <NikeFootballActor3D
            star="messi"
            position={[0, 0.015, 1.6]}
            rotation={[0, -0.05, 0]}
            lHipPitch={-0.35 - messiTap * 0.55}
            lKneePitch={0.28 + messiTap * 0.2}
            lArmPitch={-0.22}
            rArmPitch={-0.22}
            auraStrength={0.55 + bassPulse * 0.4}
            time={t}
            face={makeStarFace({
              smile: 0.32,
              squint: 0.22,
              browFurrow: 0.45,
              blink: evalBlink(t, 1.2),
              mouthOpen: mesTalkRms * 0.88,
              glowEyesColor: '#38bdf8',
              glowEyesStrength: smoothstep(F.messiLineStart + 20, F.dropFrame - 18, frame) * 0.9,
            })}
          />
          <GroundedShadow position={[0, 0.02, 1.6]} radius={0.58} opacity={0.48} />
        </group>
      )}

      {isAct1Intro && frame >= F.dropFrame - 16 && (
        <group>
          {/* 6-Legend Staggered Windows — ALL 6 FACES 100% VISIBLE! */}
          <NikeFootballActor3D
            star="neuer"
            position={[-0.44, 0.015, -1.8]}
            rotation={[0, 0.08, 0]}
            lArmPitch={-0.65}
            rArmPitch={-0.65}
            auraStrength={0.65}
            time={t}
            face={makeStarFace({browFurrow: 0.75})}
          />
          <NikeFootballActor3D
            star="buffon"
            position={[0.44, 0.015, -1.8]}
            rotation={[0, -0.08, 0]}
            lArmPitch={-0.65}
            rArmPitch={-0.65}
            auraStrength={0.65}
            time={t}
            face={makeStarFace({browFurrow: 0.75})}
          />
          <NikeFootballActor3D
            star="mbappe"
            position={[-1.82, 0.015, 0.2]}
            rotation={[0, 0.22, 0]}
            auraStrength={0.75}
            time={t}
            face={makeStarFace({smile: 0.4, browFurrow: 0.6})}
          />
          <NikeFootballActor3D
            star="ronaldo"
            position={[-1.02, 0.015, 1.1]}
            rotation={[0, 0.18, 0]}
            auraStrength={0.95}
            time={t}
            face={makeStarFace({browFurrow: 0.9, glowEyesColor: '#ef4444', glowEyesStrength: 0.95})}
          />
          <NikeFootballActor3D
            star="messi"
            position={[1.02, 0.015, 1.1]}
            rotation={[0, -0.18, 0]}
            auraStrength={0.95}
            time={t}
            face={makeStarFace({smile: 0.25, glowEyesColor: '#38bdf8', glowEyesStrength: 0.95})}
          />
          <NikeFootballActor3D
            star="neymar"
            position={[1.82, 0.015, 0.2]}
            rotation={[0, -0.22, 0]}
            auraStrength={0.75}
            time={t}
            face={makeStarFace({smile: 0.7, browFurrow: 0.3})}
          />
        </group>
      )}

      {/* ================================================================== */}
      {/* ACT 2: NEYMAR SMOOTH SPRINT + RAINBOW FLICK -> NEUER FINGERTIP SAVE*/}
      {/* ================================================================== */}
      {isAct2Neuer && (
        <group>
          {/* NEYMAR sprinting smoothly down x=+1.15 (1.50m clear of Ronaldo at x=-0.35!) */}
          <NikeFootballActor3D
            star="neymar"
            position={[1.15, 0.015 + neyRig.bounceY + neyFlickBoost * 0.34, neyZ]}
            rotation={[0, Math.PI + 0.12 - neyFlickBoost * 0.3, 0]}
            torsoPitch={neyRig.torsoPitch + neyFlickBoost * 0.22 - neyShotKick * 0.18}
            torsoYaw={neyRig.torsoYaw + neyShotKick * 0.45}
            lHipPitch={neyRig.lHipPitch - neyFlickBoost * 0.4}
            lKneePitch={neyRig.lKneePitch + neyFlickBoost * 0.6}
            rHipPitch={lerp(neyRig.rHipPitch + neyFlickBoost * 0.85, lerp(0.72, -1.32, neyShotKick), neyShotWind)}
            rKneePitch={neyRig.rKneePitch + neyFlickBoost * 0.95}
            lArmPitch={neyRig.lArmPitch}
            lElbowPitch={neyRig.lElbowPitch}
            rArmPitch={neyRig.rArmPitch}
            rElbowPitch={neyRig.rElbowPitch}
            auraStrength={0.65 + neyFlickBoost * 0.35}
            time={t}
            face={makeStarFace({smile: 0.82, glowEyesColor: '#facc15', glowEyesStrength: 0.55 + neyFlickBoost * 0.45})}
          />
          <GroundedShadow position={[1.15, 0.02, neyZ]} radius={0.58} opacity={0.42} />

          {/* RONALDO defending cleanly on left channel x=-0.35 (smooth head look-up!) */}
          <NikeFootballActor3D
            star="ronaldo"
            position={[-0.35, 0.015, -1.8]}
            rotation={[0, 0.38, 0]}
            headPitch={lerp(0, -0.55, neyLookUp)}
            torsoPitch={lerp(0.15, -0.1, neyLookUp)}
            lKneePitch={0.35}
            rKneePitch={0.35}
            face={makeStarFace({eyeWide: lerp(0.1, 0.85, neyLookUp), browFurrow: 0.85})}
          />
          <GroundedShadow position={[-0.35, 0.02, -1.8]} radius={0.6} opacity={0.42} />

          {/* MANUEL NEUER (#1) FULL-STRETCH AIRBORNE FINGERTIP SAVE (strictly inside goalposts!) */}
          <DivingGoalkeeper3D
            star="neuer"
            diveDir={1}
            diveProgress={neuerSaveDive}
            peakY={1.5}
            reachX={0.9}
            time={t}
          />
          {frame >= F.neuerSaveF && frame < F.neuerSaveF + 38 && (
            <>
              <LightningClashFX3D
                position={[2.22, 1.96, -10.85]}
                progress={(frame - F.neuerSaveF + 1) / 38}
                colorA="#84cc16"
                colorB="#facc15"
              />
              <TurfSplashFX3D
                position={[2.22, 1.96, -10.85]}
                progress={(frame - F.neuerSaveF + 1) / 34}
                color="#facc15"
              />
            </>
          )}
        </group>
      )}

      {/* ================================================================== */}
      {/* ACT 3: MBAPPÉ TURBO BIOMECHANICAL SPRINT -> BUFFON REFLEX PARRY!   */}
      {/* ================================================================== */}
      {isAct3Buffon && (
        <group>
          {/* MBAPPÉ blazing down open left channel with true high-knee sprint mechanics! */}
          <NikeFootballActor3D
            star="mbappe"
            position={[mbaX, 0.015 + mbaRig.bounceY, mbaZ]}
            rotation={[0, Math.PI - 0.18, 0]}
            torsoPitch={mbaRig.torsoPitch - mbaShotKick * 0.2}
            torsoYaw={mbaRig.torsoYaw + mbaShotKick * 0.45}
            lHipPitch={mbaRig.lHipPitch}
            lKneePitch={mbaRig.lKneePitch}
            rHipPitch={lerp(mbaRig.rHipPitch, lerp(0.76, -1.36, mbaShotKick), mbaShotWind)}
            rKneePitch={mbaRig.rKneePitch}
            lArmPitch={mbaRig.lArmPitch}
            lElbowPitch={mbaRig.lElbowPitch}
            rArmPitch={mbaRig.rArmPitch}
            rElbowPitch={mbaRig.rElbowPitch}
            auraStrength={0.95}
            time={t}
            face={makeStarFace({browFurrow: 0.85, glowEyesColor: '#3b82f6', glowEyesStrength: 0.92})}
          />
          <GroundedShadow position={[mbaX, 0.02, mbaZ]} radius={0.6} opacity={0.44} />

          {/* Turf Spray off Mbappé's Cleats on Shot! */}
          {frame >= F.mbappeShotF && frame < F.mbappeShotF + 28 && (
            <TurfSplashFX3D position={[mbaX, 0.12, mbaZ]} progress={(frame - F.mbappeShotF + 1) / 28} color="#3b82f6" />
          )}

          {/* GIANLUIGI BUFFON (#1) CAT-LIKE LOW REFLEX PARRY SAVE (strictly inside goalposts!) */}
          <DivingGoalkeeper3D
            star="buffon"
            diveDir={-1}
            diveProgress={buffonSaveDive}
            peakY={0.96}
            reachX={0.84}
            time={t}
          />
          {frame >= F.buffonSaveF && frame < F.buffonSaveF + 38 && (
            <>
              <LightningClashFX3D
                position={[-2.02, 0.96, -10.85]}
                progress={(frame - F.buffonSaveF + 1) / 38}
                colorA="#3b82f6"
                colorB="#facc15"
              />
              <TurfSplashFX3D
                position={[-2.02, 0.96, -10.85]}
                progress={(frame - F.buffonSaveF + 1) / 34}
                color="#60a5fa"
              />
            </>
          )}
        </group>
      )}

      {/* ================================================================== */}
      {/* ACT 4: RONALDO SKY-HIGH BICYCLE KICK PAST BUFFON + REAL "SIUUU!!"  */}
      {/* ================================================================== */}
      {isAct4CR7 && (
        <group>
          {/* Mbappé crossing from wide left wing x=-2.85 (smooth blended kick!) */}
          <NikeFootballActor3D
            star="mbappe"
            position={[-2.85, 0.015, -5.8]}
            rotation={[0, 1.45, 0]}
            rHipPitch={lerp(0.12, -1.1, mbaCrossKick)}
            rKneePitch={0.22}
            lArmPitch={-0.65}
            lArmRoll={0.45}
            face={makeStarFace({smile: 0.55, browFurrow: 0.5})}
          />

          {/* GIANLUIGI BUFFON diving full-stretch in goal (strictly inside goalposts!) */}
          <DivingGoalkeeper3D
            star="buffon"
            diveDir={1}
            diveProgress={buffonGoalDive}
            peakY={1.4}
            reachX={0.96}
            time={t}
            shocked={frame >= F.bicycleGoalF}
          />

          {/* CRISTIANO RONALDO: Torso-Centered Overhead Bicycle Kick -> SIUUU switches invisibly on cut! */}
          {frame < F.siuuuStartF - 14 ? (
            <group
              position={[0.12, 0.015 + 1.15 * flipBlend + bikeArcY, -6.5]}
              rotation={[bikeFlip, 0.22, 0]}
            >
              <NikeFootballActor3D
                star="ronaldo"
                position={[0, -1.15 * flipBlend, 0]}
                lHipPitch={0.45 * flipBlend}
                lKneePitch={0.12 + 1.1 * flipBlend}
                rHipPitch={-0.45 * flipBlend - bikeStrikeLeg * 0.52}
                rKneePitch={0.12}
                lArmPitch={-0.7 * flipBlend}
                lArmRoll={0.12 + 0.52 * flipBlend}
                rArmPitch={-0.7 * flipBlend}
                rArmRoll={-0.12 - 0.52 * flipBlend}
                auraStrength={flipBlend > 0.15 ? 0 : 0.9}
                time={t}
                face={makeStarFace({
                  browFurrow: 1.0,
                  mouthOpen: 0.65 * flipBlend,
                  glowEyesColor: '#ef4444',
                  glowEyesStrength: 1.0,
                })}
              />
            </group>
          ) : (
            <group position={[0, 0.015 + siuuuY, -6.2]}>
              <NikeFootballActor3D
                star="ronaldo"
                rotation={[0, lerp(Math.PI, 0, siuuuLeapP), 0]}
                torsoPitch={lerp(0.06, -0.14, siuuuLandBlend)}
                lHipRoll={lerp(0.05, 0.24, siuuuLandBlend)}
                rHipRoll={lerp(-0.05, -0.24, siuuuLandBlend)}
                lKneePitch={lerp(0.55, 0.16, siuuuLandBlend)}
                rKneePitch={lerp(0.55, 0.16, siuuuLandBlend)}
                lArmPitch={lerp(-2.1, 0.28, siuuuLandBlend)}
                lArmRoll={lerp(0.32, 0.62, siuuuLandBlend)}
                lElbowPitch={-0.12}
                rArmPitch={lerp(-2.1, 0.28, siuuuLandBlend)}
                rArmRoll={lerp(-0.32, -0.62, siuuuLandBlend)}
                rElbowPitch={-0.12}
                auraStrength={1.0}
                time={t}
                face={makeStarFace({
                  smile: 0.65,
                  browFurrow: 0.85,
                  mouthOpen: clamp01(Math.max(siuuuRms * 1.0, siuuuLandBlend * 0.72)),
                  glowEyesColor: '#ef4444',
                  glowEyesStrength: 1.0,
                })}
              />
            </group>
          )}
          <GroundedShadow position={[0.06, 0.02, -6.35]} radius={0.7} opacity={0.45} />

          {frame >= F.bicycleApexF && frame < F.bicycleApexF + 38 && (
            <LightningClashFX3D
              position={[0.12, 2.55, -6.5]}
              progress={(frame - F.bicycleApexF + 1) / 38}
              colorA="#ef4444"
              colorB="#facc15"
            />
          )}
        </group>
      )}

      {/* ================================================================== */}
      {/* ACT 5: MESSI ZERO-CLIP OUTSIDE NUTMEG + HIGH HOP -> CURL PAST NEUER*/}
      {/* ================================================================== */}
      {isAct5Messi && (
        <group>
          {/* MBAPPÉ defending at x=-0.15, z=-1.8 (ball goes through legs while Messi curves 1.45m AROUND right!) */}
          <NikeFootballActor3D
            star="mbappe"
            position={[-0.15, 0.015, -1.8]}
            rotation={[0, lerp(0.08, 1.9, smoothstep(F.nutmegF, F.nutmegF + 16, frame)), 0]}
            lHipRoll={0.38}
            rHipRoll={-0.38}
            lKneePitch={0.42}
            rKneePitch={0.42}
            face={makeStarFace({
              eyeWide: smoothstep(F.nutmegF - 2, F.nutmegF + 8, frame) * 0.92,
              mouthOpen: smoothstep(F.nutmegF, F.nutmegF + 10, frame) * 0.55,
            })}
          />

          {/* RONALDO True Feet-First Slide Tackle at z = -3.32 (aligned EXACTLY under Messi's 1.26m hop!) */}
          <group
            position={[
              lerp(2.1, -0.35, ronSlideP),
              0.015 + 0.46 * slideIn + Math.sin(slideIn * Math.PI) * 0.42,
              -3.32,
            ]}
            rotation={[0, -Math.PI / 2 + 0.22, 0]}
          >
            <group rotation={[-1.44 * slideIn, 0, 0]}>
              <NikeFootballActor3D
                star="ronaldo"
                position={[0, -0.88 * slideIn, 0]}
                lHipPitch={-0.55 * slideIn}
                lKneePitch={0.12}
                rHipPitch={0.15 * slideIn}
                rKneePitch={0.12 + 1.1 * slideIn}
                face={makeStarFace({browFurrow: 1.0, mouthOpen: 0.45 * slideIn})}
              />
            </group>
          </group>
          {frame >= F.tackleDodgeF - 14 && frame < F.tackleDodgeF + 24 && (
            <TurfSplashFX3D position={[0.6, 0.14, -3.32]} progress={(frame - (F.tackleDodgeF - 14) + 1) / 38} color="#4ade80" />
          )}

          {/* MANUEL NEUER diving full-stretch left (strictly inside goalposts!) */}
          <DivingGoalkeeper3D
            star="neuer"
            diveDir={-1}
            diveProgress={neuerGoalDive}
            peakY={1.42}
            reachX={0.98}
            time={t}
            shocked={frame >= F.messiGoalF}
          />

          {/* LIONEL MESSI: Smooth Distance-Locked Sprint -> Outside Curve -> 1.26m High Hop -> Banana Strike! */}
          {frame < F.messiGoalF + 24 ? (
            <NikeFootballActor3D
              star="messi"
              position={[messiX, 0.015 + messiRig.bounceY + messiHopY, messiZ]}
              rotation={[0, Math.PI - 0.14, 0]}
              torsoPitch={messiRig.torsoPitch - messiFollowP * 0.26}
              torsoYaw={messiRig.torsoYaw + messiFollowP * 0.58}
              lHipPitch={messiLeftLeg}
              lKneePitch={lerp(messiRig.lKneePitch + messiHopY * 0.55, 0.15, messiStrikeBlend)}
              rHipPitch={lerp(messiRig.rHipPitch, 0.22, messiStrikeBlend)}
              rKneePitch={lerp(messiRig.rKneePitch + messiHopY * 0.55, 0.35, messiStrikeBlend)}
              lArmPitch={messiRig.lArmPitch}
              lElbowPitch={messiRig.lElbowPitch}
              rArmPitch={messiRig.rArmPitch - messiFollowP * 0.4}
              rElbowPitch={messiRig.rElbowPitch}
              auraStrength={messiHopY > 0.25 ? 0 : 1.0}
              time={t}
              face={makeStarFace({
                smile: 0.25,
                browFurrow: 0.72,
                glowEyesColor: '#38bdf8',
                glowEyesStrength: 1.0,
              })}
            />
          ) : (
            <NikeFootballActor3D
              star="messi"
              position={[0.65, 0.015, -6.0]}
              rotation={[0, 0.08, 0]}
              headPitch={-0.22}
              lArmPitch={-2.88}
              lArmRoll={0.18}
              lElbowPitch={-0.1}
              rArmPitch={-2.88}
              rArmRoll={-0.18}
              rElbowPitch={-0.1}
              auraStrength={1.0}
              time={t}
              face={makeStarFace({smile: 0.85, glowEyesColor: '#38bdf8', glowEyesStrength: 1.0})}
            />
          )}
          <GroundedShadow
            position={[frame < F.messiGoalF + 24 ? messiX : 0.65, 0.02, frame < F.messiGoalF + 24 ? messiZ : -6.0]}
            radius={0.58}
            opacity={0.44}
          />

          {frame >= F.messiStrikeF && frame < F.messiStrikeF + 38 && (
            <LightningClashFX3D
              position={[0.92, 0.34, -5.85]}
              progress={(frame - F.messiStrikeF + 1) / 38}
              colorA="#38bdf8"
              colorB="#facc15"
            />
          )}
        </group>
      )}

      {/* ================================================================== */}
      {/* ACT 6: 2ND PHONK DROP HIGH-TEMPO BIOMECHANICAL SPRINT MONTAGE!     */}
      {/* ================================================================== */}
      {isAct6Sprint && frame < F.act6SwitchF && (
        <group>
          {/* Messi (-0.35) & Neymar (+1.45) side-by-side distance-locked athletic sprint (1.80m clear!) */}
          <NikeFootballActor3D
            star="messi"
            position={[-0.35, 0.015 + a6MessiRig.bounceY, a6z1]}
            rotation={[0, Math.PI, 0]}
            torsoPitch={a6MessiRig.torsoPitch}
            torsoYaw={a6MessiRig.torsoYaw}
            lHipPitch={a6MessiRig.lHipPitch}
            lKneePitch={a6MessiRig.lKneePitch}
            rHipPitch={a6MessiRig.rHipPitch}
            rKneePitch={a6MessiRig.rKneePitch}
            lArmPitch={a6MessiRig.lArmPitch}
            lElbowPitch={a6MessiRig.lElbowPitch}
            rArmPitch={a6MessiRig.rArmPitch}
            rElbowPitch={a6MessiRig.rElbowPitch}
            auraStrength={0.95}
            time={t}
            face={makeStarFace({browFurrow: 0.8, glowEyesColor: '#38bdf8', glowEyesStrength: 0.95})}
          />
          <NikeFootballActor3D
            star="neymar"
            position={[1.45, 0.015 + a6NeyRig.bounceY, a6z1 + 0.8]}
            rotation={[0, Math.PI, 0]}
            torsoPitch={a6NeyRig.torsoPitch}
            torsoYaw={a6NeyRig.torsoYaw}
            lHipPitch={a6NeyRig.lHipPitch}
            lKneePitch={a6NeyRig.lKneePitch}
            rHipPitch={a6NeyRig.rHipPitch}
            rKneePitch={a6NeyRig.rKneePitch}
            lArmPitch={a6NeyRig.lArmPitch}
            lElbowPitch={a6NeyRig.lElbowPitch}
            rArmPitch={a6NeyRig.rArmPitch}
            rElbowPitch={a6NeyRig.rElbowPitch}
            auraStrength={0.85}
            time={t}
            face={makeStarFace({smile: 0.65, glowEyesColor: '#facc15', glowEyesStrength: 0.85})}
          />
        </group>
      )}

      {isAct6Sprint && frame >= F.act6SwitchF && frame < F.act6StandoffF && (
        <group>
          {/* Ronaldo (+0.25) & Mbappé (-1.65) side-by-side distance-locked athletic sprint (1.90m clear!) */}
          <NikeFootballActor3D
            star="ronaldo"
            position={[0.25, 0.015 + a6RonRig.bounceY, a6z2]}
            rotation={[0, Math.PI, 0]}
            torsoPitch={a6RonRig.torsoPitch}
            torsoYaw={a6RonRig.torsoYaw}
            lHipPitch={a6RonRig.lHipPitch}
            lKneePitch={a6RonRig.lKneePitch}
            rHipPitch={a6RonRig.rHipPitch}
            rKneePitch={a6RonRig.rKneePitch}
            lArmPitch={a6RonRig.lArmPitch}
            lElbowPitch={a6RonRig.lElbowPitch}
            rArmPitch={a6RonRig.rArmPitch}
            rElbowPitch={a6RonRig.rElbowPitch}
            auraStrength={0.95}
            time={t}
            face={makeStarFace({browFurrow: 0.95, glowEyesColor: '#ef4444', glowEyesStrength: 0.95})}
          />
          <NikeFootballActor3D
            star="mbappe"
            position={[-1.65, 0.015 + a6MbaRig.bounceY, a6z2 + 0.8]}
            rotation={[0, Math.PI, 0]}
            torsoPitch={a6MbaRig.torsoPitch}
            torsoYaw={a6MbaRig.torsoYaw}
            lHipPitch={a6MbaRig.lHipPitch}
            lKneePitch={a6MbaRig.lKneePitch}
            rHipPitch={a6MbaRig.rHipPitch}
            rKneePitch={a6MbaRig.rKneePitch}
            lArmPitch={a6MbaRig.lArmPitch}
            lElbowPitch={a6MbaRig.lElbowPitch}
            rArmPitch={a6MbaRig.rArmPitch}
            rElbowPitch={a6MbaRig.rElbowPitch}
            auraStrength={0.95}
            time={t}
            face={makeStarFace({browFurrow: 0.85, glowEyesColor: '#3b82f6', glowEyesStrength: 0.95})}
          />
        </group>
      )}

      {/* 6-LEGEND BREAKDOWN TENSION STANDOFF (f=2030..2149 right as phonk strips bass!) */}
      {isAct6Sprint && frame >= F.act6StandoffF && (
        <group>
          <NikeFootballActor3D
            star="ronaldo"
            position={[-1.55, 0.015, -2.5]}
            rotation={[0, Math.PI / 2 - 0.28, 0]}
            torsoPitch={0.14}
            lKneePitch={0.22}
            rKneePitch={0.22}
            lArmPitch={-0.35}
            rArmPitch={-0.35}
            auraStrength={0.95}
            time={t}
            face={makeStarFace({browFurrow: 1.0, glowEyesColor: '#ef4444', glowEyesStrength: 1.0})}
          />
          <NikeFootballActor3D
            star="messi"
            position={[1.55, 0.015, -2.5]}
            rotation={[0, -Math.PI / 2 + 0.28, 0]}
            torsoPitch={0.14}
            lKneePitch={0.22}
            rKneePitch={0.22}
            lArmPitch={-0.35}
            rArmPitch={-0.35}
            auraStrength={0.95}
            time={t}
            face={makeStarFace({browFurrow: 0.92, glowEyesColor: '#38bdf8', glowEyesStrength: 1.0})}
          />
          <NikeFootballActor3D
            star="mbappe"
            position={[-2.2, 0.015, -5.6]}
            rotation={[0, 0.24, 0]}
            auraStrength={0.55}
            time={t}
            face={makeStarFace({browFurrow: 0.78})}
          />
          <NikeFootballActor3D
            star="neymar"
            position={[2.2, 0.015, -5.6]}
            rotation={[0, -0.24, 0]}
            auraStrength={0.55}
            time={t}
            face={makeStarFace({browFurrow: 0.72})}
          />
          <NikeFootballActor3D
            star="buffon"
            position={[-1.05, 0.015, -8.8]}
            rotation={[0, 0.08, 0]}
            lArmPitch={-0.62}
            rArmPitch={-0.62}
            face={makeStarFace({browFurrow: 0.8})}
          />
          <NikeFootballActor3D
            star="neuer"
            position={[1.05, 0.015, -8.8]}
            rotation={[0, -0.08, 0]}
            lArmPitch={-0.62}
            rArmPitch={-0.62}
            face={makeStarFace({browFurrow: 0.8})}
          />
        </group>
      )}

      {/* ================================================================== */}
      {/* ACT 7: FINAL NIKE MID-AIR DOUBLE VOLLEY CLASH (ALL 6 LEGENDS!)     */}
      {/* ================================================================== */}
      {isAct7Clash && (
        <group>
          {/* Mbappé, Neymar, Neuer & Buffon watching the final clash in awe! */}
          <NikeFootballActor3D
            star="mbappe"
            position={[-2.1, 0.015, -6.2]}
            rotation={[0, 0.35, 0]}
            headPitch={-0.42}
            face={makeStarFace({eyeWide: 0.85, mouthOpen: 0.4})}
          />
          <NikeFootballActor3D
            star="neymar"
            position={[2.1, 0.015, -6.2]}
            rotation={[0, -0.35, 0]}
            headPitch={-0.42}
            face={makeStarFace({eyeWide: 0.85, mouthOpen: 0.4})}
          />
          <NikeFootballActor3D
            star="buffon"
            position={[-1.15, 0.015, -9.8]}
            rotation={[0, 0.12, 0]}
            lArmPitch={-0.75}
            rArmPitch={-0.75}
            face={makeStarFace({eyeWide: 0.78})}
          />
          <NikeFootballActor3D
            star="neuer"
            position={[1.15, 0.015, -9.8]}
            rotation={[0, -0.12, 0]}
            lArmPitch={-0.75}
            rArmPitch={-0.75}
            face={makeStarFace({eyeWide: 0.78})}
          />

          {/* RONALDO Smooth Distance-Locked Sprint from -4.4m -> Mid-Air Crimson Volley! */}
          <group
            position={[
              lerp(-4.4, -1.16, clashApproachP) - clashSlowDrift,
              lerp(0.015 + clashRonSprint.bounceY, 2.18, clashJumpP),
              -2.62,
            ]}
            rotation={[0, Math.PI / 2 - 0.1, 0]}
          >
            <group rotation={[-0.68 * clashJumpP, 0, 0]}>
              <NikeFootballActor3D
                star="ronaldo"
                position={[0, -1.1 * clashJumpP, 0]}
                torsoPitch={lerp(clashRonSprint.torsoPitch, 0, clashJumpP)}
                rHipPitch={lerp(clashRonSprint.rHipPitch, -0.92, clashJumpP)}
                rKneePitch={lerp(clashRonSprint.rKneePitch, 0.1, clashJumpP)}
                lHipPitch={lerp(clashRonSprint.lHipPitch, 0.42, clashJumpP)}
                lKneePitch={lerp(clashRonSprint.lKneePitch, 0.96, clashJumpP)}
                lArmPitch={lerp(clashRonSprint.lArmPitch, -0.85, clashJumpP)}
                lArmRoll={0.1 + 0.55 * clashJumpP}
                lElbowPitch={lerp(clashRonSprint.lElbowPitch, -0.18, clashJumpP)}
                rArmPitch={lerp(clashRonSprint.rArmPitch, -0.85, clashJumpP)}
                rArmRoll={-0.1 - 0.55 * clashJumpP}
                rElbowPitch={lerp(clashRonSprint.rElbowPitch, -0.18, clashJumpP)}
                auraStrength={clashJumpP > 0.2 ? 0 : 1.0}
                time={t}
                face={makeStarFace({
                  browFurrow: 1.0,
                  mouthOpen: 0.72,
                  glowEyesColor: '#ef4444',
                  glowEyesStrength: 1.0,
                })}
              />
            </group>
          </group>

          {/* MESSI Smooth Distance-Locked Sprint from +4.4m -> Mid-Air Cyan Left-Foot Volley! */}
          <group
            position={[
              lerp(4.4, 1.14, clashApproachP) + clashSlowDrift,
              lerp(0.015 + clashMesSprint.bounceY, 2.18, clashJumpP),
              -2.62,
            ]}
            rotation={[0, -Math.PI / 2 + 0.1, 0]}
          >
            <group rotation={[-0.68 * clashJumpP, 0, 0]}>
              <NikeFootballActor3D
                star="messi"
                position={[0, -1.1 * clashJumpP, 0]}
                torsoPitch={lerp(clashMesSprint.torsoPitch, 0, clashJumpP)}
                lHipPitch={lerp(clashMesSprint.lHipPitch, -0.92, clashJumpP)}
                lKneePitch={lerp(clashMesSprint.lKneePitch, 0.1, clashJumpP)}
                rHipPitch={lerp(clashMesSprint.rHipPitch, 0.42, clashJumpP)}
                rKneePitch={lerp(clashMesSprint.rKneePitch, 0.96, clashJumpP)}
                lArmPitch={lerp(clashMesSprint.lArmPitch, -0.85, clashJumpP)}
                lArmRoll={0.1 + 0.55 * clashJumpP}
                lElbowPitch={lerp(clashMesSprint.lElbowPitch, -0.18, clashJumpP)}
                rArmPitch={lerp(clashMesSprint.rArmPitch, -0.85, clashJumpP)}
                rArmRoll={-0.1 - 0.55 * clashJumpP}
                rElbowPitch={lerp(clashMesSprint.rElbowPitch, -0.18, clashJumpP)}
                auraStrength={clashJumpP > 0.2 ? 0 : 1.0}
                time={t}
                face={makeStarFace({
                  browFurrow: 0.95,
                  mouthOpen: 0.55,
                  glowEyesColor: '#38bdf8',
                  glowEyesStrength: 1.0,
                })}
              />
            </group>
          </group>

          {/* PRIMARY NUCLEAR SHOCKWAVE + FRESH RE-TRIGGERING SHOCKWAVE ON EVERY 0.60s DROP BEAT! */}
          {frame >= F.clashImpactF && clashBurstP < 1 && (
            <LightningClashFX3D
              position={[0, 2.18, -2.5]}
              progress={clashBurstP}
              colorA="#ef4444"
              colorB="#38bdf8"
            />
          )}
          {finalDrop.active && finalDrop.ringProgress < 1 && (
            <LightningClashFX3D
              position={[0, 2.18, -2.5]}
              progress={finalDrop.ringProgress}
              colorA={finalDrop.beatIndex % 2 === 0 ? '#ef4444' : '#facc15'}
              colorB={finalDrop.beatIndex % 2 === 0 ? '#38bdf8' : '#ffffff'}
            />
          )}
        </group>
      )}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/*  MAIN EXPORTED COMPOSITION (`NikePhonkShowdown`)                           */
/* -------------------------------------------------------------------------- */

export const NikePhonkShowdown: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();

  const bassRaw = BEAT_ENERGY[clamp(frame, 0, BEAT_ENERGY.length - 1)] ?? 0;
  const finalDrop = evalFinalDropBeat(frame);
  const dropBeatPulse = finalDrop.hitPulse;
  const bassPulse = finalDrop.active
    ? Math.max(Math.pow(clamp01(bassRaw), 1.35), dropBeatPulse)
    : frame >= F.dropFrame
      ? Math.pow(clamp01(bassRaw), 1.6)
      : 0;

  // Impact Flashes on Bass Drop, GK Saves, Bicycle Kick, Messi Strike, & NUCLEAR 9-BEAT FINAL DROP!
  const whiteFlash = Math.max(
    frame >= F.dropFrame && frame < F.dropFrame + 10 ? (1 - (frame - F.dropFrame) / 10) * 0.55 : 0,
    frame >= F.clashImpactF && frame < F.clashImpactF + 11 ? (1 - (frame - F.clashImpactF) / 11) * 0.62 : 0,
    finalDrop.active && finalDrop.beatIndex >= 1 && finalDrop.localF < 7
      ? (1 - finalDrop.localF / 7) * 0.24
      : 0,
  );
  const saveFlash = Math.max(
    frame >= F.neuerSaveF && frame < F.neuerSaveF + 10 ? (1 - (frame - F.neuerSaveF) / 10) * 0.42 : 0,
    frame >= F.buffonSaveF && frame < F.buffonSaveF + 10 ? (1 - (frame - F.buffonSaveF) / 10) * 0.42 : 0,
  );
  const bikeFlash = Math.max(
    frame >= F.bicycleApexF && frame < F.bicycleApexF + 12 ? (1 - (frame - F.bicycleApexF) / 12) * 0.45 : 0,
    frame >= F.dropBeatCR7F && frame < F.dropBeatCR7F + 12 ? (1 - (frame - F.dropBeatCR7F) / 12) * 0.52 : 0,
  );
  const messiFlash = Math.max(
    frame >= F.messiStrikeF && frame < F.messiStrikeF + 12 ? (1 - (frame - F.messiStrikeF) / 12) * 0.45 : 0,
    frame >= F.dropBeatMessiF && frame < F.dropBeatMessiF + 12 ? (1 - (frame - F.dropBeatMessiF) / 12) * 0.52 : 0,
  );

  const cr7Score = frame >= F.bicycleGoalF ? 1 : 0;
  const messiScore = frame >= F.messiGoalF ? 1 : 0;

  const quoteOverlay = (() => {
    if (frame >= F.ronaldoLineStart && frame < F.messiLineStart - 6) {
      return {speaker: 'CRISTIANO RONALDO', line: '"BECAUSE MAYBE I\'M TOO GOOD."', color: '#ef4444'};
    }
    if (frame >= F.messiLineStart && frame < F.dropFrame - 14) {
      return {speaker: 'LIONEL MESSI', line: '"ENJOY THE GAME."', color: '#38bdf8'};
    }
    if (frame >= F.dropFrame - 14 && frame < F.dropFrame + 24) {
      return {speaker: 'WINNER STAYS • LEGENDS', line: 'CR7 & MBAPPÉ ⚡ MESSI & NEYMAR', color: '#facc15'};
    }
    if (frame >= F.neuerSaveF && frame < F.neuerSaveF + 62) {
      return {speaker: 'MANUEL NEUER • #1', line: 'INSANE SAVE! 🧤⚡', color: '#84cc16'};
    }
    if (frame >= F.buffonSaveF && frame < F.buffonSaveF + 62) {
      return {speaker: 'GIANLUIGI BUFFON • #1', line: 'BRICK WALL! 🧤🔥', color: '#60a5fa'};
    }
    if (frame >= F.siuuuStartF - 4 && frame < F.siuuuStartF + 84) {
      return {speaker: 'RONALDO • 1 - 0', line: 'SIUUUUU!! 🔥', color: '#ef4444'};
    }
    if (frame >= F.messiGoalF + 6 && frame < F.messiGoalF + 95) {
      return {speaker: 'MESSI • 1 - 1', line: 'PURE MAGIC. 🐐❄️', color: '#38bdf8'};
    }
    if (frame >= F.act6StandoffF + 6 && frame < F.act7Start - 8) {
      return {speaker: '1 - 1  •  SUDDEN DEATH', line: 'NEXT GOAL WINS. ⚡', color: '#facc15'};
    }
    return null;
  })();

  // Slam CTA on Nuclear Drop Beat #2 (f=2439) so Beat #1 (f=2403) stays 100% pure collision cinema!
  const showFinalDebate = frame >= F.dropBeat2F;
  const debatePop = showFinalDebate
    ? spring({
        frame: Math.max(0, frame - F.dropBeat2F),
        fps,
        config: {damping: 11, stiffness: 280, mass: 0.52},
        from: 0.42,
        to: 1.0,
      }) *
      (1 + dropBeatPulse * 0.065)
    : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#040712'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        dpr={1}
        gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.03}}
        style={{width: '100%', height: '100%'}}
      >
        <color attach="background" args={['#040712']} />
        <NikeShowdownStage3D frame={frame} fps={fps} />
      </ThreeCanvas>

      {/* Cinematic Vignette + Live Phonk Beat Edge Pulse */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: `radial-gradient(circle, rgba(0,0,0,0) 56%, rgba(2,6,23,${0.46 + bassPulse * 0.14}) 100%)`,
          zIndex: 35,
        }}
      />

      {/* Beat-Synced Anime Impact Flashes */}
      {whiteFlash > 0.01 && (
        <AbsoluteFill style={{backgroundColor: `rgba(255, 255, 255, ${whiteFlash})`, pointerEvents: 'none', zIndex: 42}} />
      )}
      {saveFlash > 0.01 && (
        <AbsoluteFill style={{backgroundColor: `rgba(250, 204, 21, ${saveFlash})`, pointerEvents: 'none', zIndex: 41}} />
      )}
      {bikeFlash > 0.01 && (
        <AbsoluteFill style={{backgroundColor: `rgba(239, 68, 68, ${bikeFlash})`, pointerEvents: 'none', zIndex: 41}} />
      )}
      {messiFlash > 0.01 && (
        <AbsoluteFill style={{backgroundColor: `rgba(56, 189, 248, ${messiFlash})`, pointerEvents: 'none', zIndex: 41}} />
      )}

      {/* NUCLEAR FINAL DROP: Split Crimson/Cyan Energy Frame + Radial Anime Speedlines! */}
      {finalDrop.active && (
        <>
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              zIndex: 38,
              background: `linear-gradient(90deg, rgba(239,68,68,${0.12 + dropBeatPulse * 0.24}) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 76%, rgba(56,189,248,${0.12 + dropBeatPulse * 0.24}) 100%)`,
            }}
          />
          {dropBeatPulse > 0.06 && (
            <svg
              viewBox="0 0 1080 1920"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 39,
                opacity: clamp01(dropBeatPulse * 0.72),
              }}
            >
              {Array.from({length: 24}).map((_, idx) => {
                const ang = (idx / 24) * Math.PI * 2 + finalDrop.beatIndex * 0.19;
                const rIn = 420 + (idx % 3) * 55;
                const rOut = 1220;
                const cx = 540;
                const cy = 920;
                return (
                  <line
                    key={idx}
                    x1={cx + Math.cos(ang) * rIn}
                    y1={cy + Math.sin(ang) * rIn}
                    x2={cx + Math.cos(ang) * rOut}
                    y2={cy + Math.sin(ang) * rOut}
                    stroke={idx % 2 === 0 ? '#ef4444' : '#38bdf8'}
                    strokeWidth={idx % 3 === 0 ? 7 : 4}
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
          )}
        </>
      )}

      {/* Sleek Safe-Zone Nike Scoreboard HUD (top: 148px) */}
      <div
        style={{
          position: 'absolute',
          top: YT_SHORTS_SAFE_ZONES.hudTopPx,
          left: 44,
          right: 44,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
          zIndex: 46,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            background: 'rgba(2, 6, 23, 0.84)',
            border: '2px solid rgba(250, 204, 21, 0.72)',
            borderRadius: 14,
            padding: '10px 20px',
            transform: `scale(${1 + bassPulse * 0.045})`,
            boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
          }}
        >
          <span style={{fontFamily: '"Arial Black", sans-serif', fontSize: 24, color: '#ef4444', fontWeight: 900}}>
            CR7
          </span>
          <span style={{fontFamily: '"Impact", sans-serif', fontSize: 38, color: '#ffffff', letterSpacing: 2}}>
            {cr7Score} - {messiScore}
          </span>
          <span style={{fontFamily: '"Arial Black", sans-serif', fontSize: 24, color: '#38bdf8', fontWeight: 900}}>
            LM10
          </span>
        </div>

        <div
          style={{
            background: 'rgba(2, 6, 23, 0.62)',
            border: '2px solid rgba(255,255,255,0.22)',
            borderRadius: 999,
            padding: '6px 16px',
          }}
        >
          <span style={{fontFamily: '"Segoe UI", Arial, sans-serif', fontSize: 20, fontWeight: 800, color: 'rgba(255,255,255,0.88)'}}>
            @townytinybabu
          </span>
        </div>
      </div>

      {/* Minimal Nike Impact / Real Quote Overlay (100% Clear of YT Right Rail!) */}
      {quoteOverlay && (
        <div
          style={{
            position: 'absolute',
            bottom: YT_SHORTS_SAFE_ZONES.captionBottomPx,
            left: 52,
            right: YT_SHORTS_SAFE_ZONES.rightRailSafePx,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
            pointerEvents: 'none',
            zIndex: 48,
          }}
        >
          <span
            style={{
              fontFamily: '"Arial Black", sans-serif',
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: 3,
              color: quoteOverlay.color,
              textShadow: '0 4px 12px rgba(0,0,0,0.9)',
            }}
          >
            {quoteOverlay.speaker}
          </span>
          <span
            style={{
              fontFamily: '"Impact", "Arial Black", sans-serif',
              fontSize: 46,
              fontWeight: 900,
              letterSpacing: 1.4,
              color: '#ffffff',
              textAlign: 'center',
              WebkitTextStroke: '3px #020617',
              paintOrder: 'stroke fill',
              textShadow: `0 0 24px ${quoteOverlay.color}, 0 8px 20px rgba(0,0,0,0.95)`,
              lineHeight: 1.06,
            }}
          >
            {quoteOverlay.line}
          </span>
        </div>
      )}

      {/* FINAL NIKE DEBATE CLIFFHANGER OVERLAY */}
      {showFinalDebate && (
        <div
          style={{
            position: 'absolute',
            bottom: YT_SHORTS_SAFE_ZONES.captionBottomPx,
            left: 44,
            right: YT_SHORTS_SAFE_ZONES.rightRailSafePx,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
            transform: `scale(${debatePop})`,
            pointerEvents: 'none',
            zIndex: 52,
          }}
        >
          <div
            style={{
              background: 'rgba(2, 6, 23, 0.92)',
              border: '4px solid #facc15',
              borderRadius: 24,
              padding: '14px 26px',
              boxShadow: '0 0 36px rgba(250, 204, 21, 0.5), 0 12px 28px rgba(0,0,0,0.75)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span
              style={{
                fontFamily: '"Impact", "Arial Black", sans-serif',
                fontSize: 44,
                color: '#facc15',
                letterSpacing: 1.6,
                lineHeight: 1.04,
                textAlign: 'center',
              }}
            >
              WHO SCORES THE WINNER?! ⚡
            </span>
            <span
              style={{
                fontFamily: '"Arial Black", sans-serif',
                fontSize: 24,
                color: '#ffffff',
                letterSpacing: 0.8,
                textAlign: 'center',
              }}
            >
              LIKE = CR7 👑  •  SUB = MESSI 🐐
            </span>
          </div>
        </div>
      )}

      {/* 45.4s 43M-VIEW VIRAL FOOTBALL PHONK BED (`MONTAGEM BATCHI` — FULL NUCLEAR 2ND DROP AT f=2403!) */}
      <Audio
        src={staticFile('audio/nike_phonk_vs/bgm_phonk_batchi.wav')}
        volume={(f) => {
          if (f < F.dropFrame - 2) return 0.42;
          if (f >= F.siuuuStartF && f < F.siuuuStartF + 96) return 0.58;
          // Breakdown tension breath -> rising bass swell -> 3-frame DJ pause -> 1.00 NUCLEAR DROP!
          if (f >= F.act6StandoffF && f < F.clashJumpF) {
            return lerp(0.84, 0.72, smoothstep(F.act6StandoffF, F.act7Start + 80, f));
          }
          if (f >= F.clashJumpF && f < F.clashImpactF - 3) {
            return lerp(0.76, 0.9, smoothstep(F.clashJumpF, F.clashImpactF - 4, f));
          }
          if (f >= F.clashImpactF - 3 && f < F.clashImpactF) return 0.52;
          if (f >= F.clashImpactF) return 1.0;
          return 0.86;
        }}
      />

      {/* ZERO-OVERLAP REAL SUPERSTAR VOICE CLIPS & STADIUM ROARS */}
      <Sequence from={F.ronaldoLineStart} durationInFrames={82}>
        <Audio src={staticFile('audio/nike_phonk_vs/real_ronaldo_toogood.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.messiLineStart} durationInFrames={68}>
        <Audio src={staticFile('audio/nike_phonk_vs/real_messi_enjoy.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.bicycleApexF + 20} durationInFrames={88}>
        <Audio
          src={staticFile('audio/nike_phonk_vs/real_commentator_doneit.wav')}
          volume={(localF) => (localF > 74 ? lerp(0.82, 0, (localF - 74) / 14) : 0.82)}
        />
      </Sequence>
      <Sequence from={F.siuuuStartF} durationInFrames={100}>
        <Audio src={staticFile('audio/nike_phonk_vs/real_ronaldo_siuuu.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.messiGoalF} durationInFrames={130}>
        <Audio
          src={staticFile('audio/nike_phonk_vs/real_messi_crowd.wav')}
          volume={(localF) => (localF > 108 ? lerp(0.84, 0, (localF - 108) / 22) : 0.84)}
        />
      </Sequence>

      {/* CUSTOM NIKE STADIUM, POWER-KICK & GOALKEEPER GLOVE-SAVE SFX */}
      <Sequence from={2} durationInFrames={54}>
        <Audio
          src={staticFile('audio/nike_phonk_vs/sfx_floodlight_slam.wav')}
          volume={(localF) => (localF > 42 ? lerp(0.75, 0, (localF - 42) / 12) : 0.75)}
        />
      </Sequence>
      <Sequence from={F.neymarFlickF - 4} durationInFrames={36}>
        <Audio src={staticFile('audio/nike_phonk_vs/sfx_whoosh_plasma.wav')} volume={0.86} />
      </Sequence>
      <Sequence from={F.neymarShotF} durationInFrames={40}>
        <Audio src={staticFile('audio/nike_phonk_vs/sfx_power_kick.wav')} volume={0.92} />
      </Sequence>
      <Sequence from={F.neuerSaveF} durationInFrames={36}>
        <Audio src={staticFile('audio/nike_phonk_vs/sfx_gk_save.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.mbappeShotF} durationInFrames={40}>
        <Audio src={staticFile('audio/nike_phonk_vs/sfx_power_kick.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={F.buffonSaveF} durationInFrames={36}>
        <Audio src={staticFile('audio/nike_phonk_vs/sfx_gk_save.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.crossLaunchF} durationInFrames={40}>
        <Audio src={staticFile('audio/nike_phonk_vs/sfx_power_kick.wav')} volume={0.82} />
      </Sequence>
      <Sequence from={F.bicycleApexF} durationInFrames={40}>
        <Audio src={staticFile('audio/nike_phonk_vs/sfx_power_kick.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.bicycleGoalF} durationInFrames={68}>
        <Audio
          src={staticFile('audio/nike_phonk_vs/sfx_goal_net_roar.wav')}
          volume={(localF) => (localF > 54 ? lerp(0.55, 0, (localF - 54) / 14) : 0.55)}
        />
      </Sequence>
      <Sequence from={F.messiStrikeF} durationInFrames={40}>
        <Audio src={staticFile('audio/nike_phonk_vs/sfx_power_kick.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.messiGoalF} durationInFrames={76}>
        <Audio src={staticFile('audio/nike_phonk_vs/sfx_goal_net_roar.wav')} volume={0.45} />
      </Sequence>
      <Sequence from={F.clashImpactF - 28} durationInFrames={28}>
        <Audio src={staticFile('audio/nike_phonk_vs/sfx_clash_riser.wav')} volume={0.86} />
      </Sequence>
      <Sequence from={F.clashImpactF} durationInFrames={51}>
        <Audio src={staticFile('audio/nike_phonk_vs/sfx_clash_explosion.wav')} volume={0.96} />
      </Sequence>
      <Sequence from={F.dropBeatCR7F} durationInFrames={16}>
        <Audio src={staticFile('audio/nike_phonk_vs/sfx_beat_snap.wav')} volume={0.68} />
      </Sequence>
      <Sequence from={F.dropBeatMessiF} durationInFrames={16}>
        <Audio src={staticFile('audio/nike_phonk_vs/sfx_beat_snap.wav')} volume={0.68} />
      </Sequence>
      <Sequence from={F.dropBeatWideF} durationInFrames={16}>
        <Audio src={staticFile('audio/nike_phonk_vs/sfx_beat_snap.wav')} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};
