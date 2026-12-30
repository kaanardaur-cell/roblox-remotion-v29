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
import manifestJson from '../../public/audio/messi_town_v16/manifest.json';
import voRmsJson from '../../public/audio/messi_town_v16/vo_rms.json';
import phonkRmsJson from '../../public/audio/messi_town_v16/phonk_rms.json';
import {SFX_FILES} from '../audio/SFXRegistry';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {
  ModernRobloxCharacter,
  type ModernRobloxCharacterProps,
} from '../components/ModernRobloxCharacter';
import {ArtisticCinemaLightingV13} from '../lighting/ArtisticCinemaLightingV13';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {ArtisticSkyDomeV13} from '../locations/ArtisticSkyDomeV13';
import {CinemaLookOverlayV13} from '../locations/ArtisticWorldAssetsV13';
import {LivingSuburbanTownV14} from '../locations/LivingSuburbanTownV14';
import {
  ArgentinaStreetBanner3D,
  GiantGoldenWorldCupStatue3D,
  MessiBarberShopV16,
  TownSoccerStadiumV16,
} from '../locations/TownMessiStadiumV16';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions, type ViralCaptionLine} from '../vfx/ViralCaptionEngine';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';

interface MessiManifestLine extends ViralCaptionLine {
  file: string;
  durationSec: number;
  frames60: number;
}

interface HussEvent {
  startFrame: number;
  endFrame: number;
  afterLine: string;
}

interface SiuuuEvent {
  startFrame: number;
  endFrame: number;
  label: string;
}

interface MessiManifest {
  fps: number;
  totalFrames: number;
  totalSec: number;
  phonkStartFrame: number;
  phonkEndFrame: number;
  siuuuEvents: SiuuuEvent[];
  lines: MessiManifestLine[];
  hussEvents: HussEvent[];
}

const MANIFEST = manifestJson as MessiManifest;
const VO_RMS = voRmsJson as Record<string, number[]>;
const PHONK_RMS = phonkRmsJson as number[];
const LINES = MANIFEST.lines;
const HUSS_EVENTS = MANIFEST.hussEvents;
const SIUUU_EVENTS = MANIFEST.siuuuEvents;

export const IN_THIS_TOWN_EVERYONE_MESSI_DURATION = MANIFEST.totalFrames;

const byId = (id: string) => LINES.find((l) => l.id === id) ?? LINES[0];

const S00 = byId('siuuu_00');
const L02 = byId('vo_02');
const L03 = byId('vo_03');
const L04 = byId('vo_04');
const L05 = byId('vo_05');
const L06 = byId('vo_06');
const S02 = byId('siuuu_02');
const L07 = byId('vo_07');

const CUTS = {
  siuuu1End: S00.endFrame + 1,
  chaseEnd: L03.startFrame,
  barberEnd: L04.startFrame,
  statueEnd: L05.startFrame,
  redCardEnd: L06.startFrame,
  siuuu2Start: S02.startFrame,
  siuuu2End: S02.endFrame + 1,
  ctaStart: L07.startFrame,
  total: MANIFEST.totalFrames,
};

function getMouthOpen(frame: number, speakerFilter?: 'narrator' | 'mascot'): number {
  for (const line of LINES) {
    if (speakerFilter && line.speaker !== speakerFilter) continue;
    if (frame >= line.startFrame && frame <= line.endFrame) {
      const arr = VO_RMS[line.id];
      if (!arr || arr.length === 0) return 0.4;
      const idx = Math.min(arr.length - 1, Math.max(0, frame - line.startFrame));
      return arr[idx] ?? 0;
    }
  }
  return 0;
}

// ==================== CUSTOM FOOTBALL & MESSI 3D PROPS (TIGHTLY BONE-LOCKED) ====================

/** Gleaming Handheld 3D Golden Ballon d'Or Trophy */
const BallonDorProp3D: React.FC = () => (
  <group position={[0, 0.04, 0.04]}>
    <mesh position={[0, -0.14, 0]} castShadow>
      <cylinderGeometry args={[0.16, 0.2, 0.22, 10]} />
      <meshStandardMaterial color="#1e293b" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.14, 0]} castShadow>
      <sphereGeometry args={[0.24, 14, 12]} />
      <meshStandardMaterial color="#facc15" metalness={0.92} roughness={0.14} />
    </mesh>
  </group>
);

/** Handheld 3D Golden World Cup Trophy */
const MiniWorldCupProp3D: React.FC = () => (
  <group position={[0, 0.06, 0.04]}>
    <mesh position={[0, -0.16, 0]}>
      <cylinderGeometry args={[0.12, 0.15, 0.14, 10]} />
      <meshStandardMaterial color="#15803d" roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.06, 0]} castShadow>
      <cylinderGeometry args={[0.11, 0.08, 0.36, 12]} />
      <meshStandardMaterial color="#facc15" metalness={0.92} roughness={0.15} />
    </mesh>
    <mesh position={[0, 0.3, 0]} castShadow>
      <sphereGeometry args={[0.16, 12, 10]} />
      <meshStandardMaterial color="#facc15" metalness={0.92} roughness={0.14} />
    </mesh>
  </group>
);

/** Classic White & Black Soccer Ball */
const SoccerBallProp3D: React.FC = () => (
  <group position={[0, 0.02, 0.04]}>
    <mesh castShadow>
      <sphereGeometry args={[0.26, 14, 12]} />
      <meshStandardMaterial color="#ffffff" roughness={0.42} />
    </mesh>
    {[
      [0, 0.24, 0],
      [0, -0.24, 0],
      [0.22, 0.04, 0.08],
      [-0.22, 0.04, 0.08],
      [0, 0.05, 0.24],
      [0, 0.05, -0.24],
    ].map(([px, py, pz], i) => (
      <mesh key={i} position={[px, py, pz]}>
        <sphereGeometry args={[0.085, 8, 6]} />
        <meshStandardMaterial color="#0f172a" roughness={0.55} />
      </mesh>
    ))}
  </group>
);

/** Waving 3D Argentina Sky-Blue & White Flag */
const ArgentinaFlagProp3D: React.FC = () => (
  <group position={[0, 0.16, 0.06]} rotation={[0.12, 0, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.032, 0.032, 1.3, 8]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.4} />
    </mesh>
    <mesh position={[0.42, 0.42, 0]}>
      <boxGeometry args={[0.84, 0.18, 0.03]} />
      <meshStandardMaterial color="#38bdf8" roughness={0.5} />
    </mesh>
    <mesh position={[0.42, 0.24, 0]}>
      <boxGeometry args={[0.84, 0.18, 0.03]} />
      <meshStandardMaterial color="#ffffff" roughness={0.5} />
    </mesh>
    <mesh position={[0.42, 0.06, 0]}>
      <boxGeometry args={[0.84, 0.18, 0.03]} />
      <meshStandardMaterial color="#38bdf8" roughness={0.5} />
    </mesh>
    <mesh position={[0.42, 0.24, 0.022]}>
      <sphereGeometry args={[0.06, 8, 8]} />
      <meshStandardMaterial color="#facc15" roughness={0.3} />
    </mesh>
  </group>
);

