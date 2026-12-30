import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import manifestJson from '../../public/audio/infinite_loop/manifest.json';
import voRmsJson from '../../public/audio/infinite_loop/vo_rms.json';
import {SFX_FILES} from '../audio/SFXRegistry';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {
  ModernRobloxCharacter,
  type ModernRobloxCharacterProps,
} from '../components/ModernRobloxCharacter';
import {ArtisticCinemaLightingV13} from '../lighting/ArtisticCinemaLightingV13';
import {ArtisticSkyDomeV13} from '../locations/ArtisticSkyDomeV13';
import {
  ArtisticTree3D,
  CinemaLookOverlayV13,
} from '../locations/ArtisticWorldAssetsV13';
import {
  HandheldPhone3D,
  RingLightTripod3D,
} from '../props/CreatorMetaProps3D';
import {ViralCaptions, type ViralCaptionLine} from '../vfx/ViralCaptionEngine';

interface LoopManifestLine extends ViralCaptionLine {
  file: string;
  durationSec: number;
  frames60: number;
}

interface LoopManifest {
  fps: number;
  totalFrames: number;
  totalSec: number;
  lines: LoopManifestLine[];
}

const MANIFEST = manifestJson as LoopManifest;
const VO_RMS = voRmsJson as Record<string, number[]>;
const LINES = MANIFEST.lines;

export const IN_THIS_TOWN_INFINITE_LOOP_DURATION = MANIFEST.totalFrames; // 432f = 7.200s @ 60 FPS (4 exact bars!)

const LOOP_SPAN = 48.0; // Exact Z-period of the 3-zone infinite house tunnel
const CAM_START_Z = 10.2;

const KEVIN_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'casualTee',
  headwear: 'shortQuiff',
  primaryColor: '#2563eb',
  secondaryColor: '#1e293b',
  accentColor: '#facc15',
  skinColor: '#F2CCA8',
};

const TOBY_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'messyNoGlasses',
  primaryColor: '#10b981',
  secondaryColor: '#1f2937',
  accentColor: '#fef08a',
  skinColor: '#E8BC96',
};

function getMouthOpenForLine(frame: number, lineId: string): number {
  const line = LINES.find((l) => l.id === lineId);
  if (!line) return 0;
  if (frame >= line.startFrame && frame <= line.endFrame) {
    const arr = VO_RMS[line.id];
    if (!arr || arr.length === 0) return 0.38;
    const idx = Math.min(arr.length - 1, Math.max(0, frame - line.startFrame));
    return arr[idx] ?? 0;
  }
  return 0;
}

