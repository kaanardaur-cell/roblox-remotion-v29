import React from 'react';
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import type {PoseName} from '../animation/poses';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';

/** Exact duration of reference Instagram Reel DgmE2JvBOis (11.500s @ 60 FPS = 690 frames!) */
export const BU_KASABADA_EDIT_REEL_DURATION = 690;

/** Exact pre-drop sparkle chime frame (4.92s = frame 295, local 85 in Beat 5) for Mascot's Finger Snap! */
const FINGER_SNAP_FRAME = 295;
const FINGER_SNAP_LOCAL = FINGER_SNAP_FRAME - 210; // 85

interface SetupBeat {
  start: number;
  end: number;
  text: string;
  mode: 'fall' | 'rise';
}

/** Exact setup beat timestamps measured from ref_reel.mp4 (0.833s = 50f per fall, 3.50s rise -> 5.40s drop!) */
const SETUP_BEATS: SetupBeat[] = [
  {start: 0, end: 50, text: '"Ders çalışmak"', mode: 'fall'},
  {start: 50, end: 100, text: '"Spor yapmak"', mode: 'fall'},
  {start: 100, end: 150, text: '"Erken uyumak"', mode: 'fall'},
  {start: 150, end: 210, text: '"Kitap okumak"', mode: 'fall'},
  {start: 210, end: 324, text: '"Bu kasabada videoları izlemek"', mode: 'rise'},
];

interface WordCue {
  startOffset: number; // local frame inside cut
  endOffset: number;
  text: string;
  highlight?: string;
  isAllCapsAnchor?: boolean;
}

interface MontageCut {
  id: string;
  clip: string;
  start: number;
  end: number;
  words: WordCue[];
  objectPosY?: string;
  whipShake?: boolean;
  /** Exact local frame for the signature massive white-pink bloom flash (7.27s = 436f in ref_reel!) */
  pinkBloomFrame?: number;
}

