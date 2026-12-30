import React, {useMemo} from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {
  GF_GOGGINS_DURATION,
  GF_GOGGINS_LINES,
  GF_GOGGINS_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/gf_goggins/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {ModernSuburbanTown} from '../locations/ModernSuburbanTown';
import {MoodyNeonBar} from '../locations/MoodyNeonBar';
import {MoonlitBeach} from '../locations/MoonlitBeach';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {
  CinemaCameraRig,
  CinematicLetterbox,
  type CinemaShotCue,
} from '../camera/CinemaCameraRig';
import {
  AuraFlame3D,
  GroundCrackDecal,
  LightningBolt3D,
  WeatherSystem3D,
} from '../vfx/WorldVFX3D';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {
  AnimeImpactFrames,
  MangaSpeedLines,
  MoodColorGrade,
} from '../vfx/ViralOverlays2D';
import {ComicOnomatopoeia} from '../vfx/TextMotionFX';
import {LensPolishOverlay} from '../vfx/LensPolishOverlay';

export const IN_THIS_TOWN_GF_GOGGINS_DURATION = GF_GOGGINS_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const S = GF_GOGGINS_TIMELINE.scenes;

function getActiveMouthOpen(frame: number): number {
  for (const line of GF_GOGGINS_LINES) {
    if (frame >= line.startFrame && frame <= line.endFrame) {
      const arr = VO_RMS[line.id];
      if (!arr || arr.length === 0) return 0.35;
      const idx = Math.min(arr.length - 1, Math.max(0, frame - line.startFrame));
      return arr[idx] ?? 0;
    }
  }
  return 0;
}

function isSpeakingAtFrame(frame: number): boolean {
  for (const line of GF_GOGGINS_LINES) {
    if (frame >= line.startFrame - 6 && frame <= line.endFrame + 8) {
      return true;
    }
  }
  return false;
}

/** Floating cute 3D pink heart above happy couples in Act 1 */
const FloatingHeart3D: React.FC<{position: [number, number, number]; phase?: number}> = ({
  position,
  phase = 0,
}) => {
  const frame = useCurrentFrame();
  const t = frame / 60 + phase;
  const bob = Math.sin(t * 3.2) * 0.22;
  const rotY = t * 1.4;

  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={[0, rotY, 0]}>
      <mesh position={[-0.14, 0.08, 0]}>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshStandardMaterial color="#f43f5e" emissive="#be123c" emissiveIntensity={0.45} roughness={0.3} />
      </mesh>
      <mesh position={[0.14, 0.08, 0]}>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshStandardMaterial color="#f43f5e" emissive="#be123c" emissiveIntensity={0.45} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.09, 0]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.27, 0.36, 12]} />
        <meshStandardMaterial color="#f43f5e" emissive="#be123c" emissiveIntensity={0.45} roughness={0.3} />
      </mesh>
    </group>
  );
};

/** Heavy dark iron 3D Barbell for David Goggins rage lifting */
const HeavyIronBarbell3D: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    {/* Steel bar */}
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.06, 0.06, 4.4, 12]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
    </mesh>
    {/* Heavy cast-iron plates on both ends */}
    {[-1.75, -1.5, 1.5, 1.75].map((px, i) => (
      <mesh key={i} position={[px, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.62, 0.62, 0.16, 18]} />
        <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.45} />
      </mesh>
    ))}
  </group>
);

