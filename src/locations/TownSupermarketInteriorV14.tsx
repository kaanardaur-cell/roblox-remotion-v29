import React, {useMemo} from 'react';
import * as THREE from 'three';

const signTextureCache = new Map<string, THREE.CanvasTexture>();

function getMarketSignTexture(
  label: string,
  bg: string,
  fg: string,
  border = '#ffffff',
  width = 512,
  height = 160,
): THREE.CanvasTexture {
  const key = `${label}|${bg}|${fg}|${border}|${width}|${height}`;
  const cached = signTextureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, width - 16, height - 16);

  ctx.fillStyle = fg;
  ctx.font = '900 72px "Arial Black", "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, width / 2, height / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  signTextureCache.set(key, tex);
  return tex;
}

const PRODUCT_COLORS = [
  '#ef4444',
  '#3b82f6',
  '#facc15',
  '#22c55e',
  '#f97316',
  '#a855f7',
  '#ec4899',
  '#06b6d4',
];

const StockedShelfUnit: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  isBakery?: boolean;
}> = ({position, rotationY = 0, width = 5.4, isBakery = false}) => {
  const shelfLevels = [1.0, 2.15, 3.3, 4.45];
  const itemCount = Math.max(4, Math.floor(width / 0.72));

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Back panel & side uprights */}
      <mesh position={[0, 2.75, -0.45]} castShadow receiveShadow>
        <boxGeometry args={[width, 5.5, 0.14]} />
        <meshStandardMaterial color={isBakery ? '#92400e' : '#e2e8f0'} roughness={0.68} />
      </mesh>
      {[-width / 2 + 0.08, width / 2 - 0.08].map((sx, idx) => (
        <mesh key={idx} position={[sx, 2.75, 0]} castShadow>
          <boxGeometry args={[0.16, 5.5, 1.0]} />
          <meshStandardMaterial color={isBakery ? '#78350f' : '#cbd5e1'} roughness={0.62} />
        </mesh>
      ))}
      {/* Top header trim */}
      <mesh position={[0, 5.45, 0.06]} castShadow>
        <boxGeometry args={[width + 0.12, 0.36, 1.1]} />
        <meshStandardMaterial color={isBakery ? '#d97706' : '#16a34a'} roughness={0.48} />
      </mesh>

      {/* Shelves + colorful stocked grocery goods or fresh bread loaves */}
      {shelfLevels.map((sy, li) => (
        <group key={li} position={[0, sy, 0]}>
          <mesh position={[0, 0, 0.02]} castShadow receiveShadow>
            <boxGeometry args={[width - 0.12, 0.12, 0.96]} />
            <meshStandardMaterial color={isBakery ? '#b45309' : '#f8fafc'} roughness={0.55} />
          </mesh>
          {Array.from({length: itemCount}).map((_, ii) => {
            const ix = -width / 2 + 0.45 + ii * ((width - 0.9) / Math.max(1, itemCount - 1));
            const color = PRODUCT_COLORS[(li * 5 + ii * 3) % PRODUCT_COLORS.length];
            const itemH = isBakery ? 0.34 : 0.56 + ((li + ii) % 3) * 0.12;
            const itemW = isBakery ? 0.52 : 0.44;
            return isBakery ? (
              <mesh key={ii} position={[ix, 0.24, 0.12]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <capsuleGeometry args={[0.16, 0.24, 6, 10]} />
                <meshStandardMaterial color={ii % 2 === 0 ? '#d97706' : '#b45309'} roughness={0.75} />
              </mesh>
            ) : (
              <mesh key={ii} position={[ix, itemH / 2 + 0.06, 0.1]} castShadow>
                <boxGeometry args={[itemW, itemH, 0.36]} />
                <meshStandardMaterial color={color} roughness={0.48} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
};

/**
 * Engine V14.5 Reusable 3D Supermarket Interior:
 * Bright tiled floor, stocked grocery & bakery shelves, glowing drink coolers,
 * full checkout counter with conveyor belt & POS register, and wide sliding glass EXIT doors!
 */
export const TownSupermarketInteriorV14: React.FC = () => {
  const marketSignTex = useMemo(() => getMarketSignTexture('FRESH MARKET', '#16a34a', '#ffffff', '#fde047'), []);
  const bakerySignTex = useMemo(() => getMarketSignTexture('BAKERY & BREAD', '#b45309', '#fef3c7', '#f59e0b'), []);
  const checkoutSignTex = useMemo(() => getMarketSignTexture('CHECKOUT 1', '#0f172a', '#fde047', '#22c55e', 384, 144), []);
  const exitSignTex = useMemo(() => getMarketSignTexture('EXIT →', '#15803d', '#ffffff', '#86efac', 384, 144), []);

  // Deterministic checkered floor tiles (zero Math.random!)
  const tileAccents = useMemo(() => {
    const items: Array<[number, number]> = [];
    for (let tx = -10; tx <= 10; tx += 2) {
      for (let tz = -10; tz <= 8; tz += 2) {
        if ((Math.abs(tx + tz) / 2) % 2 === 0) {
          items.push([tx, tz]);
        }
      }
    }
    return items;
  }, []);

  return (
    <group name="TownSupermarketInteriorV14">
      {/* Bright glossy supermarket floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} receiveShadow>
        <planeGeometry args={[28, 26]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} metalness={0.04} />
      </mesh>
      {/* Subtle mint-cream checkered tiles */}
      {tileAccents.map(([tx, tz], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[tx, 0.008, tz]} receiveShadow>
          <planeGeometry args={[1.95, 1.95]} />
          <meshStandardMaterial color="#e2f4ea" roughness={0.4} />
        </mesh>
      ))}
      {/* Green welcome mat right in front of the glass EXIT doors */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7.6, 0.015, -1.5]} receiveShadow>
        <planeGeometry args={[2.6, 5.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.92} />
      </mesh>

      {/* Back Supermarket Wall (z = -11.5) */}
      <mesh position={[0, 4.8, -11.5]} receiveShadow>
        <boxGeometry args={[26, 9.6, 0.5]} />
        <meshStandardMaterial color="#fefce8" roughness={0.78} />
      </mesh>
      {/* Green interior top stripe along back wall */}
      <mesh position={[0, 7.6, -11.22]}>
        <boxGeometry args={[25.8, 1.3, 0.1]} />
        <meshStandardMaterial color="#16a34a" roughness={0.5} />
      </mesh>
      {/* Main FRESH MARKET sign on back wall */}
      <mesh position={[0.5, 7.6, -11.12]}>
        <planeGeometry args={[7.4, 2.1]} />
        <meshBasicMaterial map={marketSignTex} />
      </mesh>

      {/* Right Wall behind Checkout Lane (x = +10.2) */}
      <mesh position={[10.2, 4.8, -1]} receiveShadow>
        <boxGeometry args={[0.5, 9.6, 22]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.78} />
      </mesh>
      <mesh position={[9.92, 7.6, -1]}>
        <boxGeometry args={[0.1, 1.3, 21.8]} />
        <meshStandardMaterial color="#16a34a" roughness={0.5} />
      </mesh>

      {/* LEFT WALL WITH WIDE OPEN SLIDING GLASS EXIT DOORS (x = -9.6, doorway z = -4.2 to +1.2!) */}
      {/* Solid wall section behind door (z = -11.5 to -4.4) */}
      <mesh position={[-9.6, 4.8, -8.0]} receiveShadow>
        <boxGeometry args={[0.5, 9.6, 7.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.78} />
      </mesh>
      {/* Solid wall section in front of door (z = +1.4 to +9.5) */}
      <mesh position={[-9.6, 4.8, 5.4]} receiveShadow>
        <boxGeometry args={[0.5, 9.6, 8.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.78} />
      </mesh>
      {/* Header wall above wide sliding glass EXIT doorway */}
      <mesh position={[-9.6, 7.4, -1.5]} receiveShadow>
        <boxGeometry args={[0.5, 4.4, 6.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.78} />
      </mesh>
      {/* Metallic sliding door frame */}
      <mesh position={[-9.55, 5.25, -1.5]}>
        <boxGeometry args={[0.62, 0.24, 6.0]} />
        <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Open sliding glass door panels retracted to left & right of doorway */}
      {[-4.2, 1.2].map((dz, idx) => (
        <group key={idx} position={[-9.35, 2.6, dz]}>
          <mesh>
            <boxGeometry args={[0.08, 5.1, 1.65]} />
            <meshPhysicalMaterial
              color="#bae6fd"
              roughness={0.08}
              metalness={0.1}
              transparent
              opacity={0.42}
              clearcoat={1}
            />
          </mesh>
          {/* Aluminum door frame rails */}
          <mesh position={[0, 0, idx === 0 ? 0.8 : -0.8]}>
            <boxGeometry args={[0.14, 5.15, 0.14]} />
            <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.3} />
          </mesh>
          {/* Red/white safety stripe across glass door */}
          <mesh position={[0.05, 0.2, 0]}>
            <boxGeometry args={[0.02, 0.22, 1.6]} />
            <meshStandardMaterial color="#16a34a" roughness={0.4} />
          </mesh>
        </group>
      ))}
      {/* Glowing Green EXIT Sign right above the wide open glass doorway! */}
      <mesh position={[-9.28, 6.2, -1.5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[3.4, 1.2]} />
        <meshBasicMaterial map={exitSignTex} />
      </mesh>

      {/* Ceiling & Bright Grocery Strip Lights */}
      <mesh position={[0, 9.5, -1]}>
        <boxGeometry args={[24, 0.3, 22]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.85} />
      </mesh>
      {[-4.5, 0.5, 5.5].map((lx, i) => (
        <mesh key={i} position={[lx, 9.25, -3.5]}>
          <boxGeometry args={[0.6, 0.14, 13.0]} />
          <meshStandardMaterial color="#ffffff" emissive="#fef9c3" emissiveIntensity={1.6} />
        </mesh>
      ))}

      {/* ==================== STOCKED BAKERY, COOLERS & GROCERY AISLES ==================== */}

      {/* Back-Left Fresh Bakery Bread Shelves */}
      <StockedShelfUnit position={[-5.2, 0, -10.5]} width={5.4} isBakery />
      <mesh position={[-5.2, 6.25, -10.1]}>
        <planeGeometry args={[3.8, 1.05]} />
        <meshBasicMaterial map={bakerySignTex} />
      </mesh>

      {/* Back-Center Stocked Colorful Grocery Shelves */}
      <StockedShelfUnit position={[0.8, 0, -10.5]} width={5.2} />

      {/* Back-Right Refrigerated Drink Cooler */}
      <group position={[6.6, 0, -10.4]}>
        <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 5.6, 1.3]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} />
        </mesh>
        <mesh position={[0, 2.9, 0.56]}>
          <boxGeometry args={[4.3, 4.6, 0.2]} />
          <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.45} />
        </mesh>
        {[1.4, 2.5, 3.6, 4.6].map((cy, ci) => (
          <group key={ci} position={[0, cy, 0.62]}>
            {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((cx, bi) => (
              <mesh key={bi} position={[cx, 0.25, 0]}>
                <cylinderGeometry args={[0.14, 0.14, 0.52, 10]} />
                <meshStandardMaterial
                  color={PRODUCT_COLORS[(ci * 3 + bi) % PRODUCT_COLORS.length]}
                  roughness={0.35}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Left-Back Cross Aisle Gondola (keeps center floor wide open for Mascot's sprint to EXIT!) */}
      <StockedShelfUnit position={[-5.6, 0, -6.2]} rotationY={Math.PI / 2} width={4.2} />

      {/* ==================== CHECKOUT COUNTER + CONVEYOR BELT + POS REGISTER ==================== */}
      <group position={[2.8, 0, -4.2]} name="CheckoutCounter">
        {/* Main Counter Cabinet (waist-height = 1.48 so cashier stands naturally behind & vaults cleanly over!) */}
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.85, 1.48, 5.2]} />
          <meshStandardMaterial color="#15803d" roughness={0.48} />
        </mesh>
        {/* Crisp white counter lip trim */}
        <mesh position={[0, 1.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.1, 5.36]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        {/* Dark rubber grocery conveyor belt */}
        <mesh position={[0, 1.58, 0.7]} receiveShadow>
          <boxGeometry args={[1.3, 0.04, 3.1]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>
        {/* Chrome barcode scanner pad */}
        <mesh position={[0, 1.59, -1.15]}>
          <boxGeometry args={[0.72, 0.05, 0.68]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.22} />
        </mesh>
        {/* Modern POS Cash Register + Glowing Screen */}
        <group position={[0.42, 1.57, -1.9]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.78, 0.44, 0.68]} />
            <meshStandardMaterial color="#334155" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.72, -0.08]} rotation={[-0.25, -0.4, 0]} castShadow>
            <boxGeometry args={[0.76, 0.56, 0.08]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </mesh>
          <mesh position={[-0.03, 0.72, -0.02]} rotation={[-0.25, -0.4, 0]}>
            <planeGeometry args={[0.66, 0.44]} />
            <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.9} />
          </mesh>
        </group>
        {/* Spare bread loaf & grocery basket sitting on conveyor belt */}
        <mesh position={[-0.1, 1.76, 1.3]} rotation={[0, 0.2, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.18, 0.42, 8, 12]} />
          <meshStandardMaterial color="#d97706" roughness={0.72} />
        </mesh>
        <mesh position={[0.15, 1.8, 0.2]} castShadow>
          <boxGeometry args={[0.55, 0.42, 0.45]} />
          <meshStandardMaterial color="#ef4444" roughness={0.5} />
        </mesh>
        {/* Overhead CHECKOUT 1 Lane Pole & Illuminated Sign */}
        <mesh position={[0.7, 3.4, -2.1]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 3.8, 10]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0.7, 5.25, -2.1]} castShadow>
          <boxGeometry args={[1.95, 0.82, 0.16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        <mesh position={[0.7, 5.25, -2.01]}>
          <planeGeometry args={[1.85, 0.72]} />
          <meshBasicMaterial map={checkoutSignTex} />
        </mesh>
      </group>

      {/* Cute Red Shopping Basket near entrance */}
      <group position={[-6.8, 0, 2.2]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[1.1, 0.84, 0.78]} />
          <meshStandardMaterial color="#dc2626" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.88, 0]}>
          <boxGeometry args={[1.18, 0.1, 0.86]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
};
