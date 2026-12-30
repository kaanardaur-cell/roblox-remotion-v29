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
import timelineJson from '../../public/audio/crush_meter_v27/timeline_data.json';
import voRmsJson from '../../public/audio/crush_meter_v27/vo_rms.json';
import {LivingTownWorldV21} from '../locations/LivingTownWorldV21';
import {WindTreeV21} from '../locations/LivingWorldPropsV21';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {ChannelGrowthOverlayV26} from '../components/ChannelGrowthOverlayV26';
import {YT_SHORTS_SAFE_ZONES} from '../config/channelProfilesV26';
import {
  CrushMeterActor3D,
  FloatingCrushMeter3D,
  HeartExplosionBurst3D,
  StreetCoffeeCart3D,
  type CrushFaceParams,
} from '../props/CrushMeterProps3D';

interface WordTiming {
  word: string;
  startFrame: number;
  endFrame: number;
}

interface ClipTiming {
  id: string;
  text: string;
  startFrame: number;
  endFrame: number;
  words: WordTiming[];
}

const TIMELINE = timelineJson as {
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  durations: Record<string, number>;
  frames: {
    vo_01_hook_start: number;
    vo_01_hook_end: number;
    vo_02_bro_start: number;
    vo_02_bro_end: number;
    boom12_f: number;
    vo_03_bro_punch_start: number;
    vo_03_bro_punch_end: number;
    vo_04_barista_start: number;
    vo_04_barista_end: number;
    baristaDrop_f: number;
    vo_05_crush_flex_start: number;
    vo_05_crush_flex_end: number;
    richFlex_f: number;
    richFail_f: number;
    vo_06_walkup_start: number;
    vo_06_walkup_end: number;
    heartbeat_f: number;
    vo_07_crush_cold_start: number;
    vo_07_crush_cold_end: number;
    bgmMuteStart: number;
    gasp_f: number;
    vo_08_twist_start: number;
    vo_08_twist_end: number;
    glitchStart_f: number;
    shatter_f: number;
    bgmMuteEnd: number;
    vo_09_crush_panic_start: number;
    vo_09_crush_panic_end: number;
    vo_10_fourth_wall_start: number;
    vo_10_fourth_wall_end: number;
    sunglassesGlint_f: number;
    viewerMeterPop_f: number;
  };
  clips: ClipTiming[];
};

const F = TIMELINE.frames;
const RMS_MAP = voRmsJson as Record<string, number[]>;

export const IN_THIS_TOWN_CRUSH_METER_FPS = 60;
export const IN_THIS_TOWN_CRUSH_METER_DURATION = TIMELINE.totalFrames;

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
  const cyc = (t + seed) % 3.2;
  if (cyc < 0.065) return cyc / 0.065;
  if (cyc < 0.14) return 1 - (cyc - 0.065) / 0.075;
  return 0;
}

function sampleRms(clip: string, localFrame: number): number {
  const arr = RMS_MAP[clip];
  if (!arr || localFrame < 0 || localFrame >= arr.length) return 0;
  return arr[localFrame] ?? 0;
}

