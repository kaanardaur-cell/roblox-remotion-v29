import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import manifestJson from '../../public/audio/horror_town/manifest.json';
import voRmsJson from '../../public/audio/horror_town/vo_rms.json';
import {SFX_FILES} from '../audio/SFXRegistry';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {
  ModernRobloxCharacter,
  type ModernRobloxCharacterProps,
} from '../components/ModernRobloxCharacter';
import {ArtisticCinemaLightingV13} from '../lighting/ArtisticCinemaLightingV13';
import {getCobblestoneTexture} from '../lighting/ProceduralArtMaterialsV13';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {ArtisticSkyDomeV13} from '../locations/ArtisticSkyDomeV13';
import {
  ArtisticTree3D,
  CinemaLookOverlayV13,
} from '../locations/ArtisticWorldAssetsV13';
import {TurkishTeaGlassMeta3D} from '../props/CreatorMetaProps3D';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions, type ViralCaptionLine} from '../vfx/ViralCaptionEngine';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';

interface HorrorManifestLine extends ViralCaptionLine {
  file: string;
  durationSec: number;
  frames60: number;
}

interface HorrorManifest {
  fps: number;
  totalFrames: number;
  totalSec: number;
  lines: HorrorManifestLine[];
}

const MANIFEST = manifestJson as HorrorManifest;
const VO_RMS = voRmsJson as Record<string, number[]>;
const LINES = MANIFEST.lines;

export const IN_THIS_TOWN_HORROR_TOWN_DURATION = MANIFEST.totalFrames;

// Derive exact scene boundaries from manifest lines
const L02 = LINES[1]; // Clown by storm drain
const L03 = LINES[2]; // Store: Doll & Vampire
const L04 = LINES[3]; // Porch: Hockey Mask & Cloaked Ghost
const L05 = LINES[4]; // "Except me." + 27f zoom
const L06 = LINES[5]; // "I'm literally just a normal guy..."
const L07 = LINES[6]; // "Every night they kick my door down..."
const L08 = LINES[7]; // "Suddenly they're taking their boots off..."

const CUTS = {
  hookClownEnd: 45,
  hookHockeyEnd: 90,
  hookGhostEnd: L02.startFrame, // ~136 (zero dead air!)
  clownStreetEnd: L03.startFrame,
  storeEnd: L04.startFrame,
  porchEnd: L05.startFrame,
  exceptMeEnd: L06.startFrame,
  normalRelaxEnd: L07.startFrame,
  doorKickFrame: L07.startFrame + 16,
  mopRevealFrame: L07.startFrame + Math.round((L07.endFrame - L07.startFrame) * 0.62),
  tiptoeStartFrame: L08.startFrame,
  total: MANIFEST.totalFrames,
};

function getMouthOpen(frame: number, speakerFilter?: 'narrator' | 'mascot'): number {
  for (const line of LINES) {
    if (speakerFilter && line.speaker !== speakerFilter) continue;
    if (frame >= line.startFrame && frame <= line.endFrame) {
      const arr = VO_RMS[line.id];
      if (!arr || arr.length === 0) return 0.38;
      const idx = Math.min(arr.length - 1, Math.max(0, frame - line.startFrame));
      return arr[idx] ?? 0;
    }
  }
  return 0;
}

// ==================== SCULPTED 3D HORROR MASKS & BONE-LOCKED PROPS ====================

