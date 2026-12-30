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
import type {ModernFaceMood} from '../components/ModernVectorFace';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {CinemaLensV20Overlay} from '../lighting/CinemaLightingV20';
import {
  CyberNeonPlazaV20,
  GoldenSunsetPierV20,
} from '../locations/CinemaLocationsV20';
import {
  Cabbage3D,
  GiantPatrickBunny3D,
  RainbowConfetti3D,
  type PatrickMode,
} from '../props/PatrickBunny3D';
import {
  AnimeImpactFrameV20,
  EnergyAuraV20,
  ParticleBurstV20,
  ShockwaveDomeV20,
} from '../vfx/CinemaVFXV20';
import {
  evalBeatBounceV20,
  evalCameraShakeV20,
} from '../animation/AnimationEngineV20';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import type {PoseName} from '../animation/poses';

export const BU_KASABADA_PATRICK_V20_FPS = 60;
// Exact 14.98s viral Reel song with seamless Turkish "Bu kasabada!" opening hook!
export const BU_KASABADA_PATRICK_V20_DURATION = 899;

const REEL_RMS = reelRmsJson as number[];

const S = {
  s1PierWide: {start: 0, end: 177},          // 0.00s..2.95s: GoldenSunsetPierV20 — "BU KASABADA!" -> "PATRİCK!" -> "KAPUSTOÇKA!"
  s2PierClose: {start: 177, end: 387},       // 2.95s..6.45s: 2048px Retina dancing crew + cabbage + Golden Pier
  s3CyberPatrick: {start: 387, end: 561},    // 6.45s..9.35s: CyberNeonPlazaV20 + Rain + Giant Patrick Deadpan -> 2nd Drop Aura!
  s4CyberHighMob: {start: 561, end: 672},    // 9.35s..11.20s: High-angle diagonal Cyber Neon mob + marching Patrick
  s5CyberLeadClose: {start: 672, end: 756},  // 11.20s..12.60s: 2048px Retina close-up on lead dancer in neon rain
  s6PierFinale: {start: 756, end: 899},      // 12.60s..14.98s: Seamless loop back to GoldenSunsetPierV20 + Rainbow Confetti!
};

const DROP_1_FRAME = 60;
const DROP_2_FRAME = 447;
const CONFETTI_FRAME = 756;

// Exact beat-locked Turkish captions synced to reel_song_tr_v20.wav
const TR_CAPTIONS: Array<{
  start: number;
  end: number;
  word: string;
  color: string;
}> = [
  {start: 2, end: 58, word: 'BU KASABADA!', color: '#ffffff'},
  {start: 60, end: 116, word: 'PATRİCK!', color: '#fde047'},
  {start: 117, end: 176, word: 'KAPUSTOÇKA!', color: '#4ade80'},
  {start: 177, end: 233, word: 'PATRİCK!', color: '#fde047'},
  {start: 234, end: 296, word: 'LAHANA!', color: '#4ade80'},
  {start: 297, end: 385, word: 'PATRİCK!', color: '#fde047'},
  {start: 447, end: 500, word: 'PATRİCK!', color: '#fde047'},
  {start: 501, end: 560, word: 'KAPUSTOÇKA!', color: '#4ade80'},
  {start: 561, end: 614, word: 'PATRİCK!', color: '#fde047'},
  {start: 615, end: 671, word: 'LAHANA!', color: '#4ade80'},
  {start: 672, end: 752, word: 'PATRİCK!', color: '#fde047'},
  {start: 756, end: 848, word: 'PATRİCK!', color: '#fde047'},
];

const BEAT_CUT_FRAMES = [60, 117, 177, 234, 297, 447, 501, 561, 615, 672, 756];
const MAJOR_IMPACTS = [60, 177, 447, 561, 672, 756];

const LEAD_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'streetHoodie',
  headwear: 'headphonesQuiff',
  primaryColor: '#111827',
  secondaryColor: '#0f172a',
  accentColor: '#38bdf8',
  skinColor: '#f8fafc',
  chestPrint: 'ROX+ROX',
};

