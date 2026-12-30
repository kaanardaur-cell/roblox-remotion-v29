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
import manifestJson from '../../public/audio/gta6_v15/manifest.json';
import voRmsJson from '../../public/audio/gta6_v15/vo_rms.json';
import phonkRmsJson from '../../public/audio/gta6_v15/phonk_rms.json';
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
  GrandmaGamingRoomV15,
  MascotLaptopRoomV15,
  TownGamingStoreV15,
  VipNeonGamingRoomV15,
  getViceCityScreenTexture,
} from '../locations/TownGamingStoreV15';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions, type ViralCaptionLine} from '../vfx/ViralCaptionEngine';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';

interface GtaManifestLine extends ViralCaptionLine {
  file: string;
  durationSec: number;
  frames60: number;
}

interface HussEvent {
  startFrame: number;
  endFrame: number;
  afterLine: string;
}

interface GtaManifest {
  fps: number;
  totalFrames: number;
  totalSec: number;
  phonkStartFrame: number;
  phonkEndFrame: number;
  lines: GtaManifestLine[];
  hussEvents: HussEvent[];
}

const MANIFEST = manifestJson as GtaManifest;
const VO_RMS = voRmsJson as Record<string, number[]>;
const PHONK_RMS = phonkRmsJson as number[];
const LINES = MANIFEST.lines;
const HUSS_EVENTS = MANIFEST.hussEvents;

export const IN_THIS_TOWN_EVERYONE_GTA6_DURATION = MANIFEST.totalFrames;

const L02 = LINES[1]; // "Because in this town, EVERYONE is playing GTA 6!"
const L03 = LINES[2]; // Game store Mario Kart -> clerk vaults counter -> 6 gamers rush exit
const L04 = LINES[3]; // Grandma 5-star RGB room (HUSS PHONK DROP STARTS!)
const L05 = LINES[4]; // Police pull up playing GTA 6 on dashboard (HUSS PHONK CONTINUES!)
const L06 = LINES[5]; // Ran home & tried installing on 10-year-old laptop
const L08 = LINES[7]; // Brand new console finale!

const CUTS = {
  chaseColdEnd: L03.startFrame,
  storeEnd: L04.startFrame,
  grandmaEnd: L05.startFrame,
  policeEnd: L06.startFrame,
  laptopEnd: L08.startFrame,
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

// ==================== CUSTOM GTA 6 & GAMER 3D PROPS (TIGHTLY BONE-LOCKED) ====================

/** Sleek Next-Gen Dual-Stick Controller with Glowing Cyan/Pink Lightbar */
const GameControllerProp3D: React.FC = () => (
  <group position={[0, 0.02, 0.04]} rotation={[0.25, 0, 0]}>
    <mesh castShadow>
      <boxGeometry args={[0.52, 0.14, 0.32]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.3} />
    </mesh>
    {[-0.22, 0.22].map((gx, i) => (
      <mesh key={i} position={[gx, -0.06, 0.14]} rotation={[0.35, 0, i === 0 ? 0.2 : -0.2]} castShadow>
        <boxGeometry args={[0.14, 0.14, 0.22]} />
        <meshStandardMaterial color="#0f172a" roughness={0.45} />
      </mesh>
    ))}
    {/* Glowing Neon Lightbar */}
    <mesh position={[0, 0.08, -0.14]}>
      <boxGeometry args={[0.28, 0.04, 0.05]} />
      <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.6} />
    </mesh>
    {/* Thumbsticks */}
    {[-0.1, 0.1].map((sx, i) => (
      <mesh key={i} position={[sx, 0.09, 0.02]}>
        <cylinderGeometry args={[0.045, 0.045, 0.05, 10]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} />
      </mesh>
    ))}
  </group>
);

/** Glowing Neon Pink-Cyan "VI" Game Box */
const Gta6BoxProp3D: React.FC = () => (
  <group position={[0, 0.04, 0.02]}>
    <mesh castShadow>
      <boxGeometry args={[0.36, 0.48, 0.07]} />
      <meshStandardMaterial color="#be185d" roughness={0.35} emissive="#be185d" emissiveIntensity={0.2} />
    </mesh>
    <mesh position={[0, 0.18, 0.038]}>
      <boxGeometry args={[0.32, 0.08, 0.015]} />
      <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.9} />
    </mesh>
    <mesh position={[0, -0.04, 0.038]}>
      <boxGeometry args={[0.22, 0.2, 0.015]} />
      <meshStandardMaterial color="#fde047" roughness={0.3} />
    </mesh>
  </group>
);

/** RGB Mechanical Keyboard Swung/Thrown by Angry Gamers! */
const KeyboardWeaponProp3D: React.FC = () => (
  <group position={[0, 0.04, 0.06]} rotation={[0.2, 0, 0]}>
    <mesh castShadow>
      <boxGeometry args={[0.92, 0.08, 0.34]} />
      <meshStandardMaterial color="#0f172a" roughness={0.38} />
    </mesh>
    <mesh position={[0, 0.05, 0]}>
      <boxGeometry args={[0.84, 0.04, 0.26]} />
      <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={1.2} />
    </mesh>
  </group>
);

/** Innocent Bright Red Retro Kart Game Case Mascot Tries to Buy */
const RetroCartridgeProp3D: React.FC = () => (
  <group position={[0, 0.04, 0.02]}>
    <mesh castShadow>
      <boxGeometry args={[0.34, 0.46, 0.07]} />
      <meshStandardMaterial color="#ef4444" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.04, 0.04]}>
      <boxGeometry args={[0.24, 0.24, 0.015]} />
      <meshStandardMaterial color="#38bdf8" roughness={0.35} />
    </mesh>
  </group>
);

/** Absurd Cartoon 3D Rocket Launcher / Bazooka tightly locked to angry gamer's hand! */
const RocketLauncherProp3D: React.FC = () => (
  <group position={[0, 0.06, 0.14]} rotation={[Math.PI / 2 - 0.18, 0, 0]}>
    {/* Main olive-charcoal launch tube */}
    <mesh castShadow>
      <cylinderGeometry args={[0.17, 0.17, 1.85, 14]} />
      <meshStandardMaterial color="#365314" roughness={0.5} metalness={0.25} />
    </mesh>
    {/* Flared front & rear cones */}
    <mesh position={[0, 0.94, 0]} castShadow>
      <cylinderGeometry args={[0.24, 0.17, 0.24, 14]} />
      <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.45} />
    </mesh>
    <mesh position={[0, -0.94, 0]} castShadow>
      <cylinderGeometry args={[0.17, 0.25, 0.24, 14]} />
      <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.45} />
    </mesh>
    {/* Glowing neon-pink stripe */}
    <mesh position={[0, 0.35, 0]}>
      <cylinderGeometry args={[0.178, 0.178, 0.22, 14]} />
      <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={0.8} />
    </mesh>
  </group>
);

