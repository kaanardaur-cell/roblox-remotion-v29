import React, {useMemo} from 'react';
import * as THREE from 'three';
import {CappadociaBalloon3D} from '../components/CountryProps3D';

function createNeonBannerTex(bg: string, border: string, line1: string, line2: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = border;
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, 492, 236);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 72px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(line1, 256, 108);
    ctx.fillStyle = border;
    ctx.font = '900 48px "Segoe UI", Arial, sans-serif';
    ctx.fillText(line2, 256, 188);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** 🇯🇵 1. JAPAN — Tokyo Torii Gate, Sakura Trees & Ramen Street */
export const JapanTokyoSet3D: React.FC = () => {
  const ramenTex = useMemo(() => createNeonBannerTex('#18181b', '#f43f5e', 'TOKYO', 'RAMEN ラーメン'), []);
  return (
    <group>
      <ambientLight intensity={0.82} color="#fff1f2" />
      <hemisphereLight args={['#fbcfe8', '#475569', 0.65]} />
      <directionalLight position={[6, 14, 10]} intensity={1.4} color="#fff7ed" castShadow />

      {/* Clean Stone Temple Walkway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[56, 56]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.04, 28]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.68} />
      </mesh>

      {/* Iconic Vermilion Red TORII GATE behind center */}
      <group position={[0, 0, -5.8]}>
        <mesh position={[-3.4, 4.4, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.48, 8.8, 14]} />
          <meshStandardMaterial color="#dc2626" roughness={0.35} />
        </mesh>
        <mesh position={[3.4, 4.4, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.48, 8.8, 14]} />
          <meshStandardMaterial color="#dc2626" roughness={0.35} />
        </mesh>
        <mesh position={[-3.4, 0.6, 0]}>
          <cylinderGeometry args={[0.56, 0.6, 1.2, 14]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
        <mesh position={[3.4, 0.6, 0]}>
          <cylinderGeometry args={[0.56, 0.6, 1.2, 14]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
        {/* Top curved kasagi beam + black cap */}
        <mesh position={[0, 8.5, 0]} castShadow>
          <boxGeometry args={[9.8, 0.72, 0.85]} />
          <meshStandardMaterial color="#dc2626" roughness={0.35} />
        </mesh>
        <mesh position={[0, 8.95, 0]}>
          <boxGeometry args={[10.4, 0.28, 0.96]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
        <mesh position={[0, 6.85, 0]}>
          <boxGeometry args={[8.2, 0.48, 0.6]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
        <mesh position={[0, 7.65, 0]}>
          <boxGeometry args={[0.85, 1.35, 0.4]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
      </group>

      {/* Blooming Pink Sakura Cherry Blossom Trees */}
      {[
        [-7.2, -4.5],
        [7.2, -4.5],
        [-8.5, 2.2],
        [8.5, 2.2],
      ].map(([tx, tz], i) => (
        <group key={i} position={[tx, 0, tz]}>
          <mesh position={[0, 2.5, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.52, 5.0, 10]} />
            <meshStandardMaterial color="#5c3a21" roughness={0.85} />
          </mesh>
          <mesh position={[0, 5.4, 0]} castShadow>
            <boxGeometry args={[4.4, 2.6, 4.0]} />
            <meshStandardMaterial color="#f9a8d4" roughness={0.65} />
          </mesh>
          <mesh position={[0.9, 6.5, 0.4]}>
            <boxGeometry args={[2.8, 1.7, 2.6]} />
            <meshStandardMaterial color="#fbcfe8" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Neon Tokyo Ramen Sign & Glowing Red Paper Lanterns */}
      <mesh position={[6.5, 5.6, -7.2]} rotation={[0, -0.25, 0]}>
        <boxGeometry args={[4.4, 2.3, 0.25]} />
        <meshStandardMaterial map={ramenTex} emissive="#f43f5e" emissiveIntensity={0.28} />
      </mesh>
      {[-4.2, 4.2].map((lx, i) => (
        <mesh key={i} position={[lx, 6.1, -3.5]}>
          <sphereGeometry args={[0.55, 12, 12]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.1} />
        </mesh>
      ))}
    </group>
  );
};

/** 🇮🇹 2. ITALY — Rome Piazza, Colosseum Arches & Leaning Tower of Pisa */
export const ItalyRomeSet3D: React.FC = () => (
  <group>
    <ambientLight intensity={0.84} color="#fffbeb" />
    <hemisphereLight args={['#bae6fd', '#b45309', 0.6]} />
    <directionalLight position={[8, 15, 9]} intensity={1.45} color="#fef3c7" castShadow />

    {/* Warm Italian Cobblestone Piazza */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial color="#e7d7c1" roughness={0.78} />
    </mesh>

    {/* Stylized Roman Colosseum Backdrop */}
    <group position={[-2.5, 0, -13.5]}>
      <mesh position={[0, 5.5, 0]} castShadow>
        <boxGeometry args={[18, 11, 3.2]} />
        <meshStandardMaterial color="#d6b98c" roughness={0.82} />
      </mesh>
      {/* Classic dark arch cutouts */}
      {[-6.5, -3.2, 0, 3.2, 6.5].map((ax, i) => (
        <React.Fragment key={i}>
          <mesh position={[ax, 2.4, 1.65]}>
            <boxGeometry args={[1.65, 3.2, 0.15]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          <mesh position={[ax, 7.2, 1.65]}>
            <boxGeometry args={[1.65, 2.8, 0.15]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
        </React.Fragment>
      ))}
    </group>

    {/* Tilted Leaning Tower of Pisa on right horizon */}
    <group position={[9.2, 0, -12.5]} rotation={[0, 0, -0.18]}>
      <mesh position={[0, 7.2, 0]} castShadow>
        <cylinderGeometry args={[1.85, 2.05, 14.4, 16]} />
        <meshStandardMaterial color="#f5f5f4" roughness={0.65} />
      </mesh>
      {[2.5, 5.2, 7.9, 10.6, 13.0].map((ry, i) => (
        <mesh key={i} position={[0, ry, 0]}>
          <cylinderGeometry args={[2.12, 2.12, 0.35, 16]} />
          <meshStandardMaterial color="#d6d3d1" />
        </mesh>
      ))}
    </group>

    {/* Tuscan Warm Buildings & Italian Flag Bunting */}
    <mesh position={[-11.5, 5.0, -4.5]} castShadow>
      <boxGeometry args={[6.2, 10, 9.0]} />
      <meshStandardMaterial color="#ea580c" roughness={0.8} />
    </mesh>
    <mesh position={[11.5, 5.0, -4.5]} castShadow>
      <boxGeometry args={[6.2, 10, 9.0]} />
      <meshStandardMaterial color="#f59e0b" roughness={0.8} />
    </mesh>

    {/* Checkered Red-White Bistro Table */}
    <group position={[-4.5, 0, -2.5]}>
      <mesh position={[0, 1.55, 0]} castShadow>
        <boxGeometry args={[2.2, 0.18, 1.6]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>
      <mesh position={[0, 1.66, 0]}>
        <boxGeometry args={[1.8, 0.04, 1.2]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <cylinderGeometry args={[0.16, 0.35, 1.55, 10]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
    </group>
  </group>
);

/** 🇪🇬 3. EGYPT — Golden Desert, 3 Pyramids of Giza & Great Sphinx */
export const EgyptGizaSet3D: React.FC = () => (
  <group>
    <ambientLight intensity={0.85} color="#fef3c7" />
    <hemisphereLight args={['#fde68a', '#b45309', 0.65]} />
    <directionalLight position={[10, 16, 8]} intensity={1.55} color="#fffbeb" castShadow />

    {/* Endless Golden Desert Sand */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial color="#eab308" roughness={0.92} />
    </mesh>

    {/* 3 Iconic Giant Pyramids of Giza */}
    <mesh position={[0, 8.5, -18]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[12.5, 17, 4]} />
      <meshStandardMaterial color="#d97706" roughness={0.85} />
    </mesh>
    <mesh position={[-11.5, 6.2, -16]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[9.0, 12.4, 4]} />
      <meshStandardMaterial color="#ca8a04" roughness={0.85} />
    </mesh>
    <mesh position={[10.8, 5.2, -15]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[7.5, 10.4, 4]} />
      <meshStandardMaterial color="#b45309" roughness={0.85} />
    </mesh>

    {/* Stylized Blocky Great Sphinx on Right */}
    <group position={[6.5, 0, -7.2]} rotation={[0, -0.35, 0]}>
      <mesh position={[0, 1.4, 0]} castShadow>
        <boxGeometry args={[2.8, 2.8, 5.2]} />
        <meshStandardMaterial color="#d4a373" roughness={0.88} />
      </mesh>
      <mesh position={[0, 3.6, 1.4]} castShadow>
        <boxGeometry args={[2.2, 2.1, 2.0]} />
        <meshStandardMaterial color="#d4a373" roughness={0.88} />
      </mesh>
      {/* Blue-gold pharaoh nemes headdress stripes */}
      <mesh position={[0, 4.1, 1.35]}>
        <boxGeometry args={[2.75, 1.4, 1.85]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.6} />
      </mesh>
    </group>

    {/* Desert Palm Trees */}
    {[-8.2, 9.2].map((px, i) => (
      <group key={i} position={[px, 0, -4.5]}>
        <mesh position={[0, 3.2, 0]} rotation={[0, 0, i === 0 ? 0.12 : -0.12]} castShadow>
          <cylinderGeometry args={[0.28, 0.42, 6.4, 10]} />
          <meshStandardMaterial color="#78350f" roughness={0.9} />
        </mesh>
        {[0, 1.2, 2.4, 3.6, 4.8].map((a, j) => (
          <mesh key={j} position={[Math.cos(a) * 1.3, 6.3, Math.sin(a) * 1.3]} rotation={[0.3, -a, 0]}>
            <boxGeometry args={[2.6, 0.18, 0.85]} />
            <meshStandardMaterial color="#16a34a" roughness={0.7} />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

/** 🇧🇷 4. BRAZIL — Copacabana Beach, Sugarloaf + Christ the Redeemer & Carnival Flags */
export const BrazilRioSet3D: React.FC = () => (
  <group>
    <ambientLight intensity={0.86} color="#f0fdf4" />
    <hemisphereLight args={['#38bdf8', '#fde047', 0.65]} />
    <directionalLight position={[7, 15, 10]} intensity={1.45} color="#fffbeb" castShadow />

    {/* Golden Copacabana Beach Sand + Turquoise Ocean */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} receiveShadow>
      <planeGeometry args={[64, 30]} />
      <meshStandardMaterial color="#fde68a" roughness={0.88} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -22]}>
      <planeGeometry args={[90, 36]} />
      <meshStandardMaterial color="#06b6d4" roughness={0.22} metalness={0.25} />
    </mesh>

    {/* Lush Green Corcovado Mountain + Christ the Redeemer Silhouette */}
    <group position={[0, 0, -19]}>
      <mesh position={[0, 6.5, 0]}>
        <coneGeometry args={[11.5, 13, 8]} />
        <meshStandardMaterial color="#15803d" roughness={0.85} />
      </mesh>
      {/* Iconic Christ the Redeemer statue on peak */}
      <group position={[0, 14.5, 0]}>
        <mesh>
          <boxGeometry args={[1.3, 4.6, 1.1]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[6.4, 0.9, 0.85]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
        <mesh position={[0, 2.7, 0]}>
          <boxGeometry args={[1.0, 1.0, 1.0]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
      </group>
    </group>

    {/* Bright Brazil Carnival Overhead Bunting Flags (Green, Yellow, Blue!) */}
    {[-6, -4.5, -3, -1.5, 0, 1.5, 3, 4.5, 6].map((fx, i) => (
      <mesh key={i} position={[fx, 6.4 - Math.cos(fx * 0.22) * 0.65, -3.5]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.55, 0.95, 3]} />
        <meshStandardMaterial
          color={i % 3 === 0 ? '#16a34a' : i % 3 === 1 ? '#facc15' : '#2563eb'}
          emissive={i % 3 === 1 ? '#eab308' : '#000000'}
          emissiveIntensity={0.2}
        />
      </mesh>
    ))}

    {/* Striped Beach Umbrellas */}
    {[-6.5, 6.5].map((ux, i) => (
      <group key={i} position={[ux, 0, -4.2]}>
        <mesh position={[0, 2.2, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 4.4, 8]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[0, 4.2, 0]}>
          <coneGeometry args={[2.6, 1.2, 10]} />
          <meshStandardMaterial color={i === 0 ? '#22c55e' : '#facc15'} />
        </mesh>
      </group>
    ))}
  </group>
);

/** 🇫🇷 5. FRANCE — Twilight Paris Cafe & Golden Lattice Eiffel Tower */
export const FranceParisSet3D: React.FC = () => {
  const cafeTex = useMemo(() => createNeonBannerTex('#1e1b4b', '#facc15', 'CAFÉ PARIS', 'BONJOUR 🥐'), []);
  return (
    <group>
      <ambientLight intensity={0.74} color="#ede9fe" />
      <hemisphereLight args={['#c084fc', '#334155', 0.6]} />
      <directionalLight position={[6, 14, 10]} intensity={1.35} color="#fde68a" castShadow />

      {/* Parisian Cobblestone Boulevard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#475569" roughness={0.72} />
      </mesh>

      {/* Solidly Connected Illuminated Golden Eiffel Tower (ZERO floating air gaps!) */}
      <group position={[0.4, 0, -15.5]}>
        {/* 4 solid lower spreading steel legs (y = 0 -> 8.2) */}
        {[
          [-3.2, 4.1, 1.9, -0.24],
          [3.2, 4.1, 1.9, 0.24],
          [-3.2, 4.1, -1.9, -0.24],
          [3.2, 4.1, -1.9, 0.24],
        ].map(([lx, ly, lz, rz], i) => (
          <mesh key={`low_${i}`} position={[lx, ly, lz]} rotation={[0, 0, rz]}>
            <boxGeometry args={[1.2, 8.8, 1.2]} />
            <meshStandardMaterial color="#d97706" metalness={0.55} roughness={0.35} emissive="#b45309" emissiveIntensity={0.35} />
          </mesh>
        ))}
        {/* Iconic lower arch bridge between legs */}
        <mesh position={[0, 4.6, 1.7]}>
          <boxGeometry args={[5.4, 0.9, 0.65]} />
          <meshStandardMaterial color="#d97706" metalness={0.55} emissive="#b45309" emissiveIntensity={0.3} />
        </mesh>
        {/* Platform 1 (y = 7.8) */}
        <mesh position={[0, 7.8, 0]}>
          <boxGeometry args={[6.8, 0.85, 4.4]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.6} emissive="#d97706" emissiveIntensity={0.35} />
        </mesh>
        {/* Solid middle converging steel truss connecting Platform 1 (7.8) -> Platform 2 (13.4) */}
        {[
          [-1.7, 10.6, 1.1, -0.18],
          [1.7, 10.6, 1.1, 0.18],
          [-1.7, 10.6, -1.1, -0.18],
          [1.7, 10.6, -1.1, 0.18],
        ].map(([mx, my, mz, rz], i) => (
          <mesh key={`mid_${i}`} position={[mx, my, mz]} rotation={[0, 0, rz]}>
            <boxGeometry args={[0.92, 6.2, 0.92]} />
            <meshStandardMaterial color="#d97706" metalness={0.55} roughness={0.32} emissive="#b45309" emissiveIntensity={0.35} />
          </mesh>
        ))}
        {/* Platform 2 (y = 13.4) */}
        <mesh position={[0, 13.4, 0]}>
          <boxGeometry args={[4.1, 0.72, 2.9]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.6} emissive="#d97706" emissiveIntensity={0.38} />
        </mesh>
        {/* Tapered Upper Spire firmly seated INTO Platform 2 (base at y = 13.0 -> peak at y = 26.0!) */}
        <mesh position={[0, 19.5, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[2.15, 13.0, 4]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.6} roughness={0.28} emissive="#facc15" emissiveIntensity={0.45} />
        </mesh>
        {/* Glowing Top Beacon Antenna */}
        <mesh position={[0, 26.8, 0]}>
          <cylinderGeometry args={[0.09, 0.14, 2.2, 8]} />
          <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* Cozy Parisian Bistro Facade on Side */}
      <group position={[-8.8, 0, -4.5]}>
        <mesh position={[0, 4.5, 0]} castShadow>
          <boxGeometry args={[5.5, 9.0, 7.5]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.7} />
        </mesh>
        <mesh position={[2.85, 5.2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[4.4, 2.2]} />
          <meshStandardMaterial map={cafeTex} />
        </mesh>
        <mesh position={[3.3, 3.6, 0]} rotation={[0, 0, -0.3]}>
          <boxGeometry args={[1.6, 0.18, 6.6]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
      </group>
    </group>
  );
};

/** 🇹🇷 6. TURKEY — Istanbul Sunset Skyline: Galata Tower, Blue Mosque, Bosphorus & Cappadocia Balloons! */
export const TurkeyIstanbulSet3D: React.FC<{frame: number}> = ({frame}) => (
  <group>
    <ambientLight intensity={0.82} color="#ffedd5" />
    <hemisphereLight args={['#fb923c', '#451a03', 0.68]} />
    <directionalLight position={[9, 14, 11]} intensity={1.55} color="#fed7aa" castShadow />

    {/* Warm Historic Istanbul Cobblestone Promenade */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} receiveShadow>
      <planeGeometry args={[64, 26]} />
      <meshStandardMaterial color="#d6c3a5" roughness={0.72} />
    </mesh>
    {/* Stone Waterfront Balustrade */}
    <mesh position={[0, 0.7, -9.2]}>
      <boxGeometry args={[40, 1.4, 0.65]} />
      <meshStandardMaterial color="#e7e5e4" roughness={0.7} />
    </mesh>
    {/* Shimmering Bosphorus Strait Water */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, -24]}>
      <planeGeometry args={[90, 32]} />
      <meshStandardMaterial color="#0284c7" roughness={0.18} metalness={0.35} />
    </mesh>

    {/* Stylized Glowing BOSPHORUS SUSPENSION BRIDGE spanning across the strait! */}
    <group position={[0, 0, -22]}>
      {/* Bridge deck */}
      <mesh position={[0, 3.6, 0]}>
        <boxGeometry args={[46, 0.55, 1.4]} />
        <meshStandardMaterial color="#e2e8f0" emissive="#fef08a" emissiveIntensity={0.25} />
      </mesh>
      {/* Twin bridge towers */}
      {[-9.5, 9.5].map((tx, ti) => (
        <group key={ti} position={[tx, 0, 0]}>
          <mesh position={[-0.65, 6.4, 0]}>
            <boxGeometry args={[0.45, 12.8, 0.6]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0.65, 6.4, 0]}>
            <boxGeometry args={[0.45, 12.8, 0.6]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 11.4, 0]}>
            <boxGeometry args={[1.8, 0.45, 0.65]} />
            <meshStandardMaterial color="#facc15" emissive="#f59e0b" emissiveIntensity={0.6} />
          </mesh>
        </group>
      ))}
      {/* Glowing golden suspension cables */}
      <mesh position={[-4.75, 8.6, 0]} rotation={[0, 0, -0.45]}>
        <boxGeometry args={[11.2, 0.16, 0.16]} />
        <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={0.85} />
      </mesh>
      <mesh position={[4.75, 8.6, 0]} rotation={[0, 0, 0.45]}>
        <boxGeometry args={[11.2, 0.16, 0.16]} />
        <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={0.85} />
      </mesh>
    </group>

    {/* Iconic GALATA TOWER on Left Skyline */}
    <group position={[-7.5, 0, -14.5]}>
      <mesh position={[0, 6.2, 0]} castShadow>
        <cylinderGeometry args={[1.75, 1.95, 12.4, 16]} />
        <meshStandardMaterial color="#d6ccc2" roughness={0.78} />
      </mesh>
      {/* Viewing balcony ring */}
      <mesh position={[0, 11.8, 0]}>
        <cylinderGeometry args={[2.25, 2.05, 0.65, 16]} />
        <meshStandardMaterial color="#a8a29e" />
      </mesh>
      {/* Signature Conical Dark Roof */}
      <mesh position={[0, 14.5, 0]}>
        <coneGeometry args={[2.0, 4.6, 16]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>
      <mesh position={[0, 17.2, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 1.4, 8]} />
        <meshStandardMaterial color="#facc15" metalness={0.85} />
      </mesh>
    </group>

    {/* Iconic BLUE MOSQUE (Sultanahmet) Domes & Slender Minarets on Right Skyline */}
    <group position={[6.8, 0, -16.5]}>
      <mesh position={[0, 3.2, 0]}>
        <boxGeometry args={[9.2, 6.4, 7.2]} />
        <meshStandardMaterial color="#f5f5f4" roughness={0.75} />
      </mesh>
      {/* Central Grand Dome + Side Half-Domes */}
      <mesh position={[0, 6.4, 0]}>
        <sphereGeometry args={[3.4, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#64748b" roughness={0.45} />
      </mesh>
      <mesh position={[-3.2, 5.8, 0]}>
        <sphereGeometry args={[1.9, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#64748b" roughness={0.45} />
      </mesh>
      <mesh position={[3.2, 5.8, 0]}>
        <sphereGeometry args={[1.9, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#64748b" roughness={0.45} />
      </mesh>
      {/* 4 Slender Pencil Minarets */}
      {[
        [-4.8, 3.2],
        [4.8, 3.2],
        [-4.8, -3.2],
        [4.8, -3.2],
      ].map(([mx, mz], i) => (
        <group key={i} position={[mx, 0, mz]}>
          <mesh position={[0, 7.2, 0]}>
            <cylinderGeometry args={[0.32, 0.42, 14.4, 10]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 15.2, 0]}>
            <coneGeometry args={[0.38, 1.8, 10]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
        </group>
      ))}
    </group>

    {/* Floating Colorful CAPPADOCIA Hot Air Balloons in Sunset Sky! */}
    <CappadociaBalloon3D
      position={[-3.5, 10.5 + Math.sin(frame * 0.04) * 0.55, -13]}
      colorA="#dc2626"
      colorB="#facc15"
      scale={0.85}
    />
    <CappadociaBalloon3D
      position={[2.4, 12.2 + Math.cos(frame * 0.035) * 0.6, -15]}
      colorA="#2563eb"
      colorB="#f8fafc"
      scale={0.78}
    />
    <CappadociaBalloon3D
      position={[-0.6, 8.8 + Math.sin(frame * 0.05 + 1.2) * 0.45, -12.5]}
      colorA="#f97316"
      colorB="#fef08a"
      scale={0.72}
    />
    <CappadociaBalloon3D
      position={[5.6, 11.4 + Math.cos(frame * 0.045 + 2.0) * 0.5, -14]}
      colorA="#10b981"
      colorB="#fde047"
      scale={0.68}
    />
  </group>
);

/** 🇦🇶 7. ANTARCTICA — Isolated Floating Iceberg & Polar Ocean */
export const AntarcticaIcebergSet3D: React.FC = () => (
  <group>
    <ambientLight intensity={0.86} color="#e0f2fe" />
    <hemisphereLight args={['#bae6fd', '#1e3a8a', 0.65]} />
    <directionalLight position={[6, 14, 10]} intensity={1.35} color="#f0f9ff" castShadow />

    {/* Deep Freezing Polar Ocean */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, 0]}>
      <planeGeometry args={[90, 90]} />
      <meshStandardMaterial color="#0369a1" roughness={0.2} metalness={0.3} />
    </mesh>

    {/* Small Isolated Floating White Iceberg (top surface at y = 0!) */}
    <mesh position={[0, -0.55, -0.5]} receiveShadow castShadow>
      <cylinderGeometry args={[6.4, 5.2, 1.1, 8]} />
      <meshStandardMaterial color="#f0f9ff" roughness={0.45} />
    </mesh>

    {/* Distant Polar Iceberg Peaks */}
    <mesh position={[-12, 4.5, -18]}>
      <coneGeometry args={[7.5, 10.5, 5]} />
      <meshStandardMaterial color="#e0f2fe" roughness={0.5} />
    </mesh>
    <mesh position={[13, 5.2, -20]}>
      <coneGeometry args={[8.5, 11.5, 5]} />
      <meshStandardMaterial color="#bae6fd" roughness={0.5} />
    </mesh>
  </group>
);
