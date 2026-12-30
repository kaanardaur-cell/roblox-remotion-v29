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
  PAZARLIK_DURATION,
  PAZARLIK_LINES,
  PAZARLIK_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/pazarlik/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {ModernSuburbanTown} from '../locations/ModernSuburbanTown';
import {BustlingMetroTown} from '../locations/BustlingMetroTown';
import {AuraMarketInterior} from '../locations/AuraMarketInterior';
import {IndoorLoungeCorner} from '../locations/IndoorLoungeCorner';
import {DenseCrowdLayer} from '../locations/DenseCrowdLayer';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions} from '../vfx/ViralCaptionEngine';
import {SigmaEditFlash} from '../vfx/MemeEngineV11';
import {AnimeImpactFrames, MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {
  ExplosionBurst3D,
  MoneyCashFountain3D,
  WeatherSystem3D,
} from '../vfx/WorldVFX3D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const BU_KASABADA_PAZARLIK_DURATION = PAZARLIK_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = PAZARLIK_TIMELINE;
const S = PAZARLIK_TIMELINE.scenes;

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function getMouthOpen(frame: number, speakerFilter?: 'narrator' | 'berke'): number {
  for (const line of PAZARLIK_LINES) {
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
  for (const line of PAZARLIK_LINES) {
    if (frame >= line.startFrame - 3 && frame <= line.endFrame + 3) return true;
  }
  return false;
}

/** Deterministic canvas-textured 3D sign with full Turkish UTF-8 support */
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
  fontSize = 64,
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

/** Cartoon Nervous Blocky 3D Sun with face & sweat drops (Scene 3) */
const NervousBlockySun3D: React.FC<{position: [number, number, number]}> = ({position}) => {
  const frame = useCurrentFrame();
  const faceTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 256, 256);

    // Nervous eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(84, 104, 18, 0, Math.PI * 2);
    ctx.arc(172, 104, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(79, 98, 6, 0, Math.PI * 2);
    ctx.arc(167, 98, 6, 0, Math.PI * 2);
    ctx.fill();

    // Worried eyebrows
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(58, 78);
    ctx.lineTo(102, 66);
    ctx.moveTo(198, 78);
    ctx.lineTo(154, 66);
    ctx.stroke();

    // Nervous wavy mouth
    ctx.beginPath();
    ctx.moveTo(86, 174);
    ctx.quadraticCurveTo(108, 156, 128, 174);
    ctx.quadraticCurveTo(148, 192, 170, 174);
    ctx.stroke();

    // Cartoon blue sweat drop
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(212, 46);
    ctx.quadraticCurveTo(234, 84, 212, 98);
    ctx.quadraticCurveTo(190, 84, 212, 46);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  const tremble = Math.sin(frame * 0.9) * 0.04;
  return (
    <group position={[position[0] + tremble, position[1], position[2]]}>
      <mesh>
        <boxGeometry args={[1.65, 1.65, 1.65]} />
        <meshStandardMaterial color="#facc15" emissive="#f59e0b" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.84]}>
        <planeGeometry args={[1.62, 1.62]} />
        <meshBasicMaterial map={faceTex} />
      </mesh>
      {/* Sun rays */}
      {Array.from({length: 8}, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + frame * 0.03;
        return (
          <mesh key={i} position={[Math.cos(a) * 1.28, Math.sin(a) * 1.28, 0]} rotation={[0, 0, a]}>
            <boxGeometry args={[0.42, 0.16, 0.25]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
        );
      })}
    </group>
  );
};

