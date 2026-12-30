import React, {useMemo} from 'react';
import * as THREE from 'three';
import {CinemaLightingV23} from '../lighting/CinemaLightingV23';

/**
 * Engine V27 — `@lowkey_turkish` Hyper-Turkish Surreal Toy-Pixar 3D Sets & Props
 *   "BİM POŞETİ KURALI!"
 * 1. BimPoseti3D            — Iconic Turkish white/red/blue `BİM • 0,50 TL` plastic bag with crisp barcode!
 * 2. DuckSlippers3D         — Signature yellow 3D duck slippers with orange beaks!
 * 3. StadiumTurnikeGateV27  — Bright stadium entrance turnstile with red->green barcode scanner!
 * 4. TiltingStadiumPitchV27 — Entire stadium pitch that literally tilts 28° LEFT while players slide to corner!
 * 5. MeseSokagiHouseFrontV27— Pastel Turkish street house facade with blue `MEŞE SOKAĞI 14` plaque!
 * 6. TurkishKofteDinnerV27  — Warm dining room with double-decker Turkish Çaydanlık, köfte plates & TUZ shaker!
 */

const texCache = new Map<string, THREE.CanvasTexture>();

function getBimBagTex(): THREE.CanvasTexture {
  const key = 'bim_poset_v27';
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle plastic bag crinkle shading
  ctx.fillStyle = 'rgba(203, 213, 225, 0.25)';
  ctx.fillRect(0, 0, 52, 512);
  ctx.fillRect(460, 0, 52, 512);

  // Classic bold red-navy BİM-style supermarket logo block
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(68, 72, 376, 152);
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 14;
  ctx.strokeRect(68, 72, 376, 152);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 124px "Arial Black", Impact, sans-serif';
  ctx.fillText('BİM', 256, 154);

  // Price tag "0,50 TL"
  ctx.fillStyle = '#1e3a8a';
  ctx.font = '900 42px "Arial Black", sans-serif';
  ctx.fillText('POŞET  •  0,50 TL', 256, 278);

  // Crisp realistic black barcode bars (for the turnstile scanner macro shot!)
  ctx.fillStyle = '#090d16';
  const bars = [12, 6, 18, 8, 6, 14, 10, 6, 18, 8, 12, 6, 16, 8, 10, 14];
  let bx = 94;
  for (let i = 0; i < bars.length; i++) {
    ctx.fillRect(bx, 326, bars[i], 112);
    bx += bars[i] + (i % 2 === 0 ? 8 : 11);
  }
  ctx.font = '700 28px monospace';
  ctx.fillText('8 690050 190300', 256, 468);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

function getGateSignTex(): THREE.CanvasTexture {
  const key = 'stadyum_giris_v27';
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1024, 256);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 16;
  ctx.strokeRect(12, 12, 1000, 232);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 84px "Arial Black", Impact, sans-serif';
  ctx.fillText('STADYUM GİRİŞ', 512, 96);
  ctx.fillStyle = '#facc15';
  ctx.font = '900 44px "Arial Black", sans-serif';
  ctx.fillText('BİLET BARKODU OKUTUNUZ', 512, 184);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

function getStreetPlaqueTex(): THREE.CanvasTexture {
  const key = 'mese_sokagi_14_v27';
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  // Classic Turkish municipal blue street plaque with white border!
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 768, 256);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 740, 228);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 66px "Arial Black", sans-serif';
  ctx.fillText('MEŞE SOKAĞI', 384, 96);
  ctx.font = '900 72px "Arial Black", sans-serif';
  ctx.fillStyle = '#fef08a';
  ctx.fillText('NO: 14', 384, 182);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

