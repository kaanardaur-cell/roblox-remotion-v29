import React, {useMemo} from 'react';
import * as THREE from 'three';
import {BlenderLightingV22} from '../lighting/BlenderLightingV22';

const worldTexCacheV22 = new Map<string, THREE.CanvasTexture>();

function getStripedWallpaperTex(): THREE.CanvasTexture {
  const key = 'wallpaper_blue_stripe_v22';
  const hit = worldTexCacheV22.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const stripeW = 64;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#7cc4fa' : '#9ed4fc';
    ctx.fillRect(i * stripeW, 0, stripeW, 512);
  }
  // Crisp white wainscoting lower trim
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 388, 512, 124);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 384, 512, 10);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  worldTexCacheV22.set(key, tex);
  return tex;
}

function getGinghamTableclothTex(): THREE.CanvasTexture {
  const key = 'gingham_red_white_v22';
  const hit = worldTexCacheV22.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 256);
  const sq = 32;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if ((x + y) % 2 === 0) {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(x * sq, y * sq, sq, sq);
      } else if (y % 2 === 0) {
        ctx.fillStyle = '#fca5a5';
        ctx.fillRect(x * sq, y * sq, sq, sq);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  worldTexCacheV22.set(key, tex);
  return tex;
}

function getStarRugTex(): THREE.CanvasTexture {
  const key = 'star_rug_v22';
  const hit = worldTexCacheV22.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 22;
  ctx.strokeRect(24, 24, 464, 464);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 10;
  ctx.strokeRect(52, 52, 408, 408);

  // Giant bold golden yellow star in center (matches @goopie.yt bedroom rug!)
  ctx.save();
  ctx.translate(256, 256);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 155 : 64;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  worldTexCacheV22.set(key, tex);
  return tex;
}

function getWoodPlankTex(base = '#d49a5a', grain = '#b57b3d'): THREE.CanvasTexture {
  const key = `wood_planks_${base}_${grain}`;
  const hit = worldTexCacheV22.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  const plankW = 64;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? base : grain;
    ctx.fillRect(i * plankW, 0, plankW - 3, 512);
    ctx.fillStyle = 'rgba(60,30,10,0.28)';
    ctx.fillRect(i * plankW + plankW - 3, 0, 3, 512);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  worldTexCacheV22.set(key, tex);
  return tex;
}

function getWarningSignTex(line1: string, line2: string): THREE.CanvasTexture {
  const key = `warn_sign_${line1}_${line2}`;
  const hit = worldTexCacheV22.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 448;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 768, 448);

  // Red diagonal hazard border stripes (like @goopie.yt "NEVER LEAVE THE SHOE." sign!)
  ctx.fillStyle = '#dc2626';
  for (let x = -40; x < 820; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 34, 0);
    ctx.lineTo(x + 14, 38);
    ctx.lineTo(x - 20, 38);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, 410);
    ctx.lineTo(x + 34, 410);
    ctx.lineTo(x + 14, 448);
    ctx.lineTo(x - 20, 448);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 758, 438);

  // Red No-Crossing Emblem Circle
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.arc(384, 118, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(344, 78);
  ctx.lineTo(424, 158);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#111827';
  ctx.font = '900 72px "Arial Black", Impact, sans-serif';
  ctx.fillText(line1, 384, 268);
  ctx.fillText(line2, 384, 356);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  worldTexCacheV22.set(key, tex);
  return tex;
}

/**
 * Shared Lush Green Rolling Flower Hills Exterior Vista (seen through windows & framing towns!)
 */
