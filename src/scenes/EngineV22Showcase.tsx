import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {BlenderRobloxCharacterV22} from '../components/BlenderRobloxCharacterV22';
import {
  BlenderHomeInteriorV22,
  BlenderTownPlazaV22,
} from '../locations/BlenderWorldsV22';
import {
  BlenderCameraDirectorV22,
  type BlenderShotSpecV22,
} from '../camera/BlenderCameraV22';
import {BlenderPostPipelineV22} from '../shaders/BlenderPostPipelineV22';

export const ENGINE_V22_SHOWCASE_FPS = 60;
export const ENGINE_V22_SHOWCASE_DURATION = 480; // 8.0s @ 60fps

const SHOTS_V22: BlenderShotSpecV22[] = [
  // Shot 1 (0..120): Intimate 3/4 Open-Window Portrait framing Hero, Red Curtains, Potted Flower & Lush Flower Hills!
  {
    startFrame: 0,
    endFrame: 120,
    posStart: [-2.35, 3.35, 5.2],
    posEnd: [-1.75, 3.4, 4.4],
    lookStart: [0.05, 3.05, -2.5],
    lookEnd: [0.05, 3.1, -2.5],
    fovStart: 54,
    fovEnd: 50,
    handheld: 0.02,
  },
  // Shot 2 (120..240): Cozy Dining Table Foreground Depth Shot framing Pancakes, Teapot, Bread, Pine Freshener & Wallpaper!
  {
    startFrame: 120,
    endFrame: 240,
    posStart: [0.65, 3.9, 7.6],
    posEnd: [-0.25, 3.65, 6.8],
    lookStart: [0.0, 2.95, 0.2],
    lookEnd: [0.0, 3.0, 0.2],
    fovStart: 56,
    fovEnd: 52,
    handheld: 0.02,
  },
  // Shot 3 (240..360): Grand Golden-Roof Mansion Red Carpet Wide Hero Group + Palm Trees & Crisp Shadows!
  {
    startFrame: 240,
    endFrame: 360,
    posStart: [0.0, 3.3, 14.2],
    posEnd: [0.3, 3.5, 11.4],
    lookStart: [0.0, 3.1, -2.5],
    lookEnd: [0.0, 3.3, -3.5],
    fovStart: 60,
    fovEnd: 56,
    handheld: 0.025,
  },
  // Shot 4 (360..480): Dramatic Low-Angle Over-the-Shoulder Walk toward "NEVER LEAVE THIS TOWN." Warning Gate!
  {
    startFrame: 360,
    endFrame: 480,
    posStart: [-2.4, 2.3, 1.8],
    posEnd: [-1.8, 2.7, 5.6],
    lookStart: [0.0, 6.2, 16.5],
    lookEnd: [0.0, 7.4, 17.0],
    fovStart: 66,
    fovEnd: 62,
    roll: -0.025,
    handheld: 0.03,
  },
];

