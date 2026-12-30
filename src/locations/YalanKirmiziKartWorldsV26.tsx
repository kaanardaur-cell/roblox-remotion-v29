import React, {useMemo} from 'react';
import * as THREE from 'three';
import {CinemaLightingV23} from '../lighting/CinemaLightingV23';
import {FloatingMotesV20} from '../lighting/CinemaLightingV20';

/**
 * Engine V26 — Bespoke 3D Worlds & Props for 1M-View Viral Turkish Short:
 *   "Bu Kasabada Yalan Söylersen Hakem Seni Hayattan Atıyor! 🟥"
 * 1. RedCardHandProp3D      — Bone-locked blazing 3D Referee Red Card (`KIRMIZI KART`)
 * 2. GiantSkyRedCard3D      — Colossal 6-metre glowing 3D Red Card slamming down on the Referee!
 * 3. VanishBeam3D           — Crimson teleportation beam-out cylinder + rising particles
 * 4. LeftBehindSneakers3D   — Iconic empty pair of sneakers left cleanly on the ground!
 * 5. NightHaliSahaV26       — 360° Night Turkish Halı Saha with chain-link cage, floodlights & GIANT FULL MOON!
 * 6. TurkishClassroomV26    — Sunlit 360° Turkish School Classroom with green "MATEMATİK ÖDEVİ" chalkboard & desks
 * 7. CozyTurkishSalonV26    — Warm evening Turkish family living room with kilim, sofa, tea table & evening window
 * 8. GoldenEasterEgg3D      — Hidden comment-bait tiny golden trophy figurine for the Bakkal top shelf!
 */

const cache = new Map<string, THREE.CanvasTexture>();

function getRedCardTex(giant: boolean): THREE.CanvasTexture {
  const key = giant ? 'giant_redcard_v26' : 'hand_redcard_v26';
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 768;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 512, 768);
  grad.addColorStop(0, '#ef4444');
  grad.addColorStop(0.5, '#dc2626');
  grad.addColorStop(1, '#991b1b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 768);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 22;
  ctx.strokeRect(26, 26, 460, 716);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 84px "Impact", "Arial Black", sans-serif';
  ctx.fillText('KIRMIZI', 256, 240);
  ctx.fillText('KART', 256, 336);

  ctx.fillStyle = '#fef08a';
  ctx.font = '900 54px "Impact", "Arial Black", sans-serif';
  ctx.fillText(giant ? 'HAKEM ATILDI!' : 'YALAN TESPİTİ!', 256, 515);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

function getChalkboardTex(): THREE.CanvasTexture {
  const key = 'chalkboard_odev_v26';
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#14532d';
  ctx.fillRect(0, 0, 1024, 512);
  // Subtle chalk smudge
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(40, 40, 944, 432);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fef9c3';
  ctx.font = '900 72px "Trebuchet MS", "Arial Black", sans-serif';
  ctx.fillText('MATEMATİK ÖDEVİ', 512, 118);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px "Trebuchet MS", sans-serif';
  ctx.fillText('1)  3x + 12 = 42   ->   x = ?', 512, 232);
  ctx.fillText('2)  ÖDEVİNİ YAPMAYAN SÖZLE KALIR!', 512, 326);
  ctx.fillStyle = '#fca5a5';
  ctx.font = '900 48px "Arial Black", sans-serif';
  ctx.fillText('YALAN SÖYLEMEK YASAKTIR!', 512, 424);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

function getHaliSahaTurfTex(): THREE.CanvasTexture {
  const key = 'halisaha_turf_v26';
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#166534' : '#15803d';
    ctx.fillRect(0, (i * 1024) / 12, 1024, 1024 / 12 + 1);
  }
  ctx.strokeStyle = 'rgba(248,250,252,0.92)';
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 120, 928, 840);
  ctx.strokeRect(210, 120, 604, 380);
  ctx.beginPath();
  ctx.arc(512, 500, 130, 0, Math.PI * 2);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

function getKilimTex(): THREE.CanvasTexture {
  const key = 'salon_kilim_yalan_v26';
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 22;
  ctx.strokeRect(22, 22, 468, 468);
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 14;
  ctx.strokeRect(52, 52, 408, 408);
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(256, 130);
  ctx.lineTo(382, 256);
  ctx.lineTo(256, 382);
  ctx.lineTo(130, 256);
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

/**
 * 1. Bone-Locked Referee 3D Red Card (mount on Referee `boneProps.rightHand`)
 */
export const RedCardHandProp3D: React.FC<{active?: boolean}> = ({active = true}) => {
  const tex = useMemo(() => getRedCardTex(false), []);
  if (!active) return null;
  return (
    <group position={[0, -0.05, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.62, 0.88, 0.05]} />
        <meshStandardMaterial color="#dc2626" emissive="#991b1b" emissiveIntensity={0.35} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.032]}>
        <planeGeometry args={[0.58, 0.84]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -0.032]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.58, 0.84]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

/**
 * 2. Colossal 6-Metre Sky Red Card slamming down on the lying Referee!
 */
export const GiantSkyRedCard3D: React.FC<{
  frame: number;
  position: [number, number, number];
  scale?: number;
}> = ({frame, position, scale = 1}) => {
  const tex = useMemo(() => getRedCardTex(true), []);
  const pulse = 0.45 + Math.sin(frame * 0.22) * 0.15;
  return (
    <group position={position} scale={scale} rotation={[0, Math.sin(frame * 0.06) * 0.14, 0]}>
      <mesh castShadow>
        <boxGeometry args={[3.8, 5.8, 0.34]} />
        <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={pulse} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0, 0.19]}>
        <planeGeometry args={[3.62, 5.62]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -0.19]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[3.62, 5.62]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

/**
 * 3. Crimson Teleportation Beam-Out Pillar when a liar gets erased off the map!
 */
export const VanishBeam3D: React.FC<{
  frame: number;
  triggerFrame: number;
  position: [number, number, number];
  color?: string;
}> = ({frame, triggerFrame, position, color = '#ef4444'}) => {
  const age = frame - triggerFrame;
  if (age < 0 || age > 42) return null;
  const u = age / 42;
  const radius = (1 - u * 0.82) * 1.45;
  const op = Math.sin(u * Math.PI) * 0.72;
  return (
    <group position={position}>
      <mesh position={[0, 12, 0]}>
        <cylinderGeometry args={[radius * 0.7, radius, 24, 20, 1, true]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={op}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 12, 0]}>
        <cylinderGeometry args={[radius * 0.25, radius * 0.38, 24, 14, 1, true]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={op * 0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Expanding floor teleportation ring */}
      <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.8 + u * 3.6, 0.12 * (1 - u), 10, 28]} />
        <meshBasicMaterial color={color} transparent opacity={(1 - u) * 0.9} />
      </mesh>
    </group>
  );
};

