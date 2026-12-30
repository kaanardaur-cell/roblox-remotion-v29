import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import reelRmsJson from '../../public/audio/patrick_town/reel_song_rms.json';
import {
  ModernRobloxCharacter,
  type ModernRobloxCharacterProps,
} from '../components/ModernRobloxCharacter';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {RealisticTownWorldV19} from '../locations/RealisticTownWorldV19';
import {CinemaLookOverlayV13} from '../locations/ArtisticWorldAssetsV13';
import {
  Cabbage3D,
  GiantPatrickBunny3D,
  RainbowConfetti3D,
  type PatrickMode,
} from '../props/PatrickBunny3D';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import type {PoseName} from '../animation/poses';

export const IN_THIS_TOWN_PATRICK_FPS = 60;
// Exact duration of the viral song extracted from the Instagram Reel (14.98s @ 60fps)
export const IN_THIS_TOWN_PATRICK_DURATION = 899;

const REEL_RMS = reelRmsJson as number[];

// Exact beat-locked 6-shot structure mirroring the viral @taoblox Reel!
const S = {
  s1WideOpening: {start: 0, end: 177},       // 0.00s..2.95s: "In this town" -> "PATRICK!" -> "KAPUSTOCHKA!"
  s2LeadStreet: {start: 177, end: 387},      // 2.95s..6.45s: Lead black-and-white dancer + Stan cabbage
  s3PatrickHero: {start: 387, end: 561},     // 6.45s..9.35s: Giant Patrick waist-up hero close-up & 2nd drop!
  s4HighAngleMob: {start: 561, end: 672},    // 9.35s..11.20s: High-angle diagonal town mob + marching Patrick
  s5LeadTight: {start: 672, end: 756},       // 11.20s..12.60s: Tight close-up on grinning lead dancer + Patrick
  s6ConfettiFinale: {start: 756, end: 899},  // 12.60s..14.98s: Wide frontal Rainbow Confetti Finale!
};

const DROP_1_FRAME = 60;   // 1.00s — first "PATRICK!" drop
const DROP_2_FRAME = 447;  // 7.45s — massive second "PATRICK!" drop
const CONFETTI_FRAME = 756; // 12.60s — rainbow confetti burst

// Exact lyric cues matched to the Reel song (heard & RMS-verified to 0.05s precision!)
const SONG_CAPTIONS: Array<{
  start: number;
  end: number;
  word: string;
  color: string;
}> = [
  {start: 2, end: 58, word: 'IN THIS TOWN', color: '#ffffff'},
  {start: 60, end: 116, word: 'PATRICK!', color: '#fde047'},
  {start: 117, end: 176, word: 'KAPUSTOCHKA!', color: '#4ade80'},
  {start: 177, end: 233, word: 'PATRICK!', color: '#fde047'},
  {start: 234, end: 296, word: 'KAPUSTOCHKA!', color: '#4ade80'},
  {start: 297, end: 385, word: 'PATRICK!', color: '#fde047'},
  {start: 447, end: 500, word: 'PATRICK!', color: '#fde047'},
  {start: 501, end: 560, word: 'KAPUSTOCHKA!', color: '#4ade80'},
  {start: 561, end: 614, word: 'PATRICK!', color: '#fde047'},
  {start: 615, end: 671, word: 'KAPUSTOCHKA!', color: '#4ade80'},
  {start: 672, end: 752, word: 'PATRICK!', color: '#fde047'},
  {start: 756, end: 848, word: 'PATRICK!', color: '#fde047'},
];

const BEAT_CUT_FRAMES = [60, 117, 177, 234, 297, 447, 501, 561, 615, 672, 756];
const MAJOR_IMPACTS = [60, 177, 447, 561, 672, 756];

// Lead black-and-white spiky-haired dancer (homage to @taoblox avatar!)
const LEAD_DANCER_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'streetHoodie',
  headwear: 'messyNoGlasses',
  primaryColor: '#111827',
  secondaryColor: '#0f172a',
  accentColor: '#ffffff',
  skinColor: '#f8fafc',
  chestPrint: 'ROX+ROX',
};

