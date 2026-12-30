import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import manifestJson from '../../public/audio/bim_poseti_kurali_v27/manifest.json';
import {CinemaPipelineV24} from '../shaders/CinemaPipelineV24';
import {
  CinemaDirectorV24,
  evalTransitionOpticsV24,
  type CinemaShotV24,
} from '../camera/CinemaDirectorV24';
import {CinemaActorV24} from '../components/CinemaActorV24';
import {RefereeWhistle3D} from '../locations/LivingStadiumArenaV24';
import {
  BimPoseti3D,
  DuckSlippers3D,
  MeseSokagiHouseFrontV27,
  StadiumTurnikeGateV27,
  TiltingStadiumPitchV27,
  TurkishDadMustache3D,
  TurkishKofteDinnerV27,
} from '../locations/LowkeyBimKuraliWorldsV27';
import {ParticleBurstV20} from '../vfx/CinemaVFXV20';
import {
  LowkeyCaptionsV27,
  type LowkeyCaptionBeatV27,
} from '../vfx/LowkeyCaptionsV27';
import type {ModernFaceMood} from '../components/ModernVectorFace';

interface LowkeyManifestV27 {
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  voFile: string;
  bgmFile: string;
  lines: Array<{
    id: string;
    text: string;
    ttsText: string;
    mode: 'default' | 'redPunch' | 'goldQuote' | 'cyanQuote';
    redWords: string[];
    startFrame: number;
    endFrame: number;
    words: Array<{word: string; startFrame: number; endFrame: number}>;
    rms: number[];
  }>;
}

const MANIFEST = manifestJson as LowkeyManifestV27;

export const BIM_POSETI_KURALI_V27_FPS = MANIFEST.fps;
export const BIM_POSETI_KURALI_V27_DURATION = MANIFEST.totalFrames;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

// Exact event frames synced to our 29.70s (1782f) @lowkey_turkish deadpan voiceover manifest
const GUARD_SPEAK_START = 128; // "Güvenlik soruyor: Bilet nerde kardeş?"
const GUARD_SPEAK_END = 297;
const BAG_PULL_START = 302;    // "Cebinden 50 kuruşluk BİM POŞETİ çıkarıyorsun."
const SCAN_MACRO_START = 456;  // "Üstünde barkod var abi. BİP. YEŞİL IŞIK."
const BEEP_F = 534;            // "BİP." -> RED flips to EMERALD GREEN!
const KANUN_MANIC_F = 586;     // "KANUNMUŞ LAN BU!" -> lowkeyManic starry eyes!
const PITCH_START = 647;       // "SAHA. Ördek terliklerle içeri yürüyorsun."
const BAG_DROP_START = 796;    // "Poşeti HAKEMİN kafasına geçiriyorsun."
const BAG_LAND_F = 858;        // Bag snaps bone-locked onto Referee's head!
const WHISTLE_START = 1045;    // "Düdüğü çalıyorsun."
const TILT_START = 1122;       // "Ama saha Bİ TEK SOLA yatıyor!" (Bird's-eye overhead!)
const HOUSE_START = 1369;      // "HOP! MEŞE SOKAĞI 14."
const DINNER_START = 1465;     // "İçeride bi aile."
const MAHMUT_TURN_START = 1558;// "Baba Mahmut sana dönüyor:"
const TUZ_PUNCH_START = 1668;  // "Tuzu uzat İSMAİL."

const IMPACT_FRAMES = [BEEP_F, BAG_LAND_F, HOUSE_START];

function sampleRmsAt(frame: number, lineIdx: number): number {
  const ln = MANIFEST.lines[lineIdx];
  if (!ln || frame < ln.startFrame || frame >= ln.endFrame) return 0;
  const idx = Math.min(ln.rms.length - 1, Math.max(0, frame - ln.startFrame));
  return ln.rms[idx] ?? 0;
}

const CAPTION_BEATS: LowkeyCaptionBeatV27[] = MANIFEST.lines.map((ln) => ({
  id: ln.id,
  startFrame: ln.startFrame,
  endFrame: ln.endFrame,
  words: ln.words,
  mode: ln.mode,
  redWords: ln.redWords,
}));

