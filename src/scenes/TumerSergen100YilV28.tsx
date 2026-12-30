import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import manifestJson from '../../public/audio/tumer_sergen_100yil/manifest.json';
import {CinemaPipelineV24} from '../shaders/CinemaPipelineV24';
import {
  CinemaDirectorV24,
  evalTransitionOpticsV24,
  type CinemaShotV24,
} from '../camera/CinemaDirectorV24';
import {CinemaActorV24} from '../components/CinemaActorV24';
import {SoccerBall3D} from '../locations/LivingStadiumArenaV24';
import {
  InonuStadium2003V28,
  NevzatDemirTwinRoomsV28,
  TacticalPassArc3D,
  TalkShowStudio3AdamV28,
} from '../locations/TumerSergen100YilWorldsV28';
import {
  AnimeImpactFrameV20,
  ParticleBurstV20,
  ShockwaveDomeV20,
} from '../vfx/CinemaVFXV20';
import {
  LowkeyCaptionsV27,
  type LowkeyCaptionBeatV27,
} from '../vfx/LowkeyCaptionsV27';
import type {ModernFaceMood} from '../components/ModernVectorFace';

interface TumerSergenManifestV28 {
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  climaxStartFrame: number;
  voFile: string;
  bgmFile: string;
  segments: Array<{
    id: string;
    speaker: 'tumer' | 'ercan';
    startFrame: number;
    endFrame: number;
    durationSec: number;
    rms: number[];
  }>;
  captions: LowkeyCaptionBeatV27[];
}

const MANIFEST = manifestJson as TumerSergenManifestV28;

export const TUMER_SERGEN_100YIL_V28_FPS = MANIFEST.fps;
export const TUMER_SERGEN_100YIL_V28_DURATION = MANIFEST.totalFrames;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

// Exact segment anchors derived dynamically from real audio manifest!
const SEG1 = MANIFEST.segments[0]; // Nevzat Demir twin rooms (tumer)
const SEG2 = MANIFEST.segments[1]; // Tom & Jerry 2v1 vs Bülent (tumer)
const SEG3 = MANIFEST.segments[2]; // Foot feint & Mondragon empty-net dream (tumer)
const SEG4 = MANIFEST.segments[3]; // Angled pass & "Yardımcı Oyuncu" twist (tumer)
const SEG5 = MANIFEST.segments[4]; // REAL 2003 Ercan Taner Goal Explosion! (ercan)

// Key cinematic story cues aligned to real speech timestamps (60 fps)
const ROOM_TUMER_START = SEG1.startFrame + 160;   // "Maç 1-0 Tümer Metin biter..."
const ROOM_SERGEN_START = SEG1.startFrame + 625;  // "Ama yan odada Sergen de oynuyor..."
const TOM_JERRY_START = SEG2.startFrame;          // 2003 İnönü 2-on-1 vs Bülent Korkmaz!
const FEINT_START = SEG3.startFrame;              // Sergen foot-feint stepover!
const BULENT_BACKPEDAL = SEG3.startFrame + 280;   // Bülent running backward!
const MONDRAGON_DREAM = SEG3.startFrame + 560;    // Tümer imagining rounding Mondragon!
const ANGLED_PASS_START = SEG4.startFrame;        // "Ne zaman top Sergen'in ayağından çıktı..."
const STUDIO_TWIST_1 = SEG4.startFrame + 150;     // "Ben o zaman yardımcı oyuncu olduğumu anladım!"
const TACTICAL_ARROWS = SEG4.startFrame + 360;    // "Çünkü Sergen o topu öyle bi attı ki... AÇILI!"
const STUDIO_LAUGH_END = SEG4.startFrame + 1040;  // "Ben Sergen'in filminde yardımcı oyuncuyum!"

// REAL ERCAN TANER 2003 GOAL CLIMAX CUES (synced to 1:05..1:18 of real broadcast!)
const CLIMAX_START = SEG5.startFrame;             // "SERGEN! Yanında Tümer var!"
const CLIMAX_TUMER_PASS = CLIMAX_START + 135;     // "Tümer'e doğru... Tümer topu aldı!"
const CLIMAX_CUTBACK = CLIMAX_START + 225;        // Tümer squares the ball right back to Sergen!
const CLIMAX_STRIKE_F = CLIMAX_START + 282;       // "SERGEN VE..." -> THUNDERBOLT LEFT-FOOT STRIKE!
const CLIMAX_GOAL_NET_F = CLIMAX_START + 314;     // "GOOOOOOOL!!" -> TOP CORNER NET EXPLOSION!
const CLIMAX_CELEB_F = CLIMAX_START + 430;        // "SERGEN ATTI, ŞAMPİYONLUK GELDİ!!"

