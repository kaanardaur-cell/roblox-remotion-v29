import React, {useMemo} from 'react';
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
import {
  LIES_REAL_DURATION,
  LIES_REAL_LINES,
  LIES_REAL_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/lies_real/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter, type ModernRobloxCharacterProps} from '../components/ModernRobloxCharacter';
import {BustlingMetroTown} from '../locations/BustlingMetroTown';
import {ModernSuburbanTown} from '../locations/ModernSuburbanTown';
import {TownCourtroom3D} from '../locations/TownCourtroom3D';
import {
  CardboardGirlfriend3D,
  FloatingGoldenCrown3D,
  FloatingPurpleSofa3D,
  FlyingGiantBagel3D,
  GiantRogueATM3D,
  GiantRubberDuck3D,
  LiteralSixPack3D,
  PinkMonsterTruck3D,
  PizzaSlice3D,
} from '../components/LiesProps3D';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {CctvTimestampOverlay, SigmaEditFlash} from '../vfx/MemeEngineV11';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions} from '../vfx/ViralCaptionEngine';
import {WeatherSystem3D} from '../vfx/WorldVFX3D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const IN_THIS_TOWN_LIES_REAL_DURATION = LIES_REAL_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = LIES_REAL_TIMELINE;
const S = LIES_REAL_TIMELINE.scenes;

const DAVE_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'casualTee',
  headwear: 'shortQuiff',
  primaryColor: '#2563eb',
  secondaryColor: '#1e293b',
  accentColor: '#facc15',
  skinColor: '#F2CCA8',
};

const TOBY_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'messyNoGlasses',
  primaryColor: '#10b981',
  secondaryColor: '#1f2937',
  accentColor: '#fef08a',
  skinColor: '#E8BC96',
};

const CHAD_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'streetHoodie',
  headwear: 'cap',
  primaryColor: '#ef4444',
  secondaryColor: '#111827',
  accentColor: '#fde047',
  skinColor: '#F2CCA8',
};

const MAYOR_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'mayorTux',
  headwear: 'shortQuiff',
  primaryColor: '#7c2d12',
  secondaryColor: '#1c1917',
  accentColor: '#f59e0b',
  skinColor: '#E5BC96',
};

const JUDGE_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'executiveSuit',
  headwear: 'grandmaBun',
  primaryColor: '#18181b',
  secondaryColor: '#09090b',
  accentColor: '#f8fafc',
  skinColor: '#E5BC96',
};

function getMouthOpen(
  frame: number,
  speakerFilter?: 'narrator' | 'dave' | 'toby' | 'mayor' | 'judge' | 'mascot',
): number {
  for (const line of LIES_REAL_LINES) {
    if (speakerFilter && line.speaker !== speakerFilter) continue;
    if (frame >= line.startFrame && frame <= line.endFrame) {
      const arr = VO_RMS[line.id];
      if (!arr || arr.length === 0) return 0.35;
      const idx = Math.min(arr.length - 1, Math.max(0, frame - line.startFrame));
      return arr[idx] ?? 0;
    }
  }
  return 0;
}

function isSpeaking(frame: number): boolean {
  for (const line of LIES_REAL_LINES) {
    if (frame >= line.startFrame - 3 && frame <= line.endFrame + 3) return true;
  }
  return false;
}

