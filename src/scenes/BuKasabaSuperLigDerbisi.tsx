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
import timelineJson from '../../public/audio/superlig_derbi/timeline_data.json';
import voRmsJson from '../../public/audio/superlig_derbi/vo_rms.json';
import {SuburbanTownV14} from '../locations/SuburbanTownV14';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {SFX_FILES} from '../audio/SFXRegistry';
import {
  AutumnLeaf3D,
  InceBelliCay3D,
  LivingRoomTwistSet3D,
  Megaphone3D,
  MourinhoLaptop3D,
  PressConferenceDesk3D,
  RocketSoccerBall3D,
  StreetGoalAndBrazilBurst3D,
  SuperLigCharacter3D,
  type SuperLigFaceParams,
} from '../props/SuperLigDerbiProps3D';
import {
  PressConferenceRoom3D,
  SuperLigStadiumSet3D,
  TvFootballStudioSet3D,
} from '../props/SuperLigEnvironments3D';

const TIMELINE = timelineJson as {
  fps: number;
  totalSec: number;
  totalFrames: number;
  durations: Record<string, number>;
  frames: {
    ertemStart: number;
    ertemEnd: number;
    vo1Start: number;
    vo1End: number;
    s1End: number;
    ridvanStart: number;
    ridvanEnd: number;
    rocketStart: number;
    s2aEnd: number;
    vo2Start: number;
    vo2End: number;
    ermanStart: number;
    ermanEnd: number;
    s2End: number;
    vo3Start: number;
    vo3End: number;
    yilmazStart: number;
    yilmazEnd: number;
    s3aEnd: number;
    vo4Start: number;
    vo4End: number;
    mourinhoStart: number;
    mourinhoEnd: number;
    s3End: number;
    vo5Start: number;
    vo5End: number;
    terimStart: number;
    terimEnd: number;
    s4End: number;
    vo6Start: number;
    vo6End: number;
    huss1: number;
    huss2: number;
    huss3: number;
    s5aEnd: number;
    doorStart: number;
    vo7Start: number;
    vo7End: number;
  };
};

const F = TIMELINE.frames;
const RMS_MAP = voRmsJson as Record<string, number[]>;

export const BU_KASABA_SUPERLIG_DERBISI_FPS = 60;
export const BU_KASABA_SUPERLIG_DERBISI_DURATION = TIMELINE.totalFrames;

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