/** 3D Starfield for midnight 03:00 sky (Scene 3) */
const NightStarfield3D: React.FC<{opacity: number}> = ({opacity}) => {
  const frame = useCurrentFrame();
  const stars = useMemo(
    () =>
      Array.from({length: 36}, (_, i) => ({
        x: (hash01(i * 11 + 1) - 0.5) * 18,
        y: 3.5 + hash01(i * 19 + 2) * 8.5,
        z: -9 - hash01(i * 29 + 3) * 6,
        size: 0.09 + hash01(i * 37 + 4) * 0.11,
        phase: hash01(i * 43 + 5) * 10,
      })),
    [],
  );

  if (opacity <= 0.02) return null;
  return (
    <group>
      {stars.map((s, idx) => {
        const twinkle = 0.65 + 0.35 * Math.sin(frame * 0.2 + s.phase);
        return (
          <mesh key={idx} position={[s.x, s.y, s.z]} scale={twinkle}>
            <boxGeometry args={[s.size, s.size, s.size]} />
            <meshBasicMaterial color="#fef9c3" transparent opacity={opacity} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Blocky Grey Pigeon wearing a red bowtie (+ optional mayor sash) */
const BowtiePigeon3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  withMayorSash?: boolean;
  flapSpeed?: number;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  withMayorSash = false,
  flapSpeed = 0,
}) => {
  const frame = useCurrentFrame();
  const flap = flapSpeed > 0 ? Math.sin(frame * flapSpeed) * 0.68 : Math.sin(frame * 0.08) * 0.08;
  const bob = flapSpeed > 0 ? 0 : Math.abs(Math.sin(frame * 0.14)) * 0.04;

  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[0.56, 0.52, 0.72]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.34, -0.46]} rotation={[-0.35, 0, 0]} castShadow>
        <boxGeometry args={[0.34, 0.12, 0.36]} />
        <meshStandardMaterial color="#475569" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.84, 0.18]} castShadow>
        <boxGeometry args={[0.38, 0.36, 0.38]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.81, 0.43]} castShadow>
        <boxGeometry args={[0.14, 0.1, 0.18]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} />
      </mesh>
      <mesh position={[-0.14, 0.88, 0.375]}>
        <boxGeometry args={[0.06, 0.06, 0.02]} />
        <meshBasicMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0.14, 0.88, 0.375]}>
        <boxGeometry args={[0.06, 0.06, 0.02]} />
        <meshBasicMaterial color="#0f172a" />
      </mesh>
      {/* Red Bowtie */}
      <group position={[0, 0.62, 0.38]}>
        <mesh position={[-0.1, 0, 0]} rotation={[0, 0, 0.25]}>
          <boxGeometry args={[0.16, 0.1, 0.06]} />
          <meshStandardMaterial color="#dc2626" roughness={0.35} />
        </mesh>
        <mesh position={[0.1, 0, 0]} rotation={[0, 0, -0.25]}>
          <boxGeometry args={[0.16, 0.1, 0.06]} />
          <meshStandardMaterial color="#dc2626" roughness={0.35} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.08, 0.08, 0.08]} />
          <meshStandardMaterial color="#991b1b" roughness={0.35} />
        </mesh>
      </group>
      {withMayorSash && (
        <mesh position={[0, 0.45, 0.02]} rotation={[0, 0, 0.55]}>
          <boxGeometry args={[0.14, 0.72, 0.75]} />
          <meshStandardMaterial color="#eab308" roughness={0.3} metalness={0.35} />
        </mesh>
      )}
      <mesh position={[-0.34, 0.48, -0.02]} rotation={[0, 0, flap]}>
        <boxGeometry args={[0.12, 0.38, 0.56]} />
        <meshStandardMaterial color="#64748b" roughness={0.55} />
      </mesh>
      <mesh position={[0.34, 0.48, -0.02]} rotation={[0, 0, -flap]}>
        <boxGeometry args={[0.12, 0.38, 0.56]} />
        <meshStandardMaterial color="#64748b" roughness={0.55} />
      </mesh>
      <mesh position={[-0.14, 0.08, 0.06]}>
        <boxGeometry args={[0.08, 0.16, 0.14]} />
        <meshStandardMaterial color="#f97316" />
      </mesh>
      <mesh position={[0.14, 0.08, 0.06]}>
        <boxGeometry args={[0.08, 0.16, 0.14]} />
        <meshStandardMaterial color="#f97316" />
      </mesh>
    </group>
  );
};

/** Single striped sock prop cleanly angled for hand-hold */
const StripedSock3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, -0.25], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh position={[0, 0.18, 0]} castShadow>
      <boxGeometry args={[0.2, 0.36, 0.16]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.65} />
    </mesh>
    <mesh position={[0, 0.29, 0]}>
      <boxGeometry args={[0.21, 0.06, 0.17]} />
      <meshStandardMaterial color="#ef4444" roughness={0.55} />
    </mesh>
    <mesh position={[0, 0.17, 0]}>
      <boxGeometry args={[0.21, 0.06, 0.17]} />
      <meshStandardMaterial color="#3b82f6" roughness={0.55} />
    </mesh>
    <mesh position={[0, 0.04, 0.1]} castShadow>
      <boxGeometry args={[0.2, 0.14, 0.3]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.65} />
    </mesh>
  </group>
);

/** Blocky house prop for Scene 12 */
const BlockyHouse3D: React.FC<{position?: [number, number, number]; scale?: number}> = ({
  position = [0, 0, 0],
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.7, 0]} castShadow>
      <boxGeometry args={[1.6, 1.4, 1.4]} />
      <meshStandardMaterial color="#fde68a" roughness={0.65} />
    </mesh>
    <mesh position={[0, 1.65, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[1.35, 0.85, 4]} />
      <meshStandardMaterial color="#dc2626" roughness={0.55} />
    </mesh>
    <mesh position={[0, 0.45, 0.72]}>
      <boxGeometry args={[0.38, 0.75, 0.06]} />
      <meshStandardMaterial color="#78350f" />
    </mesh>
    <mesh position={[-0.46, 0.82, 0.72]}>
      <boxGeometry args={[0.28, 0.28, 0.06]} />
      <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.35} />
    </mesh>
    <mesh position={[0.46, 0.82, 0.72]}>
      <boxGeometry args={[0.28, 0.28, 0.06]} />
      <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.35} />
    </mesh>
  </group>
);

/** Angled bold yellow "HUSS!" popup overlay */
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

