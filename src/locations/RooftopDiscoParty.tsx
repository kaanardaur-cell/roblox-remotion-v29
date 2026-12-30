import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';

function createDjSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#090d1a';
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, 996, 228);
    ctx.fillStyle = '#fde047';
    ctx.font = '900 108px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 22;
    ctx.fillText('ROOFTOP PARTY', 512, 102);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#38bdf8';
    ctx.font = '800 42px "Segoe UI", Arial, sans-serif';
    ctx.fillText('ZERO STUDYING  •  ALL NIGHT', 512, 194);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Brand-new Stylized 3D Midnight Rooftop Disco Party (`floorY = 0`).
 * Color-shifting neon LED checkerboard dance floor, pulsing giant subwoofers, DJ booth with turntables,
 * spinning overhead mirror disco ball, city skyline night horizon, and clean open center dance floor!
 */
export const RooftopDiscoParty: React.FC = () => {
  const frame = useCurrentFrame();
  const djSignTex = useMemo(() => createDjSignTexture(), []);
  const beat = Math.abs(Math.sin(frame * 0.28));
  const beatScale = 1 + beat * 0.14;

  const palette = ['#f43f5e', '#38bdf8', '#facc15', '#4ade80', '#a855f7'];
  const activeColor = palette[Math.floor(frame / 12) % palette.length];
  const altColor = palette[(Math.floor(frame / 12) + 2) % palette.length];

  const skylineTowers = useMemo(
    () => [
      {x: -22, z: -28, w: 6, h: 24, c: '#1e1b4b'},
      {x: -14, z: -30, w: 7, h: 31, c: '#172554'},
      {x: -5, z: -32, w: 6.5, h: 26, c: '#312e81'},
      {x: 4, z: -31, w: 7.2, h: 34, c: '#1e293b'},
      {x: 13, z: -29, w: 6.4, h: 28, c: '#1e1b4b'},
      {x: 21, z: -27, w: 6.8, h: 22, c: '#172554'},
    ],
    [],
  );

  return (
    <group>
      {/* Vibrant club rooftop lighting */}
      <ambientLight intensity={0.62} color="#e0e7ff" />
      <hemisphereLight args={['#a855f7', '#0f172a', 0.65]} />
      <directionalLight
        position={[6, 18, 10]}
        intensity={1.35}
        color="#f8fafc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
      />
      <pointLight position={[-4.5, 5.5, -1]} intensity={18} distance={24} color={activeColor} />
      <pointLight position={[4.5, 5.5, -1]} intensity={18} distance={24} color={altColor} />

      {/* Midnight Sky Backdrop */}
      <mesh position={[0, 18, -52]}>
        <planeGeometry args={[140, 80]} />
        <meshBasicMaterial color="#090b1a" />
      </mesh>

      {/* Distant Glowing City Skyline Towers */}
      {skylineTowers.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h / 2 - 8, 0]}>
            <boxGeometry args={[t.w, t.h, 5]} />
            <meshStandardMaterial color={t.c} roughness={0.8} />
          </mesh>
          {[0, 1, 2, 3, 4].map((r) =>
            [-1.6, 0, 1.6].map((wx, c) => (
              <mesh key={`${r}_${c}`} position={[wx, r * 3.4 - 1, 2.58]}>
                <boxGeometry args={[0.9, 1.3, 0.08]} />
                <meshStandardMaterial
                  color="#fde68a"
                  emissive={((i + r + c) % 3 === 0) ? '#38bdf8' : '#f59e0b'}
                  emissiveIntensity={1.1}
                />
              </mesh>
            )),
          )}
        </group>
      ))}

      {/* Rooftop Concrete Terrace Base (y = 0, extended cleanly toward camera!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 4]} receiveShadow>
        <planeGeometry args={[48, 38]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} />
      </mesh>

      {/* Glowing Color-Shifting LED Dance Floor Tiles (y = 0, flat so feet stay grounded!) */}
      {[-3, -1.5, 0, 1.5, 3].map((tx, xi) =>
        [-2.5, -1.0, 0.5, 2.0].map((tz, zi) => {
          const col = palette[(xi + zi + Math.floor(frame / 14)) % palette.length];
          return (
            <mesh key={`${xi}_${zi}`} rotation={[-Math.PI / 2, 0, 0]} position={[tx, 0.01, tz]} receiveShadow>
              <planeGeometry args={[1.38, 1.38]} />
              <meshStandardMaterial
                color={col}
                emissive={col}
                emissiveIntensity={0.48 + beat * 0.25}
                roughness={0.25}
              />
            </mesh>
          );
        }),
      )}

      {/* Safety Glass Rooftop Railing Along Back Edge (z = -8.5) */}
      <mesh position={[0, 1.1, -8.5]}>
        <boxGeometry args={[20, 2.2, 0.12]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.24} roughness={0.1} />
      </mesh>
      <mesh position={[0, 2.22, -8.5]}>
        <boxGeometry args={[20.2, 0.14, 0.2]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* DJ Booth & Turntables (Back Center, z = -4.2) */}
      <group position={[0, 0, -4.2]}>
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.4, 2.7, 1.5]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        {/* Glowing front neon equalizer bars on DJ booth */}
        {[-1.8, -1.1, -0.4, 0.3, 1.0, 1.7].map((bx, i) => {
          const h = 0.5 + Math.abs(Math.sin(frame * 0.32 + i * 1.1)) * 1.45;
          return (
            <mesh key={i} position={[bx, 0.35 + h / 2, 0.79]}>
              <boxGeometry args={[0.42, h, 0.08]} />
              <meshStandardMaterial
                color={palette[i % palette.length]}
                emissive={palette[i % palette.length]}
                emissiveIntensity={1.5}
              />
            </mesh>
          );
        })}
        {/* Dual Spinning Turntable Platters on top */}
        {[-1.1, 1.1].map((px, i) => (
          <group key={i} position={[px, 2.76, 0]} rotation={[0, frame * 0.12 * (i === 0 ? 1 : -1), 0]}>
            <mesh>
              <cylinderGeometry args={[0.58, 0.58, 0.08, 18]} />
              <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.18, 0.18, 0.04, 12]} />
              <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.7} />
            </mesh>
          </group>
        ))}
        {/* Neon "ROOFTOP PARTY" Truss Sign behind DJ booth */}
        <mesh position={[-3.2, 3.6, -0.5]}>
          <boxGeometry args={[0.24, 7.2, 0.24]} />
          <meshStandardMaterial color="#475569" metalness={0.7} />
        </mesh>
        <mesh position={[3.2, 3.6, -0.5]}>
          <boxGeometry args={[0.24, 7.2, 0.24]} />
          <meshStandardMaterial color="#475569" metalness={0.7} />
        </mesh>
        <mesh position={[0, 6.4, -0.45]}>
          <boxGeometry args={[7.4, 1.85, 0.18]} />
          <meshStandardMaterial color="#090d1a" />
        </mesh>
        <mesh position={[0, 6.4, -0.34]}>
          <planeGeometry args={[7.15, 1.68]} />
          <meshStandardMaterial map={djSignTex} emissive="#ffffff" emissiveMap={djSignTex} emissiveIntensity={0.85} />
        </mesh>
      </group>

      {/* Dual Pulsing Giant Subwoofers Flanking Left & Right (x = ±4.8, z = -3.6) */}
      {[-4.8, 4.8].map((sx, idx) => (
        <group
          key={idx}
          position={[sx, 0, -3.6]}
          rotation={[0, idx === 0 ? 0.35 : -0.35, 0]}
          scale={[beatScale * 0.94, 1 + beat * 0.08, beatScale * 0.94]}
        >
          <mesh position={[0, 2.2, 0]} castShadow>
            <boxGeometry args={[2.2, 4.4, 1.7]} />
            <meshStandardMaterial color="#0f172a" roughness={0.45} />
          </mesh>
          {[1.25, 3.1].map((wy, wi) => (
            <group key={wi} position={[0, wy, 0.88]}>
              <mesh>
                <ringGeometry args={[0.38, 0.72, 22]} />
                <meshBasicMaterial color={wi === 0 ? activeColor : altColor} />
              </mesh>
              <mesh position={[0, 0, -0.02]}>
                <circleGeometry args={[0.38, 18]} />
                <meshStandardMaterial color="#1e293b" />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Giant Spinning Mirror Disco Ball Overhead (y = 8.4) */}
      <group position={[0, 8.4, 0]} rotation={[0, frame * 0.07, 0]}>
        <mesh>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive={activeColor}
            emissiveIntensity={0.65}
            metalness={0.95}
            roughness={0.1}
          />
        </mesh>
      </group>
    </group>
  );
};
