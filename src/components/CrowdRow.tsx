import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

export interface CrowdRowProps {
  count?: number;
  spacing?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  bpm?: number;
  seed?: number;
  shirtPalette?: string[];
  skinPalette?: string[];
}

const DEFAULT_SHIRTS = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#a855f7', '#ec4899', '#eab308'];
const DEFAULT_SKINS = ['#F5DEC9', '#F2CCA8', '#E6B891', '#D9A173', '#C68659'];

function seededUnit(seed: number): number {
  let x = (seed * 374761393 + 668265263) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

/**
 * Lightweight, deterministic R6 background spectator row for bleachers & street sidewalks.
 * Animates jump bounce and alternating cheering arms synced to BPM with zero GLB overhead.
 */
export const CrowdRow: React.FC<CrowdRowProps> = ({
  count = 10,
  spacing = 3.0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  bpm = 120,
  seed = 42,
  shirtPalette = DEFAULT_SHIRTS,
  skinPalette = DEFAULT_SKINS,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const beatsPerSec = bpm / 60;
  const phase = (frame / fps) * beatsPerSec * Math.PI * 2;

  const startX = -((count - 1) * spacing) / 2;

  return (
    <group position={position} rotation={rotation}>
      {Array.from({length: count}, (_, i) => {
        const s0 = seededUnit(seed + i * 17);
        const s1 = seededUnit(seed + i * 31);
        const s2 = seededUnit(seed + i * 53);
        const shirt = shirtPalette[Math.floor(s0 * shirtPalette.length)];
        const skin = skinPalette[Math.floor(s1 * skinPalette.length)];
        const pants = i % 2 === 0 ? '#1e293b' : '#334155';
        const localPhase = phase + s2 * Math.PI * 1.5;
        const bounceY = Math.abs(Math.sin(localPhase * 0.5)) * 0.45;
        const armL = -2.1 - Math.abs(Math.sin(localPhase)) * 0.65;
        const armR = -2.1 - Math.abs(Math.cos(localPhase)) * 0.65;
        const headNod = Math.sin(localPhase) * 0.14;

        return (
          <group key={i} position={[startX + i * spacing, bounceY, (s0 - 0.5) * 0.4]}>
            {/* Legs */}
            <mesh position={[-0.45, 0.9, 0]} castShadow>
              <boxGeometry args={[0.8, 1.8, 0.85]} />
              <meshStandardMaterial color={pants} roughness={0.8} />
            </mesh>
            <mesh position={[0.45, 0.9, 0]} castShadow>
              <boxGeometry args={[0.8, 1.8, 0.85]} />
              <meshStandardMaterial color={pants} roughness={0.8} />
            </mesh>
            {/* Torso */}
            <mesh position={[0, 2.75, 0]} castShadow>
              <boxGeometry args={[1.8, 1.9, 0.95]} />
              <meshStandardMaterial color={shirt} roughness={0.7} />
            </mesh>
            {/* Head */}
            <mesh position={[0, 4.3, 0]} rotation={[headNod, (s1 - 0.5) * 0.35, 0]} castShadow>
              <boxGeometry args={[1.1, 1.1, 1.1]} />
              <meshStandardMaterial color={skin} roughness={0.7} />
            </mesh>
            {/* Cheering Arms */}
            <group position={[-1.35, 3.45, 0]} rotation={[armL, 0, 0.25]}>
              <mesh position={[0, -0.85, 0]} castShadow>
                <boxGeometry args={[0.75, 1.8, 0.75]} />
                <meshStandardMaterial color={skin} roughness={0.7} />
              </mesh>
            </group>
            <group position={[1.35, 3.45, 0]} rotation={[armR, 0, -0.25]}>
              <mesh position={[0, -0.85, 0]} castShadow>
                <boxGeometry args={[0.75, 1.8, 0.75]} />
                <meshStandardMaterial color={skin} roughness={0.7} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
};