/** Oversized Glowing 3D Referee RED CARD angled broadly toward camera! */
const GiantRedCardProp3D: React.FC = () => (
  <group position={[0, 0.16, 0.06]} rotation={[0, 0.72, 0]}>
    <mesh castShadow>
      <boxGeometry args={[0.62, 0.88, 0.06]} />
      <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.75} roughness={0.26} />
    </mesh>
  </group>
);

/** Barber Electric Hair Clippers */
const ClippersProp3D: React.FC = () => (
  <group position={[0, 0.04, 0.06]}>
    <mesh castShadow>
      <boxGeometry args={[0.18, 0.42, 0.14]} />
      <meshStandardMaterial color="#0284c7" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.24, 0]}>
      <boxGeometry args={[0.2, 0.08, 0.06]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
    </mesh>
  </group>
);

/** Hilarious Glowing "#10" Shaved Patch Placed on Mascot's Hair in Barber Shop! */
const ShavedNumber10Badge3D: React.FC = () => (
  <group position={[0, 0.22, 0.35]}>
    <mesh castShadow>
      <boxGeometry args={[0.92, 0.42, 0.12]} />
      <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.45} />
    </mesh>
    <mesh position={[-0.22, 0, 0.08]}>
      <boxGeometry args={[0.1, 0.3, 0.06]} />
      <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={0.6} />
    </mesh>
    <mesh position={[0.16, 0, 0.08]}>
      <torusGeometry args={[0.12, 0.042, 8, 16]} />
      <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={0.6} />
    </mesh>
  </group>
);

/** Cartoon Impact Burst Stars when Mascot gets BONKED by a soccer ball or trophy! */
const BonkImpactBurst3D: React.FC<{position: [number, number, number]; elapsed: number}> = ({
  position,
  elapsed,
}) => {
  if (elapsed < 0 || elapsed > 28) return null;
  const t = elapsed / 28;
  return (
    <group position={position}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ang = (i * Math.PI * 2) / 6 + elapsed * 0.22;
        const r = 0.4 + t * 2.4;
        const sc = 0.34 * (1 - t * 0.7);
        return (
          <mesh
            key={i}
            position={[Math.cos(ang) * r, Math.sin(ang) * r * 0.8 + 0.2, Math.sin(ang * 2) * 0.4]}
            rotation={[elapsed * 0.3, elapsed * 0.4, i]}
            scale={sc}
          >
            <octahedronGeometry args={[1.0, 0]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#facc15' : '#ef4444'}
              emissive={i % 2 === 0 ? '#facc15' : '#ef4444'}
              emissiveIntensity={2.0}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/** Expanding Golden-Crimson Shockwave Burst Under Mascot's Feet on Both REAL "SIIIUUU!!" Landings! */
const SiuuuShockwave3D: React.FC<{position: [number, number, number]; elapsed: number}> = ({
  position,
  elapsed,
}) => {
  if (elapsed < 0 || elapsed > 42) return null;
  const sc = interpolate(elapsed, [0, 38], [0.5, 9.8], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const op = interpolate(elapsed, [0, 38], [0.95, 0], {extrapolateRight: 'clamp'});
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={sc}>
        <ringGeometry args={[0.78, 1.0, 32]} />
        <meshBasicMaterial color="#facc15" transparent opacity={op} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} scale={sc * 0.72}>
        <ringGeometry args={[0.8, 1.0, 32]} />
        <meshBasicMaterial color="#ef4444" transparent opacity={op} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/** Classic Cartoon Fight Dust Cloud + Spinning Golden Stars Over Barber Shop Dogpile! */
const CartoonDogpileCloud3D: React.FC<{position: [number, number, number]; elapsed: number}> = ({
  position,
  elapsed,
}) => {
  if (elapsed < 0) return null;
  const pop = interpolate(elapsed, [0, 12], [0.2, 1.0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.4)),
  });
  return (
    <group position={position} scale={pop}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ang = elapsed * 0.14 + (i * Math.PI * 2) / 6;
        const r = 1.05 + Math.sin(elapsed * 0.25 + i) * 0.25;
        const py = 0.2 + Math.abs(Math.sin(elapsed * 0.22 + i * 1.3)) * 0.85;
        const sc = 0.42 + Math.sin(elapsed * 0.3 + i * 2) * 0.12;
        return (
          <mesh key={i} position={[Math.cos(ang) * r, py, Math.sin(ang) * r]} scale={sc}>
            <dodecahedronGeometry args={[1.0, 0]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#f8fafc' : '#bae6fd'}
              roughness={0.9}
              transparent
              opacity={0.72}
            />
          </mesh>
        );
      })}
      {[0, 1, 2, 3, 4, 5].map((si) => {
        const cyc = ((elapsed * 0.055 + si * 0.17) % 1 + 1) % 1;
        const ang = si * 1.05 + elapsed * 0.08;
        const dist = 0.65 + cyc * 2.1;
        const sy = 0.6 + Math.sin(cyc * Math.PI) * 1.9;
        const col = si % 2 === 0 ? '#facc15' : '#38bdf8';
        return (
          <mesh
            key={`st_${si}`}
            position={[Math.cos(ang) * dist, sy, Math.sin(ang) * dist]}
            rotation={[elapsed * 0.25 + si, elapsed * 0.3, si]}
            scale={0.28 * (1 - cyc * 0.4)}
          >
            <octahedronGeometry args={[1.0, 0]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.6} />
          </mesh>
        );
      })}
    </group>
  );
};

// ==================== DIVERSE ARGENTINA #10 MESSI FAN CAST PRESETS ====================

const MESSI_GUY_A: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'messiJersey',
  headwear: 'shortQuiff',
  primaryColor: '#ffffff',
  secondaryColor: '#0f172a',
  accentColor: '#38bdf8',
  skinColor: '#F2CCA8',
};

const MESSI_GUY_B: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'messiJersey',
  headwear: 'backwardsCap',
  primaryColor: '#ffffff',
  secondaryColor: '#0f172a',
  accentColor: '#38bdf8',
  skinColor: '#5C3824',
};

const MESSI_GUY_C: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'messiJersey',
  headwear: 'headphonesQuiff',
  primaryColor: '#ffffff',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  skinColor: '#E5B48B',
};

const MESSI_GIRL_A: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'messiJersey',
  headwear: 'longWavyHair',
  hairColor: '#1f1612',
  feminineFace: true,
  primaryColor: '#ffffff',
  secondaryColor: '#0f172a',
  accentColor: '#38bdf8',
  skinColor: '#6E442C',
};

const MESSI_GIRL_B: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'messiJersey',
  headwear: 'highPonytail',
  hairColor: '#eab308',
  feminineFace: true,
  primaryColor: '#ffffff',
  secondaryColor: '#0f172a',
  accentColor: '#38bdf8',
  skinColor: '#F3C9A6',
};

const MESSI_GIRL_C: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'messiJersey',
  headwear: 'shoulderBob',
  hairColor: '#18181b',
  feminineFace: true,
  primaryColor: '#ffffff',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  skinColor: '#8D5A3C',
};

const MESSI_GRANDMA: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'messiJersey',
  headwear: 'grandmaBun',
  feminineFace: true,
  primaryColor: '#ffffff',
  secondaryColor: '#0f172a',
  accentColor: '#38bdf8',
  skinColor: '#F3C9A6',
};

