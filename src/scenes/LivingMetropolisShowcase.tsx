import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CinemaPipelineV23} from '../shaders/CinemaPipelineV23';
import {RobloxActorV23} from '../components/RobloxActorV23';
import {
  LivingMetropolisV23,
  type MetropolisAtmosphereV23,
} from '../locations/LivingMetropolisV23';
import {ViralCameraV23, type ViralShotV23} from '../camera/ViralCameraV23';
import {ViralCaptionsV23, type CaptionLineV23} from '../vfx/ViralCaptionsV23';
import {FoundFootageHudV23, GlitchTearV23} from '../vfx/DiegeticViralUI';
import {AudioDirectorV23} from '../audio/AudioDirectorV23';

export const LIVING_METROPOLIS_SHOWCASE_FPS = 60;
export const LIVING_METROPOLIS_SHOWCASE_DURATION = 600; // 10.0s @ 60fps

const CAPTION_LINES: CaptionLineV23[] = [
  {id: 'm0', startFrame: 8, endFrame: 145, text: 'SUNNY METROPOLIS WITH REAL TRAFFIC AND SKYSCRAPERS!'},
  {id: 'm1', startFrame: 155, endFrame: 295, text: 'GOLDEN HOUR SIDEWALK CAFES AND FLOWING TAXIS!'},
  {id: 'm2', startFrame: 305, endFrame: 445, text: 'RAINY GLOSSY STREET WITH NEON REFLECTIONS!'},
  {id: 'm3', startFrame: 455, endFrame: 585, text: 'CYBER NEON NIGHT AND GLOWING FERRIS WHEEL!'},
];

const Metropolis3DStage: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = frame < 150 ? 0 : frame < 300 ? 1 : frame < 450 ? 2 : 3;

  const atmosphere: MetropolisAtmosphereV23 =
    beat === 0
      ? 'sunnyMetropolis'
      : beat === 1
        ? 'goldenHourCity'
        : beat === 2
          ? 'rainyGlossyStreet'
          : 'cyberNeonNight';

  const shots: ViralShotV23[] = [
    // Beat 1: Wide low-angle avenue establishing shot showing shops, traffic, pedestrians & towering skyline!
    {
      startFrame: 0,
      endFrame: 150,
      preset: 'lowAngleMenace',
      fromPos: [-2.4, 3.2, 13.8],
      toPos: [1.8, 3.8, 11.4],
      lookAt: [0, 4.2, -16],
      fovStart: 62,
      fovEnd: 58,
      roll: -0.02,
    },
    // Beat 2: Over-the-shoulder sidewalk cafe shot with golden sun & passing cross-avenue bus/taxi!
    {
      startFrame: 150,
      endFrame: 300,
      preset: 'overTheShoulderTension',
      fromPos: [-3.4, 3.2, 13.4],
      toPos: [-1.0, 3.3, 11.4],
      lookAt: [-0.4, 3.6, -16],
      fovStart: 62,
      fovEnd: 58,
      roll: 0.015,
    },
    // Beat 3: Rainy glossy street angle catching wet road puddles, traffic lights & neon storefronts!
    {
      startFrame: 300,
      endFrame: 450,
      preset: 'whipPanCut',
      fromPos: [3.2, 3.0, 12.6],
      toPos: [-1.2, 3.2, 11.2],
      lookAt: [-0.5, 3.8, -14],
      fovStart: 62,
      fovEnd: 58,
      roll: -0.02,
    },
    // Beat 4: Cyber neon night upward hero shot framing glowing skyscrapers & Ferris wheel!
    {
      startFrame: 450,
      endFrame: 605,
      preset: 'lowAngleMenace',
      fromPos: [-1.6, 2.8, 13.2],
      toPos: [1.4, 3.4, 11.2],
      lookAt: [-0.8, 4.8, -22],
      fovStart: 62,
      fovEnd: 58,
      roll: 0.025,
    },
  ];

  const speechActive = CAPTION_LINES.some((l) => frame >= l.startFrame && frame <= l.endFrame);
  const mouth = speechActive ? 0.35 + Math.abs(Math.sin(frame * 0.34)) * 0.45 : 0;

  return (
    <>
      <ViralCameraV23 frame={frame} fps={60} shots={shots} impactFrames={[150, 300, 450]} />

      <CinemaPipelineV23
        enableAO
        aoIntensity={0.34}
        enableDoF={beat === 1}
        dofFocus={11.5}
        dofAperture={0.00018}
        dofMaxBlur={0.004}
        bloomStrength={beat === 3 ? 0.34 : 0.24}
        bloomThreshold={1.06}
        saturation={1.16}
        contrast={1.07}
        sharpen={0.24}
      />

      <LivingMetropolisV23 frame={frame} atmosphere={atmosphere} />

      {/* Main Hero & Friend in Foreground Safe Zone (zero collision with cross-avenue traffic!) */}
      <RobloxActorV23
        outfitPreset="streetHoodie"
        headwear="messyNoGlasses"
        primaryColor="#2563eb"
        secondaryColor="#1e293b"
        accentColor="#facc15"
        chestPrint="CITY"
        position={[0.6, 0, 2.2]}
        rotation={[0, beat === 1 ? -0.35 : 0.12, 0]}
        pose={beat === 0 ? 'dramaticPoint' : beat === 1 ? 'talk' : beat === 2 ? 'shocked' : 'cheerBounce'}
        mood={beat === 0 ? 'hype' : beat === 1 ? 'curious' : beat === 2 ? 'shocked' : 'proud'}
        mouthOpen={mouth}
        v23RightProp={beat === 1 ? 'icedCoffeeCup' : 'none'}
        impactFrames={[150, 300, 450]}
      />
      <RobloxActorV23
        outfitPreset="cozyCardigan"
        headwear="longWavyHair"
        primaryColor="#ea580c"
        secondaryColor="#1e293b"
        position={[-2.6, 0, 0.4]}
        rotation={[0, 0.38, 0]}
        pose={beat === 3 ? 'cheerBounce' : 'wave'}
        mood={beat === 2 ? 'worried' : 'happy'}
        feminineFace
      />
    </>
  );
};