/** Engine V11 3D World Choreography driven 100% by PAZARLIK_TIMELINE + CinemaCameraRig */
const PazarlikWorld3D: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const protagMouth = getMouthOpen(frame, 'narrator');
  const berkeMouth = getMouthOpen(frame, 'berke');

  // Dynamic Scene 2 Berke altitude so CinemaCameraRig tracks him cleanly (0 head crop!)
  const stampLocal = frame - T.sfxCues.stamp;
  const berkeFloatY =
    stampLocal >= 0
      ? interpolate(stampLocal, [0, 34], [0, 2.3], {extrapolateRight: 'clamp'})
      : 0;

  // Dynamic CinemaCameraRig shot table with 9:16 safe framing & "Ben hariç." 0.5s crash-zoom!
  const cameraShots: CinemaShotCue[] = useMemo(
    () => [
      // Scene 1: Street intro + 0.5s crash-zoom on "Ben hariç." (frame 142)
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
      // Scene 2: Berke floating left + YERÇEKİMİ/%50 İNDİRİM right (auto-framed!)
      {
        id: 's2_gravity',
        preset: 'modernFraming',
        startFrame: S.s2YerCekimi.start,
        endFrame: S.s2YerCekimi.end,
        target: (_f, local) => [
          0,
          local > 70 ? 2.55 : 1.9,
          0.1,
        ],
        frameTargets: [
          {pos: [-1.25, 2.8, 0.3], width: 2.2, height: 5.4},
          {pos: [1.3, 2.1, -0.2], width: 2.4, height: 2.8},
        ],
        distanceScale: 1.08,
      },
      // Scene 3: Midnight 03:00 clock tower + Gül Teyze left + Nervous Sun upper-right
      {
        id: 's3_midnight_sun',
        preset: 'modernFraming',
        startFrame: S.s3GeceGunes.start,
        endFrame: S.s3GeceGunes.end,
        frameTargets: [
          {pos: [-2.15, 2.2, -1.2], width: 1.7, height: 3.8},
          {pos: [-0.55, 1.7, 0.6], width: 1.8, height: 3.6},
          {pos: [1.45, 3.5, -0.7], width: 2.2, height: 2.6},
        ],
        distanceScale: 1.08,
      },
      // Scene 4: MUHTARLIK stage handshake
      {
        id: 's4_muhtar',
        preset: 'modernFraming',
        startFrame: S.s4MuhtarGuvercin.start,
        endFrame: S.s4MuhtarGuvercin.end,
        frameTargets: [
          {pos: [-1.0, 2.0, 0.2], width: 1.8, height: 3.6},
          {pos: [1.0, 1.8, 0.2], width: 1.8, height: 3.0},
          {pos: [0, 3.4, -0.8], width: 2.6, height: 1.2},
        ],
        distanceScale: 1.04,
      },
      // Scene 5: Grocery interior AuraMarketInterior + HUSS #1 snap zoom
      {
        id: 's5_market',
        preset: 'dollyZoom',
        startFrame: S.s5TamFiyat.start,
        endFrame: T.hussHits[0].frame,
        target: [0, 1.85, 0.4],
        autoFrameSubjectHeight: 4.6,
        distanceScale: 1.02,
      },
      {
        id: 's5_huss1',
        preset: 'crashZoom',
        startFrame: T.hussHits[0].frame,
        endFrame: S.s5TamFiyat.end,
        target: [0, 2.95, 0.75],
        distanceScale: 1.35,
      },
      // Scene 6: Cozy IndoorLoungeCorner Tea + Book
      {
        id: 's6_tea',
        preset: 'modernFraming',
        startFrame: S.s6ZamliCay.start,
        endFrame: S.s6ZamliCay.end,
        target: [0, 1.75, 0.0],
        autoFrameSubjectHeight: 4.6,
        distanceScale: 1.04,
      },
      // Scene 7: Chess vs Bowtie Pigeon + HUSS #2 snap zoom
      {
        id: 's7_chess',
        preset: 'orbit360',
        startFrame: S.s7Satranc.start,
        endFrame: T.hussHits[1].frame,
        frameTargets: [
          {pos: [-1.15, 1.6, 0.2], width: 1.8, height: 3.6},
          {pos: [1.1, 1.7, 0.1], width: 1.6, height: 2.6},
        ],
        distanceScale: 1.02,
      },
      {
        id: 's7_huss2',
        preset: 'crashZoom',
        startFrame: T.hussHits[1].frame,
        endFrame: S.s7Satranc.end,
        target: [0, 1.35, 0.15],
        distanceScale: 1.05,
      },
      // Scene 8: Berke mocking Mascot
      {
        id: 's8_berke',
        preset: 'dutchAngleTension',
        startFrame: S.s8BerkeAlay.start,
        endFrame: S.s8BerkeAlay.end,
        frameTargets: [
          {pos: [-0.95, 1.7, 0.4], width: 1.8, height: 3.6},
          {pos: [1.0, 2.8, 0.1], width: 1.9, height: 3.8},
        ],
        distanceScale: 1.05,
      },
      // Scene 9: Oxygen dispenser STOK BİTTİ! + deflate + HUSS #3 chaos
      {
        id: 's9_oxygen',
        preset: 'handheldChaos',
        startFrame: S.s9OksijenBitti.start,
        endFrame: S.s9OksijenBitti.end,
        frameTargets: [
          {pos: [-1.1, 1.8, 0], width: 1.8, height: 3.6},
          {pos: [1.0, 2.1, 0.2], width: 2.0, height: 3.8},
        ],
        distanceScale: 1.06,
        shakeScale: 1.35,
      },
      // Scene 10: Low-angle hero King with Golden Crown
      {
        id: 's10_king',
        preset: 'lowAngleHero',
        startFrame: S.s10SabitKral.start,
        endFrame: S.s10SabitKral.end,
        target: [0, 1.95, 0.4],
        autoFrameSubjectHeight: 4.8,
        distanceScale: 1.02,
      },
      // Scene 11: Sock bargain (clean head-to-toe with room for card at top 44% & ViralCaptions at bottom 27%)
      {
        id: 's11_sock',
        preset: 'modernFraming',
        startFrame: S.s11CorapPazarlik.start,
        endFrame: S.s11CorapPazarlik.end,
        target: [0, 1.85, 0.6],
        autoFrameSubjectHeight: 5.0,
        distanceScale: 1.06,
      },
      // Scene 12: Pigeon stealing EV TAPUSU + House upper-right, Mascot left, Mini Berke bottom-right
      {
        id: 's12_house',
        preset: 'dramaticPullBack',
        startFrame: S.s12EvTapusu.start,
        endFrame: S.s12EvTapusu.end,
        frameTargets: [
          {pos: [-1.3, 1.7, 0.6], width: 1.8, height: 3.6},
          {pos: [1.25, 0.85, 0.8], width: 1.2, height: 2.0},
          {pos: [0.95, 3.6, -0.1], width: 2.2, height: 3.2},
        ],
        distanceScale: 1.08,
      },
      // Scene 13: Tight Deadpan Close-up on Mascot face for crisp right-eye wink!
      {
        id: 's13_wink',
        preset: 'modernFraming',
        startFrame: S.s13WinkFinale.start,
        endFrame: S.s13WinkFinale.end,
        target: [0, 3.15, 0.9],
        distanceScale: 0.48,
      },
    ],
    [],
  );

  // Night vs Day lighting (Scene 3 transitions from starry midnight 03:00 to bright daytime)
  const inNightScene = frame >= S.s3GeceGunes.start && frame < S.s3GeceGunes.end;
  const sunriseProgress = inNightScene
    ? interpolate(frame, [T.sfxCues.sunriseChime, T.sfxCues.sunriseChime + 22], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;
  const skyColor = inNightScene && sunriseProgress < 0.45 ? '#05081a' : '#7dd3fc';

  // Location selection per scene (zero single-location fatigue!)
  const useMarketInterior = frame >= S.s5TamFiyat.start && frame < S.s5TamFiyat.end;
  const useLoungeInterior = frame >= S.s6ZamliCay.start && frame < S.s6ZamliCay.end;
  const useMetroTown =
    (frame >= S.s4MuhtarGuvercin.start && frame < S.s4MuhtarGuvercin.end) ||
    (frame >= S.s8BerkeAlay.start && frame < S.s10SabitKral.end);

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 26, 95]} />
      <StudioEnvironmentIBL />
      <ambientLight intensity={inNightScene ? 0.28 + sunriseProgress * 0.65 : 0.88} />
      <directionalLight
        position={[8, 16, 10]}
        intensity={inNightScene ? 0.35 + sunriseProgress * 1.15 : 1.35}
        castShadow
      />

      <CinemaCameraRig
        shots={cameraShots}
        impactFrames={[T.sfxCues.stamp, T.hussHits[0].frame, T.hussHits[1].frame, T.hussHits[2].frame, T.hussHits[3].frame]}
        near={0.03}
        far={2500}
      />

      {/* Varied 3D Environments */}
      {useMarketInterior ? (
        <AuraMarketInterior />
      ) : useLoungeInterior ? (
        <IndoorLoungeCorner />
      ) : useMetroTown ? (
        <>
          <BustlingMetroTown />
          <DenseCrowdLayer count={10} safeCenterCorridorHalfWidth={3.6} seed={42} />
        </>
      ) : (
        <>
          <ModernSuburbanTown />
          {frame < S.s2YerCekimi.start && (
            <DenseCrowdLayer count={8} safeCenterCorridorHalfWidth={3.8} seed={17} sidewalkY={0} />
          )}
        </>
      )}

      {/* SCENE 1: Pazarlıkçı Sokak + Yağmur Bulutu + "Ben hariç." crash-zoom */}
      <Sequence layout="none" from={S.s1Sokak.start} durationInFrames={S.s1Sokak.end - S.s1Sokak.start}>
        {(() => {
          const local = frame - S.s1Sokak.start;
          const walkZ = interpolate(local, [0, 140], [-1.4, 0.9], {extrapolateRight: 'clamp'});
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
              {/* Traffic Light */}
              <group position={[-2.2, 0, -0.8]}>
                <mesh position={[0, 1.6, 0]}>
                  <boxGeometry args={[0.14, 3.2, 0.14]} />
                  <meshStandardMaterial color="#334155" />
                </mesh>
                <mesh position={[0, 3.1, 0]}>
                  <boxGeometry args={[0.42, 0.95, 0.34]} />
                  <meshStandardMaterial color="#0f172a" />
                </mesh>
                <mesh position={[0, 3.35, 0.18]}>
                  <sphereGeometry args={[0.11, 12, 12]} />
                  <meshBasicMaterial color="#ef4444" />
                </mesh>
              </group>
              {/* Floating grey rain cloud + 3D Rain */}
              <group position={[2.1, 3.4 + Math.sin(local * 0.08) * 0.12, -0.8]}>
                <mesh>
                  <boxGeometry args={[1.35, 0.52, 0.72]} />
                  <meshStandardMaterial color="#64748b" />
                </mesh>
                <mesh position={[0.35, 0.25, 0]}>
                  <boxGeometry args={[0.72, 0.4, 0.6]} />
                  <meshStandardMaterial color="#94a3b8" />
                </mesh>
              </group>
              <WeatherSystem3D mode="rain" count={32} bounds={[2.2, 3.4, 1.8]} origin={[2.1, 1.7, -0.8]} />
              {/* Haggling townsfolk */}
              <ModernRobloxCharacter
                outfitPreset="casualTee"
                headwear="cap"
                primaryColor="#ef4444"
                position={[-1.85, 0, -1.7]}
                rotation={[0, -0.35, 0]}
                pose="wave"
                mood="angry"
              />
              <TurkishSignBoard3D
                text="SON FİYAT?"
                bgColor="#fef08a"
                textColor="#991b1b"
                borderColor="#991b1b"
                width={1.65}
                height={0.55}
                fontSize={52}
                position={[-1.85, 3.25 + wave, -1.5]}
              />
              <ModernRobloxCharacter
                outfitPreset="cozyCardigan"
                headwear="messyModern"
                primaryColor="#10b981"
                position={[1.9, 0, -1.7]}
                rotation={[0, 0.35, 0]}
                pose="wave"
                mood="angry"
              />
              <TurkishSignBoard3D
                text="SON FİYAT?"
                bgColor="#fef08a"
                textColor="#991b1b"
                borderColor="#991b1b"
                width={1.65}
                height={0.55}
                fontSize={52}
                position={[1.9, 3.25 - wave, -1.5]}
              />
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 2: Berke & Yerçekimi (FIXED: separated X planes + tracked full body!) */}
      <Sequence layout="none" from={S.s2YerCekimi.start} durationInFrames={S.s2YerCekimi.end - S.s2YerCekimi.start}>
        {(() => {
          const stamped = stampLocal >= 0;
          const stampScale = stamped
            ? spring({frame: stampLocal, fps, config: {damping: 9, stiffness: 320}})
            : 0;
          return (
            <group>
              <ModernRobloxCharacter
                outfitPreset="executiveSuit"
                headwear="glassesMessy"
                primaryColor="#f59e0b"
                secondaryColor="#111827"
                accentColor="#fde047"
                pose={stamped ? 'walk' : 'point'}
                position={[-1.25, berkeFloatY, 0.3]}
                rotation={[0, 0.32, stamped ? 0.1 : 0]}
                mood="smug"
              />
              <TurkishSignBoard3D
                text="YERÇEKİMİ"
                bgColor="#1e293b"
                textColor="#38bdf8"
                borderColor="#38bdf8"
                width={2.15}
                height={0.7}
                fontSize={56}
                position={[1.3, 2.55, -0.2]}
              />
              {stamped && (
                <>
                  <TurkishSignBoard3D
                    text="%50 İNDİRİM"
                    bgColor="#22c55e"
                    textColor="#ffffff"
                    borderColor="#14532d"
                    width={2.15}
                    height={0.72}
                    fontSize={54}
                    position={[1.3, 1.72, 0.15]}
                    rotation={[0, 0, -0.12]}
                    scale={stampScale}
                  />
                  <ExplosionBurst3D position={[1.3, 1.8, 0.2]} startFrame={T.sfxCues.stamp} durationFrames={28} scale={0.55} />
                </>
              )}
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 3: Gül Teyze & Gece 03:00 Güneşi (FIXED: stars + separated Sun upper-right + wave pose!) */}
      <Sequence layout="none" from={S.s3GeceGunes.start} durationInFrames={S.s3GeceGunes.end - S.s3GeceGunes.start}>
        {(() => {
          const sunLocal = frame - T.sfxCues.sunriseChime;
          const sunY =
            sunLocal >= 0
              ? interpolate(sunLocal, [0, 26], [0.2, 3.85], {extrapolateRight: 'clamp'})
              : -3.5;
          return (
            <group>
              <NightStarfield3D opacity={1 - sunriseProgress} />
              {/* Digital Clock Tower "03:00" clearly visible above Gül Teyze on left */}
              <mesh position={[-2.2, 2.4, -1.2]}>
                <boxGeometry args={[0.9, 4.8, 0.9]} />
                <meshStandardMaterial color="#1e293b" />
              </mesh>
              <TurkishSignBoard3D
                text="03:00"
                bgColor="#020617"
                textColor="#ef4444"
                borderColor="#475569"
                width={1.55}
                height={0.72}
                fontSize={76}
                position={[-2.2, 4.45, -0.65]}
              />
              {/* Gül Teyze on center-left waving stubbornly at sky (face & clock 100% clear!) */}
              <ModernRobloxCharacter
                outfitPreset="cozyCardigan"
                headwear="grandmaBun"
                primaryColor="#ec4899"
                secondaryColor="#831843"
                position={[-0.45, 0, 0.65]}
                rotation={[0, 0.35, 0]}
                pose="wave"
                mood="angry"
              />
              {/* Expressive Nervous Blocky Sun clearly in upper-right sky */}
              {sunLocal >= 0 && <NervousBlockySun3D position={[1.45, sunY, -0.7]} />}
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 4: Muhtar Remzi & Güvercin */}
      <Sequence layout="none" from={S.s4MuhtarGuvercin.start} durationInFrames={S.s4MuhtarGuvercin.end - S.s4MuhtarGuvercin.start}>
        <group>
          <mesh position={[0, 0.25, 0]} receiveShadow>
            <boxGeometry args={[4.4, 0.5, 2.6]} />
            <meshStandardMaterial color="#78350f" roughness={0.8} />
          </mesh>
          <TurkishSignBoard3D
            text="MUHTARLIK"
            bgColor="#fef3c7"
            textColor="#78350f"
            borderColor="#78350f"
            width={2.6}
            height={0.65}
            fontSize={58}
            position={[0, 3.6, -0.8]}
          />
          <ModernRobloxCharacter
            outfitPreset="mayorTux"
            headwear="shortQuiff"
            primaryColor="#1e293b"
            position={[-1.05, 0.5, 0.2]}
            rotation={[0, 0.65, 0]}
            pose="talk"
            mood="happy"
          />
          <BowtiePigeon3D
            position={[1.05, 0.5, 0.2]}
            rotation={[0, -0.55, 0]}
            scale={1.35}
            withMayorSash
          />
          {/* Giant Golden Key labeled "KASABA" */}
          <group position={[0, 1.8, 0.55]}>
            <mesh position={[-0.35, 0, 0]}>
              <torusGeometry args={[0.24, 0.07, 10, 20]} />
              <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.2} />
            </mesh>
            <mesh position={[0.25, 0, 0]}>
              <boxGeometry args={[0.85, 0.12, 0.1]} />
              <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.2} />
            </mesh>
            <TurkishSignBoard3D
              text="KASABA"
              bgColor="#facc15"
              textColor="#422006"
              borderColor="#713f12"
              width={1.25}
              height={0.4}
              fontSize={48}
              position={[0.1, 0.42, 0]}
            />
          </group>
        </group>
      </Sequence>

      {/* SCENE 5: Tam Fiyat Ödeyen Kahraman (AuraMarketInterior + Money Fountain) */}
      <Sequence layout="none" from={S.s5TamFiyat.start} durationInFrames={S.s5TamFiyat.end - S.s5TamFiyat.start}>
        <group>
          <mesh position={[0, 0.6, -0.25]} castShadow>
            <boxGeometry args={[3.4, 1.2, 1.1]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
          </mesh>
          <TurkishSignBoard3D
            text="FİYAT: 100 TL"
            bgColor="#0f172a"
            textColor="#4ade80"
            borderColor="#4ade80"
            width={2.5}
            height={0.68}
            fontSize={54}
            position={[0, 3.35, -0.6]}
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, 0, 0.85]}
            pose="talk"
            mood="sigmaMewing"
            mouthOpen={protagMouth}
          />
          <TurkishSignBoard3D
            text="100 TL"
            bgColor="#22c55e"
            textColor="#ffffff"
            borderColor="#14532d"
            width={1.0}
            height={0.5}
            fontSize={58}
            position={[0, 1.3, 0.1]}
            rotation={[-1.2, 0, 0]}
          />
          {frame >= T.sfxCues.cashDing1 && (
            <MoneyCashFountain3D position={[0, 0.8, -1.1]} count={18} spread={3.2} height={5.2} />
          )}
        </group>
      </Sequence>

      {/* SCENE 6: Zamlı Çay & Saf Odak (IndoorLoungeCorner) */}
      <Sequence layout="none" from={S.s6ZamliCay.start} durationInFrames={S.s6ZamliCay.end - S.s6ZamliCay.start}>
        <group>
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
            text="ÇAY: 90 TL"
            bgColor="#fef3c7"
            textColor="#991b1b"
            borderColor="#991b1b"
            width={1.45}
            height={0.48}
            fontSize={52}
            position={[-0.85, 1.88, 0.2]}
          />
          <TurkishSignBoard3D
            text="SABİT FİYAT 101"
            bgColor="#1e3a8a"
            textColor="#38bdf8"
            borderColor="#38bdf8"
            width={1.6}
            height={0.56}
            fontSize={40}
            position={[0.68, 1.32, 0.28]}
            rotation={[-0.45, -0.2, 0]}
          />
        </group>
      </Sequence>

      {/* SCENE 7: Papyonlu Güvercinle Satranç */}
      <Sequence layout="none" from={S.s7Satranc.start} durationInFrames={S.s7Satranc.end - S.s7Satranc.start}>
        <group>
          <mesh position={[0, 0.5, 0]} castShadow>
            <boxGeometry args={[2.2, 1.0, 1.4]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0, 1.03, 0]}>
            <boxGeometry args={[1.35, 0.06, 1.05]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 1.26, 0]}>
            <cylinderGeometry args={[0.1, 0.14, 0.42, 12]} />
            <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.2} />
          </mesh>
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[-1.15, 0, 0.2]}
            rotation={[0, 1.2, 0]}
            pose="talk"
            mood="chill"
            mouthOpen={protagMouth}
          />
          <BowtiePigeon3D
            position={[1.1, 1.02, 0.1]}
            rotation={[0, -1.35, 0]}
            scale={1.2}
            withMayorSash
          />
        </group>
      </Sequence>

      {/* SCENE 8: Berke Alayı */}
      <Sequence layout="none" from={S.s8BerkeAlay.start} durationInFrames={S.s8BerkeAlay.end - S.s8BerkeAlay.start}>
        <group>
          <TurkishSignBoard3D
            text="SABİT 00 - 00 PAZARLIK"
            bgColor="#0f172a"
            textColor="#facc15"
            borderColor="#facc15"
            width={3.1}
            height={0.65}
            fontSize={48}
            position={[0, 3.85, -0.8]}
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[-0.95, 0, 0.4]}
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
            position={[1.0, 1.55, 0.1]}
            rotation={[0, -0.45, 0]}
            pose="laughPoint"
            mood="laugh"
            mouthOpen={berkeMouth}
          />
        </group>
      </Sequence>

      {/* SCENE 9: Oksijen Pazarlığı & STOK BİTTİ! */}
      <Sequence layout="none" from={S.s9OksijenBitti.start} durationInFrames={S.s9OksijenBitti.end - S.s9OksijenBitti.start}>
        {(() => {
          const alarmLocal = frame - T.sfxCues.buzzer;
          const outOfStock = alarmLocal >= 0;
          const deflateLocal = frame - T.sfxCues.deflate;
          const berkeScale =
            deflateLocal >= 0
              ? interpolate(deflateLocal, [0, 32], [1.0, 0.25], {extrapolateRight: 'clamp'})
              : 1.0;
          const berkeY =
            deflateLocal >= 0
              ? interpolate(deflateLocal, [0, 26], [1.35, 0], {extrapolateRight: 'clamp'})
              : 1.35;
          return (
            <group>
              <TurkishSignBoard3D
                text={outOfStock ? 'SABİT 50 - 00 PAZARLIK' : 'SABİT 00 - 00 PAZARLIK'}
                bgColor="#0f172a"
                textColor={outOfStock ? '#4ade80' : '#facc15'}
                borderColor={outOfStock ? '#4ade80' : '#facc15'}
                width={3.1}
                height={0.62}
                fontSize={46}
                position={[0, 3.9, -0.8]}
              />
              <mesh position={[-1.1, 1.3, 0]}>
                <boxGeometry args={[1.1, 2.6, 0.9]} />
                <meshStandardMaterial color="#0284c7" emissive="#38bdf8" emissiveIntensity={0.45} />
              </mesh>
              <TurkishSignBoard3D
                text="OKSİJEN"
                bgColor="#0ea5e9"
                textColor="#ffffff"
                borderColor="#0369a1"
                width={1.25}
                height={0.45}
                fontSize={48}
                position={[-1.1, 2.2, 0.5]}
              />
              {outOfStock && (
                <>
                  <TurkishSignBoard3D
                    text="STOK BİTTİ!"
                    bgColor="#dc2626"
                    textColor="#ffffff"
                    borderColor="#7f1d1d"
                    width={2.5}
                    height={0.78}
                    fontSize={66}
                    position={[0, 3.05, 0.6]}
                  />
                  <ExplosionBurst3D position={[1.0, 1.1, 0.2]} startFrame={T.hussHits[2].frame} durationFrames={36} scale={0.9} />
                </>
              )}
              <ModernRobloxCharacter
                outfitPreset="executiveSuit"
                headwear="glassesMessy"
                primaryColor="#f59e0b"
                secondaryColor="#111827"
                skinColor={outOfStock ? '#d8b4fe' : '#F2CCA8'}
                position={[1.0, berkeY, 0.2]}
                scale={berkeScale}
                pose="shocked"
                mood="shocked"
              />
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 10: Sabit Fiyatlı Kral + Money Fountain + Sunbeam */}
      <Sequence layout="none" from={S.s10SabitKral.start} durationInFrames={S.s10SabitKral.end - S.s10SabitKral.start}>
        <group>
          <mesh position={[0, 2.6, 0.2]}>
            <cylinderGeometry args={[1.1, 1.6, 5.6, 20]} />
            <meshBasicMaterial color="#fef08a" transparent opacity={0.24} />
          </mesh>
          <MoneyCashFountain3D position={[0, 0.4, -0.9]} count={22} spread={3.6} height={6.0} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            headwear="goldenCrown"
            position={[0, 0, 0.4]}
            pose="smugFold"
            mood="sigmaMewing"
            mouthOpen={protagMouth}
          />
          <ModernRobloxCharacter
            outfitPreset="executiveSuit"
            headwear="glassesMessy"
            primaryColor="#f59e0b"
            position={[0.95, 0, 0.9]}
            rotation={[0, -0.8, 0]}
            scale={0.32}
            pose="shocked"
            mood="sad"
          />
          <ModernRobloxCharacter
            outfitPreset="casualTee"
            headwear="cap"
            primaryColor="#ef4444"
            position={[-1.65, 0, -0.7]}
            pose="idle"
          />
          <ModernRobloxCharacter
            outfitPreset="cozyCardigan"
            headwear="grandmaBun"
            primaryColor="#ec4899"
            position={[1.65, 0, -0.7]}
            pose="idle"
          />
        </group>
      </Sequence>

      {/* SCENE 11: Çorap Pazarlığı (FIXED: Sock held out beside hand, zero leg clip!) */}
      <Sequence layout="none" from={S.s11CorapPazarlik.start} durationInFrames={S.s11CorapPazarlik.end - S.s11CorapPazarlik.start}>
        <group>
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[-0.2, 0, 0.6]}
            pose="point"
            mood="deadpan"
            mouthOpen={protagMouth}
          />
          <StripedSock3D position={[0.92, 2.05, 1.1]} rotation={[0, 0.2, -0.2]} scale={1.35} />
        </group>
      </Sequence>

      {/* SCENE 12: Ev Tapusunu Kapan Güvercin (FIXED: clear separation + golden rope tether!) */}
      <Sequence layout="none" from={S.s12EvTapusu.start} durationInFrames={S.s12EvTapusu.end - S.s12EvTapusu.start}>
        {(() => {
          const local = frame - S.s12EvTapusu.start;
          const flyY = interpolate(local, [12, 110], [2.4, 4.3], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const flyX = interpolate(local, [12, 110], [0.45, 1.15], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <group>
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                position={[-1.3, 0, 0.6]}
                pose="recoil"
                mood="shocked"
                mouthOpen={protagMouth}
              />
              <StripedSock3D position={[-0.55, 1.75, 1.0]} scale={1.0} />
              {/* Mini Berke 100% inside bottom-right laughing */}
              <ModernRobloxCharacter
                outfitPreset="executiveSuit"
                headwear="glassesMessy"
                primaryColor="#f59e0b"
                position={[1.25, 0, 0.85]}
                rotation={[0, -0.55, 0]}
                scale={0.42}
                pose="laughPoint"
                mood="laugh"
              />
              {/* Pigeon flying cleanly in upper-right sky with golden tether -> EV TAPUSU -> House */}
              <group position={[flyX, flyY, -0.1]}>
                <BowtiePigeon3D scale={1.18} withMayorSash flapSpeed={0.58} />
                {/* Golden rope tether */}
                <mesh position={[0, -0.45, 0]}>
                  <cylinderGeometry args={[0.03, 0.03, 1.1, 8]} />
                  <meshStandardMaterial color="#facc15" metalness={0.7} roughness={0.2} />
                </mesh>
                <TurkishSignBoard3D
                  text="EV TAPUSU"
                  bgColor="#fef08a"
                  textColor="#854d0e"
                  borderColor="#eab308"
                  width={1.55}
                  height={0.52}
                  fontSize={50}
                  position={[0, -0.35, 0.15]}
                />
                <BlockyHouse3D position={[0, -1.55, 0]} scale={0.58} />
              </group>
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 13: Tight Deadpan Close-up + Crisp Right Eye Wink (no glasses so wink shines!) */}
      <Sequence layout="none" from={S.s13WinkFinale.start} durationInFrames={S.s13WinkFinale.end - S.s13WinkFinale.start}>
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
              <StripedSock3D position={[0.58, 1.95, 1.35]} scale={0.95} />
            </group>
          );
        })()}
      </Sequence>
    </>
  );
};

