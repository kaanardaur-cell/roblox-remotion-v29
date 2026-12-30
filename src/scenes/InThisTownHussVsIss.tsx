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
  HUSS_VS_ISS_DURATION,
  HUSS_VS_ISS_LINES,
  HUSS_VS_ISS_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/huss_vs_iss/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter, type ModernRobloxCharacterProps} from '../components/ModernRobloxCharacter';
import {WeirdCharacter} from '../components/WeirdCharacterFactory';
import {BustlingMetroTown} from '../locations/BustlingMetroTown';
import {ModernSuburbanTown} from '../locations/ModernSuburbanTown';
import {MoodyNeonBar} from '../locations/MoodyNeonBar';
import {MoonlitBeach} from '../locations/MoonlitBeach';
import {AuraMarketInterior} from '../locations/AuraMarketInterior';
import {DenseCrowdLayer} from '../locations/DenseCrowdLayer';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {evaluateRagdollTumble} from '../physics/arcPhysics';
import {
  AuraCounterHUD,
  CctvTimestampOverlay,
  SigmaEditFlash,
} from '../vfx/MemeEngineV11';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions} from '../vfx/ViralCaptionEngine';
import {
  AuraFlame3D,
  ExplosionBurst3D,
  GroundCrackDecal,
  LaserBeam3D,
  LightningBolt3D,
  WeatherSystem3D,
} from '../vfx/WorldVFX3D';
import {AnimeImpactFrames, MangaSpeedLines, PowerScouterHUD} from '../vfx/ViralOverlays2D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const IN_THIS_TOWN_HUSS_VS_ISS_DURATION = HUSS_VS_ISS_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = HUSS_VS_ISS_TIMELINE;
const S = HUSS_VS_ISS_TIMELINE.scenes;

const BLUE_HUSS_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'streetHoodie',
  headwear: 'starBeanie',
  primaryColor: '#2563eb',
  secondaryColor: '#1e3a8a',
  accentColor: '#facc15',
  skinColor: '#F2CCA8',
};

