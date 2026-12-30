import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {YaoMingCourt} from '../locations/YaoMingCourt';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {CrowdRow} from '../components/CrowdRow';
import {WorldProp} from '../components/PropRegistry';
import {DirectorCamera, type ShotCue} from '../camera/DirectorCamera';
import {ImpactFlashOverlay, ParticleBurst, ShockwaveRing, SpeedLinesOverlay} from '../vfx';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {ComicCalloutLayer, type CalloutCue} from '../components/ComicCallout';
import {clamp01, easeOutCubic} from '../animation/poses';

export const ENGINE_V2_DEMO_DURATION = 360; // 6.0s @ 60 FPS

const DROP_HIT = 120;
const CELEBRATE_HIT = 210;
const IMPACT_FRAMES = [DROP_HIT, CELEBRATE_HIT];

const SHOTS: ShotCue[] = [
  {
    id: 'buildup',
    startFrame: 0,
    endFrame: DROP_HIT,
    fromPos: [-8.5, 5.2, 24.5],
    toPos: [-2.0, 5.0, 21.5],
    fromLookAt: [0, 5.5, 0],
    toLookAt: [0, 6.2, 0],
    fovFrom: 52,
    fovTo: 46,
    ease: 'easeInOut',
    handheldAmount: 0.08,
  },
  {
    id: 'impact',
    startFrame: DROP_HIT,
    endFrame: CELEBRATE_HIT,
    fromPos: [7.5, 3.8, 26.0],
    toPos: [0.5, 4.6, 22.5],
    fromLookAt: [0, 6.4, 0],
    toLookAt: [0, 6.6, 0],
    fovFrom: 54,
    fovTo: 48,
    rollFrom: -0.04,
    rollTo: 0,
    ease: 'whip',
  },
  {
    id: 'finale',
    startFrame: CELEBRATE_HIT,
    endFrame: ENGINE_V2_DEMO_DURATION,
    fromPos: [0, 4.4, 28.0],
    toPos: [0, 4.8, 24.0],
    fromLookAt: [0, 6.4, -1.0],
    toLookAt: [0, 6.8, -1.0],
    fovFrom: 52,
    fovTo: 47,
    rollFrom: 0.03,
    rollTo: 0,
    ease: 'easeOut',
  },
];

const CAPTIONS: CaptionCue[] = [
  {
    text: 'ENGINE V2 JUST CHANGED EVERYTHING',
    startFrame: 10,
    endFrame: 118,
    words: [
      {text: 'ENGINE', startFrame: 10, endFrame: 30},
      {text: 'V2', startFrame: 31, endFrame: 48, color: '#38bdf8'},
      {text: 'JUST', startFrame: 49, endFrame: 66},
      {text: 'CHANGED', startFrame: 67, endFrame: 90},
      {text: 'EVERYTHING!', startFrame: 91, endFrame: 118, color: '#FFE135'},
    ],
  },
  {
    text: 'POSE BLEND + VFX + CROWD',
    startFrame: 122,
    endFrame: 350,
    highlight: true,
    words: [
      {text: 'POSE', startFrame: 122, endFrame: 155},
      {text: 'BLEND', startFrame: 156, endFrame: 195, color: '#4ade80'},
      {text: '+', startFrame: 196, endFrame: 210},
      {text: 'VFX', startFrame: 211, endFrame: 265, color: '#FFE135'},
      {text: 'LIVE!', startFrame: 266, endFrame: 350, color: '#f87171'},
    ],
  },
];

const CALLOUTS: CalloutCue[] = [
  {
    text: 'BOOM!',
    startFrame: DROP_HIT,
    durationFrames: 38,
    xPercent: 28,
    yPercent: 15,
    rotateDeg: -10,
    color: '#FFE135',
    badgeColor: '#dc2626',
    fontSize: 82,
  },
  {
    text: '+50 V2!',
    startFrame: CELEBRATE_HIT,
    durationFrames: 42,
    xPercent: 72,
    yPercent: 15,
    rotateDeg: 8,
    color: '#ffffff',
    badgeColor: '#2563eb',
    fontSize: 82,
  },
];

