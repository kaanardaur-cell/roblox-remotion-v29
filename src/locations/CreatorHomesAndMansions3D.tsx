import React, {useMemo} from 'react';
import * as THREE from 'three';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {InstantNoodleCup3D} from '../props/CreatorMetaProps3D';

const signTexCache = new Map<string, THREE.CanvasTexture>();

function getWallSignTexture(key: string, bg: string, fg: string, line1: string, line2?: string): THREE.CanvasTexture {
  const existing = signTexCache.get(key);
  if (existing) return existing;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 236);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.font = '900 58px "Arial Black", sans-serif';
  ctx.fillText(line1, 256, line2 ? 115 : 148);
  if (line2) {
    ctx.font = '900 44px "Arial Black", sans-serif';
    ctx.fillText(line2, 256, 185);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  signTexCache.set(key, tex);
  return tex;
}

/**
 * 1A. DAVE BEFORE: Humble Cozy Bedroom (open front wall for clean camera framing!)
 */
export const DaveBedroom3D: React.FC = () => {
  const posterTex = useMemo(() => getWallSignTexture('dave_poster', '#1e293b', '#38bdf8', 'FILMING', 'DREAM BIG'), []);
  return (
    <>
      <color attach="background" args={['#dbeafe']} />
      <StudioEnvironmentIBL preset="dayStudio" />
      <ambientLight intensity={0.85} />
      <directionalLight position={[6, 10, 8]} intensity={1.3} color="#fffbeb" castShadow />

      {/* Warm Hardwood Bedroom Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 16]} />
        <meshStandardMaterial color="#b45309" roughness={0.78} />
      </mesh>
      {/* Cozy Rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.5]} receiveShadow>
        <planeGeometry args={[6.5, 4.5]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.92} />
      </mesh>
      {/* Back & Side Walls */}
      <mesh position={[0, 5, -5.5]} receiveShadow>
        <boxGeometry args={[18, 10, 0.4]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.85} />
      </mesh>
      <mesh position={[-8.8, 5, 0]} receiveShadow>
        <boxGeometry args={[0.4, 10, 16]} />
        <meshStandardMaterial color="#bae6fd" roughness={0.85} />
      </mesh>
      <mesh position={[8.8, 5, 0]} receiveShadow>
        <boxGeometry args={[0.4, 10, 16]} />
        <meshStandardMaterial color="#bae6fd" roughness={0.85} />
      </mesh>

      {/* Bedroom Window on Back-Right */}
      <mesh position={[3.6, 5.4, -5.24]}>
        <planeGeometry args={[3.4, 2.8]} />
        <meshBasicMaterial color="#7dd3fc" />
      </mesh>
      <mesh position={[3.6, 5.4, -5.2]}>
        <boxGeometry args={[3.6, 0.16, 0.16]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[3.6, 5.4, -5.2]}>
        <boxGeometry args={[0.16, 3.0, 0.16]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      {/* Poster on Back-Left Wall */}
      <mesh position={[-3.2, 5.4, -5.24]}>
        <planeGeometry args={[3.0, 1.7]} />
        <meshBasicMaterial map={posterTex} />
      </mesh>

      {/* Unmade Bed on Right */}
      <group position={[4.2, 0, -2.5]}>
        <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.6, 1.3, 4.8]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.36, -1.6]}>
          <boxGeometry args={[2.8, 0.4, 1.0]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.4, -2.5]}>
          <boxGeometry args={[3.8, 2.8, 0.3]} />
          <meshStandardMaterial color="#78350f" roughness={0.75} />
        </mesh>
      </group>

      {/* Small Wooden Desk on Left */}
      <group position={[-4.6, 0, -3.5]}>
        <mesh position={[0, 1.65, 0]} castShadow>
          <boxGeometry args={[3.4, 0.22, 1.8]} />
          <meshStandardMaterial color="#92400e" roughness={0.75} />
        </mesh>
        {[-1.4, 1.4].map((lx, i) => (
          <mesh key={i} position={[lx, 0.82, 0]} castShadow>
            <boxGeometry args={[0.24, 1.64, 1.6]} />
            <meshStandardMaterial color="#78350f" roughness={0.8} />
          </mesh>
        ))}
      </group>
    </>
  );
};

/**
 * 1B. DAVE AFTER: Gleaming White & Gold Marble Mansion Driveway + Poolside Courtyard!
 */
