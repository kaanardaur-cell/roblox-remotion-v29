import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ManchesterRain3D} from './OldTraffordRelegationV25';

/**
 * Engine V26 — Bespoke Epic Storytelling Worlds for "Fenerbahçe Küme Düşerse Ne Olur?!"
 * 1. KadikoyBullStreetV26: Rainy night Bağdat Caddesi + Iconic 3D Bronze Kadıköy Bull Statue + Fading Stadium Floodlights!
 * 2. ClubCrisisPressRoomV26: Emergency Congress Press Podium + Microphones + Flashing Cameras + "YÖNETİM İSTİFA!" Placards!
 * 3. TransferSwapStageV26: High-Tech European Transfer Morph Runway (PSG / Chelsea / Inter Milan live jersey-swap LED backdrop!)
 */

function makeCanvasBanner(
  title: string,
  subtitle: string,
  bgA: string,
  bgB: string,
  border: string,
  titleCol = '#ffffff',
  subCol = '#facc15',
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 1024, 320);
  grad.addColorStop(0, bgA);
  grad.addColorStop(1, bgB);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 320);
  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 1004, 300);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = titleCol;
  ctx.font = '900 76px "Arial Black", Impact, sans-serif';
  ctx.fillText(title, 512, 126);
  ctx.fillStyle = subCol;
  ctx.font = '900 42px "Arial Black", Impact, sans-serif';
  ctx.fillText(subtitle, 512, 232);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeStreetSignTex(label: string, bg = '#0f2964', fg = '#facc15'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fg;
  ctx.font = '900 42px "Arial Black", Impact, sans-serif';
  ctx.fillText(label, 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAsphaltTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#181c26';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3600; i++) {
    const h1 = Math.sin(i * 127.1) * 43758.5453;
    const h2 = Math.sin(i * 269.5) * 43758.5453;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect((h1 - Math.floor(h1)) * 512, (h2 - Math.floor(h2)) * 512, 3, 3);
  }
  ctx.fillStyle = 'rgba(250, 204, 21, 0.75)';
  ctx.fillRect(248, 0, 16, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  return tex;
}

/**
 * Iconic Sculpted 3D Bronze Kadıköy Bull Statue ("Boğa Heykeli") on Stone Pedestal!
 */
export const KadikoyBullStatue3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, -5.8], scale = 1}) => {
  const plaqueTex = useMemo(() => makeStreetSignTex('KADIKÖY  •  BOĞA', '#1e293b', '#facc15'), []);
  return (
    <group position={position} scale={scale}>
      {/* Two-tier carved marble & granite pedestal */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.7, 2.8]} />
        <meshStandardMaterial color="#475569" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 1.35, 2.1]} />
        <meshStandardMaterial color="#64748b" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.35, 1.07]}>
        <planeGeometry args={[2.5, 0.62]} />
        <meshStandardMaterial map={plaqueTex} emissiveMap={plaqueTex} emissive="#ffffff" emissiveIntensity={0.45} />
      </mesh>

      {/* Sculpted Metallic Patina Bronze Charging Bull */}
      <group position={[0, 2.05, 0]}>
        {/* Muscular chest & torso */}
        <mesh position={[-0.1, 1.15, 0]} rotation={[0, 0, Math.PI / 2 - 0.1]} castShadow>
          <capsuleGeometry args={[0.68, 1.55, 8, 16]} />
          <meshStandardMaterial color="#3f5a4a" metalness={0.78} roughness={0.32} />
        </mesh>
        {/* Powerful shoulder hump */}
        <mesh position={[0.65, 1.35, 0]} castShadow>
          <sphereGeometry args={[0.74, 14, 12]} />
          <meshStandardMaterial color="#364f41" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Lowered charging bull head + snout */}
        <mesh position={[1.38, 1.08, 0]} rotation={[0, 0, -0.35]} castShadow>
          <boxGeometry args={[0.92, 0.72, 0.68]} />
          <meshStandardMaterial color="#3f5a4a" metalness={0.78} roughness={0.32} />
        </mesh>
        {/* Iconic Curved Sharp Bronze Bull Horns! */}
        {[-0.36, 0.36].map((hz, i) => (
          <mesh key={i} position={[1.65, 1.48, hz]} rotation={[i === 0 ? -0.55 : 0.55, 0, -0.45]}>
            <coneGeometry args={[0.11, 0.82, 8]} />
            <meshStandardMaterial color="#78716c" metalness={0.85} roughness={0.25} />
          </mesh>
        ))}
        {/* Four sturdy muscular bull legs planted on pedestal */}
        {[
          [-0.85, 0.52, -0.38],
          [-0.85, 0.52, 0.38],
          [0.72, 0.52, -0.42],
          [0.95, 0.52, 0.42],
        ].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} rotation={[0, 0, i === 3 ? -0.22 : 0.08]} castShadow>
            <capsuleGeometry args={[0.18, 0.78, 6, 10]} />
            <meshStandardMaterial color="#364f41" metalness={0.78} roughness={0.32} />
          </mesh>
        ))}
        {/* Tail */}
        <mesh position={[-1.25, 0.95, 0]} rotation={[0, 0, 0.45]}>
          <cylinderGeometry args={[0.05, 0.08, 0.9, 8]} />
          <meshStandardMaterial color="#364f41" metalness={0.78} roughness={0.32} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * ACT 2 WORLD — RAINY NIGHT KADIKÖY BOĞA MEYDANI & BAĞDAT CADDESİ (WITH FADING STADIUM FLOODLIGHTS!)
 */
