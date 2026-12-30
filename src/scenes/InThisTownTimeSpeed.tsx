import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {RobloxSkybox} from '../components/RobloxSkybox';
import {CinemaLighting, type CinemaLightingPreset} from '../lighting/CinemaLighting';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {AudioDirector} from '../audio/AudioDirector';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {ComicCalloutLayer, type CalloutCue} from '../components/ComicCallout';
import {CyberpunkNeonAlley, CrowdSpawner} from '../locations';
import {UFO3D} from '../props/Vehicles3D';
import {useBuildingWindowTexture, useRobloxStudTexture} from '../materials/ShadersV5';
import {
  BlockySpaceship3D,
  BowtiePigeon3D,
  BrickClockTower,
  DuctTapeX3D,
  FireHydrant3D,
  GiantHotDog3D,
  LockInDesk3D,
  NeonParrot3D,
  RedLegoBrick3D,
  RocketWheelchair3D,
  SteamingCoffeeCafe3D,
  TimeSpeedHUD,
  TopHatTRex3D,
  WizardBeardOverlay3D,
  type SpeedTier,
} from '../components/TimeSpeedProps';
import {
  ExplosionBurst3D,
  GlitchRGBOverlay,
  ImpactFlashOverlay,
  MangaSpeedLines,
  PortalVortex3D,
  ShockwaveRing,
  WeatherSystem3D,
} from '../vfx';
import {TS_TIMELINE as T} from '../timeline';

export const TIME_SPEED_DURATION = T.durationInFrames; // 2340 (39.0s @ 60 FPS)

const SHOTS: CinemaShotCue[] = [
  // Scene 1: Centered Narrator in Quiet Town (ZERO left-edge face crop, ZERO cropped NPC)
  {
    id: 'ts_s1',
    preset: 'lowAngleHero',
    startFrame: T.s1Start,
    endFrame: T.s2Start,
    target: [0, 3.0, 0.5],
    autoFrameSubjectHeight: 7.8,
    autoFrameFillRatio: 0.54,
  },
  // Scene 2: Chad & Fire Hydrant (clean side framing showing full hydrant + grounded feet)
  {
    id: 'ts_s2',
    preset: 'trackingSideScroll',
    startFrame: T.s2Start,
    endFrame: T.s3Start,
    target: [0.6, 2.8, 0.55],
    autoFrameSubjectHeight: 7.6,
    autoFrameFillRatio: 0.52,
  },
  // Scene 3: 2x Speed Town (clear wide shot of clock tower + distant running crowd)
  {
    id: 'ts_s3',
    preset: 'lowAngleHero',
    startFrame: T.s3Start,
    endFrame: T.s4Start,
    target: [0, 4.2, -3.5],
    distanceScale: 1.75,
  },
  // Scene 4: Toby & Stylized Pigeon on Park Bench (no clipping, crisp framing)
  {
    id: 'ts_s4',
    preset: 'lowAngleHero',
    startFrame: T.s4Start,
    endFrame: T.s5Start,
    target: [0.55, 2.6, 0.35],
    autoFrameSubjectHeight: 7.8,
    autoFrameFillRatio: 0.52,
  },
  // Scene 5: Instant 90-Year-Old Toby + Steaming Coffee Cafe
  {
    id: 'ts_s5',
    preset: 'dutchAngleTension',
    startFrame: T.s5Start,
    endFrame: T.s6Start,
    target: [0.6, 2.8, 0.6],
    autoFrameSubjectHeight: 8.2,
    autoFrameFillRatio: 0.5,
  },
  // Scene 6: Narrator Clean Desk + Duct Tape X (NO leftover pigeon/gold object!)
  {
    id: 'ts_s6',
    preset: 'lowAngleHero',
    startFrame: T.s6Start,
    endFrame: T.s7Start,
    target: [0, 3.0, 0.8],
    autoFrameSubjectHeight: 8.0,
    autoFrameFillRatio: 0.52,
  },
  // Scene 7: Mayor Barnaby Firmly Grounded on Steps with Properly Oriented Megaphone
  {
    id: 'ts_s7',
    preset: 'handheldChaos',
    startFrame: T.s7Start,
    endFrame: T.s8Start,
    target: [0, 3.6, 0.4],
    shakeScale: 0.35,
    autoFrameSubjectHeight: 8.0,
    autoFrameFillRatio: 0.52,
  },
  // Scene 8: 1,000x Sci-Fi Future Town (wide vibrant skyline + transforming spaceships)
  {
    id: 'ts_s8',
    preset: 'lowAngleHero',
    startFrame: T.s8Start,
    endFrame: T.s9Start,
    target: [0, 8.2, -6.5],
    distanceScale: 2.35,
  },
  // Scene 9: Full Blocky Parrot Perched Cleanly ON TOP of Neon Clock Tower Spire!
  {
    id: 'ts_s9',
    preset: 'lowAngleHero',
    startFrame: T.s9Start,
    endFrame: T.s10Start,
    target: [0, 20.0, -6.5],
    distanceScale: 1.55,
  },
  // Scene 10a: Bright Golden Solar Supernova Burst
  {
    id: 'ts_s10_sun',
    preset: 'lowAngleHero',
    startFrame: T.s10Start,
    endFrame: T.dinoRebootFrame,
    target: [0, 12.0, -14],
    distanceScale: 1.85,
  },
  // Scene 10b: Clean Prehistoric Top-Hat T-Rex Reboot (NO lingering glitch bars!)
  {
    id: 'ts_s10_dino',
    preset: 'trackingSideScroll',
    startFrame: T.dinoRebootFrame,
    endFrame: T.secondRebootFrame,
    target: [0, 3.6, 0],
    distanceScale: 2.3,
  },
  // Scene 10c: Clean Snap Back to Peaceful Sunny Town
  {
    id: 'ts_s10_back',
    preset: 'lowAngleHero',
    startFrame: T.secondRebootFrame,
    endFrame: T.s11Start,
    target: [0, 3.6, -2.5],
    distanceScale: 1.65,
  },
  // Scene 11a: Relieved Smile (ZERO leftover duct tape!)
  {
    id: 'ts_s11_walk',
    preset: 'lowAngleHero',
    startFrame: T.s11Start,
    endFrame: T.legoStepFrame - 18,
    target: [0, 3.0, 0.5],
    autoFrameSubjectHeight: 7.8,
    autoFrameFillRatio: 0.54,
  },
  // Scene 11b: Clean Side-3/4 Low Shot of Sneaker Stepping Cleanly ON TOP of Red Lego Brick
  {
    id: 'ts_s11_lego',
    preset: 'trackingSideScroll',
    startFrame: T.legoStepFrame - 18,
    endFrame: T.s12Start,
    target: [0.35, 1.55, 0.85],
    distanceScale: 1.15,
  },
  // Scene 12: Silent Pre-Scream Close-Up (pulled slightly back so HUD at top: 84px NEVER covers face!)
  {
    id: 'ts_s12_inhale',
    preset: 'microEyeCloseUp',
    startFrame: T.s12Start,
    endFrame: T.outroStart,
    target: [0, 4.3, 0.5],
    distanceScale: 1.82,
  },
  // Outro: Hyper-Warp ∞x Scream (head cleanly below top HUD!)
  {
    id: 'ts_outro',
    preset: 'microEyeCloseUp',
    startFrame: T.outroStart,
    endFrame: TIME_SPEED_DURATION,
    target: [0, 4.3, 0.5],
    distanceScale: 1.88,
    shakeScale: 0.9,
  },
];