// Synchronized V20 dance crew spaced cleanly >= 3.4 units apart inside both Pier (+/-5.5) & Cyber Plaza (+/-6.5)!
const CREW_V20: Array<{
  id: string;
  pos: [number, number, number];
  rotY: number;
  phase: number;
  dancePose: PoseName;
  mood: ModernFaceMood;
  hasCabbage?: boolean;
  props: Partial<ModernRobloxCharacterProps>;
}> = [
  {
    id: 'crew_left_front',
    pos: [-3.45, 0, -1.2],
    rotY: 0.26,
    phase: 0.25,
    dancePose: 'flossDance',
    mood: 'heartEyes',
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
    id: 'crew_right_front',
    pos: [3.45, 0, -1.2],
    rotY: -0.26,
    phase: 0.75,
    dancePose: 'orangeJustice',
    mood: 'hype',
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
    id: 'crew_left_back',
    pos: [-3.3, 0, -7.2],
    rotY: 0.16,
    phase: 1.4,
    dancePose: 'hitTheWoah',
    mood: 'hype',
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
    id: 'crew_center_back',
    pos: [0.0, 0, -6.8],
    rotY: 0,
    phase: 2.0,
    dancePose: 'micCheckGroove',
    mood: 'hype',
    props: {
      outfitPreset: 'summerNeon',
      headwear: 'propellerHat',
      primaryColor: '#22c55e',
      secondaryColor: '#111827',
      accentColor: '#ffffff',
      skinColor: '#d9a47a',
    },
  },
  {
    id: 'crew_right_back',
    pos: [3.3, 0, -7.2],
    rotY: -0.16,
    phase: 2.6,
    dancePose: 'griddyDance',
    mood: 'heartEyes',
    props: {
      outfitPreset: 'chicDress',
      headwear: 'highPonytail',
      primaryColor: '#ec4899',
      secondaryColor: '#4c1d95',
      accentColor: '#fef08a',
      skinColor: '#F2CCA8',
    },
  },
];

function getReelRms(frame: number): number {
  const idx = Math.min(REEL_RMS.length - 1, Math.max(0, frame));
  return REEL_RMS[idx] ?? 0;
}

