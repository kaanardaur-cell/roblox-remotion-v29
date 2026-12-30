import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {CinemaLightingV23, WindowLightShaftsV23} from '../lighting/CinemaLightingV23';

function getWoodPlankTex(baseHex = '#b57b45'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 8; r++) {
    ctx.fillStyle = 'rgba(40,20,8,0.28)';
    ctx.fillRect(0, r * 64, 512, 3);
    ctx.fillStyle = 'rgba(255,235,205,0.08)';
    ctx.fillRect(0, r * 64 + 18, 512, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function getSignboardTex(label: string, bgHex: string, borderHex: string, textHex = '#ffffff'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 492, 172);
  ctx.fillStyle = textHex;
  ctx.font = '900 76px "Impact", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 100);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export type CatFurVariant = 'orangeTabby' | 'tuxedo' | 'silverGray';

const CAT_PALETTES: Record<CatFurVariant, {fur: string; belly: string; ear: string; eye: string}> = {
  orangeTabby: {fur: '#f97316', belly: '#ffedd5', ear: '#fda4af', eye: '#4ade80'},
  tuxedo: {fur: '#1e293b', belly: '#f8fafc', ear: '#f472b6', eye: '#facc15'},
  silverGray: {fur: '#94a3b8', belly: '#f1f5f9', ear: '#fda4af', eye: '#38bdf8'},
};

/**
 * Giant 3D Stylized Roblox-Pixar Cat (2.5x larger than hero!)
 * Pointed triangular ears, glowing slit-pupil eyes, whiskers, pink nose, animated swaying tail & stepping paws!
 */
export const GiantCat3D: React.FC<{
  frame: number;
  variant?: CatFurVariant;
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  action?: 'looming' | 'pouncing' | 'sitting';
}> = ({frame, variant = 'orangeTabby', position, rotationY = 0, scale = 1, action = 'looming'}) => {
  const pal = CAT_PALETTES[variant];
  const t = frame / 60;
  const tailWag = Math.sin(t * 5.2 + position[0]) * 0.45;
  const headNod = Math.sin(t * 3.4 + position[2]) * 0.08;
  const pounceBounce = action === 'pouncing' ? Math.abs(Math.sin(t * 8.5)) * 0.45 : Math.sin(t * 2.5) * 0.04;

  return (
    <group position={[position[0], position[1] + pounceBounce, position[2]]} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Chunky Furry Torso */}
      <mesh position={[0, 2.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 1.9, 3.1]} />
        <meshStandardMaterial color={pal.fur} roughness={0.78} />
      </mesh>
      {/* Cream/White Belly Patch */}
      <mesh position={[0, 2.1, 1.58]}>
        <boxGeometry args={[1.35, 1.35, 0.08]} />
        <meshStandardMaterial color={pal.belly} roughness={0.8} />
      </mesh>

      {/* 4 Chunky Legs & Paws */}
      {[
        [-0.72, 1.05],
        [0.72, 1.05],
        [-0.72, -1.05],
        [0.72, -1.05],
      ].map(([lx, lz], i) => {
        const step = action === 'pouncing' ? Math.sin(t * 10 + i * Math.PI) * 0.35 : 0;
        return (
          <group key={i} position={[lx, 1.35, lz]} rotation={[step, 0, 0]}>
            <mesh position={[0, -0.65, 0]} castShadow>
              <boxGeometry args={[0.58, 1.35, 0.62]} />
              <meshStandardMaterial color={pal.fur} roughness={0.78} />
            </mesh>
            <mesh position={[0, -1.25, 0.14]} castShadow>
              <boxGeometry args={[0.62, 0.32, 0.72]} />
              <meshStandardMaterial color={pal.belly} roughness={0.76} />
            </mesh>
          </group>
        );
      })}

      {/* Expressive Big Cat Head */}
      <group position={[0, 3.75, 1.45]} rotation={[headNod, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[2.15, 1.85, 1.85]} />
          <meshStandardMaterial color={pal.fur} roughness={0.76} />
        </mesh>
        {/* Pointed Triangular Cat Ears + Pink Inner Ears */}
        {[-0.68, 0.68].map((ex, i) => (
          <group key={i} position={[ex, 1.25, 0.1]} rotation={[0, 0, ex < 0 ? 0.18 : -0.18]}>
            <mesh castShadow>
              <coneGeometry args={[0.46, 0.92, 4]} />
              <meshStandardMaterial color={pal.fur} roughness={0.78} />
            </mesh>
            <mesh position={[0, -0.06, 0.12]}>
              <coneGeometry args={[0.26, 0.56, 4]} />
              <meshStandardMaterial color={pal.ear} roughness={0.7} />
            </mesh>
          </group>
        ))}
        {/* Glowing Big Cat Eyes + Vertical Slit Pupils */}
        {[-0.5, 0.5].map((ex, i) => (
          <group key={i} position={[ex, 0.22, 0.94]}>
            <mesh>
              <sphereGeometry args={[0.26, 14, 12]} />
              <meshStandardMaterial color={pal.eye} emissive={pal.eye} emissiveIntensity={1.15} />
            </mesh>
            <mesh position={[0, 0, 0.21]} scale={[0.35, 1, 0.4]}>
              <sphereGeometry args={[0.14, 10, 8]} />
              <meshBasicMaterial color="#09090b" />
            </mesh>
          </group>
        ))}
        {/* Cute Pink Nose & Muzzle */}
        <mesh position={[0, -0.18, 0.96]}>
          <boxGeometry args={[0.72, 0.42, 0.18]} />
          <meshStandardMaterial color={pal.belly} roughness={0.75} />
        </mesh>
        <mesh position={[0, -0.08, 1.07]}>
          <sphereGeometry args={[0.13, 10, 8]} />
          <meshStandardMaterial color="#f43f5e" roughness={0.35} />
        </mesh>
        {/* 6 Crisp Cat Whiskers */}
        {[-1, 1].map((side) =>
          [-0.08, 0.04, 0.16].map((wy, wi) => (
            <mesh
              key={`w_${side}_${wi}`}
              position={[side * 0.85, -0.16 + wy, 0.98]}
              rotation={[0, 0, side * (wi - 1) * 0.12]}
            >
              <boxGeometry args={[0.78, 0.03, 0.03]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          )),
        )}
      </group>

      {/* Animated Curving Tail */}
      <group position={[0, 2.75, -1.55]} rotation={[0.45, tailWag, 0]}>
        <mesh position={[0, 0.85, -0.25]} castShadow>
          <cylinderGeometry args={[0.2, 0.24, 2.1, 10]} />
          <meshStandardMaterial color={pal.fur} roughness={0.78} />
        </mesh>
      </group>
    </group>
  );
};

export type DogBreedVariant = 'golden' | 'rottweiler' | 'dalmatian';

const DOG_PALETTES: Record<DogBreedVariant, {fur: string; belly: string; ear: string}> = {
  golden: {fur: '#eab308', belly: '#fef3c7', ear: '#b45309'},
  rottweiler: {fur: '#1c1917', belly: '#b45309', ear: '#09090b'},
  dalmatian: {fur: '#f8fafc', belly: '#e2e8f0', ear: '#111827'},
};

/**
 * Giant 3D Stylized Dog (3.0x larger than hero!)
 * Floppy ears, big protruding snout & black nose, open mouth with pink tongue, wagging tail!
 */
export const GiantDog3D: React.FC<{
  frame: number;
  variant?: DogBreedVariant;
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}> = ({frame, variant = 'golden', position, rotationY = 0, scale = 1}) => {
  const pal = DOG_PALETTES[variant];
  const t = frame / 60;
  const tailWag = Math.sin(t * 11 + position[0]) * 0.6;
  const pant = Math.abs(Math.sin(t * 6)) * 0.08;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Massive Dog Body */}
      <mesh position={[0, 2.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.35, 2.1, 3.4]} />
        <meshStandardMaterial color={pal.fur} roughness={0.8} />
      </mesh>
      {/* Red Collar + Gold Dog Tag */}
      <mesh position={[0, 3.15, 1.55]}>
        <boxGeometry args={[2.42, 0.36, 0.42]} />
        <meshStandardMaterial color="#dc2626" roughness={0.45} />
      </mesh>
      <mesh position={[0, 2.75, 1.82]}>
        <cylinderGeometry args={[0.26, 0.26, 0.08, 12]} />
        <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* 4 Heavy Paws */}
      {[
        [-0.82, 1.15],
        [0.82, 1.15],
        [-0.82, -1.15],
        [0.82, -1.15],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.72, lz]} castShadow>
          <boxGeometry args={[0.66, 1.45, 0.72]} />
          <meshStandardMaterial color={pal.fur} roughness={0.8} />
        </mesh>
      ))}

      {/* Giant Dog Head with Floppy Ears & Protruding Snout */}
      <group position={[0, 4.1, 1.65]}>
        <mesh castShadow>
          <boxGeometry args={[2.25, 1.95, 2.0]} />
          <meshStandardMaterial color={pal.fur} roughness={0.78} />
        </mesh>
        {/* Floppy Ears */}
        {[-1.24, 1.24].map((ex, i) => (
          <mesh key={i} position={[ex, 0.1, 0.1]} rotation={[0, 0, ex < 0 ? 0.24 : -0.24]} castShadow>
            <boxGeometry args={[0.42, 1.45, 0.92]} />
            <meshStandardMaterial color={pal.ear} roughness={0.82} />
          </mesh>
        ))}
        {/* Snout + Big Black Nose */}
        <mesh position={[0, -0.25, 1.32]} castShadow>
          <boxGeometry args={[1.15, 0.85, 0.92]} />
          <meshStandardMaterial color={pal.belly} roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.06, 1.8]}>
          <sphereGeometry args={[0.24, 12, 10]} />
          <meshPhysicalMaterial color="#09090b" roughness={0.18} clearcoat={0.8} />
        </mesh>
        {/* Open Happy/Menacing Dog Mouth + Pink Panting Tongue (pushed cleanly ahead of snout front face to prevent Z-fighting!) */}
        <mesh position={[0, -0.56, 1.66]}>
          <boxGeometry args={[0.75, 0.34, 0.32]} />
          <meshStandardMaterial color="#450a0a" />
        </mesh>
        <mesh position={[0, -0.74 - pant, 1.78]} rotation={[0.35, 0, 0]}>
          <boxGeometry args={[0.42, 0.45, 0.1]} />
          <meshStandardMaterial color="#fb7185" roughness={0.35} />
        </mesh>
        {/* Eyes */}
        {[-0.55, 0.55].map((ex, i) => (
          <mesh key={i} position={[ex, 0.38, 1.02]}>
            <sphereGeometry args={[0.22, 12, 10]} />
            <meshStandardMaterial color="#111827" roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Fast Wagging Tail */}
      <group position={[0, 3.1, -1.75]} rotation={[0.5, tailWag, 0]}>
        <mesh position={[0, 0.75, -0.2]} castShadow>
          <cylinderGeometry args={[0.22, 0.28, 1.7, 10]} />
          <meshStandardMaterial color={pal.fur} roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Clean, Warm Pixar-Storybook Sunny Meadow Backdrop (NO skyscrapers/traffic clutter!)
 * Used so the Giant Cat House & Giant Dog House shine as the star landmarks!
 */
export const CleanMeadowBackdropV23: React.FC<{
  frame: number;
  goldenHour?: boolean;
}> = ({frame, goldenHour = false}) => {
  const t = frame / 60;
  return (
    <group>
      <CinemaLightingV23
        preset={goldenHour ? 'goldenHourCity' : 'daylightCrispTown'}
        shadowBounds={44}
      />
      {/* Lush Vibrant Meadow Ground */}
      <mesh position={[0, -0.02, -8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial color={goldenHour ? '#65a30d' : '#4ade80'} roughness={0.9} />
      </mesh>
      {/* Clean Garden Dirt/Cobble Path leading to the Giant Houses */}
      <mesh position={[0, 0.02, -2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7.2, 60]} />
        <meshStandardMaterial color="#d6b48c" roughness={0.88} />
      </mesh>
      {/* Soft Rolling Distant Green Hills */}
      {[
        [-42, -58, 28, '#22c55e'],
        [4, -66, 36, '#16a34a'],
        [46, -56, 30, '#22c55e'],
      ].map(([hx, hz, r, col], i) => (
        <mesh key={i} position={[hx as number, -6, hz as number]} scale={[1.7, 0.52, 1.1]}>
          <sphereGeometry args={[r as number, 24, 16]} />
          <meshStandardMaterial color={col as string} roughness={0.92} />
        </mesh>
      ))}
      {/* Fluffy Puffy Clouds High in the Sky */}
      {[
        [-28, 36, -58, 6.2],
        [8, 42, -68, 7.6],
        [38, 34, -54, 5.8],
      ].map(([cx, cy, cz, cs], i) => (
        <group key={i} position={[((cx + t * 0.9 + 60) % 120) - 60, cy, cz]} scale={[1.7, 0.6, 1.0]}>
          <mesh>
            <sphereGeometry args={[cs, 14, 12]} />
            <meshStandardMaterial color={goldenHour ? '#fed7aa' : '#ffffff'} roughness={0.95} />
          </mesh>
          <mesh position={[cs * 0.72, -0.4, 0]}>
            <sphereGeometry args={[cs * 0.7, 12, 10]} />
            <meshStandardMaterial color={goldenHour ? '#fed7aa' : '#ffffff'} roughness={0.95} />
          </mesh>
        </group>
      ))}
      {/* Cozy Round Trees Framing the Yard */}
      {[
        [-14, -14],
        [15, -16],
        [-16, 4],
        [16, 6],
      ].map(([tx, tz], i) => (
        <group key={i} position={[tx, 0, tz]} rotation={[0, 0, Math.sin(t * 1.4 + i) * 0.02]}>
          <mesh position={[0, 2.0, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.44, 4.0, 10]} />
            <meshStandardMaterial color="#78350f" roughness={0.88} />
          </mesh>
          <mesh position={[0, 4.8, 0]} castShadow>
            <sphereGeometry args={[2.1, 16, 14]} />
            <meshStandardMaterial color="#16a34a" roughness={0.8} />
          </mesh>
          <mesh position={[0.9, 5.5, 0.5]} castShadow>
            <sphereGeometry args={[1.35, 14, 12]} />
            <meshStandardMaterial color="#22c55e" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * Breakable 3D Wooden Door for Beat 0 Cat Smash-Through Entrance!
 */
export const BreakableWoodenDoor3D: React.FC<{
  position: [number, number, number];
  brokenProgress: number; // 0 = intact closed door, >0 = shattered flying planks!
}> = ({position, brokenProgress}) => {
  const p = Math.max(0, Math.min(1, brokenProgress));
  if (p >= 0.98) return null;
  const planks = [
    [-1.1, 1.4, -2.5, -0.4, 0.5, 0.6],
    [0.0, 2.5, 0.2, 0.2, -0.3, -0.4],
    [1.1, 1.3, 2.4, 0.4, 0.4, -0.7],
    [-0.5, 3.6, -1.6, 0.6, -0.2, 0.8],
    [0.6, 3.4, 1.8, -0.5, 0.3, -0.5],
  ];
  return (
    <group position={position}>
      {/* Door Frame */}
      <mesh position={[-2.1, 2.7, 0]} castShadow>
        <boxGeometry args={[0.35, 5.4, 0.4]} />
        <meshStandardMaterial color="#451a03" roughness={0.8} />
      </mesh>
      <mesh position={[2.1, 2.7, 0]} castShadow>
        <boxGeometry args={[0.35, 5.4, 0.4]} />
        <meshStandardMaterial color="#451a03" roughness={0.8} />
      </mesh>
      <mesh position={[0, 5.4, 0]} castShadow>
        <boxGeometry args={[4.6, 0.4, 0.45]} />
        <meshStandardMaterial color="#451a03" roughness={0.8} />
      </mesh>
      {p <= 0.01 ? (
        /* Intact Closed Wooden Door + Brass Handle */
        <group>
          <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.9, 5.2, 0.24]} />
            <meshStandardMaterial color="#92400e" roughness={0.74} />
          </mesh>
          <mesh position={[1.35, 2.5, 0.2]}>
            <sphereGeometry args={[0.18, 10, 8]} />
            <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      ) : (
        /* Shattered Wooden Planks Flying Forward as Cats Burst Through! */
        planks.map(([px, py, vx, rx, ry, rz], i) => (
          <mesh
            key={i}
            position={[px + vx * p * 3.5, Math.max(0.2, py - p * p * 2.2), p * 6.5]}
            rotation={[rx * p * 4, ry * p * 4, rz * p * 4]}
            castShadow
          >
            <boxGeometry args={[1.2, 1.8, 0.18]} />
            <meshStandardMaterial color="#92400e" roughness={0.75} />
          </mesh>
        ))
      )}
    </group>
  );
};

/**
 * Simple Colorful Surrounding Yard House (so escape shots look like a real neighborhood!)
 */
export const SimpleNeighborHouse3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  bodyColor?: string;
  roofColor?: string;
}> = ({position, rotationY = 0, bodyColor = '#fef3c7', roofColor = '#dc2626'}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, 2.4, 0]} castShadow receiveShadow>
      <boxGeometry args={[5.4, 4.8, 4.8]} />
      <meshStandardMaterial color={bodyColor} roughness={0.76} />
    </mesh>
    <mesh position={[0, 5.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[4.3, 2.3, 4]} />
      <meshStandardMaterial color={roofColor} roughness={0.65} />
    </mesh>
    <mesh position={[0, 1.25, 2.44]}>
      <boxGeometry args={[1.15, 2.4, 0.12]} />
      <meshStandardMaterial color="#78350f" roughness={0.7} />
    </mesh>
    {[-1.5, 1.5].map((wx, i) => (
      <mesh key={i} position={[wx, 3.2, 2.44]}>
        <planeGeometry args={[1.1, 1.1]} />
        <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.4} />
      </mesh>
    ))}
  </group>
);

/**
 * Giant Cat House Exterior on Hero Street (with cat-ear roof peaks, REAL open interior miniature-house view inside the doorway & CAT HOUSE sign!)
 */
export const CatHouseExterior3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}> = ({position, rotationY = 0, scale = 1}) => {
  const signTex = useMemo(() => getSignboardTex('CAT HOUSE', '#4c1d95', '#f472b6'), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 2.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.4, 5.5, 6.4]} />
        <meshStandardMaterial color="#fce7f3" roughness={0.76} />
      </mesh>
      {/* Pink Pitched Roof + Giant Cat Ears on Roof! */}
      <mesh position={[0, 6.8, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[5.8, 2.8, 4]} />
        <meshStandardMaterial color="#db2777" roughness={0.65} />
      </mesh>
      {[-2.1, 2.1].map((ex, i) => (
        <mesh key={i} position={[ex, 7.6, 1.2]} rotation={[0, 0, ex < 0 ? 0.15 : -0.15]} castShadow>
          <coneGeometry args={[1.15, 2.2, 4]} />
          <meshStandardMaterial color="#be185d" roughness={0.65} />
        </mesh>
      ))}
      {/* Real Framed Doorway Showing Warm Lit Interior + Miniature Houses Inside (NO flat dark-blue void!) */}
      <group position={[0, 0, 3.22]}>
        {/* Wooden Door Frame */}
        <mesh position={[-1.35, 1.75, 0.04]} castShadow>
          <boxGeometry args={[0.24, 3.55, 0.24]} />
          <meshStandardMaterial color="#78350f" roughness={0.7} />
        </mesh>
        <mesh position={[1.35, 1.75, 0.04]} castShadow>
          <boxGeometry args={[0.24, 3.55, 0.24]} />
          <meshStandardMaterial color="#78350f" roughness={0.7} />
        </mesh>
        <mesh position={[0, 3.5, 0.04]} castShadow>
          <boxGeometry args={[2.95, 0.24, 0.24]} />
          <meshStandardMaterial color="#78350f" roughness={0.7} />
        </mesh>
        {/* Warm Illuminated Interior Backing + Floor */}
        <mesh position={[0, 1.72, -0.02]}>
          <planeGeometry args={[2.5, 3.4]} />
          <meshStandardMaterial color="#fde68a" emissive="#fef08a" emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0, 0.35, 0.01]}>
          <planeGeometry args={[2.5, 0.7]} />
          <meshStandardMaterial color="#b57b45" roughness={0.7} />
        </mesh>
        {/* Visible Tiny Colorful Houses Right Inside the Cat House Doorway! */}
        {[
          [-0.72, 0.72, '#dbeafe', '#2563eb'],
          [0.0, 0.85, '#dcfce7', '#dc2626'],
          [0.72, 0.72, '#fef3c7', '#7c3aed'],
        ].map(([hx, hy, body, roof], i) => (
          <group key={i} position={[hx as number, hy as number, 0.04]} scale={0.22}>
            <mesh>
              <boxGeometry args={[2.4, 2.4, 0.8]} />
              <meshStandardMaterial color={body as string} />
            </mesh>
            <mesh position={[0, 1.8, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[1.9, 1.2, 4]} />
              <meshStandardMaterial color={roof as string} />
            </mesh>
          </group>
        ))}
      </group>
      {/* Crisp CAT HOUSE Signboard */}
      <mesh position={[0, 4.45, 3.3]}>
        <boxGeometry args={[4.4, 1.45, 0.2]} />
        <meshStandardMaterial color="#4c1d95" />
      </mesh>
      <mesh position={[0, 4.45, 3.42]}>
        <planeGeometry args={[4.2, 1.32]} />
        <meshBasicMaterial map={signTex} />
      </mesh>
    </group>
  );
};

/**
 * Giant Dog House Exterior (bright red roof, real 3D paneled wooden door + brass knob, giant 3D white bone emblem & DOG HOUSE sign!)
 */
export const DogHouseExterior3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}> = ({position, rotationY = 0, scale = 1}) => {
  const signTex = useMemo(() => getSignboardTex('DOG HOUSE', '#7f1d1d', '#facc15'), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.8, 5.6, 6.8]} />
        <meshStandardMaterial color="#fde68a" roughness={0.78} />
      </mesh>
      <mesh position={[0, 7.0, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[6.1, 3.0, 4]} />
        <meshStandardMaterial color="#dc2626" roughness={0.62} />
      </mesh>
      {/* Real 3D Paneled Wooden Door + Brass Doorknob + Warm Window */}
      <group position={[0, 1.85, 3.45]}>
        <mesh castShadow>
          <boxGeometry args={[2.8, 3.7, 0.18]} />
          <meshStandardMaterial color="#78350f" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.85, 0.1]}>
          <planeGeometry args={[1.4, 1.1]} />
          <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0.95, -0.1, 0.14]}>
          <sphereGeometry args={[0.14, 10, 8]} />
          <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>
      {/* Giant 3D White Bone Emblem */}
      <group position={[0, 6.2, 3.55]} scale={1.15}>
        <mesh>
          <boxGeometry args={[2.2, 0.45, 0.25]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
        {[
          [-1.1, 0.24],
          [-1.1, -0.24],
          [1.1, 0.24],
          [1.1, -0.24],
        ].map(([bx, by], i) => (
          <mesh key={i} position={[bx, by, 0]}>
            <sphereGeometry args={[0.32, 10, 8]} />
            <meshStandardMaterial color="#ffffff" roughness={0.4} />
          </mesh>
        ))}
      </group>
      {/* Crisp DOG HOUSE Signboard */}
      <mesh position={[0, 4.55, 3.5]}>
        <boxGeometry args={[4.6, 1.45, 0.2]} />
        <meshStandardMaterial color="#7f1d1d" />
      </mesh>
      <mesh position={[0, 4.55, 3.62]}>
        <planeGeometry args={[4.4, 1.32]} />
        <meshBasicMaterial map={signTex} />
      </mesh>
    </group>
  );
};

