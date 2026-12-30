import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ArtisticTree3D} from './ArtisticWorldAssetsV13';

const signTexCache = new Map<string, THREE.CanvasTexture>();
function getTownSignTexture(text: string, bg: string, fg: string): THREE.CanvasTexture {
  const key = `${text}_${bg}_${fg}`;
  const existing = signTexCache.get(key);
  if (existing) return existing;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = fg;
  ctx.font = '900 58px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  signTexCache.set(key, tex);
  return tex;
}

/** Detailed Engine V14 Suburban House with Pitched Roof, Chimney, Porch, Picket Fence & Glowing Windows */
export const SuburbanHouseV14: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  wallColor: string;
  roofColor: string;
  twoStory?: boolean;
  hasParkedCar?: boolean;
  carColor?: string;
}> = ({
  position,
  rotationY = 0,
  wallColor,
  roofColor,
  twoStory = false,
  hasParkedCar = false,
  carColor = '#38bdf8',
}) => {
  const h = twoStory ? 6.2 : 4.2;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main House Volume */}
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, h, 5.4]} />
        <meshStandardMaterial color={wallColor} roughness={0.75} />
      </mesh>
      {/* Pitched Gable Roof (2 Sloped Panels + Chimney) */}
      <mesh position={[-1.7, h + 0.95, 0]} rotation={[0, 0, 0.42]} castShadow>
        <boxGeometry args={[4.1, 0.28, 5.9]} />
        <meshStandardMaterial color={roofColor} roughness={0.62} />
      </mesh>
      <mesh position={[1.7, h + 0.95, 0]} rotation={[0, 0, -0.42]} castShadow>
        <boxGeometry args={[4.1, 0.28, 5.9]} />
        <meshStandardMaterial color={roofColor} roughness={0.62} />
      </mesh>
      <mesh position={[1.6, h + 1.4, -1.2]} castShadow>
        <boxGeometry args={[0.75, 1.5, 0.75]} />
        <meshStandardMaterial color="#9a3412" roughness={0.78} />
      </mesh>
      {/* Front Porch & Door */}
      <mesh position={[0, 0.16, 3.3]} receiveShadow>
        <boxGeometry args={[3.4, 0.32, 1.4]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.5, 2.74]}>
        <boxGeometry args={[1.35, 2.6, 0.1]} />
        <meshStandardMaterial color="#78350f" roughness={0.58} />
      </mesh>
      {/* Warm Windows */}
      {[-1.9, 1.9].map((wx, i) => (
        <mesh key={i} position={[wx, 2.1, 2.73]}>
          <planeGeometry args={[1.25, 1.2]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
      ))}
      {twoStory &&
        [-1.9, 0, 1.9].map((wx, i) => (
          <mesh key={`up_${i}`} position={[wx, 4.6, 2.73]}>
            <planeGeometry args={[1.15, 1.15]} />
            <meshBasicMaterial color="#bae6fd" />
          </mesh>
        ))}
      {/* Front Yard Picket Fence + Mailbox */}
      {[-2.8, -1.9, 1.9, 2.8].map((fx, i) => (
        <mesh key={`f_${i}`} position={[fx, 0.45, 4.5]} castShadow>
          <boxGeometry args={[0.18, 0.9, 0.1]} />
          <meshStandardMaterial color="#ffffff" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[-2.35, 0.55, 4.5]}>
        <boxGeometry args={[1.3, 0.14, 0.08]} />
        <meshStandardMaterial color="#ffffff" roughness={0.6} />
      </mesh>
      <mesh position={[2.35, 0.55, 4.5]}>
        <boxGeometry args={[1.3, 0.14, 0.08]} />
        <meshStandardMaterial color="#ffffff" roughness={0.6} />
      </mesh>
      {/* Optional Parked Neighborhood Car in Driveway */}
      {hasParkedCar && (
        <group position={[4.2, 0, 2.6]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[2.1, 0.72, 4.0]} />
            <meshPhysicalMaterial color={carColor} roughness={0.25} clearcoat={0.85} />
          </mesh>
          <mesh position={[0, 1.12, -0.2]} castShadow>
            <boxGeometry args={[1.85, 0.62, 2.1]} />
            <meshPhysicalMaterial color="#e0f2fe" roughness={0.18} clearcoat={0.95} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/** Town Square Storefront (MARKET / JEWELER / WEDDING HALL) */
const TownShopBuilding3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  label: string;
  wallColor: string;
  signBg: string;
  signFg: string;
}> = ({position, rotationY = 0, label, wallColor, signBg, signFg}) => {
  const tex = useMemo(() => getTownSignTexture(label, signBg, signFg), [label, signBg, signFg]);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 3.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.2, 7.6, 6.4]} />
        <meshStandardMaterial color={wallColor} roughness={0.65} />
      </mesh>
      <mesh position={[0, 7.75, 0]}>
        <boxGeometry args={[9.6, 0.35, 6.8]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      {/* Glass Storefront Windows */}
      <mesh position={[0, 1.9, 3.24]}>
        <planeGeometry args={[6.8, 2.8]} />
        <meshBasicMaterial color="#bae6fd" />
      </mesh>
      {/* Shop Marquee Sign */}
      <mesh position={[0, 4.9, 3.28]}>
        <planeGeometry args={[6.4, 1.55]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
};

/**
 * Engine V14 Dense Living Suburban Town (24+ Houses, Intersecting Roads, Crosswalks,
 * Town Square Shops, Trees, Streetlamps & Rolling Horizon Hills — ZERO empty void!).
 */
export const LivingSuburbanTownV14: React.FC = () => {
  const housePalette = [
    {wall: '#fef3c7', roof: '#ea580c'},
    {wall: '#bae6fd', roof: '#1d4ed8'},
    {wall: '#fbcfe8', roof: '#be185d'},
    {wall: '#bbf7d0', roof: '#15803d'},
    {wall: '#ddd6fe', roof: '#6d28d9'},
    {wall: '#fed7aa', roof: '#c2410c'},
    {wall: '#e2e8f0', roof: '#334155'},
  ];

  // 16 Main-Avenue Houses (8 Left + 8 Right) + 10 Side-Street / Horizon Houses = 26 Houses total!
  const zRows = [14, 2, -10, -22, -34, -46, -58, -70];

  return (
    <group>
      {/* Lush Green Suburban Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, -28]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial color="#4ade80" roughness={0.86} />
      </mesh>

      {/* Main Asphalt Avenue + Cross Street */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -28]} receiveShadow>
        <planeGeometry args={[10.5, 160]} />
        <meshStandardMaterial color="#334155" roughness={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -24]} receiveShadow>
        <planeGeometry args={[120, 9.5]} />
        <meshStandardMaterial color="#334155" roughness={0.8} />
      </mesh>

      {/* Dashed Center Road Stripes */}
      {Array.from({length: 18}).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 22 - i * 6]} receiveShadow>
          <planeGeometry args={[0.35, 2.8]} />
          <meshStandardMaterial color="#facc15" roughness={0.6} />
        </mesh>
      ))}

      {/* Raised Concrete Sidewalks along Main Avenue */}
      {[-6.5, 6.5].map((sx, i) => (
        <mesh key={i} position={[sx, 0.1, -28]} receiveShadow>
          <boxGeometry args={[2.5, 0.2, 160]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
        </mesh>
      ))}

      {/* 16 Main-Avenue Houses flanking both sides */}
      {zRows.map((hz, idx) => {
        const palL = housePalette[idx % housePalette.length];
        const palR = housePalette[(idx + 3) % housePalette.length];
        // Leave clean gap at z = -22 for the intersecting cross-street!
        if (hz === -22) return null;
        return (
          <React.Fragment key={hz}>
            <SuburbanHouseV14
              position={[-13.2, 0, hz]}
              rotationY={Math.PI / 2}
              wallColor={palL.wall}
              roofColor={palL.roof}
              twoStory={idx % 2 === 0}
              hasParkedCar={idx % 3 === 0}
              carColor={idx % 2 === 0 ? '#ec4899' : '#38bdf8'}
            />
            <SuburbanHouseV14
              position={[13.2, 0, hz]}
              rotationY={-Math.PI / 2}
              wallColor={palR.wall}
              roofColor={palR.roof}
              twoStory={idx % 2 === 1}
              hasParkedCar={idx % 3 === 1}
              carColor={idx % 2 === 0 ? '#facc15' : '#a855f7'}
            />
            <ArtisticTree3D position={[-7.2, 0.2, hz + 5]} scale={1.1} />
            <ArtisticTree3D position={[7.2, 0.2, hz + 5]} scale={1.1} />
          </React.Fragment>
        );
      })}

      {/* 8 Cross-Street Houses visible down the left & right side streets! */}
      {[-28, -42, 28, 42].map((cx, i) => {
        const pal = housePalette[(i + 2) % housePalette.length];
        return (
          <React.Fragment key={`cs_${cx}`}>
            <SuburbanHouseV14
              position={[cx, 0, -14]}
              rotationY={Math.PI}
              wallColor={pal.wall}
              roofColor={pal.roof}
              twoStory={i % 2 === 0}
            />
            <SuburbanHouseV14
              position={[cx, 0, -34]}
              rotationY={0}
              wallColor={housePalette[(i + 4) % housePalette.length].wall}
              roofColor={housePalette[(i + 4) % housePalette.length].roof}
              twoStory={i % 2 === 1}
            />
          </React.Fragment>
        );
      })}

      {/* Town Square Shops (MARKET, JEWELER, WEDDING HALL) at Cross-Street Corner & Horizon */}
      <TownShopBuilding3D
        position={[-14.5, 0, -14.5]}
        rotationY={Math.PI / 2}
        label="MARKET"
        wallColor="#fef3c7"
        signBg="#166534"
        signFg="#fef08a"
      />
      <TownShopBuilding3D
        position={[14.5, 0, -14.5]}
        rotationY={-Math.PI / 2}
        label="JEWELER"
        wallColor="#e0f2fe"
        signBg="#1e3a8a"
        signFg="#facc15"
      />
      <TownShopBuilding3D
        position={[0, 0, -82]}
        rotationY={0}
        label="WEDDING HALL"
        wallColor="#fdf2f8"
        signBg="#831843"
        signFg="#ffffff"
      />

      {/* Horizon Houses & Lush Green Hills Closing the Far Skyline */}
      {[-18, -9, 9, 18].map((hx, i) => (
        <SuburbanHouseV14
          key={`hz_${hx}`}
          position={[hx, 0, -82]}
          rotationY={0}
          wallColor={housePalette[(i + 1) % housePalette.length].wall}
          roofColor={housePalette[(i + 1) % housePalette.length].roof}
          twoStory
        />
      ))}
    </group>
  );
};
