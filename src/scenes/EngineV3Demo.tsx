import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {RobloxSkybox} from '../components/RobloxSkybox';
import {AnimatedActor, type ActorKeyframe} from '../animation/AnimatedActor';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {evaluateRagdollTumble} from '../physics/arcPhysics';
import {CinemaLighting} from '../lighting/CinemaLighting';
import {MovingTrafficCar, SpeechBubble3D, SwayingTree} from '../locations/LivingWorldProps';
import {DirectorCamera, type ShotCue} from '../camera/DirectorCamera';
import {
  ChromaticImpactOverlay,
  FreezeFrameCard,
  ImpactFlashOverlay,
  ParticleBurst,
  ShockwaveRing,
  SpeedLinesOverlay,
  WhipPanOverlay,
} from '../vfx';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {ComicCalloutLayer, type CalloutCue} from '../components/ComicCallout';
import {AudioDirector} from '../audio/AudioDirector';
import vo01Rms from '../data/vo_01_rms.json';

export const ENGINE_V3_DEMO_DURATION = 420; // 7.0s @ 60 FPS

const KNOCKBACK_FRAME = 150;
const FREEZE_FRAME = 230;
const CELEBRATE_FRAME = 290;

const SHOTS: ShotCue[] = [
  {
    id: 'street_intro',
    startFrame: 0,
    endFrame: KNOCKBACK_FRAME,
    fromPos: [0, 3.8, 15.5],
    toPos: [1.5, 4.2, 12.0],
    fromLookAt: [0, 3.5, 0],
    toLookAt: [0, 3.8, 0],
    fovFrom: 50,
    fovTo: 44,
    ease: 'easeInOut',
  },
  {
    id: 'knockback_freeze',
    startFrame: KNOCKBACK_FRAME,
    endFrame: CELEBRATE_FRAME,
    fromPos: [-3.5, 4.2, 16.5],
    toPos: [2.5, 5.2, 15.0],
    fromLookAt: [1.5, 4.0, 0],
    toLookAt: [2.0, 4.2, 0],
    fovFrom: 52,
    fovTo: 46,
    rollFrom: -0.04,
    rollTo: 0.03,
    ease: 'whip',
  },
  {
    id: 'v3_finale',
    startFrame: CELEBRATE_FRAME,
    endFrame: ENGINE_V3_DEMO_DURATION,
    fromPos: [0, 4.2, 18.0],
    toPos: [0, 5.2, 14.5],
    fromLookAt: [0, 4.5, 0],
    toLookAt: [0, 5.0, 0],
    fovFrom: 48,
    fovTo: 42,
    ease: 'easeOut',
  },
];

const HERO_KEYFRAMES: ActorKeyframe[] = [
  {
    frame: 0,
    position: [-4.5, 0.05, 0.5],
    rotation: [0, 0.35, 0],
    scale: 1.3,
    pose: 'ninjaRun',
    face: 'angry',
    faceEffect: 'dollarEyes',
    prop: 'cashStack',
    blendFrames: 6,
  },
  {
    frame: 95,
    position: [0, 0.05, 0.8],
    rotation: [0, 0, 0],
    scale: 1.35,
    pose: 'tableFlip',
    face: 'smug',
    faceEffect: 'dollarEyes',
    jumpArcHeight: 3.4,
    ease: 'easeOut',
    blendFrames: 8,
  },
  {
    frame: KNOCKBACK_FRAME,
    position: [0, 0.05, 0.8],
    rotation: [0, 0.2, 0],
    scale: 1.4,
    pose: 'flexDoubleBicep',
    face: 'laugh',
    faceEffect: 'glowingEyes',
    prop: 'trophy',
    blendFrames: 8,
  },
  {
    frame: CELEBRATE_FRAME,
    position: [0, 0.05, 0.8],
    rotation: [0, 0, 0],
    scale: 1.5,
    pose: 'superheroFly',
    face: 'bigSmile',
    faceEffect: 'glowingEyes',
    prop: 'trophy',
    jumpArcHeight: 2.2,
    blendFrames: 10,
  },
];

const CAPTIONS: CaptionCue[] = [
  {
    text: 'ENGINE V3 IS LIVE!',
    startFrame: 12,
    endFrame: 115,
    words: [
      {text: 'ENGINE', startFrame: 12, endFrame: 38},
      {text: 'V3', startFrame: 39, endFrame: 62, color: '#38bdf8'},
      {text: 'IS', startFrame: 63, endFrame: 80},
      {text: 'LIVE!', startFrame: 81, endFrame: 115, color: '#FFE600'},
    ],
  },
  {
    text: 'LIP-SYNC + RAGDOLL PHYSICS',
    startFrame: 152,
    endFrame: 288,
    highlight: true,
    words: [
      {text: 'LIP-SYNC', startFrame: 152, endFrame: 195},
      {text: '+', startFrame: 196, endFrame: 210},
      {text: 'RAGDOLL', startFrame: 211, endFrame: 250, color: '#4ade80'},
      {text: 'PHYSICS!', startFrame: 251, endFrame: 288, color: '#FFE600'},
    ],
  },
];

const CALLOUTS: CalloutCue[] = [
  {
    text: 'KNOCKOUT!',
    startFrame: KNOCKBACK_FRAME,
    durationFrames: 40,
    xPercent: 52,
    yPercent: 20,
    rotateDeg: -8,
    color: '#FFE600',
    badgeColor: '#dc2626',
    fontSize: 88,
  },
];