/**
 * 4. Iconic Empty Sneakers Left Behind on the Ground After Getting Erased!
 */
export const LeftBehindSneakers3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  color?: string;
}> = ({position, rotationY = 0, color = '#ef4444'}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {[-0.44, 0.44].map((sx, i) => (
      <group key={i} position={[sx, 0, i === 0 ? 0.08 : -0.06]} rotation={[0, i === 0 ? 0.14 : -0.18, 0]}>
        {/* White rubber sole flush on y = 0.06 */}
        <mesh position={[0, 0.07, 0.05]} castShadow>
          <boxGeometry args={[0.78, 0.14, 1.04]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.45} />
        </mesh>
        {/* Sneaker upper */}
        <mesh position={[0, 0.28, 0.02]} castShadow>
          <boxGeometry args={[0.72, 0.32, 0.92]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
        {/* Dark hollow shoe opening */}
        <mesh position={[0, 0.44, -0.08]}>
          <boxGeometry args={[0.52, 0.05, 0.48]} />
          <meshStandardMaterial color="#090d16" roughness={0.8} />
        </mesh>
      </group>
    ))}
  </group>
);

/**
 * 5. Hidden Viral Easter Egg (tiny gleaming golden #10 trophy perched on the Bakkal top shelf!)
 */
export const GoldenEasterEgg3D: React.FC<{
  frame: number;
  position: [number, number, number];
}> = ({frame, position}) => (
  <group position={position} rotation={[0, frame * 0.05, 0]}>
    <mesh position={[0, 0.08, 0]}>
      <cylinderGeometry args={[0.14, 0.18, 0.16, 12]} />
      <meshStandardMaterial color="#090d16" roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.36, 0]}>
      <cylinderGeometry args={[0.24, 0.09, 0.42, 16]} />
      <meshStandardMaterial color="#facc15" emissive="#ca8a04" emissiveIntensity={0.55} metalness={0.5} roughness={0.2} />
    </mesh>
    <mesh position={[0, 0.68, 0]}>
      <octahedronGeometry args={[0.14, 0]} />
      <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={1.1} />
    </mesh>
  </group>
);