function getMouthOpen(frame: number, speakerFilter?: 'narrator' | 'rival'): number {
  for (const line of HUSS_VS_ISS_LINES) {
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
  for (const line of HUSS_VS_ISS_LINES) {
    if (frame >= line.startFrame - 3 && frame <= line.endFrame + 3) return true;
  }
  return false;
}

/** Crisp spring-popping comic slam banner for HUSS! (cyan) vs ISS! ISS! ISS! (gold/emerald) */
const SignatureWordPopup: React.FC<{
  text: string;
  startFrame: number;
  durationFrames: number;
  variant: 'huss' | 'iss';
}> = ({text, startFrame, durationFrames, variant}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const pop = spring({
    frame: local,
    fps,
    config: {damping: 10, stiffness: 280, mass: 0.65},
  });
  const fadeOut = interpolate(local, [durationFrames - 7, durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isIss = variant === 'iss';

  return (
    <div
      style={{
        position: 'absolute',
        top: '13%',
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 72,
        opacity: fadeOut,
        transform: `scale(${0.45 + pop * 0.65}) rotate(${isIss ? -4 : 5}deg)`,
      }}
    >
      <div
        style={{
          fontFamily: 'Impact, "Arial Black", system-ui, sans-serif',
          fontSize: isIss ? 88 : 112,
          fontWeight: 900,
          letterSpacing: isIss ? 2 : 4,
          color: isIss ? '#fde047' : '#38bdf8',
          WebkitTextStroke: '5px #020617',
          textShadow: isIss
            ? '0 8px 0 #020617, 0 0 36px rgba(74, 222, 128, 0.92), 0 0 64px rgba(250, 204, 21, 0.7)'
            : '0 8px 0 #020617, 0 0 36px rgba(56, 189, 248, 0.95)',
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Clean Top-Safe Victory Banner (never covers characters' faces or bodies!) */
const TopVictoryBanner: React.FC<{startFrame: number; durationFrames: number}> = ({
  startFrame,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const pop = spring({frame: local, fps, config: {damping: 12, stiffness: 220}});
  return (
    <div
      style={{
        position: 'absolute',
        top: 112,
        left: 64,
        right: 64,
        zIndex: 74,
        pointerEvents: 'none',
        transform: `scale(${0.5 + pop * 0.5})`,
      }}
    >
      <div
        style={{
          background: 'rgba(6, 12, 24, 0.90)',
          border: '3px solid #22c55e',
          borderRadius: 20,
          padding: '14px 24px',
          textAlign: 'center',
          boxShadow: '0 12px 32px rgba(0,0,0,0.55)',
        }}
      >
        <div
          style={{
            fontFamily: 'Impact, "Arial Black", sans-serif',
            fontSize: 56,
            color: '#4ade80',
            letterSpacing: 2.5,
            WebkitTextStroke: '2px #020617',
          }}
        >
          ISS! ISS! ISS! WINS
        </div>
        <div
          style={{
            fontFamily: 'system-ui, sans-serif',
            fontSize: 22,
            fontWeight: 900,
            color: '#fef08a',
            letterSpacing: 2,
          }}
        >
          NEW KING OF THE TOWN 🐍👑
        </div>
      </div>
    </div>
  );
};

/** 3D Flying Blue Beanie spiraling into orbit in Scene 10! */
const FlyingBlueBeanie3D: React.FC<{startFrame: number}> = ({startFrame}) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - startFrame);
  const t = local / 60;
  const y = 4.6 + t * 14.5 + t * t * 5.0;
  const x = -2.2 - t * 1.8 + Math.sin(t * 9) * 0.45;
  const z = -0.5 - t * 2.5;
  if (y > 36) return null;

  return (
    <group position={[x, y, z]} rotation={[t * 11, t * 8, t * 13]} scale={[1.3, 1.3, 1.3]}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.64, 0.7, 0.42, 16]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.34, 0]} castShadow>
        <sphereGeometry args={[0.64, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color="#2563eb" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.16, 0.68]}>
        <boxGeometry args={[0.26, 0.26, 0.08]} />
        <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
};

export const InThisTownHussVsIss: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const narratorMouth = getMouthOpen(frame, 'narrator');
  const rivalMouth = getMouthOpen(frame, 'rival');
  const speaking = isSpeaking(frame);

  // Dreamcore BGM ducked cleanly + sharp cut before street challenge!
  const bgmVol = useMemo(() => {
    if (frame >= T.recordScratchFrame && frame < S.s7StreetStandOff.start + 10) return 0;
    const inHuss = T.hussHits.some((hf) => frame >= hf && frame < hf + 46);
    const inIss = T.issHits.some((ih) => frame >= ih.frame && frame < ih.frame + ih.duration);
    if (inHuss || inIss) return 0.13;
    return speaking ? 0.22 : 0.35;
  }, [frame, speaking]);

  // 14 distinct, energetic camera angles across 5 varied 3D environments!
  const shots: CinemaShotCue[] = useMemo(
    () => [
      // 1A (0.0s - 1.9s): High sweeping crane over downtown
      {
        id: 's1a_crane_blue_king',
        preset: 'craneReveal',
        startFrame: S.s1BlueKingIntro.start,
        endFrame: 108,
        target: [0, 2.5, -0.6],
        yawOffset: -0.46,
        distanceScale: 1.05,
        frameTargets: [
          {pos: [-3.2, 2.4, -1.6], width: 2.2, height: 5.2},
          {pos: [0, 2.7, 0.2], width: 2.4, height: 5.6},
          {pos: [3.2, 2.4, -1.6], width: 2.2, height: 5.2},
        ],
      },
      // 1B (1.8s - 3.6s): Right-diagonal Dutch punch on Blue Guy flexing & yelling HUSS #1!
      {
        id: 's1b_dutch_huss1',
        preset: 'dutchAngleTension',
        startFrame: 108,
        endFrame: S.s1BlueKingIntro.end,
        target: [0, 2.5, 0.2],
        yawOffset: 0.62,
        distanceScale: 1.48,
        autoFrameSubjectHeight: 5.8,
        autoFrameFillRatio: 0.56,
      },
      // 2A (3.75s - 6.3s): Golden Sunset Suburban Street — trackingSideScroll as Blue Guy marches!
      {
        id: 's2a_suburban_march',
        preset: 'trackingSideScroll',
        startFrame: S.s2SuburbanFreeze.start,
        endFrame: 360,
        target: [0, 2.4, -0.4],
        yawOffset: -0.35,
        distanceScale: 1.48,
        frameTargets: [
          {pos: [-2.8, 2.4, -1.2], width: 2.2, height: 5.2},
          {pos: [0, 2.5, 0.4], width: 2.2, height: 5.4},
          {pos: [2.8, 2.4, -1.2], width: 2.2, height: 5.2},
        ],
      },
      // 2B: Sharp 3-beat snap zoom as neighborhood freezes on HUSS #2!
      {
        id: 's2b_suburban_freeze_snap',
        preset: 'snapZoomTriple',
        startFrame: 360,
        endFrame: S.s2SuburbanFreeze.end,
        target: [0, 2.6, 0.4],
        yawOffset: 0.52,
        distanceScale: 1.55,
        frameTargets: [
          {pos: [-2.6, 2.4, -1.2], width: 2.0, height: 5.2},
          {pos: [0, 2.5, 0.4], width: 2.2, height: 5.4},
          {pos: [2.6, 2.4, -1.2], width: 2.0, height: 5.2},
        ],
      },
      // 3 (8.5s - 13.25s): NEW ENVIRONMENT — Moody Neon Bar Lounge! Low angled 2-shot over bar!
      {
        id: 's3_neon_bar_free',
        preset: 'modernFraming',
        startFrame: S.s3NeonBarFree.start,
        endFrame: S.s3NeonBarFree.end,
        target: [0.2, 2.6, -1.2],
        yawOffset: -0.32,
        distanceScale: 1.32,
        frameTargets: [
          {pos: [0, 2.8, -3.9], width: 2.2, height: 5.4},
          {pos: [0.8, 2.5, 1.65], width: 2.4, height: 5.6},
        ],
      },
      // 4A (13.25s - 16.0s): Night Suburban Neighborhood — peekingCorner past bowing neighbors!
      {
        id: 's4a_night_suburban_bow',
        preset: 'peekingCorner',
        startFrame: S.s4MascotAwakens.start,
        endFrame: 920,
        target: [0, 2.5, -0.2],
        yawOffset: 0.4,
        distanceScale: 1.52,
        frameTargets: [
          {pos: [-3.0, 2.2, -1.6], width: 2.2, height: 5.0},
          {pos: [0, 2.6, 0.4], width: 2.2, height: 5.4},
          {pos: [3.0, 2.2, -1.6], width: 2.2, height: 5.0},
        ],
      },
      // 4B: Low ground worm's-eye hero reveal of Mascot + ISS! ISS! ISS! #1
      {
        id: 's4b_mascot_worm_iss1',
        preset: 'wormEyeSkyline',
        startFrame: 920,
        endFrame: S.s4MascotAwakens.end,
        target: [0, 2.7, 0.4],
        yawOffset: -0.34,
        distanceScale: 1.55,
        autoFrameSubjectHeight: 6.0,
        autoFrameFillRatio: 0.56,
      },
      // 5A (18.0s - 21.5s): NEW ENVIRONMENT — Moonlit Beach in pouring rain! Orbiting Dutch angle!
      {
        id: 's5a_beach_rain_dutch',
        preset: 'dutchAngleTension',
        startFrame: S.s5BeachRainTrain.start,
        endFrame: 1235,
        target: [0, 2.6, 0.2],
        yawOffset: -0.45,
        distanceScale: 1.48,
        autoFrameSubjectHeight: 5.8,
        autoFrameFillRatio: 0.56,
      },
      // 5B: 0.5x Fisheye explosion as sky cracks open on the beach!
      {
        id: 's5b_beach_fisheye_iss2',
        preset: 'fisheyeCloseUp',
        startFrame: 1235,
        endFrame: S.s5BeachRainTrain.end,
        target: [0, 2.8, 0.2],
        yawOffset: 0.2,
        distanceScale: 1.95,
        autoFrameSubjectHeight: 6.2,
        autoFrameFillRatio: 0.58,
      },
      // 6A: Inside AURA MARKET — CCTV angle watching Blue Guy cut the line!
      {
        id: 's6a_market_cut_cctv',
        preset: 'securityCctv',
        startFrame: S.s6MarketConfrontation.start,
        endFrame: 1505,
        target: [0, 3.3, -2.0],
        distanceScale: 0.94,
      },
      // 6B: Clean interior 2-shot inside AURA MARKET (both rivals animated face-to-face!)
      {
        id: 's6b_market_taunt_2shot',
        preset: 'modernFraming',
        startFrame: 1505,
        endFrame: S.s6MarketConfrontation.end,
        target: [0, 2.6, 0.5],
        yawOffset: 0.22,
        distanceScale: 1.25,
        frameTargets: [
          {pos: [-1.55, 2.5, 0.5], width: 2.2, height: 5.4},
          {pos: [1.55, 2.5, 0.5], width: 2.2, height: 5.4},
        ],
      },
      // 7 (31.1s - 35.25s): Sunset Downtown face-off — low wide hero framing
      {
        id: 's7_street_standoff',
        preset: 'lowAngleHero',
        startFrame: S.s7StreetStandOff.start,
        endFrame: S.s7StreetStandOff.end,
        target: [0, 2.5, 0],
        yawOffset: -0.22,
        distanceScale: 1.58,
        frameTargets: [
          {pos: [-2.8, 2.6, 0], width: 2.4, height: 5.6},
          {pos: [2.8, 2.6, 0], width: 2.4, height: 5.6},
        ],
      },
      // 8 (35.25s - 39.2s): Blue HUSS Guy blasts Cyan Beam — sharp diagonal Dutch angle!
      {
        id: 's8_huss_mega_blast',
        preset: 'dutchAngleTension',
        startFrame: S.s8HussBlast.start,
        endFrame: S.s8HussBlast.end,
        target: [-1.2, 2.7, 0],
        yawOffset: 0.44,
        distanceScale: 1.5,
        frameTargets: [
          {pos: [-2.8, 2.6, 0], width: 2.6, height: 5.8},
          {pos: [2.4, 2.6, 0], width: 2.6, height: 5.4},
        ],
      },
      // 9 (39.2s - 44.6s): FULL ANIME BEAM CLASH — wide cinematic framing fitting BOTH rivals cleanly!
      {
        id: 's9_anime_beam_clash',
        preset: 'modernFraming',
        startFrame: S.s9BeamClash.start,
        endFrame: S.s9BeamClash.end,
        target: [0, 2.6, 0],
        yawOffset: 0.12,
        distanceScale: 1.72,
        frameTargets: [
          {pos: [-3.7, 2.6, 0], width: 2.4, height: 5.8},
          {pos: [0, 2.6, 0], width: 2.6, height: 5.4},
          {pos: [3.7, 2.6, 0], width: 2.4, height: 5.8},
        ],
      },
      // 10A (44.6s - 47.3s): Worm's-eye looking UP as Explosion erupts & Blue Beanie rockets to orbit!
      {
        id: 's10a_explosion_orbit',
        preset: 'wormEyeSkyline',
        startFrame: S.s10OrbitLaunch.start,
        endFrame: 2730,
        target: [-1.0, 3.8, 0],
        yawOffset: 0.42,
        distanceScale: 1.68,
        frameTargets: [
          {pos: [-3.0, 3.0, 0], width: 2.8, height: 6.4},
          {pos: [2.8, 2.6, 0], width: 2.4, height: 5.6},
        ],
      },
      // 10B: Spinning high top-down bird's-eye over the cratered street aftermath!
      {
        id: 's10b_crater_overhead_spin',
        preset: 'overheadGodSpin',
        startFrame: 2730,
        endFrame: S.s10OrbitLaunch.end,
        target: [0, 1.4, -0.2],
        distanceScale: 1.42,
      },
      // 11A: Golden Sunset Crane Celebration — whole town jumping & chanting!
      {
        id: 's11a_new_king_crane',
        preset: 'craneReveal',
        startFrame: S.s11NewKingFinale.start,
        endFrame: 3160,
        target: [0, 2.6, -0.5],
        yawOffset: 0.42,
        distanceScale: 1.08,
        frameTargets: [
          {pos: [-3.4, 2.4, -2.0], width: 2.2, height: 5.2},
          {pos: [0, 2.8, 0.4], width: 2.4, height: 6.0},
          {pos: [3.4, 2.4, -2.0], width: 2.2, height: 5.2},
        ],
      },
      // 11B: Clean hero 2-shot finale — Mascot + humbled sunglass-wearing Blue Rival!
      {
        id: 's11b_switch_sides_finale',
        preset: 'modernFraming',
        startFrame: 3160,
        endFrame: S.s11NewKingFinale.end,
        target: [0.1, 2.6, 0.1],
        yawOffset: -0.26,
        distanceScale: 1.44,
        frameTargets: [
          {pos: [-1.4, 2.7, 0.5], width: 2.4, height: 5.8},
          {pos: [1.6, 2.5, -0.4], width: 2.2, height: 5.4},
        ],
      },
    ],
    [],
  );

  // Scene environment helpers
  const inNeonBar = frame >= S.s3NeonBarFree.start && frame < S.s3NeonBarFree.end;
  const inBeach = frame >= S.s5BeachRainTrain.start && frame < S.s5BeachRainTrain.end;
  const inMarket = frame >= S.s6MarketConfrontation.start && frame < S.s6MarketConfrontation.end;
  const isNightEnv =
    inNeonBar ||
    inBeach ||
    inMarket ||
    (frame >= S.s4MascotAwakens.start && frame < S.s4MascotAwakens.end) ||
    (frame >= S.s8HussBlast.start && frame < S.s10OrbitLaunch.end);
  const isSunsetEnv =
    (frame >= S.s2SuburbanFreeze.start && frame < S.s2SuburbanFreeze.end) ||
    (frame >= S.s7StreetStandOff.start && frame < S.s7StreetStandOff.end) ||
    frame >= S.s11NewKingFinale.start;

  // Dynamic beam clash midpoint clamped safely away from Blue Guy's face!
  const clashMidX = interpolate(
    frame,
    [S.s9BeamClash.start, S.s9BeamClash.start + 145, T.issHits[2].frame, S.s9BeamClash.end - 2],
    [0.9, 0.1, -1.3, -1.85],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const scouterValue = interpolate(
    frame,
    [S.s9BeamClash.start, S.s9BeamClash.start + 200, T.issHits[2].frame, S.s9BeamClash.end - 6],
    [3200, 8800, 9999, 99999],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  const ragdollSec = Math.max(0, (frame - S.s10OrbitLaunch.start) / 60);
  const ragdoll = evaluateRagdollTumble(ragdollSec, [-2.8, 0.2, 0], [-3.8, 6.2, -1.8], 0);

  const fadeToBlack = interpolate(frame, [HUSS_VS_ISS_DURATION - 36, HUSS_VS_ISS_DURATION], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const allImpactFrames = useMemo(
    () => [
      ...T.hussHits,
      ...T.issHits.map((x) => x.frame),
      T.clashExplodeFrame,
    ],
    [],
  );

  // Dynamic walking/pacing helpers for lively movement
  const s1Walk = Math.min(1.6, (frame / 60) * 1.4);
  const s2Walk = Math.min(2.2, (Math.max(0, frame - S.s2SuburbanFreeze.start) / 60) * 1.6);
  const s3Walk = Math.min(1.2, (Math.max(0, frame - S.s3NeonBarFree.start) / 60) * 1.2);
  const s4Walk = Math.min(1.8, (Math.max(0, frame - S.s4MascotAwakens.start) / 60) * 1.4);
  const s6Walk = Math.min(1.4, (Math.max(0, frame - S.s6MarketConfrontation.start) / 60) * 1.3);

  return (
    <AbsoluteFill style={{backgroundColor: isNightEnv ? '#0b1120' : isSunsetEnv ? '#fb923c' : '#7dd3fc'}}>
      {/* ===== AUDIO LAYER ===== */}
      <Sequence from={0} durationInFrames={HUSS_VS_ISS_DURATION}>
        <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVol} loop />
      </Sequence>

      {HUSS_VS_ISS_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame + 6}
        >
          <Audio src={staticFile(line.file)} volume={0.96} />
        </Sequence>
      ))}

      {/* Rival's 5 Signature HUSS! Hits */}
      {T.hussHits.map((hf, idx) => (
        <Sequence key={`huss_${idx}`} from={hf} durationInFrames={50}>
          <Audio src={staticFile(SFX_FILES.huss.src)} volume={0.84} />
        </Sequence>
      ))}

      {/* Our Official Channel Mascot's 6 Signature "ISS! ISS! ISS!" Hits */}
      {T.issHits.map((ih, idx) => (
        <Sequence key={`iss_${idx}`} from={ih.frame} durationInFrames={ih.duration + 6}>
          <Audio src={staticFile(SFX_FILES[ih.kind].src)} volume={0.94} />
        </Sequence>
      ))}

      {/* Supporting Anime & Comedy SFX */}
      <Sequence from={T.issHits[0].frame} durationInFrames={72}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.issHits[1].frame - 5} durationInFrames={52}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.8} />
      </Sequence>
      <Sequence from={T.recordScratchFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.hussHits[4] - 10} durationInFrames={64}>
        <Audio src={staticFile(SFX_FILES.v11DramaticRiser.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.issHits[2].frame - 6} durationInFrames={52}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.86} />
      </Sequence>
      <Sequence from={T.issHits[2].frame} durationInFrames={70}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.clashExplodeFrame} durationInFrames={82}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.9} />
      </Sequence>
      <Sequence from={T.clashExplodeFrame + 16} durationInFrames={96}>
        <Audio src={staticFile(SFX_FILES.v11MetalPipe.src)} volume={0.74} />
      </Sequence>
      <Sequence from={2730} durationInFrames={60}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.issHits[4].frame} durationInFrames={70}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.gtaWinFrame} durationInFrames={52}>
        <Audio src={staticFile(SFX_FILES.v11GtaWasted.src)} volume={0.84} />
      </Sequence>

      {/* ===== 3D WORLD CANVAS ===== */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 46, near: 0.03, far: 2500, position: [0, 3.6, 12]}}
      >
        <CinemaCameraRig
          shots={shots}
          smoothDamping
          dampingFrames={5}
          impactFrames={allImpactFrames}
        />
        <StudioEnvironmentIBL preset={isNightEnv ? 'neonNight' : 'dayStudio'} />

        {/* SCENE 1: Downtown — Blue HUSS King struts & flexes! (Aura cleanly behind!) */}
        <Sequence layout="none" from={S.s1BlueKingIntro.start} durationInFrames={S.s1BlueKingIntro.end - S.s1BlueKingIntro.start}>
          <BustlingMetroTown mood="day" enableRealShadows showTraffic />
          <DenseCrowdLayer count={10} safeCenterCorridorHalfWidth={3.6} seed={701} />
          {frame >= T.hussHits[0] - 4 && <AuraFlame3D position={[0, 0.08, -1.5]} mode="angelic" scale={0.95} intensity={0.48} />}
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            pose={frame >= T.hussHits[0] - 4 ? 'flexDoubleBicep' : frame >= 95 ? 'fingerGuns' : 'walk'}
            mood={frame >= T.hussHits[0] - 4 ? 'laugh' : 'smug'}
            mouthOpen={frame >= T.hussHits[0] ? 0.85 : 0.15}
            autoGaitDistance={frame < 95 ? s1Walk : 0}
            autoGaitSpeed={frame < 95 ? 1.4 : 0}
            position={[0, 0, 0.2]}
            scale={1.06}
            smoothPhysics
          />
          <ModernRobloxCharacter
            outfitPreset="casualTee"
            headwear="cap"
            primaryColor="#f97316"
            secondaryColor="#1e293b"
            pose={frame >= T.hussHits[0] ? 'bowRespect' : 'crowdCheer'}
            mood="happy"
            position={[-3.2, 0, -1.6]}
            rotation={[0, 0.55, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            outfitPreset="cozyCardigan"
            headwear="shortQuiff"
            primaryColor="#10b981"
            secondaryColor="#1e293b"
            pose={frame >= T.hussHits[0] ? 'bowRespect' : 'crowdCheer'}
            mood="happy"
            position={[3.2, 0, -1.6]}
            rotation={[0, -0.55, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 2: Golden Sunset Suburban Street — Blue Guy marches & freezes everyone! */}
        <Sequence layout="none" from={S.s2SuburbanFreeze.start} durationInFrames={S.s2SuburbanFreeze.end - S.s2SuburbanFreeze.start}>
          <ModernSuburbanTown mood="sunset" enableRealShadows />
          {frame >= T.hussHits[1] - 4 && <AuraFlame3D position={[0, 0.08, -1.35]} mode="angelic" scale={0.9} intensity={0.45} />}
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            pose={frame >= T.hussHits[1] - 4 ? 'dramaticPoint' : 'march'}
            mood={frame >= T.hussHits[1] - 4 ? 'laugh' : 'smug'}
            mouthOpen={frame >= T.hussHits[1] ? 0.85 : 0.15}
            autoGaitDistance={frame < T.hussHits[1] - 4 ? s2Walk : 0}
            autoGaitSpeed={frame < T.hussHits[1] - 4 ? 1.6 : 0}
            position={[0, 0, 0.4]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            outfitPreset="casualTee"
            headwear="bucketHat"
            primaryColor="#ec4899"
            secondaryColor="#1e293b"
            pose={frame >= T.hussHits[1] ? 'shocked' : 'wave'}
            mood={frame >= T.hussHits[1] ? 'shocked' : 'happy'}
            position={[-2.8, 0, -1.2]}
            rotation={[0, 0.5, 0]}
            smoothPhysics={frame < T.hussHits[1]}
          />
          <ModernRobloxCharacter
            outfitPreset="streetHoodie"
            headwear="headphonesQuiff"
            primaryColor="#f59e0b"
            secondaryColor="#1e293b"
            pose={frame >= T.hussHits[1] ? 'shocked' : 'crowdCheer'}
            mood={frame >= T.hussHits[1] ? 'shocked' : 'happy'}
            position={[2.8, 0, -1.2]}
            rotation={[0, -0.5, 0]}
            smoothPhysics={frame < T.hussHits[1]}
          />
        </Sequence>

        {/* SCENE 3: NEW ENVIRONMENT — Moody Neon Lounge! Terrified bartender behind bar! */}
        <Sequence layout="none" from={S.s3NeonBarFree.start} durationInFrames={S.s3NeonBarFree.end - S.s3NeonBarFree.start}>
          <MoodyNeonBar />
          {/* Bartender cleanly behind the bar counter (z = -3.9) */}
          <ModernRobloxCharacter
            outfitPreset="mayorTux"
            headwear="shortQuiff"
            primaryColor="#0ea5e9"
            secondaryColor="#0f172a"
            accentColor="#fde047"
            pose={frame >= T.hussHits[2] - 4 ? 'cower' : 'shockedBackstep'}
            mood="shocked"
            position={[0, 0, -3.9]}
            smoothPhysics
          />
          {/* Blue Guy cleanly in front of barstools (z = 1.65) */}
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            pose={frame >= T.hussHits[2] - 4 ? 'dramaticPoint' : frame >= S.s3NeonBarFree.start + 80 ? 'fingerGuns' : 'walk'}
            mood={frame >= T.hussHits[2] - 4 ? 'laugh' : 'smug'}
            mouthOpen={frame >= T.hussHits[2] ? 0.9 : 0.15}
            autoGaitDistance={frame < S.s3NeonBarFree.start + 80 ? s3Walk : 0}
            autoGaitSpeed={frame < S.s3NeonBarFree.start + 80 ? 1.2 : 0}
            position={[0.8, 0, 1.65]}
            rotation={[0, -0.35, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 4: Night Suburban Neighborhood — Everyone bows EXCEPT our Official Mascot -> ISS! ISS! ISS! #1 */}
        <Sequence layout="none" from={S.s4MascotAwakens.start} durationInFrames={S.s4MascotAwakens.end - S.s4MascotAwakens.start}>
          <ModernSuburbanTown mood="night" enableRealShadows />
          {frame >= T.issHits[0].frame - 4 && <AuraFlame3D position={[0, 0.1, -1.4]} mode="saiyan" scale={0.95} intensity={0.5} />}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= T.issHits[0].frame - 4 ? 'fingerGuns' : 'walk'}
            mood="chill"
            mouthOpen={frame >= T.issHits[0].frame ? 0.8 : narratorMouth * 0.4}
            autoGaitDistance={frame < T.issHits[0].frame - 4 ? s4Walk : 0}
            autoGaitSpeed={frame < T.issHits[0].frame - 4 ? 1.4 : 0}
            position={[0, 0, 0.4]}
            scale={1.06}
            smoothPhysics
          />
          <ModernRobloxCharacter
            outfitPreset="casualTee"
            headwear="shortQuiff"
            primaryColor="#60a5fa"
            secondaryColor="#1e293b"
            pose="bowRespect"
            mood="sad"
            position={[-3.0, 0, -1.6]}
            rotation={[0, 0.45, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            outfitPreset="cozyCardigan"
            headwear="cap"
            primaryColor="#38bdf8"
            secondaryColor="#1e293b"
            pose="bowRespect"
            mood="sad"
            position={[3.0, 0, -1.6]}
            rotation={[0, -0.45, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 5: NEW ENVIRONMENT — Moonlit Beach in Pouring Rain! Sky Cracks Open! */}
        <Sequence layout="none" from={S.s5BeachRainTrain.start} durationInFrames={S.s5BeachRainTrain.end - S.s5BeachRainTrain.start}>
          <MoonlitBeach />
          <WeatherSystem3D mode="rain" count={64} bounds={[16, 14, 14]} origin={[0, 0, 0]} />
          {/* Aura cleanly behind so camel coat remains crisp! */}
          <AuraFlame3D position={[0, 0.1, -1.45]} mode="toxic" scale={frame >= T.issHits[1].frame - 8 ? 1.05 : 0.8} intensity={frame >= T.issHits[1].frame - 8 ? 0.52 : 0.36} />
          {frame >= T.issHits[1].frame - 8 && (
            <>
              <LightningBolt3D start={[-4.5, 14, -2]} end={[0, 3.8, -0.2]} color="#4ade80" thickness={0.14} flickerSeed={5} />
              <LightningBolt3D start={[4.5, 14, -2]} end={[0, 3.8, -0.2]} color="#facc15" thickness={0.12} flickerSeed={9} />
            </>
          )}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= T.issHits[1].frame - 8 ? 'animePowerUp' : 'kamehamehaCharge'}
            mood="angry"
            mouthOpen={frame >= T.issHits[1].frame ? 0.9 : 0.25}
            position={[0, 0, 0.2]}
            scale={1.08}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 6: Next Day at AURA MARKET — Blue Guy struts in, cuts line & taunts! */}
        <Sequence layout="none" from={S.s6MarketConfrontation.start} durationInFrames={S.s6MarketConfrontation.end - S.s6MarketConfrontation.start}>
          <AuraMarketInterior showExitDoor={false} />
          <ModernRobloxCharacter
            outfitPreset="casualTee"
            headwear="cap"
            primaryColor="#0ea5e9"
            secondaryColor="#0f172a"
            accentColor="#fde047"
            pose={frame >= 1510 ? 'shockedBackstep' : 'shocked'}
            mood="shocked"
            position={[0, 0, -3.4]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            pose={frame >= T.hussHits[3] - 4 ? 'dramaticPoint' : frame >= 1510 ? 'laughPoint' : 'walk'}
            mood={frame >= 1510 ? 'laugh' : 'smug'}
            mouthOpen={frame >= T.hussHits[3] ? 0.9 : rivalMouth}
            autoGaitDistance={frame < 1510 ? s6Walk : 0}
            autoGaitSpeed={frame < 1510 ? 1.3 : 0}
            position={[-1.55, 0, 0.5]}
            rotation={[0, 1.15, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= 1640 ? 'fingerGuns' : 'smugFold'}
            mood="deadpan"
            position={[1.55, 0, 0.5]}
            rotation={[0, -1.15, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 7: Dramatic Sunset Street Stand-Off — Challenging for the entire town! */}
        <Sequence layout="none" from={S.s7StreetStandOff.start} durationInFrames={S.s7StreetStandOff.end - S.s7StreetStandOff.start}>
          <BustlingMetroTown mood="sunset" enableRealShadows showTraffic={false} />
          <DenseCrowdLayer count={10} safeCenterCorridorHalfWidth={4.2} seed={707} />
          <AuraFlame3D position={[-2.8, 0.1, -1.25]} mode="angelic" scale={0.85} intensity={0.48} />
          <AuraFlame3D position={[2.8, 0.1, -1.25]} mode="saiyan" scale={0.85} intensity={0.48} />
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            pose="kamehamehaCharge"
            mood="angry"
            position={[-2.8, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="animePowerUp"
            mood="chill"
            position={[2.8, 0, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 8: Blue HUSS Guy Blasts Cyan Beam! */}
        <Sequence layout="none" from={S.s8HussBlast.start} durationInFrames={S.s8HussBlast.end - S.s8HussBlast.start}>
          <BustlingMetroTown mood="night" enableRealShadows showTraffic={false} />
          <AuraFlame3D position={[-2.8, 0.1, -1.25]} mode="angelic" scale={1.05} intensity={0.55} />
          {frame >= T.hussHits[4] - 5 && (
            <LaserBeam3D start={[-1.8, 2.7, 0]} end={[2.2, 2.7, 0]} color="#38bdf8" radius={0.34} />
          )}
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            pose={frame >= T.hussHits[4] - 5 ? 'dramaticPoint' : 'animePowerUp'}
            mood="angry"
            mouthOpen={frame >= T.hussHits[4] ? 0.95 : 0.4}
            position={[-2.8, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
            scale={1.1}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="kamehamehaCharge"
            mood="chill"
            position={[2.8, 0, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 9: EPIC ANIME BEAM CLASH — HUSS vs. ISS! ISS! ISS! */}
        <Sequence layout="none" from={S.s9BeamClash.start} durationInFrames={S.s9BeamClash.end - S.s9BeamClash.start}>
          <BustlingMetroTown mood="night" enableRealShadows showTraffic={false} />
          <AuraFlame3D position={[-3.7, 0.1, -1.25]} mode="angelic" scale={0.95} intensity={0.48} />
          <AuraFlame3D position={[3.7, 0.1, -1.25]} mode="saiyan" scale={1.1} intensity={0.55} />
          <LaserBeam3D start={[-2.5, 2.7, 0]} end={[clashMidX, 2.7, 0]} color="#38bdf8" radius={0.28} />
          <LaserBeam3D start={[2.5, 2.7, 0]} end={[clashMidX, 2.7, 0]} color="#4ade80" radius={frame >= T.issHits[2].frame ? 0.42 : 0.34} />
          <LightningBolt3D start={[clashMidX, 5.8, -0.5]} end={[clashMidX, 2.7, 0]} color="#fde047" thickness={0.11} flickerSeed={3} />
          <LightningBolt3D start={[clashMidX, 0.2, 0.5]} end={[clashMidX, 2.7, 0]} color="#4ade80" thickness={0.11} flickerSeed={7} />
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            pose={frame >= T.issHits[2].frame ? 'recoil' : 'strain'}
            mood={frame >= T.issHits[2].frame ? 'shocked' : 'angry'}
            position={[-3.7, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= T.issHits[2].frame ? 'dramaticPoint' : 'kamehamehaCharge'}
            mood="angry"
            mouthOpen={frame >= T.issHits[2].frame ? 0.9 : 0.3}
            position={[3.7, 0, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={1.12}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 10: EXPLOSION + BLUE BEANIE ROCKETS INTO ORBIT + OVERHEAD CRATER! */}
        <Sequence layout="none" from={S.s10OrbitLaunch.start} durationInFrames={S.s10OrbitLaunch.end - S.s10OrbitLaunch.start}>
          <BustlingMetroTown mood="sunset" enableRealShadows showTraffic={false} />
          <GroundCrackDecal position={[-2.0, 0.03, 0]} startFrame={S.s10OrbitLaunch.start} scale={1.9} />
          <ExplosionBurst3D position={[-2.4, 1.2, 0]} startFrame={S.s10OrbitLaunch.start} durationFrames={55} scale={1.45} />
          <FlyingBlueBeanie3D startFrame={S.s10OrbitLaunch.start + 6} />
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            headwear="messyNoGlasses"
            pose="shockedBackstep"
            mood="shocked"
            position={ragdoll.position}
            rotation={[ragdoll.rotation[0] * 0.25, Math.PI / 2, ragdoll.rotation[2] * 0.25]}
            smoothPhysics
          />
          <AuraFlame3D position={[2.8, 0.1, -1.25]} mode="saiyan" scale={1.0} intensity={0.5} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= 2695 ? 'victorySpin' : 'fingerGuns'}
            mood="chill"
            position={[2.8, 0, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={1.12}
            smoothPhysics
          />
          <WeirdCharacter archetype="WeirdTvGuy" pose="crowdCheer" position={[-2.6, 0, -3.4]} rotation={[0, 0.3, 0]} />
          <WeirdCharacter archetype="SharkBrainrotKid" pose="shockedBackstep" position={[2.6, 0, -3.4]} rotation={[0, -0.3, 0]} />
        </Sequence>

        {/* SCENE 11: NEW KING OF THE TOWN — Whole town celebrates & Blue Guy switches sides! */}
        <Sequence layout="none" from={S.s11NewKingFinale.start} durationInFrames={S.s11NewKingFinale.end - S.s11NewKingFinale.start}>
          <BustlingMetroTown mood="sunset" enableRealShadows showTraffic />
          <WeatherSystem3D mode="confettiStorm" count={48} bounds={[16, 14, 12]} origin={[0, 0, 0]} />
          {/* Aura cleanly behind Mascot so his camel coat & turtleneck are 100% crisp! */}
          <AuraFlame3D position={[-1.4, 0.1, -1.25]} mode="saiyan" scale={0.92} intensity={0.44} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= T.issHits[5].frame ? 'victorySpin' : frame >= T.issHits[4].frame ? 'fingerGuns' : 'flexDoubleBicep'}
            mood="chill"
            mouthOpen={frame >= T.issHits[4].frame && frame <= T.issHits[4].frame + 40 ? 0.8 : 0.08}
            position={[-1.4, 0, 0.5]}
            rotation={[0, 0.24, 0]}
            scale={1.12}
            smoothPhysics
          />
          {/* Humbled Blue Guy NOW WEARING MATCHING SUNGLASSES & SALUTING! */}
          <ModernRobloxCharacter
            {...BLUE_HUSS_PROPS}
            headwear="glassesMessy"
            pose={frame >= 3205 ? 'salute' : 'bowRespect'}
            mood={frame >= T.issHits[5].frame ? 'happy' : 'neutral'}
            mouthOpen={frame >= T.issHits[5].frame ? 0.85 : rivalMouth}
            position={[1.6, 0, -0.4]}
            rotation={[0, -0.28, 0]}
            smoothPhysics
          />
          {/* Cheering Town Citizens cleanly flanking */}
          <ModernRobloxCharacter
            outfitPreset="casualTee"
            headwear="cap"
            primaryColor="#22c55e"
            secondaryColor="#1e293b"
            pose="crowdCheer"
            mood="happy"
            position={[-3.5, 0, -2.2]}
            rotation={[0, 0.45, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            outfitPreset="cozyCardigan"
            headwear="shortQuiff"
            primaryColor="#facc15"
            secondaryColor="#1e293b"
            pose="crowdCheer"
            mood="happy"
            position={[3.5, 0, -2.2]}
            rotation={[0, -0.45, 0]}
            smoothPhysics
          />
        </Sequence>
      </ThreeCanvas>

      {/* ===== 2D VIRAL OVERLAYS & ANIME FX ===== */}
      {frame < 125 && (
        <div
          style={{
            position: 'absolute',
            top: 108,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: interpolate(frame, [0, 10, 105, 125], [0, 1, 1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            pointerEvents: 'none',
            zIndex: 68,
          }}
        >
          <div
            style={{
              background: 'rgba(9, 13, 24, 0.88)',
              border: '2.5px solid rgba(56, 189, 248, 0.92)',
              color: '#f8fafc',
              padding: '12px 28px',
              borderRadius: 999,
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontWeight: 900,
              fontSize: 30,
              letterSpacing: 1.0,
              boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
            }}
          >
            HUSS 🔵 vs. ISS! ISS! ISS! 🐍
          </div>
        </div>
      )}

      {/* Signature Cyan "HUSS!" Popups */}
      {T.hussHits.map((hf, idx) => (
        <SignatureWordPopup
          key={`pop_huss_${idx}`}
          text="HUSS!"
          startFrame={hf}
          durationFrames={44}
          variant="huss"
        />
      ))}

      {/* Signature Golden-Emerald "ISS! ISS! ISS!" Popups */}
      {T.issHits.map((ih, idx) => (
        <SignatureWordPopup
          key={`pop_iss_${idx}`}
          text="ISS! ISS! ISS!"
          startFrame={ih.frame}
          durationFrames={ih.duration}
          variant="iss"
        />
      ))}

      {/* Aura Market CCTV Overlay (Scene 6A) */}
      <CctvTimestampOverlay
        cameraName="CAM-04 // AURA MARKET"
        startFrame={S.s6MarketConfrontation.start}
        endFrame={1505}
      />

      {/* Mascot Awakening Aura Counter & Sigma Edit Beat Flashes */}
      <AuraCounterHUD delta={999999} startFrame={T.issHits[0].frame} durationFrames={130} topPx={105} />
      <SigmaEditFlash beatFrames={[T.issHits[0].frame, T.issHits[1].frame, T.issHits[2].frame, T.issHits[4].frame]} />

      {/* Anime Beam Clash HUD & Sakuga Impact Frames */}
      {frame >= S.s9BeamClash.start && frame < S.s9BeamClash.end && (
        <>
          <MangaSpeedLines mode="radial" opacity={0.32} />
          <PowerScouterHUD
            label="ISS! ISS! ISS! POWER"
            value={scouterValue}
            maxValue={9999}
            overflowThreshold={9999}
          />
        </>
      )}
      <AnimeImpactFrames impactFrame={T.issHits[1].frame} durationFrames={3} accentColor="#4ade80" />
      <AnimeImpactFrames impactFrame={T.issHits[2].frame} durationFrames={4} accentColor="#fde047" />
      <AnimeImpactFrames impactFrame={T.clashExplodeFrame} durationFrames={4} accentColor="#f97316" />

      {/* Clean Top-Safe Finale Victory Banner (zero body overlap!) */}
      <TopVictoryBanner startFrame={T.gtaWinFrame} durationFrames={58} />

      <ChromaticImpactOverlay impactFrames={allImpactFrames} />

      {/* Exact Same Viral 1-2 Word Boxless Captions */}
      <ViralCaptions lines={HUSS_VS_ISS_LINES} maxWordsPerChunk={2} bottom="27%" />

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
