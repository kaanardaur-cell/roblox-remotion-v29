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
  HUSS_VS_ISS_V2_DURATION,
  HUSS_VS_ISS_V2_LINES,
  HUSS_VS_ISS_V2_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/huss_vs_iss_v2/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter, type ModernRobloxCharacterProps} from '../components/ModernRobloxCharacter';
import {BustlingMetroTown} from '../locations/BustlingMetroTown';
import {SoundArena3D} from '../locations/SoundArena3D';
import {
  ArenaTeaPedestal3D,
  GiantHussSpeakerTower3D,
  GoldenMegaphone3D,
  InflatableDuckPool3D,
  MegaphoneShatterBurst3D,
  SonicBeamClash3D,
  SonicShockwaveRing3D,
  WaterSplashBurst3D,
} from '../components/HussIssV2Props3D';
import {HandTurkishTeaGlass3D} from '../components/CountryProps3D';
import {FloatingGoldenCrown3D, PizzaSlice3D} from '../components/LiesProps3D';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {CctvTimestampOverlay, SigmaEditFlash} from '../vfx/MemeEngineV11';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions} from '../vfx/ViralCaptionEngine';
import {LightningBolt3D, WeatherSystem3D} from '../vfx/WorldVFX3D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const IN_THIS_TOWN_HUSS_VS_ISS_V2_DURATION = HUSS_VS_ISS_V2_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = HUSS_VS_ISS_V2_TIMELINE;
const S = HUSS_VS_ISS_V2_TIMELINE.scenes;

const BLUE_HUSS_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'streetHoodie',
  headwear: 'starBeanie',
  primaryColor: '#2563eb',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  skinColor: '#F2CCA8',
};

const DAVE_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'casualTee',
  headwear: 'shortQuiff',
  primaryColor: '#10b981',
  secondaryColor: '#1e293b',
  accentColor: '#facc15',
  skinColor: '#F2CCA8',
};

const TOBY_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'messyNoGlasses',
  primaryColor: '#f97316',
  secondaryColor: '#1f2937',
  accentColor: '#fef08a',
  skinColor: '#E8BC96',
};

const GRANDMA_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'grandmaBun',
  primaryColor: '#a855f7',
  secondaryColor: '#334155',
  accentColor: '#fbcfe8',
  skinColor: '#F2CCA8',
};