/** Balloon Clown: Fluffy fiery orange side-tufts + shiny red nose + ruffle collar */
const ClownSculpt3D: React.FC = () => (
  <group>
    {/* Left & Right Fluffy Orange Clown Hair Tufts */}
    {[-0.66, 0.66].map((x, i) => (
      <group key={i} position={[x, -0.45, -0.05]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <sphereGeometry args={[0.3, 14, 14]} />
          <meshStandardMaterial color="#ea580c" roughness={0.78} />
        </mesh>
        <mesh position={[Math.sign(x) * 0.12, -0.04, 0.08]} castShadow>
          <sphereGeometry args={[0.24, 12, 12]} />
          <meshStandardMaterial color="#f97316" roughness={0.78} />
        </mesh>
      </group>
    ))}
    {/* Glossy Red Clown Nose */}
    <mesh position={[0, -0.78, 0.67]}>
      <sphereGeometry args={[0.14, 16, 16]} />
      <meshPhysicalMaterial color="#dc2626" roughness={0.18} clearcoat={0.9} />
    </mesh>
    {/* Thin Red Vertical Paint Stripes over Eyes */}
    {[-0.22, 0.22].map((x, i) => (
      <mesh key={i} position={[x, -0.74, 0.635]}>
        <boxGeometry args={[0.045, 0.56, 0.02]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.4} />
      </mesh>
    ))}
  </group>
);

/** Bone-Locked Glossy Red Balloon on a taut string */
const RedBalloonProp3D: React.FC = () => {
  const frame = useCurrentFrame();
  const swayX = Math.sin(frame * 0.09) * 0.08;
  return (
    <group position={[0, 0.05, 0]}>
      {/* Taut String */}
      <mesh position={[swayX * 0.5, 0.65, 0]} rotation={[0, 0, -swayX * 0.4]}>
        <cylinderGeometry args={[0.015, 0.015, 1.35, 8]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
      </mesh>
      {/* Glossy Crimson Latex Balloon */}
      <group position={[swayX, 1.48, 0]}>
        <mesh scale={[1, 1.18, 1]} castShadow>
          <sphereGeometry args={[0.42, 22, 18]} />
          <meshPhysicalMaterial
            color="#dc2626"
            emissive="#7f1d1d"
            emissiveIntensity={0.28}
            roughness={0.14}
            clearcoat={1.0}
          />
        </mesh>
        <mesh position={[0, -0.5, 0]}>
          <coneGeometry args={[0.06, 0.1, 10]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
      </group>
    </group>
  );
};

/** Sculpted Ivory Hockey Mask with Red Chevrons & Straps */
const HockeyMask3D: React.FC = () => (
  <group position={[0, -0.76, 0.62]}>
    {/* Curved Ivory Mask Plate */}
    <mesh scale={[1.05, 1.18, 0.48]} castShadow>
      <sphereGeometry args={[0.62, 22, 18]} />
      <meshPhysicalMaterial color="#f5f5f4" roughness={0.34} clearcoat={0.45} />
    </mesh>
    {/* Dark Eye Holes */}
    {[-0.22, 0.22].map((x, i) => (
      <mesh key={i} position={[x, 0.14, 0.305]}>
        <circleGeometry args={[0.115, 16]} />
        <meshBasicMaterial color="#09090b" />
      </mesh>
    ))}
    {/* Red Forehead & Cheek Chevrons */}
    <mesh position={[0, 0.42, 0.27]} rotation={[0, 0, Math.PI]}>
      <coneGeometry args={[0.14, 0.2, 3]} />
      <meshStandardMaterial color="#dc2626" roughness={0.4} />
    </mesh>
    {[-0.32, 0.32].map((x, i) => (
      <mesh key={i} position={[x, -0.08, 0.285]} rotation={[0, 0, Math.sign(x) * 0.35]}>
        <boxGeometry args={[0.14, 0.06, 0.04]} />
        <meshStandardMaterial color="#dc2626" roughness={0.4} />
      </mesh>
    ))}
    {/* Breathing Vent Dots */}
    {[-0.1, 0, 0.1].map((x, i) => (
      <mesh key={i} position={[x, -0.22, 0.305]}>
        <circleGeometry args={[0.032, 10]} />
        <meshBasicMaterial color="#18181b" />
      </mesh>
    ))}
  </group>
);

/** Sculpted Black Hood + Classic Elongated White Scream Mask */
const GhostScreamMask3D: React.FC = () => (
  <group>
    {/* Dark Hood Shroud */}
    <mesh position={[0, -0.58, -0.05]} castShadow>
      <sphereGeometry args={[0.78, 20, 16]} />
      <meshStandardMaterial color="#0f172a" roughness={0.85} />
    </mesh>
    {/* Elongated White Mask Face */}
    <group position={[0, -0.78, 0.62]}>
      <mesh scale={[0.92, 1.32, 0.44]} castShadow>
        <sphereGeometry args={[0.6, 20, 16]} />
        <meshPhysicalMaterial color="#f8fafc" roughness={0.3} clearcoat={0.35} />
      </mesh>
      {/* Classic Hollow Teardrop Eyes */}
      {[-0.21, 0.21].map((x, i) => (
        <mesh key={i} position={[x, 0.16, 0.275]} rotation={[0, 0, Math.sign(x) * -0.22]} scale={[0.85, 1.35, 1]}>
          <circleGeometry args={[0.115, 16]} />
          <meshBasicMaterial color="#020617" />
        </mesh>
      ))}
      {/* Classic Scream Mouth */}
      <mesh position={[0, -0.26, 0.275]} scale={[0.72, 1.55, 1]}>
        <circleGeometry args={[0.135, 16]} />
        <meshBasicMaterial color="#020617" />
      </mesh>
    </group>
  </group>
);

/** Haunted Porcelain Doll: Braided Twin Pigtails + Red Ribbon Bows */
const DollBraids3D: React.FC = () => (
  <group>
    {[-0.68, 0.68].map((x, i) => (
      <group key={i} position={[x, -0.52, -0.04]}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.1, 0.68, 12]} />
          <meshStandardMaterial color="#451a03" roughness={0.68} />
        </mesh>
        {/* Red Ribbon Bow */}
        <mesh position={[0, 0.08, 0.08]}>
          <boxGeometry args={[0.24, 0.12, 0.08]} />
          <meshStandardMaterial color="#dc2626" roughness={0.45} />
        </mesh>
      </group>
    ))}
  </group>
);

/** Midnight Vampire: High-Collared Crimson-Lined Cape Crest */
const VampireCollar3D: React.FC = () => (
  <group position={[0, -1.25, -0.36]}>
    <mesh rotation={[-0.22, 0, 0]} castShadow>
      <cylinderGeometry args={[0.82, 0.62, 0.56, 18, 1, true, Math.PI * 0.65, Math.PI * 1.7]} />
      <meshStandardMaterial color="#7f1d1d" side={THREE.DoubleSide} roughness={0.55} />
    </mesh>
  </group>
);

/** Bone-Locked Sugar Jar / Coffee Cup / Mop */
const SugarJarProp3D: React.FC = () => (
  <group position={[0, 0.14, 0.04]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.18, 0.18, 0.36, 16]} />
      <meshPhysicalMaterial color="#f8fafc" roughness={0.18} clearcoat={0.9} />
    </mesh>
    <mesh position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.19, 0.19, 0.07, 16]} />
      <meshStandardMaterial color="#dc2626" roughness={0.45} />
    </mesh>
  </group>
);

