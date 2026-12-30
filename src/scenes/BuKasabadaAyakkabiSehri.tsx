import React, {useMemo} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import manifestData from '../../public/audio/ayakkabi_sehri_tr/manifest.json';
import voRmsData from '../../public/audio/ayakkabi_sehri_tr/vo_rms.json';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import type {ModernFaceMood} from '../components/ModernVectorFace';
import type {PoseName} from '../animation/poses';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {
  BuntingString3D,
  Campfire3D,
  DetailedBackpack3D,
  DetailedStorybookHouse3D,
  GiantBrownBoot3D,
  GiantSoupCauldron3D,
  NinePortraitGalleryInterior3D,
  NinesPurpleHouse3D,
  RibbonedGiftBox3D,
  RichRimMansion3D,
  ShoeValleyBackdrop3D,
  SoftStinkClouds3D,
  StreetLamp3D,
  WildflowerCluster3D,
  getBootLeatherTex,
  getCheckeredTex,
  getExclamationSignTex,
  getForbiddenSignTex,
  getGoldMarbleFloorTex,
  getMiniHouseWallTex,
  getPlazaBrickTex,
  getRedWhiteStripeTex,
  getShoelaceTex,
  getStripedWallpaperTex,
  getTwoShoesSepiaPhotoTex,
} from '../locations/GiantShoeWorld3D';

interface Seg {
  id: string;
  text: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

const MANIFEST = manifestData as {
  fps: number;
  totalSec: number;
  totalFrames: number;
  segments: Seg[];
};
const VO_RMS = voRmsData as number[];

export const BU_KASABADA_AYAKKABI_SEHRI_FPS = 60;
export const BU_KASABADA_AYAKKABI_SEHRI_DURATION = MANIFEST.totalFrames;

function detHash(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}
function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
function lerp(a: number, b: number, t: number): number {
  const k = clamp(t, 0, 1);
  return a + (b - a) * k;
}
function easeInOut(t: number): number {
  const k = clamp(t, 0, 1);
  return k * k * (3 - 2 * k);
}

const ShoeCam: React.FC<{
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov?: number;
}> = ({pos, lookAt, fov = 48}) => {
  const {camera} = useThree();
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  if ('fov' in camera) {
    (camera as unknown as {fov: number; updateProjectionMatrix: () => void}).fov = fov;
    (camera as unknown as {updateProjectionMatrix: () => void}).updateProjectionMatrix();
  }
  return null;
};

/** Protagonist Emir (blue star shirt, brown hair, red-soled sneakers + optional orange backpack) */
const EmirActor: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  pose?: PoseName;
  mood?: ModernFaceMood;
  mouthOpen?: number;
  scale?: number;
  withBackpack?: boolean;
}> = ({
  position,
  rotation = [0, 0, 0],
  pose = 'idle',
  mood = 'happy',
  mouthOpen = 0,
  scale = 1,
  withBackpack = false,
}) => (
  <group position={position} rotation={rotation}>
    <GroundedShadow position={[0, 0, 0]} radius={1.0 * scale} opacity={0.38} />
    <ModernRobloxCharacter
      outfitPreset="casualTee"
      headwear="messyNoGlasses"
      hairColor="#6b4226"
      primaryColor="#2563eb"
      secondaryColor="#1e3a5f"
      accentColor="#facc15"
      skinColor="#f4cba3"
      chestPrint="★"
      pose={pose}
      mood={mood}
      mouthOpen={mouthOpen}
      scale={scale}
    />
    {withBackpack && <DetailedBackpack3D position={[0, 2.35 * scale, -0.52 * scale]} scale={scale} />}
  </group>
);

/** Nine (white bun hair, purple dress + white apron!) */
const NineActor: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  pose?: PoseName;
  mood?: ModernFaceMood;
  mouthOpen?: number;
  scale?: number;
}> = ({position, rotation = [0, 0, 0], pose = 'idle', mood = 'happy', mouthOpen = 0, scale = 1}) => (
  <group position={position} rotation={rotation}>
    <GroundedShadow position={[0, 0, 0]} radius={1.0 * scale} opacity={0.38} />
    <ModernRobloxCharacter
      outfitPreset="chicDress"
      headwear="grandmaBun"
      hairColor="#e2e8f0"
      primaryColor="#7c3aed"
      secondaryColor="#ffffff"
      accentColor="#ffffff"
      skinColor="#f6d1b0"
      feminineFace
      pose={pose}
      mood={mood}
      mouthOpen={mouthOpen}
      scale={scale}
    />
  </group>
);

/** Animated soft layered green stink clouds + flies */
const GreenStinkFumes: React.FC<{position: [number, number, number]; frame: number; scale?: number}> = ({
  position,
  frame,
  scale = 1,
}) => <SoftStinkClouds3D position={position} frame={frame} scale={scale} />;

/** Crisp Reference-Style Bold Yellow Captions with Dynamic Spring-Pop (Safe Area — zero foot overlap!) */
const ShoeTownCaptions: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const active = useMemo(
    () => MANIFEST.segments.find((s) => frame >= s.startFrame && frame <= s.endFrame) ?? null,
    [frame],
  );
  if (!active) return null;
  const words = active.text.split(/\s+/).filter(Boolean);
  const segDur = Math.max(1, active.endFrame - active.startFrame);
  const progress = clamp((frame - active.startFrame) / segDur, 0, 0.999);
  const idx = Math.floor(progress * words.length);
  const pairStartIdx = idx % 2 === 1 ? idx - 1 : idx;
  const pairFrame = active.startFrame + Math.floor((pairStartIdx / words.length) * segDur);
  const pop = spring({
    frame: Math.max(0, frame - pairFrame),
    fps,
    config: {damping: 12, stiffness: 320},
  });
  const scale = 0.86 + pop * 0.14;
  const word = words[idx] ?? '';
  const prevWord = idx > 0 ? words[idx - 1] : '';
  const display = idx % 2 === 1 && prevWord ? `${prevWord} ${word}` : word;

  return (
    <div
      style={{
        position: 'absolute',
        left: 44,
        right: 44,
        bottom: 215,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontFamily: '"Arial Black", "Montserrat", sans-serif',
          fontSize: 64,
          fontWeight: 900,
          color: '#facc15',
          textAlign: 'center',
          lineHeight: 1.08,
          transform: `scale(${scale})`,
          WebkitTextStroke: '4.2px #090d16',
          textShadow: '0 8px 22px rgba(0,0,0,0.88)',
        }}
      >
        {display}
      </div>
    </div>
  );
};

/**
 * 1:1 Turkish 3D Recreation of "In This Town, Everybody Lives Inside The Same Shoe" (`DgztbyqNZlA`)
 * V2 Overhaul: Wide cinematic unobstructed cameras, handcrafted DetailedStorybookHouse3D architecture,
 * RichRimMansion3D with palms & gold-grout marble, windowed canyon towers, zero visual clipping!
 */
