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
  ISS_GECMIS_DURATION,
  ISS_GECMIS_LINES,
  ISS_GECMIS_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/iss_gecmis/vo_rms.json';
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
import {
  ExplosionBurst3D,
  PortalVortex3D,
  WeatherSystem3D,
} from '../vfx/WorldVFX3D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const BU_KASABADA_ISS_GECMIS_DURATION = ISS_GECMIS_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = ISS_GECMIS_TIMELINE;
const S = ISS_GECMIS_TIMELINE.scenes;

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function getMouthOpen(frame: number, speakerFilter?: 'narrator' | 'kerem'): number {
  for (const line of ISS_GECMIS_LINES) {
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
  for (const line of ISS_GECMIS_LINES) {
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
  fontSize = 58,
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

/** Canvas-textured Ottoman Cobblestone Floor */
function createCobblestoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#5c4632';
  ctx.fillRect(0, 0, 512, 512);
  const rows = 8;
  const cols = 6;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = (r * 7 + c * 13) % 3;
      ctx.fillStyle = shade === 0 ? '#a68966' : shade === 1 ? '#8c6d4e' : '#b89b78';
      ctx.fillRect(c * cw + offset + 4, r * rh + 4, cw - 8, rh - 8);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Canvas-textured Traditional Red & Gold Turkish Kilim Carpet */
function createKilimTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(0, 0, 256, 512);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 228, 484);
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 8;
  ctx.strokeRect(32, 32, 192, 448);
  // Geometric diamond medallions
  for (const cy of [128, 256, 384]) {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(128, cy - 48);
    ctx.lineTo(188, cy);
    ctx.lineTo(128, cy + 48);
    ctx.lineTo(68, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(128, cy - 24);
    ctx.lineTo(156, cy);
    ctx.lineTo(128, cy + 24);
    ctx.lineTo(100, cy);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Canvas-textured Stepped Sandstone Courses for Colossal Pyramids */
function createPyramidStoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 24) {
    ctx.fillStyle = (y / 24) % 2 === 0 ? '#e5921d' : '#c2690a';
    ctx.fillRect(0, y, 512, 20);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, y + 20, 512, 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Soft Grounded Contact Shadow Disc (depthWrite=false, y=0.02 so characters & props sit with real weight!) */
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

/** 1. Rich, Unmistakable 3D Ottoman Grand Bazaar / Kapalıçarşı (1550) */
const OttomanBazaarSet3D: React.FC = () => {
  const cobbleTex = useMemo(() => createCobblestoneTexture(), []);
  const kilimTex = useMemo(() => createKilimTexture(), []);

  return (
    <group>
      {/* Textured Ottoman Cobblestone Courtyard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial map={cobbleTex} roughness={0.88} />
      </mesh>

      {/* 3-Arch Stone Bedesten / Kapalıçarşı Backdrop */}
      <group position={[0, 0, -5.6]}>
        {[-4.2, -1.6, 1.6, 4.2].map((px) => (
          <mesh key={px} position={[px, 3.0, 0]} castShadow>
            <boxGeometry args={[0.95, 6.0, 1.3]} />
            <meshStandardMaterial color="#d6c29f" roughness={0.85} />
          </mesh>
        ))}
        {/* Dark terracotta archway trim & upper frieze */}
        <mesh position={[0, 5.75, 0]} castShadow>
          <boxGeometry args={[9.8, 1.45, 1.45]} />
          <meshStandardMaterial color="#9a3412" roughness={0.78} />
        </mesh>
        {/* 3 Seated Ottoman Lead Domes + Golden Spires (Alem) */}
        {[-2.9, 0, 2.9].map((dx, i) => (
          <group key={dx} position={[dx, 6.45, 0]}>
            <mesh>
              <sphereGeometry args={[i === 1 ? 1.85 : 1.3, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.35} />
            </mesh>
            <mesh position={[0, i === 1 ? 2.1 : 1.5, 0]}>
              <cylinderGeometry args={[0.06, 0.1, 0.75, 8]} />
              <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        ))}
        {/* Crimson-Gold Hanging Ottoman Banners */}
        {[-2.9, 2.9].map((bx) => (
          <mesh key={bx} position={[bx, 4.1, 0.72]}>
            <boxGeometry args={[0.75, 1.85, 0.06]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.65} />
          </mesh>
        ))}
        {/* High Unobstructed Grand Bazaar Sign */}
        <TurkishSignBoard3D
          text="OSMANLI PAZARI · 1550"
          bgColor="#7f1d1d"
          textColor="#fef08a"
          borderColor="#eab308"
          width={5.0}
          height={0.95}
          fontSize={52}
          position={[0, 6.0, 0.85]}
        />
      </group>

      {/* Hanging Traditional Turkish Kilim Carpets on Side Walls */}
      {[-3.9, 3.9].map((kx, i) => (
        <group key={kx} position={[kx, 3.1, -3.5]} rotation={[0, i === 0 ? 0.55 : -0.55, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.45, 2.8, 0.08]} />
            <meshStandardMaterial map={kilimTex} roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Visible In-Frame Wooden Spice Stalls with Crimson-Cream Striped Awnings (set behind merchants so ZERO clip!) */}
      {[-2.85, 2.85].map((sx, idx) => (
        <group key={sx} position={[sx, 0, -2.55]} rotation={[0, idx === 0 ? 0.3 : -0.3, 0]}>
          <mesh position={[0, 0.75, 0]} castShadow>
            <boxGeometry args={[2.3, 1.5, 1.15]} />
            <meshStandardMaterial color="#78350f" roughness={0.8} />
          </mesh>
          <mesh position={[-1.05, 2.1, -0.45]}>
            <boxGeometry args={[0.14, 2.8, 0.14]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          <mesh position={[1.05, 2.1, -0.45]}>
            <boxGeometry args={[0.14, 2.8, 0.14]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          {/* Striped Awning */}
          <mesh position={[0, 3.55, 0.1]} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[2.6, 0.16, 1.7]} />
            <meshStandardMaterial color={idx === 0 ? '#b91c1c' : '#0f766e'} roughness={0.7} />
          </mesh>
          <mesh position={[0, 3.64, 0.1]} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[0.9, 0.17, 1.72]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.7} />
          </mesh>
          {/* Vivid 3D Spice Pyramids + Copper Pot */}
          <mesh position={[-0.65, 1.72, 0.1]}>
            <coneGeometry args={[0.34, 0.48, 4]} />
            <meshStandardMaterial color="#dc2626" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.72, 0.1]}>
            <coneGeometry args={[0.34, 0.48, 4]} />
            <meshStandardMaterial color="#eab308" roughness={0.9} />
          </mesh>
          <mesh position={[0.65, 1.72, 0.1]}>
            <coneGeometry args={[0.34, 0.48, 4]} />
            <meshStandardMaterial color="#7e22ce" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Glowing Brass Hanging Turkish Lanterns */}
      {[-1.6, 0, 1.6].map((lx) => (
        <group key={lx} position={[lx, 4.95, -2.8]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.9, 6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh>
            <boxGeometry args={[0.36, 0.56, 0.36]} />
            <meshStandardMaterial color="#facc15" emissive="#f59e0b" emissiveIntensity={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** 2. Colossal Monumental Ancient Egypt Pyramids & Golden Sphinx (M.Ö. 2500) */
const AncientEgyptSet3D: React.FC = () => {
  const pyramidTex = useMemo(() => createPyramidStoneTexture(), []);
  return (
    <group>
      {/* Golden Desert Sand Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#eab308" roughness={0.92} />
      </mesh>
      {/* COLOSSAL Great Pyramid Left-Back (26 units tall — 7x taller than characters!) */}
      <mesh position={[-8.5, 13, -34]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[20, 26, 4]} />
        <meshStandardMaterial map={pyramidTex} roughness={0.85} />
      </mesh>
      {/* COLOSSAL Second Pyramid Right-Back (20 units tall!) */}
      <mesh position={[11.5, 10, -28]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[15, 20, 4]} />
        <meshStandardMaterial map={pyramidTex} color="#f59e0b" roughness={0.85} />
      </mesh>
      {/* Third Pyramid Far-Left */}
      <mesh position={[-20, 7, -26]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[11, 14, 4]} />
        <meshStandardMaterial map={pyramidTex} color="#d97706" roughness={0.88} />
      </mesh>
      {/* Mid-ground Blocky Golden Sphinx Silhouette */}
      <group position={[0.2, 0, -14.5]}>
        <mesh position={[0, 1.3, 0]}>
          <boxGeometry args={[3.4, 2.6, 5.2]} />
          <meshStandardMaterial color="#ca8a04" roughness={0.85} />
        </mesh>
        <mesh position={[-1.1, 0.55, 3.2]}>
          <boxGeometry args={[0.9, 1.1, 2.2]} />
          <meshStandardMaterial color="#ca8a04" roughness={0.85} />
        </mesh>
        <mesh position={[1.1, 0.55, 3.2]}>
          <boxGeometry args={[0.9, 1.1, 2.2]} />
          <meshStandardMaterial color="#ca8a04" roughness={0.85} />
        </mesh>
        <mesh position={[0, 3.2, 1.4]}>
          <boxGeometry args={[2.1, 1.9, 1.8]} />
          <meshStandardMaterial color="#eab308" roughness={0.8} />
        </mesh>
      </group>
      {/* Glowing Desert Sun in Vivid Blue Sky */}
      <mesh position={[0.8, 17, -42]}>
        <sphereGeometry args={[2.8, 18, 18]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      {/* Tall Date Palm Trees Framing Outer Left & Right */}
      {[-5.2, 5.2].map((px) => (
        <group key={px} position={[px, 0, -5.5]}>
          <mesh position={[0, 2.7, 0]}>
            <boxGeometry args={[0.48, 5.4, 0.48]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0, 5.6, 0]}>
            <boxGeometry args={[2.8, 0.7, 2.8]} />
            <meshStandardMaterial color="#15803d" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** 3. Blocky Giant Green T-Rex (Breathing, Tail Sway, Leg Weight-Transfer + Optional Red Fez & Happy Bob!) */
const BlockyTRex3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  withFez?: boolean;
  happyBob?: boolean;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, withFez = false, happyBob = false}) => {
  const frame = useCurrentFrame();
  const jawOpen = Math.abs(Math.sin(frame * 0.18)) * 0.24;
  const breathY = Math.sin(frame * 0.12) * 0.06;
  const tailSwayY = Math.sin(frame * 0.15) * 0.24;
  const stepL = Math.max(0, Math.sin(frame * 0.11)) * 0.12;
  const stepR = Math.max(0, -Math.sin(frame * 0.11)) * 0.12;
  const headBobY = happyBob ? Math.sin(frame * 0.22) * 0.16 : breathY * 0.9;
  const headTiltZ = happyBob ? Math.sin(frame * 0.14) * 0.09 : Math.sin(frame * 0.09) * 0.04;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <ContactShadowDisc3D position={[0, 0, 0]} radius={1.45} opacity={0.34} />
      <mesh position={[-0.45, 0.75 + stepL, 0]} rotation={[-stepL * 1.1, 0, 0]} castShadow>
        <boxGeometry args={[0.45, 1.5, 0.55]} />
        <meshStandardMaterial color="#15803d" roughness={0.6} />
      </mesh>
      <mesh position={[0.45, 0.75 + stepR, 0]} rotation={[-stepR * 1.1, 0, 0]} castShadow>
        <boxGeometry args={[0.45, 1.5, 0.55]} />
        <meshStandardMaterial color="#15803d" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.0 + breathY, 0.1]} rotation={[-0.18 + breathY * 0.25, 0, 0]} castShadow>
        <boxGeometry args={[1.35, 1.4, 1.75]} />
        <meshStandardMaterial color="#22c55e" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.8 + breathY, -1.25]} rotation={[0.12, tailSwayY, 0]} castShadow>
        <boxGeometry args={[0.7, 0.65, 1.4]} />
        <meshStandardMaterial color="#16a34a" roughness={0.6} />
      </mesh>
      <mesh position={[-0.75, 2.05 + breathY, 0.75]} rotation={[0.5 + breathY, 0, 0]}>
        <boxGeometry args={[0.18, 0.45, 0.18]} />
        <meshStandardMaterial color="#15803d" />
      </mesh>
      <mesh position={[0.75, 2.05 + breathY, 0.75]} rotation={[0.5 + breathY, 0, 0]}>
        <boxGeometry args={[0.18, 0.45, 0.18]} />
        <meshStandardMaterial color="#15803d" />
      </mesh>
      {/* Head + Snout */}
      <group position={[0, 3.15 + headBobY, 0.85]} rotation={[0, 0, headTiltZ]}>
        <mesh castShadow>
          <boxGeometry args={[1.15, 0.9, 1.35]} />
          <meshStandardMaterial color="#22c55e" roughness={0.5} />
        </mesh>
        {/* Optional Red Ottoman Fez with Black Tassel! */}
        {withFez && (
          <group position={[0, 0.72, -0.05]}>
            <mesh>
              <cylinderGeometry args={[0.38, 0.46, 0.58, 16]} />
              <meshStandardMaterial color="#b91c1c" roughness={0.5} />
            </mesh>
            <mesh position={[0.38, -0.02, 0]} rotation={[0, 0, -0.25]}>
              <cylinderGeometry args={[0.04, 0.06, 0.46, 8]} />
              <meshStandardMaterial color="#020617" />
            </mesh>
          </group>
        )}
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

/** 4. Custom 3D Prehistoric Dinosaur Jungle + Erupting Volcano (M.Ö. 65 Milyon) */
const PrehistoricDinoSet3D: React.FC<{eruptFrame: number}> = ({eruptFrame}) => {
  const frame = useCurrentFrame();
  const wingFlap = Math.sin(frame * 0.35) * 0.5;
  const pteroX = interpolate(frame, [S.s5DinozorCagi.start, S.s5DinozorCagi.end], [-3.8, 3.8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <group>
      {/* Prehistoric Jungle Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#14532d" roughness={0.92} />
      </mesh>
      {/* Erupting Blocky Volcano in Center-Back */}
      <group position={[0, 0, -10.5]}>
        <mesh position={[0, 4.2, 0]}>
          <coneGeometry args={[5.5, 8.4, 8]} />
          <meshStandardMaterial color="#44403c" roughness={0.9} />
        </mesh>
        {/* Glowing Lava Crater */}
        <mesh position={[0, 8.2, 0]}>
          <cylinderGeometry args={[1.15, 1.4, 0.5, 12]} />
          <meshBasicMaterial color="#f97316" />
        </mesh>
        <ExplosionBurst3D position={[0, 8.6, 0]} startFrame={eruptFrame} durationFrames={65} scale={1.35} />
      </group>
      <WeatherSystem3D mode="embers" count={36} bounds={[9, 7, 6]} origin={[0, 3.5, -4]} />
      {/* Tall Long-Necked Brachiosaurus Left-Back */}
      <group position={[-2.6, 0, -3.4]} rotation={[0, 0.55, 0]}>
        <mesh position={[0, 1.6, 0]}>
          <boxGeometry args={[1.6, 1.5, 2.4]} />
          <meshStandardMaterial color="#0d9488" />
        </mesh>
        <mesh position={[0, 3.9, 1.1]} rotation={[0.2, 0, 0]}>
          <boxGeometry args={[0.55, 3.6, 0.55]} />
          <meshStandardMaterial color="#14b8a6" />
        </mesh>
        <mesh position={[0, 5.7, 1.45]}>
          <boxGeometry args={[0.7, 0.55, 0.95]} />
          <meshStandardMaterial color="#14b8a6" />
        </mesh>
      </group>
      {/* Flying Pterodactyl Overhead */}
      <group position={[pteroX, 5.8, -2.5]}>
        <mesh>
          <boxGeometry args={[0.4, 0.3, 1.1]} />
          <meshStandardMaterial color="#a855f7" />
        </mesh>
        <mesh position={[-1.0, 0, 0]} rotation={[0, 0, wingFlap]}>
          <boxGeometry args={[1.8, 0.1, 0.7]} />
          <meshStandardMaterial color="#9333ea" />
        </mesh>
        <mesh position={[1.0, 0, 0]} rotation={[0, 0, -wingFlap]}>
          <boxGeometry args={[1.8, 0.1, 0.7]} />
          <meshStandardMaterial color="#9333ea" />
        </mesh>
      </group>
    </group>
  );
};

/** 5. Deep Space Big Bang Starfield & Floating Asteroids (M.Ö. 13.8 Milyar) */
const DeepSpaceBigBang3D: React.FC = () => {
  const frame = useCurrentFrame();
  const stars = useMemo(
    () =>
      Array.from({length: 65}, (_, i) => ({
        x: (hash01(i * 11 + 1) - 0.5) * 24,
        y: (hash01(i * 17 + 2) - 0.2) * 16,
        z: -6 - hash01(i * 23 + 3) * 14,
        size: 0.09 + hash01(i * 31 + 4) * 0.14,
        phase: hash01(i * 41 + 5) * 10,
      })),
    [],
  );
  const rocks = useMemo(
    () =>
      Array.from({length: 10}, (_, i) => ({
        x: (hash01(i * 19 + 7) - 0.5) * 8,
        y: 0.5 + hash01(i * 29 + 8) * 5.5,
        z: -2 - hash01(i * 37 + 9) * 5,
        size: 0.35 + hash01(i * 43 + 10) * 0.45,
      })),
    [],
  );

  return (
    <group>
      {stars.map((s, idx) => (
        <mesh key={idx} position={[s.x, s.y, s.z]} scale={0.7 + 0.3 * Math.sin(frame * 0.2 + s.phase)}>
          <boxGeometry args={[s.size, s.size, s.size]} />
          <meshBasicMaterial color={idx % 4 === 0 ? '#38bdf8' : '#fef9c3'} />
        </mesh>
      ))}
      {rocks.map((r, idx) => (
        <mesh
          key={`rock-${idx}`}
          position={[r.x, r.y + Math.sin(frame * 0.06 + idx) * 0.3, r.z]}
          rotation={[frame * 0.03 + idx, frame * 0.04, 0]}
        >
          <boxGeometry args={[r.size, r.size * 0.8, r.size * 0.9]} />
          <meshStandardMaterial color="#64748b" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
};

/** Animated Rising 3D Hot Steam Puffs (depthWrite=false so faces stay crisp) */
const SteamPuffs3D: React.FC<{position?: [number, number, number]; scale?: number}> = ({
  position = [0, 0.38, 0],
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  return (
    <group position={position} scale={scale}>
      {[0, 1, 2].map((i) => {
        const cycle = ((frame * 0.032 + i * 0.33) % 1);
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

/** Turkish Tulip Tea Glass + Saucer Prop (with optional rising 3D steam) */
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

/** Grounded 4-Legged Wooden Cafe Side Table with Kettle (Scene 10) */
const WoodenSideTable3D: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <ContactShadowDisc3D position={[0, 0, 0]} radius={0.85} opacity={0.28} />
    {/* Table Top */}
    <mesh position={[0, 1.18, 0]} castShadow>
      <boxGeometry args={[1.15, 0.1, 0.95]} />
      <meshStandardMaterial color="#78350f" roughness={0.6} />
    </mesh>
    {/* 4 Solid Wooden Legs Grounded to y=0 */}
    {[
      [-0.46, -0.36],
      [0.46, -0.36],
      [-0.46, 0.36],
      [0.46, 0.36],
    ].map(([lx, lz], idx) => (
      <mesh key={idx} position={[lx, 0.58, lz]} castShadow>
        <boxGeometry args={[0.12, 1.16, 0.12]} />
        <meshStandardMaterial color="#92400e" roughness={0.7} />
      </mesh>
    ))}
    {/* Classic Shiny Turkish Metal Teapot Resting Flush on Table */}
    <mesh position={[0, 1.45, 0]} castShadow>
      <cylinderGeometry args={[0.2, 0.28, 0.44, 14]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.22} />
    </mesh>
    <mesh position={[0, 1.72, 0]}>
      <sphereGeometry args={[0.09, 10, 10]} />
      <meshStandardMaterial color="#1e293b" roughness={0.4} />
    </mesh>
    <SteamPuffs3D position={[0.24, 1.68, 0]} scale={0.75} />
  </group>
);

/** Expanding 3D Neon Time-Warp Shockwave Ring on every ISSS! */
const ShockwaveRing3D: React.FC<{startFrame: number; color?: string}> = ({
  startFrame,
  color = '#38bdf8',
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

/** Easter Egg: Giant Green Blocky T-Rex Peeking Inside the 2026 Window (Scene 6!) */
const WindowPeekingTRex3D: React.FC = () => {
  const frame = useCurrentFrame();
  const peekX = -3.85 + Math.sin(frame * 0.08) * 0.35;
  const peekY = 4.65 + Math.sin(frame * 0.13) * 0.18;
  const jawOpen = Math.abs(Math.sin(frame * 0.16)) * 0.25;
  return (
    <group position={[peekX, peekY, -8.35]} rotation={[0, 0.48, -0.06]} scale={1.15}>
      <mesh castShadow>
        <boxGeometry args={[1.25, 0.98, 1.25]} />
        <meshStandardMaterial color="#22c55e" roughness={0.45} />
      </mesh>
      {/* Glowing Yellow Eyes Looking Inward at Mascot */}
      <mesh position={[0.42, 0.2, 0.64]}>
        <boxGeometry args={[0.24, 0.24, 0.06]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      <mesh position={[0.45, 0.2, 0.68]}>
        <boxGeometry args={[0.11, 0.12, 0.04]} />
        <meshBasicMaterial color="#020617" />
      </mesh>
      {/* Lower Jaw + White Teeth */}
      <group position={[0, -0.44 - jawOpen * 0.28, 0.05]} rotation={[jawOpen, 0, 0]}>
        <mesh>
          <boxGeometry args={[1.12, 0.3, 1.15]} />
          <meshStandardMaterial color="#15803d" />
        </mesh>
        <mesh position={[0.28, 0.18, 0.45]}>
          <boxGeometry args={[0.14, 0.18, 0.12]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[-0.18, 0.18, 0.45]}>
          <boxGeometry args={[0.14, 0.18, 0.12]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
};

/** Grounded Gleaming Stack of Gold Ottoman 1 AKÇE Coins Resting Flush on Wooden Stall (Scene 11) */
const GoldAkceStack3D: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    {/* Flat Stacked Gold Coins Resting Flush on Counter */}
    {[0, 0.075, 0.15].map((cy, idx) => (
      <mesh key={idx} position={[idx === 2 ? 0.03 : 0, cy + 0.04, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.07, 18]} />
        <meshStandardMaterial color="#facc15" metalness={0.78} roughness={0.2} emissive="#ca8a04" emissiveIntensity={0.25} />
      </mesh>
    ))}
    {/* Side Coin Resting Slightly Tilted Against Stack (Physical Contact!) */}
    <mesh position={[0.3, 0.16, 0.06]} rotation={[Math.PI / 2 - 0.38, 0.2, 0.3]} castShadow>
      <cylinderGeometry args={[0.24, 0.24, 0.07, 18]} />
      <meshStandardMaterial color="#fef08a" metalness={0.75} roughness={0.22} emissive="#ca8a04" emissiveIntensity={0.25} />
    </mesh>
  </group>
);

/** Cartoon Blue Nervous Sweat Drop Sliding Down Temple (Scene 11) */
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

/** Bold Angled Yellow (or Red Blocked "✕") "ISSSSS!" Signature Popup */
const IssPopupOverlay: React.FC<{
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
          fontSize: text.length > 8 ? 92 : 122,
          fontWeight: 900,
          letterSpacing: 3,
          color: isBlocked ? '#f87171' : '#fde047',
          WebkitTextStroke: '6px #020617',
          textShadow: isBlocked
            ? '0 10px 0 #020617, 0 0 42px rgba(239, 68, 68, 0.95)'
            : '0 10px 0 #020617, 0 0 42px rgba(74, 222, 128, 0.9)',
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Top-Safe Time-Era HUD Badge (pulses dynamically while spinning years backward!) */
const TimeEraHUD: React.FC<{eraText: string; accentColor: string; isRewinding?: boolean}> = ({
  eraText,
  accentColor,
  isRewinding = false,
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
        background: isRewinding ? 'rgba(30, 12, 54, 0.95)' : 'rgba(2, 6, 23, 0.9)',
        border: `4px solid ${accentColor}`,
        borderRadius: 18,
        padding: '10px 28px',
        fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
        fontSize: 38,
        fontWeight: 900,
        color: accentColor,
        letterSpacing: 1.5,
        transform: isRewinding ? 'scale(1.07)' : 'scale(1)',
        boxShadow: isRewinding
          ? `0 0 32px ${accentColor}, 0 10px 28px rgba(0,0,0,0.75)`
          : '0 10px 28px rgba(0,0,0,0.65)',
      }}
    >
      {eraText}
    </div>
  </div>
);

/** Engine V11 3D World Choreography driven 100% by ISS_GECMIS_TIMELINE */
const IssGecmisWorld3D: React.FC = () => {
  const frame = useCurrentFrame();
  const protagMouth = getMouthOpen(frame, 'narrator');
  const keremMouth = getMouthOpen(frame, 'kerem');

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
      // Scene 2: Mert coffee ISS warp
      {
        id: 's2_mert',
        preset: 'modernFraming',
        startFrame: S.s2MertIss.start,
        endFrame: S.s2MertIss.end,
        target: [0, 1.9, 0.4],
        autoFrameSubjectHeight: 4.8,
        distanceScale: 1.05,
      },
      // Scene 3: Ottoman Bazaar 1550 (Spacious triangle depth in front of spice stalls — ZERO clipping!)
      {
        id: 's3_osmanli',
        preset: 'modernFraming',
        startFrame: S.s3OsmanliPazari.start,
        endFrame: S.s3OsmanliPazari.end,
        frameTargets: [
          {pos: [-2.95, 2.1, -0.45], width: 2.0, height: 4.3},
          {pos: [0, 2.0, 1.35], width: 2.0, height: 4.0},
          {pos: [2.95, 2.1, -0.45], width: 2.0, height: 4.3},
          {pos: [0, 6.2, -4.8], width: 5.8, height: 2.2},
        ],
        distanceScale: 1.04,
      },
      // Scene 4: Colossal Ancient Egypt Pyramids (M.Ö. 2500 — spacious non-overlapping stance!)
      {
        id: 's4_misir',
        preset: 'modernFraming',
        startFrame: S.s4AntikMisir.start,
        endFrame: S.s4AntikMisir.end,
        frameTargets: [
          {pos: [-1.7, 1.9, 0.65], width: 1.9, height: 4.0},
          {pos: [1.7, 2.0, 0.55], width: 1.9, height: 4.2},
          {pos: [0, 5.4, -2.5], width: 5.0, height: 3.4},
        ],
        distanceScale: 1.1,
      },
      // Scene 5: Prehistoric Dinosaurs & Erupting Volcano (M.Ö. 65 Milyon)
      {
        id: 's5_dino',
        preset: 'dramaticPullBack',
        startFrame: S.s5DinozorCagi.start,
        endFrame: S.s5DinozorCagi.end,
        frameTargets: [
          {pos: [-1.4, 1.8, 0.5], width: 1.9, height: 3.8},
          {pos: [1.45, 2.2, -0.2], width: 2.8, height: 4.4},
          {pos: [0, 5.6, -7.5], width: 5.5, height: 4.5},
        ],
        distanceScale: 1.06,
      },
      // Scene 6: Cozy 2026 IndoorLoungeCorner Tea + Peeking T-Rex Window Easter Egg!
      {
        id: 's6_tea',
        preset: 'modernFraming',
        startFrame: S.s6Sessiz2026.start,
        endFrame: S.s6Sessiz2026.end,
        target: [-0.35, 2.25, -0.2],
        autoFrameSubjectHeight: 5.35,
        distanceScale: 1.08,
      },
      // Scene 7: Kerem mocking (spacious separation)
      {
        id: 's7_kerem',
        preset: 'dutchAngleTension',
        startFrame: S.s7KeremAlay.start,
        endFrame: S.s7KeremAlay.end,
        frameTargets: [
          {pos: [-1.5, 1.8, 0.45], width: 1.9, height: 3.8},
          {pos: [1.5, 1.8, 0.25], width: 1.9, height: 3.8},
        ],
        distanceScale: 1.06,
      },
      // Scene 8: Big Bang Deep Space Zero Gravity
      {
        id: 's8_space',
        preset: 'handheldChaos',
        startFrame: S.s8BuyukPatlama.start,
        endFrame: S.s8BuyukPatlama.end,
        frameTargets: [
          {pos: [0, 2.2, 0.2], width: 2.6, height: 4.2},
          {pos: [0, 4.4, -0.4], width: 3.4, height: 1.6},
        ],
        distanceScale: 1.06,
        shakeScale: 1.25,
      },
      // Scene 9: King of 2026 (low-angle hero, crystal-clear face!)
      {
        id: 's9_king',
        preset: 'lowAngleHero',
        startFrame: S.s9Kral2026.start,
        endFrame: S.s9Kral2026.end,
        target: [0, 1.95, 0.45],
        autoFrameSubjectHeight: 4.8,
        distanceScale: 1.04,
      },
      // Scene 10: Boiling Tea 99°C Card (top: 44%, below face & above ViralCaptions bottom: 27%)
      {
        id: 's10_tea_burn',
        preset: 'modernFraming',
        startFrame: S.s10KaynarCay.start,
        endFrame: S.s10KaynarCay.end,
        target: [0, 1.85, 0.5],
        autoFrameSubjectHeight: 5.0,
        distanceScale: 1.06,
      },
      // Scene 11: Ottoman Bazaar Fez-wearing T-Rex Buying Tea from Stunned Mascot!
      {
        id: 's11_trex_cay',
        preset: 'modernFraming',
        startFrame: S.s11OsmanliTrexCay.start,
        endFrame: S.s11OsmanliTrexCay.end,
        frameTargets: [
          {pos: [-1.65, 1.9, 0.45], width: 2.0, height: 3.9},
          {pos: [1.65, 2.2, 0.1], width: 2.6, height: 4.3},
        ],
        distanceScale: 1.06,
      },
      // Scene 12: Centered Deadpan Face Close-up + Right Eye Wink
      {
        id: 's12_wink',
        preset: 'modernFraming',
        startFrame: S.s12WinkFinal.start,
        endFrame: S.s12WinkFinal.end,
        target: [0, 3.15, 0.9],
        distanceScale: 0.48,
      },
    ],
    [],
  );

  // 9-frame Viral Hook Micro-Flash Preview at frame 50..58 ("her ISSS sesi")!
  const introFlashOttoman = frame >= 50 && frame < 53;
  const introFlashEgypt = frame >= 53 && frame < 56;
  const introFlashDino = frame >= 56 && frame < 59;

  // Era background selection
  const inOttoman =
    introFlashOttoman ||
    (frame >= S.s3OsmanliPazari.start && frame < S.s3OsmanliPazari.end) ||
    (frame >= S.s4AntikMisir.start && frame < T.sfxCues.misirWarp) ||
    frame >= T.sfxCues.trexTeaWarp;
  const inEgypt =
    introFlashEgypt ||
    (frame >= T.sfxCues.misirWarp && frame < S.s4AntikMisir.end) ||
    (frame >= S.s5DinozorCagi.start && frame < T.sfxCues.dinoWarp);
  const inDino = introFlashDino || (frame >= T.sfxCues.dinoWarp && frame < S.s5DinozorCagi.end);
  const inSpace = frame >= T.sfxCues.spaceWarp && frame < S.s8BuyukPatlama.end;
  const inLounge =
    (frame >= S.s6Sessiz2026.start && frame < S.s6Sessiz2026.end) ||
    (frame >= S.s10KaynarCay.start && frame < T.sfxCues.trexTeaWarp);

  const skyColor = inSpace
    ? '#020617'
    : inDino
      ? '#fdba74'
      : inEgypt
        ? '#38bdf8'
        : inOttoman
          ? '#60a5fa'
          : '#7dd3fc';

  // Active portal burst around each time-warp ISS
  const showPortal = T.issWarps.some(
    (w) => w.portal && frame >= w.frame && frame < w.frame + 26,
  );

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 26, 95]} />
      <StudioEnvironmentIBL />
      <ambientLight intensity={inSpace ? 0.55 : 0.88} />
      <directionalLight position={[8, 16, 10]} intensity={inSpace ? 0.9 : 1.35} castShadow />

      <CinemaCameraRig
        shots={cameraShots}
        impactFrames={[T.benHaricZoomFrame, ...T.issWarps.map((w) => w.frame)]}
        near={0.03}
        far={2500}
      />

      {/* Historical Era Environments */}
      {inSpace ? (
        <DeepSpaceBigBang3D />
      ) : inDino ? (
        <PrehistoricDinoSet3D eruptFrame={T.sfxCues.dinoWarp} />
      ) : inEgypt ? (
        <AncientEgyptSet3D />
      ) : inOttoman ? (
        <OttomanBazaarSet3D />
      ) : inLounge ? (
        <IndoorLoungeCorner />
      ) : (
        <>
          <BustlingMetroTown />
          {frame < S.s2MertIss.start && (
            <DenseCrowdLayer count={8} safeCenterCorridorHalfWidth={3.8} seed={55} />
          )}
        </>
      )}

      {/* Time-Warp Portal Burst + 3D Shockwave Rings on ISSS! */}
      {showPortal && (
        <PortalVortex3D position={[0, 2.4, -1.8]} radius={3.2} colorInner="#38bdf8" colorOuter="#facc15" />
      )}
      {T.issWarps
        .filter((w) => w.portal || w.id === 'iss_intro')
        .map((w) => (
          <ShockwaveRing3D
            key={`sw-${w.id}`}
            startFrame={w.frame}
            color={w.id === 'iss_bigbang' ? '#ef4444' : '#38bdf8'}
          />
        ))}
      {/* Quick T-Rex Flash during 9-frame Viral Hook Preview (frames 56..58) */}
      {introFlashDino && (
        <BlockyTRex3D position={[1.45, 0, -1.2]} rotation={[0, -0.7, 0]} scale={0.95} />
      )}

      {/* SCENE 1: Modern 2026 Street + "Ben hariç." face crash-zoom */}
      <Sequence layout="none" from={S.s1Modern2026.start} durationInFrames={S.s1Modern2026.end - S.s1Modern2026.start}>
        {(() => {
          const local = frame - S.s1Modern2026.start;
          const walkZ = interpolate(local, [0, 200], [-1.3, 0.9], {extrapolateRight: 'clamp'});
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

      {/* SCENE 2: Mert Sipping Bone-Welded Steaming Coffee -> Smooth Shock Blend on ISS! */}
      <Sequence layout="none" from={S.s2MertIss.start} durationInFrames={S.s2MertIss.end - S.s2MertIss.start}>
        {(() => {
          const shocked = frame >= T.issWarps[1].frame;
          const shockBlend = interpolate(frame, [T.issWarps[1].frame, T.issWarps[1].frame + 8], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <group>
              <ContactShadowDisc3D position={[0, 0, 0.4]} radius={1.15} />
              <ModernRobloxCharacter
                outfitPreset="varsityJacket"
                headwear="cap"
                primaryColor="#ef4444"
                secondaryColor="#1e293b"
                position={[0, 0, 0.4]}
                pose={shocked ? 'wave' : 'sipCoffee'}
                blendFromPose={shocked ? 'sipCoffee' : null}
                blendAlpha={shockBlend}
                smoothPhysics
                mood={shocked ? 'shocked' : 'happy'}
                socketAttachments={[{socket: 'rightHand', item: 'steamingCoffeeMug', scale: 1.08}]}
              />
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 3: Ottoman Bazaar 1550 (Spacious Triangle Depth + Bone-Welded Kavuks + ZERO Stall/Arm Clipping!) */}
      <Sequence layout="none" from={S.s3OsmanliPazari.start} durationInFrames={S.s3OsmanliPazari.end - S.s3OsmanliPazari.start}>
        <group>
          <ContactShadowDisc3D position={[0, 0, 1.35]} radius={1.15} />
          <ModernRobloxCharacter
            outfitPreset="varsityJacket"
            headwear="cap"
            primaryColor="#ef4444"
            secondaryColor="#1e293b"
            position={[0, 0, 1.35]}
            pose="talk"
            mood="shocked"
            smoothPhysics
            headLookAtYaw={Math.sin(frame * 0.08) * 0.35}
          />
          {/* Ottoman Merchant Left — Cleanly Standing in Front of Left Spice Stall + Bone-Welded Kavuk */}
          <ContactShadowDisc3D position={[-2.95, 0, -0.45]} radius={1.15} />
          <ModernRobloxCharacter
            outfitPreset="nicheCoat"
            headwear="none"
            primaryColor="#7f1d1d"
            secondaryColor="#facc15"
            position={[-2.95, 0, -0.45]}
            rotation={[0, 0.48, 0]}
            pose="wave"
            mood="happy"
            smoothPhysics
            speechGestures
            headLookAtYaw={0.28}
            socketAttachments={[{socket: 'headTop', item: 'ottomanKavuk'}]}
          />
          <TurkishSignBoard3D
            text="BAHARAT: 2 AKÇE"
            bgColor="#fef3c7"
            textColor="#7f1d1d"
            borderColor="#b45309"
            width={2.05}
            height={0.54}
            fontSize={44}
            position={[-2.65, 0.9, -1.85]}
            rotation={[0, 0.3, 0]}
          />
          {/* Ottoman Merchant Right — Cleanly Standing in Front of Right Spice Stall + Bone-Welded Kavuk */}
          <ContactShadowDisc3D position={[2.95, 0, -0.45]} radius={1.15} />
          <ModernRobloxCharacter
            outfitPreset="nicheCoat"
            headwear="none"
            primaryColor="#0f766e"
            secondaryColor="#fef08a"
            position={[2.95, 0, -0.45]}
            rotation={[0, -0.48, 0]}
            pose="talk"
            mood="happy"
            smoothPhysics
            speechGestures
            headLookAtYaw={-0.28}
            socketAttachments={[{socket: 'headTop', item: 'ottomanKavuk'}]}
          />
        </group>
      </Sequence>

      {/* SCENE 4: Zeynep Teyze Holding Bone-Welded Tea -> Colossal Ancient Egypt Pyramids + Bone-Welded Pharaoh Nemes */}
      <Sequence layout="none" from={S.s4AntikMisir.start} durationInFrames={S.s4AntikMisir.end - S.s4AntikMisir.start}>
        {(() => {
          const warped = frame >= T.sfxCues.misirWarp;
          const warpBlend = interpolate(frame, [T.sfxCues.misirWarp, T.sfxCues.misirWarp + 8], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <group>
              <ContactShadowDisc3D position={[-1.7, 0, 0.65]} radius={1.15} />
              <ModernRobloxCharacter
                outfitPreset="cozyCardigan"
                headwear="grandmaBun"
                primaryColor="#ec4899"
                secondaryColor="#831843"
                position={[-1.7, 0, 0.65]}
                rotation={[0, 0.42, 0]}
                pose={warped ? 'talk' : 'sipCoffee'}
                blendFromPose={warped ? 'sipCoffee' : null}
                blendAlpha={warpBlend}
                mood={warped ? 'shocked' : 'chill'}
                smoothPhysics
                headLookAtYaw={warped ? 0.35 : 0}
                socketAttachments={[{socket: 'rightHand', item: 'turkishTeaGlass', scale: 1.08}]}
              />
              {warped && (
                <>
                  <ContactShadowDisc3D position={[1.7, 0, 0.55]} radius={1.15} />
                  {/* Pharaoh with Bone-Welded Striped Gold & Blue Nemes Headdress */}
                  <ModernRobloxCharacter
                    outfitPreset="executiveSuit"
                    headwear="none"
                    primaryColor="#eab308"
                    secondaryColor="#1e3a8a"
                    accentColor="#38bdf8"
                    position={[1.7, 0, 0.55]}
                    rotation={[0, -0.45, 0]}
                    pose="point"
                    mood="shocked"
                    smoothPhysics
                    headLookAtYaw={-0.38}
                    socketAttachments={[{socket: 'headTop', item: 'pharaohNemes'}]}
                  />
                  <TurkishSignBoard3D
                    text="BU NE ÇAYI?"
                    bgColor="#fef08a"
                    textColor="#78350f"
                    borderColor="#b45309"
                    width={2.0}
                    height={0.58}
                    fontSize={52}
                    position={[1.7, 6.02, 0.55]}
                  />
                </>
              )}
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 5: Kerem Triple ISS -> Dinosaurs & Erupting Volcano (M.Ö. 65 Milyon) */}
      <Sequence layout="none" from={S.s5DinozorCagi.start} durationInFrames={S.s5DinozorCagi.end - S.s5DinozorCagi.start}>
        <group>
          <ContactShadowDisc3D position={[-1.5, 0, 0.5]} radius={1.15} />
          <ModernRobloxCharacter
            outfitPreset="executiveSuit"
            headwear="glassesMessy"
            primaryColor="#f59e0b"
            secondaryColor="#111827"
            position={[-1.5, 0, 0.5]}
            rotation={[0, 0.42, 0]}
            pose="wave"
            mood="shocked"
            smoothPhysics
            headLookAtYaw={0.35}
          />
          {frame >= T.sfxCues.dinoWarp && (
            <BlockyTRex3D position={[1.55, 0, -0.2]} rotation={[0, -0.65, 0]} scale={0.98} />
          )}
        </group>
      </Sequence>

      {/* SCENE 6: Safe 2026 Tea & Silence (Grounded Table Stand + Flush Tea + Peeking T-Rex in Window!) */}
      <Sequence layout="none" from={S.s6Sessiz2026.start} durationInFrames={S.s6Sessiz2026.end - S.s6Sessiz2026.start}>
        <group>
          {/* Easter Egg: Green T-Rex Peeking Through the Brick-Wall Window Outside! */}
          <WindowPeekingTRex3D />
          {/* Wooden 2026 Cafe Table in Foreground with Grounded Contact Shadow */}
          <ContactShadowDisc3D position={[0, 0, 0.3]} radius={1.95} opacity={0.3} />
          <mesh position={[0, 0.58, 0.3]} castShadow>
            <boxGeometry args={[3.15, 1.16, 1.05]} />
            <meshStandardMaterial color="#92400e" roughness={0.65} />
          </mesh>
          <mesh position={[0, 1.18, 0.3]}>
            <boxGeometry args={[3.3, 0.08, 1.16]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          {/* Mascot Calmly Standing Behind Cafe Table */}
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
          {/* Flush Steaming Tea Glass on Table Top (y=1.22 table top + saucer bottom -0.05 -> y=1.27) */}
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
          {/* Solid Metal Desk Stand Grounding "YIL: 2026" Digital Clock to Table Top! */}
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

      {/* SCENE 7: Kerem Mocks Him (Spacious Non-Overlapping Stance + Direct Eye Contact!) */}
      <Sequence layout="none" from={S.s7KeremAlay.start} durationInFrames={S.s7KeremAlay.end - S.s7KeremAlay.start}>
        <group>
          <TurkishSignBoard3D
            text="2026 00 - 00 GEÇMİŞ"
            bgColor="#0f172a"
            textColor="#facc15"
            borderColor="#facc15"
            width={3.2}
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
            outfitPreset="executiveSuit"
            headwear="glassesMessy"
            primaryColor="#f59e0b"
            secondaryColor="#111827"
            position={[1.5, 0, 0.25]}
            rotation={[0, -0.45, 0]}
            pose="laughPoint"
            mood="laugh"
            smoothPhysics
            speechGestures
            headLookAtYaw={-0.32}
            mouthOpen={keremMouth}
          />
        </group>
      </Sequence>

      {/* SCENE 8: Kerem Mega Triple ISS -> Big Bang Deep Space Zero Gravity! */}
      <Sequence layout="none" from={S.s8BuyukPatlama.start} durationInFrames={S.s8BuyukPatlama.end - S.s8BuyukPatlama.start}>
        {(() => {
          const spLocal = Math.max(0, frame - T.sfxCues.spaceWarp);
          const inZeroG = frame >= T.sfxCues.spaceWarp;
          const spinZ = inZeroG ? spLocal * 0.045 : 0;
          const floatY = inZeroG ? 1.15 + Math.sin(spLocal * 0.09) * 0.35 : 0;
          return (
            <group>
              <TurkishSignBoard3D
                text={inZeroG ? '2026 99 - 00 GEÇMİŞ' : '2026 00 - 00 GEÇMİŞ'}
                bgColor="#0f172a"
                textColor={inZeroG ? '#4ade80' : '#facc15'}
                borderColor={inZeroG ? '#4ade80' : '#facc15'}
                width={3.2}
                height={0.62}
                fontSize={46}
                position={[0, 4.85, -0.6]}
              />
              {frame >= T.sfxCues.spaceError && (
                <TurkishSignBoard3D
                  text="DÜNYA HENÜZ YOK!"
                  bgColor="#dc2626"
                  textColor="#ffffff"
                  borderColor="#7f1d1d"
                  width={3.0}
                  height={0.76}
                  fontSize={52}
                  position={[0, 3.85, 0.4]}
                />
              )}
              <group position={[0, floatY + 1.15, 0.2]} rotation={[inZeroG ? 0.25 : 0, spLocal * 0.03, spinZ]}>
                <ModernRobloxCharacter
                  outfitPreset="executiveSuit"
                  headwear="glassesMessy"
                  primaryColor="#f59e0b"
                  secondaryColor="#111827"
                  position={[0, -1.75, 0]}
                  pose="wave"
                  mood="shocked"
                />
              </group>
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 9: King of 2026 (Sunbeam behind with depthWrite=false + Grounded Shadow!) */}
      <Sequence layout="none" from={S.s9Kral2026.start} durationInFrames={S.s9Kral2026.end - S.s9Kral2026.start}>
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
          {/* Mini Kerem trapped in floating space bubble on bottom-right */}
          <group position={[1.1, 0.85, 0.9]}>
            <mesh>
              <sphereGeometry args={[0.78, 16, 16]} />
              <meshStandardMaterial color="#38bdf8" transparent opacity={0.26} depthWrite={false} />
            </mesh>
            <ModernRobloxCharacter
              outfitPreset="executiveSuit"
              headwear="glassesMessy"
              primaryColor="#f59e0b"
              position={[0, -0.5, 0]}
              scale={0.26}
              pose="wave"
              mood="sad"
            />
          </group>
        </group>
      </Sequence>

      {/* SCENE 10: Boiling Tea 99°C Temptation -> Bone-Welded Tea in Raised Hand + Grounded Wooden Side Table! */}
      <Sequence layout="none" from={S.s10KaynarCay.start} durationInFrames={S.s10KaynarCay.end - S.s10KaynarCay.start}>
        {(() => {
          const scalded = frame >= T.sfxCues.recordScratch;
          const scaldBlend = interpolate(frame, [T.sfxCues.recordScratch, T.sfxCues.recordScratch + 7], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <group>
              <ContactShadowDisc3D position={[-0.3, 0, 0.5]} radius={1.15} />
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                position={[-0.3, 0, 0.5]}
                pose={scalded ? 'wave' : 'sipCoffee'}
                blendFromPose={scalded ? 'sipCoffee' : null}
                blendAlpha={scaldBlend}
                mood={scalded ? 'shocked' : 'deadpan'}
                smoothPhysics
                mouthOpen={protagMouth}
                socketAttachments={[{socket: 'rightHand', item: 'turkishTeaGlass', scale: 1.12}]}
              />
              {/* Grounded Wooden Tea Side Table + Steaming Turkish Kettle */}
              <WoodenSideTable3D position={[1.62, 0, 0.32]} />
            </group>
          );
        })()}
      </Sequence>

      {/* SCENE 11: Accidental ISS -> Ottoman Bazaar 1550 Selling Tea to Fez-Wearing T-Rex! */}
      <Sequence layout="none" from={S.s11OsmanliTrexCay.start} durationInFrames={S.s11OsmanliTrexCay.end - S.s11OsmanliTrexCay.start}>
        {frame < T.sfxCues.trexTeaWarp ? (
          <group>
            <ContactShadowDisc3D position={[-0.3, 0, 0.5]} radius={1.15} />
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[-0.3, 0, 0.5]}
              pose="wave"
              mood="shocked"
              smoothPhysics
              mouthOpen={protagMouth}
              socketAttachments={[{socket: 'rightHand', item: 'turkishTeaGlass', scale: 1.12}]}
            />
            <WoodenSideTable3D position={[1.62, 0, 0.32]} />
          </group>
        ) : (
          <group>
            {/* Grounded Wooden Tea Stall + Flush Tea Glass + Grounded Stack of Gold 1 AKÇE Coins! */}
            <ContactShadowDisc3D position={[-1.08, 0, 0.95]} radius={1.35} opacity={0.32} />
            <mesh position={[-1.08, 0.55, 0.95]} castShadow>
              <boxGeometry args={[1.95, 1.1, 0.88]} />
              <meshStandardMaterial color="#78350f" roughness={0.8} />
            </mesh>
            <TurkishSignBoard3D
              text="1 AKÇE ÇAY"
              bgColor="#fef3c7"
              textColor="#7f1d1d"
              borderColor="#b45309"
              width={1.65}
              height={0.48}
              fontSize={52}
              position={[-1.08, 0.65, 1.43]}
            />
            {/* Flush Steaming Tea Glass Sitting Solidly on Stall Surface */}
            <TurkishTeaProp3D position={[-1.45, 1.15, 0.95]} scale={1.15} withSteam />
            {/* Grounded Stack of Gleaming Gold 1 AKÇE Coins Resting Solidly on Counter */}
            <GoldAkceStack3D position={[-0.58, 1.1, 0.96]} />
            {/* Stunned Mascot behind tea stall + Nervous Cartoon Sweat Drop */}
            <ContactShadowDisc3D position={[-1.65, 0, 0.25]} radius={1.15} />
            <group position={[-1.65, 0, 0.25]} rotation={[0, 0.45, 0]}>
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                pose="talk"
                mood="shocked"
                smoothPhysics
                headLookAtYaw={0.32}
                mouthOpen={protagMouth}
              />
              <SweatDrop3D position={[-0.64, 4.35, 0.65]} />
            </group>
            {/* Giant Blocky Green T-Rex Wearing Red Ottoman Fez (Spacious Stance + Breathing/Tail/Bob!) */}
            <BlockyTRex3D position={[1.65, 0, 0.1]} rotation={[0, -0.9, 0]} scale={0.96} withFez happyBob />
            {/* Mini Kerem floating in space bubble upper-right laughing */}
            <group position={[1.85, 3.9, 0.6]}>
              <mesh>
                <sphereGeometry args={[0.72, 16, 16]} />
                <meshStandardMaterial color="#38bdf8" transparent opacity={0.28} depthWrite={false} />
              </mesh>
              <ModernRobloxCharacter
                outfitPreset="executiveSuit"
                headwear="glassesMessy"
                primaryColor="#f59e0b"
                position={[0, -0.45, 0]}
                scale={0.25}
                pose="laughPoint"
                mood="laugh"
              />
            </group>
          </group>
        )}
      </Sequence>

      {/* SCENE 12: Clean Tight Deadpan Close-up + Right Eye Wink */}
      <Sequence layout="none" from={S.s12WinkFinal.start} durationInFrames={S.s12WinkFinal.end - S.s12WinkFinal.start}>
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

export const BuKasabadaIssGecmis: React.FC = () => {
  const frame = useCurrentFrame();
  const speaking = isSpeechActive(frame);

  const bgmVol = speaking ? 0.11 : 0.25;
  const bigBangFrame = T.issWarps.find((w) => w.id === 'iss_bigbang')!.frame;
  const whiteFlash = frame >= bigBangFrame && frame < bigBangFrame + 2 ? 0.9 : 0;

  const fadeOutOpacity = interpolate(frame, [T.fadeOutStartFrame, ISS_GECMIS_DURATION - 3], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Animated Backward-Rewinding Era HUD Computation
  let eraText = 'YIL: 2026';
  let eraColor = '#38bdf8';
  let isRewinding = false;

  const rewindWindow = 18;
  if (frame >= 50 && frame < 53) {
    eraText = '⏪ YIL: 1550 · OSMANLI';
    eraColor = '#facc15';
    isRewinding = true;
  } else if (frame >= 53 && frame < 56) {
    eraText = '⏪ M.Ö. 2500 · MISIR';
    eraColor = '#fde047';
    isRewinding = true;
  } else if (frame >= 56 && frame < 59) {
    eraText = '⏪ M.Ö. 65 MİLYON';
    eraColor = '#fb923c';
    isRewinding = true;
  } else if (frame >= T.sfxCues.trexTeaWarp && frame < T.sfxCues.trexTeaWarp + rewindWindow) {
    const p = (frame - T.sfxCues.trexTeaWarp) / rewindWindow;
    const yr = Math.round(2026 - p * (2026 - 1550));
    eraText = `⏪ YIL: ${yr}`;
    eraColor = '#facc15';
    isRewinding = true;
  } else if (frame >= T.sfxCues.trexTeaWarp) {
    eraText = 'YIL: 1550 · OSMANLI PAZARI';
    eraColor = '#facc15';
  } else if (frame >= S.s9Kral2026.start) {
    eraText = 'YIL: 2026';
    eraColor = '#4ade80';
  } else if (frame >= T.sfxCues.spaceWarp && frame < T.sfxCues.spaceWarp + rewindWindow) {
    const p = (frame - T.sfxCues.spaceWarp) / rewindWindow;
    const bn = (0.5 + p * 13.3).toFixed(1);
    eraText = `⏪ M.Ö. ${bn} MİLYAR`;
    eraColor = '#f87171';
    isRewinding = true;
  } else if (frame >= T.sfxCues.spaceWarp) {
    eraText = 'M.Ö. 13.8 MİLYAR · UZAY';
    eraColor = '#f87171';
  } else if (frame >= S.s6Sessiz2026.start) {
    eraText = 'YIL: 2026 · ZAMAN KİLİDİ';
    eraColor = '#4ade80';
  } else if (frame >= T.sfxCues.dinoWarp && frame < T.sfxCues.dinoWarp + rewindWindow) {
    const p = (frame - T.sfxCues.dinoWarp) / rewindWindow;
    const mn = Math.max(1, Math.round(p * 65));
    eraText = `⏪ M.Ö. ${mn} MİLYON`;
    eraColor = '#fb923c';
    isRewinding = true;
  } else if (frame >= T.sfxCues.dinoWarp) {
    eraText = 'M.Ö. 65 MİLYON · DİNOZOR ÇAĞI';
    eraColor = '#fb923c';
  } else if (frame >= T.sfxCues.misirWarp && frame < T.sfxCues.misirWarp + rewindWindow) {
    const p = (frame - T.sfxCues.misirWarp) / rewindWindow;
    const yr = Math.round(1550 - p * 4050);
    eraText = yr >= 0 ? `⏪ YIL: ${yr}` : `⏪ M.Ö. ${Math.abs(yr)}`;
    eraColor = '#fde047';
    isRewinding = true;
  } else if (frame >= T.sfxCues.misirWarp) {
    eraText = 'M.Ö. 2500 · ANTİK MISIR';
    eraColor = '#fde047';
  } else if (frame >= T.sfxCues.osmanliWarp && frame < T.sfxCues.osmanliWarp + rewindWindow) {
    const p = (frame - T.sfxCues.osmanliWarp) / rewindWindow;
    const yr = Math.round(2026 - p * (2026 - 1550));
    eraText = `⏪ YIL: ${yr}`;
    eraColor = '#facc15';
    isRewinding = true;
  } else if (frame >= T.sfxCues.osmanliWarp) {
    eraText = 'YIL: 1550 · OSMANLI PAZARI';
    eraColor = '#facc15';
  }

  const showKingBanner = frame >= S.s9Kral2026.start && frame < S.s9Kral2026.end;
  const showTeaCard = frame >= S.s10KaynarCay.start && frame < T.sfxCues.recordScratch;
  const teaTapped = frame >= T.sfxCues.tap;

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
        <IssGecmisWorld3D />
      </ThreeCanvas>

      {/* 2. Audio Layer: Nonstop Zero-Gap Viral Turkish VO */}
      {ISS_GECMIS_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* 3. Audio Layer: Standalone ISS! SFX only where NOT already spliced inline into VO */}
      {T.issWarps
        .filter((w) => w.playAudio)
        .map((w) => (
          <Sequence key={w.id} from={w.frame} durationInFrames={w.duration}>
            <Audio src={staticFile(SFX_FILES[w.kind].src)} volume={0.94} />
          </Sequence>
        ))}

      {/* 4. Audio Layer: Dreamcore BGM (cuts 20f before Big Bang!) + Dramatic Riser + Choir + Scratch -> Silence */}
      <Sequence from={0} durationInFrames={bigBangFrame - 20}>
        <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVol} />
      </Sequence>
      <Sequence from={bigBangFrame - 30} durationInFrames={32}>
        <Audio src={staticFile(SFX_FILES.v11DramaticRiser.src)} volume={0.78} />
      </Sequence>
      <Sequence from={S.s9Kral2026.start} durationInFrames={S.s9Kral2026.end - S.s9Kral2026.start}>
        <Audio src={staticFile('audio/pazarlik/bgm_choir.wav')} volume={0.2} />
      </Sequence>
      <Sequence from={S.s10KaynarCay.start} durationInFrames={T.sfxCues.recordScratch - S.s10KaynarCay.start}>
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
      <Sequence from={T.sfxCues.osmanliWarp} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.76} />
      </Sequence>
      <Sequence from={T.sfxCues.misirWarp} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.76} />
      </Sequence>
      <Sequence from={T.sfxCues.dinoWarp} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.sfxCues.dinoWarp + 10} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.7} />
      </Sequence>
      <Sequence from={T.sfxCues.teaRizz} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.76} />
      </Sequence>
      <Sequence from={bigBangFrame} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.95} />
      </Sequence>
      <Sequence from={bigBangFrame + 8} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11MetalPipe.src)} volume={0.55} />
      </Sequence>
      <Sequence from={T.sfxCues.spaceError} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.v11WindowsError.src)} volume={0.82} />
      </Sequence>
      <Sequence from={S.s9Kral2026.start} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.sfxCues.tap} durationInFrames={20}>
        <Audio src={staticFile(SFX_FILES.tap.src)} volume={0.85} />
      </Sequence>
      <Sequence from={T.sfxCues.recordScratch} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.92} />
      </Sequence>
      <Sequence from={T.sfxCues.chaChing} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.chaChing.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.sfxCues.boowomp} durationInFrames={50}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.sfxCues.winkDing} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.88} />
      </Sequence>

      {/* 6. Engine V11 2D Impact & Time-Warp Overlays */}
      <AnimeImpactFrames impactFrame={50} durationFrames={3} accentColor="#38bdf8" />
      <AnimeImpactFrames impactFrame={T.sfxCues.osmanliWarp} durationFrames={3} accentColor="#facc15" />
      <AnimeImpactFrames impactFrame={T.sfxCues.misirWarp} durationFrames={3} accentColor="#fde047" />
      <AnimeImpactFrames impactFrame={T.sfxCues.dinoWarp} durationFrames={4} accentColor="#22c55e" />
      <AnimeImpactFrames impactFrame={bigBangFrame} durationFrames={4} accentColor="#ef4444" />
      <AnimeImpactFrames impactFrame={T.sfxCues.trexTeaWarp} durationFrames={3} accentColor="#facc15" />
      <SigmaEditFlash
        beatFrames={[T.benHaricZoomFrame, S.s6Sessiz2026.start + 6, S.s9Kral2026.start + 4]}
        tintColor="#fef08a"
      />
      {frame >= bigBangFrame && frame < bigBangFrame + 32 && (
        <MangaSpeedLines mode="radial" color="#fef08a" opacity={0.55} />
      )}
      <ChromaticImpactOverlay
        impactFrames={[50, T.benHaricZoomFrame, T.sfxCues.osmanliWarp, T.sfxCues.misirWarp, T.sfxCues.dinoWarp, bigBangFrame]}
        durationFrames={10}
      />

      {/* Top Time-Era HUD (hidden on King scene where BEN 1 - 0 KEREM takes top slot, and on final wink) */}
      {!showKingBanner && frame < S.s12WinkFinal.start && (
        <TimeEraHUD eraText={eraText} accentColor={eraColor} isRewinding={isRewinding} />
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
            BEN 1 – 0 KEREM
          </div>
        </div>
      )}

      {/* Scene 10 Boiling Tea Card (top: 50%, below hand-held steaming tea & above ViralCaptions bottom: 27%) */}
      {showTeaCard && (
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
              border: '4px solid #f97316',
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
                fontSize: 38,
                fontWeight: 900,
                color: '#ffffff',
              }}
            >
              ÇAY SICAKLIĞI: 99°C
            </div>
            <div
              style={{
                background: teaTapped ? '#16a34a' : '#22c55e',
                border: '3px solid #ffffff',
                borderRadius: 16,
                padding: '10px 30px',
                fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
                fontSize: 36,
                fontWeight: 900,
                color: '#ffffff',
                transform: teaTapped ? 'scale(0.92)' : 'scale(1)',
                boxShadow: '0 0 24px rgba(34, 197, 94, 0.85)',
              }}
            >
              BİR YUDUM AL
            </div>
          </div>
        </div>
      )}

      {/* ISS! Time-Warp Popups */}
      {T.issWarps.map((w) => (
        <IssPopupOverlay
          key={w.id}
          text={w.label}
          startFrame={w.frame}
          durationFrames={w.duration}
          isBlocked={'isBlocked' in w && Boolean(w.isBlocked)}
        />
      ))}

      {/* 2-Frame White Flash on Big Bang */}
      {whiteFlash > 0 && (
        <AbsoluteFill style={{backgroundColor: `rgba(255,255,255,${whiteFlash})`, zIndex: 85}} />
      )}

      {/* Official Engine V11 Boxless 1-2 Word ViralCaptions (bottom="27%", Turkish UTF-8 uppercase) */}
      <ViralCaptions
        lines={ISS_GECMIS_LINES.map((l) => ({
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