const CoffeeCupProp3D: React.FC = () => (
  <group position={[0, 0.12, 0.05]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.16, 0.12, 0.34, 16]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.0, 0]}>
      <cylinderGeometry args={[0.155, 0.14, 0.14, 16]} />
      <meshStandardMaterial color="#92400e" roughness={0.75} />
    </mesh>
    <mesh position={[0, 0.19, 0]}>
      <cylinderGeometry args={[0.17, 0.17, 0.05, 16]} />
      <meshStandardMaterial color="#0f172a" roughness={0.35} />
    </mesh>
  </group>
);

const MopProp3D: React.FC = () => (
  <group position={[0, 0.2, 0.08]} rotation={[0.2, 0, -0.15]}>
    {/* Wooden Handle */}
    <mesh position={[0, 0.55, 0]} castShadow>
      <cylinderGeometry args={[0.045, 0.045, 2.4, 12]} />
      <meshStandardMaterial color="#d97706" roughness={0.55} />
    </mesh>
    {/* Fluffy Blue Microfiber Mop Head */}
    <mesh position={[0, -0.68, 0]} castShadow>
      <boxGeometry args={[0.68, 0.18, 0.32]} />
      <meshStandardMaterial color="#38bdf8" roughness={0.85} />
    </mesh>
  </group>
);

// ==================== CHARACTER PRESETS ====================

const CLOWN_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'varsityJacket',
  headwear: 'none',
  primaryColor: '#cbd5e1',
  secondaryColor: '#dc2626',
  accentColor: '#dc2626',
  skinColor: '#f8fafc',
};

const HOCKEY_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'nicheCoat',
  headwear: 'none',
  primaryColor: '#3f6212',
  secondaryColor: '#1e293b',
  accentColor: '#dc2626',
  skinColor: '#d6b494',
};

const GHOST_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'nicheCoat',
  headwear: 'none',
  primaryColor: '#0f172a',
  secondaryColor: '#020617',
  accentColor: '#94a3b8',
  skinColor: '#0f172a',
};

const DOLL_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'none',
  primaryColor: '#f8fafc',
  secondaryColor: '#be123c',
  accentColor: '#f43f5e',
  skinColor: '#fef2f2',
};

const VAMPIRE_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'chaoticTux',
  headwear: 'shortQuiff',
  primaryColor: '#1e1b4b',
  secondaryColor: '#7f1d1d',
  accentColor: '#dc2626',
  skinColor: '#e2e8f0',
};

// ==================== 4 DISTINCT ENGINE V13 SETS ====================

/** Set 1: Misty Rain-Slicked Suburban Street + Storm Drain + Warm Amber Streetlamp */
const MistyHorrorStreet3D: React.FC<{lightningBoost: number}> = ({lightningBoost}) => {
  const cobbleTex = useMemo(() => getCobblestoneTexture(6, 14, '#334155'), []);
  return (
    <group>
      {/* Wet Reflective Dark Cobblestone Road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshPhysicalMaterial
          color="#1e293b"
          roughness={0.28}
          clearcoat={0.75}
          clearcoatRoughness={0.18}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[9.5, 64]} />
        <meshPhysicalMaterial map={cobbleTex} roughness={0.32} clearcoat={0.6} />
      </mesh>
      {/* Storm Drain Grate on Curb */}
      <group position={[-2.6, 0.04, 1.2]}>
        <mesh receiveShadow>
          <boxGeometry args={[1.6, 0.08, 0.9]} />
          <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.35} />
        </mesh>
        <pointLight position={[0, 0.4, 0.3]} color="#ef4444" intensity={1.8} distance={4.5} />
      </group>
      {/* Warm Amber Streetlamp */}
      <group position={[3.6, 0, -2.5]}>
        <mesh position={[0, 3.1, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.14, 6.2, 12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[-0.4, 6.0, 0]}>
          <sphereGeometry args={[0.32, 16, 16]} />
          <meshBasicMaterial color="#fde68a" />
        </mesh>
        <pointLight position={[-0.4, 5.6, 0]} color="#f59e0b" intensity={3.8 + lightningBoost * 4} distance={18} />
      </group>
      {/* Misty Trees & Neighborhood Silhouettes */}
      <ArtisticTree3D position={[-6.8, 0, -6]} scale={1.25} />
      <ArtisticTree3D position={[6.8, 0, -8]} scale={1.3} />
    </group>
  );
};

