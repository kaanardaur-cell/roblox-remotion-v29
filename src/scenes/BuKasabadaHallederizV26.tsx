import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import manifestJson from '../../public/audio/hallederiz_v26/manifest.json';
import {CinemaPipelineV24} from '../shaders/CinemaPipelineV24';
import {
  CinemaDirectorV24,
  evalTransitionOpticsV24,
  type CinemaShotV24,
} from '../camera/CinemaDirectorV24';
import {CinemaActorV24} from '../components/CinemaActorV24';
import {evalHitStopFrameV24} from '../animation/CinemaMotionV24';
import {LivingMetropolisV23} from '../locations/LivingMetropolisV23';
import {
  Banknot10TL3D,
  DevMatematikOdevi3D,
  DevVida3D,
  GizliAltinDeposuV26,
  GoldBar3D,
  MahalleBakkaliV26,
  MaliyeBriefcase3D,
  TurkishSalonInteriorV26,
} from '../locations/HallederizWorldsV26';
import {
  AnimeImpactFrameV20,
  ParticleBurstV20,
  ShockwaveDomeV20,
} from '../vfx/CinemaVFXV20';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {ViralCaptionsV23, type CaptionLineV23} from '../vfx/ViralCaptionsV23';
import type {ModernFaceMood} from '../components/ModernVectorFace';

interface HallederizManifest {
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
    startFrame: number;
    endFrame: number;
    words: Array<{word: string; startFrame: number; endFrame: number}>;
    rms: number[];
  }>;
}

const MANIFEST = manifestJson as HallederizManifest;
export const HALLEDERIZ_V26_FPS = MANIFEST.fps;
export const HALLEDERIZ_V26_DURATION = MANIFEST.totalFrames;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

// ==================== EXACT SYNCED CUE FRAMES FROM TURKISH PUCK MANIFEST ====================
// EXPLOSIVE FIRST 3-SECOND HOOK BEATS (0..185):
const HOOK_POP1_F = 48;         // Tiny tea cup -> x2!
const HOOK_POP2_F = 72;         // x2 -> x4!
const HOOK_BOOM_F = 96;         // x4 -> COLOSSAL 4.0 METRE TEA CUP SLAM!
const HOOK_FLASH_SCREW_F = 114; // 0.38s Flash Teaser: 8m Giant Screw!
const HOOK_FLASH_10TL_F = 137;  // 0.40s Flash Teaser: 4.096x Giant 10 TL Roof Burst!
const HOOK_FLASH_MALIYE_F = 161;// 0.40s Flash Teaser: Maliye Raid!
const GLASS_CLINK_F = HOOK_BOOM_F;
const STREET_START_F = 933;
const SCREW_REVEAL_F = 1095;
const ODEV_START_F = 1467;

const BAKKAL_START_F = 1969;
const BANKNOT_GROW_1_F = 2784; // "2'ye"
const BANKNOT_GROW_2_F = 2803; // "4'e"
const BANKNOT_GROW_3_F = 2824; // "4.096"
const ROOF_BURST_F = 3010;     // "patlattı"
const MALIYE_RAID_F = 3115;    // Maliye inspectors storm in!

const BAKKAL_SMIRK_F = 3386;   // "Bakkal amca hiç şaşırmamıştı"
const VAULT_START_F = 3615;    // "yeraltındaki gizli depoda"
const SALON_TWIST_F = 4092;    // "Hatta eve döndüğümde şok oldum"
const GOLD_POUR_F = 4455;      // "dev çay bardağının içinde gizli altın"
const FINALE_START_F = 4630;   // "Peki sen bu kasabada olsan..."

const IMPACT_FRAMES = [HOOK_BOOM_F, SCREW_REVEAL_F + 8, ROOF_BURST_F, MALIYE_RAID_F + 6, GOLD_POUR_F];

// Tiny clean wrench prop for Hüseyin Usta
const TinyWrench3D: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position} rotation={[0.2, 0.3, -0.55]}>
    <mesh castShadow>
      <boxGeometry args={[0.1, 0.72, 0.06]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
    </mesh>
    <mesh position={[0, 0.38, 0]}>
      <torusGeometry args={[0.13, 0.045, 8, 12, Math.PI * 1.4]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.2} />
    </mesh>
  </group>
);

function evalNarratorMouth(frame: number): number {
  for (const ln of MANIFEST.lines) {
    if (frame >= ln.startFrame && frame < ln.endFrame) {
      return ln.rms[frame - ln.startFrame] ?? 0;
    }
  }
  return 0;
}