export const RollingFlowerHillsV22: React.FC<{zOffset?: number}> = ({zOffset = -32}) => {
  const flowerPatches = useMemo(
    () => [
      [-6.5, 4.1, -6.5, '#ec4899'],
      [-3.2, 4.6, -7.2, '#facc15'],
      [-0.8, 3.8, -5.8, '#a855f7'],
      [2.6, 4.4, -6.8, '#f43f5e'],
      [5.8, 4.0, -6.2, '#38bdf8'],
      [1.2, 5.2, -9.5, '#fb923c'],
      [-4.8, 5.5, -10.5, '#f472b6'],
      [4.2, 5.6, -10.0, '#fde047'],
    ] as Array<[number, number, number, string]>,
    [],
  );

  return (
    <group position={[0, -2.0, zOffset]}>
      {/* Vibrant Rolling Emerald Hills (crested cleanly below upper window so azure sky shines above!) */}
      <mesh position={[-14, -5.5, -16]} scale={[2.1, 0.9, 1.4]} receiveShadow>
        <sphereGeometry args={[14, 28, 18]} />
        <meshStandardMaterial color="#22c55e" roughness={0.86} />
      </mesh>
      <mesh position={[14, -4.5, -18]} scale={[2.2, 0.95, 1.5]} receiveShadow>
        <sphereGeometry args={[15, 28, 18]} />
        <meshStandardMaterial color="#16a34a" roughness={0.86} />
      </mesh>
      <mesh position={[0, -6.2, -6]} scale={[2.8, 0.72, 1.2]} receiveShadow>
        <sphereGeometry args={[13, 28, 18]} />
        <meshStandardMaterial color="#4ade80" roughness={0.84} />
      </mesh>
      {/* Colorful Wildflower Clusters blooming visibly across the sunlit slopes! */}
      {flowerPatches.map(([fx, fy, fz, col], idx) => (
        <group key={idx} position={[fx, fy, fz]}>
          <mesh>
            <sphereGeometry args={[0.42, 10, 8]} />
            <meshStandardMaterial color={col} roughness={0.5} />
          </mesh>
          <mesh position={[0.65, -0.15, 0.25]}>
            <sphereGeometry args={[0.32, 8, 8]} />
            <meshStandardMaterial color="#fef08a" roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * 1. Engine V22 Hyper-Dressed Blender Storybook Home Interior:
 * Directly matches & rivals @goopie.yt's cozy dining room + open sunlit bedroom window!
 * - Striped blue wallpaper, wood ceiling planks + dark beams, star-patterned floor rug
 * - Red/white gingham dining table PACKED with 3D pancakes, butter, teapot, mugs, cutting board & bread!
 * - Huge OPEN 3D WINDOW with white trim, red curtains, flower pot & glowing sunlight looking out to lush flower hills!
 */
export const BlenderHomeInteriorV22: React.FC<{frame: number}> = ({frame}) => {
  const wallpaper = useMemo(() => getStripedWallpaperTex(), []);
  const gingham = useMemo(() => getGinghamTableclothTex(), []);
  const starRug = useMemo(() => getStarRugTex(), []);
  const floorWood = useMemo(() => getWoodPlankTex('#d99b56', '#c98842'), []);
  const ceilWood = useMemo(() => getWoodPlankTex('#c9945a', '#b88248'), []);
  const t = frame / 60;
  const freshSway = Math.sin(t * 2.2) * 0.08;

  return (
    <group>
      <BlenderLightingV22 mood="cozyInterior" shadowBounds={22} />

      {/* Warm Sunlight Outside the Open Window + Lush Rolling Flower Hills! */}
      <RollingFlowerHillsV22 zOffset={-16} />
      {/* Sunlit window outer glow backing */}
      <mesh position={[0, 12, -48]}>
        <sphereGeometry args={[5.5, 20, 16]} />
        <meshBasicMaterial color="#fffbeb" />
      </mesh>

      {/* Polished Wooden Plank Floor at y = 0 */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial map={floorWood} roughness={0.52} />
      </mesh>

      {/* Vibrant Star-Patterned Floor Rug */}
      <mesh position={[0, 0.02, -0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.4, 5.4]} />
        <meshStandardMaterial map={starRug} roughness={0.88} />
      </mesh>

      {/* Back Wall Split Around Huge OPEN Sunlit Window (x = -3.2..+3.2, y = 2.0..6.8!) */}
      {/* Left back wall pillar */}
      <mesh position={[-6.1, 4.6, -5.2]} receiveShadow>
        <boxGeometry args={[5.8, 9.2, 0.5]} />
        <meshStandardMaterial map={wallpaper} roughness={0.78} />
      </mesh>
      {/* Right back wall pillar */}
      <mesh position={[6.1, 4.6, -5.2]} receiveShadow>
        <boxGeometry args={[5.8, 9.2, 0.5]} />
        <meshStandardMaterial map={wallpaper} roughness={0.78} />
      </mesh>
      {/* Below window wall */}
      <mesh position={[0, 1.0, -5.2]} receiveShadow>
        <boxGeometry args={[6.6, 2.0, 0.5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.72} />
      </mesh>
      {/* Above window wall */}
      <mesh position={[0, 8.0, -5.2]} receiveShadow>
        <boxGeometry args={[6.6, 2.4, 0.5]} />
        <meshStandardMaterial map={wallpaper} roughness={0.78} />
      </mesh>

      {/* Crisp White 3D Window Frame, Sill, Golden Curtain Rod, Red Curtains & Potted Flower! */}
      <group position={[0, 4.4, -5.0]}>
        {/* Sill */}
        <mesh position={[0, -2.35, 0.25]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 0.26, 0.85]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} />
        </mesh>
        {/* Top/Side bright sunlit glowing frame trim */}
        <mesh position={[0, 2.45, 0.12]}>
          <boxGeometry args={[6.8, 0.28, 0.55]} />
          <meshStandardMaterial color="#ffffff" emissive="#fffbeb" emissiveIntensity={0.35} />
        </mesh>
        {[-3.25, 3.25].map((wx, i) => (
          <mesh key={i} position={[wx, 0, 0.12]}>
            <boxGeometry args={[0.28, 4.9, 0.55]} />
            <meshStandardMaterial color="#ffffff" emissive="#fffbeb" emissiveIntensity={0.35} />
          </mesh>
        ))}
        {/* Golden Curtain Rod */}
        <mesh position={[0, 2.75, 0.42]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.08, 0.08, 7.6, 12]} />
          <meshStandardMaterial color="#eab308" metalness={0.75} roughness={0.25} />
        </mesh>
        {/* Vibrant Crimson Drapes flanking window */}
        {[-3.05, 3.05].map((cx, i) => (
          <mesh key={i} position={[cx, 0.1, 0.44]} castShadow>
            <boxGeometry args={[0.92, 5.1, 0.22]} />
            <meshPhysicalMaterial color="#dc2626" roughness={0.75} sheen={0.35} />
          </mesh>
        ))}
        {/* Cute Potted Flower on Window Sill */}
        <group position={[-2.1, -1.9, 0.35]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.26, 0.19, 0.42, 12]} />
            <meshStandardMaterial color="#c2410c" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <dodecahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial color="#16a34a" roughness={0.7} />
          </mesh>
          <mesh position={[0.08, 0.55, 0.08]}>
            <sphereGeometry args={[0.12, 8, 8]} />
            <meshStandardMaterial color="#f43f5e" />
          </mesh>
        </group>
      </group>

      {/* Side Walls + Wooden Ceiling Planks with Exposed Dark Timber Beams */}
      <mesh position={[-8.8, 4.6, 1]} receiveShadow>
        <boxGeometry args={[0.5, 9.2, 16]} />
        <meshStandardMaterial map={wallpaper} roughness={0.78} />
      </mesh>
      <mesh position={[8.8, 4.6, 1]} receiveShadow>
        <boxGeometry args={[0.5, 9.2, 16]} />
        <meshStandardMaterial map={wallpaper} roughness={0.78} />
      </mesh>
      <mesh position={[0, 9.0, 1]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial map={ceilWood} roughness={0.75} />
      </mesh>
      {[-3.2, 1.2, 5.6].map((bz, i) => (
        <mesh key={i} position={[0, 8.75, bz]} castShadow>
          <boxGeometry args={[18, 0.45, 0.48]} />
          <meshStandardMaterial color="#6b4423" roughness={0.78} />
        </mesh>
      ))}

      {/* Hanging Green Pine Air Freshener swaying gently from ceiling (iconic @goopie.yt gag detail!) */}
      <group position={[-1.4, 8.6, 1.8]} rotation={[0, 0, freshSway]}>
        <mesh position={[0, -0.75, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 1.5, 6]} />
          <meshBasicMaterial color="#cbd5e1" />
        </mesh>
        <mesh position={[0, -1.65, 0]}>
          <coneGeometry args={[0.34, 0.68, 4]} />
          <meshStandardMaterial color="#16a34a" roughness={0.6} />
        </mesh>
      </group>

      {/* Cozy Kitchen Cabinetry on Right Wall */}
      <group position={[6.8, 0, -2.5]}>
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 2.3, 5.2]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.55} />
        </mesh>
        <mesh position={[0, 2.36, 0]} receiveShadow>
          <boxGeometry args={[2.35, 0.14, 5.35]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} />
        </mesh>
      </group>

      {/* Foreground Dining Table with Red/White Gingham Tablecloth & PACKED 3D Breakfast Feast! */}
      <group position={[0, 0, 2.4]}>
        {/* Table Legs */}
        {[
          [-1.85, -1.0],
          [1.85, -1.0],
          [-1.85, 1.0],
          [1.85, 1.0],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.9, lz]} castShadow>
            <boxGeometry args={[0.2, 1.8, 0.2]} />
            <meshStandardMaterial color="#78350f" roughness={0.72} />
          </mesh>
        ))}
        {/* Gingham Tablecloth Top + Draped Skirt */}
        <mesh position={[0, 1.86, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 0.14, 2.5]} />
          <meshStandardMaterial map={gingham} roughness={0.82} />
        </mesh>
        <mesh position={[0, 1.58, 1.24]} castShadow>
          <boxGeometry args={[4.4, 0.45, 0.06]} />
          <meshStandardMaterial map={gingham} roughness={0.82} />
        </mesh>

        {/* Golden Stack of 3D Pancakes + Melting Butter Pat! */}
        <group position={[0.0, 1.98, 0.1]}>
          <mesh receiveShadow>
            <cylinderGeometry args={[0.56, 0.48, 0.06, 20]} />
            <meshPhysicalMaterial color="#ffffff" roughness={0.18} clearcoat={0.8} />
          </mesh>
          {[0.08, 0.18, 0.28, 0.38].map((py, idx) => (
            <mesh key={idx} position={[0, py, 0]} castShadow>
              <cylinderGeometry args={[0.38 - idx * 0.015, 0.39 - idx * 0.015, 0.09, 20]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#d97706' : '#f59e0b'} roughness={0.62} />
            </mesh>
          ))}
          <mesh position={[0, 0.46, 0]}>
            <boxGeometry args={[0.18, 0.09, 0.18]} />
            <meshPhysicalMaterial color="#fef08a" roughness={0.22} clearcoat={0.6} />
          </mesh>
        </group>

        {/* Glossy Sky-Blue Teapot */}
        <group position={[-1.45, 2.25, 0.2]}>
          <mesh castShadow>
            <sphereGeometry args={[0.34, 18, 14]} />
            <meshPhysicalMaterial color="#0ea5e9" roughness={0.16} clearcoat={0.9} />
          </mesh>
          <mesh position={[0, 0.35, 0]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshPhysicalMaterial color="#0284c7" roughness={0.18} clearcoat={0.9} />
          </mesh>
        </group>

        {/* Wooden Cutting Board + Fresh Bread Loaf */}
        <group position={[-0.55, 2.02, 0.62]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.88, 0.08, 0.52]} />
            <meshStandardMaterial color="#b45309" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.18, 0]} scale={[1.3, 0.72, 0.8]} castShadow>
            <sphereGeometry args={[0.25, 14, 12]} />
            <meshStandardMaterial color="#d97706" roughness={0.78} />
          </mesh>
        </group>

        {/* Cobalt Blue Coffee Mug */}
        <mesh position={[1.38, 2.12, 0.48]} castShadow>
          <cylinderGeometry args={[0.14, 0.13, 0.34, 14]} />
          <meshPhysicalMaterial color="#1d4ed8" roughness={0.18} clearcoat={0.85} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Reusable Detailed 3D Storybook House with Pitched Overhanging Roof, Balcony Railings & Glowing Windows!
 */
const BlenderStorybookHouseV22: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  wallColor: string;
  roofColor: string;
  trimColor?: string;
  stories?: 1 | 2;
  glowWindows?: boolean;
}> = ({
  position,
  rotationY = 0,
  wallColor,
  roofColor,
  trimColor = '#78350f',
  stories = 2,
  glowWindows = true,
}) => {
  const h = stories === 2 ? 7.6 : 4.4;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Stone Base Foundation */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.8, 5.4]} />
        <meshStandardMaterial color="#64748b" roughness={0.88} />
      </mesh>
      {/* Main Timber-Framed House Body */}
      <mesh position={[0, 0.8 + h * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.0, h, 5.0]} />
        <meshStandardMaterial color={wallColor} roughness={0.72} />
      </mesh>
      {/* Corner Timber Support Beams */}
      {[
        [-2.95, 2.45],
        [2.95, 2.45],
        [-2.95, -2.45],
        [2.95, -2.45],
      ].map(([bx, bz], i) => (
        <mesh key={i} position={[bx, 0.8 + h * 0.5, bz]} castShadow>
          <boxGeometry args={[0.26, h, 0.26]} />
          <meshStandardMaterial color={trimColor} roughness={0.78} />
        </mesh>
      ))}
      {/* Overhanging Pitched Gabled Roof */}
      <mesh position={[0, 0.8 + h + 1.35, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[4.9, 2.9, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.62} />
      </mesh>
      {/* Recessed Framed Front Door */}
      <mesh position={[-1.4, 2.05, 2.54]}>
        <boxGeometry args={[1.38, 2.45, 0.14]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>
      <mesh position={[-1.4, 2.05, 2.58]}>
        <boxGeometry args={[1.15, 2.25, 0.12]} />
        <meshStandardMaterial color="#2563eb" roughness={0.48} />
      </mesh>
      {/* Glowing Warm Multi-Pane Windows (bloom cleanly via UnrealBloomPass!) */}
      {[
        [1.35, 2.4],
        ...(stories === 2 ? ([[-1.35, 6.0], [1.35, 6.0]] as Array<[number, number]>) : []),
      ].map(([wx, wy], i) => (
        <group key={i} position={[wx, wy, 2.54]}>
          <mesh>
            <boxGeometry args={[1.55, 1.55, 0.14]} />
            <meshStandardMaterial color="#ffffff" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[1.3, 1.3]} />
            <meshStandardMaterial
              color={glowWindows ? '#fef9c3' : '#93c5fd'}
              emissive={glowWindows ? '#fde047' : '#38bdf8'}
              emissiveIntensity={glowWindows ? 1.45 : 0.2}
            />
          </mesh>
          {/* Crisp white window mullions */}
          <mesh position={[0, 0, 0.08]}>
            <boxGeometry args={[0.09, 1.34, 0.05]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <boxGeometry args={[1.34, 0.09, 0.05]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}
      {/* Second-Floor Wooden Balcony with Vertical Balusters */}
      {stories === 2 && (
        <group position={[0, 4.55, 3.05]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[5.6, 0.22, 1.25]} />
            <meshStandardMaterial color={trimColor} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.95, 0.56]}>
            <boxGeometry args={[5.6, 0.14, 0.14]} />
            <meshStandardMaterial color={trimColor} roughness={0.78} />
          </mesh>
          {[-2.6, -1.7, -0.85, 0, 0.85, 1.7, 2.6].map((rx, i) => (
            <mesh key={i} position={[rx, 0.48, 0.56]}>
              <boxGeometry args={[0.1, 0.92, 0.1]} />
              <meshStandardMaterial color={trimColor} roughness={0.78} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

/**
 * Curved-Frond 3D Tropical Palm Tree (matches @goopie.yt exterior mansion!)
 */
const BlenderPalmTreeV22: React.FC<{position: [number, number, number]; scale?: number}> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh
        key={i}
        position={[i * 0.16, 0.6 + i * 1.15, 0]}
        rotation={[0, 0, -0.1 - i * 0.04]}
        castShadow
      >
        <cylinderGeometry args={[0.24 - i * 0.025, 0.3 - i * 0.025, 1.25, 10]} />
        <meshStandardMaterial color="#92400e" roughness={0.85} />
      </mesh>
    ))}
    <group position={[0.7, 6.1, 0]}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ang = (i / 6) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, ang, 0]}>
            <mesh position={[1.4, 0.15, 0]} rotation={[0, 0, -0.45]} castShadow>
              <boxGeometry args={[2.9, 0.12, 0.82]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#16a34a' : '#22c55e'} roughness={0.68} />
            </mesh>
          </group>
        );
      })}
    </group>
  </group>
);

