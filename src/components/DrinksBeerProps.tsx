import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {useRobloxPBRSurface} from '../materials/PBRSurfacePack';
import {BowtiePigeon3D} from './TimeSpeedProps';

function hash01(seed: number): number {
  const n = Math.sin(seed * 12.9898 + 78.233) * 43758.5453123;
  return n - Math.floor(n);
}

const textTexCache = new Map<string, THREE.CanvasTexture>();
function useSignTexture(
  key: string,
  bg: string,
  border: string,
  lines: {text: string; color: string; size: number; y: number}[],
  w = 512,
  h = 256,
): THREE.CanvasTexture {
  return useMemo(() => {
    const existing = textTexCache.get(key);
    if (existing) return existing;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = border;
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const l of lines) {
      ctx.font = `900 ${l.size}px Arial Black, system-ui, sans-serif`;
      ctx.fillStyle = l.color;
      ctx.fillText(l.text, w / 2, l.y);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    textTexCache.set(key, tex);
    return tex;
  }, [key, bg, border, w, h]);
}

/* ============================================================================
 * 1. Crystal-Blue H2O Water Bottle
 * ========================================================================== */
export const WaterBottle3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const labelTex = useSignTexture(
    'h2o_label',
    '#e0f2fe',
    '#0284c7',
    [{text: 'H2O', color: '#0369a1', size: 110, y: 128}],
    256,
    256,
  );
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.78, 12]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.78} roughness={0.12} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.42, 0.225]}>
        <planeGeometry args={[0.3, 0.3]} />
        <meshStandardMaterial map={labelTex} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.88, 0]}>
        <cylinderGeometry args={[0.1, 0.16, 0.16, 10]} />
        <meshStandardMaterial color="#7dd3fc" transparent opacity={0.85} roughness={0.15} />
      </mesh>
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.12, 10]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>
    </group>
  );
};

/* ============================================================================
 * 2. Frothy Amber Beer Mug + Optional Rising Hiccup Bubbles
 * ========================================================================== */
export const FrothyMug3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  bubbles?: boolean;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, bubbles = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Golden amber mug body */}
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.32, 0.28, 0.82, 14]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.18} metalness={0.08} />
      </mesh>
      {/* Glass handle */}
      <mesh position={[0.36, 0.46, 0]}>
        <torusGeometry args={[0.2, 0.055, 8, 14]} />
        <meshStandardMaterial color="#fde68a" roughness={0.2} />
      </mesh>
      {/* Fluffy white foam top */}
      {[
        [0, 0.92, 0, 0.28],
        [-0.18, 0.88, 0.12, 0.19],
        [0.18, 0.89, -0.1, 0.2],
        [0.05, 0.87, -0.18, 0.18],
        [-0.12, 0.86, -0.14, 0.17],
      ].map(([x, y, z, r], idx) => (
        <mesh key={idx} position={[x, y, z]}>
          <sphereGeometry args={[r, 10, 8]} />
          <meshStandardMaterial color="#fffbeb" roughness={0.82} />
        </mesh>
      ))}
      {bubbles &&
        [0, 1, 2, 3].map((b) => {
          const prog = (t * 0.9 + b * 0.25) % 1;
          return (
            <mesh
              key={b}
              position={[Math.sin(t * 3 + b * 2) * 0.28, 1.15 + prog * 1.9, Math.cos(t * 2 + b) * 0.2]}
              scale={0.7 + prog * 0.45}
            >
              <sphereGeometry args={[0.11, 10, 8]} />
              <meshStandardMaterial color="#fef08a" transparent opacity={0.68 * (1 - prog)} roughness={0.1} />
            </mesh>
          );
        })}
    </group>
  );
};

/* ============================================================================
 * 3. Chad's Keg-Powered Red Blocky Supercar (Scene 2)
 * ========================================================================== */
