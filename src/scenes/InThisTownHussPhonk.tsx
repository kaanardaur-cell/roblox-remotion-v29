import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {
  HUSS_PHONK_DURATION,
  HUSS_PHONK_LINES,
  HUSS_PHONK_TIMELINE,
} from '../timeline';
import beatRmsJson from '../../public/audio/huss_phonk/beat_rms.json';
import voRmsJson from '../../public/audio/huss_phonk/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {
  ModernRobloxCharacter,
  type ModernRobloxCharacterProps,
} from '../components/ModernRobloxCharacter';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {
  HydraulicPhonkCar3D,
  MascotQuietCafe3D,
  PhonkNeonTown3D,
  PhonkSpeakerTower3D,
  ShockwaveRing3D,
} from '../locations/PhonkNeonTown3D';
import {CinemaLookOverlayV13} from '../locations/ArtisticWorldAssetsV13';
import {TurkishTeaGlassMeta3D} from '../props/CreatorMetaProps3D';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {LightningBolt3D} from '../vfx/WorldVFX3D';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {ViralCaptions} from '../vfx/ViralCaptionEngine';
import {SFX_FILES} from '../audio/SFXRegistry';

export const IN_THIS_TOWN_HUSS_PHONK_DURATION = HUSS_PHONK_DURATION;

const BEAT_RMS = beatRmsJson as number[];
const VO_RMS = voRmsJson as Record<string, number[]>;
const T = HUSS_PHONK_TIMELINE;
const S = HUSS_PHONK_TIMELINE.scenes;

const DAVE_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'casualTee',
  headwear: 'shortQuiff',
  primaryColor: '#2563eb',
  secondaryColor: '#1e293b',
  accentColor: '#facc15',
  skinColor: '#F2CCA8',
};

const TOBY_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'messyNoGlasses',
  primaryColor: '#10b981',
  secondaryColor: '#1f2937',
  accentColor: '#fef08a',
  skinColor: '#E8BC96',
};

const GRANDMA_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'grandmaBun',
  primaryColor: '#ec4899',
  secondaryColor: '#4c1d95',
  accentColor: '#fde047',
  skinColor: '#E8BC96',
  wearingShades: true,
};

const CHAD_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'streetHoodie',
  headwear: 'backwardsCap',
  primaryColor: '#ef4444',
  secondaryColor: '#111827',
  accentColor: '#fde047',
  skinColor: '#F2CCA8',
};

function getMusicBeatRms(frame: number): number {
  if (frame < T.musicStartFrame) {
    // Subtle synthetic bass throb during first 2.5s scroll-stopper hook before silence!
    if (frame < 168) {
      return 0.25 + Math.pow(Math.abs(Math.sin((frame / 60) * Math.PI * 2.6)), 3) * 0.55;
    }
    return 0;
  }
  if (frame < T.musicEndFrame) {
    const idx = Math.min(BEAT_RMS.length - 1, Math.max(0, frame - T.musicStartFrame));
    return BEAT_RMS[idx] ?? 0;
  }
  if (frame >= T.climaxDropFrame && frame < T.blackLoopStartFrame) {
    // Climax slice starts at 2.25s = frame 135 of huss_phonk_track.wav!
    const idx = Math.min(
      BEAT_RMS.length - 1,
      Math.max(0, 135 + (frame - T.climaxDropFrame)),
    );
    return BEAT_RMS[idx] ?? 0.5;
  }
  return 0;
}

function getMouthOpen(frame: number): number {
  for (const line of HUSS_PHONK_LINES) {
    if (frame >= line.startFrame && frame <= line.endFrame) {
      const arr = VO_RMS[line.id];
      if (!arr || arr.length === 0) return 0.35;
      const idx = Math.min(arr.length - 1, Math.max(0, frame - line.startFrame));
      return arr[idx] ?? 0;
    }
  }
  return 0;
}

