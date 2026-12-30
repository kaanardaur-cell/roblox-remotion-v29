import React, {useLayoutEffect} from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import cuesData from '../data/rainbow-color-town-cues.json';
import {RobloxTown, type TownMood} from '../scene/RobloxTown';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';

export const RAINBOW_COLOR_TOWN_DURATION = cuesData.durationInFrames;
const CAPTIONS = cuesData.captions as CaptionCue[];

interface ShotCamera {
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

const CameraController: React.FC<ShotCamera> = ({pos, lookAt, fov}) => {
  const {camera, gl, scene} = useThree();
  useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    if ('fov' in camera && typeof camera.fov === 'number') {
      (camera as {fov: number}).fov = fov;
    }
    camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    camera.updateProjectionMatrix();
    gl.render(scene, camera);
  }, [camera, gl, scene, pos[0], pos[1], pos[2], lookAt[0], lookAt[1], lookAt[2], fov]);
  return null;
};

function lerp(a: number, b: number, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return a + (b - a) * c;
}

/** Studded 3D Roblox toy block with optional emissive glow. */
const ToyBlock: React.FC<{
  color: string;
  position: [number, number, number];
  size?: number;
  rotY?: number;
  glow?: number;
}> = ({color, position, size = 1.2, rotY = 0, glow = 0.12}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[size, size, size]} />
      <NoiseMaterial
        kind="studs"
        color={color}
        repeat={[2, 2]}
        bumpScale={0.1}
        roughness={0.35}
        emissive={color}
        emissiveIntensity={glow}
      />
    </mesh>
    {/* Classic Roblox top studs */}
    {[-0.28, 0.28].map((sx) =>
      [-0.28, 0.28].map((sz) => (
        <mesh
          key={`${sx}_${sz}`}
          position={[sx * size, size * 0.56, sz * size]}
          castShadow
        >
          <cylinderGeometry args={[size * 0.14, size * 0.14, size * 0.14, 12]} />
          <NoiseMaterial kind="studs" color={color} roughness={0.35} />
        </mesh>
      )),
    )}
  </group>
);

const RAINBOW_COLORS = ['#ff4d6d', '#ff9f1c', '#ffd43b', '#38d399', '#38bdf8', '#a855f7'];