export const EngineV3Demo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Live audio-driven mouthOpen from extracted RMS envelope
  const rmsIdx = Math.min(vo01Rms.rmsPerFrame.length - 1, Math.max(0, frame - 10));
  const mouthOpen = frame >= 10 && frame < 115 ? vo01Rms.rmsPerFrame[rmsIdx] : 0;

  // Ragdoll knockback after KNOCKBACK_FRAME
  const ragdollElapsed = Math.max(0, (frame - KNOCKBACK_FRAME) / fps);
  const ragdoll = evaluateRagdollTumble(ragdollElapsed, [3.2, 0.05, 0.8], [9.5, 13.0, -4.5], 0.05);

  const lightingPreset =
    frame >= CELEBRATE_FRAME ? 'heavenlyGodRay' : frame >= KNOCKBACK_FRAME ? 'neonArena' : 'sunnyCartoon';

  return (
    <AbsoluteFill style={{backgroundColor: '#090d16'}}>
      <AudioDirector
        manifest={{
          bgmTracks: [
            {
              src: 'audio/height_bank/bgm_pizzicato.wav',
              startFrame: 0,
              durationInFrames: ENGINE_V3_DEMO_DURATION,
              baseVolume: 0.25,
              duckedVolume: 0.12,
            },
          ],
          voClips: [
            {
              src: 'audio/height_bank/vo_01.wav',
              startFrame: 10,
              durationInFrames: 110,
              rmsPerFrame: vo01Rms.rmsPerFrame,
            },
          ],
          sfxClips: [
            {src: 'audio/height_bank/sfx_vine_boom.wav', startFrame: KNOCKBACK_FRAME, volume: 0.9},
            {src: 'audio/height_bank/sfx_boing.wav', startFrame: CELEBRATE_FRAME, volume: 0.75},
          ],
          hussFrames: [CELEBRATE_FRAME],
        }}
      />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 48, near: 0.03, far: 2500, position: [0, 4, 15]}}
      >
        <DirectorCamera shots={SHOTS} impactFrames={[KNOCKBACK_FRAME, CELEBRATE_FRAME]} />
        <RobloxSkybox mode={frame >= KNOCKBACK_FRAME && frame < CELEBRATE_FRAME ? 'night' : 'day'} />
        <CinemaLighting preset={lightingPreset} godRayPosition={[0, 16, 0.8]} />

        {/* Street & Sidewalk Ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[140, 140]} />
          <meshStandardMaterial color="#334155" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.025, 1.0]} receiveShadow>
          <boxGeometry args={[120, 0.05, 6.5]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.85} />
        </mesh>

        {/* Living World Props: Moving Traffic & Swaying Trees */}
        <MovingTrafficCar laneZ={-5.5} startX={-30} endX={30} speedUnitsPerSec={14} color="#ef4444" />
        <MovingTrafficCar laneZ={-9.5} startX={30} endX={-30} speedUnitsPerSec={16} color="#3b82f6" phaseOffset={18} />
        <SwayingTree position={[-8.5, 0.05, -2.5]} scale={1.1} />
        <SwayingTree position={[8.5, 0.05, -2.5]} scale={1.25} phaseOffset={1.5} />

        {/* Keyframe-driven Hero Actor with pose blending, jump arc, lip-sync & anime FaceFX */}
        <AnimatedActor
          keyframes={HERO_KEYFRAMES}
          outfit="Street_Hoodie_Green"
          hair="Brown_Floof"
          mouthOpen={mouthOpen}
          floorY={0.05}
        />

        {/* Rival Character: angerVein before hit -> ragdoll knockback tumble after KNOCKBACK_FRAME */}
        <RobloxSeedCharacter
          outfit="Office_RedTie"
          hair="Blonde"
          face={frame >= KNOCKBACK_FRAME ? 'shocked' : 'angry'}
          faceEffect={frame >= KNOCKBACK_FRAME ? 'dizzySpiral' : 'angerVein'}
          pose={frame >= KNOCKBACK_FRAME ? 'ankleBreak' : 'stompRage'}
          position={frame >= KNOCKBACK_FRAME ? ragdoll.position : [3.2, 0.05, 0.8]}
          rotation={frame >= KNOCKBACK_FRAME ? ragdoll.rotation : [0, -0.45, 0]}
          scale={1.25}
        />

        {/* 3D Floating Speech Bubble */}
        <SpeechBubble3D
          text="BRO WHAT?!"
          position={[3.2, 7.6, 0.8]}
          startFrame={15}
          durationFrames={120}
        />

        {/* 3D VFX */}
        <ShockwaveRing triggerFrame={KNOCKBACK_FRAME} position={[1.8, 3.2, 0.8]} color="#38bdf8" />
        <ParticleBurst preset="sparks" triggerFrame={KNOCKBACK_FRAME} position={[2.2, 3.5, 0.8]} count={36} />
        <ParticleBurst preset="confetti" triggerFrame={CELEBRATE_FRAME} position={[0, 7.5, 0.8]} count={48} />
      </ThreeCanvas>

      <SpeedLinesOverlay active={frame >= KNOCKBACK_FRAME && frame < KNOCKBACK_FRAME + 36} intensity={0.62} />
      <WhipPanOverlay triggerFrames={[KNOCKBACK_FRAME, CELEBRATE_FRAME]} />
      <ChromaticImpactOverlay impactFrames={[KNOCKBACK_FRAME, CELEBRATE_FRAME]} />
      <ImpactFlashOverlay impactFrames={[KNOCKBACK_FRAME, CELEBRATE_FRAME]} />
      <FreezeFrameCard startFrame={FREEZE_FRAME} durationFrames={32} label="IT WAS AT THIS MOMENT..." />
      <ComicCalloutLayer callouts={CALLOUTS} />
      <ShortsHUD captions={CAPTIONS} topPercent={77} />
    </AbsoluteFill>
  );
};
