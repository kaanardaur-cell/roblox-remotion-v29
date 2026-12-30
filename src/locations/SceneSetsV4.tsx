import React from 'react';
import {useCurrentFrame} from 'remotion';
import {RobloxSkybox} from '../components/RobloxSkybox';
import {
  MoltenLavaShaderMaterial,
  useBuildingWindowTexture,
  useNeonSignTexture,
  useRobloxStudTexture,
} from '../materials/ShadersV5';

/* ========================================================================== *
 * 1. CyberpunkNeonAlley (V5: Stud Road, Window Grids, Neon Signs, Lamps)     *
 * ========================================================================== */
export const CyberpunkNeonAlley: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 0.82 + Math.sin(frame * 0.18) * 0.18;
  const roadTex = useRobloxStudTexture('#111827', 24, 24);
  const bldgTex = useBuildingWindowTexture('#1e1b4b', '#22d3ee', '#f472b6');
  const signLeft = useNeonSignTexture('BLOX CYBER', '#090d16', '#ec4899', '#fdf2f8');
  const signRight = useNeonSignTexture('AURA 24/7', '#090d16', '#22d3ee', '#ecfeff');

  return (
    <group>
      <RobloxSkybox mode="night" />
      {/* Wet reflective Roblox stud asphalt street */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial map={roadTex} roughness={0.22} metalness={0.45} />
      </mesh>
      {/* Neon road center stripe & side curbs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <planeGeometry args={[0.45, 90]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>
      {[-5.2, 5.2].map((cx, i) => (
        <mesh key={i} position={[cx, 0.14, 0]} receiveShadow>
          <boxGeometry args={[0.7, 0.28, 90]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
      ))}
      {/* Left & Right Cyber Buildings with glowing windows & readable neon signs */}
      {[-9.5, 9.5].map((x, side) =>
        [-18, -6, 6].map((z, idx) => (
          <group key={`${side}-${idx}`} position={[x, 0, z]}>
            <mesh position={[0, 11, 0]} castShadow receiveShadow>
              <boxGeometry args={[7, 22, 9]} />
              <meshStandardMaterial map={bldgTex} roughness={0.55} />
            </mesh>
            {/* Glowing neon accent bar */}
            <mesh position={[side === 0 ? 3.56 : -3.56, 5.5 + idx * 1.8, 0]}>
              <boxGeometry args={[0.14, 0.65, 7.2]} />
              <meshBasicMaterial color={(side + idx) % 2 === 0 ? '#ec4899' : '#22d3ee'} transparent opacity={pulse} />
            </mesh>
            {/* Readable storefront neon sign on mid buildings */}
            {idx === 1 && (
              <mesh
                position={[side === 0 ? 3.65 : -3.65, 9.2, 0]}
                rotation={[0, side === 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
              >
                <planeGeometry args={[6.4, 2.0]} />
                <meshBasicMaterial map={side === 0 ? signLeft : signRight} />
              </mesh>
            )}
          </group>
        )),
      )}
      {/* Cyber Streetlamps */}
      {[-5.2, 5.2].map((lx, s) =>
        [-12, 2].map((lz, j) => (
          <group key={`lamp-${s}-${j}`} position={[lx, 0, lz]}>
            <mesh position={[0, 4.2, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.16, 8.4, 8]} />
              <meshStandardMaterial color="#1e293b" metalness={0.7} />
            </mesh>
            <mesh position={[s === 0 ? 0.65 : -0.65, 8.3, 0]}>
              <boxGeometry args={[1.5, 0.22, 0.45]} />
              <meshBasicMaterial color={s === 0 ? '#22d3ee' : '#ec4899'} />
            </mesh>
          </group>
        )),
      )}
    </group>
  );
};

/* ========================================================================== *
 * 2. SkyscraperRooftop (V5: Stud Helipad & Lit Skyline Towers)               *
 * ========================================================================== */
export const SkyscraperRooftop: React.FC = () => {
  const roofTex = useRobloxStudTexture('#475569', 10, 10);
  const towerTex = useBuildingWindowTexture('#1e293b', '#fef08a', '#bae6fd');

  return (
    <group>
      <RobloxSkybox mode="day" />
      <mesh position={[0, -0.5, 0]} receiveShadow>
        <boxGeometry args={[28, 1, 28]} />
        <meshStandardMaterial map={roofTex} roughness={0.75} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[4.2, 4.9, 32]} />
        <meshBasicMaterial color="#facc15" />
      </mesh>
      {[
        [-16, -24, 22],
        [16, -26, 26],
        [-6, -32, 30],
        [9, -30, 20],
      ].map(([x, z, h], idx) => (
        <mesh key={idx} position={[x, h * 0.5 - 14, z]}>
          <boxGeometry args={[8, h, 8]} />
          <meshStandardMaterial map={towerTex} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
};

/* ========================================================================== *
 * 3. CourtroomStage (V5: Golden Plaque, Gavel, Polished Floor)               *
 * ========================================================================== */
export const CourtroomStage: React.FC = () => {
  const plaqueTex = useNeonSignTexture('TOWN COURTROOM', '#451a03', '#facc15', '#fef08a');
  const floorTex = useRobloxStudTexture('#78350f', 16, 16);

  return (
    <group>
      <RobloxSkybox mode="night" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial map={floorTex} roughness={0.45} />
      </mesh>
      <mesh position={[0, 7, -10]} receiveShadow>
        <boxGeometry args={[36, 14, 1]} />
        <meshStandardMaterial color="#451a03" roughness={0.65} />
      </mesh>
      {/* Courtroom wall plaque */}
      <mesh position={[0, 6.2, -9.45]}>
        <planeGeometry args={[8.5, 2.4]} />
        <meshBasicMaterial map={plaqueTex} />
      </mesh>
      {/* Judge bench + golden trim + wooden gavel */}
      <mesh position={[0, 1.3, -5.8]} castShadow receiveShadow>
        <boxGeometry args={[9.5, 2.6, 2.2]} />
        <meshStandardMaterial color="#92400e" roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.64, -4.8]}>
        <boxGeometry args={[9.7, 0.14, 0.25]} />
        <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[-3.2, 0.9, -1.2]} castShadow>
        <boxGeometry args={[1.6, 1.8, 1.4]} />
        <meshStandardMaterial color="#78350f" roughness={0.5} />
      </mesh>
      <mesh position={[3.2, 0.9, -1.2]} castShadow>
        <boxGeometry args={[1.6, 1.8, 1.4]} />
        <meshStandardMaterial color="#78350f" roughness={0.5} />
      </mesh>
    </group>
  );
};

/* ========================================================================== *
 * 4. VolcanoArena (V5: Live GLSL Flowing Molten Lava + Stud Obsidian Deck)   *
 * ========================================================================== */
export const VolcanoArena: React.FC = () => {
  const obsidianTex = useRobloxStudTexture('#1c1917', 8, 8);

  return (
    <group>
      <RobloxSkybox mode="alert" />
      {/* Live animated GLSL Molten Lava Sea */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 0]}>
        <planeGeometry args={[140, 140]} />
        <MoltenLavaShaderMaterial />
      </mesh>
      {/* Stud-textured Obsidian Combat Platform */}
      <mesh position={[0, -0.4, 0]} receiveShadow>
        <cylinderGeometry args={[8.5, 9.5, 0.8, 8]} />
        <meshStandardMaterial map={obsidianTex} roughness={0.8} />
      </mesh>
      {/* Glowing magma rim around platform */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <ringGeometry args={[8.35, 8.95, 32]} />
        <meshBasicMaterial color="#fb923c" />
      </mesh>
      {/* Jagged volcanic spires */}
      {[-12, 12, -16, 16].map((x, idx) => (
        <mesh key={idx} position={[x, 3.5, -14 - idx * 2]}>
          <coneGeometry args={[3.2, 11, 5]} />
          <meshStandardMaterial color="#292524" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
};

/* ========================================================================== *
 * 5. CloudHeaven (V5: Stud Cloud Deck, Golden Pillars & Radiant Sun Halo)    *
 * ========================================================================== */
export const CloudHeaven: React.FC = () => {
  const marbleTex = useRobloxStudTexture('#f8fafc', 10, 10);

  return (
    <group>
      <RobloxSkybox mode="day" />
      <mesh position={[0, -0.45, 0]} receiveShadow>
        <cylinderGeometry args={[11, 12, 0.9, 16]} />
        <meshStandardMaterial map={marbleTex} roughness={0.65} />
      </mesh>
      {/* Radiant golden halo arch behind pillars */}
      <mesh position={[0, 7.5, -8.5]}>
        <ringGeometry args={[4.6, 5.5, 36]} />
        <meshBasicMaterial color="#fef08a" transparent opacity={0.75} />
      </mesh>
      {[-6.5, 6.5].map((x, idx) => (
        <group key={idx} position={[x, 0, -6.5]}>
          <mesh position={[0, 4.5, 0]} castShadow>
            <cylinderGeometry args={[0.7, 0.85, 9, 12]} />
            <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0, 9.2, 0]}>
            <boxGeometry args={[2.1, 0.6, 2.1]} />
            <meshStandardMaterial color="#fde047" metalness={0.7} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
