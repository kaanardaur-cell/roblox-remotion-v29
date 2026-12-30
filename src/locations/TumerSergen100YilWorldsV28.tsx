import React, {useMemo} from 'react';
import * as THREE from 'three';
import {CinemaLightingV23} from '../lighting/CinemaLightingV23';

/**
 * Engine V28 — Epic Real-Audio 3D Cinema Sets for:
 *   "TÜMER METİN ANLATIYOR: SERGEN'İN 100. YIL ŞAMPİYONLUK GOLÜ (2003 İNÖNÜ)"
 * 1. TalkShowStudio3AdamV28   — Warm late-night Turkish talk-show TV studio (sofa, tea glasses, bokeh lights)
 * 2. NevzatDemirTwinRoomsV28  — Cutaway twin camp bedrooms (ODA 11 TÜMER | ODA 10 SERGEN) with floating dream banners!
 * 3. InonuStadium2003V28      — Legendary night-time 2003 BJK İnönü Stadium with blazing floodlights, black-white stands,
 *                               realistic full-scale goal + netting, flares & live 0-0 -> 1-0 100. YIL scoreboard!
 * 4. TacticalPassArc3D        — Glowing golden tactical arrow right on the pitch showing Sergen's sneaky angled pass!
 */

const texCache = new Map<string, THREE.CanvasTexture>();

function getInonuScoreboardTex(isGoal: boolean): THREE.CanvasTexture {
  const key = isGoal ? 'inonu_board_1_0_v28' : 'inonu_board_0_0_v28';
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 340;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 1024, 340);

  // Iconic Black & White + Gold 100. Yıl frame
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1024, 18);
  ctx.fillRect(0, 322, 1024, 18);
  ctx.strokeStyle = isGoal ? '#facc15' : '#e2e8f0';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 22, 1004, 296);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#facc15';
  ctx.font = '900 40px "Arial Black", sans-serif';
  ctx.fillText(
    isGoal ? '★  2003  •  100. YIL ŞAMPİYONU BEŞİKTAŞ  ★' : 'BJK İNÖNÜ STADYUMU  •  2003  •  100. YIL DERBİSİ',
    512,
    72,
  );

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 84px "Arial Black", Impact, sans-serif';
  ctx.fillText(isGoal ? 'BEŞİKTAŞ  1 - 0  GS' : 'BEŞİKTAŞ  0 - 0  GS', 512, 174);

  ctx.fillStyle = isGoal ? '#facc15' : '#94a3b8';
  ctx.font = '900 46px "Arial Black", sans-serif';
  ctx.fillText(
    isGoal ? "90'  SERGEN ATTI, ŞAMPİYONLUK GELDİ!" : "DAKİKA 90'  •  SON HÜCUM",
    512,
    268,
  );

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

function getDreamBubbleTex(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const key = `dream_${title}_${accent}`;
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.fillRect(0, 0, 768, 256);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 748, 236);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accent;
  ctx.font = '900 42px "Arial Black", sans-serif';
  ctx.fillText(subtitle, 384, 72);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 66px "Arial Black", Impact, sans-serif';
  ctx.fillText(title, 384, 168);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

function getRoomSignTex(label: string): THREE.CanvasTexture {
  const key = `room_${label}`;
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 140;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 512, 140);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 124);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 48px "Arial Black", sans-serif';
  ctx.fillText(label, 256, 72);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

function getStudioWallTex(): THREE.CanvasTexture {
  const key = 'studio_3adam_v28';
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 1024, 384);
  g.addColorStop(0, '#0f172a');
  g.addColorStop(0.5, '#1e1b4b');
  g.addColorStop(1, '#090d16');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 384);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 976, 336);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#facc15';
  ctx.font = '900 48px "Arial Black", sans-serif';
  ctx.fillText('★  1903 - 2003  •  100. YIL EFSANESİ  ★', 512, 126);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 76px "Arial Black", Impact, sans-serif';
  ctx.fillText('TÜMER METİN ANLATIYOR', 512, 248);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

function getInonuPitchTex(): THREE.CanvasTexture {
  const key = 'inonu_night_pitch_v28';
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#166534';
    ctx.fillRect(0, (i * 1024) / 16, 1024, 1024 / 16 + 1);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 48, 928, 928);
  // Penalty box near north goal (top of texture -> -Z)
  ctx.strokeRect(220, 48, 584, 245);
  ctx.strokeRect(360, 48, 304, 100);
  // Penalty spot
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(512, 210, 12, 0, Math.PI * 2);
  ctx.fill();
  // Penalty arc
  ctx.beginPath();
  ctx.arc(512, 210, 115, 0.32 * Math.PI, 0.68 * Math.PI);
  ctx.stroke();
  // Center line & circle
  ctx.beginPath();
  ctx.moveTo(48, 650);
  ctx.lineTo(976, 650);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(512, 650, 110, 0, Math.PI * 2);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