const HallederizStage3D: React.FC = () => {
  const rawFrame = useCurrentFrame();
  const {effectiveFrame: f} = evalHitStopFrameV24(rawFrame, IMPACT_FRAMES, 3);
  const mouth = evalNarratorMouth(rawFrame);

  const isHookScrewFlash = f >= HOOK_FLASH_SCREW_F && f < HOOK_FLASH_10TL_F;
  const isHook10TLFlash = f >= HOOK_FLASH_10TL_F && f < HOOK_FLASH_MALIYE_F;
  const isHookMaliyeFlash = f >= HOOK_FLASH_MALIYE_F && f < 185;

  const activeWorld: 'salon' | 'street' | 'bakkal' | 'vault' = isHookScrewFlash
    ? 'street'
    : isHook10TLFlash || isHookMaliyeFlash
      ? 'bakkal'
      : f < STREET_START_F || f >= SALON_TWIST_F
        ? 'salon'
        : f < BAKKAL_START_F
          ? 'street'
          : f < VAULT_START_F
            ? 'bakkal'
            : 'vault';

  // ==================== EXPLOSIVE 3-SECOND HOOK + 17-SHOT RAPID TURKISH VIRAL CINEMA EDIT ====================
  const shots: CinemaShotV24[] = useMemo(
    () => [
      // EXPLOSIVE 0–3.08s HOOK (4 ultra-punchy shots: Tiny Cup -> Live x2/x4/4m Slam -> 3-Cut Hype Teaser!)
      {
        id: 's01a_hook_tiny_to_giant',
        startFrame: 0,
        endFrame: HOOK_FLASH_SCREW_F,
        preset: 'macroToWide',
        transitionIn: 'hardCut',
        fromPos: [0.35, 1.55, 2.35],
        toPos: [-0.7, 3.35, 7.6],
        lookAt: [0.55, 1.15, -1.75],
        lookAtEnd: [0.25, 2.25, -1.85],
        fovStart: 46,
        fovEnd: 58,
        handheld: 0.45,
      },
      {
        id: 's01b_hook_flash_screw',
        startFrame: HOOK_FLASH_SCREW_F,
        endFrame: HOOK_FLASH_10TL_F,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanRight',
        transitionFrames: 6,
        fromPos: [-0.4, 3.2, 12.0],
        toPos: [0.6, 3.8, 13.8],
        lookAt: [-0.2, 2.2, 2.2],
        fovStart: 58,
        fovEnd: 54,
        handheld: 0.5,
      },
      {
        id: 's01c_hook_flash_10tl',
        startFrame: HOOK_FLASH_10TL_F,
        endFrame: HOOK_FLASH_MALIYE_F,
        preset: 'dutchTension',
        transitionIn: 'whipPanUp',
        transitionFrames: 6,
        fromPos: [0.6, 3.8, 7.2],
        toPos: [0.2, 4.7, 8.2],
        lookAt: [0.0, 5.2, -1.1],
        fovStart: 58,
        fovEnd: 62,
        roll: 0.05,
        handheld: 0.65,
      },
      {
        id: 's01d_hook_flash_maliye',
        startFrame: HOOK_FLASH_MALIYE_F,
        endFrame: 185,
        preset: 'lowAngleHero',
        transitionIn: 'crashZoomIn',
        transitionFrames: 6,
        fromPos: [0.0, 2.75, 8.2],
        toPos: [0.0, 2.85, 7.0],
        lookAt: [0.0, 2.55, 2.2],
        fovStart: 54,
        fovEnd: 46,
      },
      {
        id: 's02_mert_rule',
        startFrame: 185,
        endFrame: 346,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanLeft',
        transitionFrames: 9,
        fromPos: [-3.5, 2.9, 6.2],
        toPos: [-3.2, 2.95, 5.4],
        lookAt: [-3.2, 2.65, 1.4],
        fovStart: 50,
        fovEnd: 46,
      },
      {
        id: 's03a_abim_2021',
        startFrame: 346,
        endFrame: 520,
        preset: 'shotReverseA',
        transitionIn: 'whipPanRight',
        transitionFrames: 9,
        fromPos: [3.2, 3.1, 4.4],
        toPos: [3.5, 2.95, 3.7],
        lookAt: [3.4, 2.6, -0.8],
        fovStart: 50,
        fovEnd: 46,
      },
      {
        id: 's03b_tea_orbit',
        startFrame: 520,
        endFrame: 720,
        preset: 'orbitReveal',
        transitionIn: 'crashZoomOut',
        transitionFrames: 9,
        fromPos: [-3.6, 3.6, 5.8],
        toPos: [3.2, 3.8, 5.8],
        lookAt: [0.25, 2.35, -1.85],
        fovStart: 56,
        fovEnd: 54,
      },
      {
        id: 's04_blocked_tv_dad',
        startFrame: 720,
        endFrame: STREET_START_F,
        preset: 'shotReverseB',
        transitionIn: 'whipPanLeft',
        transitionFrames: 9,
        fromPos: [-4.5, 3.05, 1.85],
        toPos: [-3.9, 2.9, 1.55],
        lookAt: [-0.2, 2.35, -3.2],
        fovStart: 58,
        fovEnd: 54,
      },

      // ACT 2: SUNNY 360° TURKISH MAHALLE STREET (933..1969)
      {
        id: 's05a_huseyin_usta',
        startFrame: STREET_START_F,
        endFrame: SCREW_REVEAL_F,
        preset: 'shotReverseA',
        transitionIn: 'whipPanRight',
        transitionFrames: 10,
        fromPos: [3.1, 2.75, 5.8],
        toPos: [2.5, 2.65, 5.2],
        lookAt: [-2.8, 2.3, 2.1],
        fovStart: 58,
        fovEnd: 54,
      },
      {
        id: 's05b_giant_screw_reveal',
        startFrame: SCREW_REVEAL_F,
        endFrame: 1285,
        preset: 'macroToWide',
        transitionIn: 'crashZoomOut',
        transitionFrames: 9,
        fromPos: [-0.4, 3.2, 12.2],
        toPos: [0.6, 4.6, 15.8],
        lookAt: [-0.2, 2.2, 2.2],
        fovStart: 58,
        fovEnd: 60,
        handheld: 0.35,
      },
      {
        id: 's06_screw_blocks_road',
        startFrame: 1285,
        endFrame: ODEV_START_F,
        preset: 'orbitReveal',
        transitionIn: 'whipPanLeft',
        transitionFrames: 9,
        fromPos: [-4.8, 3.8, 13.4],
        toPos: [4.2, 4.1, 13.8],
        lookAt: [-0.2, 2.2, 2.2],
        fovStart: 58,
        fovEnd: 58,
      },
      {
        id: 's07a_emre_homework_base',
        startFrame: ODEV_START_F,
        endFrame: 1625,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanUp',
        transitionFrames: 9,
        fromPos: [1.6, 2.3, 13.6],
        toPos: [1.2, 2.5, 12.8],
        lookAt: [0.0, 2.45, 5.2],
        fovStart: 54,
        fovEnd: 54,
      },
      {
        id: 's07b_homework_tilt_up',
        startFrame: 1625,
        endFrame: 1810,
        preset: 'macroInsert',
        transitionIn: 'hardCut',
        fromPos: [0.2, 3.8, 15.6],
        toPos: [0.2, 7.6, 15.6],
        lookAt: [0.0, 4.0, 2.8],
        lookAtEnd: [0.0, 7.6, 2.8],
        fovStart: 50,
        fovEnd: 50,
      },
      {
        id: 's08_emre_crying_wide',
        startFrame: 1810,
        endFrame: BAKKAL_START_F,
        preset: 'lowAngleHero',
        transitionIn: 'crashZoomOut',
        transitionFrames: 9,
        fromPos: [-1.4, 2.4, 17.6],
        toPos: [0.6, 3.6, 19.6],
        lookAt: [0.0, 4.5, 3.4],
        fovStart: 58,
        fovEnd: 60,
      },

      // ACT 3: ENCLOSED 3D TURKISH MAHALLE BAKKALI & 10 TL EXPLOIT (1969..3615)
      {
        id: 's09a_bakkal_enter',
        startFrame: BAKKAL_START_F,
        endFrame: 2155,
        preset: 'shotReverseA',
        transitionIn: 'whipPanLeft',
        transitionFrames: 10,
        fromPos: [-2.4, 3.2, 6.2],
        toPos: [-1.4, 3.1, 5.5],
        lookAt: [0.0, 2.8, -1.5],
        fovStart: 56,
        fovEnd: 54,
      },
      {
        id: 's09b_10tl_macro',
        startFrame: 2155,
        endFrame: 2335,
        preset: 'macroInsert',
        transitionIn: 'crashZoomIn',
        transitionFrames: 8,
        fromPos: [0.0, 3.15, 2.35],
        toPos: [0.0, 2.95, 1.85],
        lookAt: [0.0, 2.28, -0.95],
        fovStart: 48,
        fovEnd: 46,
      },
      {
        id: 's10_mert_spam_hallederiz',
        startFrame: 2335,
        endFrame: 2716,
        preset: 'shotReverseB',
        transitionIn: 'whipPanRight',
        transitionFrames: 8,
        fromPos: [-1.8, 3.05, 4.6],
        toPos: [-1.1, 2.95, 3.9],
        lookAt: [-1.7, 2.65, 1.4],
        fovStart: 52,
        fovEnd: 48,
      },
      {
        id: 's11_10tl_explodes_4096x',
        startFrame: 2716,
        endFrame: MALIYE_RAID_F,
        preset: 'dutchTension',
        transitionIn: 'crashZoomOut',
        transitionFrames: 9,
        fromPos: [0.8, 3.0, 4.2],
        toPos: [0.4, 4.5, 8.2],
        lookAt: [0.0, 2.7, -1.1],
        lookAtEnd: [0.0, 5.2, -1.1],
        fovStart: 52,
        fovEnd: 62,
        roll: 0.04,
        handheld: 0.55,
      },
      {
        id: 's12_maliye_raid',
        startFrame: MALIYE_RAID_F,
        endFrame: BAKKAL_SMIRK_F,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanRight',
        transitionFrames: 8,
        fromPos: [0.0, 2.75, 8.4],
        toPos: [0.0, 2.85, 7.3],
        lookAt: [0.0, 2.55, 2.2],
        fovStart: 52,
        fovEnd: 48,
      },
      {
        id: 's13_bakkal_amca_smirk',
        startFrame: BAKKAL_SMIRK_F,
        endFrame: VAULT_START_F,
        preset: 'macroInsert',
        transitionIn: 'crashZoomIn',
        transitionFrames: 9,
        fromPos: [0.4, 3.15, 2.2],
        toPos: [0.1, 3.05, 1.15],
        lookAt: [0.0, 2.85, -3.2],
        fovStart: 48,
        fovEnd: 42,
      },

      // ACT 4: SECRET UNDERGROUND GOLD VAULT & ABİM'S TEA CUP GOLD TWIST (3615..4980)
      {
        id: 's14_vault_reveal',
        startFrame: VAULT_START_F,
        endFrame: 3860,
        preset: 'orbitReveal',
        transitionIn: 'whipPanUp',
        transitionFrames: 10,
        fromPos: [-3.8, 4.3, 8.6],
        toPos: [3.6, 4.5, 8.6],
        lookAt: [0.0, 3.9, -4.6],
        fovStart: 60,
        fovEnd: 60,
      },
      {
        id: 's15_secret_billionaires',
        startFrame: 3860,
        endFrame: SALON_TWIST_F,
        preset: 'lowAngleHero',
        transitionIn: 'whipPanRight',
        transitionFrames: 9,
        fromPos: [0.8, 3.15, 7.6],
        toPos: [-0.8, 3.15, 7.0],
        lookAt: [0.0, 2.75, -0.6],
        fovStart: 58,
        fovEnd: 54,
      },
      {
        id: 's16_salon_gold_twist',
        startFrame: SALON_TWIST_F,
        endFrame: FINALE_START_F,
        preset: 'macroToWide',
        transitionIn: 'whipPanUp',
        transitionFrames: 10,
        fromPos: [-0.6, 3.3, 7.4],
        toPos: [0.6, 2.95, 6.8],
        lookAt: [1.1, 2.15, -1.65],
        lookAtEnd: [1.1, 2.05, -1.45],
        fovStart: 56,
        fovEnd: 54,
      },
      {
        id: 's17_finale_cta',
        startFrame: FINALE_START_F,
        endFrame: HALLEDERIZ_V26_DURATION,
        preset: 'lowAngleHero',
        transitionIn: 'crashZoomOut',
        transitionFrames: 9,
        fromPos: [0.0, 3.25, 8.6],
        toPos: [0.0, 3.15, 7.9],
        lookAt: [0.0, 2.75, 2.0],
        fovStart: 50,
        fovEnd: 48,
      },
    ],
    [],
  );

  const optics = evalTransitionOpticsV24(rawFrame, shots, IMPACT_FRAMES);

  // Dynamic per-act GPU color grading (bloomThreshold=1.20 prevents whiteout!)
  const grade =
    activeWorld === 'vault'
      ? {bloom: 0.28, sat: 1.2, contrast: 1.1, warmth: 0.036, vig: 0.22}
      : activeWorld === 'bakkal' && f >= BANKNOT_GROW_1_F && f < BAKKAL_SMIRK_F
        ? {bloom: 0.26, sat: 1.15, contrast: 1.12, warmth: 0.038, vig: 0.24}
        : activeWorld === 'street'
          ? {bloom: 0.16, sat: 1.2, contrast: 1.06, warmth: 0.022, vig: 0.12}
          : {bloom: 0.18, sat: 1.16, contrast: 1.06, warmth: 0.028, vig: 0.14};

  // ==================== ANIMATED STORY STATE ====================
  // Live 3D Tea Cup Doubling Scale inside the Explosive 3-Second Hook (0..114): 0.24 -> 0.48 -> 0.75 -> 1.0 (4.2m!)
  let hookCupScale = 1.0;
  if (f < HOOK_POP1_F) {
    hookCupScale = 0.24;
  } else if (f < HOOK_POP2_F) {
    hookCupScale = 0.24 + easeOut((f - HOOK_POP1_F) / 8) * 0.24;
  } else if (f < HOOK_BOOM_F) {
    hookCupScale = 0.48 + easeOut((f - HOOK_POP2_F) / 8) * 0.26;
  } else if (f < HOOK_FLASH_SCREW_F) {
    hookCupScale = 0.74 + easeOut((f - HOOK_BOOM_F) / 9) * 0.26;
  }

  // Live 3D 10 TL Banknote Scaling (`1x -> 2x -> 4x -> 5.4x Billboard bursting through roof!`)
  let banknoteScale = isHook10TLFlash ? 6.1 : 0.85;
  let banknoteY = isHook10TLFlash ? 6.5 : 2.28;
  let banknoteTiltX = isHook10TLFlash ? 0 : -0.35;
  if (!isHook10TLFlash && f >= BANKNOT_GROW_1_F && f < BANKNOT_GROW_2_F) {
    const p = easeOut((f - BANKNOT_GROW_1_F) / 14);
    banknoteScale = 0.85 + p * 0.95;
    banknoteY = 2.28 + p * 0.45;
    banknoteTiltX = -0.35 * (1 - p);
  } else if (!isHook10TLFlash && f >= BANKNOT_GROW_2_F && f < BANKNOT_GROW_3_F) {
    const p = easeOut((f - BANKNOT_GROW_2_F) / 14);
    banknoteScale = 1.8 + p * 1.3;
    banknoteY = 2.73 + p * 0.65;
    banknoteTiltX = 0;
  } else if (!isHook10TLFlash && f >= BANKNOT_GROW_3_F && f < ROOF_BURST_F) {
    const p = easeOut((f - BANKNOT_GROW_3_F) / 36);
    banknoteScale = 3.1 + p * 1.5;
    banknoteY = 3.38 + p * 0.95;
    banknoteTiltX = 0;
  } else if (!isHook10TLFlash && f >= ROOF_BURST_F) {
    const p = easeOut((f - ROOF_BURST_F) / 28);
    banknoteScale = 4.6 + p * 1.65;
    banknoteY = 4.33 + p * 2.4;
    banknoteTiltX = 0;
  }
  const roofBurstP = isHook10TLFlash ? 0.95 : f >= ROOF_BURST_F ? easeOut((f - ROOF_BURST_F) / 34) : 0;

  // Act 4 Salon Gold Pour from inside the Giant 4-Metre Tea Cup!
  const isSalonTwist = f >= SALON_TWIST_F;
  const revealGoldP = f >= GOLD_POUR_F ? easeOut((f - GOLD_POUR_F) / 48) : 0;

  const mertSalonMood: ModernFaceMood =
    f >= FINALE_START_F ? 'mischievous' : isSalonTwist ? 'shocked' : 'deadpan';

  return (
    <>
      <CinemaDirectorV24 frame={rawFrame} shots={shots} impactFrames={IMPACT_FRAMES} />
      <CinemaPipelineV24
        enableAO
        aoIntensity={0.34}
        aoRadius={0.38}
        bloomStrength={grade.bloom}
        bloomThreshold={1.2}
        bloomRadius={0.4}
        motionBlur={optics.motionBlur}
        zoomBlur={optics.zoomBlur}
        saturation={grade.sat}
        contrast={grade.contrast}
        sharpen={0.25}
        vignette={grade.vig}
        warmth={grade.warmth}
        chromatic={0.0008 + optics.chromaticBoost}
      />

      {/* ==================== WORLD 1: COZY TURKISH SALON (ACT 1 & ACT 4 TWIST) ==================== */}
      {activeWorld === 'salon' && (
        <group>
          <TurkishSalonInteriorV26 frame={f} revealGoldProgress={revealGoldP} cupScale={hookCupScale} />

          {/* Mert (Narrator Hero) — Steps Clear During Shot 04 So Dad + TV + Giant Tea Cup Are 100% Unblocked! */}
          {(f < 720 || isSalonTwist) && (
            <CinemaActorV24
              position={[f >= FINALE_START_F ? 0.0 : isSalonTwist ? -3.4 : -3.5, 0, f >= FINALE_START_F ? 2.0 : 1.4]}
              rotation={[0, f >= FINALE_START_F ? 0 : 0.45, 0]}
              shirtColor="#2563EB"
              pantsColor="#1E293B"
              shoeColor="#F8FAFC"
              headwear="shortQuiff"
              pose={f >= FINALE_START_F ? 'talk' : isSalonTwist ? 'shockedBackstep' : f >= 185 && f < 346 ? 'talk' : 'idle'}
              mood={mertSalonMood}
              mouthOpen={f >= FINALE_START_F || (f >= 185 && f < 346) ? mouth : 0}
            />
          )}

          {/* Gleaming 3D Gold Bar Tilted Toward Camera Cleanly Beside Mert's Right Hand in Finale! */}
          {f >= FINALE_START_F && (
            <GoldBar3D position={[0.92, 1.98, 2.95]} rotationX={0.55} rotationY={-0.32} scale={1.12} />
          )}

          {/* Abim (Kerem) — Waves Lazily at Tiny Tea Cup in Hook -> Knocked Back at 4m Slam -> Billionaire in Act 4! */}
          <CinemaActorV24
            position={[
              f < HOOK_FLASH_SCREW_F
                ? f < HOOK_BOOM_F
                  ? 2.15
                  : 3.65
                : isSalonTwist
                  ? 2.85
                  : 4.35,
              0,
              f < HOOK_FLASH_SCREW_F ? -1.45 : isSalonTwist ? -1.4 : -0.8,
            ]}
            rotation={[0, isSalonTwist ? -0.42 : -0.45, 0]}
            shirtColor="#D97706"
            pantsColor="#334155"
            shoeColor="#FACC15"
            headwear={isSalonTwist && f >= GOLD_POUR_F ? 'glassesMessy' : 'messyNoGlasses'}
            pose={
              f < HOOK_POP1_F
                ? 'wave'
                : f < HOOK_BOOM_F
                  ? 'shocked'
                  : f < HOOK_FLASH_SCREW_F
                    ? 'shockedBackstep'
                    : isSalonTwist && f >= GOLD_POUR_F
                      ? 'cheerBounce'
                      : 'smugFold'
            }
            mood={
              f < HOOK_POP1_F
                ? 'smug'
                : f < HOOK_BOOM_F
                  ? 'shocked'
                  : f < HOOK_FLASH_SCREW_F
                    ? 'terrified'
                    : isSalonTwist && f >= GOLD_POUR_F
                      ? 'proud'
                      : 'smug'
            }
            mouthOpen={0}
            impactFrames={[HOOK_BOOM_F, GOLD_POUR_F]}
          />

          {/* Explosive Hook Shockwaves & Sparks as Tea Cup Doubles Live on Screen (x2 -> x4 -> 4 METRE!) */}
          {[HOOK_POP1_F, HOOK_POP2_F, HOOK_BOOM_F].map((hf, hi) =>
            f >= hf && f < hf + 24 ? (
              <ShockwaveDomeV20
                key={`hsw_${hi}`}
                frame={f}
                triggerFrame={hf}
                position={[0.25, 0.8 + hi * 0.55, -1.85]}
                color={hi === 2 ? '#ef4444' : '#facc15'}
                maxRadius={2.6 + hi * 1.45}
              />
            ) : null,
          )}
          {f >= HOOK_BOOM_F && f < HOOK_FLASH_SCREW_F && (
            <ParticleBurstV20
              frame={f}
              triggerFrame={HOOK_BOOM_F}
              position={[0.25, 1.8, -1.85]}
              colors={['#facc15', '#ef4444', '#ffffff']}
              count={30}
            />
          )}

          {/* Dad trying to peek around the 4-metre giant tea cup on the sofa (sitRelaxed -> natural knees!) */}
          {!isSalonTwist && (
            <CinemaActorV24
              position={[-5.7, 0.04, -1.6]}
              rotation={[0, Math.PI / 2 - 0.15, 0]}
              shirtColor="#0F766E"
              pantsColor="#1E293B"
              shoeColor="#CBD5E1"
              headwear="shortQuiff"
              pose="sitRelaxed"
              mood="exhausted"
              mouthOpen={0}
            />
          )}

          {/* Sparkling Gold Burst when Abim's Secret Gold Bars Spill Out of the Tea Glass! */}
          {isSalonTwist && f >= GOLD_POUR_F && f < GOLD_POUR_F + 38 && (
            <>
              <ShockwaveDomeV20
                frame={f}
                triggerFrame={GOLD_POUR_F}
                position={[0.25, 1.0, -1.5]}
                color="#facc15"
                maxRadius={5.2}
              />
              <ParticleBurstV20
                frame={f}
                triggerFrame={GOLD_POUR_F}
                position={[0.25, 1.2, -1.5]}
                colors={['#facc15', '#fde047', '#f59e0b']}
                count={32}
              />
            </>
          )}
        </group>
      )}

      {/* ==================== WORLD 2: 360° SUNNY TURKISH MAHALLE BOULEVARD ==================== */}
      {activeWorld === 'street' && (
        <group>
          <LivingMetropolisV23 frame={f} atmosphere="sunnyMetropolis" />

          {/* Shots 05–06 (plus 0.38s Hook Flash Teaser!): Hüseyin Usta + Angry Teyze + COLOSSAL 8-METRE STEEL SCREW! */}
          {(f < ODEV_START_F || isHookScrewFlash) && (
            <group>
              {/* Hüseyin Usta (Blue Mechanic Jumpsuit + Cap + Tiny Wrench) */}
              <CinemaActorV24
                position={[f >= SCREW_REVEAL_F || isHookScrewFlash ? -3.6 : -2.9, 0, f >= SCREW_REVEAL_F || isHookScrewFlash ? -0.8 : 0.6]}
                rotation={[0, 0.25, 0]}
                shirtColor="#1D4ED8"
                pantsColor="#1E3A8A"
                shoeColor="#111827"
                headwear="cap"
                pose={f < SCREW_REVEAL_F && !isHookScrewFlash ? 'talk' : 'facepalm'}
                mood={f < SCREW_REVEAL_F && !isHookScrewFlash ? 'chill' : 'exhausted'}
                mouthOpen={f < SCREW_REVEAL_F && !isHookScrewFlash ? 0.45 : 0}
              />
              <TinyWrench3D position={[f >= SCREW_REVEAL_F || isHookScrewFlash ? -2.85 : -2.15, 2.05, f >= SCREW_REVEAL_F || isHookScrewFlash ? -0.35 : 1.05]} />

              {/* Furious Neighbor Teyze (Cleanly beside screw head when revealed!) */}
              <CinemaActorV24
                position={[f >= SCREW_REVEAL_F || isHookScrewFlash ? -4.3 : -2.7, 0, f >= SCREW_REVEAL_F || isHookScrewFlash ? 4.4 : 3.8]}
                rotation={[0, Math.PI - 0.25, 0]}
                shirtColor="#BE185D"
                pantsColor="#374151"
                shoeColor="#E2E8F0"
                headwear="grandmaBun"
                pose="dramaticPoint"
                mood="fireRage"
                mouthOpen={0}
              />

              {/* COLOSSAL 8-METRE STEEL SCREW Blocking Entire Boulevard! */}
              {(f >= SCREW_REVEAL_F || isHookScrewFlash) && (
                <group>
                  <DevVida3D position={[0.4, 1.65, 2.2]} />
                  {f >= SCREW_REVEAL_F && f < SCREW_REVEAL_F + 32 && (
                    <ParticleBurstV20
                      frame={f}
                      triggerFrame={SCREW_REVEAL_F}
                      position={[0.4, 0.5, 2.2]}
                      colors={['#cbd5e1', '#94a3b8', '#f8fafc']}
                      count={24}
                    />
                  )}
                </group>
              )}
            </group>
          )}

          {/* Shots 07–08: Poor Emre + TOWERING 9.5-METRE MATH HOMEWORK (z = 2.8 -> ZERO Overhead String-Light Bulbs!) */}
          {f >= ODEV_START_F && (
            <group>
              <DevMatematikOdevi3D position={[0.0, 0, 2.8]} />
              <CinemaActorV24
                position={[0.0, 0, 7.6]}
                rotation={[0, Math.PI + 0.35, 0]}
                shirtColor="#16A34A"
                pantsColor="#1E293B"
                shoeColor="#FACC15"
                headwear="messyNoGlasses"
                pose={f > 1790 ? 'cower' : 'shockedBackstep'}
                mood="crying"
                mouthOpen={0}
              />
              {/* Shocked Classmate Watching from Safe Distance (`3.6u` right!) */}
              <CinemaActorV24
                position={[3.6, 0, 8.0]}
                rotation={[0, -0.55, 0]}
                shirtColor="#E11D48"
                pantsColor="#334155"
                shoeColor="#FFFFFF"
                headwear="shoulderBob"
                pose="shocked"
                mood="shocked"
                mouthOpen={0}
              />
            </group>
          )}
        </group>
      )}

      {/* ==================== WORLD 3: ENCLOSED 3D TURKISH MAHALLE BAKKALI ==================== */}
      {activeWorld === 'bakkal' && (
        <group>
          <MahalleBakkaliV26 frame={f} roofBurst={roofBurstP} />

          {/* Mert in Front of Bakkal Counter — Spams "Hallederiz" -> Terrified When Maliye Enters! */}
          {f < BAKKAL_SMIRK_F && (
            <CinemaActorV24
              position={[-2.2, 0, 1.45]}
              rotation={[0, f >= MALIYE_RAID_F ? 0.55 : Math.PI - 0.35, 0]}
              shirtColor="#2563EB"
              pantsColor="#1E293B"
              shoeColor="#F8FAFC"
              headwear="shortQuiff"
              pose={
                f >= MALIYE_RAID_F
                  ? 'cower'
                  : f >= 2540 && f < ROOF_BURST_F
                    ? 'dramaticPoint'
                    : 'talk'
              }
              mood={
                f >= MALIYE_RAID_F
                  ? 'terrified'
                  : f >= ROOF_BURST_F
                    ? 'hype'
                    : f >= 2335
                      ? 'scheming'
                      : 'proud'
              }
              mouthOpen={f >= 2335 && f < 2716 ? mouth : 0}
              impactFrames={[ROOF_BURST_F, MALIYE_RAID_F + 6]}
            />
          )}

          {/* Bakkal Amca Behind Wooden Counter — Completely Calm & Unbothered in Shot 13!! */}
          <CinemaActorV24
            position={[0.0, 0, -3.2]}
            rotation={[0, 0, 0]}
            shirtColor="#78350F"
            pantsColor="#1F2937"
            shoeColor="#111827"
            headwear="shortQuiff"
            pose={f >= BAKKAL_SMIRK_F ? 'smugFold' : 'idle'}
            mood={f >= BAKKAL_SMIRK_F ? 'mischievous' : 'curious'}
            mouthOpen={0}
          />

          {/* LIVE 3D MORPHING 10 TÜRK LİRASI BANKNOTE (`1x -> 2x -> 4x -> 4,096x ROOF SMASH!`) */}
          {(f < MALIYE_RAID_F && !isHookMaliyeFlash) && (
            <Banknot10TL3D
              position={[0.0, banknoteY, -0.95]}
              scale={banknoteScale}
              tiltX={banknoteTiltX}
              rotationY={f >= BANKNOT_GROW_1_F || isHook10TLFlash ? Math.sin(f * 0.14) * 0.08 : 0}
            />
          )}

          {/* TWO BLACK-SUITED MALİYE / VERGİ MEMURLARI STORMING IN AT MALIYE_RAID_F (and Hook Flash!) */}
          {((f >= MALIYE_RAID_F && f < BAKKAL_SMIRK_F) || isHookMaliyeFlash) && (
            <group>
              <CinemaActorV24
                position={[-1.4, 0, 2.3]}
                rotation={[0, 0.15, 0]}
                outfitPreset="executiveSuit"
                shirtColor="#0F172A"
                pantsColor="#0F172A"
                shoeColor="#111827"
                headwear="glassesMessy"
                pose="dramaticPoint"
                mood="angry"
                mouthOpen={0}
              />
              <CinemaActorV24
                position={[1.6, 0, 2.3]}
                rotation={[0, -0.15, 0]}
                outfitPreset="executiveSuit"
                shirtColor="#0F172A"
                pantsColor="#0F172A"
                shoeColor="#111827"
                headwear="glassesMessy"
                pose="smugFold"
                mood="deadpan"
                mouthOpen={0}
              />
              {/* Prominent Gold-Trimmed "MALİYE — 4.096x VERGİ DENETİMİ" Briefcase Centered! */}
              <MaliyeBriefcase3D position={[0.1, 1.85, 3.05]} rotationY={0} />
            </group>
          )}

          {/* Golden Shockwaves & Sparks on Banknote Doublings & Roof Explosion! */}
          {[BANKNOT_GROW_1_F, BANKNOT_GROW_2_F, BANKNOT_GROW_3_F, ROOF_BURST_F].map((tf, i) =>
            f >= tf && f < tf + 30 ? (
              <ShockwaveDomeV20
                key={`sw_${i}`}
                frame={f}
                triggerFrame={tf}
                position={[0, i === 3 ? 5.2 : 2.6, -0.95]}
                color={i === 3 ? '#facc15' : '#fb7185'}
                maxRadius={i === 3 ? 6.5 : 3.2}
              />
            ) : null,
          )}
          {f >= ROOF_BURST_F && f < ROOF_BURST_F + 34 && (
            <ParticleBurstV20
              frame={f}
              triggerFrame={ROOF_BURST_F}
              position={[0, 6.2, -1.1]}
              colors={['#facc15', '#fda4af', '#ffffff']}
              count={34}
            />
          )}
        </group>
      )}

      {/* ==================== WORLD 4: SECRET UNDERGROUND GOLD VAULT ==================== */}
      {activeWorld === 'vault' && (
        <group>
          <GizliAltinDeposuV26 frame={f} />

          {/* Bakkal Amca as Secret Billionaire Boss (Cool Shades + Proud Grin!) */}
          <CinemaActorV24
            position={[0.0, 0, -0.5]}
            rotation={[0, 0, 0]}
            outfitPreset="executiveSuit"
            shirtColor="#1E293B"
            pantsColor="#0F172A"
            shoeColor="#FACC15"
            headwear="glassesMessy"
            pose="smugFold"
            mood="proud"
            mouthOpen={0}
          />
          {/* Hüseyin Usta Also Down Here Cheering with Gold Bars! */}
          <CinemaActorV24
            position={[-3.3, 0, -0.9]}
            rotation={[0, 0.35, 0]}
            shirtColor="#1D4ED8"
            pantsColor="#1E3A8A"
            shoeColor="#FACC15"
            headwear="cap"
            pose="cheerBounce"
            mood="laugh"
            mouthOpen={0}
            phaseOffset={14}
          />
          {/* Rich Neighbor Teyze Celebrating Her Secret Gold Hoard! */}
          <CinemaActorV24
            position={[3.3, 0, -0.9]}
            rotation={[0, -0.35, 0]}
            shirtColor="#BE185D"
            pantsColor="#1F2937"
            shoeColor="#FACC15"
            headwear="grandmaBun"
            pose="cheerBounce"
            mood="happy"
            mouthOpen={0}
            phaseOffset={26}
          />
        </group>
      )}
    </>
  );
};