/** Exact frame-for-frame cut grid synced to reel_original_audio.wav (5.40s = 324f -> 11.33s = 680f!) */
const MONTAGE_CUTS: MontageCut[] = [
  // 5.40s - 5.67s (324..340f): Pre-drop flash opener
  {
    id: 'c01',
    clip: 'video/edit_clips/clip_01.mp4',
    start: 324,
    end: 340,
    objectPosY: '38%',
    words: [{startOffset: 0, endOffset: 16, text: 'bu', highlight: 'kasabada'}],
  },
  // 5.67s - 6.20s (340..372f): Chocolate Waterfall Utopia
  {
    id: 'c02',
    clip: 'video/edit_clips/clip_02.mp4',
    start: 340,
    end: 372,
    objectPosY: '38%',
    whipShake: true,
    words: [
      {startOffset: 0, endOffset: 11, text: 'bu'},
      {startOffset: 11, endOffset: 22, text: 'kasaba'},
      {startOffset: 22, endOffset: 32, text: 'da'},
    ],
  },
  // 6.20s - 6.37s (372..382f): Quick Berke %50 İNDİRİM punch
  {
    id: 'c03',
    clip: 'video/edit_clips/clip_03.mp4',
    start: 372,
    end: 382,
    objectPosY: '38%',
    words: [{startOffset: 0, endOffset: 10, text: 'bu'}],
  },
  // 6.37s - 6.93s (382..416f): Ottoman Bazaar 1550
  {
    id: 'c04',
    clip: 'video/edit_clips/clip_04.mp4',
    start: 382,
    end: 416,
    objectPosY: '42%',
    whipShake: true,
    words: [
      {startOffset: 0, endOffset: 11, text: 'bu'},
      {startOffset: 11, endOffset: 22, text: 'kasaba'},
      {startOffset: 22, endOffset: 34, text: 'da'},
    ],
  },
  // 6.93s - 7.63s (416..458f): Ancient Egypt Pyramids + MASSIVE WHITE/PINK BLOOM DROP at 7.27s (local 20f)!
  {
    id: 'c05',
    clip: 'video/edit_clips/clip_05.mp4',
    start: 416,
    end: 458,
    objectPosY: '36%',
    pinkBloomFrame: 20,
    words: [{startOffset: 0, endOffset: 42, text: 'BU', highlight: 'KASABADA,', isAllCapsAnchor: true}],
  },
  // 7.63s - 8.20s (458..492f): Golden Cloud City 0 TL (whip-blur cut!)
  {
    id: 'c06',
    clip: 'video/edit_clips/clip_06.mp4',
    start: 458,
    end: 492,
    objectPosY: '38%',
    whipShake: true,
    words: [
      {startOffset: 0, endOffset: 11, text: 'bu'},
      {startOffset: 11, endOffset: 22, text: 'kasaba'},
      {startOffset: 22, endOffset: 34, text: 'da'},
    ],
  },
  // 8.20s - 9.03s (492..542f): Bahaneler Chaos ("bu benim kasabam" beat at 8.47s = local 16f!)
  {
    id: 'c07',
    clip: 'video/edit_clips/clip_07.mp4',
    start: 492,
    end: 542,
    objectPosY: '40%',
    words: [
      {startOffset: 0, endOffset: 16, text: 'bu', highlight: 'kasabada'},
      {startOffset: 16, endOffset: 26, text: 'bu'},
      {startOffset: 26, endOffset: 38, text: 'benim'},
      {startOffset: 38, endOffset: 50, text: 'kasabam'},
    ],
  },
  // 9.03s - 9.77s (542..586f): Neon Cyber Arcade Planet (whip-spin energy!)
  {
    id: 'c08',
    clip: 'video/edit_clips/clip_08.mp4',
    start: 542,
    end: 586,
    objectPosY: '38%',
    whipShake: true,
    words: [
      {startOffset: 0, endOffset: 15, text: 'bu'},
      {startOffset: 15, endOffset: 29, text: 'kasaba'},
      {startOffset: 29, endOffset: 44, text: 'da'},
    ],
  },
  // 9.77s - 10.67s (586..640f): Fez-Wearing T-Rex Buying 1 Akçe Tea (Moody Climax Hold!)
  {
    id: 'c09',
    clip: 'video/edit_clips/clip_09.mp4',
    start: 586,
    end: 640,
    objectPosY: '40%',
    words: [{startOffset: 0, endOffset: 54, text: 'BU KASABADA,', isAllCapsAnchor: true}],
  },
  // 10.67s - 11.33s (640..680f): Endless Monday 07:00 Math Exam Finale Punch!
  {
    id: 'c10',
    clip: 'video/edit_clips/clip_11.mp4',
    start: 640,
    end: 680,
    objectPosY: '36%',
    whipShake: true,
    words: [
      {startOffset: 0, endOffset: 14, text: 'bu'},
      {startOffset: 14, endOffset: 27, text: 'kasaba'},
      {startOffset: 27, endOffset: 40, text: 'da'},
    ],
  },
];

