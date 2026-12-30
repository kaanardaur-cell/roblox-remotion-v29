import React, {useMemo} from 'react';
import * as THREE from 'three';
import {
  CinemaLightingV20,
  FloatingMotesV20,
  VolumetricGodRaysV20,
} from '../lighting/CinemaLightingV20';

function makeCafeMenuTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 768, 256);

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 740, 228);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.font = '900 44px Georgia, serif';
  ctx.fillText('ROASTERY  CAFE', 384, 72);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 28px "Trebuchet MS", sans-serif';
  ctx.fillText('ESPRESSO   •   CARAMEL LATTE   •   FLAT WHITE', 384, 142);
  ctx.fillStyle = '#fdba74';
  ctx.fillText('FRESH CROISSANT   •   MATCHA   •   TIRAMISU', 384, 196);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Engine V21 Cinema Interior: Cozy Pixar Coffee Shop / Roastery Lounge
 * - Warm sunlit herringbone oak floor + exposed warm brick back wall
 * - Tall arched sunlit cafe windows casting animated volumetric god rays across the room
 * - Espresso bar counter, chrome espresso machine, illuminated pastry display & glowing chalkboard menu
 * - Hanging warm Edison pendant lamps, potted lush green plants & floating sunlit dust motes
 */
export const CozyCinemaCafeV21: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / 60;
  const steamY = (t * 0.65) % 1;
  const menuTex = useMemo(() => makeCafeMenuTexture(), []);

  return (
    <group>
      <CinemaLightingV20 preset="pixarGolden" shadowBounds={20} fogDensity={0.008} />

      {/* Solid Subfloor under Oak Planks so ZERO dark seam gaps ever appear! */}
      <mesh position={[0, -0.01, -2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color="#5c361a" roughness={0.6} />
      </mesh>

      {/* Warm Polished Oak Plank Floor at y = 0 */}
      {Array.from({length: 14}).map((_, idx) => (
        <mesh
          key={idx}
          position={[-9.75 + idx * 1.5, 0, -2]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[1.51, 22]} />
          <meshPhysicalMaterial
            color={idx % 2 === 0 ? '#9a6539' : '#85532c'}
            roughness={0.34}
            clearcoat={0.38}
          />
        </mesh>
      ))}

      {/* Warm Cream Plaster Left/Right Walls & Terracotta Brick Accent Back Wall */}
      <mesh position={[0, 5.5, -10]} receiveShadow>
        <boxGeometry args={[22, 11, 0.5]} />
        <meshStandardMaterial color="#7c3a27" roughness={0.86} />
      </mesh>
      <mesh position={[-10.5, 5.5, -1]} receiveShadow>
        <boxGeometry args={[0.5, 11, 20]} />
        <meshStandardMaterial color="#f5ebe0" roughness={0.82} />
      </mesh>
      <mesh position={[10.5, 5.5, -1]} receiveShadow>
        <boxGeometry args={[0.5, 11, 20]} />
        <meshStandardMaterial color="#f5ebe0" roughness={0.82} />
      </mesh>
      {/* Ceiling with dark timber beams */}
      <mesh position={[0, 10.6, -1]}>
        <boxGeometry args={[22, 0.4, 20]} />
        <meshStandardMaterial color="#3b2618" roughness={0.85} />
      </mesh>
      {[-7, -3, 1, 5].map((bz, i) => (
        <mesh key={i} position={[0, 10.1, bz]} castShadow>
          <boxGeometry args={[21, 0.45, 0.48]} />
          <meshStandardMaterial color="#27170e" roughness={0.78} />
        </mesh>
      ))}

      {/* Sunlit Arched Cafe Windows on Left Wall casting golden shafts */}
      {[-5.5, -0.5].map((wz, idx) => (
        <group key={idx} position={[-10.18, 4.8, wz]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <planeGeometry args={[3.4, 5.4]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
          {/* Dark window mullions */}
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[0.14, 5.4, 0.08]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.6, 0.04]}>
            <boxGeometry args={[3.4, 0.14, 0.08]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Espresso Bar Counter in Background (z = -6.2, leaving main stage z = -3..+4 wide open!) */}
      <group position={[0, 0, -6.8]}>
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[12.5, 2.3, 1.9]} />
          <meshStandardMaterial color="#451a03" roughness={0.72} />
        </mesh>
        <mesh position={[0, 2.36, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[12.8, 0.16, 2.15]} />
          <meshPhysicalMaterial color="#fef3c7" roughness={0.22} clearcoat={0.65} />
        </mesh>

        {/* Brushed Chrome Espresso Machine + Steaming Latte */}
        <mesh position={[-2.6, 3.05, -0.1]} castShadow>
          <boxGeometry args={[1.6, 1.25, 1.0]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.18} />
        </mesh>
        <mesh position={[-2.6, 2.68, 0.56]}>
          <cylinderGeometry args={[0.12, 0.1, 0.24, 12]} />
          <meshPhysicalMaterial color="#ffffff" roughness={0.2} clearcoat={0.7} />
        </mesh>
        <mesh
          position={[-2.6 + Math.sin(t * 2.8) * 0.06, 2.9 + steamY * 0.65, 0.56]}
          scale={0.7 + steamY * 0.9}
        >
          <sphereGeometry args={[0.07, 8, 8]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={(1 - steamY) * 0.42} depthWrite={false} />
        </mesh>

        {/* Glass Pastry Display Dome */}
        <mesh position={[2.4, 2.95, 0.15]} castShadow>
          <boxGeometry args={[2.1, 1.05, 1.1]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            roughness={0.08}
            transparent
            opacity={0.35}
            clearcoat={1.0}
          />
        </mesh>
        {/* Golden Croissants inside display */}
        {[1.8, 2.4, 3.0].map((cx, i) => (
          <mesh key={i} position={[cx, 2.65, 0.18]} rotation={[0, 0.2 * i, 0]}>
            <torusGeometry args={[0.16, 0.08, 8, 12, Math.PI * 1.3]} />
            <meshStandardMaterial color="#d97706" roughness={0.65} />
          </mesh>
        ))}
      </group>

      {/* Hanging Warm Edison Pendant Lamps */}
      {[-3.6, 0, 3.6].map((lx, i) => (
        <group key={i} position={[lx, 7.6, -5.8]}>
          <mesh position={[0, 1.4, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 2.8, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <coneGeometry args={[0.42, 0.34, 14, 1, true]} />
            <meshStandardMaterial color="#18181b" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.14, 0]}>
            <sphereGeometry args={[0.15, 12, 10]} />
            <meshStandardMaterial color="#fffbeb" emissive="#fbbf24" emissiveIntensity={3.2} />
          </mesh>
        </group>
      ))}

      {/* Glowing Hand-Lettered Chalkboard Menu on Back Brick Wall */}
      <mesh position={[0, 6.2, -9.68]}>
        <boxGeometry args={[7.2, 2.7, 0.14]} />
        <meshStandardMaterial color="#451a03" roughness={0.75} />
      </mesh>
      <mesh position={[0, 6.2, -9.58]}>
        <planeGeometry args={[6.8, 2.3]} />
        <meshBasicMaterial map={menuTex} />
      </mesh>

      {/* Lush Potted Indoor Plants flanking the room */}
      {[-6.8, 6.8].map((px, idx) => (
        <group key={idx} position={[px, 0, -5.5]}>
          <mesh position={[0, 0.62, 0]} castShadow>
            <cylinderGeometry args={[0.56, 0.42, 1.24, 14]} />
            <meshStandardMaterial color="#c2410c" roughness={0.78} />
          </mesh>
          <mesh position={[0, 1.85, 0]} castShadow>
            <dodecahedronGeometry args={[0.92, 1]} />
            <meshPhysicalMaterial color="#15803d" roughness={0.7} sheen={0.35} />
          </mesh>
        </group>
      ))}

      {/* Volumetric Sunbeams pouring in from the Arched Windows + Floating Golden Dust Motes! */}
      <VolumetricGodRaysV20
        frame={frame}
        position={[-4.5, 6.5, -2.5]}
        rotation={[0.1, 0, -0.68]}
        color="#fde68a"
        opacity={0.22}
        radiusTop={0.7}
        radiusBottom={3.8}
        height={16}
        count={2}
      />
      <FloatingMotesV20 frame={frame} count={55} color="#fde68a" size={0.055} center={[0, 4.2, -2]} />
    </group>
  );
};