/** Wall with a clean centered open doorway (left pillar + right pillar + top lintel) */
const OpenDoorwayWall3D: React.FC<{
  z: number;
  width?: number;
  height?: number;
  doorWidth?: number;
  doorHeight?: number;
  wallColor: string;
  trimColor?: string;
}> = ({
  z,
  width = 11.2,
  height = 6.2,
  doorWidth = 3.5,
  doorHeight = 4.6,
  wallColor,
  trimColor = '#f8fafc',
}) => {
  const sideW = (width - doorWidth) * 0.5;
  const lintelH = height - doorHeight;
  return (
    <group position={[0, 0, z]}>
      {/* Left Wall */}
      <mesh position={[-(doorWidth * 0.5 + sideW * 0.5), height * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[sideW, height, 0.45]} />
        <meshStandardMaterial color={wallColor} roughness={0.78} />
      </mesh>
      {/* Right Wall */}
      <mesh position={[doorWidth * 0.5 + sideW * 0.5, height * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[sideW, height, 0.45]} />
        <meshStandardMaterial color={wallColor} roughness={0.78} />
      </mesh>
      {/* Top Lintel */}
      <mesh position={[0, doorHeight + lintelH * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[doorWidth, lintelH, 0.45]} />
        <meshStandardMaterial color={wallColor} roughness={0.78} />
      </mesh>
      {/* Crisp Door Frame Trim */}
      <mesh position={[-doorWidth * 0.5, doorHeight * 0.5, 0]}>
        <boxGeometry args={[0.18, doorHeight, 0.54]} />
        <meshStandardMaterial color={trimColor} roughness={0.45} />
      </mesh>
      <mesh position={[doorWidth * 0.5, doorHeight * 0.5, 0]}>
        <boxGeometry args={[0.18, doorHeight, 0.54]} />
        <meshStandardMaterial color={trimColor} roughness={0.45} />
      </mesh>
      <mesh position={[0, doorHeight, 0]}>
        <boxGeometry args={[doorWidth + 0.36, 0.2, 0.54]} />
        <meshStandardMaterial color={trimColor} roughness={0.45} />
      </mesh>
    </group>
  );
};

/** One complete 48-unit House Tunnel Cycle (Front Yard + Living Room + Neon Studio) */
const HouseLoopCycle3D: React.FC<{zOffset: number}> = ({zOffset}) => {
  const frame = useCurrentFrame();
  const mouthMascot = getMouthOpenForLine(frame, 'vo_01');
  const mouthKevin = getMouthOpenForLine(frame, 'vo_02');
  const mouthToby = getMouthOpenForLine(frame, 'vo_03');

  const grassTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillRect(64, 64, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(8, 6);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  return (
    <group position={[0, 0, zOffset]}>
      {/* ============ ZONE 1: SUNNY FRONT YARD & HOUSE EXTERIOR (z: +16 -> 0) ============ */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 8]} receiveShadow>
        <planeGeometry args={[28, 16]} />
        <meshStandardMaterial map={grassTex} roughness={0.85} />
      </mesh>
      {/* Stone Porch Walkway leading straight into the open front door */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 8]} receiveShadow>
        <planeGeometry args={[3.6, 16]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.72} />
      </mesh>
      <ArtisticTree3D position={[-6.4, 0, 5.2]} scale={1.15} />
      <ArtisticTree3D position={[6.4, 0, 4.5]} scale={1.2} />

      {/* Warm Suburban House Facade + Pitched Roof + Open Doorway at z = 0 */}
      <OpenDoorwayWall3D z={0} width={11.4} height={6.2} doorWidth={3.6} doorHeight={4.6} wallColor="#fef3c7" />
      {/* Pitched Terracotta Roof */}
      <mesh position={[-3.0, 7.2, 0]} rotation={[0, 0, 0.36]} castShadow>
        <boxGeometry args={[6.8, 0.36, 1.4]} />
        <meshStandardMaterial color="#ea580c" roughness={0.62} />
      </mesh>
      <mesh position={[3.0, 7.2, 0]} rotation={[0, 0, -0.36]} castShadow>
        <boxGeometry args={[6.8, 0.36, 1.4]} />
        <meshStandardMaterial color="#ea580c" roughness={0.62} />
      </mesh>
      {/* House Windows flanking the front door */}
      {[-3.8, 3.8].map((wx, idx) => (
        <mesh key={idx} position={[wx, 3.3, 0.25]}>
          <boxGeometry args={[1.6, 1.5, 0.1]} />
          <meshStandardMaterial color="#bae6fd" emissive="#fef08a" emissiveIntensity={0.35} />
        </mesh>
      ))}

      {/* Mascot standing on porch speaking vo_01 */}
      <ModernRobloxCharacter
        {...CHANNEL_MASCOT_PROPS}
        position={[-0.95, 0, 3.6]}
        rotation={[0, 0.2, 0]}
        pose="talk"
        mood="chill"
        mouthOpen={mouthMascot}
        smoothPhysics
        autoBlink
        boneProps={{rightHand: <HandheldPhone3D mode="viral" scale={1.08} />}}
        rightHandGrip="pointForward"
      />

      {/* ============ ZONE 2: WARM LIVING ROOM (z: 0 -> -16) ============ */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -8]} receiveShadow>
        <planeGeometry args={[11.4, 16]} />
        <meshStandardMaterial color="#d97706" roughness={0.68} />
      </mesh>
      {/* Living Room Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 6.2, -8]}>
        <planeGeometry args={[11.4, 16]} />
        <meshStandardMaterial color="#fffbeb" roughness={0.85} />
      </mesh>
      {/* Left & Right Living Room Walls */}
      <mesh position={[-5.5, 3.1, -8]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[16, 6.2]} />
        <meshStandardMaterial color="#fde68a" roughness={0.75} />
      </mesh>
      <mesh position={[5.5, 3.1, -8]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[16, 6.2]} />
        <meshStandardMaterial color="#fde68a" roughness={0.75} />
      </mesh>
      {/* Cozy Sofa on the right side */}
      <group position={[3.4, 0, -7.8]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[3.4, 0.85, 1.5]} />
          <meshStandardMaterial color="#dc2626" roughness={0.78} />
        </mesh>
        <mesh position={[0, 1.15, -0.55]} castShadow>
          <boxGeometry args={[3.4, 1.1, 0.42]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.78} />
        </mesh>
      </group>
      <pointLight position={[0, 5.2, -7.5]} color="#fef3c7" intensity={2.2} distance={18} />

      {/* Kevin filming inside Living Room speaking vo_02 */}
      <RingLightTripod3D position={[-2.9, 0, -10.4]} rotation={[0, 0.55, 0]} lit color="#fef08a" />
      <ModernRobloxCharacter
        {...KEVIN_PROPS}
        position={[-0.95, 0, -12.4]}
        rotation={[0, 0.2, 0]}
        pose="talk"
        mood="happy"
        mouthOpen={mouthKevin}
        smoothPhysics
        autoBlink
        boneProps={{rightHand: <HandheldPhone3D mode="viral" scale={1.08} />}}
        rightHandGrip="pointForward"
      />

      {/* ============ ZONE 3: NEON CREATOR STUDIO ROOM (z: -16 -> -32) ============ */}
      <OpenDoorwayWall3D z={-16} width={11.4} height={6.2} doorWidth={3.6} doorHeight={4.6} wallColor="#1e293b" trimColor="#38bdf8" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -24]} receiveShadow>
        <planeGeometry args={[11.4, 16]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.62} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 6.2, -24]}>
        <planeGeometry args={[11.4, 16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.85} />
      </mesh>
      <mesh position={[-5.5, 3.1, -24]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[16, 6.2]} />
        <meshStandardMaterial color="#312e81" roughness={0.72} />
      </mesh>
      <mesh position={[5.5, 3.1, -24]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[16, 6.2]} />
        <meshStandardMaterial color="#312e81" roughness={0.72} />
      </mesh>
      {/* Glowing Neon LED Wall Bars */}
      <mesh position={[-5.35, 3.6, -24]}>
        <boxGeometry args={[0.1, 0.22, 10]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
      <mesh position={[5.35, 3.6, -24]}>
        <boxGeometry args={[0.1, 0.22, 10]} />
        <meshBasicMaterial color="#f472b6" />
      </mesh>
      <pointLight position={[0, 5.2, -24]} color="#7dd3fc" intensity={2.4} distance={18} />

      {/* Toby filming inside Neon Studio speaking vo_03 */}
      <RingLightTripod3D position={[-2.9, 0, -26.4]} rotation={[0, 0.55, 0]} lit color="#38bdf8" />
      <ModernRobloxCharacter
        {...TOBY_PROPS}
        position={[-0.95, 0, -28.4]}
        rotation={[0, 0.2, 0]}
        pose="talk"
        mood="laugh"
        mouthOpen={mouthToby}
        smoothPhysics
        autoBlink
        boneProps={{rightHand: <HandheldPhone3D mode="viral" scale={1.08} />}}
        rightHandGrip="pointForward"
      />

      {/* Back Patio Archway at z = -32 opening straight back out to the next cycle! */}
      <OpenDoorwayWall3D z={-32} width={11.4} height={6.2} doorWidth={3.8} doorHeight={4.7} wallColor="#312e81" trimColor="#f8fafc" />
    </group>
  );
};