/** Set 2: Midnight Convenience Store (Neon Aisles + Checkout Counter) */
const MidnightStore3D: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[18, 18]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.32} />
    </mesh>
    {/* Back Wall + Glowing Cooler Doors */}
    <mesh position={[0, 3.6, -4.5]} receiveShadow>
      <boxGeometry args={[16, 7.2, 0.4]} />
      <meshStandardMaterial color="#1e293b" roughness={0.65} />
    </mesh>
    {[-3.4, -1.1, 1.2, 3.5].map((cx, i) => (
      <mesh key={i} position={[cx, 2.5, -4.25]}>
        <boxGeometry args={[1.9, 4.0, 0.12]} />
        <meshStandardMaterial
          color="#bae6fd"
          emissive={i % 2 === 0 ? '#0284c7' : '#7c3aed'}
          emissiveIntensity={0.45}
          roughness={0.2}
        />
      </mesh>
    ))}
    {/* Checkout Counter */}
    <group position={[-0.6, 0, 1.2]}>
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 1.44, 1.1]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
      <mesh position={[0.7, 1.65, 0]} castShadow>
        <boxGeometry args={[0.65, 0.45, 0.45]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.3} />
      </mesh>
    </group>
    <pointLight position={[0, 5.8, 1]} color="#f8fafc" intensity={2.4} distance={16} />
  </group>
);

/** Set 3: Misty Suburban Wooden Porch & Picket Fence */
const SuburbanPorch3D: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial color="#14532d" roughness={0.85} />
    </mesh>
    {/* Raised Wooden Porch Deck */}
    <mesh position={[0, 0.25, -1.8]} receiveShadow castShadow>
      <boxGeometry args={[10.5, 0.5, 5.2]} />
      <meshStandardMaterial color="#78350f" roughness={0.72} />
    </mesh>
    {/* House Wall + Front Door + Warm Porch Lantern */}
    <mesh position={[0, 3.6, -4.1]} receiveShadow>
      <boxGeometry args={[10.5, 6.4, 0.4]} />
      <meshStandardMaterial color="#334155" roughness={0.75} />
    </mesh>
    <mesh position={[-1.4, 2.3, -3.85]}>
      <boxGeometry args={[1.8, 3.6, 0.14]} />
      <meshStandardMaterial color="#991b1b" roughness={0.55} />
    </mesh>
    <mesh position={[0.2, 3.4, -3.75]}>
      <sphereGeometry args={[0.22, 12, 12]} />
      <meshBasicMaterial color="#fde047" />
    </mesh>
    <pointLight position={[0.2, 3.4, -3.2]} color="#f59e0b" intensity={3.2} distance={14} />
    <ArtisticTree3D position={[-6.2, 0, 1.2]} scale={1.15} />
  </group>
);

/** Set 4: Mascot's Warm Cozy Living Room with Freshly-Mopped Gleaming Floor & Kicking Door */
const CozyMoppedLivingRoom3D: React.FC<{doorAngle: number; lightningBoost: number}> = ({
  doorAngle,
  lightningBoost,
}) => (
  <group>
    {/* Gleaming Freshly-Mopped Polished Hardwood Floor */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[16, 16]} />
      <meshPhysicalMaterial
        color="#b45309"
        roughness={0.16}
        clearcoat={1.0}
        clearcoatRoughness={0.08}
      />
    </mesh>
    {/* Warm Cream Living Room Walls */}
    <mesh position={[0, 3.6, -4.5]} receiveShadow>
      <boxGeometry args={[16, 7.2, 0.4]} />
      <meshStandardMaterial color="#fef3c7" roughness={0.78} />
    </mesh>
    {/* Stormy Window showing outside night + lightning flashes */}
    <mesh position={[3.2, 3.4, -4.24]}>
      <boxGeometry args={[2.6, 2.2, 0.08]} />
      <meshBasicMaterial color={lightningBoost > 0.2 ? '#e0f2fe' : '#1e293b'} />
    </mesh>
    {/* Front Doorway on Left (Kicks wide open during Jumpscare!) */}
    <group position={[-3.2, 0, -4.2]}>
      <group rotation={[0, doorAngle, 0]}>
        <mesh position={[0.9, 2.1, 0]} castShadow>
          <boxGeometry args={[1.8, 4.2, 0.16]} />
          <meshStandardMaterial color="#78350f" roughness={0.55} />
        </mesh>
      </group>
    </group>
    {/* Cozy Sofa */}
    <group position={[1.4, 0, -1.8]}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[3.4, 0.85, 1.4]} />
        <meshStandardMaterial color="#0f766e" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.15, -0.52]} castShadow>
        <boxGeometry args={[3.4, 1.1, 0.38]} />
        <meshStandardMaterial color="#115e59" roughness={0.75} />
      </mesh>
    </group>
    <pointLight position={[0, 5.6, 1]} color="#fef08a" intensity={2.6} distance={16} />
  </group>
);

