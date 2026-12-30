import React, {useMemo} from 'react';
import * as THREE from 'three';
import {BlenderLightingV22} from '../lighting/BlenderLightingV22';

const brTexCache = new Map<string, THREE.CanvasTexture>();

function getBackroomsWallpaperTex(): THREE.CanvasTexture {
  const key = 'br_mono_yellow_wallpaper_v22';
  const hit = brTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Classic iconic Backrooms mono-yellow base
  ctx.fillStyle = '#d4c37b';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle vertical stripes + retro diamond arrow motifs
  for (let x = 0; x < 512; x += 64) {
    ctx.fillStyle = x % 128 === 0 ? 'rgba(161, 138, 62, 0.25)' : 'rgba(235, 220, 145, 0.16)';
    ctx.fillRect(x, 0, 32, 512);
    ctx.strokeStyle = 'rgba(133, 110, 42, 0.28)';
    ctx.lineWidth = 3;
    for (let y = 32; y < 448; y += 96) {
      ctx.beginPath();
      ctx.moveTo(x + 32, y - 18);
      ctx.lineTo(x + 48, y);
      ctx.lineTo(x + 32, y + 18);
      ctx.lineTo(x + 16, y);
      ctx.closePath();
      ctx.stroke();
    }
  }

  // Damp bottom moisture stain + dark brown baseboard trim
  const damp = ctx.createLinearGradient(0, 360, 0, 470);
  damp.addColorStop(0, 'rgba(92, 74, 28, 0)');
  damp.addColorStop(1, 'rgba(72, 56, 20, 0.42)');
  ctx.fillStyle = damp;
  ctx.fillRect(0, 360, 512, 110);

  ctx.fillStyle = '#5c4624';
  ctx.fillRect(0, 474, 512, 38);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  brTexCache.set(key, tex);
  return tex;
}

function getBackroomsCarpetTex(): THREE.CanvasTexture {
  const key = 'br_damp_carpet_v22';
  const hit = brTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#b9a662';
  ctx.fillRect(0, 0, 512, 512);

  // Fine damp office carpet grain + subtle moisture blotches
  for (let i = 0; i < 4500; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233 + 1.5) * 43758.5453) % 1;
    const px = Math.abs(x) * 512;
    const py = Math.abs(y) * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(105, 90, 40, 0.22)' : 'rgba(222, 208, 140, 0.16)';
    ctx.fillRect(px, py, 4, 4);
  }
  for (let k = 0; k < 8; k++) {
    const gx = ((k * 173) % 440) + 36;
    const gy = ((k * 239) % 440) + 36;
    const g = ctx.createRadialGradient(gx, gy, 8, gx, gy, 72);
    g.addColorStop(0, 'rgba(84, 70, 28, 0.24)');
    g.addColorStop(1, 'rgba(84, 70, 28, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(gx - 72, gy - 72, 144, 144);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 12);
  brTexCache.set(key, tex);
  return tex;
}

function getSignTexture(
  bg: string,
  border: string,
  fg: string,
  line1: string,
  line2?: string,
): THREE.CanvasTexture {
  const key = `br_sign_${bg}_${line1}_${line2 ?? ''}`;
  const hit = brTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 288;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 288);
  ctx.strokeStyle = border;
  ctx.lineWidth = 18;
  ctx.strokeRect(12, 12, 744, 264);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fg;
  if (line2) {
    ctx.font = '900 72px "Arial Black", Impact, sans-serif';
    ctx.fillText(line1, 384, 102);
    ctx.fillText(line2, 384, 192);
  } else {
    ctx.font = '900 116px "Arial Black", Impact, sans-serif';
    ctx.fillText(line1, 384, 148);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  brTexCache.set(key, tex);
  return tex;
}

/**
 * Eerily Identical Backrooms Liminal Suburban House (Level 94 meets Level 0!)
 */
const LiminalHouseV22: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Identical Pale Mustard House Body */}
    <mesh position={[0, 3.3, 0]} castShadow receiveShadow>
      <boxGeometry args={[6.4, 6.6, 5.2]} />
      <meshStandardMaterial color="#e6d68e" roughness={0.78} />
    </mesh>
    {/* Identical Dark Brown Overhanging Pitched Roof */}
    <mesh position={[0, 7.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[5.1, 2.8, 4]} />
      <meshStandardMaterial color="#5c4023" roughness={0.75} />
    </mesh>
    {/* Identical White Front Door */}
    <mesh position={[-1.4, 1.55, 2.64]}>
      <boxGeometry args={[1.3, 2.5, 0.14]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.48} />
    </mesh>
    <mesh position={[-0.95, 1.48, 2.74]}>
      <sphereGeometry args={[0.08, 10, 8]} />
      <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.25} />
    </mesh>
    {/* Identical Glowing Yellow Windows (bloom eerily via UnrealBloomPass!) */}
    {[
      [1.4, 2.0],
      [-1.4, 4.8],
      [1.4, 4.8],
    ].map(([wx, wy], i) => (
      <group key={i} position={[wx, wy, 2.64]}>
        <mesh>
          <boxGeometry args={[1.45, 1.45, 0.12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[1.2, 1.2]} />
          <meshStandardMaterial
            color="#fef9c3"
            emissive="#fde047"
            emissiveIntensity={1.35}
          />
        </mesh>
        <mesh position={[0, 0, 0.08]}>
          <boxGeometry args={[0.08, 1.24, 0.04]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 0, 0.08]}>
          <boxGeometry args={[1.24, 0.08, 0.04]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>
    ))}
    {/* Identical Red Mailbox Out Front */}
    <group position={[2.6, 0, 3.6]}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <boxGeometry args={[0.14, 1.8, 0.14]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 1.85, 0.12]} castShadow>
        <boxGeometry args={[0.38, 0.34, 0.65]} />
        <meshStandardMaterial color="#dc2626" roughness={0.45} />
      </mesh>
    </group>
  </group>
);

