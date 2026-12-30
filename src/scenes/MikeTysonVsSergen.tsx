import React, {useMemo} from 'react';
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
import timelineJson from '../../public/audio/tyson_vs_sergen/timeline_data.json';
import voRmsJson from '../../public/audio/tyson_vs_sergen/vo_rms.json';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {
  ChampionshipBoxingArena3D,
  PpvFaceOffStage3D,
  PunchImpactBurst3D,
  TysonSergenCharacter3D,
  WorldKoDizzyStars3D,
  type FighterFaceParams,
} from '../props/TysonVsSergenProps3D';

const TIMELINE = timelineJson as {
  fps: number;
  totalSec: number;
  totalFrames: number;
  durations: Record<string, number>;
  frames: {
    puck1Start: number;
    puck1End: number;
    sergenFoStart: number;
    sergenFoEnd: number;
    candasFoStart: number;
    candasFoEnd: number;
    tysonFoStart: number;
    tysonFoEnd: number;
    sweatStart: number;
    s1End: number;
    bell1Start: number;
    puck2Start: number;
    puck2End: number;
    punch1Start: number;
    scream1Start: number;
    scream1End: number;
    s2End: number;
    puck3Start: number;
    puck3End: number;
    punch2Start: number;
    scream2Start: number;
    scream2End: number;
    s3End: number;
    bell3Start: number;
    puck4Start: number;
    puck4End: number;
    denizliStart: number;
    denizliEnd: number;
    koHookStart: number;
    koBellStart: number;
    puck5Start: number;
    puck5End: number;
    crowdRoarStart: number;
  };
};

const F = TIMELINE.frames;
const RMS_MAP = voRmsJson as Record<string, number[]>;

export const MIKE_TYSON_VS_SERGEN_FPS = 60;
export const MIKE_TYSON_VS_SERGEN_DURATION = TIMELINE.totalFrames;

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
  const cyc = (t + seed) % 3.1;
  if (cyc < 0.065) return cyc / 0.065;
  if (cyc < 0.14) return 1 - (cyc - 0.065) / 0.075;
  return 0;
}

function sampleRms(clip: string, localFrame: number): number {
  const arr = RMS_MAP[clip];
  if (!arr || localFrame < 0 || localFrame >= arr.length) return 0;
  return arr[localFrame] ?? 0;
}

function makeFace(overrides: Partial<FighterFaceParams> = {}): FighterFaceParams {
  return {
    smile: 0,
    squint: 0,
    eyeWide: 0,
    browL: 0,
    browR: 0,
    browFurrow: 0,
    eyeX: 0,
    eyeY: 0,
    blink: 0,
    mouthOpen: 0,
    mouthWidth: 0,
    sweatLevel: 0,
    sweatTime: 0,
    bruiseLevel: 0,
    koStunned: 0,
    goldenEyes: 0,
    ...overrides,
  };
}

/* -------------------------------------------------------------------------- */
/*  CAMERA RIG                                                                */
/* -------------------------------------------------------------------------- */

const CameraRig: React.FC<{
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov?: number;
}> = ({pos, lookAt, fov = 44}) => {
  const {camera} = useThree();
  const targetVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    targetVec.set(lookAt[0], lookAt[1], lookAt[2]);
    camera.lookAt(targetVec);
    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });
  return null;
};

/* -------------------------------------------------------------------------- */
/*  MAIN 3D STAGE                                                             */
/* -------------------------------------------------------------------------- */

