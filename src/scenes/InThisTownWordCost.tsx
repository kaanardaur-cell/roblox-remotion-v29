import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {AnimatedActor, type ActorKeyframe} from '../animation/AnimatedActor';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {evaluateRagdollTumble} from '../physics/arcPhysics';
import {CinemaLighting, type CinemaLightingPreset} from '../lighting/CinemaLighting';
import {CinemaCameraRig, CinematicLetterbox, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {CameraTransitionFX} from '../camera/CameraTransitionFX';
import {AudioDirector} from '../audio/AudioDirector';
import {BGM_FILES, sfxCue} from '../audio/SFXRegistry';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {ComicCalloutLayer, type CalloutCue} from '../components/ComicCallout';
import {SpeechBubble3D} from '../locations/LivingWorldProps';
import {
  CourtroomStage,
  CrowdSpawner,
  CyberpunkNeonAlley,
  GroceryStore,
  JailCell,
  LuxuryMansion,
  SchoolClassroom,
  VolcanoArena,
} from '../locations';
import {GoldSupercar3D, PoliceCar3D} from '../props/Vehicles3D';
import {
  AnimeImpactFrames,
  AuraFlame3D,
  BreakingNewsOverlay,
  ComicOnomatopoeia,
  ExplosionBurst3D,
  FloatingPopText,
  GlitchRGBOverlay,
  MoneyCashFountain3D,
  MoodColorGrade,
  PhoneNotificationStack,
  PortalVortex3D,
  PowerScouterHUD,
  ReactionStickerPop,
  RobloxLeaderboardHUD,
  VHSCamcorderOverlay,
  WeatherSystem3D,
} from '../vfx';
import timeline from '../data/word-cost-timeline.json';

export const WORD_COST_DURATION = 3000; // 50.0s @ 60 FPS

const L = timeline.lines;
// Exact line start boundaries from generated audio
const F_CHAD_SETUP = L[1].startFrame; // 272
const F_CHAD_QUOTE = L[2].startFrame; // 396
const F_CHAD_JAIL = L[3].startFrame; // 657
const F_GRANDMA = L[4].startFrame; // 931
const F_LOCKIN = L[5].startFrame; // 1213
const F_COURT_RANT = L[6].startFrame; // 1528
const F_VERDICT = L[7].startFrame; // 1809
const F_MANSION = L[8].startFrame; // 2131
const F_UNTOUCHABLE = L[9].startFrame; // 2424
const F_TOE_STUB = L[10].startFrame; // 2517
const F_BANK_ZERO = L[11].startFrame; // 2712

const YEET_IMPACT_FRAME = F_VERDICT + 50; // 1859
const SCREAM_FRAME = F_TOE_STUB + 95; // 2612
const WINK_FRAME = F_BANK_ZERO + 145; // 2857

const SHOTS: CinemaShotCue[] = [
  {
    id: 's1_classroom',
    preset: 'lowAngleHero',
    startFrame: 0,
    endFrame: F_CHAD_SETUP,
    target: [0, 3.0, 0],
    autoFrameSubjectHeight: 8.2,
    autoFrameFillRatio: 0.5,
  },
  {
    id: 's2_chad_brag',
    preset: 'crashZoom',
    startFrame: F_CHAD_SETUP,
    endFrame: F_CHAD_JAIL,
    target: [1.8, 3.2, 0.5],
    autoFrameSubjectHeight: 7.8,
    autoFrameFillRatio: 0.52,
  },
  {
    id: 's3_jail',
    preset: 'dutchAngleTension',
    startFrame: F_CHAD_JAIL,
    endFrame: F_GRANDMA,
    target: [0, 2.5, 0],
    autoFrameSubjectHeight: 8.5,
    autoFrameFillRatio: 0.48,
  },
  {
    id: 's4_grocery',
    preset: 'handheldChaos',
    startFrame: F_GRANDMA,
    endFrame: F_LOCKIN,
    target: [0, 3.0, 0],
    shakeScale: 0.4,
    autoFrameSubjectHeight: 8.2,
    autoFrameFillRatio: 0.5,
  },
  {
    id: 's5_lockin',
    preset: 'dollyZoom',
    startFrame: F_LOCKIN,
    endFrame: F_COURT_RANT,
    target: [0, 3.2, 0],
    autoFrameSubjectHeight: 8.0,
    autoFrameFillRatio: 0.52,
  },
  {
    id: 's6_court',
    preset: 'overTheShoulder',
    startFrame: F_COURT_RANT,
    endFrame: F_VERDICT,
    target: [-2.4, 3.0, 0.5],
    secondaryTarget: [2.2, 3.0, 0.5],
    autoFrameSubjectHeight: 8.6,
    autoFrameFillRatio: 0.48,
  },
  {
    id: 's7_yeet',
    preset: 'orbit360',
    startFrame: F_VERDICT,
    endFrame: F_MANSION,
    target: [0.5, 3.2, 0],
    autoFrameSubjectHeight: 9.2,
    autoFrameFillRatio: 0.48,
  },
  {
    id: 's8_mansion',
    preset: 'craneReveal',
    startFrame: F_MANSION,
    endFrame: F_TOE_STUB,
    target: [0, 3.2, 0],
    autoFrameSubjectHeight: 8.6,
    autoFrameFillRatio: 0.48,
  },
  {
    id: 's9_stub',
    preset: 'crashZoom',
    startFrame: F_TOE_STUB,
    endFrame: F_BANK_ZERO,
    target: [0, 3.0, 0],
    autoFrameSubjectHeight: 7.4,
    autoFrameFillRatio: 0.55,
  },
  {
    id: 's10_wink',
    preset: 'dramaticPullBack',
    startFrame: F_BANK_ZERO,
    endFrame: WORD_COST_DURATION,
    target: [0, 3.1, 0],
    autoFrameSubjectHeight: 7.4,
    autoFrameFillRatio: 0.55,
  },
];

const HERO_KEYFRAMES: ActorKeyframe[] = [
  {
    frame: 0,
    position: [-2.0, 0, 0.5],
    rotation: [0, 0.25, 0],
    scale: 1.25,
    pose: 'smugFold',
    face: 'neutral',
    headLookAtYaw: 0.22,
  },
  {
    frame: F_CHAD_JAIL,
    position: [0, 0, 0],
    scale: 1,
    pose: 'idle',
    hidden: true,
  },
  {
    frame: F_LOCKIN,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: 1.35,
    pose: 'jojoMenacing',
    face: 'smug',
    faceEffect: 'sunglassesDrop',
    rightHandProp: 'cashStack',
  },
  {
    frame: F_COURT_RANT,
    position: [-2.4, 0, 0.5],
    rotation: [0, 0.35, 0],
    scale: 1.25,
    pose: 'smugFold',
    face: 'smug',
    faceEffect: 'none',
    rightHandProp: null,
    headLookAtYaw: 0.28,
  },
  {
    frame: F_VERDICT,
    position: [0, 0, 0],
    scale: 1,
    pose: 'idle',
    hidden: true,
  },
  {
    frame: F_MANSION,
    position: [0, 0, 0.5],
    rotation: [0, 0, 0],
    scale: 1.35,
    pose: 'moneyRain',
    face: 'bigSmile',
    faceEffect: 'haloRing',
    rightHandProp: 'goldenTrophy',
    headProp: 'crown',
  },
  {
    frame: F_UNTOUCHABLE,
    position: [0, 0, 0.5],
    rotation: [0, 0, 0],
    scale: 1.35,
    pose: 'flexDoubleBicep',
    face: 'smug',
    faceEffect: 'haloRing',
    rightHandProp: null,
    headProp: 'crown',
  },
  {
    frame: F_TOE_STUB,
    position: [0, 0, 0.5],
    rotation: [0, 0, 0],
    scale: 1.35,
    pose: 'stompRage',
    face: 'shocked',
    faceEffect: 'shockedJawDrop',
    headProp: 'crown',
    jumpArcHeight: 1.8,
  },
  {
    frame: F_BANK_ZERO,
    position: [0, 0, 1.2],
    rotation: [0, 0, 0],
    scale: 1.35,
    pose: 'winkIdle',
    face: 'neutral',
    faceEffect: 'none',
    headProp: null,
  },
];

const CAPTIONS: CaptionCue[] = L.map((line) => ({
  text: line.text,
  startFrame: line.startFrame,
  endFrame: line.endFrame,
  words: line.words,
}));

const HUSS_CALLOUTS: CalloutCue[] = timeline.hussFrames.map((f) => ({
  text: 'HUSS!',
  startFrame: f,
  durationFrames: 34,
  x: 540,
  y: 480,
  rotateDeg: -10,
  color: '#FFE600',
}));

function getLineRms(lineIdx: number, frame: number): number {
  const line = L[lineIdx];
  if (!line || frame < line.startFrame || frame > line.endFrame) return 0;
  const local = frame - line.startFrame;
  return line.rmsPerFrame[Math.min(line.rmsPerFrame.length - 1, Math.max(0, local))] ?? 0;
}

export const InThisTownWordCost: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();

  const isClassroom = frame < F_CHAD_JAIL;
  const isJail = frame >= F_CHAD_JAIL && frame < F_GRANDMA;
  const isGrocery = frame >= F_GRANDMA && frame < F_LOCKIN;
  const isLockIn = frame >= F_LOCKIN && frame < F_COURT_RANT;
  const isCourt = frame >= F_COURT_RANT && frame < F_VERDICT;
  const isVerdict = frame >= F_VERDICT && frame < F_MANSION;
  const isMansion = frame >= F_MANSION;

  const lightingPreset: CinemaLightingPreset = isLockIn
    ? 'neonArena'
    : isJail || isVerdict
      ? 'redAlertSiren'
      : isMansion && frame < F_TOE_STUB
        ? 'heavenlyGodRay'
        : 'sunnyCartoon';

  // Live Chad lip-sync during his quote & court rant
  const chadMouth = isClassroom
    ? getLineRms(2, frame)
    : isCourt
      ? getLineRms(6, frame)
      : 0;

  // Ragdoll Chad getting yeeted in Verdict scene
  const chadYeet = evaluateRagdollTumble(
    Math.max(0, (frame - YEET_IMPACT_FRAME) / fps),
    [1.8, 0, 0],
    [7.5, 13.0, -2.5],
    0,
  );

  // Fade to black smoothly over the last 35 frames
  const fadeAlpha = frame >= 2965 ? Math.min(1, (frame - 2965) / 35) : 0;

  // Dynamic Roblox Leaderboard entries
  const leaderboardEntries = isMansion
    ? frame >= F_BANK_ZERO
      ? [
          {name: 'Me (Silent)', stat: '$0', highlight: true},
          {name: 'Grandma', stat: '-$6,000'},
          {name: 'Chad', stat: '-$50,000'},
        ]
      : [
          {name: 'Me (Silent)', stat: '$1,000,000', highlight: true},
          {name: 'Grandma', stat: '-$6,000'},
          {name: 'Chad', stat: '-$50,000'},
        ]
    : [
        {name: 'Chad', stat: frame >= F_CHAD_JAIL ? '-$10,000' : '$10,000'},
        {name: 'Grandma', stat: frame >= F_GRANDMA + 120 ? '-$6,000' : '$6,000'},
        {name: 'Me (Silent)', stat: '$100', highlight: true},
      ];

  return (
    <AbsoluteFill style={{backgroundColor: '#020617'}}>
      <AudioDirector
        manifest={{
          bgmTracks: [
            {
              src: BGM_FILES.pizzicato,
              startFrame: 0,
              durationInFrames: F_VERDICT,
              baseVolume: 0.2,
              duckedVolume: 0.09,
            },
            {
              src: BGM_FILES.choir,
              startFrame: F_MANSION,
              durationInFrames: F_TOE_STUB - F_MANSION,
              baseVolume: 0.26,
              duckedVolume: 0.14,
            },
          ],
          voClips: L.map((line) => ({
            src: line.src,
            startFrame: line.startFrame,
            durationInFrames: Math.max(10, line.endFrame - line.startFrame + 6),
            rmsPerFrame: line.rmsPerFrame,
            volume: 1.0,
          })),
          sfxClips: [
            sfxCue('laughDeep', F_CHAD_QUOTE),
            sfxCue('crashDeflate', F_CHAD_JAIL),
            sfxCue('chaChing', F_LOCKIN + 10),
            sfxCue('vineBoom', YEET_IMPACT_FRAME),
            sfxCue('boing', F_MANSION + 15),
            sfxCue('rev', F_MANSION + 60),
            sfxCue('recordScratch', SCREAM_FRAME - 6),
            sfxCue('deflate', F_BANK_ZERO + 10),
            sfxCue('winkDing', WINK_FRAME),
          ],
          hussFrames: timeline.hussFrames,
        }}
      />

      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 46, near: 0.03, far: 2500, position: [0, 3.5, 14]}}
      >
        <CinemaCameraRig
          shots={SHOTS}
          impactFrames={[F_CHAD_JAIL, YEET_IMPACT_FRAME, SCREAM_FRAME, ...timeline.hussFrames]}
        />
        <CinemaLighting preset={lightingPreset} />

        {/* Environments */}
        {isClassroom && <SchoolClassroom boardText="RULE #1: 1 WORD = $1,000" />}
        {isJail && <JailCell />}
        {isGrocery && <GroceryStore />}
        {isLockIn && <CyberpunkNeonAlley />}
        {isCourt && <CourtroomStage />}
        {isVerdict && <VolcanoArena />}
        {isMansion && <LuxuryMansion />}

        {/* Main Hero (Protagonist) — uses AnimatedActor with welded props & wink */}
        {frame < F_BANK_ZERO ? (
          <AnimatedActor
            outfit="Street_Hoodie_Green"
            hair="Brown_Floof"
            archetype={isMansion ? 'billionaire' : null}
            toonOutline
            floorY={0}
            keyframes={HERO_KEYFRAMES}
          />
        ) : (
          <RobloxSeedCharacter
            outfit="Street_Hoodie_Green"
            hair="Brown_Floof"
            archetype="billionaire"
            toonOutline
            pose="winkIdle"
            face="neutral"
            winkRightEye={frame >= WINK_FRAME}
            position={[0, 0, 1.2]}
            scale={1.35}
          />
        )}

        {/* Scene 1 & 2: Chad bragging in Classroom */}
        {isClassroom && (
          <>
            <RobloxSeedCharacter
              outfit="Office_RedTie"
              hair="Blonde"
              archetype="billionaire"
              toonOutline
              pose={frame >= F_CHAD_QUOTE ? 'evilLaugh' : 'fingerGuns'}
              face={frame >= F_CHAD_QUOTE ? 'laugh' : 'smug'}
              mouthOpen={chadMouth}
              position={[2.0, 0, 0.5]}
              rotation={[0, -0.28, 0]}
              scale={1.3}
            />
            {frame >= F_CHAD_QUOTE && (
              <SpeechBubble3D
                text="TOO RICH!!"
                position={[2.0, 7.6, 0.5]}
                startFrame={F_CHAD_QUOTE}
                durationFrames={220}
              />
            )}
            <CrowdSpawner count={6} behavior="stunnedFreeze" centerZ={-4.6} spread={7.5} />
          </>
        )}

        {/* Scene 3: Chad thrown in Jail + PoliceCar3D */}
        {isJail && (
          <>
            <RobloxSeedCharacter
              outfit="Office_RedTie"
              hair="Blonde"
              archetype="prisoner"
              toonOutline
              pose="cryingFetal"
              face="crying"
              faceEffect="cryingWaterfall"
              position={[-1.4, 0, 0.5]}
              rotation={[0, 0.2, 0]}
              scale={1.25}
            />
            <PoliceCar3D position={[3.0, 0, -1.2]} rotation={[0, -0.5, 0]} scale={0.78} />
          </>
        )}

        {/* Scene 4: Grandma at Blox Mart */}
        {isGrocery && (
          <>
            <RobloxSeedCharacter
              outfit="Office_RedTie"
              hair="Blonde"
              archetype="grandma"
              toonOutline
              pose="shockedBackstep"
              face="crying"
              faceEffect="cryingWaterfall"
              position={[0, 0, 0.4]}
              scale={1.3}
            />
            <SpeechBubble3D
              text="EXCUSE ME, BANANAS?"
              position={[0, 7.6, 0.4]}
              startFrame={F_GRANDMA + 15}
              durationFrames={150}
            />
            <CrowdSpawner count={6} behavior="pointingLaughing" centerZ={-4.8} spread={7.5} />
          </>
        )}

        {/* Scene 5: Cyberpunk Silent Lock-In with GLSL Aura & Rain */}
        {isLockIn && (
          <>
            <AuraFlame3D position={[0, 0, 0]} mode="saiyan" intensity={1.05} scale={1.28} />
            <WeatherSystem3D mode="rain" count={50} />
            <CrowdSpawner count={8} behavior="cheering" centerZ={-6.0} spread={9.0} />
          </>
        )}

        {/* Scene 6: Courtroom — Chad Ranting vs Judge with Giant Hammer */}
        {isCourt && (
          <>
            <RobloxSeedCharacter
              outfit="Office_RedTie"
              hair="Blonde"
              archetype="billionaire"
              toonOutline
              pose="stompRage"
              face="angry"
              faceEffect="angerVein"
              mouthOpen={chadMouth}
              position={[2.2, 0, 0.5]}
              rotation={[0, -0.35, 0]}
              scale={1.28}
            />
            <RobloxSeedCharacter
              outfit="Office_RedTie"
              hair="Blonde"
              archetype="judge"
              toonOutline
              pose="tableFlip"
              face="angry"
              rightHandProp="giantHammer"
              position={[0, 0, -3.5]}
              scale={1.35}
            />
            <SpeechBubble3D
              text="BLAH BLAH BLAH!!"
              position={[2.2, 7.6, 0.5]}
              startFrame={F_COURT_RANT + 15}
              durationFrames={220}
            />
          </>
        )}

        {/* Scene 7: Volcano Verdict Yeet + GLSL Portal + Explosion */}
        {isVerdict && (
          <>
            <RobloxSeedCharacter
              outfit="Office_RedTie"
              hair="Blonde"
              archetype="judge"
              toonOutline
              pose="uppercutLaunch"
              face="angry"
              rightHandProp="giantHammer"
              position={[-2.2, 0, 0]}
              rotation={[0, 0.45, 0]}
              scale={1.32}
            />
            <RobloxSeedCharacter
              outfit="Office_RedTie"
              hair="Blonde"
              archetype="billionaire"
              toonOutline
              pose="shocked"
              face="shocked"
              faceEffect="dizzySpiral"
              position={frame >= YEET_IMPACT_FRAME ? chadYeet.position : [1.8, 0, 0]}
              rotation={frame >= YEET_IMPACT_FRAME ? chadYeet.rotation : [0, -0.35, 0]}
              scale={1.28}
            />
            <PortalVortex3D position={[4.2, 3.6, -2.5]} radius={2.4} />
            <ExplosionBurst3D position={[1.8, 0.3, 0]} startFrame={YEET_IMPACT_FRAME} durationFrames={55} scale={1.4} />
            <WeatherSystem3D mode="embers" count={44} />
          </>
        )}

        {/* Scene 8, 9, 10: Mansion + Gold Supercar + Money Fountain + Police Finale */}
        {isMansion && (
          <>
            <GoldSupercar3D position={[4.6, 0, -2.2]} rotation={[0, -0.55, 0]} scale={0.78} />
            {frame < F_TOE_STUB && (
              <>
                <MoneyCashFountain3D position={[0, 0.3, 0.5]} count={30} spread={4.5} height={8.5} />
                <WeatherSystem3D mode="confettiStorm" count={48} />
              </>
            )}
            {frame >= SCREAM_FRAME && (
              <ExplosionBurst3D position={[0, 0.4, 0.5]} startFrame={SCREAM_FRAME} durationFrames={40} scale={1.2} />
            )}
            {frame >= F_BANK_ZERO && (
              <PoliceCar3D position={[-4.2, 0, -2.0]} rotation={[0, 0.5, 0]} scale={0.78} />
            )}
          </>
        )}
      </ThreeCanvas>

      {/* 2D Viral HUDs, Notifications, Breaking News, Sakuga & Callouts */}
      {isClassroom && frame < F_CHAD_SETUP && (
        <BreakingNewsOverlay
          headline="EVERY WORD COSTS $1,000"
          tickerText="SPEAK 10 WORDS = INSTANT BANKRUPTCY • STAY SILENT TO SURVIVE"
        />
      )}
      {((isClassroom && frame < F_CHAD_QUOTE + 110) || (isMansion && frame < F_TOE_STUB)) && (
        <RobloxLeaderboardHUD statHeader="BANK" entries={leaderboardEntries} />
      )}
      {frame >= F_CHAD_QUOTE + 110 && frame < F_CHAD_JAIL && (
        <PhoneNotificationStack
          notifications={[
            {
              app: 'BLOX BANK',
              title: '-$10,000 CHARGED',
              body: '10 words detected in Math Class!',
              startFrame: F_CHAD_QUOTE + 110,
              endFrame: F_CHAD_JAIL,
              accentColor: '#ef4444',
            },
          ]}
        />
      )}
      {isJail && (
        <ReactionStickerPop type="skull" startFrame={F_CHAD_JAIL + 12} endFrame={F_GRANDMA} x={850} y={420} />
      )}
      {isGrocery && (
        <PhoneNotificationStack
          notifications={[
            {
              app: 'BLOX BANK',
              title: '-$6,000 CHARGED',
              body: 'Grandma said 6 polite words. House gone.',
              startFrame: F_GRANDMA + 70,
              endFrame: F_LOCKIN,
              accentColor: '#f97316',
            },
          ]}
        />
      )}
      {isLockIn && (
        <>
          <MoodColorGrade preset="cyberpunkNeon" intensity={0.65} />
          <PowerScouterHUD label="SILENCE AURA" value={12500} maxValue={9999} />
        </>
      )}
      {isCourt && <VHSCamcorderOverlay label="COURT CAM // LIVE" />}
      {isVerdict && (
        <>
          <CinematicLetterbox barPercent={8} startFrame={F_VERDICT} endFrame={F_MANSION} />
          <AnimeImpactFrames impactFrame={YEET_IMPACT_FRAME} durationFrames={4} />
          <GlitchRGBOverlay intensity={0.55} active={frame >= YEET_IMPACT_FRAME && frame < YEET_IMPACT_FRAME + 45} />
          <ComicOnomatopoeia word="YEETED!!" startFrame={YEET_IMPACT_FRAME + 4} durationFrames={55} x={540} y={420} />
          <FloatingPopText text="-$50,000 FINE!" startFrame={YEET_IMPACT_FRAME + 10} durationFrames={60} color="#ef4444" />
        </>
      )}
      {isMansion && frame < F_TOE_STUB && <MoodColorGrade preset="heavenlyBloom" intensity={0.65} />}
      {frame >= SCREAM_FRAME && frame < F_BANK_ZERO && (
        <ComicOnomatopoeia word="OWWWWWW!!" startFrame={SCREAM_FRAME} durationFrames={85} x={540} y={420} color="#ef4444" />
      )}
      {frame >= F_BANK_ZERO && (
        <PhoneNotificationStack
          notifications={[
            {
              app: 'BLOX BANK',
              title: 'LONG SCREAM FEE: -$1,000,000',
              body: 'Account Balance: $0.00. Police en route.',
              startFrame: F_BANK_ZERO + 15,
              endFrame: WORD_COST_DURATION,
              accentColor: '#ef4444',
            },
          ]}
        />
      )}

      {/* Scene Cut Transitions */}
      <CameraTransitionFX type="zoomBlurWhip" cutFrame={F_CHAD_JAIL} />
      <CameraTransitionFX type="impactFlashCut" cutFrame={F_LOCKIN} color="#22d3ee" />
      <CameraTransitionFX type="glitchCut" cutFrame={F_VERDICT} />
      <CameraTransitionFX type="impactFlashCut" cutFrame={F_MANSION} color="#fef08a" />

      {/* Synced Karaoke Subtitles & HUSS! Popups */}
      <ShortsHUD captions={CAPTIONS} />
      <ComicCalloutLayer callouts={HUSS_CALLOUTS} />

      {/* Clean Fade to Black */}
      {fadeAlpha > 0 && (
        <AbsoluteFill style={{backgroundColor: '#000000', opacity: fadeAlpha, zIndex: 90}} />
      )}
    </AbsoluteFill>
  );
};
