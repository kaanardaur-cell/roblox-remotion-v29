import React, {useMemo} from 'react';
import * as THREE from 'three';

function createCourtBannerTexture(trampolineMode: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = trampolineMode ? '#1e1b4b' : '#451a03';
    ctx.fillRect(0, 0, 1024, 360);
    ctx.strokeStyle = trampolineMode ? '#22d3ee' : '#f59e0b';
    ctx.lineWidth = 18;
    ctx.strokeRect(10, 10, 1004, 340);

    ctx.fillStyle = trampolineMode ? '#fde047' : '#fef3c7';
    ctx.font = '900 84px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(trampolineMode ? 'BOUNCE COURT' : 'TRUTH COURT', 512, 145);

    ctx.fillStyle = trampolineMode ? '#38bdf8' : '#fbbf24';
    ctx.font = '800 42px "Segoe UI", Arial, sans-serif';
    ctx.fillText(
      trampolineMode
        ? 'NEW MAYOR IN CHARGE  •  FREE PIZZA'
        : 'EVERY LIE BECOMES REAL  •  ORDER!',
      512,
      250,
    );
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface TownCourtroom3DProps {
  /** Shatters/opens the skylight ceiling after the pink monster truck crashes in */
  roofBroken?: boolean;
  /** Transforms the entire floor into a neon cyan/magenta trampoline park! */
  trampolineMode?: boolean;
  /** Subtle gavel slam animation (0 = resting, 1 = raised) */
  gavelLift?: number;
}

/**
 * Brand-new Stylized 3D Town Courtroom (`floorY = 0`, high ceiling at `y = 15.2`, wide `48x48` floor).
 * Zero CCTV or low-angle clipping. Supports `roofBroken` skylight & `trampolineMode` neon bounce floor!
 */
export const TownCourtroom3D: React.FC<TownCourtroom3DProps> = ({
  roofBroken = false,
  trampolineMode = false,
  gavelLift = 0,
}) => {
  const bannerTex = useMemo(() => createCourtBannerTexture(trampolineMode), [trampolineMode]);

  return (
    <group>
      {/* Warm Wood Courtroom Lighting (shifts to vibrant neon party lighting in trampolineMode) */}
      <ambientLight intensity={trampolineMode ? 0.72 : 0.76} color={trampolineMode ? '#e0e7ff' : '#fffbeb'} />
      <hemisphereLight
        args={[
          trampolineMode ? '#38bdf8' : '#fef3c7',
          trampolineMode ? '#4c1d95' : '#78350f',
          0.65,
        ]}
      />
      <directionalLight
        position={[5, 13.5, 9]}
        intensity={1.38}
        color={trampolineMode ? '#f0f9ff' : '#fff7ed'}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
      />
      {trampolineMode && (
        <>
          <pointLight position={[-5, 6, -1]} intensity={2.4} distance={18} color="#22d3ee" />
          <pointLight position={[5, 6, -1]} intensity={2.4} distance={18} color="#f472b6" />
        </>
      )}

      {/* Wide 48x48 Floor (y = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial
          color={trampolineMode ? '#0f172a' : '#d6c3a5'}
          roughness={trampolineMode ? 0.35 : 0.62}
        />
      </mesh>

      {/* Center Carpet OR Glowing Neon Trampoline Mat! */}
      {trampolineMode ? (
        <group position={[0, 0.08, -0.5]}>
          {/* Dark bouncy trampoline bed */}
          <mesh receiveShadow>
            <boxGeometry args={[14.5, 0.16, 13.0]} />
            <meshStandardMaterial color="#111827" roughness={0.42} />
          </mesh>
          {/* Glowing cyan outer frame pads */}
          <mesh position={[0, 0.08, -6.7]}>
            <boxGeometry args={[15.6, 0.24, 0.75]} />
            <meshStandardMaterial color="#06b6d4" emissive="#22d3ee" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[0, 0.08, 6.7]}>
            <boxGeometry args={[15.6, 0.24, 0.75]} />
            <meshStandardMaterial color="#06b6d4" emissive="#22d3ee" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[-7.45, 0.08, 0]}>
            <boxGeometry args={[0.75, 0.24, 14.0]} />
            <meshStandardMaterial color="#ec4899" emissive="#f472b6" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[7.45, 0.08, 0]}>
            <boxGeometry args={[0.75, 0.24, 14.0]} />
            <meshStandardMaterial color="#ec4899" emissive="#f472b6" emissiveIntensity={0.85} />
          </mesh>
          {/* Neon Grid Lines */}
          {[-4.5, -1.5, 1.5, 4.5].map((gx, i) => (
            <mesh key={`gx_${i}`} position={[gx, 0.095, 0]}>
              <boxGeometry args={[0.1, 0.02, 12.6]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.2} />
            </mesh>
          ))}
          {[-4, -1.3, 1.3, 4].map((gz, i) => (
            <mesh key={`gz_${i}`} position={[0, 0.095, gz]}>
              <boxGeometry args={[14.0, 0.02, 0.1]} />
              <meshStandardMaterial color="#f472b6" emissive="#f472b6" emissiveIntensity={1.2} />
            </mesh>
          ))}
        </group>
      ) : (
        <mesh position={[0, 0.02, -0.5]} receiveShadow>
          <boxGeometry args={[7.2, 0.04, 14.0]} />
          <meshStandardMaterial color="#7f1d1d" roughness={0.85} />
        </mesh>
      )}

      {/* High Ceiling (y = 15.2) with Skylight (breaks open when pink monster truck crashes!) */}
      <group position={[0, 15.2, -1]}>
        <mesh position={[-9.5, 0, 0]}>
          <boxGeometry args={[11, 0.4, 30]} />
          <meshStandardMaterial color="#e7d7c1" />
        </mesh>
        <mesh position={[9.5, 0, 0]}>
          <boxGeometry args={[11, 0.4, 30]} />
          <meshStandardMaterial color="#e7d7c1" />
        </mesh>
        <mesh position={[0, 0, -9.5]}>
          <boxGeometry args={[9, 0.4, 11]} />
          <meshStandardMaterial color="#e7d7c1" />
        </mesh>
        <mesh position={[0, 0, 9.5]}>
          <boxGeometry args={[9, 0.4, 11]} />
          <meshStandardMaterial color="#e7d7c1" />
        </mesh>
        {/* Skylight glass (visible intact before crash, bright blue sky opening after crash) */}
        {!roofBroken ? (
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[8.4, 0.16, 8.4]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.55} roughness={0.15} />
          </mesh>
        ) : (
          <group>
            {/* Bright sky opening + jagged wooden beam edges */}
            <mesh position={[0, 1.2, 0]}>
              <boxGeometry args={[9.5, 0.2, 9.5]} />
              <meshStandardMaterial color="#38bdf8" emissive="#7dd3fc" emissiveIntensity={1.1} />
            </mesh>
            <mesh position={[-3.8, -0.4, -1.5]} rotation={[0.15, 0.2, -0.35]}>
              <boxGeometry args={[2.2, 0.22, 0.35]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
            <mesh position={[3.6, -0.5, 1.2]} rotation={[-0.2, -0.15, 0.4]}>
              <boxGeometry args={[2.4, 0.22, 0.35]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
          </group>
        )}
      </group>

      {/* Rich Wood-Paneled Walls */}
      <mesh position={[0, 7.6, -9.8]} receiveShadow>
        <boxGeometry args={[28, 15.2, 0.5]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.78} />
      </mesh>
      {/* Decorative wood wainscot pillars on back wall */}
      {[-9.5, -5.0, 5.0, 9.5].map((px, i) => (
        <mesh key={`col_${i}`} position={[px, 7.6, -9.35]}>
          <boxGeometry args={[0.85, 15.2, 0.55]} />
          <meshStandardMaterial color="#451a03" roughness={0.68} />
        </mesh>
      ))}
      <mesh position={[-12.4, 7.6, 0]}>
        <boxGeometry args={[0.5, 15.2, 26]} />
        <meshStandardMaterial color="#9a3412" roughness={0.8} />
      </mesh>
      <mesh position={[12.4, 7.6, 0]}>
        <boxGeometry args={[0.5, 15.2, 26]} />
        <meshStandardMaterial color="#9a3412" roughness={0.8} />
      </mesh>

      {/* Tall Arched Side Windows */}
      {[-4.5, 1.5, 7.0].map((wz, i) => (
        <React.Fragment key={`win_${i}`}>
          <mesh position={[-12.05, 6.8, wz]}>
            <boxGeometry args={[0.15, 5.8, 2.6]} />
            <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.65} />
          </mesh>
          <mesh position={[12.05, 6.8, wz]}>
            <boxGeometry args={[0.15, 5.8, 2.6]} />
            <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.65} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Hanging "TRUTH COURT" Banner Above Judge */}
      <mesh position={[0, 9.4, -9.38]}>
        <planeGeometry args={[10.5, 3.6]} />
        <meshStandardMaterial map={bannerTex} roughness={0.4} />
      </mesh>

      {/* Raised Judge's Wooden Bench (z = -6.2) */}
      <group position={[0, 0, -6.2]}>
        {/* Raised dais platform */}
        <mesh position={[0, 0.4, 0]} receiveShadow castShadow>
          <boxGeometry args={[7.4, 0.8, 3.4]} />
          <meshStandardMaterial color="#451a03" roughness={0.7} />
        </mesh>
        {/* Front mahogany desk wall */}
        <mesh position={[0, 1.85, 1.15]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 2.2, 0.65]} />
          <meshStandardMaterial color="#78350f" roughness={0.55} />
        </mesh>
        {/* Gold trim bar */}
        <mesh position={[0, 2.85, 1.48]}>
          <boxGeometry args={[6.65, 0.14, 0.08]} />
          <meshStandardMaterial color="#facc15" metalness={0.65} roughness={0.25} />
        </mesh>
        {/* Desktop ledge */}
        <mesh position={[0, 3.0, 0.95]} castShadow>
          <boxGeometry args={[6.8, 0.18, 1.2]} />
          <meshStandardMaterial color="#5c2808" roughness={0.45} />
        </mesh>
        {/* Oversized Wooden Gavel + Sound Block */}
        <mesh position={[1.4, 3.16, 1.05]}>
          <cylinderGeometry args={[0.28, 0.32, 0.14, 16]} />
          <meshStandardMaterial color="#3b1704" roughness={0.5} />
        </mesh>
        <group
          position={[1.4, 3.35 + gavelLift * 0.55, 1.05]}
          rotation={[0, 0, -0.15 - gavelLift * 0.85]}
        >
          <mesh position={[-0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.07, 1.0, 12]} />
            <meshStandardMaterial color="#92400e" />
          </mesh>
          <mesh position={[0.08, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.55, 14]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
        </group>
      </group>

      {/* Left Prosecutor Table & Right Defense Table (kept pushed outward so center floor is wide open!) */}
      <group position={[-5.4, 0, -2.1]}>
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 2.1, 1.2]} />
          <meshStandardMaterial color="#78350f" roughness={0.6} />
        </mesh>
        <mesh position={[0, 2.14, 0]}>
          <boxGeometry args={[2.8, 0.12, 1.35]} />
          <meshStandardMaterial color="#451a03" roughness={0.5} />
        </mesh>
      </group>
      <group position={[5.4, 0, -2.1]}>
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 2.1, 1.2]} />
          <meshStandardMaterial color="#78350f" roughness={0.6} />
        </mesh>
        <mesh position={[0, 2.14, 0]}>
          <boxGeometry args={[2.8, 0.12, 1.35]} />
          <meshStandardMaterial color="#451a03" roughness={0.5} />
        </mesh>
      </group>

      {/* Spectator Benches pushed cleanly back (z = 9.2 & z = 11.8) so center courtroom is 100% unobstructed */}
      {[9.2, 11.8].map((bz, bi) => (
        <React.Fragment key={`bench_${bi}`}>
          <group position={[-7.0, 0, bz]}>
            <mesh position={[0, 0.75, 0]} castShadow>
              <boxGeometry args={[5.8, 0.2, 1.1]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
            <mesh position={[0, 1.45, 0.45]} castShadow>
              <boxGeometry args={[5.8, 1.2, 0.18]} />
              <meshStandardMaterial color="#5c2808" />
            </mesh>
          </group>
          <group position={[7.0, 0, bz]}>
            <mesh position={[0, 0.75, 0]} castShadow>
              <boxGeometry args={[5.8, 0.2, 1.1]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
            <mesh position={[0, 1.45, 0.45]} castShadow>
              <boxGeometry args={[5.8, 1.2, 0.18]} />
              <meshStandardMaterial color="#5c2808" />
            </mesh>
          </group>
        </React.Fragment>
      ))}
    </group>
  );
};
