import React, {useMemo} from 'react';
import * as THREE from 'three';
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
  TEK_ERKEK_DURATION,
  TEK_ERKEK_LINES,
  TEK_ERKEK_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/tek_erkek/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {
  BakeryShopFront3D,
  FrontDoorSiegeSet3D,
  GothCafeCorner3D,
  LivingVibrantTownV14,
} from '../locations/LivingVibrantTownV14';
import {CinemaLookOverlayV13} from '../locations/ArtisticWorldAssetsV13';
import {
  FloatingHearts3D,
  FlowerBouquetHeld3D,
  GiftBox3D,
  IcedCoffeeHeld3D,
  TownGirl3D,
  TurkishBreadLoaf3D,
} from '../props/TownGirls3D';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions} from '../vfx/ViralCaptionEngine';
import {SigmaEditFlash} from '../vfx/MemeEngineV11';
import {AnimeImpactFrames, MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const BU_KASABADA_TEK_ERKEK_DURATION = TEK_ERKEK_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = TEK_ERKEK_TIMELINE;
const S = TEK_ERKEK_TIMELINE.scenes;

function getMouthOpen(frame: number, speakerFilter?: 'narrator' | 'mascot'): number {
  for (const line of TEK_ERKEK_LINES) {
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

function isSpeechActive(frame: number): boolean {
  for (const line of TEK_ERKEK_LINES) {
    if (frame >= line.startFrame - 3 && frame <= line.endFrame + 3) return true;
  }
  return false;
}

/** Confetti particles for Plaza celebration */
const PlazaConfetti3D: React.FC<{frame: number; origin: [number, number, number]}> = ({
  frame,
  origin,
}) => (
  <group position={origin}>
    {Array.from({length: 20}).map((_, i) => {
      const seed = (i * 137.5) % 360;
      const x = Math.sin(seed) * 4.0;
      const z = Math.cos(seed) * 3.0;
      const y = 7.8 - ((frame * 0.14 + i * 0.65) % 7.4);
      const col = i % 3 === 0 ? '#f472b6' : i % 3 === 1 ? '#fde047' : '#38bdf8';
      return (
        <mesh key={i} position={[x, y, z]} rotation={[frame * 0.12 + i, frame * 0.09, i * 0.7]}>
          <boxGeometry args={[0.3, 0.04, 0.2]} />
          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.65} />
        </mesh>
      );
    })}
  </group>
);

export const BuKasabadaTekErkek: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const speechActive = isSpeechActive(frame);
  const inSilenceGap = frame >= T.silenceStartFrame && frame < S.s6GothIcedCoffee.start;
  const bgmVolume = inSilenceGap ? 0 : speechActive ? 0.12 : 0.24;

  const activeHuss = T.hussHits.find((h) => frame >= h.frame && frame < h.frame + h.duration);
  const fadeBlack =
    frame >= T.fadeOutStartFrame
      ? interpolate(frame, [T.fadeOutStartFrame, TEK_ERKEK_DURATION - 2], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  const allImpactFrames = useMemo(
    () => [
      18,
      52,
      86,
      120,
      T.s1DoorOutsideFrame,
      166,
      202,
      T.noLoveZoomFrame,
      T.gothSpotFrame,
      ...T.hussHits.map((h) => h.frame),
    ],
    [],
  );

  const boomFlashOpacity =
    (frame >= T.noLoveZoomFrame && frame <= T.noLoveZoomFrame + 2) ||
    (frame >= T.tripleHuss3 && frame <= T.tripleHuss3 + 4)
      ? interpolate(
          frame >= T.tripleHuss3 ? frame - T.tripleHuss3 : frame - T.noLoveZoomFrame,
          [0, 4],
          [0.82, 0],
          {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
        )
      : 0;

  const doorHealthPct = Math.max(
    3,
    Math.round(
      interpolate(frame, [0, S.s1DoorSiege.end - 15], [100, 3], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }),
    ),
  );

  const cameraShots: CinemaShotCue[] = useMemo(
    () => [
      // Scene 1a: Interior 3/4 Side View — Mascot bracing door + girls visibly pushing RIGHT behind door!
      {
        id: 's1_door_inside',
        preset: 'modernFraming',
        startFrame: S.s1DoorSiege.start,
        endFrame: T.s1DoorOutsideFrame,
        target: [-0.2, 2.7, 0.2],
        frameTargets: [
          {pos: [-1.8, 2.7, 0.2], width: 2.2, height: 5.2},
          {pos: [1.4, 2.7, 0.2], width: 2.2, height: 5.2},
        ],
        distanceScale: 1.06,
      },
      // Scene 1b: Exterior Porch — Girls pounding & pushing front door!
      {
        id: 's1_door_outside',
        preset: 'modernFraming',
        startFrame: T.s1DoorOutsideFrame,
        endFrame: S.s1DoorSiege.end,
        target: [0, 2.7, -0.5],
        frameTargets: [
          {pos: [-2.2, 2.7, -0.8], width: 2.2, height: 5.2},
          {pos: [2.2, 2.7, -0.8], width: 2.2, height: 5.2},
          {pos: [0, 2.8, -1.6], width: 2.6, height: 5.4},
        ],
        distanceScale: 1.06,
      },
      // Scene 2: Real Running Chase down the Wide Living Town Boulevard!
      {
        id: 's2_town_chase',
        preset: 'modernFraming',
        startFrame: S.s2ChaseNoLove.start,
        endFrame: T.noLoveZoomFrame,
        target: [0, 2.8, -0.8],
        frameTargets: [
          {pos: [-2.4, 2.6, -2.0], width: 2.2, height: 5.2},
          {pos: [2.4, 2.6, -2.0], width: 2.2, height: 5.2},
          {pos: [0, 2.7, 1.2], width: 2.4, height: 5.2},
        ],
        distanceScale: 1.08,
      },
      // "Ama ben kimseye aşık olmam." Clean Face Punch-Zoom!
      {
        id: 's2_no_love_zoom',
        preset: 'modernFraming',
        startFrame: T.noLoveZoomFrame,
        endFrame: S.s2ChaseNoLove.end,
        target: [0, 3.65, 1.2],
        autoFrameSubjectHeight: 3.1,
        distanceScale: 1.08,
      },
      // Scene 3: Real Bakery Front ("🥖 TAZE FIRIN") — Bouquet in Selin's hand, Bread in Mascot's hand!
      {
        id: 's3_selin_bakery',
        preset: 'modernFraming',
        startFrame: S.s3SelinBakery.start,
        endFrame: S.s3SelinBakery.end,
        target: [0, 2.9, -0.4],
        frameTargets: [
          {pos: [-1.4, 2.7, 0.3], width: 2.2, height: 5.4},
          {pos: [1.4, 2.7, 0.3], width: 2.2, height: 5.4},
          {pos: [0, 5.4, -3.4], width: 5.6, height: 2.2},
        ],
        distanceScale: 1.04,
      },
      // Scene 4: Defne & Zeynep with Confetti & Gifts at Plaza
      {
        id: 's4_plaza_gifts',
        preset: 'modernFraming',
        startFrame: S.s4DefneZeynepPlaza.start,
        endFrame: S.s4DefneZeynepPlaza.end,
        target: [0, 2.7, 0],
        frameTargets: [
          {pos: [-2.2, 2.6, -0.6], width: 2.0, height: 5.2},
          {pos: [2.2, 2.6, -0.6], width: 2.0, height: 5.2},
          {pos: [0, 2.6, 0.4], width: 2.2, height: 5.2},
        ],
        distanceScale: 1.06,
      },
      // Scene 5: Real Street Corner Goth Cafe ("☕ GOTH KAFE") -> Mascot spots Mira & "HAA!!"
      {
        id: 's5_spot_goth',
        preset: 'modernFraming',
        startFrame: S.s5SpotGothMira.start,
        endFrame: S.s5SpotGothMira.end,
        target: [0.3, 2.9, -0.4],
        frameTargets: [
          {pos: [-1.6, 2.7, 0.6], width: 2.2, height: 5.4},
          {pos: [1.8, 2.9, -1.0], width: 2.4, height: 5.6},
        ],
        distanceScale: 1.06,
      },
      // Scene 6: Goth Girl Mira sipping Iced Coffee at Corner Table -> Mascot falls in love!
      {
        id: 's6_goth_coffee',
        preset: 'modernFraming',
        startFrame: S.s6GothIcedCoffee.start,
        endFrame: S.s6GothIcedCoffee.end,
        target: [0.2, 2.8, -0.2],
        frameTargets: [
          {pos: [-1.4, 2.6, 0.4], width: 2.2, height: 5.2},
          {pos: [1.5, 2.7, -0.5], width: 2.4, height: 5.2},
        ],
        distanceScale: 1.04,
      },
      // Scene 7: Mascot Walks Up Cleanly -> Triple HUSS! HUSS! HUSS! Flex Showcase!
      {
        id: 's7_walk_and_flex',
        preset: 'modernFraming',
        startFrame: S.s7TripleHussFlex.start,
        endFrame: T.tripleHussStart,
        target: [-0.2, 2.7, 0.1],
        frameTargets: [
          {pos: [-2.4, 2.7, 0.5], width: 2.4, height: 5.2},
          {pos: [1.6, 2.7, -0.3], width: 2.2, height: 5.2},
        ],
        distanceScale: 1.06,
      },
      {
        id: 's7_triple_huss_hit',
        preset: 'lowAngleHero',
        startFrame: T.tripleHussStart,
        endFrame: S.s7TripleHussFlex.end,
        target: [0.1, 2.9, 0.1],
        frameTargets: [
          {pos: [-1.1, 2.8, 0.4], width: 2.4, height: 5.2},
          {pos: [1.5, 2.8, -0.2], width: 2.2, height: 5.2},
        ],
        distanceScale: 1.04,
      },
      // Scene 8: Goth Girl Mira Blushing & Impressed — Purple Hearts Bursting!
      {
        id: 's8_goth_impressed',
        preset: 'modernFraming',
        startFrame: S.s8GothImpressed.start,
        endFrame: S.s8GothImpressed.end,
        target: [0.3, 2.8, 0.1],
        frameTargets: [
          {pos: [-1.2, 2.6, 0.3], width: 2.2, height: 5.2},
          {pos: [1.4, 2.8, -0.1], width: 2.4, height: 5.4},
        ],
        distanceScale: 1.02,
      },
      // Scene 9: Sunset Cool Walk Together while Shocked Town Girls Watch!
      {
        id: 's9_sunset_walk',
        preset: 'modernFraming',
        startFrame: S.s9SunsetWalkShocked.start,
        endFrame: S.s9SunsetWalkShocked.end,
        target: [0, 2.7, 0.2],
        frameTargets: [
          {pos: [-2.4, 2.6, -2.5], width: 2.0, height: 5.0},
          {pos: [2.4, 2.6, -2.5], width: 2.0, height: 5.0},
          {pos: [0, 2.7, 0.5], width: 3.4, height: 5.2},
        ],
        distanceScale: 1.06,
      },
      // Scene 10: Final Shot TOGETHER with Blushing Goth Girl Mira + Mascot Wink!
      {
        id: 's10_wink_together',
        preset: 'modernFraming',
        startFrame: S.s10WinkFinale.start,
        endFrame: S.s10WinkFinale.end,
        target: [0.1, 3.1, 0.3],
        frameTargets: [
          {pos: [-0.85, 3.1, 0.35], width: 2.0, height: 4.3},
          {pos: [0.95, 3.1, 0.3], width: 2.0, height: 4.3},
        ],
        distanceScale: 1.04,
      },
    ],
    [],
  );

  const inS1 = frame >= S.s1DoorSiege.start && frame < S.s1DoorSiege.end;
  const inS1Outside = inS1 && frame >= T.s1DoorOutsideFrame;
  const inS2 = frame >= S.s2ChaseNoLove.start && frame < S.s2ChaseNoLove.end;
  const inS3 = frame >= S.s3SelinBakery.start && frame < S.s3SelinBakery.end;
  const inS4 = frame >= S.s4DefneZeynepPlaza.start && frame < S.s4DefneZeynepPlaza.end;
  const inS5 = frame >= S.s5SpotGothMira.start && frame < S.s5SpotGothMira.end;
  const inS6 = frame >= S.s6GothIcedCoffee.start && frame < S.s6GothIcedCoffee.end;
  const inS7 = frame >= S.s7TripleHussFlex.start && frame < S.s7TripleHussFlex.end;
  const inS8 = frame >= S.s8GothImpressed.start && frame < S.s8GothImpressed.end;
  const inS9 = frame >= S.s9SunsetWalkShocked.start && frame < S.s9SunsetWalkShocked.end;
  const inS10 = frame >= S.s10WinkFinale.start;

  const inNoLoveBeat = inS2 && frame >= T.noLoveZoomFrame;
  const inTripleHuss = inS7 && frame >= T.tripleHussStart;
  const isWinking = inS10 && frame >= T.winkFrame && frame < T.winkFrame + 28;

  // Scene 2 running chase Z-progression
  const chaseProgress = inS2
    ? interpolate(frame, [S.s2ChaseNoLove.start, T.noLoveZoomFrame], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const mascotChaseZ = -0.3 + chaseProgress * 1.65;
  const girlsChaseZ = -3.1 + chaseProgress * 1.75;

  // Scene 3: Mascot genuinely walks straight forward past Selin holding his fresh Turkish bread!
  const s3MascotZ = inS3
    ? interpolate(frame, [S.s3SelinBakery.start, S.s3SelinBakery.end], [-2.4, 2.55], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0.3;

  // Scene 7 clean walk-up from left to face Mira before Triple HUSS!
  const s7WalkEnd = T.tripleHussStart - 48;
  const s7IsWalking = inS7 && frame < s7WalkEnd;
  const s7MascotX = inS7
    ? interpolate(frame, [S.s7TripleHussFlex.start, s7WalkEnd], [-3.2, -1.1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : -1.1;

  // Scene 7 Mira reaction stages: cool -> shocked (HUSS #1) -> shy blushing (HUSS #2 & #3!)
  const s7MiraShy = inS7 && frame >= T.tripleHuss2;
  const s7MiraShocked = inS7 && frame >= T.tripleHussStart && frame < T.tripleHuss2;

  const cinemaMood: 'goldenDay' | 'dreamySunset' | 'neonPhonkNight' =
    inS9 || inS10 ? 'dreamySunset' : inS7 && inTripleHuss ? 'neonPhonkNight' : 'goldenDay';

  return (
    <AbsoluteFill style={{backgroundColor: '#020617'}}>
      {/* Classic Channel BGM */}
      <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVolume} />

      {/* Zero-Drift Turkish VO Clips */}
      {TEK_ERKEK_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame + 2}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Scene 1: Door Pounding Thuds + Frantic Shouting Turkish Town Girls Outside! */}
      {[18, 52, 86, 120, 166, 202].map((df, i) => (
        <Sequence key={`door_bang_${i}`} from={df} durationInFrames={20}>
          <Audio src={staticFile('audio/tek_erkek/sfx_door_bang.wav')} volume={0.85} />
        </Sequence>
      ))}
      <Sequence from={14} durationInFrames={95}>
        <Audio src={staticFile('audio/tek_erkek/girl_shout_1_in.wav')} volume={0.34} />
      </Sequence>
      <Sequence from={68} durationInFrames={83}>
        <Audio src={staticFile('audio/tek_erkek/girl_shout_2_in.wav')} volume={0.34} />
      </Sequence>
      <Sequence from={153} durationInFrames={98}>
        <Audio src={staticFile('audio/tek_erkek/girl_shout_3_out.wav')} volume={0.44} />
      </Sequence>
      <Sequence from={198} durationInFrames={56}>
        <Audio src={staticFile('audio/tek_erkek/girl_shout_4_out.wav')} volume={0.4} />
      </Sequence>

      {/* "Ben kimseye aşık olmam." Vine Boom */}
      <Sequence from={T.noLoveZoomFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.86} />
      </Sequence>

      {/* Scene 5: "HAA!" Shocked-in-Love Gasp + Record Scratch */}
      <Sequence from={T.gothSpotFrame} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.recordScratchFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.88} />
      </Sequence>

      {/* Scene 6 & Scene 8 Aura Chimes */}
      <Sequence from={T.gothHeartFirstFrame} durationInFrames={38}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.74} />
      </Sequence>
      <Sequence from={S.s8GothImpressed.start + 15} durationInFrames={42}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.84} />
      </Sequence>

      {/* Scene 10: Deadpan Wink Ding */}
      <Sequence from={T.winkFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.85} />
      </Sequence>

      {/* All HUSS! Hits (including Triple HUSS! HUSS! HUSS! Flex Showcase!) */}
      {T.hussHits.map((h, i) => (
        <Sequence key={`huss_${i}`} from={h.frame} durationInFrames={h.duration + 6}>
          <Audio src={staticFile(h.file)} volume={0.92} />
          {h.hasBoom && <Audio src={staticFile(SFX_FILES.vineBoom.src)} volume={0.9} />}
        </Sequence>
      ))}

      {/* Main Engine V14 Living Town 3D Stage */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 42, near: 0.03, far: 2500, position: [0, 3.2, 11.2]}}
      >
        <CinemaCameraRig shots={cameraShots} impactFrames={allImpactFrames} />

        {/* SCENE 1: KILLER 3S FRONT DOOR SIEGE (Girls visibly pushing RIGHT behind door + Exterior cut!) */}
        {inS1 && (
          <>
            {!inS1Outside ? (
              <group rotation={[0, -1.12, 0]} position={[-0.25, 0, 0.25]}>
                <FrontDoorSiegeSet3D frame={frame} exteriorView={false} />
                {/* Mascot holding door tightly from inside (hands cleanly on inner face!) */}
                <GroundedShadow position={[0, 0, -0.24]} />
                <ModernRobloxCharacter
                  {...CHANNEL_MASCOT_PROPS}
                  position={[0, 0, -0.24]}
                  rotation={[0, 0, 0]}
                  pose="braceDoorHold"
                  mood="shocked"
                  mouthOpen={getMouthOpen(frame, 'mascot')}
                />
                {/* REAL 3D TOWN GIRLS VISIBLY PUSHING RIGHT BEHIND THE DOOR (zero door clipping!) */}
                <TownGirl3D
                  girlId="selin"
                  position={[-0.65, 0, 2.72]}
                  rotation={[0, Math.PI, 0]}
                  pose="pushDoorCrowd"
                  mood="happy"
                />
                <TownGirl3D
                  girlId="elif"
                  position={[0.75, 0, 2.72]}
                  rotation={[0, Math.PI, 0]}
                  pose="pushDoorCrowd"
                  phaseOffset={0.3}
                  mood="happy"
                />
                <TownGirl3D
                  girlId="defne"
                  position={[0.05, 0, 3.55]}
                  rotation={[0, Math.PI, 0]}
                  pose="cheerJump"
                  phaseOffset={0.5}
                  mood="happy"
                />
              </group>
            ) : (
              <>
                <LivingVibrantTownV14 frame={frame} mood="goldenDay" lightingPreset="goldenDay" />
                <group rotation={[0, 0.55, 0]} position={[0, 0, -0.4]}>
                  <group position={[0, 0, -2.4]}>
                    <mesh position={[0, 4.5, -0.4]} castShadow receiveShadow>
                      <boxGeometry args={[8.6, 9.0, 1.0]} />
                      <meshStandardMaterial color="#fef3c7" roughness={0.82} />
                    </mesh>
                    <mesh position={[0, 6.2, 1.2]} rotation={[0.25, 0, 0]} castShadow>
                      <boxGeometry args={[5.4, 0.35, 2.8]} />
                      <meshStandardMaterial color="#e11d48" roughness={0.65} />
                    </mesh>
                    <group position={[0, 0, 0.2 - Math.pow(Math.abs(Math.sin(frame * 0.42)), 4.0) * 0.08]}>
                      <mesh position={[0, 2.7, 0]} castShadow>
                        <boxGeometry args={[2.9, 5.4, 0.24]} />
                        <meshStandardMaterial color="#78350f" roughness={0.55} />
                      </mesh>
                      <mesh position={[1.05, 2.35, 0.18]}>
                        <boxGeometry args={[0.38, 0.14, 0.16]} />
                        <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
                      </mesh>
                      <mesh position={[0, 4.05, 0.14]}>
                        <planeGeometry args={[1.6, 1.25]} />
                        <meshBasicMaterial color="#bae6fd" />
                      </mesh>
                    </group>
                  </group>
                  {(
                    [
                      ['selin', -0.9, -1.2, 0.2, 0],
                      ['elif', 0.9, -1.2, -0.2, 0.25],
                      ['defne', -2.1, -0.4, 0.35, 0.5],
                      ['zeynep', 2.1, -0.4, -0.35, 0.75],
                    ] as const
                  ).map(([gid, x, z, ry, po]) => (
                    <React.Fragment key={gid}>
                      <GroundedShadow position={[x, 0, z]} />
                      <TownGirl3D
                        girlId={gid}
                        position={[x, 0, z]}
                        rotation={[0, Math.PI + ry, 0]}
                        pose="pushDoorCrowd"
                        phaseOffset={po}
                        mood="happy"
                        rightHandGrip={gid === 'selin' ? 'uprightCup' : 'none'}
                        boneProps={gid === 'selin' ? {rightHand: <FlowerBouquetHeld3D scale={1.0} />} : undefined}
                      />
                    </React.Fragment>
                  ))}
                  <FloatingHearts3D frame={frame} origin={[0, 3.6, -1.2]} emoji="💖" count={8} />
                </group>
              </>
            )}
          </>
        )}

        {/* SCENE 2: REAL RUNNING CHASE (Mascot RUNNING + All 4 Girls RUNNING Behind Him!) -> "Ben kimseye aşık olmam." */}
        {inS2 && (
          <>
            <LivingVibrantTownV14 frame={frame} mood="goldenDay" lightingPreset="goldenDay" />
            <GroundedShadow position={[0, 0, mascotChaseZ]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[0, 0, mascotChaseZ]}
              pose={inNoLoveBeat ? 'smugFold' : 'run'}
              mood="deadpan"
              mouthOpen={getMouthOpen(frame, 'narrator')}
            />
            {!inNoLoveBeat && (
              <>
                <GroundedShadow position={[-1.9, 0, girlsChaseZ]} />
                <TownGirl3D
                  girlId="selin"
                  position={[-1.9, 0, girlsChaseZ]}
                  rotation={[0, 0.14, 0]}
                  pose="run"
                  rightHandGrip="uprightCup"
                  boneProps={{rightHand: <FlowerBouquetHeld3D scale={0.95} />}}
                />
                <GroundedShadow position={[1.9, 0, girlsChaseZ]} />
                <TownGirl3D
                  girlId="elif"
                  position={[1.9, 0, girlsChaseZ]}
                  rotation={[0, -0.14, 0]}
                  pose="run"
                  phaseOffset={0.3}
                />
                <GroundedShadow position={[-3.0, 0, girlsChaseZ - 1.9]} />
                <TownGirl3D
                  girlId="defne"
                  position={[-3.0, 0, girlsChaseZ - 1.9]}
                  rotation={[0, 0.1, 0]}
                  pose="run"
                  phaseOffset={0.55}
                />
                <GroundedShadow position={[3.0, 0, girlsChaseZ - 1.9]} />
                <TownGirl3D
                  girlId="zeynep"
                  position={[3.0, 0, girlsChaseZ - 1.9]}
                  rotation={[0, -0.1, 0]}
                  pose="run"
                  phaseOffset={0.8}
                />
                <FloatingHearts3D frame={frame} origin={[0, 3.2, girlsChaseZ - 0.5]} emoji="💖" count={6} />
              </>
            )}
          </>
        )}

        {/* SCENE 3: REAL BAKERY FRONT ("🥖 TAZE FIRIN") — Mascot GENUINELY Walks Straight Forward Past Selin! */}
        {inS3 && (
          <>
            <LivingVibrantTownV14 frame={frame} mood="goldenDay" lightingPreset="goldenDay" />
            <BakeryShopFront3D position={[0, 0, -3.6]} />
            <GroundedShadow position={[-1.15, 0, 0.1]} />
            <TownGirl3D
              girlId="selin"
              position={[-1.15, 0, 0.1]}
              rotation={[0, 0.55, 0]}
              pose="heartFaintSwoon"
              rightHandGrip="uprightCup"
              boneProps={{rightHand: <FlowerBouquetHeld3D scale={1.15} />}}
            />
            <GroundedShadow position={[1.35, 0, s3MascotZ]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[1.35, 0, s3MascotZ]}
              rotation={[0, 0, 0]}
              pose="walk"
              mood="deadpan"
              mouthOpen={getMouthOpen(frame, 'narrator')}
              rightHandGrip="carryUnderArm"
              boneProps={{rightHand: <TurkishBreadLoaf3D scale={1.2} />}}
            />
          </>
        )}

        {/* SCENE 4: Defne & Zeynep Throwing Confetti & Gifts at Plaza -> Mascot Sips Tea Calmly */}
        {inS4 && (
          <>
            <LivingVibrantTownV14 frame={frame} mood="goldenDay" lightingPreset="goldenDay" />
            <GroundedShadow position={[0, 0, 0.4]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[0, 0, 0.4]}
              pose="sipCoffee"
              mood="deadpan"
              mouthOpen={getMouthOpen(frame, 'narrator')}
            />
            <GroundedShadow position={[-2.2, 0, -0.6]} />
            <TownGirl3D girlId="defne" position={[-2.2, 0, -0.6]} rotation={[0, 0.35, 0]} pose="cheerJump" />
            <GiftBox3D position={[-1.3, 0, 0.3]} color="#a855f7" />
            <GroundedShadow position={[2.2, 0, -0.6]} />
            <TownGirl3D
              girlId="zeynep"
              position={[2.2, 0, -0.6]}
              rotation={[0, -0.35, 0]}
              pose="cheerJump"
              phaseOffset={0.4}
            />
            <GiftBox3D position={[1.3, 0, 0.3]} color="#38bdf8" />
            <PlazaConfetti3D frame={frame} origin={[0, 0, -0.4]} />
          </>
        )}

        {/* SCENE 5: REAL STREET CORNER GOTH CAFE — Mascot Spots Mira & "HAA!!" + Heart Emotes Burst! */}
        {inS5 && (
          <>
            <LivingVibrantTownV14 frame={frame} mood="goldenDay" lightingPreset="goldenDay" gothCorner />
            <GothCafeCorner3D position={[2.2, 0, -2.5]} rotation={[0, -0.32, 0]} />
            <GroundedShadow position={[-1.6, 0, 0.6]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[-1.6, 0, 0.6]}
              rotation={[0, 0.52, 0]}
              pose={frame >= T.gothSpotFrame ? 'shocked' : 'walk'}
              mood={frame >= T.gothSpotFrame ? 'shocked' : 'deadpan'}
              mouthOpen={getMouthOpen(frame, 'narrator')}
            />
            {frame >= T.gothSpotFrame && (
              <>
                <FloatingHearts3D frame={frame} origin={[-1.6, 3.6, 0.6]} emoji="❤️" count={6} />
                <FloatingHearts3D frame={frame + 18} origin={[-1.4, 3.9, 0.6]} emoji="😍" count={4} />
              </>
            )}
            <GroundedShadow position={[1.7, 0, -0.8]} />
            <TownGirl3D
              girlId="mira"
              position={[1.7, 0, -0.8]}
              rotation={[0, -0.42, 0]}
              pose="sipDrink"
              mood="deadpan"
              rightHandGrip="uprightCup"
              boneProps={{rightHand: <IcedCoffeeHeld3D scale={1.15} />}}
            />
          </>
        )}

        {/* SCENE 6: Goth Girl MIRA at Street Corner Sipping Iced Coffee -> Mascot Instantly in Love! */}
        {inS6 && (
          <>
            <LivingVibrantTownV14 frame={frame} mood="goldenDay" lightingPreset="goldenDay" gothCorner />
            <GothCafeCorner3D position={[2.2, 0, -2.5]} rotation={[0, -0.32, 0]} />
            <GroundedShadow position={[-1.4, 0, 0.4]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[-1.4, 0, 0.4]}
              rotation={[0, 0.55, 0]}
              pose="smugFold"
              mood="happy"
              mouthOpen={getMouthOpen(frame, 'mascot')}
            />
            <FloatingHearts3D frame={frame} origin={[-1.4, 3.6, 0.5]} emoji="💜" count={7} />
            <GroundedShadow position={[1.5, 0, -0.5]} />
            <TownGirl3D
              girlId="mira"
              position={[1.5, 0, -0.5]}
              rotation={[0, -0.4, 0]}
              pose="sipDrink"
              mood="deadpan"
              rightHandGrip="uprightCup"
              boneProps={{rightHand: <IcedCoffeeHeld3D scale={1.15} />}}
            />
          </>
        )}

        {/* SCENE 7: Mascot Walks Cleanly Up to Mira -> Triple HUSS! HUSS! HUSS! -> Mira Shocked & Shy Blushing! */}
        {inS7 && (
          <>
            <LivingVibrantTownV14
              frame={frame}
              mood={inTripleHuss ? 'neonPhonkNight' : 'goldenDay'}
              lightingPreset={inTripleHuss ? 'neonPhonkNight' : 'goldenDay'}
              gothCorner
            />
            <GothCafeCorner3D position={[2.4, 0, -2.6]} rotation={[0, -0.32, 0]} />
            {inTripleHuss && (
              <mesh position={[-1.1, 0.06, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.1, 1.55, 28]} />
                <meshBasicMaterial
                  color="#a855f7"
                  transparent
                  opacity={0.82}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            )}
            <GroundedShadow position={[s7MascotX, 0, 0.4]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[s7MascotX, 0, 0.4]}
              rotation={[0, s7IsWalking ? 1.25 : 0.48, 0]}
              pose={
                inTripleHuss
                  ? 'hussFlexShowoff'
                  : s7IsWalking
                    ? 'walk'
                    : 'studioStandUpExplosive'
              }
              phaseOffset={inTripleHuss ? -T.tripleHussStart / 60 : 0}
              mood="sigmaMewing"
              mouthOpen={getMouthOpen(frame, 'mascot')}
            />
            <GroundedShadow position={[1.5, 0, -0.2]} />
            <TownGirl3D
              girlId="mira"
              position={[1.5, 0, -0.2]}
              rotation={[0, -0.52, 0]}
              pose={s7MiraShy ? 'gothShyBlush' : s7MiraShocked ? 'shocked' : 'sipDrink'}
              phaseOffset={s7MiraShy ? -T.tripleHuss2 / 60 : 0}
              mood={s7MiraShy ? 'happy' : s7MiraShocked ? 'shocked' : 'deadpan'}
              blush={s7MiraShy}
              rightHandGrip={!s7MiraShy ? 'uprightCup' : 'none'}
              boneProps={!s7MiraShy ? {rightHand: <IcedCoffeeHeld3D scale={1.1} />} : undefined}
            />
            {s7MiraShy && <FloatingHearts3D frame={frame} origin={[1.5, 3.5, -0.1]} emoji="💜" count={9} />}
          </>
        )}

        {/* SCENE 8: Goth Girl MIRA Completely Impressed & Blushing — Purple Hearts Bursting! */}
        {inS8 && (
          <>
            <LivingVibrantTownV14 frame={frame} mood="goldenDay" lightingPreset="goldenDay" gothCorner />
            <GothCafeCorner3D position={[2.4, 0, -2.6]} rotation={[0, -0.32, 0]} />
            <GroundedShadow position={[-1.2, 0, 0.3]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[-1.2, 0, 0.3]}
              rotation={[0, 0.42, 0]}
              pose="flexDoubleBicep"
              mood="smug"
            />
            <GroundedShadow position={[1.4, 0, -0.1]} />
            <TownGirl3D
              girlId="mira"
              position={[1.4, 0, -0.1]}
              rotation={[0, -0.45, 0]}
              pose="gothShyBlush"
              phaseOffset={-S.s8GothImpressed.start / 60}
              mood="happy"
              blush
            />
            <FloatingHearts3D frame={frame} origin={[1.4, 3.4, 0]} emoji="💜" count={12} />
          </>
        )}

        {/* SCENE 9: Sunset Cool Walk with Goth Girl Mira while Shocked Town Girls Watch! */}
        {inS9 && (
          <>
            <LivingVibrantTownV14 frame={frame} mood="dreamySunset" lightingPreset="dreamySunset" />
            <GroundedShadow position={[-0.95, 0, 0.5]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[-0.95, 0, 0.5]}
              pose="walk"
              mood="smug"
              mouthOpen={getMouthOpen(frame, 'narrator')}
              leftHandGrip="uprightCup"
              boneProps={{leftHand: <IcedCoffeeHeld3D scale={1.05} />}}
            />
            <GroundedShadow position={[0.95, 0, 0.5]} />
            <TownGirl3D
              girlId="mira"
              position={[0.95, 0, 0.5]}
              pose="walk"
              phaseOffset={0.2}
              mood="happy"
              blush
              rightHandGrip="uprightCup"
              boneProps={{rightHand: <IcedCoffeeHeld3D scale={1.05} />}}
            />
            <FloatingHearts3D frame={frame} origin={[0, 3.8, 0.5]} emoji="💜" count={8} />
            <GroundedShadow position={[-2.5, 0, -2.6]} />
            <TownGirl3D girlId="selin" position={[-2.5, 0, -2.6]} pose="shocked" mood="shocked" />
            <GroundedShadow position={[2.5, 0, -2.6]} />
            <TownGirl3D girlId="defne" position={[2.5, 0, -2.6]} pose="shocked" mood="shocked" />
          </>
        )}

        {/* SCENE 10: FINAL SCENE TOGETHER WITH BLUSHING GOTH GIRL MIRA + MASCOT DEADPAN WINK! */}
        {inS10 && (
          <>
            <LivingVibrantTownV14 frame={frame} mood="dreamySunset" lightingPreset="dreamySunset" />
            <GroundedShadow position={[-0.85, 0, 0.35]} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[-0.85, 0, 0.35]}
              rotation={[0, 0.08, 0]}
              pose="winkIdle"
              mood={isWinking ? 'smug' : 'happy'}
              winkRightEye={isWinking}
            />
            <GroundedShadow position={[0.95, 0, 0.3]} />
            <TownGirl3D
              girlId="mira"
              position={[0.95, 0, 0.3]}
              rotation={[0, -0.35, 0]}
              pose="gothShyBlush"
              mood="happy"
              blush
            />
            <FloatingHearts3D frame={frame} origin={[0.1, 3.9, 0.3]} emoji="💜" count={8} />
          </>
        )}
      </ThreeCanvas>

      <CinemaLookOverlayV13 mood={cinemaMood} />

      {/* Scene 1 Killer 3s Hook HUD: Animated Door Durability Gauge + Pulsing Danger Vignette! */}
      {inS1 && (
        <>
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle at 50% 50%, rgba(239,68,68,0) 56%, rgba(225,29,72,${
                0.18 + Math.pow(Math.abs(Math.sin(frame * 0.42)), 4.0) * 0.25
              }) 100%)`,
              pointerEvents: 'none',
              zIndex: 40,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '9.5%',
              left: '50%',
              transform: `translateX(-50%) scale(${
                1 + Math.pow(Math.abs(Math.sin(frame * 0.42)), 4.0) * 0.05
              })`,
              backgroundColor: 'rgba(15, 23, 42, 0.94)',
              border: '4px solid #f43f5e',
              borderRadius: 20,
              padding: '12px 26px',
              color: '#ffffff',
              fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
              fontSize: 28,
              fontWeight: 900,
              boxShadow: '0 0 32px rgba(244, 63, 94, 0.65)',
              width: 580,
              textAlign: 'center',
              zIndex: 45,
            }}
          >
            <div>
              🚪 KAPI DAYANIKLILIĞI: <span style={{color: '#fde047'}}>%{doorHealthPct}</span>
            </div>
            <div
              style={{
                marginTop: 8,
                width: '100%',
                height: 16,
                backgroundColor: '#334155',
                borderRadius: 99,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${doorHealthPct}%`,
                  height: '100%',
                  background: doorHealthPct < 35 ? '#ef4444' : 'linear-gradient(90deg, #f43f5e, #facc15)',
                  borderRadius: 99,
                }}
              />
            </div>
          </div>
        </>
      )}

      {/* Scene 5 "HAA!! 😍" Love-at-First-Sight Pop Pill */}
      {inS5 && frame >= T.gothSpotFrame && (
        <div
          style={{
            position: 'absolute',
            top: '12%',
            left: '50%',
            transform: `translateX(-50%) scale(${spring({
              frame: frame - T.gothSpotFrame,
              fps,
              config: {damping: 9, stiffness: 240},
            })})`,
            backgroundColor: 'rgba(88, 28, 135, 0.95)',
            border: '4px solid #f472b6',
            borderRadius: 20,
            padding: '12px 30px',
            color: '#fde047',
            fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
            fontSize: 38,
            fontWeight: 900,
            whiteSpace: 'nowrap',
            zIndex: 48,
          }}
        >
          😍 HAA?! ❤️💜
        </div>
      )}

      {/* "Ama ben kimseye aşık olmam." HUD */}
      {inNoLoveBeat && (
        <>
          <MangaSpeedLines opacity={0.68} />
          <div
            style={{
              position: 'absolute',
              top: '10.5%',
              left: '50%',
              transform: `translateX(-50%) scale(${spring({
                frame: frame - T.noLoveZoomFrame,
                fps,
                config: {damping: 9, stiffness: 230},
              })})`,
              backgroundColor: 'rgba(15, 23, 42, 0.95)',
              border: '4px solid #38bdf8',
              borderRadius: 18,
              padding: '12px 28px',
              color: '#ffffff',
              fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
              fontSize: 32,
              fontWeight: 900,
              whiteSpace: 'nowrap',
              zIndex: 45,
            }}
          >
            🗿 BENİM MOD: <span style={{color: '#fde047'}}>%0 AŞK — SAF ODAK</span>
          </div>
        </>
      )}

      {/* Scene 8 Goth Girl Impressed Banner */}
      {inS8 && (
        <div
          style={{
            position: 'absolute',
            top: '10.5%',
            left: '50%',
            transform: `translateX(-50%) scale(${spring({
              frame: frame - S.s8GothImpressed.start,
              fps,
              config: {damping: 10, stiffness: 200},
            })})`,
            backgroundColor: 'rgba(59, 7, 100, 0.95)',
            border: '4px solid #c084fc',
            borderRadius: 18,
            padding: '12px 26px',
            color: '#ffffff',
            fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
            fontSize: 30,
            fontWeight: 900,
            whiteSpace: 'nowrap',
            zIndex: 45,
          }}
        >
          💜🖤 GOTİK KIZ MİRA: <span style={{color: '#fde047'}}>UTANDI & %100 ETKİLENDİ!</span>
        </div>
      )}

      {/* HUSS! / HUSS!! / HUSS!!! Punch Popup */}
      {activeHuss && (
        <>
          <MangaSpeedLines opacity={0.75} />
          <AnimeImpactFrames impactFrame={activeHuss.frame} durationFrames={3} />
          <SigmaEditFlash beatFrames={T.hussHits.map((h) => h.frame)} />
          <div
            style={{
              position: 'absolute',
              top: '17%',
              left: '50%',
              transform: `translateX(-50%) rotate(-7deg) scale(${spring({
                frame: frame - activeHuss.frame,
                fps,
                config: {damping: 9, stiffness: 220},
              })})`,
              fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
              fontSize: activeHuss.label === 'HUSS!!!' ? 148 : 132,
              fontWeight: 900,
              color: '#FFE600',
              WebkitTextStroke: '7px #000000',
              textShadow: '0 10px 0 #000000, 0 0 36px rgba(255, 230, 0, 0.78)',
              pointerEvents: 'none',
              zIndex: 60,
            }}
          >
            {activeHuss.label}
          </div>
        </>
      )}

      {boomFlashOpacity > 0 && (
        <AbsoluteFill
          style={{backgroundColor: `rgba(255,255,255,${boomFlashOpacity})`, pointerEvents: 'none', zIndex: 58}}
        />
      )}

      <ChromaticImpactOverlay impactFrames={allImpactFrames} durationFrames={7} />

      <ViralCaptions lines={TEK_ERKEK_LINES} bottom="27%" maxWordsPerChunk={2} />

      {fadeBlack > 0 && (
        <AbsoluteFill style={{backgroundColor: '#000000', opacity: fadeBlack, pointerEvents: 'none', zIndex: 100}} />
      )}
    </AbsoluteFill>
  );
};
