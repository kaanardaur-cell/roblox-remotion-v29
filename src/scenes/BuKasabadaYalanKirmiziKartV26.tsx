import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import manifestJson from '../../public/audio/yalan_kirmizi_kart_v26/manifest.json';
import {CinemaPipelineV24} from '../shaders/CinemaPipelineV24';
import {
  CinemaDirectorV24,
  evalTransitionOpticsV24,
  type CinemaShotV24,
} from '../camera/CinemaDirectorV24';
import {CinemaActorV24} from '../components/CinemaActorV24';
import {evalHitStopFrameV24} from '../animation/CinemaMotionV24';
import {LivingTownWorldV21} from '../locations/LivingTownWorldV21';
import {MahalleBakkaliV26} from '../locations/HallederizWorldsV26';
import {RefereeWhistle3D, SoccerBall3D} from '../locations/LivingStadiumArenaV24';
import {
  CozyTurkishSalonV26,
  GiantSkyRedCard3D,
  GoldenEasterEgg3D,
  LeftBehindSneakers3D,
  NightHaliSahaV26,
  RedCardHandProp3D,
  TurkishClassroomV26,
  VanishBeam3D,
} from '../locations/YalanKirmiziKartWorldsV26';
import {
  AnimeImpactFrameV20,
  ParticleBurstV20,
  ShockwaveDomeV20,
} from '../vfx/CinemaVFXV20';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {ViralCaptionsV23, type CaptionLineV23} from '../vfx/ViralCaptionsV23';
import {ChannelGrowthOverlayV26} from '../components/ChannelGrowthOverlayV26';
import {YT_SHORTS_SAFE_ZONES} from '../config/channelProfilesV26';

