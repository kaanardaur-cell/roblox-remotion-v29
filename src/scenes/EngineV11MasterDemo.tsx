import React, {useMemo} from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {WeirdCharacter} from '../components/WeirdCharacterFactory';
import {BustlingMetroTown} from '../locations/BustlingMetroTown';
import {DenseCrowdLayer} from '../locations/DenseCrowdLayer';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {
  AuraCounterHUD,
  BrainrotMeterHUD,
  CctvTimestampOverlay,
  EmergencyMeetingBanner,
  GtaStatusBanner,
  LoadingBrainWheel,
  SigmaEditFlash,
  ThousandYardStareVignette,
} from '../vfx/MemeEngineV11';
import {SFX_FILES} from '../audio/SFXRegistry';

export const ENGINE_V11_DEMO_DURATION = 360; // 6.0s @ 60 FPS

/**
 * Engine V11 Master Showcase (`360` frames / `6.0s` @ `60 FPS`, `1080x1920`):
 * - Beat 1 (0–119, Day Metro Chaos): Official `CHANNEL_MASCOT` walking calmly down
 *   `BustlingMetroTown (day)` via `crowdWalkThrough` surrounded by `DenseCrowdLayer` +
 *   weird characters (`WeirdTvGuy`, `LongNeckNeighbor`, `ToasterBrainDude`, `SharkBrainrotKid`)
 *   + `+10,000 AURA` HUD!
 * - Beat 2 (120–239, Unhinged Meme Panic): `fisheyeCloseUp` & `snapZoomTriple` on
 *   `WideChonkBoss` & `ToasterBrainDude` + `EmergencyMeetingBanner` + `LoadingBrainWheel` +
 *   `BrainrotMeterHUD (999%)` + `ThousandYardStareVignette`!
 * - Beat 3 (240–359, Night CCTV Finale): `securityCctv` over `BustlingMetroTown (night)` +
 *   `CctvTimestampOverlay` + `GtaStatusBanner ("BRO IS COOKED")` + `SigmaEditFlash`!
 */
