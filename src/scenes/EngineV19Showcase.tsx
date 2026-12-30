import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {CHANNEL_MASCOT} from '../components/ChannelMascot';
import {CinemaLensV19Overlay} from '../lighting/RealisticLightingV19';
import {RealisticTownWorldV19, type RealisticTownThemeV19} from '../locations/RealisticTownWorldV19';

const ShowcaseCam: React.FC<{
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov?: number;
}> = ({pos, lookAt, fov = 42}) => {
  const {camera} = useThree();
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  if ('fov' in camera) {
    (camera as unknown as {fov: number; updateProjectionMatrix: () => void}).fov = fov;
    (camera as unknown as {updateProjectionMatrix: () => void}).updateProjectionMatrix();
  }
  return null;
};

/**
 * Engine V19 Visual Verification & Showcase Composition (1080x1920 @ 60 FPS):
 * - Shot 1 (0..89): Winter Alpine Photorealistic Outdoor Street (car, curbs, mountains, clouds, gabled porch)
 * - Shot 2 (90..179): Lush Alpine Crisp Day Town Plaza (herringbone bricks, bakery, fair stall, pines)
 * - Shot 3 (180..269): Close-Up 1024px Realistic Facial Mimics Portrait (6 expressive moods + speech!)
 * - Shot 4 (270..359): Golden Hour Cinematic Street Lighting
 */
export const EngineV19Showcase: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const shot = frame < 90 ? 1 : frame < 180 ? 2 : frame < 270 ? 3 : 4;
  const theme: RealisticTownThemeV19 =
    shot === 1 ? 'winterAlpine' : shot === 4 ? 'goldenHour' : 'alpineCrisp';

  const camPos: [number, number, number] =
    shot === 1
      ? [3.6, 2.7, 12.2]
      : shot === 2
        ? [2.2, 4.2, 13.8]
        : shot === 3
          ? [0, 3.05, 8.6]
          : [-2.8, 3.2, 12.6];

  const camLook: [number, number, number] =
    shot === 1
      ? [-2.8, 4.2, -8.5]
      : shot === 2
        ? [-0.5, 4.8, -18]
        : shot === 3
          ? [0, 3.0, 0]
          : [1.5, 4.4, -14];

  return (
    <AbsoluteFill style={{backgroundColor: '#b9d4ee'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="soft"
        camera={{fov: 42, near: 0.1, far: 400}}
      >
        <ShowcaseCam pos={camPos} lookAt={camLook} fov={shot === 3 ? 34 : 44} />
        <RealisticTownWorldV19 frame={frame} theme={theme} showCars={shot !== 3} showFairStall />

        {shot === 3 ? (
          /* Close-up Portrait Showcase of Engine V19 1024px Realistic Expressive Mimics (properly spaced, zero clipping!) */
          <group position={[0, 0, 0]}>
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT}
              position={[-1.95, 0, 0.2]}
              rotation={[0, 0.22, 0]}
              pose="smugFold"
              mood="sideEye"
              mouthOpen={0.0}
              scale={1.0}
            />
            <ModernRobloxCharacter
              outfitPreset="chicDress"
              headwear="longWavyHair"
              hairColor="#b91c1c"
              primaryColor="#e11d48"
              secondaryColor="#ffffff"
              skinColor="#ffd2b0"
              feminineFace
              irisColor="#1d4ed8"
              position={[0, 0, 0.9]}
              rotation={[0, 0, 0]}
              pose="idle"
              mood="happy"
              mouthOpen={0.44}
              scale={1.04}
            />
            <ModernRobloxCharacter
              outfitPreset="streetHoodie"
              headwear="shortQuiff"
              primaryColor="#334155"
              secondaryColor="#0f172a"
              skinColor="#f5c69e"
              irisColor="#2e4a2b"
              position={[1.95, 0, 0.2]}
              rotation={[0, -0.22, 0]}
              pose="cower"
              mood="crying"
              mouthOpen={0.05}
              scale={1.0}
            />
          </group>
        ) : (
          /* Outdoor Living Town Actors (ZERO treadmill — walking actors physically translate!) */
          <group>
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT}
              position={[0.8, 0, 3.2 - (frame % 90) * 0.055]}
              rotation={[0, Math.PI, 0]}
              pose="walk"
              mood="happy"
              mouthOpen={0.32}
            />
            <ModernRobloxCharacter
              outfitPreset="chicDress"
              headwear="highPonytail"
              hairColor="#3b2618"
              primaryColor="#ec4899"
              secondaryColor="#ffffff"
              skinColor="#ffd4b2"
              feminineFace
              position={[6.8, 0, 0.8]}
              rotation={[0, -0.6, 0]}
              pose="talk"
              mood="laugh"
              mouthOpen={0.4}
            />
            <ModernRobloxCharacter
              outfitPreset="streetHoodie"
              headwear="starBeanie"
              primaryColor="#1e40af"
              secondaryColor="#0f172a"
              skinColor="#f4c29a"
              position={[-6.8, 0, -4.5]}
              rotation={[0, 0.7, 0]}
              pose="smugFold"
              mood="sideEye"
            />
          </group>
        )}
      </ThreeCanvas>
      <CinemaLensV19Overlay
        mood={
          theme === 'winterAlpine'
            ? 'winterAlpineDay'
            : theme === 'goldenHour'
              ? 'goldenHour'
              : 'alpineCrispDay'
        }
      />
    </AbsoluteFill>
  );
};