// Synchronized colorful town crowd (all spaced >= 3.6 units apart — zero clipping!)
const CROWD_MEMBERS: Array<{
  id: string;
  pos: [number, number, number];
  rotY: number;
  phase: number;
  dancePose: PoseName;
  hasCabbage?: boolean;
  props: Partial<ModernRobloxCharacterProps>;
}> = [
  {
    id: 'crowd_1',
    pos: [-3.9, 0, -1.8],
    rotY: 0.22,
    phase: 0.2,
    dancePose: 'cheerBounce',
    hasCabbage: true,
    props: {
      outfitPreset: 'casualTee',
      headwear: 'cap',
      primaryColor: '#ef4444',
      secondaryColor: '#1e293b',
      accentColor: '#ffffff',
      skinColor: '#F2CCA8',
    },
  },
  {
    id: 'crowd_2',
    pos: [3.9, 0, -1.8],
    rotY: -0.22,
    phase: 0.7,
    dancePose: 'crowdCheer',
    props: {
      outfitPreset: 'varsityJacket',
      headwear: 'backwardsCap',
      primaryColor: '#14b8a6',
      secondaryColor: '#0f172a',
      accentColor: '#fde047',
      skinColor: '#E8BC96',
    },
  },
  {
    id: 'crowd_3',
    pos: [-3.8, 0, -7.8],
    rotY: 0.14,
    phase: 1.3,
    dancePose: 'cheerJump',
    props: {
      outfitPreset: 'cozyCardigan',
      headwear: 'starBeanie',
      primaryColor: '#facc15',
      secondaryColor: '#1f2937',
      accentColor: '#ef4444',
      skinColor: '#F2CCA8',
    },
  },
  {
    id: 'crowd_4',
    pos: [0.0, 0, -7.4],
    rotY: 0,
    phase: 1.9,
    dancePose: 'dab',
    props: {
      outfitPreset: 'summerNeon',
      headwear: 'headphonesQuiff',
      primaryColor: '#22c55e',
      secondaryColor: '#111827',
      accentColor: '#ffffff',
      skinColor: '#d9a47a',
    },
  },
  {
    id: 'crowd_5',
    pos: [3.8, 0, -7.8],
    rotY: -0.16,
    phase: 2.5,
    dancePose: 'victorySpin',
    props: {
      outfitPreset: 'chicDress',
      headwear: 'highPonytail',
      primaryColor: '#ec4899',
      secondaryColor: '#4c1d95',
      accentColor: '#fef08a',
      skinColor: '#F2CCA8',
    },
  },
  {
    id: 'crowd_6',
    pos: [-3.6, 0, -13.2],
    rotY: 0.1,
    phase: 3.1,
    dancePose: 'cheerBounce',
    props: {
      outfitPreset: 'streetHoodie',
      headwear: 'bucketHat',
      primaryColor: '#8b5cf6',
      secondaryColor: '#1e1b4b',
      accentColor: '#38bdf8',
      skinColor: '#E8BC96',
    },
  },
  {
    id: 'crowd_7',
    pos: [3.6, 0, -13.2],
    rotY: -0.1,
    phase: 3.6,
    dancePose: 'crowdCheer',
    props: {
      outfitPreset: 'techWindbreaker',
      headwear: 'propellerHat',
      primaryColor: '#f97316',
      secondaryColor: '#0f172a',
      accentColor: '#fef08a',
      skinColor: '#F2CCA8',
    },
  },
];

function getReelRms(frame: number): number {
  const idx = Math.min(REEL_RMS.length - 1, Math.max(0, frame));
  return REEL_RMS[idx] ?? 0;
}