const MESSI_MAYOR: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'mayorTux',
  headwear: 'goldenCrown',
  primaryColor: '#0284c7',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  skinColor: '#6E442C',
};

const REFEREE_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'refereeKit',
  headwear: 'shortQuiff',
  primaryColor: '#ffffff',
  secondaryColor: '#0f172a',
  accentColor: '#ef4444',
  skinColor: '#5C3824',
};

// ==================== DYNAMIC CAMERA CONTROLLER ====================

const MessiTownCameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const phonkBeat = PHONK_RMS[Math.min(PHONK_RMS.length - 1, Math.max(0, frame))] ?? 0;

  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    let pos: [number, number, number] = [0, 5.4, 15.0];
    let look: [number, number, number] = [0, 2.4, -4.0];
    let fov = 58;

    if (frame < CUTS.chaseEnd) {
      // Scene 1:
      // Beat A (0..siuuu1End): Crisp front punch-in on iconic wide-arm CR7 "SIIIUUU!!" jump-spin!
      // Beat B (siuuu1End..chaseEnd): Multi-angle ambush & soccer-ball face-bonk + flying dive tackles!
      if (frame < CUTS.siuuu1End) {
        const landImpact =
          frame >= 44 && frame < 58
            ? Math.sin((frame - 44) * 2.8) * (1 - (frame - 44) / 14) * 0.25
            : 0;
        const zoomT = interpolate(frame, [0, 48], [0, 1], {extrapolateRight: 'clamp'});
        pos = [
          interpolate(zoomT, [0, 1], [1.2, 0]) + landImpact,
          interpolate(zoomT, [0, 1], [3.6, 3.2]) + landImpact,
          -12.0 + interpolate(zoomT, [0, 1], [9.6, 7.8]),
        ];
        look = [0, 2.45, -12.0];
        fov = 56;
      } else {
        const atkFrame = frame - CUTS.siuuu1End;
        const bonkShake =
          atkFrame >= 28 && atkFrame < 42
            ? Math.sin((atkFrame - 28) * 3.1) * (1 - (atkFrame - 28) / 14) * 0.34
            : 0;
        const t = atkFrame / (CUTS.chaseEnd - CUTS.siuuu1End);
        const mascotZ = interpolate(t, [0, 1], [-12.0, 4.5]);
        pos = [Math.sin(t * Math.PI * 1.4) * 2.1 + bonkShake, 5.4 + bonkShake * 0.8, mascotZ + 11.4];
        look = [0, 2.3, mascotZ - 2.6];
        fov = 60;
      }
    } else if (frame < CUTS.barberEnd) {
      // Scene 2: 3D Messi Barber Shop — Wide elevated view so Mascot + #10 badge + 5 Ballon d'Or attackers are 100% clear!
      const b = frame - CUTS.chaseEnd;
      const zoomIn = interpolate(b, [68, 118], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
      const shakeX = b >= 104 ? Math.sin(b * 2.0) * 0.14 : 0;
      const shakeY = b >= 104 ? Math.cos(b * 2.4) * 0.12 : 0;
      pos = [
        interpolate(zoomIn, [0, 1], [-2.2, 0.2]) + shakeX,
        interpolate(zoomIn, [0, 1], [3.8, 5.9]) + shakeY,
        interpolate(zoomIn, [0, 1], [1.4, 5.9]),
      ];
      look = [
        0,
        interpolate(zoomIn, [0, 1], [2.6, 1.45]),
        interpolate(zoomIn, [0, 1], [-4.6, -2.1]),
      ];
      fov = interpolate(zoomIn, [0, 1], [54, 59]);
    } else if (frame < CUTS.statueEnd) {
      // Scene 3 (HUSS PHONK!): Full unobstructed 50-Foot Golden World Cup Statue + Grandma Flag Ambush!
      const t = (frame - CUTS.barberEnd) / (CUTS.statueEnd - CUTS.barberEnd);
      const bonkF = frame - (CUTS.barberEnd + 145);
      const hitShake = bonkF >= 0 && bonkF < 12 ? Math.sin(bonkF * 3.0) * 0.22 : 0;
      pos = [interpolate(t, [0, 1], [-2.8, 2.4]) + hitShake, 3.6 + t * 2.2 + phonkBeat * 0.16, 8.6 - t * 1.4];
      look = [0, 4.6 + t * 2.6, -10.0];
      fov = 62 - phonkBeat * 3.5;
    } else if (frame < CUTS.redCardEnd) {
      // Scene 4 (HUSS PHONK!): Stadium Referee Giant Red Card + Dual Side-Tackle Ambush!
      const t = (frame - CUTS.statueEnd) / (CUTS.redCardEnd - CUTS.statueEnd);
      pos = [interpolate(t, [0, 1], [2.5, -1.6]), 4.1 + phonkBeat * 0.12, 5.6 - t * 0.9];
      look = [0, 2.4, -4.2];
      fov = 58 - phonkBeat * 3.2;
    } else if (frame < CUTS.ctaStart) {
      // Scene 5A+5B: Dead-serious zoom-in -> FULL UNCUT REAL "SIIIUUU!!" #2 Jump-Spin in Center Circle!
      const s2Elapsed = frame - CUTS.siuuu2Start;
      const inS2 = frame >= CUTS.siuuu2Start;
      const landShake =
        s2Elapsed >= 44 && s2Elapsed < 58
          ? Math.sin((s2Elapsed - 44) * 3.0) * (1 - (s2Elapsed - 44) / 14) * 0.34
          : 0;
      const tPre = interpolate(frame, [CUTS.redCardEnd, CUTS.siuuu2Start], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      pos = [
        (inS2 ? 0 : interpolate(tPre, [0, 1], [1.4, 0])) + landShake,
        (inS2 ? 3.4 : 3.2) + landShake,
        -3.5 + (inS2 ? 8.8 : interpolate(tPre, [0, 1], [7.2, 5.4])),
      ];
      look = [0, inS2 ? 2.75 : 2.6, -3.5];
      fov = inS2 ? 58 : 50;
    } else {
      // Scene 5C: ALL-OUT STADIUM SWARM & TACKLE CHAOS + Ronaldo (Comment) / Messi (Subscribe) Split CTA!
      const t = (frame - CUTS.ctaStart) / (CUTS.total - CUTS.ctaStart);
      const mascotZ = interpolate(t, [0, 1], [-3.5, 5.5]);
      const chaosShake = Math.sin(frame * 1.4) * 0.08;
      pos = [Math.sin(t * Math.PI * 1.5) * 1.8 + chaosShake, 5.1, mascotZ + 11.4];
      look = [0, 2.3, mascotZ - 2.2];
      fov = 60;
    }

    cam.position.set(pos[0], pos[1], pos[2]);
    cam.fov = fov;
    cam.updateProjectionMatrix();
    cam.lookAt(look[0], look[1], look[2]);
  }, [camera, frame, phonkBeat]);

  return null;
};

// ==================== MAIN 3D WORLD ====================