function getToyPitchTex(): THREE.CanvasTexture {
  const key = 'toy_pitch_v27';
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
  ctx.lineWidth = 14;
  ctx.strokeRect(56, 56, 912, 912);
  ctx.beginPath();
  ctx.moveTo(56, 512);
  ctx.lineTo(968, 512);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(512, 512, 125, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeRect(270, 56, 484, 180);
  ctx.strokeRect(270, 788, 484, 180);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

/**
 * 1. Iconic Turkish 50-Kuruş `BİM` Plastic Bag (handheld OR puffed cleanly over Referee's head!)
 */
export const BimPoseti3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  puffedOverHead?: boolean;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, puffedOverHead = false}) => {
  const tex = useMemo(() => getBimBagTex(), []);
  const bw = puffedOverHead ? 1.56 : 0.92;
  const bh = puffedOverHead ? 1.52 : 1.04;
  const bd = puffedOverHead ? 1.56 : 0.36;
  const pw = bw * 0.94;
  const ph = bh * 0.94;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main white plastic bag body */}
      <mesh castShadow>
        <boxGeometry args={[bw, bh, bd]} />
        <meshPhysicalMaterial color="#f8fafc" roughness={0.35} clearcoat={0.35} />
      </mesh>
      {/* Front & Back BİM + 0,50 TL + Barcode decal */}
      <mesh position={[0, 0, bd / 2 + 0.008]}>
        <planeGeometry args={[pw, ph]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -(bd / 2 + 0.008)]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[pw, ph]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* Twin plastic bag handles */}
      {[-bw * 0.34, bw * 0.34].map((hx, i) => (
        <mesh key={i} position={[hx, bh * 0.5 + 0.14, 0]}>
          <torusGeometry args={[0.16, 0.045, 8, 14, Math.PI]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Classic Sculpted Turkish Dad Mustache (for Baba Mahmut — bone-locked to `faceFront`, sits cleanly in front of nose/lip!)
 */
export const TurkishDadMustache3D: React.FC = () => (
  <group position={[0, -0.14, 0.64]}>
    {/* Thick arched dark-brown Turkish dad mustache */}
    <mesh position={[0, 0.02, 0]} castShadow>
      <boxGeometry args={[0.56, 0.13, 0.10]} />
      <meshStandardMaterial color="#2b1810" roughness={0.85} />
    </mesh>
    <mesh position={[-0.27, -0.04, -0.02]} rotation={[0, 0, 0.42]} castShadow>
      <boxGeometry args={[0.22, 0.11, 0.09]} />
      <meshStandardMaterial color="#2b1810" roughness={0.85} />
    </mesh>
    <mesh position={[0.27, -0.04, -0.02]} rotation={[0, 0, -0.42]} castShadow>
      <boxGeometry args={[0.22, 0.11, 0.09]} />
      <meshStandardMaterial color="#2b1810" roughness={0.85} />
    </mesh>
  </group>
);

/**
 * 2. Signature `@lowkey_turkish` Cute Yellow 3D Duck Slippers!
 */
export const DuckSlippers3D: React.FC<{position: [number, number, number]; rotationY?: number}> = ({
  position,
  rotationY = 0,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {[-0.45, 0.45].map((sx, i) => (
      <group key={i} position={[sx, 0.24, 0.14]}>
        {/* Plush yellow duck slipper body */}
        <mesh castShadow>
          <boxGeometry args={[0.88, 0.46, 1.18]} />
          <meshStandardMaterial color="#facc15" roughness={0.72} />
        </mesh>
        {/* Cute orange duck bill sticking out front! */}
        <mesh position={[0, -0.04, 0.70]} castShadow>
          <boxGeometry args={[0.52, 0.22, 0.32]} />
          <meshStandardMaterial color="#f97316" roughness={0.5} />
        </mesh>
        {/* Tiny glossy black duck button eyes */}
        {[-0.24, 0.24].map((ex, ei) => (
          <mesh key={ei} position={[ex, 0.12, 0.56]}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshStandardMaterial color="#090d16" roughness={0.2} />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

/**
 * 3. Bright Cozy-Toy Stadium Entrance Turnstile with Red -> Green Scanner Light!
 */
export const StadiumTurnikeGateV27: React.FC<{
  scannedGreen: boolean;
  armSpin?: number;
}> = ({scannedGreen, armSpin = 0}) => {
  const signTex = useMemo(() => getGateSignTex(), []);
  const lightCol = scannedGreen ? '#22c55e' : '#ef4444';

  return (
    <group>
      <CinemaLightingV23 preset="blenderWarmInterior" />
      <directionalLight position={[8, 16, 12]} intensity={1.25} color="#fffbeb" castShadow />
      <pointLight position={[0, 7.5, 3]} intensity={9} distance={24} decay={1.6} color="#ffffff" />

      {/* Clean light-grey concrete stadium entry plaza */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.78} />
      </mesh>
      {/* Back Stadium Concrete Entry Arch Wall */}
      <mesh position={[0, 5.5, -6.5]} receiveShadow>
        <boxGeometry args={[24, 11, 0.8]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
      </mesh>
      {/* Bright Stadium Tunnel Opening leading to green pitch behind gate */}
      <mesh position={[0, 2.8, -6.0]}>
        <planeGeometry args={[5.4, 5.6]} />
        <meshBasicMaterial color="#16a34a" />
      </mesh>
      {/* Crisp Overhead "STADYUM GİRİŞ • BİLET BARKODU OKUTUNUZ" Sign */}
      <group position={[0, 7.4, -5.9]}>
        <mesh castShadow>
          <boxGeometry args={[9.4, 2.3, 0.3]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 0, 0.18]}>
          <planeGeometry args={[9.0, 2.05]} />
          <meshBasicMaterial map={signTex} toneMapped={false} />
        </mesh>
      </group>

      {/* Metallic Turnstile Pedestal at [0, 0, 0] with Red -> Green Barcode Scanner Reader! */}
      <group position={[0, 0, 0]}>
        <mesh position={[1.45, 1.35, 0]} castShadow>
          <boxGeometry args={[1.1, 2.7, 1.8]} />
          <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh position={[-1.95, 1.35, 0]} castShadow>
          <boxGeometry args={[0.9, 2.7, 1.8]} />
          <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.45} />
        </mesh>
        {/* Glowing Barcode Scanner Pad on top of right turnstile box! */}
        <mesh position={[1.45, 2.74, 0.35]}>
          <boxGeometry args={[0.78, 0.12, 0.78]} />
          <meshStandardMaterial color="#090d16" roughness={0.2} />
        </mesh>
        <mesh position={[1.45, 2.82, 0.35]}>
          <boxGeometry args={[0.62, 0.05, 0.62]} />
          <meshStandardMaterial color={lightCol} emissive={lightCol} emissiveIntensity={2.0} />
        </mesh>
        {/* Big unmistakable Red/Green Status Beacon Lamp! */}
        <mesh position={[1.45, 3.35, -0.3]}>
          <sphereGeometry args={[0.38, 16, 14]} />
          <meshStandardMaterial color={lightCol} emissive={lightCol} emissiveIntensity={2.4} />
        </mesh>
        {/* 3-Arm Chrome Turnstile Tripod spinning open when BİM bag scans GREEN! */}
        <group position={[0.75, 1.72, 0]} rotation={[armSpin, 0, 0]}>
          {[0, 1, 2].map((ai) => (
            <mesh
              key={ai}
              position={[-0.95, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.07, 0.07, 2.1, 10]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.55} roughness={0.22} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};

/**
 * 4. Surreal Toy-Pixar Football Pitch That Literally TILTS 28° LEFT ("Ama saha Bİ TEK SOLA yatıyor!")
 */
export const TiltingStadiumPitchV27: React.FC<{
  tiltProgress: number; // 0 = flat green pitch, 1 = tilted 30° LEFT & all players piled in left corner!
}> = ({tiltProgress}) => {
  const pitchTex = useMemo(() => getToyPitchTex(), []);
  const tiltRad = tiltProgress * 0.54;

  // 16 Toy-like colorful footballers positioned CLEAR of the center camera corridor (z in [-2.5..+5.5] & x in [-5.5..+4.5])
  // so zero background player ever blocks the duck-slippers or referee close-ups, while filling the bird's-eye tilt shot!
  const players = useMemo(() => {
    const spots: Array<[number, number]> = [
      [-8.2, -8.5], [-4.2, -8.2], [0.5, -8.6], [5.8, -8.0],
      [-8.5, -4.6], [-3.8, -4.8], [1.4, -5.0], [6.4, -4.4],
      [-8.6, 0.2],  [-8.0, 4.4],  [6.6, -0.4], [6.8, 4.2],
      [-6.8, 7.6],  [-1.8, 7.8],  [2.8, 7.6],  [7.4, 7.8],
    ];
    return spots.map(([sx, sz], i) => ({
      startX: sx,
      startZ: sz,
      endX: -10.2 + (i % 3) * 0.85,
      endZ: -9.5 + (i % 5) * 1.15,
      shirt: i % 2 === 0 ? '#dc2626' : '#facc15',
      shorts: i % 2 === 0 ? '#111827' : '#1e3a8a',
    }));
  }, []);

  const slideEase = tiltProgress * tiltProgress;

  return (
    <group>
      <CinemaLightingV23 preset="daylightCrispTown" />
      <directionalLight position={[12, 26, 12]} intensity={1.35} color="#fffbeb" castShadow />

      {/* Bright sunny blue sky dome */}
      <mesh>
        <sphereGeometry args={[120, 24, 16]} />
        <meshBasicMaterial color="#38bdf8" side={THREE.BackSide} />
      </mesh>

      {/* THE ENTIRE PITCH GROUP TILTS LEFT ON Z-AXIS! */}
      <group rotation={[0, 0, tiltRad]}>
        <mesh position={[0, -0.25, 0]} receiveShadow>
          <boxGeometry args={[26, 0.5, 26]} />
          <meshStandardMaterial map={pitchTex} roughness={0.78} />
        </mesh>
        {/* Outer red stadium running track rim */}
        <mesh position={[0, -0.35, 0]}>
          <boxGeometry args={[32, 0.35, 32]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.85} />
        </mesh>
        {/* Twin White Goals at North & South Ends */}
        {[-10.8, 10.8].map((gz, gi) => (
          <group key={gi} position={[0, 0, gz]}>
            <mesh position={[-3.2, 1.4, 0]}>
              <cylinderGeometry args={[0.12, 0.12, 2.8, 10]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[3.2, 1.4, 0]}>
              <cylinderGeometry args={[0.12, 0.12, 2.8, 10]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 2.8, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.12, 0.12, 6.6, 10]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}

        {/* Left Corner Flag where all 22 footballers pile up! */}
        <group position={[-11.2, 0, -10.8]}>
          <mesh position={[0, 1.4, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 2.8, 8]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.45, 2.4, 0]}>
            <boxGeometry args={[0.85, 0.55, 0.05]} />
            <meshStandardMaterial color="#facc15" />
          </mesh>
        </group>

        {/* Giant Soccer Ball rolling downhill into the left corner flag! */}
        <mesh
          position={[
            0 + (-10.4 - 0) * slideEase,
            0.78,
            0 + (-10.2 - 0) * slideEase,
          ]}
          castShadow
        >
          <sphereGeometry args={[0.72, 16, 14]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} />
        </mesh>

        {/* Sliding Cartoon Footballers piling up toward the Left Corner Flag! */}
        {players.map((pl, idx) => {
          const px = pl.startX + (pl.endX - pl.startX) * slideEase;
          const pz = pl.startZ + (pl.endZ - pl.startZ) * slideEase;
          const tumble = slideEase * (idx % 2 === 0 ? 1.4 : -1.2);
          return (
            <group key={idx} position={[px, 0.9, pz]} rotation={[tumble * 0.5, idx, tumble]}>
              <mesh position={[0, 0.55, 0]} castShadow>
                <boxGeometry args={[0.78, 0.92, 0.48]} />
                <meshStandardMaterial color={pl.shirt} roughness={0.6} />
              </mesh>
              <mesh position={[0, 1.32, 0]} castShadow>
                <sphereGeometry args={[0.42, 12, 10]} />
                <meshStandardMaterial color="#f2cca8" roughness={0.55} />
              </mesh>
              <mesh position={[0, -0.2, 0]}>
                <boxGeometry args={[0.74, 0.65, 0.46]} />
                <meshStandardMaterial color={pl.shorts} roughness={0.65} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
};

/**
 * 5. Suburban Turkish House Exterior with Iconic Blue `MEŞE SOKAĞI NO: 14` Street Plaque!
 */
export const MeseSokagiHouseFrontV27: React.FC = () => {
  const plaqueTex = useMemo(() => getStreetPlaqueTex(), []);
  return (
    <group>
      <CinemaLightingV23 preset="daylightCrispTown" />
      <directionalLight position={[10, 18, 14]} intensity={1.3} color="#fffbeb" castShadow />
      <mesh>
        <sphereGeometry args={[95, 24, 16]} />
        <meshBasicMaterial color="#7dd3fc" side={THREE.BackSide} />
      </mesh>
      {/* Green front lawn & stone walkway */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#4ade80" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.03, 5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.4, 10]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      {/* Cozy Pastel Peach Turkish Apartment / House Facade */}
      <group position={[0, 0, -4.5]}>
        <mesh position={[0, 4.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[12.5, 8.8, 7.2]} />
          <meshStandardMaterial color="#fed7aa" roughness={0.82} />
        </mesh>
        {/* Terracotta sloped roof */}
        <mesh position={[0, 10.2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[9.4, 3.6, 4]} />
          <meshStandardMaterial color="#c2410c" roughness={0.85} />
        </mesh>
        {/* Cozy wooden front door */}
        <mesh position={[0, 2.0, 3.65]}>
          <boxGeometry args={[2.1, 4.0, 0.16]} />
          <meshStandardMaterial color="#78350f" roughness={0.65} />
        </mesh>
        {/* Glowing warm dining room windows */}
        {[-3.8, 3.8].map((wx, wi) => (
          <mesh key={wi} position={[wx, 4.6, 3.66]}>
            <planeGeometry args={[2.3, 2.4]} />
            <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={0.45} />
          </mesh>
        ))}
        {/* ICONIC BLUE MUNICIPAL STREET PLAQUE: "MEŞE SOKAĞI • NO: 14" */}
        <mesh position={[0, 5.4, 3.72]}>
          <planeGeometry args={[4.6, 1.55]} />
          <meshBasicMaterial map={plaqueTex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * 6. Cozy Turkish Family Dinner Room ("İçeride bi aile. Baba Mahmut: Tuzu uzat İsmail.")
 * - Complete enclosed pastel dining room, checkered tablecloth, gleaming double-decker Çaydanlık,
 *   sizzling Köfte plates & Salt Shaker ("TUZ")!
 */
export const TurkishKofteDinnerV27: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / 60;
  return (
    <group>
      <CinemaLightingV23 preset="blenderWarmInterior" />
      <directionalLight position={[8, 14, 10]} intensity={1.15} color="#fff7ed" castShadow />
      <pointLight position={[0, 7.2, 1.5]} intensity={9} distance={22} decay={1.6} color="#fef3c7" />

      {/* Warm parquet floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <meshStandardMaterial color="#b45309" roughness={0.55} />
      </mesh>
      {/* Warm cream dining room walls + ceiling */}
      <mesh position={[0, 5.2, -6.8]}>
        <boxGeometry args={[22, 10.6, 0.45]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.85} />
      </mesh>
      <mesh position={[-9.5, 5.2, 0]}>
        <boxGeometry args={[0.45, 10.6, 20]} />
        <meshStandardMaterial color="#fde68a" roughness={0.85} />
      </mesh>
      <mesh position={[9.5, 5.2, 0]}>
        <boxGeometry args={[0.45, 10.6, 20]} />
        <meshStandardMaterial color="#fde68a" roughness={0.85} />
      </mesh>
      <mesh position={[0, 10.2, 0]}>
        <boxGeometry args={[22, 0.4, 20]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      {/* Cozy Turkish Family Dining Table at [0, 0, 0.2] (tabletop cleanly at y = 1.95!) */}
      <group position={[0, 0, 0.2]}>
        <mesh position={[0, 1.88, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.8, 0.18, 2.8]} />
          <meshStandardMaterial color="#fef2f2" roughness={0.65} />
        </mesh>
        {/* Red decorative table runner */}
        <mesh position={[0, 1.98, 0]}>
          <boxGeometry args={[5.82, 0.04, 0.85]} />
          <meshStandardMaterial color="#dc2626" roughness={0.75} />
        </mesh>
        {[
          [-2.5, -1.1],
          [2.5, -1.1],
          [-2.5, 1.1],
          [2.5, 1.1],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.92, lz]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 1.84, 10]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
        ))}

        {/* ICONIC DOUBLE-DECKER STAINLESS STEEL TURKISH ÇAYDANLIK! */}
        <group position={[-2.18, 2.0, 0.25]}>
          {/* Bottom kettle */}
          <mesh position={[0, 0.44, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.56, 0.88, 20]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.52} roughness={0.22} />
          </mesh>
          {/* Upper teapot (Demlik) */}
          <mesh position={[0, 1.12, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.40, 0.62, 20]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.52} roughness={0.22} />
          </mesh>
          {/* Lid knob */}
          <mesh position={[0, 1.48, 0]}>
            <sphereGeometry args={[0.09, 10, 8]} />
            <meshStandardMaterial color="#dc2626" roughness={0.35} />
          </mesh>
          {/* Spout */}
          <mesh position={[0.42, 1.16, 0]} rotation={[0, 0, -0.68]}>
            <cylinderGeometry args={[0.05, 0.08, 0.52, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.52} roughness={0.22} />
          </mesh>
          {/* Subtle small rising tea steam (clear of Mahmut's face!) */}
          <mesh position={[0.55, 1.52 + ((t * 0.5) % 0.42), 0]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.22} depthWrite={false} />
          </mesh>
        </group>

        {/* Big Plate of Sizzling Turkish Köfte & Red Tomatoes in Center! */}
        <group position={[0.15, 2.02, 0.1]}>
          <mesh>
            <cylinderGeometry args={[0.85, 0.68, 0.08, 22]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.2} />
          </mesh>
          {[
            [-0.28, 0.1, -0.18],
            [0.24, 0.1, -0.15],
            [-0.1, 0.1, 0.24],
            [0.32, 0.1, 0.2],
            [-0.32, 0.1, 0.18],
          ].map(([kx, ky, kz], ki) => (
            <mesh key={ki} position={[kx, ky, kz]} scale={[1.2, 0.65, 0.9]}>
              <sphereGeometry args={[0.18, 10, 8]} />
              <meshStandardMaterial color="#5c2d16" roughness={0.72} />
            </mesh>
          ))}
        </group>

        {/* White Porcelain Salt Shaker ("TUZ") right beside our shrunk protagonist! */}
        <group position={[1.15, 2.0, 0.52]}>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.17, 0.21, 0.56, 16]} />
            <meshStandardMaterial color="#ffffff" roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.28, 0.19]}>
            <boxGeometry args={[0.24, 0.14, 0.04]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.59, 0]}>
            <cylinderGeometry args={[0.175, 0.175, 0.12, 16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.55} roughness={0.22} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
