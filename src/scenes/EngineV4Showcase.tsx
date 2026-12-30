import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {AnimatedActor, type ActorKeyframe} from '../animation/AnimatedActor';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {evaluateRagdollTumble} from '../physics/arcPhysics';
import {CinemaLighting} from '../lighting/CinemaLighting';
import {CinemaCameraRig, CinematicLetterbox, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {CameraTransitionFX} from '../camera/CameraTransitionFX';
import {
  AnimeImpactFrames,
  AuraFlame3D,
  ComicOnomatopoeia,
  ComicPanelSplit,
  ExplosionBurst3D,
  FloatingPopText,
  GhostAfterimage,
  GlitchRGBOverlay,
  GroundCrackDecal,
  KineticWordPop,
  LaserBeam3D,
  LightningBolt3D,
  MangaSpeedLines,
  MoneyCashFountain3D,
  MoodColorGrade,
  PortalVortex3D,
  PowerScouterHUD,
  ReactionStickerPop,
  SlashArc3D,
  VHSCamcorderOverlay,
  WeatherSystem3D,
} from '../vfx';
import {ViralProp3D} from '../props/ViralProps3D';
import {
  CloudHeaven,
  CourtroomStage,
  CrowdSpawner,
  CyberpunkNeonAlley,
  VolcanoArena,
} from '../locations';

export const ENGINE_V4_SHOWCASE_DURATION = 720; // 12.0s @ 60 FPS

const SHOTS: CinemaShotCue[] = [
  // Beat 1: Cyberpunk intro (dollyZoom -> lowAngleHero)
  {
    id: 'b1_dolly',
    preset: 'dollyZoom',
    startFrame: 0,
    endFrame: 65,
    target: [0, 3.0, 0],
    distanceScale: 1.45,
  },
  {
    id: 'b1_hero',
    preset: 'lowAngleHero',
    startFrame: 65,
    endFrame: 120,
    target: [0, 2.8, 0],
    distanceScale: 1.35,
  },
  // Beat 2: High-speed katana dash & lightning slam
  {
    id: 'b2_track',
    preset: 'trackingSideScroll',
    startFrame: 120,
    endFrame: 240,
    target: (_f, lf) => [-3.5 + Math.min(1, lf / 45) * 6.5, 2.8, 0],
    distanceScale: 1.55,
  },
  // Beat 3: Bullet-time explosion + spiral knockout
  {
    id: 'b3_orbit',
    preset: 'orbit360',
    startFrame: 240,
    endFrame: 295,
    target: [1.5, 2.8, 0],
    distanceScale: 1.85,
  },
  {
    id: 'b3_spiral',
    preset: 'spiralKnockout',
    startFrame: 295,
    endFrame: 360,
    target: [3.2, 3.2, 0],
    distanceScale: 1.65,
  },
  // Beat 4: Courtroom VHS crash zoom roast
  {
    id: 'b4_crash',
    preset: 'crashZoom',
    startFrame: 360,
    endFrame: 480,
    target: [0, 1.45, 0],
    distanceScale: 1.9,
  },
  // Beat 5: Volcano Kamehameha + Portal
  {
    id: 'b5_dutch',
    preset: 'dutchAngleTension',
    startFrame: 480,
    endFrame: 600,
    target: [1.0, 2.8, 0],
    distanceScale: 1.85,
  },
  // Beat 6: Cloud Heaven finale
  {
    id: 'b6_crane',
    preset: 'craneReveal',
    startFrame: 600,
    endFrame: 660,
    target: [0, 3.0, 0],
    distanceScale: 1.45,
  },
  {
    id: 'b6_pull',
    preset: 'dramaticPullBack',
    startFrame: 660,
    endFrame: 720,
    target: [0, 3.2, 0],
    distanceScale: 1.45,
  },
];

const HERO_KEYFRAMES: ActorKeyframe[] = [
  {
    frame: 0,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: 1.35,
    pose: 'jojoMenacing',
    face: 'smug',
    faceEffect: 'sunglassesDrop',
    blendFrames: 6,
  },
  {
    frame: 120,
    position: [-3.5, 0, 0],
    rotation: [0, Math.PI / 2, 0],
    scale: 1.35,
    pose: 'ninjaRun',
    face: 'angry',
    faceEffect: 'laserEyes',
    blendFrames: 6,
  },
  {
    frame: 165,
    position: [3.0, 0, 0],
    rotation: [0, 0.3, 0],
    scale: 1.35,
    pose: 'uppercutLaunch',
    face: 'laugh',
    faceEffect: 'glowingEyes',
    jumpArcHeight: 2.0,
    blendFrames: 6,
  },
  {
    frame: 240,
    position: [-1.5, 0, 0],
    rotation: [0, 0.4, 0],
    scale: 1.35,
    pose: 'animePowerUp',
    face: 'angry',
    faceEffect: 'glowingEyes',
    blendFrames: 8,
  },
  {
    frame: 360,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: 1.4,
    pose: 'cryingFetal',
    face: 'crying',
    faceEffect: 'cryingWaterfall',
    blendFrames: 6,
  },
  {
    frame: 480,
    position: [-2.2, 0, 0],
    rotation: [0, Math.PI / 2, 0],
    scale: 1.35,
    pose: 'kamehamehaCharge',
    face: 'angry',
    faceEffect: 'glowingEyes',
    blendFrames: 8,
  },
  {
    frame: 600,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: 1.45,
    pose: 'moneyRain',
    face: 'bigSmile',
    faceEffect: 'haloRing',
    blendFrames: 8,
  },
];

function getHeroDashPos(f: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, (f - 120) / 45));
  return [-3.5 + t * 6.5, 0, 0];
}

