import React from 'react';
import {createPortal} from '@react-three/fiber';
import type * as THREE from 'three';

export type HandGripType =
  | 'uprightCup'
  | 'toolSwing'
  | 'flatTray'
  | 'pointForward'
  | 'carryUnderArm'
  | 'none';

export interface CharacterBoneProps {
  /** Mounted directly inside RightHandGrip bone — swings, bends, and runs 100% locked to the right hand! */
  rightHand?: React.ReactNode;
  /** Mounted directly inside LeftHandGrip bone — swings, bends, and runs 100% locked to the left hand! */
  leftHand?: React.ReactNode;
  /** Mounted directly inside HeadTopMount bone — moves & tilts 100% locked to the top of the head! */
  headTop?: React.ReactNode;
  /** Mounted directly inside FaceMount bone — moves 100% locked to the front of the face! */
  faceFront?: React.ReactNode;
  /** Mounted directly inside ChestFrontMount bone — moves 100% locked to the front chest! */
  chestFront?: React.ReactNode;
  /** Mounted directly inside BackMount bone — moves 100% locked to the upper back! */
  back?: React.ReactNode;
}

export interface BoneAnchorRig {
  rHandGrip: THREE.Group;
  lHandGrip: THREE.Group;
  headTopMount: THREE.Group;
  faceMount: THREE.Group;
  chestFrontMount: THREE.Group;
  backMount: THREE.Group;
}

/**
 * Calibrated grip offsets & rotations inside the hand palm bone (`RightHandGrip` / `LeftHandGrip`)
 * so held 3D props sit realistically gripped with ZERO floating or forearm clipping!
 */
export const GRIP_TRANSFORMS: Record<
  HandGripType,
  {position: [number, number, number]; rotation: [number, number, number]}
> = {
  // Keeps cups/tea glasses 100% upright & visible cleanly in front of the bent fist!
  uprightCup: {position: [0, -0.22, 0.34], rotation: [Math.PI / 2, 0, 0]},
  // Grips rolling pins, mics, or bats perpendicular to the fist
  toolSwing: {position: [0, -0.08, 0.24], rotation: [Math.PI / 2 - 0.25, 0, 0]},
  // Rests flat pizza slices or trays cleanly on an upturned palm
  flatTray: {position: [0, -0.2, 0.34], rotation: [Math.PI / 2 - 0.12, 0, 0]},
  // Points forward along the forearm axis (phones, gadgets, flashlights)
  pointForward: {position: [0, -0.1, 0.3], rotation: [0.35, 0, 0]},
  // Holds baguettes or tall items cleanly gripped in the fist!
  carryUnderArm: {position: [0, -0.1, 0.28], rotation: [Math.PI / 2 - 0.2, 0, 0.15]},
  none: {position: [0, 0, 0], rotation: [0, 0, 0]},
};

export interface BonePropPortalsProps {
  rig: BoneAnchorRig;
  boneProps?: CharacterBoneProps;
  rightHandGrip?: HandGripType;
  leftHandGrip?: HandGripType;
}

/**
 * Engine V12 Universal Bone-Locked Prop Portal System:
 * Mounts ANY custom React 3D prop directly inside the live moving Three.js skeleton bones
 * via `@react-three/fiber` `createPortal` — 0% floating, 0% lag, 0% manual world-coordinate guessing!
 */
export const BonePropPortals: React.FC<BonePropPortalsProps> = ({
  rig,
  boneProps,
  rightHandGrip = 'none',
  leftHandGrip = 'none',
}) => {
  if (!boneProps) return null;

  const rT = GRIP_TRANSFORMS[rightHandGrip];
  const lT = GRIP_TRANSFORMS[leftHandGrip];

  return (
    <>
      {boneProps.rightHand
        ? createPortal(
            <group position={rT.position} rotation={rT.rotation}>
              {boneProps.rightHand}
            </group>,
            rig.rHandGrip,
          )
        : null}
      {boneProps.leftHand
        ? createPortal(
            <group position={lT.position} rotation={lT.rotation}>
              {boneProps.leftHand}
            </group>,
            rig.lHandGrip,
          )
        : null}
      {boneProps.headTop ? createPortal(<group>{boneProps.headTop}</group>, rig.headTopMount) : null}
      {boneProps.faceFront ? createPortal(<group>{boneProps.faceFront}</group>, rig.faceMount) : null}
      {boneProps.chestFront
        ? createPortal(<group>{boneProps.chestFront}</group>, rig.chestFrontMount)
        : null}
      {boneProps.back ? createPortal(<group>{boneProps.back}</group>, rig.backMount) : null}
    </>
  );
};
