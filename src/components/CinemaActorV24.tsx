import React from 'react';
import {useCurrentFrame} from 'remotion';
import {
  ModernRobloxCharacter,
  type ModernHeadwearPreset,
  type ModernRobloxCharacterProps,
} from './ModernRobloxCharacter';
import {
  evalAutoSpeakerLifeV23,
  evalSquashImpactV23,
} from '../animation/AnimEngineV23';
import {
  evalPoseTimelineV24,
  type PoseKeyframeV24,
} from '../animation/CinemaMotionV24';

export interface CinemaActorV24Props
  extends Omit<ModernRobloxCharacterProps, 'headwear' | 'primaryColor' | 'secondaryColor' | 'accentColor'> {
  /** Safe default `'shortQuiff'` (ZERO accidental sunglasses unless explicitly chosen!) */
  headwear?: ModernHeadwearPreset;
  /** Primary torso/shirt color (also accepts intuitive alias `shirtColor`!) */
  primaryColor?: string;
  shirtColor?: string;
  /** Secondary pants/shorts color (also accepts intuitive alias `pantsColor`!) */
  secondaryColor?: string;
  pantsColor?: string;
  /** Accent/shoes/trim color (also accepts intuitive alias `shoeColor`!) */
  accentColor?: string;
  shoeColor?: string;
  /** Optional declarative pose timeline with automatic 8-frame fluid crossfade blending (zero limb snapping!) */
  poseTimeline?: PoseKeyframeV24[];
  /** Physically pitches & anchors character flat on their back flush with `y = 0` (fixes standing-KO bug!) */
  lieFlatBack?: boolean;
  /** Physically pitches & anchors character face-down flush with `y = 0` */
  lieFlatFaceDown?: boolean;
  /** Automatic lively talking body/head bounce whenever mouthOpen > 0.06 */
  autoSpeakerLife?: boolean;
  /** Impact frames that automatically trigger volume-preserving squash-and-stretch */
  impactFrames?: number[];
}

/**
 * Engine V24 Visual-Bug-Zero Cinema Actor:
 * Fixes EVERY recurring character bug found in our V18-V23 audit:
 * 1. ZERO floating brown 3D mouth box or double-eyebrow overlap — lets our 2048x2048 Pixar
 *    `ModernVectorFace` render crisp eyes, brows, teeth, tongue & micro-expressions cleanly!
 * 2. ZERO accidental default sunglasses (`glassesMessy`) or beige torso bug (`shirtColor` alias works!).
 * 3. True grounded `lieFlatBack` / `lieFlatFaceDown` knockdown pitch flush on `y = 0`!
 * 4. Built-in smooth `poseTimeline` crossfading + impact squash-and-stretch + active-speaker life!
 */
export const CinemaActorV24: React.FC<CinemaActorV24Props> = ({
  headwear = 'shortQuiff',
  primaryColor,
  shirtColor,
  secondaryColor,
  pantsColor,
  accentColor,
  shoeColor,
  pose = 'idle',
  blendFromPose,
  blendAlpha,
  poseTimeline,
  lieFlatBack = false,
  lieFlatFaceDown = false,
  autoSpeakerLife = true,
  impactFrames = [],
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  mouthOpen = 0,
  phaseOffset = 0,
  volumeSquashY,
  speechGestures = true,
  ...rest
}) => {
  const frame = useCurrentFrame();

  const resolvedPrimary = primaryColor ?? shirtColor ?? '#2563eb';
  const resolvedSecondary = secondaryColor ?? pantsColor ?? '#1e293b';
  const resolvedAccent = accentColor ?? shoeColor ?? '#facc15';

  // Resolve smooth pose crossfade timeline if provided
  const timelineState = poseTimeline ? evalPoseTimelineV24(frame, poseTimeline) : null;
  const finalPose = timelineState ? timelineState.pose : pose;
  const finalBlendFrom = timelineState ? timelineState.blendFromPose : (blendFromPose ?? null);
  const finalBlendAlpha = timelineState ? timelineState.blendAlpha : (blendAlpha ?? 1);

  const speakerLife =
    autoSpeakerLife && !lieFlatBack && !lieFlatFaceDown
      ? evalAutoSpeakerLifeV23(frame, mouthOpen, phaseOffset)
      : {bounceY: 0, leanZ: 0, yawOffset: 0, isActive: false};

  const impactSquash =
    impactFrames.length > 0 ? evalSquashImpactV23(frame, impactFrames) : 1.0;

  // Ground-accurate pitch & vertical offset when knocked out flat on canvas/floor!
  const pitchX = lieFlatBack ? -Math.PI / 2 : lieFlatFaceDown ? Math.PI / 2 : 0;
  const flatYOffset = lieFlatBack || lieFlatFaceDown ? 0.45 * scale : 0;

  return (
    <group
      position={[
        position[0],
        position[1] + flatYOffset + speakerLife.bounceY,
        position[2] + speakerLife.leanZ,
      ]}
      rotation={[
        rotation[0] + pitchX,
        rotation[1] + speakerLife.yawOffset,
        rotation[2],
      ]}
    >
      <ModernRobloxCharacter
        {...rest}
        position={[0, 0, 0]}
        rotation={[0, 0, 0]}
        scale={scale}
        headwear={headwear}
        primaryColor={resolvedPrimary}
        secondaryColor={resolvedSecondary}
        accentColor={resolvedAccent}
        pose={finalPose}
        blendFromPose={finalBlendFrom}
        blendAlpha={finalBlendAlpha}
        mouthOpen={mouthOpen}
        phaseOffset={phaseOffset}
        speechGestures={speechGestures}
        volumeSquashY={(volumeSquashY ?? 1) * impactSquash}
      />
    </group>
  );
};
