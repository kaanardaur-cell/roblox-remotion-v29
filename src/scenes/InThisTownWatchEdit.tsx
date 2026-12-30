import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import type {PoseName} from '../animation/poses';
import type {ModernFaceMood} from '../components/ModernVectorFace';
import {MinimalStudioStage3D} from '../locations/MinimalStudioStage3D';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {
  WATCH_EDIT_DURATION,
  WATCH_EDIT_TIMELINE,
  type WatchIntroBeat,
  type WatchMontageCut,
} from '../timeline';

export const IN_THIS_TOWN_WATCH_EDIT_DURATION = WATCH_EDIT_DURATION;

/**
 * Crisp 3D Anime Starburst + Expanding Shockwave Ring mounted DIRECTLY onto RightHandGrip
 * via Engine V12 BonePropPortal — erupts right from the Mascot's fingertips on the exact finger snap!
 */
const FingerSnapBurst3D: React.FC<{snapElapsed: number}> = ({snapElapsed}) => {
  if (snapElapsed < 0 || snapElapsed > 18) return null;

  const progress = Math.min(1, snapElapsed / 16);
  const ringScale = 0.2 + Easing.out(Easing.cubic)(progress) * 1.05;
  const ringOpacity = Math.max(0, 1 - progress * 1.15);

  const starScale =
    snapElapsed < 5
      ? interpolate(snapElapsed, [0, 4], [0.15, 0.88], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.back(2)),
        })
      : interpolate(snapElapsed, [4, 16], [0.88, 0.04], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const starOpacity = Math.max(0, 1 - Math.max(0, snapElapsed - 3) / 13);
  const spin = snapElapsed * 0.14;

  return (
    <group position={[0, -0.05, 0.22]}>
      {/* Bright Core Flash Sphere */}
      <mesh scale={[starScale * 0.32, starScale * 0.32, starScale * 0.32]}>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={starOpacity} depthTest={false} />
      </mesh>

      {/* Crisp 4-Point Anime Golden-White Glint Cross */}
      <group rotation={[0, 0, spin]} scale={[starScale, starScale, 1]}>
        <mesh>
          <boxGeometry args={[1.35, 0.14, 0.04]} />
          <meshBasicMaterial color="#fef08a" transparent opacity={starOpacity} depthTest={false} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.14, 1.35, 0.04]} />
          <meshBasicMaterial color="#fef08a" transparent opacity={starOpacity} depthTest={false} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.85, 0.08, 0.04]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={starOpacity * 0.9} depthTest={false} />
        </mesh>
        <mesh rotation={[0, 0, -Math.PI / 4]}>
          <boxGeometry args={[0.85, 0.08, 0.04]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={starOpacity * 0.9} depthTest={false} />
        </mesh>
      </group>

      {/* Expanding Crisp Golden Sound Ring */}
      <mesh scale={[ringScale, ringScale, 1]}>
        <ringGeometry args={[0.42, 0.56, 32]} />
        <meshBasicMaterial
          color="#fde047"
          transparent
          opacity={ringOpacity}
          side={THREE.DoubleSide}
          depthTest={false}
        />
      </mesh>
    </group>
  );
};

/**
 * Exact Reference-Matched Studio Intro Choreography:
 * - "Watch Netflix" / "Watch YouTube" / "Scroll on TikTok" / "Watch Disney":
 *     Starts standing straight up -> FALLS STRAIGHT BACKWARD like a rigid plank onto the floor
 *     with floor-impact micro-bounce & arms splaying outward, soles pointing at camera!
 * - "Watch in this town" (211..318f):
 *     Starts flat on back -> Undertaker reverse-plank STAND-UP straight to feet ->
 *     raises right hand cleanly -> SNAPS FINGERS at f=296 with 3D starburst glint + snap SFX!
 */
