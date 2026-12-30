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
import timelineJson from '../../public/audio/herkes_meme/timeline_data.json';
import voRmsJson from '../../public/audio/herkes_meme/vo_rms.json';
import {SuburbanTownV14} from '../locations/SuburbanTownV14';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {
  KanimizDonduStudio3D,
  MemeCharacter3D,
  YedekKulubesi3D,
  type MemeFaceParams,
} from '../props/HerkesMemeProps3D';
import {SFX_FILES} from '../audio/SFXRegistry';

interface TimelineLine {
  id: string;
  file: string;
  speaker: 'narrator' | 'kanimiz' | 'can' | 'mahmut' | 'hero';
  caption: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

interface HussHitSpec {
  frame: number;
  sec: number;
  file: string;
  duration: number;
  hasBoom: boolean;
  label: string;
}

const TIMELINE = timelineJson as {
  fps: number;
  totalSec: number;
  totalFrames: number;
  cuts: {
    s1cTownIntro: number;
    s2aCanStreet: number;
    s2bOkanimBench: number;
    s3aMahmutStreet: number;
    s3bParanoid: number;
    s3bPoint: number;
    s3cInnocentCut: number;
    s4aHeroHuss: number;
    heroNotif: number;
    s4bFinalOkanim: number;
  };
  hussHits: HussHitSpec[];
  lines: TimelineLine[];
};
const RMS_MAP = voRmsJson as Record<string, number[]>;
const C = TIMELINE.cuts;

export const BU_KASABADA_HERKES_MEME_FPS = 60;
export const BU_KASABADA_HERKES_MEME_DURATION = TIMELINE.totalFrames;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function clamp01(v: number): number {
  return clamp(v, 0, 1);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const k = clamp01((x - edge0) / Math.max(1e-5, edge1 - edge0));
  return k * k * (3 - 2 * k);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function evalBlink(t: number, seed: number): number {
  const cyc = (t + seed) % 3.4;
  if (cyc < 0.07) return cyc / 0.07;
  if (cyc < 0.15) return 1 - (cyc - 0.07) / 0.08;
  return 0;
}

function getLineRms(frame: number, lineId: string): number {
  const line = TIMELINE.lines.find((l) => l.id === lineId);
  if (!line) return 0;
  if (frame < line.startFrame || frame > line.endFrame) return 0;
  const arr = RMS_MAP[lineId];
  if (!arr || arr.length === 0) return 0.4;
  const idx = clamp(frame - line.startFrame, 0, arr.length - 1);
  return arr[idx] ?? 0;
}

function getActiveSpeakerRms(frame: number, speaker: TimelineLine['speaker']): number {
  for (const l of TIMELINE.lines) {
    if (l.speaker !== speaker) continue;
    if (frame >= l.startFrame && frame <= l.endFrame) {
      return getLineRms(frame, l.id);
    }
  }
  return 0;
}

function defaultFace(overrides: Partial<MemeFaceParams> = {}): MemeFaceParams {
  return {
    smile: 0.1,
    squint: 0,
    deadpanLid: 0,
    eyeWide: 0,
    browL: 0.05,
    browR: 0.05,
    browFurrow: 0,
    eyeX: 0,
    eyeY: 0,
    blink: 0,
    mouthOpen: 0,
    mouthWidth: 0,
    sweatDrop: 0,
    ...overrides,
  };
}

/** Calibrated 9:16 Portrait Camera Controller */
const SceneCameraRig: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const cam = camera as THREE.PerspectiveCamera;

    if (t < C.s1cTownIntro) {
      // FRAME-0 FULL UNCUT NORMAL "KANIMIZ DONDU!" (steady natural camera just like original!)
      cam.fov = 42;
      cam.position.set(0, 1.98, 6.85);
      target.set(0, 1.82, 0);
    } else if (t < C.s2aCanStreet) {
      // OFFICIAL MASCOT INTRO: "Bu kasabada herkes bir anda MEME'e dönüşüyor!"
      const local = t - C.s1cTownIntro;
      cam.fov = 44;
      cam.position.set(0.35 - local * 0.12, 2.05, 6.2 - local * 0.3);
      target.set(0, 1.82, 0.2);
    } else if (t < C.s2bOkanimBench) {
      // CAN ON STREET -> 03:14 EX TEXT
      const local = t - C.s2aCanStreet;
      const zoom = smoothstep(0.6, 2.4, local);
      cam.fov = 42;
      cam.position.set(lerp(1.1, 0.35, zoom), lerp(2.05, 2.02, zoom), lerp(6.3, 5.1, zoom));
      target.set(0, 1.82, 0.3);
    } else if (t < C.s3aMahmutStreet) {
      // NIGHT STADIUM DUGOUT: Mauro Icardi Can ("Geç oldu Okanım...")
      const p = smoothstep(C.s2bOkanimBench, C.s3aMahmutStreet, t);
      cam.fov = 42;
      cam.position.set(lerp(1.25, 0.45, p), lerp(1.95, 1.82, p), lerp(5.4, 4.35, p));
      target.set(0, 1.56, -0.35);
    } else if (t < C.s3bParanoid) {
      // MAHMUT + 2 INNOCENT GROCERY NEIGHBORS APPROACHING
      const p = smoothstep(C.s3aMahmutStreet, C.s3bParanoid, t);
      cam.fov = 48;
      cam.position.set(lerp(2.75, 2.1, p), 2.35, lerp(5.8, 4.9, p));
      target.set(0, 1.65, -1.3);
    } else if (t < C.s3cInnocentCut) {
      // PARANOID MAHMUT THRILLER SHAKE
      const local = t - C.s3bParanoid;
      const shakeX = Math.sin(t * 27.3) * 0.045 + Math.cos(t * 17.1) * 0.025;
      const shakeY = Math.cos(t * 23.7) * 0.032;
      const isSecondLine = t >= C.s3bPoint;
      cam.fov = isSecondLine ? 40 : 36;
      if (!isSecondLine) {
        cam.position.set(0.32 + shakeX, 2.32 + shakeY, 4.25 - local * 0.14);
        target.set(0.05, 2.15, 0.75);
      } else {
        cam.position.set(1.25 + shakeX, 2.18 + shakeY, 5.15);
        target.set(0.05, 1.98, 0.75);
      }
    } else if (t < C.s4aHeroHuss) {
      // INNOCENT GROCERY NEIGHBORS CUTAWAY
      const p = smoothstep(C.s3cInnocentCut, C.s4aHeroHuss, t);
      cam.fov = 44;
      cam.position.set(0, 1.95, lerp(3.45, 2.95, p));
      target.set(0, 1.72, -2.1);
    } else if (t < C.s4bFinalOkanim) {
      // OFFICIAL MASCOT TRIPLE HUSS! HUSS!! HUSS!!!
      const local = t - C.s4aHeroHuss;
      let hussPulse = 0;
      for (const h of TIMELINE.hussHits) {
        hussPulse += Math.exp(-Math.pow((t - (h.sec + 0.14)) * 5.2, 2)) * 0.42;
      }
      cam.fov = 44;
      cam.position.set(Math.sin(local * 0.7) * 0.25, 2.02, 5.85 - hussPulse);
      target.set(0, 1.82, 0);
    } else {
      // FINALE: OFFICIAL MASCOT CHEST-UP CLOSE-UP IN NIGHT DUGOUT ("...Geç oldu Okanım.")
      const p = smoothstep(C.s4bFinalOkanim, TIMELINE.totalSec, t);
      cam.fov = 38;
      cam.position.set(lerp(-0.58, -0.18, p), lerp(1.95, 1.88, p), lerp(3.55, 2.75, p));
      target.set(0, 1.68, -0.25);
    }

    cam.lookAt(target);
    cam.updateProjectionMatrix();
  });

  return null;
};

