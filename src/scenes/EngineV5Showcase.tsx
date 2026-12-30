import React from 'react';
import {ShortBlueprintPlayer, type ShortBlueprint} from '../engine/ShortBlueprint';
import {BGM_FILES, sfxCue} from '../audio/SFXRegistry';
import {
  AuraFlame3D,
  ComicOnomatopoeia,
  KineticWordPop,
  LaserBeam3D,
  MoneyCashFountain3D,
  PortalVortex3D,
  PowerScouterHUD,
} from '../vfx';
import vo01Rms from '../data/vo_01_rms.json';

export const ENGINE_V5_SHOWCASE_DURATION = 420; // 7.0s @ 60 FPS

const V5_BLUEPRINT: ShortBlueprint = {
  id: 'EngineV5Showcase',
  durationInFrames: ENGINE_V5_SHOWCASE_DURATION,
  impactFrames: [105, 210, 315],
  shots: [
    {
      id: 'v5_b1',
      preset: 'lowAngleHero',
      startFrame: 0,
      endFrame: 105,
      target: [0, 3.2, 0],
      autoFrameSubjectHeight: 7.4,
      autoFrameFillRatio: 0.56,
    },
    {
      id: 'v5_b2',
      preset: 'crashZoom',
      startFrame: 105,
      endFrame: 210,
      target: [0, 3.2, 0],
      autoFrameSubjectHeight: 7.6,
      autoFrameFillRatio: 0.54,
    },
    {
      id: 'v5_b3',
      preset: 'dutchAngleTension',
      startFrame: 210,
      endFrame: 315,
      target: [0.6, 3.2, 0],
      autoFrameSubjectHeight: 8.2,
      autoFrameFillRatio: 0.52,
    },
    {
      id: 'v5_b4',
      preset: 'dramaticPullBack',
      startFrame: 315,
      endFrame: 420,
      target: [0, 3.4, 0],
      autoFrameSubjectHeight: 7.8,
      autoFrameFillRatio: 0.52,
    },
  ],
  beats: [
    {
      id: 'cyber_billionaire',
      startFrame: 0,
      endFrame: 105,
      environment: 'cyberpunkAlley',
      lighting: 'neonArena',
      weather: 'rain',
      moodGrade: 'cyberpunkNeon',
      crowd: {count: 8, behavior: 'cheering', centerZ: -6.5, spread: 9},
      extra3D: () => <AuraFlame3D position={[0, 0, 0]} mode="saiyan" intensity={1.05} scale={1.25} />,
      extra2D: () => <PowerScouterHUD label="V5 SHADER AURA" value={12850} maxValue={9999} />,
    },
    {
      id: 'court_judge',
      startFrame: 105,
      endFrame: 210,
      environment: 'courtroom',
      lighting: 'sunnyCartoon',
      crowd: {count: 6, behavior: 'pointingLaughing', centerZ: -3.5, spread: 7},
      extra2D: () => (
        <ComicOnomatopoeia word="GUILTY!!" startFrame={115} durationFrames={80} x={540} y={320} color="#fde047" />
      ),
    },
    {
      id: 'volcano_hero',
      startFrame: 210,
      endFrame: 315,
      environment: 'volcano',
      lighting: 'redAlertSiren',
      weather: 'embers',
      letterbox: true,
      extra3D: (frame) => (
        <>
          <PortalVortex3D position={[3.6, 3.4, -2.0]} radius={2.3} />
          {frame >= 230 && (
            <LaserBeam3D start={[-1.0, 3.2, 0]} end={[3.6, 3.4, -2.0]} color="#38bdf8" radius={0.4} />
          )}
        </>
      ),
    },
    {
      id: 'heaven_finale',
      startFrame: 315,
      endFrame: 420,
      environment: 'cloudHeaven',
      lighting: 'heavenlyGodRay',
      weather: 'confettiStorm',
      moodGrade: 'heavenlyBloom',
      extra3D: () => <MoneyCashFountain3D position={[0, 0.3, 0]} count={28} spread={4.5} height={8.0} />,
      extra2D: () => (
        <KineticWordPop
          words={['ENGINE', 'V5', 'GLSL', 'READY!']}
          startFrame={322}
          framesPerWord={14}
          highlightColor="#facc15"
        />
      ),
    },
  ],
  actors: [
    {
      id: 'hero',
      outfit: 'Street_Hoodie_Green',
      hair: 'Brown_Floof',
      archetype: 'billionaire',
      toonOutline: true,
      floorY: 0,
      rmsPerFrame: vo01Rms.rmsPerFrame,
      rmsStartFrame: 5,
      keyframes: [
        {
          frame: 0,
          position: [0, 0, 0],
          rotation: [0, 0.1, 0],
          scale: 1.3,
          pose: 'jojoMenacing',
          face: 'smug',
          rightHandProp: 'cashStack',
          headProp: 'crown',
          headLookAtYaw: -0.15,
        },
        {
          frame: 105,
          position: [-2.0, 0, 0.6],
          rotation: [0, 0.35, 0],
          scale: 1.25,
          pose: 'shockedBackstep',
          face: 'shocked',
          faceEffect: 'sweatDrop',
          rightHandProp: null,
          headProp: null,
          headLookAtYaw: 0.32,
        },
        {
          frame: 210,
          position: [-1.8, 0, 0],
          rotation: [0, Math.PI / 2 - 0.2, 0],
          scale: 1.3,
          pose: 'kamehamehaCharge',
          face: 'angry',
          faceEffect: 'glowingEyes',
          rightHandProp: 'katana',
          headProp: null,
          headLookAtYaw: 0,
        },
        {
          frame: 315,
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          scale: 1.35,
          pose: 'moneyRain',
          face: 'bigSmile',
          faceEffect: 'haloRing',
          rightHandProp: 'goldenTrophy',
          headProp: 'crown',
        },
      ],
    },
    {
      id: 'judge_npc',
      outfit: 'Office_RedTie',
      hair: 'Blonde',
      archetype: 'judge',
      toonOutline: true,
      floorY: 0,
      keyframes: [
        {
          frame: 0,
          position: [40, 0, -40],
          scale: 0.01,
          pose: 'idle',
        },
        {
          frame: 105,
          position: [2.1, 0, 0.4],
          rotation: [0, -0.35, 0],
          scale: 1.3,
          pose: 'stompRage',
          face: 'angry',
          faceEffect: 'angerVein',
          rightHandProp: 'giantHammer',
          headLookAtYaw: -0.25,
        },
        {
          frame: 210,
          position: [40, 0, -40],
          scale: 0.01,
          pose: 'idle',
        },
      ],
    },
  ],
  transitions: [
    {cutFrame: 105, type: 'zoomBlurWhip'},
    {cutFrame: 210, type: 'glitchCut'},
    {cutFrame: 315, type: 'impactFlashCut', color: '#fef08a'},
  ],
  audio: {
    bgmTracks: [
      {
        src: BGM_FILES.pizzicato,
        startFrame: 0,
        durationInFrames: 315,
        baseVolume: 0.24,
        duckedVolume: 0.12,
      },
      {
        src: BGM_FILES.choir,
        startFrame: 315,
        durationInFrames: 105,
        baseVolume: 0.28,
        duckedVolume: 0.16,
      },
    ],
    voClips: [
      {
        src: 'audio/height_bank/vo_01.wav',
        startFrame: 5,
        durationInFrames: 103,
        rmsPerFrame: vo01Rms.rmsPerFrame,
      },
    ],
    sfxClips: [
      sfxCue('vineBoom', 105),
      sfxCue('recordScratch', 210),
      sfxCue('chaChing', 315),
    ],
    hussFrames: [340],
  },
};

export const EngineV5Showcase: React.FC = () => {
  return <ShortBlueprintPlayer blueprint={V5_BLUEPRINT} />;
};
