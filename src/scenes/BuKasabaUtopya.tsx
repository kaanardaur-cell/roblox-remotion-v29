import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import timelineJson from '../../public/audio/utopya_kasaba/timeline_data.json';
import voRmsJson from '../../public/audio/utopya_kasaba/vo_rms.json';
import {SuburbanTownV14} from '../locations/SuburbanTownV14';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {
  BoxingRing3D,
  BugSprayCan3D,
  MilanBoulevardSet3D,
  UtopyaCharacter3D,
  ViralBug3D,
  type UtopyaFaceParams,
} from '../props/UtopyaKasabaProps3D';

const TIMELINE = timelineJson as {
  fps: number;
  totalSec: number;
  totalFrames: number;
  durations: Record<string, number>;
  frames: {
    vo1Start: number;
    vo1End: number;
    sergenStart: number;
    sergenEnd: number;
    candasStart: number;
    candasEnd: number;
    scene1End: number;
    vo2Start: number;
    vo2End: number;
    spray1Start: number;
    spray1End: number;
    spray2Start: number;
    spray2End: number;
    spray3Start: number;
    spray3End: number;
    scene2End: number;
    vo3Start: number;
    vo3End: number;
    englishmanStart: number;
    englishmanEnd: number;
  };
};

const F = TIMELINE.frames;
const RMS_MAP = voRmsJson as Record<string, number[]>;

export const BU_KASABA_UTOPYA_FPS = 60;
export const BU_KASABA_UTOPYA_DURATION = TIMELINE.totalFrames;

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
  const cyc = (t + seed) % 3.3;
  if (cyc < 0.065) return cyc / 0.065;
  if (cyc < 0.14) return 1 - (cyc - 0.065) / 0.075;
  return 0;
}

function sampleRms(clip: string, localFrame: number): number {
  const arr = RMS_MAP[clip];
  if (!arr || localFrame < 0 || localFrame >= arr.length) return 0;
  return arr[localFrame] ?? 0;
}