const PatrickV20CameraRig: React.FC<{beatRms: number}> = ({beatRms}) => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const shake = evalCameraShakeV20(frame, MAJOR_IMPACTS, 0.34, 12);

  let cutPunchZ = 0;
  let cutRoll = 0;
  for (let i = 0; i < BEAT_CUT_FRAMES.length; i++) {
    const cf = BEAT_CUT_FRAMES[i];
    if (frame >= cf && frame < cf + 9) {
      const t = (frame - cf) / 9;
      const decay = Math.pow(1 - t, 2);
      cutPunchZ = -1.2 * decay;
      cutRoll = (i % 2 === 0 ? 1 : -1) * 0.036 * decay;
      break;
    }
  }

  let pos: [number, number, number] = [0, 5.4, 16.5];
  let look: [number, number, number] = [0, 8.8, -24];
  let fov = 50;
  let roll = cutRoll + shake.roll;

  if (frame < S.s1PierWide.end) {
    // Shot 1 (GoldenSunsetPierV20): Wide establishing revealing pier crew + Giant Patrick rising from sunset ocean!
    const p = frame / S.s1PierWide.end;
    const ease = Easing.inOut(Easing.cubic)(p);
    pos = [
      interpolate(ease, [0, 1], [-0.9, 0.9]),
      interpolate(ease, [0, 1], [5.4, 4.5]) + beatRms * 0.22,
      interpolate(ease, [0, 1], [16.8, 13.8]) + cutPunchZ,
    ];
    look = [0, interpolate(ease, [0, 1], [9.8, 8.4]), -24];
    fov = 52;
  } else if (frame < S.s2PierClose.end) {
    // Shot 2 (GoldenSunsetPierV20): Dynamic medium close-up of 2048px Retina dancing crew + cabbage + sunset Patrick!
    const p = (frame - S.s2PierClose.start) / (S.s2PierClose.end - S.s2PierClose.start);
    pos = [
      interpolate(p, [0, 1], [-2.1, 1.9]),
      2.9 + Math.sin(frame * 0.24) * 0.14 * beatRms,
      interpolate(p, [0, 1], [8.6, 7.4]) + cutPunchZ,
    ];
    look = [0, 3.8, -8];
    fov = 46;
    roll += Math.sin(p * Math.PI * 2) * 0.038;
  } else if (frame < S.s3CyberPatrick.end) {
    // Shot 3 (CyberNeonPlazaV20): Tight deadpan -> massive 2nd-drop aura hero close-up of Giant Patrick in neon rain!
    const p = (frame - S.s3CyberPatrick.start) / (S.s3CyberPatrick.end - S.s3CyberPatrick.start);
    const isDrop2 = frame >= DROP_2_FRAME;
    pos = [
      Math.sin(p * Math.PI * 1.4) * (isDrop2 ? 3.2 : 1.2),
      (isDrop2 ? 13.6 : 15.2) + beatRms * 0.45,
      interpolate(p, [0, 1], [-10.0, -5.2]) + cutPunchZ * 1.4,
    ];
    look = [0, isDrop2 ? 13.8 : 15.0, -23.5];
    fov = isDrop2 ? 48 : 40;
  } else if (frame < S.s4CyberHighMob.end) {
    // Shot 4 (CyberNeonPlazaV20): Sweeping high-angle neon boulevard mob + marching Giant Patrick!
    const p = (frame - S.s4CyberHighMob.start) / (S.s4CyberHighMob.end - S.s4CyberHighMob.start);
    pos = [
      interpolate(p, [0, 1], [-8.4, 8.4]),
      interpolate(p, [0, 1], [10.6, 9.2]),
      interpolate(p, [0, 1], [13.2, 11.6]) + cutPunchZ,
    ];
    look = [0, 5.2, -12];
    fov = 52;
  } else if (frame < S.s5CyberLeadClose.end) {
    // Shot 5 (CyberNeonPlazaV20): Ultra-sharp 2048px Retina close-up on lead dancer glowing in neon rim light!
    const p = (frame - S.s5CyberLeadClose.start) / (S.s5CyberLeadClose.end - S.s5CyberLeadClose.start);
    pos = [
      interpolate(p, [0, 1], [1.1, -1.1]),
      3.1 + beatRms * 0.16,
      interpolate(p, [0, 1], [6.8, 6.0]) + cutPunchZ,
    ];
    look = [0, 3.5, -2];
    fov = 44;
  } else {
    // Shot 6 (GoldenSunsetPierV20): Seamless Rainbow Confetti Finale looping cleanly back to Shot 1!
    const p = (frame - S.s6PierFinale.start) / (S.s6PierFinale.end - S.s6PierFinale.start);
    pos = [
      Math.sin(p * Math.PI) * 0.7,
      interpolate(p, [0, 1], [5.0, 5.4]),
      interpolate(p, [0, 1], [14.8, 16.8]) + cutPunchZ,
    ];
    look = [0, 9.6, -24];
    fov = 52;
  }

  useLayoutEffect(() => {
    camera.position.set(pos[0] + shake.dx, pos[1] + shake.dy, pos[2]);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(look[0], look[1], look[2]);
    camera.rotation.z += roll;
  }, [camera, pos[0], pos[1], pos[2], look[0], look[1], look[2], fov, roll, shake.dx, shake.dy]);

  return null;
};