const PatrickSongCameraRig: React.FC<{beatRms: number}> = ({beatRms}) => {
  const frame = useCurrentFrame();
  const {camera} = useThree();

  let cutPunchZ = 0;
  let cutRoll = 0;
  for (let i = 0; i < BEAT_CUT_FRAMES.length; i++) {
    const cf = BEAT_CUT_FRAMES[i];
    if (frame >= cf && frame < cf + 9) {
      const t = (frame - cf) / 9;
      const decay = Math.pow(1 - t, 2);
      cutPunchZ = -1.25 * decay;
      cutRoll = (i % 2 === 0 ? 1 : -1) * 0.036 * decay;
      break;
    }
  }

  let pos: [number, number, number] = [0, 5.8, 18.5];
  let look: [number, number, number] = [0, 11.2, -26];
  let fov = 52;
  let roll = cutRoll;

  if (frame < S.s1WideOpening.end) {
    // Shot 1 (0..2.95s): Iconic wide frontal establishing shot of town + wide-arm Giant Patrick!
    const p = frame / S.s1WideOpening.end;
    const ease = Easing.inOut(Easing.cubic)(p);
    pos = [
      interpolate(ease, [0, 1], [-0.9, 0.9]),
      interpolate(ease, [0, 1], [6.2, 5.2]) + beatRms * 0.22,
      interpolate(ease, [0, 1], [19.4, 15.6]) + cutPunchZ,
    ];
    look = [0, interpolate(ease, [0, 1], [12.4, 10.8]), -26];
    fov = 52;
  } else if (frame < S.s2LeadStreet.end) {
    // Shot 2 (2.95..6.45s): Energetic medium close-up of lead ROX+ROX dancer + cabbage-waving buddy + Giant Patrick behind!
    const p = (frame - S.s2LeadStreet.start) / (S.s2LeadStreet.end - S.s2LeadStreet.start);
    pos = [
      interpolate(p, [0, 1], [-2.0, 1.8]),
      2.8 + Math.sin(frame * 0.24) * 0.16 * beatRms,
      interpolate(p, [0, 1], [8.8, 7.6]) + cutPunchZ,
    ];
    look = [0, 4.2, -8];
    fov = 48;
    roll += Math.sin(p * Math.PI * 2) * 0.04;
  } else if (frame < S.s3PatrickHero.end) {
    // Shot 3 (6.45..9.35s): Tight low-angle hero close-up of Giant Patrick waist-up against the blue cumulus sky!
    const p = (frame - S.s3PatrickHero.start) / (S.s3PatrickHero.end - S.s3PatrickHero.start);
    const isDrop2 = frame >= DROP_2_FRAME;
    pos = [
      Math.sin(p * Math.PI * 1.4) * (isDrop2 ? 3.8 : 1.6),
      (isDrop2 ? 20.6 : 21.8) + beatRms * 0.55,
      interpolate(p, [0, 1], [-7.5, -10.8]) + cutPunchZ * 1.8,
    ];
    look = [0, 22.0, -37.5];
    fov = isDrop2 ? 48 : 42;
  } else if (frame < S.s4HighAngleMob.end) {
    // Shot 4 (9.35..11.20s): Dynamic high-angle diagonal sweep across rooftops, bouncing crowd & marching Patrick!
    const p = (frame - S.s4HighAngleMob.start) / (S.s4HighAngleMob.end - S.s4HighAngleMob.start);
    pos = [
      interpolate(p, [0, 1], [-9.2, 9.2]),
      interpolate(p, [0, 1], [11.6, 10.2]),
      interpolate(p, [0, 1], [14.2, 12.6]) + cutPunchZ,
    ];
    look = [0, 6.2, -16];
    fov = 52;
  } else if (frame < S.s5LeadTight.end) {
    // Shot 5 (11.20..12.60s): Punchy tight close-up back on the grinning lead ROX+ROX dancer with Patrick smiling behind!
    const p = (frame - S.s5LeadTight.start) / (S.s5LeadTight.end - S.s5LeadTight.start);
    pos = [
      interpolate(p, [0, 1], [1.1, -1.1]),
      3.0 + beatRms * 0.18,
      interpolate(p, [0, 1], [7.2, 6.4]) + cutPunchZ,
    ];
    look = [0, 3.6, -4];
    fov = 46;
  } else {
    // Shot 6 (12.60..14.98s): Wide frontal Rainbow Confetti Finale looping cleanly back to Shot 1!
    const p = (frame - S.s6ConfettiFinale.start) / (S.s6ConfettiFinale.end - S.s6ConfettiFinale.start);
    pos = [
      Math.sin(p * Math.PI) * 0.7,
      interpolate(p, [0, 1], [5.8, 6.2]),
      interpolate(p, [0, 1], [16.8, 19.2]) + cutPunchZ,
    ];
    look = [0, 11.8, -26];
    fov = 52;
  }

  useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(look[0], look[1], look[2]);
    camera.rotation.z += roll;
  }, [camera, pos[0], pos[1], pos[2], look[0], look[1], look[2], fov, roll]);

  return null;
};