const TysonSergenStage3D: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const t = frame / fps;

  const isFaceOff = frame < F.s1End;
  const isRound1 = frame >= F.s1End && frame < F.s2End;
  const isRound2 = frame >= F.s2End && frame < F.s3End;
  const isRound3 = frame >= F.s3End;

  // --- Lip-Sync RMS Drivers ---
  const sergenFoRms =
    frame >= F.sergenFoStart && frame <= F.sergenFoEnd
      ? sampleRms('real_sergen_indiririm', frame - F.sergenFoStart)
      : 0;
  const candasFoRms =
    frame >= F.candasFoStart && frame <= F.candasFoEnd
      ? sampleRms('real_candas_tyson', frame - F.candasFoStart)
      : 0;
  const tysonFoRms =
    frame >= F.tysonFoStart && frame <= F.tysonFoEnd
      ? sampleRms('real_tyson_contract', frame - F.tysonFoStart)
      : 0;
  const scream1Rms =
    frame >= F.scream1Start && frame <= F.scream1End
      ? sampleRms('real_sergen_scream1', frame - F.scream1Start)
      : 0;
  const scream2Rms =
    frame >= F.scream2Start && frame <= F.scream2End
      ? sampleRms('real_sergen_scream2', frame - F.scream2Start)
      : 0;
  const denizliRms =
    frame >= F.denizliStart && frame <= F.denizliEnd
      ? sampleRms('real_sergen_denizli', frame - F.denizliStart)
      : 0;

  // --- Key Story Beats & Impact Timings ---
  const isSweatBeat = frame >= F.sweatStart && frame < F.s1End;
  const sweatLevel = isFaceOff
    ? smoothstep(F.tysonFoStart + 90, F.sweatStart + 12, frame)
    : isRound1 || isRound2
      ? 0.85
      : isRound3 && frame < F.koHookStart
        ? 0.55
        : 0.15;

  // Round 1 Heavy Punch Timing (impact right at F.punch1Start + 9)
  const hit1ImpactF = F.punch1Start + 9;
  const punch1Swing =
    smoothstep(F.punch1Start, hit1ImpactF, frame) *
    (1 - smoothstep(hit1ImpactF + 14, hit1ImpactF + 34, frame));
  const hit1Burst = clamp01((frame - hit1ImpactF) / 22);
  const sergenRecoil1 =
    smoothstep(hit1ImpactF, hit1ImpactF + 8, frame) *
    (1 - smoothstep(F.scream1End - 18, F.s2End, frame));

  // Round 2 Heavy Combo Timing (impact right at F.punch2Start + 9)
  const hit2ImpactF = F.punch2Start + 9;
  const punch2Swing =
    smoothstep(F.punch2Start, hit2ImpactF, frame) *
    (1 - smoothstep(hit2ImpactF + 16, hit2ImpactF + 38, frame));
  const hit2Burst = clamp01((frame - hit2ImpactF) / 24);
  const sergenRecoil2 =
    smoothstep(hit2ImpactF, hit2ImpactF + 10, frame) *
    (1 - smoothstep(F.scream2End - 18, F.s3End, frame));

  // Round 3 Sergen Golden Eyes + Thunderous KO Hook Timing! (impact at F.koHookStart + 19)
  const koImpactF = F.koHookStart + 19;
  const sergenAura = smoothstep(F.denizliStart - 8, F.denizliStart + 16, frame);
  const koWindup =
    smoothstep(F.koHookStart, F.koHookStart + 11, frame) *
    (1 - smoothstep(F.koHookStart + 12, koImpactF, frame));
  const koFollowThrough =
    smoothstep(F.koHookStart + 12, koImpactF, frame) *
    (1 - smoothstep(koImpactF + 24, koImpactF + 56, frame));
  const koBurst = clamp01((frame - koImpactF) / 30);
  const tysonKoFall = smoothstep(koImpactF + 2, koImpactF + 42, frame);
  const isVictory = frame >= F.koBellStart;

  // Screen Impact Shake
  const shake1 =
    frame >= hit1ImpactF && frame < hit1ImpactF + 18
      ? Math.sin(t * 75) * 0.14 * (1 - (frame - hit1ImpactF) / 18)
      : 0;
  const shake2 =
    frame >= hit2ImpactF && frame < hit2ImpactF + 20
      ? Math.sin(t * 75) * 0.16 * (1 - (frame - hit2ImpactF) / 20)
      : 0;
  const shakeKo =
    frame >= koImpactF && frame < koImpactF + 28
      ? Math.sin(t * 85) * 0.24 * (1 - (frame - koImpactF) / 28)
      : 0;
  const totalShake = shake1 + shake2 + shakeKo;

  // Bruise accumulates after Round 1 & 2 hooks
  const sergenBruise = isRound1
    ? smoothstep(hit1ImpactF, hit1ImpactF + 20, frame) * 0.55
    : isRound2 || isRound3
      ? 0.92
      : 0;

  // Jumbotron Round Label
  const roundLabel = isVictory
    ? 'K.O.!!'
    : isRound3
      ? 'ROUND 3'
      : isRound2
        ? 'ROUND 2'
        : 'ROUND 1';
  const roundAccent = isVictory ? '#facc15' : isRound3 ? '#38bdf8' : '#ef4444';

  // --- Dynamic Cinematic 9:16 Portrait Camera Choreography ---
  let camPos: [number, number, number] = [0, 2.2, 7.6];
  let camLook: [number, number, number] = [0, 1.9, 0];
  let camFov = 45;

  if (isFaceOff) {
    if (frame < F.sergenFoStart) {
      // Wide dramatic PPV Face-Off establishing shot (ALL 3 cleanly inside 9:16 with generous margin!)
      const p = smoothstep(0, F.sergenFoStart, frame);
      camPos = [lerp(0.1, 0.18, p), 2.18, lerp(9.8, 9.1, p)];
      camLook = [0.18, 1.88, 0.0];
      camFov = 46;
    } else if (frame < F.candasFoStart) {
      // Confident close-up on Sergen Yalçın (zero shoulder overlap!)
      const p = smoothstep(F.sergenFoStart, F.sergenFoStart + 20, frame);
      camPos = [lerp(0.18, 0.28, p), 2.15, lerp(8.5, 4.7, p)];
      camLook = [lerp(0.18, 0.28, p), 1.95, 0.15];
      camFov = 42;
    } else if (frame < F.tysonFoStart) {
      // Snappy reaction cut onto Coach Candaş Tolga Işık!
      const p = smoothstep(F.candasFoStart, F.candasFoStart + 14, frame);
      camPos = [1.55, 2.15, lerp(4.5, 4.05, p)];
      camLook = [1.58, 1.95, -0.55];
      camFov = 42;
    } else if (frame < F.sweatStart) {
      // Intimidating tight close-up on Mike Tyson yelling "SIGN THE CONTRACT, BIG BOY!"
      const p = smoothstep(F.tysonFoStart, F.tysonFoStart + 18, frame);
      const rageShake = Math.sin(t * 28) * 0.03 * tysonFoRms;
      camPos = [-1.28 + rageShake, 2.18, lerp(5.1, 4.5, p)];
      camLook = [-1.28, 1.98, 0.15];
      camFov = 42;
    } else {
      // Hilarious close-up on Sergen sweating bullets & gulping!
      const p = smoothstep(F.sweatStart, F.s1End, frame);
      camPos = [0.28, 2.22, lerp(4.55, 4.05, p)];
      camLook = [0.28, 2.12, 0.15];
      camFov = 40;
    }
  } else if (isRound1 || isRound2) {
    // Action PPV Ring Camera framing BOTH boxers + Coach Candaş + Jumbotron cleanly inside 9:16!
    const punchFocus = isRound1 ? sergenRecoil1 : sergenRecoil2;
    camPos = [
      lerp(0.05, 0.28, punchFocus) + totalShake,
      2.88 + totalShake * 0.5,
      lerp(9.4, 8.5, punchFocus),
    ];
    camLook = [lerp(0.05, 0.28, punchFocus), 2.52, 0.0];
    camFov = 46;
  } else if (isRound3) {
    if (frame < F.koHookStart) {
      // Heroic dramatic push-in on Sergen's glowing golden eyes ("Denizli'ye attığım frikik!")
      const p = smoothstep(F.s3End, F.denizliEnd, frame);
      camPos = [lerp(0.1, 0.92, p), 2.85, lerp(8.8, 4.9, p)];
      camLook = [lerp(0.1, 0.92, p), 2.65, 0.1];
      camFov = 43;
    } else if (!isVictory) {
      // Dynamic wide KO impact shot showing the Thunderous Hook & Tyson crashing flat onto canvas!
      const p = smoothstep(F.koHookStart, F.koBellStart, frame);
      camPos = [lerp(0.2, -0.05, p) + totalShake, 2.95 + totalShake * 0.5, lerp(7.8, 8.6, p)];
      camLook = [lerp(0.05, -0.1, p), lerp(2.55, 2.15, p), 0.0];
      camFov = 46;
    } else {
      // Champion Victory Shot: KO'd Tyson + Spinning Halo Stars + Victorious Sergen + Celebrating Coach Candaş ALL inside 9:16!
      const p = smoothstep(F.koBellStart, F.puck5End, frame);
      camPos = [Math.sin(t * 0.8) * 0.25, 2.95, lerp(9.0, 8.2, p)];
      camLook = [0.08, 2.25, -0.1];
      camFov = 46;
    }
  }

  // --- Fighter Positions & Combat Poses ---
  const bob = Math.sin(t * 7.8) * (1 - tysonKoFall);
  const ringY = 0.94; // Exact top surface of championship mat canvas (zero 3cm shoe sink!)

  // Ring X positions (tight & framed 100% inside 9:16 even at max punch recoil & KO!)
  const tysonX = isRound1
    ? lerp(-1.05, -0.45, punch1Swing)
    : isRound2
      ? lerp(-1.05, -0.42, punch2Swing)
      : lerp(-1.02, -0.36, tysonKoFall);

  const sergenX = isRound1
    ? lerp(0.98, 1.30, sergenRecoil1)
    : isRound2
      ? lerp(0.98, 1.34, sergenRecoil2)
      : lerp(0.95, 0.55, koFollowThrough) + smoothstep(F.koBellStart - 10, F.koBellStart + 18, frame) * 0.22;

  // Tyson sideways-left KO fall (rotZ = +1.48 rad): head lands left, feet right, X-EYES FACE CAMERA!
  const tysonFallArcY = Math.sin(tysonKoFall * Math.PI) * 0.55;
  const tysonCenterY = ringY + lerp(1.1, 0.42, tysonKoFall) + tysonFallArcY * (1 - tysonKoFall * 0.65);
  const tysonBodyZ = lerp(0.1, 0.05, tysonKoFall);

  return (
    <>
      {/* Top-level THREE.Scene.background (NEVER inside a <group>!) */}
      <color attach="background" args={[isFaceOff ? '#090d16' : '#05070e']} />
      <CameraRig pos={camPos} lookAt={camLook} fov={camFov} />

      {/* Dramatic PPV Arena / Press Conference Studio Lighting */}
      <ambientLight intensity={isFaceOff ? 0.82 : 0.78} color="#fff7ed" />
      <directionalLight position={[6, 13, 9]} intensity={1.48} color="#fffbeb" castShadow />
      <directionalLight position={[-7, 10, 6]} intensity={0.75} color="#fca5a5" />
      <pointLight
        position={[0, 4.8, 1.5]}
        intensity={isRound3 && sergenAura > 0.3 ? 3.2 : 2.1}
        distance={14}
        color={isRound3 && sergenAura > 0.3 ? '#fde047' : '#fef3c7'}
      />

      {/* ================================================================== */}
      {/* SCENE 1: PPV PRESS CONFERENCE FACE-OFF STAGE                       */}
      {/* ================================================================== */}
      {isFaceOff && (
        <group>
          <PpvFaceOffStage3D time={t} />

          {/* MIKE TYSON (Left — Zero shoulder/glove overlap with Sergen!) */}
          <TysonSergenCharacter3D
            style="mike_tyson"
            position={[-1.28, 0.28, 0.15]}
            rotation={[0, 0.34, 0]}
            boxingGloves="red"
            torsoPitch={frame >= F.tysonFoStart ? 0.12 : 0.04}
            torsoYaw={Math.sin(t * 4) * 0.06}
            headYaw={frame >= F.tysonFoStart ? -0.18 : 0.08}
            lArmPitch={-0.95 - tysonFoRms * 0.24}
            lArmRoll={0.06}
            lElbowPitch={-1.25}
            rArmPitch={-1.25 - tysonFoRms * 0.24}
            rArmRoll={-0.18}
            rElbowPitch={-1.15}
            face={makeFace({
              smile: -0.78,
              browFurrow: 1.0,
              browL: -0.4,
              browR: -0.4,
              squint: 0.35,
              eyeX: frame >= F.tysonFoStart ? 0.05 : 0.5,
              blink: evalBlink(t, 0.3),
              mouthOpen: tysonFoRms * 0.98,
              mouthWidth: 0.28,
            })}
          />
          <GroundedShadow position={[-1.28, 0.3, 0.15]} radius={0.7} opacity={0.45} />

          {/* SERGEN YALÇIN (Center — Clean Separation from Tyson & Coach Candaş!) */}
          <TysonSergenCharacter3D
            style="sergen_yalcin"
            position={[0.28, 0.28, 0.15]}
            rotation={[0, -0.32, 0]}
            boxingGloves="white"
            torsoPitch={isSweatBeat ? -0.12 : 0}
            headYaw={isSweatBeat ? 0.35 : 0.14}
            headRoll={isSweatBeat ? Math.sin(t * 24) * 0.04 : Math.sin(t * 4.5) * 0.06 * sergenFoRms}
            lArmPitch={-0.55}
            lArmRoll={0.14}
            lElbowPitch={-0.85}
            rArmPitch={
              frame >= F.sergenFoStart && frame < F.candasFoStart
                ? -1.35 + sergenFoRms * 0.22
                : -0.75
            }
            rArmRoll={-0.14}
            rElbowPitch={frame >= F.sergenFoStart && frame < F.candasFoStart ? -0.25 : -0.9}
            face={makeFace({
              smile: isSweatBeat ? -0.35 : 0.62,
              squint: isSweatBeat ? 0 : 0.25,
              eyeWide: isSweatBeat ? 0.92 : 0,
              browL: isSweatBeat ? 0.85 : 0.45,
              browR: isSweatBeat ? 0.85 : -0.1,
              eyeX: isSweatBeat ? 0.65 : -0.35,
              blink: evalBlink(t, 1.4),
              mouthOpen: isSweatBeat ? 0.25 : sergenFoRms * 0.96,
              mouthWidth: isSweatBeat ? -0.2 : 0.22,
              sweatLevel,
              sweatTime: t,
            })}
          />
          <GroundedShadow position={[0.28, 0.3, 0.15]} radius={0.66} opacity={0.42} />

          {/* COACH CANDAŞ TOLGA IŞIK (Behind Sergen's Corner at z=-0.55 — Zero Overlap!) */}
          <TysonSergenCharacter3D
            style="candas_coach"
            position={[1.58, 0.28, -0.55]}
            rotation={[0, -0.22, 0]}
            torsoYaw={Math.sin(t * 3) * 0.05}
            headYaw={frame >= F.candasFoStart && frame < F.tysonFoStart ? 0.12 : -0.25}
            lArmPitch={
              frame >= F.candasFoStart && frame < F.tysonFoStart
                ? -1.25 + candasFoRms * 0.25
                : -0.45
            }
            lArmRoll={0.28}
            lElbowPitch={-0.65}
            rArmPitch={
              frame >= F.candasFoStart && frame < F.tysonFoStart
                ? -1.25 + candasFoRms * 0.25
                : -0.45
            }
            rArmRoll={-0.28}
            rElbowPitch={-0.65}
            face={makeFace({
              smile: -0.15,
              eyeWide: frame >= F.candasFoStart ? 0.88 : 0.35,
              browL: 0.78,
              browR: 0.78,
              eyeX: frame >= F.candasFoStart && frame < F.tysonFoStart ? 0 : -0.45,
              blink: evalBlink(t, 2.2),
              mouthOpen: candasFoRms * 0.95,
            })}
          />
          <GroundedShadow position={[1.58, 0.3, -0.55]} radius={0.62} opacity={0.4} />
        </group>
      )}

      {/* ================================================================== */}
      {/* SCENES 2, 3 & 4: CHAMPIONSHIP PPV BOXING ARENA (ROUNDS 1, 2, 3 KO) */}
      {/* ================================================================== */}
      {!isFaceOff && (
        <group>
          <ChampionshipBoxingArena3D roundLabel={roundLabel} roundAccent={roundAccent} time={t} />

          {/* MIKE TYSON (Sideways-Left KO Fall — Entire X-Eyes Face & Tattoo Visible to Camera!) */}
          <group
            position={[
              tysonX,
              tysonCenterY + Math.abs(bob) * 0.04,
              tysonBodyZ,
            ]}
            rotation={[
              0,
              lerp(0.55, 0.06, tysonKoFall),
              tysonKoFall * 1.48,
            ]}
          >
            <TysonSergenCharacter3D
              style="mike_tyson"
              position={[0, -1.1, 0]}
              boxingGloves="red"
              torsoPitch={(0.1 + (punch1Swing + punch2Swing) * 0.18) * (1 - tysonKoFall)}
              torsoYaw={
                bob * 0.12 +
                punch1Swing * 0.65 -
                punch2Swing * 0.55
              }
              lArmPitch={lerp(-1.15 - punch2Swing * 0.7, -0.15, tysonKoFall)}
              lArmRoll={lerp(0.2, 0.32, tysonKoFall)}
              lElbowPitch={lerp(-1.25 + punch2Swing * 0.95, -0.15, tysonKoFall)}
              rArmPitch={lerp(-1.22 - punch1Swing * 0.72, -0.15, tysonKoFall)}
              rArmRoll={lerp(-0.22, -0.32, tysonKoFall)}
              rElbowPitch={lerp(-1.35 + punch1Swing * 1.05, -0.15, tysonKoFall)}
              koStarsTime={0}
              face={makeFace({
                smile: tysonKoFall > 0.2 ? -0.5 : -0.75,
                browFurrow: tysonKoFall > 0.2 ? 0.1 : 0.95,
                eyeWide:
                  isRound3 && frame >= F.denizliStart && frame < koImpactF
                    ? 0.85
                    : 0,
                squint: tysonKoFall > 0.2 ? 0 : 0.35,
                blink: evalBlink(t, 0.5),
                mouthOpen:
                  tysonKoFall > 0.2
                    ? 0.55
                    : (punch1Swing + punch2Swing) * 0.7 + 0.12,
                koStunned: tysonKoFall > 0.35 ? 1 : 0,
              })}
            />
          </group>
          {/* World-Space Horizontal Spinning KO Halo Stars Directly Above Fallen Tyson's Left-Side Head! */}
          {isRound3 && tysonKoFall > 0.65 && (
            <WorldKoDizzyStars3D position={[tysonX - 0.85, ringY + 1.02, tysonBodyZ + 0.12]} time={t} />
          )}
          <GroundedShadow
            position={[tysonX - 0.35 * tysonKoFall, ringY + 0.015, tysonBodyZ]}
            radius={0.88}
            opacity={0.44}
          />

          {/* SERGEN YALÇIN (Taking Hooks & Screaming -> Round 3 Golden KO Hook -> Champion!) */}
          <TysonSergenCharacter3D
            style="sergen_yalcin"
            position={[
              sergenX,
              ringY + (isVictory ? Math.abs(Math.sin(t * 7)) * 0.16 : 0),
              0.1,
            ]}
            rotation={[0, isVictory ? 0.0 : -0.62, (sergenRecoil1 + sergenRecoil2) * -0.22]}
            boxingGloves={isRound3 && sergenAura > 0.4 ? 'gold' : 'white'}
            torsoPitch={-(sergenRecoil1 + sergenRecoil2) * 0.28 + koFollowThrough * 0.18}
            torsoYaw={koWindup * 0.75 - koFollowThrough * 0.95}
            headPitch={-(sergenRecoil1 + sergenRecoil2) * 0.24}
            lArmPitch={
              isVictory
                ? -2.85 + Math.sin(t * 9) * 0.12
                : -1.1 - koWindup * 0.25 - koFollowThrough * 0.55
            }
            lArmRoll={isVictory ? 0.35 : 0.18}
            lElbowPitch={isVictory ? -0.15 : -1.1 + koFollowThrough * 0.95}
            rArmPitch={
              isVictory
                ? -2.85 - Math.sin(t * 9) * 0.12
                : -1.15 - koWindup * 0.35 - koFollowThrough * 0.65
            }
            rArmRoll={isVictory ? -0.35 : -0.18 - koWindup * 0.4}
            rElbowPitch={isVictory ? -0.15 : -1.15 + koFollowThrough * 1.05}
            face={makeFace({
              smile: isVictory ? 0.95 : sergenRecoil1 + sergenRecoil2 > 0.1 ? -0.85 : 0.55,
              eyeWide: sergenRecoil1 + sergenRecoil2 > 0.1 ? 0.92 : 0,
              squint: isVictory ? 0.35 : isRound3 && sergenAura > 0.3 ? 0.35 : 0,
              browFurrow: sergenRecoil1 + sergenRecoil2 > 0.1 ? 0.85 : 0,
              browL: isRound3 && !isVictory ? 0.45 : 0.2,
              browR: isRound3 && !isVictory ? -0.1 : 0.2,
              blink: evalBlink(t, 1.8),
              mouthOpen: clamp01(
                Math.max(
                  scream1Rms * 1.0,
                  scream2Rms * 1.0,
                  denizliRms * 0.95,
                  koFollowThrough * 0.85,
                  isVictory ? 0.65 : 0,
                ),
              ),
              sweatLevel,
              sweatTime: t,
              bruiseLevel: sergenBruise,
              goldenEyes: isRound3 ? sergenAura : 0,
            })}
          />
          <GroundedShadow position={[sergenX, ringY + 0.02, 0.1]} radius={0.7} opacity={0.42} />

          {/* COACH CANDAŞ TOLGA IŞIK RINGSIDE CENTER-BACK (100% Visible Between Both Fighters!) */}
          <TysonSergenCharacter3D
            style="candas_coach"
            position={[-0.08, ringY, -2.05]}
            rotation={[0, 0.06, 0]}
            lArmPitch={isVictory ? -2.75 + Math.sin(t * 14) * 0.25 : -1.65 + Math.sin(t * 10) * 0.2}
            lArmRoll={0.35}
            rArmPitch={isVictory ? -2.75 - Math.sin(t * 14) * 0.25 : -1.65 - Math.sin(t * 10) * 0.2}
            rArmRoll={-0.35}
            face={makeFace({
              smile: isVictory ? 0.95 : -0.45,
              eyeWide: isVictory ? 0.4 : 0.85,
              mouthOpen: isVictory ? 0.8 : 0.45,
              blink: evalBlink(t, 2.5),
            })}
          />

          {/* CINEMA PUNCH IMPACT BURSTS (Round 1, Round 2, & MEGA Round 3 KO Hook!) */}
          {isRound1 && (
            <PunchImpactBurst3D position={[0.45, ringY + 1.85, 0.35]} progress={hit1Burst} color="#ef4444" />
          )}
          {isRound2 && (
            <PunchImpactBurst3D position={[0.45, ringY + 1.78, 0.35]} progress={hit2Burst} color="#f97316" />
          )}
          {isRound3 && (
            <PunchImpactBurst3D
              position={[-0.35, ringY + 1.92, 0.35]}
              progress={koBurst}
              color="#facc15"
              mega
            />
          )}
        </group>
      )}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/*  PPV CAPTIONS & KO IMPACT FLASH OVERLAY                                    */
/* -------------------------------------------------------------------------- */

interface CaptionDef {
  start: number;
  end: number;
  text: string;
  accent?: string;
  speaker?: string;
}

const CAPTIONS: CaptionDef[] = [
  {
    start: F.puck1Start,
    end: F.puck1End,
    text: "MIKE TYSON vs SERGEN YALÇIN! FACE-OFF'TA OLAY KOPTU! 🥊",
    accent: '#facc15',
  },
  {
    start: F.sergenFoStart,
    end: F.sergenFoStart + 112,
    speaker: 'SERGEN YALÇIN',
    text: 'İNDİRİRİM ONU 3. RAUNTTA!',
    accent: '#ffffff',
  },
  {
    start: F.sergenFoStart + 113,
    end: F.sergenFoEnd,
    speaker: 'SERGEN YALÇIN',
    text: 'VALLAHİ İNDİRİRİM ONU, YAŞLI O ZATEN BİRAZ!',
    accent: '#fde047',
  },
  {
    start: F.candasFoStart,
    end: F.candasFoEnd,
    speaker: 'KOÇ CANDAŞ TOLGA IŞIK',
    text: 'İNDİRİRİM ONU DEDİĞİ ADAM MIKE TYSON YANİ! 💀',
    accent: '#38bdf8',
  },
  {
    start: F.tysonFoStart,
    end: F.tysonFoEnd,
    speaker: 'IRON MIKE TYSON',
    text: 'SIGN THE CONTRACT, BIG BOY! SIGN THE CONTRACT! 🥊🔥',
    accent: '#f87171',
  },
  {
    start: F.sweatStart,
    end: F.s1End - 2,
    speaker: 'SERGEN YALÇIN',
    text: '*(GULP...)* 💦😰',
    accent: '#93c5fd',
  },
  {
    start: F.puck2Start,
    end: F.puck2End,
    text: 'ZİL ÇALDI! 1. RAUNTTA TYSON İLK BALYOZU YAPIŞTIRDI!',
    accent: '#f87171',
  },
  {
    start: F.scream1Start,
    end: F.scream1End,
    speaker: 'SERGEN YALÇIN',
    text: 'AAAHHH!! AAAHHH!! 😭🥊',
    accent: '#fde047',
  },
  {
    start: F.puck3Start,
    end: F.puck3End,
    text: '2. RAUNTTA TYSON ACIMIYOR, SERGEN KÖŞEDE DAĞILDI!',
    accent: '#fb923c',
  },
  {
    start: F.scream2Start,
    end: F.scream2End,
    speaker: 'SERGEN YALÇIN',
    text: 'AAAHHH!! OH BU NEYMİŞ YA BÖYLE?! 💀',
    accent: '#fde047',
  },
  {
    start: F.puck4Start,
    end: F.puck4End,
    text: '3. RAUNTTA SERGEN TERİNİ SİLDİ VE EFSANE KOZUNU ÇIKARDI!',
    accent: '#38bdf8',
  },
  {
    start: F.denizliStart,
    end: F.denizliEnd + 10,
    speaker: 'SERGEN YALÇIN ⚡',
    text: "EN GÜZEL FRİKİK, DENİZLİ'YE ATTIĞIM FRİKİK GOLÜ!",
    accent: '#facc15',
  },
  {
    start: F.puck5Start,
    end: F.puck5End + 35,
    speaker: '3. RAUNT NAKAVT! 🏆',
    text: 'DENİZLİ FRİKİĞİ EFEKTİYLE TEK KROŞEDE NAKAVT! 3. RAUNTTA İNDİRDİ! 🥊🔥',
    accent: '#facc15',
  },
];

/* -------------------------------------------------------------------------- */
/*  MAIN REMOTION COMPOSITION (`MikeTysonVsSergen`)                           */
/* -------------------------------------------------------------------------- */

export const MikeTysonVsSergen: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();

  const activeCaption = CAPTIONS.find((c) => frame >= c.start && frame <= c.end);
  const popScale = activeCaption
    ? spring({
        frame: frame - activeCaption.start,
        fps,
        config: {damping: 14, stiffness: 280, mass: 0.68},
      })
    : 1;

  // Cinematic White-Gold KO Impact Flash right at koImpactF (F.koHookStart + 19)!
  const koImpactF = F.koHookStart + 19;
  const koFlashOpacity =
    frame >= koImpactF && frame < koImpactF + 14
      ? (1 - (frame - koImpactF) / 14) * 0.72
      : 0;

  // Giant "K.O.!!" Pop Banner
  const showKoBanner = frame >= koImpactF + 8 && frame < F.puck5Start + 40;
  const koBannerSpring = showKoBanner
    ? spring({
        frame: frame - (koImpactF + 8),
        fps,
        config: {damping: 10, stiffness: 300, mass: 0.6},
      })
    : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#05070e'}}>
      {/* FULL-BLEED 9:16 3D CANVAS — ZERO BLACK BARS */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        dpr={[1, 1.5]}
        camera={{fov: 45, near: 0.1, far: 160, position: [0, 2.2, 8.2]}}
      >
        <TysonSergenStage3D frame={frame} fps={fps} />
      </ThreeCanvas>

      {/* AUDIO LAYERS — ZERO DEAD AIR, ZERO OVERLAP WITH SPOKEN LINES */}
      {/* SCENE 1: FACE-OFF */}
      <Sequence from={F.puck1Start} durationInFrames={F.puck1End - F.puck1Start + 6}>
        <Audio src={staticFile('audio/tyson_vs_sergen/puck_01_intro.wav')} volume={0.98} />
      </Sequence>
      <Sequence from={F.sergenFoStart} durationInFrames={F.sergenFoEnd - F.sergenFoStart + 4}>
        <Audio src={staticFile('audio/tyson_vs_sergen/real_sergen_indiririm.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.candasFoStart} durationInFrames={F.candasFoEnd - F.candasFoStart + 4}>
        <Audio src={staticFile('audio/tyson_vs_sergen/real_candas_tyson.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.tysonFoStart} durationInFrames={F.tysonFoEnd - F.tysonFoStart + 4}>
        <Audio src={staticFile('audio/tyson_vs_sergen/real_tyson_contract.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.sweatStart} durationInFrames={46}>
        <Audio src={staticFile('audio/tyson_vs_sergen/sfx_sweat_gulp.wav')} volume={0.72} />
      </Sequence>

      {/* SCENE 2: ROUND 1 (ZERO OVERLAP between Bell -> Puck -> Punch -> Scream!) */}
      <Sequence from={F.bell1Start} durationInFrames={36}>
        <Audio src={staticFile('audio/tyson_vs_sergen/sfx_bell_round.wav')} volume={0.62} />
      </Sequence>
      <Sequence from={F.puck2Start} durationInFrames={F.puck2End - F.puck2Start + 2}>
        <Audio src={staticFile('audio/tyson_vs_sergen/puck_02_r1.wav')} volume={0.98} />
      </Sequence>
      <Sequence from={F.punch1Start} durationInFrames={22}>
        <Audio src={staticFile('audio/tyson_vs_sergen/sfx_punch_heavy.wav')} volume={0.88} />
      </Sequence>
      <Sequence from={F.scream1Start} durationInFrames={F.scream1End - F.scream1Start + 2}>
        <Audio src={staticFile('audio/tyson_vs_sergen/real_sergen_scream1.wav')} volume={1.0} />
      </Sequence>

      {/* SCENE 3: ROUND 2 */}
      <Sequence from={F.puck3Start} durationInFrames={F.puck3End - F.puck3Start + 2}>
        <Audio src={staticFile('audio/tyson_vs_sergen/puck_03_r2.wav')} volume={0.98} />
      </Sequence>
      <Sequence from={F.punch2Start} durationInFrames={22}>
        <Audio src={staticFile('audio/tyson_vs_sergen/sfx_punch_heavy.wav')} volume={0.88} />
      </Sequence>
      <Sequence from={F.scream2Start} durationInFrames={F.scream2End - F.scream2Start + 2}>
        <Audio src={staticFile('audio/tyson_vs_sergen/real_sergen_scream2.wav')} volume={1.0} />
      </Sequence>

      {/* SCENE 4: ROUND 3 + DENİZLİ FREE KICK + THUNDER KO HOOK (ZERO OVERLAP!) */}
      <Sequence from={F.bell3Start} durationInFrames={36}>
        <Audio src={staticFile('audio/tyson_vs_sergen/sfx_bell_round.wav')} volume={0.6} />
      </Sequence>
      <Sequence from={F.puck4Start} durationInFrames={F.puck4End - F.puck4Start + 2}>
        <Audio src={staticFile('audio/tyson_vs_sergen/puck_04_r3.wav')} volume={0.98} />
      </Sequence>
      <Sequence from={F.denizliStart} durationInFrames={F.denizliEnd - F.denizliStart + 2}>
        <Audio src={staticFile('audio/tyson_vs_sergen/real_sergen_denizli.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.koHookStart} durationInFrames={82}>
        <Audio src={staticFile('audio/tyson_vs_sergen/sfx_ko_hook.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={F.koBellStart} durationInFrames={42}>
        <Audio src={staticFile('audio/tyson_vs_sergen/sfx_bell_ko.wav')} volume={0.65} />
      </Sequence>
      <Sequence from={F.puck5Start} durationInFrames={F.puck5End - F.puck5Start + 2}>
        <Audio src={staticFile('audio/tyson_vs_sergen/puck_05_ko.wav')} volume={0.98} />
      </Sequence>
      <Sequence from={F.crowdRoarStart} durationInFrames={154}>
        <Audio src={staticFile('audio/tyson_vs_sergen/real_crowd_sergen_roar.wav')} volume={0.62} />
      </Sequence>

      {/* WHITE-GOLD KO IMPACT FLASH */}
      {koFlashOpacity > 0 && (
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle, #fef08a 0%, #ffffff 100%)',
            opacity: koFlashOpacity,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* TOP PPV LIVE BADGE */}
      <AbsoluteFill
        style={{
          justifyContent: 'flex-start',
          alignItems: 'center',
          paddingTop: 68,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(153,27,27,0.92), rgba(15,23,42,0.92))',
            border: '3px solid #facc15',
            borderRadius: 999,
            padding: '10px 32px',
            boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
            color: '#facc15',
            fontFamily: '"Montserrat", "Arial Black", sans-serif',
            fontWeight: 900,
            fontSize: 30,
            letterSpacing: 1.5,
          }}
        >
          {frame < F.s1End ? 'PPV FACE-OFF • CANLI' : 'TYSON vs SERGEN • PPV'}
        </div>
      </AbsoluteFill>

      {/* GIANT K.O.!! POPUP BANNER */}
      {showKoBanner && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            paddingBottom: 320,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              transform: `scale(${0.5 + koBannerSpring * 0.62}) rotate(-6deg)`,
              color: '#facc15',
              fontFamily: '"Montserrat", "Arial Black", sans-serif',
              fontWeight: 900,
              fontSize: 152,
              WebkitTextStroke: '9px #991b1b',
              textShadow: '0 18px 42px rgba(0,0,0,0.85)',
              letterSpacing: 4,
            }}
          >
            K.O.!!
          </div>
        </AbsoluteFill>
      )}

      {/* BOTTOM VIRAL SUBTITLES */}
      {activeCaption && (
        <AbsoluteFill
          style={{
            justifyContent: 'flex-end',
            alignItems: 'center',
            paddingBottom: 220,
            paddingLeft: 50,
            paddingRight: 50,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              transform: `scale(${0.86 + popScale * 0.14})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              maxWidth: '94%',
            }}
          >
            {activeCaption.speaker && (
              <div
                style={{
                  background: '#dc2626',
                  color: '#ffffff',
                  fontFamily: '"Montserrat", "Arial Black", sans-serif',
                  fontWeight: 900,
                  fontSize: 26,
                  padding: '6px 22px',
                  borderRadius: 999,
                  letterSpacing: 1.2,
                  boxShadow: '0 6px 16px rgba(0,0,0,0.45)',
                }}
              >
                {activeCaption.speaker}
              </div>
            )}
            <div
              style={{
                background: 'rgba(9, 13, 24, 0.88)',
                border: `4px solid ${activeCaption.accent ?? '#facc15'}`,
                borderRadius: 24,
                padding: '18px 28px',
                color: activeCaption.accent ?? '#ffffff',
                fontFamily: '"Montserrat", "Arial Black", sans-serif',
                fontWeight: 900,
                fontSize: 42,
                lineHeight: 1.18,
                textAlign: 'center',
                textShadow: '0 4px 14px rgba(0,0,0,0.85)',
                boxShadow: '0 14px 36px rgba(0,0,0,0.55)',
              }}
            >
              {activeCaption.text}
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
