import React, {useMemo} from 'react';
import * as THREE from 'three';

const cafeTexCache = new Map<string, THREE.CanvasTexture>();

function getMenuBoardTexture(): THREE.CanvasTexture {
  const key = 'cafe_v18_menu';
  const cached = cafeTexCache.get(key);
  if (cached) return cached;

  const W = 512;
  const H = 320;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, W - 20, H - 20);

  ctx.font = '900 48px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde047';
  ctx.fillText('LE FANCY CAFE', W / 2, 76);

  ctx.font = '700 32px "Arial", sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('1x WATER ............ $4,500', W / 2, 152);
  ctx.fillText('1x BREAD ............ $5,499', W / 2, 206);
  ctx.fillStyle = '#f87171';
  ctx.font = '900 34px "Arial Black", sans-serif';
  ctx.fillText('NO REFUNDS!', W / 2, 272);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cafeTexCache.set(key, tex);
  return tex;
}

/**
 * Engine V18 Dedicated Enclosed 3D Romantic Restaurant / Café Interior.
 * Warm checkered hardwood-tile floor, cream wainscoting walls, giant sunlit window,
 * warm glowing pendant lamps, cozy side booths, menu chalkboard, and candlelit bistro table.
 * ZERO street asphalt ever!
 */
export const TownRestaurantCafeInteriorV18: React.FC = () => {
  const menuTex = useMemo(() => getMenuBoardTexture(), []);

  return (
    <group name="TownRestaurantCafeInteriorV18">
      {/* Warm Indoor Ambient & Overhead Restaurant Lighting */}
      <ambientLight intensity={0.75} color="#fff7ed" />
      <pointLight position={[0, 7.2, -3.5]} intensity={1.8} distance={26} color="#ffedd5" />
      <pointLight position={[-4.5, 6.2, -5.5]} intensity={0.9} distance={18} color="#fde68a" />
      <pointLight position={[4.5, 6.2, -5.5]} intensity={0.9} distance={18} color="#fde68a" />

      {/* Warm Checkered Cream & Terracotta Restaurant Floor (y = 0 exact!) */}
      <mesh position={[0, -0.05, -2.5]} receiveShadow>
        <boxGeometry args={[18, 0.1, 18]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.55} />
      </mesh>
      {Array.from({length: 9}).map((_, ix) =>
        Array.from({length: 9}).map((__, iz) => {
          if ((ix + iz) % 2 !== 0) return null;
          return (
            <mesh key={`tile_${ix}_${iz}`} position={[-8 + ix * 2, 0.005, -10.5 + iz * 2]} receiveShadow>
              <boxGeometry args={[2.0, 0.01, 2.0]} />
              <meshStandardMaterial color="#e7d3b7" roughness={0.6} />
            </mesh>
          );
        }),
      )}

      {/* Back Restaurant Wall + Warm Wood Wainscoting */}
      <mesh position={[0, 5.2, -10.2]} receiveShadow>
        <boxGeometry args={[18.5, 10.6, 0.4]} />
        <meshStandardMaterial color="#fff1e6" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.5, -9.95]} receiveShadow>
        <boxGeometry args={[18.2, 3.0, 0.16]} />
        <meshStandardMaterial color="#78350f" roughness={0.65} />
      </mesh>
      <mesh position={[0, 3.05, -9.9]}>
        <boxGeometry args={[18.2, 0.16, 0.22]} />
        <meshStandardMaterial color="#d97706" roughness={0.5} />
      </mesh>

      {/* Left & Right Enclosed Restaurant Walls + Wainscoting */}
      {[-8.8, 8.8].map((wx, i) => (
        <group key={`wall_${i}`} position={[wx, 0, -2.5]}>
          <mesh position={[0, 5.2, 0]} receiveShadow>
            <boxGeometry args={[0.4, 10.6, 17.5]} />
            <meshStandardMaterial color="#fde8d8" roughness={0.78} />
          </mesh>
          <mesh position={[wx < 0 ? 0.22 : -0.22, 1.5, 0]}>
            <boxGeometry args={[0.14, 3.0, 17.2]} />
            <meshStandardMaterial color="#78350f" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Cozy Ceiling + Hanging Warm Glowing Pendant Lamps */}
      <mesh position={[0, 10.2, -2.5]}>
        <boxGeometry args={[18.5, 0.4, 18.5]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.85} />
      </mesh>
      {[-3.6, 0, 3.6].map((lx, i) => (
        <group key={`lamp_${i}`} position={[lx, 8.4, -4.4]}>
          <mesh position={[0, 0.9, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.8, 8]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
          <mesh>
            <coneGeometry args={[0.62, 0.56, 18]} />
            <meshStandardMaterial color="#b45309" metalness={0.4} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.26, 0]}>
            <sphereGeometry args={[0.24, 12, 10]} />
            <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={2.0} />
          </mesh>
        </group>
      ))}

      {/* Giant Arched Cafe Window on Back-Left Looking Out to Blue Sky + Trees */}
      <group position={[-4.2, 5.4, -9.9]}>
        <mesh>
          <boxGeometry args={[4.4, 3.8, 0.16]} />
          <meshStandardMaterial color="#451a03" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.09]}>
          <planeGeometry args={[3.95, 3.35]} />
          <meshBasicMaterial color="#7dd3fc" />
        </mesh>
        <mesh position={[0, -1.1, 0.1]}>
          <planeGeometry args={[3.95, 1.1]} />
          <meshBasicMaterial color="#4ade80" />
        </mesh>
        {/* Window muntin crossbars */}
        <mesh position={[0, 0, 0.14]}>
          <boxGeometry args={[0.14, 3.5, 0.08]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>
        <mesh position={[0, 0, 0.14]}>
          <boxGeometry args={[4.1, 0.14, 0.08]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>
      </group>

      {/* Hilarious "LE FANCY CAFE" Menu Chalkboard on Back-Right ($4,500 Water!) */}
      <group position={[4.1, 5.4, -9.88]}>
        <mesh castShadow>
          <boxGeometry args={[4.6, 2.9, 0.14]} />
          <meshStandardMaterial color="#451a03" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.09]}>
          <planeGeometry args={[4.3, 2.65]} />
          <meshBasicMaterial map={menuTex} />
        </mesh>
      </group>

      {/* Cozy Red Velvet Diner Booths Along Back Wall */}
      {[-4.2, 4.2].map((bx, i) => (
        <group key={`booth_${i}`} position={[bx, 0, -8.4]}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <boxGeometry args={[3.6, 1.8, 1.4]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.6} />
          </mesh>
          <mesh position={[0, 2.0, -0.5]} castShadow>
            <boxGeometry args={[3.6, 1.4, 0.38]} />
            <meshStandardMaterial color="#991b1b" roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Potted Indoor Restaurant Plants in Corners */}
      {[-7.2, 7.2].map((px, i) => (
        <group key={`plant_${i}`} position={[px, 0, -8.6]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.52, 0.38, 1.1, 14]} />
            <meshStandardMaterial color="#c2410c" roughness={0.65} />
          </mesh>
          <mesh position={[0, 1.75, 0]} castShadow>
            <dodecahedronGeometry args={[0.92, 1]} />
            <meshStandardMaterial color="#16a34a" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Foreground Center Romantic Candlelit Restaurant Table + 2 Wooden Chairs (at z = -4.4!) */}
      <group position={[0, 0, -4.4]}>
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[0.76, 0.82, 0.12, 20]} />
          <meshStandardMaterial color="#451a03" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.85, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.12, 1.56, 14]} />
          <meshStandardMaterial color="#451a03" roughness={0.45} />
        </mesh>
        {/* White Draped Tablecloth Top */}
        <mesh position={[0, 1.66, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.45, 1.45, 0.18, 28]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.76, 0]}>
          <boxGeometry args={[2.6, 0.025, 0.62]} />
          <meshStandardMaterial color="#dc2626" roughness={0.55} />
        </mesh>
        {/* Glowing Romantic Candle + Gold Holder */}
        <mesh position={[0, 1.98, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.42, 12]} />
          <meshStandardMaterial color="#fef9c3" roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.28, 0]}>
          <sphereGeometry args={[0.11, 10, 8]} />
          <meshStandardMaterial color="#facc15" emissive="#f97316" emissiveIntensity={2.2} />
        </mesh>
        {/* 2 Fancy Wine/Juice Glasses & Dinner Plates */}
        {[-0.86, 0.86].map((cx, i) => (
          <group key={`pl_${i}`} position={[cx, 1.78, 0.1]}>
            <mesh>
              <cylinderGeometry args={[0.34, 0.3, 0.05, 16]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.22, 0.3]}>
              <cylinderGeometry args={[0.11, 0.09, 0.3, 12]} />
              <meshStandardMaterial color="#fda4af" transparent opacity={0.85} roughness={0.15} />
            </mesh>
          </group>
        ))}
        {/* 2 Restaurant Chairs (Left & Right) */}
        {[-2.05, 2.05].map((chx, i) => (
          <group key={`rch_${i}`} position={[chx, 0, 0]}>
            <mesh position={[0, 0.92, 0]} castShadow>
              <boxGeometry args={[1.12, 0.14, 1.12]} />
              <meshStandardMaterial color="#92400e" roughness={0.5} />
            </mesh>
            <mesh position={[chx < 0 ? -0.52 : 0.52, 1.65, 0]} castShadow>
              <boxGeometry args={[0.14, 1.42, 1.12]} />
              <meshStandardMaterial color="#92400e" roughness={0.5} />
            </mesh>
            {[
              [-0.44, -0.44],
              [0.44, -0.44],
              [-0.44, 0.44],
              [0.44, 0.44],
            ].map(([lx, lz], li) => (
              <mesh key={li} position={[lx, 0.45, lz]} castShadow>
                <cylinderGeometry args={[0.06, 0.06, 0.9, 8]} />
                <meshStandardMaterial color="#451a03" roughness={0.5} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
};