const PatrickSongWorld3D: React.FC = () => {
  const frame = useCurrentFrame();
  const beatRms = getReelRms(frame);

  // Sync Giant Patrick's choreography directly to the 6 song sections!
  let patrickMode: PatrickMode = 'armsWide';
  if (frame < S.s2LeadStreet.end) {
    patrickMode = frame < DROP_1_FRAME ? 'armsWide' : 'armsWide';
  } else if (frame < S.s4HighAngleMob.start) {
    patrickMode = frame < DROP_2_FRAME ? 'deadpan' : 'pumpDance';
  } else if (frame < S.s5LeadTight.start) {
    patrickMode = 'march';
  } else if (frame < S.s6ConfettiFinale.start) {
    patrickMode = 'pumpDance';
  } else {
    patrickMode = 'celebrate';
  }

  const isFinale = frame >= CONFETTI_FRAME;
  const isDancing = frame >= DROP_1_FRAME;
  const showPatrickCabbage =
    isFinale ||
    (frame >= 501 && frame < 561) ||
    (frame >= 117 && frame < 177);

  const cabbageBob = Math.sin((frame / 60) * Math.PI * 6.0) * 0.16;

  return (
    <>
      <PatrickSongCameraRig beatRms={beatRms} />

      {/* Engine V19 Photorealistic Crisp Alpine Town World */}
      <RealisticTownWorldV19
        frame={frame}
        theme="alpineCrisp"
        showCars={false}
        showFairStall={false}
      />

      {/* COLOSSAL GIANT PATRICK THE BUNNY towering on the ridge behind Central Plaza! */}
      <GiantPatrickBunny3D
        frame={frame}
        beatRms={beatRms}
        mode={patrickMode}
        position={[0, 5.2, -37.5]}
        scale={4.5}
        holdingCabbage={showPatrickCabbage}
      />

      {/* Lead Black-and-White Spiky-Haired Roblox Dancer (Center Foreground!) */}
      <group position={[0, 0, 2.0]}>
        <ModernRobloxCharacter
          {...LEAD_DANCER_PROPS}
          position={[0, 0, 0]}
          rotation={[0, 0, 0]}
          pose={
            isFinale
              ? 'cheerJump'
              : !isDancing
                ? 'dramaticPoint'
                : frame % 120 < 60
                  ? 'jerkDance'
                  : 'cheerBounce'
          }
          mood={isDancing ? 'laugh' : 'happy'}
          mouthOpen={frame < 58 ? 0.45 : beatRms * 0.5}
          phaseOffset={0}
        />
        <GroundedShadow position={[0, 0.03, 0]} radius={1.3} opacity={0.35} />
      </group>

      {/* Synchronized Colorful Town Street Crowd (all spaced >= 3.6 units apart) */}
      {CROWD_MEMBERS.map((m) => (
        <group key={m.id} position={m.pos}>
          <ModernRobloxCharacter
            {...m.props}
            position={[0, 0, 0]}
            rotation={[0, m.rotY, 0]}
            pose={isFinale ? 'cheerJump' : isDancing ? m.dancePose : 'idle'}
            mood="happy"
            phaseOffset={m.phase}
          />
          <GroundedShadow position={[0, 0.03, 0]} radius={1.2} opacity={0.3} />
          {/* Fresh 3D Green Cabbage ("Kapustochka!") waved playfully by left-front dancer! */}
          {m.hasCabbage && (
            <Cabbage3D
              position={[0.72, 2.35 + cabbageBob, 0.92]}
              rotation={[0.2, frame * 0.06, 0.12]}
              scale={0.82}
            />
          )}
        </group>
      ))}

      {/* 3D Rainbow Confetti Finale Shower! */}
      <RainbowConfetti3D frame={frame} startFrame={CONFETTI_FRAME} count={240} />
    </>
  );
};

