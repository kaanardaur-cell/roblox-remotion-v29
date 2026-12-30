import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';

function createSilenceSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, 996, 228);
    ctx.fillStyle = '#f87171';
    ctx.font = '900 92px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SHHH! QUIET LIBRARY', 512, 104);
    ctx.fillStyle = '#fde047';
    ctx.font = '800 40px "Segoe UI", Arial, sans-serif';
    ctx.fillText('2:00 AM  •  MIDTERM CRAM ZONE', 512, 194);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface MidnightLibraryHallProps {
  /** Drops a spinning mirror disco ball & colorful party spotlights down into the quiet library! */
  discoActive?: boolean;
}

/**
 * Brand-new Stylized 3D 2 AM University Library (`floorY = 0`, high ceiling at `y = 14.5`).
 * Towering oak bookshelves, side study tables with glowing green banker's lamps, stacked textbooks,
 * neon "SHHH! QUIET LIBRARY" sign, and an optional spinning disco ball + DJ cart in the center aisle!
 */
export const MidnightLibraryHall: React.FC<MidnightLibraryHallProps> = ({discoActive = false}) => {
  const frame = useCurrentFrame();
  const signTex = useMemo(() => createSilenceSignTexture(), []);
  const bookColors = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899'];

  const discoHueColor = ['#f43f5e', '#38bdf8', '#facc15', '#4ade80', '#c084fc'][
    Math.floor(frame / 10) % 5
  ];

  return (
    <group>
      {/* Cozy moody 2 AM study lighting + party strobe when Mascot drops the disco ball */}
      <ambientLight intensity={discoActive ? 0.65 : 0.52} color="#e2e8f0" />
      <hemisphereLight args={['#fef3c7', '#1e1b4b', 0.52]} />
      <directionalLight
        position={[4, 13, 6]}
        intensity={1.15}
        color="#fef3c7"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
      />
      <pointLight position={[-4.5, 4.2, -2]} intensity={9} distance={15} color="#4ade80" />
      <pointLight position={[4.5, 4.2, -2]} intensity={9} distance={15} color="#4ade80" />
      {discoActive && (
        <>
          <pointLight position={[0, 6.2, 0]} intensity={24} distance={22} color={discoHueColor} />
          <pointLight position={[2.8, 4.8, 1.5]} intensity={14} distance={18} color="#38bdf8" />
        </>
      )}

      {/* Warm Hardwood Library Floor (y = 0, oversized so low-angle shots never see an edge!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} receiveShadow>
        <planeGeometry args={[56, 56]} />
        <meshStandardMaterial color="#3f2718" roughness={0.62} metalness={0.08} />
      </mesh>
      {/* Deep Crimson Center Carpet Runner */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 2]} receiveShadow>
        <planeGeometry args={[4.6, 40]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.92} />
      </mesh>

      {/* High Ceiling (y = 14.8 — zero camera clipping!) & Walls */}
      <mesh position={[0, 14.8, -2]}>
        <boxGeometry args={[28, 0.3, 28]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.85} />
      </mesh>
      <mesh position={[0, 7.4, -8.2]} receiveShadow>
        <boxGeometry args={[26, 14.8, 0.4]} />
        <meshStandardMaterial color="#1c1917" roughness={0.82} />
      </mesh>
      <mesh position={[-9.8, 7.4, -1.5]}>
        <boxGeometry args={[0.4, 14.8, 22]} />
        <meshStandardMaterial color="#292524" roughness={0.85} />
      </mesh>
      <mesh position={[9.8, 7.4, -1.5]}>
        <boxGeometry args={[0.4, 14.8, 22]} />
        <meshStandardMaterial color="#292524" roughness={0.85} />
      </mesh>

      {/* Neon "SHHH! QUIET LIBRARY" Sign on Back Wall */}
      <mesh position={[0, 7.2, -7.88]}>
        <boxGeometry args={[8.4, 2.05, 0.16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      <mesh position={[0, 7.2, -7.78]}>
        <planeGeometry args={[8.1, 1.88]} />
        <meshStandardMaterial map={signTex} emissive="#ffffff" emissiveMap={signTex} emissiveIntensity={0.65} />
      </mesh>

      {/* Towering Back Wall Oak Bookshelves */}
      {[-5.6, 0, 5.6].map((bx, sIdx) => (
        <group key={sIdx} position={[bx, 0, -7.3]}>
          <mesh position={[0, 2.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 5.8, 1.1]} />
            <meshStandardMaterial color="#451a03" roughness={0.75} />
          </mesh>
          {[0.9, 2.0, 3.1, 4.2, 5.2].map((sy, rIdx) => (
            <group key={rIdx} position={[0, sy, 0.35]}>
              <mesh position={[0, -0.28, 0.1]}>
                <boxGeometry args={[4.1, 0.08, 0.65]} />
                <meshStandardMaterial color="#78350f" />
              </mesh>
              {[-1.6, -0.96, -0.32, 0.32, 0.96, 1.6].map((px, cIdx) => (
                <mesh key={cIdx} position={[px, 0.14, 0.14]}>
                  <boxGeometry args={[0.46, 0.72, 0.34]} />
                  <meshStandardMaterial
                    color={bookColors[(sIdx * 3 + rIdx + cIdx) % bookColors.length]}
                    roughness={0.55}
                  />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}

      {/* Side Study Tables with Green Banker's Lamps & Energy Drink Cans (x = ±5.4, center aisle 100% clear!) */}
      {[-5.4, 5.4].map((tx, idx) => (
        <group key={idx} position={[tx, 0, -2.2]}>
          <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.6, 0.2, 5.6]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          {/* Table legs */}
          {[-1.0, 1.0].map((lx, li) =>
            [-2.4, 2.4].map((lz, zi) => (
              <mesh key={`${li}_${zi}`} position={[lx, 0.75, lz]} castShadow>
                <boxGeometry args={[0.18, 1.5, 0.18]} />
                <meshStandardMaterial color="#451a03" />
              </mesh>
            )),
          )}
          {/* Glowing Green Banker's Desk Lamp */}
          <group position={[0, 1.65, 0]}>
            <mesh position={[0, 0.35, 0]}>
              <cylinderGeometry args={[0.06, 0.16, 0.7, 10]} />
              <meshStandardMaterial color="#d97706" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.76, 0]}>
              <boxGeometry args={[0.68, 0.28, 0.38]} />
              <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.4} />
            </mesh>
          </group>
          {/* Textbook stack + neon green energy drink cans */}
          {[0, 1, 2, 3].map((b) => (
            <mesh key={b} position={[idx === 0 ? 0.45 : -0.45, 1.75 + b * 0.2, -1.6]} castShadow>
              <boxGeometry args={[0.82, 0.18, 0.62]} />
              <meshStandardMaterial color={bookColors[(b + idx) % bookColors.length]} />
            </mesh>
          ))}
          {[1.2, 1.55, 1.9].map((cz, ci) => (
            <mesh key={ci} position={[idx === 0 ? 0.5 : -0.5, 1.85, cz]}>
              <cylinderGeometry args={[0.1, 0.1, 0.4, 10]} />
              <meshStandardMaterial color="#84cc16" emissive="#65a30d" emissiveIntensity={0.5} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Spinning Mirror Disco Ball + Glowing Portable Party Speaker when Mascot invades! */}
      {discoActive && (
        <group>
          {/* Disco ball hanging cleanly overhead at y = 7.4 */}
          <group position={[0, 7.4, -0.6]} rotation={[0, frame * 0.08, 0]}>
            <mesh position={[0, 3.6, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 7.2, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
            </mesh>
            <mesh>
              <icosahedronGeometry args={[0.92, 1]} />
              <meshStandardMaterial
                color="#e2e8f0"
                emissive={discoHueColor}
                emissiveIntensity={0.75}
                metalness={0.92}
                roughness={0.12}
              />
            </mesh>
          </group>
          {/* Portable Glowing Party Boombox cleanly beside center aisle */}
          <group position={[-1.95, 0, -0.4]} rotation={[0, 0.4, 0]}>
            <mesh position={[0, 0.95, 0]} castShadow>
              <boxGeometry args={[1.3, 1.9, 0.95]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} />
            </mesh>
            <mesh position={[0, 1.32, 0.49]}>
              <ringGeometry args={[0.22, 0.42 + Math.sin(frame * 0.6) * 0.04, 18]} />
              <meshBasicMaterial color={discoHueColor} />
            </mesh>
            <mesh position={[0, 0.55, 0.49]}>
              <ringGeometry args={[0.18, 0.34 + Math.cos(frame * 0.6) * 0.04, 18]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};
