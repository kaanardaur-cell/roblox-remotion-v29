import React, {useMemo} from 'react';
import * as THREE from 'three';
import {CinemaLightingV23} from '../lighting/CinemaLightingV23';

/**
 * Engine V27 — "AMEDSPOR ŞAMPİYON OLSA NE OLUR?! (Deniz Undav Edition)"
 * 100% Original Turkish Football × Diyarbakır Surreal Toy-Pixar 3D Sets & Props:
 * 1. DiyarbakirStadiumV27    — Vibrant Green & Red Diyarbakır Stadium + giant scoreboard + confetti!
 * 2. FlyingWatermelon3D      — Giant glossy striped Diyarbakır Karpuzu Deniz Undav surfs down onto the pitch!
 * 3. SuperLigTrophy3D        — Gleaming golden cup that poofs straight into a Diyarbakır watermelon!
 * 4. CenterCircleMangal3D    — Absurd giant sizzling ciğer şiş mangal burning on the center circle!
 * 5. SpaceDiyarbakirViewV27  — Satellite orbital top-down shot of Earth with mangal smoke rising into space!
 * 6. OnGozluKopruV27         — Iconic multi-arch dark basalt On Gözlü Köprü over a GREEN-RED Dicle River!
 * 7. UclCigerTouchlineV27    — UCL Real Madrid away match touchline with plastic stools, ciğer dürüm & copper ayran!
 */

const texCache = new Map<string, THREE.CanvasTexture>();

function getScoreboardTex(): THREE.CanvasTexture {
  const key = 'amed_scoreboard_v27';
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 1024, 320);
  // Green & Red stadium header bars
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, 0, 512, 24);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(512, 0, 512, 24);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, 296, 512, 24);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(512, 296, 512, 24);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#facc15';
  ctx.font = '900 44px "Arial Black", sans-serif';
  ctx.fillText('SÜPER LİG  •  90+5  •  MAÇ SONUCU', 512, 74);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 96px "Arial Black", Impact, sans-serif';
  ctx.fillText('AMEDSPOR  2 - 1', 512, 168);

  ctx.fillStyle = '#22c55e';
  ctx.font = '900 52px "Arial Black", sans-serif';
  ctx.fillText('★  ŞAMPİYON AMEDSPOR  ★', 512, 250);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

function getUclBoardTex(): THREE.CanvasTexture {
  const key = 'amed_ucl_board_v27';
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 220;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.5, '#1d4ed8');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 220);
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 1008, 204);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 66px "Arial Black", sans-serif';
  ctx.fillText('★ ŞAMPİYONLAR LİGİ ★', 512, 82);
  ctx.fillStyle = '#facc15';
  ctx.font = '900 48px "Arial Black", sans-serif';
  ctx.fillText('AMEDSPOR  vs  REAL MADRID', 512, 158);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

function getWatermelonTex(): THREE.CanvasTexture {
  const key = 'diyarbakir_karpuz_v27';
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(0, 0, 512, 512);
  // Crisp wavy dark-green Diyarbakır watermelon stripes!
  ctx.fillStyle = '#14532d';
  for (let i = 0; i < 12; i++) {
    const x = i * (512 / 12);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let y = 0; y <= 512; y += 32) {
      ctx.lineTo(x + 12 + Math.sin(y * 0.06 + i) * 7, y);
    }
    for (let y = 512; y >= 0; y -= 32) {
      ctx.lineTo(x - 6 + Math.cos(y * 0.05 + i) * 6, y);
    }
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  texCache.set(key, tex);
  return tex;
}