export const EngineV2Demo: React.FC = () => {
  const frame = useCurrentFrame();

  // Smooth pose transition across DROP_HIT (frames 110..135)
  const blendAlpha = easeOutCubic(clamp01((frame - (DROP_HIT - 10)) / 25));
  const landingSquash =
    frame >= DROP_HIT && frame < DROP_HIT + 14
      ? Math.sin(((frame - DROP_HIT) / 14) * Math.PI) * 0.85
      : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#090d16'}}>
      <AbsoluteFill style={{filter: 'contrast(1.2) saturate(1.16)'}}>
        <ThreeCanvas
          width={1080}
          height={1920}
          shadows
          dpr={1}
          camera={{fov: 48, near: 0.1, far: 320, position: [0, 4, 16]}}
        >
          <DirectorCamera shots={SHOTS} impactFrames={IMPACT_FRAMES} />
          <YaoMingCourt scoreYao={frame >= DROP_HIT ? 50 : 0} rimShake={0} />

          {/* Living animated background crowd along bleachers */}
          <CrowdRow count={10} spacing={2.8} position={[0, 1.5, -13.5]} bpm={128} seed={11} />
          <CrowdRow count={9} spacing={3.0} position={[0, 3.3, -15.6]} bpm={128} seed={29} />

          {/* Hero giant with custom blue/gold jersey, trophy/basketball, smooth pose blend & squash */}
          <RobloxSeedCharacter
            outfit="Casual_GreyHoodie"
            hair="Black_Messy_Anime"
            face={frame >= DROP_HIT ? 'laugh' : 'angry'}
            bodyPreset="giant"
            jersey={{number: '23', primaryColor: '#1d4ed8', trimColor: '#facc15'}}
            pose={frame >= DROP_HIT ? 'cheerJump' : 'slamWindup'}
            blendFromPose={frame >= DROP_HIT - 10 && frame < DROP_HIT + 15 ? 'slamWindup' : null}
            blendAlpha={blendAlpha}
            heldProp={frame >= CELEBRATE_HIT ? 'trophy' : 'basketball'}
            squashStretch={landingSquash}
            scale={2.1}
            position={[0, 0.1, 1.5]}
            rotation={[0, 0, 0]}
          />

          {/* Buff hype-man on left with cashStack */}
          <RobloxSeedCharacter
            outfit="Businessman_Suit"
            hair="Blonde"
            face="smug"
            bodyPreset="buff"
            wearingShades={true}
            pose="crossStep"
            heldProp="cashStack"
            scale={1.35}
            position={[-5.4, 0.1, 1.0]}
            rotation={[0, 0.35, 0]}
          />

          {/* Lanky announcer on right with microphone */}
          <RobloxSeedCharacter
            outfit="Street_Hoodie_Green"
            hair="Brown_Floof"
            face="bigSmile"
            bodyPreset="lanky"
            pose="crowdCheer"
            heldProp="microphone"
            scale={1.25}
            position={[5.4, 0.1, 1.0]}
            rotation={[0, -0.35, 0]}
          />

          {/* Floating trophy/chain showcase prop */}
          <WorldProp
            id="chain"
            position={[-3.2, 12.8 + Math.sin(frame * 0.12) * 0.3, 1.8]}
            rotation={[0, frame * 0.06, 0]}
            scale={1.5}
          />

          {/* Deterministic 3D VFX bursts & shockwaves */}
          <ShockwaveRing triggerFrame={DROP_HIT} position={[0, 4.2, 2.2]} color="#FFE135" endScale={9.5} />
          <ParticleBurst preset="sparks" triggerFrame={DROP_HIT} position={[0, 5.5, 2.0]} count={40} />
          <ParticleBurst preset="confetti" triggerFrame={CELEBRATE_HIT} position={[0, 8.5, 1.5]} count={52} />
          <ParticleBurst preset="cashBills" triggerFrame={CELEBRATE_HIT} position={[-6.8, 5.0, 0.8]} count={24} />
        </ThreeCanvas>
      </AbsoluteFill>

      <SpeedLinesOverlay
        active={frame >= DROP_HIT && frame < DROP_HIT + 42}
        intensity={0.72}
        color="rgba(255, 225, 53, 0.82)"
      />
      <ImpactFlashOverlay impactFrames={IMPACT_FRAMES} />
      <ComicCalloutLayer callouts={CALLOUTS} />
      <ShortsHUD captions={CAPTIONS} />
    </AbsoluteFill>
  );
};
