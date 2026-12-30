import React, {useMemo} from 'react';
import * as THREE from 'three';

const bannerTexCache = new Map<string, THREE.CanvasTexture>();

export function getMessiBannerTexture(
  title: string,
  subtitle = '🇦🇷 #10 GOAT TOWN',
  width = 768,
  height = 220,
): THREE.CanvasTexture {
  const key = `${title}|${subtitle}|${width}|${height}`;
  const cached = bannerTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Argentina Sky-Blue / White / Sky-Blue horizontal flag bars!
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, height * 0.28, width, height * 0.44);

  // Golden border frame
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, width - 16, height - 16);

  // Bold navy/gold title text
  ctx.font = '900 76px "Arial Black", "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 10;
  ctx.strokeText(title, width / 2, height * 0.46);
  ctx.fillStyle = '#facc15';
  ctx.fillText(title, width / 2, height * 0.46);

  ctx.font = '900 34px "Arial Black", sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.fillText(subtitle, width / 2, height * 0.82);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  bannerTexCache.set(key, tex);
  return tex;
}

/** Overhead Argentina Sky-Blue & White Street Arch Banner for Messi Town */
export const ArgentinaStreetBanner3D: React.FC<{position: [number, number, number]}> = ({position}) => {
  const bannerTex = useMemo(() => getMessiBannerTexture('MESSI TOWN #10', '★ ★ ★  GOAT AVENUE  ★ ★ ★'), []);
  return (
    <group position={position}>
      {[-6.8, 6.8].map((px, i) => (
        <mesh key={i} position={[px, 4.3, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 8.6, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 7.8, 0]} castShadow>
        <boxGeometry args={[14.0, 2.3, 0.24]} />
        <meshStandardMaterial color="#0284c7" roughness={0.4} />
      </mesh>
      <mesh position={[0, 7.8, 0.14]}>
        <planeGeometry args={[13.4, 2.05]} />
        <meshBasicMaterial map={bannerTex} />
      </mesh>
    </group>
  );
};

/**
 * Scene 2: 3D Argentina Messi Barber Shop (`MESSI CUTS #10`):
 * Sky-blue & white tiled salon, wall mirrors, #10 posters, glowing Ballon d'Or display shelf,
 * chrome barber chair, and spacious floor for the Ballon d'Or dogpile!
 */
export const MessiBarberShopV16: React.FC = () => {
  const signTex = useMemo(() => getMessiBannerTexture('MESSI CUTS #10', 'ONLY #10 FADES ALLOWED'), []);
  const posterTex = useMemo(() => getMessiBannerTexture('10', 'THE GOAT', 384, 512), []);

  const tiles = useMemo(() => {
    const out: Array<[number, number]> = [];
    for (let tx = -10; tx <= 10; tx += 2) {
      for (let tz = -10; tz <= 8; tz += 2) {
        if ((Math.abs(tx + tz) / 2) % 2 === 0) out.push([tx, tz]);
      }
    }
    return out;
  }, []);

  return (
    <group name="MessiBarberShopV16">
      {/* Glossy White & Sky-Blue Checkered Barber Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} receiveShadow>
        <planeGeometry args={[26, 24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      {tiles.map(([tx, tz], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[tx, 0.008, tz]} receiveShadow>
          <planeGeometry args={[1.95, 1.95]} />
          <meshStandardMaterial color="#bae6fd" roughness={0.35} />
        </mesh>
      ))}

      {/* Back Wall with Sky-Blue & White Argentina Horizontal Stripe */}
      <mesh position={[0, 4.8, -8.5]} receiveShadow>
        <boxGeometry args={[24, 9.6, 0.5]} />
        <meshStandardMaterial color="#ffffff" roughness={0.75} />
      </mesh>
      <mesh position={[0, 7.5, -8.22]}>
        <boxGeometry args={[23.8, 2.2, 0.08]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.2, -8.22]}>
        <boxGeometry args={[23.8, 2.2, 0.08]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.5} />
      </mesh>

      {/* Main MESSI CUTS #10 Banner Sign */}
      <mesh position={[0, 7.6, -8.12]}>
        <planeGeometry args={[7.4, 2.0]} />
        <meshBasicMaterial map={signTex} />
      </mesh>

      {/* Framed #10 Posters Left & Right */}
      {[-5.4, 5.4].map((px, i) => (
        <group key={i} position={[px, 4.4, -8.12]}>
          <mesh castShadow>
            <boxGeometry args={[2.2, 3.0, 0.14]} />
            <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <planeGeometry args={[1.95, 2.75]} />
            <meshBasicMaterial map={posterTex} />
          </mesh>
        </group>
      ))}

      {/* Giant Barber Wall Mirror & Trophy Counter Shelf Center-Back */}
      <group position={[0, 4.2, -8.1]}>
        <mesh castShadow>
          <boxGeometry args={[4.8, 3.3, 0.16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.1]}>
          <planeGeometry args={[4.4, 2.9]} />
          <meshPhysicalMaterial color="#e0f2fe" roughness={0.05} metalness={0.85} clearcoat={1} />
        </mesh>
      </group>
      <mesh position={[0, 1.85, -7.4]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 0.24, 1.6]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      {/* Row of 5 Gleaming Golden Ballon d'Or Trophies on the Barber Shelf! */}
      {[-2.0, -1.0, 0.0, 1.0, 2.0].map((tx, i) => (
        <group key={i} position={[tx, 2.18, -7.4]}>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.2, 0.24, 0.26, 12]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.24, 0]} castShadow>
            <sphereGeometry args={[0.26, 14, 12]} />
            <meshStandardMaterial color="#facc15" metalness={0.92} roughness={0.14} />
          </mesh>
        </group>
      ))}

      {/* Classic Barber Pole on Left Wall Corner */}
      <group position={[-7.6, 4.0, -7.6]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.26, 0.26, 2.6, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
        {[-0.8, 0, 0.8].map((py, i) => (
          <mesh key={i} position={[0, py, 0]} rotation={[0.25, 0, 0]}>
            <torusGeometry args={[0.27, 0.06, 8, 16]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#38bdf8' : '#ef4444'} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Chrome & Sky-Blue 3D Barber Chair Center-Back ([0, 0, -4.6]) */}
      <group position={[0, 0, -4.6]}>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.16, 0.65, 0.9, 14]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.0, 0]} castShadow>
          <boxGeometry args={[1.65, 0.3, 1.55]} />
          <meshStandardMaterial color="#0284c7" roughness={0.42} />
        </mesh>
        <mesh position={[0, 2.05, -0.68]} castShadow>
          <boxGeometry args={[1.55, 1.9, 0.26]} />
          <meshStandardMaterial color="#0284c7" roughness={0.42} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Scene 3: Towering 50-Foot Solid Gold World Cup & #10 GOAT Monument in the Middle of the Road!
 */
export const GiantGoldenWorldCupStatue3D: React.FC<{
  position: [number, number, number];
  phonkBeat: number;
}> = ({position, phonkBeat}) => {
  const plaqueTex = useMemo(() => getMessiBannerTexture('#10 GOAT', 'WORLD CHAMPION 🇦🇷', 512, 180), []);
  const glow = 0.25 + phonkBeat * 0.65;
  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#facc15',
        emissive: '#d97706',
        emissiveIntensity: glow,
        metalness: 0.92,
        roughness: 0.16,
      }),
    [glow],
  );

  return (
    <group position={position} name="GiantGoldenWorldCupStatue3D">
      {/* Grand Stepped White Marble & Sky-Blue Pedestal */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 1.0, 5.8]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 1.8, 4.4]} />
        <meshStandardMaterial color="#0284c7" roughness={0.4} />
      </mesh>
      {/* Front Golden Plaque */}
      <mesh position={[0, 1.85, 2.24]}>
        <planeGeometry args={[3.8, 1.3]} />
        <meshBasicMaterial map={plaqueTex} />
      </mesh>

      {/* Massive Towering Sculpted 3D Golden World Cup Trophy (height ~13 units!) */}
      <group position={[0, 2.8, 0]}>
        {/* Malachite Green Base Rings */}
        <mesh position={[0, 0.4, 0]} castShadow>
          <cylinderGeometry args={[1.55, 1.85, 0.85, 24]} />
          <meshStandardMaterial color="#15803d" roughness={0.32} metalness={0.2} />
        </mesh>
        {/* Sculpted Swirling Golden Trophy Stem */}
        <mesh position={[0, 3.2, 0]} castShadow material={goldMat}>
          <cylinderGeometry args={[1.45, 1.05, 5.2, 24]} />
        </mesh>
        {/* Iconic Sculpted Swirling Golden Arms Embracing the World Globe */}
        {[-1, 1].map((side, i) => (
          <mesh
            key={i}
            position={[side * 1.15, 5.3, 0]}
            rotation={[0, 0, side * -0.22]}
            castShadow
            material={goldMat}
          >
            <capsuleGeometry args={[0.42, 2.6, 8, 14]} />
          </mesh>
        ))}
        {/* Giant Solid Gold World Globe Crown at the Top! */}
        <mesh position={[0, 7.2, 0]} castShadow material={goldMat}>
          <sphereGeometry args={[1.95, 24, 20]} />
        </mesh>
        {/* Radiant Halo Ring Pulsing with HUSS PHONK Beat! */}
        <mesh position={[0, 7.2, 0]} rotation={[0.2, 0, 0]}>
          <torusGeometry args={[2.55, 0.12, 10, 32]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.2 + phonkBeat * 1.6} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Scenes 4 & 5: Full 3D Town Soccer Stadium (`TownSoccerStadiumV16`):
 * Two-tone mowed green striped pitch, crisp white markings, 3D goal & net,
 * Argentina sky-blue & white packed bleachers, and 4 glowing floodlight towers!
 */
