import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CinemaPipelineV24} from '../shaders/CinemaPipelineV24';
import {
  CinemaDirectorV24,
  evalTransitionOpticsV24,
  type CinemaShotV24,
} from '../camera/CinemaDirectorV24';
import {CinemaActorV29} from '../components/CinemaActorV29';
import {
  SeriesCastActorV29,
  SeriesCliffhangerCardV29,
  SeriesEpisodeTitleCardV29,
  type SeriesCharacterProfileV29,
} from '../series/SeriesEngineV29';
import {
  InonuStadium2003V28,
  TalkShowStudio3AdamV28,
} from '../locations/TumerSergen100YilWorldsV28';
import {SoccerBall3D} from '../locations/LivingStadiumArenaV24';
import {ParticleBurstV20, ShockwaveDomeV20} from '../vfx/CinemaVFXV20';
import {LowkeyCaptionsV27, type LowkeyCaptionBeatV27} from '../vfx/LowkeyCaptionsV27';

export const ENGINE_V29_SHOWCASE_FPS = 60;
export const ENGINE_V29_SHOWCASE_DURATION = 720; // Crisp 12.0s 60fps showcase!

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

// Reusable Series Cast Profiles (demonstrating 1-line cross-episode character consistency!)
const HERO_PROFILE: SeriesCharacterProfileV29 = {
  id: 'hero_kaan',
  displayName: 'Kaan',
  outfitPreset: 'varsityJacket',
  headwear: 'shortQuiff',
  shirtColor: '#1d4ed8',
  pantsColor: '#0f172a',
  shoeColor: '#f8fafc',
  skinColor: '#f0c49b',
};

const RIVAL_PROFILE: SeriesCharacterProfileV29 = {
  id: 'rival_mert',
  displayName: 'Mert',
  outfitPreset: 'executiveSuit',
  headwear: 'messyNoGlasses',
  shirtColor: '#1e293b',
  pantsColor: '#090d16',
  shoeColor: '#090d16',
  skinColor: '#e5b891',
  beardStyle: 'chimaevChinstrap',
};

const SHOWCASE_CAPTIONS: LowkeyCaptionBeatV27[] = [
  {
    id: 'c1',
    startFrame: 12,
    endFrame: 175,
    mode: 'default',
    redWords: ['KAYMASIZ', 'YÜRÜYÜŞ'],
    words: [
      {word: 'V29:', startFrame: 12, endFrame: 48},
      {word: 'KAYMASIZ', startFrame: 48, endFrame: 96},
      {word: 'YÜRÜYÜŞ', startFrame: 96, endFrame: 140},
      {word: '& DÖNÜŞ', startFrame: 140, endFrame: 175},
    ],
  },
  {
    id: 'c2',
    startFrame: 185,
    endFrame: 355,
    mode: 'default',
    redWords: ['DİZİ', 'DİYALOĞU'],
    words: [
      {word: 'CANLI', startFrame: 185, endFrame: 225},
      {word: 'DİZİ', startFrame: 225, endFrame: 268},
      {word: 'DİYALOĞU', startFrame: 268, endFrame: 312},
      {word: '& GÖZ TAKİBİ', startFrame: 312, endFrame: 355},
    ],
  },
  {
    id: 'c3',
    startFrame: 365,
    endFrame: 535,
    mode: 'goldQuote',
    redWords: ['SOL', 'AYAK', 'UÇAN'],
    words: [
      {word: 'AYAK DEĞİŞTİRME,', startFrame: 365, endFrame: 420},
      {word: 'SOL', startFrame: 420, endFrame: 448},
      {word: 'AYAK', startFrame: 448, endFrame: 478},
      {word: '& UÇAN KALECİ!', startFrame: 478, endFrame: 535},
    ],
  },
  {
    id: 'c4',
    startFrame: 545,
    endFrame: 660,
    mode: 'default',
    redWords: ['YENİ', 'DİZİ'],
    words: [
      {word: 'YENİ', startFrame: 545, endFrame: 580},
      {word: 'DİZİ', startFrame: 580, endFrame: 615},
      {word: 'HAZIR!', startFrame: 615, endFrame: 660},
    ],
  },
];

const IMPACT_FRAMES = [452, 480];

