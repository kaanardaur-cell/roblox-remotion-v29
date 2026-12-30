import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {FaceId, HairId, OutfitId} from '../assets/catalog';
import {
  clamp01,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  type PoseName,
  type Vec3Tuple,
} from './poses';
import {
  evalCatmullRom3D,
  evalDampedSpring,
  slerpEuler,
} from './smoothMotion';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {
  ModernRobloxCharacter,
  type ModernHeadwearPreset,
  type ModernOutfitPreset,
} from '../components/ModernRobloxCharacter';
import type {CharacterBoneProps, HandGripType} from '../components/BonePropPortal';
import type {ModernFaceMood} from '../components/ModernVectorFace';
import type {PropId} from '../components/PropRegistry';
import type {FaceEffectId} from '../components/FaceFXOverlay';
import type {ViralPropId} from '../props/ViralProps3D';
import type {CharacterArchetypeId} from '../components/ProceduralCharacterPresets';
import type {SocketAttachmentSpec} from '../components/SocketAttachments';
import type {LiveFaceMood} from '../components/ProceduralLiveFace';

export type KeyframeEase = 'linear' | 'easeOut' | 'easeInOut' | 'back';

export interface ActorKeyframe {
  frame: number;
  position: Vec3Tuple;
  rotation?: Vec3Tuple;
  scale?: number;
  pose: PoseName;
  face?: FaceId | null;
  prop?: PropId | null;
  rightHandProp?: ViralPropId | null;
  leftHandProp?: ViralPropId | null;
  headProp?: ViralPropId | null;
  socketAttachments?: SocketAttachmentSpec[];
  liveFaceMood?: LiveFaceMood;
  eyeLook?: [number, number];
  faceEffect?: FaceEffectId;
  headLookAtYaw?: number;
  headLookAtPitch?: number;
  /** Cleanly hide actor during this keyframe window instead of shrinking off-screen */
  hidden?: boolean;
  ease?: KeyframeEase;
  jumpArcHeight?: number;
  blendFrames?: number;
}

export interface AnimatedActorProps {
  keyframes: ActorKeyframe[];
  outfit: OutfitId;
  hair?: HairId | null;
  skinColor?: string;
  bodyPreset?: 'standard' | 'giant' | 'buff' | 'lanky';
  jersey?: {number: string; primaryColor: string; trimColor: string} | null;
  wearingShades?: boolean;
  mouthOpen?: number;
  floorY?: number;
  phaseOffset?: number;
  showContactShadow?: boolean;
  archetype?: CharacterArchetypeId | null;
  rightHandProp?: ViralPropId | null;
  leftHandProp?: ViralPropId | null;
  headProp?: ViralPropId | null;
  socketAttachments?: SocketAttachmentSpec[];
  toonOutline?: boolean;
  useLiveFace?: boolean;
  speechGestures?: boolean;
  /** Engine V9: Enable SLERP pose blend, follow-through lag, hair bounce & micro-life breathing */
  smoothPhysics?: boolean;
  /** Engine V9: Use smooth C1 Catmull-Rom 3D splines + Quaternion SLERP between keyframe positions/rotations */
  splinePath?: boolean;
  /** Engine V9: Auto anticipation crouch + mid-air stretch + spring landing squash */
  autoAnticipation?: boolean;
  /** Engine V9: Distance-locked zero-foot-slide walk/run gait */
  zeroSlideGait?: boolean;
  /** Engine V10: Opt-in modern soft-beveled Roblox avatar (default 'legacy') */
  characterStyle?: 'legacy' | 'modern';
  modernOutfit?: ModernOutfitPreset;
  modernHeadwear?: ModernHeadwearPreset;
  modernPrimaryColor?: string;
  modernSecondaryColor?: string;
  modernAccentColor?: string;
  modernChestPrint?: string | null;
  modernMood?: ModernFaceMood;
  /** Engine V12: Bone-locked custom React 3D props & grip presets */
  boneProps?: CharacterBoneProps;
  rightHandGrip?: HandGripType;
  leftHandGrip?: HandGripType;
}