/** Instanced White Milk Stream Droplets for the Milk Shower Beat! */
const InstancedMilkDropsV23: React.FC<{frame: number; position: [number, number, number]}> = ({
  frame,
  position,
}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = 90;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const t = frame / 60;

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    for (let i = 0; i < count; i++) {
      const ang = (i * 2.399) % (Math.PI * 2);
      const rad = 0.25 + ((i * 17) % 10) * 0.085;
      const y = 5.4 - ((t * 7.2 + i * 0.37) % 5.3);
      dummy.position.set(
        position[0] + Math.cos(ang) * rad,
        y,
        position[2] + Math.sin(ang) * rad,
      );
      dummy.scale.set(1, 1.6, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [t, position, dummy]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.09, 8, 8]} />
      <meshPhysicalMaterial color="#ffffff" roughness={0.12} clearcoat={0.9} />
    </instancedMesh>
  );
};

/**
 * Miniature 2-Story Houses built INSIDE the Colossal Cat House (so people live in houses inside the Cat House!)
 */
const MiniHousesInsideCatHouse3D: React.FC = () => {
  const miniHouses = [
    {x: -6.8, z: -7.5, rotY: Math.PI / 2, body: '#fef3c7', roof: '#dc2626'},
    {x: 6.8, z: -7.5, rotY: -Math.PI / 2, body: '#dbeafe', roof: '#2563eb'},
    {x: -6.8, z: -2.0, rotY: Math.PI / 2, body: '#dcfce7', roof: '#ea580c'},
    {x: 6.8, z: -2.0, rotY: -Math.PI / 2, body: '#ffe4e6', roof: '#7c3aed'},
    {x: -6.8, z: 3.5, rotY: Math.PI / 2, body: '#f3e8ff', roof: '#0d9488'},
    {x: 6.8, z: 3.5, rotY: -Math.PI / 2, body: '#fef9c3', roof: '#db2777'},
  ];
  return (
    <group>
      {/* Inner Cobble Street down the middle of the Colossal Cat House */}
      <mesh position={[0, 0.025, -2.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.4, 24]} />
        <meshStandardMaterial color="#64748b" roughness={0.85} />
      </mesh>
      {miniHouses.map((h, i) => (
        <group key={i} position={[h.x, 0, h.z]} rotation={[0, h.rotY, 0]}>
          <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 3.1, 2.8]} />
            <meshStandardMaterial color={h.body} roughness={0.72} />
          </mesh>
          <mesh position={[0, 3.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[2.75, 1.4, 4]} />
            <meshStandardMaterial color={h.roof} roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.72, 1.44]}>
            <boxGeometry args={[0.72, 1.4, 0.08]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          {[
            [-0.95, 1.0],
            [0.95, 1.0],
            [-0.95, 2.25],
            [0.95, 2.25],
          ].map(([wx, wy], wi) => (
            <mesh key={wi} position={[wx, wy, 1.44]}>
              <planeGeometry args={[0.68, 0.68]} />
              <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.75} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/**
 * Colossal Cat House Interior (Now supports full miniature neighborhood houses INSIDE the Cat House!)
 */
export const CatHouseInteriorV23: React.FC<{
  frame: number;
  showCatFoodBowl?: boolean;
  showMilkShower?: boolean;
  showMiniHouseCity?: boolean;
}> = ({frame, showCatFoodBowl = true, showMilkShower = false, showMiniHouseCity = true}) => {
  const floorTex = useMemo(() => getWoodPlankTex('#c0844d'), []);
  const foodTex = useMemo(() => getSignboardTex('CAT FOOD', '#991b1b', '#facc15'), []);
  const milkTex = useMemo(() => getSignboardTex('MILK', '#1d4ed8', '#ffffff'), []);

  return (
    <group>
      <CinemaLightingV23 preset="blenderWarmInterior" shadowBounds={34} />
      <WindowLightShaftsV23 position={[6.5, 7.2, -3]} rotation={[0.2, -0.3, 0.6]} opacity={0.14} width={4.5} length={16} />

      {/* Colossal Hardwood Floor & Towering Rose-Pastel Cat House Walls (46×20×46) */}
      <mesh position={[0, 0, -2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 48]} />
        <meshPhysicalMaterial map={floorTex} roughness={0.32} clearcoat={0.45} />
      </mesh>
      <mesh position={[0, 10, -16.5]} receiveShadow>
        <boxGeometry args={[48, 20, 0.6]} />
        <meshStandardMaterial color="#fbcfe8" roughness={0.82} />
      </mesh>
      <mesh position={[-16.5, 10, 0]}>
        <boxGeometry args={[0.6, 20, 42]} />
        <meshStandardMaterial color="#f9a8d4" roughness={0.82} />
      </mesh>
      <mesh position={[16.5, 10, 0]}>
        <boxGeometry args={[0.6, 20, 42]} />
        <meshStandardMaterial color="#f9a8d4" roughness={0.82} />
      </mesh>

      {/* Miniature Houses built INSIDE the Colossal Cat House! */}
      {showMiniHouseCity && <MiniHousesInsideCatHouse3D />}

      {/* Giant Cat Scratching Post Tower in far corner */}
      <group position={[-11.5, 0, -12.5]} scale={1.35}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.5, 2.8]} />
          <meshStandardMaterial color="#db2777" roughness={0.85} />
        </mesh>
        <mesh position={[0, 3.2, 0]} castShadow>
          <cylinderGeometry args={[0.75, 0.75, 5.6, 16]} />
          <meshStandardMaterial color="#d6b48c" roughness={0.95} />
        </mesh>
        <mesh position={[0, 6.1, 0]} castShadow>
          <boxGeometry args={[2.6, 0.45, 2.6]} />
          <meshStandardMaterial color="#db2777" roughness={0.85} />
        </mesh>
      </group>

      {/* Giant Yarn Balls */}
      <mesh position={[6.5, 1.05, -6.8]} castShadow>
        <sphereGeometry args={[1.05, 16, 14]} />
        <meshStandardMaterial color="#ec4899" roughness={0.9} />
      </mesh>
      <mesh position={[4.8, 0.75, -8.1]} castShadow>
        <sphereGeometry args={[0.75, 16, 14]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.9} />
      </mesh>

      {/* Multi-Level Wooden Loft Balcony in the back of the Cat House */}
      <group position={[0, 0, -5.8]}>
        {/* Upper Wooden Loft Deck at y = 4.6 where tiny roommates live! */}
        <mesh position={[0, 4.6, -7.2]} castShadow receiveShadow>
          <boxGeometry args={[18.5, 0.36, 5.2]} />
          <meshStandardMaterial color="#92400e" roughness={0.78} />
        </mesh>
        {/* Loft Safety Railing */}
        <mesh position={[0, 5.45, -4.7]} castShadow>
          <boxGeometry args={[18.5, 0.14, 0.14]} />
          <meshStandardMaterial color="#78350f" roughness={0.78} />
        </mesh>
        {[-7.5, -5.0, -2.5, 0, 2.5, 5.0, 7.5].map((px, i) => (
          <mesh key={`post_${i}`} position={[px, 5.05, -4.7]}>
            <boxGeometry args={[0.14, 0.85, 0.14]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
        ))}
        {/* Wooden Ladder Climbing up to Loft */}
        <group position={[-4.2, 0, -4.5]} rotation={[-0.12, 0, 0]}>
          {[-0.45, 0.45].map((lx, i) => (
            <mesh key={i} position={[lx, 2.4, 0]} castShadow>
              <boxGeometry args={[0.12, 4.9, 0.12]} />
              <meshStandardMaterial color="#b45309" />
            </mesh>
          ))}
          {[0.8, 1.6, 2.4, 3.2, 4.0].map((ry, i) => (
            <mesh key={i} position={[0, ry, 0]}>
              <boxGeometry args={[0.9, 0.1, 0.1]} />
              <meshStandardMaterial color="#d97706" />
            </mesh>
          ))}
        </group>
        {/* Giant Plush Cat Cushion Bed on Right Floor */}
        <mesh position={[6.2, 0.42, -2.4]} castShadow receiveShadow>
          <cylinderGeometry args={[2.3, 2.5, 0.84, 24]} />
          <meshStandardMaterial color="#a855f7" roughness={0.9} />
        </mesh>
        {/* Tiny Roommate Bunk Beds on Left Wall */}
        <group position={[-7.8, 0, -1.8]}>
          {[0.6, 2.1].map((by, i) => (
            <mesh key={i} position={[0, by, 0]} castShadow>
              <boxGeometry args={[2.4, 0.35, 1.4]} />
              <meshStandardMaterial color={i === 0 ? '#3b82f6' : '#ef4444'} roughness={0.8} />
            </mesh>
          ))}
        </group>
        {/* Cozy Tiny Dining Table in Center-Left */}
        <group position={[-3.4, 0, 1.4]}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[1.1, 1.1, 0.12, 16]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.12, 0.18, 0.9, 10]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
        </group>
      </group>

      {/* Giant CAT FOOD Bowl + 3D Fish Kibbles at [0, 0, -0.8] */}
      {showCatFoodBowl && (
        <group position={[0, 0, -0.8]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.85, 2.15, 0.9, 24]} />
          <meshStandardMaterial color="#dc2626" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[1.62, 1.62, 0.14, 24]} />
          <meshStandardMaterial color="#78350f" roughness={0.85} />
        </mesh>
        {/* 3D Kibbles Mound */}
        {[
          [-0.6, 1.0, 0.3],
          [0.5, 1.05, -0.2],
          [0.0, 1.1, 0.1],
          [-0.3, 1.0, -0.5],
          [0.6, 0.98, 0.5],
        ].map(([kx, ky, kz], i) => (
          <mesh key={i} position={[kx, ky, kz]} castShadow>
            <dodecahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial color="#92400e" roughness={0.82} />
          </mesh>
        ))}
        {/* Bowl Label */}
        <mesh position={[0, 0.45, 2.02]}>
          <planeGeometry args={[1.8, 0.62]} />
          <meshBasicMaterial map={foodTex} />
        </mesh>
        </group>
      )}

      {/* Overhead Giant MILK Shower Carton + Streaming White Milk Droplets! */}
      {showMilkShower && (
        <group>
          <group position={[0, 6.2, 0.8]}>
            <mesh castShadow>
              <boxGeometry args={[2.1, 2.3, 2.1]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} />
            </mesh>
            <mesh position={[0, 0, 1.08]}>
              <planeGeometry args={[1.8, 0.8]} />
              <meshBasicMaterial map={milkTex} />
            </mesh>
            <mesh position={[0, -1.25, 0]}>
              <cylinderGeometry args={[0.55, 0.85, 0.45, 14]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.25} />
            </mesh>
          </group>
          {/* Milk Puddle on Floor */}
          <mesh position={[0, 0.03, 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[2.3, 24]} />
            <meshPhysicalMaterial color="#ffffff" roughness={0.08} clearcoat={1} />
          </mesh>
          <InstancedMilkDropsV23 frame={frame} position={[0, 0, 0.8]} />
        </group>
      )}
    </group>
  );
};

/**
 * Giant Dog House Interior (Warm cabin wood, bone rug, giant red dog collar, water bowl & giant tennis ball!)
 */
export const DogHouseInteriorV23: React.FC = () => {
  const floorTex = useMemo(() => getWoodPlankTex('#9a6234'), []);
  return (
    <group>
      <CinemaLightingV23 preset="blenderWarmInterior" shadowBounds={24} />
      <WindowLightShaftsV23 position={[-4.5, 5.2, -2]} rotation={[0.2, 0.35, -0.55]} opacity={0.14} />

      <mesh position={[0, 0, -2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 32]} />
        <meshPhysicalMaterial map={floorTex} roughness={0.35} clearcoat={0.4} />
      </mesh>
      <mesh position={[0, 6.5, -10.5]} receiveShadow>
        <boxGeometry args={[32, 13, 0.5]} />
        <meshStandardMaterial color="#fed7aa" roughness={0.82} />
      </mesh>
      <mesh position={[-11, 6.5, 0]}>
        <boxGeometry args={[0.5, 13, 26]} />
        <meshStandardMaterial color="#fdba74" roughness={0.82} />
      </mesh>
      <mesh position={[11, 6.5, 0]}>
        <boxGeometry args={[0.5, 13, 26]} />
        <meshStandardMaterial color="#fdba74" roughness={0.82} />
      </mesh>

      {/* Cozy Red Rug */}
      <mesh position={[0, 0.03, -1.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.8, 28]} />
        <meshStandardMaterial color="#dc2626" roughness={0.92} />
      </mesh>
      {/* Giant Yellow Tennis Ball */}
      <mesh position={[-5.4, 1.15, -5.8]} castShadow>
        <sphereGeometry args={[1.15, 18, 16]} />
        <meshStandardMaterial color="#a3e635" roughness={0.9} />
      </mesh>
      {/* Giant Blue Water Bowl */}
      <mesh position={[5.6, 0.45, -5.5]} castShadow receiveShadow>
        <cylinderGeometry args={[1.6, 1.85, 0.9, 24]} />
        <meshStandardMaterial color="#2563eb" roughness={0.35} />
      </mesh>
      <mesh position={[5.6, 0.85, -5.5]}>
        <cylinderGeometry args={[1.4, 1.4, 0.1, 24]} />
        <meshPhysicalMaterial color="#38bdf8" roughness={0.05} clearcoat={1} />
      </mesh>
    </group>
  );
};