const WorldV22Showcase: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const isInterior = frame < 240;
  const isTableShot = frame >= 120 && frame < 240;
  const isOtsWalk = frame >= 360;

  const talkMouth = Math.max(0, Math.sin(frame * 0.26) * 0.45 + 0.32);

  // Physical forward walk toward the warning gate in Shot 4 (ZERO treadmill walking!)
  const walkProg = isOtsWalk ? (frame - 360) / 120 : 0;
  const walkZ = interpolate(walkProg, [0, 1], [6.0, 11.4]);

  return (
    <>
      <BlenderCameraDirectorV22 frame={frame} fps={fps} shots={SHOTS_V22} />

      {/* Real GPU EffectComposer + UnrealBloomPass (strictly HDR threshold 1.08 so whites NEVER blow out!) + BlenderGradeShaderV22 */}
      <BlenderPostPipelineV22
        bloomStrength={isInterior ? 0.2 : 0.16}
        bloomThreshold={1.08}
        saturation={1.16}
        contrast={1.08}
        sharpen={0.26}
        vignette={0.12}
      />

      {isInterior ? (
        <>
          <BlenderHomeInteriorV22 frame={frame} />

          {/* Shot 1: Hero standing proudly on the star rug in front of the sunlit open window! */}
          {!isTableShot && (
            <BlenderRobloxCharacterV22
              outfit="starHeroTee"
              hairStyle="spikyHero"
              shirtColor="#1d74f5"
              pantsColor="#273549"
              accentColor="#fbbf24"
              shoeColor="#dc2626"
              hairColor="#6b3a1e"
              position={[0, 0, -1.6]}
              rotation={[0, 0.28, 0]}
              pose="windowAdmire"
              mood="happy"
              mouthOpen={0.18}
            />
          )}

          {/* Shot 2: Hero leaning over gingham dining table with pancakes & friend cooking behind! */}
          {isTableShot && (
            <>
              <BlenderRobloxCharacterV22
                outfit="starHeroTee"
                hairStyle="spikyHero"
                shirtColor="#1d74f5"
                pantsColor="#273549"
                accentColor="#fbbf24"
                shoeColor="#dc2626"
                hairColor="#6b3a1e"
                position={[-0.45, 0, 0.72]}
                rotation={[0, 0.08, 0]}
                pose="tableLean"
                mood="hype"
                mouthOpen={talkMouth}
              />
              <BlenderRobloxCharacterV22
                outfit="streetJacket"
                hairStyle="slickQuiff"
                shirtColor="#78350f"
                pantsColor="#1e293b"
                accentColor="#38bdf8"
                shoeColor="#111827"
                hairColor="#271c15"
                position={[2.45, 0, -1.2]}
                rotation={[0, Math.PI * 0.85, 0]}
                pose="idle"
                mood="chill"
                phaseOffset={1.2}
              />
            </>
          )}
        </>
      ) : (
        <>
          <BlenderTownPlazaV22 frame={frame} />

          {/* Shot 3: 4 Vibrant Blender Roblox Characters on the Gold-Trimmed Red Carpet! */}
          {!isOtsWalk && (
            <>
              <BlenderRobloxCharacterV22
                outfit="richSuit"
                hairStyle="topHatRich"
                shirtColor="#0284c7"
                pantsColor="#1e3a8a"
                accentColor="#facc15"
                shoeColor="#111827"
                hairColor="#475569"
                position={[-2.05, 0, 1.8]}
                rotation={[0, 0.1, 0]}
                pose="excitedWave"
                mood="proud"
                phaseOffset={0.1}
              />
              <BlenderRobloxCharacterV22
                outfit="goldChainTee"
                hairStyle="coolShadesBob"
                shirtColor="#eab308"
                pantsColor="#1e3a8a"
                accentColor="#f59e0b"
                shoeColor="#16a34a"
                skinColor="#d99e73"
                hairColor="#eab308"
                position={[2.05, 0, 1.4]}
                rotation={[0, -0.08, 0]}
                pose="danceGroove"
                mood="smug"
                phaseOffset={0.7}
              />
              <BlenderRobloxCharacterV22
                outfit="cuteCardigan"
                hairStyle="layeredBob"
                shirtColor="#ec4899"
                pantsColor="#1d4ed8"
                accentColor="#fbbf24"
                shoeColor="#f43f5e"
                hairColor="#b45309"
                feminineFace
                position={[-4.8, 0, -1.2]}
                rotation={[0, 0.24, 0]}
                pose="celebrateJump"
                mood="laugh"
                phaseOffset={1.3}
              />
              <BlenderRobloxCharacterV22
                outfit="starHeroTee"
                hairStyle="spikyHero"
                shirtColor="#dc2626"
                pantsColor="#1d4ed8"
                accentColor="#facc15"
                shoeColor="#111827"
                hairColor="#5c2e0e"
                position={[4.8, 0, -1.2]}
                rotation={[0, -0.24, 0]}
                pose="excitedWave"
                mood="hype"
                phaseOffset={1.9}
              />
            </>
          )}

          {/* Shot 4: Over-the-Shoulder Physically Walking Pair Approaching the Warning Gate! */}
          {isOtsWalk && (
            <>
              <BlenderRobloxCharacterV22
                outfit="starHeroTee"
                hairStyle="spikyHero"
                shirtColor="#1d74f5"
                pantsColor="#273549"
                accentColor="#fbbf24"
                shoeColor="#dc2626"
                hairColor="#6b3a1e"
                position={[-1.15, 0, walkZ]}
                rotation={[0, 0, 0]}
                pose="walk"
                mood="curious"
              />
              <BlenderRobloxCharacterV22
                outfit="cuteCardigan"
                hairStyle="layeredBob"
                shirtColor="#2563eb"
                pantsColor="#ec4899"
                accentColor="#facc15"
                shoeColor="#dc2626"
                hairColor="#b45309"
                feminineFace
                position={[1.15, 0, walkZ - 1.3]}
                rotation={[0, 0, 0]}
                pose="walk"
                mood="worried"
                phaseOffset={0.8}
              />
            </>
          )}
        </>
      )}
    </>
  );
};

export const EngineV22Showcase: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#050814'}}>
      <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={0.34} loop />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 50, near: 0.05, far: 1200, position: [-1.75, 3.05, 3.4]}}
      >
        <WorldV22Showcase />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