/** Full 3D Scene World */
const HerkesMemeWorld3D: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  const isKanimizStudio = t < C.s1cTownIntro;

  const isNightDugout =
    (t >= C.s2bOkanimBench && t < C.s3aMahmutStreet) || t >= C.s4bFinalOkanim;
  const isThrillerGrade = t >= C.s3bParanoid && t < C.s3cInnocentCut;
  const isSunnyTown = !isKanimizStudio && !isNightDugout;

  const kanimizRms = getActiveSpeakerRms(frame, 'kanimiz');
  const canOkanimRms = getLineRms(frame, 'line_04_gec_oldu_okanim');
  const mahmutRms = getActiveSpeakerRms(frame, 'mahmut');
  const heroRms = getActiveSpeakerRms(frame, 'hero');
  const narratorRms = getActiveSpeakerRms(frame, 'narrator');

  const showHeroIntro = t >= C.s1cTownIntro && t < C.s2aCanStreet;
  const heroIntroWalk = Math.max(0, t - C.s1cTownIntro);

  const showCanStreet = t >= C.s2aCanStreet && t < C.s2bOkanimBench;
  const canLocal = Math.max(0, t - C.s2aCanStreet);
  const canStopped = smoothstep(0.55, 0.9, canLocal);
  const canWalkAmp = 1 - canStopped;
  const canZ = lerp(-0.9, 0.35, smoothstep(0, 0.9, canLocal));

  const showIcardiBench = t >= C.s2bOkanimBench && t < C.s3aMahmutStreet;

  const showMahmutScene = t >= C.s3aMahmutStreet && t < C.s4aHeroHuss;
  const showMahmutBody = showMahmutScene && t < C.s3cInnocentCut;
  const mahmutLocal = Math.max(0, t - C.s3aMahmutStreet);
  const neighborsZ = lerp(-5.2, -2.1, smoothstep(0, 4.2, mahmutLocal));
  const neighborsWalkAmp = t < C.s3bParanoid ? 1 : 0;

  const showHeroHuss = t >= C.s4aHeroHuss && t < C.s4bFinalOkanim;
  let hussBeat = 0;
  let hussMouth = 0;
  for (const h of TIMELINE.hussHits) {
    const dt = t - h.sec;
    if (dt >= 0 && dt < 0.65) {
      hussBeat = Math.max(hussBeat, Math.sin((dt / 0.65) * Math.PI));
      hussMouth = Math.max(hussMouth, dt < 0.48 ? Math.sin((dt / 0.48) * Math.PI) * 0.92 : 0);
    }
  }
  const heroShockedByEx = smoothstep(C.heroNotif - 0.05, C.heroNotif + 0.25, t);
  const showHeroBench = t >= C.s4bFinalOkanim;

  return (
    <>
      <SceneCameraRig t={t} />

      {isKanimizStudio && (
        <>
          <ambientLight intensity={0.48} color="#cbd5e1" />
          <directionalLight position={[0, 5.5, 5.5]} intensity={1.9} color="#ffffff" />
          <directionalLight position={[-3.5, 2.5, 2.5]} intensity={0.48} color="#94a3b8" />
          <KanimizDonduStudio3D />
        </>
      )}

      {isNightDugout && (
        <>
          <ambientLight intensity={0.46} color="#cbd5e1" />
          <hemisphereLight args={['#7dd3fc', '#0b1120', 0.62]} />
          <directionalLight position={[2.8, 5.2, 5.5]} intensity={1.95} color="#fff5e6" />
          <directionalLight position={[-4.0, 3.8, -3.5]} intensity={1.25} color="#38bdf8" />
          <YedekKulubesi3D t={t} />
        </>
      )}

      {isSunnyTown && (
        <>
          <ambientLight
            intensity={isThrillerGrade ? 0.42 : 0.62}
            color={isThrillerGrade ? '#86efac' : '#fff7ed'}
          />
          <hemisphereLight
            args={isThrillerGrade ? ['#6ee7b7', '#052e16', 0.55] : ['#bae6fd', '#3f6212', 0.68]}
          />
          <directionalLight
            position={[6, 12, 8]}
            intensity={isThrillerGrade ? 1.35 : 1.75}
            color={isThrillerGrade ? '#d1fae5' : '#fffbeb'}
          />
          <SuburbanTownV14
            frame={frame}
            mood={isThrillerGrade ? 'neonPhonkNight' : 'goldenDay'}
            showCar={false}
          />
        </>
      )}

      {/* === OPENING HOOK (00:00) & FULL REPRISE: RED "5 1" KANIMIZ DONDU DUO HOLDING HANDS === */}
      {isKanimizStudio && (
        <group>
          <MemeCharacter3D
            style="kanimiz_boy"
            skinColor="#593424"
            shirtColor="#a8131d"
            pantsColor="#1e293b"
            shirtTexture="red51"
            hairStyle="buzz"
            position={[-1.04, 0, 0]}
            rotationY={0.04}
            scale={0.92}
            headPitch={-0.02 + kanimizRms * 0.05}
            headYaw={0.02}
            rightShoulder={[-0.06, 0, -0.08]}
            rightElbow={[-0.1, 0, 0]}
            leftShoulder={[-0.08, 0, 0.56]}
            leftElbow={[-0.12, 0, 0.02]}
            face={defaultFace({
              smile: -0.22,
              eyeWide: 0.45,
              browL: -0.1,
              browR: -0.1,
              browFurrow: 0.65,
              mouthOpen: clamp01(kanimizRms * 1.15),
              mouthWidth: -0.25,
              blink: evalBlink(t, 0.4),
            })}
          />

          <MemeCharacter3D
            style="kanimiz_boy"
            skinColor="#4a2b1d"
            shirtColor="#a8131d"
            pantsColor="#18181b"
            shirtTexture="red51"
            hairStyle="buzz"
            position={[1.04, 0, 0]}
            rotationY={-0.04}
            scale={1.04}
            headPitch={-0.03 + kanimizRms * 0.05}
            headYaw={-0.02}
            rightShoulder={[-0.08, 0, -0.52]}
            rightElbow={[-0.12, 0, -0.02]}
            leftShoulder={[-0.06, 0, 0.08]}
            leftElbow={[-0.1, 0, 0]}
            face={defaultFace({
              smile: -0.24,
              eyeWide: 0.48,
              browL: -0.12,
              browR: -0.12,
              browFurrow: 0.68,
              mouthOpen: clamp01(kanimizRms * 1.15),
              mouthWidth: -0.2,
              blink: evalBlink(t, 1.7),
            })}
          />
        </group>
      )}

      {/* === OFFICIAL CHANNEL MASCOT INTRO: "BU KASABADA HERKES MEME'E DÖNÜŞÜYOR!" === */}
      {showHeroIntro && (
        <>
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, 0, -0.75 + heroIntroWalk * 0.55]}
            rotation={[0, 0, 0]}
            scale={0.64}
            pose="walk"
            mood="chill"
            mouthOpen={clamp01(narratorRms * 1.15)}
            speechGestures
            autoGaitDistance={heroIntroWalk * 1.25}
            autoGaitSpeed={1.25}
            headLookAtYaw={Math.sin(heroIntroWalk * 2.8) * 0.12}
          />
          <GroundedShadow position={[0, 0.02, -0.75 + heroIntroWalk * 0.55]} radius={0.85} />
        </>
      )}

      {/* === CAN ON SUNNY STREET -> 03:14 EX TEXT === */}
      {showCanStreet && (
        <MemeCharacter3D
          style="normal_town"
          skinColor="#edc0a3"
          shirtColor="#0f766e"
          pantsColor="#1e293b"
          hairStyle="shortBrown"
          position={[0, 0, canZ]}
          walkPhase={canLocal * 6.8}
          walkAmp={canWalkAmp}
          headPitch={lerp(0.05, 0.28, canStopped)}
          rightShoulder={[-1.08, 0.16, 0.24]}
          rightElbow={[-1.05, 0, 0.16]}
          leftShoulder={[-0.22, 0, -0.12]}
          leftElbow={[-0.35, 0, 0]}
          rightHandItem="phone"
          face={defaultFace({
            smile: lerp(0.35, -0.28, canStopped),
            eyeWide: smoothstep(0.65, 1.25, canLocal) * (1 - smoothstep(1.6, 2.3, canLocal)) * 0.72,
            deadpanLid: smoothstep(1.5, 2.4, canLocal) * 0.55,
            browL: lerp(0.15, -0.25, canStopped),
            browR: lerp(0.15, 0.25, canStopped),
            browFurrow: canStopped * 0.48,
            eyeY: -0.45 * canStopped,
            blink: evalBlink(t, 2.2),
          })}
        />
      )}

      {/* === CAN AS MAURO ICARDI ("GEÇ OLDU OKANIM...") === */}
      {showIcardiBench && (
        <MemeCharacter3D
          style="icardi_can"
          skinColor="#e9bca0"
          shirtColor="#111827"
          pantsColor="#0f172a"
          shirtTexture="icardiJacket"
          hairStyle="icardiBlonde"
          position={[0, 0, -0.35]}
          rotationY={0.08}
          seated
          torsoPitch={0.08}
          headPitch={0.10 + canOkanimRms * 0.04}
          headYaw={Math.sin((t - C.s2bOkanimBench) * 1.1) * 0.14}
          headRoll={-0.08}
          rightShoulder={[-1.12, 0.12, 0.34]}
          rightElbow={[-1.24, 0, 0.26]}
          leftShoulder={[-0.65, -0.05, -0.18]}
          leftElbow={[-0.78, 0, -0.12]}
          face={defaultFace({
            smile: -0.18,
            deadpanLid: 0.76,
            browL: -0.18,
            browR: 0.15,
            browFurrow: 0.42,
            eyeX: 0.12,
            eyeY: -0.12,
            mouthOpen: clamp01(canOkanimRms * 1.1),
            mouthWidth: -0.15,
            blink: evalBlink(t, 1.3),
          })}
        />
      )}

      {/* === MAHMUT -> PARANOID ABI + 2 INNOCENT GROCERY NEIGHBORS === */}
      {showMahmutScene && (
        <group>
          {showMahmutBody && (
            <MemeCharacter3D
              style={t >= C.s3bParanoid ? 'paranoid_abi' : 'normal_town'}
              skinColor={t >= C.s3bParanoid ? '#e2b699' : '#ecc0a3'}
              shirtColor={t >= C.s3bParanoid ? '#111827' : '#d97706'}
              pantsColor="#1f2937"
              hairStyle={t >= C.s3bParanoid ? 'paranoidGray' : 'shortBrown'}
              position={[0.05, 0, 0.75]}
              rotationY={t >= C.s3bParanoid ? 0.18 : Math.PI * 0.88}
              torsoPitch={t >= C.s3bParanoid ? 0.12 : 0.04}
              headYaw={
                t >= C.s3bParanoid
                  ? Math.sin(t * 7.8) * 0.32 + Math.cos(t * 3.1) * 0.16
                  : Math.sin(t * 2.5) * 0.12
              }
              headPitch={t >= C.s3bParanoid ? -0.03 + mahmutRms * 0.06 : 0}
              headRoll={t >= C.s3bParanoid ? Math.sin(t * 6.2) * 0.09 : 0}
              rightShoulder={
                t >= C.s3bPoint
                  ? [-1.24, -0.32, -0.25 + Math.sin(t * 14) * 0.08]
                  : t >= C.s3bParanoid
                    ? [-1.15, 0.18, 0.38]
                    : [-0.25, 0, 0.12]
              }
              rightElbow={
                t >= C.s3bPoint
                  ? [-0.45, 0, 0.1]
                  : t >= C.s3bParanoid
                    ? [-1.18, 0, 0.25]
                    : [-0.35, 0, 0]
              }
              leftShoulder={t >= C.s3bParanoid ? [-1.05, -0.15, -0.35] : [-0.22, 0, -0.12]}
              leftElbow={t >= C.s3bParanoid ? [-1.12, 0, -0.22] : [-0.32, 0, 0]}
              face={defaultFace({
                smile: t >= C.s3bParanoid ? -0.42 : -0.15,
                eyeWide: t >= C.s3bParanoid ? 0.96 : 0.45,
                browL: t >= C.s3bParanoid ? 0.55 : 0.2,
                browR: t >= C.s3bParanoid ? -0.35 : 0.2,
                browFurrow: t >= C.s3bParanoid ? 0.92 : 0.35,
                eyeX: t >= C.s3bParanoid ? Math.sin(t * 11.5) * 0.85 : 0,
                eyeY: t >= C.s3bParanoid ? 0.15 : 0,
                mouthOpen: clamp01(mahmutRms * 1.25),
                mouthWidth: 0.35,
                sweatDrop: t >= C.s3bParanoid ? 0.92 : 0,
                blink: t >= C.s3bParanoid ? 0 : evalBlink(t, 0.7),
              })}
            />
          )}

          <MemeCharacter3D
            style="normal_town"
            skinColor="#f2c6aa"
            shirtColor="#38bdf8"
            pantsColor="#334155"
            hairStyle="shortBrown"
            position={[-0.78, 0, neighborsZ]}
            rotationY={0.12}
            walkPhase={mahmutLocal * 6.5}
            walkAmp={neighborsWalkAmp}
            headYaw={t >= C.s3cInnocentCut ? 0.14 : -0.08}
            headRoll={t >= C.s3cInnocentCut ? 0.12 : 0}
            rightShoulder={[-0.18, 0, 0.12]}
            rightElbow={[-0.22, 0, 0]}
            leftShoulder={
              t < C.s3bParanoid ? [-1.25, 0, -0.35 + Math.sin(t * 8) * 0.2] : [-0.25, 0, -0.12]
            }
            leftElbow={t < C.s3bParanoid ? [-0.65, 0, 0] : [-0.35, 0, 0]}
            rightHandItem="groceryBag"
            face={defaultFace({
              smile: t >= C.s3cInnocentCut ? 0.15 : 0.65,
              browL: t >= C.s3cInnocentCut ? 0.55 : 0.2,
              browR: t >= C.s3cInnocentCut ? -0.1 : 0.2,
              blink: evalBlink(t, 1.4),
            })}
          />
          <MemeCharacter3D
            style="normal_town"
            skinColor="#e9bca0"
            shirtColor="#f472b6"
            pantsColor="#1e293b"
            hairStyle="heroMessy"
            position={[0.78, 0, neighborsZ - 0.15]}
            rotationY={-0.14}
            walkPhase={mahmutLocal * 6.5 + 1.8}
            walkAmp={neighborsWalkAmp}
            headYaw={t >= C.s3cInnocentCut ? -0.16 : 0.1}
            headRoll={t >= C.s3cInnocentCut ? -0.12 : 0}
            rightShoulder={[-0.22, 0, 0.1]}
            rightElbow={[-0.28, 0, 0]}
            leftShoulder={[-0.18, 0, -0.12]}
            leftElbow={[-0.22, 0, 0]}
            leftHandItem="groceryBag"
            face={defaultFace({
              smile: t >= C.s3cInnocentCut ? 0.1 : 0.6,
              browL: t >= C.s3cInnocentCut ? 0.45 : 0.18,
              browR: t >= C.s3cInnocentCut ? 0.45 : 0.18,
              blink: evalBlink(t, 2.8),
            })}
          />
        </group>
      )}

      {/* === OFFICIAL CHANNEL MASCOT'S TRIPLE HUSS! HUSS!! HUSS!!! -> EX TEXT SHOCK! === */}
      {showHeroHuss && (
        <>
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, 0, 0]}
            rotation={[0, 0, 0]}
            scale={0.64}
            pose={
              heroShockedByEx > 0.25
                ? 'shocked'
                : hussBeat > 0.08
                  ? 'flexArms'
                  : 'talk'
            }
            mood={
              heroShockedByEx > 0.25
                ? 'shocked'
                : hussBeat > 0.08
                  ? 'laugh'
                  : 'smug'
            }
            mouthOpen={clamp01(Math.max(heroRms * 1.15, hussMouth))}
            speechGestures={hussBeat <= 0.08 && heroShockedByEx <= 0.25}
            boneProps={
              heroShockedByEx > 0.2
                ? {
                    rightHand: (
                      <group position={[0.02, -0.06, 0.12]} rotation={[0.45, -0.15, 0]}>
                        <mesh castShadow>
                          <boxGeometry args={[0.16, 0.28, 0.028]} />
                          <meshStandardMaterial color="#0f172a" roughness={0.25} metalness={0.6} />
                        </mesh>
                        <mesh position={[0, 0, 0.016]}>
                          <planeGeometry args={[0.135, 0.245]} />
                          <meshBasicMaterial color="#38bdf8" />
                        </mesh>
                      </group>
                    ),
                  }
                : undefined
            }
            volumeSquashY={1 + hussBeat * 0.06}
          />
          <GroundedShadow position={[0, 0.02, 0]} radius={0.85} />
        </>
      )}

      {/* === VIRAL TWIST FINALE — OFFICIAL CHANNEL MASCOT SLUMPED IN THE NIGHT DUGOUT! === */}
      {showHeroBench && (
        <ModernRobloxCharacter
          {...CHANNEL_MASCOT_PROPS}
          position={[0, 0.24, -0.25]}
          rotation={[0, -0.06, 0]}
          scale={0.62}
          pose="sitBench"
          mood="sad"
          mouthOpen={clamp01(heroRms * 1.1)}
          headLookAtPitch={0.14}
          headLookAtYaw={-0.06}
        />
      )}
    </>
  );
};