/**
 * 1. Late-Night TV Talk-Show Studio (3 Adam Style — Tümer Metin telling the legendary story!)
 */
export const TalkShowStudio3AdamV28: React.FC<{frame: number}> = ({frame}) => {
  const wallTex = useMemo(() => getStudioWallTex(), []);
  return (
    <group>
      <CinemaLightingV23 preset="blenderWarmInterior" />
      <directionalLight position={[6, 12, 10]} intensity={1.25} color="#fff7ed" castShadow />
      <pointLight position={[0, 7.2, 3.2]} intensity={10} distance={22} decay={1.6} color="#fef3c7" />
      <pointLight position={[-5.5, 5.0, -3.0]} intensity={7} distance={16} decay={1.5} color="#3b82f6" />
      <pointLight position={[5.5, 5.0, -3.0]} intensity={7} distance={16} decay={1.5} color="#f59e0b" />

      {/* Polished dark mahogany talk-show stage floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color="#1e1b2e" roughness={0.28} metalness={0.18} />
      </mesh>
      {/* Warm wooden raised interview rug */}
      <mesh position={[0, 0.04, 0.2]} receiveShadow>
        <cylinderGeometry args={[5.4, 5.5, 0.08, 36]} />
        <meshStandardMaterial color="#78350f" roughness={0.78} />
      </mesh>

      {/* Curved Midnight-Blue Studio Backdrop Wall + Glowing Gold Accent Frame */}
      <mesh position={[0, 5.5, -6.2]}>
        <boxGeometry args={[26, 11.5, 0.6]} />
        <meshStandardMaterial color="#0f172a" roughness={0.72} />
      </mesh>
      <mesh position={[0, 5.25, -5.82]}>
        <planeGeometry args={[6.4, 2.35]} />
        <meshBasicMaterial map={wallTex} toneMapped={false} />
      </mesh>
      {/* Warm Glowing Studio Light Pillars flanking the stage */}
      {[-5.8, 5.8].map((px, pi) => (
        <mesh key={pi} position={[px, 5.2, -5.4]}>
          <boxGeometry args={[0.32, 9.6, 0.32]} />
          <meshStandardMaterial
            color={pi === 0 ? '#facc15' : '#38bdf8'}
            emissive={pi === 0 ? '#f59e0b' : '#0284c7'}
            emissiveIntensity={1.6}
          />
        </mesh>
      ))}
      {/* Subtle floating studio bokeh bulbs */}
      {[-4.2, -2.4, 2.4, 4.2].map((bx, bi) => (
        <mesh key={bi} position={[bx, 2.6 + (bi % 2) * 0.7, -5.6]}>
          <sphereGeometry args={[0.16, 10, 8]} />
          <meshBasicMaterial
            color={bi % 2 === 0 ? '#fde047' : '#93c5fd'}
            transparent
            opacity={0.7 + 0.2 * Math.sin(frame * 0.08 + bi)}
          />
        </mesh>
      ))}

      {/* Plush Navy Velvet Talk-Show Sofa (seat surface cleanly at y = 1.05!) */}
      <group position={[0, 0, -1.6]}>
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 1.12, 2.1]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.78} />
        </mesh>
        <mesh position={[0, 1.85, -0.82]} castShadow>
          <boxGeometry args={[6.4, 1.85, 0.52]} />
          <meshStandardMaterial color="#172554" roughness={0.82} />
        </mesh>
        {[-3.0, 3.0].map((ax, ai) => (
          <mesh key={ai} position={[ax, 1.25, 0]} castShadow>
            <boxGeometry args={[0.56, 1.4, 2.15]} />
            <meshStandardMaterial color="#1e3a8a" roughness={0.78} />
          </mesh>
        ))}
      </group>

      {/* Sleek Glass Coffee Table + Turkish Tea Glass in front of sofa */}
      <group position={[0, 0, 1.25]}>
        <mesh position={[0, 0.92, 0]} castShadow>
          <boxGeometry args={[3.4, 0.12, 1.45]} />
          <meshPhysicalMaterial color="#e2e8f0" roughness={0.12} transmission={0.45} transparent opacity={0.85} />
        </mesh>
        {[
          [-1.4, -0.5],
          [1.4, -0.5],
          [-1.4, 0.5],
          [1.4, 0.5],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.45, lz]}>
            <cylinderGeometry args={[0.06, 0.06, 0.9, 10]} />
            <meshStandardMaterial color="#facc15" metalness={0.7} roughness={0.22} />
          </mesh>
        ))}
        {/* Turkish Çay glass + red tea saucer */}
        <group position={[0.45, 1.0, 0]}>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.24, 0.18, 0.04, 14]} />
            <meshStandardMaterial color="#ffffff" roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.13, 0.11, 0.34, 14]} />
            <meshStandardMaterial color="#991b1b" roughness={0.18} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * 2. Nevzat Demir Tesisleri Twin Camp Bedrooms (ODA 11 TÜMER | ODA 10 SERGEN!)
 */