/** Bone-Locked Finger Snap Starburst for the Tea-Spill Finale Twist */
const SnapBurst3D: React.FC<{elapsed: number}> = ({elapsed}) => {
  if (elapsed < 0 || elapsed > 16) return null;
  const p = Math.min(1, elapsed / 14);
  const scale = elapsed < 4 ? 0.2 + (elapsed / 4) * 0.7 : 0.9 - p * 0.8;
  const op = Math.max(0, 1 - p);
  return (
    <group position={[0, -0.05, 0.22]} rotation={[0, 0, elapsed * 0.16]}>
      <mesh scale={[scale, scale, 1]}>
        <boxGeometry args={[1.2, 0.14, 0.04]} />
        <meshBasicMaterial color="#fef08a" transparent opacity={op} depthTest={false} />
      </mesh>
      <mesh scale={[scale, scale, 1]}>
        <boxGeometry args={[0.14, 1.2, 0.04]} />
        <meshBasicMaterial color="#fef08a" transparent opacity={op} depthTest={false} />
      </mesh>
    </group>
  );
};

/** Beat-Synced Velocity Camera Rig (with beat zoom punch, alternating micro roll & café bass jitter!) */
const PhonkCameraRig: React.FC<{beatRms: number}> = ({beatRms}) => {
  const frame = useCurrentFrame();
  const {camera} = useThree();

  // Compute active beat-cut punch (0..6 frames after any cut in beatCutFrames)
  let cutPunchZ = 0;
  let cutRoll = 0;
  for (let i = 0; i < T.beatCutFrames.length; i++) {
    const cf = T.beatCutFrames[i];
    if (frame >= cf && frame < cf + 7) {
      const t = (frame - cf) / 7;
      const decay = Math.pow(1 - t, 2);
      cutPunchZ = -1.1 * decay;
      cutRoll = (i % 2 === 0 ? 1 : -1) * 0.038 * decay;
      break;
    }
  }

  let pos: [number, number, number] = [0, 3.2, 11];
  let look: [number, number, number] = [0, 2.3, 0];
  let fov = 42;
  let roll = cutRoll;

  if (frame < S.s1HookWide.end) {
    // 0..72f: Scroll-stopper whip-in over Neon Phonk Night Town!
    const p = frame / S.s1HookWide.end;
    pos = [
      interpolate(p, [0, 1], [-4.5, 2.2]),
      interpolate(p, [0, 1], [6.2, 2.8]),
      interpolate(p, [0, 1], [15.5, 9.6]),
    ];
    look = [0, 2.4, -2.5];
    fov = 46;
  } else if (frame < S.s2HookSpeakers.end) {
    // 72..140f: Aggressive Low-Angle Dutch-Tilt onto Dave & Chad blasting speakers!
    const p = (frame - S.s2HookSpeakers.start) / (S.s2HookSpeakers.end - S.s2HookSpeakers.start);
    pos = [interpolate(p, [0, 1], [-2.2, 1.8]), 2.1, interpolate(p, [0, 1], [9.4, 7.6])];
    look = [0, 2.5, -1];
    fov = 43;
    roll += -0.07;
  } else if (frame < S.s3HookExceptMe.end) {
    // 140..228f: "...except me." hard silence + crash zoom onto Mascot!
    const zProg =
      frame >= T.exceptMeZoomFrame
        ? Easing.out(Easing.cubic)(Math.min(1, (frame - T.exceptMeZoomFrame) / 14))
        : 0;
    pos = [0, interpolate(zProg, [0, 1], [2.6, 3.15]), interpolate(zProg, [0, 1], [9.8, 5.1])];
    look = [0, interpolate(zProg, [0, 1], [2.4, 3.1]), 0];
    fov = interpolate(zProg, [0, 1], [40, 33]);
  } else if (frame < S.s4BlitzHuss.end) {
    // 228..316f: 3+ rapid HUSS! blitz hits with alternating sharp angles!
    const hitIdx = T.blitzHits.findIndex((h) => frame >= h.start && frame < h.end);
    const angles: [number, number, number, number][] = [
      [-1.8, 2.2, 6.2, -0.06],
      [1.8, 2.4, 6.0, 0.06],
      [-1.4, 2.1, 5.8, -0.05],
      [1.5, 2.2, 6.1, 0.05],
      [0, 3.2, 10.2, 0],
    ];
    const a = angles[Math.max(0, hitIdx)] ?? angles[0];
    pos = [a[0], a[1], a[2] + cutPunchZ];
    look = [0, 2.35, 0];
    fov = 39;
    roll += a[3];
  } else if (frame < S.s5DaveDriftEdit.end) {
    // 316..498f: Dave Hydraulic Neon Drift Edit (cleanly frames both Dave & bouncing car!)
    const p = (frame - S.s5DaveDriftEdit.start) / (S.s5DaveDriftEdit.end - S.s5DaveDriftEdit.start);
    const ang = -0.35 + p * 0.85;
    pos = [Math.sin(ang) * 10.8, 2.5 + Math.sin(p * Math.PI) * 0.55, Math.cos(ang) * 10.8 + cutPunchZ];
    look = [0.0, 2.15, -0.6];
    fov = 44;
  } else if (frame < S.s6TobySubwooferEdit.end) {
    // 498..678f: Toby Subwoofer Rooftop Chaos
    const p = (frame - S.s6TobySubwooferEdit.start) / (S.s6TobySubwooferEdit.end - S.s6TobySubwooferEdit.start);
    pos = [interpolate(p, [0, 1], [3.6, -3.4]), 2.6, interpolate(p, [0, 1], [8.8, 7.6]) + cutPunchZ];
    look = [0, 2.8, -0.4];
    fov = 42;
  } else if (frame < S.s7GrandmaPhonkEdit.end) {
    // 678..856f: Grandma Rose Unhinged Phonk Boss Edit
    const p = (frame - S.s7GrandmaPhonkEdit.start) / (S.s7GrandmaPhonkEdit.end - S.s7GrandmaPhonkEdit.start);
    const ang = 0.45 - p * 0.95;
    pos = [Math.sin(ang) * 7.6, 2.2, Math.cos(ang) * 7.6 + cutPunchZ];
    look = [0, 2.3, 0];
    fov = 40;
  } else if (frame < S.s8WholeTownMob.end) {
    // 856..1000f: Whole Town Synchronized Phonk Mob
    const p = (frame - S.s8WholeTownMob.start) / (S.s8WholeTownMob.end - S.s8WholeTownMob.start);
    pos = [Math.sin(p * Math.PI) * 3.5, 4.6, interpolate(p, [0, 1], [11.5, 13.8]) + cutPunchZ];
    look = [0, 2.4, -2.5];
    fov = 46;
  } else if (frame < S.s9MascotQuietCafe.end) {
    // 1000..1148f: Mascot Quiet Café Vibration Contrast (camera shudders with outside bass!)
    const p = (frame - S.s9MascotQuietCafe.start) / (S.s9MascotQuietCafe.end - S.s9MascotQuietCafe.start);
    const jitterX = Math.sin(frame * 2.9) * 0.14 * beatRms;
    const jitterY = Math.cos(frame * 3.5) * 0.14 * beatRms;
    pos = [interpolate(p, [0, 1], [-1.2, 0.8]) + jitterX, 2.6 + jitterY, 7.2];
    look = [0.3, 2.35, 0];
    fov = 39;
  } else if (frame < S.s10TeaSpillSnap.end) {
    // 1148..1352f: Silence -> Tea Spilled -> Stand Up & FINGER SNAP!
    const p = (frame - S.s10TeaSpillSnap.start) / (S.s10TeaSpillSnap.end - S.s10TeaSpillSnap.start);
    const snapPunch =
      frame >= T.fingerSnapFrame && frame < T.fingerSnapFrame + 10
        ? Math.sin(((frame - T.fingerSnapFrame) / 10) * Math.PI) * -0.55
        : 0;
    pos = [interpolate(p, [0, 1], [0.6, 0.1]), 2.75, interpolate(p, [0, 1], [7.2, 5.8]) + snapPunch];
    look = [0, 2.65, 0];
    fov = 38;
  } else {
    // 1356..1680f: Mascot's GOLDEN ISS! PHONK Counter-Edit Climax!
    const cf = frame - S.s11GoldenIssClimax.start;
    if (cf < 64) {
      // Hero Low-Angle Walk
      pos = [-1.6, 1.9, 6.8 + cutPunchZ];
      look = [0, 2.4, 0];
      fov = 39;
    } else if (cf < 129) {
      // Lightning Strike Epic Pullback
      pos = [2.4, 2.8, 8.6 + cutPunchZ];
      look = [0, 2.7, -1];
      fov = 43;
      roll += -0.05;
    } else if (cf < 199) {
      // Shocked Town Blown Back!
      pos = [0, 3.3, 10.6 + cutPunchZ];
      look = [0, 2.3, -1];
      fov = 45;
    } else {
      // Close-Up Wink & "Stay quiet next time."
      const wp = Math.min(1, (cf - 199) / 120);
      pos = [0, 2.95, interpolate(wp, [0, 1], [5.8, 4.9]) + cutPunchZ];
      look = [0, 3.05, 0];
      fov = 35;
    }
  }

  useLayoutEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = fov;
    persp.near = 0.03;
    persp.far = 2500;
    persp.position.set(pos[0], pos[1], pos[2]);
    persp.lookAt(look[0], look[1], look[2]);
    if (roll !== 0) persp.rotation.z += roll;
    persp.updateProjectionMatrix();
  }, [camera, pos[0], pos[1], pos[2], look[0], look[1], look[2], fov, roll]);

  return null;
};