function makeFace(overrides: Partial<UtopyaFaceParams> = {}): UtopyaFaceParams {
  return {
    smile: 0.05,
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

const UtopyaStage3D: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const t = frame / fps;

  const isScene1 = frame < F.scene1End;
  const isScene2 = frame >= F.scene1End && frame < F.scene2End;
  const isScene3 = frame >= F.scene2End;

  // --- Lip-sync RMS values ---
  const sergenRms =
    frame >= F.sergenStart && frame <= F.sergenEnd
      ? sampleRms('sergen_indiririm', frame - F.sergenStart)
      : 0;
  const candasRms =
    frame >= F.candasStart && frame <= F.candasEnd
      ? sampleRms('candas_tyson', frame - F.candasStart)
      : 0;

  let irfanRms = 0;
  if (frame >= F.spray1Start && frame <= F.spray1End) {
    irfanRms = sampleRms('irfan_golle', frame - F.spray1Start);
  } else if (frame >= F.spray2Start && frame <= F.spray2End) {
    irfanRms = sampleRms('irfan_golle', frame - F.spray2Start);
  } else if (frame >= F.spray3Start && frame <= F.spray3End) {
    irfanRms = sampleRms('irfan_golle', frame - F.spray3Start);
  }

  // --- Scene 2 Spray Intensities & Bug Flip Progress ---
  const spray1Burst =
    smoothstep(F.spray1Start - 12, F.spray1Start - 2, frame) *
    (1 - smoothstep(F.spray1Start + 36, F.spray1Start + 54, frame));
  const spray2Burst =
    smoothstep(F.spray2Start - 12, F.spray2Start - 2, frame) *
    (1 - smoothstep(F.spray2Start + 36, F.spray2Start + 54, frame));
  const spray3Burst =
    smoothstep(F.spray3Start - 12, F.spray3Start - 2, frame) *
    (1 - smoothstep(F.spray3Start + 36, F.spray3Start + 54, frame));
  const activeSpray = Math.max(spray1Burst, spray2Burst, spray3Burst);

  const bug1Sprayed = smoothstep(F.spray1Start + 4, F.spray1Start + 44, frame);
  const bug2Sprayed = smoothstep(F.spray2Start + 4, F.spray2Start + 44, frame);
  const bug3Sprayed = smoothstep(F.spray3Start + 4, F.spray3Start + 44, frame);

  // İrfan Can starts centered during vo2 intro, then steps cleanly to Bug 1 -> Bug 2 -> Bug 3!
  const step0to1 = smoothstep(F.spray1Start - 34, F.spray1Start - 10, frame);
  const step1to2 = smoothstep(F.spray1End - 8, F.spray2Start - 10, frame);
  const step2to3 = smoothstep(F.spray2End - 8, F.spray3Start - 10, frame);
  const irfanX = lerp(lerp(lerp(0.0, -1.25, step0to1), 0.0, step1to2), 1.25, step2to3);
  const irfanMoving =
    (step0to1 > 0.02 && step0to1 < 0.98) ||
    (step1to2 > 0.02 && step1to2 < 0.98) ||
    (step2to3 > 0.02 && step2to3 < 0.98);
  const irfanWalkPhase = irfanMoving ? Math.sin(t * 14) : 0;

  // --- Scene 3 Fatih Terim Milan Walk + Background Chaos ---
  const s3LocalT = Math.max(0, (frame - F.scene2End) / fps);
  const fatihZ = lerp(-3.0, 4.4, clamp01(s3LocalT / 16.5));
  const fatihStride = Math.sin(s3LocalT * 4.6); // Unhurried, calm Milanese stroll rhythm!
  const fatihSideGlance = Math.sin(s3LocalT * 1.15) * 0.28;

  // Background chaos loop positions behind Fatih Terim!
  const chaosCycle = (s3LocalT * 0.55) % 2;
  const chaseDir = chaosCycle < 1 ? 1 : -1;
  const chaseU = chaosCycle < 1 ? chaosCycle : 2 - chaosCycle;
  const sergenChaseX = lerp(-3.6, 3.6, chaseU);
  const tysonChaseX = sergenChaseX - chaseDir * 1.35;
  const candasChaseX = tysonChaseX - chaseDir * 1.15;
  const irfanChaosX = Math.sin(s3LocalT * 1.65) * 2.4;

  // --- Dynamic Camera Rig per Scene ---
  let camPos: [number, number, number] = [0, 2.8, 8.6];
  let camLook: [number, number, number] = [0, 2.35, 0];
  let camFov = 44;

  if (isScene1) {
    if (frame < F.sergenStart) {
      const p = smoothstep(0, F.sergenStart, frame);
      camPos = [Math.sin(t * 0.8) * 0.22, lerp(3.05, 2.85, p), lerp(10.6, 9.5, p)];
      camLook = [0, 2.32, 0.1];
      camFov = 45;
    } else if (frame < F.candasStart) {
      // Heroic tight push-in onto Sergen Yalçın so his face, goatee & BJK #10 SERGEN jersey pop crystal-clear!
      const p = smoothstep(F.sergenStart, F.sergenStart + 18, frame);
      const microShake = Math.sin(t * 12) * 0.03 * sergenRms;
      camPos = [lerp(0.1, 1.12, p) + microShake, lerp(2.85, 2.74, p), lerp(9.2, 4.95, p)];
      camLook = [lerp(0.0, 1.52, p), 2.52, 0.16];
      camFov = 42;
    } else {
      // Crisp close-up reaction cut to Referee Candaş Tolga Işık!
      const p = smoothstep(F.candasStart, F.candasStart + 14, frame);
      camPos = [0.0, 2.76, lerp(5.1, 4.5, p)];
      camLook = [0.0, 2.56, 0.38];
      camFov = 42;
    }
  } else if (isScene2) {
    if (frame < F.spray1Start - 22) {
      // Wide street establishing shot of all 3 viral bugs + centered İrfan Can + Mascot
      const p = smoothstep(F.scene1End, F.spray1Start - 22, frame);
      camPos = [Math.sin(t * 1.1) * 0.18, lerp(2.45, 2.22, p), lerp(8.1, 7.2, p)];
      camLook = [0.15, 1.35, 0.55];
      camFov = 45;
    } else {
      // Tracks smoothly with İrfan Can as he blasts Bug 1 -> Bug 2 -> Bug 3!
      const shake = activeSpray * Math.sin(t * 42) * 0.045;
      camPos = [irfanX * 0.55 + shake, 2.15, 6.2];
      camLook = [irfanX * 0.78, 1.32, 0.65];
      camFov = 44;
    }
  } else if (isScene3) {
    // Cinematic Milan Edit tracking camera gliding smoothly ahead of Fatih Terim — shows FULL chaos behind!
    const cineSway = Math.sin(s3LocalT * 1.3) * 0.22;
    const zoomIn = smoothstep(F.englishmanStart, F.englishmanStart + 90, frame);
    camPos = [cineSway, lerp(2.15, 2.02, zoomIn), fatihZ + lerp(6.6, 5.85, zoomIn)];
    camLook = [0, 1.72, fatihZ - 0.8];
    camFov = 45;
  }

  // --- Scene 1 Character Poses ---
  const tysonBob = Math.sin(t * 7.4);
  const tysonJab =
    frame > F.sergenStart + 95 && frame < F.candasStart
      ? Math.max(0, Math.sin((t - 7.5) * 10))
      : 0;
  const sergenPoint = smoothstep(F.sergenStart, F.sergenStart + 14, frame);
  const candasShock = smoothstep(F.candasStart, F.candasStart + 12, frame);
  const candasStepZ = lerp(-0.55, 0.42, candasShock);

  return (
    <>
      <CameraRig pos={camPos} lookAt={camLook} fov={camFov} />

      {/* Warm Golden Utopia Daylight + Dramatic Arena Key Lighting */}
      <ambientLight intensity={isScene1 ? 0.72 : 0.85} color="#fff7ed" />
      <directionalLight
        position={[8, 14, 10]}
        intensity={isScene3 ? 1.55 : 1.35}
        color={isScene3 ? '#fde68a' : '#fffbeb'}
        castShadow
      />
      <directionalLight position={[-8, 9, -6]} intensity={0.55} color="#bae6fd" />
      {isScene1 && (
        <pointLight position={[0, 5.2, 0.5]} intensity={2.4} distance={14} color="#fef3c7" />
      )}

      {/* Existing V14 Sunlit Utopia Suburban Town Backdrop */}
      <SuburbanTownV14 frame={frame} mood="goldenDay" showCar={false} />

      {/* ================================================================== */}
      {/* SCENE 1: BOXING RING — MIKE TYSON vs SERGEN YALÇIN + REF CANDAŞ    */}
      {/* ================================================================== */}
      {isScene1 && (
        <group>
          <BoxingRing3D position={[0, 0, 0]} />

          {/* MIKE TYSON (Left Fighter, Bald + Tribal Tattoo + Red Gloves — clean spacing!) */}
          <UtopyaCharacter3D
            style="mike_tyson"
            position={[-1.62, 0.88 + Math.abs(tysonBob) * 0.04, 0.14]}
            rotation={[0, 0.36, 0]}
            boxingGloves="red"
            torsoPitch={0.08}
            torsoYaw={tysonBob * 0.12 + tysonJab * 0.22}
            headYaw={-0.12}
            headPitch={-0.06}
            lArmPitch={-1.15 - tysonJab * 0.5}
            lArmRoll={0.14}
            lElbowPitch={-1.25 + tysonJab * 0.75}
            rArmPitch={-1.22}
            rArmRoll={-0.16}
            rElbowPitch={-1.35}
            face={makeFace({
              smile: -0.65,
              browFurrow: 0.92,
              browL: -0.35,
              browR: -0.35,
              squint: 0.35,
              eyeX: 0.45,
              blink: evalBlink(t, 0.4),
              mouthOpen: tysonJab * 0.55 + (frame > F.sergenStart + 70 ? 0.22 : 0.05),
              mouthWidth: 0.2,
            })}
          />
          <GroundedShadow position={[-1.62, 0.9, 0.14]} radius={0.72} opacity={0.42} />

          {/* REFEREE CANDAŞ TOLGA IŞIK (Center, Clean Zero-Collision Referee Stance!) */}
          <UtopyaCharacter3D
            style="candas_tolga"
            position={[0, 0.88, candasStepZ]}
            rotation={[0, 0, 0]}
            torsoYaw={Math.sin(t * 2.4) * 0.05}
            headYaw={
              frame >= F.sergenStart && frame < F.candasStart
                ? 0.42
                : Math.sin(t * 5.0) * 0.08 * candasShock
            }
            lArmPitch={lerp(-0.42, -1.25, candasShock) + candasRms * 0.22}
            lArmRoll={lerp(0.18, 0.28, candasShock)}
            lElbowPitch={lerp(-0.35, -0.75, candasShock)}
            rArmPitch={lerp(-0.42, -1.25, candasShock) + candasRms * 0.22}
            rArmRoll={lerp(-0.18, -0.28, candasShock)}
            rElbowPitch={lerp(-0.35, -0.75, candasShock)}
            face={makeFace({
              smile: candasShock > 0.3 ? -0.15 : 0.12,
              eyeWide: lerp(0.22, 0.88, candasShock),
              browL: lerp(0.2, 0.85, candasShock),
              browR: lerp(0.2, 0.85, candasShock),
              eyeX: frame >= F.sergenStart && frame < F.candasStart ? 0.55 : 0,
              blink: evalBlink(t, 1.3),
              mouthOpen: candasRms * 0.92,
              mouthWidth: 0.15,
            })}
          />
          <GroundedShadow position={[0, 0.9, candasStepZ]} radius={0.62} opacity={0.38} />

          {/* SERGEN YALÇIN (Right Fighter, BJK #10 + White Boxing Gloves + Cocky Smirk!) */}
          <UtopyaCharacter3D
            style="sergen_yalcin"
            position={[1.62, 0.88, 0.14]}
            rotation={[0, -0.36, 0]}
            boxingGloves="white"
            torsoPitch={-0.04}
            torsoYaw={-0.08 + Math.sin(t * 3.1) * 0.06}
            headYaw={lerp(0.08, 0.22, sergenPoint)}
            headRoll={Math.sin(t * 4.5) * 0.06 * sergenRms}
            lArmPitch={-0.65}
            lArmRoll={0.14}
            lElbowPitch={-0.85}
            rArmPitch={lerp(-0.75, -1.38, sergenPoint) + sergenRms * 0.18}
            rArmRoll={lerp(-0.12, -0.18, sergenPoint)}
            rElbowPitch={lerp(-0.9, -0.28, sergenPoint)}
            face={makeFace({
              smile: 0.55,
              squint: 0.24,
              browL: 0.42,
              browR: -0.12,
              eyeX: -0.45,
              blink: evalBlink(t, 2.1),
              mouthOpen: sergenRms * 0.95,
              mouthWidth: 0.25,
            })}
          />
          <GroundedShadow position={[1.62, 0.9, 0.14]} radius={0.66} opacity={0.4} />

          {/* OFFICIAL CHANNEL MASCOT AT RINGSIDE (Cleanly Framed Lower-Left Ringside Host!) */}
          {frame < F.sergenStart + 10 && (
            <group position={[-1.45, 0, 4.15]} rotation={[0, 0.52, 0]}>
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                scale={0.64}
                position={[0, 0, 0]}
                pose="talk"
                mood="shocked"
                mouthOpen={
                  frame >= F.vo1Start && frame <= F.vo1End
                    ? sampleRms('vo_01_intro', frame - F.vo1Start) * 0.9
                    : 0
                }
                speechGestures={frame >= F.vo1Start && frame <= F.vo1End}
              />
              <GroundedShadow position={[0, 0.02, 0]} radius={0.6} opacity={0.35} />
            </group>
          )}
        </group>
      )}

      {/* ================================================================== */}
      {/* SCENE 2: VIRAL GIANT BUGS vs İRFAN CAN KAHVECİ (BÖCEK İLACI!)      */}
      {/* ================================================================== */}
      {isScene2 && (
        <group>
          {/* 3 GIANT VIRAL DANCING BUGS LINED UP ON THE STREET */}
          <ViralBug3D
            position={[-1.25, 0, 1.38]}
            rotation={[0, 0.22, 0]}
            scale={0.92}
            time={t}
            seed={0.7}
            sprayedProgress={bug1Sprayed}
          />
          <ViralBug3D
            position={[0.0, 0, 1.52]}
            rotation={[0, 0, 0]}
            scale={0.98}
            time={t}
            seed={2.4}
            sprayedProgress={bug2Sprayed}
          />
          <ViralBug3D
            position={[1.25, 0, 1.38]}
            rotation={[0, -0.22, 0]}
            scale={0.92}
            time={t}
            seed={4.1}
            sprayedProgress={bug3Sprayed}
          />

          {/* İRFAN CAN KAHVECİ (FB #17, Light Stubble, Aiming 3D Böcek İlacı Spray Can!) */}
          <UtopyaCharacter3D
            style="irfan_can"
            position={[irfanX, 0, -0.22]}
            rotation={[0, 0, 0]}
            torsoPitch={activeSpray * 0.14}
            headPitch={activeSpray * 0.18}
            headYaw={Math.sin(t * 3.5) * 0.08}
            lArmPitch={-0.35}
            lArmRoll={0.22}
            lElbowPitch={-0.65}
            rArmPitch={-1.35 + activeSpray * 0.12}
            rArmRoll={-0.08}
            rElbowPitch={-0.16}
            lLegPitch={irfanWalkPhase * 0.45}
            rLegPitch={-irfanWalkPhase * 0.45}
            rightHandNode={<BugSprayCan3D sprayIntensity={activeSpray} time={t} />}
            face={makeFace({
              smile: 0.48,
              squint: 0.18 + activeSpray * 0.2,
              browL: 0.15,
              browR: 0.25,
              eyeY: -0.25,
              blink: evalBlink(t, 0.9),
              mouthOpen: irfanRms * 0.96,
              mouthWidth: 0.22,
            })}
          />
          <GroundedShadow position={[irfanX, 0.02, -0.22]} radius={0.68} opacity={0.42} />

          {/* OFFICIAL CHANNEL MASCOT REACTING IN SHOCK ON SIDEWALK */}
          <group position={[1.72, 0, -0.15]} rotation={[0, -0.52, 0]}>
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              scale={0.64}
              position={[0, 0, 0]}
              pose={frame < F.spray1Start ? 'shocked' : 'idle'}
              mood={frame < F.spray1Start ? 'shocked' : 'happy'}
            />
            <GroundedShadow position={[0, 0.02, 0]} radius={0.58} opacity={0.35} />
          </group>
        </group>
      )}

      {/* ================================================================== */}
      {/* SCENE 3: FATİH TERİM MİLANO WALK (ENGLISHMAN IN NEW YORK + KAOS!)  */}
      {/* ================================================================== */}
      {isScene3 && (
        <group>
          <MilanBoulevardSet3D />

          {/* İMPARATOR FATİH TERİM — CALM BOSS WALK IGNORING ALL CHAOS! */}
          <UtopyaCharacter3D
            style="fatih_terim"
            position={[0, Math.abs(fatihStride) * 0.045, fatihZ]}
            rotation={[0, 0, 0]}
            torsoYaw={fatihStride * 0.04}
            headYaw={fatihSideGlance}
            headPitch={-0.03}
            lArmPitch={-fatihStride * 0.28}
            lArmRoll={0.08}
            lElbowPitch={-0.14}
            rArmPitch={fatihStride * 0.28}
            rArmRoll={-0.08}
            rElbowPitch={-0.14}
            lLegPitch={fatihStride * 0.42}
            rLegPitch={-fatihStride * 0.42}
            face={makeFace({
              smile: 0.14,
              squint: 0.2,
              browL: 0.08,
              browR: 0.16,
              eyeX: fatihSideGlance * 1.4,
              blink: evalBlink(t, 1.8),
              mouthOpen: 0,
            })}
          />
          <GroundedShadow position={[0, 0.03, fatihZ]} radius={0.72} opacity={0.44} />

          {/* --- ABSURD CHAOS ERUPTING BEHIND FATİH TERİM! --- */}
          {/* 1. Sergen Yalçın sprinting for his life waving white gloves! */}
          <UtopyaCharacter3D
            style="sergen_yalcin"
            position={[sergenChaseX, Math.abs(Math.sin(t * 15)) * 0.2, fatihZ - 4.4]}
            rotation={[0, chaseDir > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
            boxingGloves="white"
            torsoPitch={0.22}
            lArmPitch={-2.2 + Math.sin(t * 18) * 0.45}
            rArmPitch={-2.2 - Math.sin(t * 18) * 0.45}
            lLegPitch={Math.sin(t * 16) * 0.85}
            rLegPitch={-Math.sin(t * 16) * 0.85}
            face={makeFace({eyeWide: 0.9, mouthOpen: 0.78, browL: 0.7, browR: 0.7})}
          />

          {/* 2. Mike Tyson furiously chasing Sergen throwing punches! */}
          <UtopyaCharacter3D
            style="mike_tyson"
            position={[tysonChaseX, Math.abs(Math.sin(t * 15 + 1.2)) * 0.18, fatihZ - 4.4]}
            rotation={[0, chaseDir > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
            boxingGloves="red"
            torsoPitch={0.26}
            lArmPitch={-1.45 + Math.sin(t * 20) * 0.55}
            rArmPitch={-1.45 - Math.sin(t * 20) * 0.55}
            lElbowPitch={-0.6}
            rElbowPitch={-0.6}
            lLegPitch={Math.sin(t * 16 + 1) * 0.85}
            rLegPitch={-Math.sin(t * 16 + 1) * 0.85}
            face={makeFace({smile: -0.8, browFurrow: 1.0, mouthOpen: 0.65})}
          />

          {/* 3. Referee Candaş Tolga Işık running after them waving arms! */}
          <UtopyaCharacter3D
            style="candas_tolga"
            position={[candasChaseX, Math.abs(Math.sin(t * 14 + 2.4)) * 0.15, fatihZ - 4.9]}
            rotation={[0, chaseDir > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
            torsoPitch={0.16}
            lArmPitch={-2.4}
            rArmPitch={-2.4}
            lLegPitch={Math.sin(t * 15 + 2) * 0.75}
            rLegPitch={-Math.sin(t * 15 + 2) * 0.75}
            face={makeFace({eyeWide: 0.85, mouthOpen: 0.55, browL: 0.6, browR: 0.6})}
          />

          {/* 4. İrfan Can Kahveci spraying nonstop neon mist at flying giant viral bugs! */}
          <UtopyaCharacter3D
            style="irfan_can"
            position={[irfanChaosX, 0, fatihZ - 6.6]}
            rotation={[0, Math.cos(s3LocalT * 1.65) > 0 ? 0.5 : -0.5, 0]}
            rArmPitch={-1.75}
            rElbowPitch={-0.12}
            lLegPitch={Math.sin(t * 14) * 0.6}
            rLegPitch={-Math.sin(t * 14) * 0.6}
            rightHandNode={<BugSprayCan3D sprayIntensity={0.85} time={t} />}
            face={makeFace({smile: 0.6, mouthOpen: 0.35})}
          />

          {/* 5. Two Giant Viral Bugs Flying & Spinning Wildly in the Air Behind Fatih Terim! */}
          <ViralBug3D
            position={[-2.1 + Math.sin(s3LocalT * 2.1) * 0.9, 2.3 + Math.sin(s3LocalT * 4.5) * 0.55, fatihZ - 5.4]}
            rotation={[s3LocalT * 2.5, s3LocalT * 3.8, 0]}
            scale={0.85}
            time={t}
            seed={1.1}
            sprayedProgress={0.85}
          />
          <ViralBug3D
            position={[2.0 + Math.cos(s3LocalT * 2.4) * 0.85, 2.6 + Math.cos(s3LocalT * 4.1) * 0.5, fatihZ - 5.8]}
            rotation={[-s3LocalT * 2.2, -s3LocalT * 3.4, 0]}
            scale={0.85}
            time={t}
            seed={3.3}
            sprayedProgress={0.85}
          />

          {/* 6. Official Channel Mascot on Milan Sidewalk Watching in Pure Disbelief */}
          <group position={[2.25, 0.16, fatihZ - 2.3]} rotation={[0, -0.7, 0]}>
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              scale={0.64}
              position={[0, 0, 0]}
              pose="shocked"
              mood="shocked"
            />
          </group>
        </group>
      )}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/*  VIRAL CAPTIONS & MILAN HEADER OVERLAY                                     */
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
    start: F.vo1Start,
    end: F.vo1Start + 194,
    text: 'RİNGDE MIKE TYSON vs SERGEN YALÇIN • HAKEM CANDAŞ TOLGA IŞIK!',
    accent: '#f87171',
  },
  {
    start: F.vo1Start + 195,
    end: F.vo1End,
    text: 'BU KASABA ÜTOPYA KASABASI!',
    accent: '#facc15',
  },
  {
    start: F.sergenStart,
    end: F.sergenStart + 115,
    speaker: 'SERGEN YALÇIN',
    text: 'İNDİRİRİM ONU 3. RAUNTTA!',
    accent: '#ffffff',
  },
  {
    start: F.sergenStart + 116,
    end: F.sergenEnd,
    speaker: 'SERGEN YALÇIN',
    text: 'VALLAHİ İNDİRİRİM ONU, YAŞLI O ZATEN BİRAZ!',
    accent: '#fde047',
  },
  {
    start: F.candasStart,
    end: F.candasEnd + 8,
    speaker: 'HAKEM CANDAŞ TOLGA IŞIK',
    text: 'İNDİRİRİM ONU DEDİĞİ ADAM MIKE TYSON YANİ!',
    accent: '#38bdf8',
  },
  {
    start: F.vo2Start,
    end: F.vo2Start + 102,
    text: 'DERKEN SOKAĞI VİRAL BÖCEKLER BASTI!',
    accent: '#a3e635',
  },
  {
    start: F.vo2Start + 103,
    end: F.vo2End,
    text: 'İRFAN CAN KAHVECİ BÖCEK İLACINI KAPTI!',
    accent: '#facc15',
  },
  {
    start: F.spray1Start,
    end: F.spray1End,
    speaker: 'İRFAN CAN KAHVECİ (PŞŞŞT!)',
    text: 'GOLLE UYANDIRMAK İSTİYORUM ONLARI YA!',
    accent: '#fde047',
  },
  {
    start: F.spray2Start,
    end: F.spray2End,
    speaker: 'İRFAN CAN KAHVECİ (PŞŞŞT!)',
    text: 'GOLLE UYANDIRMAK İSTİYORUM ONLARI YA!',
    accent: '#a3e635',
  },
  {
    start: F.spray3Start,
    end: F.spray3End,
    speaker: 'İRFAN CAN KAHVECİ (PŞŞŞT!)',
    text: 'GOLLE UYANDIRMAK İSTİYORUM ONLARI YA!',
    accent: '#fde047',
  },
  {
    start: F.vo3Start,
    end: F.vo3End,
    text: 'ETRAF YIKILIRKEN FATİH TERİM MİLANO SOKAKLARINDA GİBİ KİMSEYİ UMURSAMADAN GEZİYOR!',
    accent: '#93c5fd',
  },
  {
    start: F.englishmanStart + 35,
    end: F.englishmanEnd - 15,
    speaker: 'İMPARATOR • MİLANO MODU',
    text: "I'M AN ENGLISHMAN IN NEW YORK...",
    accent: '#fef08a',
  },
];

/* -------------------------------------------------------------------------- */
/*  MAIN REMOTION COMPOSITION (`BuKasabaUtopya`)                              */
/* -------------------------------------------------------------------------- */

export const BuKasabaUtopya: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();

  const activeCaption = CAPTIONS.find((c) => frame >= c.start && frame <= c.end);
  const popScale = activeCaption
    ? spring({
        frame: frame - activeCaption.start,
        fps,
        config: {damping: 14, stiffness: 260, mass: 0.7},
      })
    : 1;

  // Background town BGM muted cleanly during real clips & Sting track!
  const isRealVoice =
    (frame >= F.sergenStart - 8 && frame <= F.candasEnd + 15) ||
    (frame >= F.spray1Start - 12 && frame <= F.spray3End + 15) ||
    frame >= F.englishmanStart - 12;
  const townBgmVol = isRealVoice ? 0 : 0.14;

  // Smooth volume ramp for Sting - Englishman In New York
  const engVol = interpolate(
    frame,
    [F.englishmanStart, F.vo3End + 12, F.englishmanEnd - 30, F.englishmanEnd],
    [0.24, 0.88, 0.88, 0.0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  // Subtle Milan aesthetic top stamp during Scene 3
  const milanBadgeOpacity = interpolate(
    frame,
    [F.scene2End + 10, F.scene2End + 36],
    [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      {/* FULL-BLEED 9:16 3D CANVAS — ZERO BLACK BARS */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        dpr={[1, 1.5]}
        camera={{fov: 44, near: 0.1, far: 160, position: [0, 2.8, 8.6]}}
      >
        <UtopyaStage3D frame={frame} fps={fps} />
      </ThreeCanvas>

      {/* AUDIO TRACKS */}
      {/* Classic Town BGM (ONLY under narrator lines, 0 during real internet audio!) */}
      <Audio
        src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')}
        volume={townBgmVol}
        loop
      />

      {/* Scene 1 SFX & Real Broadcast Clips */}
      <Sequence from={0} durationInFrames={70}>
        <Audio src={staticFile('audio/utopya_kasaba/sfx_boxing_bell.wav')} volume={0.68} />
      </Sequence>
      <Sequence from={F.vo1Start} durationInFrames={F.vo1End - F.vo1Start + 10}>
        <Audio src={staticFile('audio/utopya_kasaba/vo_01_intro.wav')} volume={0.96} />
      </Sequence>
      <Sequence from={F.sergenStart} durationInFrames={F.sergenEnd - F.sergenStart + 8}>
        <Audio src={staticFile('audio/utopya_kasaba/sergen_indiririm.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.candasStart} durationInFrames={F.candasEnd - F.candasStart + 8}>
        <Audio src={staticFile('audio/utopya_kasaba/candas_tyson.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.candasEnd + 4} durationInFrames={45}>
        <Audio src={staticFile('audio/utopya_kasaba/sfx_ref_whistle.wav')} volume={0.55} />
      </Sequence>

      {/* Scene 2 Viral Bugs + 3x Spray Hiss + 3x Real İrfan Can Audio */}
      <Sequence from={F.vo2Start} durationInFrames={F.vo2End - F.vo2Start + 10}>
        <Audio src={staticFile('audio/utopya_kasaba/vo_02_bugs.wav')} volume={0.96} />
      </Sequence>
      <Sequence from={F.vo2Start + 8} durationInFrames={110}>
        <Audio src={staticFile('audio/utopya_kasaba/sfx_bug_buzz.wav')} volume={0.28} />
      </Sequence>

      {/* Spray #1 + Real İrfan Can */}
      <Sequence from={Math.max(0, F.spray1Start - 10)} durationInFrames={36}>
        <Audio src={staticFile('audio/utopya_kasaba/sfx_spray_hiss.wav')} volume={0.78} />
      </Sequence>
      <Sequence from={F.spray1Start} durationInFrames={F.spray1End - F.spray1Start + 6}>
        <Audio src={staticFile('audio/utopya_kasaba/irfan_golle.wav')} volume={1.0} />
      </Sequence>

      {/* Spray #2 + Real İrfan Can */}
      <Sequence from={Math.max(0, F.spray2Start - 10)} durationInFrames={36}>
        <Audio src={staticFile('audio/utopya_kasaba/sfx_spray_hiss.wav')} volume={0.78} />
      </Sequence>
      <Sequence from={F.spray2Start} durationInFrames={F.spray2End - F.spray2Start + 6}>
        <Audio src={staticFile('audio/utopya_kasaba/irfan_golle.wav')} volume={1.0} />
      </Sequence>

      {/* Spray #3 + Real İrfan Can */}
      <Sequence from={Math.max(0, F.spray3Start - 10)} durationInFrames={36}>
        <Audio src={staticFile('audio/utopya_kasaba/sfx_spray_hiss.wav')} volume={0.78} />
      </Sequence>
      <Sequence from={F.spray3Start} durationInFrames={F.spray3End - F.spray3Start + 6}>
        <Audio src={staticFile('audio/utopya_kasaba/irfan_golle.wav')} volume={1.0} />
      </Sequence>

      {/* Scene 3 Fatih Terim Milan Walk + Sting - Englishman In New York */}
      <Sequence from={F.vo3Start} durationInFrames={F.vo3End - F.vo3Start + 10}>
        <Audio src={staticFile('audio/utopya_kasaba/vo_03_milan.wav')} volume={0.96} />
      </Sequence>
      <Sequence from={F.englishmanStart} durationInFrames={F.englishmanEnd - F.englishmanStart + 10}>
        <Audio src={staticFile('audio/utopya_kasaba/englishman_milan.wav')} volume={engVol} />
      </Sequence>

      {/* TOP BADGE (Clean, High-Contrast, Never Overlaps Faces) */}
      <AbsoluteFill
        style={{
          justifyContent: 'flex-start',
          alignItems: 'center',
          paddingTop: 72,
          pointerEvents: 'none',
        }}
      >
        {frame < F.scene2End ? (
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(15,23,42,0.88), rgba(30,41,59,0.88))',
              border: '3px solid #facc15',
              borderRadius: 999,
              padding: '12px 34px',
              boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
              color: '#facc15',
              fontFamily: '"Montserrat", "Arial Black", sans-serif',
              fontWeight: 900,
              fontSize: 34,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
            }}
          >
            ÜTOPYA KASABASI
          </div>
        ) : (
          <div
            style={{
              opacity: milanBadgeOpacity,
              background: 'rgba(15, 23, 42, 0.72)',
              border: '2px solid rgba(254, 240, 138, 0.85)',
              borderRadius: 16,
              padding: '12px 32px',
              color: '#fef9c3',
              fontFamily: 'Georgia, serif',
              fontStyle: 'italic',
              fontWeight: 700,
              fontSize: 34,
              letterSpacing: 3,
              boxShadow: '0 12px 32px rgba(0,0,0,0.4)',
            }}
          >
            MILANO • İMPARATOR
          </div>
        )}
      </AbsoluteFill>

      {/* BOTTOM VIRAL SUBTITLES (Safe Margin Above Shorts/Reels UI) */}
      {activeCaption && (
        <AbsoluteFill
          style={{
            justifyContent: 'flex-end',
            alignItems: 'center',
            paddingBottom: 220,
            paddingLeft: 56,
            paddingRight: 56,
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
                background: 'rgba(9, 13, 24, 0.84)',
                border: `4px solid ${activeCaption.accent ?? '#facc15'}`,
                borderRadius: 24,
                padding: '18px 30px',
                color: activeCaption.accent ?? '#ffffff',
                fontFamily: '"Montserrat", "Arial Black", sans-serif',
                fontWeight: 900,
                fontSize: 44,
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
