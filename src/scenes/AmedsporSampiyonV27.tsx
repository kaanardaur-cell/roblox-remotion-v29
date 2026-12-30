import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import manifestJson from '../../public/audio/amedspor_sampiyon_v27/manifest.json';
import {CinemaPipelineV24} from '../shaders/CinemaPipelineV24';
import {
  CinemaDirectorV24,
  evalTransitionOpticsV24,
  type CinemaShotV24,
} from '../camera/CinemaDirectorV24';
import {CinemaActorV24} from '../components/CinemaActorV24';
import {RefereeWhistle3D} from '../locations/LivingStadiumArenaV24';
import {
  CenterCircleMangal3D,
  CigerDurumProp3D,
  DiyarbakirStadiumV27,
  FlyingWatermelon3D,
  HalayHandkerchief3D,
  OnGozluKopruV27,
  SpaceDiyarbakirViewV27,
  SuperLigTrophy3D,
  UclCigerTouchlineV27,
} from '../locations/AmedsporSampiyonWorldsV27';
import {ParticleBurstV20} from '../vfx/CinemaVFXV20';
import {
  LowkeyCaptionsV27,
  type LowkeyCaptionBeatV27,
} from '../vfx/LowkeyCaptionsV27';
import type {ModernFaceMood} from '../components/ModernVectorFace';