/** Mascot's Cozy Target House at start of boulevard — gets its roof BLOWN OFF by the missile at 0.9s! */
const MascotTargetHouse3D: React.FC<{position: [number, number, number]; exploded: boolean}> = ({
  position,
  exploded,
}) => {
  const frame = useCurrentFrame();
  return (
    <group position={position}>
      {/* Main House Walls (charred & darkened once missile hits!) */}
      <mesh position={[0, exploded ? 1.85 : 2.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.8, exploded ? 3.7 : 4.4, 5.2]} />
        <meshStandardMaterial color={exploded ? '#334155' : '#fef08a'} roughness={0.78} />
      </mesh>
      {/* Front Door */}
      <mesh position={[0, 1.35, 2.64]}>
        <boxGeometry args={[1.35, 2.5, 0.12]} />
        <meshStandardMaterial color={exploded ? '#0f172a' : '#b45309'} roughness={0.65} />
      </mesh>
      {/* Front Windows */}
      {[-1.75, 1.75].map((wx, i) => (
        <mesh key={i} position={[wx, 2.35, 2.64]}>
          <boxGeometry args={[1.15, 1.15, 0.1]} />
          <meshStandardMaterial
            color={exploded ? '#090d16' : '#bae6fd'}
            emissive={exploded ? '#000000' : '#fde047'}
            emissiveIntensity={exploded ? 0 : 0.35}
          />
        </mesh>
      ))}
      {!exploded ? (
        /* Intact Pitched Purple Roof & Chimney */
        <>
          <mesh position={[0, 5.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[4.6, 2.3, 4]} />
            <meshStandardMaterial color="#9333ea" roughness={0.62} />
          </mesh>
          <mesh position={[1.5, 5.8, -0.8]} castShadow>
            <boxGeometry args={[0.75, 1.8, 0.75]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.75} />
          </mesh>
        </>
      ) : (
        /* Blown-Off Charred Top + Billowing Cartoon Smoke Plumes! */
        <>
          <mesh position={[0, 3.78, 0]}>
            <boxGeometry args={[5.5, 0.25, 4.9]} />
            <meshStandardMaterial color="#090d16" roughness={0.95} />
          </mesh>
          {[0, 1, 2, 3, 4].map((si) => {
            const cyc = ((frame * 0.032 + si * 0.2) % 1 + 1) % 1;
            const sy = 4.2 + cyc * 6.5;
            const sx = Math.sin(si * 2.1 + cyc * 3.0) * 1.4;
            const sz = Math.cos(si * 1.7 + cyc * 2.5) * 1.0;
            const rad = 0.85 + cyc * 1.3;
            return (
              <mesh key={si} position={[sx, sy, sz]}>
                <sphereGeometry args={[rad, 12, 10]} />
                <meshStandardMaterial
                  color="#64748b"
                  roughness={0.95}
                  transparent
                  opacity={Math.max(0.08, (1 - cyc) * 0.72)}
                />
              </mesh>
            );
          })}
        </>
      )}
    </group>
  );
};

/** Giant Stylized Cartoon Homing Missile Launching Directly From Street Launcher Into Mascot's House (Frames 0..54)! */
const HomingMissile3D: React.FC<{progress: number}> = ({progress}) => {
  const evalArc = (p: number): THREE.Vector3 => {
    const sx = 3.5;
    const sy = 2.85;
    const sz = -15.4;
    const tx = -0.4;
    const ty = 4.4;
    const tz = -22.2;
    const x = sx + (tx - sx) * p;
    const y = sy + (ty - sy) * p + Math.sin(p * Math.PI) * 5.2;
    const z = sz + (tz - sz) * p;
    return new THREE.Vector3(x, y, z);
  };

  const pos = useMemo(() => evalArc(progress), [progress]);
  const quat = useMemo(() => {
    const pNext = Math.min(1, progress + 0.03);
    const pPrev = Math.max(0, progress - 0.03);
    const dir = new THREE.Vector3().subVectors(evalArc(pNext), evalArc(pPrev)).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }, [progress]);

  return (
    <group>
      {/* Trailing Cartoon Smoke Puffs along Exact Parabolic Launch Arc */}
      {[0.06, 0.13, 0.21, 0.3, 0.4, 0.52].map((lag, i) => {
        if (progress < lag * 0.7) return null;
        const sp = evalArc(Math.max(0, progress - lag));
        const radius = 0.4 + lag * 1.65;
        return (
          <mesh key={i} position={[sp.x, sp.y, sp.z]}>
            <sphereGeometry args={[radius, 10, 8]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.9} transparent opacity={Math.max(0.12, 0.78 - lag * 0.9)} />
          </mesh>
        );
      })}

      {/* Missile Body Oriented Nose-First Along Tangent */}
      <group position={[pos.x, pos.y, pos.z]} quaternion={quat} scale={1.32}>
        {/* Crisp White Fuselage */}
        <mesh castShadow>
          <cylinderGeometry args={[0.38, 0.42, 2.2, 16]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.28} clearcoat={0.7} />
        </mesh>
        {/* Neon-Pink & Cyan Warning Bands */}
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.4, 0.4, 0.36, 16]} />
          <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={0.85} />
        </mesh>
        <mesh position={[0, -0.25, 0]}>
          <cylinderGeometry args={[0.415, 0.415, 0.24, 16]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.85} />
        </mesh>
        {/* Bright Red Conical Warhead */}
        <mesh position={[0, 1.55, 0]} castShadow>
          <coneGeometry args={[0.38, 0.96, 16]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.4} roughness={0.3} />
        </mesh>
        {/* 4 Red Tail Fins */}
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, i) => (
          <mesh
            key={i}
            position={[Math.cos(ang) * 0.46, -0.82, Math.sin(ang) * 0.46]}
            rotation={[0, -ang, 0]}
          >
            <boxGeometry args={[0.46, 0.62, 0.08]} />
            <meshStandardMaterial color="#ef4444" roughness={0.4} />
          </mesh>
        ))}
        {/* Roaring Rocket Exhaust Flame Cone */}
        <mesh position={[0, -1.75, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.38, 1.35, 12]} />
          <meshStandardMaterial color="#f97316" emissive="#facc15" emissiveIntensity={2.8} />
        </mesh>
      </group>
    </group>
  );
};