/**
 * Engine V27 — Pure `@lowkey_turkish` Surreal Fever-Dream Short:
 *   "BİM POŞETİ KURALI!" (29.70s • 1782f @ 60fps • 18 Rapid 1.0–2.1s Hard Cuts)
 * - ZERO cluttered HUD, ZERO watermarks, ZERO "Abone Ol" begging!
 * - Heavy-lidded pink/bloodshot `lowkeyStoned` & starry `lowkeyManic` faces
 * - Extreme macro inserts (`BİM • 0,50 TL` barcode green scan, yellow duck slippers on grass)
 * - Signature Bird's-Eye Top-Down Overhead Shot ("Ama saha Bİ TEK SOLA yatıyor!")
 * - Deadpan Turkish domestic intrusion punchline (`MEŞE SOKAĞI NO: 14`, Çaydanlık, Köfte, Mahmut & İsmail!)
 */
const BimPosetiKuraliWorldV27: React.FC = () => {
  const frame = useCurrentFrame();

  // Which of the 4 physical worlds is active on this frame?
  const inTurnstile = frame < PITCH_START;
  const inPitch = frame >= PITCH_START && frame < HOUSE_START;
  const inHouseFront = frame >= HOUSE_START && frame < DINNER_START;
  const inDinner = frame >= DINNER_START;

  // Act 1: Turnstile walk-in & BİM bag barcode scan
  const walkT1 = easeInOut((frame - 0) / 118);
  const protagX1 = lerp(-1.05, -0.85, walkT1);
  const protagZ1 = lerp(5.1, 2.35, walkT1);
  const protagWalking1 = frame < 116;
  const scannedGreen = frame >= BEEP_F;
  const armSpin = scannedGreen ? easeOut((frame - BEEP_F) / 22) * (Math.PI * 0.67) : 0;

  // Guard mouth sync on "Bilet nerde kardeş?" (frames 211..297)
  const guardMouth =
    frame >= 208 && frame <= GUARD_SPEAK_END ? Math.min(1, sampleRmsAt(frame, 0) * 1.45) : 0;

  // Protagonist mouth sync on "Üstünde barkod var abi." (457..530) & "KANUNMUŞ LAN BU!" (587..642)
  const protagMouth1 =
    (frame >= 457 && frame <= 530) || (frame >= 586 && frame <= 642)
      ? Math.min(1, sampleRmsAt(frame, 1) * 1.35)
      : 0;
  const protagMood1: ModernFaceMood =
    frame >= KANUN_MANIC_F ? 'lowkeyManic' : 'lowkeyStoned';

  // Act 2: Pitch walk in yellow duck slippers, BİM bag over Referee's head & 30° Left Pitch Tilt!
  const pitchWalkT = easeInOut((frame - PITCH_START) / 138);
  const protagPitchX = lerp(-4.2, -1.15, pitchWalkT);
  const protagPitchWalking = frame >= PITCH_START && frame < 788;
  const bagOnRefHead = frame >= BAG_LAND_F;
  const bagDropY = lerp(7.4, 4.72, easeOut((frame - BAG_DROP_START) / (BAG_LAND_F - BAG_DROP_START)));
  const pitchTilt =
    frame >= TILT_START ? easeInOut((frame - TILT_START) / 195) : 0;

  // Protagonist orientation on Pitch: faces Referee (+X) while walking & dropping bag, then turns toward camera for close-ups!
  const protagPitchRotY = frame >= 936 ? 0.42 : Math.PI / 2;

  // Act 3: Baba Mahmut slow deadpan head turn & lip-sync on "Tuzu uzat İSMAİL."
  const mahmutYaw =
    frame >= MAHMUT_TURN_START
      ? easeInOut((frame - MAHMUT_TURN_START) / 72) * 0.48
      : 0;
  const mahmutMouth =
    frame >= TUZ_PUNCH_START && frame <= 1753
      ? Math.min(1, sampleRmsAt(frame, 4) * 1.45)
      : 0;

  // 18 Rapid `@lowkey_turkish` Hard-Cut Shots (1.0–2.1s each, calibrated so faces sit in upper-middle ABOVE captions!)
  const shots: CinemaShotV24[] = useMemo(
    () => [
      // ACT 1: STADIUM TURNSTILE (0..647)
      {
        id: 's01_turnike_walk',
        startFrame: 0,
        endFrame: GUARD_SPEAK_START,
        transitionIn: 'hardCut',
        fromPos: [0.25, 3.8, 12.2],
        toPos: [0.15, 3.6, 10.6],
        lookAt: [0.35, 3.05, -0.4],
        fovStart: 50,
        fovEnd: 48,
        handheld: 0.08,
      },
      {
        id: 's02_guard_closeup',
        startFrame: GUARD_SPEAK_START,
        endFrame: 210,
        transitionIn: 'hardCut',
        fromPos: [0.15, 3.75, 2.55],
        toPos: [0.35, 3.72, 2.10],
        lookAt: [2.25, 3.40, -1.75],
        fovStart: 42,
        fovEnd: 39,
        handheld: 0.06,
      },
      {
        id: 's03_protag_bloodshot_cu',
        startFrame: 210,
        endFrame: BAG_PULL_START,
        transitionIn: 'hardCut',
        fromPos: [2.45, 3.85, -0.35],
        toPos: [2.15, 3.82, -0.10],
        lookAt: [-0.85, 3.35, 2.35],
        fovStart: 42,
        fovEnd: 38,
        handheld: 0.05,
      },
      {
        id: 's04_bim_bag_macro',
        startFrame: BAG_PULL_START,
        endFrame: 388,
        transitionIn: 'hardCut',
        fromPos: [0.85, 3.55, 4.45],
        toPos: [0.70, 3.52, 3.90],
        lookAt: [0.35, 3.40, 1.55],
        fovStart: 42,
        fovEnd: 39,
        handheld: 0.04,
      },
      {
        id: 's05_protag_holds_bag',
        startFrame: 388,
        endFrame: SCAN_MACRO_START,
        transitionIn: 'hardCut',
        fromPos: [2.5, 3.85, 5.2],
        toPos: [2.1, 3.78, 4.6],
        lookAt: [-0.3, 3.35, 2.05],
        fovStart: 45,
        fovEnd: 43,
        handheld: 0.06,
      },
      {
        id: 's06_barcode_scan_green',
        startFrame: SCAN_MACRO_START,
        endFrame: KANUN_MANIC_F,
        transitionIn: 'hardCut',
        fromPos: [1.45, 3.75, 3.75],
        toPos: [1.45, 3.60, 3.25],
        lookAt: [1.45, 3.20, 0.30],
        fovStart: 44,
        fovEnd: 40,
        handheld: 0.04,
      },
      {
        id: 's07_kanunmus_manic',
        startFrame: KANUN_MANIC_F,
        endFrame: PITCH_START,
        transitionIn: 'hardCut',
        fromPos: [2.35, 3.85, -0.25],
        toPos: [1.85, 3.80, 0.15],
        lookAt: [-0.85, 3.35, 2.35],
        fovStart: 42,
        fovEnd: 35,
        handheld: 0.14,
      },

      // ACT 2: STADIUM PITCH — DUCK SLIPPERS, BAG OVER REFEREE & TILTING FIELD (647..1369)
      {
        id: 's08_duck_slippers_macro',
        startFrame: PITCH_START,
        endFrame: 724,
        transitionIn: 'hardCut',
        fromPos: [-2.1, 1.45, 4.45],
        toPos: [-1.0, 1.35, 4.05],
        lookAt: [-3.2, 0.55, 0.2],
        lookAtEnd: [-2.0, 0.55, 0.2],
        fovStart: 44,
        fovEnd: 42,
        handheld: 0.05,
      },
      {
        id: 's09_pitch_standoff',
        startFrame: 724,
        endFrame: BAG_DROP_START,
        transitionIn: 'hardCut',
        fromPos: [0.25, 3.45, 9.6],
        toPos: [0.35, 3.35, 8.6],
        lookAt: [0.25, 2.55, 0.2],
        fovStart: 50,
        fovEnd: 48,
        handheld: 0.07,
      },
      {
        id: 's10_bag_over_referee',
        startFrame: BAG_DROP_START,
        endFrame: 936,
        transitionIn: 'hardCut',
        fromPos: [0.45, 3.75, 10.9],
        toPos: [0.55, 3.65, 9.6],
        lookAt: [0.45, 3.05, 0.2],
        fovStart: 50,
        fovEnd: 48,
        handheld: 0.07,
      },
      {
        id: 's11_protag_boss_cu',
        startFrame: 936,
        endFrame: WHISTLE_START,
        transitionIn: 'hardCut',
        fromPos: [0.45, 3.85, 4.45],
        toPos: [0.15, 3.82, 3.95],
        lookAt: [-1.15, 3.35, 0.2],
        fovStart: 40,
        fovEnd: 37,
        handheld: 0.05,
      },
      {
        id: 's12_whistle_blow_cu',
        startFrame: WHISTLE_START,
        endFrame: TILT_START,
        transitionIn: 'hardCut',
        fromPos: [0.25, 3.85, 3.85],
        toPos: [0.05, 3.82, 3.45],
        lookAt: [-1.15, 3.35, 0.2],
        fovStart: 38,
        fovEnd: 35,
        handheld: 0.06,
      },
      {
        id: 's13_birdseye_tilt_left',
        startFrame: TILT_START,
        endFrame: 1238,
        transitionIn: 'hardCut',
        fromPos: [0.0, 32.0, 5.2],
        toPos: [-2.4, 29.0, 4.2],
        lookAt: [-1.5, 0.0, 0.0],
        lookAtEnd: [-3.2, 0.0, -1.0],
        fovStart: 54,
        fovEnd: 52,
        handheld: 0.04,
      },
      {
        id: 's14_corner_pileup',
        startFrame: 1238,
        endFrame: HOUSE_START,
        transitionIn: 'hardCut',
        fromPos: [-3.5, 6.4, 4.8],
        toPos: [-4.8, 5.2, 2.6],
        lookAt: [-9.6, 1.4, -8.2],
        fovStart: 52,
        fovEnd: 48,
        handheld: 0.12,
      },

      // ACT 3: HOP! MEŞE SOKAĞI 14 & TURKISH KÖFTE DINNER PUNCHLINE (1369..1782)
      {
        id: 's15_mese_sokagi_14',
        startFrame: HOUSE_START,
        endFrame: DINNER_START,
        transitionIn: 'hardCut',
        fromPos: [0.0, 5.2, 14.8],
        toPos: [0.0, 5.2, 11.4],
        lookAt: [0.0, 4.5, -0.8],
        fovStart: 52,
        fovEnd: 48,
        handheld: 0.05,
      },
      {
        id: 's16_dinner_family_wide',
        startFrame: DINNER_START,
        endFrame: MAHMUT_TURN_START,
        transitionIn: 'hardCut',
        fromPos: [0.20, 4.05, 9.6],
        toPos: [0.15, 3.85, 8.7],
        lookAt: [0.15, 2.75, -0.3],
        fovStart: 52,
        fovEnd: 50,
        handheld: 0.04,
      },
      {
        id: 's17_mahmut_deadpan_turn',
        startFrame: MAHMUT_TURN_START,
        endFrame: TUZ_PUNCH_START,
        transitionIn: 'hardCut',
        fromPos: [-0.75, 3.45, 3.25],
        toPos: [-0.90, 3.42, 2.65],
        lookAt: [-1.15, 2.90, -1.85],
        fovStart: 40,
        fovEnd: 37,
        handheld: 0.04,
      },
      {
        id: 's18_tuzu_uzat_ismail',
        startFrame: TUZ_PUNCH_START,
        endFrame: BIM_POSETI_KURALI_V27_DURATION + 10,
        transitionIn: 'hardCut',
        fromPos: [0.25, 3.55, 7.45],
        toPos: [0.35, 3.40, 6.65],
        lookAt: [0.35, 2.75, -0.25],
        fovStart: 48,
        fovEnd: 45,
        handheld: 0.03,
      },
    ],
    [],
  );

  const optics = evalTransitionOpticsV24(frame, shots, IMPACT_FRAMES);

  return (
    <>
      <CinemaDirectorV24
        frame={frame}
        shots={shots}
        impactFrames={IMPACT_FRAMES}
        shakeMagnitude={0.22}
      />

      {/* ==================== ACT 1: STADIUM TURNSTILE ==================== */}
      {inTurnstile ? (
        <group>
          <StadiumTurnikeGateV27 scannedGreen={scannedGreen} armSpin={armSpin} />

          {/* Protagonist ("sen"): Yellow Street Hoodie + Yellow Duck Slippers + Heavy-Lidded Pink Bloodshot Eyes! */}
          <CinemaActorV24
            outfitPreset="streetHoodie"
            headwear="messyNoGlasses"
            shirtColor="#facc15"
            pantsColor="#0f766e"
            shoeColor="#facc15"
            skinColor="#f2cca8"
            pose={
              protagWalking1
                ? 'walk'
                : frame >= BAG_PULL_START
                  ? 'point'
                  : 'idle'
            }
            mood={protagMood1}
            mouthOpen={protagMouth1}
            position={[protagX1, 0, protagZ1]}
            rotation={[0, Math.PI * 0.72, 0]}
            autoBlink={frame < KANUN_MANIC_F}
            autoSpeakerLife={true}
            impactFrames={[BEEP_F]}
          />
          <DuckSlippers3D
            position={[protagX1, 0, protagZ1]}
            rotationY={Math.PI * 0.72}
          />

          {/* Stern Security Guard behind turnstile */}
          <CinemaActorV24
            outfitPreset="executiveSuit"
            headwear="cap"
            shirtColor="#1e293b"
            pantsColor="#0f172a"
            shoeColor="#090d16"
            skinColor="#e5b891"
            pose={
              scannedGreen
                ? 'shockedBackstep'
                : frame >= GUARD_SPEAK_START
                  ? 'point'
                  : 'smugFold'
            }
            mood={scannedGreen ? 'shocked' : 'angry'}
            mouthOpen={guardMouth}
            position={[2.25, 0, -1.75]}
            rotation={[0, -0.52, 0]}
          />

          {/* Hero 50-Kuruş BİM Plastic Bag (held out at frame 302..456, then right over scanner pad 456..586!) */}
          {frame >= BAG_PULL_START && frame < SCAN_MACRO_START ? (
            <BimPoseti3D
              position={[0.35, 3.65 + Math.sin(frame * 0.08) * 0.05, 1.55]}
              rotation={[0.04, 0.22, -0.06]}
              scale={1.15}
            />
          ) : null}

          {frame >= SCAN_MACRO_START && frame < KANUN_MANIC_F ? (
            <BimPoseti3D
              position={[
                1.45,
                lerp(4.05, 3.55, easeOut((frame - SCAN_MACRO_START) / 48)),
                0.55,
              ]}
              rotation={[0.14, 0.0, 0.0]}
              scale={1.08}
            />
          ) : null}

          {/* Crisp green sparkle pop right on "BİP. YEŞİL IŞIK." */}
          {frame >= BEEP_F && frame < BEEP_F + 38 ? (
            <ParticleBurstV20
              position={[1.45, 3.25, 0.35]}
              frame={frame}
              triggerFrame={BEEP_F}
              colors={['#22c55e', '#4ade80', '#fef08a']}
              count={22}
              speed={3.4}
            />
          ) : null}
        </group>
      ) : null}

      {/* ==================== ACT 2: STADIUM PITCH & TILTING FIELD ==================== */}
      {inPitch ? (
        <group>
          <TiltingStadiumPitchV27 tiltProgress={pitchTilt} />

          {/* Protagonist & Referee during flat pitch shots (647..1122) */}
          {frame < TILT_START ? (
            <group>
              <CinemaActorV24
                outfitPreset="streetHoodie"
                headwear="messyNoGlasses"
                shirtColor="#facc15"
                pantsColor="#0f766e"
                shoeColor="#facc15"
                skinColor="#f2cca8"
                pose={
                  protagPitchWalking
                    ? 'walk'
                    : frame >= WHISTLE_START
                      ? 'refereeWhistleBlow'
                      : frame >= BAG_DROP_START && frame < 936
                        ? 'point'
                        : 'idle'
                }
                mood="lowkeyStoned"
                position={[protagPitchX, 0, 0.2]}
                rotation={[0, protagPitchRotY, 0]}
                boneProps={
                  frame >= WHISTLE_START
                    ? {rightHand: <RefereeWhistle3D frame={frame} blowing={true} />}
                    : undefined
                }
                rightHandGrip="uprightCup"
              />
              <DuckSlippers3D
                position={[protagPitchX, 0, 0.2]}
                rotationY={protagPitchRotY}
              />

              {/* Referee — gets giant puffed BİM bag slipped cleanly over his entire head! */}
              <CinemaActorV24
                outfitPreset="refereeKit"
                headwear={bagOnRefHead ? 'none' : 'shortQuiff'}
                shirtColor="#111827"
                pantsColor="#0f172a"
                shoeColor="#090d16"
                skinColor="#e8bf9a"
                pose={bagOnRefHead ? 'shockedBackstep' : 'shocked'}
                mood="shocked"
                position={[1.85, 0, 0.2]}
                rotation={[0, -Math.PI / 2, 0]}
                boneProps={
                  bagOnRefHead
                    ? {
                        headTop: (
                          <BimPoseti3D
                            position={[0, -0.68, 0]}
                            rotation={[0, Math.PI / 2 - 0.12, 0]}
                            scale={1.08}
                            puffedOverHead={true}
                          />
                        ),
                      }
                    : undefined
                }
              />

              {/* Dropping BİM bag mid-air (frame 796..858) right before locking onto Referee's head! */}
              {frame >= BAG_DROP_START && !bagOnRefHead ? (
                <BimPoseti3D
                  position={[1.85, bagDropY, 0.2]}
                  rotation={[0, -0.18, 0]}
                  scale={1.06}
                  puffedOverHead={true}
                />
              ) : null}
            </group>
          ) : null}
        </group>
      ) : null}

      {/* ==================== ACT 3A: HOP! MEŞE SOKAĞI 14 EXTERIOR ==================== */}
      {inHouseFront ? <MeseSokagiHouseFrontV27 /> : null}

      {/* ==================== ACT 3B: TURKISH KÖFTE DINNER PUNCHLINE ==================== */}
      {inDinner ? (
        <group>
          <TurkishKofteDinnerV27 frame={frame} />

          {/* Baba Mahmut (warm cardigan + bone-locked Turkish Dad Mustache + unblinking deadpan slow turn!) */}
          <CinemaActorV24
            outfitPreset="cozyCardigan"
            headwear="shortQuiff"
            shirtColor="#78350f"
            pantsColor="#1e293b"
            shoeColor="#0f172a"
            skinColor="#e5b891"
            pose="sitRelaxed"
            mood="deadpan"
            headLookAtYaw={mahmutYaw}
            mouthOpen={mahmutMouth}
            position={[-1.15, 0.15, -1.85]}
            rotation={[0, 0.08, 0]}
            autoBlink={false}
            autoSpeakerLife={false}
            boneProps={{
              faceFront: <TurkishDadMustache3D />,
            }}
          />

          {/* Anne sitting calmly beside Mahmut behind the köfte table */}
          <CinemaActorV24
            outfitPreset="chicDress"
            headwear="grandmaBun"
            shirtColor="#0d9488"
            pantsColor="#134e4a"
            shoeColor="#0f172a"
            skinColor="#f2cca8"
            feminineFace={true}
            pose="sitRelaxed"
            mood="neutral"
            position={[1.55, 0.15, -1.85]}
            rotation={[0, -0.12, 0]}
            autoBlink={false}
            autoSpeakerLife={false}
          />

          {/* Tiny Shrunk Protagonist ("İsmail" / "sen") sitting DEADPAN right ON TOP of the dinner table beside the TUZ shaker! */}
          <group position={[1.85, 1.98, 0.25]} rotation={[0, -0.42, 0]} scale={0.42}>
            <CinemaActorV24
              outfitPreset="streetHoodie"
              headwear="messyNoGlasses"
              shirtColor="#facc15"
              pantsColor="#0f766e"
              shoeColor="#facc15"
              skinColor="#f2cca8"
              pose="sitRelaxed"
              mood="lowkeyStoned"
              position={[0, 0, 0]}
              rotation={[0, 0, 0]}
              autoBlink={false}
              autoSpeakerLife={false}
            />
            <DuckSlippers3D position={[0, 0, 0.55]} rotationY={0} />
          </group>
        </group>
      ) : null}

      {/* Bright, crisp toy-Pixar color grading (ZERO washed-out bloom!) */}
      <CinemaPipelineV24
        motionBlur={optics.motionBlur}
        zoomBlur={optics.zoomBlur}
        chromatic={0.0009 + optics.chromaticBoost}
        bloomStrength={0.18}
        bloomThreshold={1.26}
        saturation={1.12}
        contrast={1.06}
        vignette={0.13}
        sharpen={0.26}
      />
    </>
  );
};