export const DaveMansionDriveway3D: React.FC = () => {
  const signTex = useMemo(() => getWallSignTexture('dave_mansion', '#18181b', '#facc15', 'VILLA DAVE', '50M VIEWS'), []);
  return (
    <>
      <color attach="background" args={['#38bdf8']} />
      <fog attach="fog" args={['#bae6fd', 26, 72]} />
      <StudioEnvironmentIBL preset="dayStudio" />
      <ambientLight intensity={0.88} />
      <directionalLight position={[12, 20, 14]} intensity={1.65} color="#fffbeb" castShadow />

      {/* Lush Emerald Lawn + Marble Paving Courtyard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial color="#4ade80" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]} receiveShadow>
        <planeGeometry args={[20, 18]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      {/* Gold Courtyard Trim Border */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 1]}>
        <ringGeometry args={[7.4, 7.8, 36]} />
        <meshBasicMaterial color="#facc15" polygonOffset polygonOffsetFactor={-1} />
      </mesh>

      {/* Massive White & Gold Marble Villa Facade */}
      <group position={[0, 0, -10.5]}>
        <mesh position={[0, 6.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[22, 13, 9]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
        {/* Grand Gold Cornice Roof */}
        <mesh position={[0, 13.4, 0.3]}>
          <boxGeometry args={[23, 0.85, 9.8]} />
          <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* 4 Towering Marble Portico Columns */}
        {[-7.2, -2.8, 2.8, 7.2].map((cx, i) => (
          <mesh key={i} position={[cx, 6.2, 5.2]} castShadow>
            <cylinderGeometry args={[0.62, 0.72, 12.4, 16]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.25} />
          </mesh>
        ))}
        {/* Grand Portico Pediment & Gold Mansion Plaque */}
        <mesh position={[0, 12.5, 5.2]}>
          <boxGeometry args={[17, 1.1, 1.8]} />
          <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 9.6, 4.6]}>
          <planeGeometry args={[5.8, 2.6]} />
          <meshBasicMaterial map={signTex} />
        </mesh>
        {/* Double Gold-Trimmed Glass Mansion Doors */}
        <mesh position={[0, 3.0, 4.56]}>
          <boxGeometry args={[4.2, 6.0, 0.16]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.15} />
        </mesh>
      </group>

      {/* Sparkling Turquoise Pool on Left Courtyard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-8.8, 0.02, 2.5]}>
        <planeGeometry args={[5.4, 9.0]} />
        <meshStandardMaterial color="#06b6d4" emissive="#0891b2" emissiveIntensity={0.4} roughness={0.15} />
      </mesh>
      {/* Palm Trees framing Villa */}
      {[-11.5, 11.5].map((px, i) => (
        <group key={i} position={[px, 0, -5]}>
          <mesh position={[0, 3.8, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.45, 7.6, 10]} />
            <meshStandardMaterial color="#92400e" roughness={0.85} />
          </mesh>
          <mesh position={[0, 7.8, 0]} castShadow>
            <sphereGeometry args={[2.2, 12, 10]} />
            <meshStandardMaterial color="#16a34a" roughness={0.75} />
          </mesh>
        </group>
      ))}
    </>
  );
};

/**
 * 2A. TOBY BEFORE: Bright Small Apartment Kitchen + Counter + Pop-Up Toaster & Golden Toast!
 */