/** Classic Cartoon Fight Dust Cloud + Spinning Golden Stars & Comic Sparks Over Game Store Dogpile! */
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
      {/* Swirling White/Gray Slapstick Dust Puffs */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ang = elapsed * 0.14 + (i * Math.PI * 2) / 6;
        const r = 1.05 + Math.sin(elapsed * 0.25 + i) * 0.25;
        const py = 0.2 + Math.abs(Math.sin(elapsed * 0.22 + i * 1.3)) * 0.85;
        const sc = 0.42 + Math.sin(elapsed * 0.3 + i * 2) * 0.12;
        return (
          <mesh key={i} position={[Math.cos(ang) * r, py, Math.sin(ang) * r]} scale={sc}>
            <dodecahedronGeometry args={[1.0, 0]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#f8fafc' : '#cbd5e1'}
              roughness={0.9}
              transparent
              opacity={0.72}
            />
          </mesh>
        );
      })}
      {/* Flying Golden Cartoon Impact Stars & Neon Comic Sparks! */}
      {[0, 1, 2, 3, 4, 5].map((si) => {
        const cyc = ((elapsed * 0.055 + si * 0.17) % 1 + 1) % 1;
        const ang = si * 1.05 + elapsed * 0.08;
        const dist = 0.65 + cyc * 2.1;
        const sy = 0.6 + Math.sin(cyc * Math.PI) * 1.9;
        const col = si % 3 === 0 ? '#facc15' : si % 3 === 1 ? '#ec4899' : '#22d3ee';
        return (
          <mesh
            key={`star_${si}`}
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

/** Absurd Stylized Cartoon Fireball + Shockwave Ring + Flying Roof Planks Explosion! */
const CartoonExplosion3D: React.FC<{position: [number, number, number]; elapsed: number}> = ({
  position,
  elapsed,
}) => {
  if (elapsed < 0 || elapsed > 76) return null;
  const t = elapsed / 76;
  const fireballScale =
    elapsed < 12
      ? interpolate(elapsed, [0, 12], [0.5, 3.6], {easing: Easing.out(Easing.cubic)})
      : interpolate(elapsed, [12, 62], [3.6, 0.01], {extrapolateRight: 'clamp'});
  const shockScale = interpolate(elapsed, [0, 32], [0.6, 11.5], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const shockOpacity = interpolate(elapsed, [0, 32], [0.9, 0], {extrapolateRight: 'clamp'});

  const debrisSeeds = [
    [-1.4, 2.2, 0.9, '#9333ea'],
    [1.6, 2.6, 0.7, '#9333ea'],
    [-2.0, 1.7, -0.6, '#fef08a'],
    [2.1, 1.9, 1.2, '#b45309'],
    [-0.7, 3.0, 1.4, '#9333ea'],
    [0.9, 2.8, -0.9, '#ec4899'],
    [-1.8, 2.4, 1.3, '#f97316'],
    [1.3, 2.1, 1.6, '#fef08a'],
    [0.2, 3.2, 0.8, '#9333ea'],
    [-1.1, 1.9, -1.1, '#b91c1c'],
  ] as const;

  return (
    <group position={position}>
      {/* Core Blazing Yellow-Orange Cartoon Fireball Clusters */}
      {fireballScale > 0.1 && (
        <group scale={fireballScale}>
          <mesh>
            <sphereGeometry args={[0.92, 16, 14]} />
            <meshStandardMaterial color="#facc15" emissive="#fef08a" emissiveIntensity={2.6} />
          </mesh>
          {[
            [0.55, 0.35, 0.35, '#f97316'],
            [-0.58, 0.42, 0.28, '#ef4444'],
            [0.12, 0.65, -0.25, '#f97316'],
            [-0.35, -0.22, 0.52, '#f59e0b'],
          ].map(([bx, by, bz, col], i) => (
            <mesh key={i} position={[bx as number, by as number, bz as number]}>
              <sphereGeometry args={[0.68, 12, 10]} />
              <meshStandardMaterial color={col as string} emissive={col as string} emissiveIntensity={2.0} />
            </mesh>
          ))}
        </group>
      )}

      {/* Expanding Shockwave Energy Ring */}
      {shockOpacity > 0.02 && (
        <mesh rotation={[Math.PI / 2 - 0.25, 0, 0]} scale={shockScale}>
          <torusGeometry args={[1.0, 0.09, 10, 28]} />
          <meshBasicMaterial color="#fde047" transparent opacity={shockOpacity} />
        </mesh>
      )}

      {/* 10 Spinning Roof & Wall Debris Chunks Flying Through the Air! */}
      {debrisSeeds.map(([vx, vy, vz, col], i) => {
        const dt = t * 2.2;
        const dx = vx * dt * 2.6;
        const dy = Math.max(-2.6, vy * dt * 2.5 - 2.8 * dt * dt);
        const dz = vz * dt * 2.4;
        return (
          <mesh
            key={i}
            position={[dx, dy, dz]}
            rotation={[elapsed * 0.22 + i, elapsed * 0.18 + i * 0.7, elapsed * 0.26]}
          >
            <boxGeometry args={[0.72, 0.22, 0.56]} />
            <meshStandardMaterial color={col} roughness={0.65} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Neon Overhead GTA 6 Town Banner spanning across the Suburban Boulevard */
const TownGtaBanner3D: React.FC<{position: [number, number, number]}> = ({position}) => {
  const screenTex = useMemo(() => getViceCityScreenTexture(false), []);
  return (
    <group position={position}>
      {[-6.5, 6.5].map((px, i) => (
        <mesh key={i} position={[px, 4.2, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 8.4, 12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 7.6, 0]} castShadow>
        <boxGeometry args={[13.4, 2.3, 0.26]} />
        <meshStandardMaterial color="#0f172a" roughness={0.35} />
      </mesh>
      <mesh position={[0, 7.6, 0.16]}>
        <planeGeometry args={[12.8, 2.0]} />
        <meshBasicMaterial map={screenTex} />
      </mesh>
    </group>
  );
};

/** 3D Black-and-White Police Cruiser with Flashing Red/Blue Sirens & Glowing Dashboard GTA 6 TV! */
const PoliceCruiser3D: React.FC<{position: [number, number, number]; rotationY?: number}> = ({
  position,
  rotationY = 0,
}) => {
  const frame = useCurrentFrame();
  const flashRed = Math.floor(frame / 6) % 2 === 0;
  const viceTex = useMemo(() => getViceCityScreenTexture(true), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main Black-and-White Cruiser Body */}
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.65, 0.96, 5.4]} />
        <meshPhysicalMaterial color="#0f172a" roughness={0.22} clearcoat={0.9} />
      </mesh>
      {/* White Police Doors Center Stripe */}
      <mesh position={[0, 0.8, 0]}>
        <boxGeometry args={[2.7, 0.88, 2.3]} />
        <meshPhysicalMaterial color="#f8fafc" roughness={0.25} clearcoat={0.85} />
      </mesh>
      {/* Cabin & Windshield */}
      <mesh position={[0, 1.58, -0.25]} castShadow>
        <boxGeometry args={[2.25, 0.86, 2.65]} />
        <meshPhysicalMaterial color="#1e293b" roughness={0.18} clearcoat={0.95} />
      </mesh>
      {/* Flashing Red & Blue Roof Lightbar! */}
      <mesh position={[-0.48, 2.15, -0.1]}>
        <boxGeometry args={[0.76, 0.24, 0.36]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={flashRed ? 3.0 : 0.35}
        />
      </mesh>
      <mesh position={[0.48, 2.15, -0.1]}>
        <boxGeometry args={[0.76, 0.24, 0.36]} />
        <meshStandardMaterial
          color="#3b82f6"
          emissive="#3b82f6"
          emissiveIntensity={!flashRed ? 3.0 : 0.35}
        />
      </mesh>
      {/* Giant Glowing GTA 6 Dashboard Monitor Popping Out Over Hood/Dash! */}
      <group position={[0, 1.72, 1.25]} rotation={[-0.18, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.65, 1.02, 0.14]} />
          <meshStandardMaterial color="#020617" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.08]}>
          <planeGeometry args={[1.52, 0.88]} />
          <meshBasicMaterial map={viceTex} />
        </mesh>
      </group>
      {/* Wheels */}
      {[
        [-1.34, 0.42, 1.6],
        [1.34, 0.42, 1.6],
        [-1.34, 0.42, -1.6],
        [1.34, 0.42, -1.6],
      ].map(([wx, wy, wz], i) => (
        <mesh key={i} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.28, 16]} />
          <meshStandardMaterial color="#090d16" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

/** 2012 Thick Gray Potato Laptop that Overheats & Blasts Off Like a Jet Engine! */
const PotatoLaptop3D: React.FC<{
  position: [number, number, number];
  overheating: boolean;
  blasting: boolean;
}> = ({position, overheating, blasting}) => {
  const frame = useCurrentFrame();
  const shakeX = overheating && !blasting ? Math.sin(frame * 2.4) * 0.12 : 0;
  const shakeZ = overheating && !blasting ? Math.cos(frame * 2.9) * 0.09 : 0;

  return (
    <group position={[position[0] + shakeX, position[1], position[2] + shakeZ]}>
      {/* Chunky old silver-gray base */}
      <mesh castShadow>
        <boxGeometry args={[1.45, 0.16, 1.02]} />
        <meshStandardMaterial
          color={overheating ? '#dc2626' : '#94a3b8'}
          emissive={overheating ? '#ef4444' : '#000000'}
          emissiveIntensity={overheating ? 0.85 : 0}
          roughness={0.55}
        />
      </mesh>
      {/* Tilted thick screen bezel */}
      <group position={[0, 0.52, -0.48]} rotation={[-0.18, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.45, 0.96, 0.12]} />
          <meshStandardMaterial color="#64748b" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <planeGeometry args={[1.28, 0.8]} />
          <meshStandardMaterial
            color={overheating ? '#ef4444' : '#38bdf8'}
            emissive={overheating ? '#dc2626' : '#0ea5e9'}
            emissiveIntensity={overheating ? 2.2 : 1.1}
          />
        </mesh>
      </group>
      {/* Jet-Engine Flames & Smoke Puffs Underneath During Overheat/Rocket Blast! */}
      {(overheating || blasting) && (
        <group position={[0, -0.1, 0]}>
          <mesh position={[0, -0.55, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[blasting ? 0.65 : 0.32, blasting ? 1.8 : 0.7, 12]} />
            <meshStandardMaterial color="#f97316" emissive="#facc15" emissiveIntensity={2.6} />
          </mesh>
          {[-0.45, 0.45, 0].map((sx, i) => (
            <mesh
              key={i}
              position={[sx, -0.25 - ((frame * 0.12 + i * 0.3) % 0.9), (i - 1) * 0.25]}
            >
              <sphereGeometry args={[blasting ? 0.45 : 0.24, 10, 8]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.9} transparent opacity={0.75} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

const CONFETTI_COLORS = ['#ec4899', '#22d3ee', '#facc15', '#a855f7', '#ffffff'];
const NeonConfetti3D: React.FC<{count?: number}> = ({count = 56}) => {
  const frame = useCurrentFrame();
  return (
    <group>
      {Array.from({length: count}).map((_, i) => {
        const seed = (i * 9301 + 49297) % 233280;
        const rx = ((seed % 100) / 100 - 0.5) * 14.0;
        const rz = (((seed * 7) % 100) / 100 - 0.5) * 14.0;
        const speed = 0.055 + (i % 5) * 0.012;
        const startY = ((i * 1.73) % 10.5) + 1.0;
        const y = (((startY - frame * speed) % 10.5) + 10.5) % 10.5 + 0.5;
        return (
          <mesh key={i} position={[rx, y, rz]} rotation={[frame * 0.08 + i, frame * 0.11 + i * 0.7, i * 0.5]}>
            <boxGeometry args={[0.22, 0.02, 0.14]} />
            <meshBasicMaterial color={CONFETTI_COLORS[i % CONFETTI_COLORS.length]} />
          </mesh>
        );
      })}
    </group>
  );
};

// ==================== DIVERSE CAST PRESETS (ENGINE V14.5 FEMININE + MALE GAMERS) ====================

const GAMER_GIRL_A: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'chicDress',
  headwear: 'longWavyHair',
  hairColor: '#1f1612',
  feminineFace: true,
  primaryColor: '#ec4899',
  secondaryColor: '#1e293b',
  accentColor: '#22d3ee',
  skinColor: '#6E442C',
};

const GAMER_GIRL_B: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'chicDress',
  headwear: 'highPonytail',
  hairColor: '#eab308',
  feminineFace: true,
  primaryColor: '#a855f7',
  secondaryColor: '#0f172a',
  accentColor: '#fde047',
  skinColor: '#F2CCA8',
};

const GAMER_GIRL_C: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'chicDress',
  headwear: 'shoulderBob',
  hairColor: '#18181b',
  feminineFace: true,
  primaryColor: '#06b6d4',
  secondaryColor: '#0f172a',
  accentColor: '#f472b6',
  skinColor: '#8D5A3C',
};

const GAMER_GUY_A: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'streetHoodie',
  headwear: 'headphonesQuiff',
  primaryColor: '#1e293b',
  secondaryColor: '#0f172a',
  accentColor: '#22d3ee',
  skinColor: '#F2CCA8',
};

const GAMER_GUY_B: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'varsityJacket',
  headwear: 'backwardsCap',
  primaryColor: '#be185d',
  secondaryColor: '#1e293b',
  accentColor: '#fde047',
  skinColor: '#5C3824',
};

const GAMER_GUY_C: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'techWindbreaker',
  headwear: 'shortQuiff',
  primaryColor: '#0f172a',
  secondaryColor: '#1e293b',
  accentColor: '#ec4899',
  skinColor: '#E5B48B',
};

const CLERK_GIRL_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cashierApron',
  headwear: 'highPonytail',
  hairColor: '#3b2114',
  feminineFace: true,
  primaryColor: '#7c3aed',
  secondaryColor: '#0f172a',
  accentColor: '#22d3ee',
  skinColor: '#8D5A3C',
};

const GRANDMA_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'grandmaBun',
  feminineFace: true,
  primaryColor: '#ec4899',
  secondaryColor: '#312e81',
  accentColor: '#fde047',
  skinColor: '#F3C9A6',
};

const POLICE_OFFICER_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'executiveSuit',
  headwear: 'cap',
  primaryColor: '#1e3a8a',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  skinColor: '#6E442C',
};

// ==================== DYNAMIC CAMERA CONTROLLER ====================

const Gta6CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const phonkBeat = PHONK_RMS[Math.min(PHONK_RMS.length - 1, Math.max(0, frame))] ?? 0;

  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    let pos: [number, number, number] = [0, 5.4, 15.0];
    let look: [number, number, number] = [0, 2.4, -4.0];
    let fov = 58;

    if (frame < CUTS.chaseColdEnd) {
      // Scene 1 (0..chaseColdEnd):
      // Beat A (0..54): Wide shot showing Mascot's house + Angry Launcher Guy on right street FIRING missile straight at house!
      // Beat B (54..100): EXPLOSION IMPACT SHAKE + roof blown off while street mob charges right in to chase Mascot!
      // Beat C (100..end): High-speed wide suburban chase with smoking rocket launcher & flying RGB keyboard!
      const t = frame / CUTS.chaseColdEnd;
      const mascotZ =
        frame < 54
          ? interpolate(frame, [0, 54], [-15.8, -12.8])
          : interpolate(frame, [54, CUTS.chaseColdEnd], [-12.8, 6.0]);
      const boomElapsed = frame - 54;
      const boomShake =
        boomElapsed >= 0 && boomElapsed < 18
          ? Math.sin(boomElapsed * 3.1) * (1 - boomElapsed / 18) * 0.42
          : 0;
      const startMix = interpolate(frame, [54, 115], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
      pos = [
        interpolate(startMix, [0, 1], [1.9, Math.sin(t * Math.PI) * 1.5]) + boomShake,
        interpolate(startMix, [0, 1], [5.8, 5.2]) + boomShake * 0.8,
        mascotZ + interpolate(startMix, [0, 1], [13.2, 11.2]),
      ];
      look = [
        interpolate(startMix, [0, 1], [0.9, 0]),
        interpolate(startMix, [0, 1], [4.1, 2.35]),
        mascotZ - interpolate(startMix, [0, 1], [5.2, 3.6]),
      ];
      fov = interpolate(startMix, [0, 1], [63, 57]);
    } else if (frame < CUTS.storeEnd) {
      // Scene 2: ORIGINAL GAME STORE TACKLE & CARTOON DOGPILE BEATDOWN RIGHT AT THE COUNTER!
      const s = frame - CUTS.chaseColdEnd;
      const zoomIn = interpolate(s, [58, 120], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
      // Comedic beatdown handheld shake while gamers pile onto Mascot on the floor!
      const pileShakeX = s >= 96 ? Math.sin(s * 1.9) * 0.14 : 0;
      const pileShakeY = s >= 96 ? Math.cos(s * 2.3) * 0.12 : 0;
      pos = [
        interpolate(zoomIn, [0, 1], [-2.8, -0.6]) + pileShakeX,
        interpolate(zoomIn, [0, 1], [4.4, 5.1]) + pileShakeY,
        interpolate(zoomIn, [0, 1], [5.4, 4.4]),
      ];
      look = [
        interpolate(zoomIn, [0, 1], [0.4, -0.6]),
        interpolate(zoomIn, [0, 1], [2.4, 1.55]),
        interpolate(zoomIn, [0, 1], [-3.4, -2.8]),
      ];
      fov = interpolate(zoomIn, [0, 1], [58, 60]);
    } else if (frame < CUTS.grandmaEnd) {
      // Scene 3 (685..1006): HUSS PHONK DROP! Grandma's 5-Star RGB Cave + Shocked Mascot at Window!
      const t = (frame - CUTS.storeEnd) / (CUTS.grandmaEnd - CUTS.storeEnd);
      pos = [interpolate(t, [0, 1], [2.8, -1.2]), 3.8 + phonkBeat * 0.14, 7.6 - t * 0.8];
      look = [interpolate(t, [0, 1], [1.4, -0.6]), 2.6, -2.6];
      fov = 56 - phonkBeat * 3.8;
    } else if (frame < CUTS.policeEnd) {
      // Scene 4 (1007..1307): HUSS PHONK CONTINUES! Police Cruiser Pulling Up Playing GTA 6!
      const t = (frame - CUTS.grandmaEnd) / (CUTS.policeEnd - CUTS.grandmaEnd);
      const mascotZ = interpolate(t, [0, 1], [-16, 4]);
      pos = [2.4 - t * 2.2, 5.8 + phonkBeat * 0.12, mascotZ + 13.8];
      look = [0.3, 2.3, mascotZ - 3.8];
      fov = 59 - phonkBeat * 3.2;
    } else if (frame < CUTS.laptopEnd) {
      // Scene 5 (1308..1664): 2012 Potato Laptop Overheats & Blasts Straight Through the Roof!
      const lFrame = frame - CUTS.policeEnd;
      const blastTrack = interpolate(lFrame, [170, 235], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
      const shake =
        lFrame >= 168 && lFrame < 192
          ? Math.sin(lFrame * 3.2) * (1 - (lFrame - 168) / 24) * 0.25
          : 0;
      pos = [-1.4 + blastTrack * 1.4 + shake, 3.6 - blastTrack * 0.5 + shake, 7.2 + blastTrack * 1.8];
      look = [0, 2.4 + blastTrack * 3.1, -1.2];
      fov = 54 + blastTrack * 6;
    } else {
      // Scene 6: 2-BEAT FINALE!
      // Beat 6A (0..175): Over-the-shoulder shot of Mascot ACTUALLY PLAYING GTA 6 on his gifted Gold Console + giant 85" screen!
      // Beat 6B (175..end): Smooth swing to front hero angle as Mascot swivels his gaming chair around winking with controller!
      const finFrame = frame - CUTS.laptopEnd;
      const swivelCam = interpolate(finFrame, [155, 225], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
      pos = [
        interpolate(swivelCam, [0, 1], [-4.3, 0.0]),
        interpolate(swivelCam, [0, 1], [4.35, 4.1]),
        interpolate(swivelCam, [0, 1], [-0.2, 8.6]),
      ];
      look = [
        interpolate(swivelCam, [0, 1], [0.65, 0.0]),
        interpolate(swivelCam, [0, 1], [3.1, 2.6]),
        interpolate(swivelCam, [0, 1], [-5.4, -2.6]),
      ];
      fov = interpolate(swivelCam, [0, 1], [60, 54]);
    }

    cam.position.set(pos[0], pos[1], pos[2]);
    cam.fov = fov;
    cam.updateProjectionMatrix();
    cam.lookAt(look[0], look[1], look[2]);
  }, [camera, frame, phonkBeat]);

  return null;
};

// ==================== MAIN 3D WORLD ====================

const Gta6World3D: React.FC = () => {
  const frame = useCurrentFrame();
  const mouthAny = getMouthOpen(frame);
  const mouthMascot = getMouthOpen(frame, 'mascot');
  const phonkBeat = PHONK_RMS[Math.min(PHONK_RMS.length - 1, Math.max(0, frame))] ?? 0;

  const inColdChase = frame < CUTS.chaseColdEnd;
  const inStore = frame >= CUTS.chaseColdEnd && frame < CUTS.storeEnd;
  const inGrandma = frame >= CUTS.storeEnd && frame < CUTS.grandmaEnd;
  const inPolice = frame >= CUTS.grandmaEnd && frame < CUTS.policeEnd;
  const inLaptop = frame >= CUTS.policeEnd && frame < CUTS.laptopEnd;
  const inFinale = frame >= CUTS.laptopEnd;

  // Dynamic world-space Z for Scene 1 (missile house blast -> sprint!) & Scene 4 wide boulevard chase
  const chaseMascotZ = inColdChase
    ? frame < 54
      ? interpolate(frame, [0, 54], [-15.8, -12.8])
      : interpolate(frame, [54, CUTS.chaseColdEnd - 1], [-12.8, 6.0])
    : inPolice
      ? interpolate(frame, [CUTS.grandmaEnd, CUTS.policeEnd - 1], [-16, 4])
      : 0;

  // Homing Missile streaking into Mascot's House (frames 0..54 -> DIRECT HIT & EXPLOSION at frame 54!)
  const missileActive = inColdChase && frame <= 55;
  const missileProgress = interpolate(frame, [0, 54], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });
  const houseExploded = frame >= 54;

  // Flying RGB Keyboard dodge gag right after explosion (frames 124..168) in Scene 1!
  const kbFlyActive = inColdChase && frame >= 124 && frame <= 168;
  const kbFlyAlpha = interpolate(frame, [124, 168], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const mascotDuckPitch =
    inColdChase && frame >= 132 && frame <= 160
      ? Math.sin(((frame - 132) / 28) * Math.PI) * 0.35
      : 0;
  const chaseShoulderGlance =
    inColdChase && frame < 78 ? 0.85 : Math.sin(frame * 0.1) * 0.58;

  // Scene 2: ORIGINAL GAME STORE TACKLE & CARTOON DOGPILE BEATDOWN RIGHT AT THE COUNTER!
  const stFrame = Math.max(0, frame - CUTS.chaseColdEnd);
  // Mascot walks calmly up to counter with Mario Kart (0..56) -> recoils as crowd charges (56..94) -> tackled flat on floor (94..end)!
  const mascotStX =
    stFrame < 56
      ? interpolate(stFrame, [0, 56], [-2.8, -0.6], {easing: Easing.out(Easing.quad)})
      : -0.6;
  const mascotStZ =
    stFrame < 56
      ? interpolate(stFrame, [0, 56], [-1.8, -2.8], {easing: Easing.out(Easing.quad)})
      : -2.8;
  const mascotStRotY =
    stFrame < 66
      ? 1.15
      : interpolate(stFrame, [66, 86], [1.15, 0.1], {
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        });
  const mascotFallAlpha = interpolate(stFrame, [92, 110], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.bounce),
  });
  const mascotFallPitch = -1.32 * mascotFallAlpha;
  const mascotFallY = 0.56 * mascotFallAlpha;
  const mascotStPose = stFrame < 56 ? 'walk' : stFrame < 92 ? 'recoil' : 'shocked';
  const mascotStHeadYaw =
    stFrame >= 96 ? Math.sin((stFrame - 96) * 0.35) * 0.72 : stFrame >= 56 ? Math.sin(stFrame * 0.25) * 0.5 : 0;

  // Mario Kart cartridge gets knocked flying out of Mascot's hand during tackle!
  const cartFlying = stFrame >= 94;
  const cartFlyT = interpolate(stFrame, [94, 155], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 5 Gamers + Store Clerk swarm INWARD from aisles around Mascot and jump him with controllers & keyboards!
  const swarmCharge = interpolate(stFrame, [58, 102], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });

  const dogpileAttackers = [
    {
      props: CLERK_GIRL_PROPS,
      sx: 4.3,
      sz: -3.8,
      tx: 1.55,
      tz: -2.9,
      prop: 'controller' as const,
      hitPose: 'slamWindup' as const,
    },
    {
      props: GAMER_GUY_A,
      sx: -5.2,
      sz: -4.2,
      tx: -2.75,
      tz: -3.0,
      prop: 'keyboard' as const,
      hitPose: 'karate' as const,
    },
    {
      props: GAMER_GIRL_A,
      sx: -3.8,
      sz: -6.8,
      tx: -1.8,
      tz: -4.85,
      prop: 'box' as const,
      hitPose: 'blockSwat' as const,
    },
    {
      props: GAMER_GUY_B,
      sx: 1.2,
      sz: -7.2,
      tx: 0.7,
      tz: -4.85,
      prop: 'keyboard' as const,
      hitPose: 'karate' as const,
    },
    {
      props: GAMER_GIRL_B,
      sx: -4.6,
      sz: -0.2,
      tx: -2.4,
      tz: -1.15,
      prop: 'controller' as const,
      hitPose: 'slamWindup' as const,
    },
  ];

  // Scene 5: 2012 Potato Laptop Roof-Blast Choreography
  const lpFrame = Math.max(0, frame - CUTS.policeEnd);
  const laptopOverheating = lpFrame >= 118;
  const laptopBlasting = lpFrame >= 170;
  const laptopY =
    lpFrame < 170
      ? 1.72
      : interpolate(lpFrame, [170, 224], [1.72, 16.5], {
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.cubic),
        });
  const laptopBlastedCeiling = lpFrame >= 194;
  const mascotLaptopLookUp = interpolate(lpFrame, [172, 205], [0.15, -0.58], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Spaced strictly >= 2.2 units apart!
  // During Frames 0..54, the mob stands ALREADY ON THE RIGHT STREET/SIDEWALK firing the missile at the house,
  // then smoothly charges in from the street to chase Mascot (NEVER spawning out of the house!).
  const mobList = [
    {props: GAMER_GUY_A, startX: 4.1, startZ: -15.0, dx: -2.4, dz: -4.2, prop: 'launcher'},
    {props: GAMER_GIRL_A, startX: 5.8, startZ: -16.8, dx: 2.4, dz: -4.6, prop: 'box'},
    {props: GAMER_GUY_B, startX: 3.6, startZ: -17.8, dx: -0.2, dz: -6.8, prop: 'keyboard'},
    {props: GAMER_GIRL_B, startX: 6.2, startZ: -19.2, dx: 2.9, dz: -7.5, prop: 'controller'},
    {props: GAMER_GUY_C, startX: 4.4, startZ: -20.6, dx: -3.2, dz: -8.2, prop: 'box'},
    {props: GAMER_GIRL_C, startX: 6.8, startZ: -21.8, dx: 1.4, dz: -10.2, prop: 'keyboard'},
    {props: GRANDMA_PROPS, startX: 5.0, startZ: -23.0, dx: -1.6, dz: -10.8, prop: 'controller'},
    {props: GAMER_GUY_A, startX: 7.2, startZ: -24.2, dx: 3.4, dz: -11.6, prop: 'box'},
  ] as const;

  const mobChaseBlend = inColdChase
    ? interpolate(frame, [54, 108], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.quad),
      })
    : 1;

  const renderMobProp = (kind: 'controller' | 'box' | 'keyboard' | 'launcher') =>
    kind === 'launcher' ? (
      <RocketLauncherProp3D />
    ) : kind === 'controller' ? (
      <GameControllerProp3D />
    ) : kind === 'box' ? (
      <Gta6BoxProp3D />
    ) : (
      <KeyboardWeaponProp3D />
    );

  return (
    <>
      <Gta6CameraRig />
      <ArtisticCinemaLightingV13
        preset="goldenDay"
        exposure={inStore || inGrandma || inFinale ? 1.15 : 1.06}
      />
      <ArtisticSkyDomeV13 mood={inFinale ? 'neonPhonkNight' : 'goldenDay'} />

      {/* Environment Switching */}
      {inStore ? (
        <>
          <TownGamingStoreV15 />
          {/* Clean outdoor sidewalk outside open glass EXIT wall (x < -9.6, zero house intrusion!) */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-24, -0.02, -2]} receiveShadow>
            <planeGeometry args={[28, 36]} />
            <meshStandardMaterial color="#86efac" roughness={0.9} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-13.5, 0.0, -2]} receiveShadow>
            <planeGeometry args={[7.8, 24]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
          </mesh>
        </>
      ) : inGrandma ? (
        <>
          <group position={[0, 0, -20]}>
            <LivingSuburbanTownV14 />
          </group>
          <GrandmaGamingRoomV15 phonkBeat={phonkBeat} />
        </>
      ) : inLaptop ? (
        <MascotLaptopRoomV15 blasted={laptopBlastedCeiling} />
      ) : inFinale ? (
        <VipNeonGamingRoomV15 />
      ) : (
        <>
          <LivingSuburbanTownV14 />
          <TownGtaBanner3D position={[0, 0, -4]} />
          <TownGtaBanner3D position={[0, 0, 10]} />
        </>
      )}

      {/* SCENES 1 & 4: WIDE-ANGLE SUBURBAN BOULEVARD CHASES (+ ABSURD MISSILE HOUSE EXPLOSION IN SCENE 1!) */}
      {(inColdChase || inPolice) && (
        <>
          {inColdChase && (
            <>
              <MascotTargetHouse3D position={[-0.4, 0, -22.2]} exploded={houseExploded} />
              {missileActive && <HomingMissile3D progress={missileProgress} />}
              {houseExploded && <CartoonExplosion3D position={[-0.4, 4.2, -22.2]} elapsed={frame - 54} />}
            </>
          )}

          <GroundedShadow position={[0, 0, chaseMascotZ]} radius={1.15} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0, 0, chaseMascotZ]}
            pose="run"
            autoGaitSpeed={7.6}
            mood="shocked"
            headLookAtYaw={chaseShoulderGlance}
            headLookAtPitch={mascotDuckPitch}
            mouthOpen={mouthMascot || mouthAny}
            smoothPhysics
          />

          {/* Flying RGB Keyboard Whizzing Right Past Mascot's Ear right after explosion! */}
          {kbFlyActive && (
            <group
              position={[
                0.85,
                2.85 + Math.sin(kbFlyAlpha * Math.PI) * 0.45,
                chaseMascotZ + interpolate(kbFlyAlpha, [0, 1], [-6.5, 5.2]),
              ]}
              rotation={[kbFlyAlpha * 9.5, kbFlyAlpha * 6.0, kbFlyAlpha * 4.2]}
              scale={1.35}
            >
              <KeyboardWeaponProp3D />
            </group>
          )}

          {/* 8 Furious Diverse Townspeople ALREADY ON THE STREET firing rocket -> charging after Mascot! */}
          {mobList.map((m, i) => {
            const mx = inColdChase ? interpolate(mobChaseBlend, [0, 1], [m.startX, m.dx]) : m.dx;
            const mz = inColdChase
              ? interpolate(mobChaseBlend, [0, 1], [m.startZ, chaseMascotZ + m.dz])
              : chaseMascotZ + m.dz;
            const mRotY = inColdChase ? interpolate(mobChaseBlend, [0, 1], [-2.35, 0]) : 0;
            const isFiringStance = inColdChase && frame < 54;
            return (
              <ModernRobloxCharacter
                key={i}
                {...m.props}
                position={[mx, 0, mz]}
                rotation={[0, mRotY, 0]}
                pose={isFiringStance ? (i === 0 ? 'dramaticPoint' : 'crowdCheer') : 'run'}
                autoGaitSpeed={isFiringStance ? 0 : 7.2}
                mood="angry"
                phaseOffset={i * 0.25}
                smoothPhysics
                boneProps={{rightHand: renderMobProp(m.prop)}}
                rightHandGrip="pointForward"
              />
            );
          })}

          {/* Scene 4 Extra: Flashing Police Cruiser Playing GTA 6 + 2 Angry Police Officers! */}
          {inPolice && (
            <>
              <PoliceCruiser3D position={[4.5, 0, chaseMascotZ - 4.4]} />
              <ModernRobloxCharacter
                {...POLICE_OFFICER_PROPS}
                position={[-4.2, 0, chaseMascotZ - 3.4]}
                pose="run"
                autoGaitSpeed={7.0}
                mood="angry"
                mouthOpen={mouthAny}
                smoothPhysics
                boneProps={{rightHand: <GameControllerProp3D />}}
                rightHandGrip="pointForward"
              />
            </>
          )}
        </>
      )}

      {/* SCENE 2: ORIGINAL GAME STORE TACKLE & CARTOON DOGPILE BEATDOWN AT THE COUNTER! */}
      {inStore && (
        <>
          <GroundedShadow position={[mascotStX, 0, mascotStZ]} radius={mascotFallAlpha > 0.3 ? 1.55 : 1.1} />
          <group position={[mascotStX, mascotFallY, mascotStZ]} rotation={[0, mascotStRotY, 0]}>
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[0, 0, 0]}
              rotation={[mascotFallPitch, 0, 0]}
              pose={mascotStPose}
              autoGaitSpeed={mascotStPose === 'walk' ? 4.2 : 0}
              mood={stFrame < 56 ? 'chill' : 'shocked'}
              headLookAtYaw={mascotStHeadYaw}
              mouthOpen={mouthAny}
              smoothPhysics
              boneProps={!cartFlying ? {rightHand: <RetroCartridgeProp3D />} : undefined}
              rightHandGrip="carryUnderArm"
            />
          </group>

          {/* Innocent Mario Kart Box Knocked Flying Through the Air When Tackled! */}
          {cartFlying && (
            <group
              position={[
                -0.6 - cartFlyT * 2.8,
                1.8 + Math.sin(cartFlyT * Math.PI) * 3.4,
                -2.8 + cartFlyT * 3.5,
              ]}
              rotation={[cartFlyT * 10, cartFlyT * 8, cartFlyT * 6]}
              scale={1.4}
            >
              <RetroCartridgeProp3D />
            </group>
          )}

          {/* 5 Furious Gamers + Store Clerk Swarming & Jumping Fallen Mascot With Controllers & Keyboards! */}
          {dogpileAttackers.map((atk, i) => {
            const ax = interpolate(swarmCharge, [0, 1], [atk.sx, atk.tx]);
            const az = interpolate(swarmCharge, [0, 1], [atk.sz, atk.tz]);
            const yawToMascot = Math.atan2(mascotStX - ax, mascotStZ - az);
            const isBeating = stFrame >= 100;
            const isCharging = stFrame >= 58 && stFrame < 100;
            return (
              <ModernRobloxCharacter
                key={`dogpile_${i}`}
                {...atk.props}
                position={[ax, 0, az]}
                rotation={[0, yawToMascot, 0]}
                pose={isBeating ? atk.hitPose : isCharging ? 'run' : 'idle'}
                autoGaitSpeed={isCharging ? 7.2 : 0}
                mood="angry"
                phaseOffset={i * 0.35}
                smoothPhysics
                boneProps={{rightHand: renderMobProp(atk.prop)}}
                rightHandGrip="toolSwing"
              />
            );
          })}

          {/* Classic Cartoon Fight Dust Cloud + Spinning Golden Stars Over the Dogpile! */}
          {stFrame >= 98 && (
            <CartoonDogpileCloud3D position={[-0.6, 1.15, -2.8]} elapsed={stFrame - 98} />
          )}
        </>
      )}

      {/* SCENE 3 (HUSS PHONK!): GRANDMA GOING WILD IN HER 5-STAR RGB GAMING CHAIR! */}
      {inGrandma && (
        <>
          <ModernRobloxCharacter
            {...GRANDMA_PROPS}
            position={[1.4, 0.35, -0.35]}
            rotation={[0, 2.75, Math.sin(frame * 0.24) * 0.14]}
            pose="sit"
            mood="laugh"
            mouthOpen={mouthAny}
            smoothPhysics
            boneProps={{rightHand: <GameControllerProp3D />}}
            rightHandGrip="pointForward"
          />
          {/* Shocked Mascot Peeking Through Grandma's Living-Room Window! */}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[-3.5, 0, -6.4]}
            rotation={[0, 0.35, 0]}
            pose="shocked"
            mood="shocked"
            mouthOpen={mouthMascot}
            smoothPhysics
          />
        </>
      )}

      {/* SCENE 5: 2012 POTATO LAPTOP OVERHEATS & BLASTS THROUGH THE ROOF! */}
      {inLaptop && (
        <>
          <PotatoLaptop3D
            position={[0, laptopY, -1.25]}
            overheating={laptopOverheating}
            blasting={laptopBlasting}
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[-1.4, 0, 0.5]}
            rotation={[0, 0.55, 0]}
            pose={lpFrame < 125 ? 'typeBlur' : lpFrame < 175 ? 'recoil' : 'shocked'}
            mood={lpFrame < 125 ? 'chill' : lpFrame < 175 ? 'shocked' : 'thousandYardStare'}
            headLookAtPitch={lpFrame >= 170 ? mascotLaptopLookUp : 0.15}
            mouthOpen={mouthMascot || mouthAny}
            smoothPhysics
          />
        </>
      )}

      {/* SCENE 6: 2-BEAT FINALE — ACTIVELY PLAYING GIFTED GTA 6 ON GIANT SCREEN -> SWIVELS CHAIR WINKING! */}
      {inFinale && (() => {
        const finFrame = frame - CUTS.laptopEnd;
        const chairSwivel = interpolate(finFrame, [158, 212], [Math.PI, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        });
        const isPlaying = finFrame < 175;
        const playLeanZ = isPlaying ? Math.sin(frame * 0.28) * 0.13 : 0;
        return (
          <>
            <GroundedShadow position={[0, 0, -1.5]} radius={1.45} />
            {/* Swivel VIP Gold-and-Cyan RGB Gaming Chair + Seated Mascot Holding Controller! */}
            <group position={[0, 0, -1.5]} rotation={[0, chairSwivel, 0]}>
              {/* Chair Pedestal & Cushion */}
              <mesh position={[0, 0.45, 0]}>
                <cylinderGeometry args={[0.14, 0.62, 0.88, 12]} />
                <meshStandardMaterial color="#1e293b" roughness={0.35} />
              </mesh>
              <mesh position={[0, 0.96, 0]} castShadow>
                <boxGeometry args={[1.75, 0.28, 1.65]} />
                <meshStandardMaterial color="#0f172a" roughness={0.5} />
              </mesh>
              {/* Mid-back gold-trimmed gaming chair backrest (keeps Mascot's head & controller 100% visible!) */}
              <mesh position={[0, 2.0, -0.72]} rotation={[-0.1, 0, 0]} castShadow>
                <boxGeometry args={[1.65, 1.95, 0.26]} />
                <meshStandardMaterial color="#0f172a" roughness={0.48} />
              </mesh>
              {[-0.84, 0.84].map((cx, i) => (
                <mesh key={i} position={[cx, 2.0, -0.68]} rotation={[-0.1, 0, 0]}>
                  <boxGeometry args={[0.14, 1.88, 0.32]} />
                  <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
                </mesh>
              ))}
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                position={[0, 0.32, 0.08]}
                rotation={[0, 0, playLeanZ]}
                pose="sit"
                mood={isPlaying ? 'laugh' : 'smug'}
                mouthOpen={mouthMascot}
                winkRightEye={frame > CUTS.total - 72}
                smoothPhysics
                autoBlink
                boneProps={{rightHand: <GameControllerProp3D />}}
                rightHandGrip="pointForward"
              />
            </group>

            {/* Grandma, Police Officer, Clerk & Gamers Flanking & Cheering Behind His VIP Setup! */}
            {[
              {props: GRANDMA_PROPS, x: -4.2, z: -3.2, rot: 0.55},
              {props: POLICE_OFFICER_PROPS, x: -2.9, z: -4.4, rot: 0.35},
              {props: CLERK_GIRL_PROPS, x: 2.9, z: -4.4, rot: -0.35},
              {props: GAMER_GIRL_A, x: 4.3, z: -3.2, rot: -0.55},
              {props: GAMER_GUY_A, x: -5.2, z: -1.4, rot: 0.75},
              {props: GAMER_GIRL_B, x: 5.2, z: -1.4, rot: -0.75},
            ].map((ch, i) => (
              <ModernRobloxCharacter
                key={`fin_ch_${i}`}
                {...ch.props}
                position={[ch.x, 0, ch.z]}
                rotation={[0, ch.rot, 0]}
                pose="crowdCheer"
                mood="laugh"
                phaseOffset={i * 0.3}
                smoothPhysics
              />
            ))}
            <NeonConfetti3D count={60} />
          </>
        );
      })()}
    </>
  );
};

// ==================== MAIN COMPOSITION ====================

export const InThisTownEveryoneGTA6: React.FC = () => {
  const frame = useCurrentFrame();
  const phonkBeat = PHONK_RMS[Math.min(PHONK_RMS.length - 1, Math.max(0, frame))] ?? 0;
  const inPhonkDrop = frame >= MANIFEST.phonkStartFrame && frame < MANIFEST.phonkEndFrame;

  const missileFlash =
    frame >= 54 && frame <= 63
      ? interpolate(frame, [54, 63], [0.78, 0], {extrapolateRight: 'clamp'})
      : 0;

  const snapFlash =
    frame >= CUTS.laptopEnd && frame <= CUTS.laptopEnd + 9
      ? interpolate(frame, [CUTS.laptopEnd, CUTS.laptopEnd + 9], [0.8, 0], {
          extrapolateRight: 'clamp',
        })
      : 0;

  const impactFrames = useMemo(
    () => [
      0,
      54, // MISSILE DIRECT HIT ON MASCOT'S HOUSE!
      CUTS.chaseColdEnd,
      CUTS.storeEnd, // HUSS PHONK DROP IMPACT!
      CUTS.grandmaEnd,
      CUTS.laptopEnd,
      ...HUSS_EVENTS.map((h) => h.startFrame),
    ],
    [],
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      {/* Continuous Pre-Mixed BGM: Classic In This Town Song + Middle HUSS PHONK Drop (ZERO cutoffs!) */}
      <Audio src={staticFile('audio/gta6_v15/bgm_master.wav')} volume={1.0} />

      {/* Sample-Accurate Master VO + HUSS Track (ZERO drift!) */}
      <Audio src={staticFile('audio/gta6_v15/vo_master.wav')} volume={1.0} />

      {/* Rich Foley & Comedic Impact SFX */}
      {/* Incoming Homing Missile Scream & Warning Siren (0.0s..0.9s)! */}
      <Sequence from={0} durationInFrames={48}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.85} />
      </Sequence>
      <Sequence from={8} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11EmergencyKlaxon.src)} volume={0.55} />
      </Sequence>
      {/* MASSIVE MISSILE DIRECT HIT ON HOUSE AT FRAME 54 (0.90s)! */}
      <Sequence from={54} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.v11GtaWasted.src)} volume={0.92} />
      </Sequence>
      <Sequence from={54} durationInFrames={48}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.9} />
      </Sequence>
      {/* Flying RGB keyboard whizzing past Mascot's ear right after explosion! */}
      <Sequence from={128} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.78} />
      </Sequence>
      {/* Game Store Freeze-Gasp + Tackle & Slapstick Dogpile Beatdown SFX! */}
      <Sequence from={CUTS.chaseColdEnd + 56} durationInFrames={26}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.75} />
      </Sequence>
      <Sequence from={CUTS.chaseColdEnd + 94} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.86} />
      </Sequence>
      <Sequence from={CUTS.chaseColdEnd + 118} durationInFrames={28}>
        <Audio src={staticFile(SFX_FILES.blockSwat.src)} volume={0.78} />
      </Sequence>
      <Sequence from={CUTS.chaseColdEnd + 146} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.82} />
      </Sequence>
      <Sequence from={CUTS.chaseColdEnd + 174} durationInFrames={28}>
        <Audio src={staticFile(SFX_FILES.blockSwat.src)} volume={0.76} />
      </Sequence>
      {/* HUSS PHONK drop entry bass impact! */}
      <Sequence from={CUTS.storeEnd} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.88} />
      </Sequence>
      {/* Police cruiser siren klaxon & rev */}
      <Sequence from={CUTS.grandmaEnd + 6} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11EmergencyKlaxon.src)} volume={0.62} />
      </Sequence>
      {/* 2012 Potato Laptop Windows Error + Jet Engine Roof Blast! */}
      <Sequence from={CUTS.policeEnd + 118} durationInFrames={32}>
        <Audio src={staticFile(SFX_FILES.v11WindowsError.src)} volume={0.8} />
      </Sequence>
      <Sequence from={CUTS.policeEnd + 168} durationInFrames={42}>
        <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.85} />
      </Sequence>
      <Sequence from={CUTS.policeEnd + 188} durationInFrames={50}>
        <Audio src={staticFile(SFX_FILES.v11GtaWasted.src)} volume={0.82} />
      </Sequence>
      {/* Finale VIP Console Glow-up */}
      <Sequence from={CUTS.laptopEnd} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.88} />
      </Sequence>
      <Sequence from={CUTS.laptopEnd + 8} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.chaChing.src)} volume={0.8} />
      </Sequence>
      <Sequence from={Math.max(0, CUTS.total - 72)} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.84} />
      </Sequence>

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 60, near: 0.03, far: 2500, position: [0, 5.4, 15.0]}}
      >
        <Gta6World3D />
      </ThreeCanvas>

      <CinemaLookOverlayV13 mood={inPhonkDrop || frame >= CUTS.laptopEnd ? 'neonPhonkNight' : 'goldenDay'} />

      {/* Subtle Neon Magenta/Cyan Edge Glow Pulsing on the HUSS PHONK Beat! */}
      {inPhonkDrop && (
        <AbsoluteFill
          style={{
            boxShadow: `inset 0 0 ${Math.round(55 + phonkBeat * 85)}px rgba(236, 72, 153, ${(
              0.22 +
              phonkBeat * 0.28
            ).toFixed(2)})`,
            pointerEvents: 'none',
            zIndex: 45,
          }}
        />
      )}

      {(frame < L02.startFrame || inPhonkDrop || (frame >= CUTS.laptopEnd && frame < CUTS.laptopEnd + 36)) && (
        <MangaSpeedLines
          mode="radial"
          color={inPhonkDrop ? '#22d3ee' : '#ec4899'}
          opacity={inPhonkDrop ? 0.18 + phonkBeat * 0.22 : 0.34}
        />
      )}

      <ViralCaptions lines={LINES} maxWordsPerChunk={2} bottom="24%" locale="en-US" />

      {missileFlash > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#fef08a',
            opacity: missileFlash,
            pointerEvents: 'none',
            zIndex: 70,
          }}
        />
      )}

      {snapFlash > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#ffffff',
            opacity: snapFlash,
            pointerEvents: 'none',
            zIndex: 70,
          }}
        />
      )}

      <ChromaticImpactOverlay impactFrames={impactFrames} durationFrames={5} />
    </AbsoluteFill>
  );
};
