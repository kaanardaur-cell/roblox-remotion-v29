import React, {useMemo} from 'react';
import * as THREE from 'three';

const neonSignCache = new Map<string, THREE.CanvasTexture>();

function getNeonSignTexture(
  label: string,
  bg: string,
  fg: string,
  border: string,
  width = 512,
  height = 160,
): THREE.CanvasTexture {
  const key = `${label}|${bg}|${fg}|${border}|${width}|${height}`;
  const cached = neonSignCache.get(key);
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
  neonSignCache.set(key, tex);
  return tex;
}

const viceScreenCache = new Map<string, THREE.CanvasTexture>();

export function getViceCityScreenTexture(withStars = false): THREE.CanvasTexture {
  const key = withStars ? 'vice_stars' : 'vice_launch';
  const cached = viceScreenCache.get(key);
  if (cached) return cached;

  const W = 768;
  const H = 432;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Iconic Vice-City Neon Sunset Sky
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#1e1b4b');
  grad.addColorStop(0.45, '#be185d');
  grad.addColorStop(0.75, '#fb7185');
  grad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Retro Sun with horizontal slice lines
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(W / 2, H * 0.56, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#be185d';
  for (let sy = H * 0.56; sy < H * 0.85; sy += 18) {
    ctx.fillRect(W / 2 - 125, sy, 250, 5);
  }

  // Stylized Ocean / Neon Grid Horizon
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, H * 0.72, W, H * 0.28);
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 3;
  for (let gy = H * 0.75; gy < H; gy += 22) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }
  for (let gx = -200; gx <= W + 200; gx += 72) {
    ctx.beginPath();
    ctx.moveTo(W / 2, H * 0.72);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }

  // Silhouette Palm Trees flanking left & right
  ctx.fillStyle = '#090d16';
  for (const [px, dir] of [
    [96, 1],
    [W - 96, -1],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(px - 14, H);
    ctx.quadraticCurveTo(px + dir * 24, H * 0.55, px + dir * 8, H * 0.24);
    ctx.lineTo(px + dir * 22, H * 0.24);
    ctx.quadraticCurveTo(px + dir * 42, H * 0.55, px + 14, H);
    ctx.closePath();
    ctx.fill();
    for (let a = -2.2; a <= 0.8; a += 0.6) {
      ctx.beginPath();
      ctx.ellipse(px + dir * 15 + Math.cos(a) * 55, H * 0.24 + Math.sin(a) * 28, 56, 14, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Bold Neon "VI" Emblem in center
  ctx.font = '900 170px "Arial Black", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 14;
  ctx.strokeText('VI', W / 2, H * 0.48);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('VI', W / 2, H * 0.48);

  if (withStars) {
    // 5-Star Police Wanted HUD at top-right!
    ctx.font = '900 48px "Arial Black", sans-serif';
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 8;
    ctx.textAlign = 'right';
    ctx.strokeText('★ ★ ★ ★ ★', W - 28, 54);
    ctx.fillText('★ ★ ★ ★ ★', W - 28, 54);
  } else {
    ctx.font = '900 34px "Arial Black", sans-serif';
    ctx.fillStyle = '#fde047';
    ctx.fillText('OUT NOW!', W / 2, H * 0.86);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  viceScreenCache.set(key, tex);
  return tex;
}

const BOX_COLORS = ['#ec4899', '#06b6d4', '#a855f7', '#f43f5e', '#38bdf8', '#f59e0b'];

const GameShelfUnit: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  width?: number;
}> = ({position, rotationY = 0, width = 5.0}) => {
  const levels = [1.0, 2.15, 3.3, 4.45];
  const count = Math.max(5, Math.floor(width / 0.62));
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 2.75, -0.42]} castShadow receiveShadow>
        <boxGeometry args={[width, 5.5, 0.14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} />
      </mesh>
      {[-width / 2 + 0.08, width / 2 - 0.08].map((sx, i) => (
        <mesh key={i} position={[sx, 2.75, 0]} castShadow>
          <boxGeometry args={[0.16, 5.5, 0.96]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 5.45, 0.05]}>
        <boxGeometry args={[width + 0.1, 0.34, 1.04]} />
        <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={0.65} />
      </mesh>
      {levels.map((sy, li) => (
        <group key={li} position={[0, sy, 0]}>
          <mesh position={[0, 0, 0.02]} receiveShadow>
            <boxGeometry args={[width - 0.14, 0.1, 0.9]} />
            <meshStandardMaterial color="#334155" roughness={0.45} />
          </mesh>
          {Array.from({length: count}).map((_, bi) => {
            const bx = -width / 2 + 0.38 + bi * ((width - 0.76) / Math.max(1, count - 1));
            const col = BOX_COLORS[(li * 3 + bi) % BOX_COLORS.length];
            return (
              <mesh key={bi} position={[bx, 0.36, 0.12]} castShadow>
                <boxGeometry args={[0.38, 0.62, 0.1]} />
                <meshStandardMaterial color={col} roughness={0.35} emissive={col} emissiveIntensity={0.22} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
};

/**
 * Engine V15 Reusable 3D Neon Game Store Interior:
 * Sleek dark gamer floor with neon LED trim, stocked VI game shelves, giant glowing Vice-City display,
 * waist-height checkout counter with POS register, and wide sliding glass EXIT doors!
 */
export const TownGamingStoreV15: React.FC = () => {
  const gameZoneTex = useMemo(() => getNeonSignTexture('GAME ZONE VI', '#0f172a', '#22d3ee', '#ec4899'), []);
  const checkoutTex = useMemo(() => getNeonSignTexture('CHECKOUT', '#0f172a', '#fde047', '#ec4899', 384, 144), []);
  const exitTex = useMemo(() => getNeonSignTexture('EXIT →', '#15803d', '#ffffff', '#86efac', 384, 144), []);
  const viceScreenTex = useMemo(() => getViceCityScreenTexture(false), []);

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
    <group name="TownGamingStoreV15">
      {/* Glossy dark gamer tile floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} receiveShadow>
        <planeGeometry args={[28, 26]} />
        <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.12} />
      </mesh>
      {tiles.map(([tx, tz], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[tx, 0.008, tz]} receiveShadow>
          <planeGeometry args={[1.95, 1.95]} />
          <meshStandardMaterial color="#273449" roughness={0.34} />
        </mesh>
      ))}
      {/* Entrance mat at glass EXIT doors */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7.6, 0.015, -1.5]} receiveShadow>
        <planeGeometry args={[2.6, 5.2]} />
        <meshStandardMaterial color="#090d16" roughness={0.9} />
      </mesh>

      {/* Back Wall + Neon Pink/Cyan LED trim */}
      <mesh position={[0, 4.8, -11.5]} receiveShadow>
        <boxGeometry args={[26, 9.6, 0.5]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} />
      </mesh>
      <mesh position={[0, 7.6, -11.2]}>
        <boxGeometry args={[25.8, 0.22, 0.14]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[0, 7.2, -11.2]}>
        <boxGeometry args={[25.8, 0.16, 0.14]} />
        <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[0.4, 7.9, -11.1]}>
        <planeGeometry args={[7.2, 1.9]} />
        <meshBasicMaterial map={gameZoneTex} />
      </mesh>

      {/* Giant Glowing Vice-City VI Promo Screen on Back Center Wall */}
      <mesh position={[0.8, 3.6, -11.1]} castShadow>
        <boxGeometry args={[6.4, 3.8, 0.22]} />
        <meshStandardMaterial color="#020617" roughness={0.3} />
      </mesh>
      <mesh position={[0.8, 3.6, -10.96]}>
        <planeGeometry args={[6.0, 3.4]} />
        <meshBasicMaterial map={viceScreenTex} />
      </mesh>

      {/* Right Wall */}
      <mesh position={[10.2, 4.8, -1]} receiveShadow>
        <boxGeometry args={[0.5, 9.6, 22]} />
        <meshStandardMaterial color="#111827" roughness={0.75} />
      </mesh>

      {/* Left Wall with Wide Open Sliding Glass EXIT Doors (x = -9.6, doorway z = -4.2..+1.2) */}
      <mesh position={[-9.6, 4.8, -8.0]} receiveShadow>
        <boxGeometry args={[0.5, 9.6, 7.2]} />
        <meshStandardMaterial color="#111827" roughness={0.75} />
      </mesh>
      <mesh position={[-9.6, 4.8, 5.4]} receiveShadow>
        <boxGeometry args={[0.5, 9.6, 8.2]} />
        <meshStandardMaterial color="#111827" roughness={0.75} />
      </mesh>
      <mesh position={[-9.6, 7.4, -1.5]} receiveShadow>
        <boxGeometry args={[0.5, 4.4, 6.2]} />
        <meshStandardMaterial color="#111827" roughness={0.75} />
      </mesh>
      <mesh position={[-9.55, 5.25, -1.5]}>
        <boxGeometry args={[0.62, 0.24, 6.0]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.8} />
      </mesh>
      {[-4.2, 1.2].map((dz, idx) => (
        <group key={idx} position={[-9.35, 2.6, dz]}>
          <mesh>
            <boxGeometry args={[0.08, 5.1, 1.65]} />
            <meshPhysicalMaterial color="#bae6fd" roughness={0.08} transparent opacity={0.42} clearcoat={1} />
          </mesh>
          <mesh position={[0.05, 0.2, 0]}>
            <boxGeometry args={[0.02, 0.22, 1.6]} />
            <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={0.9} />
          </mesh>
        </group>
      ))}
      <mesh position={[-9.28, 6.2, -1.5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[3.4, 1.2]} />
        <meshBasicMaterial map={exitTex} />
      </mesh>

      {/* Ceiling & Neon Strip Lights */}
      <mesh position={[0, 9.5, -1]}>
        <boxGeometry args={[24, 0.3, 22]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      {[-4.5, 0.5, 5.5].map((lx, i) => (
        <mesh key={i} position={[lx, 9.25, -3.5]}>
          <boxGeometry args={[0.55, 0.14, 13.0]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={i % 2 === 0 ? '#22d3ee' : '#f472b6'}
            emissiveIntensity={1.5}
          />
        </mesh>
      ))}

      {/* Stocked VI Game Shelves */}
      <GameShelfUnit position={[-5.6, 0, -10.4]} width={5.0} />
      <GameShelfUnit position={[6.8, 0, -10.4]} width={4.8} />
      <GameShelfUnit position={[-5.6, 0, -6.4]} rotationY={Math.PI / 2} width={3.8} />

      {/* Waist-Height Neon Game Store Checkout Counter (1.48 high so clerk vaults cleanly over!) */}
      <group position={[2.8, 0, -4.2]}>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.85, 1.48, 5.2]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        <mesh position={[-0.94, 0.9, 0]}>
          <boxGeometry args={[0.06, 0.14, 5.1]} />
          <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={1.4} />
        </mesh>
        <mesh position={[0, 1.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.1, 5.36]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.32} />
        </mesh>
        {/* Display stack of VI boxes & POS register */}
        <group position={[0.42, 1.57, -1.8]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.78, 0.44, 0.68]} />
            <meshStandardMaterial color="#334155" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.72, -0.08]} rotation={[-0.25, -0.4, 0]}>
            <boxGeometry args={[0.76, 0.56, 0.08]} />
            <meshStandardMaterial color="#020617" roughness={0.3} />
          </mesh>
          <mesh position={[-0.03, 0.72, -0.02]} rotation={[-0.25, -0.4, 0]}>
            <planeGeometry args={[0.66, 0.44]} />
            <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.0} />
          </mesh>
        </group>
        {[0, 0.14, 0.28].map((sy, i) => (
          <mesh key={i} position={[-0.1, 1.64 + sy, 1.0]} rotation={[0, i * 0.12, 0]} castShadow>
            <boxGeometry args={[0.62, 0.12, 0.48]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#ec4899' : '#22d3ee'} roughness={0.35} />
          </mesh>
        ))}
        {/* Overhead CHECKOUT sign */}
        <mesh position={[0.7, 3.4, -2.1]}>
          <cylinderGeometry args={[0.06, 0.06, 3.8, 10]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0.7, 5.25, -2.1]}>
          <boxGeometry args={[1.95, 0.82, 0.16]} />
          <meshStandardMaterial color="#020617" roughness={0.4} />
        </mesh>
        <mesh position={[0.7, 5.25, -2.01]}>
          <planeGeometry args={[1.85, 0.72]} />
          <meshBasicMaterial map={checkoutTex} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Scene 3: Grandma's 5-Star RGB Gaming Living Room (with beat-pulsing LEDs & window for shocked Mascot!)
 */
export const GrandmaGamingRoomV15: React.FC<{phonkBeat: number}> = ({phonkBeat}) => {
  const starScreenTex = useMemo(() => getViceCityScreenTexture(true), []);
  const pulse = 1.0 + phonkBeat * 1.4;

  return (
    <group name="GrandmaGamingRoomV15">
      {/* Cozy rug + hardwood floor (raised slightly above y=0 so outdoor road markings never bleed through!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} receiveShadow>
        <planeGeometry args={[9.0, 7.5]} />
        <meshStandardMaterial color="#312e81" roughness={0.9} />
      </mesh>

      {/* Back wall with big window on left (x = -4.0) so shocked Mascot peeks right in! */}
      <mesh position={[3.6, 4.2, -5.2]} receiveShadow>
        <boxGeometry args={[9.6, 8.4, 0.4]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.75} />
      </mesh>
      <mesh position={[-7.6, 4.2, -5.2]} receiveShadow>
        <boxGeometry args={[3.2, 8.4, 0.4]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.75} />
      </mesh>
      <mesh position={[-3.6, 1.1, -5.2]} receiveShadow>
        <boxGeometry args={[5.0, 2.2, 0.4]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.75} />
      </mesh>
      <mesh position={[-3.6, 7.2, -5.2]} receiveShadow>
        <boxGeometry args={[5.0, 2.4, 0.4]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.75} />
      </mesh>

      {/* Beat-pulsing RGB LED strips along back wall! */}
      <mesh position={[3.5, 6.8, -4.96]}>
        <boxGeometry args={[9.0, 0.18, 0.1]} />
        <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={pulse} />
      </mesh>
      <mesh position={[3.5, 1.4, -4.96]}>
        <boxGeometry args={[9.0, 0.18, 0.1]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={pulse} />
      </mesh>

      {/* Giant 5-Star Police Chase Curved Gaming TV on right-back wall */}
      <group position={[2.2, 3.9, -4.8]}>
        <mesh castShadow>
          <boxGeometry args={[6.4, 3.7, 0.24]} />
          <meshStandardMaterial color="#020617" roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.14]}>
          <planeGeometry args={[6.0, 3.35]} />
          <meshBasicMaterial map={starScreenTex} />
        </mesh>
      </group>

      {/* Sleek Gaming Desk + RGB Glowing PC Tower */}
      <mesh position={[2.2, 1.25, -4.1]} castShadow receiveShadow>
        <boxGeometry args={[6.8, 0.2, 1.6]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      <group position={[4.8, 2.1, -4.0]}>
        <mesh castShadow>
          <boxGeometry args={[0.9, 1.5, 1.2]} />
          <meshStandardMaterial color="#020617" roughness={0.3} />
        </mesh>
        {[-0.35, 0.05, 0.45].map((fy, i) => (
          <mesh key={i} position={[-0.46, fy, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.16, 0.04, 8, 16]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#ec4899' : '#22d3ee'}
              emissive={i % 2 === 0 ? '#ec4899' : '#22d3ee'}
              emissiveIntensity={pulse}
            />
          </mesh>
        ))}
      </group>

      {/* Plush Black & Pink RGB Racing Gaming Chair facing the 5-star TV! */}
      <group position={[1.4, 0.05, -0.3]} rotation={[0, Math.PI - 0.2, 0]}>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.12, 0.55, 0.85, 12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.95, 0]} castShadow>
          <boxGeometry args={[1.65, 0.28, 1.55]} />
          <meshStandardMaterial color="#0f172a" roughness={0.55} />
        </mesh>
        <mesh position={[0, 2.35, -0.68]} rotation={[-0.1, 0, 0]} castShadow>
          <boxGeometry args={[1.55, 2.7, 0.28]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
        {[-0.78, 0.78].map((cx, i) => (
          <mesh key={i} position={[cx, 2.35, -0.65]} rotation={[-0.1, 0, 0]}>
            <boxGeometry args={[0.14, 2.6, 0.34]} />
            <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * Scene 5: Mascot's Bedroom with Wooden Desk & Ceiling that gets BLASTED OPEN by his 2012 Potato Laptop!
 */
export const MascotLaptopRoomV15: React.FC<{blasted: boolean}> = ({blasted}) => (
  <group name="MascotLaptopRoomV15">
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[18, 18]} />
      <meshStandardMaterial color="#b45309" roughness={0.72} />
    </mesh>
    {/* Back wall */}
    <mesh position={[0, 4.2, -5.0]} receiveShadow>
      <boxGeometry args={[18, 8.4, 0.4]} />
      <meshStandardMaterial color="#fef3c7" roughness={0.8} />
    </mesh>
    {/* Ceiling (y = 7.4) with dark charred hole once laptop blasts right through! */}
    <mesh position={[0, 7.4, -1.0]}>
      <boxGeometry args={[18, 0.3, 14]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.85} />
    </mesh>
    {blasted && (
      <group position={[0, 7.22, -1.3]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.45, 16]} />
          <meshBasicMaterial color="#090d16" />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
          <ringGeometry args={[1.42, 1.85, 16]} />
          <meshStandardMaterial color="#475569" roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      </group>
    )}
    {/* Wooden Desk */}
    <group position={[0, 0, -1.3]}>
      <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.18, 2.0]} />
        <meshStandardMaterial color="#92400e" roughness={0.62} />
      </mesh>
      {[
        [-1.95, 0.77, -0.8],
        [1.95, 0.77, -0.8],
        [-1.95, 0.77, 0.8],
        [1.95, 0.77, 0.8],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]} castShadow>
          <boxGeometry args={[0.2, 1.54, 0.2]} />
          <meshStandardMaterial color="#78350f" roughness={0.65} />
        </mesh>
      ))}
    </group>
  </group>
);

/**
 * Scene 6: Finale VIP Neon Vice-City Gaming Setup with Solid Gold Console Tower!
 */
export const VipNeonGamingRoomV15: React.FC = () => {
  const viceGameplayTex = useMemo(() => getViceCityScreenTexture(true), []);
  return (
    <group name="VipNeonGamingRoomV15">
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} receiveShadow>
        <planeGeometry args={[26, 26]} />
        <meshStandardMaterial color="#0f172a" roughness={0.26} metalness={0.2} />
      </mesh>
      {/* Back wall */}
      <mesh position={[0, 5.2, -7.8]} receiveShadow>
        <boxGeometry args={[26, 10.4, 0.4]} />
        <meshStandardMaterial color="#111827" roughness={0.7} />
      </mesh>
      {/* Glowing Neon Vertical Light Pillars */}
      {[-6.4, -4.8, 4.8, 6.4].map((nx, i) => (
        <mesh key={i} position={[nx, 4.8, -7.5]}>
          <boxGeometry args={[0.22, 8.8, 0.18]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#ec4899' : '#22d3ee'}
            emissive={i % 2 === 0 ? '#ec4899' : '#22d3ee'}
            emissiveIntensity={1.6}
          />
        </mesh>
      ))}
      {/* Giant 85-inch Curved Neon VI Gameplay Screen (5-Star Live Chase!) */}
      <group position={[0, 4.6, -7.35]}>
        <mesh castShadow>
          <boxGeometry args={[8.6, 4.9, 0.28]} />
          <meshStandardMaterial color="#020617" roughness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.16]}>
          <planeGeometry args={[8.2, 4.55]} />
          <meshBasicMaterial map={viceGameplayTex} />
        </mesh>
      </group>
      {/* Sleek TV Media Console Shelf underneath giant screen */}
      <mesh position={[0, 0.9, -6.5]} castShadow receiveShadow>
        <boxGeometry args={[8.8, 1.8, 1.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.38} />
      </mesh>
      <mesh position={[0, 1.84, -6.5]}>
        <boxGeometry args={[8.9, 0.08, 1.46]} />
        <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={1.2} />
      </mesh>
      {/* Gleaming Solid Gold Next-Gen Console Tower sitting proudly on the right side of the TV stand! */}
      <group position={[3.3, 1.88, -6.3]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.95, 0]} castShadow>
          <boxGeometry args={[0.56, 1.9, 1.0]} />
          <meshStandardMaterial color="#090d16" roughness={0.25} />
        </mesh>
        {[-0.32, 0.32].map((wx, i) => (
          <mesh key={i} position={[wx, 1.0, 0]} rotation={[0, 0, i === 0 ? 0.08 : -0.08]} castShadow>
            <boxGeometry args={[0.1, 2.04, 1.1]} />
            <meshStandardMaterial color="#facc15" metalness={0.92} roughness={0.14} />
          </mesh>
        ))}
        <mesh position={[0, 1.0, 0.52]}>
          <boxGeometry args={[0.08, 1.8, 0.06]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.8} />
        </mesh>
      </group>
      {/* Cute Red & Gold Gift Box with Ribbon next to the TV (showing the town gifted him the console!) */}
      <group position={[-3.3, 2.45, -6.3]} rotation={[0, 0.25, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.15, 1.15, 1.15]} />
          <meshStandardMaterial color="#e11d48" roughness={0.42} />
        </mesh>
        <mesh>
          <boxGeometry args={[1.2, 1.18, 0.22]} />
          <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.22, 1.18, 1.2]} />
          <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
};