/** Crisp 3D Finger-Snap Starburst, Shockwave Ring & Radial Sparks at the Mascot's Raised Right Hand */
const FingerSnapVFX3D: React.FC<{snapElapsed: number; position: [number, number, number]}> = ({
  snapElapsed,
  position,
}) => {
  if (snapElapsed < 0 || snapElapsed > 24) return null;

  const burstScale = interpolate(snapElapsed, [0, 3, 12], [0.25, 1.35, 0.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const burstOpacity = interpolate(snapElapsed, [0, 2, 11], [1.0, 0.95, 0.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ringScale = interpolate(snapElapsed, [0, 14], [0.18, 1.55], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ringOpacity = interpolate(snapElapsed, [0, 3, 15], [0.95, 0.8, 0.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sparkDist = interpolate(snapElapsed, [0, 18], [0.08, 1.25], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sparkOpacity = interpolate(snapElapsed, [0, 4, 19], [1.0, 0.9, 0.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const angles = [0.2, 1.25, 2.3, 3.35, 4.4, 5.45];

  return (
    <group position={position}>
      {/* Glowing White-Gold Core Flash */}
      {burstOpacity > 0.01 && (
        <group scale={[burstScale, burstScale, burstScale]} rotation={[0, 0, snapElapsed * 0.09]}>
          <mesh>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={burstOpacity} depthWrite={false} />
          </mesh>
          {/* 4-Point Cross Star Rays */}
          <mesh scale={[1.05, 0.14, 0.14]}>
            <octahedronGeometry args={[0.68, 0]} />
            <meshBasicMaterial color="#fef08a" transparent opacity={burstOpacity} depthWrite={false} />
          </mesh>
          <mesh scale={[0.14, 1.05, 0.14]}>
            <octahedronGeometry args={[0.68, 0]} />
            <meshBasicMaterial color="#fef08a" transparent opacity={burstOpacity} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* Expanding Snap Shockwave Ring */}
      {ringOpacity > 0.01 && (
        <mesh scale={[ringScale, ringScale, 1]}>
          <ringGeometry args={[0.42, 0.56, 32]} />
          <meshBasicMaterial color="#fde047" transparent opacity={ringOpacity} side={2} depthWrite={false} />
        </mesh>
      )}

      {/* 6 Radiating Golden Snap Sparks */}
      {sparkOpacity > 0.01 &&
        angles.map((a, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(a) * sparkDist, Math.sin(a) * sparkDist, 0.04]}
            rotation={[0, 0, a]}
          >
            <boxGeometry args={[0.26, 0.055, 0.055]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? '#ffffff' : '#facc15'}
              transparent
              opacity={sparkOpacity}
              depthWrite={false}
            />
          </mesh>
        ))}
    </group>
  );
};

/** Exact Grey Studio 3D Fall-Backward & Reverse-Rise + Hero Zoom & Finger Snap Setup! */
const StudioFallingMascot3D: React.FC<{beat: SetupBeat; frame: number}> = ({beat, frame}) => {
  const {camera} = useThree();
  const local = frame - beat.start;
  let tiltRad = 0;

  if (beat.mode === 'fall') {
    // Stands upright briefly, then accelerates straight backward onto his back (0 -> -PI/2 around feet pivot!)
    const raw = interpolate(local, [3, 34], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const eased = raw * raw; // gravity-like acceleration
    const bounce = local > 34 && local < 42 ? Math.sin((local - 34) * 0.78) * 0.06 : 0;
    tiltRad = -(Math.PI / 2) * eased + bounce;
  } else {
    // Beat 5 ("Bu kasabada videoları izlemek"): Starts lying flat (-PI/2), smoothly RISES back upright (0) by loc 46!
    const raw = interpolate(local, [4, 46], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const eased = 1 - (1 - raw) * (1 - raw);
    tiltRad = -(Math.PI / 2) * (1 - eased);
  }

  // Camera choreography (Full 9:16 vertical framing — ZERO black bars!):
  // Beats 1-4: clean locked wide 9:16 studio frame [0, 2.75, 11.4]
  // Beat 5: smooth dramatic zoom-in after standing up (loc 38..84) + punch-zoom on exact Finger Snap (loc 85)!
  let camX = 0;
  let camY = 2.75;
  let camZ = 11.4;
  let lookX = 0;
  let lookY = 2.3;
  let lookZ = 0;

  if (beat.mode === 'rise') {
    const zoomRaw = interpolate(local, [38, 84], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    // Smooth cubic ease-in-out
    const zoomEase =
      zoomRaw < 0.5 ? 4 * zoomRaw * zoomRaw * zoomRaw : 1 - Math.pow(-2 * zoomRaw + 2, 3) / 2;

    const snapPunch = interpolate(local, [FINGER_SNAP_LOCAL, FINGER_SNAP_LOCAL + 4, 114], [0, 0.52, 0.72], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const snapShakeAmt =
      local >= FINGER_SNAP_LOCAL && local < FINGER_SNAP_LOCAL + 6
        ? (1 - (local - FINGER_SNAP_LOCAL) / 6) * 0.1
        : 0;
    const shakeX = Math.sin(local * 4.7) * snapShakeAmt;
    const shakeY = Math.cos(local * 5.3) * snapShakeAmt;

    // Slight -X three-quarter hero angle separates Mascot's sunglasses face (left) & raised snapping hand (right) inside 9:16 frame!
    camX = interpolate(zoomEase, [0, 1], [0, -0.45]) + shakeX;
    camY = interpolate(zoomEase, [0, 1], [2.75, 3.68]) + shakeY;
    camZ = interpolate(zoomEase, [0, 1], [11.4, 7.35]) - snapPunch;
    lookX = interpolate(zoomEase, [0, 1], [0, 0.14]);
    lookY = interpolate(zoomEase, [0, 1], [2.3, 3.58]);
    lookZ = interpolate(zoomEase, [0, 1], [0, 0.25]);
  }

  camera.position.set(camX, camY, camZ);
  camera.lookAt(lookX, lookY, lookZ);

  // Lift body slightly above floor as it approaches flat so back/head rest cleanly on studio floor (y=0)
  const flatRatio = Math.min(1, Math.abs(tiltRad) / (Math.PI / 2));
  const liftY = flatRatio * 0.56;
  const shiftZ = flatRatio * 0.9;
  const shadowScaleZ = 1 + flatRatio * 1.45;

  // Pose selection: arms splay during fall; rises -> raises hand for snap (loc 50) -> explosive Finger Snap (loc 85)!
  let pose: PoseName = 'idle';
  if (beat.mode === 'fall') {
    pose = local > 8 ? 'studioFallArmsOut' : 'idle';
  } else if (local >= FINGER_SNAP_LOCAL) {
    pose = 'studioFingerSnapFlick';
  } else if (local >= 48) {
    pose = 'studioFingerSnapReady';
  } else {
    pose = 'studioStandCool';
  }

  const isHeroZoom = beat.mode === 'rise' && local >= 46;
  const snapElapsed = beat.mode === 'rise' ? local - FINGER_SNAP_LOCAL : -1;

  return (
    <>
      <color attach="background" args={['#94a0b2']} />
      <StudioEnvironmentIBL />
      <ambientLight intensity={0.95} />
      <directionalLight position={[4, 11, 8]} intensity={1.15} castShadow />
      {/* Smooth Neutral Grey Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#a6b0bf" roughness={0.92} />
      </mesh>
      {/* Dynamic Contact Shadow Elongating as Mascot Falls Backward */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, -flatRatio * 1.1]}
        scale={[1.15, shadowScaleZ, 1]}
      >
        <circleGeometry args={[1.05, 24]} />
        <meshBasicMaterial color="#1e293b" transparent opacity={0.28} depthWrite={false} />
      </mesh>
      {/* Feet-Pivoted Falling / Rising + Finger-Snapping Mascot */}
      <group position={[0, liftY, shiftZ]} rotation={[tiltRad, 0, 0]}>
        <ModernRobloxCharacter
          {...CHANNEL_MASCOT_PROPS}
          position={[0, 0, 0]}
          pose={pose}
          mood={isHeroZoom ? 'sigmaMewing' : 'deadpan'}
        />
      </group>
      {/* 3D Starburst, Shockwave Ring & Golden Sparks right at Mascot's Snapping Fingertips! */}
      {snapElapsed >= 0 && <FingerSnapVFX3D snapElapsed={snapElapsed} position={[0.62, 3.92, 1.88]} />}
    </>
  );
};

/** Single Beat-Synced Montage Cut Rendered Inside the Iconic 1:1 Square Frame */
const MontageCutSquare: React.FC<{cut: MontageCut}> = ({cut}) => {
  const local = useCurrentFrame(); // Local frame (0..dur-1) inside <Sequence>
  const dur = cut.end - cut.start;
  if (local < 0 || local >= dur) return null;

  // Snappy zoom-in punch & whip-shake matching ref_reel.mp4 transitions
  const zoomPunch = interpolate(local, [0, 6, dur], [1.18, 1.03, 1.07], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shakeAmt = cut.whipShake && local < 6 ? (1 - local / 6) * 18 : local < 4 ? (1 - local / 4) * 8 : 0;
  const shakeX = Math.sin(local * 2.9 + cut.start) * shakeAmt;
  const shakeY = Math.cos(local * 3.3 + cut.start) * shakeAmt;
  const whipBlur = cut.whipShake && local < 3 ? (3 - local) * 2.2 : 0;

  // Signature massive white-pink bloom flash on Cut 05 (7.27s = local frame 20!)
  let bloomOpacity = 0;
  let pinkTintOpacity = 0;
  if (cut.pinkBloomFrame !== undefined && local >= cut.pinkBloomFrame) {
    const bLocal = local - cut.pinkBloomFrame;
    bloomOpacity = interpolate(bLocal, [0, 3, 16], [0.92, 0.72, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    pinkTintOpacity = interpolate(bLocal, [0, 18], [0.48, 0.2], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (local < 3) {
    bloomOpacity = (1 - local / 3) * 0.35;
  }

  const activeWord = cut.words.find((w) => local >= w.startOffset && local < w.endOffset) ?? cut.words[cut.words.length - 1];

  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#000000'}}>
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${zoomPunch})`,
          transformOrigin: 'center center',
          filter: whipBlur > 0 ? `blur(${whipBlur}px)` : undefined,
        }}
      >
        <OffthreadVideo
          src={staticFile(cut.clip)}
          muted
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center center',
          }}
        />
      </div>

      {/* Signature Pink/Magenta Bloom Wash (exact match to 7.27s drop in ref_reel.mp4!) */}
      {pinkTintOpacity > 0 && (
        <AbsoluteFill
          style={{
            background: `linear-gradient(180deg, rgba(232,121,249,${pinkTintOpacity}) 0%, rgba(217,70,239,${pinkTintOpacity * 0.85}) 100%)`,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Bright White Impact Flash */}
      {bloomOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: `rgba(255, 245, 255, ${bloomOpacity})`,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Exact Reel-Style Lower-Center Lyric / Word Caption inside Full 9:16 Frame (clean gap below clip captions) */}
      {activeWord && (
        <div
          style={{
            position: 'absolute',
            bottom: '17%',
            left: 32,
            right: 32,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 14,
            pointerEvents: 'none',
            zIndex: 40,
          }}
        >
          <span
            style={{
              fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
              fontSize: activeWord.isAllCapsAnchor ? 66 : 58,
              fontWeight: 900,
              color: '#ffffff',
              letterSpacing: activeWord.isAllCapsAnchor ? 1.5 : 0.5,
              WebkitTextStroke: '3.5px #000000',
              textShadow: '0 4px 0 #000000, 0 0 18px rgba(0,0,0,0.8)',
            }}
          >
            {activeWord.text}
          </span>
          {activeWord.highlight && (
            <span
              style={{
                fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
                fontSize: activeWord.isAllCapsAnchor ? 68 : 60,
                fontWeight: 900,
                color: '#ffff00',
                letterSpacing: activeWord.isAllCapsAnchor ? 1.5 : 0.5,
                WebkitTextStroke: '3.5px #000000',
                textShadow: '0 4px 0 #000000, 0 0 24px rgba(255,255,0,0.65)',
              }}
            >
              {activeWord.highlight}
            </span>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

export const BuKasabadaEditReel: React.FC = () => {
  const frame = useCurrentFrame();
  const inSetup = frame < 324;
  const inMontage = frame >= 324 && frame < 680;
  const activeBeat = SETUP_BEATS.find((b) => frame >= b.start && frame < b.end);

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      {/* Original YouTube Song Intro (0-5.30s untouched, natural 4.92s snap hit!) + Clean Instrumental & Turkish Voice */}
      <Audio src={staticFile('audio/edit_reel/reel_turkish_mix.wav')} volume={1.0} />

      {/* Full 9:16 Vertical Viewport (1080x1920 — ZERO black letterbox bars!) */}
      {frame < 680 && (
        <AbsoluteFill
          style={{
            overflow: 'hidden',
            backgroundColor: '#000000',
          }}
        >
          {/* PART 1 (0..324f): Grey Studio Falling-Backward -> Reverse-Stand-Up Setup */}
          {inSetup && activeBeat && (
            <>
              <ThreeCanvas
                width={1080}
                height={1920}
                shadows
                dpr={1}
                camera={{fov: 46, near: 0.05, far: 200, position: [0, 2.75, 11.4]}}
              >
                <StudioFallingMascot3D beat={activeBeat} frame={frame} />
              </ThreeCanvas>

              {/* Crisp 2D White-Gold Impact Flash on Finger Snap (frame 295) */}
              {activeBeat.mode === 'rise' && frame >= FINGER_SNAP_FRAME && frame < FINGER_SNAP_FRAME + 9 && (
                <AbsoluteFill
                  style={{
                    background:
                      'radial-gradient(circle at 64% 46%, rgba(254,249,195,0.68) 0%, rgba(255,255,255,0.22) 48%, rgba(255,255,255,0) 80%)',
                    opacity: interpolate(frame, [FINGER_SNAP_FRAME, FINGER_SNAP_FRAME + 8], [1, 0], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    }),
                    pointerEvents: 'none',
                  }}
                />
              )}

              {/* Exact Centered White Quoted Text (glides gently to lower-third during Beat 5 hero zoom so face & snapping hand stay 100% clear!) */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  padding: '0 64px',
                  pointerEvents: 'none',
                  transform:
                    activeBeat.mode === 'rise'
                      ? `translateY(${interpolate(frame - activeBeat.start, [38, 72], [0, 420], {
                          extrapolateLeft: 'clamp',
                          extrapolateRight: 'clamp',
                        })}px) scale(${interpolate(frame - activeBeat.start, [38, 72], [1, 0.88], {
                          extrapolateLeft: 'clamp',
                          extrapolateRight: 'clamp',
                        })})`
                      : undefined,
                }}
              >
                <div
                  style={{
                    fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
                    fontSize: activeBeat.mode === 'rise' ? 58 : 66,
                    fontWeight: 900,
                    color: '#ffffff',
                    textAlign: 'center',
                    lineHeight: 1.15,
                    WebkitTextStroke: '3px #000000',
                    textShadow:
                      '0 3px 0 #000000, 0 -2px 0 #000000, 2px 0 0 #000000, -2px 0 0 #000000, 0 6px 14px rgba(0,0,0,0.45)',
                  }}
                >
                  {activeBeat.text}
                </div>
              </div>
            </>
          )}

          {/* PART 2 (324..680f): Frame-Locked Montage of All 4 Turkish "Bu Kasabada" Videos */}
          {inMontage &&
            MONTAGE_CUTS.map((cut) => (
              <Sequence key={cut.id} from={cut.start} durationInFrames={cut.end - cut.start}>
                <MontageCutSquare cut={cut} />
              </Sequence>
            ))}
        </AbsoluteFill>
      )}

      {/* Subtle Chromatic Punch on Finger Snap (4.92s) & Major Drops (5.40s, 7.27s pink bloom, 9.77s climax!) */}
      <ChromaticImpactOverlay impactFrames={[FINGER_SNAP_FRAME, 324, 436, 586]} durationFrames={7} />

      {/* PART 3 (680..690f): Pure Black Seamless Loop Frame */}
    </AbsoluteFill>
  );
};
