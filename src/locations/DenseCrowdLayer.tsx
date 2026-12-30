import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {
  ModernRobloxCharacter,
  type ModernHeadwearPreset,
  type ModernOutfitPreset,
} from '../components/ModernRobloxCharacter';
import type {ModernFaceMood} from '../components/ModernVectorFace';
import type {PoseName} from '../animation/poses';

export interface DenseCrowdLayerProps {
  /** Number of background sidewalk citizens (recommended 10–18) */
  count?: number;
  /** Half-width of center lane kept 100% clear for the protagonist & camera (default 3.2) */
  safeCenterCorridorHalfWidth?: number;
  /** Seed for deterministic reproducible placement */
  seed?: number;
  /** Sidewalk floor elevation (default 0.28 for BustlingMetroTown raised sidewalks) */
  sidewalkY?: number;
  /** Optional Z range for crowd spawning */
  zMin?: number;
  zMax?: number;
}

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const OUTFITS: ModernOutfitPreset[] = [
  'varsityJacket',
  'techWindbreaker',
  'streetHoodie',
  'cozyCardigan',
  'casualTee',
  'executiveSuit',
  'summerNeon',
];

const HEADWEARS: ModernHeadwearPreset[] = [
  'shortQuiff',
  'messyModern',
  'cap',
  'backwardsCap',
  'bucketHat',
  'headphonesQuiff',
  'grandmaBun',
];

const MOODS: ModernFaceMood[] = ['happy', 'smug', 'shocked', 'neutral', 'laugh'];
const POSES: PoseName[] = ['walk', 'phoneDoomscroll', 'talk', 'cheerBounce', 'wave', 'idle'];

const PRIMARY_COLORS = [
  '#2563eb',
  '#ec4899',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#ef4444',
  '#0ea5e9',
  '#14b8a6',
  '#f97316',
];

const SKIN_TONES = ['#F2CCA8', '#E2B28A', '#C88E62', '#8D5524', '#F8DEC4'];

/**
 * Engine V11 Safe Dense Crowd Layer:
 * Spawns 10–18 modern V10 citizens along left & right sidewalks while enforcing a strict
 * `safeCenterCorridorHalfWidth` so NPCs NEVER collide with the hero or camera!
 */
export const DenseCrowdLayer: React.FC<DenseCrowdLayerProps> = ({
  count = 12,
  safeCenterCorridorHalfWidth = 3.4,
  seed = 42,
  sidewalkY = 0.28,
  zMin = -18,
  zMax = 5,
}) => {
  const frame = useCurrentFrame();
  const t = frame / 60;

  const npcs = useMemo(
    () =>
      Array.from({length: count}, (_, i) => {
        const s = seed * 100 + i * 17;
        const side = i % 2 === 0 ? -1 : 1;
        // Strictly outside safeCenterCorridorHalfWidth (e.g. |x| in [5.6, 8.8])
        const absX = Math.max(safeCenterCorridorHalfWidth + 2.2, 5.8) + hash01(s + 1) * 2.6;
        const baseZ = zMin + ((i + 0.5) / count) * (zMax - zMin) + (hash01(s + 2) - 0.5) * 1.4;
        const pose = POSES[Math.floor(hash01(s + 3) * POSES.length)];
        const isWalker = pose === 'walk';
        const walkDir = hash01(s + 4) > 0.5 ? 1 : -1;
        const walkSpeed = 1.6 + hash01(s + 5) * 1.4;
        return {
          id: i,
          x: side * absX,
          baseZ,
          pose,
          isWalker,
          walkDir,
          walkSpeed,
          outfit: OUTFITS[Math.floor(hash01(s + 6) * OUTFITS.length)],
          headwear: HEADWEARS[Math.floor(hash01(s + 7) * HEADWEARS.length)],
          mood: MOODS[Math.floor(hash01(s + 8) * MOODS.length)],
          primary: PRIMARY_COLORS[Math.floor(hash01(s + 9) * PRIMARY_COLORS.length)],
          skin: SKIN_TONES[Math.floor(hash01(s + 10) * SKIN_TONES.length)],
          rotY: isWalker ? (walkDir > 0 ? 0 : Math.PI) : side < 0 ? 1.15 : -1.15,
          phase: hash01(s + 11) * 8,
        };
      }),
    [count, safeCenterCorridorHalfWidth, seed, zMin, zMax],
  );

  const zSpan = Math.max(4, zMax - zMin);

  return (
    <group>
      {npcs.map((n) => {
        const z = n.isWalker
          ? zMin + (((n.baseZ - zMin + t * n.walkSpeed * n.walkDir) % zSpan) + zSpan) % zSpan
          : n.baseZ;
        return (
          <ModernRobloxCharacter
            key={n.id}
            outfitPreset={n.outfit}
            headwear={n.headwear}
            primaryColor={n.primary}
            secondaryColor="#1e293b"
            accentColor="#facc15"
            skinColor={n.skin}
            pose={n.pose}
            mood={n.mood}
            phaseOffset={n.phase}
            position={[n.x, sidewalkY, z]}
            rotation={[0, n.rotY, 0]}
            autoGaitDistance={n.isWalker ? t * n.walkSpeed : undefined}
            autoGaitSpeed={n.walkSpeed}
            smoothPhysics
          />
        );
      })}
    </group>
  );
};