/** Continuous Constant-Velocity Forward Camera Rig (Frame 0 === Frame 756) */
const ContinuousHouseCameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();

  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const progress = frame / IN_THIS_TOWN_INFINITE_LOOP_DURATION; // 0 -> 1
    const camZ = CAM_START_Z - progress * LOOP_SPAN;
    // Periodic cosine weave: stays at x=-0.30 when viewing each speaker, glides to x=+0.80 when passing them!
    const camX = 0.25 - 0.55 * Math.cos(progress * Math.PI * 6);
    const camY = 2.9 + Math.sin(progress * Math.PI * 6) * 0.08;

    cam.position.set(camX, camY, camZ);
    cam.fov = 45;
    cam.updateProjectionMatrix();
    cam.lookAt(camX * 0.35 - 0.12, 2.7, camZ - 6.8);
  }, [camera, frame]);

  return null;
};

/** Top Safe Context Pill */
const TopHouseLoopPill: React.FC<{text: string; accent: string}> = ({text, accent}) => (
  <div
    style={{
      position: 'absolute',
      top: 52,
      left: 0,
      right: 0,
      display: 'flex',
      justifyContent: 'center',
      pointerEvents: 'none',
      zIndex: 50,
    }}
  >
    <div
      style={{
        background: 'rgba(15, 23, 42, 0.84)',
        border: `3px solid ${accent}`,
        borderRadius: 999,
        padding: '10px 28px',
        boxShadow: `0 6px 24px rgba(0,0,0,0.45), 0 0 18px ${accent}55`,
        fontFamily: '"Arial Black", "Montserrat", sans-serif',
        fontSize: 28,
        fontWeight: 900,
        color: '#ffffff',
        letterSpacing: 1.4,
      }}
    >
      {text}
    </div>
  </div>
);

