import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {
  ModernRobloxCharacter,
  type ModernRobloxCharacterProps,
} from './ModernRobloxCharacter';
import {
  eval3DFaceRigV23,
  evalAutoSpeakerLifeV23,
  evalSquashImpactV23,
} from '../animation/AnimEngineV23';

export type V23HandPropId =
  | 'icedCoffeeCup'
  | 'magnifyingGlass'
  | 'cookieProp'
  | 'shovelSteel'
  | 'none';

export type V23FacePropId = 'ductTapeMouth' | 'none';

/**
 * Reusable Bone-Locked Viral Hand Props inspired by 10M–17M view Roblox Shorts!
 */
export const ViralHandPropV23: React.FC<{propId: V23HandPropId}> = ({propId}) => {
  if (propId === 'none') return null;
  if (propId === 'icedCoffeeCup') {
    return (
      <group position={[0, 0.12, 0]} scale={1.08}>
        {/* Clear iced coffee cup */}
        <mesh castShadow>
          <cylinderGeometry args={[0.22, 0.15, 0.56, 16]} />
          <meshPhysicalMaterial color="#b45309" roughness={0.18} clearcoat={0.9} transparent opacity={0.9} />
        </mesh>
        {/* Cardboard heat sleeve */}
        <mesh position={[0, -0.02, 0]}>
          <cylinderGeometry args={[0.205, 0.175, 0.24, 16]} />
          <meshStandardMaterial color="#d6b48c" roughness={0.85} />
        </mesh>
        {/* Dome lid */}
        <mesh position={[0, 0.3, 0]}>
          <sphereGeometry args={[0.22, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.12} clearcoat={1} transparent opacity={0.72} />
        </mesh>
        {/* Iconic green straw */}
        <mesh position={[0.04, 0.48, 0]} rotation={[0, 0, -0.14]}>
          <cylinderGeometry args={[0.025, 0.025, 0.42, 8]} />
          <meshStandardMaterial color="#16a34a" roughness={0.35} />
        </mesh>
      </group>
    );
  }
  if (propId === 'magnifyingGlass') {
    return (
      <group position={[0, 0.2, 0.15]} rotation={[0.35, 0, 0]} scale={1.15}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.075, 0.58, 12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.35, 0]} castShadow>
          <torusGeometry args={[0.34, 0.055, 12, 24]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <circleGeometry args={[0.32, 24]} />
          <meshPhysicalMaterial color="#bae6fd" roughness={0.05} transmission={0.55} transparent opacity={0.42} />
        </mesh>
      </group>
    );
  }
  if (propId === 'cookieProp') {
    return (
      <group position={[0, 0.08, 0.1]} rotation={[Math.PI / 2.4, 0, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.32, 0.32, 0.1, 18]} />
          <meshStandardMaterial color="#c68b59" roughness={0.88} />
        </mesh>
        {[
          [-0.12, 0.06, 0.08],
          [0.14, 0.06, -0.06],
          [0.02, 0.06, 0.14],
          [-0.08, 0.06, -0.12],
          [0.1, 0.06, 0.09],
        ].map(([cx, cy, cz], i) => (
          <mesh key={i} position={[cx, cy, cz]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color="#3b1f0e" roughness={0.5} />
          </mesh>
        ))}
      </group>
    );
  }
  // shovelSteel
  return (
    <group position={[0, -0.05, 0.25]} rotation={[Math.PI * 0.14, 0, 0]} scale={1.12}>
      <mesh position={[0, -0.35, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 2.35, 10]} />
        <meshStandardMaterial color="#854d0e" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.85, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 0.42, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} />
      </mesh>
      <mesh position={[0, -1.68, 0.05]} castShadow>
        <boxGeometry args={[0.62, 0.78, 0.08]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
      </mesh>
    </group>
  );
};

/**
 * Real 3D Sculpted Facial Rig Overlay mounted directly into ModernRobloxCharacter's FaceMount bone!
 * Adds 3D floating/furrowed eyebrows, curved 3D upper/lower eyelids & recessed 3D open mouth cavity with teeth/tongue!
 */
const Face3DRigV23: React.FC<{
  mood: NonNullable<ModernRobloxCharacterProps['mood']>;
  mouthOpen: number;
  blink: number;
  frame: number;
  seed: number;
  hairColor: string;
  skinColor: string;
  faceProp?: V23FacePropId;
}> = ({mood, mouthOpen, blink, frame, seed, hairColor, skinColor, faceProp = 'none'}) => {
  const rig = eval3DFaceRigV23(mood, mouthOpen, blink, frame, seed);
  const lidColor = useMemo(() => new THREE.Color(skinColor).multiplyScalar(0.94).getStyle(), [skinColor]);

  return (
    <group>
      {/* Left & Right 3D Articulated Sculpted Eyebrows (pop right off the forehead like Blender rigs!) */}
      <mesh
        position={[-0.23, rig.browLY, rig.browPopZ]}
        rotation={[0, -0.14, rig.browLRotZ]}
        castShadow
      >
        <boxGeometry args={[0.28, 0.068, 0.065]} />
        <meshStandardMaterial color={hairColor} roughness={0.48} />
      </mesh>
      <mesh
        position={[0.23, rig.browRY, rig.browPopZ]}
        rotation={[0, 0.14, rig.browRRotZ]}
        castShadow
      >
        <boxGeometry args={[0.28, 0.068, 0.065]} />
        <meshStandardMaterial color={hairColor} roughness={0.48} />
      </mesh>

      {/* 3D Curved Upper Eyelid Hoods (gives unmistakable half-lidded sarcasm / blinking depth!) */}
      {rig.upperLidDropL > 0.12 && (
        <mesh
          position={[-0.23, 0.165 - rig.upperLidDropL * 0.075, 0.638]}
          rotation={[0, -0.12, -0.05]}
        >
          <boxGeometry args={[0.24, 0.05 + rig.upperLidDropL * 0.14, 0.042]} />
          <meshPhysicalMaterial color={lidColor} roughness={0.45} clearcoat={0.2} />
        </mesh>
      )}
      {rig.upperLidDropR > 0.12 && (
        <mesh
          position={[0.23, 0.165 - rig.upperLidDropR * 0.075, 0.638]}
          rotation={[0, 0.12, 0.05]}
        >
          <boxGeometry args={[0.24, 0.05 + rig.upperLidDropR * 0.14, 0.042]} />
          <meshPhysicalMaterial color={lidColor} roughness={0.45} clearcoat={0.2} />
        </mesh>
      )}

      {/* 3D Lower Eyelid Cheek Squint on Angry / Crying / Smug */}
      {rig.lowerLidLift > 0.08 &&
        [-0.23, 0.23].map((ex, i) => (
          <mesh key={i} position={[ex, -0.015 + rig.lowerLidLift * 0.035, 0.636]}>
            <boxGeometry args={[0.22, 0.038 + rig.lowerLidLift * 0.05, 0.038]} />
            <meshPhysicalMaterial color={lidColor} roughness={0.45} />
          </mesh>
        ))}

      {/* 3D Recessed Open Mouth Cavity + 3D Upper Teeth + 3D Pink Tongue! */}
      {rig.mouthDepthOpen > 0.18 && faceProp !== 'ductTapeMouth' && (
        <group position={[0, -0.235, 0.628]}>
          {/* Dark interior mouth rim */}
          <mesh scale={[rig.mouthWidth, 0.45 + rig.mouthDepthOpen * 0.85, 1]}>
            <boxGeometry args={[0.34, 0.24, 0.035]} />
            <meshStandardMaterial color="#3b0712" roughness={0.75} />
          </mesh>
          {/* Crisp 3D Upper White Teeth Row */}
          {rig.showTeeth && (
            <mesh
              position={[0, 0.055 * (0.45 + rig.mouthDepthOpen * 0.85), 0.018]}
              scale={[rig.mouthWidth * 0.86, 1, 1]}
            >
              <boxGeometry args={[0.31, 0.052, 0.025]} />
              <meshStandardMaterial color="#ffffff" roughness={0.22} />
            </mesh>
          )}
          {/* Sculpted 3D Pink Tongue */}
          {rig.showTongue && (
            <mesh
              position={[0, -0.048 * (0.45 + rig.mouthDepthOpen * 0.85), 0.016]}
              scale={[rig.mouthWidth * 0.62, 0.52, 0.6]}
            >
              <sphereGeometry args={[0.14, 10, 8]} />
              <meshStandardMaterial color="#fb7185" roughness={0.35} />
            </mesh>
          )}
        </group>
      )}

      {/* Optional Viral Face Prop: Criss-Cross Black Duct Tape over Mouth (@r6rants style!) */}
      {faceProp === 'ductTapeMouth' && (
        <group position={[0, -0.22, 0.648]}>
          <mesh rotation={[0, 0, 0.22]}>
            <boxGeometry args={[0.62, 0.14, 0.025]} />
            <meshStandardMaterial color="#1f2937" roughness={0.38} metalness={0.12} />
          </mesh>
          <mesh rotation={[0, 0, -0.22]} position={[0, 0, 0.012]}>
            <boxGeometry args={[0.62, 0.14, 0.025]} />
            <meshStandardMaterial color="#111827" roughness={0.38} metalness={0.12} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export interface RobloxActorV23Props extends ModernRobloxCharacterProps {
  /** Enable real 3D articulated eyebrows, 3D curved eyelids & 3D mouth cavity/teeth/tongue (default true) */
  enable3DMimics?: boolean;
  /** Automatic lively talking body/head bounce whenever mouthOpen > 0.06 (zero frozen-statue talking!) */
  autoSpeakerLife?: boolean;
  /** Optional list of impact frames that trigger automatic volume-preserving squash-and-stretch */
  impactFrames?: number[];
  /** Built-in V23 bone-locked right hand prop */
  v23RightProp?: V23HandPropId;
  /** Built-in V23 bone-locked left hand prop */
  v23LeftProp?: V23HandPropId;
  /** Built-in V23 face prop (e.g. 'ductTapeMouth') */
  v23FaceProp?: V23FacePropId;
  /** Strap tall wooden stilts cleanly under feet (inspired by 17M-view @GeloStories98!) */
  woodenStilts?: boolean;
}

/**
 * Engine V23 Unified Master Character:
 * Keeps our beloved Engine V21 tactile PBR ModernRobloxCharacter body while adding:
 * - Real 3D articulated eyebrows, curved eyelids & open 3D mouth cavity/teeth/tongue
 * - Automatic active-speaker lively movement (zero frozen talking!)
 * - Automatic impact squash-and-stretch physics
 * - Zero-bug bone-welded viral props (iced coffee, magnifying glass, cookie, shovel, duct tape, wooden stilts!)
 */
export const RobloxActorV23: React.FC<RobloxActorV23Props> = ({
  enable3DMimics = false,
  autoSpeakerLife = true,
  impactFrames = [],
  v23RightProp = 'none',
  v23LeftProp = 'none',
  v23FaceProp = 'none',
  woodenStilts = false,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  mood = 'happy',
  mouthOpen = 0,
  autoBlink = true,
  phaseOffset = 0,
  hairColor = '#1e1612',
  skinColor = '#F2CCA8',
  boneProps,
  rightHandGrip,
  leftHandGrip,
  volumeSquashY,
  speechGestures = true,
  ...rest
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Compute matching blink phase for 3D eyelids
  const blinkCycle = Math.max(12, Math.floor(fps * 3.6));
  const localBlink = (frame + Math.round(phaseOffset * 31)) % blinkCycle;
  const blinkDur = Math.max(5, Math.round(fps * 0.14));
  const smoothBlink =
    autoBlink && localBlink >= 0 && localBlink < blinkDur
      ? Math.sin((localBlink / Math.max(1, blinkDur - 1)) * Math.PI)
      : 0;

  const speakerLife = autoSpeakerLife
    ? evalAutoSpeakerLifeV23(frame, mouthOpen, phaseOffset)
    : {bounceY: 0, leanZ: 0, yawOffset: 0, isActive: false};

  const impactSquash =
    impactFrames.length > 0 ? evalSquashImpactV23(frame, impactFrames) : 1.0;

  const stiltLift = woodenStilts ? 1.85 : 0;

  const mergedBoneProps = {
    ...boneProps,
    rightHand:
      v23RightProp !== 'none' ? (
        <ViralHandPropV23 propId={v23RightProp} />
      ) : (
        boneProps?.rightHand
      ),
    leftHand:
      v23LeftProp !== 'none' ? (
        <ViralHandPropV23 propId={v23LeftProp} />
      ) : (
        boneProps?.leftHand
      ),
    faceFront: (
      <>
        {enable3DMimics && (
          <Face3DRigV23
            mood={mood}
            mouthOpen={mouthOpen}
            blink={smoothBlink}
            frame={frame}
            seed={phaseOffset}
            hairColor={hairColor}
            skinColor={skinColor}
            faceProp={v23FaceProp}
          />
        )}
        {boneProps?.faceFront}
      </>
    ),
  };

  const resolvedRightGrip =
    rightHandGrip ??
    (v23RightProp === 'icedCoffeeCup'
      ? 'uprightCup'
      : v23RightProp === 'magnifyingGlass'
        ? 'pointForward'
        : v23RightProp === 'shovelSteel'
          ? 'toolSwing'
          : v23RightProp === 'cookieProp'
            ? 'flatTray'
            : 'none');

  const resolvedLeftGrip =
    leftHandGrip ??
    (v23LeftProp === 'icedCoffeeCup'
      ? 'uprightCup'
      : v23LeftProp === 'magnifyingGlass'
        ? 'pointForward'
        : v23LeftProp === 'shovelSteel'
          ? 'toolSwing'
          : v23LeftProp === 'cookieProp'
            ? 'flatTray'
            : 'none');

  return (
    <group
      position={[
        position[0],
        position[1] + speakerLife.bounceY,
        position[2] + speakerLife.leanZ,
      ]}
      rotation={[rotation[0], rotation[1] + speakerLife.yawOffset, rotation[2]]}
    >
      {/* Optional Viral Wooden Stilts strapped directly under feet! */}
      {woodenStilts && (
        <group>
          {[-0.38, 0.38].map((sx, i) => (
            <group key={i} position={[sx, 0, 0]}>
              <mesh position={[0, stiltLift * 0.5, 0]} castShadow>
                <boxGeometry args={[0.16, stiltLift, 0.16]} />
                <meshStandardMaterial color="#92400e" roughness={0.82} />
              </mesh>
              <mesh position={[0, stiltLift - 0.05, 0]}>
                <boxGeometry args={[0.38, 0.1, 0.54]} />
                <meshStandardMaterial color="#78350f" roughness={0.85} />
              </mesh>
            </group>
          ))}
        </group>
      )}
      <ModernRobloxCharacter
        {...rest}
        position={[0, stiltLift, 0]}
        rotation={[0, 0, 0]}
        mood={mood}
        mouthOpen={mouthOpen}
        autoBlink={autoBlink}
        phaseOffset={phaseOffset}
        hairColor={hairColor}
        skinColor={skinColor}
        speechGestures={speechGestures}
        volumeSquashY={(volumeSquashY ?? 1) * impactSquash}
        boneProps={mergedBoneProps}
        rightHandGrip={resolvedRightGrip}
        leftHandGrip={resolvedLeftGrip}
      />
    </group>
  );
};