export const KegSupercar3D: React.FC<{position?: [number, number, number]; rotationY?: number}> = ({
  position = [0, 0, 0],
  rotationY = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const woodPBR = useRobloxPBRSurface('woodPlanks', '#8f562b', 2, 2);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Chassis */}
      <mesh position={[0, 0.95, 0]}>
        <boxGeometry args={[3.4, 1.0, 6.2]} />
        <meshStandardMaterial color="#dc2626" roughness={0.22} metalness={0.45} />
      </mesh>
      {/* Cabin */}
      <mesh position={[0, 1.85, -0.55]}>
        <boxGeometry args={[2.8, 0.95, 2.7]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.25} metalness={0.4} />
      </mesh>
      {/* Tinted windshield */}
      <mesh position={[0, 1.88, 0.82]} rotation={[-0.25, 0, 0]}>
        <boxGeometry args={[2.6, 0.78, 0.12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.7} />
      </mesh>
      {/* Rear racing spoiler */}
      <mesh position={[0, 1.75, -2.9]}>
        <boxGeometry args={[3.3, 0.14, 0.55]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.5} />
      </mesh>
      {/* Glowing headlights */}
      {[-1.15, 1.15].map((hx, idx) => (
        <mesh key={idx} position={[hx, 1.0, 3.12]}>
          <boxGeometry args={[0.7, 0.32, 0.08]} />
          <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={1.6} />
        </mesh>
      ))}
      {/* 4 Wheels cleanly grounded at y = 0 (radius 0.56 -> center y = 0.56) */}
      {[
        [-1.75, 0.56, 1.9],
        [1.75, 0.56, 1.9],
        [-1.75, 0.56, -1.9],
        [1.75, 0.56, -1.9],
      ].map(([wx, wy, wz], idx) => (
        <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.56, 0.56, 0.44, 14]} />
          <meshStandardMaterial color="#111827" roughness={0.8} />
        </mesh>
      ))}

      {/* GIANT WOODEN BEER KEG strapped on engine hood */}
      <group position={[0, 2.15, 1.85]} rotation={[0, 0, Math.PI / 2]}>
        <mesh>
          <cylinderGeometry args={[0.92, 0.92, 2.4, 16]} />
          <meshStandardMaterial {...woodPBR} />
        </mesh>
        {[-0.85, 0, 0.85].map((hy, i) => (
          <mesh key={i} position={[0, hy, 0]}>
            <cylinderGeometry args={[0.96, 0.96, 0.16, 16]} />
            <meshStandardMaterial color="#475569" metalness={0.75} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Golden brass tap + spraying foam fountain arcs */}
      <mesh position={[0, 3.18, 1.85]}>
        <cylinderGeometry args={[0.12, 0.15, 0.45, 10]} />
        <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.2} />
      </mesh>
      {Array.from({length: 12}, (_, i) => {
        const prog = (t * 1.6 + i / 12) % 1;
        const angle = (i / 12) * Math.PI * 2 + t * 2;
        const r = prog * 1.65;
        const y = 3.4 + prog * 3.1 - prog * prog * 2.5;
        return (
          <mesh key={i} position={[Math.cos(angle) * r, y, 1.85 + Math.sin(angle) * r]}>
            <sphereGeometry args={[0.16 + (1 - prog) * 0.1, 8, 8]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#fffbeb' : '#fbbf24'} roughness={0.6} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ============================================================================
 * 4. Dave's Backyard Golden Foam Swimming Pool + Duck Floatie (Scene 3)
 * ========================================================================== */
export const FoamSwimmingPool3D: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const deckPBR = useRobloxPBRSurface('woodPlanks', '#a87447', 5, 5);

  const foamBlobs = useMemo(
    () =>
      Array.from({length: 28}, (_, i) => ({
        x: (hash01(i * 11 + 1) - 0.5) * 8.4,
        z: (hash01(i * 11 + 2) - 0.5) * 6.4,
        r: 0.42 + hash01(i * 11 + 3) * 0.55,
        phase: hash01(i * 11 + 4) * Math.PI * 2,
      })),
    [],
  );

  return (
    <group>
      {/* Surrounding backyard wood deck */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial {...deckPBR} />
      </mesh>
      {/* Pool coping border */}
      <mesh position={[0, 0.22, -3.5]}>
        <boxGeometry args={[9.4, 0.44, 0.6]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.22, 3.5]}>
        <boxGeometry args={[9.4, 0.44, 0.6]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
      </mesh>
      <mesh position={[-4.6, 0.22, 0]}>
        <boxGeometry args={[0.6, 0.44, 7.6]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
      </mesh>
      <mesh position={[4.6, 0.22, 0]}>
        <boxGeometry args={[0.6, 0.44, 7.6]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
      </mesh>
      {/* Golden bubbly liquid surface (opaque & raised cleanly to hide submerged legs!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.62, 0]}>
        <planeGeometry args={[8.8, 6.8]} />
        <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.22} roughness={0.18} />
      </mesh>
      {/* Animated overflowing foam clouds */}
      {foamBlobs.map((b, idx) => (
        <mesh
          key={idx}
          position={[b.x, 0.72 + Math.sin(t * 2.5 + b.phase) * 0.12, b.z]}
        >
          <sphereGeometry args={[b.r, 10, 8]} />
          <meshStandardMaterial color="#fffbeb" roughness={0.85} />
        </mesh>
      ))}
      {/* Yellow blocky Duck Floatie centered around Dave */}
      <group position={[0, 1.35 + Math.sin(t * 2.4) * 0.12, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.38, 0.36, 10, 20]} />
          <meshStandardMaterial color="#facc15" roughness={0.32} />
        </mesh>
        {/* Duck head on front */}
        <mesh position={[0, 0.48, 1.48]}>
          <boxGeometry args={[0.65, 0.65, 0.65]} />
          <meshStandardMaterial color="#facc15" roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.42, 1.9]}>
          <boxGeometry args={[0.38, 0.2, 0.32]} />
          <meshStandardMaterial color="#f97316" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
};

/* ============================================================================
 * 5. Mayor Barnaby's Skyscraper-Sized Glass Mug Podium (Scene 4)
 * ========================================================================== */
export const GiantMugPodium3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => {
  const marblePBR = useRobloxPBRSurface('polishedMarble', '#e2e8f0', 4, 4);
  const signTex = useSignTexture(
    'mayor_mug_sign',
    '#78350f',
    '#facc15',
    [
      {text: 'TOWN HALL', color: '#fef08a', size: 68, y: 92},
      {text: 'MAYOR PODIUM', color: '#ffffff', size: 54, y: 174},
    ],
  );

  return (
    <group position={position}>
      {/* Marble Town Hall Steps */}
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[14, 0.5, 9]} />
        <meshStandardMaterial {...marblePBR} />
      </mesh>
      {/* Giant Translucent Glass Beer Mug (height 3.15 so Mayor's chest/head clearly pop above!) */}
      <mesh position={[0, 1.9, 0]}>
        <cylinderGeometry args={[2.05, 1.9, 2.85, 24, 1, true]} />
        <meshStandardMaterial
          color="#fef3c7"
          transparent
          opacity={0.42}
          roughness={0.1}
          metalness={0.15}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Golden liquid inside lower half */}
      <mesh position={[0, 1.55, 0]}>
        <cylinderGeometry args={[1.88, 1.78, 2.0, 20]} />
        <meshStandardMaterial color="#f59e0b" transparent opacity={0.76} roughness={0.2} />
      </mesh>
      {/* Giant glass handle on right */}
      <mesh position={[2.35, 1.9, 0]}>
        <torusGeometry args={[0.92, 0.24, 10, 18]} />
        <meshStandardMaterial color="#fde68a" transparent opacity={0.68} roughness={0.15} />
      </mesh>
      {/* Thick white foam ring around top rim */}
      {Array.from({length: 14}, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 1.95, 3.32, Math.sin(a) * 1.95]}>
            <sphereGeometry args={[0.42, 10, 8]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.85} />
          </mesh>
        );
      })}
      {/* Podium plaque on front of mug */}
      <mesh position={[0, 2.05, 2.08]}>
        <boxGeometry args={[2.5, 1.15, 0.1]} />
        <meshStandardMaterial map={signTex} roughness={0.4} />
      </mesh>
      {/* Golden microphone clipped cleanly on front rim */}
      <group position={[0, 3.55, 1.75]}>
        <mesh position={[0, 0.35, -0.15]} rotation={[-0.4, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.85, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.78, -0.35]}>
          <sphereGeometry args={[0.16, 12, 10]} />
          <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
};

/* ============================================================================
 * 6. Orbit Satellite + Clouds (Scene 5 — Grandma Rose Orbit)
 * ========================================================================== */
export const OrbitSatellite3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);

  return (
    <group position={position} rotation={[0.25, t * 0.6, 0.15]}>
      {/* Gold foil core */}
      <mesh>
        <boxGeometry args={[1.1, 1.1, 1.1]} />
        <meshStandardMaterial color="#eab308" metalness={0.82} roughness={0.22} />
      </mesh>
      {/* Solar wing panels */}
      <mesh position={[-2.1, 0, 0]}>
        <boxGeometry args={[2.8, 0.08, 1.15]} />
        <meshStandardMaterial color="#1d4ed8" emissive="#2563eb" emissiveIntensity={0.45} metalness={0.6} roughness={0.2} />
      </mesh>
      <mesh position={[2.1, 0, 0]}>
        <boxGeometry args={[2.8, 0.08, 1.15]} />
        <meshStandardMaterial color="#1d4ed8" emissive="#2563eb" emissiveIntensity={0.45} metalness={0.6} roughness={0.2} />
      </mesh>
      {/* Antenna dish */}
      <mesh position={[0, 0.78, 0]}>
        <coneGeometry args={[0.5, 0.35, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.25} />
      </mesh>
    </group>
  );
};

/* ============================================================================
 * 7. Holographic Quantum Math Board + Spinning Rubik's Cube (Scene 6)
 * ========================================================================== */
export const QuantumHoloBoard3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);

  const holoTex = useSignTexture(
    'quantum_holo_board_v2',
    '#041a2b',
    '#22d3ee',
    [
      {text: 'E = mc²   •   IQ: 999', color: '#ffffff', size: 48, y: 74},
      {text: '∫ H2O dt = ∞ CLARITY', color: '#fde047', size: 44, y: 146},
      {text: 'ZERO HANGOVER LOCKED IN', color: '#4ade80', size: 32, y: 210},
    ],
    640,
    260,
  );

  const cubeColors = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#f97316', '#f8fafc'];

  return (
    <group position={position}>
      {/* Floating high-contrast holographic board positioned cleanly above Protagonist's head */}
      <mesh position={[0, 6.0 + Math.sin(t * 2.5) * 0.12, -1.7]}>
        <boxGeometry args={[6.6, 2.7, 0.12]} />
        <meshStandardMaterial
          map={holoTex}
          emissive="#0ea5e9"
          emissiveIntensity={0.22}
          roughness={0.35}
        />
      </mesh>
      {/* Floating self-solving colorful Rubik's Cube */}
      <group
        position={[2.7, 3.2 + Math.sin(t * 3.2) * 0.25, 0.5]}
        rotation={[t * 2.4, t * 3.1, t * 1.4]}
      >
        {[-0.26, 0.26].map((cx, ix) =>
          [-0.26, 0.26].map((cy, iy) =>
            [-0.26, 0.26].map((cz, iz) => (
              <mesh key={`${ix}_${iy}_${iz}`} position={[cx, cy, cz]}>
                <boxGeometry args={[0.46, 0.46, 0.46]} />
                <meshStandardMaterial color={cubeColors[(ix * 4 + iy * 2 + iz) % cubeColors.length]} roughness={0.28} />
              </mesh>
            )),
          ),
        )}
      </group>
    </group>
  );
};

