import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';

export type CrowdBehavior =
  | 'cheering'
  | 'panickingRun'
  | 'pointingLaughing'
  | 'stunnedFreeze'
  | 'waveJump';

export interface CrowdSpawnerProps {
  count?: number;
  behavior?: CrowdBehavior;
  /** Arc radius or row width */
  spread?: number;
  centerZ?: number;
  floorY?: number;
  layout?: 'arc' | 'row';
}

function hash01(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const SHIRT_COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#06b6d4', '#ec4899'];
const PANTS_COLORS = ['#1e293b', '#334155', '#0f172a', '#475569'];
const SKIN_COLORS = ['#fde68a', '#f5d0a9', '#e5b887', '#c68642'];

/**
 * Spawns N lightweight blocky Roblox background NPCs with deterministic outfits and group animations.
 */
export const CrowdSpawner: React.FC<CrowdSpawnerProps> = ({
  count = 12,
  behavior = 'cheering',
  spread = 11,
  centerZ = -6.5,
  floorY = 0,
  layout = 'arc',
}) => {
  const frame = useCurrentFrame();
  const t = frame / 60;

  const npcs = useMemo(
    () =>
      Array.from({length: count}, (_, i) => {
        const u = count <= 1 ? 0.5 : i / (count - 1);
        let x = (u - 0.5) * spread * 2;
        let z = centerZ;
        if (layout === 'arc') {
          const angle = (u - 0.5) * Math.PI * 0.85;
          x = Math.sin(angle) * spread;
          z = centerZ - Math.cos(angle) * (spread * 0.35);
        }
        return {
          x,
          z,
          scale: 0.78 + hash01(i * 17 + 1) * 0.22,
          shirt: SHIRT_COLORS[i % SHIRT_COLORS.length],
          pants: PANTS_COLORS[i % PANTS_COLORS.length],
          skin: SKIN_COLORS[i % SKIN_COLORS.length],
          phase: hash01(i * 29 + 2) * Math.PI * 2,
          dir: i % 2 === 0 ? 1 : -1,
        };
      }),
    [count, spread, centerZ, layout],
  );

  return (
    <group>
      {npcs.map((n, idx) => {
        let posX = n.x;
        let posY = floorY;
        let rotY = Math.atan2(-n.x, -n.z);
        let armLRot = 0;
        let armRRot = 0;

        if (behavior === 'cheering') {
          posY += Math.abs(Math.sin(t * 7 + n.phase)) * 0.45;
          armLRot = -2.5 + Math.sin(t * 9 + n.phase) * 0.35;
          armRRot = -2.5 - Math.sin(t * 9 + n.phase) * 0.35;
        } else if (behavior === 'waveJump') {
          const wave = Math.max(0, Math.sin(t * 5.5 - idx * 0.55));
          posY += wave * 1.1;
          armLRot = -2.7;
          armRRot = -2.7;
        } else if (behavior === 'panickingRun') {
          posX += Math.sin(t * 3.2 + n.phase) * 2.2 * n.dir;
          posY += Math.abs(Math.sin(t * 14 + n.phase)) * 0.25;
          rotY = Math.cos(t * 3.2 + n.phase) * n.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
          armLRot = -2.4 + Math.sin(t * 12 + n.phase) * 0.4;
          armRRot = -2.4 - Math.sin(t * 12 + n.phase) * 0.4;
        } else if (behavior === 'pointingLaughing') {
          posY += Math.abs(Math.sin(t * 10 + n.phase)) * 0.14;
          armRRot = -1.4 + Math.sin(t * 12 + n.phase) * 0.2;
          armLRot = 0.2;
        } else {
          // stunnedFreeze
          armLRot = -0.25;
          armRRot = -0.25;
        }

        return (
          <group
            key={idx}
            position={[posX, posY, n.z]}
            rotation={[0, rotY, 0]}
            scale={[n.scale, n.scale, n.scale]}
          >
            {/* Legs */}
            <mesh position={[-0.45, 0.9, 0]} castShadow>
              <boxGeometry args={[0.85, 1.8, 0.9]} />
              <meshStandardMaterial color={n.pants} roughness={0.6} />
            </mesh>
            <mesh position={[0.45, 0.9, 0]} castShadow>
              <boxGeometry args={[0.85, 1.8, 0.9]} />
              <meshStandardMaterial color={n.pants} roughness={0.6} />
            </mesh>
            {/* Torso */}
            <mesh position={[0, 2.75, 0]} castShadow>
              <boxGeometry args={[1.85, 1.9, 0.95]} />
              <meshStandardMaterial color={n.shirt} roughness={0.55} />
            </mesh>
            {/* Head */}
            <mesh position={[0, 4.3, 0]} castShadow>
              <boxGeometry args={[1.15, 1.15, 1.15]} />
              <meshStandardMaterial color={n.skin} roughness={0.5} />
            </mesh>
            {/* Arms */}
            <group position={[-1.35, 3.4, 0]} rotation={[armLRot, 0, 0]}>
              <mesh position={[0, -0.75, 0]} castShadow>
                <boxGeometry args={[0.8, 1.8, 0.85]} />
                <meshStandardMaterial color={n.skin} roughness={0.5} />
              </mesh>
            </group>
            <group position={[1.35, 3.4, 0]} rotation={[armRRot, 0, 0]}>
              <mesh position={[0, -0.75, 0]} castShadow>
                <boxGeometry args={[0.8, 1.8, 0.85]} />
                <meshStandardMaterial color={n.skin} roughness={0.5} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
};