const IMPACT_FRAMES = [CLIMAX_STRIKE_F, CLIMAX_GOAL_NET_F];

function sampleTumerRms(frame: number): number {
  for (const s of MANIFEST.segments) {
    if (s.speaker === 'tumer' && frame >= s.startFrame && frame < s.endFrame) {
      const idx = Math.min(s.rms.length - 1, Math.max(0, frame - s.startFrame));
      return s.rms[idx] ?? 0;
    }
  }
  return 0;
}

/**
 * Engine V28 — Epic Real-Audio 3D Cinema Reenactment:
 *   "TÜMER METİN ANLATIYOR: SERGEN'İN 100. YIL ŞAMPİYONLUK GOLÜ!"
 * - 100% REAL VIRAL AUDIO: Tümer Metin (3 Adam 2M-view story) + Ercan Taner (2003 İnönü live goal call!)
 * - ZERO AI TTS, ZERO RED/STONED EYES (pure crisp heroic Pixar expressions!), ZERO HUD clutter!
 * - 26 Dynamic Cinema Shots across 3 Adam Studio, Nevzat Demir Twin Camp Rooms & 2003 BJK İnönü Stadium!
 */
const TumerSergenWorldV28: React.FC = () => {
  const frame = useCurrentFrame();

  // Which of our 3 cinema worlds is active on this frame?
  const inStudio =
    frame < ROOM_TUMER_START ||
    (frame >= STUDIO_TWIST_1 && frame < TACTICAL_ARROWS) ||
    (frame >= STUDIO_LAUGH_END && frame < CLIMAX_START);
  const inTwinRooms = frame >= ROOM_TUMER_START && frame < TOM_JERRY_START;
  const inStadium = !inStudio && !inTwinRooms;

  const tumerMouth = inStudio ? Math.min(1, sampleTumerRms(frame) * 1.55) : 0;
  const isGoalScored = frame >= CLIMAX_GOAL_NET_F;

  // Dynamic 3D Football Choreography inside 2003 İnönü Stadium (ZERO walking on ball, ZERO clipping!)
  const stadiumState = useMemo(() => {
    // Phase A: Tom & Jerry 2-on-1 (Sergen #10 + Tümer #11 rushing at Bülent #3)
    if (frame < FEINT_START) {
      const t = easeInOut((frame - TOM_JERRY_START) / Math.max(1, FEINT_START - TOM_JERRY_START));
      const sz = lerp(8.5, 2.5, t);
      return {
        sergenPos: [-1.8, 0, sz] as [number, number, number],
        sergenRotY: Math.PI,
        sergenPose: 'run' as const,
        sergenMood: 'hype' as ModernFaceMood,
        tumerPos: [3.2, 0, sz + 0.6] as [number, number, number],
        tumerRotY: Math.PI,
        tumerPose: 'run' as const,
        tumerMood: 'hype' as ModernFaceMood,
        bulentPos: [-1.5, 0, sz - 4.6] as [number, number, number],
        bulentRotY: 0,
        bulentPose: 'shockedBackstep' as const,
        bulentMood: 'terrified' as ModernFaceMood,
        gkPos: [0, 0, -13.1] as [number, number, number],
        gkPose: 'gkReadyCrouch' as const,
        ballPos: [-1.8, 0.36, sz - 1.15] as [number, number, number],
        showTacticalArrows: false,
      };
    }

    // Phase B: Sergen's Iconic Foot-Feint Stepover ("Ayak Değiştirme") & Bülent Backpedaling!
    if (frame < MONDRAGON_DREAM) {
      const t = easeInOut((frame - FEINT_START) / Math.max(1, MONDRAGON_DREAM - FEINT_START));
      const sway = Math.sin((frame - FEINT_START) * 0.24) * 0.55;
      const sz = lerp(2.5, -1.8, t);
      const bz = lerp(-2.1, -6.4, t);
      return {
        sergenPos: [-1.5 + sway, 0, sz] as [number, number, number],
        sergenRotY: Math.PI,
        sergenPose: 'footballDribbleLean' as const,
        sergenMood: 'mischievous' as ModernFaceMood,
        tumerPos: [3.6, 0, sz - 0.8] as [number, number, number],
        tumerRotY: Math.PI,
        tumerPose: 'run' as const,
        tumerMood: 'happy' as ModernFaceMood,
        bulentPos: [-1.5 - sway * 0.6, 0, bz] as [number, number, number],
        bulentRotY: 0,
        bulentPose: 'shockedBackstep' as const,
        bulentMood: 'terrified' as ModernFaceMood,
        gkPos: [0, 0, -13.1] as [number, number, number],
        gkPose: 'gkReadyCrouch' as const,
        ballPos: [-1.5 + sway * 1.15, 0.36, sz - 1.2] as [number, number, number],
        showTacticalArrows: false,
      };
    }

    // Phase C: Tümer's Golden Dream Rounding Mondragon into Empty Net!
    if (frame < ANGLED_PASS_START) {
      const t = easeInOut((frame - MONDRAGON_DREAM) / Math.max(1, ANGLED_PASS_START - MONDRAGON_DREAM));
      const diveT = clamp01((t - 0.42) / 0.35);
      const shotT = clamp01((t - 0.66) / 0.26);
      const tx = lerp(2.2, 0.4, Math.min(1, t / 0.68));
      const tz = lerp(-2.2, -9.2, Math.min(1, t / 0.68));
      const bx = shotT > 0 ? lerp(tx, -1.6, shotT) : tx - 0.2;
      const bz = shotT > 0 ? lerp(tz - 1.1, -15.4, shotT) : tz - 1.1;
      const by = shotT > 0 ? 0.36 + Math.sin(shotT * Math.PI) * 1.1 : 0.36;
      return {
        sergenPos: [-4.5, 0, -2.5] as [number, number, number],
        sergenRotY: Math.PI,
        sergenPose: 'idle' as const,
        sergenMood: 'happy' as ModernFaceMood,
        tumerPos: [tx, 0, tz] as [number, number, number],
        tumerRotY: Math.PI,
        tumerPose: shotT > 0 ? ('footballStrikeFollow' as const) : ('footballDribbleLean' as const),
        tumerMood: 'proud' as ModernFaceMood,
        bulentPos: [-3.5, 0, -6.8] as [number, number, number],
        bulentRotY: 0.4,
        bulentPose: 'facepalm' as const,
        bulentMood: 'worried' as ModernFaceMood,
        gkPos: [lerp(0, 2.8, diveT), 0, -13.1] as [number, number, number],
        gkPose: diveT > 0.08 ? ('gkDiveReach' as const) : ('gkReadyCrouch' as const),
        ballPos: [bx, by, bz] as [number, number, number],
        showTacticalArrows: false,
      };
    }

    // Phase D: Sergen's Genius Angled Pass ("Açılı Pas") + Tactical Arrows!
    if (frame < CLIMAX_START) {
      const inArrows = frame >= TACTICAL_ARROWS;
      const pt = inArrows
        ? ((frame - TACTICAL_ARROWS) % 150) / 150
        : clamp01((frame - ANGLED_PASS_START) / 110);
      const bx = lerp(-1.2, 6.2, easeOut(pt));
      const bz = lerp(-2.8, -11.2, easeOut(pt));
      return {
        sergenPos: [-1.4, 0, -2.4] as [number, number, number],
        sergenRotY: Math.PI - 0.55,
        sergenPose: pt < 0.25 ? ('footballStrikeFollow' as const) : ('point' as const),
        sergenMood: 'mischievous' as ModernFaceMood,
        tumerPos: [lerp(3.4, 6.6, easeOut(pt)), 0, lerp(-4.5, -10.8, easeOut(pt))] as [number, number, number],
        tumerRotY: Math.PI + 0.55,
        tumerPose: 'shockedBackstep' as const,
        tumerMood: 'shocked' as ModernFaceMood,
        bulentPos: [-2.6, 0, -6.5] as [number, number, number],
        bulentRotY: 0.3,
        bulentPose: 'idle' as const,
        bulentMood: 'worried' as ModernFaceMood,
        gkPos: [1.6, 0, -13.1] as [number, number, number],
        gkPose: 'gkReadyCrouch' as const,
        ballPos: [bx, 0.36, bz] as [number, number, number],
        showTacticalArrows: inArrows,
      };
    }

    // Phase E: REAL 2003 İNÖNÜ GOAL EXPLOSION (ERCAN TANER CALL!)
    if (frame < CLIMAX_TUMER_PASS) {
      // Sergen carries forward then slips angled pass wide right to Tümer!
      const t = clamp01((frame - CLIMAX_START) / (CLIMAX_TUMER_PASS - CLIMAX_START));
      const passOut = clamp01((t - 0.5) / 0.5);
      return {
        sergenPos: [-1.4, 0, lerp(-1.2, -3.5, t)] as [number, number, number],
        sergenRotY: Math.PI - 0.4,
        sergenPose: passOut > 0.1 ? ('footballStrikeFollow' as const) : ('footballDribbleLean' as const),
        sergenMood: 'hype' as ModernFaceMood,
        tumerPos: [lerp(3.2, 6.4, t), 0, lerp(-3.5, -10.2, t)] as [number, number, number],
        tumerRotY: Math.PI - 0.2,
        tumerPose: 'run' as const,
        tumerMood: 'hype' as ModernFaceMood,
        bulentPos: [-2.5, 0, lerp(-4.8, -7.2, t)] as [number, number, number],
        bulentRotY: 0.2,
        bulentPose: 'shockedBackstep' as const,
        bulentMood: 'terrified' as ModernFaceMood,
        gkPos: [1.5, 0, -13.1] as [number, number, number],
        gkPose: 'gkReadyCrouch' as const,
        ballPos: [
          passOut > 0 ? lerp(-1.2, 5.8, passOut) : -1.4,
          0.36,
          passOut > 0 ? lerp(-3.5, -10.2, passOut) : lerp(-2.3, -4.6, t),
        ] as [number, number, number],
        showTacticalArrows: false,
      };
    }

    if (frame < CLIMAX_STRIKE_F) {
      // Tümer cuts it sharply back from the right flank straight onto Sergen's lethal left foot!
      const cutT = clamp01((frame - CLIMAX_CUTBACK) / Math.max(1, CLIMAX_STRIKE_F - CLIMAX_CUTBACK));
      const windup = frame >= CLIMAX_STRIKE_F - 24;
      const sz = lerp(-3.5, -7.4, clamp01((frame - CLIMAX_TUMER_PASS) / (CLIMAX_STRIKE_F - CLIMAX_TUMER_PASS)));
      return {
        sergenPos: [-0.9, 0, sz] as [number, number, number],
        sergenRotY: Math.PI,
        sergenPose: windup ? ('footballKickWindup' as const) : ('run' as const),
        sergenMood: 'hype' as ModernFaceMood,
        tumerPos: [6.2, 0, -10.5] as [number, number, number],
        tumerRotY: -Math.PI * 0.72,
        tumerPose: cutT > 0.05 ? ('footballStrikeFollow' as const) : ('footballKickWindup' as const),
        tumerMood: 'hype' as ModernFaceMood,
        bulentPos: [-3.4, 0, -8.5] as [number, number, number],
        bulentRotY: 0.7,
        bulentPose: 'shockedBackstep' as const,
        bulentMood: 'terrified' as ModernFaceMood,
        gkPos: [1.4, 0, -13.1] as [number, number, number],
        gkPose: 'gkReadyCrouch' as const,
        ballPos: [
          cutT > 0 ? lerp(5.4, -0.9, easeOut(cutT)) : 5.4,
          0.36,
          cutT > 0 ? lerp(-10.4, -8.6, easeOut(cutT)) : -10.4,
        ] as [number, number, number],
        showTacticalArrows: false,
      };
    }

    // GOAL ROCKET -> NET EXPLOSION -> 100. YIL LEGENDARY CELEBRATION!
    const shotT = clamp01((frame - CLIMAX_STRIKE_F) / Math.max(1, CLIMAX_GOAL_NET_F - CLIMAX_STRIKE_F));
    const celebT = clamp01((frame - CLIMAX_CELEB_F) / 140);
    const inCeleb = frame >= CLIMAX_CELEB_F;
    return {
      sergenPos: [
        inCeleb ? lerp(-0.9, -1.6, celebT) : -0.9,
        0,
        inCeleb ? lerp(-7.4, -3.2, celebT) : -7.4,
      ] as [number, number, number],
      sergenRotY: inCeleb ? 0.15 : Math.PI,
      sergenPose: inCeleb ? ('cheerBounce' as const) : ('footballStrikeFollow' as const),
      sergenMood: inCeleb ? ('laugh' as ModernFaceMood) : ('screaming' as ModernFaceMood),
      tumerPos: [
        inCeleb ? lerp(4.2, 2.0, celebT) : 5.6,
        0,
        inCeleb ? lerp(-8.5, -3.2, celebT) : -10.2,
      ] as [number, number, number],
      tumerRotY: inCeleb ? -0.22 : -Math.PI * 0.78,
      tumerPose: inCeleb ? ('flexArms' as const) : ('cheerBounce' as const),
      tumerMood: 'happy' as ModernFaceMood,
      bulentPos: [-4.8, 0, -9.8] as [number, number, number],
      bulentRotY: 0.4,
      bulentPose: 'facepalm' as const,
      bulentMood: 'crying' as ModernFaceMood,
      gkPos: [lerp(1.4, -1.2, easeOut(shotT)), 0, -13.1] as [number, number, number],
      gkPose: shotT > 0.2 ? ('gkDiveReach' as const) : ('gkReadyCrouch' as const),
      ballPos: [
        lerp(-0.9, -2.55, easeOut(shotT)),
        lerp(0.45, 2.65, Math.sin(shotT * Math.PI * 0.65)),
        lerp(-8.6, -15.6, easeOut(shotT)),
      ] as [number, number, number],
      showTacticalArrows: false,
    };
  }, [frame]);

  // 22 Dynamic Cinema Shots (smooth framing, upper-half faces, epic stadium sweeps!)
  const shots: CinemaShotV24[] = useMemo(
    () => [
      // ACT 1: 3 ADAM STUDIO INTRO -> NEVZAT DEMİR TWIN CAMP ROOMS
      {
        id: 's01_studio_intro',
        startFrame: 0,
        endFrame: ROOM_TUMER_START,
        transitionIn: 'hardCut',
        fromPos: [0.3, 3.45, 7.1],
        toPos: [0.1, 3.35, 5.9],
        lookAt: [0.0, 2.95, -1.35],
        fovStart: 48,
        fovEnd: 44,
        handheld: 0.04,
      },
      {
        id: 's02_room11_tumer',
        startFrame: ROOM_TUMER_START,
        endFrame: ROOM_SERGEN_START,
        transitionIn: 'whipPanLeft',
        fromPos: [-4.5, 4.2, 8.2],
        toPos: [-4.5, 4.0, 7.0],
        lookAt: [-4.5, 3.7, -2.0],
        fovStart: 52,
        fovEnd: 49,
        handheld: 0.05,
      },
      {
        id: 's03_room10_sergen',
        startFrame: ROOM_SERGEN_START,
        endFrame: TOM_JERRY_START,
        transitionIn: 'whipPanRight',
        fromPos: [4.5, 4.2, 8.2],
        toPos: [4.5, 4.0, 7.0],
        lookAt: [4.5, 3.7, -2.0],
        fovStart: 52,
        fovEnd: 49,
        handheld: 0.05,
      },

      // ACT 2: 2003 İNÖNÜ — TOM & JERRY 2-ON-1 vs BÜLENT KORKMAZ
      {
        id: 's04_inonu_2v1_wide',
        startFrame: TOM_JERRY_START,
        endFrame: TOM_JERRY_START + 260,
        transitionIn: 'hardCut',
        fromPos: [1.4, 6.4, 20.5],
        toPos: [0.9, 5.5, 15.2],
        lookAt: [0.5, 2.4, 2.0],
        fovStart: 54,
        fovEnd: 50,
        handheld: 0.07,
      },
      {
        id: 's05_bulent_panic_cu',
        startFrame: TOM_JERRY_START + 260,
        endFrame: FEINT_START,
        transitionIn: 'hardCut',
        fromPos: [-0.6, 3.75, 4.8],
        toPos: [-0.9, 3.65, 3.6],
        lookAt: [-1.5, 3.15, -1.8],
        fovStart: 44,
        fovEnd: 40,
        handheld: 0.09,
      },

      // ACT 3: SERGEN FOOT-FEINT ("AYAK DEĞİŞTİRME") & TÜMER'S MONDRAGON DREAM
      {
        id: 's06_sergen_feint',
        startFrame: FEINT_START,
        endFrame: BULENT_BACKPEDAL,
        transitionIn: 'hardCut',
        fromPos: [3.2, 4.2, 9.5],
        toPos: [2.4, 3.8, 6.2],
        lookAt: [-1.4, 2.0, 0.2],
        fovStart: 52,
        fovEnd: 48,
        handheld: 0.07,
      },
      {
        id: 's07_bulent_backpedal',
        startFrame: BULENT_BACKPEDAL,
        endFrame: MONDRAGON_DREAM,
        transitionIn: 'hardCut',
        fromPos: [3.4, 4.2, 1.2],
        toPos: [2.8, 3.8, -1.2],
        lookAt: [-1.2, 2.6, -5.5],
        fovStart: 50,
        fovEnd: 47,
        handheld: 0.08,
      },
      {
        id: 's08_mondragon_dream',
        startFrame: MONDRAGON_DREAM,
        endFrame: ANGLED_PASS_START,
        transitionIn: 'hardCut',
        fromPos: [6.8, 5.2, -0.5],
        toPos: [5.4, 4.5, -3.5],
        lookAt: [0.4, 2.2, -9.8],
        fovStart: 54,
        fovEnd: 50,
        handheld: 0.06,
      },

      // ACT 4: ANGLED PASS ("AÇILI PAS") & "YARDIMCI OYUNCU" TWIST
      {
        id: 's09_angled_pass',
        startFrame: ANGLED_PASS_START,
        endFrame: STUDIO_TWIST_1,
        transitionIn: 'hardCut',
        fromPos: [2.2, 5.6, 3.2],
        toPos: [4.2, 5.0, -1.2],
        lookAt: [2.2, 2.1, -7.2],
        fovStart: 52,
        fovEnd: 48,
        handheld: 0.07,
      },
      {
        id: 's10_studio_yardimci_1',
        startFrame: STUDIO_TWIST_1,
        endFrame: TACTICAL_ARROWS,
        transitionIn: 'hardCut',
        fromPos: [-0.25, 3.45, 6.4],
        toPos: [-0.1, 3.35, 5.4],
        lookAt: [0.0, 2.95, -1.35],
        fovStart: 46,
        fovEnd: 42,
        handheld: 0.05,
      },
      {
        id: 's11_tactical_overhead',
        startFrame: TACTICAL_ARROWS,
        endFrame: TACTICAL_ARROWS + 360,
        transitionIn: 'hardCut',
        fromPos: [2.0, 17.5, 1.5],
        toPos: [1.5, 15.0, -0.5],
        lookAt: [2.0, 0.2, -7.2],
        fovStart: 52,
        fovEnd: 48,
        handheld: 0.03,
      },
      {
        id: 's12_sergen_smirk_wait',
        startFrame: TACTICAL_ARROWS + 360,
        endFrame: STUDIO_LAUGH_END,
        transitionIn: 'hardCut',
        fromPos: [1.5, 3.8, 3.2],
        toPos: [0.8, 3.6, 2.1],
        lookAt: [-1.4, 3.05, -2.4],
        fovStart: 44,
        fovEnd: 40,
        handheld: 0.05,
      },
      {
        id: 's13_studio_laugh_punchline',
        startFrame: STUDIO_LAUGH_END,
        endFrame: CLIMAX_START,
        transitionIn: 'hardCut',
        fromPos: [0.15, 3.40, 6.1],
        toPos: [0.0, 3.30, 5.2],
        lookAt: [0.0, 2.95, -1.35],
        fovStart: 45,
        fovEnd: 41,
        handheld: 0.06,
      },

      // ACT 5: REAL ERCAN TANER 2003 İNÖNÜ GOAL EXPLOSION!!
      {
        id: 's14_climax_sergen_drive',
        startFrame: CLIMAX_START,
        endFrame: CLIMAX_TUMER_PASS,
        transitionIn: 'crashZoomIn',
        fromPos: [3.2, 5.6, 6.5],
        toPos: [2.6, 4.8, 2.2],
        lookAt: [1.2, 2.5, -5.5],
        fovStart: 52,
        fovEnd: 48,
        handheld: 0.11,
      },
      {
        id: 's15_climax_tumer_cutback',
        startFrame: CLIMAX_TUMER_PASS,
        endFrame: CLIMAX_STRIKE_F - 14,
        transitionIn: 'hardCut',
        fromPos: [9.4, 4.4, -4.5],
        toPos: [6.2, 3.9, -4.0],
        lookAt: [2.2, 2.5, -9.8],
        fovStart: 52,
        fovEnd: 48,
        handheld: 0.11,
      },
      {
        id: 's16_climax_sergen_strike',
        startFrame: CLIMAX_STRIKE_F - 14,
        endFrame: CLIMAX_GOAL_NET_F + 38,
        transitionIn: 'crashZoomIn',
        fromPos: [5.8, 4.6, -0.8],
        toPos: [4.4, 4.1, -3.2],
        lookAt: [-1.0, 2.2, -10.2],
        fovStart: 54,
        fovEnd: 50,
        handheld: 0.14,
      },
      {
        id: 's17_climax_scoreboard_erupt',
        startFrame: CLIMAX_GOAL_NET_F + 38,
        endFrame: CLIMAX_CELEB_F,
        transitionIn: 'hardCut',
        fromPos: [0.0, 6.4, 3.2],
        toPos: [0.0, 7.6, -0.5],
        lookAt: [0.0, 9.6, -22.0],
        fovStart: 54,
        fovEnd: 49,
        handheld: 0.12,
      },
      {
        id: 's18_climax_100yil_heroes',
        startFrame: CLIMAX_CELEB_F,
        endFrame: TUMER_SERGEN_100YIL_V28_DURATION + 12,
        transitionIn: 'hardCut',
        fromPos: [-0.4, 4.4, 8.8],
        toPos: [0.6, 4.6, 7.4],
        lookAt: [0.1, 4.1, -5.5],
        fovStart: 52,
        fovEnd: 49,
        handheld: 0.08,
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
        shakeMagnitude={0.28}
      />

      {/* ==================== WORLD 1: 3 ADAM TV TALK-SHOW STUDIO ==================== */}
      {inStudio ? (
        <group>
          <TalkShowStudio3AdamV28 frame={frame} />
          {/* Tümer Metin sitting on the plush studio sofa telling the legendary story with live lip-sync! */}
          <CinemaActorV24
            outfitPreset="executiveSuit"
            headwear="shortQuiff"
            shirtColor="#1e293b"
            pantsColor="#0f172a"
            shoeColor="#090d16"
            skinColor="#f0c49b"
            pose={frame >= STUDIO_LAUGH_END ? 'laughPoint' : 'sitRelaxed'}
            mood={
              frame >= STUDIO_LAUGH_END
                ? 'laugh'
                : frame >= STUDIO_TWIST_1
                  ? 'smug'
                  : 'happy'
            }
            mouthOpen={tumerMouth}
            position={[0, 0.25, -1.35]}
            rotation={[0, 0.05, 0]}
            autoSpeakerLife={true}
          />
        </group>
      ) : null}

      {/* ==================== WORLD 2: NEVZAT DEMİR TWIN CAMP BEDROOMS ==================== */}
      {inTwinRooms ? (
        <group>
          <NevzatDemirTwinRoomsV28
            showTumerDream={frame >= ROOM_TUMER_START + 45}
            showSergenDream={frame >= ROOM_SERGEN_START + 35}
            frame={frame}
          />
          {/* Room 11: Tümer Metin (#11) dreaming his 1-0 championship goal! */}
          <CinemaActorV24
            outfitPreset="bjkMatchKit"
            jerseyNumber="11"
            headwear="shortQuiff"
            shirtColor="#f8fafc"
            pantsColor="#111827"
            shoeColor="#090d16"
            skinColor="#f0c49b"
            pose="sitRelaxed"
            mood="proud"
            position={[-4.5, 0.42, -1.75]}
            rotation={[0, 0.08, 0]}
            autoSpeakerLife={false}
          />
          {/* Room 10: Sergen Yalçın (#10) next door dreaming HIS 1-0 championship goal! */}
          <CinemaActorV24
            outfitPreset="bjkMatchKit"
            jerseyNumber="10"
            headwear="messyNoGlasses"
            shirtColor="#f8fafc"
            pantsColor="#111827"
            shoeColor="#090d16"
            skinColor="#e5b891"
            pose="smugFold"
            mood="mischievous"
            position={[4.5, 0.42, -1.75]}
            rotation={[0, -0.08, 0]}
            autoSpeakerLife={false}
          />
        </group>
      ) : null}

      {/* ==================== WORLD 3: 2003 BJK İNÖNÜ STADYUMU ==================== */}
      {inStadium ? (
        <group>
          <InonuStadium2003V28 frame={frame} isGoal={isGoalScored} />

          {/* Sergen Yalçın #10 (Beşiktaş Siyah-Beyaz Çubuklu) */}
          <CinemaActorV24
            outfitPreset="bjkMatchKit"
            jerseyNumber="10"
            headwear="messyNoGlasses"
            shirtColor="#f8fafc"
            pantsColor="#111827"
            shoeColor="#090d16"
            skinColor="#e5b891"
            pose={stadiumState.sergenPose}
            mood={stadiumState.sergenMood}
            position={stadiumState.sergenPos}
            rotation={[0, stadiumState.sergenRotY, 0]}
            impactFrames={IMPACT_FRAMES}
          />

          {/* Tümer Metin #11 (Beşiktaş Siyah-Beyaz Çubuklu) */}
          <CinemaActorV24
            outfitPreset="bjkMatchKit"
            jerseyNumber="11"
            headwear="shortQuiff"
            shirtColor="#f8fafc"
            pantsColor="#111827"
            shoeColor="#090d16"
            skinColor="#f0c49b"
            pose={stadiumState.tumerPose}
            mood={stadiumState.tumerMood}
            position={stadiumState.tumerPos}
            rotation={[0, stadiumState.tumerRotY, 0]}
          />

          {/* Galatasaray Captain Bülent Korkmaz #3 */}
          <CinemaActorV24
            outfitPreset="gsMatchKit"
            jerseyNumber="3"
            headwear="shortQuiff"
            shirtColor="#dc2626"
            pantsColor="#ffffff"
            shoeColor="#090d16"
            skinColor="#e5b891"
            pose={stadiumState.bulentPose}
            mood={stadiumState.bulentMood}
            position={stadiumState.bulentPos}
            rotation={[0, stadiumState.bulentRotY, 0]}
          />

          {/* Galatasaray Goalkeeper Mondragon #1 */}
          <CinemaActorV24
            outfitPreset="casualTee"
            headwear="shortQuiff"
            shirtColor="#047857"
            pantsColor="#111827"
            shoeColor="#090d16"
            skinColor="#c9936d"
            pose={stadiumState.gkPose}
            mood={isGoalScored ? 'shocked' : 'worried'}
            position={stadiumState.gkPos}
            rotation={[0, 0, 0]}
          />

          {/* Real Grounded Soccer Ball (NEVER walked on top of!) */}
          <SoccerBall3D
            position={stadiumState.ballPos}
            spin={[frame * 0.25, frame * 0.12, 0]}
            scale={1.08}
          />

          {/* Glowing Tactical Arrows explaining Sergen's Genius Angled Pass! */}
          {stadiumState.showTacticalArrows ? (
            <group>
              <TacticalPassArc3D from={[-1.2, 0, -2.8]} to={[6.1, 0, -10.8]} color="#facc15" />
              <TacticalPassArc3D from={[5.8, 0, -10.4]} to={[-0.8, 0, -6.4]} color="#38bdf8" />
            </group>
          ) : null}

          {/* EPIC GOAL IMPACT VFX ON SERGEN'S THUNDERBOLT & NET EXPLOSION! */}
          {frame >= CLIMAX_STRIKE_F && frame < CLIMAX_STRIKE_F + 34 ? (
            <ShockwaveDomeV20
              position={[-0.9, 1.2, -8.4]}
              frame={frame}
              triggerFrame={CLIMAX_STRIKE_F}
              color="#facc15"
              maxRadius={7.5}
            />
          ) : null}
          {frame >= CLIMAX_GOAL_NET_F && frame < CLIMAX_GOAL_NET_F + 48 ? (
            <ParticleBurstV20
              position={[-2.55, 2.5, -14.8]}
              frame={frame}
              triggerFrame={CLIMAX_GOAL_NET_F}
              colors={['#ffffff', '#facc15', '#111827']}
              count={36}
              speed={5.2}
            />
          ) : null}
        </group>
      ) : null}

      {/* Crisp Cinema Optics & Bloom (safe threshold 1.24 -> zero blown-out white shirts!) */}
      <CinemaPipelineV24
        motionBlur={optics.motionBlur}
        zoomBlur={optics.zoomBlur}
        chromatic={0.0009 + optics.chromaticBoost}
        bloomStrength={isGoalScored ? 0.34 : 0.20}
        bloomThreshold={1.24}
        saturation={1.14}
        contrast={1.08}
        vignette={0.16}
        sharpen={0.26}
      />
    </>
  );
};

export const TumerSergen100YilV28: React.FC = () => {
  const frame = useCurrentFrame();
  // Keep emotional cinema score subtle under Tümer's real voice, swelling heroically into the 2003 goal!
  const bgmVol = frame >= CLIMAX_START ? 0.28 : 0.16;

  return (
    <AbsoluteFill style={{backgroundColor: '#050a18'}}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows="percentage"
        dpr={1}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.98,
        }}
        camera={{fov: 46, near: 0.1, far: 350, position: [0.25, 3.35, 4.95]}}
      >
        <TumerSergenWorldV28 />
      </ThreeCanvas>

      {/* Brief Anime Impact Flash right on Sergen's thunderbolt strike! */}
      <AnimeImpactFrameV20 triggerFrames={[CLIMAX_STRIKE_F]} durationFrames={5} />

      {/* Clean Bold Word-Synced Subtitles ONLY (ZERO HUD clutter, ZERO "Abone Ol" spam!) */}
      <LowkeyCaptionsV27 beats={MANIFEST.captions} bottomPx={290} />

      {/* 100% REAL ARCHIVAL AUDIO (Tümer Metin + Ercan Taner 2003!) + Epic Score + Kick Boom */}
      <Audio src={staticFile(MANIFEST.voFile)} volume={1.0} />
      <Audio src={staticFile(MANIFEST.bgmFile)} volume={bgmVol} />

      <Sequence from={ROOM_TUMER_START - 4} durationInFrames={24}>
        <Audio src={staticFile('audio/tumer_sergen_100yil/sfx_whoosh_flashback.wav')} volume={0.48} />
      </Sequence>
      <Sequence from={ROOM_SERGEN_START - 4} durationInFrames={24}>
        <Audio src={staticFile('audio/tumer_sergen_100yil/sfx_whoosh_flashback.wav')} volume={0.48} />
      </Sequence>
      <Sequence from={CLIMAX_START - 4} durationInFrames={24}>
        <Audio src={staticFile('audio/tumer_sergen_100yil/sfx_whoosh_flashback.wav')} volume={0.62} />
      </Sequence>
      <Sequence from={CLIMAX_STRIKE_F} durationInFrames={36}>
        <Audio src={staticFile('audio/tumer_sergen_100yil/sfx_kick_boom.wav')} volume={0.82} />
      </Sequence>
    </AbsoluteFill>
  );
};