/** Full V13 3D World for HUSS Phonk */
const HussPhonkWorld3D: React.FC = () => {
  const frame = useCurrentFrame();
  const beatRms = getMusicBeatRms(frame);
  const mouthOpen = getMouthOpen(frame);

  const inCafe = frame >= S.s9MascotQuietCafe.start && frame < S.s11GoldenIssClimax.start;
  const goldMode = frame >= S.s11GoldenIssClimax.start;

  return (
    <>
      <PhonkCameraRig beatRms={beatRms} />

      {inCafe ? (
        <>
          <MascotQuietCafe3D beatRms={beatRms} />
          <GroundedShadow position={[0, 0, 0]} radius={1.25} opacity={0.44} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, 0, 0]}
            pose={
              frame >= T.fingerSnapFrame
                ? 'studioFingerSnapFlick'
                : frame >= T.fingerSnapFrame - 34
                  ? 'studioFingerSnapReady'
                  : 'penthouseSipBossV12'
            }
            mood={frame >= T.recordScratchFrame ? 'sigmaMewing' : 'deadpan'}
            mouthOpen={mouthOpen}
            smoothPhysics
            autoBlink
            boneProps={{
              rightHand:
                frame >= T.fingerSnapFrame ? (
                  <SnapBurst3D elapsed={frame - T.fingerSnapFrame} />
                ) : frame < T.recordScratchFrame ? (
                  <TurkishTeaGlassMeta3D scale={1.1} />
                ) : undefined,
            }}
            rightHandGrip={frame < T.recordScratchFrame ? 'uprightCup' : 'none'}
          />
        </>
      ) : (
        <>
          <PhonkNeonTown3D beatRms={beatRms} goldMode={goldMode} />

          {/* Hook 0..228f: Live Neon Bass Town + "...except me." Mascot */}
          {frame < S.s4BlitzHuss.start && (
            <>
              <PhonkSpeakerTower3D position={[-4.8, 0, -2.5]} rotation={[0, 0.35, 0]} beatRms={beatRms} accentColor="#e879f9" />
              <PhonkSpeakerTower3D position={[4.8, 0, -2.5]} rotation={[0, -0.35, 0]} beatRms={beatRms} accentColor="#38bdf8" />
              <HydraulicPhonkCar3D position={[-2.6, 0, -6.5]} rotation={[0, 0.2, 0]} beatRms={beatRms} />
              {frame < S.s3HookExceptMe.start ? (
                <>
                  <GroundedShadow position={[0, 0, 0]} radius={1.2} />
                  <ModernRobloxCharacter {...DAVE_PROPS} position={[-1.8, 0, 0]} pose="phonkHeadbangV12" mood="laugh" phaseOffset={0.1} smoothPhysics />
                  <GroundedShadow position={[1.8, 0, 0]} radius={1.2} />
                  <ModernRobloxCharacter {...CHAD_PROPS} position={[1.8, 0, 0]} pose="phonkHeadbangV12" mood="happy" phaseOffset={0.5} smoothPhysics />
                  <ShockwaveRing3D position={[0, 0.08, 0]} beatRms={beatRms} color="#e879f9" />
                </>
              ) : (
                <>
                  <GroundedShadow position={[0, 0, 0]} radius={1.25} />
                  <ModernRobloxCharacter
                    {...CHANNEL_MASCOT_PROPS}
                    position={[0, 0, 0]}
                    pose="smugFold"
                    mood="deadpan"
                    mouthOpen={mouthOpen}
                    smoothPhysics
                    autoBlink
                  />
                </>
              )}
            </>
          )}

          {/* Blitz Hits (228..316f): Dave -> Toby -> Grandma -> Chad -> All */}
          {frame >= S.s4BlitzHuss.start && frame < S.s5DaveDriftEdit.start && (
            <>
              <PhonkSpeakerTower3D position={[-4.2, 0, -2.2]} rotation={[0, 0.4, 0]} beatRms={beatRms} accentColor="#38bdf8" />
              <PhonkSpeakerTower3D position={[4.2, 0, -2.2]} rotation={[0, -0.4, 0]} beatRms={beatRms} accentColor="#e879f9" />
              <ShockwaveRing3D position={[0, 0.08, 0]} beatRms={beatRms} color="#38bdf8" />
              <GroundedShadow position={[0, 0, 0]} radius={1.25} />
              {frame < 246 && <ModernRobloxCharacter {...DAVE_PROPS} position={[0, 0, 0]} pose="phonkSigmaStanceV12" mood="sigmaMewing" smoothPhysics />}
              {frame >= 246 && frame < 258 && <ModernRobloxCharacter {...TOBY_PROPS} position={[0, 0, 0]} pose="phonkHeadbangV12" mood="laugh" smoothPhysics />}
              {frame >= 258 && frame < 292 && <ModernRobloxCharacter {...GRANDMA_PROPS} position={[0, 0, 0]} pose="phonkSigmaStanceV12" mood="smug" smoothPhysics />}
              {frame >= 292 && frame < 304 && <ModernRobloxCharacter {...CHAD_PROPS} position={[0, 0, 0]} pose="phonkHeadbangV12" mood="happy" smoothPhysics />}
              {frame >= 304 && (
                <>
                  <ModernRobloxCharacter {...DAVE_PROPS} position={[-2.4, 0, 0]} pose="phonkHeadbangV12" mood="laugh" phaseOffset={0.1} smoothPhysics />
                  <ModernRobloxCharacter {...TOBY_PROPS} position={[0, 0, -1]} pose="phonkHeadbangV12" mood="laugh" phaseOffset={0.4} smoothPhysics />
                  <ModernRobloxCharacter {...GRANDMA_PROPS} position={[2.4, 0, 0]} pose="phonkHeadbangV12" mood="smug" phaseOffset={0.7} smoothPhysics />
                </>
              )}
            </>
          )}

          {/* Edit 1 (316..498f): Dave Hydraulic Neon Drift */}
          {frame >= S.s5DaveDriftEdit.start && frame < S.s6TobySubwooferEdit.start && (
            <>
              <HydraulicPhonkCar3D position={[2.1, 0, -1.5]} rotation={[0, -0.5, 0]} beatRms={beatRms} bodyColor="#1d4ed8" neonColor="#38bdf8" />
              <PhonkSpeakerTower3D position={[-4.5, 0, -2.5]} rotation={[0, 0.4, 0]} beatRms={beatRms} accentColor="#38bdf8" />
              <ShockwaveRing3D position={[-1.6, 0.08, 0.6]} beatRms={beatRms} color="#38bdf8" />
              <GroundedShadow position={[-1.6, 0, 0.6]} radius={1.25} />
              <ModernRobloxCharacter {...DAVE_PROPS} position={[-1.6, 0, 0.6]} rotation={[0, 0.3, 0]} pose="phonkHeadbangV12" mood="laugh" smoothPhysics />
            </>
          )}

          {/* Edit 2 (498..678f): Toby Subwoofer Rooftop Chaos */}
          {frame >= S.s6TobySubwooferEdit.start && frame < S.s7GrandmaPhonkEdit.start && (
            <>
              <PhonkSpeakerTower3D position={[-3.4, 0, -1.8]} rotation={[0, 0.3, 0]} scale={1.15} beatRms={beatRms} accentColor="#e879f9" />
              <PhonkSpeakerTower3D position={[3.4, 0, -1.8]} rotation={[0, -0.3, 0]} scale={1.15} beatRms={beatRms} accentColor="#22d3ee" />
              <ShockwaveRing3D position={[0, 0.08, 0.5]} beatRms={beatRms} color="#e879f9" />
              <GroundedShadow position={[0, 0, 0.5]} radius={1.25} />
              <ModernRobloxCharacter {...TOBY_PROPS} position={[0, 0, 0.5]} pose="phonkHeadbangV12" mood="laugh" smoothPhysics />
            </>
          )}

          {/* Edit 3 (678..856f): Grandma Rose Unhinged Phonk Boss */}
          {frame >= S.s7GrandmaPhonkEdit.start && frame < S.s8WholeTownMob.start && (
            <>
              <PhonkSpeakerTower3D position={[-3.8, 0, -2.2]} rotation={[0, 0.35, 0]} beatRms={beatRms} accentColor="#facc15" />
              <PhonkSpeakerTower3D position={[3.8, 0, -2.2]} rotation={[0, -0.35, 0]} beatRms={beatRms} accentColor="#ec4899" />
              <ShockwaveRing3D position={[0, 0.08, 0]} beatRms={beatRms} color="#facc15" />
              <GroundedShadow position={[0, 0, 0]} radius={1.25} />
              <ModernRobloxCharacter {...GRANDMA_PROPS} position={[0, 0, 0]} pose="phonkHeadbangV12" mood="smug" smoothPhysics />
            </>
          )}

          {/* Edit 4 (856..1000f): Whole Town Synchronized Phonk Mob */}
          {frame >= S.s8WholeTownMob.start && frame < S.s9MascotQuietCafe.start && (
            <>
              <PhonkSpeakerTower3D position={[-5.2, 0, -3.5]} rotation={[0, 0.3, 0]} beatRms={beatRms} accentColor="#38bdf8" />
              <PhonkSpeakerTower3D position={[5.2, 0, -3.5]} rotation={[0, -0.3, 0]} beatRms={beatRms} accentColor="#e879f9" />
              <ShockwaveRing3D position={[0, 0.08, 0]} beatRms={beatRms} color="#38bdf8" />
              <ModernRobloxCharacter {...DAVE_PROPS} position={[-2.6, 0, 0.8]} pose="phonkHeadbangV12" mood="laugh" phaseOffset={0} smoothPhysics />
              <ModernRobloxCharacter {...TOBY_PROPS} position={[0, 0, 0.2]} pose="phonkHeadbangV12" mood="laugh" phaseOffset={0} smoothPhysics />
              <ModernRobloxCharacter {...GRANDMA_PROPS} position={[2.6, 0, 0.8]} pose="phonkHeadbangV12" mood="smug" phaseOffset={0} smoothPhysics />
              <ModernRobloxCharacter {...CHAD_PROPS} position={[-1.5, 0, -2.4]} pose="phonkHeadbangV12" mood="happy" phaseOffset={0} smoothPhysics />
            </>
          )}

          {/* Finale Twist (1356..1680f): Mascot's GOLDEN ISS! PHONK Counter-Edit */}
          {goldMode && (
            <>
              <PhonkSpeakerTower3D position={[-4.5, 0, -3.0]} rotation={[0, 0.35, 0]} beatRms={beatRms} accentColor="#facc15" />
              <PhonkSpeakerTower3D position={[4.5, 0, -3.0]} rotation={[0, -0.35, 0]} beatRms={beatRms} accentColor="#fb923c" />
              <ShockwaveRing3D position={[0, 0.08, 0]} beatRms={beatRms} color="#facc15" />
              {frame >= 1420 && frame < 1485 && (
                <LightningBolt3D start={[0, 18, -3.5]} end={[0, 0.5, -2.5]} color="#fde047" />
              )}
              <GroundedShadow position={[0, 0, 0]} radius={1.3} opacity={0.5} />
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                position={[0, 0, 0]}
                pose={frame >= 1420 && frame < 1485 ? 'flexDoubleBicep' : 'phonkSigmaStanceV12'}
                mood="chill"
                winkRightEye={frame >= T.winkFrame}
                mouthOpen={mouthOpen}
                smoothPhysics
                autoBlink
              />
              {frame >= 1485 && frame < 1555 && (
                <>
                  <ModernRobloxCharacter {...DAVE_PROPS} position={[-3.4, 0, -1.2]} rotation={[0, 0.6, 0]} pose="shocked" mood="shocked" smoothPhysics />
                  <ModernRobloxCharacter {...TOBY_PROPS} position={[3.4, 0, -1.2]} rotation={[0, -0.6, 0]} pose="shocked" mood="shocked" smoothPhysics />
                </>
              )}
            </>
          )}
        </>
      )}
    </>
  );
};