/* ============================================================================
 * 8. STONKS Chart Monitor + Mini Keyboard for Bowtie Pigeon (Scene 7)
 * ========================================================================== */
export const StonksSetup3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => {
  const stonksTex = useMemo(() => {
    const key = 'stonks_chart_canvas';
    const existing = textTexCache.get(key);
    if (existing) return existing;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, 500, 308);
    // Grid lines
    ctx.strokeStyle = 'rgba(34,197,94,0.22)';
    ctx.lineWidth = 2;
    for (let y = 60; y < 280; y += 50) {
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(492, y);
      ctx.stroke();
    }
    // Rising green rocket line
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(35, 275);
    ctx.lineTo(130, 240);
    ctx.lineTo(200, 255);
    ctx.lineTo(310, 145);
    ctx.lineTo(380, 165);
    ctx.lineTo(465, 52);
    ctx.stroke();
    ctx.fillStyle = '#4ade80';
    ctx.font = '900 54px Arial Black, sans-serif';
    ctx.fillText('STONKS ↑ +999%', 32, 74);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    textTexCache.set(key, tex);
    return tex;
  }, []);

  return (
    <group position={position}>
      {/* Giant Trading Screen raised cleanly above shoulders so STONKS is 100% unobstructed */}
      <mesh position={[0, 4.65, -1.75]}>
        <boxGeometry args={[5.8, 3.35, 0.22]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[0, 4.65, -1.61]}>
        <planeGeometry args={[5.4, 3.0]} />
        <meshStandardMaterial map={stonksTex} emissive="#22c55e" emissiveIntensity={0.35} />
      </mesh>
      {/* Trading desk */}
      <mesh position={[0, 1.35, 0.2]}>
        <boxGeometry args={[5.8, 0.26, 2.2]} />
        <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.3} />
      </mesh>
      {[-2.5, 2.5].map((lx, i) => (
        <mesh key={i} position={[lx, 0.65, 0.2]}>
          <boxGeometry args={[0.28, 1.3, 1.9]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
      ))}
      {/* Mini Keyboard in front of Pigeon */}
      <mesh position={[1.15, 1.54, 0.55]}>
        <boxGeometry args={[1.35, 0.1, 0.52]} />
        <meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={0.35} />
      </mesh>
    </group>
  );
};