export const TobyKitchen3D: React.FC = () => (
  <>
    <color attach="background" args={['#fef3c7']} />
    <StudioEnvironmentIBL preset="dayStudio" />
    <ambientLight intensity={0.9} />
    <directionalLight position={[5, 10, 9]} intensity={1.35} color="#fffbeb" castShadow />

    {/* Checkered Light Kitchen Tile Floor */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[18, 16]} />
      <meshStandardMaterial color="#fef9c3" roughness={0.6} />
    </mesh>
    {/* Warm Mint & Cream Kitchen Walls */}
    <mesh position={[0, 5, -5.2]} receiveShadow>
      <boxGeometry args={[18, 10, 0.4]} />
      <meshStandardMaterial color="#d1fae5" roughness={0.8} />
    </mesh>
    <mesh position={[-8.5, 5, 0]} receiveShadow>
      <boxGeometry args={[0.4, 10, 16]} />
      <meshStandardMaterial color="#a7f3d0" roughness={0.8} />
    </mesh>
    <mesh position={[8.5, 5, 0]} receiveShadow>
      <boxGeometry args={[0.4, 10, 16]} />
      <meshStandardMaterial color="#a7f3d0" roughness={0.8} />
    </mesh>

    {/* Upper Cabinets & Kitchen Window */}
    <mesh position={[-3.4, 6.4, -4.4]} castShadow>
      <boxGeometry args={[4.8, 2.2, 1.3]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.45} />
    </mesh>
    <mesh position={[3.6, 5.8, -4.95]}>
      <planeGeometry args={[3.4, 2.6]} />
      <meshBasicMaterial color="#7dd3fc" />
    </mesh>

    {/* Kitchen Island Counter Right in Front of Toby (with Toaster + Golden Toast Plate!) */}
    <group position={[0.6, 0, 0.8]}>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 2.2, 2.0]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.26, 0]}>
        <boxGeometry args={[4.6, 0.16, 2.2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.3} />
      </mesh>
      {/* Chrome Pop-Up Toaster */}
      <mesh position={[1.15, 2.65, -0.15]} castShadow>
        <boxGeometry args={[0.92, 0.65, 0.56]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Breakfast Plate + Golden Buttered Toast! */}
      <mesh position={[-0.3, 2.39, 0.12]}>
        <cylinderGeometry args={[0.56, 0.48, 0.08, 16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.2} />
      </mesh>
      <mesh position={[-0.3, 2.5, 0.12]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.56, 0.14, 0.56]} />
        <meshStandardMaterial color="#d97706" roughness={0.75} />
      </mesh>
      <mesh position={[-0.3, 2.59, 0.12]}>
        <boxGeometry args={[0.2, 0.06, 0.2]} />
        <meshStandardMaterial color="#fef08a" roughness={0.35} />
      </mesh>
    </group>
  </>
);

/**
 * 2B. TOBY AFTER: Massive Marble Luxury Mansion Grand Foyer + Golden Chandelier + 3 Mansion Plaques!
 */
export const TobyMansionHall3D: React.FC = () => {
  const deedTex = useMemo(() => getWallSignTexture('toby_3m', '#052e16', '#4ade80', '3 MANSIONS', '100M VIEWS'), []);
  return (
    <>
      <color attach="background" args={['#fef9c3']} />
      <StudioEnvironmentIBL preset="sunsetWarm" />
      <ambientLight intensity={0.85} color="#fffbeb" />
      <directionalLight position={[6, 12, 10]} intensity={1.5} color="#fde68a" castShadow />

      {/* Polished Cream Marble Grand Floor + Royal Red Carpet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 22]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.12} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
        <planeGeometry args={[4.4, 20]} />
        <meshStandardMaterial color="#dc2626" roughness={0.82} />
      </mesh>
      {/* Grand Marble Back Wall + Gold Trim Pillars */}
      <mesh position={[0, 7, -8.5]} receiveShadow>
        <boxGeometry args={[24, 14, 0.6]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.45} />
      </mesh>
      {[-6.5, -3.2, 3.2, 6.5].map((px, i) => (
        <mesh key={i} position={[px, 6.5, -7.8]} castShadow>
          <cylinderGeometry args={[0.55, 0.65, 13, 14]} />
          <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
        </mesh>
      ))}
      {/* Giant Glowing Golden Chandelier Overhead */}
      <group position={[0, 8.8, -2.5]}>
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 3.0, 8]} />
          <meshStandardMaterial color="#facc15" metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh>
          <torusGeometry args={[2.1, 0.14, 12, 28]} />
          <meshStandardMaterial color="#facc15" emissive="#fbbf24" emissiveIntensity={1.6} />
        </mesh>
      </group>
      {/* Framed 3 MANSIONS Gold Plaque on Back Wall */}
      <mesh position={[0, 6.2, -8.12]}>
        <planeGeometry args={[6.4, 3.0]} />
        <meshBasicMaterial map={deedTex} />
      </mesh>
      {/* Towering Green Cash Stacks on Marble Pedestals */}
      {[-4.2, 4.2].map((sx, i) => (
        <group key={i} position={[sx, 0, -3.5]}>
          <mesh position={[0, 1.2, 0]} castShadow>
            <boxGeometry args={[2.2, 2.4, 1.8]} />
            <meshStandardMaterial color="#16a34a" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.2, 0]}>
            <boxGeometry args={[0.6, 2.44, 1.84]} />
            <meshStandardMaterial color="#facc15" roughness={0.35} />
          </mesh>
        </group>
      ))}
    </>
  );
};