function makeFace(overrides: Partial<CrushFaceParams> = {}): CrushFaceParams {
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
    blushLevel: 0,
    sweatLevel: 0,
    sweatTime: 0,
    heartEyes: 0,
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
/*  MAIN 3D STORY STAGE (SUNLIT PIXAR CHERRY-BLOSSOM TOWN)                    */
/* -------------------------------------------------------------------------- */

const CrushMeterStage3D: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const t = frame / fps;
  const gY = 0.015; // Exact central boulevard asphalt surface height

  // --- Act Boundaries ---
  const isAct1Hook = frame < F.vo_02_bro_start; // 0..312
  const isAct2Bro = frame >= F.vo_02_bro_start && frame < F.vo_04_barista_start; // 313..590
  const isAct3Barista = frame >= F.vo_04_barista_start && frame < F.vo_05_crush_flex_start; // 591..778
  const isAct4Flex = frame >= F.vo_05_crush_flex_start && frame < F.vo_06_walkup_start; // 779..1160
  const isAct5Cold = frame >= F.vo_06_walkup_start && frame < F.vo_08_twist_start; // 1161..1468
  const isAct6Twist = frame >= F.vo_08_twist_start && frame < F.vo_10_fourth_wall_start; // 1469..1903
  const isAct7Outro = frame >= F.vo_10_fourth_wall_start; // 1904..2151

  // --- Lip-Sync RMS Sampling ---
  const hookRms = sampleRms('vo_01_hook', frame - F.vo_01_hook_start);
  const broRms = sampleRms('vo_02_bro', frame - F.vo_02_bro_start);
  const broPunchRms = sampleRms('vo_03_bro_punch', frame - F.vo_03_bro_punch_start);
  const baristaRms = sampleRms('vo_04_barista', frame - F.vo_04_barista_start);
  const flexNarrRms = sampleRms('vo_05_crush_flex', frame - F.vo_05_crush_flex_start);
  const walkupRms = sampleRms('vo_06_walkup', frame - F.vo_06_walkup_start);
  const crushColdRms = sampleRms('vo_07_crush_cold', frame - F.vo_07_crush_cold_start);
  const twistRms = sampleRms('vo_08_twist', frame - F.vo_08_twist_start);
  const crushPanicRms = sampleRms('vo_09_crush_panic', frame - F.vo_09_crush_panic_start);
  const outroRms = sampleRms('vo_10_fourth_wall', frame - F.vo_10_fourth_wall_start);

  const mascotNarrRms = Math.max(
    hookRms,
    broPunchRms,
    baristaRms,
    flexNarrRms,
    walkupRms,
    twistRms,
    outroRms,
  );

  // --- Key Comedic Shake & Beat Progressions ---
  const boom12Shake =
    frame >= F.boom12_f && frame < F.boom12_f + 22
      ? Math.sin(t * 78) * 0.14 * (1 - (frame - F.boom12_f) / 22)
      : 0;
  const shatterShake =
    frame >= F.shatter_f && frame < F.shatter_f + 34
      ? Math.sin(t * 88) * 0.22 * (1 - (frame - F.shatter_f) / 34)
      : 0;
  const camShake = boom12Shake + shatterShake;

  // --- Dynamic 9:16 Viral Portrait Camera Choreography (Fresh cut every ~2.2s!) ---
  let camPos: [number, number, number] = [0, 1.95, 6.2];
  let camLook: [number, number, number] = [0, 1.72, 0];
  let camFov = 45;

  if (isAct1Hook) {
    // Act 1: Sunlit Sakura Boulevard Tracking Hook! ALL 4 characters & 3 meters cleanly inside 9:16!
    const p = smoothstep(0, F.vo_02_bro_start, frame);
    camPos = [Math.sin(t * 1.1) * 0.12, 2.24, lerp(7.9, 6.4, p)];
    camLook = [0, 1.96, lerp(-1.8, 0.2, p)];
    camFov = 46;
  } else if (isAct2Bro) {
    // Act 2: Fake Bro Exposed! Wide 2-shot -> snappy push-in with 12% meter cleanly in open air!
    if (frame < F.boom12_f) {
      const p = smoothstep(F.vo_02_bro_start, F.boom12_f, frame);
      camPos = [lerp(0.1, 0.25, p), 2.22, lerp(6.8, 6.2, p)];
      camLook = [lerp(0.05, 0.15, p), 2.08, 0.2];
      camFov = 45;
    } else {
      const p = smoothstep(F.boom12_f, F.vo_03_bro_punch_end, frame);
      camPos = [lerp(0.05, -0.05, p) + camShake, 2.24 + camShake * 0.5, lerp(6.4, 5.9, p)];
      camLook = [lerp(0.05, 0.0, p), 2.12, 0.2];
      camFov = 45;
    }
  } else if (isAct3Barista) {
    // Act 3: Sidewalk Sakura Coffee Cart Barista (-4%) with clean open air above cap!
    const p = smoothstep(F.vo_04_barista_start, F.vo_04_barista_end, frame);
    camPos = [lerp(1.25, 1.55, p), 2.22, lerp(5.9, 5.05, p)];
    camLook = [lerp(1.35, 1.55, p), 2.06, -0.5];
    camFov = 45;
  } else if (isAct4Flex) {
    // Act 4: Dream Crush & Rich Gold-Chain Flexer (3%) in Sakura Plaza!
    if (frame < F.richFlex_f) {
      const p = smoothstep(F.vo_05_crush_flex_start, F.richFlex_f, frame);
      camPos = [lerp(0.65, 0.1, p), 2.22, lerp(2.75, 3.35, p)];
      camLook = [lerp(0.7, 0.05, p), 2.08, -3.45];
      camFov = 45;
    } else {
      const p = smoothstep(F.richFlex_f, F.vo_05_crush_flex_end, frame);
      camPos = [lerp(0.08, 0.04, p), 2.24, lerp(3.45, 3.85, p)];
      camLook = [0.04, 2.12, -3.45];
      camFov = 46;
    }
  } else if (isAct5Cold) {
    // Act 5: Tense Walk-Up + Cold Rejection Close-Up + Music Silence Cut!
    if (frame < F.vo_07_crush_cold_start) {
      const p = smoothstep(F.vo_06_walkup_start, F.vo_07_crush_cold_start, frame);
      const hb = Math.sin((frame - F.heartbeat_f) * 0.42) > 0.7 ? 0.1 : 0;
      camPos = [lerp(-0.15, 0.08, p), 2.2, lerp(3.7, 3.05 - hb, p)];
      camLook = [lerp(0.0, 0.15, p), 2.08, -3.4];
      camFov = 45;
    } else {
      // Dramatic tight shot on icy Dream Crush + clear meter above bow!
      const p = smoothstep(F.vo_07_crush_cold_start, F.vo_08_twist_start, frame);
      camPos = [lerp(0.35, 0.08, p), 2.24, lerp(2.55, 3.25, p)];
      camLook = [lerp(0.45, 0.08, p), 2.14, -3.4];
      camFov = 45;
    }
  } else if (isAct6Twist) {
    // Act 6: GLITCH -> 999,999% EXPLOSION -> PANICKING BLUSH SPRINT DOWN OPEN STREET!
    if (frame < F.vo_09_crush_panic_start) {
      const p = smoothstep(F.vo_08_twist_start, F.shatter_f, frame);
      camPos = [0.08 + camShake, 2.26 + camShake * 0.5, lerp(3.35, 3.95, p)];
      camLook = [0.08, 2.16, -3.4];
      camFov = 46;
    } else {
      // Track Dream Crush covering face & sprinting straight down the clear sakura avenue!
      const p = smoothstep(F.vo_09_crush_panic_start, F.vo_10_fourth_wall_start, frame);
      camPos = [lerp(0.18, 0.95, p), 2.25, lerp(3.95, 2.8, p)];
      camLook = [lerp(0.48, 1.35, p), 2.08, lerp(-3.4, -7.8, p)];
      camFov = 46;
    }
  } else {
    // Act 7: Heroic Fourth-Wall Smug Sunglasses Drop — Open Sakura Sky Above Hair for YOU: 100%!
    const p = smoothstep(F.vo_10_fourth_wall_start, F.vo_10_fourth_wall_end, frame);
    camPos = [Math.sin(t * 1.4) * 0.05, 2.22, lerp(5.4, 4.8, p)];
    camLook = [0, 2.16, 0.2];
    camFov = 43;
  }

  // --- Act-Specific Dynamic Animations ---
  // Act 1 walk cycle
  const walkT = t * 7.2;
  const hookWalkZ = lerp(-2.1, 1.4, smoothstep(0, F.vo_02_bro_start, frame));

  // Act 2 Fake Bro state
  const broExposed = frame >= F.boom12_f;
  const broWave = !broExposed ? Math.sin(t * 14) * 0.35 : 0;

  // Act 3 Barista turn-away drop
  const baristaDropped = frame >= F.baristaDrop_f;
  const baristaTurn = smoothstep(F.baristaDrop_f - 6, F.baristaDrop_f + 14, frame);

  // Act 4 Rich Flexer flex -> devastated fail
  const flexActive = frame >= F.richFlex_f && frame < F.richFail_f;
  const flexFailed = frame >= F.richFail_f;

  // Act 5 Walk-up & Act 6 Panic Sprint (100% open boulevard lane — ZERO bystander collisions!)
  const walkUpP = smoothstep(F.vo_06_walkup_start, F.vo_07_crush_cold_start - 10, frame);
  const mascotPlazaX = isAct5Cold || isAct6Twist ? lerp(-1.75, -0.92, walkUpP) : -2.6;
  const isWalkingUp = isAct5Cold && walkUpP > 0.02 && walkUpP < 0.98;
  const coldRejected = frame >= F.bgmMuteStart && frame < F.shatter_f;

  // Act 6 Glitching -> 999,999% Mega Reveal -> Blushing Panic Sprint straight up open avenue!
  const isGlitching = frame >= F.glitchStart_f && frame < F.shatter_f;
  const isShattered = frame >= F.shatter_f;
  const shatterBurstP = clamp01((frame - F.shatter_f) / 48);
  const panicRunP = smoothstep(F.vo_09_crush_panic_start + 16, F.vo_10_fourth_wall_start - 6, frame);
  const crushRunX = isAct6Twist ? lerp(0.92, 1.65, panicRunP) : 0.92;
  const crushRunZ = isAct6Twist ? lerp(-3.4, -11.4, panicRunP) : -3.4;
  const isCrushRunning = isAct6Twist && panicRunP > 0.02;

  // Glitch Cycling Values for Dream Crush Meter!
  let crushMeterVal = '3%';
  let crushMeterSub = 'NOT IMPRESSED 💸';
  let crushMeterFill = 0.05;
  let crushMeterAccent = '#ef4444';
  let crushMeterMega = false;
  let crushMeterJitter = 0;

  if (isAct4Flex) {
    if (!flexFailed) {
      crushMeterVal = '???%';
      crushMeterSub = 'SCANNING...';
      crushMeterFill = 0.5 + Math.sin(t * 9) * 0.25;
      crushMeterAccent = '#facc15';
    } else {
      crushMeterVal = '3%';
      crushMeterSub = 'NOT IMPRESSED 💸';
      crushMeterFill = 0.05;
      crushMeterAccent = '#ef4444';
    }
  } else if (isAct5Cold) {
    if (frame < F.bgmMuteStart) {
      crushMeterVal = '???%';
      crushMeterSub = 'READING HEART...';
      crushMeterFill = 0.25 + Math.sin(t * 10) * 0.15;
      crushMeterAccent = '#38bdf8';
    } else {
      crushMeterVal = '0%';
      crushMeterSub = 'ICE COLD ❄️';
      crushMeterFill = 0.02;
      crushMeterAccent = '#94a3b8';
    }
  } else if (isAct6Twist) {
    if (isGlitching) {
      const glitchSeq = [
        {v: '0%', s: 'ERROR...', f: 0.04, c: '#94a3b8'},
        {v: '48%', s: 'OVERLOAD!', f: 0.48, c: '#facc15'},
        {v: '100%', s: 'WARNING!!', f: 1.0, c: '#f43f5e'},
        {v: '8,420%', s: 'MAX LIMIT!', f: 1.0, c: '#ec4899'},
        {v: 'ERR!!', s: 'SHATTERING!', f: 1.0, c: '#facc15'},
      ];
      const idx = Math.floor((frame - F.glitchStart_f) / 14) % glitchSeq.length;
      const g = glitchSeq[idx];
      crushMeterVal = g.v;
      crushMeterSub = g.s;
      crushMeterFill = g.f;
      crushMeterAccent = g.c;
      crushMeterJitter = 1.0;
    } else if (isShattered) {
      crushMeterVal = '999,999%';
      crushMeterSub = 'SECRETLY OBSESSED ❤️🔥';
      crushMeterFill = 1.0;
      crushMeterAccent = '#ec4899';
      crushMeterMega = true;
    }
  }

  // Act 7 Smug Sunglasses Slide Down Nose + Hand Reach!
  const glassesDrop = isAct7Outro
    ? smoothstep(F.sunglassesGlint_f - 4, F.sunglassesGlint_f + 22, frame)
    : 0;
  const glassesReach = isAct7Outro
    ? smoothstep(F.sunglassesGlint_f - 14, F.sunglassesGlint_f + 4, frame) *
      (1 - smoothstep(F.sunglassesGlint_f + 22, F.sunglassesGlint_f + 42, frame))
    : 0;

  return (
    <>
      <CameraRig pos={camPos} lookAt={camLook} fov={camFov} />

      {/* Warm Pixar-Grade Sunlit Cherry-Blossom Town World! */}
      <LivingTownWorldV21
        frame={frame}
        theme="cherryBlossomSpring"
        showTraffic={true}
        showAmbientPedestrians={true}
        showStringLights={true}
      />

      {/* Lush Midground Pink Sakura Trees Framing EVERY 9:16 Portrait Vista in Vibrant Cherry Blossoms! */}
      <WindTreeV21 frame={frame} position={[-4.5, 0, -14.8]} scale={1.48} seed={11} variant="sakura" />
      <WindTreeV21 frame={frame} position={[4.5, 0, -14.8]} scale={1.48} seed={12} variant="sakura" />

      {/* Subtle warm Pixar hero fill (prevents blown-out pale skin while keeping glossy eyes bright!) */}
      <ambientLight intensity={0.14} color="#fff7ed" />
      <directionalLight position={[4, 9, 8]} intensity={0.28} color="#fffbeb" />

      {/* ================================================================== */}
      {/* ACT 1: SUNLIT BOULEVARD HOOK — FLOATING METERS EVERYWHERE!         */}
      {/* ================================================================== */}
      {isAct1Hook && (
        <group>
          {/* Mascot strolling down the vibrant cherry-blossom street */}
          <CrushMeterActor3D
            style="mascot"
            position={[0, gY + Math.abs(Math.sin(walkT)) * 0.05, hookWalkZ]}
            rotation={[0, 0, 0]}
            lLegPitch={Math.sin(walkT) * 0.58}
            rLegPitch={-Math.sin(walkT) * 0.58}
            lArmPitch={-Math.sin(walkT) * 0.45}
            rArmPitch={Math.sin(walkT) * 0.45}
            headYaw={Math.sin(t * 2.2) * 0.12}
            face={makeFace({
              smile: 0.35,
              blink: evalBlink(t, 0.4),
              mouthOpen: mascotNarrRms * 0.9,
            })}
          />
          <GroundedShadow position={[0, gY + 0.01, hookWalkZ]} radius={0.62} opacity={0.36} />

          {/* Colorful Bustling Townsfolk with Glowing Floating Meters (100% Inside 9:16 Pyramid!) */}
          <group position={[-1.22, gY, -2.55]}>
            <CrushMeterActor3D
              style="townsfolk_a"
              rotation={[0, 0.25, 0]}
              lArmPitch={-0.3}
              rArmPitch={-1.8 + Math.sin(t * 9) * 0.25}
              face={makeFace({smile: 0.72, blink: evalBlink(t, 1.1)})}
            />
            <FloatingCrushMeter3D
              position={[0.14, 3.45, 0.16]}
              valueText="42%"
              subText="NEIGHBOR"
              fillRatio={0.42}
              accent="#facc15"
              scale={0.72}
              time={t}
            />
            <GroundedShadow position={[0, 0.01, 0]} radius={0.58} opacity={0.32} />
          </group>

          <group position={[1.24, gY, -2.85]}>
            <CrushMeterActor3D
              style="townsfolk_b"
              rotation={[0, -0.28, 0]}
              lArmPitch={-1.6 + Math.sin(t * 8 + 1) * 0.2}
              face={makeFace({smile: 0.8, blushLevel: 0.2, blink: evalBlink(t, 2.3)})}
            />
            <FloatingCrushMeter3D
              position={[-0.14, 3.45, 0.16]}
              valueText="68%"
              subText="CLASSMATE"
              fillRatio={0.68}
              accent="#22c55e"
              scale={0.72}
              time={t}
            />
            <GroundedShadow position={[0, 0.01, 0]} radius={0.56} opacity={0.32} />
          </group>

          <group position={[-0.08, gY, -5.65]}>
            <CrushMeterActor3D
              style="townsfolk_c"
              rotation={[0, 0.05, 0]}
              face={makeFace({smile: -0.35, browFurrow: 0.5, blink: evalBlink(t, 0.8)})}
            />
            <FloatingCrushMeter3D
              position={[0, 3.95, 0.16]}
              valueText="19%"
              subText="COWORKER"
              fillRatio={0.19}
              accent="#f97316"
              scale={0.86}
              time={t}
            />
          </group>
        </group>
      )}

      {/* ================================================================== */}
      {/* ACT 2: FAKE BEST FRIEND EXPOSED AT 12%!!                           */}
      {/* ================================================================== */}
      {isAct2Bro && (
        <group>
          {/* Mascot (Left — Zero Hand Overlap!) */}
          <CrushMeterActor3D
            style="mascot"
            position={[-0.92, gY, 0.2]}
            rotation={[0, 0.28, 0]}
            headYaw={broExposed ? 0.25 : 0.12}
            lArmPitch={broExposed ? -0.35 : -0.15}
            rArmPitch={-0.2}
            face={makeFace({
              smile: broExposed ? -0.25 : 0.2,
              browL: broExposed ? 0.45 : 0,
              browR: broExposed ? -0.2 : 0,
              eyeX: 0.45,
              blink: evalBlink(t, 0.6),
              mouthOpen: broPunchRms * 0.92,
            })}
          />
          <GroundedShadow position={[-0.92, gY + 0.01, 0.2]} radius={0.62} opacity={0.36} />

          {/* Fake Best Friend (Right) hyping up -> SWEATING FROZEN AT 12%!! */}
          <group position={[0.92, gY, 0.2]}>
            <CrushMeterActor3D
              style="fake_bro"
              rotation={[0, -0.28, 0]}
              torsoPitch={broExposed ? -0.08 : 0.08}
              lArmPitch={broExposed ? -0.65 : -1.55 + broWave}
              lArmRoll={0.22}
              rArmPitch={broExposed ? -0.65 : -1.85 - broWave}
              rArmRoll={-0.22}
              face={makeFace({
                smile: broExposed ? -0.35 : 0.95,
                eyeWide: broExposed ? 0.92 : 0.15,
                browL: broExposed ? 0.85 : 0.3,
                browR: broExposed ? 0.85 : 0.3,
                eyeX: broExposed ? -0.55 : -0.2,
                blink: evalBlink(t, 1.5),
                mouthOpen: broExposed ? 0.18 : broRms * 0.96,
                sweatLevel: broExposed ? 1.0 : 0,
                sweatTime: t,
              })}
            />
            <FloatingCrushMeter3D
              position={[-0.28, 3.48, 0.18]}
              valueText={broExposed ? '12%' : '???%'}
              subText={broExposed ? 'FAKE FRIEND 💀' : 'DAY ONE BRO'}
              fillRatio={broExposed ? 0.12 : 0.55 + Math.sin(t * 10) * 0.2}
              accent={broExposed ? '#ef4444' : '#facc15'}
              scale={broExposed ? 0.84 : 0.78}
              time={t}
              jitter={frame >= F.boom12_f && frame < F.boom12_f + 16 ? 0.9 : 0}
            />
            <GroundedShadow position={[0, 0.01, 0]} radius={0.62} opacity={0.36} />
          </group>
        </group>
      )}

      {/* ================================================================== */}
      {/* ACT 3: SIDEWALK SAKURA COFFEE CART BARISTA (-4%!!)                 */}
      {/* ================================================================== */}
      {isAct3Barista && (
        <group>
          <StreetCoffeeCart3D position={[3.35, gY, -1.75]} rotationY={-0.42} />

          {/* Mascot taking his iced latte (clean hand spacing!) */}
          <CrushMeterActor3D
            style="mascot"
            position={[0.42, gY, -0.25]}
            rotation={[0, 0.48, 0]}
            lArmPitch={-0.72}
            face={makeFace({
              smile: baristaDropped ? -0.2 : 0.35,
              blink: evalBlink(t, 0.9),
              mouthOpen: baristaRms * 0.9,
            })}
          />
          <GroundedShadow position={[0.42, gY + 0.01, -0.25]} radius={0.6} opacity={0.36} />

          {/* Barista smiling politely -> turning away with -4% pure hatred! */}
          <group position={[2.22, gY, -0.62]}>
            <CrushMeterActor3D
              style="barista"
              rotation={[0, lerp(-0.52, -1.25, baristaTurn), 0]}
              headYaw={lerp(0, 0.55, baristaTurn)}
              holdCoffee={true}
              rArmPitch={lerp(-1.05, -0.35, baristaTurn)}
              rElbowPitch={-0.35}
              face={makeFace({
                smile: baristaDropped ? -0.85 : 0.92,
                browFurrow: baristaDropped ? 0.95 : 0,
                squint: baristaDropped ? 0.45 : 0,
                eyeX: baristaDropped ? 0.5 : -0.15,
                blink: evalBlink(t, 1.9),
              })}
            />
            <FloatingCrushMeter3D
              position={[-0.28, 3.48, 0.18]}
              valueText={baristaDropped ? '-4%' : '65%'}
              subText={baristaDropped ? 'HATES HIS JOB 💀' : 'GREAT SERVICE!'}
              fillRatio={baristaDropped ? 0.03 : 0.65}
              accent={baristaDropped ? '#dc2626' : '#22c55e'}
              scale={baristaDropped ? 0.82 : 0.76}
              time={t}
              jitter={frame >= F.baristaDrop_f && frame < F.baristaDrop_f + 14 ? 0.75 : 0}
            />
            <GroundedShadow position={[0, 0.01, 0]} radius={0.6} opacity={0.36} />
          </group>
        </group>
      )}

      {/* ================================================================== */}
      {/* ACTS 4, 5 & 6: DREAM CRUSH PLAZA — FLEXER 3% -> COLD 0% -> 999,999% */}
      {/* ================================================================== */}
      {(isAct4Flex || isAct5Cold || isAct6Twist) && (
        <group>
          {/* Onlooker Crowd Safely Flanking Plaza Edges (100% CLEAR of Rich Flexer & Open Sprint Lane!) */}
          <CrushMeterActor3D
            style="townsfolk_a"
            position={[-3.38, gY, -5.25]}
            rotation={[0, 0.48, 0]}
            lArmPitch={isShattered ? -2.2 : -0.25}
            rArmPitch={isShattered ? -2.2 : -0.25}
            face={makeFace({
              smile: isShattered ? 0.2 : 0.1,
              eyeWide: isShattered || coldRejected ? 0.95 : 0.2,
              mouthOpen: isShattered ? 0.85 : coldRejected ? 0.45 : 0,
              blink: evalBlink(t, 2.1),
            })}
          />
          <CrushMeterActor3D
            style="townsfolk_b"
            position={[3.65, gY, -3.2]}
            rotation={[0, -0.58, 0]}
            lArmPitch={isShattered ? -2.3 : -0.25}
            rArmPitch={isShattered ? -2.3 : -0.25}
            face={makeFace({
              smile: isShattered ? 0.4 : 0.15,
              eyeWide: isShattered || coldRejected ? 0.95 : 0.2,
              mouthOpen: isShattered ? 0.88 : coldRejected ? 0.5 : 0,
              blink: evalBlink(t, 0.5),
            })}
          />

          {/* RICH GOLD-CHAIN FLEXER (Act 4 star -> stands stunned in background during Acts 5-6!) */}
          <group
            position={[
              isAct4Flex ? -0.95 : -2.45,
              gY,
              isAct4Flex ? -3.35 : -4.45,
            ]}
          >
            <CrushMeterActor3D
              style="rich_flexer"
              rotation={[0, 0.48, 0]}
              time={t}
              torsoPitch={flexActive ? -0.08 : 0.08}
              lArmPitch={flexActive ? -1.45 : isShattered ? -1.9 : -0.15}
              lArmRoll={flexActive ? 0.65 : 0.1}
              lElbowPitch={flexActive ? -1.55 : -0.15}
              rArmPitch={flexActive ? -1.45 : isShattered ? -1.9 : -0.15}
              rArmRoll={flexActive ? -0.65 : -0.1}
              rElbowPitch={flexActive ? -1.55 : -0.15}
              face={makeFace({
                smile: flexActive ? 0.9 : -0.75,
                eyeWide: flexFailed || isShattered ? 0.96 : 0,
                browL: flexFailed || isShattered ? 0.85 : 0.35,
                browR: flexFailed || isShattered ? 0.85 : -0.1,
                mouthOpen: isShattered ? 0.92 : flexFailed ? 0.65 : 0.1,
                sweatLevel: flexFailed || isShattered ? 0.95 : 0,
                sweatTime: t,
                blink: evalBlink(t, 1.3),
              })}
            />
            <GroundedShadow position={[0, 0.01, 0]} radius={0.62} opacity={0.36} />
          </group>

          {/* MASCOT PROTAGONIST WALKING UP (Acts 5 & 6) */}
          {(isAct5Cold || isAct6Twist) && (
            <group position={[mascotPlazaX, gY + (isWalkingUp ? Math.abs(Math.sin(walkT)) * 0.05 : 0), -3.35]}>
              <CrushMeterActor3D
                style="mascot"
                rotation={[0, 0.48, 0]}
                lLegPitch={isWalkingUp ? Math.sin(walkT) * 0.55 : 0}
                rLegPitch={isWalkingUp ? -Math.sin(walkT) * 0.55 : 0}
                lArmPitch={isShattered ? -1.35 : coldRejected ? 0.1 : -0.2}
                rArmPitch={isShattered ? -1.35 : coldRejected ? 0.1 : -0.2}
                torsoPitch={coldRejected ? 0.14 : isShattered ? -0.06 : 0}
                headPitch={coldRejected ? 0.2 : isShattered ? -0.18 : 0}
                face={makeFace({
                  smile: isShattered ? 0.85 : coldRejected ? -0.65 : 0.2,
                  eyeWide: isShattered ? 0.88 : 0,
                  blink: evalBlink(t, 0.7),
                  mouthOpen: Math.max(walkupRms, twistRms) * 0.9,
                })}
              />
              <GroundedShadow position={[0, 0.01, 0]} radius={0.62} opacity={0.36} />
            </group>
          )}

          {/* 10/10 DREAM CRUSH — ICY TSUNDERE -> 999,999% TOMATO-RED BLUSH PANIC SPRINT! */}
          <group
            position={[
              crushRunX,
              gY + (isCrushRunning ? Math.abs(Math.sin(t * 16)) * 0.1 : 0),
              crushRunZ,
            ]}
          >
            <CrushMeterActor3D
              style="dream_crush"
              rotation={[
                0,
                isCrushRunning ? lerp(-0.42, Math.PI, clamp01(panicRunP * 4)) : -0.42,
                0,
              ]}
              lLegPitch={isCrushRunning ? Math.sin(t * 18) * 0.75 : 0}
              rLegPitch={isCrushRunning ? -Math.sin(t * 18) * 0.75 : 0}
              // Covers her blushing face cleanly IN FRONT (+Z) with BOTH hands once shattered!!
              lArmPitch={
                isShattered
                  ? -1.85
                  : isAct5Cold && frame >= F.vo_07_crush_cold_start
                    ? -0.95
                    : -0.2
              }
              lArmRoll={isShattered ? -0.58 : isAct5Cold ? -0.45 : 0.08}
              lElbowPitch={isShattered ? -1.10 : -0.95}
              rArmPitch={
                isShattered
                  ? -1.85
                  : isAct5Cold && frame >= F.vo_07_crush_cold_start
                    ? -0.95
                    : -0.2
              }
              rArmRoll={isShattered ? 0.58 : isAct5Cold ? 0.45 : -0.08}
              rElbowPitch={isShattered ? -1.10 : -0.95}
              headPitch={isShattered ? 0.12 : 0}
              headYaw={isAct4Flex && flexFailed ? 0.25 : 0}
              face={makeFace({
                smile: isShattered ? -0.35 : -0.25,
                squint: isAct5Cold && !isShattered ? 0.38 : 0,
                eyeWide: isShattered ? 0.96 : 0,
                browFurrow: isAct5Cold && !isShattered ? 0.55 : 0,
                browL: isShattered ? 0.85 : 0,
                browR: isShattered ? 0.85 : 0,
                eyeX: isShattered ? -0.25 : -0.45,
                blink: evalBlink(t, 1.8),
                mouthOpen: Math.max(crushColdRms, crushPanicRms) * 0.96,
                blushLevel: isShattered ? 1.0 : isGlitching ? 0.55 : 0.12,
                sweatLevel: isShattered ? 1.0 : 0,
                sweatTime: t,
                heartEyes: isShattered ? 1.0 : 0,
              })}
            />

            {/* Floating Holographic Meter Cleanly Floating in Open Air & 100% Inside 9:16 Safe Margin! */}
            <FloatingCrushMeter3D
              position={[-0.28, 3.52, 0.18]}
              valueText={crushMeterVal}
              subText={crushMeterSub}
              fillRatio={crushMeterFill}
              accent={crushMeterAccent}
              scale={crushMeterMega ? 0.94 : 0.82}
              megaGlow={crushMeterMega}
              time={t}
              jitter={crushMeterJitter}
            />

            {/* 999,999% GLASS SHATTER & 12 GLOWING 3D HEARTS EXPLOSION! */}
            {isShattered && (
              <HeartExplosionBurst3D position={[0, 3.1, 0.22]} progress={shatterBurstP} />
            )}

            <GroundedShadow position={[0, 0.01, 0]} radius={0.56} opacity={0.34} />
          </group>
        </group>
      )}

      {/* ================================================================== */}
      {/* ACT 7: SMUG FOURTH-WALL SUNGLASSES DROP — "WHY IS YOURS 100%?"     */}
      {/* ================================================================== */}
      {isAct7Outro && (
        <group>
          <CrushMeterActor3D
            style="mascot"
            position={[0, gY, 0.2]}
            rotation={[0, 0, 0]}
            glassesDrop={glassesDrop}
            torsoPitch={0.04}
            headRoll={lerp(0, -0.06, glassesDrop)}
            rArmPitch={lerp(-0.2, -1.9, glassesReach)}
            rArmRoll={lerp(-0.08, 0.65, glassesReach)}
            rElbowPitch={lerp(-0.15, -1.0, glassesReach)}
            lArmPitch={-0.25}
            face={makeFace({
              smile: lerp(0.35, 0.92, glassesDrop),
              squint: 0.22,
              browL: lerp(0.1, 0.72, glassesDrop),
              browR: lerp(0.1, -0.18, glassesDrop),
              eyeX: 0,
              blink: evalBlink(t, 0.3),
              mouthOpen: outroRms * 0.94,
              mouthWidth: 0.22,
            })}
          />
          <GroundedShadow position={[0, gY + 0.01, 0.2]} radius={0.64} opacity={0.38} />
        </group>
      )}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/*  KINETIC WORD-HIGHLIGHTED VIRAL CAPTIONS (SAFE-ZONE VERIFIED)              */
/* -------------------------------------------------------------------------- */

const ViralCrushCaptions: React.FC<{frame: number}> = ({frame}) => {
  const activeClip = TIMELINE.clips.find(
    (c) => frame >= c.startFrame && frame <= c.endFrame + 2,
  );
  if (!activeClip) return null;

  // Group into crisp 3-word high-dopamine chunks so text NEVER wraps into giant walls!
  const chunkSize = 3;
  const words = activeClip.words;
  let activeWordIdx = words.findIndex((w) => frame >= w.startFrame && frame <= w.endFrame);
  if (activeWordIdx === -1) {
    activeWordIdx = frame < words[0].startFrame ? 0 : words.length - 1;
  }
  const chunkIdx = Math.floor(activeWordIdx / chunkSize);
  const chunkWords = words.slice(chunkIdx * chunkSize, (chunkIdx + 1) * chunkSize);

  const isCrushLine =
    activeClip.id === 'vo_07_crush_cold' || activeClip.id === 'vo_09_crush_panic';
  const isBroLine = activeClip.id === 'vo_02_bro';
  const highlightColor = isCrushLine
    ? '#f472b6'
    : isBroLine
      ? '#4ade80'
      : '#facc15';

  return (
    <div
      style={{
        position: 'absolute',
        bottom: YT_SHORTS_SAFE_ZONES.captionBottomPx,
        left: 52,
        right: 52,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 48,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '12px 16px',
          background: 'rgba(9, 13, 24, 0.72)',
          border: `3px solid ${highlightColor}`,
          borderRadius: 24,
          padding: '14px 26px',
          boxShadow: '0 12px 32px rgba(0,0,0,0.55)',
        }}
      >
        {chunkWords.map((w, i) => {
          const globalIdx = chunkIdx * chunkSize + i;
          const isNow = globalIdx === activeWordIdx;
          return (
            <span
              key={globalIdx}
              style={{
                fontFamily: '"Impact", "Arial Black", sans-serif',
                fontSize: isNow ? 58 : 50,
                fontWeight: 900,
                letterSpacing: 1.2,
                textTransform: 'uppercase',
                color: isNow ? highlightColor : '#ffffff',
                WebkitTextStroke: '3px #090d18',
                paintOrder: 'stroke fill',
                transform: isNow ? 'scale(1.06)' : 'scale(1)',
                lineHeight: 1.08,
                textShadow: '0 6px 14px rgba(0,0,0,0.85)',
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  MAIN EXPORTED COMPOSITION (`InThisTownCrushMeter`)                        */
/* -------------------------------------------------------------------------- */

export const InThisTownCrushMeter: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();

  // Impact flashes for 12% Boom & 999,999% Mega Shatter!
  const boom12Flash =
    frame >= F.boom12_f && frame < F.boom12_f + 10
      ? (1 - (frame - F.boom12_f) / 10) * 0.42
      : 0;
  const shatterFlash =
    frame >= F.shatter_f && frame < F.shatter_f + 16
      ? (1 - (frame - F.shatter_f) / 16) * 0.65
      : 0;

  // Giant 4th-Wall "YOU: 100% ❤️" Hologram Pop right in front of viewer's lens!
  const showViewerMeter = frame >= F.viewerMeterPop_f;
  const viewerPop = showViewerMeter
    ? spring({
        frame: Math.max(0, frame - F.viewerMeterPop_f),
        fps,
        config: {damping: 10, stiffness: 260, mass: 0.55},
        from: 0.35,
        to: 1.0,
      })
    : 0;

  // Top-Left Safe-Zone Dynamic HUD Reading!
  const hudState = (() => {
    if (frame >= F.viewerMeterPop_f) return {val: 'YOU: 100% ❤️', acc: '#ec4899', pulse: true};
    if (frame >= F.shatter_f) return {val: '999,999% 🔥', acc: '#ec4899', pulse: true};
    if (frame >= F.bgmMuteStart) return {val: '0% ❄️', acc: '#94a3b8', pulse: false};
    if (frame >= F.richFail_f) return {val: '3% 💸', acc: '#ef4444', pulse: true};
    if (frame >= F.baristaDrop_f) return {val: '-4% ☕', acc: '#dc2626', pulse: true};
    if (frame >= F.boom12_f) return {val: '12% 💀', acc: '#ef4444', pulse: true};
    return {val: 'SCANNING...', acc: '#facc15', pulse: false};
  })();

  return (
    <AbsoluteFill style={{backgroundColor: '#bae6fd'}}>
      {/* 1. Full-Bleed 1080x1920 60 FPS 3D World */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        dpr={1}
        gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.94}}
        style={{width: '100%', height: '100%'}}
      >
        <color attach="background" args={['#bae6fd']} />
        <CrushMeterStage3D frame={frame} fps={fps} />
      </ThreeCanvas>

      {/* 2. Viral Impact Flashes (Red on 12% Boom / Pink-Gold on 999,999% Shatter!) */}
      {boom12Flash > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(239, 68, 68, ${boom12Flash})`,
            pointerEvents: 'none',
            zIndex: 40,
          }}
        />
      )}
      {shatterFlash > 0.01 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle, rgba(250,204,21,${shatterFlash}) 0%, rgba(236,72,153,${shatterFlash * 0.85}) 65%, rgba(255,255,255,0) 100%)`,
            pointerEvents: 'none',
            zIndex: 41,
          }}
        />
      )}

      {/* 3. Fourth-Wall Viewer Meter Pop ("YOU: 100% ❤️" cleanly in open sky ABOVE Mascot hair!) */}
      {showViewerMeter && (
        <div
          style={{
            position: 'absolute',
            top: 282,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 46,
          }}
        >
          <div
            style={{
              transform: `scale(${viewerPop})`,
              background: 'rgba(15, 7, 26, 0.92)',
              border: '5px solid #ec4899',
              borderRadius: 30,
              padding: '16px 38px',
              boxShadow: '0 0 42px rgba(236, 72, 153, 0.78), 0 14px 30px rgba(0,0,0,0.65)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <span
              style={{
                fontFamily: '"Arial Black", sans-serif',
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: 2,
                color: '#fde047',
              }}
            >
              LIVE VIEWER SCAN 👀
            </span>
            <span
              style={{
                fontFamily: '"Impact", "Arial Black", sans-serif',
                fontSize: 66,
                fontWeight: 900,
                color: '#ffffff',
                letterSpacing: 1.5,
                lineHeight: 1.02,
                textShadow: '0 0 18px #ec4899',
              }}
            >
              YOU: 100% ❤️
            </span>
          </div>
        </div>
      )}

      {/* 4. YouTube Shorts Safe-Zone HUD, Brand Handle & High-Converting Subscribe End-Card */}
      <ChannelGrowthOverlayV26
        channel="townytinybabu"
        totalFrames={IN_THIS_TOWN_CRUSH_METER_DURATION}
        hudLabel="CRUSH METER"
        hudValue={hudState.val}
        hudAccent={hudState.acc}
        hudPulse={hudState.pulse}
        endCtaHeadline="SUB FOR PART 2 👇"
        endCtaSubline="COMMENT YOUR CRUSH'S %! ❤️"
        endCtaSeconds={3.8}
        showHandleWatermark={true}
      />

      {/* 5. Kinetic Word-Highlighted Viral Captions */}
      <ViralCrushCaptions frame={frame} />

      {/* 6. Signature BGM (`TEMPOREX - Numbers`) WITH HARD SILENCE CUT BEFORE 999,999% TWIST! */}
      <Audio
        src={staticFile('song/TEMPOREX - Numbers-(147k).mp3')}
        startFrom={180}
        volume={(f) => {
          if (f >= F.bgmMuteStart && f < F.bgmMuteEnd) return 0; // Dramatic comedic dead silence!
          if (f >= F.bgmMuteEnd && f < F.bgmMuteEnd + 8) return 0.25; // Slams back in on 999,999%!
          if (f > IN_THIS_TOWN_CRUSH_METER_DURATION - 18) {
            return lerp(0.22, 0.05, (f - (IN_THIS_TOWN_CRUSH_METER_DURATION - 18)) / 18);
          }
          return 0.22;
        }}
      />

      {/* 7. Multi-Voice Gemini 3.8 English Narration & Character Dialogue (Zero Overlap!) */}
      {TIMELINE.clips.map((c) => (
        <Sequence
          key={c.id}
          from={c.startFrame}
          durationInFrames={Math.max(1, c.endFrame - c.startFrame + 2)}
        >
          <Audio src={staticFile(`audio/crush_meter_v27/${c.id}.wav`)} volume={1.0} />
        </Sequence>
      ))}

      {/* 8. 9 Custom Punchy Viral SFX Hits Synced to Exact Visual Frames! */}
      <Sequence from={6} durationInFrames={24}>
        <Audio src={staticFile('audio/crush_meter_v27/sfx_chime_pop.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={F.boom12_f} durationInFrames={64}>
        <Audio src={staticFile('audio/crush_meter_v27/sfx_record_boom.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={F.baristaDrop_f} durationInFrames={36}>
        <Audio src={staticFile('audio/crush_meter_v27/sfx_wah_drop.wav')} volume={0.8} />
      </Sequence>
      <Sequence from={F.richFail_f - 22} durationInFrames={56}>
        <Audio src={staticFile('audio/crush_meter_v27/sfx_cash_fail.wav')} volume={0.78} />
      </Sequence>
      <Sequence from={F.heartbeat_f} durationInFrames={60}>
        <Audio src={staticFile('audio/crush_meter_v27/sfx_heartbeat.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={F.gasp_f} durationInFrames={30}>
        <Audio src={staticFile('audio/crush_meter_v27/sfx_crowd_gasp.wav')} volume={0.82} />
      </Sequence>
      <Sequence from={F.shatter_f - 50} durationInFrames={54}>
        <Audio src={staticFile('audio/crush_meter_v27/sfx_glitch_rise.wav')} volume={0.75} />
      </Sequence>
      <Sequence from={F.shatter_f} durationInFrames={84}>
        <Audio src={staticFile('audio/crush_meter_v27/sfx_shatter_mega.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.sunglassesGlint_f} durationInFrames={46}>
        <Audio src={staticFile('audio/crush_meter_v27/sfx_sunglasses_glint.wav')} volume={0.88} />
      </Sequence>
    </AbsoluteFill>
  );
};