export const BuKasabadaAyakkabiSehri: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const rms = VO_RMS[Math.min(VO_RMS.length - 1, Math.max(0, frame))] ?? 0;

  const brickTex = useMemo(() => getPlazaBrickTex(10, 10), []);
  const leatherTex = useMemo(() => getBootLeatherTex(4, 3), []);
  const laceTex = useMemo(() => getShoelaceTex(1, 7), []);
  const miniWallTex = useMemo(() => getMiniHouseWallTex(), []);
  const signTex = useMemo(() => getForbiddenSignTex(), []);
  const sepiaTex = useMemo(() => getTwoShoesSepiaPhotoTex(), []);
  const goldMarbleTex = useMemo(() => getGoldMarbleFloorTex(7, 7), []);
  const rwStripeTex = useMemo(() => getRedWhiteStripeTex(6), []);
  const exclamTex = useMemo(() => getExclamationSignTex(), []);
  const kitchenWallTex = useMemo(() => getStripedWallpaperTex('#eff6ff', '#bfdbfe', 6, 1), []);
  const redCheckTex = useMemo(() => getCheckeredTex('#ef4444', '#ffffff', 5, 5), []);

  let camPos: [number, number, number] = [0, 12, 32];
  let camLook: [number, number, number] = [0, 8, 0];
  let camFov = 48;

  if (frame < 185) {
    // Shot 1: WIDE establishing shot of ENTIRE Giant Boot in lush valley -> swooping up over collar into 420-house canyon!
    const t = easeInOut(frame / 184);
    camPos = [lerp(62, 16, t), lerp(32, 52, t), lerp(64, 34, t)];
    camLook = [0, lerp(11, 14, t), lerp(6, 0, t)];
    camFov = 52;
  } else if (frame < 450) {
    // Shot 2: Lively campfire history scene with gentle dynamic orbit -> pulling up as cottages pop in!
    if (frame < 260) {
      const t = easeInOut((frame - 185) / 75);
      camPos = [lerp(-2.2, 2.2, t), lerp(8.4, 6.2, t), lerp(12.2, 10.6, t)];
      camLook = [0, 3.0, -2.5];
      camFov = 54;
    } else if (frame < 365) {
      const t = easeInOut((frame - 260) / 105);
      camPos = [lerp(2.2, -2.8, t), lerp(6.2, 10.5, t), lerp(10.6, 12.8, t)];
      camLook = [0, 3.8, -2.0];
      camFov = 56;
    } else {
      const t = easeInOut((frame - 365) / 85);
      camPos = [0, lerp(11.5, 44.0, t), lerp(8.5, 9.5, t)];
      camLook = [0, lerp(10.0, 14.5, t), -14.0];
      camFov = 58;
    }
  } else if (frame < 595) {
    // Shot 3: High Shoelace Wooden Bridge Traffic Jam Between Twin House-Covered Boot Walls!
    const t = (frame - 450) / 144;
    camPos = [lerp(-0.5, 0.5, t), 6.8, lerp(13.8, 9.6, t)];
    camLook = [0, 2.4, -14];
    camFov = 54;
  } else if (frame < 772) {
    // Shot 4: Open Cobblestone Floor WIDE Tilt-Up along Ridiculous 10-Story Crooked Stacked Tower (ZERO camera clipping!)
    const t = easeInOut((frame - 595) / 176);
    camPos = [0, lerp(3.8, 8.5, t), 14.2];
    camLook = [0, lerp(4.8, 23.5, t), -4.5];
    camFov = 56;
  } else if (frame < 926) {
    // Shot 5: WIDE Establishing Shot of Emir's Heel Neighborhood — shows Emir's full blue-roofed house, balcony, neighbor houses, overhead stilts & curved brown shoe heel wall!
    const t = easeInOut((frame - 772) / 153);
    camPos = [lerp(1.4, 0.0, t), lerp(5.4, 5.8, t), lerp(16.8, 13.6, t)];
    camLook = [0, 4.6, -2.5];
    camFov = 50;
  } else if (frame < 1101) {
    // Shot 6: WIDE Rich People's Golden Rim Villas — shows ALL 4 rich chars, red carpet, gold-grout marble, grand columned mansion, palms & striped umbrellas!
    const t = easeInOut((frame - 926) / 174);
    camPos = [0, lerp(5.2, 4.2, t), lerp(16.2, 13.2, t)];
    camLook = [0, 4.4, -3.5];
    camFov = 52;
  } else if (frame < 1196) {
    // Shot 7: Heel Street with Emir Disgusted + Green Stink Fumes + Full Heel Houses Visible Behind!
    const t = (frame - 1101) / 94;
    camPos = [lerp(-1.5, 0.8, t), 3.6, 12.2];
    camLook = [0, 3.2, -1.5];
    camFov = 48;
  } else if (frame < 1295) {
    // Shot 8: Emir's Cozy Kitchen — wider shot showing Mom, Dad, Emir, pancakes, teapot, mugs & shelves UNCROPPED!
    const t = easeInOut((frame - 1196) / 98);
    camPos = [0, lerp(4.0, 3.6, t), lerp(10.2, 8.8, t)];
    camLook = [0, 2.75, 0.2];
    camFov = 50;
  } else if (frame < 1522) {
    // Shot 9: Nine's Purple-Roofed House & Bustling Plaza
    if (frame < 1375) {
      const t = (frame - 1295) / 80;
      camPos = [0, 3.8, lerp(16.8, 12.6, t)];
      camLook = [0, 3.3, -3.5];
    } else if (frame < 1455) {
      camPos = [0, 3.3, 6.0];
      camLook = [0, 3.15, -0.5];
    } else {
      const t = easeInOut((frame - 1455) / 67);
      camPos = [lerp(0, 6, t), lerp(6, 18, t), lerp(14, 24, t)];
      camLook = [0, 2.5, -2];
    }
    camFov = 48;
  } else if (frame < 1686) {
    // Shot 10: House-Sized Bubbling Orange Soup Cauldron
    if (frame < 1615) {
      const t = (frame - 1522) / 93;
      camPos = [lerp(-1.5, 1.5, t), 8.6, 5.8];
      camLook = [0, 6.6, -1.2];
    } else {
      const t = easeInOut((frame - 1615) / 71);
      camPos = [0, lerp(9.5, 16.5, t), lerp(12, 23, t)];
      camLook = [0, 5.5, 0];
    }
    camFov = 48;
  } else if (frame < 1832) {
    // Shot 11: Forbidden Gate ("AYAKKABIDAN ASLA ÇIKMA.") — full sign cleanly visible above Emir!
    const t = easeInOut((frame - 1686) / 145);
    camPos = [lerp(-1.2, 0, t), lerp(4.4, 5.2, t), lerp(15.2, 12.2, t)];
    camLook = [0, lerp(4.9, 5.4, t), 0];
    camFov = 48;
  } else if (frame < 2087) {
    // Shot 12: Nine's Portrait Room -> Sepia 2-Shoes Photograph POV!
    if (frame < 1965) {
      const t = (frame - 1832) / 133;
      camPos = [0, 3.5, lerp(6.2, 5.2, t)];
      camLook = [0, 2.6, 0.2];
    } else {
      // Shot 12B: FULL Sepia Two-Shoes Photograph completely inside 9:16 vertical frame (ZERO side cropping!)
      const t = easeInOut((frame - 1965) / 122);
      camPos = [0, 2.62, lerp(4.85, 4.45, t)];
      camLook = [0, 2.55, -0.5];
    }
    camFov = 44;
  } else if (frame < 2229) {
    // Shot 13: Nine snatches photo & marches to wooden cabinet
    const t = easeInOut((frame - 2087) / 141);
    camPos = [lerp(-2.5, 0.6, t), 3.3, lerp(5.2, 3.6, t)];
    camLook = [lerp(1.0, 2.8, t), 2.5, -2.5];
    camFov = 46;
  } else if (frame < 2427) {
    // Shot 14: Cozy Bedroom Window — taller frame cleanly revealing FULL Purple Snowy Mountain Peak!
    if (frame < 2340) {
      camPos = [1.85, 3.55, 4.1];
      camLook = [-2.2, 5.1, -30];
      camFov = 54;
    } else {
      const t = easeInOut((frame - 2340) / 87);
      camPos = [lerp(1.4, 0.4, t), 3.3, lerp(6.2, 4.8, t)];
      camLook = [0, 3.1, -0.4];
      camFov = 46;
    }
  } else if (frame < 2705) {
    // Shot 15: Escape Ladder + Red/White Barricades + Yellow "!" Signs + Wildflower Meadow (wide framing like f_7.jpg!)
    if (frame < 2525) {
      const t = (frame - 2427) / 98;
      camPos = [5.5, lerp(16, 9, t), 14.5];
      camLook = [0, lerp(13, 6, t), 0];
    } else {
      const t = easeInOut((frame - 2525) / 180);
      camPos = [lerp(1.8, 0.8, t), lerp(4.2, 3.4, t), lerp(13.2, 10.6, t)];
      camLook = [0, 2.8, -0.8];
    }
    camFov = 50;
  } else if (frame < 2918) {
    // Shot 16: Walking along dirt path -> WIDE REVEAL OF ENTIRE SECOND GIANT BOOT (zero hill clipping on bottom right!)
    if (frame < 2785) {
      const t = (frame - 2705) / 80;
      const walkZ = lerp(42, 30, t);
      camPos = [0, 4.4, walkZ + 8.5];
      camLook = [0, 8.8, -24];
    } else {
      const t = easeInOut((frame - 2785) / 133);
      camPos = [lerp(0, -5.5, t), lerp(6.2, 16.5, t), lerp(42, 58, t)];
      camLook = [0, lerp(11, 13.5, t), -22];
    }
    camFov = 54;
  } else if (frame < 3210) {
    // Shot 17: Inside Vast Empty Second Shoe (1.45x scale; stay cleanly below toe-box roof y<=8.5 so ZERO brown dome clipping!)
    if (frame < 2995) {
      const t = easeInOut((frame - 2918) / 77);
      camPos = [lerp(-3.8, 0, t), lerp(8.5, 4.2, t), 11.5];
      camLook = [0, lerp(2.4, 5.5, t), -5];
    } else if (frame < 3095) {
      const t = (frame - 2995) / 100;
      camPos = [0, 4.2, 11.5];
      camLook = [0, lerp(5.5, 13.0, t), -6];
    } else {
      const t = easeInOut((frame - 3095) / 115);
      camPos = [lerp(-6.5, 6.5, t), 11.0, 11.5];
      camLook = [0, 3.2, -3];
    }
    camFov = 58;
  } else if (frame < 3509) {
    // Shot 18: Running back -> Nine's Sad Confession in Portrait Room
    if (frame < 3285) {
      const t = (frame - 3210) / 75;
      const rz = lerp(42, 26, t);
      camPos = [0, 4.5, rz + 8.5];
      camLook = [0, 9.0, -20];
    } else {
      // Shot 18B: Warm sofa framing showing Nine & Emir comfortably seated side-by-side (ZERO oversized feet!)
      const t = easeInOut((frame - 3285) / 224);
      camPos = [lerp(1.4, 0.2, t), 3.35, lerp(5.2, 5.8, t)];
      camLook = [0.2, 2.35, -3.1];
    }
    camFov = 48;
  } else if (frame < 3767) {
    // Shot 19: Epic Aerial Both Boots (wide apart ±30) + High Arched Wooden Viaduct Bridge -> Builders -> Nine's Center House!
    if (frame < 3575) {
      const t = (frame - 3509) / 66;
      camPos = [0, lerp(44, 34, t), lerp(82, 68, t)];
      camLook = [0, 10, -16];
    } else if (frame < 3685) {
      const t = (frame - 3575) / 110;
      camPos = [0, 5.8, lerp(16.5, 10.5, t)];
      camLook = [0, 3.6, -10];
    } else {
      const t = easeInOut((frame - 3685) / 82);
      camPos = [0, lerp(28, 12, t), lerp(48, 26, t)];
      camLook = [0, 6.5, -10];
    }
    camFov = 54;
  } else if (frame < 3905) {
    // Shot 20: Iconic Symmetrical Center Plaza with BOTH Giant Boots Behind + Visible Arched Bridge!
    const t = easeInOut((frame - 3767) / 138);
    camPos = [0, lerp(7.8, 5.6, t), lerp(28.0, 19.5, t)];
    camLook = [0, 4.6, -10];
    camFov = 56;
  } else {
    // Shot 21: Emir's New Lush Backyard -> Punch-In Zoom on Side-Eye "Şimdilik!" Stink Gag -> Grand Final Aerial!
    if (frame < 4025) {
      const t = easeInOut((frame - 3905) / 120);
      camPos = [lerp(0.5, 1.0, t), 4.4, lerp(14.0, 12.2, t)];
      camLook = [0, 3.2, -2.0];
      camFov = 52;
    } else if (frame < 4085) {
      const t = easeInOut((frame - 4025) / 35);
      camPos = [lerp(1.0, 0.35, t), lerp(4.4, 3.9, t), lerp(12.2, 10.8, t)];
      camLook = [lerp(0, -0.35, t), 3.3, 1.8];
      camFov = lerp(52, 49, t);
    } else {
      const t = easeInOut((frame - 4085) / 100);
      camPos = [0, lerp(30, 56, t), lerp(46, 86, t)];
      camLook = [0, 8, -16];
      camFov = 54;
    }
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#4a90e2'}}>
      <Audio src={staticFile('audio/ayakkabi_sehri_tr/vo_master.wav')} volume={1.0} />
      <Audio src={staticFile('audio/ayakkabi_sehri_tr/bgm_master.wav')} volume={1.0} />

      {[185, 926, 1832, 2785, 3100, 3509, 3905].map((sf) => (
        <Sequence key={sf} from={sf} durationInFrames={22}>
          <Audio src={staticFile('audio/ayakkabi_sehri_tr/sfx_chime.wav')} volume={0.42} />
        </Sequence>
      ))}
      {[1105, 4030].map((sf) => (
        <Sequence key={`w_${sf}`} from={sf} durationInFrames={22}>
          <Audio src={staticFile('audio/ayakkabi_sehri_tr/sfx_whoosh.wav')} volume={0.55} />
        </Sequence>
      ))}

      <ThreeCanvas width={width} height={height} shadows camera={{fov: 48, near: 0.1, far: 480}}>
        <ShoeCam pos={camPos} lookAt={camLook} fov={camFov} />

        {/* =================================================================
            SHOT 1 [0..184] & SHOT 2 [185..449]: GIANT BOOT AERIAL & 300-YEAR HISTORY
        ================================================================= */}
        {frame < 450 && (
          <group key="shot1_2_root">
            <ShoeValleyBackdrop3D showPurplePeak showRiver />
            {frame < 185 ? (
              <GiantBrownBoot3D
                key="boot_intro_exterior"
                position={[0, 0, 0]}
                scale={1.0}
                populated
                popRatio={1.0}
              />
            ) : (
              <GiantBrownBoot3D
                key="boot_history_interior"
                position={[0, 0, 0]}
                scale={1.45}
                populated={frame >= 365}
                popRatio={frame < 365 ? 0 : easeInOut((frame - 365) / 75)}
              />
            )}
            {frame >= 185 && frame < 375 && (
              <group key="settlers_floor" position={[0, 2.72, 0]}>
                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[15.5, 32]} />
                  <meshStandardMaterial color="#38c148" roughness={0.9} />
                </mesh>
                {/* Detailed Original Settler Cabin */}
                <DetailedStorybookHouse3D
                  position={[0, 0, -6.5]}
                  scale={0.72}
                  wallColor="#b07543"
                  roofColor="#b91c1c"
                  accentColor="#78350f"
                />
                {/* Crackling Campfire Centerpiece + Natural Semicircle of 6 Settlers in Varied Poses! */}
                <Campfire3D position={[0, 0, -1.0]} frame={frame} />
                {[
                  {x: -4.2, z: -2.0, ry: 0.65, pose: 'wave' as PoseName, c: '#78350f'},
                  {x: -2.6, z: -0.2, ry: 0.95, pose: 'sit' as PoseName, c: '#1e40af'},
                  {x: -1.1, z: -3.1, ry: 0.28, pose: 'talk' as PoseName, c: '#7c2d12'},
                  {x: 1.2, z: -3.0, ry: -0.32, pose: 'wave' as PoseName, c: '#7c3aed'},
                  {x: 2.7, z: -0.1, ry: -0.95, pose: 'sit' as PoseName, c: '#166534'},
                  {x: 4.3, z: -2.1, ry: -0.68, pose: 'cheerBounce' as PoseName, c: '#991b1b'},
                ].map((s, i) => (
                  <ModernRobloxCharacter
                    key={i}
                    outfitPreset={i % 2 === 0 ? 'cozyCardigan' : 'casualTee'}
                    headwear={i === 3 ? 'grandmaBun' : 'shortQuiff'}
                    primaryColor={s.c}
                    secondaryColor="#f8fafc"
                    skinColor="#f4cba3"
                    position={[s.x, 0, s.z]}
                    rotation={[0, s.ry, 0]}
                    pose={s.pose}
                    mood="happy"
                    scale={0.82}
                    phaseOffset={i * 0.7}
                  />
                ))}
                {/* 3D Wildflower Clusters Around the Camp Clearing */}
                {[
                  [-5.2, 2.2, '#ec4899'],
                  [4.8, 2.4, '#facc15'],
                  [-3.4, 3.8, '#ffffff'],
                  [3.2, 3.6, '#3b82f6'],
                ].map(([fx, fz, fc], i) => (
                  <WildflowerCluster3D
                    key={`wf_${i}`}
                    position={[fx as number, 0, fz as number]}
                    color={fc as string}
                    frame={frame}
                    phase={i * 1.4}
                  />
                ))}
                {/* Timelapse Detailed Cottages Popping In [260..375] */}
                {frame >= 260 &&
                  [
                    [-7.4, -3.6, '#ef4444'],
                    [7.4, -3.6, '#3b82f6'],
                    [-6.2, 3.2, '#eab308'],
                    [6.2, 3.2, '#22c55e'],
                  ].map(([cx, cz, rc], i) => {
                    const s =
                      spring({
                        frame: Math.max(0, frame - 260 - i * 14),
                        fps,
                        config: {damping: 12, stiffness: 200},
                      }) * 0.55;
                    return (
                      <DetailedStorybookHouse3D
                        key={i}
                        position={[cx as number, 0, cz as number]}
                        scale={s}
                        roofColor={rc as string}
                        accentColor={rc as string}
                      />
                    );
                  })}
              </group>
            )}
          </group>
        )}

        {/* =================================================================
            SHOT 3 [450..594]: HIGH SHOELACE WOODEN BRIDGE TRAFFIC JAM INSIDE GIANT BOOT CANYON!
        ================================================================= */}
        {frame >= 450 && frame < 595 && (
          <group key="shot3_shoelace_bridge">
            {/* Bright Crisp Daylight Sky + Warm Canyon Bounce */}
            <color attach="background" args={['#5ea6f2']} />
            <ambientLight intensity={0.86} color="#fffaf0" />
            <hemisphereLight args={['#a5d8ff', '#ebd6b6', 0.62]} />
            <directionalLight
              position={[24, 52, 28]}
              intensity={1.55}
              color="#fffbeb"
              castShadow
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
            />
            <BuntingString3D position={[0, 7.2, -12]} width={22} />
            <BuntingString3D position={[0, 9.4, -22]} width={22} />
            {/* Deep Cobblestone Canyon Floor Far Below the High Bridge */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -18, -8]}>
              <planeGeometry args={[60, 90]} />
              <meshStandardMaterial color="#8c6239" roughness={0.95} />
            </mesh>
            {/* Giant Woven White Shoelace Supporting the Wooden Bridge Underneath! */}
            <mesh position={[0, -3.6, -6]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[3.2, 3.2, 56, 20]} />
              <meshStandardMaterial map={laceTex} roughness={0.78} />
            </mesh>
            {/* Distant Crossing Braided Giant White Shoelaces High Across the Far Boot Canyon */}
            <mesh position={[0, 12.5, -28]} rotation={[0, 0, 0.55]}>
              <cylinderGeometry args={[1.6, 1.6, 30, 16]} />
              <meshStandardMaterial map={laceTex} roughness={0.78} />
            </mesh>
            <mesh position={[0, 12.5, -31]} rotation={[0, 0, -0.55]}>
              <cylinderGeometry args={[1.6, 1.6, 30, 16]} />
              <meshStandardMaterial map={laceTex} roughness={0.78} />
            </mesh>
            {/* Wooden Bridge Deck & Side Railings */}
            <mesh position={[0, 0, -6]} castShadow receiveShadow>
              <boxGeometry args={[6.8, 0.5, 48]} />
              <meshStandardMaterial color="#a16236" roughness={0.88} />
            </mesh>
            {[-3.3, 3.3].map((rx, i) => (
              <mesh key={i} position={[rx, 1.15, -6]}>
                <boxGeometry args={[0.24, 0.26, 48]} />
                <meshStandardMaterial color="#78472a" roughness={0.9} />
              </mesh>
            ))}
            {/* Twin Soaring Stitched Brown Leather Boot Canyon Walls (LEFT & RIGHT) */}
            <mesh position={[-11.8, 4, -8]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[68, 52]} />
              <meshStandardMaterial map={leatherTex} roughness={0.85} />
            </mesh>
            <mesh position={[11.8, 4, -8]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[68, 52]} />
              <meshStandardMaterial map={leatherTex} roughness={0.85} />
            </mesh>
            {/* Back Curved Boot Leather Wall Closing the Distant Canyon */}
            <mesh position={[0, 4, -38]}>
              <planeGeometry args={[32, 52]} />
              <meshStandardMaterial map={leatherTex} roughness={0.85} />
            </mesh>
            {/* Dense Colorful Windowed Houses Clinging to BOTH Left & Right Boot Walls! */}
            {[-1, 1].map((side) =>
              Array.from({length: 55}, (_, i) => {
                const r = Math.floor(i / 11);
                const c = i % 11;
                const roofs = ['#ef4444', '#3b82f6', '#eab308', '#22c55e', '#a855f7', '#f97316'];
                return (
                  <group
                    key={`${side}_${i}`}
                    position={[side * 10.4, -7 + r * 4.4, -30 + c * 4.2]}
                  >
                    <mesh>
                      <boxGeometry args={[2.2, 2.4, 2.4]} />
                      <meshStandardMaterial map={miniWallTex} />
                    </mesh>
                    <mesh position={[0, 1.85, 0]} rotation={[0, Math.PI / 4, 0]}>
                      <coneGeometry args={[1.9, 1.4, 4]} />
                      <meshStandardMaterial color={roofs[(i + (side > 0 ? 2 : 0)) % roofs.length]} />
                    </mesh>
                  </group>
                );
              }),
            )}
            {/* Crowded Commuters Stuck in Bridge Traffic Jam (Spaced Cleanly!) */}
            {[
              [-1.4, 6.2, '#facc15', 'wave'],
              [1.3, 5.4, '#2563eb', 'talk'],
              [1.8, 8.2, '#22c55e', 'idle'],
              [-1.0, 1.8, '#ec4899', 'talk'],
              [1.1, -1.6, '#06b6d4', 'wave'],
              [-1.3, -4.8, '#f97316', 'talk'],
              [1.4, -7.4, '#a855f7', 'idle'],
              [-0.3, -10.8, '#ef4444', 'talk'],
            ].map(([px, pz, col, ps], i) => {
              const creep = ((frame - 450) / 145) * 1.4;
              return (
                <ModernRobloxCharacter
                  key={i}
                  outfitPreset="casualTee"
                  headwear={i % 3 === 0 ? 'bucketHat' : 'shortQuiff'}
                  primaryColor={col as string}
                  secondaryColor="#1e3a5f"
                  skinColor="#f4cba3"
                  position={[px as number, 0.25, (pz as number) - creep]}
                  rotation={[0, Math.PI, 0]}
                  pose={ps as PoseName}
                  mood={i % 2 === 0 ? 'angry' : 'worried'}
                  scale={0.85}
                  phaseOffset={i * 0.9}
                />
              );
            })}
            {/* Green Produce Cart Between Commuters */}
            <group position={[0.1, 0.72, 3.8]}>
              <mesh castShadow>
                <boxGeometry args={[2.0, 0.85, 1.5]} />
                <meshStandardMaterial color="#22c55e" />
              </mesh>
              <mesh position={[0, 0.52, 0]}>
                <sphereGeometry args={[0.5, 10, 8]} />
                <meshStandardMaterial color="#f97316" />
              </mesh>
            </group>
            {/* Red Market Umbrella Tucked Cleanly Along Left Railing (ZERO Character Clipping!) */}
            <group position={[-2.65, 0.25, -3.0]}>
              <mesh position={[0, 2.3, 0]}>
                <cylinderGeometry args={[0.1, 0.1, 4.6, 8]} />
                <meshStandardMaterial color="#78472a" />
              </mesh>
              <mesh position={[0, 4.5, 0]}>
                <coneGeometry args={[1.95, 0.75, 12]} />
                <meshStandardMaterial color="#ef4444" />
              </mesh>
            </group>
          </group>
        )}

        {/* =================================================================
            SHOT 4 [595..771]: OPEN COBBLESTONE FLOOR + 10-STORY CROOKED ROOF-TOWER (ZERO CLIPPING!)
        ================================================================= */}
        {frame >= 595 && frame < 772 && (
          <group>
            <ShoeValleyBackdrop3D showPurplePeak={false} showRiver={false} />
            {/* Wide Giant Boot Canyon (1.45x radius so camera at z=14.2 sits 100% cleanly inside open square!) */}
            <GiantBrownBoot3D position={[0, -2.5, -2]} scale={1.45} populated popRatio={1.0} />
            {/* Cobblestone Ground Square */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} receiveShadow>
              <circleGeometry args={[18.5, 36]} />
              <meshStandardMaterial map={brickTex} roughness={0.86} />
            </mesh>
            {/* Hero Absurd 10-Story Crooked Stacked Windowed House Tower Rising to the Rim! */}
            {Array.from({length: 10}, (_, fl) => {
              const roofs = ['#2563eb', '#ef4444', '#eab308', '#22c55e', '#a855f7'];
              return (
                <group
                  key={fl}
                  position={[Math.sin(fl * 0.9) * 0.42, fl * 2.6, -4.5]}
                  rotation={[0, Math.sin(fl * 1.3) * 0.14, 0]}
                >
                  {[-1.25, 1.25].map((sx, si) => (
                    <mesh key={si} position={[sx, 0.55, 0]}>
                      <boxGeometry args={[0.24, 1.2, 0.24]} />
                      <meshStandardMaterial color="#5c361a" />
                    </mesh>
                  ))}
                  <mesh position={[0, 1.75, 0]} castShadow>
                    <boxGeometry args={[3.2, 2.25, 3.0]} />
                    <meshStandardMaterial map={miniWallTex} />
                  </mesh>
                  {fl === 9 && (
                    <mesh position={[0, 3.6, 0]} rotation={[0, Math.PI / 4, 0]}>
                      <coneGeometry args={[2.7, 1.7, 4]} />
                      <meshStandardMaterial color={roofs[fl % roofs.length]} />
                    </mesh>
                  )}
                </group>
              );
            })}
            {/* Flanking Ground Cottages Framing the Cobblestone Square */}
            <DetailedStorybookHouse3D position={[-7.5, 0, -3.5]} rotation={[0, 0.45, 0]} scale={0.7} roofColor="#ef4444" accentColor="#dc2626" />
            <DetailedStorybookHouse3D position={[7.5, 0, -3.5]} rotation={[0, -0.45, 0]} scale={0.7} roofColor="#eab308" accentColor="#d97706" />
            <EmirActor position={[-2.2, 0.06, 5.4]} rotation={[0, 2.7, 0]} pose="dramaticPoint" mood="shocked" />
            <ModernRobloxCharacter
              outfitPreset="casualTee"
              headwear="shortQuiff"
              primaryColor="#ef4444"
              secondaryColor="#1e3a5f"
              skinColor="#f4cba3"
              position={[2.4, 0.06, 5.8]}
              rotation={[0, -2.7, 0]}
              pose="talk"
              mood="shocked"
            />
          </group>
        )}

        {/* =================================================================
            SHOT 5 [772..925] & SHOT 7 [1101..1195]: EMİR'S CRAMPED HEEL NEIGHBORHOOD INSIDE THE BOOT!
        ================================================================= */}
        {((frame >= 772 && frame < 926) || (frame >= 1101 && frame < 1196)) && (
          <group>
            <ShoeValleyBackdrop3D showPurplePeak showRiver={false} />
            {/* Curved Brown Leather Boot Heel Wall Looming Behind so you INSTANTLY see Emir lives inside the shoe heel! */}
            <mesh position={[0, 14, -13]} rotation={[0, 0, 0]}>
              <cylinderGeometry args={[22, 22, 32, 28, 1, true, Math.PI * 0.72, Math.PI * 0.56]} />
              <meshStandardMaterial map={leatherTex} side={THREE.DoubleSide} roughness={0.85} />
            </mesh>
            {/* Wooden Heel Street Deck + Mud Puddles */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} receiveShadow>
              <planeGeometry args={[42, 36]} />
              <meshStandardMaterial color="#82532d" roughness={0.9} />
            </mesh>
            {[-3.2, 2.8, -0.3].map((mx, i) => (
              <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[mx, 0.03, 5.0 + i * 0.5]}>
                <circleGeometry args={[1.4, 14]} />
                <meshStandardMaterial color="#4a3019" roughness={0.6} />
              </mesh>
            ))}

            {/* EMİR'S DETAILED 2-STORY BLUE-ROOFED HEEL HOUSE WITH FULL BALCONY & SHUTTERS! */}
            <DetailedStorybookHouse3D
              position={[0, 0, -2.8]}
              width={7.4}
              height={6.8}
              depth={5.6}
              wallColor="#faf4e6"
              roofColor="#2563eb"
              accentColor="#1d4ed8"
              withBalcony
            />
            {/* Flanking Neighboring Heel Houses & Stacked Overhead Stilted Houses! */}
            <DetailedStorybookHouse3D
              position={[-8.6, 0, -3.4]}
              rotation={[0, 0.16, 0]}
              scale={0.88}
              wallColor="#fef3c7"
              roofColor="#dc2626"
              accentColor="#b91c1c"
            />
            <DetailedStorybookHouse3D
              position={[8.6, 0, -3.4]}
              rotation={[0, -0.16, 0]}
              scale={0.88}
              wallColor="#e0f2fe"
              roofColor="#eab308"
              accentColor="#d97706"
            />
            {/* Stacked Upper-Tier Stilted Houses Towering Right Above Emir's Roof! */}
            <DetailedStorybookHouse3D
              position={[-5.2, 9.8, -6.2]}
              scale={0.68}
              wallColor="#fce7f3"
              roofColor="#a855f7"
              accentColor="#7c3aed"
            />
            <DetailedStorybookHouse3D
              position={[5.4, 10.4, -6.5]}
              scale={0.68}
              wallColor="#dcfce7"
              roofColor="#16a34a"
              accentColor="#15803d"
            />

            {/* Street Lamps & Festive Bunting Across Emir's Heel Neighborhood */}
            <StreetLamp3D position={[-5.4, 0, 1.8]} />
            <StreetLamp3D position={[5.4, 0, 1.8]} />
            <BuntingString3D position={[0, 9.2, -1.2]} width={18} />
            {/* Trash Bags & Stink Cans along Street */}
            <mesh position={[-4.2, 0.65, 2.2]} castShadow>
              <sphereGeometry args={[0.72, 12, 10]} />
              <meshStandardMaterial color="#1f2937" roughness={0.45} />
            </mesh>
            <mesh position={[4.0, 0.7, 2.0]} castShadow>
              <cylinderGeometry args={[0.55, 0.5, 1.4, 12]} />
              <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.4} />
            </mesh>

            {frame < 926 ? (
              <EmirActor
                position={[0, 3.8, 0.95]}
                pose="wave"
                mood="happy"
                mouthOpen={rms * 0.85}
                scale={0.88}
              />
            ) : (
              <>
                <EmirActor
                  position={[0, 0, 3.2]}
                  pose="talk"
                  mood="disgusted"
                  mouthOpen={rms * 0.95}
                  scale={1.02}
                />
                <GreenStinkFumes position={[-2.6, 0.8, 2.8]} frame={frame} scale={1.15} />
                <GreenStinkFumes position={[2.6, 0.8, 2.6]} frame={frame + 17} scale={1.15} />
              </>
            )}
          </group>
        )}

        {/* =================================================================
            SHOT 6 [926..1100]: RICH PEOPLE'S GOLDEN RIM VILLAS (f_3.jpg 1:1!)
        ================================================================= */}
        {frame >= 926 && frame < 1101 && (
          <group>
            <ShoeValleyBackdrop3D showPurplePeak={false} showRiver={false} />
            {/* White Marble Tiles with Gleaming Gold Grout Grid Lines! */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
              <planeGeometry args={[32, 32]} />
              <meshStandardMaterial map={goldMarbleTex} roughness={0.22} metalness={0.14} />
            </mesh>
            {/* Bold Red Carpet with Gleaming Gold Border Rails! */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 2.5]} receiveShadow>
              <planeGeometry args={[4.6, 20]} />
              <meshStandardMaterial color="#dc2626" roughness={0.75} />
            </mesh>
            {[-2.35, 2.35].map((gx, i) => (
              <mesh key={i} position={[gx, 0.06, 2.5]}>
                <boxGeometry args={[0.18, 0.1, 20]} />
                <meshStandardMaterial color="#eab308" metalness={0.85} roughness={0.2} />
              </mesh>
            ))}
            {/* Grand White & Gold Mansion with Columns, Luxury Windows, Palms & Umbrellas! */}
            <RichRimMansion3D position={[0, 0, -7.8]} />
            {[
              {x: -3.5, z: 1.0, c: '#ec4899', hw: 'shortQuiff' as const, shades: true},
              {x: -1.15, z: 2.0, c: '#0284c7', hw: 'goldenCrown' as const, shades: false},
              {x: 1.3, z: 1.5, c: '#eab308', hw: 'messyModern' as const, shades: true},
              {x: 3.6, z: 1.0, c: '#dc2626', hw: 'goldenCrown' as const, shades: false},
            ].map((r, i) => (
              <group key={i} position={[r.x, 0, r.z]}>
                <GroundedShadow position={[0, 0, 0]} radius={1.0} opacity={0.35} />
                <ModernRobloxCharacter
                  outfitPreset="mayorTux"
                  headwear={r.hw}
                  primaryColor={r.c}
                  secondaryColor="#1e3a8a"
                  accentColor="#facc15"
                  skinColor={i === 2 ? '#8d5524' : '#f4cba3'}
                  wearingShades={r.shades}
                  pose="cheerBounce"
                  mood="laugh"
                  mouthOpen={0.42}
                  phaseOffset={i * 0.8}
                />
              </group>
            ))}
          </group>
        )}

        {/* =================================================================
            SHOT 8 [1196..1294]: EMİR'S COZY STRIPED KITCHEN INTERIOR (Full Family + Pancakes + Pine Freshener!)
        ================================================================= */}
        {frame >= 1196 && frame < 1295 && (
          <group>
            <ambientLight intensity={0.78} color="#fff7ed" />
            <directionalLight position={[4, 9, 8]} intensity={1.15} color="#fffbeb" castShadow />
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[12, 10]} />
              <meshStandardMaterial color="#a16236" roughness={0.82} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.6]}>
              <planeGeometry args={[5.6, 4.4]} />
              <meshStandardMaterial color="#dc2626" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0.6]}>
              <planeGeometry args={[3.6, 2.8]} />
              <meshStandardMaterial color="#facc15" />
            </mesh>
            <mesh position={[0, 3.0, -4.2]}>
              <boxGeometry args={[11, 6.2, 0.2]} />
              <meshStandardMaterial map={kitchenWallTex} />
            </mesh>
            <mesh position={[-5.2, 3.0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <boxGeometry args={[9, 6.2, 0.2]} />
              <meshStandardMaterial map={kitchenWallTex} />
            </mesh>
            <mesh position={[5.2, 3.0, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <boxGeometry args={[9, 6.2, 0.2]} />
              <meshStandardMaterial map={kitchenWallTex} />
            </mesh>
            <mesh position={[0, 5.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[11, 10]} />
              <meshStandardMaterial color="#e5dcc3" />
            </mesh>
            {/* Tiered 3-Cone Pine-Tree Air Freshener Hanging from Ceiling */}
            <group position={[0, 4.75, 0.8]} rotation={[0, 0, Math.sin(frame * 0.09) * 0.14]}>
              <mesh position={[0, 0.68, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 1.2, 6]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              <mesh position={[0, 0.12, 0]}>
                <coneGeometry args={[0.28, 0.42, 6]} />
                <meshStandardMaterial color="#22c55e" />
              </mesh>
              <mesh position={[0, -0.1, 0]}>
                <coneGeometry args={[0.38, 0.46, 6]} />
                <meshStandardMaterial color="#16a34a" />
              </mesh>
              <mesh position={[0, -0.34, 0]}>
                <coneGeometry args={[0.46, 0.48, 6]} />
                <meshStandardMaterial color="#15803d" />
              </mesh>
            </group>
            {/* Background Kitchen Wall Shelf with Colorful Plates & Spice Jars */}
            <group position={[0, 3.85, -3.95]}>
              <mesh castShadow>
                <boxGeometry args={[5.8, 0.18, 0.55]} />
                <meshStandardMaterial color="#92400e" roughness={0.82} />
              </mesh>
              {[-2.0, -0.7, 0.7, 2.0].map((sx, i) => (
                <mesh key={i} position={[sx, 0.38, 0]}>
                  <cylinderGeometry args={[0.24, 0.24, 0.06, 14]} />
                  <meshStandardMaterial color={['#f8fafc', '#fde047', '#bfdbfe', '#fecaca'][i]} />
                </mesh>
              ))}
            </group>
            {/* Checkered Dining Table + Honey-Dripping Pancake Stack + Real Spouted Teapot + Handled Mugs */}
            <group position={[0, 0, 1.45]}>
              <mesh position={[0, 1.75, 0]} castShadow>
                <boxGeometry args={[3.4, 0.2, 2.0]} />
                <meshStandardMaterial map={redCheckTex} />
              </mesh>
              {/* White Plate + 3 Stacked Golden Pancakes + Honey Glaze + Butter Pat */}
              <mesh position={[0, 1.88, 0]}>
                <cylinderGeometry args={[0.56, 0.5, 0.06, 18]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
              {[1.94, 2.02, 2.1].map((py, i) => (
                <mesh key={i} position={[0, py, 0]}>
                  <cylinderGeometry args={[0.4, 0.4, 0.07, 18]} />
                  <meshStandardMaterial color={i % 2 === 0 ? '#d97706' : '#f59e0b'} />
                </mesh>
              ))}
              <mesh position={[0, 2.15, 0]}>
                <cylinderGeometry args={[0.32, 0.36, 0.04, 16]} />
                <meshStandardMaterial color="#b45309" roughness={0.2} />
              </mesh>
              <mesh position={[0, 2.2, 0]}>
                <boxGeometry args={[0.16, 0.08, 0.16]} />
                <meshStandardMaterial color="#fef08a" />
              </mesh>
              {/* Real Spouted Blue Teapot with Lid & Handle */}
              <group position={[-1.08, 2.04, 0.18]}>
                <mesh>
                  <sphereGeometry args={[0.25, 14, 12]} />
                  <meshStandardMaterial color="#0284c7" roughness={0.22} />
                </mesh>
                <mesh position={[0, 0.24, 0]}>
                  <sphereGeometry args={[0.08, 10, 8]} />
                  <meshStandardMaterial color="#0369a1" />
                </mesh>
                <mesh position={[0.28, 0.06, 0]} rotation={[0, 0, -0.85]}>
                  <cylinderGeometry args={[0.045, 0.065, 0.28, 8]} />
                  <meshStandardMaterial color="#0284c7" />
                </mesh>
                <mesh position={[-0.24, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <torusGeometry args={[0.14, 0.035, 8, 14, Math.PI]} />
                  <meshStandardMaterial color="#0369a1" />
                </mesh>
              </group>
              {/* Handled Ceramic Coffee Mug */}
              <group position={[1.05, 2.0, 0.18]}>
                <mesh>
                  <cylinderGeometry args={[0.16, 0.14, 0.3, 14]} />
                  <meshStandardMaterial color="#2563eb" roughness={0.25} />
                </mesh>
                <mesh position={[0.16, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                  <torusGeometry args={[0.09, 0.028, 8, 12, Math.PI]} />
                  <meshStandardMaterial color="#1d4ed8" />
                </mesh>
              </group>
            </group>
            <EmirActor position={[0, 0.1, -0.3]} pose="sit" mood="deadpan" mouthOpen={rms * 0.85} />
            <ModernRobloxCharacter
              outfitPreset="cozyCardigan"
              headwear="longWavyHair"
              hairColor="#451a03"
              primaryColor="#f43f5e"
              secondaryColor="#ffffff"
              feminineFace
              position={[-2.2, 0.1, 0.9]}
              rotation={[0, Math.PI / 2, 0]}
              pose="sit"
              mood="exhausted"
            />
            <ModernRobloxCharacter
              outfitPreset="casualTee"
              headwear="shortQuiff"
              hairColor="#292524"
              primaryColor="#475569"
              secondaryColor="#1e293b"
              position={[2.2, 0.1, 0.9]}
              rotation={[0, -Math.PI / 2, 0]}
              pose="sit"
              mood="deadpan"
            />
          </group>
        )}

        {/* =================================================================
            SHOT 9 [1295..1521] & SHOT 10 [1522..1685]: NİNE'S PLAZA & GIANT SOUP CAULDRON
        ================================================================= */}
        {frame >= 1295 && frame < 1686 && (
          <group>
            <ShoeValleyBackdrop3D showPurplePeak showRiver={false} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
              <planeGeometry args={[48, 48]} />
              <meshStandardMaterial map={brickTex} roughness={0.85} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
              <planeGeometry args={[2.8, 46]} />
              <meshStandardMaterial color="#c25934" roughness={0.88} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
              <planeGeometry args={[46, 2.8]} />
              <meshStandardMaterial color="#c25934" roughness={0.88} />
            </mesh>

            {frame < 1522 ? (
              <group key="nines_plaza_sub">
                <NinesPurpleHouse3D position={[0, 0, -5.2]} />
                <DetailedStorybookHouse3D position={[11.2, 0, -5.6]} scale={0.78} roofColor="#f97316" accentColor="#ea580c" />
                <DetailedStorybookHouse3D position={[-11.2, 0, -5.6]} scale={0.78} roofColor="#22c55e" accentColor="#16a34a" />
                {[-6, -3.5, -1, 1.5, 4, 6.5].map((fx, i) => (
                  <mesh key={i} position={[fx, 6.1, 3.6]}>
                    <boxGeometry args={[1.0, 1.25, 0.08]} />
                    <meshStandardMaterial color={['#dc2626', '#2563eb', '#eab308'][i % 3]} />
                  </mesh>
                ))}
                <EmirActor position={[-1.0, 0.5, -0.8]} pose="wave" mood="happy" mouthOpen={rms * 0.8} scale={0.95} />
                <NineActor position={[1.1, 0.5, -0.8]} pose="wave" mood="laugh" scale={0.95} />
                {[
                  [-4.2, 4.5, '#ec4899'],
                  [-1.6, 5.2, '#2563eb'],
                  [2.2, 4.8, '#06b6d4'],
                  [4.8, 4.2, '#7c3aed'],
                  [6.6, 2.8, '#22c55e'],
                ].map(([cx, cz, cc], i) => (
                  <ModernRobloxCharacter
                    key={i}
                    outfitPreset="casualTee"
                    headwear="shortQuiff"
                    primaryColor={cc as string}
                    secondaryColor="#1e3a5f"
                    skinColor="#f4cba3"
                    position={[cx as number, 0, cz as number]}
                    rotation={[0, Math.PI, 0]}
                    pose="cheerBounce"
                    mood="happy"
                    scale={0.9}
                    phaseOffset={i * 0.6}
                  />
                ))}
              </group>
            ) : (
              <group key="soup_cauldron_sub">
                <GiantSoupCauldron3D position={[0, 0, 0]} frame={frame} />
                <NineActor position={[0, 3.85, -4.4]} pose="talk" mood="happy" scale={0.95} />
                <mesh
                  position={[1.15 + Math.sin(frame * 0.1) * 0.45, 7.0, -1.6]}
                  rotation={[0.45, 0, Math.sin(frame * 0.1) * 0.22 - 0.18]}
                >
                  <cylinderGeometry args={[0.1, 0.1, 4.6, 8]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
                </mesh>
                <ModernRobloxCharacter
                  outfitPreset="varsityJacket"
                  headwear="cap"
                  primaryColor="#ef4444"
                  secondaryColor="#facc15"
                  skinColor="#f4cba3"
                  position={[-4.4, 3.85, -2.0]}
                  rotation={[0, 1.2, 0]}
                  pose="cheerBounce"
                  mood="happy"
                  scale={0.9}
                />
                {/* Lively Ring of 10 Villagers Holding Soup Bowls Around Nine's Giant Cauldron! */}
                {[
                  [-7.5, -2.5, '#ec4899'],
                  [-6.4, 3.2, '#2563eb'],
                  [-3.5, 6.2, '#22c55e'],
                  [0, 7.0, '#eab308'],
                  [3.5, 6.2, '#a855f7'],
                  [6.4, 3.2, '#ef4444'],
                  [7.5, -2.5, '#06b6d4'],
                  [-5.2, -5.8, '#f97316'],
                  [5.2, -5.8, '#3b82f6'],
                ].map(([vx, vz, vc], i) => (
                  <ModernRobloxCharacter
                    key={`sv_${i}`}
                    outfitPreset="casualTee"
                    headwear={i % 3 === 0 ? 'cap' : 'shortQuiff'}
                    primaryColor={vc as string}
                    secondaryColor="#1e3a5f"
                    skinColor="#f4cba3"
                    position={[vx as number, 0, vz as number]}
                    rotation={[0, Math.atan2(-(vx as number), -(vz as number)), 0]}
                    pose="cheerBounce"
                    mood="happy"
                    scale={0.85}
                    phaseOffset={i * 0.55}
                  />
                ))}
              </group>
            )}
          </group>
        )}

        {/* =================================================================
            SHOT 11 [1686..1831]: FORBIDDEN GATE ("AYAKKABIDAN ASLA ÇIKMA.")
        ================================================================= */}
        {frame >= 1686 && frame < 1832 && (
          <group>
            <ShoeValleyBackdrop3D showPurplePeak showRiver={false} />
            <mesh position={[0, 12.2, -1.0]}>
              <boxGeometry args={[28, 8.5, 4]} />
              <meshStandardMaterial map={leatherTex} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4]} receiveShadow>
              <planeGeometry args={[28, 22]} />
              <meshStandardMaterial color="#8b5a32" roughness={0.88} />
            </mesh>
            {Array.from({length: 19}, (_, i) => (
              <mesh key={i} position={[-7.2 + i * 0.8, 3.4, -0.5]} castShadow>
                <boxGeometry args={[0.28, 6.8, 0.28]} />
                <meshStandardMaterial color="#78472a" roughness={0.85} />
              </mesh>
            ))}
            <mesh position={[0, 6.55, 0.1]} castShadow>
              <boxGeometry args={[6.6, 3.8, 0.22]} />
              <meshStandardMaterial map={signTex} roughness={0.42} />
            </mesh>
            <EmirActor position={[0, 0, 2.4]} pose="wave" mood="worried" mouthOpen={rms * 0.85} />
            <ModernRobloxCharacter
              outfitPreset="casualTee"
              headwear="shortQuiff"
              primaryColor="#eab308"
              secondaryColor="#1e3a5f"
              skinColor="#f4cba3"
              position={[-3.4, 0, 3.2]}
              rotation={[0, 0.6, 0]}
              pose="idle"
              mood="worried"
            />
            <ModernRobloxCharacter
              outfitPreset="casualTee"
              headwear="shortQuiff"
              primaryColor="#ef4444"
              secondaryColor="#1e3a5f"
              skinColor="#f4cba3"
              position={[3.4, 0, 3.2]}
              rotation={[0, -0.6, 0]}
              pose="idle"
              mood="worried"
            />
          </group>
        )}

        {/* =================================================================
            SHOT 12 & 13 [1832..2228] & SHOT 18B [3285..3508]: NİNE'S PORTRAIT GALLERY ROOM
        ================================================================= */}
        {((frame >= 1832 && frame < 2229) || (frame >= 3285 && frame < 3509)) && (
          <group>
            <NinePortraitGalleryInterior3D showPhotoOnTable={frame < 2087} />
            {frame < 1965 && (
              <EmirActor position={[0, 0, -0.3]} pose="talk" mood="shocked" mouthOpen={rms * 0.85} />
            )}
            {frame >= 1965 && frame < 2087 && (
              <group position={[0, 2.55, -0.5]}>
                <mesh rotation={[-0.04, 0, 0]}>
                  <planeGeometry args={[2.1, 1.32]} />
                  <meshBasicMaterial map={sepiaTex} />
                </mesh>
              </group>
            )}
            {frame >= 2087 && frame < 2229 && (
              <>
                <EmirActor position={[-1.4, 0, 0.2]} rotation={[0, 0.9, 0]} pose="shocked" mood="shocked" />
                {(() => {
                  const t = easeInOut((frame - 2087) / 115);
                  const nx = lerp(0.8, 2.8, t);
                  const nz = lerp(0.2, -2.5, t);
                  return (
                    <NineActor
                      position={[nx, 0, nz]}
                      rotation={[0, Math.PI, 0]}
                      pose={t < 0.9 ? 'walk' : 'talk'}
                      mood="worried"
                    />
                  );
                })()}
              </>
            )}
            {frame >= 3285 && frame < 3509 && (
              <>
                <NineActor position={[-0.85, 0.2, -3.15]} rotation={[0, 0.22, 0]} pose="sit" mood="sad" scale={0.92} />
                <EmirActor
                  position={[1.05, 0.2, -3.15]}
                  rotation={[0, -0.28, 0]}
                  pose="sit"
                  mood="worried"
                  mouthOpen={rms * 0.85}
                  scale={0.92}
                />
              </>
            )}
          </group>
        )}

        {/* =================================================================
            SHOT 14 [2229..2426]: EMİR'S BEDROOM WINDOW RECOGNIZING THE PURPLE MOUNTAIN (UNOBSTRUCTED!)
        ================================================================= */}
        {frame >= 2229 && frame < 2427 && (
          <group>
            <ShoeValleyBackdrop3D showPurplePeak showRiver={false} />
            <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[10, 10]} />
              <meshStandardMaterial color="#9c6438" />
            </mesh>
            {/* Bedroom Wall with Tall Open White-Framed Window + Curtains + Bed Headboard! */}
            <mesh position={[-5.4, 3.6, -3.2]}>
              <boxGeometry args={[4.4, 8.2, 0.3]} />
              <meshStandardMaterial color="#fef3c7" />
            </mesh>
            <mesh position={[5.4, 3.6, -3.2]}>
              <boxGeometry args={[4.4, 8.2, 0.3]} />
              <meshStandardMaterial color="#fef3c7" />
            </mesh>
            <mesh position={[0, 0.85, -3.2]}>
              <boxGeometry args={[6.6, 1.8, 0.3]} />
              <meshStandardMaterial color="#fef3c7" />
            </mesh>
            <mesh position={[0, 7.6, -3.2]}>
              <boxGeometry args={[15, 1.2, 0.3]} />
              <meshStandardMaterial color="#fef3c7" />
            </mesh>
            {/* Soft Blue Side Curtains */}
            {[-3.1, 3.1].map((cx, i) => (
              <mesh key={i} position={[cx, 4.4, -2.92]}>
                <boxGeometry args={[0.72, 5.2, 0.16]} />
                <meshStandardMaterial color="#3b82f6" roughness={0.85} />
              </mesh>
            ))}
            {/* Crisp White Window Sill & Cozy Bed Corner */}
            <mesh position={[0, 1.8, -3.05]}>
              <boxGeometry args={[6.8, 0.22, 0.52]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <group position={[-2.4, 0, -0.8]}>
              <mesh position={[0, 0.5, 0]} castShadow>
                <boxGeometry args={[2.2, 0.9, 2.8]} />
                <meshStandardMaterial color="#60a5fa" roughness={0.8} />
              </mesh>
              <mesh position={[0, 1.02, -1.0]}>
                <boxGeometry args={[1.4, 0.26, 0.65]} />
                <meshStandardMaterial color="#ffffff" roughness={0.85} />
              </mesh>
            </group>
            <EmirActor
              position={[0.45, 0, -0.5]}
              rotation={[0, frame < 2340 ? Math.PI + 0.25 : 0, 0]}
              pose="talk"
              mood={frame < 2340 ? 'shocked' : 'happy'}
              mouthOpen={rms * 0.85}
            />
          </group>
        )}

        {/* =================================================================
            SHOT 15 [2427..2704]: ESCAPE LADDER + STRIPED BARRICADES + YELLOW "!" SIGNS + WILDFLOWER MEADOW (f_7.jpg 1:1!)
        ================================================================= */}
        {frame >= 2427 && frame < 2705 && (
          <group>
            <ShoeValleyBackdrop3D showPurplePeak showRiver={false} />
            <mesh position={[0, 14, -7.5]} rotation={[0.18, 0, 0]}>
              <boxGeometry args={[46, 30, 6]} />
              <meshStandardMaterial map={leatherTex} />
            </mesh>
            {[-0.65, 0.65].map((lx, i) => (
              <mesh key={i} position={[lx, 9.5, -1.2]}>
                <boxGeometry args={[0.18, 19.5, 0.18]} />
                <meshStandardMaterial color="#78472a" />
              </mesh>
            ))}
            {Array.from({length: 19}, (_, r) => (
              <mesh key={r} position={[0, 0.6 + r * 0.95, -1.2]}>
                <boxGeometry args={[1.35, 0.12, 0.12]} />
                <meshStandardMaterial color="#b47442" />
              </mesh>
            ))}
            {/* Alternating Red & White Striped Barricade Poles Flanking Ladder Cleanly (ZERO Emir Clipping!) */}
            <mesh position={[-3.0, 5.2, -0.5]} rotation={[0, 0, -0.18]}>
              <cylinderGeometry args={[0.24, 0.24, 13.5, 10]} />
              <meshStandardMaterial map={rwStripeTex} />
            </mesh>
            <mesh position={[3.0, 5.2, -0.5]} rotation={[0, 0, 0.18]}>
              <cylinderGeometry args={[0.24, 0.24, 13.5, 10]} />
              <meshStandardMaterial map={rwStripeTex} />
            </mesh>
            {/* Crisp Yellow "!" Exclamation Warning Triangles on Posts */}
            {[-4.2, 4.2].map((sx, i) => (
              <group key={i} position={[sx, 2.8, 0.4]}>
                <mesh position={[0, -1.4, 0]}>
                  <boxGeometry args={[0.32, 3.0, 0.32]} />
                  <meshStandardMaterial color="#5c361a" />
                </mesh>
                <mesh position={[0, 0.2, 0.2]}>
                  <planeGeometry args={[1.9, 1.9]} />
                  <meshBasicMaterial map={exclamTex} transparent />
                </mesh>
              </group>
            ))}
            {/* 3D Stemmed & Gently Swaying Wildflowers Across the Meadow! */}
            {Array.from({length: 22}, (_, i) => (
              <WildflowerCluster3D
                key={i}
                position={[(detHash(i * 3.1) - 0.5) * 15, 0, 1.2 + detHash(i * 7.3) * 9.5]}
                color={['#ec4899', '#facc15', '#ffffff', '#ef4444', '#3b82f6'][i % 5]}
                frame={frame}
                phase={i * 0.9}
              />
            ))}
            {(() => {
              const climbT = clamp((frame - 2427) / 96, 0, 1);
              const ey = lerp(13.5, 0, climbT);
              const ez = climbT < 0.99 ? -0.6 : lerp(-0.6, 2.2, clamp((frame - 2523) / 60, 0, 1));
              const isFlopped = frame >= 2635;
              return (
                <EmirActor
                  position={[0, isFlopped ? 0.35 : ey, ez]}
                  rotation={[isFlopped ? -Math.PI / 2 : 0, 0, 0]}
                  pose={climbT < 0.99 ? 'walk' : isFlopped ? 'idle' : 'cheerBounce'}
                  mood="laugh"
                  mouthOpen={rms * 0.85}
                  withBackpack
                />
              );
            })()}
          </group>
        )}

        {/* =================================================================
            SHOT 16 [2705..2917] & SHOT 18A [3210..3284]: DIRT PATH & WIDE SECOND GIANT BOOT REVEAL!
        ================================================================= */}
        {((frame >= 2705 && frame < 2918) || (frame >= 3210 && frame < 3285)) && (
          <group>
            <ShoeValleyBackdrop3D showPurplePeak showRiver={false} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 22]}>
              <planeGeometry args={[4.4, 72]} />
              <meshStandardMaterial color="#8c6239" roughness={0.95} />
            </mesh>
            {/* Second Giant Boot placed cleanly in valley distance so ENTIRE boot + laces shine in frame! */}
            <GiantBrownBoot3D
              position={[0, 0, -24]}
              rotation={[0, -0.55, 0]}
              scale={0.92}
              populated={frame >= 3210}
            />
            {(() => {
              const isRunningBack = frame >= 3210;
              const zPos = isRunningBack
                ? lerp(42, 26, (frame - 3210) / 74)
                : frame < 2785
                  ? lerp(42, 30, (frame - 2705) / 80)
                  : 30;
              return (
                <EmirActor
                  position={[0, 0, zPos]}
                  rotation={[0, Math.PI, 0]}
                  pose={isRunningBack ? 'run' : frame < 2785 ? 'walk' : 'shocked'}
                  mood={isRunningBack ? 'happy' : 'shocked'}
                  withBackpack
                />
              );
            })()}
          </group>
        )}

        {/* =================================================================
            SHOT 17 [2918..3209]: VAST EMPTY SECOND SHOE + DETAILED POP-IN COTTAGES (f_8.jpg 1:1!)
        ================================================================= */}
        {frame >= 2918 && frame < 3210 && (
          <group key="shot17_empty_second_shoe">
            <ShoeValleyBackdrop3D showPurplePeak={false} showRiver={false} />
            <GiantBrownBoot3D position={[0, -2.1, 0]} scale={1.45} populated={false} />
            {/* Recessed Dark-Edged Torn Wall Opening Showing Sky + Emerald Hills + Sunbeam God-Ray! */}
            <group position={[6.2, 9.2, -17.6]} rotation={[0, -0.25, 0]}>
              <mesh position={[0, 0, -0.15]}>
                <circleGeometry args={[2.9, 14]} />
                <meshBasicMaterial color="#3b1d0b" />
              </mesh>
              <mesh position={[0, 0.2, 0]}>
                <circleGeometry args={[2.4, 14]} />
                <meshBasicMaterial color="#7dd3fc" />
              </mesh>
              <mesh position={[0, -0.95, 0.06]}>
                <circleGeometry args={[1.95, 14, 0, Math.PI]} />
                <meshBasicMaterial color="#38c148" />
              </mesh>
              {/* Soft Diagonal Sunbeam God-Ray Slicing Into Empty Shoe */}
              <mesh position={[-2.2, -4.6, 5.2]} rotation={[0.62, 0, 0.42]}>
                <coneGeometry args={[3.4, 14, 16, 1, true]} />
                <meshBasicMaterial color="#fef08a" transparent opacity={0.14} side={THREE.DoubleSide} depthWrite={false} />
              </mesh>
            </group>
            <EmirActor
              position={[0, 0.56, 3.2]}
              pose="talk"
              mood="shocked"
              mouthOpen={rms * 0.85}
              withBackpack
            />
            {/* Detailed Storybook Cottages Popping Into the Vast Empty Floor [3095..3209]! */}
            {frame >= 3095 &&
              [
                [-8.5, -6.5, '#ef4444'],
                [-2.8, -7.2, '#3b82f6'],
                [2.8, -7.2, '#eab308'],
                [8.5, -6.5, '#22c55e'],
                [-7.0, -1.0, '#a855f7'],
                [7.0, -1.0, '#f97316'],
              ].map(([hx, hz, rc], i) => {
                const sc =
                  spring({
                    frame: Math.max(0, frame - 3095 - i * 8),
                    fps,
                    config: {damping: 11, stiffness: 220},
                  }) * 0.52;
                return (
                  <DetailedStorybookHouse3D
                    key={i}
                    position={[hx as number, 0.56, hz as number]}
                    scale={sc}
                    roofColor={rc as string}
                    accentColor={rc as string}
                  />
                );
              })}
          </group>
        )}

        {/* =================================================================
            SHOT 19 & 20 [3509..3904] & FINAL AERIAL [4085..4185]: BOTH BOOTS + WOODEN BRIDGE + NINE'S CENTER HOUSE
        ================================================================= */}
        {((frame >= 3509 && frame < 3905) || frame >= 4085) && (
          <group>
            <ShoeValleyBackdrop3D showPurplePeak showRiver />
            <GiantBrownBoot3D position={[-29, 0, -24]} rotation={[0, 0.28, 0]} scale={0.78} populated />
            <GiantBrownBoot3D position={[29, 0, -24]} rotation={[0, -0.28, 0]} scale={0.78} populated />

            {/* High Visible Arched Wooden Viaduct Bridge Spanning Both Boots Across the River! */}
            <group position={[0, 0, -16]}>
              <mesh position={[0, 4.4, 0]} castShadow receiveShadow>
                <boxGeometry args={[38, 0.85, 5.2]} />
                <meshStandardMaterial color="#b47442" roughness={0.84} />
              </mesh>
              {[-2.4, 2.4].map((rz, i) => (
                <mesh key={i} position={[0, 5.6, rz]}>
                  <boxGeometry args={[38, 0.28, 0.28]} />
                  <meshStandardMaterial color="#78472a" />
                </mesh>
              ))}
              {[-14, -7, 0, 7, 14].map((px, i) => (
                <mesh key={i} position={[px, 2.1, 0]} castShadow>
                  <boxGeometry args={[1.1, 4.4, 4.4]} />
                  <meshStandardMaterial color="#78472a" roughness={0.9} />
                </mesh>
              ))}
              {[-12, -5.5, 5.5, 12].map((lx, i) => (
                <StreetLamp3D key={i} position={[lx, 4.8, 2.2]} />
              ))}
            </group>

            {frame >= 3575 && frame < 3685 ? (
              /* Elevated Wooden Bridge Construction Deck with Builders Carrying Planks CLEANLY IN HANDS! */
              <group key="bridge_builders_deck" position={[0, 0, 0]}>
                <mesh position={[0, 0, 0]} castShadow receiveShadow>
                  <boxGeometry args={[9.6, 0.6, 32]} />
                  <meshStandardMaterial color="#b47442" roughness={0.86} />
                </mesh>
                {[-4.6, 4.6].map((rx, i) => (
                  <mesh key={i} position={[rx, 1.35, 0]}>
                    <boxGeometry args={[0.26, 0.28, 32]} />
                    <meshStandardMaterial color="#78472a" />
                  </mesh>
                ))}
                {[
                  [-2.8, 5.2, '#ef4444'],
                  [0.0, 3.2, '#2563eb'],
                  [2.8, 4.8, '#22c55e'],
                ].map(([bx, bz, bc], i) => (
                  <group key={i} position={[bx as number, 0.3, (bz as number) - ((frame - 3575) / 110) * 6]}>
                    <ModernRobloxCharacter
                      outfitPreset="varsityJacket"
                      headwear="cap"
                      primaryColor={bc as string}
                      secondaryColor="#facc15"
                      accentColor="#facc15"
                      skinColor="#f4cba3"
                      pose="cheerBounce"
                      mood="happy"
                    />
                    {/* Wooden Plank Carried Right in Their Outstretched Hands (Zero Floating, Zero Clipping!) */}
                    <mesh position={[0, 2.48, 0.92]} castShadow>
                      <boxGeometry args={[2.5, 0.24, 0.45]} />
                      <meshStandardMaterial color="#b47442" roughness={0.85} />
                    </mesh>
                  </group>
                ))}
              </group>
            ) : (
              /* Grand Brick Center Plaza + Nine's New House + Twin Flower Planters + Visitors Bringing Gifts! */
              <group key="center_plaza_group" position={[0, 0, 0]}>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} receiveShadow>
                  <circleGeometry args={[18, 36]} />
                  <meshStandardMaterial map={brickTex} roughness={0.82} />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
                  <planeGeometry args={[2.8, 34]} />
                  <meshStandardMaterial color="#c25934" />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
                  <ringGeometry args={[10.5, 11.8, 36]} />
                  <meshStandardMaterial color="#c25934" />
                </mesh>
                <NinesPurpleHouse3D position={[0, 0.06, -5.5]} />
                {[-4.2, 4.2].map((fx, i) => (
                  <group key={i} position={[fx, 0.4, 2.2]}>
                    <mesh castShadow>
                      <boxGeometry args={[3.8, 0.72, 2.2]} />
                      <meshStandardMaterial color="#8b5a32" />
                    </mesh>
                    <mesh position={[0, 0.4, 0]}>
                      <boxGeometry args={[3.4, 0.14, 1.8]} />
                      <meshStandardMaterial color="#22c55e" />
                    </mesh>
                    {[-1.1, 0, 1.1].map((px, pi) => (
                      <mesh key={pi} position={[px, 0.62, 0]}>
                        <sphereGeometry args={[0.24, 8, 8]} />
                        <meshStandardMaterial color={['#facc15', '#ec4899', '#ef4444'][pi]} />
                      </mesh>
                    ))}
                  </group>
                ))}
                <NineActor position={[0, 0.06, 1.8]} pose="wave" mood="laugh" mouthOpen={0.35} />
                <RibbonedGiftBox3D position={[-0.95, 0.44, 3.3]} color="#2563eb" ribbonColor="#facc15" />
                <RibbonedGiftBox3D position={[0.95, 0.44, 3.3]} color="#ef4444" ribbonColor="#facc15" />
                <EmirActor
                  position={[lerp(-7.8, -2.0, clamp((frame - 3767) / 90, 0, 1)), 0.06, 4.4]}
                  rotation={[0, Math.PI / 2, 0]}
                  pose={frame < 3857 ? 'run' : 'cheerBounce'}
                  mood="laugh"
                />
                <ModernRobloxCharacter
                  outfitPreset="casualTee"
                  headwear="shortQuiff"
                  primaryColor="#ef4444"
                  secondaryColor="#1e3a5f"
                  skinColor="#f4cba3"
                  position={[lerp(7.8, 2.0, clamp((frame - 3767) / 90, 0, 1)), 0.06, 4.4]}
                  rotation={[0, -Math.PI / 2, 0]}
                  pose={frame < 3857 ? 'run' : 'cheerBounce'}
                  mood="laugh"
                />
              </group>
            )}
          </group>
        )}

        {/* =================================================================
            SHOT 21 [3905..4084]: EMİR'S NEW LUSH DETAILED BACKYARD INSIDE SHOE 2 + NEIGHBOR STINK GAG!
        ================================================================= */}
        {frame >= 3905 && frame < 4085 && (
          <group>
            <ShoeValleyBackdrop3D showPurplePeak={false} showRiver={false} />
            <GiantBrownBoot3D position={[0, -2.15, -4]} scale={1.35} populated={false} />
            {/* Lush Emerald Backyard Lawn */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.65, 0]} receiveShadow>
              <circleGeometry args={[17.0, 36]} />
              <meshStandardMaterial color="#3ec947" roughness={0.9} />
            </mesh>
            {/* Emir's Brand-New Detailed Blue-Roofed House + Neighboring Cottages! */}
            <DetailedStorybookHouse3D
              position={[0.5, 0.65, -7.2]}
              scale={0.85}
              wallColor="#ffffff"
              roofColor="#2563eb"
              accentColor="#1d4ed8"
            />
            <DetailedStorybookHouse3D
              position={[-8.8, 0.65, -6.5]}
              rotation={[0, 0.25, 0]}
              scale={0.78}
              wallColor="#fef3c7"
              roofColor="#f97316"
              accentColor="#ea580c"
            />
            <DetailedStorybookHouse3D
              position={[9.2, 0.65, -6.5]}
              rotation={[0, -0.25, 0]}
              scale={0.78}
              wallColor="#fce7f3"
              roofColor="#ef4444"
              accentColor="#dc2626"
            />
            {/* Cozy Leafy Backyard Tree */}
            <group position={[-4.8, 0.65, -1.8]}>
              <mesh position={[0, 1.8, 0]} castShadow>
                <cylinderGeometry args={[0.28, 0.42, 3.6, 8]} />
                <meshStandardMaterial color="#78472a" />
              </mesh>
              <mesh position={[0, 4.2, 0]} castShadow>
                <dodecahedronGeometry args={[1.9, 0]} />
                <meshStandardMaterial color="#22c55e" flatShading />
              </mesh>
            </group>
            {/* White Picket Fence with Horizontal Rails */}
            <mesh position={[0, 1.35, -1.2]}>
              <boxGeometry args={[14.0, 0.16, 0.12]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 1.9, -1.2]}>
              <boxGeometry args={[14.0, 0.16, 0.12]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            {Array.from({length: 15}, (_, i) => (
              <mesh key={i} position={[-6.8 + i * 0.98, 1.55, -1.2]}>
                <boxGeometry args={[0.24, 1.8, 0.14]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
            ))}
            {/* Wooden Flower Bed in Foreground */}
            <group position={[3.2, 1.0, 3.2]}>
              <mesh castShadow>
                <boxGeometry args={[2.6, 0.55, 1.6]} />
                <meshStandardMaterial color="#8b5a32" />
              </mesh>
              {[-0.7, 0, 0.7].map((fx, i) => (
                <mesh key={i} position={[fx, 0.45, 0]}>
                  <sphereGeometry args={[0.24, 8, 8]} />
                  <meshStandardMaterial color={['#ec4899', '#facc15', '#ef4444'][i]} />
                </mesh>
              ))}
            </group>
            <EmirActor
              position={[0.8, 0.65, 2.2]}
              pose="cheerBounce"
              mood={frame >= 4025 ? 'sideEye' : 'laugh'}
              mouthOpen={rms * 0.85}
            />
            <ModernRobloxCharacter
              outfitPreset="casualTee"
              headwear="cap"
              primaryColor="#f8fafc"
              secondaryColor="#78350f"
              skinColor="#f4cba3"
              position={[-3.2, 0.65, 2.2]}
              rotation={[0, 0.65, 0]}
              pose="sit"
              mood="happy"
            />
            {frame >= 4025 && <GreenStinkFumes position={[-2.7, 1.15, 2.5]} frame={frame} scale={1.35} />}
          </group>
        )}
      </ThreeCanvas>

      <ShoeTownCaptions frame={frame} />
    </AbsoluteFill>
  );
};