export const BuKasabadaHerkesMeme: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const activeLine = TIMELINE.lines.find((l) => frame >= l.startFrame && frame <= l.endFrame);

  const activeHuss = TIMELINE.hussHits.find(
    (h) => frame >= h.frame && frame < h.frame + 36,
  );
  const hussScale = activeHuss
    ? spring({frame: frame - activeHuss.frame, fps, config: {damping: 11, stiffness: 260}})
    : 0;
  const hussAngle =
    activeHuss?.label === 'HUSS!' ? -7 : activeHuss?.label === 'HUSS!!' ? 6 : -4;

  // Mute town dreamcore BGM completely during all original meme audio segments!
  const isMemeAudioZone =
    t <= C.s1cTownIntro ||
    (t >= C.s2bOkanimBench - 0.15 && t <= C.s3aMahmutStreet) ||
    (t >= C.s3bParanoid - 0.22 && t <= C.s4aHeroHuss) ||
    t >= C.s4bFinalOkanim - 0.15;
  const bgmVol = isMemeAudioZone ? 0.0 : 0.16;

  const flashAlpha = Math.max(
    Math.exp(-Math.pow((t - C.s2bOkanimBench) * 14, 2)) * 0.9,
    Math.exp(-Math.pow((t - C.s3bParanoid) * 14, 2)) * 0.78,
    Math.exp(-Math.pow((t - C.s4bFinalOkanim) * 14, 2)) * 0.92,
  );

  const canNotifOp = interpolate(
    t,
    [C.s2aCanStreet + 0.55, C.s2aCanStreet + 0.75, C.s2bOkanimBench - 0.2, C.s2bOkanimBench],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  const heroNotifOp = interpolate(
    t,
    [C.heroNotif - 0.05, C.heroNotif + 0.12, C.s4bFinalOkanim - 0.12, C.s4bFinalOkanim],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  const isThrillerOverlay = t >= C.s3bParanoid && t < C.s3cInnocentCut;

  const speakerColor = (sp: TimelineLine['speaker']): string => {
    if (sp === 'kanimiz') return '#facc15';
    if (sp === 'can') return '#f87171';
    if (sp === 'mahmut') return '#4ade80';
    if (sp === 'hero') return '#38bdf8';
    return '#ffffff';
  };

  return (
    <AbsoluteFill style={{backgroundColor: '#05070e'}}>
      {/* Classic Town Dreamcore BGM */}
      <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVol} loop />

      {/* Sequenced Opening Kanımız Dondu Hook, Narrator, Okanım, Full Kanımız Dondu & Paranoid Clips */}
      {TIMELINE.lines.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={Math.max(1, line.endFrame - line.startFrame + 6)}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Official Channel Triple HUSS! -> HUSS!! -> HUSS!!! Audio Samples */}
      {TIMELINE.hussHits.map((h, i) => (
        <React.Fragment key={i}>
          <Sequence from={h.frame} durationInFrames={h.duration}>
            <Audio src={staticFile(h.file)} volume={0.96} />
          </Sequence>
          {h.hasBoom && (
            <Sequence from={h.frame} durationInFrames={44}>
              <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.92} />
            </Sequence>
          )}
        </React.Fragment>
      ))}

      {/* Clean Non-Overlapping SFX Cues */}
      <Sequence from={Math.round((C.s2aCanStreet + 0.55) * 60)} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.8} />
      </Sequence>
      <Sequence from={Math.round(C.s2bOkanimBench * 60)} durationInFrames={70}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.85} />
      </Sequence>
      <Sequence from={Math.round(C.heroNotif * 60)} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.85} />
      </Sequence>
      <Sequence from={Math.round(C.s4bFinalOkanim * 60)} durationInFrames={70}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.88} />
      </Sequence>

      <ThreeCanvas
        width={1080}
        height={1920}
        dpr={1}
        gl={{antialias: true, powerPreference: 'high-performance'}}
      >
        <HerkesMemeWorld3D t={t} frame={frame} />
      </ThreeCanvas>

      {isThrillerOverlay && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(16, 68, 48, 0.14) 20%, rgba(4, 24, 18, 0.62) 100%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* High-safe iPhone "ESKİ SEVGİLİ" Notification Banner */}
      {(canNotifOp > 0.01 || heroNotifOp > 0.01) && (
        <div
          style={{
            position: 'absolute',
            top: 92,
            left: 56,
            right: 56,
            opacity: Math.max(canNotifOp, heroNotifOp),
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              background: 'rgba(17, 24, 39, 0.95)',
              border: '3px solid #22c55e',
              borderRadius: 26,
              padding: '18px 26px',
              boxShadow: '0 16px 40px rgba(0,0,0,0.78)',
              display: 'flex',
              alignItems: 'center',
              gap: 18,
            }}
          >
            <div
              style={{
                width: 66,
                height: 66,
                borderRadius: 18,
                background: '#22c55e',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: '"Montserrat", "Arial Black", sans-serif',
                fontWeight: 900,
                fontSize: 34,
                color: '#ffffff',
                flexShrink: 0,
              }}
            >
              W
            </div>
            <div style={{flex: 1}}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 4,
                }}
              >
                <span
                  style={{
                    fontFamily: '"Montserrat", "Arial Black", sans-serif',
                    fontWeight: 900,
                    fontSize: 26,
                    color: '#f87171',
                  }}
                >
                  ESKİ SEVGİLİ
                </span>
                <span
                  style={{
                    fontFamily: '"Montserrat", sans-serif',
                    fontWeight: 700,
                    fontSize: 22,
                    color: '#94a3b8',
                  }}
                >
                  {heroNotifOp > 0.01 ? '03:15' : '03:14'}
                </span>
              </div>
              <div
                style={{
                  fontFamily: '"Montserrat", "Arial Black", sans-serif',
                  fontWeight: 800,
                  fontSize: 32,
                  color: '#ffffff',
                }}
              >
                {heroNotifOp > 0.01 ? 'Barışalım mı? 🥺' : 'Uyudun mu? Özledim...'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Official Channel Angled Bold Yellow HUSS! / HUSS!! / HUSS!!! Popup */}
      {activeHuss && (
        <div
          style={{
            position: 'absolute',
            top: 170,
            left: 0,
            right: 0,
            textAlign: 'center',
            pointerEvents: 'none',
            transform: `scale(${0.62 + hussScale * 0.52}) rotate(${hussAngle}deg)`,
          }}
        >
          <span
            style={{
              fontFamily: '"Montserrat", "Arial Black", sans-serif',
              fontWeight: 900,
              fontSize: activeHuss.label === 'HUSS!!!' ? 126 : 108,
              color: '#FFE600',
              WebkitTextStroke: '10px #000000',
              textShadow: '0 14px 36px rgba(0,0,0,0.88)',
              letterSpacing: 4,
            }}
          >
            {activeHuss.label}
          </span>
        </div>
      )}

      {flashAlpha > 0.02 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#ffffff',
            opacity: flashAlpha,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Lower-Safe Turkish Captions */}
      {activeLine && (
        <div
          style={{
            position: 'absolute',
            bottom: 210,
            left: 44,
            right: 44,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              background: 'rgba(10, 14, 28, 0.88)',
              border: `4px solid ${speakerColor(activeLine.speaker)}`,
              borderRadius: 22,
              padding: '15px 26px',
              maxWidth: 980,
              textAlign: 'center',
              boxShadow: '0 12px 32px rgba(0, 0, 0, 0.78)',
            }}
          >
            <div
              style={{
                fontFamily: '"Montserrat", "Arial Black", sans-serif',
                fontWeight: 900,
                fontSize: 42,
                lineHeight: 1.18,
                color: speakerColor(activeLine.speaker),
                textShadow: '0 4px 0 #000000',
              }}
            >
              {activeLine.caption}
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