// ==================== CAMERA CONTROLLER ====================

const HorrorTownCameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();

  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    let pos: [number, number, number] = [0, 2.6, 7.2];
    let look: [number, number, number] = [0, 2.4, 0];
    let fov = 42;

    if (frame < CUTS.hookClownEnd) {
      // 0..61: Dramatic low-angle push-in on Balloon Clown & red balloon (full head headroom!)
      const t = Easing.out(Easing.cubic)(frame / CUTS.hookClownEnd);
      pos = [-0.45 + t * 0.45, 2.55 + t * 0.3, 7.8 - t * 1.1];
      look = [0, 2.75, 0];
      fov = 43 - t * 2;
    } else if (frame < CUTS.hookHockeyEnd) {
      // 62..125: Whip-cut to Hockey Mask giant on misty porch (full mask + sugar jar!)
      const t = (frame - CUTS.hookClownEnd) / (CUTS.hookHockeyEnd - CUTS.hookClownEnd);
      pos = [1.4 - t * 0.8, 3.05, 7.6 - t * 0.9];
      look = [0, 2.85, -0.8];
      fov = 43;
    } else if (frame < CUTS.hookGhostEnd) {
      // 126..191: Whip-cut to Cloaked Ghost waving with coffee!
      const t = (frame - CUTS.hookHockeyEnd) / (CUTS.hookGhostEnd - CUTS.hookHockeyEnd);
      pos = [-1.1 + t * 0.9, 3.1, 7.5 - t * 0.8];
      look = [0, 2.85, -0.8];
      fov = 43;
    } else if (frame < CUTS.clownStreetEnd) {
      // Scene 2: Low-angle dolly glide past Timmy at the storm drain
      const t = (frame - CUTS.hookGhostEnd) / (CUTS.clownStreetEnd - CUTS.hookGhostEnd);
      pos = [-1.8 + t * 3.4, 2.45, 8.2 - t * 1.4];
      look = [0.2, 2.3, 0];
      fov = 43;
    } else if (frame < CUTS.storeEnd) {
      // Scene 3: Midnight Convenience Store smooth pan from Doll to Vampire
      const t = (frame - CUTS.clownStreetEnd) / (CUTS.storeEnd - CUTS.clownStreetEnd);
      const ease = Easing.inOut(Easing.cubic)(t);
      pos = [-2.2 + ease * 4.4, 2.75, 7.2 - ease * 0.6];
      look = [-0.6 + ease * 1.4, 2.3, -0.4];
      fov = 43;
    } else if (frame < CUTS.porchEnd) {
      // Scene 4: Suburban Porch gentle crane push-in
      const t = (frame - CUTS.storeEnd) / (CUTS.porchEnd - CUTS.storeEnd);
      pos = [-1.6 + t * 2.8, 3.3 - t * 0.45, 8.0 - t * 1.3];
      look = [0, 2.45, -1.2];
      fov = 43;
    } else if (frame < CUTS.exceptMeEnd) {
      // Scene 5A: "Except me." snappy dolly-in onto sunglasses (music keeps pumping!)
      const zt = interpolate(frame, [L05.startFrame, CUTS.exceptMeEnd - 1], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
      pos = [0.35 - zt * 0.35, 2.85 - zt * 0.15, 6.8 - zt * 2.1];
      look = [0, 2.55, -0.4];
      fov = 42 - zt * 7;
    } else if (frame < CUTS.normalRelaxEnd) {
      // Scene 5B: Cozy pull-back as Mascot sips tea
      const t = (frame - CUTS.exceptMeEnd) / (CUTS.normalRelaxEnd - CUTS.exceptMeEnd);
      pos = [-0.6 + t * 1.2, 2.85, 7.2];
      look = [0.2, 2.35, -0.4];
      fov = 43;
    } else if (frame < CUTS.tiptoeStartFrame) {
      // Scene 6: Door kick jumpscare shake -> Mascot holds up Mop -> floor glance!
      const shake =
        frame >= CUTS.doorKickFrame && frame < CUTS.doorKickFrame + 14
          ? Math.sin(frame * 2.4) * 0.18 * (1 - (frame - CUTS.doorKickFrame) / 14)
          : 0;
      if (frame < CUTS.mopRevealFrame) {
        pos = [0.6 + shake, 3.05 + shake * 0.5, 8.6];
        look = [-0.5, 2.3, -1.2];
        fov = 45;
      } else {
        const t = (frame - CUTS.mopRevealFrame) / (CUTS.tiptoeStartFrame - CUTS.mopRevealFrame);
        pos = [1.2 - t * 0.5, 2.85 - t * 0.3, 6.8];
        look = [0.4, 2.05 - t * 0.45, 0];
        fov = 42;
      }
    } else {
      // Scene 7: Monsters tiptoe back in shame -> Mascot hero close-up!
      const t = (frame - CUTS.tiptoeStartFrame) / (CUTS.total - CUTS.tiptoeStartFrame);
      const ease = Easing.out(Easing.cubic)(t);
      pos = [0.8 + ease * 0.6, 2.8, 7.8 - ease * 1.6];
      look = [0.1 + ease * 0.6, 2.45, -0.4];
      fov = 43 - ease * 4;
    }

    cam.position.set(pos[0], pos[1], pos[2]);
    cam.fov = fov;
    cam.updateProjectionMatrix();
    cam.lookAt(look[0], look[1], look[2]);
  }, [camera, frame]);

  return null;
};