// ==================== DIEGETIC SCALE MULTIPLIER HUD (TOP-LEFT SAFE ZONE: top=76px) ====================
const HallederizHudV26: React.FC = () => {
  const frame = useCurrentFrame();

  let label = 'ÇAY BARDAĞI';
  let value = '4.0 METRE';
  let accent = '#f59e0b';
  let pulse = false;

  if (frame < HOOK_POP1_F) {
    label = 'ÇAY BARDAĞI';
    value = '1x (NORMAL)';
    accent = '#38bdf8';
  } else if (frame < HOOK_POP2_F) {
    label = 'HALLEDERİZ x1';
    value = '2x BÜYÜDÜ!';
    accent = '#facc15';
    pulse = true;
  } else if (frame < HOOK_BOOM_F) {
    label = 'HALLEDERİZ x2';
    value = '4x BÜYÜDÜ!!';
    accent = '#f97316';
    pulse = true;
  } else if (frame < HOOK_FLASH_SCREW_F) {
    label = 'ÇAY BARDAĞI';
    value = '4.0 METRE!!';
    accent = '#ef4444';
    pulse = true;
  } else if (frame < HOOK_FLASH_10TL_F) {
    label = 'TEK VİDA';
    value = '256x DEV!!';
    accent = '#ef4444';
    pulse = true;
  } else if (frame < HOOK_FLASH_MALIYE_F) {
    label = '10 TL KATLAMA';
    value = '4.096x!!';
    accent = '#facc15';
    pulse = true;
  } else if (frame < 185) {
    label = 'MALİYE BASKINI';
    value = '4.096x VERGİ!!';
    accent = '#ef4444';
    pulse = true;
  } else if (frame >= STREET_START_F && frame < ODEV_START_F) {
    label = 'HÜSEYİN USTA';
    value = frame < SCREW_REVEAL_F ? '1x VİDA' : '256x DEV VİDA';
    accent = frame < SCREW_REVEAL_F ? '#38bdf8' : '#ef4444';
    pulse = frame >= SCREW_REVEAL_F;
  } else if (frame >= ODEV_START_F && frame < BAKKAL_START_F) {
    label = 'MATEMATİK ÖDEVİ';
    value = '128x GÖKDELEN';
    accent = '#a855f7';
  } else if (frame >= BAKKAL_START_F && frame < BANKNOT_GROW_1_F) {
    label = 'MAHALLE BAKKALI';
    value = '10 TL';
    accent = '#22c55e';
  } else if (frame >= BANKNOT_GROW_1_F && frame < MALIYE_RAID_F) {
    label = '10 TL KATLAMA';
    value = frame < BANKNOT_GROW_2_F ? '2x (20 TL)' : frame < BANKNOT_GROW_3_F ? '4x (40 TL)' : '4.096x!!';
    accent = '#facc15';
    pulse = true;
  } else if (frame >= MALIYE_RAID_F && frame < BAKKAL_SMIRK_F) {
    label = 'MALİYE BASKINI';
    value = '4.096x VERGİ!!';
    accent = '#ef4444';
    pulse = true;
  } else if (frame >= BAKKAL_SMIRK_F && frame < SALON_TWIST_F) {
    label = 'GİZLİ DEPO';
    value = 'SINIRSIZ ALTIN';
    accent = '#facc15';
  } else if (frame >= SALON_TWIST_F) {
    label = 'GİZLİ MİLYARDER';
    value = frame < GOLD_POUR_F ? 'DEV BARDAK?!' : 'ALTIN ZULASI!!';
    accent = '#facc15';
    pulse = frame >= GOLD_POUR_F;
  }

  const beat = pulse ? 1 + Math.sin(frame * 0.45) * 0.04 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        top: 76,
        left: 42,
        zIndex: 42,
        pointerEvents: 'none',
        transform: `scale(${beat})`,
        transformOrigin: 'left top',
        background: 'rgba(15, 23, 42, 0.86)',
        border: `3px solid ${accent}`,
        borderRadius: 18,
        padding: '12px 22px',
        boxShadow: '0 8px 26px rgba(0,0,0,0.48)',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      <span
        style={{
          fontFamily: '"Segoe UI", Arial, sans-serif',
          fontSize: 20,
          fontWeight: 800,
          letterSpacing: 1.6,
          color: '#cbd5e1',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: '"Impact", "Arial Black", sans-serif',
          fontSize: 42,
          fontWeight: 900,
          letterSpacing: 1.2,
          color: accent,
          lineHeight: 1.05,
        }}
      >
        {value}
      </span>
    </div>
  );
};