function makeFace(overrides: Partial<SuperLigFaceParams> = {}): SuperLigFaceParams {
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
    angerBlush: 0,
    sweatDrop: 0,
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

const SuperLigStage3D: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const t = frame / fps;

  const isS1 = frame < F.s1End;
  const isS2A = frame >= F.s1End && frame < F.s2aEnd;
  const isS2B = frame >= F.s2aEnd && frame < F.s2End;
  const isS3A = frame >= F.s2End && frame < F.s3aEnd;
  const isS3B = frame >= F.s3aEnd && frame < F.s3End;
  const isS4 = frame >= F.s3End && frame < F.s4End;
  const isS5A = frame >= F.s4End && frame < F.s5aEnd;
  const isS5B = frame >= F.s5aEnd;

  // --- Lip-Sync RMS Drivers ---
  const ridvanRms =
    frame >= F.ridvanStart && frame <= F.ridvanEnd
      ? sampleRms('meme_ridvan_gol', frame - F.ridvanStart)
      : 0;
  const ermanRms =
    frame >= F.ermanStart && frame <= F.ermanEnd
      ? sampleRms('meme_erman_penalti', frame - F.ermanStart)
      : 0;
  const yilmazRms =
    frame >= F.yilmazStart && frame <= F.yilmazEnd
      ? sampleRms('meme_yilmaz_yeter', frame - F.yilmazStart)
      : 0;
  const mourinhoRms =
    frame >= F.mourinhoStart && frame <= F.mourinhoEnd
      ? sampleRms('meme_mourinho_speak', frame - F.mourinhoStart)
      : 0;
  const terimRms =
    frame >= F.terimStart && frame <= F.terimEnd
      ? sampleRms('meme_terim_football', frame - F.terimStart)
      : 0;
  const vo6Rms =
    frame >= F.vo6Start && frame <= F.vo6End
      ? sampleRms('vo_06_huss', frame - F.vo6Start)
      : 0;

  // --- 3x HUSS Beat Envelope (Official 45-frame spacing!) ---
  const hussBeat1 =
    frame >= F.huss1 && frame < F.huss1 + 32 ? Math.sin(((frame - F.huss1) / 32) * Math.PI) : 0;
  const hussBeat2 =
    frame >= F.huss2 && frame < F.huss2 + 32 ? Math.sin(((frame - F.huss2) / 32) * Math.PI) : 0;
  const hussBeat3 =
    frame >= F.huss3 && frame < F.huss3 + 38 ? Math.sin(((frame - F.huss3) / 38) * Math.PI) : 0;
  const hussPulse = Math.max(hussBeat1, hussBeat2, hussBeat3);

  // --- Scene 1: Rainbow Flick + Brazil Explosion ---
  const flickP = smoothstep(0, 68, frame);
  const brazilPop = smoothstep(F.ertemStart, F.ertemStart + 18, frame);
  const s1BallY = 0.24 + Math.sin(flickP * Math.PI) * 2.55;
  const s1BallZ = lerp(0.5, -0.5, flickP);
  const s1DribblerX = lerp(-0.55, -0.08, flickP);

  // --- Scene 2A: Rıdvan "Gol Olur!" -> Instant Rocket Top-Corner Goal (starts cleanly at F.ridvanEnd!) ---
  const rocketP = smoothstep(F.ridvanEnd, F.ridvanEnd + 36, frame);
  const rocketBallPos: [number, number, number] = [
    lerp(-0.4, 1.55, rocketP),
    lerp(0.28, 2.25, rocketP) + Math.sin(rocketP * Math.PI) * 0.65,
    lerp(1.4, -4.65, rocketP),
  ];

  // --- Scene 2B: Single Leaf Falls -> 5-Roll Dive -> Erman Megaphone! ---
  const leafDropP = smoothstep(F.vo2Start, F.vo2Start + 72, frame);
  const leafPos: [number, number, number] = [
    -0.55 + Math.sin(t * 4.5) * 0.22 * (1 - leafDropP),
    lerp(3.8, 1.72, leafDropP),
    0.45,
  ];
  const diveP = smoothstep(F.vo2Start + 70, F.vo2Start + 145, frame);
  const diverRollZ = diveP * Math.PI * 3.0;
  const diverJumpY = Math.sin(diveP * Math.PI) * 0.95;
  const diverCenterY = 1.1 + diverJumpY * (1 - diveP * 0.45) - diveP * 0.62;
  const ermanSlideIn = smoothstep(F.ermanStart - 22, F.ermanStart + 8, frame);

  // --- Scene 3A: Yılmaz Vural Sideline Meltdown ---
  const yilmazRage = smoothstep(F.vo3Start, F.yilmazStart + 10, frame);
  const yilmazJump = Math.abs(Math.sin(t * 14)) * 0.38 * yilmazRage;
  const yilmazShake = Math.sin(t * 36) * 0.05 * (yilmazRms + yilmazRage * 0.35);

  // --- Scene 3B: José Mourinho Walks Forward & Holds Laptop to Lens! ---
  const mouWalkP = smoothstep(F.vo4Start, F.mourinhoStart - 8, frame);
  const mouLaptopShow =
    smoothstep(F.vo4Start + 35, F.mourinhoStart + 14, frame) *
    (1 - smoothstep(F.mourinhoStart + 125, F.mourinhoStart + 158, frame) * 0.62);
  const mouZ = lerp(-1.2, 0.45, mouWalkP);
  const mouWalkSwing = mouWalkP > 0.02 && mouWalkP < 0.98 ? Math.sin(t * 11) : 0;

  // --- Scene 4: Fatih Terim "What Can I Do Sometimes?" + Full Chaos Behind ---
  const terimShrug =
    smoothstep(F.terimStart + 12, F.terimStart + 45, frame) *
    (0.65 + 0.35 * Math.sin(t * 5.2));
  const s4Local = Math.max(0, (frame - F.s3End) / fps);
  const chaosX = Math.sin(s4Local * 1.9) * 1.4;

  // --- Scene 5B: Living Room Twist ---
  const doorOpenP = smoothstep(F.doorStart, F.doorStart + 28, frame);
  const coachesTurnP = smoothstep(F.vo7Start + 18, F.vo7Start + 42, frame);

  // --- Dynamic Cinematic Camera Choreography (Zero Cropped Heads or Props in 9:16!) ---
  let camPos: [number, number, number] = [0, 2.1, 7.6];
  let camLook: [number, number, number] = [0, 1.45, 0];
  let camFov = 45;

  if (isS1) {
    const p = smoothstep(0, F.s1End, frame);
    camPos = [lerp(0.15, -0.15, p), lerp(1.9, 2.08, p), lerp(7.8, 7.1, p)];
    camLook = [0.0, lerp(1.42, 1.55, p), -0.35];
    camFov = 46;
  } else if (isS2A) {
    if (frame < F.ridvanEnd) {
      // Crisp close-up on calm knowing Rıdvan Dilmen saying "Gol olur." (full duration!)
      const p = smoothstep(F.s1End, F.ridvanEnd, frame);
      camPos = [0.0, 2.05, lerp(5.2, 4.75, p)];
      camLook = [0.0, 1.82, 0.2];
      camFov = 42;
    } else {
      // Whip-pan to rocket top-corner goal!
      const p = smoothstep(F.ridvanEnd, F.s2aEnd, frame);
      camPos = [lerp(-0.2, 0.4, p), 1.95, lerp(6.2, 5.2, p)];
      camLook = [lerp(0.0, 1.0, p), 1.72, -3.4];
      camFov = 46;
    }
  } else if (isS2B) {
    if (frame < F.ermanStart - 8) {
      // Follow falling autumn leaf & ridiculous somersault dive inside stadium penalty box!
      camPos = [-0.45, 2.05, 6.4];
      camLook = [-0.45, 1.25, 0.3];
      camFov = 45;
    } else {
      // Clean 9:16 portrait punch-in on Erman Toroğlu in the VAR Studio (exact synced cut!)
      const p = smoothstep(F.ermanStart - 8, F.ermanStart + 16, frame);
      camPos = [lerp(0.1, 0.26, p), 1.98, lerp(5.9, 5.5, p)];
      camLook = [lerp(0.15, 0.28, p), 1.72, 0.35];
      camFov = 44;
    }
  } else if (isS3A) {
    // Energetic micro-shake handheld cam on Yılmaz Vural meltdown!
    camPos = [yilmazShake, 1.98 + yilmazShake * 0.5, 5.35];
    camLook = [0, 1.72, 0.2];
    camFov = 43;
  } else if (isS3B) {
    // Tight cinematic cold lens on José Mourinho holding 3D VAR laptop below chin (100% clear face & screen!)
    const p = smoothstep(F.vo4Start, F.mourinhoEnd, frame);
    camPos = [0, 1.96, lerp(6.0, 5.15, p)];
    camLook = [0, 1.66, mouZ + 0.2];
    camFov = 43;
  } else if (isS4) {
    // Slow 8-degree cinematic arc around unbothered Fatih Terim while chaos rages visibly behind!
    const arc = Math.sin(s4Local * 0.55) * 0.55;
    camPos = [arc, 2.12, 6.25];
    camLook = [0, 1.72, -0.2];
    camFov = 45;
  } else if (isS5A) {
    // Punch-zoom on our Official Channel Mascot hitting 3x HUSS!
    camPos = [0, 1.92, 5.65 - hussPulse * 0.85];
    camLook = [0, 1.56, 0.0];
    camFov = 43;
  } else if (isS5B) {
    // Wide warm Living Room Twist reveal — ALL 3 coaches, tea glasses, laptop, door & shocked mascot inside 9:16!
    const p = smoothstep(F.s5aEnd, F.vo7End, frame);
    camPos = [lerp(0.35, 0.0, p), 2.18, lerp(8.9, 7.9, p)];
    camLook = [0.05, 1.42, -0.25];
    camFov = 50;
  }

  const isBrazilWorld = isS1 && frame >= F.ertemStart + 6;
  const isRidvanStudio = isS2A && frame < F.ridvanEnd;
  const isErmanStudio = isS2B && frame >= F.ermanStart - 8;
  const isOutdoorTown = (isS1 && !isBrazilWorld) || isS5A;

  // Top-level THREE.Scene.background color (direct child of ThreeCanvas!)
  const activeBgColor = isOutdoorTown
    ? '#7dd3fc'
    : isBrazilWorld
      ? '#0284c7'
      : isRidvanStudio || isErmanStudio
        ? '#090d1a'
        : isS3A || isS3B
          ? '#090d1f'
          : isS4
            ? '#0b1120'
            : isS5B
              ? '#fef3c7'
              : '#1e3a8a';

  return (
    <>
      <color attach="background" args={[activeBgColor]} />
      <CameraRig pos={camPos} lookAt={camLook} fov={camFov} />

      {/* Dynamic Scene-Adaptive Cinema Lighting matching EACH real environment! */}
      <ambientLight
        intensity={
          isS5B
            ? 0.88
            : isRidvanStudio || isErmanStudio || isS4
              ? 0.84
              : isS3A || isS3B
                ? 0.80
                : 0.84
        }
        color={
          isS5B
            ? '#fef3c7'
            : isRidvanStudio
              ? '#bae6fd'
              : isErmanStudio
                ? '#fecaca'
                : isS3B
                  ? '#dbeafe'
                  : '#fff7ed'
        }
      />
      <directionalLight
        position={[8, 14, 10]}
        intensity={isS3A || isS3B ? 1.55 : isS5B ? 1.15 : 1.4}
        color={isBrazilWorld ? '#fef08a' : isS3A || isS3B ? '#f8fafc' : '#fffbeb'}
        castShadow
      />
      <directionalLight
        position={[-7, 8, -6]}
        intensity={0.62}
        color={
          isBrazilWorld
            ? '#4ade80'
            : isRidvanStudio
              ? '#38bdf8'
              : isErmanStudio
                ? '#facc15'
                : isS3A
                  ? '#fca5a5'
                  : '#bae6fd'
        }
      />
      {(isS3A || isS3B) && (
        <pointLight position={[0, 6.5, -2.5]} intensity={2.4} distance={18} color="#fef9c3" />
      )}
      {isS5B && <pointLight position={[0, 3.6, 1.2]} intensity={1.9} distance={12} color="#fde68a" />}

      {/* Suburban Town ONLY for pre-Brazil street kickoff & Mascot's street HUSS escape! */}
      {isOutdoorTown && <SuburbanTownV14 frame={frame} mood="goldenDay" showCar={false} />}

      {/* ================================================================== */}
      {/* SCENE 1: STREET KICKOFF -> REAL BRAZIL MARACANÃ CARNIVAL STADIUM!  */}
      {/* ================================================================== */}
      {isS1 && (
        <group>
          {isBrazilWorld ? (
            <SuperLigStadiumSet3D mode="brazil" showGoal time={t} />
          ) : (
            <StreetGoalAndBrazilBurst3D brazilIntensity={0} time={t} />
          )}
          <RocketSoccerBall3D position={[s1DribblerX, s1BallY, s1BallZ]} fireTrail={brazilPop * 0.6} time={t} />

          {/* Street Dribbler pulling off Rainbow Flick */}
          <SuperLigCharacter3D
            style="street_dribbler"
            position={[s1DribblerX, Math.abs(Math.sin(t * 9)) * 0.14, 0.4]}
            rotation={[0, 0.22, 0]}
            torsoYaw={Math.sin(t * 6) * 0.24}
            lArmPitch={-0.65}
            lArmRoll={0.35}
            rArmPitch={-0.65}
            rArmRoll={-0.35}
            lLegPitch={Math.sin(t * 10) * 0.75}
            rLegPitch={-Math.sin(t * 10) * 0.75}
            face={makeFace({smile: 0.9, squint: 0.35, blink: evalBlink(t, 0.2)})}
          />
          <GroundedShadow position={[s1DribblerX, 0.02, 0.4]} radius={0.65} opacity={0.4} />

          {/* Dazzled Defender falling backward (tight inside 9:16 left frustum!) */}
          <SuperLigCharacter3D
            style="leaf_diver"
            position={[-1.05, 0.18, -0.8]}
            rotation={[-brazilPop * 1.1, 0.4, brazilPop * 0.35]}
            lArmPitch={-2.2}
            rArmPitch={-2.2}
            face={makeFace({eyeWide: 0.95, mouthOpen: 0.7, browL: 0.8, browR: 0.8})}
          />

          {/* Official Channel Mascot shocked on the right sideline (100% clear of dribbler's face!) */}
          <group position={[1.28, 0, 0.25]} rotation={[0, -0.45, 0]}>
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              scale={0.64}
              position={[0, 0, 0]}
              pose="shocked"
              mood="shocked"
              mouthOpen={
                frame >= F.vo1Start && frame <= F.vo1End
                  ? sampleRms('vo_01_intro', frame - F.vo1Start) * 0.9
                  : 0.35
              }
            />
            <GroundedShadow position={[0, 0.02, 0]} radius={0.58} opacity={0.35} />
          </group>
        </group>
      )}

      {/* ================================================================== */}
      {/* SCENE 2A: REAL TV STUDIO (RIDVAN) -> FLOODLIT STADIUM ROCKET GOAL! */}
      {/* ================================================================== */}
      {isS2A && (
        <group>
          {isRidvanStudio ? (
            <>
              <TvFootballStudioSet3D mode="ridvan" />
              <SuperLigCharacter3D
                style="ridvan_dilmen"
                position={[0, 0, 0.2]}
                torsoYaw={Math.sin(t * 2.2) * 0.05}
                headYaw={0.08}
                lArmPitch={-0.75}
                lArmRoll={-0.24}
                lElbowPitch={-0.95}
                rArmPitch={-0.75}
                rArmRoll={0.24}
                rElbowPitch={-0.95}
                face={makeFace({
                  smile: 0.38,
                  squint: 0.25,
                  browL: 0.55,
                  browR: -0.05,
                  blink: evalBlink(t, 0.7),
                  mouthOpen: ridvanRms * 0.88,
                })}
              />
              <GroundedShadow position={[0, 0.02, 0.2]} radius={0.65} opacity={0.42} />
            </>
          ) : (
            <>
              <SuperLigStadiumSet3D mode="derbi" showGoal time={t} />
              <RocketSoccerBall3D position={rocketBallPos} fireTrail={1.0} time={t} />
              <SuperLigCharacter3D
                style="street_dribbler"
                position={[-0.75, 0, 1.55]}
                rotation={[0, Math.PI - 0.25, 0]}
                torsoPitch={0.18}
                rLegPitch={-1.15}
                lArmPitch={-0.8}
                rArmPitch={-0.8}
                face={makeFace({smile: 0.85, mouthOpen: 0.55})}
              />
            </>
          )}
        </group>
      )}

      {/* ================================================================== */}
      {/* SCENE 2B: STADIUM PENALTY BOX LEAF DIVE -> VAR STUDIO ERMAN HOCA!  */}
      {/* ================================================================== */}
      {isS2B && (
        <group>
          {!isErmanStudio ? (
            <>
              <SuperLigStadiumSet3D mode="derbi" showGoal time={t} />
              <AutumnLeaf3D position={leafPos} time={t} />

              {/* Leaf Victim doing 5 dramatic somersaults inside real stadium penalty box! */}
              <group
                position={[-0.45 - diveP * 0.65, diverCenterY, 0.35]}
                rotation={[diveP * 0.85, 0.25, diverRollZ]}
              >
                <SuperLigCharacter3D
                  style="leaf_diver"
                  position={[0, -1.1, 0]}
                  lArmPitch={-2.1}
                  rArmPitch={-2.1}
                  lLegPitch={0.5}
                  rLegPitch={-0.65}
                  face={makeFace({
                    smile: diveP > 0.75 ? 0.65 : -0.75,
                    eyeWide: 0.85,
                    mouthOpen: diveP < 0.75 ? 0.85 : 0.1,
                    browFurrow: diveP < 0.75 ? 0.9 : 0,
                  })}
                />
              </group>
            </>
          ) : (
            <>
              <TvFootballStudioSet3D mode="var" />
              <SuperLigCharacter3D
                style="erman_toroglu"
                position={[lerp(1.4, 0.28, ermanSlideIn), 0, 0.35]}
                rotation={[0, 0.04, 0]}
                torsoYaw={Math.sin(t * 7) * 0.08 * ermanRms}
                lArmPitch={-0.95 + ermanRms * 0.35}
                lArmRoll={0.32}
                rArmPitch={-1.22 + ermanRms * 0.1}
                rArmRoll={0.04}
                rElbowPitch={-0.18}
                rightHandNode={<Megaphone3D />}
                face={makeFace({
                  smile: -0.35,
                  browFurrow: 0.75,
                  browL: 0.35,
                  browR: 0.35,
                  eyeWide: 0.45,
                  blink: evalBlink(t, 1.5),
                  mouthOpen: ermanRms * 0.98,
                  mouthWidth: 0.3,
                })}
              />
              <GroundedShadow
                position={[lerp(1.4, 0.28, ermanSlideIn), 0.02, 0.35]}
                radius={0.68}
                opacity={0.42}
              />
            </>
          )}
        </group>
      )}

      {/* ================================================================== */}
      {/* SCENE 3A: REAL STADIUM TECHNICAL AREA & DUGOUT (YILMAZ VURAL!)     */}
      {/* ================================================================== */}
      {isS3A && (
        <group>
          <SuperLigStadiumSet3D mode="night" showGoal={false} showDugout time={t} />
          <SuperLigCharacter3D
            style="yilmaz_vural"
            position={[Math.sin(t * 8) * 0.32, yilmazJump, 0.35]}
            rotation={[0, Math.sin(t * 7) * 0.18, 0]}
            torsoPitch={0.14}
            headRoll={Math.sin(t * 18) * 0.14 * yilmazRage}
            lArmPitch={-2.35 + Math.sin(t * 22) * 0.55}
            lArmRoll={0.45}
            rArmPitch={-2.35 - Math.sin(t * 22) * 0.55}
            rArmRoll={-0.45}
            lLegPitch={Math.sin(t * 16) * 0.55}
            rLegPitch={-Math.sin(t * 16) * 0.55}
            face={makeFace({
              smile: -0.85,
              browFurrow: 1.0,
              eyeWide: 0.85,
              mouthOpen: Math.max(0.35 * yilmazRage, yilmazRms * 1.0),
              mouthWidth: 0.35,
              angerBlush: 0.92,
              sweatDrop: 0.88,
            })}
          />
          <GroundedShadow position={[Math.sin(t * 8) * 0.32, 0.02, 0.35]} radius={0.68} opacity={0.4} />
        </group>
      )}

      {/* ================================================================== */}
      {/* SCENE 3B: REAL NIGHT STADIUM TOUCHLINE & TV CAMERA (MOURINHO!)     */}
      {/* ================================================================== */}
      {isS3B && (
        <group>
          <SuperLigStadiumSet3D mode="night" showGoal={false} showBroadcastCam time={t} />
          <SuperLigCharacter3D
            style="jose_mourinho"
            position={[0, 0, mouZ]}
            rotation={[0, 0, 0]}
            headPitch={-0.02}
            headYaw={Math.sin(t * 1.8) * 0.07}
            lArmPitch={lerp(-0.35, -1.02, mouLaptopShow)}
            lArmRoll={lerp(0.08, -0.24, mouLaptopShow)}
            lElbowPitch={lerp(-0.22, -0.26, mouLaptopShow)}
            rArmPitch={lerp(-0.35, -1.02, mouLaptopShow)}
            rArmRoll={lerp(-0.08, 0.24, mouLaptopShow)}
            rElbowPitch={lerp(-0.22, -0.26, mouLaptopShow)}
            lLegPitch={mouWalkSwing * 0.45}
            rLegPitch={-mouWalkSwing * 0.45}
            rightHandNode={
              <group position={[0.34, 0.14, -0.16]}>
                <MourinhoLaptop3D scale={0.9} rotation={[1.18, 0, 0]} />
              </group>
            }
            face={makeFace({
              smile: -0.18,
              squint: 0.48,
              browFurrow: 0.42,
              browL: -0.15,
              browR: 0.18,
              blink: evalBlink(t, 2.2),
              mouthOpen: mourinhoRms * 0.85,
            })}
          />
          <GroundedShadow position={[0, 0.02, mouZ]} radius={0.66} opacity={0.42} />
        </group>
      )}

      {/* ================================================================== */}
      {/* SCENE 4: REAL PRESS CONFERENCE ROOM (FATİH TERİM + GLASS CHAOS!)   */}
      {/* ================================================================== */}
      {isS4 && (
        <group>
          <PressConferenceRoom3D time={t} />
          <PressConferenceDesk3D position={[0, 0.16, 1.05]} />

          {/* Unbothered Emperor Fatih Terim shrugging calmly on Press Stage! */}
          <SuperLigCharacter3D
            style="fatih_terim"
            position={[0, 0.16, 0.28]}
            headYaw={Math.sin(t * 2.2) * 0.14}
            headRoll={Math.sin(t * 3.1) * 0.08 * terimShrug}
            lArmPitch={-0.85 - terimShrug * 0.35}
            lArmRoll={0.42 + terimShrug * 0.42}
            lElbowPitch={-0.65}
            rArmPitch={-0.85 - terimShrug * 0.35}
            rArmRoll={-0.42 - terimShrug * 0.42}
            rElbowPitch={-0.65}
            face={makeFace({
              smile: 0.12,
              squint: 0.26,
              browL: 0.35 * terimShrug,
              browR: 0.35 * terimShrug,
              blink: evalBlink(t, 1.1),
              mouthOpen: terimRms * 0.92,
            })}
          />
          <GroundedShadow position={[0, 0.18, 0.28]} radius={0.68} opacity={0.42} />

          {/* --- FULL BACKGROUND CHAOS BEHIND PRESS ROOM GLASS WINDOW (z=-2.95 zero wall clipping!) --- */}
          <SuperLigCharacter3D
            style="yilmaz_vural"
            position={[chaosX, 0.25 + Math.abs(Math.sin(t * 15)) * 0.28, -2.95]}
            rotation={[0, Math.cos(s4Local * 1.9) > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
            lArmPitch={-2.3}
            rArmPitch={-2.3}
            lLegPitch={Math.sin(t * 16) * 0.85}
            rLegPitch={-Math.sin(t * 16) * 0.85}
            face={makeFace({angerBlush: 0.9, mouthOpen: 0.85, eyeWide: 0.85})}
          />
          <SuperLigCharacter3D
            style="erman_toroglu"
            position={[-1.25, 0.25, -2.95]}
            rotation={[0, 0.35, 0]}
            rArmPitch={-1.25}
            rightHandNode={<Megaphone3D />}
            face={makeFace({mouthOpen: 0.65, browFurrow: 0.7})}
          />
          <SuperLigCharacter3D
            style="jose_mourinho"
            position={[1.25, 0.25, -2.95]}
            rotation={[0, -0.35, 0]}
            rArmPitch={-1.15}
            rightHandNode={<MourinhoLaptop3D scale={0.75} rotation={[1.15, 0, 0]} />}
            face={makeFace({squint: 0.55})}
          />
        </group>
      )}

      {/* ================================================================== */}
      {/* SCENE 5A: OFFICIAL CHANNEL MASCOT ESCAPING HOME — 3x HUSS!         */}
      {/* ================================================================== */}
      {isS5A && (
        <group>
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            scale={0.64}
            position={[0, 0, 0.2]}
            rotation={[0, 0, 0]}
            pose={hussPulse > 0.08 ? 'flexArms' : 'talk'}
            mood={hussPulse > 0.08 ? 'laugh' : 'angry'}
            mouthOpen={clamp01(Math.max(vo6Rms * 1.05, hussPulse * 0.95))}
            speechGestures={hussPulse <= 0.08}
          />
          <GroundedShadow position={[0, 0.02, 0.2]} radius={0.68} opacity={0.42} />
        </group>
      )}

      {/* ================================================================== */}
      {/* SCENE 5B: LIVING ROOM TWIST — COACHES SIPPING TURKISH TEA ON SOFA! */}
      {/* ================================================================== */}
      {isS5B && (
        <group>
          <LivingRoomTwistSet3D doorOpen={doorOpenP} />

          {/* Left Seat: Yılmaz Vural sipping tea calmly (tight spacing for full 9:16 visibility!) */}
          <SuperLigCharacter3D
            style="yilmaz_vural"
            seated
            position={[-1.12, 0.12, -0.78]}
            rotation={[0, 0.12, 0]}
            headYaw={lerp(0, 0.35, coachesTurnP)}
            rArmPitch={-1.15}
            rElbowPitch={-0.35}
            rightHandNode={<InceBelliCay3D rotation={[1.5, 0, 0]} />}
            face={makeFace({smile: 0.45, blink: evalBlink(t, 0.4)})}
          />

          {/* Center Seat: Fatih Terim sipping tea like a boss */}
          <SuperLigCharacter3D
            style="fatih_terim"
            seated
            position={[0.0, 0.12, -0.78]}
            headYaw={lerp(0, 0.22, coachesTurnP)}
            rArmPitch={-1.15}
            rElbowPitch={-0.35}
            rightHandNode={<InceBelliCay3D rotation={[1.5, 0, 0]} />}
            face={makeFace({smile: 0.35, squint: 0.2, blink: evalBlink(t, 1.2)})}
          />

          {/* Right Seat: José Mourinho sipping tea with laptop resting cleanly on coffee table! */}
          <SuperLigCharacter3D
            style="jose_mourinho"
            seated
            position={[1.12, 0.12, -0.78]}
            rotation={[0, -0.12, 0]}
            headYaw={lerp(0, 0.15, coachesTurnP)}
            lArmPitch={-1.05}
            lElbowPitch={-0.35}
            leftHandNode={<InceBelliCay3D rotation={[1.4, 0, 0]} />}
            face={makeFace({smile: 0.15, squint: 0.35, blink: evalBlink(t, 2.0)})}
          />
          {/* Mourinho's VAR Laptop glowing on the wooden coffee table beside the teapot! */}
          <group position={[0.78, 0.52, 1.05]} rotation={[0, -0.35, 0]}>
            <MourinhoLaptop3D scale={0.65} rotation={[0, 0, 0]} />
          </group>

          {/* Official Channel Mascot frozen in shock in lower-right foreground (ALL 3 sofa coaches 100% unobstructed!) */}
          <group position={[1.72, -0.25, 2.55]} rotation={[0, -2.55, 0]}>
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              scale={0.56}
              position={[0, 0, 0]}
              pose="shocked"
              mood="shocked"
              mouthOpen={
                frame >= F.vo7Start && frame <= F.vo7End
                  ? sampleRms('vo_07_twist', frame - F.vo7Start) * 0.9
                  : 0.4
              }
            />
          </group>
        </group>
      )}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/*  VIRAL CAPTIONS & HUSS OVERLAY                                             */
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
    start: F.ertemStart,
    end: F.ertemEnd,
    speaker: 'ERTEM ŞENER',
    text: "ALLAH'IM BREZİLYA MI?! ⚽🔥",
    accent: '#4ade80',
  },
  {
    start: F.vo1Start,
    end: F.vo1End,
    text: 'MAHALLE MAÇI SANDIK AMA BU KASABADA SÜPER LİG DERBİSİ VAR!',
    accent: '#facc15',
  },
  {
    start: F.ridvanStart,
    end: F.s2aEnd - 2,
    speaker: 'RIDVAN DİLMEN',
    text: 'GOL OLUR! 🚀⚽',
    accent: '#38bdf8',
  },
  {
    start: F.vo2Start,
    end: F.vo2End,
    text: 'OMZUNA TEK YAPRAK DEĞDİ, 5 TAKLA ATTI! ERMAN HOCA FIRLADI!',
    accent: '#fb923c',
  },
  {
    start: F.ermanStart,
    end: F.ermanEnd,
    speaker: 'ERMAN TOROĞLU',
    text: 'BU PENALTI DEĞİL YA! PENALTI MI DİYORSUNUZ BUNA?!',
    accent: '#facc15',
  },
  {
    start: F.vo3Start,
    end: F.vo3End,
    text: 'KARARA ÇILDIRAN YILMAZ VURAL KENARDA PATLADI!',
    accent: '#f87171',
  },
  {
    start: F.yilmazStart,
    end: F.yilmazEnd,
    speaker: 'YILMAZ VURAL',
    text: 'KENDİNE GEL! HADİ HADİ! 🤬',
    accent: '#fca5a5',
  },
  {
    start: F.vo4Start,
    end: F.vo4End,
    text: 'MOURINHO İSE KAMERANIN ÖNÜNE DİREKT LAPTOPU DAYADI!',
    accent: '#93c5fd',
  },
  {
    start: F.mourinhoStart,
    end: F.mourinhoEnd,
    speaker: 'JOSÉ MOURINHO',
    text: 'I PREFER NOT TO SPEAK... IF I SPEAK, I AM IN BIG TROUBLE!',
    accent: '#facc15',
  },
  {
    start: F.vo5Start,
    end: F.vo5End,
    text: 'ETRAF SAVAŞ ALANINA DÖNERKEN FATİH TERİM AŞIRI RAHATTI!',
    accent: '#fde047',
  },
  {
    start: F.terimStart,
    end: F.terimEnd,
    speaker: 'İMPARATOR FATİH TERİM',
    text: "WHAT CAN I DO SOMETIMES? IT'S THE FOOTBALL, THAT'S THE FOOTBALL!",
    accent: '#fef08a',
  },
  {
    start: F.vo6Start,
    end: F.vo6End,
    text: 'BU KASABADA MAÇ İZLENMEZ ARKADAŞ, BEN EVE KAÇIYORUM!',
    accent: '#ffffff',
  },
  {
    start: F.vo7Start,
    end: F.vo7End + 20,
    text: 'EVE BİR GİRDİM, BİZİM HOCALAR SALONDA ÇAY İÇİP MAÇI İZLİYOR! ☕💀',
    accent: '#fde047',
  },
];

/* -------------------------------------------------------------------------- */
/*  MAIN REMOTION COMPOSITION (`BuKasabaSuperLigDerbisi`)                     */
/* -------------------------------------------------------------------------- */

export const BuKasabaSuperLigDerbisi: React.FC = () => {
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

  // Determine active HUSS popup badge (exact channel signature!)
  let hussLabel: string | null = null;
  let hussStart = 0;
  if (frame >= F.huss3 && frame < F.huss3 + 38) {
    hussLabel = 'HUSS!!!';
    hussStart = F.huss3;
  } else if (frame >= F.huss2 && frame < F.huss2 + 34) {
    hussLabel = 'HUSS!!';
    hussStart = F.huss2;
  } else if (frame >= F.huss1 && frame < F.huss1 + 34) {
    hussLabel = 'HUSS!';
    hussStart = F.huss1;
  }
  const hussPop = hussLabel
    ? spring({
        frame: frame - hussStart,
        fps,
        config: {damping: 11, stiffness: 320, mass: 0.6},
      })
    : 0;

  // Mute Town BGM completely (0) during ALL real meme clips & HUSS hits!
  const isRealMemeOrHuss =
    (frame >= F.ertemStart - 6 && frame <= F.ertemEnd + 6) ||
    (frame >= F.ridvanStart - 6 && frame <= F.ridvanEnd + 8) ||
    (frame >= F.ermanStart - 6 && frame <= F.ermanEnd + 6) ||
    (frame >= F.yilmazStart - 6 && frame <= F.yilmazEnd + 6) ||
    (frame >= F.mourinhoStart - 6 && frame <= F.mourinhoEnd + 6) ||
    (frame >= F.terimStart - 6 && frame <= F.terimEnd + 6) ||
    (frame >= F.huss1 - 4 && frame <= F.s5aEnd);
  const townBgmVol = isRealMemeOrHuss ? 0 : 0.13;

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      {/* FULL-BLEED 9:16 3D CANVAS — ZERO BLACK BARS */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        dpr={[1, 1.5]}
        camera={{fov: 44, near: 0.1, far: 160, position: [0, 2.1, 7.2]}}
      >
        <SuperLigStage3D frame={frame} fps={fps} />
      </ThreeCanvas>

      {/* AUDIO LAYERS */}
      <Audio
        src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')}
        volume={townBgmVol}
        loop
      />

      {/* Scene 1: Real Ertem Şener + Fast Intro */}
      <Sequence from={F.ertemStart} durationInFrames={F.ertemEnd - F.ertemStart + 6}>
        <Audio src={staticFile('audio/superlig_derbi/meme_ertem_brezilya.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.vo1Start} durationInFrames={F.vo1End - F.vo1Start + 6}>
        <Audio src={staticFile('audio/superlig_derbi/vo_01_intro.wav')} volume={0.96} />
      </Sequence>

      {/* Scene 2A: Real Rıdvan Dilmen + Rocket Goal SFX (clean non-overlapping handoff at F.ridvanEnd!) */}
      <Sequence from={F.ridvanStart} durationInFrames={F.ridvanEnd - F.ridvanStart + 2}>
        <Audio src={staticFile('audio/superlig_derbi/meme_ridvan_gol.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.ridvanEnd} durationInFrames={54}>
        <Audio src={staticFile('audio/superlig_derbi/sfx_rocket_goal.wav')} volume={0.78} />
      </Sequence>

      {/* Scene 2B: Soft Leaf Dive SFX (ducked under VO) + Fast VO + Real Erman Toroğlu */}
      <Sequence from={F.vo2Start + 42} durationInFrames={64}>
        <Audio src={staticFile('audio/superlig_derbi/sfx_leaf_dive.wav')} volume={0.22} />
      </Sequence>
      <Sequence from={F.vo2Start} durationInFrames={F.vo2End - F.vo2Start + 6}>
        <Audio src={staticFile('audio/superlig_derbi/vo_02_leaf.wav')} volume={0.96} />
      </Sequence>
      <Sequence from={F.ermanStart} durationInFrames={F.ermanEnd - F.ermanStart + 6}>
        <Audio src={staticFile('audio/superlig_derbi/meme_erman_penalti.wav')} volume={1.0} />
      </Sequence>

      {/* Scene 3A: Short Crisp Whistle + Yılmaz Vural Rage */}
      <Sequence from={F.s2End} durationInFrames={20}>
        <Audio src={staticFile('audio/superlig_derbi/sfx_whistle.wav')} volume={0.20} />
      </Sequence>
      <Sequence from={F.vo3Start} durationInFrames={F.vo3End - F.vo3Start + 6}>
        <Audio src={staticFile('audio/superlig_derbi/vo_03_yilmaz.wav')} volume={0.96} />
      </Sequence>
      <Sequence from={F.yilmazStart} durationInFrames={F.yilmazEnd - F.yilmazStart + 6}>
        <Audio src={staticFile('audio/superlig_derbi/meme_yilmaz_yeter.wav')} volume={1.0} />
      </Sequence>

      {/* Scene 3B: Fast VO + Real José Mourinho */}
      <Sequence from={F.vo4Start} durationInFrames={F.vo4End - F.vo4Start + 6}>
        <Audio src={staticFile('audio/superlig_derbi/vo_04_mourinho.wav')} volume={0.96} />
      </Sequence>
      <Sequence from={F.mourinhoStart} durationInFrames={F.mourinhoEnd - F.mourinhoStart + 6}>
        <Audio src={staticFile('audio/superlig_derbi/meme_mourinho_speak.wav')} volume={1.0} />
      </Sequence>

      {/* Scene 4: Fast VO + Real Fatih Terim */}
      <Sequence from={F.vo5Start} durationInFrames={F.vo5End - F.vo5Start + 6}>
        <Audio src={staticFile('audio/superlig_derbi/vo_05_terim.wav')} volume={0.96} />
      </Sequence>
      <Sequence from={F.terimStart} durationInFrames={F.terimEnd - F.terimStart + 6}>
        <Audio src={staticFile('audio/superlig_derbi/meme_terim_football.wav')} volume={1.0} />
      </Sequence>

      {/* Scene 5A: Mascot VO + Official 3x HUSS! + Boom on #3 */}
      <Sequence from={F.vo6Start} durationInFrames={F.vo6End - F.vo6Start + 6}>
        <Audio src={staticFile('audio/superlig_derbi/vo_06_huss.wav')} volume={0.96} />
      </Sequence>
      <Sequence from={F.huss1} durationInFrames={44}>
        <Audio src={staticFile('audio/gs_town/huss_068.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.huss2} durationInFrames={44}>
        <Audio src={staticFile('audio/gs_town/huss_068.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.huss3} durationInFrames={46}>
        <Audio src={staticFile('audio/gs_town/huss_068.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={F.huss3} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.68} />
      </Sequence>

      {/* Scene 5B: Door Twist SFX (ends cleanly right as VO7 starts!) + Finale VO */}
      <Sequence from={F.doorStart} durationInFrames={25}>
        <Audio src={staticFile('audio/superlig_derbi/sfx_door_twist.wav')} volume={0.62} />
      </Sequence>
      <Sequence from={F.vo7Start} durationInFrames={F.vo7End - F.vo7Start + 8}>
        <Audio src={staticFile('audio/superlig_derbi/vo_07_twist.wav')} volume={0.96} />
      </Sequence>

      {/* TOP BADGE */}
      <AbsoluteFill
        style={{
          justifyContent: 'flex-start',
          alignItems: 'center',
          paddingTop: 72,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(15,23,42,0.9), rgba(30,41,59,0.9))',
            border: '3px solid #facc15',
            borderRadius: 999,
            padding: '12px 34px',
            boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
            color: '#facc15',
            fontFamily: '"Montserrat", "Arial Black", sans-serif',
            fontWeight: 900,
            fontSize: 32,
            letterSpacing: 1.5,
          }}
        >
          SÜPER LİG KASABASI
        </div>
      </AbsoluteFill>

      {/* SIGNATURE ANGLED YELLOW HUSS! POPUP */}
      {hussLabel && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            paddingBottom: 380,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              transform: `scale(${0.65 + hussPop * 0.55}) rotate(-7deg)`,
              color: '#facc15',
              fontFamily: '"Montserrat", "Arial Black", sans-serif',
              fontWeight: 900,
              fontSize: 118,
              WebkitTextStroke: '7px #0f172a',
              textShadow: '0 14px 32px rgba(0,0,0,0.75)',
              letterSpacing: 2,
            }}
          >
            {hussLabel}
          </div>
        </AbsoluteFill>
      )}

      {/* BOTTOM VIRAL SUBTITLES (Safe Margin Above Shorts/Reels UI) */}
      {activeCaption && !hussLabel && (
        <AbsoluteFill
          style={{
            justifyContent: 'flex-end',
            alignItems: 'center',
            paddingBottom: 220,
            paddingLeft: 52,
            paddingRight: 52,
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
                background: 'rgba(9, 13, 24, 0.86)',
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