export const RainbowColorTown: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();

  const mood: TownMood = frame >= 351 ? 'golden' : 'day';

  // Fast 1.5-3.5s camera cuts aligned to beatTimings + active-speaker framing
  let cam: ShotCamera = {pos: [0, 4.4, 7.6], lookAt: [0, 2.8, -5.8], fov: 48};

  if (frame < 68) {
    // Beat 1: Hook — wide sunny plaza with 2 kids & rainbow pedestals
    const t = frame / 68;
    cam = {
      pos: [lerp(-0.5, 0.4, t), lerp(4.6, 4.2, t), lerp(8.2, 7.6, t)],
      lookAt: [0, 2.8, -5.8],
      fov: 54,
    };
  } else if (frame < 117) {
    // Beat 2: Active-speaker kid_a (left) + Red & Yellow blocks jumping
    const t = (frame - 68) / 49;
    cam = {
      pos: [lerp(-3.4, -2.4, t), 3.6, 1.8],
      lookAt: [-2.6, 2.5, -5.8],
      fov: 46,
    };
  } else if (frame < 164) {
    // Beat 3: Reveal 1 — Giant Orange block pops in center!
    const t = (frame - 117) / 47;
    cam = {
      pos: [lerp(0.5, -0.3, t), lerp(3.8, 4.2, t), lerp(5.2, 6.4, t)],
      lookAt: [0, 2.6, -5.8],
      fov: 48,
    };
  } else if (frame < 210) {
    // Beat 4: Active-speaker kid_b (right) + Blue & Yellow spinning
    const t = (frame - 164) / 46;
    cam = {
      pos: [lerp(3.4, 2.4, t), 3.6, 1.8],
      lookAt: [2.6, 2.5, -5.8],
      fov: 46,
    };
  } else if (frame < 261) {
    // Beat 5: Reveal 2 — Giant Green block pops in center!
    const t = (frame - 210) / 51;
    cam = {
      pos: [lerp(-0.4, 0.4, t), lerp(3.7, 4.3, t), lerp(5.0, 6.5, t)],
      lookAt: [0, 2.6, -5.8],
      fov: 48,
    };
  } else if (frame < 304) {
    // Beat 6: Active-speaker kid_a (left) — Red & Blue puzzle question
    const t = (frame - 261) / 43;
    cam = {
      pos: [lerp(-3.1, -2.2, t), 3.5, 1.6],
      lookAt: [-2.4, 2.6, -5.8],
      fov: 46,
    };
  } else if (frame < 351) {
    // Beat 7: Reveal 3 — Giant Purple crystal block pops!
    const t = (frame - 304) / 47;
    cam = {
      pos: [0, lerp(3.5, 4.4, t), lerp(4.8, 6.6, t)],
      lookAt: [0, 2.7, -5.8],
      fov: 48,
    };
  } else {
    // Beat 8-9: Golden Finale — 4 kids cheering around 3D Rainbow Arch
    const t = (frame - 351) / Math.max(1, RAINBOW_COLOR_TOWN_DURATION - 351);
    cam = {
      pos: [Math.sin(t * Math.PI) * 0.6, lerp(4.4, 5.0, t), lerp(8.0, 8.2, t)],
      lookAt: [0, 3.2, -6.0],
      fov: 58,
    };
  }

  // Block animation states for each mixing pair
  const mix1Prog = interpolate(frame, [68, 117], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const mix1Reveal = spring({frame: Math.max(0, frame - 117), fps, config: {damping: 10, stiffness: 160}});

  const mix2Prog = interpolate(frame, [164, 210], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const mix2Reveal = spring({frame: Math.max(0, frame - 210), fps, config: {damping: 10, stiffness: 160}});

  const mix3Prog = interpolate(frame, [261, 304], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const mix3Reveal = spring({frame: Math.max(0, frame - 304), fps, config: {damping: 10, stiffness: 160}});

  const finaleSpring = spring({frame: Math.max(0, frame - 351), fps, config: {damping: 12, stiffness: 140}});

  return (
    <AbsoluteFill style={{backgroundColor: '#87cefa'}}>
      <Audio src={staticFile('audio/rainbow-color-town.wav')} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{position: cam.pos, fov: cam.fov}}
        gl={{antialias: true}}
      >
        <CameraController pos={cam.pos} lookAt={cam.lookAt} fov={cam.fov} />
        <RobloxTown mood={mood} hideSigns={true} showLawBillboard={false} />

        {/* Characters spaced >= 3.2 units apart (zero clipping!) */}
        {frame < 351 ? (
          <group>
            <RobloxSeedCharacter
              outfit="School_Cardigan"
              hair="Brown_Floof"
              face={
                frame >= 117 && frame < 164
                  ? 'bigSmile'
                  : frame >= 261 && frame < 304
                    ? 'woah'
                    : 'happy'
              }
              skinColor="#F5DEC9"
              pose={
                frame >= 68 && frame < 117
                  ? 'talk'
                  : frame >= 117 && frame < 164
                    ? 'wave'
                    : frame >= 261 && frame < 304
                      ? 'talk'
                      : 'wave'
              }
              position={[-2.7, 0.2, -5.8]}
              rotation={[0, 0.28, 0]}
            />
            <RobloxSeedCharacter
              outfit="School_Blazer_Girl"
              hair="Cute_Girl"
              face={
                frame >= 210 && frame < 261
                  ? 'laugh'
                  : frame >= 304
                    ? 'bigSmile'
                    : 'happy'
              }
              skinColor="#F2CCA8"
              pose={
                frame >= 164 && frame < 210
                  ? 'talk'
                  : frame >= 210
                    ? 'wave'
                    : 'idle'
              }
              phaseOffset={0.6}
              position={[2.7, 0.2, -5.8]}
              rotation={[0, -0.28, 0]}
            />
          </group>
        ) : (
          /* Finale: 4 kids spaced 3.2 units apart */
          <group>
            <RobloxSeedCharacter
              outfit="School_Cardigan"
              hair="Brown_Floof"
              face="bigSmile"
              skinColor="#F5DEC9"
              pose="wave"
              position={[-4.8, 0.2, -5.6]}
              rotation={[0, 0.3, 0]}
            />
            <RobloxSeedCharacter
              outfit="Street_Hoodie_Green"
              hair="Black_Messy_Anime"
              face="laugh"
              skinColor="#E6B891"
              pose="wave"
              phaseOffset={0.3}
              position={[-1.6, 0.2, -5.2]}
              rotation={[0, 0.1, 0]}
            />
            <RobloxSeedCharacter
              outfit="School_Blazer_Girl"
              hair="Cute_Girl"
              face="bigSmile"
              skinColor="#F2CCA8"
              pose="wave"
              phaseOffset={0.6}
              position={[1.6, 0.2, -5.2]}
              rotation={[0, -0.1, 0]}
            />
            <RobloxSeedCharacter
              outfit="Casual_Bacon_Jacket"
              hair="Blonde_Bob"
              face="yeah"
              skinColor="#F7E06E"
              pose="wave"
              phaseOffset={0.9}
              position={[4.8, 0.2, -5.6]}
              rotation={[0, -0.3, 0]}
            />
          </group>
        )}

        {/* Center Display Pedestal */}
        <mesh position={[0, 0.45, -5.8]} castShadow receiveShadow>
          <cylinderGeometry args={[1.9, 2.2, 0.5, 24]} />
          <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[2, 1]} roughness={0.5} />
        </mesh>

        {/* Hook (0..67): 3 colorful starter blocks */}
        {frame < 68 && (
          <group>
            <ToyBlock color="#ff4d6d" position={[-1.3, 1.3 + Math.abs(Math.sin(frame * 0.18)) * 0.5, -5.8]} size={1.0} rotY={frame * 0.04} />
            <ToyBlock color="#ffd43b" position={[0, 1.5 + Math.abs(Math.sin(frame * 0.18 + 1)) * 0.5, -5.8]} size={1.05} rotY={-frame * 0.04} />
            <ToyBlock color="#38bdf8" position={[1.3, 1.3 + Math.abs(Math.sin(frame * 0.18 + 2)) * 0.5, -5.8]} size={1.0} rotY={frame * 0.04} />
          </group>
        )}

        {/* Mix 1 (68..116): Red + Yellow hop together */}
        {frame >= 68 && frame < 117 && (
          <group>
            <ToyBlock
              color="#ff4d6d"
              position={[lerp(-1.4, -0.35, mix1Prog), 1.35 + Math.sin(mix1Prog * Math.PI) * 1.4, -5.8]}
              size={1.05}
              rotY={mix1Prog * 3.0}
            />
            <ToyBlock
              color="#ffd43b"
              position={[lerp(1.4, 0.35, mix1Prog), 1.35 + Math.sin(mix1Prog * Math.PI) * 1.4, -5.8]}
              size={1.05}
              rotY={-mix1Prog * 3.0}
            />
          </group>
        )}

        {/* Reveal 1 (117..163): Giant glowing ORANGE block */}
        {frame >= 117 && frame < 164 && (
          <ToyBlock
            color="#ff9f1c"
            position={[0, 1.7 + Math.sin(frame * 0.2) * 0.25, -5.8]}
            size={1.85 * Math.max(0.1, mix1Reveal)}
            rotY={frame * 0.06}
            glow={0.35}
          />
        )}

        {/* Mix 2 (164..209): Blue + Yellow orbit */}
        {frame >= 164 && frame < 210 && (
          <group>
            <ToyBlock
              color="#38bdf8"
              position={[Math.cos(mix2Prog * Math.PI * 2) * (1.2 * (1 - mix2Prog * 0.7)), 1.6 + mix2Prog * 0.6, -5.8 + Math.sin(mix2Prog * Math.PI * 2) * 0.8]}
              size={1.05}
              rotY={frame * 0.08}
            />
            <ToyBlock
              color="#ffd43b"
              position={[-Math.cos(mix2Prog * Math.PI * 2) * (1.2 * (1 - mix2Prog * 0.7)), 1.6 + mix2Prog * 0.6, -5.8 - Math.sin(mix2Prog * Math.PI * 2) * 0.8]}
              size={1.05}
              rotY={-frame * 0.08}
            />
          </group>
        )}

        {/* Reveal 2 (210..260): Giant glowing GREEN block */}
        {frame >= 210 && frame < 261 && (
          <ToyBlock
            color="#38d399"
            position={[0, 1.7 + Math.sin(frame * 0.2) * 0.25, -5.8]}
            size={1.85 * Math.max(0.1, mix2Reveal)}
            rotY={frame * 0.06}
            glow={0.35}
          />
        )}

        {/* Mix 3 (261..303): Red + Blue bounce */}
        {frame >= 261 && frame < 304 && (
          <group>
            <ToyBlock
              color="#ff4d6d"
              position={[lerp(-1.4, -0.35, mix3Prog), 1.35 + Math.abs(Math.sin(mix3Prog * Math.PI * 2)) * 1.1, -5.8]}
              size={1.05}
              rotY={mix3Prog * 3.5}
            />
            <ToyBlock
              color="#38bdf8"
              position={[lerp(1.4, 0.35, mix3Prog), 1.35 + Math.abs(Math.sin(mix3Prog * Math.PI * 2)) * 1.1, -5.8]}
              size={1.05}
              rotY={-mix3Prog * 3.5}
            />
          </group>
        )}

        {/* Reveal 3 (304..350): Giant glowing PURPLE block */}
        {frame >= 304 && frame < 351 && (
          <ToyBlock
            color="#a855f7"
            position={[0, 1.7 + Math.sin(frame * 0.22) * 0.28, -5.8]}
            size={1.9 * Math.max(0.1, mix3Reveal)}
            rotY={frame * 0.07}
            glow={0.4}
          />
        )}

        {/* Finale (351..480): 3D Rainbow Arch of 6 glowing Roblox blocks */}
        {frame >= 351 && (
          <group>
            {RAINBOW_COLORS.map((col, idx) => {
              const ang = lerp(Math.PI * 0.85, Math.PI * 0.15, idx / (RAINBOW_COLORS.length - 1));
              const rad = 3.2 * Math.max(0.1, finaleSpring);
              const bx = Math.cos(ang) * rad;
              const by = 2.9 + Math.sin(ang) * rad + Math.sin(frame * 0.15 + idx) * 0.16;
              return (
                <ToyBlock
                  key={col}
                  color={col}
                  position={[bx, by, -6.5]}
                  size={0.95}
                  rotY={frame * 0.04 + idx * 0.4}
                  glow={0.32}
                />
              );
            })}
          </group>
        )}
      </ThreeCanvas>

      <ShortsHUD captions={CAPTIONS} />
    </AbsoluteFill>
  );
};