function applyEase(t: number, ease: KeyframeEase = 'easeInOut'): number {
  const c = clamp01(t);
  switch (ease) {
    case 'linear':
      return c;
    case 'easeOut':
      return easeOutCubic(c);
    case 'back':
      return easeOutBack(c);
    case 'easeInOut':
    default:
      return easeInOutCubic(c);
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerp3(a: Vec3Tuple, b: Vec3Tuple, t: number): Vec3Tuple {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/**
 * Declarative keyframe-driven character actor:
 * - Automatic pose crossfade via `blendPoses` over `blendFrames` (default 8)
 * - Parabolic jump arcs with takeoff anticipation dip & damped landing `squashStretch`
 * - Grounded `ContactShadow` disk at `y = floorY + 0.01`
 */
export const AnimatedActor: React.FC<AnimatedActorProps> = ({
  keyframes,
  outfit,
  hair = null,
  skinColor = '#F2CCA8',
  bodyPreset = 'standard',
  jersey = null,
  wearingShades = false,
  mouthOpen = 0,
  floorY = 0.05,
  phaseOffset = 0,
  showContactShadow = true,
  archetype = null,
  rightHandProp = null,
  leftHandProp = null,
  headProp = null,
  socketAttachments = [],
  toonOutline = false,
  useLiveFace = false,
  speechGestures = true,
  smoothPhysics = false,
  splinePath = false,
  autoAnticipation = false,
  zeroSlideGait = false,
  characterStyle = 'legacy',
  modernOutfit = 'nicheCoat',
  modernHeadwear = 'glassesMessy',
  modernPrimaryColor,
  modernSecondaryColor,
  modernAccentColor,
  modernChestPrint,
  modernMood,
  boneProps,
  rightHandGrip = 'none',
  leftHandGrip = 'none',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (keyframes.length === 0) return null;

  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);

  let prevIdx = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i].frame <= frame) prevIdx = i;
  }
  const nextIdx = Math.min(sorted.length - 1, prevIdx + 1);
  const kA = sorted[prevIdx];
  const kB = sorted[nextIdx];

  if (kA.hidden) {
    return null;
  }

  const evalPosAtSegment = (idxA: number, idxB: number, raw: number): Vec3Tuple => {
    const a = sorted[idxA];
    const b = sorted[idxB];
    const eased = applyEase(raw, b.ease ?? 'easeInOut');
    if (splinePath && sorted.length >= 3 && idxA !== idxB) {
      const p0 = sorted[Math.max(0, idxA - 1)].position;
      const p1 = a.position;
      const p2 = b.position;
      const p3 = sorted[Math.min(sorted.length - 1, idxB + 1)].position;
      return evalCatmullRom3D(p0, p1, p2, p3, eased);
    }
    return lerp3(a.position, b.position, eased);
  };

  const segDur = Math.max(1, kB.frame - kA.frame);
  const rawU = prevIdx === nextIdx ? 1 : clamp01((frame - kA.frame) / segDur);
  const u = applyEase(rawU, kB.ease ?? 'easeInOut');

  const basePos = evalPosAtSegment(prevIdx, nextIdx, rawU);
  const arcH = kB.jumpArcHeight ?? 0;
  const jumpY = arcH > 0 && prevIdx !== nextIdx ? 4 * arcH * rawU * (1 - rawU) : 0;

  // Automatic anticipation dip right before jump & damped landing squashStretch / volume-preserving squash
  let squashStretch = 0;
  let volumeSquashY = 1;
  if (autoAnticipation) {
    // Check if upcoming jump starts within 6 frames (anticipation crouch!)
    const nextJump = nextIdx > prevIdx && (kB.jumpArcHeight ?? 0) > 0;
    if (nextJump && rawU < 0.14) {
      const dip = Math.sin((rawU / 0.14) * Math.PI);
      volumeSquashY = 1 - dip * 0.18;
    } else if (nextJump && rawU >= 0.14 && rawU < 0.88) {
      // Mid-air vertical stretch proportional to vertical velocity
      const vy = Math.abs(4 * arcH * (1 - 2 * rawU));
      volumeSquashY = 1 + Math.min(0.17, vy * 0.022);
    } else if (prevIdx > 0 && (sorted[prevIdx].jumpArcHeight ?? 0) > 0) {
      const sinceLandSec = (frame - kA.frame) / Math.max(1, fps);
      if (sinceLandSec >= 0 && sinceLandSec < 0.42) {
        volumeSquashY = evalDampedSpring(sinceLandSec, 0.78, 1.0, 260, 14);
      }
    }
  } else if (arcH > 0 && prevIdx !== nextIdx) {
    if (rawU < 0.08) {
      squashStretch = (1 - rawU / 0.08) * 0.45;
    } else if (rawU > 0.9) {
      squashStretch = Math.sin(((rawU - 0.9) / 0.1) * Math.PI) * 0.72;
    }
  } else if (prevIdx > 0 && (sorted[prevIdx].jumpArcHeight ?? 0) > 0) {
    const sinceLand = frame - kA.frame;
    if (sinceLand >= 0 && sinceLand < 10) {
      squashStretch = (1 - sinceLand / 10) * 0.65;
    }
  }

  // Distance-locked zero-slide gait cumulative path integration
  let autoGaitDistance: number | undefined;
  let autoGaitSpeed = 0;
  if (zeroSlideGait) {
    let dist = 0;
    for (let s = 0; s < prevIdx; s++) {
      const pStart = sorted[s].position;
      const pEnd = sorted[s + 1].position;
      dist += Math.hypot(pEnd[0] - pStart[0], pEnd[2] - pStart[2]);
    }
    if (prevIdx !== nextIdx) {
      const samples = 6;
      let prevP = sorted[prevIdx].position;
      for (let k = 1; k <= samples; k++) {
        const curP = evalPosAtSegment(prevIdx, nextIdx, (rawU * k) / samples);
        dist += Math.hypot(curP[0] - prevP[0], curP[2] - prevP[2]);
        prevP = curP;
      }
      const eps = 1 / Math.max(1, segDur);
      const pBefore = evalPosAtSegment(prevIdx, nextIdx, Math.max(0, rawU - eps));
      const pAfter = evalPosAtSegment(prevIdx, nextIdx, Math.min(1, rawU + eps));
      const dtFrames = Math.max(1, Math.min(segDur, 2));
      autoGaitSpeed = (Math.hypot(pAfter[0] - pBefore[0], pAfter[2] - pBefore[2]) / dtFrames) * fps;
    }
    autoGaitDistance = dist;
  }

  const pos: Vec3Tuple = [basePos[0], Math.max(floorY, basePos[1] + jumpY), basePos[2]];
  const rotA = kA.rotation ?? [0, 0, 0];
  const rotB = kB.rotation ?? rotA;
  const rot = splinePath ? slerpEuler(rotA, rotB, u) : lerp3(rotA, rotB, u);
  const scale = lerp(kA.scale ?? 1, kB.scale ?? kA.scale ?? 1, u);

  // Automatic pose crossfade over `blendFrames` (default 8)
  const blendFrames = kA.blendFrames ?? 8;
  const sinceKey = frame - kA.frame;
  const prevPose = prevIdx > 0 ? sorted[prevIdx - 1].pose : null;
  const blendAlpha =
    prevPose && prevPose !== kA.pose && sinceKey >= 0 && sinceKey < blendFrames
      ? sinceKey / blendFrames
      : 1;

  const heightAboveFloor = Math.max(0, pos[1] - floorY);
  const shadowScale = Math.max(0.45, scale * (1 - Math.min(0.55, heightAboveFloor * 0.08)));

  const resolvedLookYaw = lerp(kA.headLookAtYaw ?? 0, kB.headLookAtYaw ?? kA.headLookAtYaw ?? 0, u);
  const resolvedLookPitch = lerp(kA.headLookAtPitch ?? 0, kB.headLookAtPitch ?? kA.headLookAtPitch ?? 0, u);
  const mapLiveToModernMood = (m?: LiveFaceMood): ModernFaceMood => {
    switch (m) {
      case 'smug':
      case 'shocked':
      case 'angry':
      case 'sad':
      case 'neutral':
      case 'happy':
        return m;
      default:
        return 'happy';
    }
  };
  const resolvedModernMood: ModernFaceMood = modernMood ?? mapLiveToModernMood(kA.liveFaceMood);

  return (
    <>
      {characterStyle === 'modern' ? (
        <ModernRobloxCharacter
          outfitPreset={modernOutfit}
          headwear={modernHeadwear}
          primaryColor={modernPrimaryColor}
          secondaryColor={modernSecondaryColor}
          accentColor={modernAccentColor}
          chestPrint={modernChestPrint}
          skinColor={skinColor}
          mood={resolvedModernMood}
          eyeLook={kA.eyeLook ?? [0, 0]}
          pose={kA.pose}
          blendFromPose={blendAlpha < 1 ? prevPose : null}
          blendAlpha={blendAlpha}
          rightHandProp={kA.rightHandProp !== undefined ? kA.rightHandProp : rightHandProp}
          leftHandProp={kA.leftHandProp !== undefined ? kA.leftHandProp : leftHandProp}
          headProp={kA.headProp !== undefined ? kA.headProp : headProp}
          socketAttachments={kA.socketAttachments ?? socketAttachments}
          wearingShades={wearingShades}
          mouthOpen={mouthOpen}
          speechGestures={speechGestures}
          smoothPhysics={smoothPhysics}
          autoGaitDistance={autoGaitDistance}
          autoGaitSpeed={autoGaitSpeed}
          volumeSquashY={volumeSquashY}
          headLookAtYaw={resolvedLookYaw}
          headLookAtPitch={resolvedLookPitch}
          squashStretch={squashStretch}
          phaseOffset={phaseOffset}
          position={pos}
          rotation={rot}
          scale={scale}
          boneProps={boneProps}
          rightHandGrip={rightHandGrip}
          leftHandGrip={leftHandGrip}
        />
      ) : (
        <RobloxSeedCharacter
          outfit={outfit}
          hair={hair}
          face={kA.face ?? 'happy'}
          skinColor={skinColor}
          pose={kA.pose}
          blendFromPose={blendAlpha < 1 ? prevPose : null}
          blendAlpha={blendAlpha}
          heldProp={kA.prop ?? null}
          rightHandProp={kA.rightHandProp !== undefined ? kA.rightHandProp : rightHandProp}
          leftHandProp={kA.leftHandProp !== undefined ? kA.leftHandProp : leftHandProp}
          headProp={kA.headProp !== undefined ? kA.headProp : headProp}
          socketAttachments={kA.socketAttachments ?? socketAttachments}
          archetype={archetype}
          toonOutline={toonOutline}
          useLiveFace={useLiveFace}
          liveFaceMood={kA.liveFaceMood ?? 'happy'}
          eyeLook={kA.eyeLook ?? [0, 0]}
          speechGestures={speechGestures}
          smoothPhysics={smoothPhysics}
          autoGaitDistance={autoGaitDistance}
          autoGaitSpeed={autoGaitSpeed}
          volumeSquashY={volumeSquashY}
          headLookAtYaw={resolvedLookYaw}
          headLookAtPitch={resolvedLookPitch}
          faceEffect={kA.faceEffect ?? 'none'}
          bodyPreset={bodyPreset}
          jersey={jersey}
          wearingShades={wearingShades}
          mouthOpen={mouthOpen}
          squashStretch={squashStretch}
          phaseOffset={phaseOffset}
          position={pos}
          rotation={rot}
          scale={scale}
        />
      )}
      {showContactShadow && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[pos[0], floorY + 0.018, pos[2]]}
          scale={[shadowScale, shadowScale, 1]}
        >
          <circleGeometry args={[1.35, 24]} />
          <meshBasicMaterial
            color="#020617"
            transparent
            opacity={Math.max(0.12, 0.42 - heightAboveFloor * 0.05)}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-2}
          />
        </mesh>
      )}
    </>
  );
};
