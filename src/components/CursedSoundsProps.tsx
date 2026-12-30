import React, {useMemo} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {BowtiePigeon3D} from './TimeSpeedProps';
import {useRobloxPBRSurface} from '../materials/PBRSurfacePack';

const canvasTexCache = new Map<string, THREE.CanvasTexture>();

function useCanvasSign(
  key: string,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  w = 512,
  h = 320,
): THREE.CanvasTexture {
  return useMemo(() => {
    const existing = canvasTexCache.get(key);
    if (existing) return existing;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    draw(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    canvasTexCache.set(key, tex);
    return tex;
  }, [key, w, h]);
}

/* ============================================================================
 * 1. Reusable Meme Mini-Props (Rubber Duck, Clown Horn, Golden Bell, Spring, Steel Pipe)
 * ========================================================================== */
export const RubberDuck3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh position={[0, 0.3, 0]}>
      <boxGeometry args={[0.68, 0.48, 0.92]} />
      <meshStandardMaterial color="#facc15" roughness={0.32} />
    </mesh>
    <mesh position={[0, 0.72, 0.28]}>
      <boxGeometry args={[0.5, 0.46, 0.5]} />
      <meshStandardMaterial color="#facc15" roughness={0.32} />
    </mesh>
    <mesh position={[0, 0.66, 0.62]}>
      <boxGeometry args={[0.32, 0.16, 0.28]} />
      <meshStandardMaterial color="#f97316" roughness={0.35} />
    </mesh>
    <mesh position={[-0.14, 0.8, 0.54]}>
      <boxGeometry args={[0.08, 0.08, 0.04]} />
      <meshBasicMaterial color="#0f172a" />
    </mesh>
    <mesh position={[0.14, 0.8, 0.54]}>
      <boxGeometry args={[0.08, 0.08, 0.04]} />
      <meshBasicMaterial color="#0f172a" />
    </mesh>
  </group>
);

export const ClownHorn3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh position={[-0.36, 0, 0]}>
      <sphereGeometry args={[0.3, 12, 10]} />
      <meshStandardMaterial color="#ef4444" roughness={0.35} />
    </mesh>
    <mesh position={[0.08, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <cylinderGeometry args={[0.09, 0.14, 0.62, 12]} />
      <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.2} />
    </mesh>
    <mesh position={[0.48, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <coneGeometry args={[0.34, 0.42, 14]} />
      <meshStandardMaterial color="#facc15" metalness={0.82} roughness={0.18} />
    </mesh>
  </group>
);

export const GoldenBell3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh position={[0, 0.45, 0]}>
      <cylinderGeometry args={[0.28, 0.64, 0.85, 16]} />
      <meshStandardMaterial color="#eab308" metalness={0.85} roughness={0.18} />
    </mesh>
    <mesh position={[0, 0.05, 0]}>
      <torusGeometry args={[0.64, 0.08, 8, 16]} />
      <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
    </mesh>
    <mesh position={[0, -0.02, 0]}>
      <sphereGeometry args={[0.18, 10, 8]} />
      <meshStandardMaterial color="#ca8a04" metalness={0.8} roughness={0.25} />
    </mesh>
  </group>
);

export const CoiledSpring3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh key={i} position={[0, i * 0.22, 0]} rotation={[Math.PI / 2 + 0.14, 0, 0]}>
        <torusGeometry args={[0.36, 0.075, 8, 16]} />
        <meshStandardMaterial color="#22c55e" metalness={0.65} roughness={0.25} />
      </mesh>
    ))}
  </group>
);