export const TownSoccerStadiumV16: React.FC = () => {
  const standBannerTex = useMemo(() => getMessiBannerTexture('MESSI ARENA #10', '★  TEAM MESSI  ★', 768, 180), []);

  return (
    <group name="TownSoccerStadiumV16">
      {/* Base Lush Emerald Pitch */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} receiveShadow>
        <planeGeometry args={[52, 64]} />
        <meshStandardMaterial color="#16a34a" roughness={0.85} />
      </mesh>
      {/* Mowed Lighter Green Pitch Stripes */}
      {[-22, -14, -6, 2, 10, 18].map((sz, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, sz]} receiveShadow>
          <planeGeometry args={[32, 4.0]} />
          <meshStandardMaterial color="#22c55e" roughness={0.85} />
        </mesh>
      ))}
      {/* Crisp White Pitch Lines & Center Circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -4]}>
        <ringGeometry args={[3.6, 3.9, 36]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -4]}>
        <planeGeometry args={[30, 0.28]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -16]}>
        <planeGeometry args={[16, 0.28]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Full 3D White Soccer Goalpost & Net at Far End (z = -18.5) */}
      <group position={[0, 0, -18.5]}>
        {[-4.2, 4.2].map((gx, i) => (
          <mesh key={i} position={[gx, 2.3, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.14, 4.6, 12]} />
            <meshStandardMaterial color="#ffffff" roughness={0.35} />
          </mesh>
        ))}
        <mesh position={[0, 4.6, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 8.6, 12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} />
        </mesh>
        {/* Translucent White Goal Net */}
        <mesh position={[0, 2.3, -1.6]}>
          <boxGeometry args={[8.3, 4.5, 0.08]} />
          <meshStandardMaterial color="#f8fafc" transparent opacity={0.42} roughness={0.8} />
        </mesh>
        {[-4.15, 4.15].map((nx, i) => (
          <mesh key={i} position={[nx, 2.3, -0.8]}>
            <boxGeometry args={[0.08, 4.5, 1.6]} />
            <meshStandardMaterial color="#f8fafc" transparent opacity={0.42} roughness={0.8} />
          </mesh>
        ))}
      </group>

      {/* Back Stadium Grandstand Bleachers (z = -24..-30) Decked in Argentina Colors! */}
      {[0, 1, 2, 3].map((tier) => (
        <group key={tier} position={[0, 1.4 + tier * 1.55, -23.5 - tier * 1.7]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[38, 1.5, 1.7]} />
            <meshStandardMaterial color={tier % 2 === 0 ? '#38bdf8' : '#f8fafc'} roughness={0.6} />
          </mesh>
          {/* Stylized Cheering Fan Dots Packed Across the Stadium Bleachers! */}
          {Array.from({length: 14}).map((_, fi) => (
            <mesh key={fi} position={[-15.5 + fi * 2.4, 1.15, 0.1]}>
              <sphereGeometry args={[0.42, 8, 8]} />
              <meshStandardMaterial
                color={(fi + tier) % 3 === 0 ? '#facc15' : (fi + tier) % 2 === 0 ? '#38bdf8' : '#ffffff'}
                roughness={0.55}
              />
            </mesh>
          ))}
        </group>
      ))}
      {/* Giant MESSI ARENA #10 Advertising Board Behind Goal */}
      <mesh position={[0, 1.5, -22.2]}>
        <planeGeometry args={[18.0, 2.4]} />
        <meshBasicMaterial map={standBannerTex} />
      </mesh>

      {/* Left & Right Sideline Bleacher Walls */}
      {[-15.5, 15.5].map((sx, i) => (
        <group key={i} position={[sx, 2.6, -4]} rotation={[0, i === 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <mesh receiveShadow>
            <boxGeometry args={[42, 5.2, 2.2]} />
            <meshStandardMaterial color="#0284c7" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.6, 1.15]}>
            <boxGeometry args={[42, 1.5, 0.1]} />
            <meshStandardMaterial color="#ffffff" roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* 4 Towering Glowing Stadium Floodlight Towers */}
      {[
        [-14.5, -22.0],
        [14.5, -22.0],
        [-14.5, 10.0],
        [14.5, 10.0],
      ].map(([fx, fz], i) => (
        <group key={i} position={[fx, 0, fz]}>
          <mesh position={[0, 8.5, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.4, 17.0, 10]} />
            <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, 17.2, 0]}>
            <boxGeometry args={[3.4, 1.8, 0.6]} />
            <meshStandardMaterial color="#ffffff" emissive="#fef9c3" emissiveIntensity={2.2} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * Engine V16.5 Split Sky-Blue vs Crimson-Red Overhead War Banner: `MESSI #10 VS RONALDO #7`!
 */
export const MessiVsRonaldoStreetBanner3D: React.FC<{position: [number, number, number]}> = ({
  position,
}) => {
  const tex = useMemo(() => {
    const key = 'split_messi_vs_ronaldo_banner';
    const cached = bannerTexCache.get(key);
    if (cached) return cached;
    const W = 768;
    const H = 220;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    // Left half Argentina Sky Blue, Right half Portugal Crimson Red
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, W / 2, H);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(W / 2, 0, W / 2, H);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 12;
    ctx.strokeRect(8, 8, W - 16, H - 16);

    ctx.font = '900 46px "Arial Black", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 8;
    ctx.strokeText('MESSI #10', W * 0.225, H * 0.52);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('MESSI #10', W * 0.225, H * 0.52);

    ctx.strokeText('RONALDO #7', W * 0.775, H * 0.52);
    ctx.fillStyle = '#facc15';
    ctx.fillText('RONALDO #7', W * 0.775, H * 0.52);

    // Center "VS" lightning badge
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.font = '900 34px "Arial Black", sans-serif';
    ctx.fillStyle = '#0f172a';
    ctx.fillText('VS', W / 2, H / 2 + 2);

    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    bannerTexCache.set(key, t);
    return t;
  }, []);

  return (
    <group position={position}>
      {[-6.8, 6.8].map((px, i) => (
        <mesh key={i} position={[px, 4.3, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 8.6, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 7.8, 0]} castShadow>
        <boxGeometry args={[14.0, 2.3, 0.24]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      <mesh position={[0, 7.8, 0.14]}>
        <planeGeometry args={[13.4, 2.05]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
};

/**
 * Engine V16.5 Towering Solid Gold Ronaldo #7 Champions Trophy Statue (Counterpart to GiantGoldenWorldCupStatue3D!)
 */
export const GiantGoldenRonaldoStatue3D: React.FC<{
  position: [number, number, number];
  phonkBeat: number;
}> = ({position, phonkBeat}) => {
  const plaqueTex = useMemo(() => {
    const key = 'cr7_statue_plaque';
    const cached = bannerTexCache.get(key);
    if (cached) return cached;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 180;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, 512, 180);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 126, 512, 54);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, 500, 168);
    ctx.font = '900 72px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 8;
    ctx.strokeText('#7 CR7', 256, 68);
    ctx.fillStyle = '#facc15';
    ctx.fillText('#7 CR7', 256, 68);
    ctx.font = '900 32px "Arial Black", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('5x CHAMPIONS', 256, 152);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    bannerTexCache.set(key, t);
    return t;
  }, []);

  const glow = 0.25 + phonkBeat * 0.65;
  const silverGoldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#facc15',
        emissive: '#dc2626',
        emissiveIntensity: glow * 0.6,
        metalness: 0.92,
        roughness: 0.14,
      }),
    [glow],
  );

  return (
    <group position={position} name="GiantGoldenRonaldoStatue3D">
      {/* Stepped Marble & Crimson-Green Pedestal */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 1.0, 5.4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.2, 1.8, 4.2]} />
        <meshStandardMaterial color="#dc2626" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.85, 2.14]}>
        <planeGeometry args={[3.6, 1.25]} />
        <meshBasicMaterial map={plaqueTex} />
      </mesh>

      {/* Towering Giant Big-Ears Champions Cup + Crown Monument! */}
      <group position={[0, 2.8, 0]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[1.45, 1.75, 0.9, 24]} />
          <meshStandardMaterial color="#15803d" roughness={0.35} />
        </mesh>
        {/* Sculpted Flared Champions Cup Body */}
        <mesh position={[0, 3.6, 0]} castShadow material={silverGoldMat}>
          <cylinderGeometry args={[2.1, 0.95, 5.6, 24]} />
        </mesh>
        {/* Iconic Giant Curved "Big Ears" Trophy Handles! */}
        {[-1, 1].map((side, i) => (
          <mesh key={i} position={[side * 2.1, 4.5, 0]} rotation={[0, 0, side * -0.25]} castShadow material={silverGoldMat}>
            <torusGeometry args={[1.15, 0.24, 10, 20, Math.PI * 1.3]} />
          </mesh>
        ))}
        {/* Giant Golden Star Crown on Top + Pulsing Crimson-Gold Halo */}
        <mesh position={[0, 7.2, 0]} castShadow material={silverGoldMat}>
          <octahedronGeometry args={[1.55, 0]} />
        </mesh>
        <mesh position={[0, 7.2, 0]} rotation={[0.2, 0, 0]}>
          <torusGeometry args={[2.45, 0.12, 10, 32]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.2 + phonkBeat * 1.6} />
        </mesh>
      </group>
    </group>
  );
};
