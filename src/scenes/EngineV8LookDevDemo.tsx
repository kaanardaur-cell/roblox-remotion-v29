import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame} from '@react-three/fiber';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {CinemaAtmosphere} from '../lighting/CinemaAtmosphere';
import {GroundedShadow, StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {useRobloxPBRSurface} from '../materials/PBRSurfacePack';
import {FootstepDustPuffs, LivingAmbientLayer} from '../locations/LivingAmbientLayer';
import {LensPolishOverlay} from '../vfx/LensPolishOverlay';
import type {LiveFaceMood} from '../components/ProceduralLiveFace';
import vo01Rms from '../data/vo_01_rms.json';

export const ENGINE_V8_DEMO_DURATION = 180; // 3.0s @ 60 FPS

const LookDevCamera: React.FC<{isNight: boolean}> = ({isNight}) => {
  const frame = useCurrentFrame();
  const localFrame = isNight ? frame - 90 : frame;
  const t = Math.max(0, Math.min(1, localFrame / 90));

  useFrame(({camera}) => {
    const camX = isNight
      ? interpolate(t, [0, 1], [-1.3, 1.1])
      : interpolate(t, [0, 1], [1.0, -0.9]);
    const camY = isNight ? 3.85 : 3.7;
    const camZ = isNight
      ? interpolate(t, [0, 1], [15.4, 14.2])
      : interpolate(t, [0, 1], [15.0, 13.8]);
    camera.position.set(camX, camY, camZ);
    camera.lookAt(0, 2.95, -1.0);
  });

  return null;
};

const PBRStreetStage: React.FC<{isNight: boolean}> = ({isNight}) => {
  const asphaltPBR = useRobloxPBRSurface('wetAsphalt', isNight ? '#1b2030' : '#2f3542', 4, 8);
  const sidewalkPBR = useRobloxPBRSurface('studPlastic', isNight ? '#475569' : '#cbd5e1', 3, 12);
  const brickRedPBR = useRobloxPBRSurface('brickWall', '#b84b39', 3, 5);
  const brickBluePBR = useRobloxPBRSurface('brickWall', '#3b6ea5', 3, 5);
  const woodPBR = useRobloxPBRSurface('woodPlanks', '#8f5d38', 2, 2);
  const marblePBR = useRobloxPBRSurface('polishedMarble', '#e8edf5', 2, 2);

  const windowColor = isNight ? '#fde047' : '#93c5fd';
  const windowEmissive = isNight ? '#facc15' : '#000000';
  const windowEmissiveIntensity = isNight ? 1.8 : 0;

  return (
    <group>
      {/* Main road with wet asphalt PBR */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} receiveShadow>
        <planeGeometry args={[14, 40]} />
        <meshStandardMaterial {...asphaltPBR} />
      </mesh>

      {/* Road center dashed stripes */}
      {[-14, -10, -6, -2, 2, 6].map((z, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, z]}>
          <planeGeometry args={[0.28, 2.1]} />
          <meshStandardMaterial color="#facc15" roughness={0.5} />
        </mesh>
      ))}

      {/* Left & Right classic Roblox Stud sidewalks */}
      <mesh position={[-7.5, 0.14, -4]} receiveShadow>
        <boxGeometry args={[5, 0.28, 40]} />
        <meshStandardMaterial {...sidewalkPBR} />
      </mesh>
      <mesh position={[7.5, 0.14, -4]} receiveShadow>
        <boxGeometry args={[5, 0.28, 40]} />
        <meshStandardMaterial {...sidewalkPBR} />
      </mesh>

      {/* Left PBR Brick Building */}
      <group position={[-9.5, 5.5, -10]}>
        <mesh>
          <boxGeometry args={[5.5, 11, 7.5]} />
          <meshStandardMaterial {...brickRedPBR} />
        </mesh>
        {[-1.4, 1.4].map((wx) =>
          [1.6, -1.2, -3.4].map((wy, j) => (
            <mesh key={`${wx}_${j}`} position={[2.78, wy, wx]}>
              <boxGeometry args={[0.08, 1.35, 1.25]} />
              <meshStandardMaterial
                color={windowColor}
                emissive={windowEmissive}
                emissiveIntensity={windowEmissiveIntensity}
                roughness={0.2}
                metalness={0.35}
              />
            </mesh>
          )),
        )}
      </group>

      {/* Right PBR Brick Building */}
      <group position={[9.5, 6.2, -11]}>
        <mesh>
          <boxGeometry args={[5.5, 12.4, 7.5]} />
          <meshStandardMaterial {...brickBluePBR} />
        </mesh>
        {[-1.5, 1.5].map((wx) =>
          [2.4, -0.4, -3.2].map((wy, j) => (
            <mesh key={`${wx}_${j}`} position={[-2.78, wy, wx]}>
              <boxGeometry args={[0.08, 1.35, 1.25]} />
              <meshStandardMaterial
                color={isNight ? '#38bdf8' : '#bfdbfe'}
                emissive={isNight ? '#38bdf8' : '#000000'}
                emissiveIntensity={isNight ? 1.9 : 0}
                roughness={0.2}
                metalness={0.35}
              />
            </mesh>
          )),
        )}
      </group>

      {/* Center background Marble Monument Pedestal + Wood Bench */}
      <mesh position={[0, 0.45, -13]}>
        <boxGeometry args={[4.4, 0.9, 2.2]} />
        <meshStandardMaterial {...marblePBR} />
      </mesh>
      <mesh position={[-3.9, 0.55, -2.5]}>
        <boxGeometry args={[1.6, 0.48, 0.72]} />
        <meshStandardMaterial {...woodPBR} />
      </mesh>
    </group>
  );
};