/**
 * 6. 360° Night Turkish Halı Saha + GIANT BRIGHT FULL MOON & STARS!
 * Makes Emre's "Güneş gözüme girdi!" lie 100% instantly hilarious!
 */
export const NightHaliSahaV26: React.FC<{frame: number}> = ({frame}) => {
  const turfTex = useMemo(() => getHaliSahaTurfTex(), []);

  return (
    <group>
      <CinemaLightingV23 preset="darkGlossyBoardroom" />
      <directionalLight position={[10, 22, 12]} intensity={1.35} color="#dbeafe" castShadow />
      <pointLight position={[0, 9.5, 4]} intensity={11} distance={34} decay={1.6} color="#f8fafc" />
      <pointLight position={[0, 10, -10]} intensity={10} distance={34} decay={1.6} color="#fef9c3" />

      {/* Deep Starry Night Sky Dome */}
      <mesh>
        <sphereGeometry args={[95, 28, 18]} />
        <meshBasicMaterial color="#060c1f" side={THREE.BackSide} />
      </mesh>

      {/* GIANT UNMISTAKABLE FULL MOON + TWINKLING STARS RIGHT OVER THE GOAL! */}
      <group position={[5.2, 16.5, -34]}>
        <mesh>
          <sphereGeometry args={[4.4, 24, 20]} />
          <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={1.35} roughness={0.8} />
        </mesh>
        {/* Soft moon halo */}
        <mesh>
          <sphereGeometry args={[6.1, 20, 16]} />
          <meshBasicMaterial
            color="#fef08a"
            transparent
            opacity={0.14}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
      {Array.from({length: 48}).map((_, i) => {
        const ang = (i / 48) * Math.PI * 2;
        const r = 42 + (i % 5) * 6;
        return (
          <mesh key={i} position={[Math.cos(ang) * r, 10 + (i % 7) * 3.4, -22 + Math.sin(ang) * 28]}>
            <sphereGeometry args={[0.16 + Math.sin(frame * 0.08 + i) * 0.04, 6, 6]} />
            <meshBasicMaterial color={i % 3 === 0 ? '#fef08a' : '#ffffff'} />
          </mesh>
        );
      })}

      {/* Lush Halı Saha Artificial Turf Floor at y = 0 */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[28, 0.1, 30]} />
        <meshStandardMaterial map={turfTex} roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#0f172a" roughness={0.95} />
      </mesh>

      {/* Halı Saha White Steel Goal at z = -10.5 */}
      <group position={[0, 0, -10.5]}>
        <mesh position={[-4.6, 2.3, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.13, 4.6, 14]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[4.6, 2.3, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.13, 4.6, 14]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[0, 4.6, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.13, 0.13, 9.46, 14]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.3, -2.4]}>
          <planeGeometry args={[9.2, 4.6]} />
          <meshStandardMaterial color="#e2e8f0" transparent opacity={0.22} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Iconic Halı Saha Perimeter Wire Cage Poles & Overhead Net Bars */}
      {[-12.5, 12.5].map((fx, fi) =>
        [-12, -6, 0, 6, 12].map((fz, fzi) => (
          <mesh key={`${fi}_${fzi}`} position={[fx, 4.2, fz]}>
            <cylinderGeometry args={[0.12, 0.14, 8.4, 8]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
        )),
      )}
      {[-12, -6, 0, 6].map((fz, i) => (
        <mesh key={i} position={[0, 8.3, fz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.06, 0.06, 25, 6]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
      ))}

      {/* 4 Bright Halı Saha Corner Floodlights */}
      {[
        [-12.5, 8.8, -12],
        [12.5, 8.8, -12],
        [-12.5, 8.8, 10],
        [12.5, 8.8, 10],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[2.2, 1.0, 0.5]} />
          <meshStandardMaterial color="#ffffff" emissive="#fef9c3" emissiveIntensity={1.8} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * 7. Sunlit 360° Turkish School Classroom ("MATEMATİK ÖDEVİ" Chalkboard + Desks!)
 */
export const TurkishClassroomV26: React.FC<{showEmptyNotebook?: boolean}> = ({
  showEmptyNotebook = false,
}) => {
  const boardTex = useMemo(() => getChalkboardTex(), []);

  return (
    <group>
      <CinemaLightingV23 preset="blenderWarmInterior" />
      <directionalLight position={[8, 14, 10]} intensity={1.15} color="#fffbeb" castShadow />
      <pointLight position={[0, 7.6, 1.5]} intensity={8} distance={22} decay={1.6} color="#fffbeb" />

      {/* Warm Light-Oak Classroom Floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color="#c2935b" roughness={0.52} />
      </mesh>

      {/* Enclosed 4 Bright Cream-Mint School Walls + Ceiling */}
      <mesh position={[0, 5.2, -7.2]} receiveShadow>
        <boxGeometry args={[24, 10.6, 0.45]} />
        <meshStandardMaterial color="#ecfdf5" roughness={0.85} />
      </mesh>
      <mesh position={[-10.5, 5.2, 0]} receiveShadow>
        <boxGeometry args={[0.45, 10.6, 22]} />
        <meshStandardMaterial color="#f0fdf4" roughness={0.85} />
      </mesh>
      <mesh position={[10.5, 5.2, 0]} receiveShadow>
        <boxGeometry args={[0.45, 10.6, 22]} />
        <meshStandardMaterial color="#f0fdf4" roughness={0.85} />
      </mesh>
      <mesh position={[0, 5.2, 11]} receiveShadow>
        <boxGeometry args={[24, 10.6, 0.45]} />
        <meshStandardMaterial color="#ecfdf5" roughness={0.85} />
      </mesh>
      <mesh position={[0, 10.2, 0]}>
        <boxGeometry args={[24, 0.4, 22]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>

      {/* Classic Green School Chalkboard with Wooden Frame */}
      <group position={[0, 5.0, -6.92]}>
        <mesh castShadow>
          <boxGeometry args={[8.4, 3.9, 0.16]} />
          <meshStandardMaterial color="#78350f" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.1]}>
          <planeGeometry args={[7.95, 3.55]} />
          <meshBasicMaterial map={boardTex} toneMapped={false} />
        </mesh>
      </group>

      {/* Sunlit Classroom Windows on Left Wall */}
      {[-3.2, 2.2].map((wz, i) => (
        <mesh key={i} position={[-10.22, 5.0, wz]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[3.8, 4.2]} />
          <meshBasicMaterial color="#bae6fd" />
        </mesh>
      ))}

      {/* Wooden Student School Desks (Center Desk at [0, 0, -0.4] for Mert!) */}
      {[
        [-4.2, -0.4],
        [0, -0.4],
        [4.2, -0.4],
      ].map(([dx, dz], i) => (
        <group key={i} position={[dx, 0, dz]}>
          {/* Desk tabletop at y = 1.82 */}
          <mesh position={[0, 1.82, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.55, 0.14, 1.35]} />
            <meshStandardMaterial color="#b45309" roughness={0.5} />
          </mesh>
          {/* Steel desk frame legs */}
          {[-1.1, 1.1].map((lx, li) => (
            <mesh key={li} position={[lx, 0.9, 0]} castShadow>
              <boxGeometry args={[0.14, 1.8, 1.15]} />
              <meshStandardMaterial color="#334155" roughness={0.45} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Blank Open Math Notebook on Center Desk (remains behind when Mert gets red-carded!) */}
      {showEmptyNotebook && (
        <group position={[0, 1.94, -0.35]} rotation={[0, 0.15, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.88, 0.06, 0.62]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.036, 0]}>
            <boxGeometry args={[0.04, 0.01, 0.62]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
        </group>
      )}
    </group>
  );
};

/**
 * 8. Warm Evening Enclosed Turkish Living Room (Act 3 & Act 4 Climax!)
 * - Clean spacious center floor for Mom, Kerem & teleporting Referee + 6m Giant Sky Red Card!
 */
export const CozyTurkishSalonV26: React.FC<{
  frame: number;
  alarmRed?: number; // 0..1 dramatic crimson alert tint when Referee teleports in!
}> = ({frame, alarmRed = 0}) => {
  const kilimTex = useMemo(() => getKilimTex(), []);

  return (
    <group>
      <CinemaLightingV23 preset="blenderWarmInterior" />
      <directionalLight position={[10, 16, 12]} intensity={1.1} color="#fff7ed" castShadow />
      <pointLight
        position={[0, 8.2, 2.5]}
        intensity={9.5}
        distance={26}
        decay={1.6}
        color={alarmRed > 0.2 ? '#fca5a5' : '#fef3c7'}
      />
      {alarmRed > 0.1 && (
        <pointLight
          position={[0, 5.5, -1.5]}
          intensity={14 * alarmRed}
          distance={22}
          decay={1.5}
          color="#ef4444"
        />
      )}

      {/* Warm Walnut Parquet Floor at y = 0 */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 26]} />
        <meshStandardMaterial color="#92400e" roughness={0.48} />
      </mesh>
      {/* Traditional Red-Gold Turkish Kilim Rug */}
      <mesh position={[0, 0.015, -0.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.6, 7.6]} />
        <meshStandardMaterial map={kilimTex} roughness={0.88} />
      </mesh>

      {/* Enclosed 4 Warm Evening Walls + Ceiling (extra tall y=11.5 so 6m Giant Red Card fits cleanly!) */}
      <mesh position={[0, 6.0, -8.5]} receiveShadow>
        <boxGeometry args={[26, 12.2, 0.45]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.82} />
      </mesh>
      <mesh position={[-11.5, 6.0, 0]} receiveShadow>
        <boxGeometry args={[0.45, 12.2, 24]} />
        <meshStandardMaterial color="#fde68a" roughness={0.84} />
      </mesh>
      <mesh position={[11.5, 6.0, 0]} receiveShadow>
        <boxGeometry args={[0.45, 12.2, 24]} />
        <meshStandardMaterial color="#fde68a" roughness={0.84} />
      </mesh>
      <mesh position={[0, 6.0, 12]} receiveShadow>
        <boxGeometry args={[26, 12.2, 0.45]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.85} />
      </mesh>
      <mesh position={[0, 12.0, 0]}>
        <boxGeometry args={[26, 0.4, 24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>

      {/* Evening Living Room Window showing Deep Twilight Blue Sky + Warm Curtain Flanks */}
      <group position={[0, 5.8, -8.22]}>
        <mesh>
          <planeGeometry args={[5.8, 3.8]} />
          <meshBasicMaterial color="#1e3a8a" />
        </mesh>
        {/* Glowing moon visible through evening salon window */}
        <mesh position={[1.4, 0.9, 0.02]}>
          <circleGeometry args={[0.48, 18]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
        {/* Window white mullions */}
        <mesh position={[0, 0, 0.06]}>
          <boxGeometry args={[0.14, 3.8, 0.1]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <boxGeometry args={[5.8, 0.14, 0.1]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        {/* Cozy burgundy drapes flanking window */}
        {[-3.25, 3.25].map((cx, ci) => (
          <mesh key={ci} position={[cx, -0.35, 0.12]}>
            <boxGeometry args={[0.92, 4.8, 0.24]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Cozy Turkish Velvet Sofa against back wall (z = -6.2) leaving huge clean center stage! */}
      <group position={[0, 0, -6.2]}>
        <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 1.15, 2.2]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.68} />
        </mesh>
        <mesh position={[0, 1.95, -0.82]} castShadow>
          <boxGeometry args={[6.8, 1.95, 0.56]} />
          <meshStandardMaterial color="#172554" roughness={0.68} />
        </mesh>
        {[-3.3, 3.3].map((ax, ai) => (
          <mesh key={ai} position={[ax, 1.15, 0]} castShadow>
            <boxGeometry args={[0.55, 1.35, 2.25]} />
            <meshStandardMaterial color="#172554" roughness={0.68} />
          </mesh>
        ))}
      </group>

      {/* Warm Standing Floor Lamp on Back-Left Corner */}
      <group position={[-6.2, 0, -6.4]}>
        <mesh position={[0, 2.4, 0]}>
          <cylinderGeometry args={[0.08, 0.12, 4.8, 10]} />
          <meshStandardMaterial color="#78350f" roughness={0.45} />
        </mesh>
        <mesh position={[0, 4.9, 0]}>
          <cylinderGeometry args={[0.52, 0.85, 1.05, 16]} />
          <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={0.85} />
        </mesh>
      </group>

      {/* Potted Ficus Plant on Back-Right Corner */}
      <group position={[6.2, 0, -6.2]}>
        <mesh position={[0, 0.6, 0]} castShadow>
          <cylinderGeometry args={[0.62, 0.45, 1.2, 14]} />
          <meshStandardMaterial color="#b45309" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.95, 0]} castShadow>
          <dodecahedronGeometry args={[1.15, 1]} />
          <meshStandardMaterial color="#15803d" roughness={0.75} />
        </mesh>
      </group>

      <FloatingMotesV20 frame={frame} count={18} color={alarmRed > 0.2 ? '#fca5a5' : '#fde68a'} />
    </group>
  );
};