function getPitchTex(): THREE.CanvasTexture {
  const key = 'amed_pitch_v27';
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#22c55e' : '#16a34a';
    ctx.fillRect(0, (i * 1024) / 12, 1024, 1024 / 12 + 1);
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 12;
  ctx.strokeRect(48, 48, 928, 928);
  ctx.beginPath();
  ctx.moveTo(48, 512);
  ctx.lineTo(976, 512);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(512, 512, 128, 0, Math.PI * 2);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

function getSpaceLabelTex(): THREE.CanvasTexture {
  const key = 'space_diyarbakir_v27';
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(9, 13, 22, 0.88)';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 500, 148);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px "Arial Black", sans-serif';
  ctx.fillText('DİYARBAKIR', 256, 60);
  ctx.fillStyle = '#facc15';
  ctx.font = '900 24px "Arial Black", sans-serif';
  ctx.fillText('UYDU GÖRÜNTÜSÜ • MANGAL', 256, 118);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

/**
 * 1. Iconic Giant Striped Diyarbakır Watermelon (surfable OR held as a trophy!)
 */
export const FlyingWatermelon3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  withRocketFlame?: boolean;
  frame?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, withRocketFlame = false, frame = 0}) => {
  const tex = useMemo(() => getWatermelonTex(), []);
  const pulse = 0.85 + 0.25 * Math.sin(frame * 0.5);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Glossy elongated giant Diyarbakır watermelon */}
      <mesh scale={[1.38, 0.96, 1.0]} castShadow>
        <sphereGeometry args={[1.0, 26, 20]} />
        <meshPhysicalMaterial map={tex} roughness={0.28} clearcoat={0.55} />
      </mesh>
      {/* Cute wooden stem */}
      <mesh position={[1.42, 0.08, 0]} rotation={[0, 0, -0.4]}>
        <cylinderGeometry args={[0.07, 0.11, 0.36, 10]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>
      {/* Optional surreal jet-trail flames underneath as Deniz Undav surfs down! */}
      {withRocketFlame ? (
        <group position={[-1.48, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh scale={[1, pulse, 1]}>
            <coneGeometry args={[0.42, 1.45, 14]} />
            <meshBasicMaterial color="#f97316" />
          </mesh>
          <mesh position={[0, -0.15, 0]} scale={[0.62, pulse * 0.85, 0.62]}>
            <coneGeometry args={[0.36, 1.15, 12]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

/**
 * 2. Golden Süper Lig Trophy (poofs cleanly into a Diyarbakır watermelon!)
 */
export const SuperLigTrophy3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], scale = 1}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.12, 0]} castShadow>
      <cylinderGeometry args={[0.36, 0.44, 0.24, 18]} />
      <meshStandardMaterial color="#0f172a" roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.56, 0]} castShadow>
      <cylinderGeometry args={[0.14, 0.22, 0.66, 16]} />
      <meshStandardMaterial color="#facc15" metalness={0.78} roughness={0.18} />
    </mesh>
    <mesh position={[0, 1.18, 0]} castShadow>
      <cylinderGeometry args={[0.46, 0.22, 0.68, 20]} />
      <meshStandardMaterial color="#fde047" metalness={0.82} roughness={0.16} />
    </mesh>
    {[-0.45, 0.45].map((hx, i) => (
      <mesh key={i} position={[hx, 1.18, 0]}>
        <torusGeometry args={[0.20, 0.045, 8, 16]} />
        <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.2} />
      </mesh>
    ))}
  </group>
);

/**
 * 3. Bright Vibrant Green & Red Diyarbakır Stadium!
 */