// ==================== MAIN 3D WORLD ====================

const HorrorTownWorld3D: React.FC<{lightningBoost: number}> = ({lightningBoost}) => {
  const frame = useCurrentFrame();
  const mouthAny = getMouthOpen(frame);
  const mouthMascot = getMouthOpen(frame, 'mascot');

  const inHookClown = frame < CUTS.hookClownEnd;
  const inHookHockey = frame >= CUTS.hookClownEnd && frame < CUTS.hookHockeyEnd;
  const inHookGhost = frame >= CUTS.hookHockeyEnd && frame < CUTS.hookGhostEnd;
  const inClownStreet = frame >= CUTS.hookGhostEnd && frame < CUTS.clownStreetEnd;
  const inStore = frame >= CUTS.clownStreetEnd && frame < CUTS.storeEnd;
  const inPorch = frame >= CUTS.storeEnd && frame < CUTS.porchEnd;
  const inLivingRoom = frame >= CUTS.porchEnd;

  const doorAngle =
    frame >= CUTS.doorKickFrame
      ? interpolate(frame, [CUTS.doorKickFrame, CUTS.doorKickFrame + 10], [0, -1.65], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.back(1.5)),
        })
      : 0;

  const tiptoeBackZ =
    frame >= CUTS.tiptoeStartFrame
      ? interpolate(frame, [CUTS.tiptoeStartFrame, CUTS.total - 1], [-1.2, -4.1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : frame >= CUTS.doorKickFrame
        ? interpolate(frame, [CUTS.doorKickFrame, CUTS.doorKickFrame + 22], [-3.8, -1.2], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.cubic),
          })
        : -3.8;

  const clownHookZ = inHookClown
    ? interpolate(frame, [0, CUTS.hookClownEnd - 1], [-0.9, 0.25], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  const ghostWalkX = inClownStreet
    ? interpolate(frame, [CUTS.hookGhostEnd, CUTS.clownStreetEnd - 1], [3.8, 1.35], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 2.1;

  const tiptoeBob =
    frame >= CUTS.tiptoeStartFrame ? Math.abs(Math.sin(frame * 0.32)) * 0.1 : 0;

  return (
    <>
      <HorrorTownCameraRig />
      <ArtisticCinemaLightingV13
        preset={inLivingRoom ? 'goldenDay' : 'neonPhonkNight'}
        exposure={inLivingRoom ? 1.05 : 0.98 + lightningBoost * 0.35}
      />
      <ArtisticSkyDomeV13 mood={inLivingRoom ? 'goldenDay' : 'neonPhonkNight'} />

      {/* HOOK 1 & SCENE 2: MISTY STREET + BALLOON CLOWN */}
      {(inHookClown || inClownStreet) && (
        <>
          <MistyHorrorStreet3D lightningBoost={lightningBoost} />
          <GroundedShadow position={[-0.4, 0, clownHookZ]} radius={1.1} />
          <ModernRobloxCharacter
            {...CLOWN_PROPS}
            position={[-0.4, 0, clownHookZ]}
            rotation={[0, 0.14, 0]}
            pose={inHookClown ? 'glitchTwitch' : 'dramaticPoint'}
            mood="laugh"
            mouthOpen={mouthAny}
            headLookAtPitch={inHookClown ? -0.1 : 0}
            headLookAtYaw={inHookClown ? Math.sin(frame * 0.12) * 0.18 : 0.15}
            smoothPhysics
            autoBlink
            boneProps={{
              headTop: <ClownSculpt3D />,
              rightHand: <RedBalloonProp3D />,
            }}
            rightHandGrip="pointForward"
          />
          {inClownStreet && (
            <ModernRobloxCharacter
              {...GHOST_PROPS}
              position={[ghostWalkX, 0, -0.7]}
              rotation={[0, -0.85, 0]}
              pose="walk"
              mood="neutral"
              smoothPhysics
              boneProps={{
                headTop: <GhostScreamMask3D />,
                rightHand: <RedBalloonProp3D />,
              }}
              rightHandGrip="pointForward"
            />
          )}
        </>
      )}

      {/* HOOK 2 & SCENE 4: MISTY PORCH + HOCKEY MASK + CLOAKED GHOST */}
      {(inHookHockey || inHookGhost || inPorch) && (
        <>
          <SuburbanPorch3D />
          {(inHookHockey || inPorch) && (
            <ModernRobloxCharacter
              {...HOCKEY_PROPS}
              position={inHookHockey ? [0, 0.5, -1.0] : [-1.4, 0.5, -1.2]}
              rotation={[
                0,
                inHookHockey
                  ? interpolate(frame, [CUTS.hookClownEnd, CUTS.hookHockeyEnd - 1], [0.55, 0.08], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    })
                  : 0.2,
                0,
              ]}
              pose={inHookHockey ? 'point' : 'wave'}
              mood="deadpan"
              mouthOpen={mouthAny}
              smoothPhysics
              boneProps={{
                headTop: <HockeyMask3D />,
                rightHand: <SugarJarProp3D />,
              }}
              rightHandGrip="uprightCup"
            />
          )}
          {(inHookGhost || inPorch) && (
            <ModernRobloxCharacter
              {...GHOST_PROPS}
              position={inHookGhost ? [0, 0.5, -1.0] : [1.8, 0.5, -1.2]}
              rotation={[0, inHookGhost ? -0.05 : -0.26, 0]}
              pose={inHookGhost ? 'wave' : 'leanScroll'}
              mood="neutral"
              mouthOpen={mouthAny}
              smoothPhysics
              boneProps={{
                headTop: <GhostScreamMask3D />,
                rightHand: <CoffeeCupProp3D />,
              }}
              rightHandGrip="uprightCup"
            />
          )}
        </>
      )}

      {/* SCENE 3: MIDNIGHT CONVENIENCE STORE (DOLL + VAMPIRE) */}
      {inStore && (
        <>
          <MidnightStore3D />
          <ModernRobloxCharacter
            {...DOLL_PROPS}
            position={[-1.4, 0, 0.2]}
            rotation={[0, 0.28, 0]}
            pose="dramaticPoint"
            mood="angry"
            mouthOpen={mouthAny}
            headLookAtYaw={Math.sin(frame * 0.22) * 0.26}
            smoothPhysics
            autoBlink
            boneProps={{headTop: <DollBraids3D />}}
          />
          <ModernRobloxCharacter
            {...VAMPIRE_PROPS}
            position={[1.9, 0, -0.4]}
            rotation={[0, -0.25, 0]}
            pose="sipCoffee"
            mood="chill"
            mouthOpen={mouthAny * 0.3}
            smoothPhysics
            autoBlink
            boneProps={{
              headTop: <VampireCollar3D />,
              rightHand: <CoffeeCupProp3D />,
            }}
            rightHandGrip="uprightCup"
          />
        </>
      )}

      {/* SCENE 5–7: COZY LIVING ROOM + MASCOT + JUMPSCARE + MOP PAYOFF */}
      {inLivingRoom && (
        <>
          <CozyMoppedLivingRoom3D doorAngle={doorAngle} lightningBoost={lightningBoost} />
          {/* Channel Mascot on Sofa / Standing with Mop */}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[1.35, frame < CUTS.normalRelaxEnd ? 0.35 : 0, frame < CUTS.normalRelaxEnd ? -0.9 : 0.2]}
            rotation={[0, -0.22, 0]}
            pose={
              frame < CUTS.exceptMeEnd
                ? 'smugFold'
                : frame < CUTS.normalRelaxEnd
                  ? 'sipCoffee'
                  : frame >= CUTS.tiptoeStartFrame
                    ? 'winkIdle'
                    : frame >= CUTS.mopRevealFrame
                      ? 'dramaticPoint'
                      : 'smugFold'
            }
            mood={frame >= CUTS.tiptoeStartFrame ? 'smug' : 'chill'}
            mouthOpen={mouthMascot}
            winkRightEye={frame >= CUTS.tiptoeStartFrame + 95}
            smoothPhysics
            autoBlink
            boneProps={{
              rightHand:
                frame >= CUTS.mopRevealFrame ? (
                  <MopProp3D />
                ) : (
                  <TurkishTeaGlassMeta3D scale={1.15} />
                ),
            }}
            rightHandGrip="uprightCup"
          />

          {/* Jumpscare Monsters bursting through kicked door -> cowering & tiptoeing back in shame! */}
          {frame >= CUTS.doorKickFrame && (
            <>
              <ModernRobloxCharacter
                {...HOCKEY_PROPS}
                position={[-2.2, tiptoeBob, tiptoeBackZ]}
                rotation={[0, frame >= CUTS.tiptoeStartFrame ? 0.15 : 0.35, 0]}
                pose={
                  frame < CUTS.doorKickFrame + 22
                    ? 'run'
                    : frame < CUTS.mopRevealFrame
                      ? 'slamWindup'
                      : 'cower'
                }
                mood={frame < CUTS.mopRevealFrame ? 'angry' : 'shocked'}
                smoothPhysics
                boneProps={{headTop: <HockeyMask3D />}}
              />
              <ModernRobloxCharacter
                {...CLOWN_PROPS}
                position={[-0.8, tiptoeBob * 0.85, tiptoeBackZ - 0.7]}
                rotation={[0, frame >= CUTS.tiptoeStartFrame ? 0.1 : 0.25, 0]}
                pose={
                  frame < CUTS.doorKickFrame + 22
                    ? 'run'
                    : frame < CUTS.mopRevealFrame
                      ? 'crowdCheer'
                      : 'recoil'
                }
                mood={frame < CUTS.mopRevealFrame ? 'laugh' : 'shocked'}
                smoothPhysics
                boneProps={{
                  headTop: <ClownSculpt3D />,
                  rightHand: <RedBalloonProp3D />,
                }}
                rightHandGrip="pointForward"
              />
            </>
          )}
        </>
      )}
    </>
  );
};