const BuKasabadaWorldV20: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const beatRms = getReelRms(frame);
  const bounce = evalBeatBounceV20(frame, fps, 128, beatRms, 0.085);

  const isCyberScene = frame >= S.s3CyberPatrick.start && frame < S.s6PierFinale.start;
  const isDancing = frame >= DROP_1_FRAME;
  const isFinale = frame >= CONFETTI_FRAME;

  let patrickMode: PatrickMode = 'armsWide';
  if (frame >= S.s3CyberPatrick.start && frame < DROP_2_FRAME) {
    patrickMode = 'deadpan';
  } else if (frame >= DROP_2_FRAME && frame < S.s4CyberHighMob.start) {
    patrickMode = 'pumpDance';
  } else if (frame >= S.s4CyberHighMob.start && frame < S.s5CyberLeadClose.start) {
    patrickMode = 'march';
  } else if (frame >= S.s5CyberLeadClose.start && frame < S.s6PierFinale.start) {
    patrickMode = 'pumpDance';
  } else if (isFinale) {
    patrickMode = 'celebrate';
  }

  const showPatrickCabbage =
    isFinale ||
    (frame >= 501 && frame < 561) ||
    (frame >= 117 && frame < 177);

  const cabbageBob = Math.sin((frame / 60) * Math.PI * 6.0) * 0.16;

  // Patrick placement tailored cleanly per V20 world (zero skyscraper/railing clipping!)
  const patrickPos: [number, number, number] = isCyberScene ? [0, 0, -23.5] : [0, -1.6, -32.0];
  const patrickScale = isCyberScene ? 3.6 : 4.7;

  return (
    <>
      <PatrickV20CameraRig beatRms={beatRms} />

      {/* Two Brand-New Engine V20 Worlds! */}
      {isCyberScene ? (
        <CyberNeonPlazaV20 frame={frame} showRain />
      ) : (
        <GoldenSunsetPierV20 frame={frame} />
      )}

      {/* GIANT PATRICK THE BUNNY! */}
      <GiantPatrickBunny3D
        frame={frame}
        beatRms={beatRms}
        mode={patrickMode}
        position={patrickPos}
        scale={patrickScale}
        holdingCabbage={showPatrickCabbage}
      />

      {/* Colossal Swirling GLSL Energy Aura around Giant Patrick on Drop 2 (Cyber Scene)! */}
      {isCyberScene && frame >= DROP_2_FRAME && (
        <EnergyAuraV20
          frame={frame}
          position={[0, 0.2, -23.5]}
          color="#22d3ee"
          secondaryColor="#facc15"
          scale={4.2}
          intensity={0.95}
        />
      )}

      {/* Lead ROX+ROX Dancer with 2048px Retina 'hype' starry eyes & V20 beat squash-stretch! */}
      <group
        position={[0, isDancing ? bounce.liftY : 0, 2.2]}
        scale={isDancing ? bounce.scale : [1, 1, 1]}
      >
        <ModernRobloxCharacter
          {...LEAD_PROPS}
          position={[0, 0, 0]}
          rotation={[0, 0, 0]}
          pose={
            isFinale
              ? 'cheerJump'
              : !isDancing
                ? 'dramaticPoint'
                : frame >= S.s5CyberLeadClose.start
                  ? 'hitTheWoah'
                  : frame % 120 < 60
                    ? 'griddyDance'
                    : 'orangeJustice'
          }
          mood={isDancing ? 'hype' : 'sus'}
          irisColor={isCyberScene ? '#06b6d4' : '#2563eb'}
          mouthOpen={frame < 58 ? 0.5 : beatRms * 0.45}
          phaseOffset={0}
        />
      </group>
      <GroundedShadow position={[0, 0.03, 2.2]} radius={1.35} opacity={0.36} />

      {/* Lead Dancer's V20 Neon/Golden Energy Aura during Cyber Mob & Finale! */}
      {(frame >= S.s4CyberHighMob.start || isFinale) && (
        <EnergyAuraV20
          frame={frame}
          position={[0, 0.05, 2.2]}
          color={isCyberScene ? '#f472b6' : '#facc15'}
          secondaryColor="#38bdf8"
          scale={1.08}
          intensity={0.85}
        />
      )}

      {/* Synchronized V20 Dance Crew (2048px Retina Faces + New V20 Dances + Spinning 3D Cabbage!) */}
      {CREW_V20.map((m) => (
        <group key={m.id} position={m.pos}>
          <group
            position={[0, isDancing ? bounce.liftY * 0.85 : 0, 0]}
            scale={isDancing ? bounce.scale : [1, 1, 1]}
          >
            <ModernRobloxCharacter
              {...m.props}
              position={[0, 0, 0]}
              rotation={[0, m.rotY, 0]}
              pose={
                isFinale
                  ? 'cheerJump'
                  : isDancing
                    ? m.hasCabbage && frame >= S.s2PierClose.start && frame < S.s3CyberPatrick.start
                      ? 'chefKiss'
                      : m.dancePose
                    : 'idle'
              }
              mood={isDancing ? m.mood : 'happy'}
              phaseOffset={m.phase}
            />
          </group>
          <GroundedShadow position={[0, 0.03, 0]} radius={1.2} opacity={0.32} />
          {m.hasCabbage && (
            <Cabbage3D
              position={[0.76, 2.35 + cabbageBob, 0.92]}
              rotation={[0.2, frame * 0.06, 0.12]}
              scale={0.85}
            />
          )}
        </group>
      ))}

      {/* Engine V20 Shockwave Domes & Ballistic Spark Bursts on Drops & Finale! */}
      <ShockwaveDomeV20 frame={frame} triggerFrame={DROP_1_FRAME} position={[0, 0.2, 2.2]} color="#facc15" maxRadius={12} />
      <ShockwaveDomeV20 frame={frame} triggerFrame={DROP_2_FRAME} position={[0, 8.0, -23.5]} color="#22d3ee" maxRadius={18} />
      <ShockwaveDomeV20 frame={frame} triggerFrame={CONFETTI_FRAME} position={[0, 0.2, 2.2]} color="#f472b6" maxRadius={14} />

      <ParticleBurstV20 frame={frame} triggerFrame={DROP_1_FRAME} position={[0, 2.8, 2.2]} count={44} />
      <ParticleBurstV20 frame={frame} triggerFrame={CONFETTI_FRAME} position={[0, 3.0, 2.2]} count={58} />

      {/* 3D Rainbow Confetti Finale Shower! */}
      <RainbowConfetti3D frame={frame} startFrame={CONFETTI_FRAME} count={260} />
    </>
  );
};