export const DiyarbakirStadiumV27: React.FC<{
  frame: number;
  zeroGravity?: boolean;
}> = ({frame, zeroGravity = false}) => {
  const pitchTex = useMemo(() => getPitchTex(), []);
  const boardTex = useMemo(() => getScoreboardTex(), []);

  // Floating green-red-white celebration confetti + floating zero-gravity fans!
  const confetti = useMemo(
    () =>
      Array.from({length: 44}).map((_, i) => ({
        x: ((i * 37) % 24) - 12,
        y: 1.5 + ((i * 19) % 11),
        z: ((i * 29) % 18) - 10,
        col: i % 3 === 0 ? '#22c55e' : i % 3 === 1 ? '#dc2626' : '#ffffff',
        speed: 0.04 + (i % 5) * 0.015,
      })),
    [],
  );

  // Crowd dots in stands + floating up gently if zeroGravity is active!
  const crowd = useMemo(
    () =>
      Array.from({length: 48}).map((_, i) => ({
        x: -15 + (i % 16) * 2.0,
        row: Math.floor(i / 16),
        col: i % 2 === 0 ? '#15803d' : '#dc2626',
      })),
    [],
  );

  return (
    <group>
      <CinemaLightingV23 preset="daylightCrispTown" />
      <directionalLight position={[12, 22, 14]} intensity={1.25} color="#fffbeb" castShadow />

      {/* Bright sunny blue sky dome */}
      <mesh>
        <sphereGeometry args={[130, 24, 16]} />
        <meshBasicMaterial color="#38bdf8" side={THREE.BackSide} />
      </mesh>

      {/* Lush Striped Pitch */}
      <mesh position={[0, -0.25, 0]} receiveShadow>
        <boxGeometry args={[32, 0.5, 32]} />
        <meshStandardMaterial map={pitchTex} roughness={0.8} />
      </mesh>

      {/* North Tiered Green & Red Stadium Stand */}
      <group position={[0, 0, -14.5]}>
        {[0, 1, 2].map((tier) => (
          <mesh key={tier} position={[0, 1.4 + tier * 2.2, -tier * 2.0]}>
            <boxGeometry args={[36, 2.2, 2.2]} />
            <meshStandardMaterial color={tier % 2 === 0 ? '#15803d' : '#dc2626'} roughness={0.75} />
          </mesh>
        ))}

        {/* Cheerful Toy Fans in Stands (who literally float upward when "YERÇEKİMİ İPTAL OLUYOR" hits!) */}
        {crowd.map((c, idx) => {
          const floatY = zeroGravity ? 2.8 + Math.sin(frame * 0.08 + idx) * 1.4 + (idx % 4) * 0.65 : 0;
          return (
            <group
              key={idx}
              position={[c.x, 3.1 + c.row * 2.2 + floatY, -c.row * 2.0 + 0.35]}
              rotation={zeroGravity ? [0.45, idx, 0.35] : [0, 0, 0]}
            >
              <mesh position={[0, 0.45, 0]}>
                <boxGeometry args={[0.72, 0.88, 0.46]} />
                <meshStandardMaterial color={c.col} roughness={0.6} />
              </mesh>
              <mesh position={[0, 1.18, 0]}>
                <sphereGeometry args={[0.38, 10, 8]} />
                <meshStandardMaterial color="#f2cca8" roughness={0.55} />
              </mesh>
            </group>
          );
        })}

        {/* Giant Crisp Scoreboard: "AMEDSPOR 2 - 1 ★ ŞAMPİYON AMEDSPOR ★" */}
        <group position={[0, 10.2, -3.4]}>
          <mesh castShadow>
            <boxGeometry args={[14.8, 4.6, 0.45]} />
            <meshStandardMaterial color="#090d16" />
          </mesh>
          <mesh position={[0, 0, 0.26]}>
            <planeGeometry args={[14.2, 4.2]} />
            <meshBasicMaterial map={boardTex} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* Festive Green-Red-White Confetti */}
      {confetti.map((cf, ci) => {
        const cy = zeroGravity
          ? cf.y + ((frame * cf.speed * 1.2) % 8)
          : 12 - ((frame * cf.speed + ci * 0.7) % 11);
        return (
          <mesh
            key={ci}
            position={[cf.x, cy, cf.z]}
            rotation={[frame * 0.08 + ci, frame * 0.1 + ci, 0]}
          >
            <planeGeometry args={[0.36, 0.22]} />
            <meshBasicMaterial color={cf.col} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * 4. Giant Center-Circle Turkish Ciğer Şiş Mangal with Rising Charcoal Smoke!
 */
export const CenterCircleMangal3D: React.FC<{
  position?: [number, number, number];
  frame: number;
}> = ({position = [0, 0, 0], frame}) => {
  const t = frame / 60;
  return (
    <group position={position}>
      {/* Heavy metallic charcoal trough */}
      <mesh position={[0, 1.45, 0]} castShadow>
        <boxGeometry args={[6.4, 0.72, 2.2]} />
        <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.35} />
      </mesh>
      {/* 4 sturdy iron legs */}
      {[
        [-2.8, -0.85],
        [2.8, -0.85],
        [-2.8, 0.85],
        [2.8, 0.85],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.65, lz]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 1.3, 10]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} />
        </mesh>
      ))}
      {/* Glowing hot red-orange charcoal bed */}
      <mesh position={[0, 1.82, 0]}>
        <boxGeometry args={[6.0, 0.1, 1.9]} />
        <meshStandardMaterial color="#ef4444" emissive="#f97316" emissiveIntensity={1.6} />
      </mesh>
      {/* 12 Skewered Ciğer Şiş lined across the grill! */}
      {Array.from({length: 10}).map((_, si) => (
        <group key={si} position={[-2.5 + si * 0.56, 2.02, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 2.4, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.2} />
          </mesh>
          {[-0.5, -0.15, 0.2, 0.55].map((cz, ci) => (
            <mesh key={ci} position={[0, 0, cz]}>
              <boxGeometry args={[0.24, 0.22, 0.24]} />
              <meshStandardMaterial color={ci % 2 === 0 ? '#7c2d12' : '#991b1b'} roughness={0.68} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Massive billowing cartoon white smoke puffs rising sky-high! */}
      {Array.from({length: 16}).map((_, pi) => {
        const u = (t * 0.55 + pi * 0.16) % 1.0;
        const r = 0.42 + u * 1.45;
        return (
          <mesh
            key={pi}
            position={[
              -2.2 + (pi % 5) * 1.1 + Math.sin(t * 2 + pi) * 0.35,
              2.3 + u * 7.8,
              Math.cos(t * 1.8 + pi) * 0.4,
            ]}
          >
            <sphereGeometry args={[r, 12, 10]} />
            <meshStandardMaterial
              color="#f8fafc"
              transparent
              opacity={(1 - u) * 0.72}
              depthWrite={false}
              roughness={1}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * 5. Absurd Satellite Orbital View ("Dumanı UZAYDAN gözüküyor!")
 */
export const SpaceDiyarbakirViewV27: React.FC<{frame: number}> = ({frame}) => {
  const labelTex = useMemo(() => getSpaceLabelTex(), []);
  const t = frame / 60;
  const stars = useMemo(
    () =>
      Array.from({length: 70}).map((_, i) => ({
        x: ((i * 53) % 44) - 22,
        y: ((i * 37) % 34) - 17,
        z: -16 - (i % 10),
        s: 0.08 + (i % 3) * 0.05,
      })),
    [],
  );

  return (
    <group>
      <ambientLight intensity={0.7} />
      <directionalLight position={[14, 18, 16]} intensity={1.55} color="#ffffff" />

      {/* Deep black outer-space dome */}
      <mesh>
        <sphereGeometry args={[120, 20, 14]} />
        <meshBasicMaterial color="#020617" side={THREE.BackSide} />
      </mesh>
      {/* Crisp twinkling space stars */}
      {stars.map((st, si) => (
        <mesh key={si} position={[st.x, st.y, st.z]}>
          <sphereGeometry args={[st.s, 6, 6]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}

      {/* Curved Stylized Blue-Green Earth below */}
      <group position={[0, -14.5, -2]}>
        <mesh>
          <sphereGeometry args={[15.5, 36, 28]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.62} />
        </mesh>
        {/* Stylized Anatolian / Diyarbakır green landmass cap */}
        <mesh position={[0, 14.9, 1.2]} rotation={[-0.1, 0, 0]} scale={[1.8, 0.25, 1.3]}>
          <sphereGeometry args={[4.4, 24, 16]} />
          <meshStandardMaterial color="#16a34a" roughness={0.82} />
        </mesh>
        {/* Glowing Green-Red Diyarbakır Stadium Beacon */}
        <mesh position={[0, 15.65, 1.5]}>
          <cylinderGeometry args={[0.95, 1.15, 0.35, 20]} />
          <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0, 15.88, 1.5]}>
          <cylinderGeometry args={[0.62, 0.62, 0.14, 20]} />
          <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* COMICALLY MASSIVE WHITE MANGAL SMOKE COLUMN SHOOTING STRAIGHT INTO SPACE! */}
      {Array.from({length: 14}).map((_, i) => {
        const u = ((i / 14) + t * 0.25) % 1.0;
        const r = 0.65 + u * 2.15;
        return (
          <mesh key={i} position={[Math.sin(t * 2 + i) * 0.35, 1.2 + u * 11.2, -0.5]}>
            <sphereGeometry args={[r, 14, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.95} transparent opacity={0.92 - u * 0.35} />
          </mesh>
        );
      })}

      {/* Clean satellite HUD tag pointing right at the smoke plume */}
      <mesh position={[0, 7.6, 2.2]}>
        <planeGeometry args={[5.4, 1.7]} />
        <meshBasicMaterial map={labelTex} toneMapped={false} />
      </mesh>
    </group>
  );
};

/**
 * 6. Historical Basalt-Stone On Gözlü Köprü + Swirling GREEN-RED Dicle River!
 */
export const OnGozluKopruV27: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / 60;
  return (
    <group>
      <CinemaLightingV23 preset="daylightCrispTown" />
      <directionalLight position={[12, 16, 12]} intensity={1.35} color="#fde68a" castShadow />

      {/* Warm golden-hour Diyarbakır sky */}
      <mesh>
        <sphereGeometry args={[125, 24, 16]} />
        <meshBasicMaterial color="#fdba74" side={THREE.BackSide} />
      </mesh>

      {/* DİCLE NEHRİ — LITERALLY FLOWING IN VIBRANT GREEN & RED STRIPES! */}
      <group position={[0, -3.2, 0]}>
        {Array.from({length: 10}).map((_, ri) => (
          <mesh
            key={ri}
            position={[0, Math.sin(t * 4.5 + ri * 0.9) * 0.14, -14 + ri * 3.2]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[56, 3.25]} />
            <meshStandardMaterial
              color={ri % 2 === 0 ? '#16a34a' : '#dc2626'}
              emissive={ri % 2 === 0 ? '#15803d' : '#b91c1c'}
              emissiveIntensity={0.35}
              roughness={0.28}
            />
          </mesh>
        ))}
      </group>

      {/* Iconic Dark Basalt-Stone On Gözlü Köprü Deck & Multi-Arched Piers (top surface at y = 0!) */}
      <group>
        {/* Main basalt roadway deck */}
        <mesh position={[0, -0.45, 0]} receiveShadow castShadow>
          <boxGeometry args={[36, 0.9, 5.4]} />
          <meshStandardMaterial color="#44403c" roughness={0.86} />
        </mesh>
        {/* Low stone bridge parapets */}
        <mesh position={[0, 0.35, -2.55]} castShadow>
          <boxGeometry args={[36, 0.72, 0.35]} />
          <meshStandardMaterial color="#292524" roughness={0.88} />
        </mesh>
        {/* Iconic Arched Basalt Piers dropping into the green-red Dicle */}
        {[-12, -7.2, -2.4, 2.4, 7.2, 12].map((px, pi) => (
          <mesh key={pi} position={[px, -2.1, 0]} castShadow>
            <boxGeometry args={[1.65, 3.2, 5.6]} />
            <meshStandardMaterial color="#292524" roughness={0.9} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * Crisp White Turkish Halay Handkerchief (Mendil) — bone-locked to Deniz Undav's raised right hand!
 */
export const HalayHandkerchief3D: React.FC<{frame: number}> = ({frame}) => (
  <group rotation={[Math.sin(frame * 0.45) * 0.55, 0, Math.cos(frame * 0.45) * 0.45]}>
    <mesh position={[0, 0.38, 0]}>
      <planeGeometry args={[0.72, 0.72]} />
      <meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} roughness={0.65} />
    </mesh>
    {/* Tiny green & red corner tassels */}
    <mesh position={[-0.32, 0.70, 0]}>
      <sphereGeometry args={[0.07, 8, 8]} />
      <meshStandardMaterial color="#16a34a" />
    </mesh>
    <mesh position={[0.32, 0.70, 0]}>
      <sphereGeometry args={[0.07, 8, 8]} />
      <meshStandardMaterial color="#dc2626" />
    </mesh>
  </group>
);

/**
 * 7. UCL Away Match Touchline with Plastic Tabureler, Lavaş Ciğer Dürüm & Copper Ayran!
 */
export const UclCigerTouchlineV27: React.FC = () => {
  const pitchTex = useMemo(() => getPitchTex(), []);
  const boardTex = useMemo(() => getUclBoardTex(), []);
  return (
    <group>
      <CinemaLightingV23 preset="daylightCrispTown" />
      <directionalLight position={[10, 18, 12]} intensity={1.25} color="#fffbeb" castShadow />
      <mesh>
        <sphereGeometry args={[125, 24, 16]} />
        <meshBasicMaterial color="#1e3a8a" side={THREE.BackSide} />
      </mesh>

      {/* Lush UCL Stadium Pitch */}
      <mesh position={[0, -0.25, 0]} receiveShadow>
        <boxGeometry args={[34, 0.5, 34]} />
        <meshStandardMaterial map={pitchTex} roughness={0.8} />
      </mesh>

      {/* Crisp Blue "★ ŞAMPİYONLAR LİGİ ★ AMEDSPOR vs REAL MADRID" Overhead Stadium LED Banner (100% readable above players!) */}
      <group position={[0, 4.95, -5.2]}>
        <mesh castShadow>
          <boxGeometry args={[14.4, 2.75, 0.35]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 0, 0.22]}>
          <planeGeometry args={[14.0, 2.45]} />
          <meshBasicMaterial map={boardTex} toneMapped={false} />
        </mesh>
      </group>
      {/* Low stadium perimeter wall beneath the banner */}
      <mesh position={[0, 1.75, -5.3]}>
        <boxGeometry args={[28, 3.5, 0.35]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} />
      </mesh>

      {/* Two Classic Low Turkish Plastic Stools (Tabure) + Low Tea/Ciğer Table! */}
      {[-1.55, 1.45].map((sx, si) => (
        <group key={si} position={[sx, 0, -1.2]}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <boxGeometry args={[1.35, 0.16, 1.35]} />
            <meshStandardMaterial color={si === 0 ? '#dc2626' : '#2563eb'} roughness={0.42} />
          </mesh>
          {[
            [-0.52, -0.52],
            [0.52, -0.52],
            [-0.52, 0.52],
            [0.52, 0.52],
          ].map(([lx, lz], li) => (
            <mesh key={li} position={[lx, 0.55, lz]}>
              <cylinderGeometry args={[0.08, 0.06, 1.12, 8]} />
              <meshStandardMaterial color={si === 0 ? '#dc2626' : '#2563eb'} roughness={0.42} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Low Wooden Diyarbakır Ciğer Table right in front of the Real Madrid players */}
      <group position={[0, 0, 1.05]}>
        <mesh position={[0, 1.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 0.16, 1.9]} />
          <meshStandardMaterial color="#92400e" roughness={0.65} />
        </mesh>
        {[
          [-1.9, -0.75],
          [1.9, -0.75],
          [-1.9, 0.75],
          [1.9, 0.75],
        ].map(([lx, lz], li) => (
          <mesh key={li} position={[lx, 0.64, lz]}>
            <cylinderGeometry args={[0.09, 0.09, 1.28, 8]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
        ))}

        {/* Plate of Lavaş Ciğer Dürüm + Roasted Green Peppers & Tomatoes! */}
        <group position={[-0.75, 1.44, 0.05]}>
          <mesh>
            <cylinderGeometry args={[0.78, 0.62, 0.08, 20]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.45} roughness={0.25} />
          </mesh>
          {/* Fat rolled Lavaş Dürüm */}
          <mesh position={[0, 0.16, 0]} rotation={[0, 0.25, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.17, 0.17, 1.08, 14]} />
            <meshStandardMaterial color="#fde68a" roughness={0.78} />
          </mesh>
          {/* Roasted green pepper beside it */}
          <mesh position={[0.12, 0.10, 0.36]} rotation={[0, 0.4, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.03, 0.55, 8]} />
            <meshStandardMaterial color="#15803d" roughness={0.5} />
          </mesh>
        </group>

        {/* Two Frothy Copper Ayran Mugs (Bakır Tas) with White Foam! */}
        {[0.65, 1.42].map((ax, ai) => (
          <group key={ai} position={[ax, 1.42, 0.12]}>
            <mesh position={[0, 0.28, 0]} castShadow>
              <cylinderGeometry args={[0.24, 0.18, 0.56, 16]} />
              <meshStandardMaterial color="#b45309" metalness={0.62} roughness={0.26} />
            </mesh>
            {/* Thick white frothy ayran foam overflowing! */}
            <mesh position={[0, 0.58, 0]}>
              <sphereGeometry args={[0.23, 14, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/**
 * Handheld Lavaş Ciğer Dürüm Prop (bone-locked to Real Madrid star's hand!)
 */
export const CigerDurumProp3D: React.FC = () => (
  <group rotation={[0, 0, 0.35]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.15, 0.15, 0.96, 14]} />
      <meshStandardMaterial color="#fde68a" roughness={0.75} />
    </mesh>
    {/* Juicy spiced ciğer & sumac onion peeking out top end! */}
    <mesh position={[0, 0.48, 0]}>
      <sphereGeometry args={[0.14, 10, 8]} />
      <meshStandardMaterial color="#7c2d12" roughness={0.7} />
    </mesh>
  </group>
);