export const NevzatDemirTwinRoomsV28: React.FC<{
  showTumerDream: boolean;
  showSergenDream: boolean;
  frame: number;
}> = ({showTumerDream, showSergenDream, frame}) => {
  const tumerSign = useMemo(() => getRoomSignTex('ODA 11 • TÜMER'), []);
  const sergenSign = useMemo(() => getRoomSignTex('ODA 10 • SERGEN'), []);
  const tumerDream = useMemo(
    () => getDreamBubbleTex('1-0 TÜMER METİN', '★ TÜMERİN SENARYOSU ★', '#38bdf8'),
    [],
  );
  const sergenDream = useMemo(
    () => getDreamBubbleTex('1-0 SERGEN YALÇIN', '★ SERGENİN SENARYOSU ★', '#facc15'),
    [],
  );
  const bob = Math.sin(frame * 0.07) * 0.14;

  return (
    <group>
      <CinemaLightingV23 preset="blenderWarmInterior" />
      <directionalLight position={[4, 12, 10]} intensity={0.95} color="#dbeafe" castShadow />
      <pointLight position={[-4.5, 6.2, 2.2]} intensity={8} distance={18} decay={1.6} color="#93c5fd" />
      <pointLight position={[4.5, 6.2, 2.2]} intensity={8} distance={18} decay={1.6} color="#fde68a" />

      {/* Warm camp parquet floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 18]} />
        <meshStandardMaterial color="#451a03" roughness={0.62} />
      </mesh>
      {/* Back bedroom wall spanning both rooms */}
      <mesh position={[0, 5.2, -4.6]}>
        <boxGeometry args={[24, 10.6, 0.5]} />
        <meshStandardMaterial color="#1e293b" roughness={0.82} />
      </mesh>
      {/* Central Dividing Wall between Room 11 (Tümer) & Room 10 (Sergen)! */}
      <mesh position={[0, 5.2, -0.8]} castShadow>
        <boxGeometry args={[0.42, 10.6, 7.6]} />
        <meshStandardMaterial color="#334155" roughness={0.78} />
      </mesh>

      {/* ROOM 11: TÜMER METİN (x = -4.5) */}
      <group position={[-4.5, 0, 0]}>
        <mesh position={[0, 6.55, -4.3]}>
          <planeGeometry args={[3.4, 0.95]} />
          <meshBasicMaterial map={tumerSign} toneMapped={false} />
        </mesh>
        {/* Camp Bed (top at y = 1.05) */}
        <mesh position={[0, 0.52, -1.8]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 1.04, 4.4]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.08, -0.9]} castShadow>
          <boxGeometry args={[3.46, 0.24, 2.6]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>
        {/* Pillow */}
        <mesh position={[0, 1.22, -3.2]}>
          <boxGeometry args={[2.2, 0.36, 0.92]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.85} />
        </mesh>
        {/* Floating Glowing Dream Cloud ("1-0 TÜMER METİN") */}
        {showTumerDream ? (
          <mesh position={[0, 4.95 + bob, -1.5]}>
            <planeGeometry args={[3.7, 1.25]} />
            <meshBasicMaterial map={tumerDream} toneMapped={false} />
          </mesh>
        ) : null}
      </group>

      {/* ROOM 10: SERGEN YALÇIN (x = +4.5) */}
      <group position={[4.5, 0, 0]}>
        <mesh position={[0, 6.55, -4.3]}>
          <planeGeometry args={[3.4, 0.95]} />
          <meshBasicMaterial map={sergenSign} toneMapped={false} />
        </mesh>
        {/* Camp Bed */}
        <mesh position={[0, 0.52, -1.8]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 1.04, 4.4]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.08, -0.9]} castShadow>
          <boxGeometry args={[3.46, 0.24, 2.6]} />
          <meshStandardMaterial color="#18181b" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.22, -3.2]}>
          <boxGeometry args={[2.2, 0.36, 0.92]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.85} />
        </mesh>
        {/* Floating Glowing Dream Cloud ("1-0 SERGEN YALÇIN") */}
        {showSergenDream ? (
          <mesh position={[0, 4.95 + bob, -1.5]}>
            <planeGeometry args={[3.7, 1.25]} />
            <meshBasicMaterial map={sergenDream} toneMapped={false} />
          </mesh>
        ) : null}
      </group>
    </group>
  );
};