const MessiTownWorld3D: React.FC = () => {
  const frame = useCurrentFrame();
  const mouthAny = getMouthOpen(frame);
  const mouthMascot = getMouthOpen(frame, 'mascot');
  const phonkBeat = PHONK_RMS[Math.min(PHONK_RMS.length - 1, Math.max(0, frame))] ?? 0;

  const inScene1 = frame < CUTS.chaseEnd;
  const inSiuuu1 = frame < CUTS.siuuu1End;
  const inBarber = frame >= CUTS.chaseEnd && frame < CUTS.barberEnd;
  const inStatue = frame >= CUTS.barberEnd && frame < CUTS.statueEnd;
  const inRedCard = frame >= CUTS.statueEnd && frame < CUTS.redCardEnd;
  const inStadiumClimax = frame >= CUTS.redCardEnd && frame < CUTS.ctaStart;
  const inStadiumAttack = frame >= CUTS.ctaStart;

  // Authentic 3D CR7 "SIIIUUU!!" Jump + 180° Spin + Iconic Wide-Arm `siuuuLand` Stance!
  const evalSiuuuAnim = (localF: number) => {
    const jumpY =
      localF >= 10 && localF <= 44
        ? Math.sin(((localF - 10) / 34) * Math.PI) * 2.85
        : 0;
    const spinY = interpolate(localF, [12, 42], [Math.PI, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    const pose = localF < 10 ? 'cower' : localF < 44 ? 'cheerJump' : 'siuuuLand';
    return {jumpY, spinY, pose: pose as 'cower' | 'cheerJump' | 'siuuuLand', landedElapsed: localF - 44};
  };

  // ==================== SCENE 1: SIUUU -> IMMEDIATE MULTI-ANGLE ATTACK & FACE BONK! ====================
  const s1Anim = evalSiuuuAnim(frame);
  const s1AtkFrame = Math.max(0, frame - CUTS.siuuu1End);
  const s1T = Math.min(1, s1AtkFrame / Math.max(1, CUTS.chaseEnd - CUTS.siuuu1End));
  const mascot1Z = inSiuuu1 ? -12.0 : interpolate(s1T, [0, 1], [-12.0, 4.5]);
  // Zig-zag weaving left & right dodging diving tacklers & flying soccer balls!
  const mascot1X = inSiuuu1 ? 0 : Math.sin(s1AtkFrame * 0.065) * 1.9;
  const ball1BonkElapsed = s1AtkFrame - 28;
  const mascot1Bonked = !inSiuuu1 && ball1BonkElapsed >= 0 && ball1BonkElapsed < 22;

  // 3 Incoming Soccer Balls Fired Straight at Mascot from Left, Right & Front!
  const ballVolley1 = [
    {startF: 8, hitF: 28, sx: -7.5, sy: 2.2, sz: -10.5, directHit: true},
    {startF: 52, hitF: 82, sx: 7.5, sy: 2.8, sz: -6.5, directHit: false},
    {startF: 105, hitF: 138, sx: -6.8, sy: 2.6, sz: -2.0, directHit: false},
  ];

  // ==================== SCENE 2: BARBER SHOP BALLON D'OR BEATDOWN ====================
  const bFrame = Math.max(0, frame - CUTS.chaseEnd);
  const hasNumber10 = bFrame >= 36;
  const mascotBarberZ =
    bFrame < 66
      ? -4.6
      : interpolate(bFrame, [66, 98], [-4.6, -2.0], {
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.quad),
        });
  const mascotBarberFallAlpha = interpolate(bFrame, [98, 116], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.bounce),
  });
  const mascotBarberY = bFrame < 66 ? 0.34 : 0.56 * mascotBarberFallAlpha;
  const mascotBarberPitch = -1.32 * mascotBarberFallAlpha;
  const mascotBarberPose = bFrame < 66 ? 'sit' : bFrame < 98 ? 'recoil' : 'shocked';
  const barberCharge = interpolate(bFrame, [66, 106], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });

  // Wider clean attack ring (radius ~2.55) so Mascot + #10 badge + all 5 swinging Ballon d'Ors are 100% readable!
  const barberAttackers = [
    {props: MESSI_GUY_A, sx: 2.0, sz: -4.8, tx: 2.45, tz: -2.1, prop: 'clippers' as const, hitPose: 'slamWindup' as const},
    {props: MESSI_GIRL_A, sx: -5.4, sz: -3.6, tx: -2.5, tz: -2.1, prop: 'ballondor' as const, hitPose: 'karate' as const},
    {props: MESSI_GUY_B, sx: -4.2, sz: -6.4, tx: -1.75, tz: -4.3, prop: 'worldcup' as const, hitPose: 'blockSwat' as const},
    {props: MESSI_GIRL_B, sx: 4.6, sz: -6.2, tx: 1.8, tz: -4.3, prop: 'ballondor' as const, hitPose: 'karate' as const},
    {props: MESSI_GUY_C, sx: -4.4, sz: 0.6, tx: -2.1, tz: 0.1, prop: 'ballondor' as const, hitPose: 'slamWindup' as const},
  ];

  // ==================== SCENE 3: STATUE + GRANDMA FLAG AMBUSH! ====================
  const stRel = Math.max(0, frame - CUTS.barberEnd);
  const grandmaAmbushT = interpolate(stRel, [88, 148], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });
  const statueBonkElapsed = stRel - 145;

  // ==================== SCENE 4: REFEREE RED CARD + DUAL SIDE TACKLE AMBUSH! ====================
  const rcRel = Math.max(0, frame - CUTS.statueEnd);
  const rcLungeT = interpolate(rcRel, [90, 165], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });
  const mascotRcHopY =
    rcRel >= 135 && rcRel <= 170 ? Math.sin(((rcRel - 135) / 35) * Math.PI) * 1.45 : 0;

  // ==================== SCENE 5: CLIMAX SIUUU #2 + ALL-OUT STADIUM SWARM ATTACK! ====================
  const s2Anim = evalSiuuuAnim(Math.max(0, frame - CUTS.siuuu2Start));
  const finAtkFrame = Math.max(0, frame - CUTS.ctaStart);
  const finT = Math.min(1, finAtkFrame / Math.max(1, CUTS.total - CUTS.ctaStart));
  const stadiumZ = inStadiumAttack ? interpolate(finT, [0, 1], [-3.5, 5.5]) : -3.5;
  const stadiumX = inStadiumAttack ? Math.sin(finAtkFrame * 0.085) * 2.0 : 0;
  const finBonkElapsed = finAtkFrame - 58;
  const mascotFinBonked = inStadiumAttack && finBonkElapsed >= 0 && finBonkElapsed < 18;

  const renderMessiProp = (kind: 'ballondor' | 'worldcup' | 'flag' | 'ball' | 'clippers') =>
    kind === 'ballondor' ? (
      <BallonDorProp3D />
    ) : kind === 'worldcup' ? (
      <MiniWorldCupProp3D />
    ) : kind === 'flag' ? (
      <ArgentinaFlagProp3D />
    ) : kind === 'clippers' ? (
      <ClippersProp3D />
    ) : (
      <SoccerBallProp3D />
    );

  return (
    <>
      <MessiTownCameraRig />
      <ArtisticCinemaLightingV13 preset="goldenDay" exposure={inBarber ? 1.12 : 1.06} />
      <ArtisticSkyDomeV13 mood="goldenDay" />

      {/* Environment Switching (Single clean overhead street banner at z=-22 — ZERO double overlap!) */}
      {inBarber ? (
        <MessiBarberShopV16 />
      ) : inRedCard || inStadiumClimax || inStadiumAttack ? (
        <TownSoccerStadiumV16 />
      ) : (
        <>
          <LivingSuburbanTownV14 />
          {!inStatue && <ArgentinaStreetBanner3D position={[0, 0, -22]} />}
        </>
      )}

      {/* ==================== SCENE 1: OPENING WIDE-ARM "SIIIUUU!!" -> MULTI-SIDE ATTACK! ==================== */}
      {inScene1 && (
        <>
          <GroundedShadow position={[mascot1X, 0, mascot1Z]} radius={1.15} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[mascot1X, inSiuuu1 ? s1Anim.jumpY : 0, mascot1Z]}
            rotation={[0, inSiuuu1 ? s1Anim.spinY : Math.sin(s1AtkFrame * 0.065) * 0.35, 0]}
            pose={inSiuuu1 ? s1Anim.pose : mascot1Bonked ? 'recoil' : 'run'}
            autoGaitSpeed={inSiuuu1 || mascot1Bonked ? 0 : 7.6}
            mood={inSiuuu1 ? 'laugh' : 'shocked'}
            headLookAtYaw={inSiuuu1 ? 0 : Math.sin(frame * 0.14) * 0.65}
            mouthOpen={mouthMascot || mouthAny}
            smoothPhysics
          />
          {inSiuuu1 && s1Anim.landedElapsed >= 0 && (
            <SiuuuShockwave3D position={[0, 0.08, -12.0]} elapsed={s1Anim.landedElapsed} />
          )}
          {!inSiuuu1 && ball1BonkElapsed >= 0 && (
            <BonkImpactBurst3D position={[mascot1X, 3.1, mascot1Z]} elapsed={ball1BonkElapsed} />
          )}

          {/* Incoming Soccer Ball Volley Fired Directly at Mascot! */}
          {!inSiuuu1 &&
            ballVolley1.map((bv, idx) => {
              if (s1AtkFrame < bv.startF || s1AtkFrame > bv.hitF + 24) return null;
              const p = interpolate(s1AtkFrame, [bv.startF, bv.hitF], [0, 1], {extrapolateRight: 'clamp'});
              const bounced = s1AtkFrame > bv.hitF;
              const bT = bounced ? (s1AtkFrame - bv.hitF) / 24 : 0;
              const bx = bounced ? mascot1X + (idx % 2 === 0 ? 4.5 : -4.5) * bT : interpolate(p, [0, 1], [bv.sx, mascot1X]);
              const by = bounced
                ? 2.8 + Math.sin(bT * Math.PI) * 2.5
                : interpolate(p, [0, 1], [bv.sy, 2.9]) + Math.sin(p * Math.PI) * 1.1;
              const bz = bounced ? mascot1Z + 4.0 * bT : interpolate(p, [0, 1], [bv.sz, mascot1Z]);
              return (
                <group key={`bv1_${idx}`} position={[bx, by, bz]} rotation={[s1AtkFrame * 0.35, s1AtkFrame * 0.25, 0]} scale={1.35}>
                  <SoccerBallProp3D />
                </group>
              );
            })}

          {/* Attackers Swarming & Lunging From BOTH Sides (Dive Tackles, Dropkicks, Swinging Trophies — NOT just jogging!) */}
          {[
            {
              props: MESSI_GUY_A,
              sx: -5.4,
              sz: -13.6,
              side: -1,
              dz: -1.8,
              attackPose: 'tackleDive' as const,
              diveWindow: [44, 105] as const,
              prop: 'ballondor' as const,
            },
            {
              props: MESSI_GIRL_A,
              sx: 5.4,
              sz: -13.8,
              side: 1,
              dz: -2.0,
              attackPose: 'chaseSwingTool' as const,
              diveWindow: [0, 999] as const,
              prop: 'worldcup' as const,
            },
            {
              props: MESSI_GUY_B,
              sx: -5.0,
              sz: -16.2,
              side: -1,
              dz: -3.8,
              attackPose: 'dropkick' as const,
              diveWindow: [95, 165] as const,
              prop: 'flag' as const,
            },
            {
              props: MESSI_GIRL_B,
              sx: 5.2,
              sz: -16.6,
              side: 1,
              dz: -4.2,
              attackPose: 'chaseSwingTool' as const,
              diveWindow: [0, 999] as const,
              prop: 'ballondor' as const,
            },
            {
              props: MESSI_GRANDMA,
              sx: -4.2,
              sz: -18.8,
              side: -1,
              dz: -5.8,
              attackPose: 'chaseSwingTool' as const,
              diveWindow: [0, 999] as const,
              prop: 'flag' as const,
            },
            {
              props: MESSI_GUY_C,
              sx: 4.2,
              sz: -19.2,
              side: 1,
              dz: -6.2,
              attackPose: 'karate' as const,
              diveWindow: [0, 999] as const,
              prop: 'ball' as const,
            },
          ].map((atk, i) => {
            const blend = interpolate(s1AtkFrame, [0, 38], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.inOut(Easing.quad),
            });
            const inLunge = !inSiuuu1 && s1AtkFrame >= atk.diveWindow[0] && s1AtkFrame <= atk.diveWindow[1];
            const lungeHopY =
              inLunge && (atk.attackPose === 'tackleDive' || atk.attackPose === 'dropkick')
                ? Math.sin(((s1AtkFrame - atk.diveWindow[0]) / (atk.diveWindow[1] - atk.diveWindow[0])) * Math.PI) * 1.4
                : 0;
            const targetX = mascot1X + atk.side * (inLunge ? 2.15 : 2.85 + (i % 2) * 0.6);
            const mx = inSiuuu1 ? atk.sx : interpolate(blend, [0, 1], [atk.sx, targetX]);
            const mz = inSiuuu1 ? atk.sz : interpolate(blend, [0, 1], [atk.sz, mascot1Z + atk.dz]);
            const yawToMascot = Math.atan2(mascot1X - mx, mascot1Z - mz);
            const angrySnap = frame >= 48;
            return (
              <ModernRobloxCharacter
                key={`s1_atk_${i}`}
                {...atk.props}
                position={[mx, lungeHopY, mz]}
                rotation={[0, yawToMascot, 0]}
                pose={
                  inSiuuu1
                    ? angrySnap
                      ? 'dramaticPoint'
                      : 'idle'
                    : inLunge
                      ? atk.attackPose
                      : 'chaseSwingTool'
                }
                autoGaitSpeed={inSiuuu1 ? 0 : 7.4}
                mood={angrySnap ? 'angry' : 'chill'}
                phaseOffset={i * 0.28}
                smoothPhysics
                boneProps={{rightHand: renderMessiProp(atk.prop)}}
                rightHandGrip="toolSwing"
              />
            );
          })}
        </>
      )}

      {/* ==================== SCENE 2: 3D MESSI BARBER SHOP & BALLON D'OR DOGPILE ==================== */}
      {inBarber && (
        <>
          <GroundedShadow position={[0, 0, mascotBarberZ]} radius={mascotBarberFallAlpha > 0.3 ? 1.55 : 1.1} />
          <group position={[0, mascotBarberY, mascotBarberZ]}>
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[0, 0, 0]}
              rotation={[mascotBarberPitch, 0, 0]}
              pose={mascotBarberPose}
              mood={bFrame < 42 ? 'chill' : 'shocked'}
              headLookAtYaw={bFrame >= 98 ? Math.sin((bFrame - 98) * 0.34) * 0.7 : 0}
              mouthOpen={mouthAny}
              smoothPhysics
              boneProps={hasNumber10 ? {headTop: <ShavedNumber10Badge3D />} : undefined}
            />
          </group>

          {barberAttackers.map((atk, i) => {
            const ax = interpolate(barberCharge, [0, 1], [atk.sx, atk.tx]);
            const az = interpolate(barberCharge, [0, 1], [atk.sz, atk.tz]);
            const yawToMascot = Math.atan2(0 - ax, mascotBarberZ - az);
            const isBeating = bFrame >= 104;
            const isCharging = bFrame >= 66 && bFrame < 104;
            return (
              <ModernRobloxCharacter
                key={`barb_${i}`}
                {...atk.props}
                position={[ax, 0, az]}
                rotation={[0, yawToMascot, 0]}
                pose={isBeating ? atk.hitPose : isCharging ? 'chaseSwingTool' : i === 0 ? 'talk' : 'idle'}
                autoGaitSpeed={isCharging ? 7.0 : 0}
                mood={bFrame >= 55 ? 'angry' : 'smug'}
                phaseOffset={i * 0.32}
                smoothPhysics
                boneProps={{rightHand: renderMessiProp(atk.prop)}}
                rightHandGrip="toolSwing"
              />
            );
          })}

          {bFrame >= 102 && <CartoonDogpileCloud3D position={[0, 1.15, -2.0]} elapsed={bFrame - 102} />}
        </>
      )}

      {/* ==================== SCENE 3 (HUSS PHONK!): 50-FOOT WORLD CUP STATUE + GRANDMA FLAG AMBUSH! ==================== */}
      {inStatue && (
        <>
          <GiantGoldenWorldCupStatue3D position={[0, 0, -10.0]} phonkBeat={phonkBeat} />
          {/* Shocked Mascot Staring Up -> Gets Bonked & Recoils When Grandma & Mayor Ambush Him! */}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[-2.6, 0, -2.0]}
            rotation={[0, 0.55, 0]}
            pose={statueBonkElapsed >= 0 ? 'recoil' : 'shocked'}
            mood="shocked"
            headLookAtPitch={statueBonkElapsed >= 0 ? 0.1 : -0.48}
            mouthOpen={mouthMascot || mouthAny}
            smoothPhysics
          />
          {statueBonkElapsed >= 0 && (
            <BonkImpactBurst3D position={[-2.4, 3.0, -2.0]} elapsed={statueBonkElapsed} />
          )}

          {/* Grandma Charging Over Swinging Her Argentina Flagpole Straight at Mascot! */}
          <ModernRobloxCharacter
            {...MESSI_GRANDMA}
            position={[
              interpolate(grandmaAmbushT, [0, 1], [-4.8, -0.4]),
              0,
              interpolate(grandmaAmbushT, [0, 1], [-7.6, -2.3]),
            ]}
            rotation={[0, -1.35, 0]}
            pose={stRel >= 140 ? 'slamWindup' : stRel >= 88 ? 'chaseSwingTool' : 'crowdCheer'}
            autoGaitSpeed={stRel >= 88 && stRel < 145 ? 6.8 : 0}
            mood={stRel >= 82 ? 'angry' : 'laugh'}
            smoothPhysics
            boneProps={{rightHand: <ArgentinaFlagProp3D />}}
            rightHandGrip="toolSwing"
          />

          {/* Mayor + #10 Messi Fans Around the Monument Pointing & Closing In! */}
          {[
            {props: MESSI_MAYOR, x: 3.3, z: -5.2, rot: -0.65, prop: 'flag' as const},
            {props: MESSI_GIRL_A, x: 4.6, z: -8.2, rot: -0.65, prop: 'worldcup' as const},
            {props: MESSI_GUY_A, x: -4.6, z: -11.4, rot: 0.6, prop: 'ballondor' as const},
            {props: MESSI_GIRL_B, x: 4.2, z: -12.2, rot: -0.65, prop: 'flag' as const},
          ].map((ch, i) => (
            <ModernRobloxCharacter
              key={`st_ch_${i}`}
              {...ch.props}
              position={[ch.x, 0, ch.z]}
              rotation={[0, ch.rot, 0]}
              pose={stRel >= 95 ? 'dramaticPoint' : 'crowdCheer'}
              mood={stRel >= 95 ? 'angry' : 'laugh'}
              phaseOffset={i * 0.35}
              smoothPhysics
              boneProps={{rightHand: renderMessiProp(ch.prop)}}
              rightHandGrip="uprightCup"
            />
          ))}
        </>
      )}

      {/* ==================== SCENE 4 (HUSS PHONK!): STADIUM REFEREE RED CARD + DUAL SIDE TACKLE! ==================== */}
      {inRedCard && (
        <>
          <GroundedShadow position={[-1.4, 0, -3.8]} radius={1.1} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[-1.4, mascotRcHopY, -3.8]}
            rotation={[0, 0.72, 0]}
            pose={mascotRcHopY > 0.1 ? 'cheerJump' : 'recoil'}
            mood="shocked"
            mouthOpen={mouthMascot}
            smoothPhysics
          />
          {/* Furious Referee Shoving Giant Glowing 3D RED CARD Right in Mascot's Face (strictly angry face!) */}
          <GroundedShadow position={[1.4, 0, -4.0]} radius={1.1} />
          <ModernRobloxCharacter
            {...REFEREE_PROPS}
            position={[1.4, 0, -4.0]}
            rotation={[0, -0.78, 0]}
            pose="dramaticPoint"
            mood="angry"
            mouthOpen={0}
            smoothPhysics
            boneProps={{rightHand: <GiantRedCardProp3D />}}
            rightHandGrip="uprightCup"
          />
          {/* 2 #10 Messi Fans Lunging In From Left & Right Trying to Tackle Mascot! */}
          <ModernRobloxCharacter
            {...MESSI_GUY_A}
            position={[interpolate(rcLungeT, [0, 1], [-6.8, -3.5]), rcLungeT > 0.3 && rcLungeT < 0.9 ? 0.65 : 0, -4.4]}
            rotation={[0, 1.35, 0]}
            pose={rcLungeT > 0.25 ? 'tackleDive' : 'run'}
            autoGaitSpeed={rcLungeT > 0.25 ? 0 : 7.0}
            mood="angry"
            smoothPhysics
            boneProps={{rightHand: <BallonDorProp3D />}}
            rightHandGrip="toolSwing"
          />
          <ModernRobloxCharacter
            {...MESSI_GIRL_A}
            position={[interpolate(rcLungeT, [0, 1], [6.8, 3.7]), 0, -5.8]}
            rotation={[0, -1.25, 0]}
            pose="chaseSwingTool"
            autoGaitSpeed={6.8}
            mood="angry"
            smoothPhysics
            boneProps={{rightHand: <MiniWorldCupProp3D />}}
            rightHandGrip="toolSwing"
          />
          {/* Cleanly Spaced Background Stadium Fans (z = -10.8 — ZERO overlap with foreground!) */}
          {[
            {props: MESSI_GUY_B, x: -3.2, z: -10.8, rot: 0.2, prop: 'flag' as const},
            {props: MESSI_GIRL_B, x: 0.2, z: -11.4, rot: 0, prop: 'ballondor' as const},
            {props: MESSI_GIRL_C, x: 3.4, z: -10.8, rot: -0.2, prop: 'ball' as const},
          ].map((f, i) => (
            <ModernRobloxCharacter
              key={`rc_bg_${i}`}
              {...f.props}
              position={[f.x, 0, f.z]}
              rotation={[0, f.rot, 0]}
              pose="dramaticPoint"
              mood="angry"
              phaseOffset={i * 0.3}
              smoothPhysics
              boneProps={{rightHand: renderMessiProp(f.prop)}}
              rightHandGrip="pointForward"
            />
          ))}
        </>
      )}

      {/* ==================== SCENE 5A+5B: STADIUM CLIMAX FULL UNCUT REAL "SIIIUUU!!" #2 ==================== */}
      {inStadiumClimax && (
        <>
          <GroundedShadow position={[0, 0, -3.5]} radius={1.2} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, frame >= CUTS.siuuu2Start ? s2Anim.jumpY : 0, -3.5]}
            rotation={[0, frame >= CUTS.siuuu2Start ? s2Anim.spinY : 0, 0]}
            pose={frame >= CUTS.siuuu2Start ? s2Anim.pose : 'smugFold'}
            mood={frame >= CUTS.siuuu2Start ? 'laugh' : 'smug'}
            mouthOpen={mouthMascot || mouthAny}
            smoothPhysics
          />
          {frame >= CUTS.siuuu2Start && s2Anim.landedElapsed >= 0 && (
            <SiuuuShockwave3D position={[0, 0.08, -3.5]} elapsed={s2Anim.landedElapsed} />
          )}
          {[
            {props: REFEREE_PROPS, x: -3.4, z: -9.8, rot: 0.35},
            {props: MESSI_GIRL_A, x: 3.4, z: -9.8, rot: -0.35},
            {props: MESSI_GUY_A, x: -1.4, z: -11.2, rot: 0.12},
            {props: MESSI_GIRL_B, x: 1.4, z: -11.2, rot: -0.12},
          ].map((bg, i) => (
            <ModernRobloxCharacter
              key={`clx_${i}`}
              {...bg.props}
              position={[bg.x, 0, bg.z]}
              rotation={[0, bg.rot, 0]}
              pose={frame >= CUTS.siuuu2Start + 44 ? 'shocked' : 'idle'}
              mood={frame >= CUTS.siuuu2Start + 44 ? 'angry' : 'deadpan'}
              phaseOffset={i * 0.25}
              smoothPhysics
            />
          ))}
        </>
      )}

      {/* ==================== SCENE 5C: ALL-OUT STADIUM SWARM & TACKLE ATTACK + SPLIT CTA ==================== */}
      {inStadiumAttack && (
        <>
          <GroundedShadow position={[stadiumX, 0, stadiumZ]} radius={1.15} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[stadiumX, 0, stadiumZ]}
            rotation={[0, Math.sin(finAtkFrame * 0.085) * 0.3, 0]}
            pose={mascotFinBonked ? 'recoil' : 'run'}
            autoGaitSpeed={mascotFinBonked ? 0 : 7.6}
            mood="shocked"
            headLookAtYaw={Math.sin(frame * 0.15) * 0.65}
            mouthOpen={mouthMascot || mouthAny}
            smoothPhysics
          />
          {finBonkElapsed >= 0 && (
            <BonkImpactBurst3D position={[stadiumX, 3.0, stadiumZ]} elapsed={finBonkElapsed} />
          )}

          {/* Flying Soccer Balls Bombarding Mascot Across the Pitch! */}
          {[0, 1, 2].map((bi) => {
            const cyc = ((finAtkFrame * 0.025 + bi * 0.34) % 1 + 1) % 1;
            const bx = interpolate(cyc, [0, 1], [bi % 2 === 0 ? -7.0 : 7.0, stadiumX + (bi - 1) * 2.0]);
            const by = 1.6 + Math.sin(cyc * Math.PI) * 2.6;
            const bz = stadiumZ + interpolate(cyc, [0, 1], [-4.5, 2.2]);
            return (
              <group key={`fb_${bi}`} position={[bx, by, bz]} rotation={[finAtkFrame * 0.35, bi, finAtkFrame * 0.25]} scale={1.3}>
                <SoccerBallProp3D />
              </group>
            );
          })}

          {/* Referee Lunging From Front-Left Swinging Giant Red Card + Fans Dive-Tackling & Dropkicking From Every Side! */}
          {[
            {props: REFEREE_PROPS, dx: -2.4, dz: -1.8, pose: 'slamWindup' as const, hop: 0, prop: 'redcard' as const},
            {props: MESSI_GUY_A, dx: 2.5, dz: -2.1, pose: 'tackleDive' as const, hop: 0.75, prop: 'ballondor' as const},
            {props: MESSI_GIRL_A, dx: -3.2, dz: -4.2, pose: 'chaseSwingTool' as const, hop: 0, prop: 'worldcup' as const},
            {props: MESSI_GUY_B, dx: 3.1, dz: -4.6, pose: 'dropkick' as const, hop: 0.9, prop: 'flag' as const},
            {props: MESSI_GIRL_B, dx: -0.6, dz: -5.2, pose: 'chaseSwingTool' as const, hop: 0, prop: 'ballondor' as const},
            {props: MESSI_GRANDMA, dx: 1.8, dz: -6.8, pose: 'chaseSwingTool' as const, hop: 0, prop: 'flag' as const},
          ].map((atk, i) => {
            const ax = stadiumX + atk.dx;
            const az = stadiumZ + atk.dz;
            const yaw = Math.atan2(stadiumX - ax, stadiumZ - az);
            const hopY = atk.hop > 0 ? Math.abs(Math.sin(finAtkFrame * 0.1 + i)) * atk.hop : 0;
            return (
              <ModernRobloxCharacter
                key={`fin_atk_${i}`}
                {...atk.props}
                position={[ax, hopY, az]}
                rotation={[0, yaw, 0]}
                pose={atk.pose}
                autoGaitSpeed={atk.pose === 'chaseSwingTool' ? 7.3 : 0}
                mood="angry"
                phaseOffset={i * 0.3}
                smoothPhysics
                boneProps={{
                  rightHand: atk.prop === 'redcard' ? <GiantRedCardProp3D /> : renderMessiProp(atk.prop),
                }}
                rightHandGrip={atk.prop === 'redcard' ? 'uprightCup' : 'toolSwing'}
              />
            );
          })}
        </>
      )}
    </>
  );
};