// ==================== KINETIC IMPACT STAMPS (SAFE TOP ZONE: top=175px — ZERO FOREHEAD OVERLAP!) ====================
const STAMPS: Array<{start: number; end: number; text: string; color: string}> = [
  {start: 14, end: HOOK_POP1_F - 1, text: '"HALLEDERİZ..."', color: '#38bdf8'},
  {start: HOOK_POP1_F, end: HOOK_POP2_F - 1, text: 'x2!!', color: '#facc15'},
  {start: HOOK_POP2_F, end: HOOK_BOOM_F - 1, text: 'x4!!', color: '#f97316'},
  {start: HOOK_BOOM_F, end: HOOK_FLASH_SCREW_F - 1, text: '4 METRE ÇAY!!', color: '#ef4444'},
  {start: HOOK_FLASH_SCREW_F, end: HOOK_FLASH_10TL_F - 1, text: 'DEV VİDA?!', color: '#f97316'},
  {start: HOOK_FLASH_10TL_F, end: HOOK_FLASH_MALIYE_F - 1, text: '4.096x 10 TL!!', color: '#facc15'},
  {start: HOOK_FLASH_MALIYE_F, end: 184, text: 'MALİYE BASTI?!', color: '#ef4444'},
  {start: 360, end: 510, text: '2021 • "HALLEDERİZ"', color: '#facc15'},
  {start: SCREW_REVEAL_F, end: 1275, text: '"HALLEDERİZ ABLA" x8', color: '#ef4444'},
  {start: 1640, end: 1840, text: 'GÖKDELEN ÖDEV', color: '#c084fc'},
  {start: 2605, end: 2770, text: 'HALLEDERİZ x12!!', color: '#38bdf8'},
  {start: ROOF_BURST_F, end: MALIYE_RAID_F - 8, text: '4.096x DEV BANKNOT!!', color: '#facc15'},
  {start: MALIYE_RAID_F, end: BAKKAL_SMIRK_F - 8, text: 'MALİYE GELDİ!!', color: '#ef4444'},
  {start: 3865, end: SALON_TWIST_F - 12, text: 'GİZLİ MİLYARDERLER', color: '#facc15'},
  {start: GOLD_POUR_F, end: FINALE_START_F - 10, text: 'ALTIN ZULASI!!', color: '#4ade80'},
  {start: 4720, end: HALLEDERIZ_V26_DURATION - 10, text: 'SEN NEYE DERDİN?', color: '#facc15'},
];