export const InThisTownPatrick: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const activeCap = SONG_CAPTIONS.find((c) => frame >= c.start && frame <= c.end);
  const popScale = spring({
    frame: activeCap ? frame - activeCap.start : 0,
    fps,
    config: {damping: 10, stiffness: 360, mass: 0.48},
  });

  // Crisp beat flash on major drops & scene cuts
  let flashOpacity = 0;
  for (const mf of MAJOR_IMPACTS) {
    if (frame >= mf && frame <= mf + 6) {
      flashOpacity = Math.max(
        flashOpacity,
        interpolate(frame, [mf, mf + 6], [0.46, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      );
    }
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#0b1220'}}>
      {/* THE EXACT 14.98s VIRAL SONG FROM THE INSTAGRAM REEL (48kHz stereo, -13 LUFS) */}
      <Audio src={staticFile('audio/patrick_town/reel_song_master.wav')} volume={1.0} />

      {/* Main Engine V19 3D Canvas */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 52, near: 0.05, far: 2500, position: [0, 6.2, 19.4]}}
      >
        <PatrickSongWorld3D />
      </ThreeCanvas>

      {/* Crisp Cinema Look-Dev Polish */}
      <CinemaLookOverlayV13 mood="goldenDay" />

      {/* Manga Radial Speed Lines on Both Major Drops & Confetti Finale */}
      {((frame >= DROP_1_FRAME && frame < DROP_1_FRAME + 22) ||
        (frame >= DROP_2_FRAME && frame < DROP_2_FRAME + 28) ||
        (frame >= CONFETTI_FRAME && frame < CONFETTI_FRAME + 30)) && (
        <MangaSpeedLines mode="radial" color="#fef08a" opacity={0.4} />
      )}

      {/* Authentic @taoblox-Style Bold Uppercase Synced Song Captions (Lower Third, Zero Emojis/Cards) */}
      {activeCap && (
        <div
          style={{
            position: 'absolute',
            bottom: '13%',
            left: 36,
            right: 36,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 60,
            transform: `scale(${0.76 + popScale * 0.28})`,
          }}
        >
          <span
            style={{
              fontFamily: '"Arial Black", "Impact", sans-serif',
              fontSize: activeCap.word.length > 10 ? 84 : 108,
              fontWeight: 900,
              color: activeCap.color,
              WebkitTextStroke: '6px #000000',
              textShadow: '0 10px 0 #000000, 0 0 28px rgba(0,0,0,0.65)',
              letterSpacing: 2,
              textAlign: 'center',
              textTransform: 'uppercase',
            }}
          >
            {activeCap.word}
          </span>
        </div>
      )}

      {/* Beat Flash & Chromatic Punch */}
      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#ffffff',
            opacity: flashOpacity,
            pointerEvents: 'none',
            zIndex: 70,
          }}
        />
      )}
      <ChromaticImpactOverlay impactFrames={MAJOR_IMPACTS} durationFrames={7} />
    </AbsoluteFill>
  );
};