const EngineV29World: React.FC = () => {
  const frame = useCurrentFrame();

  const inWalkScene = frame < 180;
  const inDialogueScene = frame >= 180 && frame < 360;
  const inFootballScene = frame >= 360 && frame < 540;
  const inDramaScene = frame >= 540;

  // Football scene strike & ball rocket physics (360..540)
  const strikeF = 452;
  const netF = 480;
  const shotT = clamp01((frame - strikeF) / (netF - strikeF));
  const ballPos: [number, number, number] =
    frame < strikeF
      ? [
          -1.4 + Math.sin((frame - 360) * 0.18) * 0.35,
          0.36,
          lerp(-2.2, -7.8, clamp01((frame - 360) / (strikeF - 360))),
        ]
      : [
          lerp(-1.4, 2.35, easeOut(shotT)),
          lerp(0.42, 2.45, Math.sin(shotT * Math.PI * 0.65)),
          lerp(-7.8, -15.4, easeOut(shotT)),
        ];

  const shots: CinemaShotV24[] = useMemo(
    () => [
      // 1. Curved Zero-Slide Waypoint Walk & Live Eye-Lead Turn (0..180)
      {
        id: 'v29_walk_curve',
        startFrame: 0,
        endFrame: 180,
        transitionIn: 'hardCut',
        fromPos: [0.4, 3.8, 11.4],
        toPos: [0.1, 3.5, 9.2],
        lookAt: [0.0, 2.8, 2.4],
        fovStart: 50,
        fovEnd: 46,
        handheld: 0.04,
      },
      // 2. Seated Series Dialogue with seatLock & Live Eye-Lead Head Tracking (180..360)
      {
        id: 'v29_seated_dialogue_wide',
        startFrame: 180,
        endFrame: 270,
        transitionIn: 'hardCut',
        fromPos: [0.0, 3.35, 6.9],
        toPos: [0.0, 3.25, 6.1],
        lookAt: [0.0, 2.85, -1.35],
        fovStart: 48,
        fovEnd: 45,
        handheld: 0.04,
      },
      {
        id: 'v29_seated_laugh_cu',
        startFrame: 270,
        endFrame: 360,
        transitionIn: 'hardCut',
        fromPos: [1.1, 3.25, 4.4],
        toPos: [0.85, 3.20, 3.85],
        lookAt: [-1.45, 2.85, -1.35],
        fovStart: 42,
        fovEnd: 38,
        handheld: 0.04,
      },
      // 3. Master Football: Stepover Feint + Real Backpedal Sprint + Left-Foot Strike + Horizontal GK Dive!
      {
        id: 'v29_fb_stepover',
        startFrame: 360,
        endFrame: 438,
        transitionIn: 'hardCut',
        fromPos: [5.4, 4.6, 2.2],
        toPos: [4.8, 4.2, -1.8],
        lookAt: [-1.2, 2.1, -5.2],
        fovStart: 52,
        fovEnd: 48,
        handheld: 0.07,
      },
      {
        id: 'v29_fb_left_strike_dive',
        startFrame: 438,
        endFrame: 540,
        transitionIn: 'crashZoomIn',
        fromPos: [5.8, 4.4, -2.0],
        toPos: [4.4, 3.9, -4.6],
        lookAt: [-0.2, 2.1, -10.8],
        fovStart: 54,
        fovEnd: 50,
        handheld: 0.1,
      },
      // 4. Turkish Series High-Drama Staredown -> Table Slam -> Cliffhanger Card!
      {
        id: 'v29_drama_confrontation',
        startFrame: 540,
        endFrame: ENGINE_V29_SHOWCASE_DURATION + 10,
        transitionIn: 'hardCut',
        fromPos: [0.0, 3.45, 6.8],
        toPos: [0.0, 3.30, 5.2],
        lookAt: [0.0, 2.95, -0.5],
        fovStart: 46,
        fovEnd: 40,
        handheld: 0.06,
      },
    ],
    [],
  );

  const optics = evalTransitionOpticsV24(frame, shots, IMPACT_FRAMES);

  return (
    <>
      <CinemaDirectorV24
        frame={frame}
        shots={shots}
        impactFrames={IMPACT_FRAMES}
        shakeMagnitude={0.25}
      />

      {/* ==================== SCENE 1: ZERO-SLIDE WAYPOINT CURVED WALK ==================== */}
      {inWalkScene ? (
        <group>
          <TalkShowStudio3AdamV28 frame={frame} />
          {/* Hero walks smoothly along a curved C1 spline cleanly in front of coffee table with ZERO foot-skating! */}
          <SeriesCastActorV29
            profile={HERO_PROFILE}
            waypoints={[
              {frame: 0, pos: [-4.4, 0, 5.4]},
              {frame: 55, pos: [-2.2, 0, 3.6]},
              {frame: 115, pos: [-1.5, 0, 2.8], yaw: 1.05},
            ]}
            poseTimeline={[
              {startFrame: 0, pose: 'walkCasualSwagger', blendFrames: 0},
              {startFrame: 116, pose: 'argumentPointHand', blendFrames: 10},
            ]}
            lookAtTarget={[1.75, 3.5, 2.8]}
            lookAtStartFrame={95}
            mood={frame >= 116 ? 'hype' : 'happy'}
            mouthOpen={frame >= 116 ? 0.35 + Math.abs(Math.sin(frame * 0.25)) * 0.45 : 0}
          />
          {/* Rival leaning cool, then whipping smoothly over his shoulder to look straight at Hero! */}
          <SeriesCastActorV29
            profile={RIVAL_PROFILE}
            position={[1.75, 0, 2.8]}
            rotation={[0, -1.05, 0]}
            poseTimeline={[
              {startFrame: 0, pose: 'leanAgainstWallCool', blendFrames: 0},
              {startFrame: 96, pose: 'shoulderTapTurn', blendFrames: 12},
              {startFrame: 132, pose: 'dramaticStareDown', blendFrames: 10},
            ]}
            lookAtTarget={[-1.5, 3.5, 2.8]}
            lookAtStartFrame={96}
            mood={frame >= 116 ? 'smug' : 'neutral'}
          />
        </group>
      ) : null}

      {/* ==================== SCENE 2: SEATED SERIES DIALOGUE (ZERO CUSHION STANDING!) ==================== */}
      {inDialogueScene ? (
        <group>
          <TalkShowStudio3AdamV28 frame={frame} />
          <SeriesCastActorV29
            profile={HERO_PROFILE}
            position={[-1.55, 0.25, -1.35]}
            rotation={[0, 0.35, 0]}
            seatLock={true}
            poseTimeline={[
              {startFrame: 180, pose: 'sitTalkPassionate', blendFrames: 0},
              {startFrame: 270, pose: 'sitLaughHard', blendFrames: 12},
            ]}
            lookAtTarget={[1.55, 3.05, -1.35]}
            lookAtStartFrame={180}
            mood={frame >= 270 ? 'laugh' : 'happy'}
            mouthOpen={0.3 + Math.abs(Math.sin(frame * 0.32)) * 0.5}
          />
          <SeriesCastActorV29
            profile={RIVAL_PROFILE}
            position={[1.55, 0.25, -1.35]}
            rotation={[0, -0.35, 0]}
            seatLock={true}
            poseTimeline={[
              {startFrame: 180, pose: 'sitSchemeThink', blendFrames: 0},
              {startFrame: 255, pose: 'sitTalkPassionate', blendFrames: 12},
            ]}
            lookAtTarget={[-1.55, 3.05, -1.35]}
            lookAtStartFrame={185}
            mood={frame >= 270 ? 'mischievous' : 'smug'}
            mouthOpen={frame >= 255 && frame < 290 ? 0.4 : 0}
          />
        </group>
      ) : null}

      {/* ==================== SCENE 3: MASTER FOOTBALL PHYSICS (STEPOVER + BACKPEDAL + LEFT STRIKE + HORIZONTAL GK DIVE!) ==================== */}
      {inFootballScene ? (
        <group>
          <InonuStadium2003V28 frame={frame} isGoal={frame >= netF} />
          {/* #10 Attacker: Stepover Feint -> Windup -> Lethal LEFT-FOOTED Thunderbolt Strike! */}
          <CinemaActorV29
            outfitPreset="bjkMatchKit"
            jerseyNumber="10"
            headwear="messyNoGlasses"
            shirtColor="#f8fafc"
            pantsColor="#111827"
            shoeColor="#090d16"
            skinColor="#e5b891"
            waypoints={[
              {frame: 360, pos: [-1.4, 0, -1.2], yaw: Math.PI},
              {frame: 446, pos: [-1.4, 0, -6.8], yaw: Math.PI},
            ]}
            poseTimeline={[
              {startFrame: 360, pose: 'footballStepoverFeint', blendFrames: 0},
              {startFrame: 432, pose: 'footballKickWindup', blendFrames: 8},
              {startFrame: 452, pose: 'footballLeftStrike', blendFrames: 6},
              {startFrame: 492, pose: 'footballKneeSlide', blendFrames: 10},
            ]}
            mood={frame >= netF ? 'laugh' : 'mischievous'}
            impactFrames={[strikeF]}
          />
          {/* #3 Defender (REAL #3 GS kit!): True churning backpedalSprint (ZERO sliding statue!) */}
          <CinemaActorV29
            outfitPreset="gsMatchKit"
            jerseyNumber="3"
            headwear="shortQuiff"
            shirtColor="#dc2626"
            pantsColor="#ffffff"
            shoeColor="#090d16"
            skinColor="#e5b891"
            position={[-1.4, 0, lerp(-5.6, -10.4, clamp01((frame - 360) / 95))]}
            rotation={[0, 0, 0]}
            poseTimeline={[
              {startFrame: 360, pose: 'backpedalSprint', blendFrames: 0},
              {startFrame: 482, pose: 'facepalm', blendFrames: 10},
            ]}
            mood={frame >= netF ? 'crying' : 'terrified'}
          />
          {/* Goalkeeper executing TRUE AIRBORNE HORIZONTAL DIVE (`gkDive`)! */}
          <CinemaActorV29
            outfitPreset="casualTee"
            headwear="shortQuiff"
            shirtColor="#047857"
            pantsColor="#111827"
            shoeColor="#090d16"
            skinColor="#c9936d"
            position={[0.0, 0, -13.1]}
            rotation={[0, 0, 0]}
            gkDive={{
              startFrame: strikeF + 4,
              durationFrames: 36,
              direction: 1,
              reachDistance: 2.9,
              peakHeight: 1.35,
            }}
            mood={frame >= netF ? 'shocked' : 'worried'}
          />
          <SoccerBall3D position={ballPos} spin={[frame * 0.35, frame * 0.16, 0]} scale={1.1} />
          {frame >= strikeF && frame < strikeF + 32 ? (
            <ShockwaveDomeV20
              position={[-1.4, 1.1, -7.6]}
              frame={frame}
              triggerFrame={strikeF}
              color="#facc15"
              maxRadius={7.0}
            />
          ) : null}
          {frame >= netF && frame < netF + 48 ? (
            <ParticleBurstV20
              position={[2.35, 2.4, -14.8]}
              frame={frame}
              triggerFrame={netF}
              colors={['#ffffff', '#facc15', '#111827']}
              count={34}
              speed={4.8}
            />
          ) : null}
        </group>
      ) : null}

      {/* ==================== SCENE 4: TURKISH DRAMA CONFRONTATION ==================== */}
      {inDramaScene ? (
        <group>
          <TalkShowStudio3AdamV28 frame={frame} />
          <SeriesCastActorV29
            profile={HERO_PROFILE}
            position={[-1.5, 0, -0.4]}
            rotation={[0, 1.18, 0]}
            poseTimeline={[
              {startFrame: 540, pose: 'dramaticStareDown', blendFrames: 0},
              {startFrame: 585, pose: 'slamTableAngry', blendFrames: 10},
            ]}
            lookAtTarget={[1.5, 3.5, -0.4]}
            lookAtStartFrame={540}
            mood="angry"
          />
          <SeriesCastActorV29
            profile={RIVAL_PROFILE}
            position={[1.5, 0, -0.4]}
            rotation={[0, -1.18, 0]}
            poseTimeline={[
              {startFrame: 540, pose: 'dramaticStareDown', blendFrames: 0},
              {startFrame: 590, pose: 'broHugCelebrate', blendFrames: 12},
            ]}
            lookAtTarget={[-1.5, 3.5, -0.4]}
            lookAtStartFrame={540}
            mood={frame >= 590 ? 'laugh' : 'mischievous'}
          />
        </group>
      ) : null}

      <CinemaPipelineV24
        motionBlur={optics.motionBlur}
        zoomBlur={optics.zoomBlur}
        chromatic={0.0009 + optics.chromaticBoost}
        bloomStrength={0.22}
        bloomThreshold={1.24}
        saturation={1.14}
        contrast={1.07}
        vignette={0.14}
        sharpen={0.26}
      />
    </>
  );
};

export const EngineV29SeriesShowcase: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#050a18'}}>
    <ThreeCanvas
      width={1080}
      height={1920}
      shadows="percentage"
      dpr={1}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.98,
      }}
      camera={{fov: 50, near: 0.1, far: 300, position: [0.6, 3.8, 10.4]}}
    >
      <EngineV29World />
    </ThreeCanvas>

    {/* Reusable Netflix/BluTV-Style Series Episode Cold-Open Stamp */}
    <SeriesEpisodeTitleCardV29
      seriesTitle="MOTOR V29 • DİZİ STÜDYOSU"
      episodeLabel="ANİMASYON GÜNCELLEMESİ"
      startFrame={8}
      durationFrames={155}
    />

    <LowkeyCaptionsV27 beats={SHOWCASE_CAPTIONS} bottomPx={290} />

    {/* Dramatic Cliffhanger Card preview in final 1.2s */}
    <SeriesCliffhangerCardV29
      text="YENİ DİZİ • BÖLÜM 1 HAZIR!"
      startFrame={652}
    />

    {/* Clean Epic Cinema Score underneath */}
    <Audio src={staticFile('audio/tumer_sergen_100yil/bgm_epic_100yil.wav')} volume={0.42} />
  </AbsoluteFill>
);
