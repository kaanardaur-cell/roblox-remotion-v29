import React, {useMemo} from 'react';
import * as THREE from 'three';

function createScoreboardTexture(hussScore: number, issScore: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#090d1a';
    ctx.fillRect(0, 0, 1024, 320);
    ctx.strokeStyle = issScore > hussScore ? '#facc15' : '#3b82f6';
    ctx.lineWidth = 16;
    ctx.strokeRect(10, 10, 1004, 300);

    // Header
    ctx.fillStyle = '#94a3b8';
    ctx.font = '900 40px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DECIBEL BATTLE ARENA • REMATCH', 512, 68);

    // Left Blue HUSS score
    ctx.fillStyle = '#60a5fa';
    ctx.font = '900 76px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`HUSS  ${String(hussScore).padStart(2, '0')}`, 460, 210);

    // Center VS divider
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 62px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('—', 512, 206);

    // Right Gold ISS score
    ctx.fillStyle = '#fde047';
    ctx.font = '900 76px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${String(issScore).padStart(2, '0')}  ISS`, 564, 210);

    // Bottom status bar
    ctx.fillStyle = issScore >= 999 ? '#4ade80' : hussScore >= 99 ? '#f87171' : '#38bdf8';
    ctx.font = '900 36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      issScore >= 999
        ? 'WINNER: THE ISS KING 👑'
        : hussScore >= 99
          ? 'WARNING: SUPER HUSS 2.0 OVERDRIVE!'
          : 'ROUND 2 • SOUND WAVE SHOWDOWN',
      512,
      280,
    );
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface SoundArena3DProps {
  frame: number;
  hussScore?: number;
  issScore?: number;
}

/**
 * Brand-New Engine V12 Neon Decibel Battle Arena (`floorY = 0`, open night sky, wide `64x64` floor).
 * Features pulsing blue-vs-gold floor rings, giant bass subwoofer walls, live overhead LED scoreboard,
 * and perimeter spectator risers pushed safely back so center choreography is 100% unobstructed!
 */
export const SoundArena3D: React.FC<SoundArena3DProps> = ({
  frame,
  hussScore = 0,
  issScore = 0,
}) => {
  const boardTex = useMemo(() => createScoreboardTexture(hussScore, issScore), [hussScore, issScore]);
  const bassPulse = 1 + Math.abs(Math.sin(frame * 0.25)) * 0.08;

  return (
    <group>
      {/* Dramatic Neon Stadium Lighting */}
      <ambientLight intensity={0.68} color="#dbeafe" />
      <hemisphereLight args={['#38bdf8', '#1e1b4b', 0.6]} />
      <directionalLight
        position={[6, 16, 10]}
        intensity={1.38}
        color="#f8fafc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
      />
      <pointLight position={[-8, 6, -2]} intensity={2.8} distance={22} color="#3b82f6" />
      <pointLight position={[8, 6, -2]} intensity={2.8} distance={22} color="#facc15" />

      {/* Wide Dark Stadium Floor (y = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[68, 68]} />
        <meshStandardMaterial color="#0f172a" roughness={0.42} metalness={0.18} />
      </mesh>

      {/* Center Circular Glowing Battle Stage */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[8.8, 9.2, 0.06, 36]} />
        <meshStandardMaterial color="#1e293b" roughness={0.35} />
      </mesh>
      {/* Concentric Neon Sound Rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.075, 0]}>
        <ringGeometry args={[8.4, 8.75, 48]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.4} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.075, 0]}>
        <ringGeometry args={[4.4, 4.68, 40]} />
        <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={1.3} />
      </mesh>
      {/* Center Blue-vs-Gold Split Divider */}
      <mesh position={[0, 0.078, 0]}>
        <boxGeometry args={[0.18, 0.02, 16.8]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.2} />
      </mesh>

      {/* Giant Left Blue HUSS Subwoofer Wall (x = -11.5) */}
      <group position={[-11.5, 0, -5.5]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 4.8, 0]} castShadow>
          <boxGeometry args={[4.6, 9.6, 3.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        {[2.4, 6.8].map((sy, i) => (
          <group key={i} position={[0, sy, 1.65]} scale={[bassPulse, bassPulse, 1]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[1.65, 1.65, 0.16, 20]} />
              <meshStandardMaterial color="#2563eb" emissive="#3b82f6" emissiveIntensity={0.85} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.12]}>
              <cylinderGeometry args={[0.68, 0.68, 0.14, 16]} />
              <meshStandardMaterial color="#09090b" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Giant Right Gold ISS Subwoofer Wall (x = +11.5) */}
      <group position={[11.5, 0, -5.5]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 4.8, 0]} castShadow>
          <boxGeometry args={[4.6, 9.6, 3.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        {[2.4, 6.8].map((sy, i) => (
          <group key={i} position={[0, sy, 1.65]} scale={[bassPulse, bassPulse, 1]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[1.65, 1.65, 0.16, 20]} />
              <meshStandardMaterial color="#eab308" emissive="#facc15" emissiveIntensity={0.85} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.12]}>
              <cylinderGeometry args={[0.68, 0.68, 0.14, 16]} />
              <meshStandardMaterial color="#09090b" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Massive Overhead Live LED Scoreboard + Steel Truss Pillars */}
      <group position={[0, 0, -10.5]}>
        <mesh position={[-7.2, 6.5, 0]}>
          <boxGeometry args={[0.75, 13.0, 0.75]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[7.2, 6.5, 0]}>
          <boxGeometry args={[0.75, 13.0, 0.75]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 10.6, 0]} castShadow>
          <boxGeometry args={[14.8, 4.6, 0.7]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        <mesh position={[0, 10.6, 0.4]}>
          <planeGeometry args={[14.2, 4.2]} />
          <meshBasicMaterial map={boardTex} />
        </mesh>
      </group>

      {/* Perimeter Back Bleachers (safely pushed back at z = -14 so center arena is 100% open!) */}
      {[0, 1, 2].map((tier) => (
        <mesh key={tier} position={[0, 0.6 + tier * 1.1, -13.5 - tier * 1.6]} receiveShadow>
          <boxGeometry args={[28, 1.1, 1.6]} />
          <meshStandardMaterial color={tier % 2 === 0 ? '#1e293b' : '#334155'} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
};