/**
 * 2. Engine V22 Vibrant Blender Mansion & Storybook Town Plaza:
 * - Grand Golden-Roofed Mansion + Gold-Trimmed Red Carpet catching crisp angled sunlight shadows!
 * - Curved 3D Tropical Palm Trees, Blue/Yellow Striped Umbrellas, Multi-Story Timber Houses with Balconies!
 * - Iconic Overhead Wooden Bridge + Red Warning Beacons + Giant Warning Sign Gate (`NEVER LEAVE THIS TOWN.`)!
 * - Rolling Green Flower Hills & Vivid Sky framing the horizon!
 */
export const BlenderTownPlazaV22: React.FC<{frame: number}> = ({frame}) => {
  const plankFloor = useMemo(() => getWoodPlankTex('#9a683a', '#85552b'), []);
  const warningTex = useMemo(() => getWarningSignTex('NEVER LEAVE', 'THIS TOWN.'), []);
  const t = frame / 60;
  const beaconPulse = 2.0 + Math.sin(t * 7.5) * 1.2;

  return (
    <group>
      <BlenderLightingV22 mood="brightExterior" shadowBounds={38} />
      <RollingFlowerHillsV22 zOffset={-42} />

      {/* Lush Green Lawn Base + Crisp White Tile Courtyard + Timber Promenade */}
      <mesh position={[0, -0.02, -8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#22c55e" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.0, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 36]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
      </mesh>
      {/* Gold-Trimmed Red Carpet Leading Straight to the Grand Mansion (matches @goopie.yt step_8_shot_1!) */}
      <mesh position={[0, 0.02, 2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.4, 22]} />
        <meshStandardMaterial color="#eab308" roughness={0.38} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.03, 2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.9, 22]} />
        <meshStandardMaterial color="#dc2626" roughness={0.78} />
      </mesh>

      {/* Grand Golden-Roofed Mansion Closing the Back Vista */}
      <group position={[0, 0, -14.5]}>
        <mesh position={[0, 4.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[14.5, 9.2, 8.5]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.58} />
        </mesh>
        {/* Golden Tiered Mansion Roof + Chimney */}
        <mesh position={[0, 10.6, 0]} castShadow>
          <boxGeometry args={[15.4, 2.8, 9.2]} />
          <meshStandardMaterial color="#eab308" roughness={0.42} metalness={0.22} />
        </mesh>
        <mesh position={[4.2, 13.0, 0]} castShadow>
          <boxGeometry args={[1.6, 3.0, 1.6]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
        </mesh>
        {/* Rich Dark Trim + Grand Entrance */}
        <mesh position={[0, 3.0, 4.35]}>
          <boxGeometry args={[4.8, 5.8, 0.2]} />
          <meshStandardMaterial color="#78350f" roughness={0.72} />
        </mesh>
        <mesh position={[0, 3.0, 4.46]}>
          <boxGeometry args={[4.2, 5.2, 0.14]} />
          <meshStandardMaterial color="#fef9c3" emissive="#fde047" emissiveIntensity={0.85} />
        </mesh>
      </group>

      {/* Tropical Palm Trees & Striped Patio Umbrellas Flanking the Mansion Plaza */}
      <BlenderPalmTreeV22 position={[-7.2, 0, -9.5]} scale={1.15} />
      <BlenderPalmTreeV22 position={[7.2, 0, -9.5]} scale={1.2} />
      {[
        [-5.8, -5.5, '#facc15'],
        [5.8, -5.5, '#2563eb'],
      ].map(([ux, uz, col], i) => (
        <group key={i} position={[ux as number, 0, uz as number]}>
          <mesh position={[0, 2.1, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 4.2, 10]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.6} />
          </mesh>
          <mesh position={[0, 4.2, 0]} castShadow>
            <coneGeometry args={[2.1, 0.85, 8]} />
            <meshStandardMaterial color={col as string} roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Flanking Multi-Story Storybook Timber Houses with Balconies & Glowing Windows! */}
      <BlenderStorybookHouseV22
        position={[-10.8, 0, 1.5]}
        rotationY={Math.PI / 2}
        wallColor="#f5e6cc"
        roofColor="#1d4ed8"
        stories={2}
      />
      <BlenderStorybookHouseV22
        position={[10.8, 0, 1.5]}
        rotationY={-Math.PI / 2}
        wallColor="#fef3c7"
        roofColor="#dc2626"
        stories={2}
      />
      <BlenderStorybookHouseV22
        position={[-10.8, 0, 10.5]}
        rotationY={Math.PI / 2}
        wallColor="#e0f2fe"
        roofColor="#0f766e"
        stories={2}
      />
      <BlenderStorybookHouseV22
        position={[10.8, 0, 10.5]}
        rotationY={-Math.PI / 2}
        wallColor="#fce7f3"
        roofColor="#7c3aed"
        stories={2}
      />

      {/* High Observation Timber Balcony Deck + Glowing Red Beacons + Wooden Staircase (for High-Angle Crane Shot!) */}
      <group position={[0, 0, 15.5]}>
        {/* Elevated Platform Deck at y = 6.2 */}
        <mesh position={[0, 6.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.5, 0.4, 4.2]} />
          <meshStandardMaterial map={plankFloor} roughness={0.78} />
        </mesh>
        {/* Glowing Red Warning Beacons (bloom gorgeously!) */}
        {[-3.8, 3.8].map((bx, i) => (
          <mesh key={i} position={[bx, 7.15, -1.8]}>
            <cylinderGeometry args={[0.22, 0.25, 0.42, 12]} />
            <meshStandardMaterial
              color="#ef4444"
              emissive="#ef4444"
              emissiveIntensity={beaconPulse}
            />
          </mesh>
        ))}
        {/* Giant Bold Warning Sign Mounted Above Wooden Gate (double-sided so it reads crisply from plaza side!) */}
        <mesh position={[0, 9.6, 1.8]} castShadow>
          <boxGeometry args={[8.4, 4.8, 0.35]} />
          <meshStandardMaterial color="#78350f" roughness={0.78} />
        </mesh>
        <mesh position={[0, 9.6, 1.58]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[8.0, 4.5]} />
          <meshBasicMaterial map={warningTex} />
        </mesh>
        <mesh position={[0, 9.6, 2.02]}>
          <planeGeometry args={[8.0, 4.5]} />
          <meshBasicMaterial map={warningTex} />
        </mesh>
        {/* Wooden Barred Gate Underneath Sign */}
        {[-3.4, -2.4, -1.4, -0.4, 0.6, 1.6, 2.6, 3.4].map((gx, i) => (
          <mesh key={i} position={[gx, 3.1, 1.8]} castShadow>
            <boxGeometry args={[0.26, 6.2, 0.26]} />
            <meshStandardMaterial color="#78350f" roughness={0.82} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