export const BimPosetiKuraliV27: React.FC = () => {
  const frame = useCurrentFrame();
  // Duck BGM gently on the awkward deadpan final punchline ("Tuzu uzat İSMAİL.")
  const bgmVol = frame >= TUZ_PUNCH_START - 12 ? 0.12 : 0.26;

  return (
    <AbsoluteFill style={{backgroundColor: '#090d16'}}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows="percentage"
        dpr={1}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.96,
        }}
        camera={{fov: 48, near: 0.1, far: 300, position: [0.25, 3.8, 12.2]}}
      >
        <BimPosetiKuraliWorldV27 />
      </ThreeCanvas>

      {/* PURE @lowkey_turkish CLEAN SUBTITLES ONLY — ZERO HUD, ZERO WATERMARKS, ZERO "ABONE OL" SPAM! */}
      <LowkeyCaptionsV27 beats={CAPTION_BEATS} bottomPx={305} />

      {/* Master Deadpan Hypnotic Turkish VO + Weird Chill Lo-Fi Rhodes BGM + Dry Surreal Foley */}
      <Audio src={staticFile(MANIFEST.voFile)} volume={1.0} />
      <Audio src={staticFile(MANIFEST.bgmFile)} volume={bgmVol} />

      <Sequence from={BEEP_F} durationInFrames={26}>
        <Audio src={staticFile('audio/bim_poseti_kurali_v27/sfx_scanner_beep.wav')} volume={0.78} />
      </Sequence>
      <Sequence from={BAG_LAND_F - 8} durationInFrames={36}>
        <Audio src={staticFile('audio/bim_poseti_kurali_v27/sfx_bag_rustle.wav')} volume={0.74} />
      </Sequence>
      <Sequence from={WHISTLE_START + 2} durationInFrames={28}>
        <Audio src={staticFile('audio/bim_poseti_kurali_v27/sfx_tiny_whistle.wav')} volume={0.58} />
      </Sequence>
      <Sequence from={TILT_START + 22} durationInFrames={88}>
        <Audio src={staticFile('audio/bim_poseti_kurali_v27/sfx_pitch_slide.wav')} volume={0.62} />
      </Sequence>
      <Sequence from={HOUSE_START} durationInFrames={22}>
        <Audio src={staticFile('audio/bim_poseti_kurali_v27/sfx_hop_pop.wav')} volume={0.76} />
      </Sequence>
      <Sequence from={MAHMUT_TURN_START + 8} durationInFrames={48}>
        <Audio src={staticFile('audio/bim_poseti_kurali_v27/sfx_plate_clink.wav')} volume={0.54} />
      </Sequence>
    </AbsoluteFill>
  );
};