/** Clean Top-Safe Viral Context Pill */
const TopViralBadge: React.FC<{
  text: string;
  startFrame: number;
  durationFrames: number;
  borderColor: string;
  textColor?: string;
}> = ({text, startFrame, durationFrames, borderColor, textColor = '#f8fafc'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const pop = spring({frame: local, fps, config: {damping: 11, stiffness: 260}});
  const fade = interpolate(local, [durationFrames - 10, durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 102,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 68,
        opacity: fade,
        transform: `scale(${0.68 + pop * 0.32})`,
      }}
    >
      <div
        style={{
          background: 'rgba(9, 13, 24, 0.88)',
          border: `3px solid ${borderColor}`,
          color: textColor,
          padding: '12px 28px',
          borderRadius: 999,
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontWeight: 900,
          fontSize: 30,
          letterSpacing: 0.9,
          boxShadow: '0 10px 28px rgba(0,0,0,0.48)',
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Signature Channel "ISS! ISS! ISS!" Angled Comic Slam */
const IssPopup: React.FC<{startFrame: number; durationFrames: number}> = ({
  startFrame,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const pop = spring({frame: local, fps, config: {damping: 10, stiffness: 290, mass: 0.6}});
  const fade = interpolate(local, [durationFrames - 7, durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: '19%',
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 72,
        opacity: fade,
        transform: `scale(${0.45 + pop * 0.72}) rotate(-6deg)`,
      }}
    >
      <div
        style={{
          fontFamily: '"Arial Black", "Montserrat", sans-serif',
          fontWeight: 900,
          fontSize: 98,
          color: '#fde047',
          letterSpacing: 3,
          WebkitTextStroke: '5px #09090b',
          textShadow: '0 10px 28px rgba(0,0,0,0.65), 0 0 24px rgba(250,204,21,0.55)',
        }}
      >
        ISS! ISS! ISS!
      </div>
    </div>
  );
};

/** Quick Comic SFX Stamp ("*BOING!*", "*ERROR!*", "*METAL PIPE!*") */
const ComicSfxTag: React.FC<{
  text: string;
  startFrame: number;
  durationFrames: number;
  topPct: number;
  color?: string;
}> = ({text, startFrame, durationFrames, topPct, color = '#fde047'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const pop = spring({frame: local, fps, config: {damping: 11, stiffness: 300}});
  const fade = interpolate(local, [durationFrames - 8, durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: `${topPct}%`,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 70,
        opacity: fade,
        transform: `scale(${0.5 + pop * 0.55}) rotate(4deg)`,
      }}
    >
      <div
        style={{
          fontFamily: '"Arial Black", sans-serif',
          fontSize: 56,
          fontWeight: 900,
          color,
          WebkitTextStroke: '3px #09090b',
          textShadow: '0 8px 18px rgba(0,0,0,0.6)',
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Simple Clean Wooden Park Bench for Beat 4 (Toby's Cardboard Girlfriend) */
const SidewalkParkBench: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, -2.2],
}) => (
  <group position={position}>
    <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
      <boxGeometry args={[4.4, 0.18, 1.05]} />
      <meshStandardMaterial color="#92400e" roughness={0.75} />
    </mesh>
    <mesh position={[0, 1.48, -0.45]} castShadow>
      <boxGeometry args={[4.4, 0.95, 0.16]} />
      <meshStandardMaterial color="#78350f" roughness={0.75} />
    </mesh>
    <mesh position={[-1.9, 0.36, 0]}>
      <boxGeometry args={[0.18, 0.72, 0.92]} />
      <meshStandardMaterial color="#1f2937" metalness={0.5} />
    </mesh>
    <mesh position={[1.9, 0.36, 0]}>
      <boxGeometry args={[0.18, 0.72, 0.92]} />
      <meshStandardMaterial color="#1f2937" metalness={0.5} />
    </mesh>
  </group>
);

export const InThisTownLiesBecomeReal: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();

  // Dynamic positions for moving shots (deterministic, zero Math.random!)
  // Beat 5: Chad running from Giant Rogue ATM along x = -6 -> +6
  const atmChaseProgress = interpolate(frame, [S.s5ChadAtmChase.start, 1140], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const chadRunX = interpolate(atmChaseProgress, [0, 1], [-4.5, 6.2]);
  const atmRunX = chadRunX - 4.1;

  // Beat 6: Mascot calm sunset stroll
  const mascotTruthZ = interpolate(frame, [S.s6BrutalTruth.start, S.s6BrutalTruth.end], [2.4, -0.8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bagelX = interpolate(frame, [1248, 1326], [-11, 11], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Beat 3: Dave's 6-pack pop spring
  const sixPackPop =
    frame >= T.sixPackSpawnFrame
      ? spring({frame: frame - T.sixPackSpawnFrame, fps, config: {damping: 9, stiffness: 280}})
      : 0;

  // Beat 4: Toby's Cardboard Girlfriend pop + tip sideways
  const cardboardPop =
    frame >= T.cardboardSpawnFrame
      ? spring({frame: frame - T.cardboardSpawnFrame, fps, config: {damping: 10, stiffness: 260}})
      : 0;
  const cardboardTip = interpolate(frame, [T.cardboardTipFrame, T.cardboardTipFrame + 24], [0, -1.48], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Beat 9: Giant Pink Monster Truck roof drop (y = 16 -> 0 in 11 frames!)
  const truckY = interpolate(frame, [T.truckCrashFrame, T.truckCrashFrame + 11], [15.5, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const truckBounceY =
    frame >= T.truckCrashFrame + 11
      ? Math.abs(Math.sin((frame - (T.truckCrashFrame + 11)) * 0.45)) *
        Math.exp(-(frame - (T.truckCrashFrame + 11)) * 0.09) *
        0.75
      : 0;

  // Beat 12 & 13: Trampoline bounce physics for NPCs (Judge, Mayor, Chad, Dave)
  const trampLocal = Math.max(0, frame - T.trampolineFrame);
  const bounceMayor = frame >= T.trampolineFrame ? Math.abs(Math.sin(trampLocal * 0.145)) * 3.4 : 0;
  const bounceJudge = frame >= T.trampolineFrame ? Math.abs(Math.sin(trampLocal * 0.13 + 1.1)) * 3.1 : 0;
  const bounceChad = frame >= T.trampolineFrame ? Math.abs(Math.sin(trampLocal * 0.155 + 2.2)) * 3.6 : 0;
  const bounceDave = frame >= T.trampolineFrame ? Math.abs(Math.sin(trampLocal * 0.14 + 3.1)) * 3.0 : 0;

  // Gavel lift animation for courtroom beats
  const gavelLift =
    frame >= 1460 && frame <= 1485
      ? Math.sin(((frame - 1460) / 25) * Math.PI)
      : frame >= 1910 && frame <= 1948
        ? Math.sin(((frame - 1910) / 38) * Math.PI)
        : 0;

  // 19 DISTINCT VIRAL CAMERA SHOTS — ZERO CONSECUTIVE REPEATS!
  const cameraShots = useMemo<CinemaShotCue[]>(
    () => [
      // Beat 1 (0..154): Sweeping crane opening over busy absurd street
      {
        startFrame: S.s1TownHook.start,
        endFrame: S.s1TownHook.end,
        preset: 'craneReveal',
        target: [0, 2.5, 0],
        distanceScale: 1.08,
        yawOffset: 0.16,
        autoFrameSubjectHeight: 4.8,
        autoFrameFillRatio: 0.56,
      },
      // Beat 2 (154..264): Exact "except me." 0.50s freeze crashZoom on Mascot!
      {
        startFrame: S.s2ExceptMe.start,
        endFrame: S.s2ExceptMe.end,
        preset: 'crashZoom',
        target: [0, 2.9, 0],
        distanceScale: 0.84,
        yawOffset: 0.0,
        autoFrameSubjectHeight: 4.4,
        autoFrameFillRatio: 0.62,
      },
      // Beat 3A (264..408): Dave bragging (lowAngleHero)
      {
        startFrame: S.s3DaveSixPack.start,
        endFrame: T.sixPackSpawnFrame,
        preset: 'lowAngleHero',
        target: [0, 2.6, 0],
        distanceScale: 0.92,
        yawOffset: -0.22,
        autoFrameSubjectHeight: 4.5,
      },
      // Beat 3B (408..562): Literal 6-pack soda cans spawn (snapZoomTriple!)
      {
        startFrame: T.sixPackSpawnFrame,
        endFrame: S.s3DaveSixPack.end,
        preset: 'snapZoomTriple',
        target: [0, 2.75, 0.2],
        distanceScale: 0.84,
        yawOffset: 0.08,
        autoFrameSubjectHeight: 4.3,
      },
      // Beat 4A (562..712): Toby bragging on bench (peekingCorner)
      {
        startFrame: S.s4TobyCardboard.start,
        endFrame: T.cardboardSpawnFrame,
        preset: 'peekingCorner',
        target: [0.3, 2.4, -1.6],
        distanceScale: 1.0,
        yawOffset: 0.28,
        autoFrameSubjectHeight: 4.6,
      },
      // Beat 4B (712..901): Flat Cardboard Girlfriend spawns & tips over (fisheyeCloseUp)
      {
        startFrame: T.cardboardSpawnFrame,
        endFrame: S.s4TobyCardboard.end,
        preset: 'fisheyeCloseUp',
        target: [0.6, 2.35, -1.4],
        distanceScale: 0.98,
        yawOffset: -0.08,
        frameTargets: [
          {pos: [-1.0, 2.4, -1.4], width: 2.2, height: 4.8},
          {pos: [2.0, 2.3, -1.2], width: 2.4, height: 4.8},
        ],
      },
      // Beat 5A (901..1142): Chad chased by Giant Rogue ATM (trackingSideScroll)
      {
        startFrame: S.s5ChadAtmChase.start,
        endFrame: 1142,
        preset: 'trackingSideScroll',
        target: [chadRunX - 1.8, 2.7, 0],
        distanceScale: 1.24,
        yawOffset: 0.04,
        frameTargets: [
          {pos: [chadRunX, 2.4, 0], width: 2.2, height: 4.8},
          {pos: [atmRunX, 3.0, 0], width: 3.4, height: 5.6},
        ],
      },
      // Beat 5B (1142..1184): ISS #1 punch-cut onto calm Mascot (modernFraming)
      {
        startFrame: 1142,
        endFrame: S.s5ChadAtmChase.end,
        preset: 'modernFraming',
        target: [0, 2.8, 1.5],
        distanceScale: 0.86,
        yawOffset: 0.14,
      },
      // Beat 6 (1184..1342): Mascot brutal truth sunset walk + flying giant bagel (dollyZoom)
      {
        startFrame: S.s6BrutalTruth.start,
        endFrame: S.s6BrutalTruth.end,
        preset: 'dollyZoom',
        target: [0, 2.65, mascotTruthZ],
        distanceScale: 0.96,
        yawOffset: -0.18,
        autoFrameSubjectHeight: 4.5,
      },
      // Beat 7 (1342..1541): TownCourtroom3D overview (securityCctv — ceiling at 15.2, zero clipping!)
      {
        startFrame: S.s7CourtArrest.start,
        endFrame: S.s7CourtArrest.end,
        preset: 'securityCctv',
        target: [0, 2.6, -2.5],
        distanceScale: 1.15,
        yawOffset: 0.18,
      },
      // Beat 8A (1541..1622): Mayor Barnaby accusing Mascot (dialoguePingPong)
      {
        startFrame: S.s8MayorTruckLie.start,
        endFrame: 1622,
        preset: 'dialoguePingPong',
        target: [-1.4, 2.8, -2.2],
        distanceScale: 0.95,
        yawOffset: -0.22,
        frameTargets: [
          {pos: [-3.4, 2.8, -1.8], width: 2.2, height: 4.8},
          {pos: [0, 3.5, -5.8], width: 2.6, height: 4.8},
        ],
      },
      // Beat 8B (1622..1674): Looking UP at skylight as shadow grows (wormEyeSkyline)
      {
        startFrame: 1622,
        endFrame: S.s8MayorTruckLie.end,
        preset: 'wormEyeSkyline',
        target: [0, 7.2, -1.2],
        distanceScale: 0.92,
        yawOffset: 0.05,
      },
      // Beat 9A (1674..1866): Giant Pink Monster Truck crashes into Courtroom! (handheldChaos)
      {
        startFrame: S.s9TruckCrash.start,
        endFrame: 1866,
        preset: 'handheldChaos',
        target: [0, 2.6, -0.4],
        distanceScale: 1.24,
        yawOffset: 0.24,
        frameTargets: [
          {pos: [-3.2, 2.6, -0.4], width: 3.2, height: 5.2},
          {pos: [3.2, 2.6, -0.4], width: 3.2, height: 5.2},
        ],
      },
      // Beat 9B (1866..1908): ISS #2 punch-cut on shocked Mayor Barnaby beside tire (crashZoom)
      {
        startFrame: 1866,
        endFrame: S.s9TruckCrash.end,
        preset: 'crashZoom',
        target: [-3.8, 2.6, 0.8],
        distanceScale: 0.88,
        yawOffset: -0.18,
      },
      // Beat 10A (1908..1982): Judge banging gavel "GUILTY!" (dutchAngleTension)
      {
        startFrame: S.s10JudgeVerdict.start,
        endFrame: 1982,
        preset: 'dutchAngleTension',
        target: [0, 3.6, -5.6],
        distanceScale: 0.9,
        yawOffset: -0.14,
      },
      // Beat 10B (1982..2027): Tight reflection shot on Mascot's sunglasses (microEyeCloseUp)
      {
        startFrame: 1982,
        endFrame: S.s10JudgeVerdict.end,
        preset: 'microEyeCloseUp',
        target: [2.8, 3.9, -1.4],
        distanceScale: 0.78,
        yawOffset: 0.06,
      },
      // Beat 11 (2027..2390): Dead-silence first-ever lie menacing orbit (orbit360)
      {
        startFrame: S.s11SilentFirstLie.start,
        endFrame: S.s11SilentFirstLie.end,
        preset: 'orbit360',
        target: [0, 2.85, 0.2],
        distanceScale: 0.9,
        yawOffset: 0.0,
        autoFrameSubjectHeight: 4.5,
      },
      // Beat 12A (2390..2485): Trampoline transformation spin (overheadGodSpin)
      {
        startFrame: S.s12TrampolineFinale.start,
        endFrame: 2485,
        preset: 'overheadGodSpin',
        target: [0, 2.8, -0.4],
        distanceScale: 1.18,
        yawOffset: 0.15,
      },
      // Beat 12B (2485..2612): Crowned Mascot eating pizza while neon trampoline floor & bouncing cast shine!
      {
        startFrame: 2485,
        endFrame: S.s12TrampolineFinale.end,
        preset: 'modernFraming',
        target: [0, 2.7, 0.2],
        distanceScale: 1.16,
        yawOffset: -0.1,
        frameTargets: [
          {pos: [-3.4, 3.0, -1.2], width: 2.4, height: 5.4},
          {pos: [0, 2.9, 0.8], width: 2.4, height: 5.8},
          {pos: [3.4, 3.0, -1.2], width: 2.4, height: 5.4},
        ],
      },
      // Beat 13A (2612..2704): Deadpan smug final line (fisheyeCloseUp)
      {
        startFrame: S.s13WinkLoopEnd.start,
        endFrame: T.winkFrame,
        preset: 'fisheyeCloseUp',
        target: [0, 3.1, 0.8],
        distanceScale: 0.85,
        yawOffset: 0.08,
      },
      // Beat 13B (2704..2790): Wink + final ISS! ISS! ISS! (crashZoom)
      {
        startFrame: T.winkFrame,
        endFrame: S.s13WinkLoopEnd.end,
        preset: 'crashZoom',
        target: [0, 3.25, 0.8],
        distanceScale: 0.78,
        yawOffset: 0.0,
      },
    ],
    [chadRunX, atmRunX, mascotTruthZ],
  );

  // Impact shake & chromatic flash frames
  const allImpactFrames = useMemo(
    () => [
      T.exceptMeZoomFrame,
      T.sixPackSpawnFrame,
      T.cardboardSpawnFrame,
      T.truckCrashFrame,
      T.truckCrashFrame + 11,
      T.trampolineFrame,
      ...T.issHits.map((h) => h.frame),
    ],
    [],
  );

  // Smooth BGM Sidechain Ducking + TWO Hard Silence Drops!
  const bgmVolume = (f: number) => {
    // Hard silence drop #2: Record scratch -> 100% DEAD SILENCE during Mascot's first-ever lie!
    if (f >= T.silenceDropFrame && f < T.trampolineFrame) return 0;
    // Hard duck #1: "except me." 0.50s freeze-zoom beat!
    if (f >= T.exceptMeZoomFrame && f < T.exceptMeZoomFrame + 30) return 0.025;
    // Duck cleanly during signature ISS hits so they cut right through
    for (const ih of T.issHits) {
      if (f >= ih.frame - 2 && f <= ih.frame + ih.duration) return 0.045;
    }
    // Fade out smoothly with picture
    if (f >= T.fadeOutStartFrame) {
      return interpolate(f, [T.fadeOutStartFrame, T.durationFrames], [0.16, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    }
    return isSpeaking(f) ? 0.13 : 0.25;
  };

  // Per-character lip-sync RMS
  const daveMouth = getMouthOpen(frame, 'dave');
  const tobyMouth = getMouthOpen(frame, 'toby');
  const mayorMouth = getMouthOpen(frame, 'mayor');
  const judgeMouth = getMouthOpen(frame, 'judge');
  const mascotMouth = Math.max(getMouthOpen(frame, 'mascot'), getMouthOpen(frame, 'narrator') * 0.45);

  // Final smooth fade to pure black
  const fadeToBlack = interpolate(frame, [T.fadeOutStartFrame, T.durationFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtle background sky color matching each scene
  const bgColor =
    frame >= S.s7CourtArrest.start
      ? frame >= T.trampolineFrame
        ? '#0f172a'
        : '#3b1d0d'
      : frame >= S.s6BrutalTruth.start
        ? '#f97316'
        : '#38bdf8';

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      {/* ===== AUDIO MIX: BGM + ZERO-DRIFT VO + LAYERED VIRAL MEME SFX ===== */}
      <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVolume} loop />

      {/* All 18 ffprobe-synced voiceover tracks */}
      {LIES_REAL_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={Math.max(10, line.endFrame - line.startFrame + 6)}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Beat 1: Opening town absurd props */}
      <Sequence from={32} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.boing.src)} volume={0.62} />
      </Sequence>
      <Sequence from={88} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.65} />
      </Sequence>

      {/* Beat 2: Exact "except me." 0.50s pause -> VINE BOOM */}
      <Sequence from={T.exceptMeZoomFrame} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.92} />
      </Sequence>

      {/* Beat 3: Dave's Literal 6-Pack -> Cartoon Bonk + Boing + Crowd Gasp */}
      <Sequence from={T.sixPackSpawnFrame} durationInFrames={42}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.sixPackSpawnFrame + 3} durationInFrames={42}>
        <Audio src={staticFile(SFX_FILES.boing.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.sixPackSpawnFrame + 16} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.55} />
      </Sequence>

      {/* Beat 4: Toby's Cardboard Girlfriend -> Windows Error + Boowomp */}
      <Sequence from={T.cardboardSpawnFrame} durationInFrames={44}>
        <Audio src={staticFile(SFX_FILES.v11WindowsError.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.cardboardTipFrame} durationInFrames={65}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.84} />
      </Sequence>

      {/* Beat 5: Chad vs Giant Rogue ATM -> Cha-Ching + Goofy Bongo + Klaxon */}
      <Sequence from={965} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.chaChing.src)} volume={0.76} />
      </Sequence>
      <Sequence from={1005} durationInFrames={85}>
        <Audio src={staticFile(SFX_FILES.v11GoofyBongo.src)} volume={0.68} />
      </Sequence>
      <Sequence from={1070} durationInFrames={50}>
        <Audio src={staticFile(SFX_FILES.v11EmergencyKlaxon.src)} volume={0.58} />
      </Sequence>
      <Sequence from={1098} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.chaChing.src)} volume={0.74} />
      </Sequence>

      {/* Beat 6: Mascot calm sunset coffee sip + flying giant bagel whoosh */}
      <Sequence from={1224} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.slurp.src)} volume={0.62} />
      </Sequence>
      <Sequence from={1268} durationInFrames={48}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.68} />
      </Sequence>

      {/* Beat 7: Courtroom arrest + gavel slam */}
      <Sequence from={1344} durationInFrames={52}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.78} />
      </Sequence>
      <Sequence from={1470} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.72} />
      </Sequence>

      {/* Beat 8 & 9: Dramatic Riser -> Giant Pink Monster Truck Roof Crash! */}
      <Sequence from={1622} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.v11DramaticRiser.src)} volume={0.76} />
      </Sequence>
      <Sequence from={T.truckCrashFrame + 9} durationInFrames={72}>
        <Audio src={staticFile(SFX_FILES.v11MetalPipe.src)} volume={0.86} />
      </Sequence>
      <Sequence from={T.truckCrashFrame + 11} durationInFrames={65}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.88} />
      </Sequence>
      <Sequence from={T.truckCrashFrame + 24} durationInFrames={60}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.66} />
      </Sequence>

      {/* Beat 10 & 11: Judge "GUILTY!" -> GTA Wasted -> Record Scratch HARD SILENCE! */}
      <Sequence from={1912} durationInFrames={70}>
        <Audio src={staticFile(SFX_FILES.v11GtaWasted.src)} volume={0.74} />
      </Sequence>
      <Sequence from={T.silenceDropFrame} durationInFrames={42}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.86} />
      </Sequence>

      {/* Beat 12: Trampoline Explosion -> Anime Flash + Vine Boom + Rizz Chord + 3x Boing! */}
      <Sequence from={T.trampolineFrame} durationInFrames={48}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.trampolineFrame + 2} durationInFrames={58}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.88} />
      </Sequence>
      <Sequence from={2438} durationInFrames={72}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.74} />
      </Sequence>
      <Sequence from={2454} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.boing.src)} volume={0.68} />
      </Sequence>
      <Sequence from={2508} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.boing.src)} volume={0.68} />
      </Sequence>
      <Sequence from={2562} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.boing.src)} volume={0.68} />
      </Sequence>

      {/* Beat 13: Deadpan Wink Ding */}
      <Sequence from={T.winkFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.85} />
      </Sequence>

      {/* All 4 Signature Channel "ISS! ISS! ISS!" Hits */}
      {T.issHits.map((ih) => (
        <Sequence key={ih.id} from={ih.frame} durationInFrames={ih.duration + 6}>
          <Audio
            src={staticFile(ih.hype ? SFX_FILES.issTripleHype.src : SFX_FILES.issTriple.src)}
            volume={0.94}
          />
        </Sequence>
      ))}

      {/* ===== 3D ROBLOX REMOTION WORLD ===== */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 46, near: 0.03, far: 2500, position: [0, 3.6, 12]}}
      >
        <color attach="background" args={[bgColor]} />
        <StudioEnvironmentIBL
          preset={
            frame >= T.trampolineFrame
              ? 'neonNight'
              : frame >= S.s6BrutalTruth.start && frame < S.s7CourtArrest.start
                ? 'sunsetWarm'
                : 'dayStudio'
          }
        />

        <CinemaCameraRig shots={cameraShots} impactFrames={allImpactFrames} />

        {/* SCENE 1 (0..154): Busy Town Street — Random Absurd Lies Popping Everywhere! */}
        <Sequence layout="none" from={S.s1TownHook.start} durationInFrames={S.s1TownHook.end - S.s1TownHook.start}>
          <BustlingMetroTown mood="day" showTraffic />
          <ModernRobloxCharacter
            {...DAVE_PROPS}
            pose="crowdCheer"
            mood="laugh"
            position={[-3.0, 0, -1.0]}
            rotation={[0, 0.35, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...TOBY_PROPS}
            pose="dramaticPoint"
            mood="happy"
            position={[3.0, 0, -1.2]}
            rotation={[0, -0.35, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHAD_PROPS}
            pose="flexDoubleBicep"
            mood="smug"
            position={[0, 0, -3.2]}
            smoothPhysics
          />
          {/* Giant Rubber Duck & Floating Purple Sofa popping in from citizens' lies! */}
          {frame >= 30 && (
            <GiantRubberDuck3D
              position={[-3.0, 4.9 + Math.sin(frame * 0.14) * 0.25, -1.0]}
              rotation={[0, frame * 0.04, 0]}
              scale={spring({frame: frame - 30, fps, config: {damping: 9, stiffness: 260}}) * 0.85}
            />
          )}
          {frame >= 86 && (
            <FloatingPurpleSofa3D
              position={[3.0, 4.9 + Math.cos(frame * 0.12) * 0.22, -1.2]}
              rotation={[0.12, -frame * 0.03, 0]}
              scale={spring({frame: frame - 86, fps, config: {damping: 10, stiffness: 250}}) * 0.72}
            />
          )}
        </Sequence>

        {/* SCENE 2 (154..264): "Everyone abuses the rules... except me." (0.50s crashZoom pause!) */}
        <Sequence layout="none" from={S.s2ExceptMe.start} durationInFrames={S.s2ExceptMe.end - S.s2ExceptMe.start}>
          <BustlingMetroTown mood="day" showTraffic={false} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= T.exceptMeZoomFrame ? 'fingerGuns' : 'smugFold'}
            mood={frame >= T.exceptMeZoomFrame ? 'smug' : 'chill'}
            mouthOpen={mascotMouth}
            position={[0, 0, 0]}
            smoothPhysics
          />
          {/* Background citizens cheering with absurd props behind Mascot */}
          <ModernRobloxCharacter
            {...DAVE_PROPS}
            pose="crowdCheer"
            mood="laugh"
            position={[-4.2, 0, -4.5]}
            rotation={[0, 0.3, 0]}
            smoothPhysics
          />
          <GiantRubberDuck3D position={[-4.2, 5.2, -4.5]} rotation={[0, frame * 0.05, 0]} scale={0.75} />
          <ModernRobloxCharacter
            {...CHAD_PROPS}
            pose="crowdCheer"
            mood="laugh"
            position={[4.2, 0, -4.5]}
            rotation={[0, -0.3, 0]}
            smoothPhysics
          />
          <FloatingPurpleSofa3D position={[4.2, 5.2, -4.5]} rotation={[0, -frame * 0.04, 0]} scale={0.65} />
        </Sequence>

        {/* SCENE 3 (264..562): Dave Lies "I Have a Crazy Six Pack!" -> 6 Literal Soda Cans! */}
        <Sequence layout="none" from={S.s3DaveSixPack.start} durationInFrames={S.s3DaveSixPack.end - S.s3DaveSixPack.start}>
          <ModernSuburbanTown mood="day" />
          <ModernRobloxCharacter
            {...DAVE_PROPS}
            pose={frame >= T.sixPackSpawnFrame ? 'shocked' : 'flexDoubleBicep'}
            mood={frame >= T.sixPackSpawnFrame ? 'shocked' : 'smug'}
            mouthOpen={daveMouth}
            position={[0, 0, 0]}
            smoothPhysics
          />
          {sixPackPop > 0.01 && <LiteralSixPack3D position={[0, 2.72, 0.54]} scale={sixPackPop} />}
          {/* Mascot watching deadpan off to the side */}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= T.sixPackSpawnFrame ? 'facepalm' : 'idle'}
            mood="chill"
            position={[-3.8, 0, -1.8]}
            rotation={[0, 0.55, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 4 (562..901): Toby Brags "10/10 Supermodel GF" -> Flat Cardboard Cutout Tips Over! */}
        <Sequence layout="none" from={S.s4TobyCardboard.start} durationInFrames={S.s4TobyCardboard.end - S.s4TobyCardboard.start}>
          <ModernSuburbanTown mood="day" />
          <SidewalkParkBench position={[-0.6, 0, -2.5]} />
          <ModernRobloxCharacter
            {...TOBY_PROPS}
            pose={frame >= T.cardboardTipFrame ? 'facepalm' : frame >= T.cardboardSpawnFrame ? 'shocked' : 'fingerGuns'}
            mood={frame >= T.cardboardTipFrame ? 'sad' : frame >= T.cardboardSpawnFrame ? 'shocked' : 'smug'}
            mouthOpen={tobyMouth}
            position={[-1.0, 0, -1.4]}
            rotation={[0, 0.18, 0]}
            smoothPhysics
          />
          {cardboardPop > 0.01 && (
            <CardboardGirlfriend3D
              position={[1.95, 0, -1.25]}
              rotation={[0, -0.18, 0]}
              tipAngle={cardboardTip}
              scale={cardboardPop}
            />
          )}
        </Sequence>

        {/* SCENE 5 (901..1184): Chad Screams "I'm a Billionaire!" -> Giant Rogue ATM Chases Him + ISS #1! */}
        <Sequence layout="none" from={S.s5ChadAtmChase.start} durationInFrames={S.s5ChadAtmChase.end - S.s5ChadAtmChase.start}>
          <BustlingMetroTown mood="day" showTraffic={false} />
          {frame < 1142 ? (
            <>
              <ModernRobloxCharacter
                {...CHAD_PROPS}
                pose="run"
                mood="shocked"
                position={[chadRunX, 0, 0]}
                rotation={[0, Math.PI / 2, 0]}
                smoothPhysics
              />
              <GiantRogueATM3D
                position={[atmRunX, 0, 0]}
                rotation={[0, Math.PI / 2, 0]}
                frame={frame}
                scale={0.96}
              />
            </>
          ) : (
            /* Punch-cut to calm Mascot for ISS! ISS! ISS! #1 */
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              pose="smugFold"
              mood="smug"
              position={[0, 0, 1.5]}
              smoothPhysics
            />
          )}
        </Sequence>

        {/* SCENE 6 (1184..1342): Mascot Brutal Truth Walk at Sunset + Giant Flying Bagel! */}
        <Sequence layout="none" from={S.s6BrutalTruth.start} durationInFrames={S.s6BrutalTruth.end - S.s6BrutalTruth.start}>
          <ModernSuburbanTown mood="sunset" />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="walk"
            mood="chill"
            mouthOpen={mascotMouth}
            position={[0, 0, mascotTruthZ]}
            autoGaitDistance={Math.abs(mascotTruthZ - 2.4)}
            smoothPhysics
          />
          {/* Simple white coffee cup in right hand area */}
          <mesh position={[0.92, 2.35, mascotTruthZ + 0.55]} castShadow>
            <cylinderGeometry args={[0.16, 0.12, 0.42, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
          {/* Absurd giant flying bagel zooming past behind him */}
          <FlyingGiantBagel3D
            position={[bagelX, 4.6 + Math.sin(frame * 0.2) * 0.4, -5.5]}
            rotation={[frame * 0.08, frame * 0.12, 0]}
            scale={1.15}
          />
        </Sequence>

        {/* SCENE 7 (1342..1541): Mayor Barnaby Sues Mascot — Courtroom CCTV Overview */}
        <Sequence layout="none" from={S.s7CourtArrest.start} durationInFrames={S.s7CourtArrest.end - S.s7CourtArrest.start}>
          <TownCourtroom3D gavelLift={gavelLift} />
          <ModernRobloxCharacter
            {...JUDGE_PROPS}
            pose="talk"
            mood="angry"
            position={[0, 0.8, -5.8]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...MAYOR_PROPS}
            pose="dramaticPoint"
            mood="angry"
            position={[-3.4, 0, -1.8]}
            rotation={[0, 0.72, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="smugFold"
            mood="chill"
            position={[3.0, 0, -1.6]}
            rotation={[0, -0.65, 0]}
            smoothPhysics
          />
          {/* Spectators seated cleanly in back rows */}
          <ModernRobloxCharacter {...DAVE_PROPS} pose="sit" mood="shocked" position={[-6.2, 0.35, 8.9]} rotation={[0, Math.PI, 0]} smoothPhysics />
          <ModernRobloxCharacter {...TOBY_PROPS} pose="sit" mood="shocked" position={[6.2, 0.35, 8.9]} rotation={[0, Math.PI, 0]} smoothPhysics />
        </Sequence>

        {/* SCENE 8 (1541..1674): Mayor Lies "He Stole My Giant Pink Monster Truck!" */}
        <Sequence layout="none" from={S.s8MayorTruckLie.start} durationInFrames={S.s8MayorTruckLie.end - S.s8MayorTruckLie.start}>
          <TownCourtroom3D />
          <ModernRobloxCharacter
            {...JUDGE_PROPS}
            pose="shocked"
            mood="shocked"
            position={[0, 0.8, -5.8]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...MAYOR_PROPS}
            pose="dramaticPoint"
            mood="angry"
            mouthOpen={mayorMouth}
            position={[-3.4, 0, -1.8]}
            rotation={[0, 0.45, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="idle"
            mood="chill"
            position={[3.2, 0, -1.6]}
            rotation={[0, -0.55, 0]}
            smoothPhysics
          />
          {/* Growing dark truck shadow descending above skylight! */}
          {frame >= 1622 && (
            <PinkMonsterTruck3D
              position={[0, interpolate(frame, [1622, 1674], [24, 16]), -0.4]}
              rotation={[0.08, 0.35, 0.06]}
              scale={0.95}
            />
          )}
        </Sequence>

        {/* SCENE 9 (1674..1908): Giant Pink Monster Truck Crashes Through Roof + ISS #2! */}
        <Sequence layout="none" from={S.s9TruckCrash.start} durationInFrames={S.s9TruckCrash.end - S.s9TruckCrash.start}>
          <TownCourtroom3D roofBroken={frame >= T.truckCrashFrame + 3} />
          <PinkMonsterTruck3D
            position={[0, truckY + truckBounceY, -0.5]}
            rotation={[0, 0.34, 0]}
            scale={0.94}
          />
          <ModernRobloxCharacter
            {...MAYOR_PROPS}
            pose={frame >= 1866 ? 'facepalm' : 'shocked'}
            mood="shocked"
            position={[-3.8, 0, 0.8]}
            rotation={[0, 0.45, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="smugFold"
            mood="smug"
            position={[3.8, 0, 0.6]}
            rotation={[0, -0.45, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...JUDGE_PROPS}
            pose="shocked"
            mood="shocked"
            position={[0, 0.8, -5.8]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 10 (1908..2027): Judge Screams "GUILTY! BANNED FOREVER!" -> Sunglasses Close-Up */}
        <Sequence layout="none" from={S.s10JudgeVerdict.start} durationInFrames={S.s10JudgeVerdict.end - S.s10JudgeVerdict.start}>
          <TownCourtroom3D roofBroken gavelLift={gavelLift} />
          <ModernRobloxCharacter
            {...JUDGE_PROPS}
            pose="dramaticPoint"
            mood="angry"
            mouthOpen={judgeMouth}
            position={[0, 0.8, -5.8]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="idle"
            mood="smug"
            position={[2.8, 0, -1.4]}
            rotation={[0, -0.25, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 11 (2027..2390): Record Scratch -> DEAD SILENCE -> Mascot's First-Ever Lie! */}
        <Sequence layout="none" from={S.s11SilentFirstLie.start} durationInFrames={S.s11SilentFirstLie.end - S.s11SilentFirstLie.start}>
          <TownCourtroom3D roofBroken />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= T.silenceDropFrame ? 'fingerGuns' : 'smugFold'}
            mood="smug"
            mouthOpen={mascotMouth}
            position={[0, 0, 0.2]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...JUDGE_PROPS}
            pose="idle"
            mood="angry"
            position={[0, 0.8, -5.8]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...MAYOR_PROPS}
            pose="idle"
            mood="smug"
            position={[-4.0, 0, -2.0]}
            rotation={[0, 0.55, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 12 (2390..2612): Neon Trampoline Floor + Golden Crown + Free Pizza Finale! */}
        <Sequence layout="none" from={S.s12TrampolineFinale.start} durationInFrames={S.s12TrampolineFinale.end - S.s12TrampolineFinale.start}>
          <TownCourtroom3D roofBroken trampolineMode />
          <WeatherSystem3D mode="confettiStorm" count={55} bounds={[14, 12, 12]} origin={[0, 0, -1]} />

          {/* Crowned Mascot calmly holding free pizza front-center! */}
          <group position={[0, 0.16, 0.8]}>
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              pose="fingerGuns"
              mood="laugh"
              mouthOpen={mascotMouth}
              scale={1.06}
              smoothPhysics
            />
            <FloatingGoldenCrown3D position={[0, 5.45, 0]} scale={1.05} />
            <PizzaSlice3D position={[1.25, 3.22, 1.62]} rotation={[0.55, -0.35, 0.12]} scale={1.05} />
          </group>

          {/* Everyone else bouncing uncontrollably on the neon trampoline! */}
          <ModernRobloxCharacter
            {...MAYOR_PROPS}
            pose="shocked"
            mood="shocked"
            position={[-3.4, 0.16 + bounceMayor, -1.2]}
            rotation={[0, 0.35, bounceMayor * 0.12]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...JUDGE_PROPS}
            pose="shocked"
            mood="shocked"
            position={[3.4, 0.16 + bounceJudge, -1.2]}
            rotation={[0, -0.35, -bounceJudge * 0.12]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHAD_PROPS}
            pose="shocked"
            mood="shocked"
            position={[-4.5, 0.16 + bounceChad, -3.6]}
            rotation={[0, 0.2, -bounceChad * 0.15]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...DAVE_PROPS}
            pose="shocked"
            mood="shocked"
            position={[4.5, 0.16 + bounceDave, -3.6]}
            rotation={[0, -0.2, bounceDave * 0.15]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 13 (2612..2790): Deadpan Loop-Ready Wink + Final ISS! ISS! ISS! */}
        <Sequence layout="none" from={S.s13WinkLoopEnd.start} durationInFrames={S.s13WinkLoopEnd.end - S.s13WinkLoopEnd.start}>
          <TownCourtroom3D roofBroken trampolineMode />
          <WeatherSystem3D mode="confettiStorm" count={42} bounds={[12, 10, 10]} origin={[0, 0, -1]} />
          <group position={[0, 0.16, 0.8]}>
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              pose={frame >= T.winkFrame ? 'fingerGuns' : 'smugFold'}
              mood="smug"
              winkRightEye={frame >= T.winkFrame}
              mouthOpen={mascotMouth}
              scale={1.08}
              smoothPhysics
            />
            <FloatingGoldenCrown3D position={[0, 5.45, 0]} scale={1.06} />
            <PizzaSlice3D position={[1.25, 3.18, 1.62]} rotation={[0.5, -0.25, 0.12]} scale={1.05} />
          </group>
          {/* Mayor still bouncing helplessly in the back! */}
          <ModernRobloxCharacter
            {...MAYOR_PROPS}
            pose="shocked"
            mood="shocked"
            position={[-3.2, 0.16 + bounceMayor, -3.0]}
            rotation={[0, 0.3, bounceMayor * 0.12]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...JUDGE_PROPS}
            pose="shocked"
            mood="shocked"
            position={[3.2, 0.16 + bounceJudge, -3.0]}
            rotation={[0, -0.3, -bounceJudge * 0.12]}
            smoothPhysics
          />
        </Sequence>
      </ThreeCanvas>

      {/* ===== 2D VIRAL OVERLAYS (CLEAN & READABLE) ===== */}
      <TopViralBadge
        text="RULE: EVERY LIE BECOMES REAL 🤥⚡"
        startFrame={0}
        durationFrames={150}
        borderColor="#facc15"
      />
      <ComicSfxTag
        text="*6-PACK SODA!*"
        startFrame={T.sixPackSpawnFrame}
        durationFrames={44}
        topPct={21}
        color="#f87171"
      />
      <ComicSfxTag
        text="*ERROR 404 GF*"
        startFrame={T.cardboardSpawnFrame}
        durationFrames={44}
        topPct={20}
        color="#38bdf8"
      />
      <TopViralBadge
        text="ROGUE ATM CHASE 💸🏃‍♂️"
        startFrame={920}
        durationFrames={215}
        borderColor="#22c55e"
        textColor="#86efac"
      />
      <CctvTimestampOverlay
        cameraName="CAM-01 // TRUTH COURT"
        startFrame={S.s7CourtArrest.start}
        endFrame={S.s7CourtArrest.end}
      />
      <ComicSfxTag
        text="*METAL PIPE CRASH!*"
        startFrame={T.truckCrashFrame + 9}
        durationFrames={44}
        topPct={20}
        color="#f472b6"
      />
      <TopViralBadge
        text="NEW MAYOR: FREE PIZZA 👑🍕"
        startFrame={T.trampolineFrame + 28}
        durationFrames={210}
        borderColor="#22d3ee"
        textColor="#fde047"
      />

      {/* Signature Channel "ISS! ISS! ISS!" Slams */}
      {T.issHits.map((ih) => (
        <IssPopup key={`pop_${ih.id}`} startFrame={ih.frame} durationFrames={ih.duration} />
      ))}

      <SigmaEditFlash
        beatFrames={[
          T.exceptMeZoomFrame,
          T.sixPackSpawnFrame,
          T.truckCrashFrame + 11,
          T.trampolineFrame,
          T.winkFrame,
        ]}
      />
      <ChromaticImpactOverlay impactFrames={allImpactFrames} />

      {/* Exact Same Viral 1-2 Word Boxless Captions (English locale!) */}
      <ViralCaptions lines={LIES_REAL_LINES} maxWordsPerChunk={2} bottom="27%" locale="en-US" />

      {/* Crisp Fade to Pure Black */}
      {fadeToBlack > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#000000',
            opacity: fadeToBlack,
            pointerEvents: 'none',
            zIndex: 80,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
