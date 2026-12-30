import React from 'react';
import {RobloxSkybox} from '../components/RobloxSkybox';
import {useNeonSignTexture, useRobloxStudTexture} from '../materials/ShadersV5';

/* ========================================================================== *
 * 1. SchoolClassroom (Chalkboard, Desks, Stud Tile Floor)                    *
 * ========================================================================== */
export const SchoolClassroom: React.FC<{boardText?: string}> = ({
  boardText = 'RULE #1: 1 WORD = $1,000',
}) => {
  const floorTex = useRobloxStudTexture('#e2e8f0', 14, 14);
  const boardTex = useNeonSignTexture(boardText, '#064e3b', '#fef08a', '#ffffff');

  return (
    <group>
      <RobloxSkybox mode="day" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial map={floorTex} roughness={0.65} />
      </mesh>
      {/* Classroom cream back wall */}
      <mesh position={[0, 7, -8.5]} receiveShadow>
        <boxGeometry args={[34, 14, 1]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.8} />
      </mesh>
      {/* Green chalkboard with wood frame */}
      <mesh position={[0, 5.2, -7.9]}>
        <boxGeometry args={[10.4, 3.6, 0.25]} />
        <meshStandardMaterial color="#78350f" roughness={0.6} />
      </mesh>
      <mesh position={[0, 5.2, -7.75]}>
        <planeGeometry args={[9.8, 3.1]} />
        <meshBasicMaterial map={boardTex} />
      </mesh>
      {/* Student desks row */}
      {[-4.2, 0, 4.2].map((dx, i) => (
        <group key={i} position={[dx, 0, -2.5]}>
          <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.5, 0.22, 1.6]} />
            <meshStandardMaterial color="#b45309" roughness={0.55} />
          </mesh>
          <mesh position={[-1.0, 0.7, -0.6]}>
            <boxGeometry args={[0.16, 1.4, 0.16]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[1.0, 0.7, -0.6]}>
            <boxGeometry args={[0.16, 1.4, 0.16]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[-1.0, 0.7, 0.6]}>
            <boxGeometry args={[0.16, 1.4, 0.16]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[1.0, 0.7, 0.6]}>
            <boxGeometry args={[0.16, 1.4, 0.16]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ========================================================================== *
 * 2. GroceryStore (BLOX MART Banner, Colorful Shelves, Checkout Counter)     *
 * ========================================================================== */
export const GroceryStore: React.FC = () => {
  const floorTex = useRobloxStudTexture('#f1f5f9', 16, 16);
  const bannerTex = useNeonSignTexture('BLOX MART // SILENT ZONE', '#1e3a8a', '#facc15', '#ffffff');
  const boxColors = ['#ef4444', '#22c55e', '#f59e0b', '#38bdf8', '#a855f7'];

  return (
    <group>
      <RobloxSkybox mode="day" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[56, 56]} />
        <meshStandardMaterial map={floorTex} roughness={0.55} />
      </mesh>
      <mesh position={[0, 7, -9.5]} receiveShadow>
        <boxGeometry args={[36, 14, 1]} />
        <meshStandardMaterial color="#dbeafe" roughness={0.75} />
      </mesh>
      <mesh position={[0, 6.8, -8.9]}>
        <planeGeometry args={[10.5, 2.4]} />
        <meshBasicMaterial map={bannerTex} />
      </mesh>
      {/* Store shelves with blocky cereal/snack boxes */}
      {[-6.5, 6.5].map((sx, side) => (
        <group key={side} position={[sx, 0, -4.5]}>
          <mesh position={[0, 2.6, 0]} castShadow>
            <boxGeometry args={[4.4, 5.2, 1.4]} />
            <meshStandardMaterial color="#334155" roughness={0.6} />
          </mesh>
          {[1.4, 2.8, 4.2].map((sy, r) =>
            [-1.4, -0.45, 0.5, 1.45].map((bx, c) => (
              <mesh key={`${r}-${c}`} position={[bx, sy, 0.72]} castShadow>
                <boxGeometry args={[0.72, 0.9, 0.55]} />
                <meshStandardMaterial color={boxColors[(r * 3 + c + side) % boxColors.length]} roughness={0.45} />
              </mesh>
            )),
          )}
        </group>
      ))}
      {/* Checkout counter */}
      <mesh position={[0, 1.1, -3.2]} castShadow>
        <boxGeometry args={[4.8, 2.2, 1.8]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.45} />
      </mesh>
    </group>
  );
};

/* ========================================================================== *
 * 3. JailCell (Concrete Studs, Iron Bars, JAIL BLOCK A Sign)                 *
 * ========================================================================== */
export const JailCell: React.FC = () => {
  const floorTex = useRobloxStudTexture('#475569', 14, 14);
  const signTex = useNeonSignTexture('JAIL BLOCK A', '#0f172a', '#ef4444', '#fca5a5');

  return (
    <group>
      <RobloxSkybox mode="night" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial map={floorTex} roughness={0.85} />
      </mesh>
      <mesh position={[0, 6.5, -7.5]} receiveShadow>
        <boxGeometry args={[28, 13, 1]} />
        <meshStandardMaterial color="#334155" roughness={0.9} />
      </mesh>
      <mesh position={[0, 6.5, -6.95]}>
        <planeGeometry args={[7.2, 1.8]} />
        <meshBasicMaterial map={signTex} />
      </mesh>
      {/* Front-side iron cell bars framed nicely behind/around actor */}
      {[-4.8, -3.2, -1.6, 1.6, 3.2, 4.8].map((bx, i) => (
        <mesh key={i} position={[bx, 4.5, -3.2]} castShadow>
          <cylinderGeometry args={[0.12, 0.12, 9.0, 8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.25} />
        </mesh>
      ))}
      <mesh position={[0, 4.5, -3.2]}>
        <boxGeometry args={[12, 0.28, 0.28]} />
        <meshStandardMaterial color="#64748b" metalness={0.75} />
      </mesh>
      {/* Prison bunk */}
      <mesh position={[3.6, 0.8, -5.8]} castShadow>
        <boxGeometry args={[3.2, 0.4, 1.8]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
      </mesh>
    </group>
  );
};

/* ========================================================================== *
 * 4. LuxuryMansion (Marble Stud Floor, Red Carpet, Golden Pillars, Vault)    *
 * ========================================================================== */
export const LuxuryMansion: React.FC = () => {
  const floorTex = useRobloxStudTexture('#f8fafc', 16, 16);
  const plaqueTex = useNeonSignTexture('$1,000,000 MANSION', '#451a03', '#facc15', '#fef08a');

  return (
    <group>
      <RobloxSkybox mode="sunset" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial map={floorTex} roughness={0.25} metalness={0.2} />
      </mesh>
      {/* Royal red carpet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[4.4, 34]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.7} />
      </mesh>
      {/* Mansion grand wall */}
      <mesh position={[0, 7.5, -9.5]} receiveShadow>
        <boxGeometry args={[38, 15, 1]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.5} />
      </mesh>
      {/* Giant golden mansion doors */}
      <mesh position={[0, 3.6, -8.9]} castShadow>
        <boxGeometry args={[5.4, 7.2, 0.35]} />
        <meshStandardMaterial color="#facc15" metalness={0.82} roughness={0.2} />
      </mesh>
      <mesh position={[0, 8.6, -8.9]}>
        <planeGeometry args={[9.2, 2.2]} />
        <meshBasicMaterial map={plaqueTex} />
      </mesh>
      {/* Twin marble & gold columns */}
      {[-5.5, 5.5].map((px, i) => (
        <group key={i} position={[px, 0, -7.0]}>
          <mesh position={[0, 5.0, 0]} castShadow>
            <cylinderGeometry args={[0.7, 0.85, 10, 14]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.35} />
          </mesh>
          <mesh position={[0, 10.2, 0]}>
            <boxGeometry args={[2.1, 0.6, 2.1]} />
            <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