export const InThisTownInfiniteLoop: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      {/* Exact 4-Bar Seamless Looping BGM (133.33 BPM, 0-click boundary!) */}
      <Audio src={staticFile('audio/infinite_loop/bgm_loop.wav')} volume={0.24} />

      {/* Subtle Doorway Whoosh SFX as camera glides through each doorway */}
      <Sequence from={118} durationInFrames={18}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.24} />
      </Sequence>
      <Sequence from={262} durationInFrames={18}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.24} />
      </Sequence>
      <Sequence from={406} durationInFrames={18}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.24} />
      </Sequence>

      {/* 3 Fast Viral Voices across the 3 continuous house layers */}
      {LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={Math.max(1, line.endFrame - line.startFrame + 1)}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Main Engine V13 3D Canvas */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 45, near: 0.03, far: 2500, position: [0, 2.9, CAM_START_Z]}}
      >
        <ContinuousHouseCameraRig />
        <ArtisticCinemaLightingV13 preset="goldenDay" exposure={1.04} />
        <ArtisticSkyDomeV13 mood="goldenDay" />
        {/* Primary cycle + cloned next cycle at -48 so Frame 431 seamlessly wraps to Frame 0! */}
        <HouseLoopCycle3D zOffset={0} />
        <HouseLoopCycle3D zOffset={-LOOP_SPAN} />
      </ThreeCanvas>

      <CinemaLookOverlayV13 mood="goldenDay" />
      <TopHouseLoopPill text="IN THIS TOWN ♾️" accent="#facc15" />
      <ViralCaptions lines={LINES} maxWordsPerChunk={2} bottom="24%" locale="en-US" />
    </AbsoluteFill>
  );
};