export const SteelPipe3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.22, 0.22, 2.8, 16]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.16} />
    </mesh>
    <mesh position={[-1.4, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <torusGeometry args={[0.22, 0.045, 8, 14]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
    </mesh>
    <mesh position={[1.4, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <torusGeometry args={[0.22, 0.045, 8, 14]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
    </mesh>
  </group>
);

export const FlyingSunglasses3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh position={[-0.36, 0, 0]}>
      <boxGeometry args={[0.52, 0.3, 0.08]} />
      <meshStandardMaterial color="#090d16" roughness={0.12} metalness={0.6} />
    </mesh>
    <mesh position={[0.36, 0, 0]}>
      <boxGeometry args={[0.52, 0.3, 0.08]} />
      <meshStandardMaterial color="#090d16" roughness={0.12} metalness={0.6} />
    </mesh>
    <mesh position={[0, 0.04, 0]}>
      <boxGeometry args={[0.24, 0.08, 0.08]} />
      <meshStandardMaterial color="#1e293b" roughness={0.25} />
    </mesh>
  </group>
);

/* ============================================================================
 * 2. Windows BSOD Crash Screen + Spinning Loading Wheel Eyes (Scene 3 — Rose)
 * ========================================================================== */
export const BsodCrashScreen3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 6.2, -0.4],
}) => {
  const frame = useCurrentFrame();
  const bsodTex = useCanvasSign('bsod_town_exe', (ctx, w, h) => {
    ctx.fillStyle = '#0050d8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 96px Consolas, monospace';
    ctx.fillText(':(', 36, 108);
    ctx.font = '900 38px Arial Black, sans-serif';
    ctx.fillText('TOWN.EXE CRASHED', 36, 178);
    ctx.font = '700 26px Consolas, monospace';
    ctx.fillStyle = '#dbeafe';
    ctx.fillText('STOP CODE: GRANDMA_ACHOO_0x00', 36, 232);
    ctx.fillText('REBOOTING WINDOWS XP... 0%', 36, 276);
  });

  return (
    <group position={[position[0], position[1] + Math.sin(frame * 0.08) * 0.12, position[2]]}>
      <mesh>
        <boxGeometry args={[4.8, 2.95, 0.14]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <planeGeometry args={[4.6, 2.75]} />
        <meshStandardMaterial map={bsodTex} emissive="#2563eb" emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
};

export const SpinningLoadingEyes3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 4.72, 0.62],
}) => {
  const frame = useCurrentFrame();
  const spin = -frame * 0.24;
  return (
    <group position={position}>
      {[-0.19, 0.19].map((ex, i) => (
        <group key={i} position={[ex, 0, 0]} rotation={[0, 0, spin]}>
          <mesh>
            <torusGeometry args={[0.115, 0.032, 8, 16, Math.PI * 1.45]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ============================================================================
 * 3. Glowing Microwave Window Mouth + Spinning Burrito (Scene 4 — Toby)
 * ========================================================================== */
export const MicrowaveMouth3D: React.FC<{position?: [number, number, number]; active?: boolean}> = ({
  position = [0, 4.18, 0.68],
  active = true,
}) => {
  const frame = useCurrentFrame();
  const glowPulse = active ? 0.85 + 0.15 * Math.sin(frame * 0.65) : 0;

  return (
    <group position={position}>
      {/* Dark microwave frame cleanly mounted on mouth */}
      <mesh>
        <boxGeometry args={[1.05, 0.62, 0.28]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.5} />
      </mesh>
      {/* Glowing warm yellow interior oven light */}
      <mesh position={[-0.08, 0, 0.12]}>
        <planeGeometry args={[0.74, 0.44]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#facc15"
          emissiveIntensity={active ? 1.8 * glowPulse : 0.1}
        />
      </mesh>
      {/* Mini digital keypad on right of microwave */}
      <mesh position={[0.38, 0.08, 0.15]}>
        <boxGeometry args={[0.14, 0.12, 0.02]} />
        <meshBasicMaterial color="#4ade80" />
      </mesh>
      {/* Spinning blocky burrito inside the glowing microwave window! */}
      <group position={[-0.08, -0.05, 0.22]} rotation={[0.18, frame * 0.22, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.12, 0.12, 0.44, 10]} />
          <meshStandardMaterial color="#d6b27c" roughness={0.8} />
        </mesh>
        <mesh position={[0.23, 0, 0]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial color="#dc2626" roughness={0.6} />
        </mesh>
        <mesh position={[-0.23, 0, 0]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial color="#22c55e" roughness={0.6} />
        </mesh>
      </group>
      {active && <pointLight position={[0, 0, 0.6]} color="#facc15" intensity={2.2 * glowPulse} distance={4.5} />}
    </group>
  );
};

/* ============================================================================
 * 4. Glowing Cyan Hover Energy Rings Underneath Shoes (Scenes 5, 6, 8, 10, 11)
 * ========================================================================== */
export const HoverAuraRings3D: React.FC<{
  position?: [number, number, number];
  intensity?: number;
}> = ({position = [0, 0, 0], intensity = 1}) => {
  const frame = useCurrentFrame();
  const pulse = 0.85 + 0.15 * Math.sin(frame * 0.24);
  const alpha = Math.max(0, Math.min(1, intensity));

  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, frame * 0.08]} position={[0, 0.14, 0]}>
        <ringGeometry args={[0.85, 1.25, 24]} />
        <meshBasicMaterial
          color="#22d3ee"
          transparent
          opacity={0.78 * pulse * alpha}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, -frame * 0.12]} position={[0, 0.36, 0]}>
        <ringGeometry args={[0.55, 0.82, 24]} />
        <meshBasicMaterial
          color="#67e8f9"
          transparent
          opacity={0.62 * pulse * alpha}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};

/* ============================================================================
 * 5. Grocery Floating Bread Basket + Exploding Bowling Pin Tower (Scene 6)
 * ========================================================================== */
export const GroceryBowlingTower3D: React.FC<{
  crashFrame: number;
  position?: [number, number, number];
  scale?: number;
}> = ({crashFrame, position = [2.2, 0, -0.8], scale = 1.35}) => {
  const frame = useCurrentFrame();
  const elapsed = Math.max(0, frame - crashFrame);
  const pins = useMemo(
    () => [
      {x: 0, y: 0, z: 0, vx: 0.08, vy: 0.18, vz: -0.05},
      {x: -0.65, y: 0, z: 0.2, vx: -0.18, vy: 0.22, vz: 0.08},
      {x: 0.65, y: 0, z: 0.2, vx: 0.2, vy: 0.24, vz: 0.05},
      {x: -0.32, y: 1.25, z: 0.1, vx: -0.14, vy: 0.28, vz: -0.12},
      {x: 0.32, y: 1.25, z: 0.1, vx: 0.16, vy: 0.26, vz: 0.12},
      {x: 0, y: 2.5, z: 0.1, vx: 0.04, vy: 0.34, vz: -0.16},
    ],
    [],
  );

  return (
    <group position={position} scale={scale}>
      {pins.map((p, idx) => {
        const px = p.x + elapsed * p.vx;
        const py = Math.max(0, p.y + elapsed * p.vy - 0.008 * elapsed * elapsed);
        const pz = p.z + elapsed * p.vz;
        const rx = elapsed * (idx % 2 === 0 ? 0.18 : -0.22);
        const rz = elapsed * (idx % 2 === 0 ? -0.15 : 0.19);
        return (
          <group key={idx} position={[px, py + 0.6, pz]} rotation={[rx, 0, rz]}>
            <mesh>
              <cylinderGeometry args={[0.16, 0.24, 1.2, 10]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.26, 0]}>
              <cylinderGeometry args={[0.18, 0.18, 0.18, 10]} />
              <meshStandardMaterial color="#ef4444" roughness={0.35} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* ============================================================================
 * 6. Park Chess Table + Clown-Nose Inflating Bowtie Pigeon (Scene 7)
 * ========================================================================== */
export const ClownNosePigeonChess3D: React.FC<{
  honkFrames: number[];
  position?: [number, number, number];
}> = ({honkFrames, position = [0, 0, 0]}) => {
  const frame = useCurrentFrame();
  const woodPBR = useRobloxPBRSurface('woodPlanks', '#8f5d38', 2, 2);

  // Inflate glossy red clown nose right on each *HONK!*
  let noseScale = 0.01;
  for (const hf of honkFrames) {
    const dt = frame - hf;
    if (dt >= 0 && dt < 36) {
      const pop = dt < 8 ? interpolate(dt, [0, 8], [0.01, 1.38]) : interpolate(dt, [8, 36], [1.38, 0.85]);
      noseScale = Math.max(noseScale, pop);
    }
  }
  const wingSlam = honkFrames.some((hf) => frame >= hf && frame < hf + 12) ? 0.24 : 0;

  return (
    <group position={position}>
      {/* Wooden park table */}
      <mesh position={[0, 1.45, 0]}>
        <boxGeometry args={[4.4, 0.24, 2.8]} />
        <meshStandardMaterial {...woodPBR} />
      </mesh>
      {[-1.8, 1.8].map((lx, i) => (
        <mesh key={i} position={[lx, 0.72, 0]}>
          <boxGeometry args={[0.28, 1.44, 2.2]} />
          <meshStandardMaterial {...woodPBR} />
        </mesh>
      ))}
      {/* Checkered Chessboard on top */}
      <group position={[0, 1.62, 0]}>
        {Array.from({length: 16}, (_, idx) => {
          const r = Math.floor(idx / 4);
          const c = idx % 4;
          return (
            <mesh key={idx} position={[(c - 1.5) * 0.56, 0, (r - 1.5) * 0.56]}>
              <boxGeometry args={[0.56, 0.08, 0.56]} />
              <meshStandardMaterial color={(r + c) % 2 === 0 ? '#f8fafc' : '#1e293b'} roughness={0.4} />
            </mesh>
          );
        })}
        {/* White King & Black Pieces */}
        <mesh position={[-0.45, 0.35, 0.28]}>
          <cylinderGeometry args={[0.14, 0.2, 0.62, 10]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} />
        </mesh>
        <mesh position={[0.45, 0.3, -0.25]}>
          <cylinderGeometry args={[0.14, 0.2, 0.52, 10]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} />
        </mesh>
      </group>

      {/* Bowtie Pigeon perched upright with red clown nose mathematically welded to exact beak tip [0, 1.18, 0.99] inside scale=1.35 */}
      <group position={[1.45, 1.58, 0]} rotation={[0, -Math.PI * 0.5, 0]} scale={1.35}>
        <BowtiePigeon3D scale={1} />
        <mesh position={[0, 1.18 + Math.sin(frame * 0.2) * 0.04 + wingSlam * 0.08, 1.0]} scale={noseScale}>
          <sphereGeometry args={[0.19, 14, 12]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.45} roughness={0.14} />
        </mesh>
      </group>
    </group>
  );
};

/* ============================================================================
 * 7. Oversized Rainbow Neon RGB Sneakers (Scenes 8 & 9 — Chad)
 * ========================================================================== */
export const RgbNeonSneakers3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => {
  const frame = useCurrentFrame();
  const hue = (frame * 6) % 360;
  const rgbColor = `hsl(${hue}, 95%, 58%)`;
  const rgbAlt = `hsl(${(hue + 140) % 360}, 95%, 58%)`;

  return (
    <group position={position}>
      {[-0.54, 0.54].map((sx, i) => (
        <group key={i} position={[sx, 0.34, 0.22]}>
          <mesh>
            <boxGeometry args={[1.18, 0.66, 1.58]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} />
          </mesh>
          {/* Glowing rainbow RGB sole strip */}
          <mesh position={[0, -0.26, 0]}>
            <boxGeometry args={[1.24, 0.18, 1.64]} />
            <meshStandardMaterial color={i === 0 ? rgbColor : rgbAlt} emissive={i === 0 ? rgbColor : rgbAlt} emissiveIntensity={2.0} />
          </mesh>
          {/* Neon laces stripe */}
          <mesh position={[0, 0.16, 0.52]}>
            <boxGeometry args={[0.85, 0.14, 0.58]} />
            <meshStandardMaterial color={i === 0 ? rgbAlt : rgbColor} emissive={i === 0 ? rgbAlt : rgbColor} emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ============================================================================
 * 8. Giant White-and-Gold Noise-Canceling Headphones (Scene 10 — Silent King)
 * ========================================================================== */
export const NoiseCancelHeadphones3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 4.5, 0],
}) => (
  <group position={position}>
    {/* Sleek white headband arch */}
    <mesh position={[0, 0.38, 0]}>
      <torusGeometry args={[0.72, 0.11, 10, 20, Math.PI]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.22} />
    </mesh>
    {/* Left & Right giant noise-canceling earcups */}
    {[-0.78, 0.78].map((ex, i) => (
      <group key={i} position={[ex, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh>
          <cylinderGeometry args={[0.38, 0.38, 0.26, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.2} />
        </mesh>
        <mesh position={[0, i === 0 ? -0.14 : 0.14, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.06, 14]} />
          <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    ))}
  </group>
);

/* ============================================================================
 * 9. Cursed Soundboard Volcano Eruption (Scene 12 — Every Sound At Once!)
 * ========================================================================== */
export const CursedVolcanoEruption3D: React.FC<{
  startFrame: number;
  position?: [number, number, number];
}> = ({startFrame, position = [0, 0.2, 0.3]}) => {
  const frame = useCurrentFrame();
  const dt = Math.max(0, frame - startFrame);
  const t = dt / 60;
  const hue = (frame * 14) % 360;
  const ringCol = `hsl(${hue}, 95%, 56%)`;
  const ringScale = 0.6 + (dt % 22) * 0.42;
  const ringOpacity = Math.max(0, 1 - (dt % 22) / 22);

  return (
    <group position={position}>
      {/* Rainbow pulsing ground shockwaves */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} scale={[ringScale, ringScale, 1]}>
        <ringGeometry args={[0.85, 1.35, 28]} />
        <meshBasicMaterial color={ringCol} transparent opacity={ringOpacity * 0.88} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {/* Flying Steel Pipe */}
      <SteelPipe3D
        position={[-1.8 * Math.min(1.6, t * 2.1), 1.4 + t * 5.2 - t * t * 2.2, 0.8]}
        rotation={[t * 6, t * 4, t * 5]}
        scale={0.82}
      />
      {/* Flying Yellow Rubber Duck */}
      <RubberDuck3D
        position={[2.0 * Math.min(1.5, t * 2.0), 1.8 + t * 5.8 - t * t * 2.4, 0.9]}
        rotation={[t * 5, t * 7, 0]}
        scale={1.35}
      />
      {/* Flying Red Clown Horn */}
      <ClownHorn3D
        position={[-1.3 * Math.min(1.5, t * 1.9), 2.8 + t * 4.8 - t * t * 1.9, 1.2]}
        rotation={[t * 4, t * 6, t * 3]}
        scale={1.5}
      />
      {/* Flying Giant Golden Bell */}
      <GoldenBell3D
        position={[1.35 * Math.min(1.5, t * 1.8), 3.1 + t * 4.5 - t * t * 1.8, 0.6]}
        rotation={[t * 3, t * 5, t * 4]}
        scale={1.25}
      />
      {/* Flying Green Coiled Spring routed cleanly left of face */}
      <CoiledSpring3D
        position={[-2.35 * Math.min(1.4, t * 2.0), 1.9 + t * 5.4 - t * t * 2.2, 1.1]}
        rotation={[t * 7, t * 3, t * 5]}
        scale={1.1}
      />
      {/* Flying Spinning Microwave Burrito on upper-right! */}
      <group
        position={[2.35 * Math.min(1.45, t * 2.0), 3.6 + t * 4.2 - t * t * 1.8, 1.1]}
        rotation={[t * 5, t * 8, t * 4]}
        scale={1.85}
      >
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 0.82, 12]} />
          <meshStandardMaterial color="#d6b27c" roughness={0.78} />
        </mesh>
        <mesh position={[0.42, 0, 0]}>
          <sphereGeometry args={[0.18, 10, 8]} />
          <meshStandardMaterial color="#dc2626" roughness={0.6} />
        </mesh>
        <mesh position={[-0.42, 0, 0]}>
          <sphereGeometry args={[0.18, 10, 8]} />
          <meshStandardMaterial color="#22c55e" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
};