// ==================== MAIN COMPOSITION ====================

export const InThisTownHorrorTown: React.FC = () => {
  const frame = useCurrentFrame();

  // Sharp lightning flash on Frame 0..10 and Frame 80..86 for scroll-stopping impact
  const lightningBoost =
    frame < 10
      ? interpolate(frame, [0, 10], [1, 0], {extrapolateRight: 'clamp'})
      : frame >= 80 && frame <= 87
        ? interpolate(frame, [80, 87], [0.7, 0], {extrapolateRight: 'clamp'})
        : frame >= CUTS.doorKickFrame && frame <= CUTS.doorKickFrame + 7
          ? interpolate(frame, [CUTS.doorKickFrame, CUTS.doorKickFrame + 7], [0.8, 0], {
              extrapolateRight: 'clamp',
            })
          : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#020617'}}>
      {/* Continuous Spooky-Comedy BGM (NEVER cuts out or drops to 0!) */}
      <Audio src={staticFile('audio/horror_town/bgm_horror.wav')} volume={0.25} />

      {/* Voiceover Lines */}
      {LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={Math.max(1, line.endFrame - line.startFrame + 1)}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Frame 0 Lightning + Thunder Crack Hook */}
      <Sequence from={0} durationInFrames={78}>
        <Audio src={staticFile('audio/horror_town/sfx_thunder.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={CUTS.hookClownEnd} durationInFrames={20}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.4} />
      </Sequence>
      <Sequence from={CUTS.hookHockeyEnd} durationInFrames={20}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.4} />
      </Sequence>
      <Sequence from={CUTS.porchEnd} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.78} />
      </Sequence>
      <Sequence from={CUTS.doorKickFrame} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.9} />
      </Sequence>
      <Sequence from={CUTS.tiptoeStartFrame} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.76} />
      </Sequence>

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 42, near: 0.03, far: 2500, position: [0, 2.4, 6.2]}}
      >
        <HorrorTownWorld3D lightningBoost={lightningBoost} />
      </ThreeCanvas>

      <CinemaLookOverlayV13 mood={frame >= CUTS.porchEnd ? 'goldenDay' : 'neonPhonkNight'} />

      {/* Speed lines during door-kick jumpscare */}
      {frame >= CUTS.doorKickFrame && frame < CUTS.mopRevealFrame && (
        <MangaSpeedLines mode="radial" color="#ef4444" opacity={0.35} />
      )}

      {/* Word-by-Word Viral Subtitles */}
      <ViralCaptions lines={LINES} maxWordsPerChunk={2} bottom="24%" locale="en-US" />

      {/* Lightning Flash Overlay */}
      {lightningBoost > 0.02 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#e0f2fe',
            opacity: lightningBoost * 0.45,
            pointerEvents: 'none',
            zIndex: 70,
          }}
        />
      )}

      <ChromaticImpactOverlay
        impactFrames={[0, CUTS.hookClownEnd, CUTS.hookHockeyEnd, CUTS.porchEnd, CUTS.doorKickFrame]}
        durationFrames={6}
      />
    </AbsoluteFill>
  );
};