export const InThisTownHussPhonk: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Crisp 2-frame pure black blink-cuts right on beat hits (after initial blitz & drop)
  const isBlinkBlack =
    (frame >= T.climaxBlackStartFrame && frame < T.climaxDropFrame) ||
    frame >= T.blackLoopStartFrame ||
    T.beatCutFrames.some((cf) => cf > 232 && frame >= cf && frame < cf + 2);

  // Beat-synced kinetic word callout during music edit
  let kineticWord: string | null = null;
  let kineticColor = '#ffffff';
  const activeBlitz = T.blitzHits.find((h) => frame >= h.start && frame < h.end);
  if (activeBlitz) {
    kineticWord = activeBlitz.word;
    kineticColor = activeBlitz.id === 'h5' ? '#38bdf8' : '#e879f9';
  } else if (frame >= S.s5DaveDriftEdit.start && frame < S.s6TobySubwooferEdit.start) {
    kineticWord = 'DAVE DRIFT';
    kineticColor = '#38bdf8';
  } else if (frame >= S.s6TobySubwooferEdit.start && frame < S.s7GrandmaPhonkEdit.start) {
    kineticWord = 'SUBWOOFER';
    kineticColor = '#e879f9';
  } else if (frame >= S.s7GrandmaPhonkEdit.start && frame < S.s8WholeTownMob.start) {
    kineticWord = 'GRANDMA';
    kineticColor = '#facc15';
  } else if (frame >= S.s8WholeTownMob.start && frame < S.s9MascotQuietCafe.start) {
    kineticWord = 'HUSS PHONK!';
    kineticColor = '#ffffff';
  } else if (frame >= S.s11GoldenIssClimax.start && frame < 1605) {
    kineticWord = 'ISS! PHONK';
    kineticColor = '#ffe600';
  }

  let flashOpacity = 0;
  for (const mf of T.majorImpactFrames) {
    if (frame >= mf && frame <= mf + 5) {
      flashOpacity = Math.max(
        flashOpacity,
        interpolate(frame, [mf, mf + 5], [0.55, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      );
    }
  }

  const wordPop = spring({
    frame: frame % 18,
    fps,
    config: {damping: 12, stiffness: 320, mass: 0.55},
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      {/* Subtle low bass rumble under 0..174f hook before silence */}
      <Sequence from={0} durationInFrames={T.exceptMeZoomFrame}>
        <Audio src={staticFile('audio/yaoming_beat.mp3')} volume={0.18} />
      </Sequence>

      {/* Main Uncut HUSS Phonk Track (228..1148f) */}
      <Sequence from={T.musicStartFrame} durationInFrames={T.musicEndFrame - T.musicStartFrame}>
        <Audio src={staticFile('audio/huss_phonk/huss_phonk_track.wav')} volume={0.95} />
      </Sequence>

      {/* Mascot's Golden ISS! Climax Phonk Counter-Edit (1356..1680f) */}
      <Sequence from={T.climaxDropFrame} durationInFrames={T.blackLoopStartFrame - T.climaxDropFrame}>
        <Audio src={staticFile('audio/huss_phonk/huss_phonk_climax.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={T.climaxDropFrame} durationInFrames={65}>
        <Audio src={staticFile(SFX_FILES.issTripleHype.src)} volume={0.92} />
      </Sequence>

      {/* 3 Crisp TTS Voiceovers */}
      {HUSS_PHONK_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame + 6}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* SFX Hits */}
      <Sequence from={T.exceptMeZoomFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.recordScratchFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.fingerSnapFrame} durationInFrames={20}>
        <Audio src={staticFile('audio/watch_edit/finger_snap.wav')} volume={0.95} />
      </Sequence>
      <Sequence from={T.winkFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.85} />
      </Sequence>

      {/* Main V13 3D Canvas */}
      {!isBlinkBlack && (
        <ThreeCanvas
          width={1080}
          height={1920}
          shadows
          dpr={1}
          camera={{fov: 46, near: 0.03, far: 2500, position: [-4.5, 6.2, 15.5]}}
        >
          <HussPhonkWorld3D />
        </ThreeCanvas>
      )}

      {/* V13 Artistic Post Look-Dev Overlay */}
      {!isBlinkBlack && (
        <CinemaLookOverlayV13
          mood={
            frame >= S.s11GoldenIssClimax.start
              ? 'dreamySunset'
              : frame >= S.s9MascotQuietCafe.start && frame < S.s11GoldenIssClimax.start
                ? 'goldenDay'
                : 'neonPhonkNight'
          }
        />
      )}

      {/* Radial Speed Lines on Main Drop & Golden ISS Climax */}
      {!isBlinkBlack &&
        ((frame >= T.dropFrame && frame < T.dropFrame + 24) ||
          (frame >= T.climaxDropFrame && frame < T.climaxDropFrame + 28)) && (
          <MangaSpeedLines mode="radial" color="#fef08a" opacity={0.44} />
        )}

      {/* Beat-Synced Kinetic Word Overlay */}
      {!isBlinkBlack && kineticWord && (
        <div
          style={{
            position: 'absolute',
            top: '14%',
            left: 40,
            right: 40,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 55,
            transform: `scale(${0.86 + wordPop * 0.18})`,
          }}
        >
          <span
            style={{
              fontFamily: '"Arial Black", "Impact", sans-serif',
              fontSize: 92,
              fontWeight: 900,
              color: kineticColor,
              WebkitTextStroke: '5px #000000',
              textShadow: `0 8px 0 #000000, 0 0 32px ${kineticColor}99`,
              letterSpacing: 2,
              textAlign: 'center',
            }}
          >
            {kineticWord}
          </span>
        </div>
      )}

      {/* Word-by-Word Viral Captions for Spoken Lines */}
      {!isBlinkBlack && (
        <ViralCaptions
          lines={HUSS_PHONK_LINES}
          maxWordsPerChunk={2}
          bottom="24%"
          locale="en-US"
        />
      )}

      {/* Beat Flash & Chromatic Punch */}
      {!isBlinkBlack && flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#ffffff',
            opacity: flashOpacity,
            pointerEvents: 'none',
            zIndex: 70,
          }}
        />
      )}
      <ChromaticImpactOverlay impactFrames={[...T.majorImpactFrames]} durationFrames={7} />
    </AbsoluteFill>
  );
};