/**
 * 3A. GRANDMA BEFORE: Cozy Warm Living Room (Floral Rug, Plush Armchair, Floor Lamp)
 */
export const GrandmaLivingRoom3D: React.FC = () => (
  <>
    <color attach="background" args={['#fce7f3']} />
    <StudioEnvironmentIBL preset="dayStudio" />
    <ambientLight intensity={0.88} />
    <directionalLight position={[5, 10, 8]} intensity={1.3} color="#fff7ed" castShadow />

    {/* Warm Wood Floor + Cozy Pink Rug */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[18, 16]} />
      <meshStandardMaterial color="#92400e" roughness={0.8} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.2]} receiveShadow>
      <circleGeometry args={[4.2, 28]} />
      <meshStandardMaterial color="#f472b6" roughness={0.92} />
    </mesh>
    {/* Warm Peach Wallpaper Walls */}
    <mesh position={[0, 5, -5.5]} receiveShadow>
      <boxGeometry args={[18, 10, 0.4]} />
      <meshStandardMaterial color="#ffedd5" roughness={0.88} />
    </mesh>
    {/* Plush Retro Armchair Behind Grandma */}
    <group position={[-3.2, 0, -2.5]} rotation={[0, 0.35, 0]}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <boxGeometry args={[2.6, 1.8, 2.2]} />
        <meshStandardMaterial color="#be185d" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.1, -0.85]} castShadow>
        <boxGeometry args={[2.6, 1.8, 0.6]} />
        <meshStandardMaterial color="#9d174d" roughness={0.85} />
      </mesh>
    </group>
    {/* Warm Standing Floor Lamp on Right */}
    <group position={[3.6, 0, -3.2]}>
      <mesh position={[0, 2.4, 0]}>
        <cylinderGeometry args={[0.09, 0.14, 4.8, 10]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <mesh position={[0, 4.9, 0]}>
        <coneGeometry args={[0.95, 1.1, 16, 1, true]} />
        <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>
  </>
);

/**
 * 3B. GRANDMA AFTER: Luxury Rooftop Infinity-Pool Resort Deck + Palm Trees + Sparkling Sky!
 */
export const GrandmaResortDeck3D: React.FC = () => (
  <>
    <color attach="background" args={['#38bdf8']} />
    <fog attach="fog" args={['#7dd3fc', 28, 85]} />
    <StudioEnvironmentIBL preset="dayStudio" />
    <ambientLight intensity={0.9} />
    <directionalLight position={[10, 18, 12]} intensity={1.65} color="#fffbeb" castShadow />

    {/* Bright Luxury Limestone Resort Deck */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[28, 24]} />
      <meshStandardMaterial color="#fef3c7" roughness={0.55} />
    </mesh>
    {/* Shimmering Turquoise Infinity Pool along Back Edge */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -9.2]}>
      <planeGeometry args={[26, 6.2]} />
      <meshStandardMaterial color="#06b6d4" emissive="#0ea5e9" emissiveIntensity={0.45} roughness={0.12} />
    </mesh>
    {/* Tropical Palm Trees & Gold Cabana Posts */}
    {[-8.5, 8.5].map((px, i) => (
      <group key={i} position={[px, 0, -5.5]}>
        <mesh position={[0, 3.6, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.42, 7.2, 10]} />
          <meshStandardMaterial color="#92400e" roughness={0.85} />
        </mesh>
        <mesh position={[0, 7.4, 0]} castShadow>
          <sphereGeometry args={[2.3, 12, 10]} />
          <meshStandardMaterial color="#22c55e" roughness={0.75} />
        </mesh>
      </group>
    ))}
  </>
);

/**
 * 4. MASCOT BROKE STUDIO APARTMENT: Tiny Cramped Room + "RENT DUE: 10 MIN" Note + Sad Noodles + City Window!
 */