interface YalanManifest {
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  voFile: string;
  bgmFile: string;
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

const MANIFEST = manifestJson as YalanManifest;

export const YALAN_KIRMIZI_KART_V26_FPS = MANIFEST.fps;
export const YALAN_KIRMIZI_KART_V26_DURATION = MANIFEST.totalFrames;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

// Exact event frames locked to the 60.23s Puck Turkish manifest!
const HOOK_REF_LAND_F = 148;    // l01_hook: "gökten bir HAKEM iniyor"
const WHISTLE_1_F = 588;        // l02_roblox_kid: "Hakem saniyesinde KIRMIZI KARTI çekti"
const ZAP_1_F = 696;            // l02_roblox_kid: "geriye sadece AYAKKABILARI kaldı!"
const HALISAHA_START_F = 826;   // l03_halisaha: "Halı sahada arkadaşım Emre..."
const MOON_TILT_F = 1068;       // l03_halisaha: "Hava GECEYDİ!"
const WHISTLE_2_F = 1148;       // l03_halisaha: "Emre de kırmızı kartı yiyip"
const ZAP_2_F = 1196;           // l03_halisaha: "YOK OLDU!"
const CLASS_START_F = 1262;     // l04_okul_bakkal: "Okulda Mert..."
const WHISTLE_3_F = 1380;       // l04_okul_bakkal: "KÖPEĞİ BİLE YOKTU!"
const ZAP_3_F = 1412;           // Mert vanishes from school desk!
const BAKKAL_START_F = 1466;    // l04_okul_bakkal: "Bakkal amca..."
const WHISTLE_4_F = 1614;       // l04_okul_bakkal: "kendi dükkanında"
const ZAP_4_F = 1652;           // l04_okul_bakkal: "SİLİNDİ!"
const SALON_START_F = 1729;     // l05_anne: "Ben ise 2 yıldır hiç yalan söylemedim..."
const REF_HOME_APPEAR_F = 2136; // l05_anne: "O an HAKEM evin ortasında belirdi!"
const KEREM_LEAP_F = 2388;      // l06_soru: "önüne atladım ve tek soruyu sordum"
const REF_LIE_F = 2785;         // l06_soru: "Hakem refleksle 'HAYIR ASLA!' dedi..."
const GIANT_CARD_DROP_F = 2968; // l07_twist_cta: "Ve gökten 6 METRELİK DEV KIRMIZI KART"
const GIANT_CARD_SLAM_F = 3078; // Slams right over Referee!
const REF_ZAP_F = 3152;         // Referee gets erased by his own rule!
const REUNION_START_F = 3238;   // l07_twist_cta: "Hakem oyundan atılınca herkes GERİ DÖNDÜ!"

const IMPACT_FRAMES = [
  HOOK_REF_LAND_F,
  ZAP_1_F,
  ZAP_2_F,
  ZAP_3_F,
  ZAP_4_F,
  REF_HOME_APPEAR_F,
  GIANT_CARD_SLAM_F,
  REUNION_START_F + 6,
];

function evalLineRms(frame: number): number {
  for (const ln of MANIFEST.lines) {
    if (frame >= ln.startFrame && frame < ln.endFrame) {
      const idx = Math.min(ln.rms.length - 1, Math.max(0, frame - ln.startFrame));
      return ln.rms[idx] ?? 0;
    }
  }
  return 0;
}

const YalanKirmiziKartStage3D: React.FC = () => {
  const rawFrame = useCurrentFrame();
  const {effectiveFrame: f} = evalHitStopFrameV24(rawFrame, IMPACT_FRAMES, 3);
  const voiceRms = evalLineRms(rawFrame);

  const isTownIntro = rawFrame < HALISAHA_START_F;
  const isHaliSaha = rawFrame >= HALISAHA_START_F && rawFrame < CLASS_START_F;
  const isClassroom = rawFrame >= CLASS_START_F && rawFrame < BAKKAL_START_F;
  const isBakkal = rawFrame >= BAKKAL_START_F && rawFrame < SALON_START_F;
  const isSalon = rawFrame >= SALON_START_F && rawFrame < REUNION_START_F;
  const isReunion = rawFrame >= REUNION_START_F;

  // =========================================================================
  // 18-SHOT 60 FPS CINEMA DIRECTOR CAMERA SCRIPT (ZERO OBSTRUCTIONS!)
  // =========================================================================
  const shots = useMemo<CinemaShotV24[]>(
    () => [
      // Shot 1 [0..150]: BRIGHT SUNLIT HOOK — REFEREE DESCENDS FROM SKY WITH BLAZING RED CARD!
      {
        id: 's01_hook_drop',
        startFrame: 0,
        endFrame: 150,
        preset: 'lowAngleHero',
        transitionIn: 'hardCut',
        fromPos: [-2.8, 3.0, 9.6],
        toPos: [-1.2, 3.4, 7.6],
        lookAt: [0.3, 3.2, -0.5],
        fovStart: 56,
        fovEnd: 52,
      },
      // Shot 2 [150..335]: REFEREE CLOSE-UP THRUSTING VERTICAL 3D RED CARD + WHISTLE SONIC RINGS!
      {
        id: 's02_ref_card_proof',
        startFrame: 150,
        endFrame: 335,
        preset: 'shotReverseA',
        transitionIn: 'crashZoomIn',
        transitionFrames: 7,
        fromPos: [2.6, 3.15, 5.6],
        toPos: [2.0, 3.05, 4.6],
        lookAt: [1.6, 2.75, -1.0],
        fovStart: 50,
        fovEnd: 46,
      },
      // Shot 3 [335..565]: COCKY KID POYRAZ BRAGGING "AMCAM ROBLOX'UN SAHİBİ" ON SUNLIT PLAZA!
      {
        id: 's03_roblox_kid',
        startFrame: 335,
        endFrame: 565,
        preset: 'shotReverseB',
        transitionIn: 'whipPanLeft',
        transitionFrames: 7,
        fromPos: [-2.2, 3.0, 6.8],
        toPos: [-0.8, 2.9, 5.8],
        lookAt: [0.0, 2.55, 0.2],
        fovStart: 52,
        fovEnd: 48,
      },
      // Shot 4 [565..690]: REFEREE TELEPORTS BESIDE POYRAZ & FLASHES KIRMIZI KART!
      {
        id: 's04_kid_redcard',
        startFrame: 565,
        endFrame: 690,
        preset: 'actionTrack',
        transitionIn: 'crashZoomOut',
        transitionFrames: 6,
        fromPos: [1.2, 3.2, 8.8],
        toPos: [0.8, 3.0, 8.0],
        lookAt: [1.2, 2.5, 0.0],
        fovStart: 56,
        fovEnd: 54,
      },
      // Shot 5 [690..826]: VANISH BEAM -> TILT CLEANLY DOWN ON EMPTY RED SNEAKERS!
      {
        id: 's05_empty_sneakers',
        startFrame: 690,
        endFrame: HALISAHA_START_F,
        preset: 'lowAngleHero',
        transitionIn: 'matchAction',
        fromPos: [0.6, 2.8, 6.8],
        toPos: [-0.8, 1.75, 4.4],
        lookAt: [0.0, 1.8, 0.2],
        lookAtEnd: [0.0, 0.45, 0.2],
        fovStart: 54,
        fovEnd: 46,
      },
      // Shot 6 [826..1068]: NIGHT HALI SAHA — EMRE MISSES WIDE & POINTS UP AT "SUN"!
      {
        id: 's06_halisaha_emre',
        startFrame: HALISAHA_START_F,
        endFrame: MOON_TILT_F,
        preset: 'orbitReveal',
        transitionIn: 'whipPanRight',
        transitionFrames: 8,
        fromPos: [-3.4, 3.2, 7.6],
        toPos: [2.2, 3.0, 7.0],
        lookAt: [0.4, 2.6, -1.0],
        fovStart: 56,
        fovEnd: 52,
      },
      // Shot 7 [1068..1148]: COMEDIC WHIP-TILT STRAIGHT UP TO GIANT FULL MOON & STARS ("HAVA GECEYDİ!")
      {
        id: 's07_giant_moon',
        startFrame: MOON_TILT_F,
        endFrame: WHISTLE_2_F,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanUp',
        transitionFrames: 7,
        fromPos: [1.2, 3.0, 6.8],
        toPos: [1.6, 3.4, 6.2],
        lookAt: [4.6, 15.2, -32.0],
        fovStart: 52,
        fovEnd: 46,
      },
      // Shot 8 [1148..1262]: REFEREE TELEPORTS ON HALI SAHA & ZAPS EMRE OFF THE FIELD!
      {
        id: 's08_emre_zapped',
        startFrame: WHISTLE_2_F,
        endFrame: CLASS_START_F,
        preset: 'actionTrack',
        transitionIn: 'crashZoomOut',
        transitionFrames: 6,
        fromPos: [-1.4, 3.1, 8.2],
        toPos: [0.6, 2.9, 7.4],
        lookAt: [1.2, 2.5, 0.2],
        fovStart: 56,
        fovEnd: 54,
      },
      // Shot 9 [1262..1466]: SUNLIT CLASSROOM — MERT "KÖPEĞİM YEDİ" -> VANISHES FROM DESK!
      {
        id: 's09_classroom_mert',
        startFrame: CLASS_START_F,
        endFrame: BAKKAL_START_F,
        preset: 'shotReverseA',
        transitionIn: 'whipPanRight',
        transitionFrames: 8,
        fromPos: [-1.8, 3.4, 7.6],
        toPos: [1.4, 3.2, 7.0],
        lookAt: [1.0, 2.9, -2.0],
        fovStart: 56,
        fovEnd: 54,
      },
      // Shot 10 [1466..1729]: MAHALLE BAKKALI + HIDDEN GOLDEN EASTER EGG ON TOP RIGHT SHELF!
      {
        id: 's10_bakkal_zap',
        startFrame: BAKKAL_START_F,
        endFrame: SALON_START_F,
        preset: 'orbitReveal',
        transitionIn: 'whipPanLeft',
        transitionFrames: 8,
        fromPos: [-2.0, 3.4, 6.2],
        toPos: [1.6, 3.3, 5.8],
        lookAt: [1.1, 3.1, -2.6],
        fovStart: 56,
        fovEnd: 54,
      },
      // Shot 11 [1729..1950]: WARM EVENING TURKISH SALON — KEREM & EXHAUSTED MOM!
      {
        id: 's11_salon_warm',
        startFrame: SALON_START_F,
        endFrame: 1950,
        preset: 'orbitReveal',
        transitionIn: 'whipPanRight',
        transitionFrames: 9,
        fromPos: [-2.4, 3.2, 7.6],
        toPos: [1.2, 3.1, 6.8],
        lookAt: [-0.2, 2.6, -1.6],
        fovStart: 54,
        fovEnd: 50,
      },
      // Shot 12 [1950..2136]: TENDER CLOSE-UP ON MOM SMILING BRAVELY ("İYİYİM EVLADIM")
      {
        id: 's12_mom_closeup',
        startFrame: 1950,
        endFrame: REF_HOME_APPEAR_F,
        preset: 'shotReverseA',
        transitionIn: 'crashZoomIn',
        transitionFrames: 8,
        fromPos: [-0.8, 3.05, 4.8],
        toPos: [-1.4, 2.98, 3.8],
        lookAt: [-2.8, 2.7, -1.6],
        fovStart: 48,
        fovEnd: 44,
      },
      // Shot 13 [2136..2388]: RED ALARM!! REFEREE TELEPORTS INTO LIVING ROOM (CLEAN 3.6u SEPARATION!)
      {
        id: 's13_ref_in_salon',
        startFrame: REF_HOME_APPEAR_F,
        endFrame: KEREM_LEAP_F,
        preset: 'dutchTension',
        transitionIn: 'crashZoomOut',
        transitionFrames: 7,
        fromPos: [-0.8, 3.45, 9.8],
        toPos: [0.6, 3.3, 9.2],
        lookAt: [0.2, 2.65, -1.6],
        fovStart: 58,
        fovEnd: 56,
        roll: -0.045,
      },
      // Shot 14 [2388..2560]: HEROIC LEAP — KEREM STEPS BETWEEN MOM & REFEREE!
      {
        id: 's14_kerem_shield',
        startFrame: KEREM_LEAP_F,
        endFrame: 2560,
        preset: 'actionTrack',
        transitionIn: 'whipPanLeft',
        transitionFrames: 7,
        fromPos: [-1.4, 3.3, 9.2],
        toPos: [0.2, 3.15, 8.6],
        lookAt: [0.2, 2.65, -1.5],
        fovStart: 56,
        fovEnd: 54,
      },
      // Shot 15 [2560..2725]: UNOBSTRUCTED 3/4 FRONT CLOSE-UP ON KEREM ASKING THE GENIUS QUESTION!
      {
        id: 's15_the_question',
        startFrame: 2560,
        endFrame: 2725,
        preset: 'shotReverseA',
        transitionIn: 'crashZoomIn',
        transitionFrames: 7,
        fromPos: [2.3, 3.15, 3.8],
        toPos: [1.7, 3.05, 3.1],
        lookAt: [0.2, 2.8, -1.4],
        fovStart: 48,
        fovEnd: 44,
      },
      // Shot 16 [2725..2968]: TENSE PUSH-IN ON REFEREE BLURTING "HAYIR ASLA!" -> PURE HORROR!
      {
        id: 's16_ref_blunder',
        startFrame: 2725,
        endFrame: GIANT_CARD_DROP_F,
        preset: 'shotReverseB',
        transitionIn: 'whipPanRight',
        transitionFrames: 7,
        fromPos: [0.0, 3.05, 4.6],
        toPos: [1.4, 3.0, 3.4],
        lookAt: [3.2, 2.75, -1.5],
        fovStart: 48,
        fovEnd: 43,
      },
      // Shot 17 [2968..3238]: CLIMAX!! 6-METRE GIANT SKY RED CARD CRASHES DOWN BEHIND REFEREE!
      {
        id: 's17_giant_card_climax',
        startFrame: GIANT_CARD_DROP_F,
        endFrame: REUNION_START_F,
        preset: 'lowAngleHero',
        transitionIn: 'crashZoomOut',
        transitionFrames: 7,
        fromPos: [-2.4, 3.3, 10.4],
        toPos: [1.8, 3.9, 10.0],
        lookAt: [2.0, 4.1, -2.0],
        fovStart: 60,
        fovEnd: 58,
      },
      // Shot 18 [3238..3614]: JOYFUL SUNLIT TOWN REUNION — ALL CHARACTERS FULL-FRAME + SUBSCRIBE CTA!
      {
        id: 's18_reunion_finale',
        startFrame: REUNION_START_F,
        endFrame: YALAN_KIRMIZI_KART_V26_DURATION,
        preset: 'orbitReveal',
        transitionIn: 'whipPanLeft',
        transitionFrames: 9,
        fromPos: [-2.0, 3.85, 13.8],
        toPos: [1.8, 3.95, 13.2],
        lookAt: [0.0, 2.8, 0.2],
        fovStart: 56,
        fovEnd: 54,
      },
    ],
    [],
  );

  const optics = evalTransitionOpticsV24(rawFrame, shots, IMPACT_FRAMES);

  // =========================================================================
  // HELPER: Smooth vanish scale + lift when someone gets erased!
  // =========================================================================
  const evalVanish = (triggerF: number) => {
    if (f < triggerF) return {visible: true, scale: 1, liftY: 0};
    const u = clamp01((f - triggerF) / 26);
    if (u >= 1) return {visible: false, scale: 0, liftY: 4};
    return {visible: true, scale: Math.max(0.01, 1 - u), liftY: u * 3.8};
  };

  // Town Intro animation states
  const hookRefDropU = easeOut(clamp01((f - 78) / (HOOK_REF_LAND_F - 78)));
  const hookRefY = lerp(16.0, 0.0, hookRefDropU);
  const kidVanish = evalVanish(ZAP_1_F);
  const emreVanish = evalVanish(ZAP_2_F);
  const mertVanish = evalVanish(ZAP_3_F);
  const bakkalVanish = evalVanish(ZAP_4_F);
  const refFinaleVanish = evalVanish(REF_ZAP_F);

  // 6m Giant Sky Red Card slamming smoothly from y = 14 -> y = 5.4 directly over Referee!
  const giantCardU = easeOut(clamp01((f - GIANT_CARD_DROP_F) / (GIANT_CARD_SLAM_F - GIANT_CARD_DROP_F)));
  const giantCardY = lerp(15.5, 5.1, giantCardU);

  // Kerem stands cleanly at x=-0.4 beside Mom (-2.8), 3.6u clear of Referee (+3.2) -> leaps heroically to x=+0.2!
  const keremLeapU = easeOut(clamp01((f - KEREM_LEAP_F) / 26));
  const salonKeremX = f < KEREM_LEAP_F ? -0.45 : lerp(-0.45, 0.2, keremLeapU);
  const salonKeremZ = f < KEREM_LEAP_F ? -0.75 : lerp(-0.75, -1.4, keremLeapU);
  const salonKeremRotY = f < REF_HOME_APPEAR_F ? -0.95 : lerp(-0.95, 1.32, clamp01((f - REF_HOME_APPEAR_F) / 22));

  // Reunion pop-in spring scale for returned townsfolk!
  const reunionPop = easeOut(clamp01((f - REUNION_START_F) / 30));

  return (
    <>
      <CinemaDirectorV24
        frame={rawFrame}
        fps={60}
        shots={shots}
        impactFrames={IMPACT_FRAMES}
        shakeMagnitude={0.28}
      />

      {/* ===================================================================
          WORLD 1: BRIGHT SUNLIT PIXAR TOWN STREET (Hook + Roblox Kid!)
         =================================================================== */}
      {isTownIntro && (
        <group>
          <LivingTownWorldV21
            frame={f}
            theme="pixarMorning"
            showTraffic={true}
            showAmbientPedestrians={true}
            showStringLights={true}
          />

          {/* Narrator KEREM introducing the rule & watching Poyraz get erased! */}
          <CinemaActorV24
            position={[-2.9, 0, 1.6]}
            rotation={[0, 0.55, 0]}
            outfitPreset="techWindbreaker"
            primaryColor="#2563eb"
            secondaryColor="#0f172a"
            accentColor="#facc15"
            skinColor="#f2cca8"
            headwear="shortQuiff"
            hairColor="#1c1917"
            mood={f >= ZAP_1_F ? 'shocked' : f < 335 ? 'curious' : 'smug'}
            pose={f < 150 ? 'dramaticPoint' : f >= ZAP_1_F ? 'dramaticGasp' : 'idle'}
            mouthOpen={f < 335 ? voiceRms * 0.85 : 0}
            phaseOffset={0.4}
          />

          {/* COCKY KID POYRAZ ("Amcam Roblox'un sahibi!") -> ZAPPED LEAVING ONLY SNEAKERS! */}
          {f >= 335 && kidVanish.visible && (
            <CinemaActorV24
              position={[0.0, kidVanish.liftY, 0.2]}
              rotation={[0, f >= WHISTLE_1_F ? 0.85 : -0.15, 0]}
              scale={kidVanish.scale}
              outfitPreset="streetHoodie"
              primaryColor="#f97316"
              secondaryColor="#1e293b"
              accentColor="#ef4444"
              skinColor="#ecc29c"
              headwear="backwardsCap"
              hairColor="#3b2414"
              mood={f >= WHISTLE_1_F ? 'shocked' : 'smug'}
              pose={f >= WHISTLE_1_F ? 'shockedBackstep' : 'talk'}
              mouthOpen={f < WHISTLE_1_F ? 0.45 + Math.sin(f * 0.4) * 0.25 : 0.75}
              phaseOffset={1.6}
            />
          )}

          {/* Iconic Empty Red Sneakers left cleanly on the sunlit pavement! */}
          {f >= ZAP_1_F + 6 && <LeftBehindSneakers3D position={[0.0, 0, 0.2]} color="#ef4444" />}

          {/* SKY-DESCENDING 3D REFEREE WITH WHISTLE & BLAZING RED CARD! */}
          {(f < 335 || f >= 565) && (
            <CinemaActorV24
              position={f < 335 ? [1.6, hookRefY, -1.0] : [2.8, 0, -0.3]}
              rotation={[0, f < 335 ? -0.22 : -1.15, 0]}
              scale={1.04}
              outfitPreset="refereeKit"
              primaryColor="#f8fafc"
              secondaryColor="#090d16"
              accentColor="#dc2626"
              skinColor="#f2cca8"
              headwear="shortQuiff"
              hairColor="#334155"
              mood="angry"
              pose={
                f >= 150 && f < 335
                  ? 'dramaticPoint'
                  : f >= WHISTLE_1_F && f < ZAP_1_F
                    ? 'refereeWhistleBlow'
                    : 'dramaticPoint'
              }
              phaseOffset={2.2}
              autoSpeakerLife={false}
              boneProps={{
                rightHand: <RedCardHandProp3D active={f >= 135} />,
                faceFront: (
                  <RefereeWhistle3D
                    frame={f}
                    blowing={(f >= 155 && f < 220) || (f >= WHISTLE_1_F && f < WHISTLE_1_F + 55)}
                  />
                ),
              }}
            />
          )}

          <ShockwaveDomeV20
            frame={rawFrame}
            triggerFrame={HOOK_REF_LAND_F}
            durationFrames={40}
            position={[1.6, 0.2, -1.0]}
            color="#ef4444"
            maxRadius={6.0}
          />
          <VanishBeam3D frame={rawFrame} triggerFrame={ZAP_1_F} position={[0.0, 0, 0.2]} />
          <ParticleBurstV20
            frame={rawFrame}
            triggerFrame={ZAP_1_F}
            position={[0.0, 2.2, 0.2]}
            colors={['#ef4444', '#ffffff', '#facc15']}
            count={34}
            speed={10.5}
            durationFrames={44}
          />
        </group>
      )}

      {/* ===================================================================
          WORLD 2: NIGHT HALI SAHA + GIANT FULL MOON ("Güneş gözüme girdi!")
         =================================================================== */}
      {isHaliSaha && (
        <group>
          <NightHaliSahaV26 frame={f} />

          {/* Missed soccer ball resting way wide right of the empty Halı Saha goal! */}
          <SoccerBall3D position={[5.6, 0.38, -9.8]} scale={1.05} />

          {/* EMRE missing empty goal and pointing straight UP at the night sky! */}
          {emreVanish.visible && (
            <CinemaActorV24
              position={[-0.2, emreVanish.liftY, 0.4]}
              rotation={[0, f >= WHISTLE_2_F ? 1.1 : 0.25, 0]}
              scale={emreVanish.scale}
              outfitPreset="fbMatchKit"
              jerseyNumber="7"
              primaryColor="#facc15"
              secondaryColor="#0f2964"
              accentColor="#1d4ed8"
              skinColor="#e5b58a"
              headwear="messyNoGlasses"
              hairColor="#1c1917"
              mood={f >= WHISTLE_2_F ? 'shocked' : 'angry'}
              pose={f >= WHISTLE_2_F ? 'shockedBackstep' : 'dramaticPoint'}
              mouthOpen={f < MOON_TILT_F ? 0.55 : 0.8}
              phaseOffset={1.2}
            />
          )}
          {f >= ZAP_2_F + 6 && <LeftBehindSneakers3D position={[-0.2, 0, 0.4]} color="#0f2964" />}

          {/* Referee teleports onto Halı Saha and erases Emre! */}
          {f >= WHISTLE_2_F - 6 && (
            <CinemaActorV24
              position={[2.9, 0, 0.0]}
              rotation={[0, -1.25, 0]}
              scale={1.04}
              outfitPreset="refereeKit"
              primaryColor="#f8fafc"
              secondaryColor="#090d16"
              accentColor="#dc2626"
              skinColor="#f2cca8"
              headwear="shortQuiff"
              hairColor="#334155"
              mood="angry"
              pose={f < ZAP_2_F ? 'refereeWhistleBlow' : 'dramaticPoint'}
              phaseOffset={3.1}
              autoSpeakerLife={false}
              boneProps={{
                rightHand: <RedCardHandProp3D active={true} />,
                faceFront: <RefereeWhistle3D frame={f} blowing={f >= WHISTLE_2_F && f < WHISTLE_2_F + 48} />,
              }}
            />
          )}

          <VanishBeam3D frame={rawFrame} triggerFrame={ZAP_2_F} position={[-0.2, 0, 0.4]} />
          <ParticleBurstV20
            frame={rawFrame}
            triggerFrame={ZAP_2_F}
            position={[-0.2, 2.2, 0.4]}
            colors={['#ef4444', '#ffffff', '#facc15']}
            count={32}
            speed={10.5}
            durationFrames={42}
          />
        </group>
      )}

      {/* ===================================================================
          WORLD 3A: SUNLIT TURKISH CLASSROOM (Mert "Köpeğim ödevimi yedi!")
         =================================================================== */}
      {isClassroom && (
        <group>
          <TurkishClassroomV26 showEmptyNotebook={true} />

          {/* MERT standing behind center wooden school desk lying about his homework! */}
          {mertVanish.visible && (
            <CinemaActorV24
              position={[0.0, mertVanish.liftY, -1.7]}
              rotation={[0, f >= WHISTLE_3_F ? 0.95 : 0.08, 0]}
              scale={mertVanish.scale}
              outfitPreset="casualTee"
              primaryColor="#0284c7"
              secondaryColor="#1e293b"
              accentColor="#f8fafc"
              skinColor="#f6d7b9"
              headwear="shortQuiff"
              hairColor="#3b2414"
              mood={f >= WHISTLE_3_F ? 'shocked' : 'curious'}
              pose={f >= WHISTLE_3_F ? 'shockedBackstep' : 'talk'}
              mouthOpen={f < WHISTLE_3_F ? 0.45 : 0.78}
              phaseOffset={2.1}
            />
          )}

          {/* Referee teleports into classroom beside chalkboard & erases Mert! */}
          {f >= WHISTLE_3_F - 8 && (
            <CinemaActorV24
              position={[3.1, 0, -1.6]}
              rotation={[0, -1.35, 0]}
              scale={1.04}
              outfitPreset="refereeKit"
              primaryColor="#f8fafc"
              secondaryColor="#090d16"
              accentColor="#dc2626"
              skinColor="#f2cca8"
              headwear="shortQuiff"
              hairColor="#334155"
              mood="angry"
              pose={f < ZAP_3_F ? 'refereeWhistleBlow' : 'dramaticPoint'}
              phaseOffset={1.1}
              autoSpeakerLife={false}
              boneProps={{
                rightHand: <RedCardHandProp3D active={true} />,
                faceFront: <RefereeWhistle3D frame={f} blowing={f >= WHISTLE_3_F && f < WHISTLE_3_F + 42} />,
              }}
            />
          )}

          <VanishBeam3D frame={rawFrame} triggerFrame={ZAP_3_F} position={[0.0, 0, -1.7]} />
          <ParticleBurstV20
            frame={rawFrame}
            triggerFrame={ZAP_3_F}
            position={[0.0, 2.2, -1.7]}
            colors={['#ef4444', '#ffffff', '#38bdf8']}
            count={30}
            speed={10.0}
            durationFrames={40}
          />
        </group>
      )}

      {/* ===================================================================
          WORLD 3B: MAHALLE BAKKALI + HIDDEN GOLDEN EASTER EGG!
         =================================================================== */}
      {isBakkal && (
        <group>
          <MahalleBakkaliV26 frame={f} roofBurst={0} />

          {/* VIRAL HIDDEN EASTER EGG: Tiny gleaming Golden Trophy perched subtly on top-right snack shelf! */}
          <GoldenEasterEgg3D frame={f} position={[4.1, 5.25, -5.85]} />

          {/* BAKKAL AMCA behind wooden counter claiming "Valla gelişine veriyorum yeğenim!" */}
          {bakkalVanish.visible && (
            <CinemaActorV24
              position={[0.0, bakkalVanish.liftY, -2.6]}
              rotation={[0, f >= WHISTLE_4_F ? 0.95 : 0.05, 0]}
              scale={bakkalVanish.scale}
              outfitPreset="cashierApron"
              primaryColor="#15803d"
              secondaryColor="#334155"
              accentColor="#facc15"
              skinColor="#e5b58a"
              headwear="none"
              mood={f >= WHISTLE_4_F ? 'shocked' : 'smug'}
              pose={f >= WHISTLE_4_F ? 'shockedBackstep' : 'talk'}
              mouthOpen={f < WHISTLE_4_F ? 0.52 : 0.8}
              phaseOffset={2.7}
            />
          )}

          {/* Referee teleports inside Bakkal & flashes Red Card! */}
          {f >= WHISTLE_4_F - 8 && (
            <CinemaActorV24
              position={[3.15, 0, -2.4]}
              rotation={[0, -1.35, 0]}
              scale={1.04}
              outfitPreset="refereeKit"
              primaryColor="#f8fafc"
              secondaryColor="#090d16"
              accentColor="#dc2626"
              skinColor="#f2cca8"
              headwear="shortQuiff"
              hairColor="#334155"
              mood="angry"
              pose={f < ZAP_4_F ? 'refereeWhistleBlow' : 'dramaticPoint'}
              phaseOffset={0.9}
              autoSpeakerLife={false}
              boneProps={{
                rightHand: <RedCardHandProp3D active={true} />,
                faceFront: <RefereeWhistle3D frame={f} blowing={f >= WHISTLE_4_F && f < WHISTLE_4_F + 44} />,
              }}
            />
          )}

          <VanishBeam3D frame={rawFrame} triggerFrame={ZAP_4_F} position={[0.0, 0, -2.6]} />
          <ParticleBurstV20
            frame={rawFrame}
            triggerFrame={ZAP_4_F}
            position={[0.0, 2.3, -2.6]}
            colors={['#ef4444', '#ffffff', '#facc15']}
            count={32}
            speed={10.5}
            durationFrames={42}
          />
        </group>
      )}

      {/* ===================================================================
          WORLD 4: EVENING TURKISH LIVING ROOM (EMOTIONAL MOM + 6M RED CARD TWIST!)
         =================================================================== */}
      {isSalon && (
        <group>
          <CozyTurkishSalonV26
            frame={f}
            alarmRed={
              f >= REF_HOME_APPEAR_F && f < REF_ZAP_F + 25
                ? f >= GIANT_CARD_DROP_F
                  ? 1.0
                  : 0.55
                : 0
            }
          />

          {/* MOM (Warm burgundy cardigan + shoulderBob hair — stands cleanly upright, ZERO horizontal shoe soles!) */}
          <CinemaActorV24
            position={[-2.8, 0, -1.6]}
            rotation={[0, 0.82, 0]}
            outfitPreset="cozyCardigan"
            primaryColor="#9f1239"
            secondaryColor="#1e293b"
            accentColor="#f8fafc"
            skinColor="#f6d7b9"
            headwear="shoulderBob"
            hairColor="#4a2c1d"
            mood={
              f < 1985
                ? 'sad'
                : f < REF_HOME_APPEAR_F
                  ? 'happy'
                  : f < GIANT_CARD_SLAM_F
                    ? 'shocked'
                    : 'happy'
            }
            pose={
              f < REF_HOME_APPEAR_F
                ? 'talk'
                : f < GIANT_CARD_SLAM_F
                  ? 'shockedBackstep'
                  : 'dramaticGasp'
            }
            mouthOpen={f >= 1985 && f < REF_HOME_APPEAR_F ? 0.35 : 0}
            phaseOffset={1.1}
            autoSpeakerLife={false}
          />

          {/* KEREM (Hero protagonist leaping between Mom & Referee asking the genius question!) */}
          <CinemaActorV24
            position={[salonKeremX, 0, salonKeremZ]}
            rotation={[0, salonKeremRotY, 0]}
            outfitPreset="techWindbreaker"
            primaryColor="#2563eb"
            secondaryColor="#0f172a"
            accentColor="#facc15"
            skinColor="#f2cca8"
            headwear="shortQuiff"
            hairColor="#1c1917"
            mood={
              f < REF_HOME_APPEAR_F
                ? 'sad'
                : f < GIANT_CARD_DROP_F
                  ? 'fireRage'
                  : 'smug'
            }
            pose={
              f < KEREM_LEAP_F
                ? 'idle'
                : f < GIANT_CARD_DROP_F
                  ? 'dramaticPoint'
                  : 'flexArms'
            }
            mouthOpen={f >= 2520 && f < 2730 ? voiceRms * 0.9 : 0}
            phaseOffset={2.0}
          />

          {/* REFEREE IN LIVING ROOM (x=+3.2, 3.6u clear of Kerem!) -> CRUSHED BY 6M GIANT RED CARD! */}
          {f >= REF_HOME_APPEAR_F && refFinaleVanish.visible && (
            <CinemaActorV24
              position={[3.2, refFinaleVanish.liftY, -1.5]}
              rotation={[0, -1.35, 0]}
              scale={1.04 * refFinaleVanish.scale}
              outfitPreset="refereeKit"
              primaryColor="#f8fafc"
              secondaryColor="#090d16"
              accentColor="#dc2626"
              skinColor="#f2cca8"
              headwear="shortQuiff"
              hairColor="#334155"
              mood={
                f < REF_LIE_F
                  ? 'angry'
                  : f < REF_LIE_F + 80
                    ? 'smug'
                    : 'shocked'
              }
              pose={
                f < REF_LIE_F
                  ? 'dramaticPoint'
                  : f < REF_LIE_F + 80
                    ? 'talk'
                    : 'shockedBackstep'
              }
              mouthOpen={f >= REF_LIE_F && f < REF_LIE_F + 85 ? 0.55 : f >= GIANT_CARD_DROP_F ? 0.9 : 0}
              phaseOffset={3.4}
              autoSpeakerLife={false}
              boneProps={{
                rightHand: <RedCardHandProp3D active={f < GIANT_CARD_DROP_F} />,
                faceFront: (
                  <RefereeWhistle3D
                    frame={f}
                    blowing={f >= REF_HOME_APPEAR_F && f < REF_HOME_APPEAR_F + 45}
                  />
                ),
              }}
            />
          )}

          {/* COLOSSAL 6-METRE SKY RED CARD SLAMMING CLEANLY RIGHT BEHIND THE REFEREE (ZERO BODY CLIPPING!) */}
          {f >= GIANT_CARD_DROP_F && (
            <GiantSkyRedCard3D
              frame={f}
              position={[3.2, giantCardY, -2.75]}
              scale={0.95}
            />
          )}

          <ShockwaveDomeV20
            frame={rawFrame}
            triggerFrame={REF_HOME_APPEAR_F}
            durationFrames={38}
            position={[3.2, 0.25, -1.5]}
            color="#ef4444"
            maxRadius={5.8}
          />
          <ShockwaveDomeV20
            frame={rawFrame}
            triggerFrame={GIANT_CARD_SLAM_F}
            durationFrames={48}
            position={[3.2, 3.0, -2.0]}
            color="#facc15"
            maxRadius={8.0}
          />
          <ParticleBurstV20
            frame={rawFrame}
            triggerFrame={GIANT_CARD_SLAM_F}
            position={[3.2, 3.2, -2.0]}
            colors={['#ef4444', '#facc15', '#ffffff']}
            count={48}
            speed={12.0}
            durationFrames={56}
          />
          <VanishBeam3D frame={rawFrame} triggerFrame={REF_ZAP_F} position={[3.2, 0, -1.5]} color="#facc15" />
        </group>
      )}

      {/* ===================================================================
          WORLD 5: BRIGHT SUNLIT TOWN REUNION FINALE (EVERYONE RETURNS!)
         =================================================================== */}
      {isReunion && (
        <group>
          <LivingTownWorldV21
            frame={f}
            theme="pixarMorning"
            showTraffic={true}
            showAmbientPedestrians={true}
            showStringLights={true}
          />

          {/* KEREM Center Hero Celebrating */}
          <CinemaActorV24
            position={[0.0, 0, 1.4]}
            rotation={[0, 0.04, 0]}
            outfitPreset="techWindbreaker"
            primaryColor="#2563eb"
            secondaryColor="#0f172a"
            accentColor="#facc15"
            skinColor="#f2cca8"
            headwear="shortQuiff"
            hairColor="#1c1917"
            mood="happy"
            pose="cheerBounce"
            phaseOffset={0.5}
          />

          {/* MOM Safe & Smiling beside Kerem (2.6u clean spacing!) */}
          <CinemaActorV24
            position={[-2.65, 0, 1.1]}
            rotation={[0, 0.28, 0]}
            outfitPreset="cozyCardigan"
            primaryColor="#9f1239"
            secondaryColor="#1e293b"
            accentColor="#f8fafc"
            skinColor="#f6d7b9"
            headwear="shoulderBob"
            hairColor="#4a2c1d"
            mood="happy"
            pose="wave"
            phaseOffset={1.2}
          />

          {/* EMRE Returned safely from Halı Saha (2.65u clean spacing!) */}
          <CinemaActorV24
            position={[2.65, 0, 1.0]}
            rotation={[0, -0.25, 0]}
            scale={Math.max(0.05, reunionPop)}
            outfitPreset="fbMatchKit"
            jerseyNumber="7"
            primaryColor="#facc15"
            secondaryColor="#0f2964"
            accentColor="#1d4ed8"
            skinColor="#e5b58a"
            headwear="messyNoGlasses"
            hairColor="#1c1917"
            mood="happy"
            pose="flexArms"
            phaseOffset={1.9}
          />

          {/* BAKKAL AMCA & MERT & POYRAZ Returned in Background Row (clean >= 3.2u spacing!) */}
          <CinemaActorV24
            position={[-4.2, 0, -2.0]}
            rotation={[0, 0.35, 0]}
            scale={Math.max(0.05, reunionPop)}
            outfitPreset="cashierApron"
            primaryColor="#15803d"
            secondaryColor="#334155"
            accentColor="#facc15"
            skinColor="#e5b58a"
            headwear="none"
            mood="happy"
            pose="wave"
            phaseOffset={2.6}
          />
          <CinemaActorV24
            position={[4.2, 0, -2.0]}
            rotation={[0, -0.35, 0]}
            scale={Math.max(0.05, reunionPop)}
            outfitPreset="casualTee"
            primaryColor="#0284c7"
            secondaryColor="#1e293b"
            accentColor="#f8fafc"
            skinColor="#f6d7b9"
            headwear="shortQuiff"
            hairColor="#3b2414"
            mood="happy"
            pose="cheerBounce"
            phaseOffset={3.1}
          />
          <CinemaActorV24
            position={[0.0, 0, -2.6]}
            rotation={[0, 0, 0]}
            scale={Math.max(0.05, reunionPop)}
            outfitPreset="streetHoodie"
            primaryColor="#f97316"
            secondaryColor="#1e293b"
            accentColor="#ef4444"
            skinColor="#ecc29c"
            headwear="backwardsCap"
            hairColor="#3b2414"
            mood="smug"
            pose="wave"
            phaseOffset={3.8}
          />

          <ShockwaveDomeV20
            frame={rawFrame}
            triggerFrame={REUNION_START_F + 4}
            durationFrames={48}
            position={[0, 0.3, 0.2]}
            color="#facc15"
            maxRadius={8.5}
          />
          <ParticleBurstV20
            frame={rawFrame}
            triggerFrame={REUNION_START_F + 4}
            position={[0, 2.5, 0.2]}
            colors={['#facc15', '#ffffff', '#38bdf8', '#22c55e']}
            count={52}
            speed={12.0}
            durationFrames={64}
          />
        </group>
      )}

      {/* GPU Post-Processing Cinema Pipeline (Bloom threshold 1.32 prevents ANY white washout!) */}
      <CinemaPipelineV24
        enableAO={true}
        aoIntensity={0.34}
        aoRadius={0.42}
        bloomStrength={isSalon && f >= REF_HOME_APPEAR_F ? 0.20 : 0.14}
        bloomThreshold={1.32}
        bloomRadius={0.42}
        motionBlur={optics.motionBlur}
        zoomBlur={optics.zoomBlur}
        saturation={isSalon ? 1.15 : 1.18}
        contrast={1.07}
        sharpen={0.26}
        vignette={isSalon && f >= REF_HOME_APPEAR_F ? 0.24 : 0.16}
        warmth={isSalon ? 0.042 : 0.024}
        chromatic={0.0009 + optics.zoomBlur * 0.02}
      />
    </>
  );
};

// Safe-zone kinetic stamp overlay (strictly at top: 256px — ZERO HUD/caption overlap!)
const KineticStampV26: React.FC<{
  frame: number;
  start: number;
  end: number;
  text: string;
  color: string;
  border?: string;
}> = ({frame, start, end, text, color, border = '#ffffff'}) => {
  if (frame < start || frame > end) return null;
  const age = frame - start;
  const scale = age < 10 ? 0.55 + (age / 10) * 0.55 : age < 16 ? 1.1 - ((age - 10) / 6) * 0.1 : 1.0;
  const op = frame > end - 10 ? Math.max(0, (end - frame) / 10) : 1;
  return (
    <div
      style={{
        position: 'absolute',
        top: YT_SHORTS_SAFE_ZONES.stampTopPx,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 42,
        opacity: op,
        transform: `scale(${scale}) rotate(-1.5deg)`,
      }}
    >
      <div
        style={{
          background: 'rgba(9, 13, 22, 0.88)',
          border: `4px solid ${border}`,
          borderRadius: 18,
          padding: '10px 26px',
          fontFamily: '"Impact", "Arial Black", sans-serif',
          fontSize: 52,
          fontWeight: 900,
          letterSpacing: 1.6,
          color,
          textShadow: '0 4px 12px rgba(0,0,0,0.75)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.55)',
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const BuKasabadaYalanKirmiziKartV26: React.FC = () => {
  const frame = useCurrentFrame();

  const captionLines = useMemo<CaptionLineV23[]>(
    () =>
      MANIFEST.lines.map((ln) => ({
        id: ln.id,
        speaker: ln.speaker,
        text: ln.text,
        mood: ln.mood,
        startFrame: ln.startFrame,
        endFrame: ln.endFrame,
        words: ln.words,
      })),
    [],
  );

  // Live Eliminated Counter HUD in verified YT Shorts Safe Zone!
  const erasedCount =
    frame >= REUNION_START_F
      ? 0
      : frame >= REF_ZAP_F
        ? 5
        : frame >= ZAP_4_F
          ? 4
          : frame >= ZAP_3_F
            ? 3
            : frame >= ZAP_2_F
              ? 2
              : frame >= ZAP_1_F
                ? 1
                : 0;

  const hudLabel =
    frame >= REUNION_START_F
      ? 'KURAL BOZULDU!'
      : frame >= GIANT_CARD_DROP_F
        ? 'TERS KÖŞE!'
        : frame >= REF_HOME_APPEAR_F
          ? 'ALARM • EVİN İÇİ!'
          : 'KIRMIZI KART SAYACI';
  const hudValue =
    frame >= REUNION_START_F
      ? 'HERKES DÖNDÜ!'
      : frame >= GIANT_CARD_DROP_F
        ? 'HAKEM ATILDI!'
        : `${erasedCount} KİŞİ SİLİNDİ`;
  const hudAccent =
    frame >= REUNION_START_F ? '#4ade80' : frame >= GIANT_CARD_DROP_F ? '#facc15' : '#ef4444';

  const speedLinesActive =
    (frame >= GIANT_CARD_DROP_F && frame < REF_ZAP_F + 24) ||
    (frame >= REF_HOME_APPEAR_F && frame < REF_HOME_APPEAR_F + 38);

  // Iconic TEMPOREX - Numbers BGM drops to DEAD SILENCE on Referee's blunder ("Hayır, asla...") -> ROARS BACK on 6m Red Card!
  const bgmVolume =
    frame >= REF_LIE_F - 8 && frame < GIANT_CARD_DROP_F
      ? 0.0
      : frame >= REUNION_START_F
        ? 0.24
        : 0.20;

  return (
    <AbsoluteFill style={{backgroundColor: '#050814'}}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows="percentage"
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.02,
        }}
        camera={{fov: 54, near: 0.1, far: 300}}
      >
        <YalanKirmiziKartStage3D />
      </ThreeCanvas>

      {/* Dramatic Crimson Edge Pulse when Referee enters the Living Room! */}
      {frame >= REF_HOME_APPEAR_F && frame < REUNION_START_F && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            boxShadow: `inset 0 0 110px 20px rgba(239, 68, 68, ${0.18 + Math.sin(frame * 0.3) * 0.08})`,
          }}
        />
      )}

      {speedLinesActive && <MangaSpeedLines mode="radial" color="#ef4444" opacity={0.30} />}
      <AnimeImpactFrameV20
        triggerFrames={[ZAP_1_F, ZAP_2_F, ZAP_4_F, REF_HOME_APPEAR_F, GIANT_CARD_SLAM_F]}
        durationFrames={3}
      />

      {/* Safe-Zone Kinetic Event Stamps */}
      <KineticStampV26 frame={frame} start={ZAP_1_F} end={815} text="KIRMIZI KART • SİLİNDİ!" color="#f8fafc" border="#ef4444" />
      <KineticStampV26 frame={frame} start={MOON_TILT_F} end={1145} text="HAVA GECEYDİ!!" color="#fef08a" border="#38bdf8" />
      <KineticStampV26 frame={frame} start={GIANT_CARD_SLAM_F} end={3230} text="6M DEV KIRMIZI KART!" color="#facc15" border="#ef4444" />

      {/* @Bad0menlarry V26 Safe-Zone HUD, Handle Pill & Final 4.5s Subscribe + Part-2 End-Card! */}
      <ChannelGrowthOverlayV26
        channel="Bad0menlarry"
        totalFrames={YALAN_KIRMIZI_KART_V26_DURATION}
        hudLabel={hudLabel}
        hudValue={hudValue}
        hudAccent={hudAccent}
        hudPulse={frame >= REF_HOME_APPEAR_F}
        endCtaHeadline="BÖLÜM 2 İÇİN ABONE OL >>"
        endCtaSubline="SEN BU SORUYU KİME SORARDIN? YAZ!"
        endCtaSeconds={4.5}
      />

      {/* Safe-Zone Viral Word-by-Word Captions (bottom: 345px) */}
      <ViralCaptionsV23
        lines={captionLines}
        stylePreset="geloHighlight"
        bottomPx={YT_SHORTS_SAFE_ZONES.captionBottomPx}
      />

      {/* MASTER AUDIO MIX: Calm Single-Voice Turkish Puck VO + TEMPOREX Numbers (with silence drop!) + Bespoke SFX! */}
      <Audio src={staticFile(MANIFEST.voFile)} volume={1.0} />
      <Audio src={staticFile(MANIFEST.bgmFile)} volume={bgmVolume} loop />

      {/* Referee Whistles */}
      {[155, WHISTLE_1_F, WHISTLE_2_F, WHISTLE_3_F, WHISTLE_4_F, REF_HOME_APPEAR_F].map((wf) => (
        <Sequence key={`wh_${wf}`} from={wf} durationInFrames={36}>
          <Audio src={staticFile('audio/yalan_kirmizi_kart_v26/sfx_whistle.wav')} volume={0.56} />
        </Sequence>
      ))}

      {/* Red-Card Vanish Beam Zaps */}
      {[ZAP_1_F, ZAP_2_F, ZAP_3_F, ZAP_4_F].map((zf) => (
        <Sequence key={`zp_${zf}`} from={zf} durationInFrames={48}>
          <Audio src={staticFile('audio/yalan_kirmizi_kart_v26/sfx_redcard_zap.wav')} volume={0.68} />
        </Sequence>
      ))}

      {/* Emotional Tension Sub-Bass Drops */}
      <Sequence from={REF_HOME_APPEAR_F - 4} durationInFrames={100}>
        <Audio src={staticFile('audio/yalan_kirmizi_kart_v26/sfx_sub_drop.wav')} volume={0.65} />
      </Sequence>
      <Sequence from={REF_LIE_F + 38} durationInFrames={100}>
        <Audio src={staticFile('audio/yalan_kirmizi_kart_v26/sfx_sub_drop.wav')} volume={0.55} />
      </Sequence>

      {/* Climax 6-Metre Giant Sky Red Card Slam & Referee Vanish! */}
      <Sequence from={GIANT_CARD_DROP_F + 50} durationInFrames={120}>
        <Audio src={staticFile('audio/yalan_kirmizi_kart_v26/sfx_giant_card.wav')} volume={0.78} />
      </Sequence>

      {/* Golden Town Restoration Chime! */}
      <Sequence from={REUNION_START_F} durationInFrames={105}>
        <Audio src={staticFile('audio/yalan_kirmizi_kart_v26/sfx_revive_burst.wav')} volume={0.68} />
      </Sequence>

      {/* Crisp Camera Whip-Pan Whooshes */}
      {[335, 826, 1068, 1262, 1466, 1729, 2388, 2968, 3238].map((sw) => (
        <Sequence key={`sw_${sw}`} from={sw} durationInFrames={18}>
          <Audio src={staticFile('audio/yalan_kirmizi_kart_v26/sfx_whoosh.wav')} volume={0.32} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
