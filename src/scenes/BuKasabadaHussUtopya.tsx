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
  HUSS_UTOPYA_DURATION,
  HUSS_UTOPYA_LINES,
  HUSS_UTOPYA_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/huss_utopya/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {BustlingMetroTown} from '../locations/BustlingMetroTown';
import {IndoorLoungeCorner} from '../locations/IndoorLoungeCorner';
import {DenseCrowdLayer} from '../locations/DenseCrowdLayer';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions} from '../vfx/ViralCaptionEngine';
import {SigmaEditFlash} from '../vfx/MemeEngineV11';
import {AnimeImpactFrames, MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {PortalVortex3D} from '../vfx/WorldVFX3D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const BU_KASABADA_HUSS_UTOPYA_DURATION = HUSS_UTOPYA_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = HUSS_UTOPYA_TIMELINE;
const S = HUSS_UTOPYA_TIMELINE.scenes;

/** Distinct 2026 Rival Character: Arda (Red/Black Street Hoodie + Backwards Cap — completely distinct from purple-suit Emir!) */
const ARDA_PROPS = {
  outfitPreset: 'streetHoodie' as const,
  headwear: 'backwardsCap' as const,
  primaryColor: '#dc2626',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
};

function getMouthOpen(frame: number, speakerFilter?: 'narrator' | 'arda'): number {
  for (const line of HUSS_UTOPYA_LINES) {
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
  for (const line of HUSS_UTOPYA_LINES) {
    if (frame >= line.startFrame - 3 && frame <= line.endFrame + 3) return true;
  }
  return false;
}

/** Soft Grounded Contact Shadow Disc (depthWrite=false so every character/table feels solid) */
const ContactShadowDisc3D: React.FC<{
  position: [number, number, number];
  radius?: number;
  opacity?: number;
}> = ({position, radius = 1.15, opacity = 0.32}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[position[0], 0.025, position[2]]}>
    <circleGeometry args={[radius, 24]} />
    <meshBasicMaterial color="#020617" transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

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
  width = 2.8,
  height = 0.85,
  fontSize = 62,
  position = [0, 2.5, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 224;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, canvas.width - 18, canvas.height - 18);
    ctx.fillStyle = textColor;
    ctx.font = `900 ${fontSize}px "Arial Black", "Montserrat", "Noto Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2, canvas.width - 56);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [text, bgColor, textColor, borderColor, fontSize]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow>
        <boxGeometry args={[width, height, 0.1]} />
        <meshStandardMaterial color={borderColor} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0, 0.056]}>
        <planeGeometry args={[width * 0.96, height * 0.92]} />
        <meshBasicMaterial map={texture} />
      </mesh>
    </group>
  );
};

/** Canvas Texture: Wafer/Chocolate Floor Grid for Chocolate Utopia */
function createWaferFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 8;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Canvas Texture: Neon Cyber Grid Floor for Cyber Arcade Utopia */
function createCyberGridTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#06b6d4';
  ctx.lineWidth = 6;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Canvas Texture: Giant Math Exam Wall Sheet for Monday Exam Utopia */
function createExamWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fefce8';
  ctx.fillRect(0, 0, 512, 768);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 512, 92);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 36px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MATEMATİK SINAVI', 256, 56);
  ctx.fillStyle = '#1e293b';
  ctx.font = '700 28px "Arial Black", sans-serif';
  ctx.textAlign = 'left';
  const eqs = [
    '1) ∫ (x² + 99) dx = ?',
    '2) 10.000 SORU KALDI',
    '3) SÜRE: SONSUZ',
    '4) PAZARTESİ 07:00',
    '5) A) ○  B) ○  C) ○',
    '6) sin(∞) + cos(∞) = ?',
    '7) ÇIKIŞ YOK!',
  ];
  eqs.forEach((line, idx) => {
    ctx.fillText(line, 34, 165 + idx * 82);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(30, 188 + idx * 82);
    ctx.lineTo(482, 188 + idx * 82);
    ctx.stroke();
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Canvas Texture: Giant Red 07:00 Alarm Clock Face */
function createClockFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 494, 238);
  ctx.fillStyle = '#ef4444';
  ctx.font = '900 116px "Arial Black", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('07:00', 256, 108);
  ctx.fillStyle = '#facc15';
  ctx.font = '900 42px "Arial Black", sans-serif';
  ctx.fillText('PAZARTESİ', 256, 204);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** 1. COLOSSAL Chocolate Waterfall & Candy Utopia (Scene 2 — 7x character height!) */
const ChocolateUtopiaSet3D: React.FC = () => {
  const frame = useCurrentFrame();
  const waferTex = useMemo(() => createWaferFloorTexture(), []);
  const splashPulse = 1 + Math.sin(frame * 0.25) * 0.12;
  return (
    <group>
      {/* Crisp Wafer Biscuit Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial map={waferTex} roughness={0.85} />
      </mesh>
      {/* COLOSSAL 24-Unit Chocolate Cliff & Flowing Waterfall Behind! */}
      <group position={[0, 0, -14]}>
        <mesh position={[0, 12, -2]} castShadow>
          <boxGeometry args={[18, 24, 5]} />
          <meshStandardMaterial color="#451a03" roughness={0.75} />
        </mesh>
        {/* Glossy Flowing Milk-Chocolate Waterfall Stream */}
        <mesh position={[0, 11.5, 0.7]}>
          <boxGeometry args={[5.8, 23, 0.65]} />
          <meshStandardMaterial color="#78350f" roughness={0.18} metalness={0.15} />
        </mesh>
        {/* Animated Falling Chocolate Ribbons */}
        {[-1.7, 0, 1.7].map((rx, idx) => {
          const dropY = 20 - ((frame * 0.28 + idx * 6.5) % 20);
          return (
            <mesh key={rx} position={[rx, dropY, 1.1]}>
              <boxGeometry args={[0.9, 3.2, 0.28]} />
              <meshStandardMaterial color="#92400e" roughness={0.15} />
            </mesh>
          );
        })}
        {/* Frothy Caramel Splash Pool at Base */}
        <mesh position={[0, 0.45, 2.2]} scale={[splashPulse, 1, splashPulse]}>
          <cylinderGeometry args={[4.4, 4.8, 0.85, 20]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.45} />
        </mesh>
      </group>
      {/* Towering Candy Wafer Skyscrapers Left & Right (20 & 18 units tall!) */}
      <mesh position={[-11, 10, -16]} castShadow>
        <boxGeometry args={[5.2, 20, 5.2]} />
        <meshStandardMaterial color="#ec4899" roughness={0.5} />
      </mesh>
      <mesh position={[11, 9, -15]} castShadow>
        <boxGeometry args={[5.2, 18, 5.2]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.5} />
      </mesh>
      {/* Giant Pink-Frosted Donuts Framing Mid-ground */}
      {[
        [-4.2, 3.2, -5.5, 0.4],
        [4.2, 3.6, -5.8, -0.4],
      ].map(([dx, dy, dz, ry], idx) => (
        <group
          key={idx}
          position={[dx, dy + Math.sin(frame * 0.08 + idx) * 0.22, dz]}
          rotation={[0.2, ry + frame * 0.015, 0]}
        >
          <mesh castShadow>
            <torusGeometry args={[1.35, 0.52, 14, 24]} />
            <meshStandardMaterial color="#f472b6" roughness={0.32} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((sp) => {
            const a = (sp / 6) * Math.PI * 2;
            return (
              <mesh key={sp} position={[Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0.48]}>
                <boxGeometry args={[0.16, 0.34, 0.12]} />
                <meshBasicMaterial color={sp % 2 === 0 ? '#fde047' : '#38bdf8'} />
              </mesh>
            );
          })}
        </group>
      ))}
      {/* Fluffy Pink Cotton-Candy Clouds Overhead */}
      {[
        [-5, 11.5, -10],
        [5.5, 12.2, -11],
        [0, 13.8, -13],
      ].map(([cx, cy, cz], idx) => (
        <group key={idx} position={[cx, cy, cz]}>
          <mesh>
            <sphereGeometry args={[2.1, 14, 12]} />
            <meshStandardMaterial color="#fbcfe8" roughness={0.9} />
          </mesh>
          <mesh position={[1.8, -0.25, 0]}>
            <sphereGeometry args={[1.55, 12, 10]} />
            <meshStandardMaterial color="#f9a8d4" roughness={0.9} />
          </mesh>
        </group>
      ))}
      <TurkishSignBoard3D
        text="ÇİKOLATA ÜTOPYASI"
        bgColor="#78350f"
        textColor="#fef08a"
        borderColor="#f472b6"
        width={4.6}
        height={0.9}
        fontSize={52}
        position={[0, 7.35, -5.2]}
      />
    </group>
  );
};

/** 2. COLOSSAL Golden Cloud City & "HER ŞEY: 0 TL" Utopia (Scene 3 — 7x character height!) */
const GoldenCloudUtopiaSet3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <group>
      {/* Pure White Fluffy Cloud Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.92} />
      </mesh>
      {/* Fluffy Cloud Mounds Lining Horizon */}
      {[-6.5, -3.2, 3.2, 6.5].map((cx, idx) => (
        <mesh key={idx} position={[cx, 0.35, -5.5]}>
          <sphereGeometry args={[2.2, 14, 12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.95} />
        </mesh>
      ))}
      {/* COLOSSAL 26-Unit Shimmering Golden Skyscrapers Behind! */}
      {[
        [-8.5, 13, -22, 5.2, 26],
        [0, 15, -26, 6.4, 30],
        [8.5, 12, -21, 5.2, 24],
      ].map(([tx, ty, tz, tw, th], idx) => (
        <group key={idx} position={[tx, ty, tz]}>
          <mesh castShadow>
            <boxGeometry args={[tw, th, tw]} />
            <meshStandardMaterial color="#facc15" metalness={0.55} roughness={0.25} />
          </mesh>
          <mesh position={[0, th / 2 + 1.8, 0]}>
            <coneGeometry args={[tw * 0.55, 3.6, 4]} />
            <meshStandardMaterial color="#fef08a" metalness={0.65} roughness={0.2} />
          </mesh>
        </group>
      ))}
      {/* Grand Golden Arch Gate with Elevated Unobstructed "HER ŞEY: 0 TL" Sign */}
      <group position={[0, 0, -5.5]}>
        <mesh position={[-3.2, 3.85, 0]} castShadow>
          <boxGeometry args={[0.75, 7.7, 0.75]} />
          <meshStandardMaterial color="#eab308" metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh position={[3.2, 3.85, 0]} castShadow>
          <boxGeometry args={[0.75, 7.7, 0.75]} />
          <meshStandardMaterial color="#eab308" metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh position={[0, 7.8, 0]}>
          <boxGeometry args={[7.4, 0.7, 0.85]} />
          <meshStandardMaterial color="#facc15" metalness={0.65} roughness={0.2} />
        </mesh>
        <TurkishSignBoard3D
          text="HER ŞEY: 0 TL"
          bgColor="#fef08a"
          textColor="#78350f"
          borderColor="#ca8a04"
          width={4.8}
          height={0.95}
          fontSize={58}
          position={[0, 7.15, 0.5]}
        />
      </group>
      {/* Floating Golden Gift Boxes Drifting in Sky */}
      {[
        [-3.4, 4.4, -3.6],
        [3.5, 4.8, -3.8],
      ].map(([gx, gy, gz], idx) => (
        <group key={idx} position={[gx, gy + Math.sin(frame * 0.08 + idx * 2) * 0.25, gz]} rotation={[0, frame * 0.02, 0]}>
          <mesh>
            <boxGeometry args={[0.95, 0.95, 0.95]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.45} roughness={0.3} />
          </mesh>
          <mesh>
            <boxGeometry args={[1.02, 0.22, 1.02]} />
            <meshStandardMaterial color="#ef4444" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** 3. COLOSSAL Neon Cyber-Arcade & Flying Cars Utopia (Scene 4 — 7x character height!) */
const CyberArcadeUtopiaSet3D: React.FC = () => {
  const frame = useCurrentFrame();
  const gridTex = useMemo(() => createCyberGridTexture(), []);
  const carX = -9 + ((frame * 0.16) % 18);
  return (
    <group>
      {/* Glowing Cyan Neon Grid Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial map={gridTex} roughness={0.4} />
      </mesh>
      {/* COLOSSAL 24-Unit Neon Arcade Towers */}
      {[
        [-8.5, 12, -20, '#a855f7'],
        [0, 14, -24, '#06b6d4'],
        [8.5, 11.5, -19, '#ec4899'],
      ].map(([tx, ty, tz, col], idx) => (
        <group key={idx} position={[tx as number, ty as number, tz as number]}>
          <mesh>
            <boxGeometry args={[5.4, (ty as number) * 2, 5.4]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0, 2.76]}>
            <boxGeometry args={[4.6, (ty as number) * 1.85, 0.12]} />
            <meshBasicMaterial color={col as string} />
          </mesh>
        </group>
      ))}
      {/* Giant Hovering 3D Neon Gamepad Overhead */}
      <group position={[0, 8.8 + Math.sin(frame * 0.08) * 0.35, -11]} rotation={[0.15, Math.sin(frame * 0.04) * 0.25, 0]}>
        <mesh>
          <boxGeometry args={[5.6, 2.3, 0.85]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh position={[-1.7, 0, 0.5]}>
          <boxGeometry args={[0.95, 0.3, 0.25]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[-1.7, 0, 0.5]}>
          <boxGeometry args={[0.3, 0.95, 0.25]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[1.45, 0.35, 0.5]}>
          <sphereGeometry args={[0.28, 12, 12]} />
          <meshBasicMaterial color="#22c55e" />
        </mesh>
        <mesh position={[2.05, -0.25, 0.5]}>
          <sphereGeometry args={[0.28, 12, 12]} />
          <meshBasicMaterial color="#ec4899" />
        </mesh>
      </group>
      {/* Sleek Hovering Neon Flying Car Cruising Across Sky */}
      <group position={[carX, 5.4, -7.5]}>
        <mesh>
          <boxGeometry args={[2.6, 0.72, 1.25]} />
          <meshStandardMaterial color="#06b6d4" emissive="#0891b2" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[1.45, 0.48, 1.05]} />
          <meshStandardMaterial color="#e0f2fe" />
        </mesh>
        <mesh position={[-1.4, -0.1, 0]}>
          <boxGeometry args={[0.35, 0.25, 0.9]} />
          <meshBasicMaterial color="#f472b6" />
        </mesh>
      </group>
      <TurkishSignBoard3D
        text="PİNG: 0 MS · SINIRSIZ FPS"
        bgColor="#020617"
        textColor="#38bdf8"
        borderColor="#ec4899"
        width={5.2}
        height={0.9}
        fontSize={44}
        position={[0, 5.6, -4.6]}
      />
    </group>
  );
};

/** 4. Minimalist Blinding White Void & Giant Spinning Cyan Loading Ring (Scene 7!) */
const WhiteVoidLoadingSet3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <group>
      {/* Endless Pure White Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[160, 160]} />
        <meshBasicMaterial color="#f8fafc" />
      </mesh>
      {/* Colossal Spinning Neon Cyan Loading Ring Behind Arda! */}
      <group position={[0, 4.1, -6.5]} rotation={[0, 0, -frame * 0.085]}>
        <mesh>
          <torusGeometry args={[4.4, 0.34, 14, 48, Math.PI * 1.45]} />
          <meshBasicMaterial color="#06b6d4" />
        </mesh>
        <mesh>
          <torusGeometry args={[4.4, 0.14, 10, 48]} />
          <meshBasicMaterial color="#cbd5e1" transparent opacity={0.5} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
};

/** 5. COLOSSAL Endless Monday 07:00 Math Exam Utopia (Scene 10 & 11 — 7x character height!) */
const MondayExamUtopiaSet3D: React.FC = () => {
  const frame = useCurrentFrame();
  const examTex = useMemo(() => createExamWallTexture(), []);
  const clockTex = useMemo(() => createClockFaceTexture(), []);
  const alarmShake = Math.sin(frame * 0.95) * 0.08;

  return (
    <group>
      {/* School Tile Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
      </mesh>
      {/* COLOSSAL 22-Unit Math Exam Paper Monoliths Towering in Background! */}
      {[
        [-8.2, 11, -18, 0.25],
        [8.2, 11, -18, -0.25],
      ].map(([ex, ey, ez, ry], idx) => (
        <mesh key={idx} position={[ex, ey, ez]} rotation={[0, ry, 0]}>
          <boxGeometry args={[9.5, 22, 0.6]} />
          <meshStandardMaterial map={examTex} roughness={0.9} />
        </mesh>
      ))}
      {/* Giant Floating Shaking 07:00 PAZARTESİ Alarm Clock Center-Back */}
      <group position={[0, 7.6, -10.5]} rotation={[0, 0, alarmShake]}>
        <mesh castShadow>
          <boxGeometry args={[6.6, 3.4, 1.2]} />
          <meshStandardMaterial color="#dc2626" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.64]}>
          <planeGeometry args={[6.0, 2.9]} />
          <meshBasicMaterial map={clockTex} />
        </mesh>
        {/* Alarm Bells on Top */}
        {[-2.3, 2.3].map((bx) => (
          <mesh key={bx} position={[bx, 2.05, 0]} rotation={[0, 0, bx < 0 ? 0.35 : -0.35]}>
            <sphereGeometry args={[0.95, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#facc15" metalness={0.7} roughness={0.25} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** Cheerful Blocky Exam Robot Handing Over Another Giant Exam Stack (Scene 10) */
const ExamRobot3D: React.FC<{position: [number, number, number]; rotation?: [number, number, number]}> = ({
  position,
  rotation = [0, 0, 0],
}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame * 0.16) * 0.08;
  return (
    <group position={position} rotation={rotation}>
      <ContactShadowDisc3D position={[0, 0, 0]} radius={1.2} opacity={0.32} />
      {/* Legs */}
      <mesh position={[-0.42, 0.85, 0]} castShadow>
        <boxGeometry args={[0.52, 1.7, 0.56]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0.42, 0.85, 0]} castShadow>
        <boxGeometry args={[0.52, 1.7, 0.56]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.35} />
      </mesh>
      {/* Torso */}
      <mesh position={[0, 2.55 + bob, 0]} castShadow>
        <boxGeometry args={[1.65, 1.75, 0.95]} />
        <meshStandardMaterial color="#64748b" metalness={0.55} roughness={0.3} />
      </mesh>
      {/* Glowing Chest Screen */}
      <mesh position={[0, 2.6 + bob, 0.5]}>
        <boxGeometry args={[1.1, 0.72, 0.06]} />
        <meshBasicMaterial color="#22c55e" />
      </mesh>
      {/* Robot Head + Antenna */}
      <group position={[0, 4.05 + bob, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.28, 1.05, 1.05]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.55} roughness={0.3} />
        </mesh>
        <mesh position={[-0.28, 0.12, 0.54]}>
          <boxGeometry args={[0.24, 0.24, 0.05]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[0.28, 0.12, 0.54]}>
          <boxGeometry args={[0.24, 0.24, 0.05]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[0, 0.78, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.55, 8]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[0, 1.1, 0]}>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
      </group>
      {/* Robot Outstretched Arms Physically Holding a Giant Exam Paper Stack! */}
      <mesh position={[-1.08, 2.65 + bob, 0.45]} rotation={[Math.PI / 2 - 0.1, 0, 0]}>
        <boxGeometry args={[0.42, 1.45, 0.42]} />
        <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[1.08, 2.65 + bob, 0.45]} rotation={[Math.PI / 2 - 0.1, 0, 0]}>
        <boxGeometry args={[0.42, 1.45, 0.42]} />
        <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.35} />
      </mesh>
      {/* Stack of Exam Papers Resting Directly on Robot's Arms */}
      <mesh position={[0, 2.95 + bob, 1.02]} castShadow>
        <boxGeometry args={[1.35, 0.58, 0.95]} />
        <meshStandardMaterial color="#fefce8" roughness={0.85} />
      </mesh>
      <mesh position={[0, 3.26 + bob, 1.02]}>
        <boxGeometry args={[1.36, 0.06, 0.96]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
    </group>
  );
};

/** Animated Rising 3D Hot Steam Puffs (depthWrite=false) */
const SteamPuffs3D: React.FC<{position?: [number, number, number]; scale?: number}> = ({
  position = [0, 0.38, 0],
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  return (
    <group position={position} scale={scale}>
      {[0, 1, 2].map((i) => {
        const cycle = (frame * 0.032 + i * 0.33) % 1;
        const y = cycle * 0.82;
        const x = Math.sin(cycle * Math.PI * 2 + i * 2.1) * 0.1;
        const s = 0.07 + cycle * 0.11;
        const opacity = (1 - cycle) * 0.62;
        return (
          <mesh key={i} position={[x, y, 0]} scale={[s, s * 1.15, s]}>
            <sphereGeometry args={[1, 10, 10]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={opacity} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Turkish Tulip Tea Glass + Saucer Prop (Flush on table surfaces!) */
const TurkishTeaProp3D: React.FC<{
  position: [number, number, number];
  scale?: number;
  withSteam?: boolean;
}> = ({position, scale = 1, withSteam = false}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, -0.05, 0]}>
      <cylinderGeometry args={[0.24, 0.18, 0.05, 16]} />
      <meshStandardMaterial color="#f8fafc" />
    </mesh>
    <mesh position={[0, 0.14, 0]}>
      <cylinderGeometry args={[0.14, 0.1, 0.34, 14]} />
      <meshStandardMaterial color="#b91c1c" transparent opacity={0.9} />
    </mesh>
    {withSteam && <SteamPuffs3D position={[0, 0.36, 0]} scale={0.95} />}
  </group>
);

/** Grounded 4-Legged Wooden Cafe Side Table with Kettle & Optional Flush Tea Glass (Scene 9) */
const WoodenSideTable3D: React.FC<{position: [number, number, number]; withTea?: boolean}> = ({
  position,
  withTea = false,
}) => (
  <group position={position}>
    <ContactShadowDisc3D position={[0, 0, 0]} radius={0.85} opacity={0.28} />
    <mesh position={[0, 1.18, 0]} castShadow>
      <boxGeometry args={[1.28, 0.1, 0.98]} />
      <meshStandardMaterial color="#78350f" roughness={0.6} />
    </mesh>
    {[
      [-0.5, -0.38],
      [0.5, -0.38],
      [-0.5, 0.38],
      [0.5, 0.38],
    ].map(([lx, lz], idx) => (
      <mesh key={idx} position={[lx, 0.58, lz]} castShadow>
        <boxGeometry args={[0.12, 1.16, 0.12]} />
        <meshStandardMaterial color="#92400e" roughness={0.7} />
      </mesh>
    ))}
    <mesh position={[0.22, 1.45, -0.05]} castShadow>
      <cylinderGeometry args={[0.2, 0.28, 0.44, 14]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.22} />
    </mesh>
    <mesh position={[0.22, 1.72, -0.05]}>
      <sphereGeometry args={[0.09, 10, 10]} />
      <meshStandardMaterial color="#1e293b" roughness={0.4} />
    </mesh>
    <SteamPuffs3D position={[0.42, 1.68, -0.05]} scale={0.72} />
    {withTea && <TurkishTeaProp3D position={[-0.32, 1.28, 0.12]} scale={1.08} withSteam />}
  </group>
);

/** Crisp Deep-Red Lego-Style Spiky Toy Brick Grounded on Rug (Scene 9 Trap!) */
const SpikyToyBrick3D: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <ContactShadowDisc3D position={[0, 0, 0]} radius={0.42} opacity={0.35} />
    <mesh position={[0, 0.11, 0]} castShadow>
      <boxGeometry args={[0.56, 0.22, 0.36]} />
      <meshStandardMaterial color="#dc2626" emissive="#7f1d1d" emissiveIntensity={0.22} roughness={0.28} />
    </mesh>
    {[
      [-0.15, -0.09],
      [0.15, -0.09],
      [-0.15, 0.09],
      [0.15, 0.09],
    ].map(([sx, sz], idx) => (
      <mesh key={idx} position={[sx, 0.26, sz]}>
        <cylinderGeometry args={[0.07, 0.07, 0.11, 10]} />
        <meshStandardMaterial color="#ef4444" roughness={0.25} />
      </mesh>
    ))}
  </group>
);

/** Comic Red-Yellow 3D Impact Star Burst Right Above Stubbed Brick! */
const BrickStubImpactStar3D: React.FC<{position: [number, number, number]; startFrame: number}> = ({
  position,
  startFrame,
}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || local > 34) return null;
  const p = Math.min(1, local / 10);
  const fade = local > 22 ? Math.max(0, 1 - (local - 22) / 12) : 1;
  const sc = (0.4 + p * 0.85) * (0.9 + Math.sin(local * 0.8) * 0.12);
  return (
    <group position={position} scale={[sc, sc, sc]} rotation={[0, 0, local * 0.14]}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0]} rotation={[0, 0, a - Math.PI / 2]}>
            <coneGeometry args={[0.14, 0.48, 4]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#ef4444' : '#facc15'} transparent opacity={fade} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Easter Egg: Giant Winged Golden Frosted Donut Gliding Past the 2026 Window (Scene 5!) */
const WindowFlyingDonut3D: React.FC = () => {
  const frame = useCurrentFrame();
  const glideX = -3.65 + Math.sin(frame * 0.055) * 0.55;
  const glideY = 4.78 + Math.sin(frame * 0.12) * 0.22;
  const flap = Math.sin(frame * 0.32) * 0.45;
  return (
    <group position={[glideX, glideY, -8.35]} rotation={[0.15, 0.25, 0]} scale={0.85}>
      <mesh castShadow>
        <torusGeometry args={[0.72, 0.28, 12, 22]} />
        <meshStandardMaterial color="#facc15" metalness={0.5} roughness={0.25} emissive="#ca8a04" emissiveIntensity={0.2} />
      </mesh>
      {/* Pink Glaze + Angel Wings */}
      <mesh position={[0, 0, 0.1]}>
        <torusGeometry args={[0.72, 0.22, 10, 20]} />
        <meshStandardMaterial color="#f472b6" roughness={0.3} />
      </mesh>
      <mesh position={[-1.08, 0.18, -0.1]} rotation={[0, 0, 0.25 + flap]}>
        <boxGeometry args={[0.92, 0.32, 0.08]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[1.08, 0.18, -0.1]} rotation={[0, 0, -0.25 - flap]}>
        <boxGeometry args={[0.92, 0.32, 0.08]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
};

/** Expanding 3D Neon Shockwave Ring on every HUSS! */
const ShockwaveRing3D: React.FC<{startFrame: number; color?: string}> = ({
  startFrame,
  color = '#facc15',
}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  if (local < 0 || local >= 22) return null;
  const p = local / 22;
  const scale = 0.5 + p * 6.5;
  const opacity = (1 - p) * 0.85;
  return (
    <mesh position={[0, 2.3, 0.6]} scale={[scale, scale, 1]}>
      <torusGeometry args={[1, 0.08, 10, 32]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
};

/** Cartoon Blue Nervous Sweat Drop (Scene 10) */
const SweatDrop3D: React.FC<{position: [number, number, number]}> = ({position}) => {
  const frame = useCurrentFrame();
  const slide = ((frame * 0.04) % 1) * 0.26;
  return (
    <group position={[position[0], position[1] - slide, position[2]]}>
      <mesh>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <coneGeometry args={[0.09, 0.18, 10]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
    </group>
  );
};

/** Bold Angled Yellow (or Red Blocked "✕") "HUSS!" Signature Popup */
const HussPopupOverlay: React.FC<{
  text: string;
  startFrame: number;
  durationFrames: number;
  isBlocked?: boolean;
}> = ({text, startFrame, durationFrames, isBlocked = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const pop = spring({frame: local, fps, config: {damping: 10, stiffness: 280, mass: 0.65}});
  const fadeOut = interpolate(local, [durationFrames - 6, durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: '17%',
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 76,
        opacity: fadeOut,
        transform: `scale(${0.45 + pop * 0.68}) rotate(${isBlocked ? 4 : -5}deg)`,
      }}
    >
      <div
        style={{
          fontFamily: '"Arial Black", "Montserrat", Impact, sans-serif',
          fontSize: text.length > 10 ? 84 : 122,
          fontWeight: 900,
          letterSpacing: 3,
          color: isBlocked ? '#f87171' : '#fde047',
          WebkitTextStroke: '6px #020617',
          textShadow: isBlocked
            ? '0 10px 0 #020617, 0 0 42px rgba(239, 68, 68, 0.95)'
            : '0 10px 0 #020617, 0 0 42px rgba(250, 204, 21, 0.9)',
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Top-Safe Animated Utopia Realm HUD */
const UtopiaEraHUD: React.FC<{eraText: string; accentColor: string; isWarping?: boolean}> = ({
  eraText,
  accentColor,
  isWarping = false,
}) => (
  <div
    style={{
      position: 'absolute',
      top: '7.5%',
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
        background: isWarping ? 'rgba(30, 12, 54, 0.95)' : 'rgba(2, 6, 23, 0.9)',
        border: `4px solid ${accentColor}`,
        borderRadius: 18,
        padding: '10px 28px',
        fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
        fontSize: 36,
        fontWeight: 900,
        color: accentColor,
        letterSpacing: 1.5,
        transform: isWarping ? 'scale(1.07)' : 'scale(1)',
        boxShadow: isWarping
          ? `0 0 32px ${accentColor}, 0 10px 28px rgba(0,0,0,0.75)`
          : '0 10px 28px rgba(0,0,0,0.65)',
      }}
    >
      {eraText}
    </div>
  </div>
);

/** Engine V11 3D World Choreography driven 100% by HUSS_UTOPYA_TIMELINE */
const HussUtopyaWorld3D: React.FC = () => {
  const frame = useCurrentFrame();
  const protagMouth = getMouthOpen(frame, 'narrator');
  const ardaMouth = getMouthOpen(frame, 'arda');

  const cameraShots: CinemaShotCue[] = useMemo(
    () => [
      // Scene 1: Modern 2026 + exact RMS-locked "Ben hariç." face crash-zoom
      {
        id: 's1_modern',
        preset: 'crowdWalkThrough',
        startFrame: S.s1Modern2026.start,
        endFrame: T.benHaricZoomFrame,
        target: [0, 1.85, 0.2],
        distanceScale: 1.05,
        autoFrameSubjectHeight: 4.8,
      },
      {
        id: 's1_ben_haric_zoom',
        preset: 'crashZoom',
        startFrame: T.benHaricZoomFrame,
        endFrame: S.s1Modern2026.end,
        target: [0, 3.05, 0.9],
        distanceScale: 1.35,
      },
      // Scene 2: Berk -> Colossal Chocolate Waterfall Utopia
      {
        id: 's2_choco',
        preset: 'modernFraming',
        startFrame: S.s2CikolataUtopya.start,
        endFrame: S.s2CikolataUtopya.end,
        frameTargets: [
          {pos: [0, 2.0, 0.6], width: 2.4, height: 4.2},
          {pos: [0, 5.8, -5.2], width: 5.4, height: 3.4},
        ],
        distanceScale: 1.08,
      },
      // Scene 3: Hülya Teyze -> Golden Cloud City "HER ŞEY: 0 TL"
      {
        id: 's3_cloud',
        preset: 'modernFraming',
        startFrame: S.s3AltinBulut.start,
        endFrame: S.s3AltinBulut.end,
        frameTargets: [
          {pos: [-1.75, 2.0, 0.65], width: 2.0, height: 4.1},
          {pos: [1.75, 2.0, 0.55], width: 2.0, height: 4.1},
          {pos: [0, 6.2, -5.0], width: 5.2, height: 2.6},
        ],
        distanceScale: 1.08,
      },
      // Scene 4: Emir -> Neon Cyber Arcade Planet
      {
        id: 's4_cyber',
        preset: 'dramaticPullBack',
        startFrame: S.s4NeonOyun.start,
        endFrame: S.s4NeonOyun.end,
        frameTargets: [
          {pos: [0, 2.0, 0.6], width: 2.4, height: 4.2},
          {pos: [0, 6.2, -5.0], width: 5.6, height: 3.8},
        ],
        distanceScale: 1.08,
      },
      // Scene 5: Safe 2026 IndoorLoungeCorner Tea + Winged Golden Donut in Window!
      {
        id: 's5_tea',
        preset: 'modernFraming',
        startFrame: S.s5Sessiz2026.start,
        endFrame: S.s5Sessiz2026.end,
        target: [-0.35, 2.25, -0.2],
        autoFrameSubjectHeight: 5.35,
        distanceScale: 1.08,
      },
      // Scene 6: New 2026 Rival Arda Mocking (Spacious separation)
      {
        id: 's6_arda',
        preset: 'dutchAngleTension',
        startFrame: S.s6ArdaAlay.start,
        endFrame: S.s6ArdaAlay.end,
        frameTargets: [
          {pos: [-1.5, 1.8, 0.45], width: 1.9, height: 3.8},
          {pos: [1.5, 1.8, 0.25], width: 1.9, height: 3.8},
        ],
        distanceScale: 1.06,
      },
      // Scene 7: Blinding White Void 99% Loading Room (Upright Arda cleanly below all 3 signs — ZERO clipping!)
      {
        id: 's7_whitevoid',
        preset: 'modernFraming',
        startFrame: S.s7BeklemeOdasi.start,
        endFrame: S.s7BeklemeOdasi.end,
        frameTargets: [
          {pos: [0, 2.2, 1.25], width: 2.5, height: 4.4},
          {pos: [0, 7.2, -1.65], width: 4.4, height: 2.8},
        ],
        distanceScale: 1.06,
      },
      // Scene 8: King of 2026
      {
        id: 's8_king',
        preset: 'lowAngleHero',
        startFrame: S.s8Kral2026.start,
        endFrame: S.s8Kral2026.end,
        target: [0, 1.95, 0.45],
        autoFrameSubjectHeight: 4.8,
        distanceScale: 1.04,
      },
      // Scene 9: Spiky Toy Brick Trap in 2026 Room
      {
        id: 's9_brick',
        preset: 'modernFraming',
        startFrame: S.s9SivriBlok.start,
        endFrame: S.s9SivriBlok.end,
        target: [0.1, 1.9, 0.55],
        autoFrameSubjectHeight: 5.15,
        distanceScale: 1.06,
      },
      // Scene 10: Endless Monday 07:00 Math Exam Utopia
      {
        id: 's10_monday',
        preset: 'modernFraming',
        startFrame: S.s10SonsuzPazartesi.start,
        endFrame: S.s10SonsuzPazartesi.end,
        frameTargets: [
          {pos: [-1.65, 2.0, 0.45], width: 2.1, height: 4.0},
          {pos: [1.65, 2.1, 0.25], width: 2.3, height: 4.2},
          {pos: [0, 6.2, -6.5], width: 5.4, height: 2.6},
        ],
        distanceScale: 1.08,
      },
      // Scene 11: Clean Tight Deadpan Face Close-up + Right Eye Wink
      {
        id: 's11_wink',
        preset: 'modernFraming',
        startFrame: S.s11WinkFinal.start,
        endFrame: S.s11WinkFinal.end,
        target: [0, 3.15, 0.9],
        distanceScale: 0.48,
      },
    ],
    [],
  );

  // 9-frame Viral Hook Micro-Flash Preview at frame 50..58 ("her HUSS")!
  const introFlashChoco = frame >= 50 && frame < 53;
  const introFlashCloud = frame >= 53 && frame < 56;
  const introFlashCyber = frame >= 56 && frame < 59;

  // Realm selection — STRICT CONTINUITY: every character starts in normal 2026 town BEFORE their own HUSS!
  const inChoco =
    introFlashChoco || (frame >= T.sfxCues.chocoWarp && frame < S.s2CikolataUtopya.end);
  const inCloud =
    introFlashCloud || (frame >= T.sfxCues.cloudWarp && frame < S.s3AltinBulut.end);
  const inCyber =
    introFlashCyber || (frame >= T.sfxCues.cyberWarp && frame < S.s4NeonOyun.end);
  const inWhiteVoid = frame >= T.sfxCues.whiteVoidWarp && frame < S.s7BeklemeOdasi.end;
  const inMonday = frame >= T.sfxCues.examWarp;
  const inLounge =
    (frame >= S.s5Sessiz2026.start && frame < S.s5Sessiz2026.end) ||
    (frame >= S.s9SivriBlok.start && frame < T.sfxCues.examWarp);

  const skyColor = inWhiteVoid
    ? '#f8fafc'
    : inCyber
      ? '#090d24'
      : inMonday
        ? '#94a3b8'
        : inCloud
          ? '#38bdf8'
          : inChoco
            ? '#fbcfe8'
            : '#7dd3fc';

  const showPortal = T.hussWarps.some(
    (w) => w.portal && frame >= w.frame && frame < w.frame + 26,
  );

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 26, 98]} />
      <StudioEnvironmentIBL />
      <ambientLight intensity={inCyber ? 0.65 : inWhiteVoid ? 1.05 : 0.88} />
      <directionalLight position={[8, 16, 10]} intensity={inCyber ? 1.0 : 1.35} castShadow />

      <CinemaCameraRig
        shots={cameraShots}
        impactFrames={[T.benHaricZoomFrame, ...T.hussWarps.map((w) => w.frame)]}
        near={0.03}
        far={2500}
      />

      {/* Colossal 3D Utopia Environments */}
      {inWhiteVoid ? (
        <WhiteVoidLoadingSet3D />
      ) : inMonday ? (
        <MondayExamUtopiaSet3D />
      ) : inCyber ? (
        <CyberArcadeUtopiaSet3D />
      ) : inCloud ? (
        <GoldenCloudUtopiaSet3D />
      ) : inChoco ? (
        <ChocolateUtopiaSet3D />
      ) : inLounge ? (
        <IndoorLoungeCorner />
      ) : (
        <>
          <BustlingMetroTown />
          {frame < S.s2CikolataUtopya.start && (
            <DenseCrowdLayer count={8} safeCenterCorridorHalfWidth={3.8} seed={71} />
          )}
        </>
      )}

      {/* Time-Warp Portal Burst + 3D Shockwave Rings on HUSS! */}
      {showPortal && (
        <PortalVortex3D position={[0, 2.4, -1.8]} radius={3.2} colorInner="#facc15" colorOuter="#ec4899" />
      )}
      {T.hussWarps
        .filter((w) => w.portal || w.id === 'huss_intro')
        .map((w) => (
          <ShockwaveRing3D
            key={`sw-${w.id}`}
            startFrame={w.frame}
            color={w.id === 'huss_mega' ? '#06b6d4' : '#facc15'}
          />
        ))}

      {/* SCENE 1: Modern 2026 Street + 9-frame Utopia Flash Hook + "Ben hariç." Face Crash-Zoom */}
      <Sequence layout="none" from={S.s1Modern2026.start} durationInFrames={S.s1Modern2026.end - S.s1Modern2026.start}>
        {(() => {
          const local = frame - S.s1Modern2026.start;
          const walkZ = interpolate(local, [0, 172], [-1.3, 0.9], {extrapolateRight: 'clamp'});
          const zoomBlend = interpolate(frame, [T.benHaricZoomFrame, T.benHaricZoomFrame + 8], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <group>
              <ContactShadowDisc3D position={[0, 0, walkZ]} radius={1.15} />
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                pose={frame >= T.benHaricZoomFrame ? 'smugFold' : 'walk'}
                blendFromPose={frame >= T.benHaricZoomFrame ? 'walk' : null}
                blendAlpha={zoomBlend}
                smoothPhysics
                speechGestures
                position={[0, 0, walkZ]}
                mood={frame >= T.benHaricZoomFrame ? 'sigmaMewing' : 'chill'}
                mouthOpen={protagMouth}
              />
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 2: Komşu Berk Holding Bone-Welded Coffee -> Giant Chocolate Waterfall Utopia! */}
      <Sequence layout="none" from={S.s2CikolataUtopya.start} durationInFrames={S.s2CikolataUtopya.end - S.s2CikolataUtopya.start}>
        {(() => {
          const warped = frame >= T.sfxCues.chocoWarp;
          const blend = interpolate(frame, [T.sfxCues.chocoWarp, T.sfxCues.chocoWarp + 8], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <group>
              <ContactShadowDisc3D position={[0, 0, 0.6]} radius={1.15} />
              <ModernRobloxCharacter
                outfitPreset="varsityJacket"
                headwear="cap"
                primaryColor="#3b82f6"
                secondaryColor="#1e293b"
                position={[0, 0, 0.6]}
                pose={warped ? 'cheerBounce' : 'sipCoffee'}
                blendFromPose={warped ? 'sipCoffee' : null}
                blendAlpha={blend}
                smoothPhysics
                mood={warped ? 'happy' : 'chill'}
                socketAttachments={[{socket: 'rightHand', item: 'steamingCoffeeMug', scale: 1.08}]}
              />
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 3: Hülya Teyze Holding Bone-Welded Tea -> Golden Cloud "HER ŞEY: 0 TL" Utopia! */}
      <Sequence layout="none" from={S.s3AltinBulut.start} durationInFrames={S.s3AltinBulut.end - S.s3AltinBulut.start}>
        {(() => {
          const warped = frame >= T.sfxCues.cloudWarp;
          const blend = interpolate(frame, [T.sfxCues.cloudWarp, T.sfxCues.cloudWarp + 8], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <group>
              <ContactShadowDisc3D position={[-1.75, 0, 0.65]} radius={1.15} />
              <ModernRobloxCharacter
                outfitPreset="cozyCardigan"
                headwear="grandmaBun"
                primaryColor="#ec4899"
                secondaryColor="#831843"
                position={[-1.75, 0, 0.65]}
                rotation={[0, 0.42, 0]}
                pose={warped ? 'wave' : 'sipCoffee'}
                blendFromPose={warped ? 'sipCoffee' : null}
                blendAlpha={blend}
                mood={warped ? 'happy' : 'chill'}
                smoothPhysics
                headLookAtYaw={warped ? 0.35 : 0}
                socketAttachments={[{socket: 'rightHand', item: 'turkishTeaGlass', scale: 1.08}]}
              />
              {warped && (
                <>
                  <ContactShadowDisc3D position={[1.75, 0, 0.55]} radius={1.15} />
                  <ModernRobloxCharacter
                    outfitPreset="executiveSuit"
                    headwear="goldenCrown"
                    primaryColor="#facc15"
                    secondaryColor="#ffffff"
                    accentColor="#38bdf8"
                    position={[1.75, 0, 0.55]}
                    rotation={[0, -0.45, 0]}
                    pose="talk"
                    mood="happy"
                    smoothPhysics
                    speechGestures
                    headLookAtYaw={-0.38}
                  />
                </>
              )}
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 4: Emir Triple HUSS -> Colossal Neon Cyber Arcade Planet! */}
      <Sequence layout="none" from={S.s4NeonOyun.start} durationInFrames={S.s4NeonOyun.end - S.s4NeonOyun.start}>
        {(() => {
          const warped = frame >= T.sfxCues.cyberWarp;
          const blend = interpolate(frame, [T.sfxCues.cyberWarp, T.sfxCues.cyberWarp + 8], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <group>
              <ContactShadowDisc3D position={[0, 0, 0.6]} radius={1.15} />
              <ModernRobloxCharacter
                outfitPreset="executiveSuit"
                headwear="headphonesQuiff"
                primaryColor="#a855f7"
                secondaryColor="#0f172a"
                accentColor="#38bdf8"
                position={[0, 0, 0.6]}
                pose={warped ? 'cheerBounce' : 'talk'}
                blendFromPose={warped ? 'talk' : null}
                blendAlpha={blend}
                smoothPhysics
                mood={warped ? 'happy' : 'laugh'}
              />
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 5: Safe 2026 Tea & Silence (Grounded Table Stand + Flush Tea + Winged Golden Donut Easter Egg!) */}
      <Sequence layout="none" from={S.s5Sessiz2026.start} durationInFrames={S.s5Sessiz2026.end - S.s5Sessiz2026.start}>
        <group>
          {/* Viral Easter Egg: Winged Golden Frosted Donut Gliding Past the Brick-Wall Window! */}
          <WindowFlyingDonut3D />
          <ContactShadowDisc3D position={[0, 0, 0.3]} radius={1.95} opacity={0.3} />
          <mesh position={[0, 0.58, 0.3]} castShadow>
            <boxGeometry args={[3.15, 1.16, 1.05]} />
            <meshStandardMaterial color="#92400e" roughness={0.65} />
          </mesh>
          <mesh position={[0, 1.18, 0.3]}>
            <boxGeometry args={[3.3, 0.08, 1.16]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          <ContactShadowDisc3D position={[0, 0, -0.68]} radius={1.15} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, 0, -0.68]}
            pose="smugFold"
            mood="sigmaMewing"
            smoothPhysics
            speechGestures
            mouthOpen={protagMouth}
          />
          <TurkishTeaProp3D position={[-0.92, 1.27, 0.38]} scale={1.25} withSteam />
          <TurkishSignBoard3D
            text="2026 ÇAYI"
            bgColor="#fef3c7"
            textColor="#991b1b"
            borderColor="#991b1b"
            width={1.72}
            height={0.52}
            fontSize={52}
            position={[0, 0.62, 0.88]}
          />
          {/* Solid Metal Desk Stand Grounding "YIL: 2026" Digital Clock to Table Top */}
          <mesh position={[0.92, 1.24, 0.35]}>
            <boxGeometry args={[1.15, 0.06, 0.32]} />
            <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0.62, 1.33, 0.35]}>
            <boxGeometry args={[0.1, 0.16, 0.1]} />
            <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[1.22, 1.33, 0.35]}>
            <boxGeometry args={[0.1, 0.16, 0.1]} />
            <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
          </mesh>
          <TurkishSignBoard3D
            text="YIL: 2026"
            bgColor="#020617"
            textColor="#4ade80"
            borderColor="#22c55e"
            width={1.6}
            height={0.54}
            fontSize={54}
            position={[0.92, 1.62, 0.35]}
          />
        </group>
      </Sequence>

      {/* SCENE 6: New 2026 Rival Arda Mocks Him (Spacious Separation + Direct Eye Contact) */}
      <Sequence layout="none" from={S.s6ArdaAlay.start} durationInFrames={S.s6ArdaAlay.end - S.s6ArdaAlay.start}>
        <group>
          <TurkishSignBoard3D
            text="2026 00 - 00 ÜTOPYA"
            bgColor="#0f172a"
            textColor="#facc15"
            borderColor="#facc15"
            width={3.3}
            height={0.65}
            fontSize={46}
            position={[0, 4.55, -0.8]}
          />
          <ContactShadowDisc3D position={[-1.5, 0, 0.45]} radius={1.15} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[-1.5, 0, 0.45]}
            rotation={[0, 0.22, 0]}
            pose="smugFold"
            mood="chill"
            smoothPhysics
            headLookAtYaw={0.28}
            mouthOpen={protagMouth}
          />
          <ContactShadowDisc3D position={[1.5, 0, 0.25]} radius={1.15} />
          <ModernRobloxCharacter
            {...ARDA_PROPS}
            position={[1.5, 0, 0.25]}
            rotation={[0, -0.45, 0]}
            pose="laughPoint"
            mood="laugh"
            smoothPhysics
            speechGestures
            headLookAtYaw={-0.32}
            mouthOpen={ardaMouth}
          />
        </group>
      </Sequence>

      {/* SCENE 7: Arda Mega HUSS -> Stuck Upright in Blinding White %99 Loading Room (ZERO Sign Clipping!) */}
      <Sequence layout="none" from={S.s7BeklemeOdasi.start} durationInFrames={S.s7BeklemeOdasi.end - S.s7BeklemeOdasi.start}>
        {(() => {
          const spLocal = Math.max(0, frame - T.sfxCues.whiteVoidWarp);
          const inVoid = frame >= T.sfxCues.whiteVoidWarp;
          const hoverY = inVoid ? 0.14 + Math.sin(spLocal * 0.1) * 0.14 : 0;
          const errShown = frame >= T.sfxCues.loadingError;
          return (
            <group>
              {/* All 3 Signs Positioned Cleanly ABOVE & BEHIND Arda's Red Cap (z = -1.65) — 100% Readable! */}
              <TurkishSignBoard3D
                text={inVoid ? '2026 99 - 00 ÜTOPYA' : '2026 00 - 00 ÜTOPYA'}
                bgColor="#0f172a"
                textColor={inVoid ? '#4ade80' : '#facc15'}
                borderColor={inVoid ? '#4ade80' : '#facc15'}
                width={3.5}
                height={0.62}
                fontSize={46}
                position={[0, 8.05, -1.65]}
              />
              {inVoid && (
                <TurkishSignBoard3D
                  text="ÜTOPYA YÜKLENİYOR: %99"
                  bgColor="#020617"
                  textColor="#38bdf8"
                  borderColor="#06b6d4"
                  width={3.9}
                  height={0.68}
                  fontSize={42}
                  position={[0, 7.18, -1.65]}
                />
              )}
              {errShown && (
                <TurkishSignBoard3D
                  text="BEKLEME: 999 YIL"
                  bgColor="#dc2626"
                  textColor="#ffffff"
                  borderColor="#7f1d1d"
                  width={3.3}
                  height={0.7}
                  fontSize={48}
                  position={[0, 6.28, -1.65]}
                />
              )}
              <ContactShadowDisc3D position={[0, 0, 1.25]} radius={1.2} opacity={inVoid ? 0.18 : 0.32} />
              <ModernRobloxCharacter
                {...ARDA_PROPS}
                position={[0, hoverY, 1.25]}
                pose={errShown ? 'facepalm' : inVoid ? 'wave' : 'talk'}
                mood="shocked"
                smoothPhysics
                headLookAtYaw={inVoid ? Math.sin(spLocal * 0.09) * 0.42 : 0}
              />
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 8: King of 2026 (Sunbeam depthWrite=false behind + Mini Arda Trapped in Loading Ring!) */}
      <Sequence layout="none" from={S.s8Kral2026.start} durationInFrames={S.s8Kral2026.end - S.s8Kral2026.start}>
        <group>
          <ContactShadowDisc3D position={[0, 0, 0.45]} radius={1.25} />
          <mesh position={[0, 2.7, -0.45]}>
            <cylinderGeometry args={[1.15, 1.65, 5.8, 20]} />
            <meshBasicMaterial color="#fef08a" transparent opacity={0.26} depthWrite={false} />
          </mesh>
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            headwear="goldenCrown"
            position={[0, 0, 0.45]}
            pose="smugFold"
            mood="sigmaMewing"
            smoothPhysics
            mouthOpen={protagMouth}
          />
          {/* Mini Arda Trapped Inside a Spinning Cyan Loading-Ring Bubble */}
          <group position={[1.15, 0.9, 0.9]}>
            <mesh rotation={[0, 0, -frame * 0.12]}>
              <torusGeometry args={[0.82, 0.07, 10, 28, Math.PI * 1.4]} />
              <meshBasicMaterial color="#06b6d4" />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.76, 16, 16]} />
              <meshStandardMaterial color="#e0f2fe" transparent opacity={0.28} depthWrite={false} />
            </mesh>
            <ModernRobloxCharacter
              {...ARDA_PROPS}
              position={[0, -0.5, 0]}
              scale={0.26}
              pose="wave"
              mood="sad"
            />
          </group>
        </group>
      </Sequence>

      {/* SCENE 9: Single Step Directly Onto Red Spiky Brick -> Instant Stop & Foot-Clutch Hop! */}
      <Sequence layout="none" from={S.s9SivriBlok.start} durationInFrames={S.s9SivriBlok.end - S.s9SivriBlok.start}>
        {(() => {
          const stepped = frame >= T.sfxCues.tap;
          const stubbed = frame >= T.sfxCues.recordScratch;
          const stepZ = interpolate(frame, [T.sfxCues.tap, T.sfxCues.recordScratch], [-0.35, 0.52], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const hopY = stubbed ? Math.abs(Math.sin((frame - T.sfxCues.recordScratch) * 0.3)) * 0.34 : 0;
          return (
            <group>
              <ContactShadowDisc3D position={[-0.25, 0, stepZ]} radius={1.15} opacity={stubbed ? 0.22 : 0.32} />
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                position={[-0.25, hopY, stepZ]}
                pose={stubbed ? 'footStubHop' : stepped ? 'walk' : 'idle'}
                mood={stubbed ? 'shocked' : 'deadpan'}
                smoothPhysics
                headLookAtPitch={stepped && !stubbed ? 0.35 : 0}
                mouthOpen={protagMouth}
              />
              {/* Grounded Wooden Tea Side Table + Steaming Kettle + Flush Steaming Tea Glass (Hands Free!) */}
              <WoodenSideTable3D position={[1.62, 0, 0.2]} withTea />
              {/* Crisp Deep-Red Lego Brick Grounded Directly Where His Step Lands! */}
              <SpikyToyBrick3D position={[-0.25, 0.04, 0.85]} />
              <BrickStubImpactStar3D position={[-0.25, 0.55, 0.92]} startFrame={T.sfxCues.recordScratch} />
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 10: Hopping While Clutching Hurt Foot -> Mini HUSS -> Endless Monday 07:00 Math Exam Utopia! */}
      <Sequence layout="none" from={S.s10SonsuzPazartesi.start} durationInFrames={S.s10SonsuzPazartesi.end - S.s10SonsuzPazartesi.start}>
        {frame < T.sfxCues.examWarp ? (
          (() => {
            const hopY = Math.abs(Math.sin((frame - T.sfxCues.recordScratch) * 0.3)) * 0.36;
            return (
              <group>
                <ContactShadowDisc3D position={[-0.25, 0, 0.52]} radius={1.15} opacity={0.22} />
                <ModernRobloxCharacter
                  {...CHANNEL_MASCOT_PROPS}
                  position={[-0.25, hopY, 0.52]}
                  pose="footStubHop"
                  mood="shocked"
                  smoothPhysics
                  mouthOpen={protagMouth}
                />
                <WoodenSideTable3D position={[1.62, 0, 0.2]} withTea />
                <SpikyToyBrick3D position={[-0.25, 0.04, 0.85]} />
                <BrickStubImpactStar3D position={[-0.25, 0.55, 0.92]} startFrame={T.sfxCues.recordScratch} />
              </group>
            );
          })()
        ) : (
          <group>
            {/* Grounded Wooden School Desk + Flush Exam Stack + Pencil Cup */}
            <ContactShadowDisc3D position={[-1.15, 0, 0.95]} radius={1.38} opacity={0.32} />
            <mesh position={[-1.15, 0.55, 0.95]} castShadow>
              <boxGeometry args={[2.05, 1.1, 0.9]} />
              <meshStandardMaterial color="#b45309" roughness={0.75} />
            </mesh>
            <TurkishSignBoard3D
              text="10.000 SORU"
              bgColor="#fef2f2"
              textColor="#dc2626"
              borderColor="#dc2626"
              width={1.72}
              height={0.48}
              fontSize={48}
              position={[-1.15, 0.65, 1.44]}
            />
            {/* Flush Exam Paper Stack Resting Solidly on Desk Top (y=1.10) */}
            <mesh position={[-1.45, 1.24, 0.95]} castShadow>
              <boxGeometry args={[0.78, 0.28, 0.62]} />
              <meshStandardMaterial color="#fefce8" roughness={0.85} />
            </mesh>
            {/* Flush Pencil Cup + Yellow Pencil Resting Solidly on Desk Top */}
            <mesh position={[-0.62, 1.24, 0.95]} castShadow>
              <cylinderGeometry args={[0.13, 0.11, 0.28, 12]} />
              <meshStandardMaterial color="#1d4ed8" roughness={0.4} />
            </mesh>
            <mesh position={[-0.6, 1.44, 0.95]} rotation={[0, 0, -0.18]}>
              <cylinderGeometry args={[0.03, 0.03, 0.34, 8]} />
              <meshStandardMaterial color="#facc15" />
            </mesh>
            {/* Stunned Sweating Mascot Behind School Desk */}
            <ContactShadowDisc3D position={[-1.65, 0, 0.22]} radius={1.15} />
            <group position={[-1.65, 0, 0.22]} rotation={[0, 0.42, 0]}>
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                pose="talk"
                mood="shocked"
                smoothPhysics
                headLookAtYaw={0.34}
                mouthOpen={protagMouth}
              />
              <SweatDrop3D position={[-0.64, 4.35, 0.65]} />
            </group>
            {/* Cheerful Blocky Exam Robot Handing Him Another Giant Exam Stack! */}
            <ExamRobot3D position={[1.68, 0, 0.25]} rotation={[0, -0.58, 0]} />
            {/* Mini Arda Laughing Hysterically in Upper-Right Golden Bubble (cleanly above Robot head!) */}
            <group position={[2.05, 5.55, 0.4]}>
              <mesh>
                <sphereGeometry args={[0.74, 16, 16]} />
                <meshStandardMaterial color="#fde047" transparent opacity={0.28} depthWrite={false} />
              </mesh>
              <ModernRobloxCharacter
                {...ARDA_PROPS}
                position={[0, -0.45, 0]}
                scale={0.25}
                pose="laughPoint"
                mood="laugh"
              />
            </group>
          </group>
        )}
      </Sequence>

      {/* SCENE 11: Clean Tight Deadpan Face Close-up + Right Eye Wink (07:00 Clock Behind!) */}
      <Sequence layout="none" from={S.s11WinkFinal.start} durationInFrames={S.s11WinkFinal.end - S.s11WinkFinal.start}>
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
            </group>
          );
        })()}
      </Sequence>
    </>
  );
};

export const BuKasabadaHussUtopya: React.FC = () => {
  const frame = useCurrentFrame();
  const speaking = isSpeechActive(frame);

  const bgmVol = speaking ? 0.11 : 0.25;
  const megaFrame = T.hussWarps.find((w) => w.id === 'huss_mega')!.frame;
  const whiteFlash = frame >= megaFrame && frame < megaFrame + 2 ? 0.92 : 0;

  const fadeOutOpacity = interpolate(frame, [T.fadeOutStartFrame, HUSS_UTOPYA_DURATION - 3], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Animated Utopia Realm HUD — STRICT CONTINUITY: reads 2026 BEFORE each character's own HUSS!
  let eraText = 'YIL: 2026 · GERÇEK DÜNYA';
  let eraColor = '#38bdf8';
  let isWarping = false;

  const warpWindow = 16;
  if (frame >= 50 && frame < 53) {
    eraText = '⚡ ÇİKOLATA ÜTOPYASI';
    eraColor = '#f472b6';
    isWarping = true;
  } else if (frame >= 53 && frame < 56) {
    eraText = '⚡ ALTIN BULUT ŞEHRİ';
    eraColor = '#facc15';
    isWarping = true;
  } else if (frame >= 56 && frame < 59) {
    eraText = '⚡ NEON OYUN GEZEGENİ';
    eraColor = '#c084fc';
    isWarping = true;
  } else if (frame >= T.sfxCues.examWarp && frame < T.sfxCues.examWarp + warpWindow) {
    eraText = '⚡ IŞINLANIYOR...';
    eraColor = '#ef4444';
    isWarping = true;
  } else if (frame >= T.sfxCues.examWarp) {
    eraText = 'SONSUZ PAZARTESİ · 07:00';
    eraColor = '#f87171';
  } else if (frame >= T.sfxCues.whiteVoidWarp && frame < T.sfxCues.whiteVoidWarp + warpWindow) {
    eraText = '⚡ IŞINLANIYOR...';
    eraColor = '#06b6d4';
    isWarping = true;
  } else if (frame >= T.sfxCues.whiteVoidWarp && frame < S.s7BeklemeOdasi.end) {
    eraText = '%99 BEKLEME ODASI';
    eraColor = '#38bdf8';
  } else if (frame >= T.sfxCues.cyberWarp && frame < T.sfxCues.cyberWarp + warpWindow) {
    eraText = '⚡ IŞINLANIYOR...';
    eraColor = '#ec4899';
    isWarping = true;
  } else if (frame >= T.sfxCues.cyberWarp && frame < S.s4NeonOyun.end) {
    eraText = 'NEON OYUN GEZEGENİ';
    eraColor = '#38bdf8';
  } else if (frame >= T.sfxCues.cloudWarp && frame < T.sfxCues.cloudWarp + warpWindow) {
    eraText = '⚡ IŞINLANIYOR...';
    eraColor = '#facc15';
    isWarping = true;
  } else if (frame >= T.sfxCues.cloudWarp && frame < S.s3AltinBulut.end) {
    eraText = 'ALTIN BULUT ŞEHRİ · 0 TL';
    eraColor = '#fde047';
  } else if (frame >= T.sfxCues.chocoWarp && frame < T.sfxCues.chocoWarp + warpWindow) {
    eraText = '⚡ IŞINLANIYOR...';
    eraColor = '#f472b6';
    isWarping = true;
  } else if (frame >= T.sfxCues.chocoWarp && frame < S.s2CikolataUtopya.end) {
    eraText = 'ÇİKOLATA ŞELALESİ ÜTOPYASI';
    eraColor = '#f472b6';
  } else if (frame >= S.s5Sessiz2026.start) {
    eraText = 'YIL: 2026 · GERÇEK DÜNYA';
    eraColor = '#4ade80';
  }

  const showKingBanner = frame >= S.s8Kral2026.start && frame < S.s8Kral2026.end;
  const showBrickCard = frame >= S.s9SivriBlok.start && frame < T.sfxCues.recordScratch;
  const brickTapped = frame >= T.sfxCues.tap;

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
        <HussUtopyaWorld3D />
      </ThreeCanvas>

      {/* 2. Audio Layer: Nonstop Zero-Gap Viral Turkish VO (with glitch-free inline HUSS!) */}
      {HUSS_UTOPYA_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* 3. Audio Layer: Standalone Final HUSS! SFX only where NOT already inline in VO */}
      {T.hussWarps
        .filter((w) => w.playAudio)
        .map((w) => (
          <Sequence key={w.id} from={w.frame} durationInFrames={w.duration}>
            <Audio src={staticFile(SFX_FILES.huss.src)} volume={0.94} />
          </Sequence>
        ))}

      {/* 4. Audio Layer: Dreamcore BGM (cuts 20f before Mega HUSS!) + Dramatic Riser + Choir + Scratch -> Silence */}
      <Sequence from={0} durationInFrames={megaFrame - 20}>
        <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVol} />
      </Sequence>
      <Sequence from={megaFrame - 30} durationInFrames={32}>
        <Audio src={staticFile(SFX_FILES.v11DramaticRiser.src)} volume={0.78} />
      </Sequence>
      <Sequence from={S.s8Kral2026.start} durationInFrames={S.s8Kral2026.end - S.s8Kral2026.start}>
        <Audio src={staticFile('audio/pazarlik/bgm_choir.wav')} volume={0.2} />
      </Sequence>
      <Sequence from={S.s9SivriBlok.start} durationInFrames={T.sfxCues.recordScratch - S.s9SivriBlok.start}>
        <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVol} />
      </Sequence>

      {/* 5. Audio Layer: Engine V11 Meme SFX */}
      <Sequence from={50} durationInFrames={22}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.68} />
      </Sequence>
      <Sequence from={T.benHaricZoomFrame} durationInFrames={25}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.74} />
      </Sequence>
      <Sequence from={T.sfxCues.coffeeSlurp} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.slurp.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.sfxCues.chocoWarp} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.76} />
      </Sequence>
      <Sequence from={T.sfxCues.cloudWarp} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.sfxCues.cyberWarp} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.sfxCues.cyberWarp + 10} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.7} />
      </Sequence>
      <Sequence from={T.sfxCues.teaRizz} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.76} />
      </Sequence>
      <Sequence from={megaFrame} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.95} />
      </Sequence>
      <Sequence from={megaFrame + 8} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11MetalPipe.src)} volume={0.55} />
      </Sequence>
      <Sequence from={T.sfxCues.loadingError} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.v11WindowsError.src)} volume={0.84} />
      </Sequence>
      <Sequence from={S.s8Kral2026.start} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.sfxCues.tap} durationInFrames={20}>
        <Audio src={staticFile(SFX_FILES.tap.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.sfxCues.recordScratch} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.92} />
      </Sequence>
      <Sequence from={T.sfxCues.recordScratch} durationInFrames={24}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.86} />
      </Sequence>
      <Sequence from={T.sfxCues.examBell} durationInFrames={38}>
        <Audio src={staticFile(SFX_FILES.v11EmergencyKlaxon.src)} volume={0.58} />
      </Sequence>
      <Sequence from={T.sfxCues.boowomp} durationInFrames={50}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.8} />
      </Sequence>
      <Sequence from={T.sfxCues.winkDing} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.88} />
      </Sequence>

      {/* 6. Engine V11 2D Impact & Utopia-Warp Overlays */}
      <AnimeImpactFrames impactFrame={50} durationFrames={3} accentColor="#facc15" />
      <AnimeImpactFrames impactFrame={T.sfxCues.chocoWarp} durationFrames={3} accentColor="#f472b6" />
      <AnimeImpactFrames impactFrame={T.sfxCues.cloudWarp} durationFrames={3} accentColor="#fde047" />
      <AnimeImpactFrames impactFrame={T.sfxCues.cyberWarp} durationFrames={4} accentColor="#38bdf8" />
      <AnimeImpactFrames impactFrame={megaFrame} durationFrames={4} accentColor="#06b6d4" />
      <AnimeImpactFrames impactFrame={T.sfxCues.examWarp} durationFrames={3} accentColor="#ef4444" />
      <SigmaEditFlash
        beatFrames={[T.benHaricZoomFrame, S.s5Sessiz2026.start + 6, S.s8Kral2026.start + 4]}
        tintColor="#fef08a"
      />
      {frame >= megaFrame && frame < megaFrame + 32 && (
        <MangaSpeedLines mode="radial" color="#06b6d4" opacity={0.55} />
      )}
      <ChromaticImpactOverlay
        impactFrames={[50, T.benHaricZoomFrame, T.sfxCues.chocoWarp, T.sfxCues.cloudWarp, T.sfxCues.cyberWarp, megaFrame]}
        durationFrames={10}
      />

      {/* Top Utopia Realm HUD */}
      {!showKingBanner && frame < S.s11WinkFinal.start && (
        <UtopiaEraHUD eraText={eraText} accentColor={eraColor} isWarping={isWarping} />
      )}

      {/* King Banner */}
      {showKingBanner && (
        <div
          style={{
            position: 'absolute',
            top: '8%',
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
            BEN 1 – 0 ARDA
          </div>
        </div>
      )}

      {/* Scene 9 Spiky Brick Trap Card (top: 50%, cleanly below face & hand-held tea, above bottom: 27% captions!) */}
      {showBrickCard && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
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
              border: '4px solid #ef4444',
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
                fontSize: 36,
                fontWeight: 900,
                color: '#ffffff',
              }}
            >
              YERDE SİVRİ BLOK VAR
            </div>
            <div
              style={{
                background: brickTapped ? '#16a34a' : '#22c55e',
                border: '3px solid #ffffff',
                borderRadius: 16,
                padding: '10px 30px',
                fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
                fontSize: 36,
                fontWeight: 900,
                color: '#ffffff',
                transform: brickTapped ? 'scale(0.92)' : 'scale(1)',
                boxShadow: '0 0 24px rgba(34, 197, 94, 0.85)',
              }}
            >
              TEK ADIM AT
            </div>
          </div>
        </div>
      )}

      {/* HUSS! Utopia-Warp Popups */}
      {T.hussWarps.map((w) => (
        <HussPopupOverlay
          key={w.id}
          text={w.label}
          startFrame={w.frame}
          durationFrames={w.duration}
          isBlocked={'isBlocked' in w && Boolean(w.isBlocked)}
        />
      ))}

      {/* 2-Frame White Flash on Mega HUSS */}
      {whiteFlash > 0 && (
        <AbsoluteFill style={{backgroundColor: `rgba(255,255,255,${whiteFlash})`, zIndex: 85}} />
      )}

      {/* Official Engine V11 Boxless 1-2 Word ViralCaptions (bottom="27%", Turkish UTF-8 uppercase) */}
      <ViralCaptions
        lines={HUSS_UTOPYA_LINES.map((l) => ({
          id: l.id,
          startFrame: l.startFrame,
          endFrame: l.endFrame,
          text: l.text,
          speaker: l.speaker === 'arda' ? 'cashier' : 'narrator',
        }))}
        maxWordsPerChunk={2}
        bottom="27%"
      />

      {/* Smooth Fade to Pure Black */}
      {fadeOutOpacity > 0 && (
        <AbsoluteFill style={{backgroundColor: '#000000', opacity: fadeOutOpacity, zIndex: 99}} />
      )}
    </AbsoluteFill>
  );
};
