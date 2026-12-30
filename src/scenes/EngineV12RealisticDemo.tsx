import React, {useMemo} from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {ModernSuburbanTown} from '../locations/ModernSuburbanTown';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {PizzaSlice3D} from '../components/LiesProps3D';

export const ENGINE_V12_DEMO_DURATION = 240; // 4.0s @ 60 FPS

/** Small bone-locked Turkish Tea Tulip Glass (mounted directly inside RightHandGrip!) */
const HandTurkishTeaGlass3D: React.FC = () => (
  <group scale={0.95}>
    <mesh position={[0, -0.18, 0]}>
      <cylinderGeometry args={[0.3, 0.22, 0.05, 14]} />
      <meshStandardMaterial color="#ffffff" roughness={0.25} />
    </mesh>
    <mesh position={[0, 0.08, 0]}>
      <cylinderGeometry args={[0.17, 0.13, 0.48, 14]} />
      <meshStandardMaterial color="#b91c1c" emissive="#dc2626" emissiveIntensity={0.45} transparent opacity={0.92} />
    </mesh>
  </group>
);

/** Small bone-locked Glowing Smartphone (mounted inside RightHandGrip!) */
const HandSmartphone3D: React.FC = () => (
  <group>
    <mesh castShadow>
      <boxGeometry args={[0.34, 0.62, 0.06]} />
      <meshStandardMaterial color="#18181b" roughness={0.3} metalness={0.5} />
    </mesh>
    <mesh position={[0, 0, 0.036]}>
      <planeGeometry args={[0.28, 0.52]} />
      <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.2} />
    </mesh>
  </group>
);

const DemoBench3D: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 1.02, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.6, 0.16, 1.0]} />
      <meshStandardMaterial color="#92400e" roughness={0.75} />
    </mesh>
    <mesh position={[-1.05, 0.5, 0]}>
      <boxGeometry args={[0.16, 1.0, 0.85]} />
      <meshStandardMaterial color="#1f2937" />
    </mesh>
    <mesh position={[1.05, 0.5, 0]}>
      <boxGeometry args={[0.16, 1.0, 0.85]} />
      <meshStandardMaterial color="#1f2937" />
    </mesh>
  </group>
);

/**
 * Engine V12 Realistic Articulated Limbs & Bone-Locked Prop Grip Showcase (4.0s @ 60 FPS):
 * - Beat 1 (0–79): Mascot sipping bone-locked Turkish Tea (`sipDrink` bent elbow, zero floating!)
 * - Beat 2 (80–159): Side-profile bent-knee sprint (`chaseSwingTool`) with bone-locked Chef Hat & Rolling Pin!
 * - Beat 3 (160–239): Bent-knee natural sitting (`sitRelaxed`) scrolling bone-locked phone + Mascot `eatBite` pizza!
 */
export const EngineV12RealisticDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const sprintX = interpolate(frame, [80, 159], [-3.8, 3.8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const shots = useMemo<CinemaShotCue[]>(
    () => [
      {
        startFrame: 0,
        endFrame: 80,
        preset: 'modernFraming',
        target: [0, 2.9, 0],
        distanceScale: 0.94,
        yawOffset: 0.22,
      },
      {
        startFrame: 80,
        endFrame: 160,
        preset: 'trackingSideScroll',
        target: [sprintX, 2.6, 0],
        distanceScale: 1.05,
        yawOffset: 0.04,
      },
      {
        startFrame: 160,
        endFrame: 240,
        preset: 'modernFraming',
        target: [0, 2.5, 0],
        distanceScale: 1.18,
        yawOffset: -0.14,
        frameTargets: [
          {pos: [-1.8, 2.2, 0], width: 2.4, height: 4.5},
          {pos: [1.8, 2.7, 0], width: 2.4, height: 5.0},
        ],
      },
    ],
    [sprintX],
  );

  const label =
    frame < 80
      ? 'V12: BENT-ELBOW SIP + BONE-LOCKED CUP'
      : frame < 160
        ? 'V12: BENT-KNEE SPRINT + GRIPPED TOOL'
        : 'V12: 90° KNEE SIT + BONE-LOCKED PIZZA & PHONE';

  return (
    <AbsoluteFill style={{backgroundColor: '#38bdf8'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 46, near: 0.03, far: 2500, position: [0, 3.5, 11]}}
      >
        <color attach="background" args={['#7dd3fc']} />
        <StudioEnvironmentIBL preset="dayStudio" />
        <CinemaCameraRig shots={shots} />
        <ModernSuburbanTown mood="day" />

        {/* Beat 1 (0–79): Mascot realistic bent-elbow sipDrink with bone-locked Turkish Tea! */}
        <Sequence layout="none" from={0} durationInFrames={80}>
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="sipDrink"
            mood="smug"
            position={[0, 0, 0]}
            rightHandGrip="uprightCup"
            boneProps={{rightHand: <HandTurkishTeaGlass3D />}}
            smoothPhysics
          />
        </Sequence>

        {/* Beat 2 (80–159): Side-profile bent-knee athletic sprint with bone-locked chef hat & rolling pin! */}
        <Sequence layout="none" from={80} durationInFrames={80}>
          <ModernRobloxCharacter
            outfitPreset="mayorTux"
            headwear="italianChef"
            primaryColor="#f8fafc"
            secondaryColor="#18181b"
            accentColor="#16a34a"
            skinColor="#E8BC96"
            pose="chaseSwingTool"
            mood="angry"
            position={[sprintX, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* Beat 3 (160–239): 90° Bent-Knee Natural Sit scrolling phone + Mascot eatBite bone-locked pizza! */}
        <Sequence layout="none" from={160} durationInFrames={80}>
          <DemoBench3D position={[-1.8, 0, -0.35]} />
          <ModernRobloxCharacter
            outfitPreset="cozyCardigan"
            headwear="messyNoGlasses"
            primaryColor="#10b981"
            secondaryColor="#1f2937"
            accentColor="#fef08a"
            skinColor="#E8BC96"
            pose="sitRelaxed"
            mood="happy"
            position={[-1.8, 0, 0]}
            rotation={[0, 0.25, 0]}
            rightHandGrip="pointForward"
            boneProps={{rightHand: <HandSmartphone3D />}}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="eatBite"
            mood="laugh"
            position={[1.8, 0, 0]}
            rotation={[0, -0.22, 0]}
            rightHandGrip="flatTray"
            boneProps={{rightHand: <PizzaSlice3D scale={0.78} />}}
            smoothPhysics
          />
        </Sequence>
      </ThreeCanvas>

      {/* Clean Top Verification Banner */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            background: 'rgba(9, 13, 24, 0.9)',
            border: '3px solid #22d3ee',
            color: '#f8fafc',
            padding: '12px 28px',
            borderRadius: 999,
            fontFamily: 'system-ui, sans-serif',
            fontWeight: 900,
            fontSize: 26,
          }}
        >
          {label}
        </div>
      </div>
    </AbsoluteFill>
  );
};
