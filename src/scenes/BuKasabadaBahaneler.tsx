import React, {useMemo} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {
  BAHANELER_DURATION,
  BAHANELER_LINES,
  BAHANELER_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/bahaneler/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {ModernSuburbanTown} from '../locations/ModernSuburbanTown';
import {BustlingMetroTown} from '../locations/BustlingMetroTown';
import {IndoorLoungeCorner} from '../locations/IndoorLoungeCorner';
import {DenseCrowdLayer} from '../locations/DenseCrowdLayer';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions} from '../vfx/ViralCaptionEngine';
import {SigmaEditFlash} from '../vfx/MemeEngineV11';
import {AnimeImpactFrames, MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {
  AuraFlame3D,
  ExplosionBurst3D,
  WeatherSystem3D,
} from '../vfx/WorldVFX3D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const BU_KASABADA_BAHANELER_DURATION = BAHANELER_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = BAHANELER_TIMELINE;
const S = BAHANELER_TIMELINE.scenes;

function getMouthOpen(frame: number, speakerFilter?: 'narrator' | 'kerem'): number {
  for (const line of BAHANELER_LINES) {
    if (speakerFilter && line.speaker !== speakerFilter) continue;
    if (frame >= line.startFrame && frame <= line.endFrame) {
      const arr = VO_RMS[line.id];
      if (!arr || arr.length === 0) return 0.35;
      const idx = Math.min(arr.length - 1, Math.max(0, frame - line.startFrame));
      return arr[idx] ?? 0;
    }
  }
  return 0;
}

function isSpeechActive(frame: number): boolean {
  for (const line of BAHANELER_LINES) {
    if (frame >= line.startFrame - 3 && frame <= line.endFrame + 3) return true;
  }
  return false;
}

/** Crisp Turkish UTF-8 3D Signboard */
const TurkishSignBoard3D: React.FC<{
  text: string;
  bgColor?: string;
  textColor?: string;
  borderColor?: string;
  width?: number;
  height?: number;
  fontSize?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({
  text,
  bgColor = '#ffffff',
  textColor = '#0f172a',
  borderColor = '#0f172a',
  width = 2.6,
  height = 0.85,
  fontSize = 60,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 18;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    ctx.fillStyle = textColor;
    ctx.font = `900 ${fontSize}px "Arial Black", "Montserrat", "Noto Sans", "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2, canvas.width - 64);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [text, bgColor, textColor, borderColor, fontSize]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow>
        <boxGeometry args={[width, height, 0.12]} />
        <meshStandardMaterial color={borderColor} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.065]}>
        <planeGeometry args={[width - 0.08, height - 0.08]} />
        <meshBasicMaterial map={texture} />
      </mesh>
    </group>
  );
};

/** Blocky Giant Green T-Rex (Scene 2) */
const BlockyTRex3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const frame = useCurrentFrame();
  const jawOpen = Math.abs(Math.sin(frame * 0.18)) * 0.25;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Legs */}
      <mesh position={[-0.45, 0.75, 0]} castShadow>
        <boxGeometry args={[0.45, 1.5, 0.55]} />
        <meshStandardMaterial color="#15803d" roughness={0.6} />
      </mesh>
      <mesh position={[0.45, 0.75, 0]} castShadow>
        <boxGeometry args={[0.45, 1.5, 0.55]} />
        <meshStandardMaterial color="#15803d" roughness={0.6} />
      </mesh>
      {/* Body */}
      <mesh position={[0, 2.0, 0.1]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[1.35, 1.4, 1.75]} />
        <meshStandardMaterial color="#22c55e" roughness={0.55} />
      </mesh>
      {/* Tail */}
      <mesh position={[0, 1.8, -1.25]} rotation={[0.12, 0, 0]} castShadow>
        <boxGeometry args={[0.7, 0.65, 1.4]} />
        <meshStandardMaterial color="#16a34a" roughness={0.6} />
      </mesh>
      {/* Tiny T-Rex Arms */}
      <mesh position={[-0.75, 2.05, 0.75]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.18, 0.45, 0.18]} />
        <meshStandardMaterial color="#15803d" />
      </mesh>
      <mesh position={[0.75, 2.05, 0.75]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.18, 0.45, 0.18]} />
        <meshStandardMaterial color="#15803d" />
      </mesh>
      {/* Head + Snout */}
      <group position={[0, 3.15, 0.85]}>
        <mesh castShadow>
          <boxGeometry args={[1.15, 0.9, 1.35]} />
          <meshStandardMaterial color="#22c55e" roughness={0.5} />
        </mesh>
        {/* Eyes */}
        <mesh position={[-0.59, 0.18, 0.25]}>
          <boxGeometry args={[0.05, 0.2, 0.2]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
        <mesh position={[0.59, 0.18, 0.25]}>
          <boxGeometry args={[0.05, 0.2, 0.2]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
        <mesh position={[-0.62, 0.18, 0.3]}>
          <boxGeometry args={[0.03, 0.1, 0.1]} />
          <meshBasicMaterial color="#020617" />
        </mesh>
        <mesh position={[0.62, 0.18, 0.3]}>
          <boxGeometry args={[0.03, 0.1, 0.1]} />
          <meshBasicMaterial color="#020617" />
        </mesh>
        {/* Lower Jaw + Teeth */}
        <group position={[0, -0.42 - jawOpen * 0.35, 0.1]} rotation={[jawOpen, 0, 0]}>
          <mesh>
            <boxGeometry args={[1.05, 0.28, 1.25]} />
            <meshStandardMaterial color="#15803d" />
          </mesh>
          <mesh position={[-0.3, 0.18, 0.45]}>
            <boxGeometry args={[0.12, 0.16, 0.12]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.3, 0.18, 0.45]}>
            <boxGeometry args={[0.12, 0.16, 0.12]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/** Real Full-Scale 3-Story Turkish Apartment Building lifting into the sky (Scene 3) */
const FlyingApartment3D: React.FC<{position: [number, number, number]; scale?: number}> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    {/* Massive 3-Story Concrete & Warm Plaster Building */}
    <mesh position={[0, 3.1, 0]} castShadow receiveShadow>
      <boxGeometry args={[4.6, 6.2, 3.6]} />
      <meshStandardMaterial color="#fde68a" roughness={0.68} />
    </mesh>
    {/* Ground Foundation Slab ripped off the dirt */}
    <mesh position={[0, -0.15, 0]}>
      <boxGeometry args={[4.95, 0.4, 3.95]} />
      <meshStandardMaterial color="#78716c" roughness={0.9} />
    </mesh>
    {/* Red Tiled Pitched Roof + Chimney */}
    <mesh position={[0, 7.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[3.9, 1.9, 4]} />
      <meshStandardMaterial color="#b91c1c" roughness={0.6} />
    </mesh>
    <mesh position={[1.1, 7.55, 0.3]}>
      <boxGeometry args={[0.45, 1.1, 0.45]} />
      <meshStandardMaterial color="#7f1d1d" />
    </mesh>
    {/* Apartment Front Entrance Door + Awning */}
    <mesh position={[0, 1.0, 1.83]}>
      <boxGeometry args={[1.05, 1.85, 0.08]} />
      <meshStandardMaterial color="#451a03" />
    </mesh>
    <mesh position={[0, 2.02, 2.05]}>
      <boxGeometry args={[1.45, 0.14, 0.55]} />
      <meshStandardMaterial color="#334155" />
    </mesh>
    {/* 3 Floors of Framed Windows + Balconies with Railings */}
    {[2.85, 4.7].map((fy) => (
      <group key={fy}>
        {[-1.35, 1.35].map((wx) => (
          <group key={wx} position={[wx, fy, 1.84]}>
            <mesh>
              <boxGeometry args={[1.05, 1.05, 0.06]} />
              <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.35} />
            </mesh>
            {/* Balcony slab & railing */}
            <mesh position={[0, -0.62, 0.32]}>
              <boxGeometry args={[1.35, 0.12, 0.68]} />
              <meshStandardMaterial color="#cbd5e1" />
            </mesh>
            <mesh position={[0, -0.32, 0.62]}>
              <boxGeometry args={[1.35, 0.5, 0.06]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
          </group>
        ))}
      </group>
    ))}
    {/* Ground floor side windows */}
    {[-1.45, 1.45].map((wx) => (
      <mesh key={wx} position={[wx, 1.15, 1.83]}>
        <boxGeometry args={[0.95, 0.95, 0.06]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.3} />
      </mesh>
    ))}
    {/* Swirling Lifting Clouds underneath the massive building */}
    {[-2.1, -0.7, 0.8, 2.1].map((cx, i) => (
      <mesh key={i} position={[cx, -0.55 - (i % 2) * 0.2, 0.4 * (i % 2 === 0 ? 1 : -1)]}>
        <boxGeometry args={[1.7, 0.72, 1.6]} />
        <meshStandardMaterial color="#f8fafc" transparent opacity={0.92} />
      </mesh>
    ))}
  </group>
);

/** Floating Ghost Sunglasses for Deleted Kerem (Scenes 9, 10, 12) */
const GhostSunglasses3D: React.FC<{
  position: [number, number, number];
  scale?: number;
  bobSpeed?: number;
}> = ({position, scale = 1, bobSpeed = 0.2}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame * bobSpeed) * 0.14;
  return (
    <group position={[position[0], position[1] + bob, position[2]]} scale={scale}>
      <mesh position={[-0.32, 0, 0]}>
        <boxGeometry args={[0.48, 0.34, 0.1]} />
        <meshStandardMaterial color="#020617" roughness={0.2} metalness={0.5} />
      </mesh>
      <mesh position={[0.32, 0, 0]}>
        <boxGeometry args={[0.48, 0.34, 0.1]} />
        <meshStandardMaterial color="#020617" roughness={0.2} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[0.2, 0.08, 0.08]} />
        <meshStandardMaterial color="#facc15" metalness={0.7} />
      </mesh>
      {/* Translucent ghost glow */}
      <mesh position={[0, -0.5, -0.05]}>
        <boxGeometry args={[0.75, 0.9, 0.5]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.28} />
      </mesh>
    </group>
  );
};

/** Blocky Car Key Prop (Scenes 11-13) */
const CarKeyProp3D: React.FC<{position: [number, number, number]; scale?: number}> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={scale} rotation={[0, 0, -0.35]}>
    <mesh position={[0, 0.22, 0]}>
      <boxGeometry args={[0.22, 0.28, 0.08]} />
      <meshStandardMaterial color="#0f172a" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.24, 0.05]}>
      <boxGeometry args={[0.1, 0.08, 0.02]} />
      <meshBasicMaterial color="#ef4444" />
    </mesh>
    <mesh position={[0, -0.08, 0]}>
      <boxGeometry args={[0.07, 0.36, 0.04]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
    </mesh>
  </group>
);

/** Blocky Orange Cat wearing Sunglasses Driving Red Drift Car (Scene 12) */
const OrangeCatDriftCar3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position, rotation = [0, 0, 0], scale = 1}) => {
  const frame = useCurrentFrame();
  const wheelSpin = frame * 0.55;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Red Car Body */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[2.5, 0.65, 1.35]} />
        <meshStandardMaterial color="#dc2626" roughness={0.35} metalness={0.25} />
      </mesh>
      {/* Windshield frame */}
      <mesh position={[0.35, 1.05, 0]} rotation={[0, 0, -0.22]}>
        <boxGeometry args={[0.12, 0.5, 1.2]} />
        <meshStandardMaterial color="#bae6fd" transparent opacity={0.65} />
      </mesh>
      {/* Headlights */}
      <mesh position={[1.27, 0.58, -0.42]}>
        <boxGeometry args={[0.06, 0.2, 0.26]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      <mesh position={[1.27, 0.58, 0.42]}>
        <boxGeometry args={[0.06, 0.2, 0.26]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      {/* 4 Wheels */}
      {[
        [-0.8, 0.28, 0.7],
        [0.8, 0.28, 0.7],
        [-0.8, 0.28, -0.7],
        [0.8, 0.28, -0.7],
      ].map(([wx, wy, wz], idx) => (
        <mesh key={idx} position={[wx, wy, wz]} rotation={[Math.PI / 2, wheelSpin, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.2, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>
      ))}
      {/* Cool Blocky Orange Cat Driver */}
      <group position={[-0.1, 1.15, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[0.58, 0.46, 0.54]} />
          <meshStandardMaterial color="#f97316" roughness={0.55} />
        </mesh>
        {/* Cat Ears */}
        <mesh position={[-0.22, 0.38, 0]}>
          <boxGeometry args={[0.14, 0.22, 0.14]} />
          <meshStandardMaterial color="#ea580c" />
        </mesh>
        <mesh position={[0.22, 0.38, 0]}>
          <boxGeometry args={[0.14, 0.22, 0.14]} />
          <meshStandardMaterial color="#ea580c" />
        </mesh>
        {/* Cat Sunglasses */}
        <mesh position={[-0.14, 0.12, 0.28]}>
          <boxGeometry args={[0.2, 0.14, 0.06]} />
          <meshBasicMaterial color="#020617" />
        </mesh>
        <mesh position={[0.14, 0.12, 0.28]}>
          <boxGeometry args={[0.2, 0.14, 0.06]} />
          <meshBasicMaterial color="#020617" />
        </mesh>
        {/* Cool smirk */}
        <mesh position={[0, -0.04, 0.28]}>
          <boxGeometry args={[0.16, 0.05, 0.04]} />
          <meshBasicMaterial color="#020617" />
        </mesh>
      </group>
      {/* Tire Drift Smoke Puffs behind rear wheels */}
      {[-1.55, -2.05, -2.5].map((sx, idx) => {
        const puff = 0.7 + 0.3 * Math.sin(frame * 0.4 + idx * 1.8);
        return (
          <mesh key={idx} position={[sx, 0.35 + idx * 0.14, 0.4 * (idx % 2 === 0 ? 1 : -1)]} scale={puff}>
            <boxGeometry args={[0.55, 0.45, 0.55]} />
            <meshStandardMaterial color="#cbd5e1" transparent opacity={0.72 - idx * 0.15} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Angled Bold Yellow "HUSS!" Popup Overlay */
const HussPopupOverlay: React.FC<{startFrame: number; durationFrames: number}> = ({
  startFrame,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const pop = spring({
    frame: local,
    fps,
    config: {damping: 10, stiffness: 280, mass: 0.65},
  });
  const fadeOut = interpolate(local, [durationFrames - 7, durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: '13%',
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 75,
        opacity: fadeOut,
        transform: `scale(${0.45 + pop * 0.7}) rotate(-6deg)`,
      }}
    >
      <div
        style={{
          fontFamily: '"Arial Black", "Montserrat", Impact, sans-serif',
          fontSize: 124,
          fontWeight: 900,
          letterSpacing: 4,
          color: '#FFE600',
          WebkitTextStroke: '6px #020617',
          textShadow: '0 10px 0 #020617, 0 0 42px rgba(255, 230, 0, 0.9)',
        }}
      >
        HUSS!
      </div>
    </div>
  );
};

/** Engine V11 3D World Choreography driven 100% by BAHANELER_TIMELINE + CinemaCameraRig */
const BahanelerWorld3D: React.FC = () => {
  const frame = useCurrentFrame();

  const protagMouth = getMouthOpen(frame, 'narrator');
  const keremMouth = getMouthOpen(frame, 'kerem');

  const cameraShots: CinemaShotCue[] = useMemo(
    () => [
      // Scene 1: Street intro + exact RMS-locked "Ben hariç." face crash-zoom!
      {
        id: 's1_street',
        preset: 'crowdWalkThrough',
        startFrame: S.s1Sokak.start,
        endFrame: T.benHaricZoomFrame,
        target: [0, 1.85, 0.2],
        distanceScale: 1.05,
        autoFrameSubjectHeight: 4.8,
      },
      {
        id: 's1_ben_haric_zoom',
        preset: 'crashZoom',
        startFrame: T.benHaricZoomFrame,
        endFrame: S.s1Sokak.end,
        target: [0, 3.05, 0.9],
        distanceScale: 1.35,
      },
      // Scene 2: Kerem left + Giant T-Rex right
      {
        id: 's2_trex',
        preset: 'modernFraming',
        startFrame: S.s2Trex.start,
        endFrame: S.s2Trex.end,
        frameTargets: [
          {pos: [-1.4, 1.8, 0.4], width: 1.9, height: 3.8},
          {pos: [1.35, 2.2, -0.3], width: 2.8, height: 4.4},
        ],
        distanceScale: 1.08,
      },
      // Scene 3: Zeynep Abla left + REAL Full-Scale Flying Apartment rising into sky!
      {
        id: 's3_apt',
        preset: 'modernFraming',
        startFrame: S.s3UcanApartman.start,
        endFrame: S.s3UcanApartman.end,
        frameTargets: [
          {pos: [-1.85, 1.8, 1.1], width: 2.0, height: 3.8},
          {pos: [1.55, 4.8, -2.0], width: 4.8, height: 8.0},
        ],
        distanceScale: 1.12,
      },
      // Scene 4: Ocean Barbershop (strictly inside IndoorLoungeCorner, clear sign & shark!)
      {
        id: 's4_barber',
        preset: 'modernFraming',
        startFrame: S.s4OkyanusBerber.start,
        endFrame: S.s4OkyanusBerber.end,
        frameTargets: [
          {pos: [-1.35, 2.2, 0.4], width: 2.0, height: 4.4},
          {pos: [1.25, 2.5, 0.8], width: 2.4, height: 4.4},
          {pos: [0.2, 5.15, -1.2], width: 2.8, height: 1.0},
        ],
        distanceScale: 1.06,
      },
      // Scene 5: Always on time + HUSS #1 face crashZoom
      {
        id: 's5_honest',
        preset: 'lowAngleHero',
        startFrame: S.s5AslaBahane.start,
        endFrame: T.hussHits[0].frame,
        target: [0, 1.9, 0.5],
        autoFrameSubjectHeight: 4.8,
        distanceScale: 1.04,
      },
      {
        id: 's5_huss1',
        preset: 'crashZoom',
        startFrame: T.hussHits[0].frame,
        endFrame: S.s5AslaBahane.end,
        target: [0, 2.95, 0.65],
        distanceScale: 1.35,
      },
      // Scene 6: Cozy Tea + Rain outside
      {
        id: 's6_tea',
        preset: 'modernFraming',
        startFrame: S.s6SafDurustluk.start,
        endFrame: S.s6SafDurustluk.end,
        target: [0, 1.75, 0.0],
        autoFrameSubjectHeight: 4.6,
        distanceScale: 1.04,
      },
      // Scene 7: Principal office inside IndoorLoungeCorner (FIXED: modernFraming facing +Z->-Z, ZERO blue wall bug!)
      {
        id: 's7_mudur',
        preset: 'modernFraming',
        startFrame: S.s7Mudur.start,
        endFrame: T.hussHits[1].frame,
        frameTargets: [
          {pos: [-1.15, 2.0, 0.2], width: 1.9, height: 3.8},
          {pos: [1.15, 2.0, 0.2], width: 1.9, height: 3.8},
          {pos: [0, 5.45, 0.2], width: 2.5, height: 1.0},
        ],
        distanceScale: 1.04,
      },
      {
        id: 's7_huss2',
        preset: 'crashZoom',
        startFrame: T.hussHits[1].frame,
        endFrame: S.s7Mudur.end,
        target: [0, 2.55, 0.25],
        distanceScale: 1.35,
      },
      // Scene 8: Kerem mocking
      {
        id: 's8_kerem',
        preset: 'dutchAngleTension',
        startFrame: S.s8KeremAlay.start,
        endFrame: S.s8KeremAlay.end,
        frameTargets: [
          {pos: [-1.05, 1.75, 0.4], width: 1.9, height: 3.6},
          {pos: [1.05, 1.85, 0.2], width: 1.9, height: 3.6},
        ],
        distanceScale: 1.06,
      },
      // Scene 9: Kerem deleted (404) + HUSS #3 chaos
      {
        id: 's9_delete',
        preset: 'handheldChaos',
        startFrame: S.s9KeremSilindi.start,
        endFrame: S.s9KeremSilindi.end,
        frameTargets: [
          {pos: [-1.1, 2.0, 0], width: 2.0, height: 3.8},
          {pos: [1.05, 2.0, 0.2], width: 2.0, height: 3.8},
        ],
        distanceScale: 1.06,
        shakeScale: 1.4,
      },
      // Scene 10: Honest King with Golden Crown
      {
        id: 's10_king',
        preset: 'lowAngleHero',
        startFrame: S.s10DurustKral.start,
        endFrame: S.s10DurustKral.end,
        target: [0, 1.95, 0.4],
        autoFrameSubjectHeight: 4.8,
        distanceScale: 1.02,
      },
      // Scene 11: Meeting Excuse UI Card (top: 44%, below face & above ViralCaptions bottom: 27%)
      {
        id: 's11_meeting',
        preset: 'modernFraming',
        startFrame: S.s11ToplantiBahane.start,
        endFrame: S.s11ToplantiBahane.end,
        target: [0, 1.85, 0.6],
        autoFrameSubjectHeight: 5.0,
        distanceScale: 1.06,
      },
      // Scene 12: Orange Cat Drifting Red Car in Total Silence!
      {
        id: 's12_catdrift',
        preset: 'dramaticPullBack',
        startFrame: S.s12KediDrift.start,
        endFrame: S.s12KediDrift.end,
        frameTargets: [
          {pos: [-1.45, 1.7, 0.6], width: 1.9, height: 3.6},
          {pos: [1.15, 1.4, 0.1], width: 3.2, height: 2.8},
        ],
        distanceScale: 1.08,
      },
      // Scene 13: Centered Deadpan Face Close-up + Right Eye Wink!
      {
        id: 's13_wink',
        preset: 'modernFraming',
        startFrame: S.s13Wink.start,
        endFrame: S.s13Wink.end,
        target: [0, 3.15, 0.9],
        distanceScale: 0.48,
      },
    ],
    [],
  );

  const useLounge =
    (frame >= S.s4OkyanusBerber.start && frame < S.s4OkyanusBerber.end) ||
    (frame >= S.s6SafDurustluk.start && frame < S.s6SafDurustluk.end) ||
    (frame >= S.s7Mudur.start && frame < S.s7Mudur.end);
  const useMetro =
    (frame >= S.s2Trex.start && frame < S.s2Trex.end) ||
    (frame >= S.s5AslaBahane.start && frame < S.s5AslaBahane.end) ||
    (frame >= S.s8KeremAlay.start && frame < S.s10DurustKral.end);

  return (
    <>
      <color attach="background" args={['#7dd3fc']} />
      <fog attach="fog" args={['#7dd3fc', 26, 95]} />
      <StudioEnvironmentIBL />
      <ambientLight intensity={0.88} />
      <directionalLight position={[8, 16, 10]} intensity={1.35} castShadow />

      <CinemaCameraRig
        shots={cameraShots}
        impactFrames={[
          T.benHaricZoomFrame,
          T.sfxCues.trexDrop,
          T.hussHits[0].frame,
          T.hussHits[1].frame,
          T.hussHits[2].frame,
          T.hussHits[3].frame,
        ]}
        near={0.03}
        far={2500}
      />

      {/* Varied 3D Environments */}
      {useLounge ? (
        <IndoorLoungeCorner />
      ) : useMetro ? (
        <>
          <BustlingMetroTown />
          <DenseCrowdLayer count={10} safeCenterCorridorHalfWidth={3.8} seed={31} />
        </>
      ) : (
        <>
          <ModernSuburbanTown />
          {frame < S.s2Trex.start && (
            <DenseCrowdLayer count={8} safeCenterCorridorHalfWidth={3.8} seed={23} sidewalkY={0} />
          )}
        </>
      )}

      {/* SCENE 1: Bahane Sokağı + "Ben hariç." face crash-zoom */}
      <Sequence layout="none" from={S.s1Sokak.start} durationInFrames={S.s1Sokak.end - S.s1Sokak.start}>
        {(() => {
          const local = frame - S.s1Sokak.start;
          const walkZ = interpolate(local, [0, 165], [-1.3, 0.9], {extrapolateRight: 'clamp'});
          const wave = Math.sin(local * 0.25) * 0.14;
          return (
            <group>
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                pose={frame >= T.benHaricZoomFrame ? 'smugFold' : 'walk'}
                position={[0, 0, walkZ]}
                mood={frame >= T.benHaricZoomFrame ? 'sigmaMewing' : 'chill'}
                mouthOpen={protagMouth}
              />
              <ModernRobloxCharacter
                outfitPreset="casualTee"
                headwear="cap"
                primaryColor="#ef4444"
                position={[-1.95, 0, -1.6]}
                rotation={[0, -0.35, 0]}
                pose="wave"
                mood="shocked"
              />
              <TurkishSignBoard3D
                text="TRAFİK VARDI!"
                bgColor="#fef08a"
                textColor="#991b1b"
                borderColor="#991b1b"
                width={1.75}
                height={0.55}
                fontSize={48}
                position={[-1.95, 3.55 + wave, -1.4]}
              />
              <ModernRobloxCharacter
                outfitPreset="cozyCardigan"
                headwear="messyModern"
                primaryColor="#10b981"
                position={[1.95, 0, -1.6]}
                rotation={[0, 0.35, 0]}
                pose="wave"
                mood="shocked"
              />
              <TurkishSignBoard3D
                text="İNTERNET KOPTU!"
                bgColor="#fef08a"
                textColor="#991b1b"
                borderColor="#991b1b"
                width={1.9}
                height={0.55}
                fontSize={44}
                position={[1.95, 3.55 - wave, -1.4]}
              />
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 2: Komşu Kerem & Dev T-Rex */}
      <Sequence layout="none" from={S.s2Trex.start} durationInFrames={S.s2Trex.end - S.s2Trex.start}>
        {(() => {
          const dropLocal = frame - T.sfxCues.trexDrop;
          const dropped = dropLocal >= 0;
          const trexY = dropped
            ? interpolate(dropLocal, [0, 12], [6.5, 0], {extrapolateRight: 'clamp'})
            : 12;
          return (
            <group>
              <ModernRobloxCharacter
                outfitPreset="executiveSuit"
                headwear="glassesMessy"
                primaryColor="#f59e0b"
                secondaryColor="#111827"
                accentColor="#fde047"
                pose={dropped ? 'laughPoint' : 'point'}
                position={[-1.4, 0, 0.4]}
                rotation={[0, 0.35, 0]}
                mood="smug"
              />
              <TurkishSignBoard3D
                text="YOLDA DİNOZOR VAR"
                bgColor="#14532d"
                textColor="#86efac"
                borderColor="#22c55e"
                width={2.55}
                height={0.68}
                fontSize={44}
                position={[1.35, 4.35, -0.3]}
              />
              {dropped && (
                <>
                  <BlockyTRex3D position={[1.35, trexY, -0.3]} rotation={[0, -0.55, 0]} scale={0.95} />
                  <ExplosionBurst3D position={[1.35, 0.5, -0.3]} startFrame={T.sfxCues.trexDrop + 10} durationFrames={32} scale={0.9} />
                </>
              )}
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 3: Zeynep Abla & REAL Full-Scale Flying Apartment Building */}
      <Sequence layout="none" from={S.s3UcanApartman.start} durationInFrames={S.s3UcanApartman.end - S.s3UcanApartman.start}>
        {(() => {
          const flyLocal = frame - T.sfxCues.aptFly;
          const aptY =
            flyLocal >= 0
              ? interpolate(flyLocal, [0, 56], [0, 3.6], {extrapolateRight: 'clamp'})
              : 0;
          return (
            <group>
              <ModernRobloxCharacter
                outfitPreset="cozyCardigan"
                headwear="grandmaBun"
                primaryColor="#ec4899"
                secondaryColor="#831843"
                position={[-1.85, 0, 1.1]}
                rotation={[0, 0.45, 0]}
                pose="wave"
                mood="smug"
              />
              <FlyingApartment3D position={[1.55, aptY, -2.0]} scale={1.0} />
              <TurkishSignBoard3D
                text="EVİM UÇTU!"
                bgColor="#0ea5e9"
                textColor="#ffffff"
                borderColor="#0369a1"
                width={2.6}
                height={0.76}
                fontSize={62}
                position={[1.55, aptY + 3.9, 0.05]}
              />
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 4: Berber Hüseyin & Dükkan İçi Okyanus + Köpekbalığı (FIXED: sign high + shark clear of legs!) */}
      <Sequence layout="none" from={S.s4OkyanusBerber.start} durationInFrames={S.s4OkyanusBerber.end - S.s4OkyanusBerber.start}>
        {(() => {
          const oceanLocal = frame - T.sfxCues.oceanOpen;
          const oceanOpen = oceanLocal >= 0;
          const waterH = oceanOpen
            ? interpolate(oceanLocal, [0, 22], [0.05, 0.95], {extrapolateRight: 'clamp'})
            : 0.02;
          const sharkX = oceanOpen ? interpolate(oceanLocal, [0, 110], [0.1, 2.4], {extrapolateRight: 'clamp'}) : 4;
          return (
            <group>
              <TurkishSignBoard3D
                text="BERBER HÜSEYİN"
                bgColor="#1e3a8a"
                textColor="#ffffff"
                borderColor="#38bdf8"
                width={2.9}
                height={0.72}
                fontSize={52}
                position={[0.2, 5.15, -1.2]}
              />
              <ModernRobloxCharacter
                outfitPreset="casualTee"
                headwear="shortQuiff"
                primaryColor="#0ea5e9"
                position={[-1.35, 0, 0.4]}
                rotation={[0, 0.35, 0]}
                pose="talk"
                mood="shocked"
              />
              {oceanOpen && (
                <>
                  {/* Animated Indoor Ocean Floor */}
                  <mesh position={[0, waterH * 0.5, 0.2]}>
                    <boxGeometry args={[9.5, waterH, 7.5]} />
                    <meshStandardMaterial color="#0284c7" transparent opacity={0.82} roughness={0.2} />
                  </mesh>
                  {/* Floating Giant Smartphone */}
                  <group position={[1.25, waterH + 0.22 + Math.sin(frame * 0.2) * 0.08, 0.7]} rotation={[0.35, -0.3, 0.2]}>
                    <mesh>
                      <boxGeometry args={[0.58, 0.98, 0.1]} />
                      <meshStandardMaterial color="#0f172a" />
                    </mesh>
                    <mesh position={[0, 0, 0.06]}>
                      <boxGeometry args={[0.48, 0.82, 0.02]} />
                      <meshBasicMaterial color="#38bdf8" />
                    </mesh>
                  </group>
                  {/* Blocky Shark Fin cleanly in right-front open water (ZERO leg clip!) */}
                  <mesh position={[sharkX, waterH + 0.38, 1.75]} rotation={[0, 0, -0.25]}>
                    <coneGeometry args={[0.35, 0.85, 4]} />
                    <meshStandardMaterial color="#475569" />
                  </mesh>
                </>
              )}
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 5: Asla Bahane Uydurmam + HUSS #1 */}
      <Sequence layout="none" from={S.s5AslaBahane.start} durationInFrames={S.s5AslaBahane.end - S.s5AslaBahane.start}>
        <group>
          <TurkishSignBoard3D
            text="SAAT 08:59 - TAM ZAMANINDA"
            bgColor="#0f172a"
            textColor="#4ade80"
            borderColor="#4ade80"
            width={3.2}
            height={0.68}
            fontSize={38}
            position={[0, 4.35, -0.7]}
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, 0, 0.65]}
            pose="smugFold"
            mood="sigmaMewing"
            mouthOpen={protagMouth}
          />
          {frame >= T.sfxCues.honestDing && (
            <AuraFlame3D position={[0, 0, -0.45]} mode="angelic" intensity={0.65} scale={0.85} />
          )}
        </group>
      </Sequence>

      {/* SCENE 6: Saf Dürüstlük + Yağmur + Çay */}
      <Sequence layout="none" from={S.s6SafDurustluk.start} durationInFrames={S.s6SafDurustluk.end - S.s6SafDurustluk.start}>
        <group>
          <WeatherSystem3D mode="rain" count={42} bounds={[7.0, 5.0, 3.0]} origin={[0, 2.5, -2.5]} />
          <mesh position={[0, 0.55, 0.1]} castShadow>
            <boxGeometry args={[3.0, 1.1, 1.2]} />
            <meshStandardMaterial color="#92400e" roughness={0.65} />
          </mesh>
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, 0, -0.55]}
            pose="sit"
            mood="sigmaMewing"
            wearingShades
            mouthOpen={protagMouth}
          />
          {/* Turkish Tulip Tea Glass + Saucer */}
          <group position={[-0.75, 1.18, 0.25]}>
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.24, 0.18, 0.05, 16]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[0.14, 0.1, 0.34, 14]} />
              <meshStandardMaterial color="#b91c1c" transparent opacity={0.88} />
            </mesh>
          </group>
          <TurkishSignBoard3D
            text="SIFIR BAHANE ÇAYI"
            bgColor="#fef3c7"
            textColor="#991b1b"
            borderColor="#991b1b"
            width={1.85}
            height={0.5}
            fontSize={42}
            position={[-0.8, 1.9, 0.2]}
          />
          <TurkishSignBoard3D
            text="09:00"
            bgColor="#020617"
            textColor="#4ade80"
            borderColor="#22c55e"
            width={1.3}
            height={0.56}
            fontSize={68}
            position={[0.75, 1.4, 0.25]}
          />
        </group>
      </Sequence>

      {/* SCENE 7: Müdüre "CANIM İSTEMEDİ" + HUSS #2 */}
      <Sequence layout="none" from={S.s7Mudur.start} durationInFrames={S.s7Mudur.end - S.s7Mudur.start}>
        <group>
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[-1.15, 0, 0.2]}
            rotation={[0, 0.85, 0]}
            pose="talk"
            mood="chill"
            mouthOpen={protagMouth}
          />
          <ModernRobloxCharacter
            outfitPreset="mayorTux"
            headwear="shortQuiff"
            primaryColor="#1e293b"
            position={[1.15, 0, 0.2]}
            rotation={[0, -0.85, 0]}
            pose="talk"
            mood="shocked"
          />
          <TurkishSignBoard3D
            text="CANIM İSTEMEDİ"
            bgColor="#facc15"
            textColor="#020617"
            borderColor="#020617"
            width={2.45}
            height={0.66}
            fontSize={48}
            position={[0, 5.45, 0.2]}
          />
        </group>
      </Sequence>

      {/* SCENE 8: Kerem Alayı */}
      <Sequence layout="none" from={S.s8KeremAlay.start} durationInFrames={S.s8KeremAlay.end - S.s8KeremAlay.start}>
        <group>
          <TurkishSignBoard3D
            text="DÜRÜST 00 - 00 BAHANE"
            bgColor="#0f172a"
            textColor="#facc15"
            borderColor="#facc15"
            width={3.2}
            height={0.65}
            fontSize={46}
            position={[0, 4.15, -0.8]}
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[-1.05, 0, 0.4]}
            pose="smugFold"
            mood="chill"
            mouthOpen={protagMouth}
          />
          <ModernRobloxCharacter
            outfitPreset="executiveSuit"
            headwear="glassesMessy"
            primaryColor="#f59e0b"
            secondaryColor="#111827"
            accentColor="#fde047"
            position={[1.05, 0, 0.2]}
            rotation={[0, -0.5, 0]}
            pose="laughPoint"
            mood="laugh"
            mouthOpen={keremMouth}
          />
        </group>
      </Sequence>

      {/* SCENE 9: Kerem "Ben Aslında Yokum" -> 404 SİLİNDİ! */}
      <Sequence layout="none" from={S.s9KeremSilindi.start} durationInFrames={S.s9KeremSilindi.end - S.s9KeremSilindi.start}>
        {(() => {
          const errLocal = frame - T.sfxCues.error404;
          const is404 = errLocal >= 0;
          const delLocal = frame - T.sfxCues.keremDelete;
          const keremScale =
            delLocal >= 0
              ? interpolate(delLocal, [0, 34], [1.0, 0.08], {extrapolateRight: 'clamp'})
              : 1.0;
          return (
            <group>
              <TurkishSignBoard3D
                text={is404 ? 'DÜRÜST 99 - 00 BAHANE' : 'DÜRÜST 00 - 00 BAHANE'}
                bgColor="#0f172a"
                textColor={is404 ? '#4ade80' : '#facc15'}
                borderColor={is404 ? '#4ade80' : '#facc15'}
                width={3.2}
                height={0.62}
                fontSize={46}
                position={[0, 4.95, -0.8]}
              />
              {/* Giant Red Electric Bill clearly separated on left */}
              <TurkishSignBoard3D
                text="FATURA: 9.999 TL"
                bgColor="#991b1b"
                textColor="#fef08a"
                borderColor="#ef4444"
                width={2.15}
                height={1.05}
                fontSize={46}
                position={[-1.55, 2.1, 0.1]}
              />
              {is404 && (
                <>
                  <TurkishSignBoard3D
                    text="KULLANICI BULUNAMADI (404)"
                    bgColor="#dc2626"
                    textColor="#ffffff"
                    borderColor="#7f1d1d"
                    width={2.9}
                    height={0.72}
                    fontSize={36}
                    position={[0.85, 3.6, 0.45]}
                  />
                  <ExplosionBurst3D position={[1.05, 1.4, 0.2]} startFrame={T.hussHits[2].frame} durationFrames={36} scale={0.95} />
                </>
              )}
              {keremScale > 0.15 ? (
                <ModernRobloxCharacter
                  outfitPreset="executiveSuit"
                  headwear="glassesMessy"
                  primaryColor="#f59e0b"
                  secondaryColor="#111827"
                  skinColor={is404 ? '#93c5fd' : '#F2CCA8'}
                  position={[1.05, 0, 0.2]}
                  scale={keremScale}
                  pose="shocked"
                  mood="shocked"
                />
              ) : (
                <GhostSunglasses3D position={[1.05, 0.9, 0.2]} scale={1.1} />
              )}
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 10: Dürüstlük Kralı + Sunbeam behind Mascot (depthWrite=false so face is 100% crisp!) */}
      <Sequence layout="none" from={S.s10DurustKral.start} durationInFrames={S.s10DurustKral.end - S.s10DurustKral.start}>
        <group>
          <mesh position={[0, 2.7, -0.4]}>
            <cylinderGeometry args={[1.15, 1.65, 5.8, 20]} />
            <meshBasicMaterial color="#fef08a" transparent opacity={0.26} depthWrite={false} />
          </mesh>
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            headwear="goldenCrown"
            position={[0, 0, 0.45]}
            pose="smugFold"
            mood="sigmaMewing"
            mouthOpen={protagMouth}
          />
          <GhostSunglasses3D position={[1.05, 0.65, 0.9]} scale={0.55} />
          <ModernRobloxCharacter
            outfitPreset="casualTee"
            headwear="cap"
            primaryColor="#ef4444"
            position={[-1.7, 0, -0.7]}
            pose="idle"
          />
          <ModernRobloxCharacter
            outfitPreset="cozyCardigan"
            headwear="grandmaBun"
            primaryColor="#ec4899"
            position={[1.7, 0, -0.7]}
            pose="idle"
          />
        </group>
      </Sequence>

      {/* SCENE 11: Toplantı Bahanesi (Car Key held cleanly + Card at top 44%!) */}
      <Sequence layout="none" from={S.s11ToplantiBahane.start} durationInFrames={S.s11ToplantiBahane.end - S.s11ToplantiBahane.start}>
        <group>
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[-0.2, 0, 0.6]}
            pose="point"
            mood="deadpan"
            mouthOpen={protagMouth}
          />
          <CarKeyProp3D position={[0.92, 2.05, 1.1]} scale={1.45} />
        </group>
      </Sequence>

      {/* SCENE 12: Turuncu Kedi Güneş Gözlüğüyle Drift Atıyor (TAM SESSİZLİK!) */}
      <Sequence layout="none" from={S.s12KediDrift.start} durationInFrames={S.s12KediDrift.end - S.s12KediDrift.start}>
        {(() => {
          const local = frame - S.s12KediDrift.start;
          const driftX = interpolate(local, [10, 140], [-0.4, 2.2], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const driftYaw = interpolate(local, [10, 80, 140], [-0.35, -0.68, -0.42], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <group>
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                position={[-1.45, 0, 0.6]}
                pose="talk"
                mood="shocked"
                mouthOpen={protagMouth}
              />
              <CarKeyProp3D position={[-0.65, 1.8, 1.05]} scale={1.25} />
              {/* Orange Cat Drifting Red Car */}
              <OrangeCatDriftCar3D position={[driftX, 0, -0.15]} rotation={[0, driftYaw, 0]} scale={0.95} />
              {/* Floating Ghost Kerem Glasses laughing cleanly above right of the drifting car */}
              <GhostSunglasses3D position={[1.7, 2.55, 0.8]} scale={0.65} bobSpeed={0.45} />
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 13: Tight Deadpan Close-up + Right-Eye Wink */}
      <Sequence layout="none" from={S.s13Wink.start} durationInFrames={S.s13Wink.end - S.s13Wink.start}>
        {(() => {
          const winked = frame >= T.sfxCues.winkDing;
          return (
            <group>
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                headwear="messyNoGlasses"
                position={[0, 0, 0.9]}
                pose="idle"
                mood="chill"
                winkRightEye={winked}
              />
              <CarKeyProp3D position={[0.58, 1.95, 1.35]} scale={1.05} />
            </group>
          );
        })()}
      </Sequence>
    </>
  );
};

export const BuKasabadaBahaneler: React.FC = () => {
  const frame = useCurrentFrame();
  const speaking = isSpeechActive(frame);

  const bgmVol = speaking ? 0.11 : 0.25;
  const huss3Frame = T.hussHits[2].frame;
  const whiteFlash = frame >= huss3Frame && frame < huss3Frame + 2 ? 0.88 : 0;

  const fadeOutOpacity = interpolate(frame, [T.fadeOutStartFrame, BAHANELER_DURATION - 3], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const showKingBanner = frame >= S.s10DurustKral.start && frame < S.s10DurustKral.end;
  const showExcuseCard = frame >= S.s11ToplantiBahane.start && frame < S.s11ToplantiBahane.end;
  const cardTapped = frame >= T.sfxCues.tap;

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      {/* 1. 3D Canvas */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 44, near: 0.03, far: 2500, position: [0, 2.2, 8.0]}}
      >
        <BahanelerWorld3D />
      </ThreeCanvas>

      {/* 2. Audio Layer: Viral Turkish VO (+23%, +14Hz, atempo=1.0) */}
      {BAHANELER_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* 3. Audio Layer: 4 HUSS! Hits */}
      {T.hussHits.map((h) => (
        <Sequence key={h.id} from={h.frame} durationInFrames={h.duration}>
          <Audio src={staticFile('audio/pazarlik/huss_080.wav')} volume={0.94} />
        </Sequence>
      ))}

      {/* 4. Audio Layer: Viral Dreamcore BGM + Choir + Record Scratch -> Total Silence */}
      <Sequence from={0} durationInFrames={S.s8KeremAlay.end}>
        <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVol} />
      </Sequence>
      <Sequence from={S.s10DurustKral.start} durationInFrames={S.s10DurustKral.end - S.s10DurustKral.start}>
        <Audio src={staticFile('audio/pazarlik/bgm_choir.wav')} volume={0.2} />
      </Sequence>
      <Sequence from={S.s11ToplantiBahane.start} durationInFrames={T.sfxCues.recordScratch - S.s11ToplantiBahane.start}>
        <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVol} />
      </Sequence>

      {/* 5. Audio Layer: Engine V11 Meme SFX */}
      <Sequence from={T.benHaricZoomFrame} durationInFrames={25}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.74} />
      </Sequence>
      <Sequence from={T.sfxCues.trexDrop + 8} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.sfxCues.trexDrop + 10} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.sfxCues.aptFly} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.sfxCues.aptFly + 4} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.72} />
      </Sequence>
      <Sequence from={T.sfxCues.oceanOpen} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.slurp.src)} volume={0.76} />
      </Sequence>
      <Sequence from={T.sfxCues.oceanOpen + 10} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.72} />
      </Sequence>
      <Sequence from={T.sfxCues.honestDing} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.chaChing.src)} volume={0.8} />
      </Sequence>
      <Sequence from={T.sfxCues.teaRizz} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.75} />
      </Sequence>
      <Sequence from={T.sfxCues.error404} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.v11WindowsError.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.sfxCues.error404 + 6} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.v11EmergencyKlaxon.src)} volume={0.7} />
      </Sequence>
      <Sequence from={T.sfxCues.keremDelete} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.deflate.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.sfxCues.vineBoom} durationInFrames={60}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.95} />
      </Sequence>
      <Sequence from={T.sfxCues.vineBoom + 6} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11MetalPipe.src)} volume={0.55} />
      </Sequence>
      <Sequence from={S.s10DurustKral.start} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.76} />
      </Sequence>
      <Sequence from={T.sfxCues.tap} durationInFrames={20}>
        <Audio src={staticFile(SFX_FILES.tap.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.sfxCues.recordScratch} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.92} />
      </Sequence>
      <Sequence from={T.sfxCues.driftStart} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.rev.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.sfxCues.driftStart + 12} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.7} />
      </Sequence>
      <Sequence from={T.sfxCues.boowomp} durationInFrames={50}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.sfxCues.winkDing} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.88} />
      </Sequence>

      {/* 6. Engine V11 2D Impact & Meme Overlays */}
      <AnimeImpactFrames impactFrame={T.sfxCues.trexDrop + 10} durationFrames={3} accentColor="#22c55e" />
      <AnimeImpactFrames impactFrame={huss3Frame} durationFrames={4} accentColor="#ef4444" />
      <SigmaEditFlash
        beatFrames={[T.benHaricZoomFrame, S.s6SafDurustluk.start + 6, S.s10DurustKral.start + 4]}
        tintColor="#fef08a"
      />
      {frame >= huss3Frame && frame < huss3Frame + 32 && (
        <MangaSpeedLines mode="radial" color="#fef08a" opacity={0.55} />
      )}
      <ChromaticImpactOverlay
        impactFrames={[T.benHaricZoomFrame, T.sfxCues.trexDrop + 10, huss3Frame]}
        durationFrames={10}
      />

      {/* 4 HUSS! Popups */}
      {T.hussHits.map((h) => (
        <HussPopupOverlay key={h.id} startFrame={h.frame} durationFrames={h.duration} />
      ))}

      {/* Scene 10 Top Banner */}
      {showKingBanner && (
        <div
          style={{
            position: 'absolute',
            top: '9%',
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 70,
          }}
        >
          <div
            style={{
              background: '#0f172a',
              border: '4px solid #facc15',
              borderRadius: 18,
              padding: '12px 34px',
              fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
              fontSize: 48,
              fontWeight: 900,
              color: '#facc15',
              boxShadow: '0 10px 28px rgba(0,0,0,0.65)',
            }}
          >
            BEN 1 – 0 KEREM
          </div>
        </div>
      )}

      {/* Scene 11 Excuse UI Card (strictly at top: 44%, below face & above bottom: 27% ViralCaptions!) */}
      {showExcuseCard && (
        <div
          style={{
            position: 'absolute',
            top: '44%',
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 71,
          }}
        >
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.94)',
              border: '4px solid #38bdf8',
              borderRadius: 24,
              padding: '18px 30px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
              boxShadow: '0 16px 40px rgba(0,0,0,0.75)',
            }}
          >
            <div
              style={{
                fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
                fontSize: 38,
                fontWeight: 900,
                color: '#ffffff',
              }}
            >
              TOPLANTI: 3 SAAT
            </div>
            <div
              style={{
                background: cardTapped ? '#16a34a' : '#22c55e',
                border: '3px solid #ffffff',
                borderRadius: 16,
                padding: '10px 24px',
                fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
                fontSize: 31,
                fontWeight: 900,
                color: '#ffffff',
                transform: cardTapped ? 'scale(0.92)' : 'scale(1)',
                boxShadow: '0 0 24px rgba(34, 197, 94, 0.85)',
              }}
            >
              KEDİM ARABAMI KAÇIRDI
            </div>
          </div>
        </div>
      )}

      {/* 2-Frame White Flash on HUSS #3 */}
      {whiteFlash > 0 && (
        <AbsoluteFill style={{backgroundColor: `rgba(255,255,255,${whiteFlash})`, zIndex: 85}} />
      )}

      {/* Official Engine V11 Boxless 1-2 Word ViralCaptions (bottom="27%", Turkish UTF-8 uppercase!) */}
      <ViralCaptions
        lines={BAHANELER_LINES.map((l) => ({
          id: l.id,
          startFrame: l.startFrame,
          endFrame: l.endFrame,
          text: l.text,
          speaker: l.speaker === 'kerem' ? 'cashier' : 'narrator',
        }))}
        maxWordsPerChunk={2}
        bottom="27%"
      />

      {/* Smooth Fade to Pure Black */}
      {fadeOutOpacity > 0 && (
        <AbsoluteFill style={{backgroundColor: '#000000', opacity: fadeOutOpacity, zIndex: 95}} />
      )}
    </AbsoluteFill>
  );
};