const KineticStampsV26: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const active = STAMPS.find((s) => frame >= s.start && frame <= s.end);
  if (!active) return null;

  const pop = spring({
    frame: Math.max(0, frame - active.start),
    fps,
    config: {damping: 11, stiffness: 260, mass: 0.45},
    from: 0.55,
    to: 1.0,
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 175,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 48,
      }}
    >
      <div
        style={{
          transform: `scale(${pop}) rotate(-2deg)`,
          background: 'rgba(9, 13, 22, 0.88)',
          border: `4px solid ${active.color}`,
          borderRadius: 16,
          padding: '10px 28px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.55)',
        }}
      >
        <span
          style={{
            fontFamily: '"Impact", "Arial Black", sans-serif',
            fontSize: 50,
            fontWeight: 900,
            letterSpacing: 1.8,
            color: active.color,
            textShadow: '0 4px 0 #000000',
          }}
        >
          {active.text}
        </span>
      </div>
    </div>
  );
};

// ==================== IMAX LETTERBOX BARS (SNAP IN AT 10 TL BUILDUP -> SNAP OPEN ON ROOF BURST!) ====================
const ImaxLetterboxV26: React.FC = () => {
  const frame = useCurrentFrame();
  let barH = 0;
  if (frame >= BANKNOT_GROW_1_F && frame < ROOF_BURST_F) {
    barH = easeOut((frame - BANKNOT_GROW_1_F) / 14) * 135;
  } else if (frame >= ROOF_BURST_F && frame < ROOF_BURST_F + 14) {
    barH = (1 - easeOut((frame - ROOF_BURST_F) / 12)) * 135;
  }
  if (barH <= 1) return null;

  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 38}}>
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: barH, background: '#000'}} />
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: barH, background: '#000'}} />
    </AbsoluteFill>
  );
};