/**
 * 3. Iconic Night-Time 2003 BJK İNÖNÜ STADYUMU (100. YIL DERBİSİ!)
 */
export const InonuStadium2003V28: React.FC<{
  frame: number;
  isGoal: boolean;
}> = ({frame, isGoal}) => {
  const pitchTex = useMemo(() => getInonuPitchTex(), []);
  const boardTex = useMemo(() => getInonuScoreboardTex(isGoal), [isGoal]);

  const crowd = useMemo(
    () =>
      Array.from({length: 64}).map((_, i) => ({
        x: -20 + (i % 16) * 2.65,
        row: Math.floor(i / 16),
        isWhite: i % 2 === 0,
      })),
    [],
  );

  const confetti = useMemo(
    () =>
      Array.from({length: 72}).map((_, i) => ({
        x: ((i * 37) % 24) - 12,
        y: 2 + ((i * 23) % 13),
        z: ((i * 31) % 22) - 14,
        col: i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#111827' : '#facc15',
        speed: 0.05 + (i % 5) * 0.018,
      })),
    [],
  );

  return (
    <group>
      {/* Guaranteed Deep Electric Night Sky Background (never inherits light interior bg!) */}
      <color attach="background" args={['#050a18']} />
      {/* Epic Night Stadium Floodlight Illumination */}
      <ambientLight intensity={0.55} color="#dbeafe" />
      <directionalLight position={[14, 26, 14]} intensity={1.45} color="#ffffff" castShadow />
      <directionalLight position={[-14, 20, -6]} intensity={0.75} color="#93c5fd" />
      {isGoal ? (
        <pointLight position={[0, 10, -4]} intensity={18} distance={36} decay={1.5} color="#fef08a" />
      ) : null}

      {/* Deep Electric Night Sky Dome */}
      <mesh>
        <sphereGeometry args={[145, 24, 16]} />
        <meshBasicMaterial color="#050a18" side={THREE.BackSide} />
      </mesh>

      {/* Lush Striped Night-Time İnönü Pitch */}
      <mesh position={[0, -0.25, 0]} receiveShadow>
        <boxGeometry args={[36, 0.5, 42]} />
        <meshStandardMaterial map={pitchTex} roughness={0.76} />
      </mesh>

      {/* REALISTIC FULL-SCALE GOAL at z = -14.2 (8.4 wide x 3.6 tall x 2.4 deep!) */}
      <group position={[0, 0, -14.2]}>
        {/* Left & Right Goalposts + Crossbar */}
        <mesh position={[-4.2, 1.8, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 3.6, 12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.25} />
        </mesh>
        <mesh position={[4.2, 1.8, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 3.6, 12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.25} />
        </mesh>
        <mesh position={[0, 3.6, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 8.54, 12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.25} />
        </mesh>
        {/* Crisp Semi-Transparent Goal Netting */}
        <mesh position={[0, 1.8, -2.4]}>
          <planeGeometry args={[8.4, 3.6, 16, 8]} />
          <meshBasicMaterial color="#e2e8f0" wireframe transparent opacity={0.55} />
        </mesh>
        <mesh position={[-4.2, 1.8, -1.2]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.4, 3.6, 6, 8]} />
          <meshBasicMaterial color="#e2e8f0" wireframe transparent opacity={0.55} />
        </mesh>
        <mesh position={[4.2, 1.8, -1.2]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[2.4, 3.6, 6, 8]} />
          <meshBasicMaterial color="#e2e8f0" wireframe transparent opacity={0.55} />
        </mesh>
        <mesh position={[0, 3.6, -1.2]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[8.4, 2.4, 16, 5]} />
          <meshBasicMaterial color="#e2e8f0" wireframe transparent opacity={0.55} />
        </mesh>
      </group>

      {/* Iconic Kapalı / Yeni Açık Black & White Tiered Stadium Stands at z = -20.5 */}
      <group position={[0, 0, -20.5]}>
        {[0, 1, 2, 3].map((tier) => (
          <mesh key={tier} position={[0, 1.5 + tier * 2.1, -tier * 2.2]}>
            <boxGeometry args={[48, 2.1, 2.3]} />
            <meshStandardMaterial color={tier % 2 === 0 ? '#090d16' : '#e2e8f0'} roughness={0.8} />
          </mesh>
        ))}

        {/* Roaring Siyah-Beyaz Fans bouncing intensely on goal! */}
        {crowd.map((c, idx) => {
          const jump = isGoal ? Math.abs(Math.sin(frame * 0.28 + idx)) * 0.95 : Math.abs(Math.sin(frame * 0.08 + idx)) * 0.22;
          return (
            <group key={idx} position={[c.x, 3.1 + c.row * 2.1 + jump, -c.row * 2.2 + 0.4]}>
              <mesh position={[0, 0.45, 0]}>
                <boxGeometry args={[0.76, 0.92, 0.46]} />
                <meshStandardMaterial color={c.isWhite ? '#f8fafc' : '#111827'} roughness={0.65} />
              </mesh>
              <mesh position={[0, 1.2, 0]}>
                <sphereGeometry args={[0.38, 10, 8]} />
                <meshStandardMaterial color="#e8bf9a" roughness={0.6} />
              </mesh>
            </group>
          );
        })}

        {/* Glowing Red/Gold Stadium Flares in the Stands! */}
        {[-12, -5.5, 5.5, 12].map((fx, fi) => (
          <group key={fi} position={[fx, 6.4, -2.5]}>
            <mesh>
              <sphereGeometry args={[isGoal ? 0.55 : 0.34, 12, 10]} />
              <meshBasicMaterial color={isGoal ? '#fef08a' : '#ef4444'} />
            </mesh>
            <mesh position={[0, 1.1 + ((frame * 0.03 + fi) % 1.2), 0]}>
              <sphereGeometry args={[0.68, 10, 8]} />
              <meshBasicMaterial color="#fca5a5" transparent opacity={0.32} depthWrite={false} />
            </mesh>
          </group>
        ))}

        {/* Blazing Stadium Floodlight Towers flanking scoreboard */}
        {[-16.5, 16.5].map((tx, ti) => (
          <group key={ti} position={[tx, 14.5, -5.5]}>
            <mesh>
              <boxGeometry args={[4.4, 2.2, 0.5]} />
              <meshStandardMaterial color="#ffffff" emissive="#fffbeb" emissiveIntensity={2.6} />
            </mesh>
          </group>
        ))}

        {/* GIANT 100. YIL SCOREBOARD (sized cleanly for 9:16 edge-to-edge readability!) */}
        <group position={[0, 11.8, -4.5]}>
          <mesh castShadow>
            <boxGeometry args={[12.4, 4.2, 0.48]} />
            <meshStandardMaterial color="#090d16" />
          </mesh>
          <mesh position={[0, 0, 0.28]}>
            <planeGeometry args={[11.9, 3.85]} />
            <meshBasicMaterial map={boardTex} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* MASSIVE 100. YIL CHAMPIONSHIP CONFETTI STORM ON GOAL! */}
      {isGoal
        ? confetti.map((cf, ci) => {
            const cy = 14.5 - ((frame * cf.speed + ci * 0.9) % 13.5);
            return (
              <mesh
                key={ci}
                position={[cf.x, cy, cf.z]}
                rotation={[frame * 0.1 + ci, frame * 0.14 + ci, 0]}
              >
                <planeGeometry args={[0.42, 0.26]} />
                <meshBasicMaterial color={cf.col} side={THREE.DoubleSide} />
              </mesh>
            );
          })
        : null}
    </group>
  );
};

/**
 * 4. Glowing Golden Tactical Pass Arrow right above the İnönü pitch!
 */
export const TacticalPassArc3D: React.FC<{
  from: [number, number, number];
  to: [number, number, number];
  color?: string;
}> = ({from, to, color = '#facc15'}) => {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const len = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const midX = (from[0] + to[0]) * 0.5;
  const midZ = (from[2] + to[2]) * 0.5;

  return (
    <group position={[midX, 0.24, midZ]} rotation={[0, angle, 0]}>
      <mesh>
        <boxGeometry args={[0.38, 0.08, Math.max(0.5, len - 0.9)]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[0, 0.04, len * 0.5 - 0.45]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.62, 1.05, 4]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.8} />
      </mesh>
    </group>
  );
};