interface AmedManifestV27 {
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

const MANIFEST = manifestJson as AmedManifestV27;

export const AMEDSPOR_SAMPIYON_V27_FPS = MANIFEST.fps;
export const AMEDSPOR_SAMPIYON_V27_DURATION = MANIFEST.totalFrames;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

// Exact event frames synced to our 36.63s (2198f) deadpan Turkish football manifest!
const WHISTLE_SHOT_F = 148;    // "90+5, düdük çalıyor."
const ZERO_G_START = 236;      // "Diyarbakır'da YERÇEKİMİ iptal oluyor."
const UNDAV_SWOOP_START = 388; // "Stuttgart'tan DENİZ UNDAV sahaya iniyor."
const MELON_LAND_F = 515;      // Giant Diyarbakır watermelon lands cleanly on center circle!
const MELON_HERO_START = 576;  // "Jetle değil, DEV KARPUZUN üstünde."
const UNDAV_CU_START = 736;    // "Formayı giyiyor: Ben buradayım."
const TROPHY_START = 891;      // "TFF kupayı uzatıyor."
const MORPH_SHOT_START = 978;  // "Kupa bi anda KARPUZA dönüşüyor."
const MORPH_POOF_F = 1024;     // Trophy instantaneously turns into Diyarbakır watermelon!
const MANGAL_START = 1110;     // "Orta sahada MANGAL yanıyor."
const SPACE_START = 1232;      // "Dumanı UZAYDAN gözüküyor."
const KOPRU_START = 1349;      // "ON GÖZLÜ KÖPRÜ'DE halay başlıyor."
const MENDIL_CU_START = 1475;  // "Deniz Undav mendil sallıyor."
const DICLE_WIDE_START = 1588; // "Dicle YEŞİL KIRMIZI akıyor."
const UCL_START = 1700;        // "Ertesi hafta ŞAMPİYONLAR LİGİ."
const MADRID_WIDE_START = 1816;// "REAL MADRID deplasmana geliyor."
const MADRID_CU_START = 1940;  // "Taburede ciğer yiyip dönüyorlar:"
const MADRID_PUNCH_START = 2048;// "RÖVANŞA ÇIKMIYORUZ HOCAM."

const IMPACT_FRAMES = [MELON_LAND_F, MORPH_POOF_F, KOPRU_START, UCL_START];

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
 * Engine V27 — Pure Turkish Football × `@lowkey_turkish` Surreal Fever-Dream:
 *   "AMEDSPOR ŞAMPİYON OLSA NE OLUR?! (Deniz Undav Edition)"
 * - ZERO copied props (100% original Amedspor / Diyarbakır / Deniz Undav / Real Madrid comedy!)
 * - ZERO HUD, ZERO watermarks, ZERO "Abone Ol" clutter — ONLY crisp LowkeyCaptionsV27!
 * - 18 rapid 1.3–2.5s hard cuts, upper-half portrait framing (zero text-over-face!)
 */
const AmedsporSampiyonWorldV27: React.FC = () => {
  const frame = useCurrentFrame();

  const inStadium = frame < SPACE_START;
  const inSpace = frame >= SPACE_START && frame < KOPRU_START;
  const inKopru = frame >= KOPRU_START && frame < UCL_START;
  const inUcl = frame >= UCL_START;

  // Act 1: Zero Gravity lift in Diyarbakır Stadium
  const zeroGravity = frame >= ZERO_G_START && frame < UNDAV_SWOOP_START;
  const floatT = zeroGravity ? easeOut((frame - ZERO_G_START) / 70) : 0;

  // Act 2: Deniz Undav surfing giant Diyarbakır Watermelon from Stuttgart!
  const swoopT = easeOut((frame - UNDAV_SWOOP_START) / (MELON_LAND_F - UNDAV_SWOOP_START));
  const melonX = frame < MELON_LAND_F ? lerp(8.5, 0.0, swoopT) : 0.0;
  const melonY = frame < MELON_LAND_F ? lerp(11.5, 1.35, swoopT) : 1.35;
  const undavStandingOnPitch = frame >= UNDAV_CU_START && frame < TROPHY_START;
  const undavMouth =
    frame >= 812 && frame <= 886 ? Math.min(1, sampleRmsAt(frame, 1) * 1.4) : 0;
  const undavMoodCU: ModernFaceMood = frame >= 815 ? 'lowkeyManic' : 'lowkeyStoned';

  // Act 3: Trophy -> Watermelon poof morph
  const isMelonTrophy = frame >= MORPH_POOF_F;

  // Act 4: Halay bounce rhythm on On Gözlü Köprü
  const halayBounce = Math.abs(Math.sin(frame * 0.22)) * 0.42;

  // Act 5: Real Madrid #7 deadpan turn & lip-sync on "RÖVANŞA ÇIKMIYORUZ HOCAM."
  const rmTurnYaw =
    frame >= MADRID_CU_START ? easeInOut((frame - MADRID_CU_START) / 65) * 0.28 : 0;
  const rmMouth =
    frame >= MADRID_PUNCH_START && frame <= 2169
      ? Math.min(1, sampleRmsAt(frame, 4) * 1.45)
      : 0;

  // 18 Rapid Hard-Cut Cinema Shots (calibrated so every face sits cleanly ABOVE subtitles!)
  const shots: CinemaShotV24[] = useMemo(
    () => [
      // ACT 1: DİYARBAKIR STADYUMU 90+5 & ZERO GRAVITY (0..388)
      {
        id: 's01_scoreboard_champ',
        startFrame: 0,
        endFrame: WHISTLE_SHOT_F,
        transitionIn: 'hardCut',
        fromPos: [0.0, 5.2, 13.8],
        toPos: [0.0, 4.9, 11.4],
        lookAt: [0.0, 5.4, -12.0],
        fovStart: 52,
        fovEnd: 49,
        handheld: 0.06,
      },
      {
        id: 's02_ref_whistle_cu',
        startFrame: WHISTLE_SHOT_F,
        endFrame: ZERO_G_START,
        transitionIn: 'hardCut',
        fromPos: [0.25, 3.78, 6.25],
        toPos: [0.15, 3.74, 5.45],
        lookAt: [0.0, 3.25, 2.0],
        fovStart: 40,
        fovEnd: 37,
        handheld: 0.06,
      },
      {
        id: 's03_zero_gravity',
        startFrame: ZERO_G_START,
        endFrame: UNDAV_SWOOP_START,
        transitionIn: 'hardCut',
        fromPos: [0.2, 3.8, 12.6],
        toPos: [0.0, 4.9, 11.0],
        lookAt: [0.0, 3.8, -1.5],
        fovStart: 52,
        fovEnd: 50,
        handheld: 0.08,
      },

      // ACT 2: DENİZ UNDAV SURFS GIANT DİYARBAKIR WATERMELON (388..891)
      {
        id: 's04_undav_sky_swoop',
        startFrame: UNDAV_SWOOP_START,
        endFrame: MELON_LAND_F,
        transitionIn: 'hardCut',
        fromPos: [6.5, 11.5, 14.5],
        toPos: [1.5, 5.4, 11.2],
        lookAt: [5.5, 9.0, 0.5],
        lookAtEnd: [0.0, 3.2, 0.5],
        fovStart: 52,
        fovEnd: 50,
        handheld: 0.1,
      },
      {
        id: 's05_melon_land',
        startFrame: MELON_LAND_F,
        endFrame: MELON_HERO_START,
        transitionIn: 'hardCut',
        fromPos: [0.4, 3.8, 11.2],
        toPos: [0.2, 3.6, 9.8],
        lookAt: [0.0, 3.1, 0.5],
        fovStart: 50,
        fovEnd: 48,
        handheld: 0.1,
      },
      {
        id: 's06_melon_hero_pose',
        startFrame: MELON_HERO_START,
        endFrame: UNDAV_CU_START,
        transitionIn: 'hardCut',
        fromPos: [0.6, 4.7, 11.8],
        toPos: [0.3, 4.4, 10.4],
        lookAt: [0.0, 3.9, 0.5],
        fovStart: 50,
        fovEnd: 47,
        handheld: 0.05,
      },
      {
        id: 's07_undav_ben_buradayim',
        startFrame: UNDAV_CU_START,
        endFrame: TROPHY_START,
        transitionIn: 'hardCut',
        fromPos: [0.25, 3.78, 5.85],
        toPos: [0.15, 3.74, 4.95],
        lookAt: [0.0, 3.20, 1.5],
        fovStart: 41,
        fovEnd: 35,
        handheld: 0.06,
      },

      // ACT 3: TFF TROPHY -> WATERMELON MORPH & SPACE MANGAL SMOKE (891..1349)
      {
        id: 's08_tff_trophy',
        startFrame: TROPHY_START,
        endFrame: MORPH_SHOT_START,
        transitionIn: 'hardCut',
        fromPos: [0.0, 3.65, 11.2],
        toPos: [0.0, 3.55, 10.2],
        lookAt: [0.0, 2.85, 0.5],
        fovStart: 50,
        fovEnd: 48,
        handheld: 0.05,
      },
      {
        id: 's09_trophy_morph_melon',
        startFrame: MORPH_SHOT_START,
        endFrame: MANGAL_START,
        transitionIn: 'hardCut',
        fromPos: [0.0, 3.60, 10.4],
        toPos: [0.0, 3.52, 9.4],
        lookAt: [0.0, 2.95, 0.5],
        fovStart: 50,
        fovEnd: 47,
        handheld: 0.07,
      },
      {
        id: 's10_center_mangal',
        startFrame: MANGAL_START,
        endFrame: SPACE_START,
        transitionIn: 'hardCut',
        fromPos: [0.4, 3.9, 11.4],
        toPos: [0.2, 3.7, 9.6],
        lookAt: [0.0, 2.9, 0.0],
        fovStart: 50,
        fovEnd: 48,
        handheld: 0.06,
      },
      {
        id: 's11_space_satellite',
        startFrame: SPACE_START,
        endFrame: KOPRU_START,
        transitionIn: 'hardCut',
        fromPos: [0.0, 5.2, 17.5],
        toPos: [0.0, 5.6, 14.5],
        lookAt: [0.0, 3.8, 0.0],
        fovStart: 52,
        fovEnd: 48,
        handheld: 0.03,
      },

      // ACT 4: ON GÖZLÜ KÖPRÜ HALAY & GREEN-RED DİCLE RIVER (1349..1700)
      {
        id: 's12_kopru_halay_wide',
        startFrame: KOPRU_START,
        endFrame: MENDIL_CU_START,
        transitionIn: 'hardCut',
        fromPos: [0.5, 4.4, 14.8],
        toPos: [0.2, 4.1, 13.0],
        lookAt: [0.0, 1.8, 0.0],
        fovStart: 52,
        fovEnd: 49,
        handheld: 0.07,
      },
      {
        id: 's13_undav_mendil_cu',
        startFrame: MENDIL_CU_START,
        endFrame: DICLE_WIDE_START,
        transitionIn: 'hardCut',
        fromPos: [0.35, 4.05, 6.2],
        toPos: [0.20, 3.95, 5.3],
        lookAt: [0.0, 3.35, 0.0],
        fovStart: 42,
        fovEnd: 38,
        handheld: 0.07,
      },
      {
        id: 's14_dicle_birdseye',
        startFrame: DICLE_WIDE_START,
        endFrame: UCL_START,
        transitionIn: 'hardCut',
        fromPos: [0.0, 18.0, 12.0],
        toPos: [0.0, 15.8, 9.6],
        lookAt: [0.0, -1.5, 0.0],
        fovStart: 54,
        fovEnd: 52,
        handheld: 0.04,
      },

      // ACT 5: ŞAMPİYONLAR LİGİ — REAL MADRID TABUREDE CİĞER DÜRÜM TWIST (1700..2198)
      {
        id: 's15_ucl_board_reveal',
        startFrame: UCL_START,
        endFrame: MADRID_WIDE_START,
        transitionIn: 'hardCut',
        fromPos: [0.0, 4.9, 13.8],
        toPos: [0.0, 4.9, 10.6],
        lookAt: [0.0, 4.6, -5.0],
        fovStart: 50,
        fovEnd: 47,
        handheld: 0.05,
      },
      {
        id: 's16_madrid_stools_wide',
        startFrame: MADRID_WIDE_START,
        endFrame: MADRID_CU_START,
        transitionIn: 'hardCut',
        fromPos: [0.1, 3.9, 10.2],
        toPos: [0.0, 3.7, 9.0],
        lookAt: [0.1, 2.65, -0.6],
        fovStart: 52,
        fovEnd: 50,
        handheld: 0.04,
      },
      {
        id: 's17_madrid_ciger_cu',
        startFrame: MADRID_CU_START,
        endFrame: MADRID_PUNCH_START,
        transitionIn: 'hardCut',
        fromPos: [-0.95, 3.55, 3.85],
        toPos: [-1.15, 3.50, 3.15],
        lookAt: [-1.55, 2.95, -1.15],
        fovStart: 41,
        fovEnd: 38,
        handheld: 0.04,
      },
      {
        id: 's18_rovansa_cikmiyoruz',
        startFrame: MADRID_PUNCH_START,
        endFrame: AMEDSPOR_SAMPIYON_V27_DURATION + 10,
        transitionIn: 'hardCut',
        fromPos: [0.0, 3.55, 8.6],
        toPos: [0.0, 3.45, 7.6],
        lookAt: [0.0, 2.85, -0.8],
        fovStart: 50,
        fovEnd: 47,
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

      {/* ==================== ACTS 1–3: DİYARBAKIR STADYUMU ==================== */}
      {inStadium ? (
        <group>
          <DiyarbakirStadiumV27 frame={frame} zeroGravity={zeroGravity} />

          {/* ACT 1: Scoreboard Celebration, Referee 90+5 Whistle & Zero-G Floating Players */}
          {frame < UNDAV_SWOOP_START ? (
            <group>
              {/* Referee blowing 90+5 final whistle */}
              <CinemaActorV24
                outfitPreset="refereeKit"
                headwear="shortQuiff"
                shirtColor="#111827"
                pantsColor="#0f172a"
                shoeColor="#090d16"
                skinColor="#e8bf9a"
                pose={frame >= WHISTLE_SHOT_F ? 'refereeWhistleBlow' : 'idle'}
                mood={zeroGravity ? 'shocked' : 'hype'}
                position={[0, zeroGravity ? floatT * 1.8 : 0, 2.0]}
                rotation={[zeroGravity ? floatT * 0.25 : 0, 0, zeroGravity ? floatT * 0.3 : 0]}
                boneProps={
                  frame >= WHISTLE_SHOT_F
                    ? {rightHand: <RefereeWhistle3D frame={frame} blowing={true} />}
                    : undefined
                }
                rightHandGrip="uprightCup"
              />

              {/* Two Amedspor Players floating upward into mid-air during "YERÇEKİMİ İPTAL OLUYOR!" */}
              <CinemaActorV24
                outfitPreset="amedMatchKit"
                jerseyNumber="10"
                headwear="shortQuiff"
                shirtColor="#15803d"
                pantsColor="#111827"
                shoeColor="#dc2626"
                skinColor="#e8bf9a"
                pose={zeroGravity ? 'superheroFly' : 'cheerBounce'}
                mood={zeroGravity ? 'lowkeyStoned' : 'hype'}
                position={[-2.6, zeroGravity ? 0.8 + floatT * 3.2 : 0, -0.8]}
                rotation={[zeroGravity ? floatT * 0.45 : 0, 0.25, zeroGravity ? -floatT * 0.5 : 0]}
                autoBlink={false}
              />
              <CinemaActorV24
                outfitPreset="amedMatchKit"
                jerseyNumber="7"
                headwear="messyNoGlasses"
                shirtColor="#15803d"
                pantsColor="#111827"
                shoeColor="#15803d"
                skinColor="#f2cca8"
                pose={zeroGravity ? 'tPoseGlitch' : 'flexArms'}
                mood={zeroGravity ? 'lowkeyStoned' : 'happy'}
                position={[2.7, zeroGravity ? 0.6 + floatT * 2.6 : 0, -0.5]}
                rotation={[zeroGravity ? -floatT * 0.35 : 0, -0.25, zeroGravity ? floatT * 0.42 : 0]}
                autoBlink={false}
              />
            </group>
          ) : null}

          {/* ACT 2: DENİZ UNDAV SURFING GIANT DİYARBAKIR WATERMELON! */}
          {frame >= UNDAV_SWOOP_START && frame < TROPHY_START ? (
            <group>
              {!undavStandingOnPitch ? (
                <group position={[melonX, melonY, 0.5]}>
                  <FlyingWatermelon3D
                    scale={1.55}
                    withRocketFlame={frame < MELON_LAND_F + 12}
                    frame={frame}
                  />
                  {/* Deniz Undav (#26 Amedspor kit!) standing deadpan ON TOP of the giant watermelon! */}
                  <CinemaActorV24
                    outfitPreset="amedMatchKit"
                    jerseyNumber="26"
                    headwear="shortQuiff"
                    shirtColor="#15803d"
                    pantsColor="#111827"
                    shoeColor="#dc2626"
                    skinColor="#e5b891"
                    pose="hussFlexShowoff"
                    mood="lowkeyStoned"
                    position={[0, 1.42, 0]}
                    rotation={[0, 0.12, 0]}
                    autoBlink={false}
                  />
                </group>
              ) : (
                /* Tight Close-Up on Deniz Undav standing proudly in his #26 Amedspor kit ("Ben buradayım.") */
                <CinemaActorV24
                  outfitPreset="amedMatchKit"
                  jerseyNumber="26"
                  headwear="shortQuiff"
                  shirtColor="#15803d"
                  pantsColor="#111827"
                  shoeColor="#dc2626"
                  skinColor="#e5b891"
                  pose="flexArms"
                  mood={undavMoodCU}
                  mouthOpen={undavMouth}
                  position={[0, 0, 1.5]}
                  rotation={[0, 0, 0]}
                  autoBlink={false}
                />
              )}

              {/* Landing confetti burst right when giant watermelon thumps center circle! */}
              {frame >= MELON_LAND_F && frame < MELON_LAND_F + 40 ? (
                <ParticleBurstV20
                  position={[0, 1.2, 0.5]}
                  frame={frame}
                  triggerFrame={MELON_LAND_F}
                  colors={['#22c55e', '#dc2626', '#fef08a']}
                  count={28}
                  speed={4.5}
                />
              ) : null}
            </group>
          ) : null}

          {/* ACT 3A: TFF PRESIDENT EXTENDING TROPHY -> POOF INTO WATERMELON! */}
          {frame >= TROPHY_START && frame < MANGAL_START ? (
            <group>
              {/* TFF President on left */}
              <CinemaActorV24
                outfitPreset="executiveSuit"
                headwear="shortQuiff"
                shirtColor="#1e293b"
                pantsColor="#0f172a"
                shoeColor="#090d16"
                skinColor="#f2cca8"
                pose={isMelonTrophy ? 'shockedBackstep' : 'point'}
                mood={isMelonTrophy ? 'shocked' : 'neutral'}
                position={[-1.75, 0, 0.5]}
                rotation={[0, 0.65, 0]}
                autoBlink={false}
              />
              {/* Deniz Undav (#26) on right staring deadpan */}
              <CinemaActorV24
                outfitPreset="amedMatchKit"
                jerseyNumber="26"
                headwear="shortQuiff"
                shirtColor="#15803d"
                pantsColor="#111827"
                shoeColor="#dc2626"
                skinColor="#e5b891"
                pose="idle"
                mood="lowkeyStoned"
                position={[1.75, 0, 0.5]}
                rotation={[0, -0.55, 0]}
                autoBlink={false}
              />

              {/* Trophy held cleanly between them -> INSTANTLY POOFS INTO A WATERMELON! */}
              {!isMelonTrophy ? (
                <SuperLigTrophy3D position={[0.0, 2.35, 0.85]} scale={1.15} />
              ) : (
                <FlyingWatermelon3D
                  position={[0.0, 2.95, 0.85]}
                  rotation={[0.1, frame * 0.04, 0.08]}
                  scale={0.82}
                />
              )}

              {frame >= MORPH_POOF_F && frame < MORPH_POOF_F + 38 ? (
                <ParticleBurstV20
                  position={[0.0, 2.95, 0.85]}
                  frame={frame}
                  triggerFrame={MORPH_POOF_F}
                  colors={['#ffffff', '#22c55e', '#dc2626']}
                  count={26}
                  speed={3.8}
                />
              ) : null}
            </group>
          ) : null}

          {/* ACT 3B: GIANT CENTER-CIRCLE CİĞER MANGAL! */}
          {frame >= MANGAL_START ? (
            <group>
              <CenterCircleMangal3D position={[0, 0, 0]} frame={frame} />
              {/* Two green-red fans grilling ciğer şiş right behind the roaring mangal! */}
              <CinemaActorV24
                outfitPreset="amedMatchKit"
                jerseyNumber="21"
                headwear="messyNoGlasses"
                shirtColor="#15803d"
                pantsColor="#111827"
                shoeColor="#dc2626"
                skinColor="#e8bf9a"
                pose="cheerBounce"
                mood="lowkeyManic"
                position={[-2.1, 0, -2.4]}
                rotation={[0, 0.25, 0]}
                autoBlink={false}
              />
              <CinemaActorV24
                outfitPreset="amedMatchKit"
                jerseyNumber="26"
                headwear="shortQuiff"
                shirtColor="#15803d"
                pantsColor="#111827"
                shoeColor="#dc2626"
                skinColor="#e5b891"
                pose="wave"
                mood="lowkeyStoned"
                position={[2.1, 0, -2.4]}
                rotation={[0, -0.25, 0]}
                autoBlink={false}
              />
            </group>
          ) : null}
        </group>
      ) : null}

      {/* ==================== ACT 3C: SATELLITE SPACE VIEW ==================== */}
      {inSpace ? <SpaceDiyarbakirViewV27 frame={frame} /> : null}

      {/* ==================== ACT 4: ON GÖZLÜ KÖPRÜ HALAY ==================== */}
      {inKopru ? (
        <group>
          <OnGozluKopruV27 frame={frame} />
          {/* 5 Green-Red Amedspor Halay Dancers bouncing across On Gözlü Köprü (2.7u spacing, zero clipping!) */}
          {[-5.4, -2.7, 0.0, 2.7, 5.4].map((hx, hi) => {
            const isUndav = hi === 2;
            return (
              <CinemaActorV24
                key={hi}
                outfitPreset="amedMatchKit"
                jerseyNumber={isUndav ? '26' : String(7 + hi)}
                headwear={isUndav ? 'shortQuiff' : hi % 2 === 0 ? 'messyNoGlasses' : 'cap'}
                shirtColor="#15803d"
                pantsColor="#111827"
                shoeColor="#dc2626"
                skinColor={hi % 2 === 0 ? '#e5b891' : '#f2cca8'}
                pose={isUndav ? 'wave' : 'cheerBounce'}
                mood={isUndav ? 'lowkeyManic' : 'happy'}
                position={[hx, halayBounce, 0]}
                rotation={[0, 0, 0]}
                autoBlink={false}
                boneProps={
                  isUndav
                    ? {rightHand: <HalayHandkerchief3D frame={frame} />}
                    : undefined
                }
                rightHandGrip="uprightCup"
              />
            );
          })}
        </group>
      ) : null}

      {/* ==================== ACT 5: ŞAMPİYONLAR LİGİ — REAL MADRID CİĞER TWIST ==================== */}
      {inUcl ? (
        <group>
          <UclCigerTouchlineV27 />

          {/* Real Madrid #7 seated deadpan on RED plastic tabure, eating Lavaş Ciğer Dürüm! */}
          <CinemaActorV24
            outfitPreset="realMadridKit"
            jerseyNumber="7"
            headwear="messyNoGlasses"
            shirtColor="#f8fafc"
            pantsColor="#f8fafc"
            shoeColor="#eab308"
            skinColor="#9b6644"
            pose={frame >= MADRID_CU_START && frame < MADRID_PUNCH_START ? 'sipDrink' : 'sitRelaxed'}
            mood="lowkeyStoned"
            headLookAtYaw={rmTurnYaw}
            mouthOpen={rmMouth}
            position={[-1.55, 0.22, -1.15]}
            rotation={[0, 0.14, 0]}
            autoBlink={false}
            autoSpeakerLife={false}
            boneProps={{rightHand: <CigerDurumProp3D />}}
            rightHandGrip="uprightCup"
          />

          {/* Real Madrid #9 seated deadpan on BLUE plastic tabure beside him! */}
          <CinemaActorV24
            outfitPreset="realMadridKit"
            jerseyNumber="9"
            headwear="shortQuiff"
            shirtColor="#f8fafc"
            pantsColor="#f8fafc"
            shoeColor="#eab308"
            skinColor="#c9936d"
            pose="sitRelaxed"
            mood="lowkeyStoned"
            position={[1.45, 0.22, -1.15]}
            rotation={[0, -0.14, 0]}
            autoBlink={false}
            autoSpeakerLife={false}
          />

          {/* Shocked UCL Referee standing on the right touchline */}
          <CinemaActorV24
            outfitPreset="refereeKit"
            headwear="shortQuiff"
            shirtColor="#111827"
            pantsColor="#0f172a"
            shoeColor="#090d16"
            skinColor="#f2cca8"
            pose="facepalm"
            mood="shocked"
            position={[4.25, 0, 0.2]}
            rotation={[0, -1.05, 0]}
            autoBlink={false}
          />
        </group>
      ) : null}

      {/* Clean crisp Toy-Pixar color grading (ZERO washed-out white clipping!) */}
      <CinemaPipelineV24
        motionBlur={optics.motionBlur}
        zoomBlur={optics.zoomBlur}
        chromatic={0.0009 + optics.chromaticBoost}
        bloomStrength={0.18}
        bloomThreshold={1.26}
        saturation={1.14}
        contrast={1.06}
        vignette={0.14}
        sharpen={0.26}
      />
    </>
  );
};

export const AmedsporSampiyonV27: React.FC = () => {
  const frame = useCurrentFrame();
  // Duck chill lo-fi BGM gently right on the deadpan Real Madrid final line!
  const bgmVol = frame >= MADRID_PUNCH_START - 12 ? 0.12 : 0.25;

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
        camera={{fov: 50, near: 0.1, far: 320, position: [0, 5.2, 13.8]}}
      >
        <AmedsporSampiyonWorldV27 />
      </ThreeCanvas>

      {/* CLEAN SUBTITLES ONLY — ZERO HUD, ZERO WATERMARKS, ZERO "ABONE OL" CLUTTER! */}
      <LowkeyCaptionsV27 beats={CAPTION_BEATS} bottomPx={305} />

      {/* Master Deadpan Turkish VO + Anatolian Lo-Fi Rhodes BGM + Dry Surreal Foley */}
      <Audio src={staticFile(MANIFEST.voFile)} volume={1.0} />
      <Audio src={staticFile(MANIFEST.bgmFile)} volume={bgmVol} />

      <Sequence from={WHISTLE_SHOT_F + 14} durationInFrames={32}>
        <Audio src={staticFile('audio/amedspor_sampiyon_v27/sfx_whistle.wav')} volume={0.62} />
      </Sequence>
      <Sequence from={MELON_LAND_F - 38} durationInFrames={56}>
        <Audio src={staticFile('audio/amedspor_sampiyon_v27/sfx_melon_whoosh.wav')} volume={0.72} />
      </Sequence>
      <Sequence from={MORPH_POOF_F - 2} durationInFrames={22}>
        <Audio src={staticFile('audio/amedspor_sampiyon_v27/sfx_poof_morph.wav')} volume={0.76} />
      </Sequence>
      <Sequence from={MANGAL_START + 8} durationInFrames={88}>
        <Audio src={staticFile('audio/amedspor_sampiyon_v27/sfx_sizzle_smoke.wav')} volume={0.62} />
      </Sequence>
      <Sequence from={KOPRU_START + 6} durationInFrames={148}>
        <Audio src={staticFile('audio/amedspor_sampiyon_v27/sfx_halay_davul.wav')} volume={0.56} />
      </Sequence>
      <Sequence from={MADRID_CU_START + 12} durationInFrames={40}>
        <Audio src={staticFile('audio/amedspor_sampiyon_v27/sfx_crunch_plate.wav')} volume={0.54} />
      </Sequence>
    </AbsoluteFill>
  );
};
