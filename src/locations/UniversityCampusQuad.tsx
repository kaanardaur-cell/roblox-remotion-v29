import React, {useMemo} from 'react';
import * as THREE from 'three';
import {SwayingTree} from './LivingWorldProps';

function createCampusBannerTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, 996, 228);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 84px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 512, 102);
    ctx.fillStyle = '#fef08a';
    ctx.font = '800 42px "Segoe UI", Arial, sans-serif';
    ctx.fillText(subtitle, 512, 192);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface UniversityCampusQuadProps {
  mood?: 'day' | 'sunset';
  enableRealShadows?: boolean;
}

/**
 * Brand-new Stylized 3D University Campus Quad (`floorY = 0`).
 * Brick Ivy-League main hall with clock tower, green courtyard lawns, wide brick center walkway
 * (`|x| < 4.5` stays 100% open for character choreography!), side study benches piled with textbooks,
 * campus trash bin (for Dave!), swaying campus trees, and "MIDTERM WEEK" banner.
 */
export const UniversityCampusQuad: React.FC<UniversityCampusQuadProps> = ({
  mood = 'day',
  enableRealShadows = true,
}) => {
  const isSunset = mood === 'sunset';
  const bannerTex = useMemo(
    () => createCampusBannerTexture('MIDTERM WEEK', 'NO FUN ALLOWED  •  STUDY 24/7'),
    [],
  );

  const bookColors = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7'];

  return (
    <group>
      {/* Crisp campus sunlight */}
      <ambientLight intensity={isSunset ? 0.56 : 0.65} color={isSunset ? '#fed7aa' : '#f8fafc'} />
      <hemisphereLight
        args={[isSunset ? '#fb923c' : '#bae6fd', '#15803d', isSunset ? 0.62 : 0.72]}
      />
      <directionalLight
        position={isSunset ? [-16, 18, 14] : [14, 26, 16]}
        intensity={isSunset ? 1.85 : 2.05}
        color={isSunset ? '#fdba74' : '#fffbeb'}
        castShadow={enableRealShadows}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
      />

      {/* Lush green campus quad lawn */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -4]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color={isSunset ? '#2e6f40' : '#4ade80'} roughness={0.92} />
      </mesh>

      {/* Wide center stone-brick campus walkway (|x| < 4.8 completely flat at y = 0!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]} receiveShadow>
        <planeGeometry args={[9.6, 54]} />
        <meshStandardMaterial color={isSunset ? '#d6c3a5' : '#e2e8f0'} roughness={0.78} />
      </mesh>
      {/* Warm terracotta brick curbs flanking walkway */}
      {[-4.95, 4.95].map((cx, idx) => (
        <mesh key={idx} position={[cx, 0.08, -2]} receiveShadow>
          <boxGeometry args={[0.35, 0.16, 54]} />
          <meshStandardMaterial color="#b45309" roughness={0.8} />
        </mesh>
      ))}

      {/* Classic Brick University Main Hall + Clock Tower in Background (z = -18) */}
      <group position={[0, 0, -18]}>
        {/* Main red-brick academic building */}
        <mesh position={[0, 6.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[24, 12.4, 8]} />
          <meshStandardMaterial color="#991b1b" roughness={0.82} />
        </mesh>
        {/* Cream stone cornice & pitched roof */}
        <mesh position={[0, 12.6, 0]} castShadow>
          <boxGeometry args={[24.6, 0.55, 8.6]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.65} />
        </mesh>
        <mesh position={[0, 14.3, 0]} castShadow>
          <boxGeometry args={[22.8, 2.9, 7.2]} />
          <meshStandardMaterial color="#334155" roughness={0.7} />
        </mesh>
        {/* Grand Stone Columns */}
        {[-6.5, -3.5, 3.5, 6.5].map((px, i) => (
          <mesh key={i} position={[px, 4.6, 4.3]} castShadow>
            <cylinderGeometry args={[0.42, 0.48, 9.2, 12]} />
            <meshStandardMaterial color="#f5f5f4" roughness={0.6} />
          </mesh>
        ))}
        {/* Arched Wooden Entrance */}
        <mesh position={[0, 2.6, 4.08]}>
          <boxGeometry args={[4.4, 5.2, 0.25]} />
          <meshStandardMaterial color="#451a03" roughness={0.75} />
        </mesh>
        {/* University Windows */}
        {[-9.2, -5.0, 5.0, 9.2].map((wx, wi) =>
          [3.2, 7.6].map((wy, hi) => (
            <mesh key={`${wi}_${hi}`} position={[wx, wy, 4.08]}>
              <boxGeometry args={[1.6, 2.4, 0.12]} />
              <meshStandardMaterial
                color={isSunset ? '#fde68a' : '#bae6fd'}
                emissive={isSunset ? '#f59e0b' : '#000000'}
                emissiveIntensity={isSunset ? 0.7 : 0}
                roughness={0.22}
              />
            </mesh>
          )),
        )}
        {/* Tall Campus Bell / Clock Tower */}
        <mesh position={[0, 17.8, 0]} castShadow>
          <boxGeometry args={[5.4, 8.2, 5.4]} />
          <meshStandardMaterial color="#7f1d1d" roughness={0.8} />
        </mesh>
        {/* Glowing Clock Face */}
        <mesh position={[0, 19.2, 2.76]}>
          <circleGeometry args={[1.55, 24]} />
          <meshStandardMaterial color="#fefce8" emissive="#fef08a" emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0, 19.2, 2.8]} rotation={[0, 0, -0.5]}>
          <boxGeometry args={[0.14, 1.1, 0.05]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0.35, 19.2, 2.8]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.12, 0.85, 0.05]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Tower Spire */}
        <mesh position={[0, 23.8, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[4.2, 4.0, 4]} />
          <meshStandardMaterial color="#1e293b" roughness={0.65} />
        </mesh>

        {/* HUGE "MIDTERM WEEK — NO FUN ALLOWED" Campus Banner */}
        <mesh position={[0, 8.9, 4.35]}>
          <boxGeometry args={[10.4, 2.55, 0.16]} />
          <meshStandardMaterial color="#450a0a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 8.9, 4.46]}>
          <planeGeometry args={[10.1, 2.35]} />
          <meshStandardMaterial map={bannerTex} emissive="#ffffff" emissiveMap={bannerTex} emissiveIntensity={0.22} />
        </mesh>
      </group>

      {/* Side Brick Dorm Wings framing left & right (x = ±15.5, well outside camera lane!) */}
      {[-15.5, 15.5].map((bx, i) => (
        <group key={i} position={[bx, 0, -4]}>
          <mesh position={[0, 5.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[7.2, 11, 18]} />
            <meshStandardMaterial color={i === 0 ? '#b45309' : '#9a3412'} roughness={0.82} />
          </mesh>
          <mesh position={[0, 11.2, 0]}>
            <boxGeometry args={[7.6, 0.45, 18.4]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Side Study Benches with Giant Textbook Stacks (safely at x = ±6.4, zero walkway overlap!) */}
      {[-6.4, 6.4].map((sx, sideIdx) => (
        <group key={sideIdx} position={[sx, 0, -4.5]} rotation={[0, sideIdx === 0 ? 0.3 : -0.3, 0]}>
          {/* Wooden bench */}
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.8, 0.22, 1.05]} />
            <meshStandardMaterial color="#92400e" roughness={0.75} />
          </mesh>
          <mesh position={[-1.1, 0.36, 0]}>
            <boxGeometry args={[0.2, 0.72, 0.9]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[1.1, 0.36, 0]}>
            <boxGeometry args={[0.2, 0.72, 0.9]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          {/* Giant stack of 5 colorful textbooks */}
          {bookColors.map((col, bi) => (
            <mesh
              key={bi}
              position={[-0.65 + (bi % 2) * 0.08, 0.94 + bi * 0.22, 0.05]}
              rotation={[0, (bi - 2) * 0.12, 0]}
              castShadow
            >
              <boxGeometry args={[0.92, 0.2, 0.68]} />
              <meshStandardMaterial color={col} roughness={0.55} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Cute Campus Trash Can on right edge (at [2.6, 0, -0.8] — perfect for Dave reciting math to it!) */}
      <group position={[2.6, 0, -0.8]}>
        <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.56, 0.46, 1.7, 14]} />
          <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.74, 0]}>
          <torusGeometry args={[0.56, 0.06, 8, 18]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Crumpled math homework sticking out */}
        <mesh position={[0.1, 1.82, 0.05]} rotation={[0.4, 0.5, 0.2]}>
          <boxGeometry args={[0.38, 0.34, 0.32]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} />
        </mesh>
      </group>

      {/* Swaying Campus Trees along the lawn edges */}
      <SwayingTree position={[-8.6, 0, -10.5]} scale={1.15} />
      <SwayingTree position={[8.6, 0, -10.5]} scale={1.2} />
      <SwayingTree position={[-9.2, 0, 2.5]} scale={1.05} />
      <SwayingTree position={[9.2, 0, 2.5]} scale={1.1} />
    </group>
  );
};