export const EngineV11MasterDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const isBeat1 = frame < 120;
  const isBeat2 = frame >= 120 && frame < 240;
  const isBeat3 = frame >= 240;

  const shots: CinemaShotCue[] = useMemo(
    () => [
      {
        id: 'v11_metro_walk',
        preset: 'crowdWalkThrough',
        startFrame: 0,
        endFrame: 120,
        target: [0, 2.35, 0.2],
        distanceScale: 1.18,
      },
      {
        id: 'v11_fisheye_weird',
        preset: 'fisheyeCloseUp',
        startFrame: 120,
        endFrame: 180,
        target: [0, 2.4, 0.2],
        distanceScale: 1.25,
      },
      {
        id: 'v11_snap_triple',
        preset: 'snapZoomTriple',
        startFrame: 180,
        endFrame: 240,
        target: [0, 2.4, 0.2],
        distanceScale: 1.0,
      },
      {
        id: 'v11_night_cctv',
        preset: 'securityCctv',
        startFrame: 240,
        endFrame: 360,
        target: [0, 2.2, 0.0],
        distanceScale: 0.96,
      },
    ],
    [],
  );

  const heroWalkDist = (frame / 60) * 2.5;

  return (
    <AbsoluteFill style={{backgroundColor: isBeat3 ? '#0c1329' : '#7dd3fc'}}>
      {/* V11 Meme SFX Showcase Layer */}
      <Sequence from={12} durationInFrames={65}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.78} />
      </Sequence>
      <Sequence from={120} durationInFrames={85}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.82} />
      </Sequence>
      <Sequence from={150} durationInFrames={72}>
        <Audio src={staticFile(SFX_FILES.v11EmergencyKlaxon.src)} volume={0.62} />
      </Sequence>
      <Sequence from={198} durationInFrames={62}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.78} />
      </Sequence>
      <Sequence from={265} durationInFrames={120}>
        <Audio src={staticFile(SFX_FILES.v11GtaWasted.src)} volume={0.84} />
      </Sequence>

      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 46, near: 0.03, far: 2500, position: [0, 3.6, 12]}}
      >
        <CinemaCameraRig shots={shots} smoothDamping dampingFrames={6} impactFrames={[120, 265]} />
        <StudioEnvironmentIBL preset={isBeat3 ? 'neonNight' : 'dayStudio'} />

        {/* BEAT 1: Bustling Daytime Metro + Dense Crowd + Weird Sidewalk NPCs + Official Mascot */}
        <Sequence layout="none" from={0} durationInFrames={120}>
          <BustlingMetroTown mood="day" enableRealShadows showTraffic />
          <DenseCrowdLayer count={10} safeCenterCorridorHalfWidth={3.6} seed={11} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="walk"
            mood="chill"
            autoGaitDistance={heroWalkDist}
            autoGaitSpeed={2.5}
            position={[0, 0, 0.2]}
            smoothPhysics
          />
          <WeirdCharacter archetype="WeirdTvGuy" position={[-3.3, 0, -1.6]} rotation={[0, 0.45, 0]} />
          <WeirdCharacter archetype="LongNeckNeighbor" position={[3.3, 0, -2.0]} rotation={[0, -0.45, 0]} />
          <WeirdCharacter archetype="ToasterBrainDude" position={[-3.6, 0, -5.2]} rotation={[0, 0.35, 0]} />
          <WeirdCharacter archetype="SharkBrainrotKid" position={[3.6, 0, -5.4]} rotation={[0, -0.35, 0]} />
        </Sequence>

        {/* BEAT 2: Fisheye 0.5x & Triple Snap Zoom on Unhinged Weird Characters */}
        <Sequence layout="none" from={120} durationInFrames={120}>
          <BustlingMetroTown mood="day" enableRealShadows showTraffic={false} />
          <WeirdCharacter
            archetype="ToasterBrainDude"
            position={[-0.1, 0, 0.2]}
            rotation={[0, 0.08, 0]}
            mood={frame >= 185 ? 'thousandYardStare' : 'brainLoading'}
          />
          <WeirdCharacter
            archetype="WideChonkBoss"
            position={[3.4, 0, -1.5]}
            rotation={[0, -0.5, 0]}
          />
          <WeirdCharacter
            archetype="TinfoilConspiracyMan"
            position={[-3.4, 0, -1.5]}
            rotation={[0, 0.5, 0]}
          />
        </Sequence>

        {/* BEAT 3: Night CCTV Surveillance + Caught in 4K Weird Chaos */}
        <Sequence layout="none" from={240} durationInFrames={120}>
          <BustlingMetroTown mood="night" enableRealShadows showTraffic />
          <DenseCrowdLayer count={10} safeCenterCorridorHalfWidth={3.6} seed={22} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="smugFold"
            mood="chill"
            position={[-1.4, 0, 0.3]}
            rotation={[0, 0.3, 0]}
            smoothPhysics
          />
          <WeirdCharacter
            archetype="SharkBrainrotKid"
            position={[1.8, 0, -0.4]}
            rotation={[0, -0.35, 0]}
          />
          <WeirdCharacter
            archetype="CatHeadIntrovert"
            position={[-3.6, 0, -3.2]}
            rotation={[0, 0.4, 0]}
          />
        </Sequence>
      </ThreeCanvas>

      {/* V11 Meme Overlays */}
      {isBeat1 && <AuraCounterHUD delta={10000} startFrame={12} durationFrames={96} />}
      {isBeat2 && (
        <>
          <EmergencyMeetingBanner text="EMERGENCY TOWN MEETING" startFrame={150} durationFrames={58} />
          <LoadingBrainWheel startFrame={124} durationFrames={55} xPct={50} yPct={22} />
          <BrainrotMeterHUD startFrame={122} durationFrames={115} targetPercent={999} />
          <ThousandYardStareVignette startFrame={192} durationFrames={46} />
        </>
      )}
      {isBeat3 && (
        <>
          <CctvTimestampOverlay cameraName="CAM-04 // METRO SQUARE" startFrame={240} endFrame={360} />
          <GtaStatusBanner
            title="BRO IS COOKED"
            subtitle="CAUGHT IN 4K ON METRO CCTV"
            startFrame={265}
            durationFrames={90}
            accentColor="#ef4444"
          />
          <SigmaEditFlash beatFrames={[242, 265]} />
        </>
      )}
    </AbsoluteFill>
  );
};