const CAPTIONS: CaptionCue[] = T.lines.map((line) => ({
  text: line.text,
  startFrame: line.startFrame,
  endFrame: line.endFrame,
  words: line.words.map((w) => ({...w, color: '#FFE600'})),
}));

const HUSS_CALLOUTS: CalloutCue[] = T.hussHits.map((h) => ({
  text: 'HUSS!',
  startFrame: h.startFrame,
  durationFrames: h.durationFrames,
  x: 540,
  y: h.index === 5 ? 290 : 440,
  rotateDeg: h.index % 2 === 0 ? 9 : -10,
  color: '#FFE600',
}));

/** Vibrant, Alive Roblox Town Street with Drifting Clouds, Swaying Multi-Tier Trees & Glowing Windows */
const VibrantTownStreet: React.FC<{
  clockAngle: number;
  seasonTint?: 'spring' | 'autumn' | 'winter';
  sunPhase?: number;
  isNight?: boolean;
}> = ({clockAngle, seasonTint = 'spring', sunPhase = 0.35, isNight = false}) => {
  const frame = useCurrentFrame();
  const roadTex = useRobloxStudTexture(seasonTint === 'winter' ? '#e2e8f0' : '#475569', 18, 18);
  const sidewalkTex = useRobloxStudTexture(seasonTint === 'winter' ? '#f8fafc' : '#cbd5e1', 16, 4);
  const bldgTexA = useBuildingWindowTexture(
    isNight ? '#1e3a8a' : '#2563eb',
    isNight ? '#fde047' : '#fef08a',
    isNight ? '#fb923c' : '#bae6fd',
  );
  const bldgTexB = useBuildingWindowTexture(
    isNight ? '#14532d' : '#16a34a',
    isNight ? '#fde047' : '#fef08a',
    '#ffffff',
  );
  const bldgTexC = useBuildingWindowTexture(
    isNight ? '#7c2d12' : '#ea580c',
    '#fde047',
    '#fef9c3',
  );

  const sunAngle = sunPhase * Math.PI;
  const sunX = Math.cos(sunAngle) * -18;
  const sunY = Math.max(5, Math.sin(sunAngle) * 20 + 5);
  const treeLeafColor =
    seasonTint === 'autumn' ? '#ea580c' : seasonTint === 'winter' ? '#f8fafc' : '#22c55e';
  const swayZ = Math.sin(frame * 0.06) * 0.05;

  return (
    <group>
      <RobloxSkybox mode={isNight ? 'night' : sunPhase > 0.72 ? 'sunset' : 'day'} />
      {/* Sun / Moon orb with soft halo */}
      <group position={[sunX, sunY, -26]}>
        <mesh>
          <sphereGeometry args={[2.3, 14, 14]} />
          <meshBasicMaterial color={isNight ? '#e2e8f0' : '#fde047'} />
        </mesh>
        <mesh>
          <sphereGeometry args={[3.3, 14, 14]} />
          <meshBasicMaterial
            color={isNight ? '#93c5fd' : '#fef08a'}
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>
      </group>
      {/* Drifting fluffy blocky clouds */}
      {[-12, 6, 20].map((cx, idx) => {
        const driftX = ((cx + frame * 0.03 + 28) % 56) - 28;
        return (
          <group key={idx} position={[driftX, 19 + (idx % 2) * 2.5, -22 - idx * 2]}>
            <mesh>
              <boxGeometry args={[5.5, 1.4, 2.6]} />
              <meshBasicMaterial color={isNight ? '#475569' : '#ffffff'} transparent opacity={0.85} />
            </mesh>
            <mesh position={[1.4, 0.9, 0]}>
              <boxGeometry args={[3.2, 1.1, 2.2]} />
              <meshBasicMaterial color={isNight ? '#475569' : '#ffffff'} transparent opacity={0.85} />
            </mesh>
          </group>
        );
      })}
      {/* Street & Sidewalk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial map={roadTex} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.04, 0.5]} receiveShadow>
        <boxGeometry args={[90, 0.08, 7.5]} />
        <meshStandardMaterial map={sidewalkTex} roughness={0.72} />
      </mesh>
      {/* Central Brick Clock Tower */}
      <BrickClockTower position={[0, 0, -13.5]} clockAngle={clockAngle} />
      {/* Colorful 3-story town buildings cleanly framed left & right */}
      <mesh position={[-11.0, 6.5, -12.5]} castShadow>
        <boxGeometry args={[6.8, 13, 6.5]} />
        <meshStandardMaterial map={bldgTexA} roughness={0.55} />
      </mesh>
      <mesh position={[11.0, 7.2, -12.5]} castShadow>
        <boxGeometry args={[6.8, 14.4, 6.5]} />
        <meshStandardMaterial map={bldgTexB} roughness={0.55} />
      </mesh>
      <mesh position={[-18.0, 5.5, -15.5]} castShadow>
        <boxGeometry args={[6, 11, 6]} />
        <meshStandardMaterial map={bldgTexC} roughness={0.55} />
      </mesh>
      {/* Clean stylized swaying multi-tier trees safely outside building edges (ZERO floating green rect!) */}
      {[-7.4, 7.4].map((tx, i) => (
        <group key={i} position={[tx, 0.08, -7.2]}>
          <mesh position={[0, 1.6, 0]} castShadow>
            <boxGeometry args={[0.7, 3.2, 0.7]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <group position={[0, 3.2, 0]} rotation={[0, 0, swayZ * (i === 0 ? 1 : -1)]}>
            <mesh position={[0, 1.0, 0]} castShadow>
              <boxGeometry args={[2.6, 2.0, 2.6]} />
              <meshStandardMaterial color={treeLeafColor} />
            </mesh>
            <mesh position={[0, 2.4, 0]} castShadow>
              <boxGeometry args={[1.6, 1.2, 1.6]} />
              <meshStandardMaterial color={treeLeafColor} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
};

/** Prehistoric Jungle Backdrop for Scene 10b Top-Hat T-Rex Reboot */
const PrehistoricJungleTown: React.FC = () => {
  const grassTex = useRobloxStudTexture('#16a34a', 16, 16);
  return (
    <group>
      <RobloxSkybox mode="day" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial map={grassTex} roughness={0.8} />
      </mesh>
      {[-7.5, 7.5, -12, 12].map((px, i) => (
        <group key={i} position={[px, 0, -7.5 - (i % 2) * 4]}>
          <mesh position={[0, 3.5, 0]} rotation={[0, 0, i % 2 === 0 ? 0.14 : -0.14]} castShadow>
            <boxGeometry args={[0.9, 7.2, 0.9]} />
            <meshStandardMaterial color="#92400e" />
          </mesh>
          <mesh position={[0, 7.2, 0]} castShadow>
            <boxGeometry args={[4.8, 0.7, 1.4]} />
            <meshStandardMaterial color="#22c55e" />
          </mesh>
          <mesh position={[0, 7.2, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
            <boxGeometry args={[4.8, 0.7, 1.4]} />
            <meshStandardMaterial color="#16a34a" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const InThisTownTimeSpeed: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const speedTier: SpeedTier =
    frame >= T.outroStart
      ? '∞x'
      : frame >= T.s11Start
        ? '1x'
        : frame >= T.huss4Frame
          ? '999,999,999x'
          : frame >= T.huss3Frame
            ? '1,000x'
            : frame >= T.huss2Frame
              ? '10x'
              : frame >= T.huss1Frame
                ? '2x'
                : '1x';

  const isS1 = frame < T.s2Start;
  const isS2 = frame >= T.s2Start && frame < T.s3Start;
  const isS3 = frame >= T.s3Start && frame < T.s4Start;
  const isS4 = frame >= T.s4Start && frame < T.s5Start;
  const isS5 = frame >= T.s5Start && frame < T.s6Start;
  const isS6 = frame >= T.s6Start && frame < T.s7Start;
  const isS7 = frame >= T.s7Start && frame < T.s8Start;
  const isS8 = frame >= T.s8Start && frame < T.s9Start;
  const isS9 = frame >= T.s9Start && frame < T.s10Start;
  const isS10Sun = frame >= T.s10Start && frame < T.dinoRebootFrame;
  const isS10Dino = frame >= T.dinoRebootFrame && frame < T.secondRebootFrame;
  const isS10Back = frame >= T.secondRebootFrame && frame < T.s11Start;
  const isS11 = frame >= T.s11Start && frame < T.s12Start;
  const isS12 = frame >= T.s12Start && frame < T.outroStart;
  const isOutro = frame >= T.outroStart;

  const clockAngle =
    speedTier === '1x'
      ? Math.floor(frame / 60) * 0.12
      : speedTier === '2x'
        ? (frame / 60) * 1.4
        : speedTier === '10x'
          ? (frame / 60) * 7.5
          : (frame / 60) * 24.0;

  // Scene 2: Chad walks cleanly up to hydrant edge (x = 0.25) without clipping into hydrant at x = 1.55
  const chadX =
    frame < T.hydrantStubFrame
      ? -1.6 + ((frame - T.s2Start) / Math.max(1, T.hydrantStubFrame - T.s2Start)) * 1.85
      : 0.25;
  const chadHopY =
    frame >= T.hydrantStubFrame ? Math.abs(Math.sin((frame - T.hydrantStubFrame) * 0.42)) * 0.75 : 0;

  // Scene 5: Crisp fast-forward day/night cycle with warm lit windows (NOT muddy dark!)
  const isS5Night = isS5 && Math.floor((frame - T.s5Start) / 36) % 2 === 1;
  const beardGrowth = isS5 ? Math.min(1, Math.max(0, (frame - T.s5Start) / 85)) : 0;

  // Scene 6: Vivid seasonal cycling
  const s6Cycle = isS6 ? Math.floor((frame - T.s6Start) / 42) % 3 : 0;
  const seasonTint: 'spring' | 'autumn' | 'winter' =
    s6Cycle === 1 ? 'autumn' : s6Cycle === 2 ? 'winter' : 'spring';

  // Scene 8: Smooth spaceship launch & evolution progress
  const s8Prog = isS8 ? Math.min(1, (frame - T.s8Start) / 150) : 0;

  // Scene 10a: Solar flare inflation
  const sunInflate = isS10Sun
    ? 1 + Math.min(1, (frame - T.s10Start) / Math.max(1, T.sunPopFrame - T.s10Start)) * 2.4
    : 1;

  // Scene 11: Clean walk & step right ON TOP of red Lego brick (y = 0.44) — ZERO clipping!
  const steppedLego = frame >= T.legoStepFrame;
  const heroS11X = steppedLego
    ? 0.32
    : -0.75 + ((frame - T.s11Start) / Math.max(1, T.legoStepFrame - T.s11Start)) * 1.07;

  // Crisp brief glitch bursts ONLY (never lingering over T-Rex!)
  const glitchActive =
    (frame >= T.huss4Frame && frame < T.huss4Frame + 14) ||
    (frame >= T.dinoRebootFrame && frame < T.dinoRebootFrame + 10) ||
    (isOutro && frame < T.outroStart + 28);

  const fadeAlpha =
    frame >= T.fadeOutStartFrame
      ? Math.min(1, (frame - T.fadeOutStartFrame) / Math.max(1, TIME_SPEED_DURATION - T.fadeOutStartFrame))
      : 0;

  const lightingPreset: CinemaLightingPreset =
    isS8 || isS9
      ? 'neonArena'
      : isS5Night
        ? 'neonArena'
        : isOutro
          ? 'redAlertSiren'
          : 'sunnyCartoon';

  return (
    <AbsoluteFill style={{backgroundColor: '#020617'}}>
      {/* Dreamcore (Roblox Nostalgia) BGM with Smooth Ducking & Subtle Swells + Broadcast VO + Crisp SFX */}
      <AudioDirector
        manifest={{
          bgmTracks: [
            {
              src: 'audio/time_speed/bgm_dc_1x.wav',
              startFrame: 0,
              durationInFrames: T.huss1Frame,
              baseVolume: 0.34,
              duckedVolume: 0.14,
            },
            {
              src: 'audio/time_speed/bgm_dc_2x.wav',
              startFrame: T.huss1Frame,
              durationInFrames: Math.max(1, T.huss2Frame - T.huss1Frame),
              baseVolume: 0.36,
              duckedVolume: 0.15,
            },
            {
              src: 'audio/time_speed/bgm_dc_10x.wav',
              startFrame: T.huss2Frame,
              durationInFrames: Math.max(1, T.huss3Frame - T.huss2Frame),
              baseVolume: 0.38,
              duckedVolume: 0.16,
            },
            {
              src: 'audio/time_speed/bgm_dc_1000x.wav',
              startFrame: T.huss3Frame,
              durationInFrames: Math.max(1, T.huss4Frame - T.huss3Frame),
              baseVolume: 0.4,
              duckedVolume: 0.16,
            },
          ],
          voClips: T.lines.map((l) => ({
            src: l.src,
            startFrame: l.startFrame,
            durationInFrames: Math.max(10, l.endFrame - l.startFrame + 6),
            rmsPerFrame: l.rmsPerFrame,
            volume: 1.0,
          })),
          sfxClips: [
            {src: 'audio/time_speed/sfx_hydrant_thud.wav', startFrame: T.hydrantStubFrame, volume: 0.85},
            {src: 'audio/time_speed/sfx_clock_fast.wav', startFrame: T.s3Start, durationInFrames: 180, volume: 0.45},
            {src: 'audio/time_speed/sfx_sneeze.wav', startFrame: T.sneezeFrame, volume: 0.85},
            {src: 'audio/time_speed/sfx_tape_rip.wav', startFrame: T.tapeSlapFrame, volume: 0.8},
            {src: 'audio/time_speed/sfx_megaphone_chirp.wav', startFrame: T.megaTripFrame, volume: 0.72},
            {src: 'audio/height_bank/sfx_vine_boom.wav', startFrame: T.huss3Frame, volume: 0.88},
            {src: 'audio/time_speed/sfx_spaceship_whoosh.wav', startFrame: T.s8Start + 40, volume: 0.75},
            {src: 'audio/height_bank/sfx_vine_boom.wav', startFrame: T.huss4Frame, volume: 0.9},
            {src: 'audio/time_speed/sfx_cosmic_pop.wav', startFrame: T.sunPopFrame, volume: 0.85},
            {src: 'audio/time_speed/sfx_dino_roar.wav', startFrame: T.dinoRebootFrame + 8, volume: 0.82},
            {src: 'audio/time_speed/sfx_reboot_chime.wav', startFrame: T.secondRebootFrame, volume: 0.78},
            {src: 'audio/time_speed/sfx_bird_chirp.wav', startFrame: T.s11Start + 12, volume: 0.65},
            {src: 'audio/time_speed/sfx_lego_crunch.wav', startFrame: T.legoStepFrame, volume: 0.9},
            {src: 'audio/time_speed/sfx_inhale_gasp.wav', startFrame: T.s12Start + 4, volume: 0.84},
            {src: 'audio/height_bank/sfx_vine_boom.wav', startFrame: T.huss5Frame, volume: 0.92},
            {src: 'audio/time_speed/sfx_warp_whoosh.wav', startFrame: T.huss5Frame, durationInFrames: 90, volume: 0.85},
          ],
          hussFrames: [],
        }}
      />

      {/* Exact 5 HUSS! Audio Variants */}
      {T.hussHits.map((h) => (
        <Sequence key={`huss-sfx-${h.index}`} from={h.startFrame} durationInFrames={h.durationFrames}>
          <Audio src={staticFile(h.src)} volume={0.78} />
        </Sequence>
      ))}

      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 46, near: 0.03, far: 2500, position: [0, 3.5, 14]}}
      >
        <CinemaCameraRig
          shots={SHOTS}
          impactFrames={[T.hydrantStubFrame, T.sneezeFrame, T.sunPopFrame, T.legoStepFrame, ...T.hussFrames]}
        />
        <CinemaLighting preset={lightingPreset} />
        {/* Warm sunlight fill for vibrant Roblox look */}
        <hemisphereLight args={['#bae6fd', '#fef3c7', 0.55]} />

        {/* SCENE 1: Centered Narrator in Quiet Normal Town (ZERO left crop, ZERO bottom-right cropped NPC) */}
        {isS1 && (
          <>
            <VibrantTownStreet clockAngle={clockAngle} sunPhase={0.35} />
            <RobloxSeedCharacter
              outfit="Street_Hoodie_Green"
              hair="Brown_Floof"
              toonOutline
              pose="idle"
              face="calmSmile"
              headLookAtYaw={Math.sin(frame * 0.05) * 0.16}
              position={[0, 0.08, 0.5]}
              scale={1.26}
            />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.095, 0.5]}>
              <circleGeometry args={[1.45, 24]} />
              <meshBasicMaterial color="#020617" transparent opacity={0.32} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
            <CrowdSpawner count={2} behavior="stunnedFreeze" centerZ={-7.5} spread={2.4} />
          </>
        )}

        {/* SCENE 2: Chad Cleanly Stubs Toe Against Hydrant Edge + Anchored Contact Shadow */}
        {isS2 && (
          <>
            <VibrantTownStreet clockAngle={clockAngle} sunPhase={0.4} />
            <FireHydrant3D position={[1.6, 0.08, 0.55]} scale={0.95} />
            <RobloxSeedCharacter
              outfit="Office_RedTie"
              hair="Blonde"
              archetype="billionaire"
              wearingShades
              toonOutline
              pose={frame >= T.hydrantStubFrame ? 'stompRage' : 'walk'}
              face={frame >= T.hydrantStubFrame ? 'angry' : 'smug'}
              faceEffect={frame >= T.hydrantStubFrame ? 'angerVein' : 'none'}
              position={[chadX, 0.08 + chadHopY, 0.55]}
              rotation={[0, frame >= T.hydrantStubFrame ? 0.15 : 0.45, 0]}
              scale={1.25}
            />
            {/* Anchored ContactShadow directly beneath Chad's feet */}
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[chadX, 0.098, 0.55]}
              scale={[1 - chadHopY * 0.25, 1 - chadHopY * 0.25, 1]}
            >
              <circleGeometry args={[1.5, 24]} />
              <meshBasicMaterial color="#020617" transparent opacity={0.36} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          </>
        )}

        {/* SCENE 3: 2x Speed Town — Running Crowd Safely in Midground (NEVER blocking camera/clock tower!) */}
        {isS3 && (
          <>
            <VibrantTownStreet
              clockAngle={clockAngle}
              sunPhase={0.2 + ((frame - T.s3Start) / Math.max(1, T.s4Start - T.s3Start)) * 0.65}
            />
            {[-4.5, 0.0, 4.5].map((x, idx) => {
              const zipX = ((x + (frame - T.s3Start) * 0.14 * (idx % 2 === 0 ? 1 : -1) + 10) % 20) - 10;
              return (
                <group key={idx} position={[zipX, 0.08, -3.8 - idx * 0.6]}>
                  <RobloxSeedCharacter
                    outfit={idx === 0 ? 'Street_Hoodie_Green' : 'Office_RedTie'}
                    hair={idx === 1 ? 'Blonde' : 'Brown_Floof'}
                    pose="run"
                    face="bigSmile"
                    scale={0.92}
                  />
                  <GiantHotDog3D position={[0.75, 2.5, 0.7]} rotation={[0, 0.3, 0.2]} />
                </group>
              );
            })}
          </>
        )}

        {/* SCENE 4: Toby & Actual Stylized Blocky Pigeon (Zero Clipping, Mouth Cleanly Inside Face!) */}
        {isS4 && (
          <>
            <VibrantTownStreet clockAngle={clockAngle} sunPhase={0.48} />
            {/* Park Bench */}
            <mesh position={[0.3, 1.0, -0.45]} castShadow>
              <boxGeometry args={[6.4, 0.24, 1.5]} />
              <meshStandardMaterial color="#92400e" />
            </mesh>
            <mesh position={[0.3, 1.9, -1.1]} castShadow>
              <boxGeometry args={[6.4, 1.45, 0.22]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
            {/* Right wooden bench armrest perch for pigeon */}
            <mesh position={[2.45, 1.35, 0.15]} castShadow>
              <boxGeometry args={[0.9, 0.16, 1.1]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
            <RobloxSeedCharacter
              outfit="Office_RedTie"
              hair="Blonde"
              toonOutline
              pose={frame >= T.sneezeFrame ? 'recoil' : 'sitBench'}
              face={frame >= T.sneezeFrame ? 'woah' : 'confused'}
              faceEffect={frame >= T.sneezeFrame ? 'sweatDrop' : 'none'}
              position={[-1.05, 0.08, 0.35]}
              rotation={[0, 0.22, 0]}
              scale={1.22}
            />
            <BowtiePigeon3D
              position={[2.45, 1.44, 0.2]}
              rotation={[0, -0.65, 0]}
              bowtieTilt={frame >= T.sneezeFrame ? 0.9 : 0}
              scale={1.15}
            />
          </>
        )}

        {/* SCENE 5: Instant 90-Year-Old Toby (Chin Beard No-Clip, Outward Coffee Table, Rising Steam) */}
        {isS5 && (
          <>
            <VibrantTownStreet
              clockAngle={clockAngle}
              sunPhase={((frame - T.s5Start) * 0.03) % 1}
              isNight={isS5Night}
            />
            <SteamingCoffeeCafe3D position={[2.55, 0.08, 1.35]} />
            <RobloxSeedCharacter
              outfit="Office_RedTie"
              hair={null}
              toonOutline
              pose="sitBench"
              face={beardGrowth > 0.45 ? 'confused' : 'calmSmile'}
              position={[-1.05, 0.08, 0.4]}
              rotation={[0, 0.18, 0]}
              scale={1.25}
            />
            <WizardBeardOverlay3D position={[-1.05, 4.42, 0.4]} growth={beardGrowth} />
          </>
        )}

        {/* SCENE 6: Narrator Clean Desk + Centered Duct Tape X Over Mouth (NO Pigeon / NO Floating Gold!) */}
        {isS6 && (
          <>
            <VibrantTownStreet clockAngle={clockAngle} seasonTint={seasonTint} sunPhase={0.42} />
            {seasonTint === 'winter' && <WeatherSystem3D mode="snow" count={44} />}
            <LockInDesk3D position={[0, 0.08, 2.15]} />
            <RobloxSeedCharacter
              outfit="Street_Hoodie_Green"
              hair="Brown_Floof"
              wearingShades
              toonOutline
              pose="idle"
              face="calmSmile"
              position={[0, 0.08, 0.35]}
              scale={1.28}
            />
            {frame >= T.tapeSlapFrame && <DuctTapeX3D position={[0, 5.42, 1.12]} />}
          </>
        )}

        {/* SCENE 7: Mayor Barnaby Firmly Grounded on Town Hall Steps (NO Collapsing Rig, NO Black Ring!) */}
        {isS7 && (
          <>
            <VibrantTownStreet clockAngle={clockAngle} sunPhase={0.5} />
            {/* Town Hall Steps */}
            <mesh position={[0, 0.36, 0.2]} receiveShadow>
              <boxGeometry args={[9.5, 0.72, 4.0]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
            </mesh>
            <RobloxSeedCharacter
              outfit="Office_RedTie"
              hair="Blonde"
              archetype="president"
              toonOutline
              rightHandProp="megaphone"
              pose={frame >= T.megaTripFrame ? 'recoil' : 'megaphone'}
              face={frame >= T.megaTripFrame ? 'woah' : 'angry'}
              faceEffect={frame >= T.megaTripFrame ? 'sweatDrop' : 'none'}
              position={[0, 0.72, 0.4]}
              scale={1.28}
            />
            <ShockwaveRing triggerFrame={T.huss3Frame} position={[0, 4.2, 1.4]} color="#fde047" />
          </>
        )}

        {/* SCENE 8: 1,000x Sci-Fi Future Town — Smooth Transforming Neon Spaceships + Rocket Wheelchair */}
        {isS8 && (
          <>
            <CyberpunkNeonAlley />
            <BrickClockTower position={[0, 0, -14.5]} clockAngle={clockAngle} neonUpgrade scale={1.15} />
            {/* Transforming Neon Spaceships soaring cleanly upward & across the sky */}
            <BlockySpaceship3D
              position={[-6.5 + s8Prog * 14, 7.0 + s8Prog * 6.5, -7.5]}
              rotation={[-0.22, 0.45, -0.14]}
              accentColor="#22d3ee"
              scale={0.85}
            />
            <BlockySpaceship3D
              position={[7.5 - s8Prog * 15, 11.5 + s8Prog * 4.5, -10.0]}
              rotation={[-0.18, -0.5, 0.12]}
              accentColor="#ec4899"
              scale={0.75}
            />
            <UFO3D position={[0, 14.5, -9.5]} scale={0.85} />
            <RocketWheelchair3D position={[-9.5 + s8Prog * 21, 5.4 + Math.sin(frame * 0.25) * 0.5, -3.5]} />
          </>
        )}

        {/* SCENE 9: Full Blocky Colorful Parrot Perched on Neon Clock Tower Roof */}
        {isS9 && (
          <>
            <CyberpunkNeonAlley />
            <BrickClockTower position={[0, 0, -6.5]} clockAngle={clockAngle} neonUpgrade />
            <NeonParrot3D
              position={[0, 18.85, -6.5]}
              headTilt={frame >= T.huss4Frame - 24 ? 0.2 : 0}
              beakOpen={frame >= T.huss4Frame - 6 ? 0.95 : 0.05}
              scale={1.25}
            />
            <ShockwaveRing triggerFrame={T.huss4Frame} position={[0, 21.0, -5.5]} color="#ef4444" />
          </>
        )}

        {/* SCENE 10a: Bright Solar Flare & Supernova Burst (ZERO Leftover Parrot Cubes!) */}
        {isS10Sun && (
          <>
            <RobloxSkybox mode="alert" />
            {frame < T.sunPopFrame + 10 && (
              <group position={[0, 12.0, -14]} scale={[sunInflate, sunInflate, sunInflate]}>
                <mesh>
                  <sphereGeometry args={[2.5, 20, 20]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
                <mesh>
                  <sphereGeometry args={[3.4, 18, 18]} />
                  <meshBasicMaterial color="#fde047" transparent opacity={0.62} depthWrite={false} />
                </mesh>
              </group>
            )}
            <ShockwaveRing triggerFrame={T.sunPopFrame} position={[0, 12.0, -13]} color="#fef08a" />
            <ExplosionBurst3D position={[0, 12.0, -14]} startFrame={T.sunPopFrame} durationFrames={55} scale={3.2} />
          </>
        )}

        {/* SCENE 10b: Clean Portal Transition + Prehistoric Top-Hat T-Rex Reboot */}
        {isS10Dino && (
          <>
            <PrehistoricJungleTown />
            <PortalVortex3D position={[-5.2, 6.2, -9.5]} radius={3.2} />
            <TopHatTRex3D
              position={[-3.2 + ((frame - T.dinoRebootFrame) / Math.max(1, T.secondRebootFrame - T.dinoRebootFrame)) * 6.4, 0, 0]}
              rotation={[0, 0.55, 0]}
              scale={1.15}
            />
          </>
        )}

        {/* SCENE 10c: Clean Second Reboot Back to Peaceful Sunny Town */}
        {isS10Back && <VibrantTownStreet clockAngle={0.2} sunPhase={0.38} />}

        {/* SCENE 11: Normal Speed (1x), ZERO Leftover Tape, Realistic Red 2x4 Lego Brick Cleanly Under Shoe! */}
        {isS11 && (
          <>
            <VibrantTownStreet clockAngle={0.25} sunPhase={0.35} />
            <RedLegoBrick3D position={[0.62, 0.08, 0.95]} scale={0.65} />
            <RobloxSeedCharacter
              outfit="Street_Hoodie_Green"
              hair="Brown_Floof"
              toonOutline
              pose={steppedLego ? 'recoil' : 'walk'}
              face={steppedLego ? 'woah' : 'bigSmile'}
              position={[heroS11X, steppedLego ? 0.44 : 0.08, 0.72]}
              rotation={[0, 0.25, 0]}
              scale={1.28}
            />
          </>
        )}

        {/* SCENE 12 & OUTRO: Clean Inhale & Final ∞x Scream (Eyes/Mouth Strictly Inside Head, Below Top HUD!) */}
        {(isS12 || isOutro) && (
          <>
            <VibrantTownStreet clockAngle={clockAngle} sunPhase={0.35} />
            <RobloxSeedCharacter
              outfit="Street_Hoodie_Green"
              hair="Brown_Floof"
              toonOutline
              pose={isOutro ? 'animePowerUp' : 'idle'}
              face="scared"
              faceEffect="cryingWaterfall"
              mouthOpen={isOutro ? 0.78 : Math.min(0.55, (frame - T.s12Start) / 42)}
              position={[0, 0.08, 0.5]}
              scale={1.22}
            />
          </>
        )}
      </ThreeCanvas>

      {/* Persistent Top Speed HUD with Spring Pop-In (`top: 84px`, NEVER overlaps face!) */}
      <TimeSpeedHUD tier={speedTier} popTriggerFrames={[...T.hussFrames, T.s11Start]} />

      {/* Impact Flashes on all 5 HUSS hits & Double Universe Reboots */}
      <ImpactFlashOverlay impactFrames={[...T.hussFrames, T.dinoRebootFrame, T.secondRebootFrame]} />

      {/* Brief Clean Glitch Bursts Only (NEVER lingering over T-Rex!) */}
      {glitchActive && <GlitchRGBOverlay intensity={isOutro ? 0.65 : 0.42} active />}

      {/* Edge-Only Hyperspace Star-Streaks on Final ∞x Warp */}
      {isOutro && <MangaSpeedLines mode="radial" color="#38bdf8" opacity={0.72} />}

      {/* All 5 Bold Angled Yellow HUSS! Popups */}
      <ComicCalloutLayer callouts={HUSS_CALLOUTS} />

      {/* Crisp 2-3 Word Karaoke Subtitles (`bottom: ~11%`, ZERO subtitle during silent inhale beat!) */}
      {!isS12 && !isOutro && <ShortsHUD captions={CAPTIONS} topPercent={78} maxWordsPerChunk={3} />}

      {/* Smooth Fade to Pure Black */}
      {fadeAlpha > 0 && (
        <AbsoluteFill style={{backgroundColor: '#000000', opacity: fadeAlpha, zIndex: 95}} />
      )}
    </AbsoluteFill>
  );
};