/**
 * Engine V8 Look-Dev Showcase (`180` frames / `3.0s` @ `60 FPS`, `1080x1920`).
 * Frames 0-89: Sunny Dream PBR town + ProceduralLiveFace talking + birds + warm sun lens polish.
 * Frames 90-179: Cyber Night PBR town + neon streetlamp cones + smug/shocked live face + neon bloom.
 */
export const EngineV8LookDevDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const isNight = frame >= 90;
  const rmsArr = vo01Rms.rmsPerFrame;
  const mouthOpen = rmsArr[frame % rmsArr.length] ?? 0;

  const mood: LiveFaceMood = useMemo(() => {
    if (frame < 55) return 'happy';
    if (frame < 90) return 'smug';
    if (frame < 140) return 'shocked';
    return 'angry';
  }, [frame]);

  const eyeLook: [number, number] = useMemo(() => {
    const x = Math.sin(frame * 0.08) * 0.55;
    const y = Math.cos(frame * 0.05) * 0.25;
    return [x, y];
  }, [frame]);

  return (
    <AbsoluteFill style={{backgroundColor: isNight ? '#090d22' : '#87cefa'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 44, near: 0.03, far: 1500, position: [0, 3.35, 10.2]}}
      >
        <LookDevCamera isNight={isNight} />
        <CinemaAtmosphere
          preset={isNight ? 'cyberNight' : 'sunnyDream'}
          applyBackgroundColor
          volumetricShafts
        />
        <StudioEnvironmentIBL preset={isNight ? 'neonNight' : 'dayStudio'} />

        <PBRStreetStage isNight={isNight} />
        <LivingAmbientLayer preset={isNight ? 'nightTown' : 'sunnyTown'} />

        {/* Hero Actor with V8 ProceduralLiveFace + RMS Lip-Sync + Speech Gestures */}
        <RobloxSeedCharacter
          outfit={isNight ? 'Dark_Suit_Jacket' : 'Street_Hoodie_Green'}
          hair="Black_Messy_Anime"
          skinColor="#F2CCA8"
          pose={isNight ? 'fingerGuns' : 'wave'}
          position={[0, 0, 0]}
          rotation={[0, 0, 0]}
          useLiveFace
          liveFaceMood={mood}
          eyeLook={eyeLook}
          mouthOpen={mouthOpen}
          speechGestures
          socketAttachments={
            isNight
              ? [{socket: 'headTop', item: 'haloRing', scale: 1.0}]
              : [{socket: 'leftHand', item: 'coffeeMug', rotation: [-Math.PI / 2, 0, 0], offset: [0, 0.08, 0.1], scale: 1.15}]
          }
        />
        <GroundedShadow position={[0, 0, 0]} radius={1.25} opacity={0.42} />
        <FootstepDustPuffs position={[0, 0, 0]} stepEveryFrames={24} scale={0.9} />
      </ThreeCanvas>

      <LensPolishOverlay
        preset={isNight ? 'neonBloom' : 'warmSun'}
        sunPosPct={isNight ? [22, 18] : [78, 16]}
        intensity={0.9}
      />

      {/* Crisp Engine V8 Look-Dev Status Pill */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '14px 30px',
          borderRadius: 999,
          background: isNight ? 'rgba(15, 23, 42, 0.84)' : 'rgba(255, 255, 255, 0.86)',
          border: isNight ? '2px solid #38bdf8' : '2px solid #f59e0b',
          color: isNight ? '#e0f2fe' : '#0f172a',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontWeight: 900,
          fontSize: 30,
          letterSpacing: 1.2,
          boxShadow: '0 10px 28px rgba(0,0,0,0.28)',
          whiteSpace: 'nowrap',
        }}
      >
        {isNight ? 'ENGINE V8 • CYBER NIGHT + LIVE FACE' : 'ENGINE V8 • SUNNY PBR + LIVE FACE'}
      </div>
    </AbsoluteFill>
  );
};