export const MascotBrokeApartment3D: React.FC<{ringLightOn?: boolean}> = ({ringLightOn = false}) => {
  const rentNoteTex = useMemo(
    () => getWallSignTexture('rent_due', '#fef08a', '#dc2626', 'RENT DUE', '10 MIN!!'),
    [],
  );
  return (
    <>
      <color attach="background" args={['#334155']} />
      <StudioEnvironmentIBL preset={ringLightOn ? 'dayStudio' : 'neonNight'} />
      <ambientLight intensity={ringLightOn ? 0.92 : 0.55} color={ringLightOn ? '#fffbeb' : '#cbd5e1'} />
      <directionalLight
        position={[4, 9, 8]}
        intensity={ringLightOn ? 1.65 : 0.85}
        color={ringLightOn ? '#fef08a' : '#e2e8f0'}
        castShadow
      />

      {/* Worn Gray Concrete/Wood Cramped Apartment Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#64748b" roughness={0.92} />
      </mesh>
      {/* Peeling Dim Beige Studio Walls */}
      <mesh position={[0, 5, -4.6]} receiveShadow>
        <boxGeometry args={[14, 10, 0.4]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.92} />
      </mesh>
      <mesh position={[-6.8, 5, 0]} receiveShadow>
        <boxGeometry args={[0.4, 10, 14]} />
        <meshStandardMaterial color="#7c8b9e" roughness={0.92} />
      </mesh>
      <mesh position={[6.8, 5, 0]} receiveShadow>
        <boxGeometry args={[0.4, 10, 14]} />
        <meshStandardMaterial color="#7c8b9e" roughness={0.92} />
      </mesh>

      {/* Apartment Window Looking Out at Bright Creator Metropolis */}
      <mesh position={[-2.6, 5.2, -4.34]}>
        <planeGeometry args={[3.4, 2.8]} />
        <meshBasicMaterial color="#7dd3fc" />
      </mesh>
      <mesh position={[-2.6, 5.2, -4.3]}>
        <boxGeometry args={[3.6, 0.14, 0.14]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[-2.6, 5.2, -4.3]}>
        <boxGeometry args={[0.14, 3.0, 0.14]} />
        <meshStandardMaterial color="#334155" />
      </mesh>

      {/* Giant Yellow/Red "RENT DUE: 10 MIN!!" Sticky Note Taped on Back-Right Wall! */}
      <mesh position={[2.8, 5.2, -4.32]} rotation={[0, 0, -0.06]}>
        <planeGeometry args={[2.9, 1.65]} />
        <meshBasicMaterial map={rentNoteTex} />
      </mesh>

      {/* Simple Wooden Chair + Small Wobbly Side Table with Sad Instant Noodle Cup */}
      <group position={[0, 0, -0.5]}>
        <mesh position={[0, 1.0, 0]} castShadow>
          <boxGeometry args={[1.6, 0.18, 1.5]} />
          <meshStandardMaterial color="#78350f" roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.85, -0.68]} castShadow>
          <boxGeometry args={[1.6, 1.6, 0.18]} />
          <meshStandardMaterial color="#78350f" roughness={0.85} />
        </mesh>
        {[-0.65, 0.65].map((lx, i) => (
          <React.Fragment key={i}>
            <mesh position={[lx, 0.5, 0.6]}>
              <boxGeometry args={[0.16, 1.0, 0.16]} />
              <meshStandardMaterial color="#5c2808" />
            </mesh>
            <mesh position={[lx, 0.5, -0.6]}>
              <boxGeometry args={[0.16, 1.0, 0.16]} />
              <meshStandardMaterial color="#5c2808" />
            </mesh>
          </React.Fragment>
        ))}
      </group>

      {/* Small Wooden Side Table Holding Sad Instant Noodle Cup */}
      <group position={[2.25, 0, -0.4]}>
        <mesh position={[0, 1.35, 0]} castShadow>
          <boxGeometry args={[1.6, 0.16, 1.4]} />
          <meshStandardMaterial color="#78350f" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.68, 0]}>
          <boxGeometry args={[0.24, 1.35, 0.24]} />
          <meshStandardMaterial color="#5c2808" />
        </mesh>
        <InstantNoodleCup3D position={[0, 1.43, 0]} />
      </group>

      {/* Bare Mattress on Floor Back-Left */}
      <mesh position={[-4.2, 0.32, -2.2]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 0.64, 4.0]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
      </mesh>
    </>
  );
};