export const BuKasabadaPatrickV20: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const isCyberScene = frame >= S.s3CyberPatrick.start && frame < S.s6PierFinale.start;
  const activeCap = TR_CAPTIONS.find((c) => frame >= c.start && frame <= c.end);
  const popScale = spring({
    frame: activeCap ? frame - activeCap.start : 0,
    fps,
    config: {damping: 10, stiffness: 360, mass: 0.48},
  });

  let flashOpacity = 0;
  for (const mf of MAJOR_IMPACTS) {
    if (frame >= mf && frame <= mf + 6) {
      flashOpacity = Math.max(
        flashOpacity,
        interpolate(frame, [mf, mf + 6], [0.42, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      );
    }
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#050814'}}>
      {/* Exact 14.98s Viral Reel Song with Seamless Turkish "Bu kasabada!" Opening Hook */}
      <Audio src={staticFile('audio/patrick_town/reel_song_tr_v20.wav')} volume={1.0} />

      {/* Main Engine V20 3D Canvas */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 52, near: 0.05, far: 2500, position: [0, 5.4, 16.8]}}
      >
        <BuKasabadaWorldV20 />
      </ThreeCanvas>

      {/* Engine V20 Optical Anamorphic Cinema Lens Overlay */}
      <CinemaLensV20Overlay mood={isCyberScene ? 'cyber' : 'golden'} flareIntensity={0.32} />

      {/* Authentic 2-frame Sakuga Anime Impact Frame on the 2 Mega Beat Drops! */}
      <AnimeImpactFrameV20 triggerFrames={[DROP_1_FRAME, DROP_2_FRAME]} durationFrames={2} />

      {/* Manga Radial Speed Lines after Drops & Finale */}
      {((frame >= DROP_1_FRAME + 2 && frame < DROP_1_FRAME + 22) ||
        (frame >= DROP_2_FRAME + 2 && frame < DROP_2_FRAME + 28) ||
        (frame >= CONFETTI_FRAME && frame < CONFETTI_FRAME + 28)) && (
        <MangaSpeedLines
          mode="radial"
          color={isCyberScene ? '#67e8f9' : '#fef08a'}
          opacity={0.38}
        />
      )}

      {/* Bold Crisp Turkish Meme Captions (Lower Third, Zero Emojis/Cards) */}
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
              fontSize: activeCap.word.length > 10 ? 84 : 106,
              fontWeight: 900,
              color: activeCap.color,
              WebkitTextStroke: '6px #000000',
              textShadow: '0 10px 0 #000000, 0 0 28px rgba(0,0,0,0.65)',
              letterSpacing: 2,
              textAlign: 'center',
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