export const BuKasabadaPazarlik: React.FC = () => {
  const frame = useCurrentFrame();
  const speaking = isSpeechActive(frame);

  // Sidechain-ducked viral dreamcore BGM (-19 dB under speech)
  const bgmVol = speaking ? 0.11 : 0.25;

  // 2-frame white flash on HUSS #3
  const huss3Frame = T.hussHits[2].frame;
  const whiteFlash = frame >= huss3Frame && frame < huss3Frame + 2 ? 0.88 : 0;

  // Smooth pure-black fade
  const fadeOutOpacity = interpolate(frame, [T.fadeOutStartFrame, PAZARLIK_DURATION - 3], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const showKingBanner = frame >= S.s10SabitKral.start && frame < S.s10SabitKral.end;
  const showSockCard = frame >= S.s11CorapPazarlik.start && frame < S.s11CorapPazarlik.end;
  const sockTapped = frame >= T.sfxCues.tap;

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
        <PazarlikWorld3D />
      </ThreeCanvas>

      {/* 2. Audio Layer: Fast Viral Turkish VO (atempo=1.0) */}
      {PAZARLIK_LINES.map((line) => (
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
      <Sequence from={0} durationInFrames={S.s8BerkeAlay.end}>
        <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVol} />
      </Sequence>
      <Sequence from={S.s10SabitKral.start} durationInFrames={S.s10SabitKral.end - S.s10SabitKral.start}>
        <Audio src={staticFile('audio/pazarlik/bgm_choir.wav')} volume={0.2} />
      </Sequence>
      <Sequence from={S.s11CorapPazarlik.start} durationInFrames={T.sfxCues.recordScratch - S.s11CorapPazarlik.start}>
        <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVol} />
      </Sequence>

      {/* 5. Audio Layer: Punchy Engine V11 Meme SFX */}
      <Sequence from={T.benHaricZoomFrame} durationInFrames={25}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.72} />
      </Sequence>
      <Sequence from={T.sfxCues.stamp} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.sfxCues.sunriseChime} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.sfxCues.cashDing1} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.chaChing.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.sfxCues.cashDing2} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.76} />
      </Sequence>
      <Sequence from={T.sfxCues.pigeonChess} durationInFrames={35}>
        <Audio src={staticFile('audio/pazarlik/sfx_pigeon_chess.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={T.sfxCues.buzzer} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.v11EmergencyKlaxon.src)} volume={0.74} />
      </Sequence>
      <Sequence from={T.sfxCues.deflate} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.deflate.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.sfxCues.vineBoom} durationInFrames={60}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.95} />
      </Sequence>
      <Sequence from={T.sfxCues.vineBoom + 6} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11MetalPipe.src)} volume={0.55} />
      </Sequence>
      <Sequence from={S.s10SabitKral.start} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.75} />
      </Sequence>
      <Sequence from={T.sfxCues.tap} durationInFrames={20}>
        <Audio src={staticFile(SFX_FILES.tap.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.sfxCues.recordScratch} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.92} />
      </Sequence>
      <Sequence from={T.sfxCues.wingWhoosh} durationInFrames={35}>
        <Audio src={staticFile('audio/pazarlik/sfx_wing_whoosh.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={S.s12EvTapusu.start + 18} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.7} />
      </Sequence>
      <Sequence from={S.s12EvTapusu.start + 120} durationInFrames={50}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.sfxCues.winkDing} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.88} />
      </Sequence>

      {/* 6. Engine V11 2D Impact & Meme Overlays */}
      <AnimeImpactFrames impactFrame={T.sfxCues.stamp} durationFrames={3} accentColor="#22c55e" />
      <AnimeImpactFrames impactFrame={huss3Frame} durationFrames={4} accentColor="#ef4444" />
      <SigmaEditFlash
        beatFrames={[S.s6ZamliCay.start + 6, S.s10SabitKral.start + 4, T.benHaricZoomFrame]}
        tintColor="#fef08a"
      />
      {(frame >= huss3Frame && frame < huss3Frame + 32) && (
        <MangaSpeedLines mode="radial" color="#fef08a" opacity={0.55} />
      )}
      <ChromaticImpactOverlay impactFrames={[T.benHaricZoomFrame, T.sfxCues.stamp, huss3Frame]} durationFrames={10} />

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
            BEN 1 – 0 BERKE
          </div>
        </div>
      )}

      {/* Scene 11 Sock Bargaining Card (strictly at top: 44%, below face & above bottom: 27% ViralCaptions!) */}
      {showSockCard && (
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
              padding: '18px 34px',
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
                fontSize: 40,
                fontWeight: 900,
                color: '#ffffff',
              }}
            >
              ÇORAP: 50 TL
            </div>
            <div
              style={{
                background: sockTapped ? '#16a34a' : '#22c55e',
                border: '3px solid #ffffff',
                borderRadius: 16,
                padding: '10px 30px',
                fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
                fontSize: 36,
                fontWeight: 900,
                color: '#ffffff',
                transform: sockTapped ? 'scale(0.92)' : 'scale(1)',
                boxShadow: '0 0 24px rgba(34, 197, 94, 0.85)',
              }}
            >
              45 OLUR MU?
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
        lines={PAZARLIK_LINES.map((l) => ({
          id: l.id,
          startFrame: l.startFrame,
          endFrame: l.endFrame,
          text: l.text,
          speaker: l.speaker === 'berke' ? 'cashier' : 'narrator',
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