export const LivingMetropolisShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = frame < 150 ? 0 : frame < 300 ? 1 : frame < 450 ? 2 : 3;
  const badge =
    beat === 0
      ? 'SUNNY CITY'
      : beat === 1
        ? 'GOLDEN HOUR'
        : beat === 2
          ? 'RAINY GLOSS'
          : 'NEON NIGHT';

  return (
    <AbsoluteFill style={{backgroundColor: '#080c1a'}}>
      <AudioDirectorV23
        totalFrames={LIVING_METROPOLIS_SHOWCASE_DURATION}
        bgmSrc="audio/gf_goggins/bgm_dreamcore.mp3"
        bgmBaseVolume={0.22}
        cutFrames={[150, 300, 450]}
        sfxCues={[
          {id: 'vineBoom', frame: 6, volume: 0.75},
          {id: 'v11AuraGain', frame: 150, volume: 0.72},
          {id: 'v11AnimeFlash', frame: 300, volume: 0.75},
          {id: 'bassDrop', frame: 450, volume: 0.8},
        ]}
      />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 62, near: 0.05, far: 1000, position: [-2.4, 3.2, 13.8]}}
      >
        <Metropolis3DStage />
      </ThreeCanvas>

      <FoundFootageHudV23
        frame={frame}
        fps={60}
        badgeText={badge}
        alertMode={beat === 3}
        showScanlines={false}
      />
      <GlitchTearV23
        frame={frame}
        active={[150, 300, 450].some((f) => frame >= f && frame < f + 5)}
      />
      <ViralCaptionsV23 lines={CAPTION_LINES} stylePreset="geloHighlight" />
    </AbsoluteFill>
  );
};
