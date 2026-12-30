import React, {useMemo} from 'react';
import {
  ModernRobloxCharacter,
  type ModernRobloxCharacterProps,
} from './ModernRobloxCharacter';
import type {PoseName} from '../animation/poses';

export type WeirdArchetypeName =
  | 'WeirdTvGuy'
  | 'LongNeckNeighbor'
  | 'TinfoilConspiracyMan'
  | 'ToasterBrainDude'
  | 'WideChonkBoss'
  | 'TinyGoblinCitizen'
  | 'CatHeadIntrovert'
  | 'SharkBrainrotKid';

/**
 * 8 ready-to-drop unhinged/weird V11 town character presets — all foot-anchored (`y=0`)
 * and designed to contrast hilariously with our calm official `CHANNEL_MASCOT`!
 */
export const WEIRD_CHARACTER_PRESETS: Record<WeirdArchetypeName, Partial<ModernRobloxCharacterProps>> = {
  WeirdTvGuy: {
    outfitPreset: 'executiveSuit',
    headwear: 'tvHead',
    primaryColor: '#1e293b',
    secondaryColor: '#0f172a',
    accentColor: '#38bdf8',
    mood: 'deadpan',
    pose: 'tPoseGlitch',
  },
  LongNeckNeighbor: {
    outfitPreset: 'cozyCardigan',
    headwear: 'bucketHat',
    primaryColor: '#10b981',
    secondaryColor: '#1e293b',
    accentColor: '#facc15',
    bodyMutation: 'longNeckGiraffe',
    mood: 'cursedSmile',
    pose: 'idle',
  },
  TinfoilConspiracyMan: {
    outfitPreset: 'techWindbreaker',
    headwear: 'tinfoilHat',
    primaryColor: '#6d28d9',
    secondaryColor: '#18181b',
    accentColor: '#e2e8f0',
    mood: 'thousandYardStare',
    pose: 'dramaticPoint',
  },
  ToasterBrainDude: {
    outfitPreset: 'streetHoodie',
    headwear: 'toasterHead',
    primaryColor: '#f97316',
    secondaryColor: '#1e293b',
    accentColor: '#fef08a',
    mood: 'brainLoading',
    pose: 'glitchTwitch',
  },
  WideChonkBoss: {
    outfitPreset: 'chaoticTux',
    headwear: 'toiletPlunger',
    primaryColor: '#dc2626',
    secondaryColor: '#0f172a',
    accentColor: '#facc15',
    bodyMutation: 'wideChonk',
    mood: 'sigmaMewing',
    pose: 'flexDoubleBicep',
  },
  TinyGoblinCitizen: {
    outfitPreset: 'summerNeon',
    headwear: 'propellerHat',
    primaryColor: '#84cc16',
    secondaryColor: '#1e293b',
    accentColor: '#f43f5e',
    bodyMutation: 'tinyGoblin',
    mood: 'derpy',
    pose: 'scurry',
  },
  CatHeadIntrovert: {
    outfitPreset: 'cozyCardigan',
    headwear: 'catOnHead',
    primaryColor: '#f472b6',
    secondaryColor: '#334155',
    accentColor: '#fde047',
    mood: 'deadpan',
    pose: 'phoneDoomscroll',
  },
  SharkBrainrotKid: {
    outfitPreset: 'varsityJacket',
    headwear: 'sharkSneakerHat',
    primaryColor: '#0284c7',
    secondaryColor: '#0f172a',
    accentColor: '#38bdf8',
    bodyMutation: 'bigHeadBobble',
    mood: 'laugh',
    pose: 'jerkDance',
  },
};

export interface WeirdCharacterProps extends Partial<ModernRobloxCharacterProps> {
  archetype: WeirdArchetypeName;
}

export const WeirdCharacter: React.FC<WeirdCharacterProps> = ({archetype, ...overrides}) => {
  const preset = WEIRD_CHARACTER_PRESETS[archetype];
  return <ModernRobloxCharacter {...preset} {...overrides} smoothPhysics />;
};

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const ARCHETYPE_KEYS: WeirdArchetypeName[] = [
  'WeirdTvGuy',
  'LongNeckNeighbor',
  'TinfoilConspiracyMan',
  'ToasterBrainDude',
  'WideChonkBoss',
  'TinyGoblinCitizen',
  'CatHeadIntrovert',
  'SharkBrainrotKid',
];

const WEIRD_POSES: PoseName[] = [
  'glitchTwitch',
  'jerkDance',
  'tPoseGlitch',
  'dramaticPoint',
  'cheerBounce',
  'phoneDoomscroll',
];

export interface WeirdNpcSpawnerProps {
  count?: number;
  seed?: number;
  safeCenterCorridorHalfWidth?: number;
  sidewalkY?: number;
  zMin?: number;
  zMax?: number;
}

/**
 * Deterministically scatters weird/unhinged V11 NPCs along both sidewalks while strictly
 * respecting the center hero corridor so ZERO collisions ever happen.
 */
export const WeirdNpcSpawner: React.FC<WeirdNpcSpawnerProps> = ({
  count = 6,
  seed = 77,
  safeCenterCorridorHalfWidth = 3.2,
  sidewalkY = 0.28,
  zMin = -14,
  zMax = 3,
}) => {
  const items = useMemo(
    () =>
      Array.from({length: count}, (_, i) => {
        const s = seed * 100 + i * 29;
        const side = i % 2 === 0 ? -1 : 1;
        const absX = Math.max(safeCenterCorridorHalfWidth + 1.8, 5.4) + hash01(s + 1) * 1.9;
        const z = zMin + ((i + 0.5) / count) * (zMax - zMin);
        const archetype = ARCHETYPE_KEYS[i % ARCHETYPE_KEYS.length];
        const pose = WEIRD_POSES[Math.floor(hash01(s + 3) * WEIRD_POSES.length)];
        return {
          id: i,
          archetype,
          pose,
          x: side * absX,
          z,
          rotY: side < 0 ? 0.85 : -0.85,
          phase: hash01(s + 4) * 6,
        };
      }),
    [count, seed, safeCenterCorridorHalfWidth, zMin, zMax],
  );

  return (
    <group>
      {items.map((it) => (
        <WeirdCharacter
          key={it.id}
          archetype={it.archetype}
          pose={it.pose}
          position={[it.x, sidewalkY, it.z]}
          rotation={[0, it.rotY, 0]}
          phaseOffset={it.phase}
        />
      ))}
    </group>
  );
};
