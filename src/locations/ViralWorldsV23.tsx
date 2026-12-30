import React, {useMemo} from 'react';
import * as THREE from 'three';
import {CinemaLightingV23, WindowLightShaftsV23} from '../lighting/CinemaLightingV23';
import {CityLifeLayerV23} from './CityLifeLayerV23';

/** Procedural beveled glossy hardwood plank texture for @goopie_yt studio/home floors */
function getHardwoodPlankTexV23(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#9c6638';
  ctx.fillRect(0, 0, 512, 512);
  const rows = 8;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const shade = (r % 3) * 8 - 8;
    ctx.fillStyle = `rgb(${156 + shade}, ${102 + Math.round(shade * 0.7)}, ${56 + Math.round(shade * 0.4)})`;
    ctx.fillRect(0, r * rh + 2, 512, rh - 4);
    ctx.fillStyle = 'rgba(42, 22, 8, 0.45)';
    ctx.fillRect(0, r * rh, 512, 3);
    const joint = ((r * 173 + 64) % 420) + 40;
    ctx.fillRect(joint, r * rh, 3, rh);
    // Fine wood grain streaks
    ctx.fillStyle = 'rgba(255, 225, 185, 0.08)';
    for (let g = 0; g < 5; g++) {
      ctx.fillRect(0, r * rh + 8 + g * 11, 512, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural warm brick wall texture for backstage studios */
function getBrickWallTexV23(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 512, 512);
  const rows = 12;
  const cols = 6;
  const bh = 512 / rows;
  const bw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (bw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const v = ((r * 7 + col * 13) % 5) * 6;
      ctx.fillStyle = `rgb(${152 + v}, ${86 + Math.round(v * 0.6)}, ${68 + Math.round(v * 0.4)})`;
      ctx.fillRect(col * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 1. DenseBlenderTownV23:
 * Hyper-dressed viral Roblox daylight suburban town inspired by 10M–17M view Shorts:
 * colorful 2-story houses with white window frames & picket fences, zebra crosswalk,
 * yellow-dashed asphalt road, central water fountain, round lush trees, trash bins,
 * streetlamps, instanced grass/flower clusters & rolling green horizon hills!
 */
export const DenseBlenderTownV23: React.FC<{
  frame: number;
  withLighting?: boolean;
  /** When mounted inside DioramaScaleWrapperV23, clips the outer lawn & distant hills cleanly to the tabletop! */
  compactDiorama?: boolean;
  /** Optional distant city skyline silhouette towers behind the suburban town */
  showCitySkyline?: boolean;
  /** Optional live cross-avenue traffic & strolling pedestrians */
  showAmbientTraffic?: boolean;
}> = ({
  frame,
  withLighting = true,
  compactDiorama = false,
  showCitySkyline = false,
  showAmbientTraffic = false,
}) => {
  const t = frame / 60;
  const houses = [
    {x: -11.8, z: -16, rotY: Math.PI / 2, body: '#f8fafc', roof: '#dc2626'},
    {x: 11.8, z: -16, rotY: -Math.PI / 2, body: '#fef3c7', roof: '#2563eb'},
    {x: -11.8, z: -4, rotY: Math.PI / 2, body: '#dcfce7', roof: '#ea580c'},
    {x: 11.8, z: -4, rotY: -Math.PI / 2, body: '#e0e7ff', roof: '#7c3aed'},
    {x: -11.8, z: 8, rotY: Math.PI / 2, body: '#ffe4e6', roof: '#0d9488'},
    {x: 11.8, z: 8, rotY: -Math.PI / 2, body: '#fef9c3', roof: '#dc2626'},
  ];

  return (
    <group>
      {withLighting && <CinemaLightingV23 preset="daylightCrispTown" shadowBounds={38} />}

      {/* Lush Vibrant Green Lawn Base (clipped cleanly when rendered as tabletop miniature diorama!) */}
      {!compactDiorama && (
        <>
          <mesh position={[0, 0, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[180, 180]} />
            <meshStandardMaterial color="#4ade80" roughness={0.88} />
          </mesh>

          {/* Rolling Distant Horizon Hills */}
          {[
            [-38, -56, 26, '#22c55e'],
            [4, -64, 34, '#16a34a'],
            [44, -54, 28, '#22c55e'],
          ].map(([hx, hz, r, col], i) => (
            <mesh key={i} position={[hx as number, -6, hz as number]} scale={[1.6, 0.52, 1.1]}>
              <sphereGeometry args={[r as number, 24, 16]} />
              <meshStandardMaterial color={col as string} roughness={0.9} />
            </mesh>
          ))}
        </>
      )}

      {/* Clean Asphalt Road + Raised Concrete Sidewalks + Zebra Crosswalk */}
      <mesh position={[0, 0.02, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.4, compactDiorama ? 44 : 96]} />
        <meshStandardMaterial color="#334155" roughness={0.82} />
      </mesh>
      {[-5.6, 5.6].map((sx, i) => (
        <mesh key={i} position={[sx, 0.08, -4]} receiveShadow>
          <boxGeometry args={[1.9, 0.16, compactDiorama ? 44 : 96]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
        </mesh>
      ))}
      {[-28, -22, -16, -10, -4, 2, 8, 14].map((dz, i) => (
        <mesh key={i} position={[0, 0.03, dz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.24, 2.6]} />
          <meshStandardMaterial color="#facc15" roughness={0.7} />
        </mesh>
      ))}
      {/* Crisp Zebra Crosswalk Stripes */}
      {[-3.4, -2.0, -0.6, 0.8, 2.2, 3.6].map((cx, i) => (
        <mesh key={i} position={[cx, 0.032, 2.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.72, 2.4]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.75} />
        </mesh>
      ))}

      {/* Colorful Two-Story Houses with White Window Frames & Picket Fences */}
      {houses.map((h, idx) => (
        <group key={idx} position={[h.x, 0, h.z]} rotation={[0, h.rotY, 0]}>
          <mesh position={[0, 3.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[7.2, 6.6, 5.8]} />
            <meshStandardMaterial color={h.body} roughness={0.72} />
          </mesh>
          <mesh position={[0, 8.0, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[5.7, 3.0, 4]} />
            <meshStandardMaterial color={h.roof} roughness={0.62} />
          </mesh>
          {/* Front Door */}
          <mesh position={[0, 1.5, 2.95]}>
            <boxGeometry args={[1.35, 2.6, 0.16]} />
            <meshStandardMaterial color="#78350f" roughness={0.65} />
          </mesh>
          {/* Glowing Framed Windows */}
          {[
            [-2.0, 2.1],
            [2.0, 2.1],
            [-2.0, 4.9],
            [2.0, 4.9],
          ].map(([wx, wy], wi) => (
            <group key={wi} position={[wx, wy, 2.94]}>
              <mesh>
                <boxGeometry args={[1.55, 1.55, 0.14]} />
                <meshStandardMaterial color="#ffffff" roughness={0.45} />
              </mesh>
              <mesh position={[0, 0, 0.06]}>
                <planeGeometry args={[1.25, 1.25]} />
                <meshStandardMaterial color="#bae6fd" emissive="#fef08a" emissiveIntensity={0.35} roughness={0.2} />
              </mesh>
            </group>
          ))}
          {/* White Picket Fence Row */}
          {[-3.2, -2.2, -1.2, 1.2, 2.2, 3.2].map((fx, fi) => (
            <mesh key={fi} position={[fx, 0.65, 4.2]} castShadow>
              <boxGeometry args={[0.18, 1.3, 0.1]} />
              <meshStandardMaterial color="#ffffff" roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 0.85, 4.2]}>
            <boxGeometry args={[7.0, 0.12, 0.08]} />
            <meshStandardMaterial color="#ffffff" roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Streetlamps, Trash Bins & Stylized Round Swaying Trees */}
      {[-12, 0, 10].map((lz, i) => (
        <React.Fragment key={i}>
          {[-6.2, 6.2].map((lx, si) => (
            <group key={si} position={[lx, 0, lz]}>
              <mesh position={[0, 2.8, 0]} castShadow>
                <cylinderGeometry args={[0.1, 0.14, 5.6, 10]} />
                <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
              </mesh>
              <mesh position={[0, 5.8, 0]}>
                <sphereGeometry args={[0.32, 12, 10]} />
                <meshStandardMaterial color="#fef9c3" emissive="#fde047" emissiveIntensity={1.45} />
              </mesh>
            </group>
          ))}
          {/* Lush Swaying Round Trees */}
          {[-7.8, 7.8].map((tx, ti) => (
            <group
              key={`tr_${ti}`}
              position={[tx, 0, lz - 5.5]}
              rotation={[0, 0, Math.sin(t * 1.6 + i + ti) * 0.025]}
            >
              <mesh position={[0, 1.6, 0]} castShadow>
                <cylinderGeometry args={[0.26, 0.36, 3.2, 10]} />
                <meshStandardMaterial color="#78350f" roughness={0.85} />
              </mesh>
              <mesh position={[0, 3.9, 0]} castShadow>
                <sphereGeometry args={[1.65, 16, 14]} />
                <meshStandardMaterial color="#16a34a" roughness={0.78} />
              </mesh>
              <mesh position={[0.75, 4.5, 0.5]} castShadow>
                <sphereGeometry args={[1.1, 14, 12]} />
                <meshStandardMaterial color="#22c55e" roughness={0.78} />
              </mesh>
            </group>
          ))}
        </React.Fragment>
      ))}

      {/* Town Square Central Fountain at End of Avenue */}
      <group position={[0, 0, -24]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[3.4, 3.7, 0.9, 24]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[2.9, 2.9, 0.14, 24]} />
          <meshPhysicalMaterial color="#38bdf8" roughness={0.08} clearcoat={1} />
        </mesh>
        <mesh position={[0, 1.9, 0]} castShadow>
          <cylinderGeometry args={[0.45, 0.72, 2.3, 14]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
        </mesh>
      </group>

      {!compactDiorama && showCitySkyline && (
        <group>
          {[
            [-36, -54, 10, 38, 10],
            [-14, -62, 12, 52, 12],
            [12, -60, 12, 46, 12],
            [36, -52, 10, 36, 10],
          ].map(([tx, tz, w, h, d], i) => (
            <mesh key={`sky_${i}`} position={[tx, h * 0.5, tz]}>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial color="#64748b" roughness={0.6} />
            </mesh>
          ))}
        </group>
      )}
      {!compactDiorama && showAmbientTraffic && <CityLifeLayerV23 frame={frame} />}
    </group>
  );
};

/**
 * 2. BackstageSoundstageV23 (inspired by @goopie_yt 2.4M & 10M meta-studio Shorts!):
 * Glossy beveled hardwood plank floor, brick backstage wall, sunlit window with light shafts,
 * overhead steel lighting truss rig with blooming stage spotlights, costume rack,
 * shelving with props & optional descending overhead boom mic!
 */
export const BackstageSoundstageV23: React.FC<{
  frame: number;
  boomMicDrop?: number; // 0 = hidden above, 1 = dropped into upper frame ("CUT!")
  withLighting?: boolean;
}> = ({frame, boomMicDrop = 0, withLighting = true}) => {
  const floorTex = useMemo(() => getHardwoodPlankTexV23(), []);
  const brickTex = useMemo(() => getBrickWallTexV23(), []);
  const micY = 10.5 - boomMicDrop * 4.7;

  return (
    <group>
      {withLighting && <CinemaLightingV23 preset="blenderWarmInterior" shadowBounds={24} />}
      <WindowLightShaftsV23 position={[5.2, 5.4, -2.5]} rotation={[0.2, -0.35, 0.65]} opacity={0.14} />

      {/* Glossy Beveled Hardwood Plank Studio Floor */}
      <mesh position={[0, 0, -2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 32]} />
        <meshPhysicalMaterial map={floorTex} roughness={0.28} clearcoat={0.55} clearcoatRoughness={0.22} />
      </mesh>

      {/* Back Brick Wall + Warm Trim */}
      <mesh position={[0, 6.5, -10.5]} receiveShadow>
        <boxGeometry args={[32, 13, 0.6]} />
        <meshStandardMaterial map={brickTex} roughness={0.82} />
      </mesh>
      <mesh position={[-11.5, 6.5, 0]} receiveShadow>
        <boxGeometry args={[0.6, 13, 24]} />
        <meshStandardMaterial color="#e7dcc8" roughness={0.78} />
      </mesh>
      <mesh position={[11.5, 6.5, 0]} receiveShadow>
        <boxGeometry args={[0.6, 13, 24]} />
        <meshStandardMaterial color="#e7dcc8" roughness={0.78} />
      </mesh>

      {/* Sunlit Studio Window on Right Wall */}
      <group position={[11.1, 6.0, -3.2]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[4.6, 4.2, 0.25]} />
          <meshStandardMaterial color="#ffffff" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0, 0.14]}>
          <planeGeometry args={[4.0, 3.6]} />
          <meshStandardMaterial color="#fffef0" emissive="#fef08a" emissiveIntensity={1.65} />
        </mesh>
      </group>

      {/* Overhead Metallic Studio Truss Rig + Glowing Stage Spotlights */}
      <group position={[0, 9.6, -4.5]}>
        <mesh castShadow>
          <boxGeometry args={[18, 0.35, 0.35]} />
          <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.25} />
        </mesh>
        {[-5.5, 0, 5.5].map((sx, i) => (
          <group key={i} position={[sx, -0.55, 0.4]} rotation={[0.45, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.32, 0.48, 0.85, 14]} />
              <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.42, 16]} />
              <meshStandardMaterial color="#fffbeb" emissive="#fde68a" emissiveIntensity={2.1} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Backstage Shelving Rack with Cardboard Boxes & Paint Cans */}
      <group position={[-6.4, 0, -8.2]}>
        {[-1.6, 1.6].map((px, i) => (
          <mesh key={i} position={[px, 2.4, 0]} castShadow>
            <boxGeometry args={[0.16, 4.8, 1.2]} />
            <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
        {[1.1, 2.5, 3.9].map((sy, i) => (
          <mesh key={i} position={[0, sy, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 0.14, 1.25]} />
            <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.45} />
          </mesh>
        ))}
        <mesh position={[-0.7, 1.65, 0]} castShadow>
          <boxGeometry args={[1.1, 0.95, 0.95]} />
          <meshStandardMaterial color="#c69c6d" roughness={0.85} />
        </mesh>
        <mesh position={[0.75, 3.05, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.35, 0.85, 14]} />
          <meshStandardMaterial color="#ef4444" metalness={0.4} roughness={0.35} />
        </mesh>
      </group>

      {/* Costume Clothing Rack on Right Backstage */}
      <group position={[6.2, 0, -7.8]}>
        <mesh position={[0, 3.6, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 3.4, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        {[-1.6, 1.6].map((rx, i) => (
          <mesh key={i} position={[rx, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 3.6, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
          </mesh>
        ))}
        {['#2563eb', '#dc2626', '#16a34a', '#f59e0b'].map((col, i) => (
          <mesh key={i} position={[-1.05 + i * 0.7, 2.45, 0]} castShadow>
            <boxGeometry args={[0.52, 1.65, 0.35]} />
            <meshStandardMaterial color={col} roughness={0.72} />
          </mesh>
        ))}
      </group>

      {/* Iconic Viral 4th-Wall-Breaking Boom Microphone Descending From Top of Frame! */}
      {boomMicDrop > 0.01 && (
        <group position={[0.6, micY, 1.2]} rotation={[0, 0, -0.22 + Math.sin(frame * 0.14) * 0.03]}>
          <mesh position={[2.2, 0.5, 0]} rotation={[0, 0, Math.PI / 2 - 0.15]}>
            <cylinderGeometry args={[0.055, 0.055, 5.2, 10]} />
            <meshStandardMaterial color="#0f172a" metalness={0.65} roughness={0.32} />
          </mesh>
          {/* Fuzzy Windscreen Deadcat */}
          <mesh position={[-0.35, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.26, 0.72, 8, 14]} />
            <meshStandardMaterial color="#334155" roughness={0.95} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/**
 * 3. GlossySecretBoardroomV23 (inspired by @r6rants 9.6M dark glossy meeting room!):
 * High-contrast dark charcoal panels, blooming rectangular ceiling LED grid,
 * mirror-gloss oval mahogany conference table, tabletop mics & glowing wall display screen!
 */
export const GlossySecretBoardroomV23: React.FC<{
  frame: number;
  withLighting?: boolean;
}> = ({frame, withLighting = true}) => {
  const pulse = 1.45 + Math.sin(frame * 0.08) * 0.15;
  return (
    <group>
      {withLighting && <CinemaLightingV23 preset="darkGlossyBoardroom" shadowBounds={22} />}
      <pointLight position={[0, 8.2, 0]} color="#fef3c7" intensity={24} distance={26} decay={1.5} />

      {/* Dark Reflective Slate Floor */}
      <mesh position={[0, 0, -2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshPhysicalMaterial color="#0f172a" roughness={0.22} clearcoat={0.7} />
      </mesh>
      {/* Charcoal Acoustic Walls */}
      <mesh position={[0, 5.5, -10]} receiveShadow>
        <boxGeometry args={[28, 11, 0.5]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      <mesh position={[-11, 5.5, 0]}>
        <boxGeometry args={[0.5, 11, 24]} />
        <meshStandardMaterial color="#172030" roughness={0.75} />
      </mesh>
      <mesh position={[11, 5.5, 0]}>
        <boxGeometry args={[0.5, 11, 24]} />
        <meshStandardMaterial color="#172030" roughness={0.75} />
      </mesh>
      {/* Ceiling with Blooming Warm Rectangular Light Panels */}
      <mesh position={[0, 10.6, -2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 26]} />
        <meshStandardMaterial color="#0b1120" roughness={0.85} />
      </mesh>
      {[-4.5, 0, 4.5].map((lx, i) => (
        <mesh key={i} position={[lx, 10.48, -2]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.6, 5.8]} />
          <meshStandardMaterial color="#fffbeb" emissive="#fde68a" emissiveIntensity={pulse} />
        </mesh>
      ))}
      {/* Glowing Classified Wall Display Screen */}
      <group position={[0, 5.6, -9.6]}>
        <mesh>
          <boxGeometry args={[8.4, 4.4, 0.2]} />
          <meshStandardMaterial color="#020617" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.12]}>
          <planeGeometry args={[7.9, 3.9]} />
          <meshStandardMaterial color="#0c4a6e" emissive="#0284c7" emissiveIntensity={0.85} />
        </mesh>
      </group>
      {/* Mirror-Glossy Oval Mahogany Conference Table */}
      <group position={[0, 0, -1.2]}>
        <mesh position={[0, 1.48, 0]} scale={[1.35, 1, 0.85]} castShadow receiveShadow>
          <cylinderGeometry args={[3.4, 3.4, 0.24, 36]} />
          <meshPhysicalMaterial
            color="#451a03"
            roughness={0.09}
            clearcoat={1.0}
            clearcoatRoughness={0.08}
            metalness={0.08}
          />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <cylinderGeometry args={[0.85, 1.25, 1.45, 18]} />
          <meshStandardMaterial color="#1c1917" roughness={0.5} />
        </mesh>
        {/* Tabletop Conference Microphones */}
        {[-2.4, 0, 2.4].map((mx, i) => (
          <group key={i} position={[mx, 1.62, 1.45]}>
            <mesh>
              <cylinderGeometry args={[0.16, 0.2, 0.08, 12]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.26, -0.06]} rotation={[-0.35, 0, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.5, 8]} />
              <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.25} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/**
 * 4. DioramaScaleWrapperV23 (10M–17M view Viral Twist Engine!):
 * Drops ANY entire 3D town/world onto a tabletop miniature plinth or inside a giant's palm in 1 line!
 */
export const DioramaScaleWrapperV23: React.FC<{
  children: React.ReactNode;
  position?: [number, number, number];
  scale?: number;
  plinthRadius?: number;
  showTablePedestal?: boolean;
}> = ({
  children,
  position = [0, 1.55, -1.2],
  scale = 0.085,
  plinthRadius = 3.2,
  showTablePedestal = true,
}) => (
  <group position={position}>
    {showTablePedestal && (
      <group>
        <mesh position={[0, -0.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[plinthRadius, plinthRadius * 1.06, 0.28, 32]} />
          <meshStandardMaterial color="#78350f" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.01, 0]}>
          <cylinderGeometry args={[plinthRadius * 0.94, plinthRadius * 0.94, 0.04, 32]} />
          <meshStandardMaterial color="#22c55e" roughness={0.88} />
        </mesh>
      </group>
    )}
    <group position={[0, 0.03, 0]} scale={[scale, scale, scale]}>
      {children}
    </group>
  </group>
);