export const EngineV4Showcase: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();

  const beat =
    frame < 120
      ? 1
      : frame < 240
        ? 2
        : frame < 360
          ? 3
          : frame < 480
            ? 4
            : frame < 600
              ? 5
              : 6;

  // Ragdoll rival in Beat 3
  const rivalRagdoll = evaluateRagdollTumble(
    Math.max(0, (frame - 270) / fps),
    [2.2, 0, 0],
    [6.5, 11.5, -1.5],
    0,
  );

  // Scouter ramp in Beat 3
  const scouterVal =
    frame < 240 ? 0 : Math.min(14250, 1200 + (frame - 240) * 145);

  return (
    <AbsoluteFill style={{backgroundColor: '#020617'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 46, near: 0.03, far: 2500, position: [0, 3.5, 12]}}
      >
        <CinemaCameraRig shots={SHOTS} impactFrames={[155, 270, 520]} />

        {/* Beat-specific Lighting */}
        {beat <= 2 && <CinemaLighting preset="neonArena" />}
        {beat === 3 && <CinemaLighting preset="redAlertSiren" />}
        {beat === 4 && <CinemaLighting preset="sunnyCartoon" />}
        {beat === 5 && <CinemaLighting preset="redAlertSiren" />}
        {beat === 6 && <CinemaLighting preset="heavenlyGodRay" />}

        {/* Beat-specific 3D Environments */}
        {(beat === 1 || beat === 2 || beat === 3) && <CyberpunkNeonAlley />}
        {beat === 4 && <CourtroomStage />}
        {beat === 5 && <VolcanoArena />}
        {beat === 6 && <CloudHeaven />}

        {/* Main Hero */}
        <AnimatedActor
          outfit="Street_Hoodie_Green"
          hair="Brown_Floof"
          keyframes={HERO_KEYFRAMES}
          floorY={0}
        />

        {/* Beat 1: Aura, Rain, Crowd */}
        {beat === 1 && (
          <>
            <AuraFlame3D position={[0, 0, 0]} mode="saiyan" intensity={1.1} scale={1.25} />
            <WeatherSystem3D mode="rain" count={52} />
            <CrowdSpawner count={10} behavior="cheering" centerZ={-5.5} spread={9} />
          </>
        )}

        {/* Beat 2: GhostAfterimage, Katana, Slash, Lightning, Ground Crack */}
        {beat === 2 && (
          <>
            <GhostAfterimage getPositionAtFrame={getHeroDashPos} count={5} frameSpacing={3} scale={1.35} />
            <ViralProp3D propId="katana" position={[3.8, 2.2, 0.9]} rotation={[0.4, 0, -0.7]} scale={1.2} />
            <SlashArc3D position={[2.8, 2.8, 0.6]} startFrame={152} durationFrames={20} color="#22d3ee" />
            {frame >= 154 && frame <= 185 && (
              <LightningBolt3D start={[3.0, 14, 0]} end={[3.0, 0.2, 0]} color="#38bdf8" />
            )}
            <GroundCrackDecal position={[3.0, 0.02, 0]} startFrame={155} scale={1.3} />
          </>
        )}

        {/* Beat 3: Explosion & Ragdoll Rival */}
        {beat === 3 && (
          <>
            <ExplosionBurst3D position={[2.2, 0.2, 0]} startFrame={268} durationFrames={55} scale={1.45} />
            <RobloxSeedCharacter
              outfit="Office_RedTie"
              hair="Blonde"
              pose="shocked"
              face="shocked"
              faceEffect="dizzySpiral"
              position={rivalRagdoll.position}
              rotation={rivalRagdoll.rotation}
              scale={1.3}
            />
          </>
        )}

        {/* Beat 4: Courtroom Crowd stunned */}
        {beat === 4 && (
          <CrowdSpawner count={8} behavior="pointingLaughing" centerZ={-4.0} spread={7.5} />
        )}

        {/* Beat 5: Portal + Kamehameha Laser Beam */}
        {beat === 5 && (
          <>
            <PortalVortex3D position={[4.2, 3.4, -2.5]} radius={2.4} />
            {frame >= 515 && (
              <LaserBeam3D start={[-1.2, 3.0, 0]} end={[4.2, 3.4, -2.5]} color="#38bdf8" radius={0.45} />
            )}
            <WeatherSystem3D mode="embers" count={42} />
          </>
        )}

        {/* Beat 6: Money Fountain + Crown + Confetti */}
        {beat === 6 && (
          <>
            <MoneyCashFountain3D position={[0, 0.4, 0]} count={30} spread={4.5} height={8.5} />
            <ViralProp3D propId="crown" position={[0, 7.6, 0]} rotation={[0, frame * 0.06, 0]} scale={1.3} />
            <WeatherSystem3D mode="confettiStorm" count={50} />
          </>
        )}
      </ThreeCanvas>

      {/* 2D Mood Grades & Overlays */}
      {beat === 1 && <MoodColorGrade preset="cyberpunkNeon" intensity={0.75} />}
      {beat === 2 && (
        <>
          <MangaSpeedLines mode="horizontal" color="#38bdf8" opacity={0.55} />
          <AnimeImpactFrames impactFrame={155} durationFrames={4} />
          <ComicOnomatopoeia word="SLASH!!" startFrame={152} durationFrames={28} x={560} y={420} color="#22d3ee" />
        </>
      )}
      {beat === 3 && (
        <>
          <PowerScouterHUD label="AURA POWER" value={scouterVal} maxValue={9999} />
          <GlitchRGBOverlay intensity={0.65} active={frame >= 270 && frame < 325} />
          <FloatingPopText text="+9999 AURA!" startFrame={275} durationFrames={45} x={540} y={760} color="#fde047" />
        </>
      )}
      {beat === 4 && (
        <>
          <VHSCamcorderOverlay label="COURT CAM // LIVE" />
          <ComicPanelSplit mode="2-panel" />
          <ReactionStickerPop type="skull" startFrame={375} endFrame={478} x={860} y={460} />
        </>
      )}
      {beat === 5 && (
        <>
          <CinematicLetterbox barPercent={9} startFrame={480} endFrame={600} />
          <MangaSpeedLines mode="radial" color="#f97316" opacity={0.5} />
        </>
      )}
      {beat === 6 && (
        <>
          <MoodColorGrade preset="heavenlyBloom" intensity={0.8} />
          <KineticWordPop
            words={['ENGINE', 'V4', 'CINEMA', 'SUITE!']}
            startFrame={608}
            framesPerWord={16}
            highlightColor="#facc15"
          />
        </>
      )}

      {/* Scene Cut Transitions */}
      <CameraTransitionFX type="zoomBlurWhip" cutFrame={120} />
      <CameraTransitionFX type="impactFlashCut" cutFrame={240} color="#facc15" />
      <CameraTransitionFX type="glitchCut" cutFrame={360} />
      <CameraTransitionFX type="irisWipe" cutFrame={480} />
      <CameraTransitionFX type="impactFlashCut" cutFrame={600} color="#ffffff" />
    </AbsoluteFill>
  );
};