// ==================== MAIN COMPOSITION ====================

export const InThisTownEveryoneMessi: React.FC = () => {
  const frame = useCurrentFrame();
  const phonkBeat = PHONK_RMS[Math.min(PHONK_RMS.length - 1, Math.max(0, frame))] ?? 0;
  const inPhonkDrop = frame >= MANIFEST.phonkStartFrame && frame < MANIFEST.phonkEndFrame;
  const showSplitCta = frame >= CUTS.ctaStart;

  const siuuu1Flash =
    frame >= 44 && frame <= 52
      ? interpolate(frame, [44, 52], [0.65, 0], {extrapolateRight: 'clamp'})
      : 0;
  const siuuu2Flash =
    frame >= CUTS.siuuu2Start + 44 && frame <= CUTS.siuuu2Start + 53
      ? interpolate(frame, [CUTS.siuuu2Start + 44, CUTS.siuuu2Start + 53], [0.78, 0], {
          extrapolateRight: 'clamp',
        })
      : 0;
  const ctaPop = showSplitCta
    ? interpolate(frame, [CUTS.ctaStart, CUTS.ctaStart + 14], [0.2, 1.0], {
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.back(1.5)),
      })
    : 0;

  const impactFrames = useMemo(
    () => [
      44,
      CUTS.siuuu1End + 28, // Face bonk by soccer ball!
      CUTS.barberEnd,
      CUTS.barberEnd + 145, // Grandma flag ambush bonk!
      CUTS.siuuu2Start + 44,
      CUTS.ctaStart + 58,
      ...HUSS_EVENTS.map((h) => h.startFrame),
      ...SIUUU_EVENTS.map((s) => s.startFrame),
    ],
    [],
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#38bdf8'}}>
      {/* Continuous Pre-Mixed BGM: Classic In This Town Song + Middle HUSS PHONK Drop (ZERO cutoffs!) */}
      <Audio src={staticFile('audio/messi_town_v16/bgm_master.wav')} volume={1.0} />

      {/* Sample-Accurate Master VO + FULL Uncut REAL SIUUU + HUSS Track (ZERO drift, ZERO clipping!) */}
      <Audio src={staticFile('audio/messi_town_v16/vo_master.wav')} volume={1.0} />

      {/* Clean Non-Overlapping Foley & Attack SFX */}
      <Sequence from={44} durationInFrames={32}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.58} />
      </Sequence>
      {/* Clean record scratch strictly in the 12-frame pause AFTER real SIUUU ends! */}
      <Sequence from={CUTS.siuuu1End} durationInFrames={14}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.62} />
      </Sequence>
      {/* Soccer ball face bonk in Scene 1! */}
      <Sequence from={CUTS.siuuu1End + 28} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.72} />
      </Sequence>
      <Sequence from={CUTS.siuuu1End + 82} durationInFrames={24}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.62} />
      </Sequence>
      {/* Barber Shop Ballon d'Or Dogpile SFX */}
      <Sequence from={CUTS.chaseEnd + 100} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.72} />
      </Sequence>
      <Sequence from={CUTS.chaseEnd + 128} durationInFrames={24}>
        <Audio src={staticFile(SFX_FILES.blockSwat.src)} volume={0.66} />
      </Sequence>
      <Sequence from={CUTS.chaseEnd + 156} durationInFrames={28}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.68} />
      </Sequence>
      {/* HUSS PHONK Drop + Grandma Statue Ambush Bonk */}
      <Sequence from={CUTS.barberEnd} durationInFrames={38}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.68} />
      </Sequence>
      <Sequence from={CUTS.barberEnd + 145} durationInFrames={28}>
        <Audio src={staticFile(SFX_FILES.blockSwat.src)} volume={0.68} />
      </Sequence>
      {/* Climax Stadium SIUUU #2 Landing Bass Boom + Final Bonk */}
      <Sequence from={CUTS.siuuu2Start + 44} durationInFrames={42}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.68} />
      </Sequence>
      <Sequence from={CUTS.ctaStart + 58} durationInFrames={28}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.7} />
      </Sequence>

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 58, near: 0.03, far: 2500, position: [0, 5.4, 15.0]}}
      >
        <MessiTownWorld3D />
      </ThreeCanvas>

      <CinemaLookOverlayV13 mood={inPhonkDrop ? 'neonPhonkNight' : 'goldenDay'} />

      {inPhonkDrop && (
        <AbsoluteFill
          style={{
            boxShadow: `inset 0 0 ${Math.round(55 + phonkBeat * 85)}px rgba(56, 189, 248, ${(
              0.24 +
              phonkBeat * 0.28
            ).toFixed(2)})`,
            pointerEvents: 'none',
            zIndex: 45,
          }}
        />
      )}

      {(frame < L02.startFrame || inPhonkDrop || frame >= CUTS.siuuu2Start) && (
        <MangaSpeedLines
          mode="radial"
          color={frame >= CUTS.siuuu2Start && frame < CUTS.ctaStart ? '#facc15' : '#38bdf8'}
          opacity={inPhonkDrop ? 0.18 + phonkBeat * 0.22 : 0.28}
        />
      )}

      {/* High-Contrast Viral Split Engagement CTA Banner: COMMENT = RONALDO #7 vs SUBSCRIBE = MESSI #10 */}
      {showSplitCta && (
        <div
          style={{
            position: 'absolute',
            top: '9%',
            left: '5%',
            right: '5%',
            display: 'flex',
            gap: 18,
            justifyContent: 'center',
            transform: `scale(${ctaPop})`,
            zIndex: 65,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              flex: 1,
              background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
              border: '5px solid #facc15',
              borderRadius: 24,
              padding: '18px 14px',
              textAlign: 'center',
              boxShadow: '0 12px 30px rgba(0,0,0,0.45)',
            }}
          >
            <div
              style={{
                fontFamily: '"Arial Black", sans-serif',
                fontSize: 34,
                fontWeight: 900,
                color: '#facc15',
                textShadow: '0 3px 0 #000',
              }}
            >
              COMMENT
            </div>
            <div
              style={{
                fontFamily: '"Arial Black", sans-serif',
                fontSize: 40,
                fontWeight: 900,
                color: '#ffffff',
                textShadow: '0 4px 0 #000',
                marginTop: 4,
              }}
            >
              RONALDO #7
            </div>
          </div>

          <div
            style={{
              flex: 1,
              background: 'linear-gradient(135deg, #0284c7 0%, #38bdf8 100%)',
              border: '5px solid #ffffff',
              borderRadius: 24,
              padding: '18px 14px',
              textAlign: 'center',
              boxShadow: '0 12px 30px rgba(0,0,0,0.45)',
            }}
          >
            <div
              style={{
                fontFamily: '"Arial Black", sans-serif',
                fontSize: 34,
                fontWeight: 900,
                color: '#fde047',
                textShadow: '0 3px 0 #000',
              }}
            >
              SUBSCRIBE
            </div>
            <div
              style={{
                fontFamily: '"Arial Black", sans-serif',
                fontSize: 40,
                fontWeight: 900,
                color: '#ffffff',
                textShadow: '0 4px 0 #000',
                marginTop: 4,
              }}
            >
              MESSI #10
            </div>
          </div>
        </div>
      )}

      <ViralCaptions lines={LINES} maxWordsPerChunk={2} bottom="24%" locale="en-US" />

      {(siuuu1Flash > 0.01 || siuuu2Flash > 0.01) && (
        <AbsoluteFill
          style={{
            backgroundColor: '#fef08a',
            opacity: Math.max(siuuu1Flash, siuuu2Flash),
            pointerEvents: 'none',
            zIndex: 70,
          }}
        />
      )}

      <ChromaticImpactOverlay impactFrames={impactFrames} durationFrames={5} />
    </AbsoluteFill>
  );
};