// ==================== MAIN TURKISH VIRAL COMPOSITION ====================
export const BuKasabadaHallederizV26: React.FC = () => {
  const frame = useCurrentFrame();

  const captionLines: CaptionLineV23[] = useMemo(
    () =>
      MANIFEST.lines.map((ln) => ({
        id: ln.id,
        text: ln.text,
        startFrame: ln.startFrame,
        endFrame: ln.endFrame,
        words: ln.words,
      })),
    [],
  );

  const whooshFrames = [
    HOOK_FLASH_SCREW_F, HOOK_FLASH_10TL_F, HOOK_FLASH_MALIYE_F,
    185, 346, 720, STREET_START_F, 1285, ODEV_START_F, BAKKAL_START_F,
    2335, MALIYE_RAID_F, VAULT_START_F, SALON_TWIST_F, FINALE_START_F,
  ];

  const showSpeedLines =
    (frame >= HOOK_POP2_F && frame < 185) ||
    (frame >= BANKNOT_GROW_3_F && frame < MALIYE_RAID_F) ||
    (frame >= GOLD_POUR_F && frame < GOLD_POUR_F + 28);

  return (
    <AbsoluteFill style={{backgroundColor: '#090d16'}}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows="percentage"
        dpr={1}
        gl={{antialias: true, powerPreference: 'high-performance'}}
      >
        <HallederizStage3D />
      </ThreeCanvas>

      {showSpeedLines && <MangaSpeedLines opacity={0.28} />}
      <AnimeImpactFrameV20 triggerFrames={[HOOK_BOOM_F, ROOF_BURST_F, MALIYE_RAID_F + 6, GOLD_POUR_F]} />

      <ImaxLetterboxV26 />
      <HallederizHudV26 />
      <KineticStampsV26 />
      <ViralCaptionsV23 lines={captionLines} stylePreset="goopiePop" bottomPx={245} />

      {/* ==================== MASTER AUDIO & ICONIC "IN THIS TOWN" SONG (TEMPOREX - NUMBERS) ==================== */}
      <Audio src={staticFile(MANIFEST.voFile)} volume={1.0} />
      <Audio
        src={staticFile('song/TEMPOREX - Numbers-(147k).mp3')}
        loop
        volume={(f) => (f >= MALIYE_RAID_F && f < BAKKAL_SMIRK_F ? 0 : 0.23)}
      />

      {/* Explosive 3-Second Hook Foley & Sub-Bass Hits */}
      {[HOOK_POP1_F, HOOK_POP2_F].map((hf, hi) => (
        <Sequence key={`hpop_${hi}`} from={hf - 2} durationInFrames={24}>
          <Audio src={staticFile('audio/hallederiz_v26/sfx_pop_grow.wav')} volume={0.3 + hi * 0.04} />
        </Sequence>
      ))}
      <Sequence from={HOOK_BOOM_F - 2} durationInFrames={110}>
        <Audio src={staticFile('audio/hallederiz_v26/sfx_sub_drop_bank.wav')} volume={0.42} />
      </Sequence>
      <Sequence from={HOOK_FLASH_MALIYE_F} durationInFrames={30}>
        <Audio src={staticFile('audio/hallederiz_v26/sfx_door_slam.wav')} volume={0.24} />
      </Sequence>
      <Sequence from={GLASS_CLINK_F} durationInFrames={68}>
        <Audio src={staticFile('audio/hallederiz_v26/sfx_glass_clink.wav')} volume={0.28} />
      </Sequence>
      <Sequence from={SCREW_REVEAL_F} durationInFrames={64}>
        <Audio src={staticFile('audio/hallederiz_v26/sfx_metal_screw.wav')} volume={0.28} />
      </Sequence>
      {[BANKNOT_GROW_1_F, BANKNOT_GROW_2_F, BANKNOT_GROW_3_F].map((pf, idx) => (
        <Sequence key={`pop_${idx}`} from={pf - 2} durationInFrames={24}>
          <Audio src={staticFile('audio/hallederiz_v26/sfx_pop_grow.wav')} volume={0.28} />
        </Sequence>
      ))}
      <Sequence from={ROOF_BURST_F - 2} durationInFrames={136}>
        <Audio src={staticFile('audio/hallederiz_v26/sfx_sub_drop_bank.wav')} volume={0.42} />
      </Sequence>
      <Sequence from={MALIYE_RAID_F} durationInFrames={78}>
        <Audio src={staticFile('audio/hallederiz_v26/sfx_door_slam.wav')} volume={0.34} />
      </Sequence>
      <Sequence from={GOLD_POUR_F - 2} durationInFrames={112}>
        <Audio src={staticFile('audio/hallederiz_v26/sfx_gold_cascade.wav')} volume={0.34} />
      </Sequence>
      {whooshFrames.map((wf, i) => (
        <Sequence key={`wh_${i}`} from={Math.max(0, wf - 6)} durationInFrames={24}>
          <Audio src={staticFile('audio/hallederiz_v26/sfx_whoosh.wav')} volume={0.19} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