/**
 * 3D Shovel Prop (bone-welded directly inside ModernRobloxCharacter's RightHandGrip for zero-bug digging!)
 */
export const ShovelProp3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    {/* Wooden Handle anchored cleanly near hand grip */}
    <mesh position={[0, -0.35, 0]} castShadow>
      <cylinderGeometry args={[0.065, 0.065, 2.45, 10]} />
      <meshStandardMaterial color="#854d0e" roughness={0.78} />
    </mesh>
    {/* D-Grip Top Handle */}
    <mesh position={[0, 0.9, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.06, 0.06, 0.44, 8]} />
      <meshStandardMaterial color="#1e293b" roughness={0.5} />
    </mesh>
    {/* Wide Gleaming Steel Shovel Blade */}
    <mesh position={[0, -1.72, 0.05]} castShadow>
      <boxGeometry args={[0.64, 0.82, 0.08]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.26} />
    </mesh>
  </group>
);

/**
 * 3D Excavation Pit + Growing Dirt Mounds on the Backrooms Floor!
 */
export const DiggingPitV22: React.FC<{
  position: [number, number, number];
  progress: number; // 0..1
}> = ({position, progress}) => {
  if (progress <= 0.01) return null;
  const radius = 0.55 + progress * 1.15;
  const mounds = [
    [-1.4, 0.42, 0.6, 0.55],
    [1.35, 0.38, 0.7, 0.5],
    [-0.9, 0.48, -1.2, 0.62],
    [1.1, 0.44, -1.05, 0.54],
    [0.15, 0.36, 1.45, 0.48],
  ];
  return (
    <group position={position}>
      {/* Pitch-Black Bottomless Shaft Opening */}
      <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius, 28]} />
        <meshBasicMaterial color="#050507" />
      </mesh>
      {/* Torn Carpet / Dirt Rim Ring */}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 0.94, radius + 0.32, 28]} />
        <meshStandardMaterial color="#5c3a1e" roughness={0.95} />
      </mesh>
      {/* Sculpted Brown Excavated Dirt Piles around the Hole */}
      {mounds.map(([mx, my, mz, r], idx) => (
        <mesh
          key={idx}
          position={[mx * (0.65 + progress * 0.45), my * progress, mz * (0.65 + progress * 0.45)]}
          scale={[1.25 * progress, 0.75 * progress, 1.15 * progress]}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#6b4226' : '#52321b'} roughness={0.94} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Viral Hidden-Detail 3D Backrooms Shadow Entity (menacing ~4.5u tall silhouette with 2 piercing glowing white eyes!)
 * Proportioned cleanly so head & glowing eyes sit at y ≈ 4.1–5.0 — looming over Roblox characters without blocking overhead signs!
 */
export const BackroomsEntityV22: React.FC<{
  frame: number;
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}> = ({frame, position, rotationY = 0, scale = 1}) => {
  const sway = Math.sin(frame * 0.08) * 0.055;
  const eyePulse = 2.9 + Math.sin(frame * 0.35) * 0.85;
  return (
    <group position={position} rotation={[0, rotationY, sway]} scale={scale}>
      {/* Slender dark legs */}
      {[-0.26, 0.26].map((lx, i) => (
        <mesh key={i} position={[lx, 0.92, 0]}>
          <cylinderGeometry args={[0.11, 0.08, 1.85, 8]} />
          <meshBasicMaterial color="#050507" />
        </mesh>
      ))}
      {/* Hunched dark tapered torso */}
      <mesh position={[0, 2.65, 0]}>
        <cylinderGeometry args={[0.42, 0.24, 1.75, 10]} />
        <meshBasicMaterial color="#050507" />
      </mesh>
      {/* Broad creepy shadowy shoulders */}
      <mesh position={[0, 3.45, 0]} scale={[1.3, 0.65, 0.8]}>
        <sphereGeometry args={[0.46, 12, 10]} />
        <meshBasicMaterial color="#050507" />
      </mesh>
      {/* Creepy downward-reaching articulated arms (upper arm + forward forearm + claws) */}
      {[-1, 1].map((side, i) => (
        <group key={i} position={[side * 0.56, 3.4, 0.04]} rotation={[0.18, 0, side * -0.22]}>
          <mesh position={[0, -0.68, 0]}>
            <cylinderGeometry args={[0.095, 0.075, 1.35, 8]} />
            <meshBasicMaterial color="#050507" />
          </mesh>
          <group position={[0, -1.32, 0]} rotation={[-0.48, 0, side * 0.12]}>
            <mesh position={[0, -0.62, 0]}>
              <cylinderGeometry args={[0.075, 0.055, 1.25, 8]} />
              <meshBasicMaterial color="#050507" />
            </mesh>
            {/* Three thin shadowy claws */}
            {[-0.08, 0, 0.08].map((cx, ci) => (
              <mesh key={ci} position={[cx, -1.32, 0.04]} rotation={[0.25, 0, cx * 1.4]}>
                <cylinderGeometry args={[0.025, 0.008, 0.34, 6]} />
                <meshBasicMaterial color="#050507" />
              </mesh>
            ))}
          </group>
        </group>
      ))}
      {/* Hunched dark oval head */}
      <mesh position={[0, 4.18, 0.14]} scale={[0.92, 1.14, 0.96]}>
        <sphereGeometry args={[0.46, 16, 14]} />
        <meshBasicMaterial color="#050507" />
      </mesh>
      {/* Two Piercing Blooming Glowing White Oval Eyes! */}
      {[-0.17, 0.17].map((ex, i) => (
        <mesh
          key={i}
          position={[ex, 4.24, 0.56]}
          rotation={[0, 0, ex < 0 ? -0.18 : 0.18]}
          scale={[1.25, 0.72, 0.6]}
        >
          <sphereGeometry args={[0.11, 12, 10]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={eyePulse}
          />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Swirling Glowing Non-Euclidean Loop Portal Rings (used on EXIT arch, Digging Pit & Ceiling Drop!)
 */
export const LoopPortalVortexV22: React.FC<{
  frame: number;
  position: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  radius?: number;
}> = ({frame, position, rotation = [0, 0, 0], color = '#4ade80', radius = 2.4}) => {
  const t = frame / 60;
  return (
    <group position={position} rotation={rotation}>
      {[0, 1, 2].map((i) => {
        const s = 0.58 + ((t * 1.15 + i * 0.33) % 1) * 0.52;
        return (
          <mesh key={i} rotation={[0, 0, t * (i % 2 === 0 ? 2.0 : -2.5)]} scale={[s, s, 1]}>
            <torusGeometry args={[radius, 0.11, 10, 32]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={2.6}
              transparent
              opacity={0.88}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Impossible Viral Liminal Background Props (Floating Glossy Red Balloon + Upside-Down Spinning Chair!)
 */
const FloatingLiminalPropsV22: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / 60;
  return (
    <group>
      {/* Eerie Glossy Floating Red Balloon drifting gently near yellow houses! */}
      <group position={[-6.4, 5.2 + Math.sin(t * 1.6) * 0.55, -8.2 + Math.cos(t * 0.8) * 0.6]}>
        <mesh castShadow>
          <sphereGeometry args={[0.58, 18, 16]} />
          <meshPhysicalMaterial color="#ef4444" roughness={0.14} clearcoat={0.95} />
        </mesh>
        <mesh position={[0, -1.5, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 2.2, 6]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
      </group>
      {/* Impossible Upside-Down Wooden Chair Slowly Rotating Mid-Air! */}
      <group
        position={[6.6, 6.4 + Math.cos(t * 1.4) * 0.4, -10.5]}
        rotation={[Math.PI + Math.sin(t * 0.9) * 0.18, t * 0.75, 0.22]}
      >
        <mesh castShadow>
          <boxGeometry args={[1.1, 0.14, 1.1]} />
          <meshStandardMaterial color="#854d0e" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.65, -0.48]}>
          <boxGeometry args={[1.1, 1.2, 0.14]} />
          <meshStandardMaterial color="#854d0e" roughness={0.75} />
        </mesh>
        {[
          [-0.45, -0.45],
          [0.45, -0.45],
          [-0.45, 0.45],
          [0.45, 0.45],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, -0.55, lz]}>
            <boxGeometry args={[0.12, 1.05, 0.12]} />
            <meshStandardMaterial color="#713f12" roughness={0.75} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * Engine V22 Backrooms Liminal Town World:
 * - Endless buzzing fluorescent ceiling grid (with realistic flicker & ceiling drop-hole!)
 * - Mono-yellow patterned Backrooms wallpaper perimeter walls & damp office carpet avenue
 * - 8 eerily identical pastel-yellow suburban houses with blooming yellow windows & red mailboxes
 * - Glowing green "EXIT ->" archway that loops right back to the exact same street!
 * - Bold red/white "YOU CAN NEVER LEAVE." warning sign overhead!
 */
export const BackroomsTownV22: React.FC<{
  frame: number;
  digProgress?: number;
  ceilingHoleOpen?: boolean;
  chaosFlicker?: boolean;
}> = ({frame, digProgress = 0, ceilingHoleOpen = false, chaosFlicker = false}) => {
  const wallpaper = useMemo(() => getBackroomsWallpaperTex(), []);
  const carpet = useMemo(() => getBackroomsCarpetTex(), []);
  const exitTex = useMemo(() => getSignTexture('#14532d', '#4ade80', '#ffffff', 'EXIT  →'), []);
  const neverLeaveTex = useMemo(
    () => getSignTexture('#ffffff', '#dc2626', '#111827', 'YOU CAN', 'NEVER LEAVE.'),
    [],
  );

  // Eerie Backrooms fluorescent buzz flicker (goes wild during chaotic panic beats!)
  const flicker = chaosFlicker
    ? Math.sin(frame * 1.9) > 0.35
      ? 1.75
      : 0.25
    : Math.sin(frame * 0.85) > 0.92
      ? 0.55
      : 1.5;

  return (
    <group>
      <BlenderLightingV22 mood="dramaticTower" shadowBounds={38} exposure={0.96} />
      {/* Warm eerie yellow-fluorescent fill lights down the widened boulevard */}
      <pointLight
        position={[0, 11.5, 3]}
        color={chaosFlicker && Math.sin(frame * 1.9) < 0 ? '#fca5a5' : '#fef3c7'}
        intensity={chaosFlicker ? 26 : 24}
        distance={34}
        decay={1.5}
      />
      <pointLight position={[0, 11.5, -12]} color="#fde68a" intensity={22} distance={34} decay={1.5} />

      {/* Damp Backrooms Carpet Ground Floor */}
      <mesh position={[0, 0, -8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 88]} />
        <meshStandardMaterial map={carpet} roughness={0.9} />
      </mesh>
      {/* Widened Liminal Asphalt Center Road Strip (x = -5.5..+5.5 wide open stage!) */}
      <mesh position={[0, 0.012, -8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[11.2, 88]} />
        <meshStandardMaterial color="#4a4638" roughness={0.86} />
      </mesh>
      {[-26, -20, -14, -8, -2, 4, 10, 16].map((dz, idx) => (
        <mesh key={idx} position={[0, 0.02, dz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.24, 2.8]} />
          <meshStandardMaterial color="#facc15" roughness={0.75} />
        </mesh>
      ))}

      {/* Towering Mono-Yellow Backrooms Perimeter Walls enclosing the Widened Liminal Town! */}
      <mesh position={[-24, 7.5, -8]} receiveShadow>
        <boxGeometry args={[0.8, 15.2, 88]} />
        <meshStandardMaterial map={wallpaper} roughness={0.84} />
      </mesh>
      <mesh position={[24, 7.5, -8]} receiveShadow>
        <boxGeometry args={[0.8, 15.2, 88]} />
        <meshStandardMaterial map={wallpaper} roughness={0.84} />
      </mesh>
      <mesh position={[0, 7.5, -36]} receiveShadow>
        <boxGeometry args={[50, 15.2, 0.8]} />
        <meshStandardMaterial map={wallpaper} roughness={0.84} />
      </mesh>
      <mesh position={[0, 7.5, 26]} receiveShadow>
        <boxGeometry args={[50, 15.2, 0.8]} />
        <meshStandardMaterial map={wallpaper} roughness={0.84} />
      </mesh>

      {/* Iconic Backrooms Suspended Ceiling Tile Grid + Glowing Buzzing Fluorescent Light Panels! */}
      <mesh position={[0, 14.6, -8]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[52, 76]} />
        <meshStandardMaterial color="#cfc082" roughness={0.88} />
      </mesh>
      {[-28, -20, -12, -4, 4, 12].map((lz, rIdx) =>
        [-10, 0, 10].map((lx, cIdx) => {
          const isCenterDrop = rIdx === 3 && cIdx === 1;
          if (isCenterDrop && ceilingHoleOpen) {
            return (
              <mesh key={`hole_${rIdx}_${cIdx}`} position={[lx, 14.52, lz]} rotation={[Math.PI / 2, 0, 0]}>
                <planeGeometry args={[4.2, 4.2]} />
                <meshBasicMaterial color="#050507" />
              </mesh>
            );
          }
          return (
            <mesh key={`fl_${rIdx}_${cIdx}`} position={[lx, 14.52, lz]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[3.6, 2.3]} />
              <meshStandardMaterial
                color="#fffef0"
                emissive="#fef08a"
                emissiveIntensity={isCenterDrop || chaosFlicker ? flicker : 1.4}
              />
            </mesh>
          );
        }),
      )}

      {/* 8 Eerily Identical Liminal Yellow Houses pushed wide to x = ±12.8 so full street stays 100% open! */}
      {[-24, -14, -4, 6].map((hz, i) => (
        <React.Fragment key={i}>
          <LiminalHouseV22 position={[-12.8, 0, hz]} rotationY={Math.PI / 2} />
          <LiminalHouseV22 position={[12.8, 0, hz]} rotationY={-Math.PI / 2} />
        </React.Fragment>
      ))}

      {/* Mysterious Glowing "EXIT ->" Archway at End of Street (z = -20) that Loops Back! */}
      <group position={[0, 0, -21]}>
        {/* Dark Portal Arch Frame */}
        <mesh position={[-3.4, 3.4, 0]} castShadow>
          <boxGeometry args={[0.9, 6.8, 1.2]} />
          <meshStandardMaterial color="#42331b" roughness={0.8} />
        </mesh>
        <mesh position={[3.4, 3.4, 0]} castShadow>
          <boxGeometry args={[0.9, 6.8, 1.2]} />
          <meshStandardMaterial color="#42331b" roughness={0.8} />
        </mesh>
        <mesh position={[0, 7.1, 0]} castShadow>
          <boxGeometry args={[7.8, 1.0, 1.3]} />
          <meshStandardMaterial color="#42331b" roughness={0.8} />
        </mesh>
        {/* Deep Glowing Emerald-Void Non-Euclidean Portal Core inside Archway (high contrast for neon rings + shadow entity!) */}
        <mesh position={[0, 3.3, -0.2]}>
          <planeGeometry args={[5.9, 6.6]} />
          <meshStandardMaterial color="#064e3b" emissive="#10b981" emissiveIntensity={0.62} />
        </mesh>
        <mesh position={[0, 3.3, -0.14]}>
          <circleGeometry args={[1.65, 28]} />
          <meshStandardMaterial color="#a7f3d0" emissive="#34d399" emissiveIntensity={1.55} />
        </mesh>
        {/* Illuminated Green EXIT -> Sign Board */}
        <mesh position={[0, 8.8, 0.35]}>
          <boxGeometry args={[5.4, 2.0, 0.25]} />
          <meshStandardMaterial color="#14532d" emissive="#22c55e" emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0, 8.8, 0.5]}>
          <planeGeometry args={[5.1, 1.85]} />
          <meshBasicMaterial map={exitTex} />
        </mesh>
      </group>

      {/* Giant Overhead "YOU CAN NEVER LEAVE." Warning Banner Hanging From Ceiling! */}
      <group position={[0, 10.6, -11.5]}>
        <mesh castShadow>
          <boxGeometry args={[7.6, 2.8, 0.28]} />
          <meshStandardMaterial color="#991b1b" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0, 0.16]}>
          <planeGeometry args={[7.3, 2.6]} />
          <meshBasicMaterial map={neverLeaveTex} />
        </mesh>
      </group>

      {/* Floating Impossible Liminal Props (Red Balloon + Upside-Down Chair) */}
      <FloatingLiminalPropsV22 frame={frame} />

      {/* Swirling Glowing Portal Vortex Inside the Fake EXIT -> Archway! */}
      <LoopPortalVortexV22 frame={frame} position={[0, 3.35, -20.3]} color="#4ade80" radius={2.35} />

      {/* Glowing Ceiling Drop Vortex when Leo Falls Out of the Ceiling! */}
      {ceilingHoleOpen && (
        <LoopPortalVortexV22
          frame={frame}
          position={[0, 14.2, -4]}
          rotation={[Math.PI / 2, 0, 0]}
          color="#facc15"
          radius={2.1}
        />
      )}

      {/* Dynamic 3D Digging Pit & Dirt Mounds positioned right at Leo's shovel strike zone (z = -1.35)! */}
      <DiggingPitV22 position={[0, 0, -1.35]} progress={digProgress} />
      {digProgress > 0.65 && (
        <LoopPortalVortexV22
          frame={frame}
          position={[0, 0.12, -1.35]}
          rotation={[-Math.PI / 2, 0, 0]}
          color="#38bdf8"
          radius={1.45}
        />
      )}
    </group>
  );
};