/* ============================================================================
 * 9. Giant "DRINK WATER" Billboard (Scene 9 — Chad Crash)
 * ========================================================================== */
export const DrinkWaterBillboard3D: React.FC<{
  position?: [number, number, number];
  cracked?: boolean;
}> = ({position = [0, 0, -6], cracked = false}) => {
  const boardTex = useSignTexture(
    cracked ? 'billboard_water_cracked' : 'billboard_water_clean',
    '#0284c7',
    '#fef08a',
    cracked
      ? [
          {text: 'DRINK WATER', color: '#ffffff', size: 78, y: 92},
          {text: 'CHAD: DIZZY ★', color: '#fde047', size: 62, y: 184},
        ]
      : [
          {text: 'DRINK WATER', color: '#ffffff', size: 84, y: 100},
          {text: '100% PURE H2O', color: '#bae6fd', size: 52, y: 182},
        ],
    640,
    260,
  );

  return (
    <group position={position}>
      {/* Steel support poles */}
      {[-3.2, 3.2].map((px, i) => (
        <mesh key={i} position={[px, 4.4, -0.25]}>
          <cylinderGeometry args={[0.25, 0.3, 8.8, 10]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
      {/* Billboard frame */}
      <mesh position={[0, 7.6, 0]}>
        <boxGeometry args={[9.4, 4.1, 0.42]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 7.6, 0.24]}>
        <planeGeometry args={[8.9, 3.65]} />
        <meshStandardMaterial map={boardTex} emissive="#38bdf8" emissiveIntensity={0.22} />
      </mesh>
    </group>
  );
};

/* ============================================================================
 * 10. Crystal-Blue Ice-Water Town Fountain (Scene 10)
 * ========================================================================== */
export const IceWaterFountain3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, -4.5],
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const marblePBR = useRobloxPBRSurface('polishedMarble', '#f1f5f9', 3, 3);

  return (
    <group position={position}>
      {/* Outer marble basin */}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[3.4, 3.6, 1.1, 20]} />
        <meshStandardMaterial {...marblePBR} />
      </mesh>
      {/* Sparkling blue pool surface */}
      <mesh position={[0, 1.12, 0]}>
        <cylinderGeometry args={[3.05, 3.05, 0.08, 20]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.45} roughness={0.12} />
      </mesh>
      {/* Center tiered pillar */}
      <mesh position={[0, 3.0, 0]}>
        <cylinderGeometry args={[0.58, 0.9, 4.0, 14]} />
        <meshStandardMaterial {...marblePBR} />
      </mesh>
      <mesh position={[0, 4.8, 0]}>
        <cylinderGeometry args={[1.65, 0.65, 0.6, 16]} />
        <meshStandardMaterial {...marblePBR} />
      </mesh>
      {/* Tall sparkling central ice-water plume + smooth arched water spheres */}
      <mesh position={[0, 6.2, 0]}>
        <cylinderGeometry args={[0.26, 0.44, 2.9, 14]} />
        <meshStandardMaterial color="#7dd3fc" emissive="#38bdf8" emissiveIntensity={0.75} transparent opacity={0.78} roughness={0.08} />
      </mesh>
      <mesh position={[0, 7.75, 0]}>
        <sphereGeometry args={[0.65, 14, 12]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={0.8} transparent opacity={0.86} roughness={0.08} />
      </mesh>
      {Array.from({length: 28}, (_, i) => {
        const prog = (t * 1.45 + i / 28) % 1;
        const a = (i / 28) * Math.PI * 2;
        const r = prog * 3.35;
        const y = 7.4 + prog * 3.2 - prog * prog * 6.8;
        return (
          <mesh key={i} position={[Math.cos(a) * r, Math.max(1.2, y), Math.sin(a) * r]}>
            <sphereGeometry args={[0.19 + (1 - prog) * 0.08, 10, 8]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#7dd3fc' : '#f0f9ff'}
              emissive="#38bdf8"
              emissiveIntensity={0.85}
              transparent
              opacity={0.88}
              roughness={0.08}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/* ============================================================================
 * 11. Cratered Moon Landscape + Glowing Earth in Space (Scenes 12 & 13)
 * ========================================================================== */
export const MoonLandscape3D: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / Math.max(1, fps);

  const stars = useMemo(
    () =>
      Array.from({length: 65}, (_, i) => ({
        x: (hash01(i * 19 + 1) - 0.5) * 44,
        y: 3 + hash01(i * 19 + 2) * 28,
        z: -16 - hash01(i * 19 + 3) * 24,
        r: 0.06 + hash01(i * 19 + 4) * 0.09,
      })),
    [],
  );

  return (
    <group>
      {/* Moon cratered ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.95} />
      </mesh>
      {/* Moon craters */}
      {[
        [-4.2, 0.08, -3.0, 1.7],
        [4.8, 0.08, -5.2, 2.2],
        [-1.8, 0.08, -8.5, 2.5],
        [3.1, 0.08, 1.5, 1.1],
      ].map(([cx, cy, cz, r], i) => (
        <mesh key={i} position={[cx, cy, cz]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.16, 8, 18]} />
          <meshStandardMaterial color="#64748b" roughness={0.95} />
        </mesh>
      ))}
      {/* Glowing Blue Earth floating in black space sky */}
      <group position={[4.2, 10.5, -18]} rotation={[0.2, t * 0.25, 0.1]}>
        <mesh>
          <sphereGeometry args={[3.4, 24, 20]} />
          <meshStandardMaterial color="#2563eb" emissive="#1d4ed8" emissiveIntensity={0.45} roughness={0.45} />
        </mesh>
        {/* Stylized green continent patches */}
        <mesh position={[-0.9, 0.8, 2.85]}>
          <boxGeometry args={[1.8, 1.2, 0.9]} />
          <meshStandardMaterial color="#22c55e" roughness={0.7} />
        </mesh>
        <mesh position={[1.4, -0.6, 2.6]}>
          <boxGeometry args={[1.4, 1.6, 0.9]} />
          <meshStandardMaterial color="#16a34a" roughness={0.7} />
        </mesh>
        {/* Atmosphere glow halo */}
        <mesh scale={1.08}>
          <sphereGeometry args={[3.4, 20, 16]} />
          <meshBasicMaterial color="#60a5fa" transparent opacity={0.18} depthWrite={false} />
        </mesh>
      </group>
      {/* Starfield */}
      {stars.map((s, idx) => (
        <mesh key={idx} position={[s.x, s.y, s.z]}>
          <octahedronGeometry args={[s.r, 0]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
    </group>
  );
};

/* ============================================================================
 * 12. Astronaut Bowtie Pigeon (Moon Finale)
 * ========================================================================== */
export const AstronautBowtiePigeon3D: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
}> = ({position = [0, 0, 0], rotationY = 0, scale = 1.2}) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <BowtiePigeon3D position={[0, 0, 0]} scale={1} />
      {/* Translucent glossy astronaut helmet around pigeon head */}
      <mesh position={[0, 1.32, 0.35]}>
        <sphereGeometry args={[0.56, 18, 14]} />
        <meshStandardMaterial
          color="#e0f2fe"
          transparent
          opacity={0.34}
          roughness={0.08}
          metalness={0.2}
          depthWrite={false}
        />
      </mesh>
      {/* White space suit collar ring */}
      <mesh position={[0, 0.88, 0.35]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.38, 0.08, 8, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
    </group>
  );
};