/** Stormy Midnight City Rooftop (`floorY = 0`) — dark night sky + glowing city skyline (zero daytime sky bug!) */
const StormyNightRooftop: React.FC = () => (
  <group>
    <ambientLight color="#334155" intensity={0.48} />
    <hemisphereLight args={['#1e293b', '#090d16', 0.5]} />
    <directionalLight position={[-10, 22, 12]} color="#93c5fd" intensity={1.35} castShadow />
    <pointLight position={[0, 6.5, 6.5]} color="#fde68a" intensity={18} distance={24} decay={1.4} />
    {/* Dark stormy sky backdrop */}
    <mesh position={[0, 20, -65]}>
      <planeGeometry args={[180, 90]} />
      <meshBasicMaterial color="#070b16" />
    </mesh>
    {/* Concrete rooftop deck */}
    <mesh position={[0, -0.5, 0]} receiveShadow>
      <boxGeometry args={[20, 1, 20]} />
      <meshStandardMaterial color="#1e293b" roughness={0.85} />
    </mesh>
    {/* Rooftop concrete parapet edge */}
    <mesh position={[0, 0.45, -8.8]}>
      <boxGeometry args={[20, 0.9, 0.7]} />
      <meshStandardMaterial color="#334155" roughness={0.8} />
    </mesh>
    {/* Glowing Night City Skyline Towers in Background */}
    {[
      [-14, 11, -30, 5.5, 28],
      [-7.5, 14, -34, 5.0, 34],
      [0, 12, -38, 6.0, 30],
      [8, 15, -33, 5.2, 36],
      [15, 10, -29, 5.5, 26],
    ].map(([bx, by, bz, bw, bh], i) => (
      <group key={i} position={[bx, by - 12, bz]}>
        <mesh>
          <boxGeometry args={[bw, bh, 5]} />
          <meshStandardMaterial color="#0f172a" roughness={0.75} />
        </mesh>
        {/* Warm glowing city window strips */}
        {[-6, -2, 2, 6, 10].map((wy, wi) => (
          <mesh key={wi} position={[0, wy, 2.55]}>
            <planeGeometry args={[bw * 0.68, 0.55]} />
            <meshBasicMaterial color={(i + wi) % 3 === 0 ? '#fde047' : '#38bdf8'} transparent opacity={0.78} />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

/** Discarded camel coat & sunglasses on wet asphalt during Act 3A snapping point */
const DiscardedCoatPile3D: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.14, 0]} rotation={[0.08, 0.4, 0.05]} castShadow receiveShadow>
      <boxGeometry args={[1.55, 0.24, 1.15]} />
      <meshStandardMaterial color="#c28b52" roughness={0.78} />
    </mesh>
    <mesh position={[0.15, 0.26, 0.1]} rotation={[-0.05, -0.3, 0.04]} castShadow>
      <boxGeometry args={[0.95, 0.14, 0.82]} />
      <meshStandardMaterial color="#27272a" roughness={0.8} />
    </mesh>
    {/* Sunglasses resting beside coat */}
    <group position={[-0.95, 0.12, 0.45]} rotation={[0, 0.65, 0]}>
      <mesh position={[-0.18, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.05, 14]} />
        <meshStandardMaterial color="#090d16" metalness={0.7} roughness={0.2} />
      </mesh>
      <mesh position={[0.18, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.05, 14]} />
        <meshStandardMaterial color="#090d16" metalness={0.7} roughness={0.2} />
      </mesh>
    </group>
  </group>
);

/** Crisp cinematic word-highlighted subtitles in the safe bottom zone */
const CinematicSubtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const active = GF_GOGGINS_LINES.find((l) => frame >= l.startFrame && frame <= l.endFrame);
  if (!active) return null;

  const words = active.text.split(' ');
  const progress = Math.max(
    0,
    Math.min(0.999, (frame - active.startFrame) / Math.max(1, active.endFrame - active.startFrame)),
  );
  const activeIdx = Math.floor(progress * words.length);
  const isRage = frame >= S.act3Snap.start && frame < S.act4Sunrise.start;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '10.5%',
        left: '6%',
        right: '6%',
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: 'rgba(6, 10, 20, 0.68)',
          backdropFilter: 'blur(6px)',
          padding: '16px 26px',
          borderRadius: 18,
          border: isRage ? '2px solid rgba(239, 68, 68, 0.55)' : '1.5px solid rgba(255, 255, 255, 0.16)',
          textAlign: 'center',
          lineHeight: 1.28,
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.45)',
        }}
      >
        {words.map((w, idx) => {
          const isCur = idx === activeIdx;
          const highlightColor = isRage ? '#f87171' : '#facc15';
          return (
            <span
              key={idx}
              style={{
                display: 'inline-block',
                marginRight: 14,
                padding: '0 4px',
                fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
                fontWeight: 900,
                fontSize: 40,
                letterSpacing: 0.4,
                color: isCur ? highlightColor : '#f8fafc',
                transform: isCur ? 'scale(1.06)' : 'scale(1)',
                textShadow: '0 3px 10px rgba(0, 0, 0, 0.9)',
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const InThisTownGirlfriendGoggins: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const mouthOpen = getActiveMouthOpen(frame);
  const speaking = isSpeakingAtFrame(frame);

  // Dynamic BGM ducking volumes — EPIC clean silence before "Except me.", then pure uninterrupted drop!
  const dreamcoreVol = useMemo(() => {
    const base = speaking ? 0.22 : 0.34;
    if (frame >= 520) {
      // Cut Dreamcore cleanly right as "Except me." begins so silence builds tension!
      return base * Math.max(0, 1 - (frame - 520) / 14);
    }
    return base;
  }, [frame, speaking]);

  const darkAnthemVol = useMemo(() => {
    const dropFrame = GF_GOGGINS_TIMELINE.darkDropFrame + 4; // 562: pure clean drop right after 4-frame dark breath
    const rel = frame - dropFrame;
    if (rel < 0) return 0;
    const isDropBurst = rel < 90; // First 1.5s of the drop hits at full epic power!
    const isPeakMontage =
      (frame >= S.act3Snap.start && frame < S.act4Sunrise.start) || frame >= 3800;
    const target = isDropBurst
      ? 0.62
      : speaking
        ? isPeakMontage
          ? 0.36
          : 0.30
        : isPeakMontage
          ? 0.58
          : 0.50;
    const fadeIn = Math.min(1, rel / 6); // crisp 0.1s punch-in, zero mud!
    const fadeOut = frame > 3820 ? Math.max(0, 1 - (frame - 3820) / 80) : 1;
    return target * fadeIn * fadeOut;
  }, [frame, speaking]);

  // Camera shot timeline synced 1:1 with GF_GOGGINS_TIMELINE.scenes
  const shots: CinemaShotCue[] = useMemo(
    () => [
      {
        id: 'act1_couples_1',
        preset: 'modernFraming',
        startFrame: S.act1Couples.start,
        endFrame: 260,
        target: [0, 2.3, -1.0],
        distanceScale: 1.62,
      },
      {
        id: 'act1_couples_2',
        preset: 'modernFraming',
        startFrame: 260,
        endFrame: S.act1Couples.end,
        target: [0, 2.35, -1.0],
        distanceScale: 1.52,
      },
      {
        id: 'act1_except_me',
        preset: 'crashZoom',
        startFrame: S.act1ExceptMe.start,
        endFrame: S.act1ExceptMe.end,
        target: [0, 3.05, 0.2],
        distanceScale: 1.46,
      },
      {
        id: 'act2_rain_walk',
        preset: 'modernFraming',
        startFrame: S.act2RainStreet.start,
        endFrame: S.act2RainStreet.end,
        target: [0, 2.35, 0.4],
        distanceScale: 1.32,
      },
      {
        id: 'act2_bar_alone',
        preset: 'dollyZoom',
        startFrame: S.act2Bar.start,
        endFrame: S.act2Bar.end,
        target: [0, 2.7, -0.6],
        distanceScale: 1.15,
      },
      {
        id: 'act2_beach_midnight',
        preset: 'modernFraming',
        startFrame: S.act2Beach.start,
        endFrame: S.act2Beach.end,
        target: [0, 2.4, 0.2],
        distanceScale: 1.28,
      },
      {
        id: 'act3_snap_rage',
        preset: 'orbit360',
        startFrame: S.act3Snap.start,
        endFrame: S.act3Snap.end,
        target: [0, 2.5, 0],
        distanceScale: 1.22,
      },
      {
        id: 'act3_sprint_4am',
        preset: 'handheldChaos',
        startFrame: S.act3Sprint4AM.start,
        endFrame: S.act3Sprint4AM.end,
        target: [0, 2.4, 0.4],
        distanceScale: 1.44,
      },
      {
        id: 'act3_reps',
        preset: 'modernFraming',
        startFrame: S.act3Reps.start,
        endFrame: S.act3Reps.end,
        target: [0, 2.1, 0.2],
        distanceScale: 1.36,
      },
      {
        id: 'act3_rooftop',
        preset: 'lowAngleHero',
        startFrame: S.act3Rooftop.start,
        endFrame: S.act3Rooftop.end,
        target: [0, 2.5, 0],
        distanceScale: 1.32,
      },
      {
        id: 'act4_sunrise',
        preset: 'modernFraming',
        startFrame: S.act4Sunrise.start,
        endFrame: 3810,
        target: [0, 2.35, 0.3],
        distanceScale: 1.15,
      },
      {
        id: 'act4_closeup_shades',
        preset: 'crashZoom',
        startFrame: 3810,
        endFrame: S.act4Sunrise.end,
        target: [0, 3.65, 1.5],
        distanceScale: 0.72,
      },
    ],
    [],
  );

  // Scene flags for lighting/backdrop/post-FX
  const isAct1 = frame < S.act2RainStreet.start;
  const isAct2 = frame >= S.act2RainStreet.start && frame < S.act3Snap.start;
  const isAct3 = frame >= S.act3Snap.start && frame < S.act4Sunrise.start;
  const isAct4 = frame >= S.act4Sunrise.start;
  const is4AM = frame >= S.act3Sprint4AM.start && frame < S.act3Rooftop.start;

  const bgColor = isAct1
    ? '#8ecae6'
    : isAct4
      ? '#f59e0b'
      : frame >= S.act2Bar.start && frame < S.act2Bar.end
        ? '#120d1a'
        : '#080c18';

  const fadeToBlackOpacity = interpolate(frame, [3835, 3900], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // White lightning/drop flash pulse on key Act 3 dramatic cuts (Act 1->2 uses sleek cinematic black breath instead!)
  const flashFrames = [1936, 2820, 3330];
  let flashOpacity = 0;
  for (const ff of flashFrames) {
    const dt = frame - ff;
    if (dt >= 0 && dt < 10) {
      flashOpacity = Math.max(flashOpacity, (1 - dt / 10) * 0.72);
    }
  }
  // Dramatic 6-frame black breath right between "Except me." (558) and the Dark Anthem drop (564)
  const epicDropBlackout = frame >= 558 && frame < 564 ? 1 : frame >= 564 && frame < 574 ? 1 - (frame - 564) / 10 : 0;

  // Per-scene local motion parameters
  const rainWalkDist = Math.max(0, (frame - S.act2RainStreet.start) / 60) * 2.2;
  const beachWalkDist = Math.max(0, (frame - S.act2Beach.start) / 60) * 1.9;
  const sprintDist = Math.max(0, (frame - S.act3Sprint4AM.start) / 60) * 6.8;
  const sunriseWalkDist = Math.max(0, (frame - S.act4Sunrise.start) / 60) * 2.6;

  // Barbell vertical curl height in Act 3C second half (frames 3120..3312)
  const isBarbellHalf = frame >= 3120 && frame < S.act3Reps.end;
  const curlT = (frame - 3120) / 60;
  const curlRep = 0.5 - 0.5 * Math.cos(curlT * 5.8);
  const barbellY = 1.9 + curlRep * 1.45;

  return (
    <AbsoluteFill style={{backgroundColor: bgColor}}>
      {/* ===== AUDIO LAYER ===== */}
      {/* BGM Part 1: Classic Dreamcore (Act 1 up to "Except me.") */}
      <Sequence from={0} durationInFrames={GF_GOGGINS_TIMELINE.darkDropFrame + 12}>
        <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={dreamcoreVol} />
      </Sequence>

      {/* BGM Part 2: qHAfUicdHak Dark Anthem — clean uninterrupted epic drop right after "Except me." */}
      <Sequence
        from={GF_GOGGINS_TIMELINE.darkDropFrame + 4}
        durationInFrames={GF_GOGGINS_DURATION - (GF_GOGGINS_TIMELINE.darkDropFrame + 4)}
      >
        <Audio src={staticFile('audio/gf_goggins/bgm_dark_anthem.mp3')} volume={darkAnthemVol} />
      </Sequence>

      {/* 11 Narration Lines */}
      {GF_GOGGINS_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame + 12}
        >
          <Audio src={staticFile(line.file)} volume={0.96} />
        </Sequence>
      ))}

      {/* Atmospheric & Dramatic Cinema SFX (NO thunder muddying the epic song drop at 558!) */}
      <Sequence from={556} durationInFrames={55}>
        <Audio src={staticFile('audio/gf_goggins/vine_boom.wav')} volume={0.62} />
      </Sequence>
      <Sequence from={S.act2RainStreet.start + 35} durationInFrames={469}>
        <Audio src={staticFile('audio/gf_goggins/rain_ambience.wav')} volume={0.22} />
      </Sequence>
      <Sequence from={S.act2Bar.start} durationInFrames={408}>
        <Audio src={staticFile('audio/gf_goggins/bar_ambience.wav')} volume={0.32} />
      </Sequence>
      <Sequence from={S.act2Beach.start} durationInFrames={450}>
        <Audio src={staticFile('audio/gf_goggins/ocean_waves.wav')} volume={0.38} />
      </Sequence>
      <Sequence from={S.act3Snap.start} durationInFrames={1480}>
        <Audio src={staticFile('audio/gf_goggins/rain_ambience.wav')} volume={0.34} />
      </Sequence>
      <Sequence from={1936} durationInFrames={190}>
        <Audio src={staticFile('audio/gf_goggins/thunder_crack.wav')} volume={0.62} />
      </Sequence>
      {[1936, 2820, 3122, 3330].map((hf) => (
        <Sequence key={`haaaa_${hf}`} from={hf} durationInFrames={132}>
          <Audio src={staticFile('audio/gf_goggins/anime_haaaa_aura.wav')} volume={0.48} />
        </Sequence>
      ))}
      <Sequence from={2820} durationInFrames={110}>
        <Audio src={staticFile('audio/gf_goggins/vine_boom.wav')} volume={0.75} />
      </Sequence>
      {[3020, 3140, 3245].map((cf) => (
        <Sequence key={cf} from={cf} durationInFrames={70}>
          <Audio src={staticFile('audio/gf_goggins/iron_clang.wav')} volume={0.55} />
        </Sequence>
      ))}
      <Sequence from={3330} durationInFrames={190}>
        <Audio src={staticFile('audio/gf_goggins/thunder_crack.wav')} volume={0.65} />
      </Sequence>
      <Sequence from={S.act4Sunrise.start} durationInFrames={240}>
        <Audio src={staticFile('audio/gf_goggins/sunrise_chime.wav')} volume={0.45} />
      </Sequence>
      <Sequence from={3810} durationInFrames={90}>
        <Audio src={staticFile('audio/gf_goggins/vine_boom.wav')} volume={0.55} />
      </Sequence>

      {/* ===== 3D WORLD CANVAS ===== */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 44, near: 0.03, far: 2500, position: [0, 3.6, 13]}}
      >
        <CinemaCameraRig shots={shots} smoothDamping dampingFrames={8} />
        <StudioEnvironmentIBL preset={isAct1 ? 'dayStudio' : isAct4 ? 'sunsetWarm' : 'neonNight'} />

        {/* SCENE 1A: Sunny Town of Happy Couples */}
        <Sequence layout="none" from={S.act1Couples.start} durationInFrames={S.act1Couples.end - S.act1Couples.start}>
          <ModernSuburbanTown mood="day" enableRealShadows />
          {/* Couple 1 (Center-Left, laughing + floating heart, clean spacing) */}
          <ModernRobloxCharacter
            outfitPreset="varsityJacket"
            headwear="shortQuiff"
            primaryColor="#2563eb"
            secondaryColor="#1e293b"
            accentColor="#facc15"
            pose="idle"
            mood="happy"
            position={[-3.2, 0, -0.4]}
            rotation={[0, 0.35, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            outfitPreset="cozyCardigan"
            headwear="messyModern"
            primaryColor="#ec4899"
            secondaryColor="#334155"
            accentColor="#fde047"
            pose="idle"
            mood="laugh"
            position={[-1.05, 0, -0.5]}
            rotation={[0, -0.35, 0]}
            smoothPhysics
          />
          <FloatingHeart3D position={[-2.12, 5.2, -0.45]} phase={0} />

          {/* Couple 2 (Right Sidewalk, chatting cleanly spaced) */}
          <ModernRobloxCharacter
            outfitPreset="streetHoodie"
            headwear="backwardsCap"
            primaryColor="#10b981"
            secondaryColor="#1e293b"
            accentColor="#ffffff"
            pose="idle"
            mood="happy"
            position={[1.35, 0, -1.7]}
            rotation={[0, -0.25, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            outfitPreset="casualTee"
            headwear="grandmaBun"
            primaryColor="#f97316"
            secondaryColor="#1e3a8a"
            accentColor="#fef08a"
            pose="idle"
            mood="laugh"
            position={[3.45, 0, -1.6]}
            rotation={[0, 0.25, 0]}
            smoothPhysics
          />
          <FloatingHeart3D position={[2.4, 5.1, -1.65]} phase={1.7} />
        </Sequence>

        {/* SCENE 1B: "Except me." — Crash Zoom on Official Channel Mascot Alone */}
        <Sequence layout="none" from={S.act1ExceptMe.start} durationInFrames={S.act1ExceptMe.end - S.act1ExceptMe.start}>
          <ModernSuburbanTown mood="day" enableRealShadows />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="idle"
            mood="deadpan"
            mouthOpen={mouthOpen}
            position={[0, 0, 0.2]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 2A: Rainy Night Street — Completely Empty Street, Total Solitude */}
        <Sequence layout="none" from={S.act2RainStreet.start} durationInFrames={S.act2RainStreet.end - S.act2RainStreet.start}>
          <ModernSuburbanTown mood="night" enableRealShadows />
          <WeatherSystem3D mode="rain" count={150} bounds={[24, 16, 16]} origin={[0, 0, -4.5]} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="walk"
            mood="sad"
            mouthOpen={0}
            headLookAtPitch={0.18}
            autoGaitDistance={rainWalkDist}
            autoGaitSpeed={2.2}
            position={[0, 0, 0.4]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 2B: Moody Neon Bar — Alone at Counter, Empty Tables Behind */}
        <Sequence layout="none" from={S.act2Bar.start} durationInFrames={S.act2Bar.end - S.act2Bar.start}>
          <MoodyNeonBar />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="idle"
            mood="sad"
            mouthOpen={0}
            headLookAtPitch={0.22}
            position={[0, 0, 0.55]}
            rotation={[0, -0.35, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 2C: Midnight Moonlit Beach — Cold Ocean, Total Solitude */}
        <Sequence layout="none" from={S.act2Beach.start} durationInFrames={S.act2Beach.end - S.act2Beach.start}>
          <MoonlitBeach />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="walk"
            mood="sad"
            mouthOpen={0}
            headLookAtYaw={0.22}
            autoGaitDistance={beachWalkDist}
            autoGaitSpeed={1.9}
            position={[0, 0, 0.3]}
            rotation={[0, 0.18, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 3A: The Snapping Point — Shirt & Sunglasses Off -> GOLDEN ANIME HAAAA! RAGE */}
        <Sequence layout="none" from={S.act3Snap.start} durationInFrames={S.act3Snap.end - S.act3Snap.start}>
          <ModernSuburbanTown mood="night" enableRealShadows />
          <WeatherSystem3D mode="rain" count={160} bounds={[24, 16, 16]} origin={[0, 0, -4.5]} />
          <DiscardedCoatPile3D position={[2.35, 0, 0.8]} />
          <AuraFlame3D position={[0, 0.1, -1.25]} mode="saiyan" scale={0.95} intensity={0.75} />
          {frame >= 1934 && frame <= 1954 && (
            <LightningBolt3D start={[-3.2, 22, -4]} end={[-1.4, 0, -2.5]} color="#fde047" />
          )}
          {frame >= 2110 && frame <= 2128 && (
            <LightningBolt3D start={[4.5, 22, -5]} end={[2.8, 0, -3.5]} color="#f97316" />
          )}
          <ModernRobloxCharacter
            outfitPreset="shirtless"
            headwear="messyNoGlasses"
            secondaryColor="#18181b"
            skinColor="#F2CCA8"
            pose="animePowerUp"
            mood="angry"
            mouthOpen={Math.max(mouthOpen, frame >= 1936 && frame <= 1995 ? 0.92 : 0)}
            position={[0, 0, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 3B: 4:00 AM Freezing Rain Sprint ("WHO'S GONNA CARRY THE BOATS?!") */}
        <Sequence layout="none" from={S.act3Sprint4AM.start} durationInFrames={S.act3Sprint4AM.end - S.act3Sprint4AM.start}>
          <ModernSuburbanTown mood="night" enableRealShadows />
          <WeatherSystem3D mode="rain" count={180} bounds={[24, 16, 16]} origin={[0, 0, -4.5]} />
          <AuraFlame3D position={[0, 0.1, -1.25]} mode="saiyan" scale={0.85} intensity={0.62} />
          {frame >= 2818 && frame <= 2840 && (
            <LightningBolt3D start={[2.4, 22, -6]} end={[0.8, 0, -4]} color="#fde047" />
          )}
          <ModernRobloxCharacter
            outfitPreset="shirtless"
            headwear="messyNoGlasses"
            secondaryColor="#18181b"
            skinColor="#F2CCA8"
            pose="run"
            mood="angry"
            mouthOpen={Math.max(mouthOpen, frame >= 2820 && frame <= 2875 ? 0.95 : 0)}
            autoGaitDistance={sprintDist}
            autoGaitSpeed={6.8}
            position={[0, 0, 0.35]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 3C: Brutal Rain Push-Ups & Heavy Iron Barbell Reps */}
        <Sequence layout="none" from={S.act3Reps.start} durationInFrames={S.act3Reps.end - S.act3Reps.start}>
          <ModernSuburbanTown mood="night" enableRealShadows />
          <WeatherSystem3D mode="rain" count={160} bounds={[24, 16, 16]} origin={[0, 0, -4.5]} />
          <GroundCrackDecal position={[0, 0.02, 0.2]} scale={1.35} />
          <AuraFlame3D position={[0, 0.1, isBarbellHalf ? -1.25 : -2.1]} mode="saiyan" scale={0.85} intensity={0.65} />
          <ModernRobloxCharacter
            outfitPreset="shirtless"
            headwear="messyNoGlasses"
            secondaryColor="#18181b"
            skinColor="#F2CCA8"
            pose={isBarbellHalf ? 'barbellCurlRage' : 'pushUpLoop'}
            mood="angry"
            mouthOpen={Math.max(mouthOpen, frame >= 3122 && frame <= 3175 ? 0.9 : 0)}
            position={[0, 0, 0.2]}
            rotation={[0, isBarbellHalf ? 0.1 : 1.15, 0]}
            smoothPhysics
          />
          {isBarbellHalf && <HeavyIronBarbell3D position={[0, barbellY, 0.88]} />}
        </Sequence>

        {/* SCENE 3D: Stormy Midnight City Rooftop Climax (Dark Sky + Glowing Skyline!) */}
        <Sequence layout="none" from={S.act3Rooftop.start} durationInFrames={S.act3Rooftop.end - S.act3Rooftop.start}>
          <StormyNightRooftop />
          <WeatherSystem3D mode="rain" count={160} bounds={[24, 16, 16]} origin={[0, 0, -4.5]} />
          <AuraFlame3D position={[0, 0.1, -1.35]} mode="saiyan" scale={1.1} intensity={0.82} />
          {frame >= 3328 && frame <= 3354 && (
            <LightningBolt3D start={[-4.0, 24, -6]} end={[-2.2, 0, -4]} color="#fde047" />
          )}
          {frame >= 3460 && frame <= 3482 && (
            <LightningBolt3D start={[3.8, 24, -5]} end={[2.0, 0, -3]} color="#f97316" />
          )}
          <ModernRobloxCharacter
            outfitPreset="shirtless"
            headwear="messyNoGlasses"
            secondaryColor="#18181b"
            skinColor="#F2CCA8"
            pose="animePowerUp"
            mood="angry"
            mouthOpen={Math.max(mouthOpen, frame >= 3330 && frame <= 3395 ? 0.95 : 0)}
            position={[0, 0, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 4: Golden Sunrise Peak Ending — Iconic Mascot Returns Unstoppable */}
        <Sequence layout="none" from={S.act4Sunrise.start} durationInFrames={S.act4Sunrise.end - S.act4Sunrise.start}>
          <ModernSuburbanTown mood="sunset" enableRealShadows />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="walk"
            mood="chill"
            mouthOpen={mouthOpen * 0.65}
            autoGaitDistance={sunriseWalkDist}
            autoGaitSpeed={2.6}
            position={[0, 0, 0.35 + Math.min(1.1, (frame - S.act4Sunrise.start) / 240)]}
            smoothPhysics
          />
          {/* Passing couple stops and stares in awe at his aura */}
          <ModernRobloxCharacter
            outfitPreset="varsityJacket"
            headwear="shortQuiff"
            primaryColor="#2563eb"
            secondaryColor="#1e293b"
            pose="idle"
            mood="shocked"
            headLookAtYaw={0.65}
            position={[-3.45, 0, -1.6]}
            rotation={[0, 0.85, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            outfitPreset="cozyCardigan"
            headwear="messyModern"
            primaryColor="#ec4899"
            secondaryColor="#334155"
            pose="idle"
            mood="shocked"
            headLookAtYaw={-0.65}
            position={[3.45, 0, -1.4]}
            rotation={[0, -0.85, 0]}
            smoothPhysics
          />
        </Sequence>
      </ThreeCanvas>

      {/* ===== 2D CINEMA POST-FX & OVERLAYS ===== */}
      {isAct2 && <MoodColorGrade preset="dramaticNoir" intensity={0.62} />}
      {isAct3 && <MoodColorGrade preset="redAlertPulse" intensity={0.34} />}
      <LensPolishOverlay
        preset={isAct4 ? 'warmSun' : 'subtleFilm'}
        sunPosPct={isAct4 ? [78, 16] : [50, 20]}
        intensity={isAct4 ? 0.82 : 0.45}
      />

      <ChromaticImpactOverlay impactFrames={[558, 1936, 2820, 3020, 3122, 3245, 3330]} />
      <CinematicLetterbox startFrame={S.act2RainStreet.start} endFrame={GF_GOGGINS_DURATION} barPercent={4.8} />

      {/* Anime "HAAAA!!" Power-Up Sakuga FX (Radial Speed Lines + Impact Frames + Kinetic "HAAAA!!") */}
      {isAct3 && <MangaSpeedLines mode="radial" color="#fef08a" opacity={0.34} />}
      <AnimeImpactFrames impactFrame={1936} durationFrames={3} accentColor="#facc15" />
      <AnimeImpactFrames impactFrame={2820} durationFrames={3} accentColor="#ef4444" />
      <AnimeImpactFrames impactFrame={3122} durationFrames={3} accentColor="#facc15" />
      <AnimeImpactFrames impactFrame={3330} durationFrames={4} accentColor="#ef4444" />
      <ComicOnomatopoeia word="HAAAA!!" startFrame={1938} durationFrames={44} x={540} y={290} rotateDeg={-9} color="#facc15" fontSize={124} />
      <ComicOnomatopoeia word="HAAAA!!" startFrame={2822} durationFrames={42} x={540} y={290} rotateDeg={8} color="#facc15" fontSize={126} />
      <ComicOnomatopoeia word="HAAAA!!" startFrame={3124} durationFrames={42} x={540} y={290} rotateDeg={-7} color="#facc15" fontSize={120} />
      <ComicOnomatopoeia word="HAAAA!!" startFrame={3332} durationFrames={48} x={540} y={290} rotateDeg={-10} color="#facc15" fontSize={132} />

      {/* Viral Opening Hook Pill (First 2.5s retention lock!) */}
      {frame < 155 && (
        <div
          style={{
            position: 'absolute',
            top: 112,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: interpolate(frame, [0, 12, 130, 155], [0, 1, 1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              background: 'rgba(9, 13, 24, 0.84)',
              border: '2px solid rgba(250, 204, 21, 0.85)',
              color: '#f8fafc',
              padding: '12px 28px',
              borderRadius: 999,
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontWeight: 900,
              fontSize: 30,
              letterSpacing: 1.0,
              boxShadow: '0 10px 28px rgba(0, 0, 0, 0.4)',
            }}
          >
            POV: EVERYONE HAS A GF EXCEPT YOU
          </div>
        </div>
      )}

      {/* Minimal 04:00 AM David Goggins HUD badge during Act 3B/3C */}
      {is4AM && (
        <div
          style={{
            position: 'absolute',
            top: 122,
            left: 56,
            padding: '10px 20px',
            borderRadius: 12,
            background: 'rgba(9, 13, 24, 0.78)',
            border: '2px solid rgba(239, 68, 68, 0.75)',
            color: '#f8fafc',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontWeight: 900,
            fontSize: 28,
            letterSpacing: 1.8,
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
          }}
        >
          ● 04:00 AM · STAY HARD
        </div>
      )}

      {/* Epic 6-frame black breath right before the Dark Anthem drop at 562 */}
      {epicDropBlackout > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#000000',
            opacity: epicDropBlackout,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* White Lightning / Drop Flash */}
      {flashOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#ffffff',
            opacity: flashOpacity,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Crisp Safe-Zone Subtitles */}
      <CinematicSubtitles />

      {/* Smooth Fade to Pure Black (64.0s - 65.0s) */}
      {fadeToBlackOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#000000',
            opacity: fadeToBlackOpacity,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