function getMouthOpen(frame: number, speakerFilter?: 'narrator' | 'blueHuss' | 'mascot'): number {
  for (const line of HUSS_VS_ISS_V2_LINES) {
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
  for (const line of HUSS_VS_ISS_V2_LINES) {
    if (frame >= line.startFrame - 3 && frame <= line.endFrame + 3) return true;
  }
  return false;
}

/** Clean Top-Safe Round / Score Pill */
const TopRoundBadge: React.FC<{
  text: string;
  startFrame: number;
  endFrame: number;
  borderColor: string;
  textColor?: string;
}> = ({text, startFrame, endFrame, borderColor, textColor = '#f8fafc'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const local = frame - startFrame;
  const dur = endFrame - startFrame;
  const pop = spring({frame: local, fps, config: {damping: 11, stiffness: 280}});
  const fade = interpolate(local, [Math.max(1, dur - 8), dur], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 100,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 70,
        opacity: fade,
        transform: `scale(${0.68 + pop * 0.32})`,
      }}
    >
      <div
        style={{
          background: 'rgba(9, 13, 24, 0.9)',
          border: `3.5px solid ${borderColor}`,
          color: textColor,
          padding: '12px 30px',
          borderRadius: 999,
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontWeight: 900,
          fontSize: 30,
          letterSpacing: 1.1,
          boxShadow: `0 10px 28px rgba(0,0,0,0.52), 0 0 18px ${borderColor}55`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Angled Comic Sound Clash Slam ("HUSS! HUSS! HUSS!" Blue vs "ISS! ISS! ISS!" Gold) */
const SonicSlamPopup: React.FC<{
  label: string;
  variant: 'huss' | 'iss' | 'squeak';
  startFrame: number;
  durationFrames: number;
}> = ({label, variant, startFrame, durationFrames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const pop = spring({frame: local, fps, config: {damping: 9, stiffness: 300, mass: 0.55}});
  const fade = interpolate(local, [durationFrames - 6, durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const color = variant === 'huss' ? '#60a5fa' : variant === 'squeak' ? '#f472b6' : '#fde047';
  const glow =
    variant === 'huss'
      ? 'rgba(59,130,246,0.65)'
      : variant === 'squeak'
        ? 'rgba(244,114,182,0.6)'
        : 'rgba(250,204,21,0.65)';

  return (
    <div
      style={{
        position: 'absolute',
        top: '20%',
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 74,
        opacity: fade,
        transform: `scale(${0.45 + pop * 0.7}) rotate(${variant === 'huss' ? 5 : -6}deg)`,
      }}
    >
      <div
        style={{
          fontFamily: '"Arial Black", "Montserrat", sans-serif',
          fontWeight: 900,
          fontSize: variant === 'squeak' ? 66 : label.length > 12 ? 68 : label.length > 7 ? 78 : 98,
          color,
          letterSpacing: 3,
          WebkitTextStroke: '5px #09090b',
          textShadow: `0 10px 28px rgba(0,0,0,0.7), 0 0 24px ${glow}`,
        }}
      >
        {label}
      </div>
    </div>
  );
};

/** Simple Wooden Street Bench (gets blasted flying in Round 1!) */
const StreetCafeBench3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
}> = ({position = [0, 0, 0], rotation = [0, 0, 0]}) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, 1.0, 0]} castShadow>
      <boxGeometry args={[2.8, 0.16, 1.0]} />
      <meshStandardMaterial color="#92400e" roughness={0.75} />
    </mesh>
    <mesh position={[-1.1, 0.5, 0]}>
      <boxGeometry args={[0.16, 1.0, 0.85]} />
      <meshStandardMaterial color="#1f2937" />
    </mesh>
    <mesh position={[1.1, 0.5, 0]}>
      <boxGeometry args={[0.16, 1.0, 0.85]} />
      <meshStandardMaterial color="#1f2937" />
    </mesh>
  </group>
);

export const InThisTownHussVsIssV2: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  // Dynamic deterministic choreography values
  // Beat 2: Panicking Dave & Toby sprinting across background behind calm sitting Mascot
  const panicRunX = interpolate(frame, [S.s2ExceptMe.start, S.s2ExceptMe.end], [-7.0, 8.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Beat 3: Round 1 Megaphone blast sends Toby's bench & Dave flying right!
  const r1BlastProg = interpolate(frame, [T.round1HussFrame, 690], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const flyingBenchX = interpolate(r1BlastProg, [0, 1], [2.4, 14.5]);
  const flyingBenchY = Math.sin(r1BlastProg * Math.PI) * 3.8;

  // Beat 8: Anime Beam Clash pushback (`clashX: 0 -> -3.6`) & Blue HUSS Guy launch!
  const clashPushX = interpolate(frame, [T.tripleIssBurstFrame, T.megaphoneShatterFrame], [0.4, -3.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const hussLaunchProg = interpolate(frame, [T.megaphoneShatterFrame, S.s8AnimeBeamClash.end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Beat 9: Blue HUSS Guy falling into yellow rubber-duck kiddie pool & bouncing!
  const poolDropY = interpolate(frame, [S.s9DuckPoolCrash.start, S.s9DuckPoolCrash.start + 18], [13.5, 0.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const poolBounce =
    frame >= S.s9DuckPoolCrash.start + 18
      ? Math.abs(Math.sin((frame - (S.s9DuckPoolCrash.start + 18)) * 0.35)) *
        Math.exp(-(frame - (S.s9DuckPoolCrash.start + 18)) * 0.06) *
        1.4
      : 0;

  // Beat 10: Humbled Blue HUSS Guy walking over to Mascot with V12 bent knees (clean bow spacing at -2.35!)
  const walkOverProg = interpolate(frame, [S.s10HumbledRematch.start, S.s10HumbledRematch.start + 82], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const humbledHussX = interpolate(walkOverProg, [0, 1], [-5.2, -2.35]);

  // Live Scoreboard State for SoundArena3D
  const hussScore = frame >= T.score999Frame ? 0 : frame >= T.score99Frame ? 99 : 0;
  const issScore = frame >= T.score999Frame ? 999 : 0;

  // 20 DISTINCT VIRAL CAMERA ANGLES — ZERO CONSECUTIVE PRESET REPEATS!
  const cameraShots = useMemo<CinemaShotCue[]>(
    () => [
      // Beat 1 (0..211): Sweeping craneReveal onto Blue HUSS Guy flexing Golden Megaphone
      {
        startFrame: S.s1Hook.start,
        endFrame: S.s1Hook.end,
        preset: 'craneReveal',
        target: [0, 2.8, 0],
        distanceScale: 1.08,
        yawOffset: 0.16,
      },
      // Beat 2 (211..323): "except me." 0.50s freeze zoom on Mascot sipping bone-locked tea while town panics behind!
      {
        startFrame: S.s2ExceptMe.start,
        endFrame: S.s2ExceptMe.end,
        preset: 'modernFraming',
        target: [0, 2.5, 0.4],
        distanceScale: 1.05,
        yawOffset: 0.08,
      },
      // Beat 3A (323..493): Blue HUSS Guy bragging with Golden Megaphone (lowAngleHero)
      {
        startFrame: S.s3Round1Megaphone.start,
        endFrame: T.round1HussFrame,
        preset: 'lowAngleHero',
        target: [-1.4, 2.9, 0],
        distanceScale: 0.98,
        yawOffset: -0.22,
      },
      // Beat 3B (493..729): Megaphone blast sends bench & Dave flying! (wide handheldChaos keeping BOTH inside 9:16!)
      {
        startFrame: T.round1HussFrame,
        endFrame: S.s3Round1Megaphone.end,
        preset: 'handheldChaos',
        target: [0.5, 2.7, 0.2],
        distanceScale: 1.38,
        yawOffset: 0.08,
        frameTargets: [
          {pos: [-1.8, 2.7, 0], width: 2.6, height: 5.2},
          {pos: [2.8, 2.7, 0.4], width: 2.6, height: 5.2},
        ],
      },
      // Beat 4A (729..815): Mascot calmly whispers ONE ISS! (snapZoomTriple)
      {
        startFrame: S.s4Round1IssCounter.start,
        endFrame: 815,
        preset: 'snapZoomTriple',
        target: [0, 2.8, 0],
        distanceScale: 0.96,
        yawOffset: -0.1,
      },
      // Beat 4B (815..958): Mascot eating bone-locked free pizza! (dollyZoom)
      {
        startFrame: 815,
        endFrame: S.s4Round1IssCounter.end,
        preset: 'dollyZoom',
        target: [0, 2.85, 0],
        distanceScale: 0.98,
        yawOffset: 0.16,
      },
      // Beat 5A (958..1075): SoundArena3D Reveal (securityCctv)
      {
        startFrame: S.s5ArenaReveal.start,
        endFrame: 1075,
        preset: 'securityCctv',
        target: [0, 3.2, -1.5],
        distanceScale: 1.22,
        yawOffset: 0.14,
      },
      // Beat 5B (1075..1185): Blue HUSS Guy atop Giant Speaker Tower (wormEyeSkyline)
      {
        startFrame: 1075,
        endFrame: S.s5ArenaReveal.end,
        preset: 'wormEyeSkyline',
        target: [-2.8, 5.4, -0.5],
        distanceScale: 1.14,
        yawOffset: -0.18,
      },
      // Beat 6A (1185..1455): Super HUSS 2.0 Overdrive shaking stadium! (dutchAngleTension)
      {
        startFrame: S.s6SuperHussOverdrive.start,
        endFrame: 1455,
        preset: 'dutchAngleTension',
        target: [0, 4.4, -2.0],
        distanceScale: 1.32,
        yawOffset: 0.12,
        frameTargets: [
          {pos: [-3.2, 5.2, -0.5], width: 3.4, height: 6.2},
          {pos: [3.2, 2.8, 0.2], width: 2.4, height: 5.0},
        ],
      },
      // Beat 6B (1455..1595): Cocky Blue HUSS vs Deadpan Mascot (dialoguePingPong)
      {
        startFrame: 1455,
        endFrame: S.s6SuperHussOverdrive.end,
        preset: 'dialoguePingPong',
        target: [-1.0, 4.0, -0.4],
        distanceScale: 1.18,
        yawOffset: -0.16,
        frameTargets: [
          {pos: [-3.2, 5.0, -0.5], width: 3.0, height: 5.6},
          {pos: [3.2, 2.8, 0.2], width: 2.4, height: 5.0},
        ],
      },
      // Beat 7A (1595..1715): SILENCE DROP #2 — Clean DollyZoom on Mascot's Full Sunglasses & Tea Pedestal (ZERO hair clip!)
      {
        startFrame: S.s7SilenceLockIn.start,
        endFrame: 1715,
        preset: 'dollyZoom',
        target: [0.35, 3.05, 0.1],
        distanceScale: 0.98,
        yawOffset: 0.08,
      },
      // Beat 7B (1715..1862): Heroic Front-Facing LowAngleHero as Mascot charges Forbidden Triple ISS!
      {
        startFrame: 1715,
        endFrame: S.s7SilenceLockIn.end,
        preset: 'lowAngleHero',
        target: [0.2, 2.85, 0],
        distanceScale: 1.06,
        yawOffset: -0.16,
      },
      // Beat 8A (1862..2075): EPIC ANIME BEAM CLASH — Blue HUSS vs Gold-Cyan ISS! (trackingSideScroll)
      {
        startFrame: S.s8AnimeBeamClash.start,
        endFrame: 2075,
        preset: 'trackingSideScroll',
        target: [0, 3.4, -0.8],
        distanceScale: 1.38,
        yawOffset: 0.04,
        frameTargets: [
          {pos: [-4.2, 2.8, 0.4], width: 2.6, height: 5.2},
          {pos: [4.2, 2.8, 0.4], width: 2.6, height: 5.2},
        ],
      },
      // Beat 8B (2075..2149): Megaphone Shatters & Blue HUSS Guy Blasts Away! (whipPanCut)
      {
        startFrame: 2075,
        endFrame: S.s8AnimeBeamClash.end,
        preset: 'whipPanCut',
        target: [-2.6, 3.4, 0],
        distanceScale: 1.24,
        yawOffset: -0.18,
      },
      // Beat 9 (2149..2349): Front-3/4 CraneReveal on Yellow Duck Kiddie Pool Splash + Crowned Mascot + 999 LED Scoreboard!
      {
        startFrame: S.s9DuckPoolCrash.start,
        endFrame: S.s9DuckPoolCrash.end,
        preset: 'craneReveal',
        target: [1.3, 2.6, 0],
        distanceScale: 1.24,
        yawOffset: 0.14,
        frameTargets: [
          {pos: [0, 2.1, 0], width: 4.8, height: 4.8},
          {pos: [4.2, 2.9, 0.4], width: 2.6, height: 5.6},
        ],
      },
      // Beat 10 (2349..2632): Humbled Blue HUSS Guy Walks Over & Bows (modernFraming)
      {
        startFrame: S.s10HumbledRematch.start,
        endFrame: S.s10HumbledRematch.end,
        preset: 'modernFraming',
        target: [0, 2.75, 0],
        distanceScale: 1.18,
        yawOffset: -0.1,
        frameTargets: [
          {pos: [humbledHussX, 2.6, 0], width: 2.4, height: 5.0},
          {pos: [1.8, 2.8, 0], width: 2.4, height: 5.2},
        ],
      },
      // Beat 11A (2632..2828): Blue HUSS Guy Tries ISS -> Pathetic Rubber Duck Squeak! (fisheyeCloseUp)
      {
        startFrame: S.s11SqueakWinkFinale.start,
        endFrame: T.winkFrame - 4,
        preset: 'fisheyeCloseUp',
        target: [-1.4, 2.9, 0.2],
        distanceScale: 1.0,
        yawOffset: 0.1,
      },
      // Beat 11B (2828..2925): Crowned Mascot Deadpan Wink + Humbled Blue HUSS + Full 999 Scoreboard!
      {
        startFrame: T.winkFrame - 4,
        endFrame: S.s11SqueakWinkFinale.end,
        preset: 'modernFraming',
        target: [0.1, 3.0, 0.2],
        distanceScale: 1.18,
        yawOffset: -0.04,
        frameTargets: [
          {pos: [-1.5, 2.8, 0.2], width: 2.4, height: 5.2},
          {pos: [1.6, 3.0, 0.2], width: 2.6, height: 5.8},
        ],
      },
    ],
    [humbledHussX],
  );

  // Smooth BGM Sidechain Ducking + 3 Deliberate Hard Silence Drops!
  const bgmVolume = (f: number) => {
    // Silence Drop #2: Pre-Beam Clash Lock-In (100% DEAD SILENCE!)
    if (f >= T.recordScratch1Frame && f < T.tripleIssBurstFrame) return 0;
    // Silence Drop #3: Blue HUSS Guy's pathetic squeak attempt (100% DEAD SILENCE!)
    if (f >= T.recordScratch2Frame && f < T.winkFrame) return 0;
    // Silence Drop #1: "except me." 0.50s freeze zoom
    if (f >= T.exceptMeZoomFrame && f < T.exceptMeZoomFrame + 30) return 0.025;
    // Duck cleanly under major HUSS / ISS sonic blasts
    if (
      (f >= 148 && f <= 198) ||
      (f >= T.round1HussFrame && f <= T.round1HussFrame + 48) ||
      (f >= T.round1IssFrame && f <= T.round1IssFrame + 32) ||
      (f >= T.round2HussFrame && f <= T.round2HussFrame + 66) ||
      (f >= T.tripleIssBurstFrame && f <= T.tripleIssBurstFrame + 44) ||
      (f >= T.finalIssFrame && f <= T.finalIssFrame + 40)
    ) {
      return 0.04;
    }
    if (f >= T.fadeOutStartFrame) {
      return interpolate(f, [T.fadeOutStartFrame, T.durationFrames], [0.16, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    }
    return isSpeaking(f) ? 0.13 : 0.24;
  };

  // Lip-sync RMS
  const hussMouth = getMouthOpen(frame, 'blueHuss');
  const mascotMouth = Math.max(getMouthOpen(frame, 'mascot'), getMouthOpen(frame, 'narrator') * 0.4);

  const fadeToBlack = interpolate(frame, [T.fadeOutStartFrame, T.durationFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isArena = frame >= S.s5ArenaReveal.start;

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      {/* ===== AUDIO MIX: BGM + ZERO-DRIFT VO + OFFICIAL HUSS vs ISS WEAPONS + MEME SFX ===== */}
      <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVolume} loop />

      {/* All 16 ffprobe-synced voiceover lines */}
      {HUSS_VS_ISS_V2_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={Math.max(10, line.endFrame - line.startFrame + 6)}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Beat 1: Opening Blue HUSS Megaphone tease */}
      <Sequence from={150} durationInFrames={50}>
        <Audio src={staticFile(SFX_FILES.huss.src)} volume={0.84} />
      </Sequence>
      <Sequence from={152} durationInFrames={52}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.78} />
      </Sequence>

      {/* Beat 2: Exact "except me." 0.50s freeze -> VINE BOOM */}
      <Sequence from={T.exceptMeZoomFrame} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.92} />
      </Sequence>

      {/* Beat 3: Round 1 Megaphone HUSS Blast + Flying Bench & Coffee */}
      <Sequence from={T.round1HussFrame} durationInFrames={52}>
        <Audio src={staticFile(SFX_FILES.huss.src)} volume={0.92} />
      </Sequence>
      <Sequence from={T.round1HussFrame + 4} durationInFrames={48}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.74} />
      </Sequence>
      <Sequence from={T.round1HussFrame + 18} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.8} />
      </Sequence>

      {/* Beat 4: Mascot Calm Whisper ISS! + Free Pizza Delivery */}
      <Sequence from={T.round1IssFrame} durationInFrames={46}>
        <Audio src={staticFile(SFX_FILES.issSingle.src)} volume={0.94} />
      </Sequence>
      <Sequence from={T.round1IssFrame + 4} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.76} />
      </Sequence>
      <Sequence from={820} durationInFrames={70}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.72} />
      </Sequence>

      {/* Beat 5: Arena Reveal Riser & Crowd Gasp */}
      <Sequence from={1080} durationInFrames={65}>
        <Audio src={staticFile(SFX_FILES.v11DramaticRiser.src)} volume={0.72} />
      </Sequence>
      <Sequence from={1140} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.62} />
      </Sequence>

      {/* Beat 6: Super HUSS 2.0 Double Overdrive Blast */}
      <Sequence from={T.round2HussFrame} durationInFrames={50}>
        <Audio src={staticFile(SFX_FILES.huss.src)} volume={0.9} />
      </Sequence>
      <Sequence from={T.round2HussFrame + 36} durationInFrames={50}>
        <Audio src={staticFile(SFX_FILES.huss.src)} volume={0.92} />
      </Sequence>
      <Sequence from={T.round2HussFrame + 10} durationInFrames={60}>
        <Audio src={staticFile(SFX_FILES.v11MetalPipe.src)} volume={0.68} />
      </Sequence>
      <Sequence from={T.score99Frame} durationInFrames={48}>
        <Audio src={staticFile(SFX_FILES.v11EmergencyKlaxon.src)} volume={0.62} />
      </Sequence>

      {/* Beat 7: SILENCE DROP #2 Record Scratch */}
      <Sequence from={T.recordScratch1Frame} durationInFrames={42}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.88} />
      </Sequence>

      {/* Beat 8: EPIC BEAM CLASH — HUSS vs. FORBIDDEN TRIPLE ISS! */}
      <Sequence from={T.beamClashStartFrame} durationInFrames={50}>
        <Audio src={staticFile(SFX_FILES.huss.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.tripleIssBurstFrame} durationInFrames={48}>
        <Audio src={staticFile(SFX_FILES.issTripleHype.src)} volume={0.96} />
      </Sequence>
      <Sequence from={T.tripleIssBurstFrame} durationInFrames={44}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.84} />
      </Sequence>
      <Sequence from={T.tripleIssBurstFrame + 2} durationInFrames={58}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.92} />
      </Sequence>
      <Sequence from={T.megaphoneShatterFrame} durationInFrames={68}>
        <Audio src={staticFile(SFX_FILES.v11MetalPipe.src)} volume={0.86} />
      </Sequence>
      <Sequence from={T.megaphoneShatterFrame + 6} durationInFrames={68}>
        <Audio src={staticFile(SFX_FILES.v11GtaWasted.src)} volume={0.78} />
      </Sequence>

      {/* Beat 9: Rubber-Duck Kiddie Pool Crash Landing */}
      <Sequence from={2168} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.boing.src)} volume={0.82} />
      </Sequence>
      <Sequence from={2210} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.boing.src)} volume={0.76} />
      </Sequence>
      <Sequence from={2235} durationInFrames={65}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.8} />
      </Sequence>
      <Sequence from={2250} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.62} />
      </Sequence>

      {/* Beat 10: Humbled Lesson Rizz Chord */}
      <Sequence from={2485} durationInFrames={70}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.72} />
      </Sequence>

      {/* Beat 11: SILENCE DROP #3 -> Pathetic Squeak -> Wink Ding -> Final ISS! ISS! ISS! */}
      <Sequence from={T.recordScratch2Frame} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.86} />
      </Sequence>
      <Sequence from={T.squeakFrame} durationInFrames={32}>
        <Audio src={staticFile(SFX_FILES.squeak.src)} volume={0.94} />
      </Sequence>
      <Sequence from={T.winkFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.88} />
      </Sequence>
      <Sequence from={T.finalIssFrame} durationInFrames={44}>
        <Audio src={staticFile(SFX_FILES.issTripleHype.src)} volume={0.96} />
      </Sequence>

      {/* ===== 3D ENGINE V12 WORLD ===== */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 46, near: 0.03, far: 2500, position: [0, 3.6, 12]}}
      >
        <color attach="background" args={[isArena ? '#090d1a' : '#38bdf8']} />
        <StudioEnvironmentIBL preset={isArena ? 'neonNight' : 'dayStudio'} />
        <CinemaCameraRig shots={cameraShots} impactFrames={[...T.flashFrames]} />

        {/* SCENE 1 (0..211): HOOK — Blue HUSS Guy Returns with Bone-Locked Golden Megaphone! */}
        <Sequence layout="none" from={S.s1Hook.start} durationInFrames={S.s1Hook.end - S.s1Hook.start}>
          <BustlingMetroTown mood="day" showTraffic />
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            pose="megaphone"
            mood="smug"
            position={[0, 0, 0]}
            rightHandGrip="pointForward"
            boneProps={{rightHand: <GoldenMegaphone3D scale={1.1} />}}
            smoothPhysics
          />
          {frame >= 150 && (
            <SonicShockwaveRing3D position={[0.6, 3.4, 1.4]} progress={(frame - 150) / 42} variant="huss" />
          )}
          <ModernRobloxCharacter {...DAVE_PROPS} pose="shocked" mood="shocked" position={[-3.6, 0, -2.2]} smoothPhysics />
          <ModernRobloxCharacter {...TOBY_PROPS} pose="shocked" mood="shocked" position={[3.6, 0, -2.2]} smoothPhysics />
        </Sequence>

        {/* SCENE 2 (211..323): "EXCEPT ME." — Mascot Sitting & Sipping Bone-Locked Tea While Town Flees Behind! */}
        <Sequence layout="none" from={S.s2ExceptMe.start} durationInFrames={S.s2ExceptMe.end - S.s2ExceptMe.start}>
          <BustlingMetroTown mood="day" showTraffic={false} />
          <StreetCafeBench3D position={[0, 0, 0.1]} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= T.exceptMeZoomFrame ? 'sipDrink' : 'sitRelaxed'}
            mood="smug"
            position={[0, 0, 0.4]}
            rightHandGrip="uprightCup"
            boneProps={{rightHand: <HandTurkishTeaGlass3D scale={0.95} />}}
            smoothPhysics
          />
          {/* Dave & Toby sprinting across background with V12 bent knees! */}
          <ModernRobloxCharacter
            {...DAVE_PROPS}
            pose="run"
            mood="shocked"
            position={[panicRunX, 0, -4.4]}
            rotation={[0, Math.PI / 2, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...TOBY_PROPS}
            pose="run"
            mood="shocked"
            position={[panicRunX - 3.2, 0, -5.2]}
            rotation={[0, Math.PI / 2, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 3 (323..729): ROUND 1 — Blue HUSS Guy Blasts Toby's Bench & Dave's Coffee! */}
        <Sequence layout="none" from={S.s3Round1Megaphone.start} durationInFrames={S.s3Round1Megaphone.end - S.s3Round1Megaphone.start}>
          <BustlingMetroTown mood="day" showTraffic={false} />
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            pose="megaphone"
            mood="angry"
            mouthOpen={hussMouth}
            position={[-1.8, 0, 0]}
            rotation={[0, 0.55, 0]}
            rightHandGrip="pointForward"
            boneProps={{rightHand: <GoldenMegaphone3D scale={1.15} />}}
            smoothPhysics
          />
          {frame >= T.round1HussFrame && (
            <SonicShockwaveRing3D
              position={[-0.6, 3.2, 0.8]}
              progress={(frame - T.round1HussFrame) / 48}
              variant="huss"
            />
          )}
          <StreetCafeBench3D
            position={[flyingBenchX, flyingBenchY, -0.5]}
            rotation={[r1BlastProg * 3.2, r1BlastProg * 2.4, -r1BlastProg * 4.5]}
          />
          <ModernRobloxCharacter
            {...DAVE_PROPS}
            pose="shocked"
            mood="shocked"
            position={[2.8 + r1BlastProg * 4.5, Math.sin(r1BlastProg * Math.PI) * 1.8, 0.6]}
            rotation={[0, -0.4, -r1BlastProg * 0.7]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 4 (729..958): ROUND 1 COUNTER — Mascot Whispers ONE ISS & Eats Free Bone-Locked Pizza! */}
        <Sequence layout="none" from={S.s4Round1IssCounter.start} durationInFrames={S.s4Round1IssCounter.end - S.s4Round1IssCounter.start}>
          <BustlingMetroTown mood="day" showTraffic={false} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= 815 ? 'eatBite' : 'fingerGuns'}
            mood={frame >= 815 ? 'laugh' : 'smug'}
            mouthOpen={mascotMouth}
            position={[0, 0, 0]}
            rightHandGrip="flatTray"
            boneProps={
              frame >= 815
                ? {rightHand: <PizzaSlice3D rotation={[0, -0.55, 0.15]} scale={0.86} />}
                : undefined
            }
            smoothPhysics
          />
          {frame >= T.round1IssFrame && (
            <SonicShockwaveRing3D
              position={[0, 3.2, 0.8]}
              progress={(frame - T.round1IssFrame) / 36}
              variant="iss"
            />
          )}
          {/* Snapped-back bench neatly placed behind Mascot! */}
          {frame >= 805 && <StreetCafeBench3D position={[-3.4, 0, -2.5]} />}
        </Sequence>

        {/* SCENE 5 & 6 (958..1595): ROUND 2 — SoundArena3D + Giant Speaker Tower + HUSS 99 — 00 ISS! */}
        <Sequence layout="none" from={S.s5ArenaReveal.start} durationInFrames={S.s6SuperHussOverdrive.end - S.s5ArenaReveal.start}>
          <SoundArena3D frame={frame} hussScore={hussScore} issScore={issScore} />
          <GiantHussSpeakerTower3D position={[-3.2, 0, -0.5]} frame={frame} />
          {/* Blue HUSS Guy standing on top of Giant Speaker Tower at y = 3.32! */}
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            pose={frame >= T.round2HussFrame ? 'megaphone' : 'crowdCheer'}
            mood={frame >= T.round2HussFrame ? 'laugh' : 'smug'}
            mouthOpen={hussMouth}
            position={[-3.2, 3.32, -0.5]}
            rotation={[0, 0.42, 0]}
            rightHandGrip="pointForward"
            boneProps={{rightHand: <GoldenMegaphone3D scale={1.15} />}}
            smoothPhysics
          />
          {frame >= T.round2HussFrame && (
            <SonicShockwaveRing3D
              position={[-2.0, 6.2, 0.5]}
              progress={((frame - T.round2HussFrame) % 36) / 36}
              variant="huss"
            />
          )}
          {/* Deadpan Mascot sipping hot tea on right side of arena */}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="sipDrink"
            mood="chill"
            position={[3.2, 0, 0.2]}
            rotation={[0, -0.42, 0]}
            rightHandGrip="uprightCup"
            boneProps={{rightHand: <HandTurkishTeaGlass3D scale={0.95} />}}
            smoothPhysics
          />
          {/* Crowd cheering on back bleachers */}
          <ModernRobloxCharacter {...DAVE_PROPS} pose="crowdCheer" mood="shocked" position={[-6.5, 1.15, -13.4]} smoothPhysics />
          <ModernRobloxCharacter {...TOBY_PROPS} pose="crowdCheer" mood="shocked" position={[0, 1.15, -13.4]} smoothPhysics />
          <ModernRobloxCharacter {...GRANDMA_PROPS} pose="crowdCheer" mood="happy" position={[6.5, 1.15, -13.4]} smoothPhysics />
        </Sequence>

        {/* SCENE 7 (1595..1862): SILENCE DROP #2 — Mascot Sets Down Hot Tea, Adjusts Sunglasses & Charges Triple ISS! */}
        <Sequence layout="none" from={S.s7SilenceLockIn.start} durationInFrames={S.s7SilenceLockIn.end - S.s7SilenceLockIn.start}>
          <SoundArena3D frame={frame} hussScore={99} issScore={0} />
          {/* Sleek Side Pedestal where Mascot literally sets down his hot Turkish Tea before charging! */}
          <ArenaTeaPedestal3D position={[1.85, 0, 0.35]} />
          {frame >= 1650 && (
            <group position={[1.85, 2.18, 0.35]}>
              <HandTurkishTeaGlass3D scale={1.0} />
            </group>
          )}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= 1720 ? 'kamehamehaCharge' : frame < 1650 ? 'sipDrink' : 'smugFold'}
            mood="smug"
            mouthOpen={mascotMouth}
            position={[0, 0, 0]}
            rightHandGrip="uprightCup"
            boneProps={frame < 1650 ? {rightHand: <HandTurkishTeaGlass3D scale={0.95} />} : undefined}
            smoothPhysics
          />
          {frame >= 1720 && (
            <SonicShockwaveRing3D
              position={[0, 2.8, 0.2]}
              progress={((frame - 1720) % 28) / 28}
              variant="iss"
            />
          )}
        </Sequence>

        {/* SCENE 8 (1862..2149): ROUND 3 — EPIC BLUE HUSS vs. GOLDEN-CYAN ISS ANIME BEAM CLASH! */}
        <Sequence layout="none" from={S.s8AnimeBeamClash.start} durationInFrames={S.s8AnimeBeamClash.end - S.s8AnimeBeamClash.start}>
          <SoundArena3D frame={frame} hussScore={frame >= T.megaphoneShatterFrame ? 0 : 99} issScore={frame >= T.megaphoneShatterFrame ? 999 : 0} />
          {/* Blue HUSS Guy on Left */}
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            pose={frame >= T.megaphoneShatterFrame ? 'shocked' : 'megaphone'}
            mood={frame >= T.megaphoneShatterFrame ? 'shocked' : 'angry'}
            position={[
              -4.2 - hussLaunchProg * 6.5,
              hussLaunchProg * 8.5,
              0.4,
            ]}
            rotation={[hussLaunchProg * 4.0, Math.PI / 2, hussLaunchProg * 5.2]}
            rightHandGrip="pointForward"
            boneProps={{rightHand: <GoldenMegaphone3D broken={frame >= T.megaphoneShatterFrame} scale={1.12} />}}
            smoothPhysics
          />
          {/* Mascot on Right unleashing Triple ISS! */}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="kamehamehaCharge"
            mood="smug"
            position={[4.2, 0, 0.4]}
            rotation={[0, -Math.PI / 2, 0]}
            smoothPhysics
          />
          {/* Giant Colliding 3D Sonic Beams + Lightning! */}
          {frame < T.megaphoneShatterFrame + 16 && (
            <>
              <SonicBeamClash3D frame={frame} clashX={clashPushX} leftX={-3.6} rightX={3.6} y={3.05} />
              {frame >= T.tripleIssBurstFrame && frame < T.tripleIssBurstFrame + 55 && (
                <LightningBolt3D
                  start={[clashPushX, 14, 0.4]}
                  end={[clashPushX, 3.05, 0.4]}
                  color="#facc15"
                  thickness={0.14}
                  branches={4}
                />
              )}
            </>
          )}
          {/* Explosive Tumbling Golden Megaphone Shatter Shards! */}
          {frame >= T.megaphoneShatterFrame && (
            <MegaphoneShatterBurst3D
              position={[-3.6, 3.2, 0.5]}
              progress={(frame - T.megaphoneShatterFrame) / 55}
            />
          )}
        </Sequence>

        {/* SCENE 9 (2149..2349): Front-3/4 Rubber-Duck Kiddie Pool Splash + Crowned Mascot + 999 LED Scoreboard! */}
        <Sequence layout="none" from={S.s9DuckPoolCrash.start} durationInFrames={S.s9DuckPoolCrash.end - S.s9DuckPoolCrash.start}>
          <SoundArena3D frame={frame} hussScore={0} issScore={999} />
          <WeatherSystem3D mode="confettiStorm" count={58} bounds={[16, 14, 12]} origin={[0, 0, -1]} />
          <InflatableDuckPool3D position={[0, 0, 0]} scale={1.15} />
          {/* 3D Cyan-White Water Splash Burst on Exact Impact Frame! */}
          {frame >= S.s9DuckPoolCrash.start + 16 && (
            <WaterSplashBurst3D
              position={[0, 0.65, 0]}
              progress={(frame - (S.s9DuckPoolCrash.start + 16)) / 48}
            />
          )}
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            pose="shocked"
            mood="shocked"
            position={[0, poolDropY + poolBounce, 0]}
            rotation={[0.22, 0.18, 0.18]}
            rightHandGrip="pointForward"
            boneProps={{rightHand: <GoldenMegaphone3D broken scale={1.0} />}}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="crowdCheer"
            mood="laugh"
            position={[4.2, 0, 0.4]}
            rotation={[0, -0.42, 0]}
            boneProps={{headTop: <FloatingGoldenCrown3D position={[0, 0.16, 0]} scale={1.05} />}}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 10 (2349..2632): Humbled Blue HUSS Guy Walks Over (V12 Bent Knees!) & Bows for a Lesson */}
        <Sequence layout="none" from={S.s10HumbledRematch.start} durationInFrames={S.s10HumbledRematch.end - S.s10HumbledRematch.start}>
          <SoundArena3D frame={frame} hussScore={0} issScore={999} />
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            pose={walkOverProg < 0.96 ? 'walk' : 'bowRespect'}
            mood="sad"
            mouthOpen={hussMouth}
            position={[humbledHussX, 0, 0]}
            rotation={[0, Math.PI / 2 - 0.35, 0]}
            autoGaitDistance={walkOverProg * 3.5}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="sipDrink"
            mood="smug"
            position={[1.8, 0, 0]}
            rotation={[0, -0.45, 0]}
            rightHandGrip="uprightCup"
            boneProps={{
              headTop: <FloatingGoldenCrown3D position={[0, 0.16, 0]} scale={1.05} />,
              rightHand: <HandTurkishTeaGlass3D scale={0.95} />,
            }}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 11 (2632..2925): SILENCE DROP #3 — Pathetic Squeak Twist + Crowned Mascot Wink Finale! */}
        <Sequence layout="none" from={S.s11SqueakWinkFinale.start} durationInFrames={S.s11SqueakWinkFinale.end - S.s11SqueakWinkFinale.start}>
          <SoundArena3D frame={frame} hussScore={0} issScore={999} />
          <WeatherSystem3D mode="confettiStorm" count={42} bounds={[14, 12, 10]} origin={[0, 0, -1]} />
          {/* Blue HUSS Guy trying his hardest and letting out a tiny squeak! */}
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            pose={frame >= T.squeakFrame ? 'facepalm' : 'megaphone'}
            mood={frame >= T.squeakFrame ? 'sad' : 'shocked'}
            mouthOpen={frame >= T.squeakFrame - 8 && frame <= T.squeakFrame + 16 ? 0.9 : 0}
            position={[-1.5, 0, 0.2]}
            rotation={[0, 0.22, 0]}
            rightHandGrip="uprightCup"
            boneProps={{rightHand: <HandTurkishTeaGlass3D scale={0.92} />}}
            smoothPhysics
          />
          {/* Crowned Mascot holding hot Turkish Tea -> Deadpan Wink -> Final ISS! ISS! ISS! */}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= T.winkFrame ? 'fingerGuns' : 'sipDrink'}
            mood="smug"
            winkRightEye={frame >= T.winkFrame}
            position={[1.6, 0, 0.2]}
            rotation={[0, -0.18, 0]}
            scale={1.06}
            rightHandGrip="uprightCup"
            boneProps={{
              headTop: <FloatingGoldenCrown3D position={[0, 0.16, 0]} scale={1.06} />,
              rightHand: <HandTurkishTeaGlass3D scale={0.95} />,
            }}
            smoothPhysics
          />
        </Sequence>
      </ThreeCanvas>

      {/* ===== 2D VIRAL OVERLAYS (ZERO AURA!) ===== */}
      <TopRoundBadge text="REMATCH: HUSS 2.0 vs. ISS 📢⚡" startFrame={0} endFrame={210} borderColor="#3b82f6" />
      <TopRoundBadge text="ROUND 1: MAIN STREET AMBUSH" startFrame={S.s3Round1Megaphone.start} endFrame={S.s4Round1IssCounter.end} borderColor="#60a5fa" />
      <TopRoundBadge text="ROUND 2: HUSS 99 — 00 ISS" startFrame={T.score99Frame} endFrame={S.s7SilenceLockIn.start} borderColor="#ef4444" textColor="#fca5a5" />
      <TopRoundBadge text="FINAL CLASH: FORBIDDEN TRIPLE ISS ⚡" startFrame={S.s8AnimeBeamClash.start} endFrame={T.score999Frame} borderColor="#facc15" textColor="#fde047" />

      <CctvTimestampOverlay
        cameraName="CAM-01 // DECIBEL BATTLE ARENA"
        startFrame={S.s5ArenaReveal.start}
        endFrame={1075}
      />

      {/* Comic Sonic Clash Popups */}
      <SonicSlamPopup label="HUSS!" variant="huss" startFrame={150} durationFrames={38} />
      <SonicSlamPopup label="HUSS! HUSS! HUSS!" variant="huss" startFrame={T.round1HussFrame} durationFrames={46} />
      <SonicSlamPopup label="ISS!" variant="iss" startFrame={T.round1IssFrame} durationFrames={32} />
      <SonicSlamPopup label="SUPER HUSS 2.0!" variant="huss" startFrame={T.round2HussFrame} durationFrames={54} />
      <SonicSlamPopup label="ISS! ISS! ISS!" variant="iss" startFrame={T.tripleIssBurstFrame} durationFrames={46} />
      <SonicSlamPopup label="*squeak!*" variant="squeak" startFrame={T.squeakFrame} durationFrames={36} />
      <SonicSlamPopup label="ISS! ISS! ISS!" variant="iss" startFrame={T.finalIssFrame} durationFrames={40} />

      <SigmaEditFlash beatFrames={[...T.flashFrames]} />
      <ChromaticImpactOverlay impactFrames={[...T.flashFrames]} />

      {/* Crisp English 1-2 Word Boxless Captions */}
      <ViralCaptions lines={HUSS_VS_ISS_V2_LINES} maxWordsPerChunk={2} bottom="27%" locale="en-US" />

      {/* Smooth Fade to Pure Black */}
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
