import React from 'react';
import {useCurrentFrame} from 'remotion';
import type {CinemaShotCue} from '../camera/CinemaCameraRig';
import {SpeechBubble3D} from '../locations/LivingWorldProps';

export interface DialogueTurn {
  speaker: 'left' | 'right';
  startFrame: number;
  endFrame: number;
  bubbleText?: string;
}

/**
 * Auto-generates crisp over-the-shoulder / whip-pan camera shots for a 2-character dialogue.
 */
export function buildDialogueShots(
  turns: DialogueTurn[],
  leftPos: [number, number, number],
  rightPos: [number, number, number],
  subjectHeight = 7.4,
): CinemaShotCue[] {
  return turns.map((turn, idx) => {
    const isLeft = turn.speaker === 'left';
    const target: [number, number, number] = isLeft
      ? [leftPos[0], leftPos[1] + 2.8, leftPos[2]]
      : [rightPos[0], rightPos[1] + 2.8, rightPos[2]];
    const secondaryTarget: [number, number, number] = isLeft
      ? [rightPos[0], rightPos[1] + 2.8, rightPos[2]]
      : [leftPos[0], leftPos[1] + 2.8, leftPos[2]];

    return {
      id: `dlg_${idx}_${turn.speaker}`,
      preset: idx === 0 ? 'overTheShoulder' : 'whipPanCut',
      startFrame: turn.startFrame,
      endFrame: turn.endFrame,
      target: idx === 0 ? secondaryTarget : target,
      secondaryTarget: idx === 0 ? target : target,
      autoFrameSubjectHeight: subjectHeight,
      autoFrameFillRatio: 0.52,
    };
  });
}

/**
 * Evaluates speaker mouth openness & listener head yaw for a given frame.
 */
export function evaluateDialogueState(
  frame: number,
  turns: DialogueTurn[],
  rms = 0.65,
): {
  activeSpeaker: 'left' | 'right' | null;
  leftMouth: number;
  rightMouth: number;
  leftHeadYaw: number;
  rightHeadYaw: number;
  activeTurn: DialogueTurn | null;
} {
  const activeTurn = turns.find((t) => frame >= t.startFrame && frame < t.endFrame) ?? null;
  if (!activeTurn) {
    return {
      activeSpeaker: null,
      leftMouth: 0,
      rightMouth: 0,
      leftHeadYaw: 0,
      rightHeadYaw: 0,
      activeTurn: null,
    };
  }
  const talkPulse = rms > 0 ? rms : 0.35 + Math.abs(Math.sin(frame * 0.45)) * 0.55;
  if (activeTurn.speaker === 'left') {
    return {
      activeSpeaker: 'left',
      leftMouth: talkPulse,
      rightMouth: 0,
      leftHeadYaw: 0.25,
      rightHeadYaw: -0.35,
      activeTurn,
    };
  }
  return {
    activeSpeaker: 'right',
    leftMouth: 0,
    rightMouth: talkPulse,
    leftHeadYaw: 0.35,
    rightHeadYaw: -0.25,
    activeTurn,
  };
}

/**
 * Renders 3D speech bubbles automatically above whichever actor is currently speaking.
 */
export const DialogueBubbles3D: React.FC<{
  turns: DialogueTurn[];
  leftPos: [number, number, number];
  rightPos: [number, number, number];
  heightOffset?: number;
}> = ({turns, leftPos, rightPos, heightOffset = 7.4}) => {
  const frame = useCurrentFrame();
  const active = turns.find((t) => frame >= t.startFrame && frame < t.endFrame && t.bubbleText);
  if (!active || !active.bubbleText) return null;

  const anchor = active.speaker === 'left' ? leftPos : rightPos;
  return (
    <SpeechBubble3D
      text={active.bubbleText}
      position={[anchor[0], anchor[1] + heightOffset, anchor[2]]}
      startFrame={active.startFrame}
      durationFrames={Math.max(10, active.endFrame - active.startFrame)}
    />
  );
};