const StudioIntroScene3D: React.FC<{activeBeat: WatchIntroBeat}> = ({activeBeat}) => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const tl = WATCH_EDIT_TIMELINE;

  const isStandAndSnap = activeBeat.phase === 'standAndSnap';
  const local = frame - activeBeat.start;

  // Compute fallProgress: 0 = standing upright, 1 = lying flat on back on studio floor
  let fallProgress = 0;
  let floorThudShake = 0;
  let pose: PoseName = 'studioStandCool';
  let blendFromPose: PoseName | null = null;
  let blendAlpha = 1;
  let mood: ModernFaceMood = 'deadpan';

  if (!isStandAndSnap) {
    // 0..4: standing upright -> 4..26: gravity-accelerated backward plank fall -> 26..33: subtle bounce -> flat!
    if (local < 4) {
      fallProgress = 0;
      pose = 'studioStandCool';
    } else if (local < 26) {
      const tFall = (local - 4) / 22;
      fallProgress = Easing.in(Easing.quad)(tFall);
      pose = 'studioFallArmsOut';
      blendFromPose = 'studioStandCool';
      blendAlpha = Math.min(1, tFall * 1.45);
    } else if (local < 34) {
      // Crisp realistic floor-hit rebound!
      const b = (local - 26) / 8;
      fallProgress = 1.0 - Math.sin(b * Math.PI) * 0.065;
      floorThudShake = (1 - b) * 0.14;
      pose = 'studioLyingFlat';
      blendFromPose = 'studioFallArmsOut';
      blendAlpha = b;
    } else {
      fallProgress = 1.0;
      pose = 'studioLyingFlat';
    }
    mood = 'deadpan';
  } else {
    // "Watch in this town" (211..318f):
    // 211..216: flat on back (matches reference tile 19!)
    // 216..248: smooth Undertaker reverse-plank rise straight up to standing!
    // 248..296: raise right hand ready to snap!
    // 296..318: EXPLOSIVE FINGER SNAP + golden starburst glint!
    if (frame < tl.standUpStartFrame + 5) {
      fallProgress = 1.0;
      pose = 'studioLyingFlat';
      mood = 'chill';
    } else if (frame < tl.snapReadyFrame) {
      const tRise = (frame - (tl.standUpStartFrame + 5)) / (tl.snapReadyFrame - (tl.standUpStartFrame + 5));
      fallProgress = 1.0 - Easing.inOut(Easing.cubic)(Math.max(0, Math.min(1, tRise)));
      pose = 'studioStandUpExplosive';
      blendFromPose = 'studioLyingFlat';
      blendAlpha = Math.min(1, tRise * 1.2);
      mood = 'chill';
    } else if (frame < tl.fingerSnapFrame) {
      fallProgress = 0;
      pose = 'studioFingerSnapReady';
      blendFromPose = 'studioStandUpExplosive';
      blendAlpha = interpolate(frame, [tl.snapReadyFrame, tl.snapReadyFrame + 16], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
      mood = 'sigmaMewing';
    } else {
      fallProgress = 0;
      pose = 'studioFingerSnapFlick';
      blendFromPose = 'studioFingerSnapReady';
      blendAlpha = interpolate(frame, [tl.fingerSnapFrame, tl.fingerSnapFrame + 5], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.back(1.8)),
      });
      mood = 'sigmaMewing';
    }
  }

  // Exact grounded pivot math:
  // Standing (fallProgress=0): [0, 0, 0], rotX=0 -> sneakers flat on y=0
  // Flat on back (fallProgress=1): [0, 0.48, 1.45], rotX=-PI/2 -> back rests cleanly on y=0, soles facing camera!
  const bodyRotX = -fallProgress * (Math.PI / 2);
  const bodyPosY = fallProgress * 0.48;
  const bodyPosZ = fallProgress * 1.45;

  const snapElapsed = isStandAndSnap ? frame - tl.fingerSnapFrame : -1;

  // Golden studio rim-light tension builds as he raises his hand & peaks on the finger snap!
  const dropTension = isStandAndSnap
    ? interpolate(frame, [tl.snapReadyFrame, tl.fingerSnapFrame + 4], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.quad),
      })
    : 0;

  const shadowRadius = interpolate(fallProgress, [0, 1], [1.28, 2.05]);
  const shadowZ = interpolate(fallProgress, [0, 1], [0, -0.35]);

  // Reference-faithful straight-on studio camera during fall-backs (with subtle floor-hit thud)
  // + cinematic heroic push-in framing BOTH sunglasses and snapping right hand on "Watch in this town"!
  let camX = 0;
  let camY = 2.65;
  let camZ = 11.4;
  let lookAtY = 2.2;
  let fov = 40;

  if (!isStandAndSnap) {
    const thudY = floorThudShake > 0 ? Math.sin(local * 3.8) * floorThudShake : 0;
    camX = 0;
    camY = 2.65 + thudY;
    camZ = 11.4;
    lookAtY = 2.15;
    fov = 40;
  } else {
    const snapPunchZ =
      snapElapsed >= 0 && snapElapsed < 10
        ? Math.sin((snapElapsed / 10) * Math.PI) * -0.45
        : 0;
    camX = interpolate(frame, [tl.standUpStartFrame, tl.snapReadyFrame, tl.fingerSnapFrame], [0, 0.22, 0.12], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    camY = interpolate(frame, [tl.standUpStartFrame, tl.snapReadyFrame, tl.dropBlackStartFrame], [2.65, 2.95, 3.35], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    camZ =
      interpolate(
        frame,
        [tl.standUpStartFrame, tl.snapReadyFrame, tl.fingerSnapFrame, tl.dropBlackStartFrame],
        [11.4, 10.2, 7.6, 6.9],
        {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)},
      ) + snapPunchZ;
    lookAtY = interpolate(frame, [tl.standUpStartFrame, tl.snapReadyFrame, tl.dropBlackStartFrame], [2.15, 2.95, 3.45], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    fov = interpolate(frame, [tl.standUpStartFrame, tl.snapReadyFrame, tl.dropBlackStartFrame], [40, 39, 36], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  useLayoutEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = fov;
    persp.near = 0.03;
    persp.far = 2500;
    persp.position.set(camX, camY, camZ);
    persp.lookAt(0, lookAtY, 0);
    persp.updateProjectionMatrix();
  }, [camera, camX, camY, camZ, lookAtY, fov]);

  return (
    <>
      <MinimalStudioStage3D
        dropTension={dropTension}
        shadowRadius={shadowRadius}
        shadowZ={shadowZ}
      />

      {/* Official Channel Mascot — Exact Fall-Back on others, Rise + Bone-Locked Finger Snap on "Watch in this town"! */}
      <group position={[0, bodyPosY, bodyPosZ]} rotation={[bodyRotX, 0, 0]}>
        <ModernRobloxCharacter
          {...CHANNEL_MASCOT_PROPS}
          position={[0, 0, 0]}
          pose={pose}
          blendFromPose={blendFromPose}
          blendAlpha={blendAlpha}
          mood={mood}
          smoothPhysics
          autoBlink={isStandAndSnap}
          boneProps={
            snapElapsed >= 0
              ? {rightHand: <FingerSnapBurst3D snapElapsed={snapElapsed} />}
              : undefined
          }
        />
      </group>
    </>
  );
};

/** Single Beat-Synced Montage Clip cut directly from our own rendered MP4s with crisp black blink-cut */
const WatchMontageClipLayer: React.FC<{cut: WatchMontageCut; index: number}> = ({cut, index}) => {
  const local = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = cut.end - cut.start;
  if (local < 0 || local >= dur) return null;

  // Crisp 2-frame pure black screen cut at the start of every montage clip after c01!
  if (index > 0 && local < 2) {
    return <AbsoluteFill style={{backgroundColor: '#000000'}} />;
  }

  const visLocal = index > 0 ? local - 2 : local;
  const visDur = Math.max(8, index > 0 ? dur - 2 : dur);

  // Pro beat-hit zoom punch: snaps 1.13 -> 1.04 over 7 frames, then subtle kinetic push to 1.075
  const zoomPunch = interpolate(visLocal, [0, 7, visDur], [1.13, 1.04, 1.075], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Alternating micro kinetic camera roll (±1.4 deg decaying cleanly to 0 deg over 6 frames)
  const dir = index % 2 === 0 ? 1 : -1;
  const tiltDeg = interpolate(visLocal, [0, 6], [dir * (cut.isMajorDrop ? 1.65 : 1.15), 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  // Crisp beat-impact micro shake (first 5 frames)
  const shakeAmt = visLocal < 5 ? (1 - visLocal / 5) * (cut.isMajorDrop ? 14 : 7) : 0;
  const shakeX = Math.sin(visLocal * 2.9 + cut.start) * shakeAmt;
  const shakeY = Math.cos(visLocal * 3.4 + cut.start) * shakeAmt;

  // Brief crisp impact flash right after black cut opens
  const flashOpacity = interpolate(visLocal, [0, cut.isMajorDrop ? 5 : 3], [cut.isMajorDrop ? 0.52 : 0.28, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Snappy spring pop for beat-synced word callout
  const wordSpring = spring({
    frame: visLocal,
    fps,
    config: {damping: 12, stiffness: 360, mass: 0.55},
  });
  const wordScale = 0.78 + wordSpring * 0.26;
  const labelUpper = cut.label.toLocaleUpperCase('en-US');
  const highlightUpper = cut.highlightWord ? cut.highlightWord.toLocaleUpperCase('en-US') : null;

  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#000000'}}>
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${zoomPunch}) rotate(${tiltDeg}deg)`,
          transformOrigin: 'center center',
        }}
      >
        <OffthreadVideo
          src={staticFile(cut.clip)}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </div>

      {/* Subtle Cinema Vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle, rgba(0,0,0,0) 56%, rgba(0,0,0,0.44) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Beat-Cut Flash */}
      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: cut.flashColor,
            opacity: flashOpacity,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Beat-Synced Viral Word Callout (per-clip safe zone: zero overlap with source scoreboards/captions!) */}
      <div
        style={{
          position: 'absolute',
          top: cut.textTop ?? '78%',
          left: 40,
          right: 40,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 18,
          flexWrap: 'wrap',
          pointerEvents: 'none',
          zIndex: 55,
          transform: `scale(${wordScale})`,
        }}
      >
        <span
          style={{
            fontFamily: '"Arial Black", "Montserrat", "Impact", sans-serif',
            fontSize: highlightUpper ? 84 : 92,
            fontWeight: 900,
            color: '#ffffff',
            letterSpacing: 2,
            WebkitTextStroke: '5px #000000',
            textShadow: '0 8px 0 #000000, 0 0 28px rgba(0,0,0,0.85)',
            textAlign: 'center',
            lineHeight: 1.05,
          }}
        >
          {labelUpper}
        </span>
        {highlightUpper && (
          <span
            style={{
              fontFamily: '"Arial Black", "Montserrat", "Impact", sans-serif',
              fontSize: 92,
              fontWeight: 900,
              color: '#ffe600',
              letterSpacing: 2,
              WebkitTextStroke: '5px #000000',
              textShadow: '0 8px 0 #000000, 0 0 34px rgba(255, 230, 0, 0.78)',
              textAlign: 'center',
              lineHeight: 1.05,
            }}
          >
            {highlightUpper}
          </span>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const InThisTownWatchEdit: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tl = WATCH_EDIT_TIMELINE;

  // Gaps between introBeats (44..48, 96..100, 152..156, 206..211, 318..322) render PURE BLACK (#000000)!
  const activeIntroBeat =
    frame < tl.dropFrame
      ? tl.introBeats.find((b) => frame >= b.start && frame < b.end)
      : undefined;
  const inMontage = frame >= tl.dropFrame && frame < tl.blackLoopStartFrame;

  const introBeatLocal = activeIntroBeat ? frame - activeIntroBeat.start : 0;
  const introPop = spring({
    frame: introBeatLocal,
    fps,
    config: {damping: 14, stiffness: 320, mass: 0.6},
  });
  const isGoldSnap = Boolean(activeIntroBeat?.isPunchline && frame >= tl.fingerSnapFrame);
  const introTextScale = isGoldSnap
    ? interpolate(frame, [tl.fingerSnapFrame, tl.fingerSnapFrame + 8, tl.dropBlackStartFrame], [1.18, 1.06, 1.12], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0.88 + introPop * 0.12;

  // Subtle golden flash right on the exact finger snap (f=296..302)
  const snapFlash =
    frame >= tl.fingerSnapFrame && frame <= tl.fingerSnapFrame + 6
      ? interpolate(frame, [tl.fingerSnapFrame, tl.fingerSnapFrame + 6], [0.45, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // Crisp drop flash right when Clip 01 slams open at f=322 (keeping 318..322 PURE BLACK!)
  const dropFlash =
    frame >= tl.dropFrame && frame <= tl.dropFrame + 5
      ? interpolate(frame, [tl.dropFrame, tl.dropFrame + 5], [0.78, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      {/* Exact Extracted Instagram Reel Soundtrack (11.49s, -14 LUFS) */}
      <Audio src={staticFile(tl.audioFile)} volume={1.0} />

      {/* Crisp Studio Finger Snap SFX timed to the exact snap in the pre-drop silence (f=296)! */}
      <Sequence from={tl.fingerSnapFrame} durationInFrames={20}>
        <Audio src={staticFile(tl.snapSfxFile)} volume={0.95} />
      </Sequence>

      {/* PART 1 (0..318f): STUDIO INTRO WITH PURE BLACK CUTS BETWEEN EVERY BEAT */}
      {activeIntroBeat && (
        <AbsoluteFill style={{backgroundColor: '#c5cedb'}}>
          <ThreeCanvas
            width={1080}
            height={1920}
            shadows
            dpr={1}
            camera={{fov: 40, near: 0.03, far: 2500, position: [0, 2.65, 11.4]}}
          >
            <StudioIntroScene3D activeBeat={activeIntroBeat} />
          </ThreeCanvas>

          {/* Crisp Viral Reel-Style Centered Quoted Text */}
          <div
            style={{
              position: 'absolute',
              top: activeIntroBeat.isPunchline ? '74%' : '13%',
              left: 48,
              right: 48,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              pointerEvents: 'none',
              zIndex: 40,
              transform: `scale(${introTextScale})`,
            }}
          >
            <div
              style={{
                fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
                fontSize: activeIntroBeat.isPunchline ? 78 : 74,
                fontWeight: 900,
                color: isGoldSnap ? '#ffe600' : '#ffffff',
                textAlign: 'center',
                lineHeight: 1.12,
                letterSpacing: 0.5,
                WebkitTextStroke: '4.5px #000000',
                textShadow: isGoldSnap
                  ? '0 6px 0 #000000, 0 0 36px rgba(255, 230, 0, 0.85)'
                  : '0 6px 0 #000000, 0 10px 22px rgba(0, 0, 0, 0.45)',
              }}
            >
              {activeIntroBeat.text}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* PART 2 (322..684f): BEAT-SYNCED MONTAGE CUT DIRECTLY FROM OUR OWN VIDEOS (WITH BLACK CUTS!) */}
      {inMontage &&
        tl.montageCuts.map((cut, index) => (
          <Sequence
            key={cut.id}
            from={cut.start}
            durationInFrames={cut.end - cut.start}
          >
            <WatchMontageClipLayer cut={cut} index={index} />
          </Sequence>
        ))}

      {/* Speed Lines Burst on Massive Drop (322f) & Final Slam (655f) */}
      {((frame >= tl.dropFrame && frame < tl.dropFrame + 16) ||
        (frame >= 655 && frame < 670)) && (
        <MangaSpeedLines mode="radial" color="#fef08a" opacity={0.42} />
      )}

      {/* Golden Finger-Snap Flash */}
      {snapFlash > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#fef08a',
            opacity: snapFlash,
            pointerEvents: 'none',
            zIndex: 65,
          }}
        />
      )}

      {/* Drop Transition Flash */}
      {dropFlash > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#ffffff',
            opacity: dropFlash,
            pointerEvents: 'none',
            zIndex: 70,
          }}
        />
      )}

      {/* RGB Chromatic Impact on Finger Snap & Major Musical Drops */}
      <ChromaticImpactOverlay
        impactFrames={[tl.fingerSnapFrame, ...tl.majorImpactFrames]}
        durationFrames={7}
      />

      {/* PART 3 (684..690f): Pure Black Seamless Infinite Loop Frame */}
    </AbsoluteFill>
  );
};