export const KadikoyBullStreetV26: React.FC<{
  frame: number;
  fadeLightsProgress: number; // 0 = dim, 1 = stadium floodlights clicking OFF one by one!
}> = ({frame, fadeLightsProgress}) => {
  const asphaltTex = useMemo(() => makeAsphaltTex(), []);
  const bagdatTex = useMemo(() => makeStreetSignTex('BAĞDAT CADDESİ', '#0b1d4a', '#facc15'), []);

  const buildings = useMemo(
    () => [
      {x: -11.5, z: -4, w: 6.4, h: 11.5, d: 7.5, col: '#1e293b'},
      {x: -11.5, z: -13, w: 6.4, h: 13.0, d: 8.0, col: '#27272a'},
      {x: -11.5, z: 5, w: 6.4, h: 10.2, d: 7.0, col: '#1f2937'},
      {x: 11.5, z: -4, w: 6.4, h: 12.2, d: 7.5, col: '#1e293b'},
      {x: 11.5, z: -13, w: 6.4, h: 11.0, d: 8.0, col: '#27272a'},
      {x: 11.5, z: 5, w: 6.4, h: 10.8, d: 7.0, col: '#1f2937'},
    ],
    [],
  );

  return (
    <group>
      {/* Rainy Dark Night Kadıköy Sky Dome */}
      <mesh>
        <sphereGeometry args={[90, 24, 16]} />
        <meshBasicMaterial color="#060b18" side={THREE.BackSide} />
      </mesh>

      {/* Glossy Rain-Slicked Bağdat Caddesi Asphalt + Raised Sidewalks */}
      <mesh position={[0, -0.05, -2]} receiveShadow>
        <boxGeometry args={[16, 0.1, 56]} />
        <meshStandardMaterial map={asphaltTex} roughness={0.28} metalness={0.18} />
      </mesh>
      {[-11.5, 11.5].map((sx, i) => (
        <mesh key={i} position={[sx, 0.08, -2]} receiveShadow>
          <boxGeometry args={[7.4, 0.24, 56]} />
          <meshStandardMaterial color="#334155" roughness={0.65} />
        </mesh>
      ))}

      {/* Iconic Kadıköy Bronze Bull Statue Centerpiece! */}
      <KadikoyBullStatue3D position={[0, 0, -6.2]} scale={1.08} />

      {/* Glowing "BAĞDAT CADDESİ" Street Sign Pole */}
      <group position={[-6.8, 0, -2.6]} rotation={[0, 0.3, 0]}>
        <mesh position={[0, 2.4, 0]}><cylinderGeometry args={[0.09, 0.11, 4.8, 10]} /><meshStandardMaterial color="#475569" metalness={0.7} /></mesh>
        <mesh position={[0.9, 4.3, 0]}>
          <boxGeometry args={[2.7, 0.72, 0.12]} />
          <meshStandardMaterial color="#0b1d4a" />
        </mesh>
        <mesh position={[0.9, 4.3, 0.075]}>
          <planeGeometry args={[2.55, 0.62]} />
          <meshStandardMaterial map={bagdatTex} emissiveMap={bagdatTex} emissive="#ffffff" emissiveIntensity={0.8} />
        </mesh>
      </group>

      {/* Warm Kadıköy Apartment & Cafe Facades with Glowing Lit Windows */}
      {buildings.map((b, bi) => (
        <group key={bi} position={[b.x, b.h / 2, b.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={b.col} roughness={0.82} />
          </mesh>
          {/* Glowing apartment windows facing the street */}
          {[0, 1, 2].map((row) =>
            [-1.6, 1.6].map((wz, wi) => (
              <mesh
                key={`${row}_${wi}`}
                position={[b.x < 0 ? b.w / 2 + 0.05 : -b.w / 2 - 0.05, -2.5 + row * 2.8, wz]}
                rotation={[0, b.x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
              >
                <planeGeometry args={[1.6, 1.4]} />
                <meshStandardMaterial
                  color="#fef3c7"
                  emissive="#f59e0b"
                  emissiveIntensity={(bi + row + wi) % 3 === 0 ? 0.15 : 0.85}
                />
              </mesh>
            )),
          )}
        </group>
      ))}

      {/* Vintage Warm Street Lamps lining Bağdat Caddesi */}
      {[[-7.2, -10], [7.2, -10], [-7.2, 2.5], [7.2, 2.5]].map(([lx, lz], i) => (
        <group key={i} position={[lx, 0, lz]}>
          <mesh position={[0, 3.4, 0]}><cylinderGeometry args={[0.09, 0.14, 6.8, 10]} /><meshStandardMaterial color="#1e293b" metalness={0.75} /></mesh>
          <mesh position={[0, 6.9, 0]}>
            <sphereGeometry args={[0.38, 12, 10]} />
            <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={1.9} />
          </mesh>
        </group>
      ))}

      {/* Distant Chobani Stadyumu Silhouette & 4 Floodlights CLICKING OFF One By One! */}
      <group position={[0, 0, -25]}>
        <mesh position={[0, 4.5, 0]}>
          <cylinderGeometry args={[16, 17, 9, 32, 1, true]} />
          <meshStandardMaterial color="#0b1530" roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
        {[-12, -4, 4, 12].map((fx, i) => {
          const isOff = fadeLightsProgress > 0.18 + i * 0.2;
          return (
            <group key={i} position={[fx, 0, -2]}>
              <mesh position={[0, 8.5, 0]}><cylinderGeometry args={[0.3, 0.45, 17, 8]} /><meshStandardMaterial color="#334155" /></mesh>
              <mesh position={[0, 17.2, 0.4]}>
                <boxGeometry args={[3.2, 1.5, 0.4]} />
                <meshStandardMaterial
                  color={isOff ? '#1e293b' : '#fffbeb'}
                  emissive={isOff ? '#000000' : '#fef08a'}
                  emissiveIntensity={isOff ? 0 : 2.1}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Dropped Yellow-Navy Scarf on the wet rain street */}
      <mesh position={[1.4, 0.03, 0.8]} rotation={[-Math.PI / 2, 0, 0.5]}>
        <planeGeometry args={[1.4, 0.34]} />
        <meshStandardMaterial color="#facc15" roughness={0.75} />
      </mesh>

      <ManchesterRain3D frame={frame} intensity={0.95} />
    </group>
  );
};

/**
 * ACT 3B — EMERGENCY CONGRESS PRESS PODIUM + FLASHING CAMERAS + "YÖNETİM İSTİFA!" PROTEST PLACARD!
 */
export const EmergencyPressPodium3D: React.FC<{
  frame: number;
  position?: [number, number, number];
}> = ({frame, position = [0, 0, -1.6]}) => {
  const t = frame / 60;
  const congressTex = useMemo(
    () => makeCanvasBanner('OLAĞANÜSTÜ KONGRE', 'YÖNETİM İSTİFA  •  ACİL TOPLANTI', '#0b1d4a', '#450a0a', '#ef4444', '#facc15', '#ffffff'),
    [],
  );
  const protestTex = useMemo(() => makeStreetSignTex('YÖNETİM İSTİFA!', '#dc2626', '#fef08a'), []);
  return (
    <group position={position}>
      {/* Glossy Press Conference Backdrop Wall */}
      <mesh position={[0, 4.6, -3.2]}>
        <boxGeometry args={[13.5, 8.8, 0.4]} />
        <meshStandardMaterial color="#0b1530" roughness={0.5} />
      </mesh>
      <mesh position={[0, 5.4, -2.95]}>
        <planeGeometry args={[11.2, 3.4]} />
        <meshStandardMaterial map={congressTex} emissiveMap={congressTex} emissive="#ffffff" emissiveIntensity={0.85} />
      </mesh>

      {/* Dark Navy Wooden Press Podium + 4 Broadcast Microphones */}
      <group position={[0, 0, 1.35]}>
        <mesh position={[0, 1.25, 0]} castShadow>
          <boxGeometry args={[1.85, 2.5, 1.15]} />
          <meshStandardMaterial color="#0f2964" roughness={0.35} metalness={0.25} />
        </mesh>
        <mesh position={[0, 2.55, 0.05]}>
          <boxGeometry args={[2.05, 0.14, 1.3]} />
          <meshStandardMaterial color="#facc15" roughness={0.3} metalness={0.5} />
        </mesh>
        {[-0.55, -0.18, 0.18, 0.55].map((mx, i) => (
          <group key={i} position={[mx, 2.82, 0.25]} rotation={[0.35, 0, 0]}>
            <mesh><cylinderGeometry args={[0.025, 0.025, 0.48, 8]} /><meshStandardMaterial color="#111827" /></mesh>
            <mesh position={[0, 0.26, 0]}>
              <sphereGeometry args={[0.095, 10, 8]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#ef4444' : '#facc15'} roughness={0.6} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Paparazzi Press Camera Flashes popping from the front! */}
      {[-3.2, -1.2, 1.4, 3.4].map((fx, i) => {
        const flashOn = Math.sin(t * 16 + i * 2.1) > 0.84;
        if (!flashOn) return null;
        return (
          <mesh key={i} position={[fx, 2.4 + (i % 2) * 0.8, 4.4]}>
            <sphereGeometry args={[0.45, 10, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        );
      })}

      {/* Protesting Fan "YÖNETİM İSTİFA!" Placards bobbing on left & right sides! */}
      {[-3.6, 3.6].map((px, i) => (
        <group
          key={i}
          position={[px, 2.8 + Math.abs(Math.sin(t * 8 + i)) * 0.35, -0.4]}
          rotation={[0, i === 0 ? 0.22 : -0.22, Math.sin(t * 6 + i) * 0.08]}
        >
          <mesh position={[0, -1.2, 0]}><cylinderGeometry args={[0.05, 0.05, 2.4, 8]} /><meshStandardMaterial color="#78350f" /></mesh>
          <mesh><boxGeometry args={[2.8, 0.88, 0.1]} /><meshStandardMaterial color="#dc2626" /></mesh>
          <mesh position={[0, 0, 0.065]}>
            <planeGeometry args={[2.65, 0.78]} />
            <meshStandardMaterial map={protestTex} emissiveMap={protestTex} emissive="#ffffff" emissiveIntensity={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * ACT 4 SHOWSTOPPER — EUROPEAN TRANSFER JERSEY-SWAP RUNWAY STAGE (PSG / CHELSEA / INTER!)
 */
export const TransferSwapStageV26: React.FC<{
  frame: number;
  club: 'psg' | 'chelsea' | 'inter';
  morphed: boolean;
}> = ({frame, club, morphed}) => {
  const t = frame / 60;
  const psgTex = useMemo(() => makeCanvasBanner('PARIS SAINT-GERMAIN', 'LIGUE 1  •  RESMİ TRANSFER', '#0b1d4a', '#7f1d1d', '#ef4444', '#ffffff', '#facc15'), []);
  const chelseaTex = useMemo(() => makeCanvasBanner('CHELSEA FC', 'PREMIER LİG  •  RESMİ TRANSFER', '#034694', '#0f172a', '#38bdf8', '#ffffff', '#facc15'), []);
  const interTex = useMemo(() => makeCanvasBanner('INTER MILAN', 'SERIE A  •  RESMİ TRANSFER', '#09090b', '#1d4ed8', '#facc15', '#facc15', '#ffffff'), []);
  const fbTex = useMemo(() => makeCanvasBanner('SERBEST KALMA AKTİF!', 'TRANSFER DEPREMİ BAŞLADI', '#0b1d4a', '#1e293b', '#facc15', '#facc15', '#ef4444'), []);

  const accent = club === 'psg' ? '#ef4444' : club === 'chelsea' ? '#38bdf8' : '#3b82f6';
  const activeTex = !morphed ? fbTex : club === 'psg' ? psgTex : club === 'chelsea' ? chelseaTex : interTex;

  return (
    <group>
      {/* Sleek Dark Futuristic Transfer Tunnel Sky */}
      <mesh>
        <sphereGeometry args={[90, 24, 16]} />
        <meshBasicMaterial color="#050814" side={THREE.BackSide} />
      </mesh>

      {/* Reflective Glossy Dark Marble Transfer Runway Floor */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[32, 0.1, 32]} />
        <meshStandardMaterial color="#0f172a" roughness={0.22} metalness={0.55} />
      </mesh>

      {/* Glowing Holographic Circular Jersey-Morph Pad directly beneath the player! */}
      <group position={[0, 0.04, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.65, 2.15, 36]} />
          <meshBasicMaterial color={morphed ? accent : '#facc15'} transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, t * 2.5]}>
          <ringGeometry args={[2.45, 2.65, 6]} />
          <meshBasicMaterial color={morphed ? '#ffffff' : '#facc15'} transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
        {/* Rising energy rings pulsing upward around the player during transformation */}
        {[0, 1, 2].map((ri) => {
          const p = (t * 1.8 + ri * 0.33) % 1;
          return (
            <mesh key={ri} position={[0, p * 4.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.95 - p * 0.45, 0.045, 8, 28]} />
              <meshBasicMaterial
                color={morphed ? accent : '#facc15'}
                transparent
                opacity={(1 - p) * 0.65}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          );
        })}
      </group>

      {/* Giant Glowing Club Reveal LED Arch Wall Behind Player! */}
      <group position={[0, 5.2, -5.8]}>
        <mesh>
          <boxGeometry args={[11.2, 4.1, 0.5]} />
          <meshStandardMaterial color="#090d1a" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.3]}>
          <planeGeometry args={[10.5, 3.45]} />
          <meshStandardMaterial map={activeTex} emissiveMap={activeTex} emissive="#ffffff" emissiveIntensity={0.95} />
        </mesh>
      </group>

      {/* Glowing Side Neon Pillars framing the Transfer Runway */}
      {[-4.8, 4.8].map((px, i) => (
        <group key={i} position={[px, 4.5, -3.5]}>
          <mesh>
            <boxGeometry args={[0.35, 9.2, 0.35]} />
            <meshStandardMaterial color={morphed ? accent : '#facc15'} emissive={morphed ? accent : '#facc15'} emissiveIntensity={1.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
