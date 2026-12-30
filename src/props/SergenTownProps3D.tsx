import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import type {ModernFaceMood} from '../components/ModernVectorFace';
import type {PoseName} from '../animation/poses';

const bannerTexCache = new Map<string, THREE.CanvasTexture>();

function getSignTexture(title: string, subtitle: string, bg: string, fg: string, border: string): THREE.CanvasTexture {
  const key = `${title}|${subtitle}|${bg}|${fg}|${border}`;
  const cached = bannerTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = border;
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, 492, 236);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = fg;
    ctx.font = '900 50px "Montserrat", "Arial Black", sans-serif';
    ctx.fillText(title, 256, subtitle ? 98 : 128, 460);

    if (subtitle) {
      ctx.font = '800 32px "Montserrat", "Arial Black", sans-serif';
      ctx.fillStyle = border;
      ctx.fillText(subtitle, 256, 174, 460);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  bannerTexCache.set(key, tex);
  return tex;
}

function getJerseyFrontTexture(
  numberText: string,
  nameText: string,
  stripeA = '#0f172a',
  stripeB = '#f8fafc',
  collar = '#0f172a',
): THREE.CanvasTexture {
  const key = `jersey_v3_front|${numberText}|${nameText}|${stripeA}|${stripeB}|${collar}`;
  const cached = bannerTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // 5 crisp vertical football jersey stripes edge-to-edge
    const stripes = 5;
    const sw = 512 / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
      ctx.fillRect(i * sw, 0, sw + 2, 512);
    }
    // Classic V-neck collar trim
    ctx.fillStyle = collar;
    ctx.fillRect(0, 0, 512, 30);
    ctx.beginPath();
    ctx.moveTo(192, 24);
    ctx.lineTo(256, 78);
    ctx.lineTo(320, 24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Classic Black-White-Red Club Crest Shield on left chest
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(350, 74, 72, 82, 16);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(366, 84, 14, 62);
    ctx.fillRect(392, 84, 14, 62);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(386, 114, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(350, 74, 72, 82, 16);
    ctx.stroke();

    // Crisp dark center number & name plate
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fillRect(92, 178, 328, 224);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 10;
    ctx.strokeRect(92, 178, 328, 224);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 132px "Montserrat", "Arial Black", sans-serif';
    ctx.fillText(numberText, 256, 264);

    ctx.fillStyle = '#fde047';
    ctx.font = '900 50px "Montserrat", "Arial Black", sans-serif';
    ctx.fillText(nameText, 256, 360, 300);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  bannerTexCache.set(key, tex);
  return tex;
}

function getJerseyBackTexture(
  numberText: string,
  nameText: string,
  stripeA = '#0f172a',
  stripeB = '#f8fafc',
): THREE.CanvasTexture {
  const key = `jersey_v3_back|${numberText}|${nameText}|${stripeA}|${stripeB}`;
  const cached = bannerTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const stripes = 5;
    const sw = 512 / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
      ctx.fillRect(i * sw, 0, sw + 2, 512);
    }
    // Authentic match back-plate: NAME on top, HUGE #10 below!
    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.fillRect(66, 56, 380, 388);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 10;
    ctx.strokeRect(66, 56, 380, 388);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fde047';
    ctx.font = '900 62px "Montserrat", "Arial Black", sans-serif';
    ctx.fillText(nameText, 256, 126, 340);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 220px "Montserrat", "Arial Black", sans-serif';
    ctx.fillText(numberText, 256, 306);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  bannerTexCache.set(key, tex);
  return tex;
}

function getSergenFaceDetailTexture(): THREE.CanvasTexture {
  const key = 'sergen_face_ultra_v3';
  const cached = bannerTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);

    // 1. Natural salt-and-pepper temple sideburns & 3-day stubble beard along jaw/cheeks
    const grad = ctx.createLinearGradient(0, 260, 0, 512);
    grad.addColorStop(0, 'rgba(30, 30, 36, 0)');
    grad.addColorStop(0.25, 'rgba(30, 30, 36, 0.78)');
    grad.addColorStop(0.65, 'rgba(48, 54, 66, 0.92)');
    grad.addColorStop(1, 'rgba(24, 24, 30, 0.96)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(36, 200);
    ctx.lineTo(106, 200);
    ctx.quadraticCurveTo(138, 338, 194, 364);
    ctx.quadraticCurveTo(256, 392, 318, 364);
    ctx.quadraticCurveTo(374, 338, 406, 200);
    ctx.lineTo(476, 200);
    ctx.lineTo(476, 506);
    ctx.lineTo(36, 506);
    ctx.closePath();
    ctx.fill();

    // 2. Signature Sergen silver-grey temple sideburns
    const sideGrad = ctx.createLinearGradient(0, 170, 0, 330);
    sideGrad.addColorStop(0, 'rgba(203, 213, 225, 0.85)');
    sideGrad.addColorStop(1, 'rgba(148, 163, 184, 0.25)');
    ctx.fillStyle = sideGrad;
    ctx.fillRect(40, 175, 42, 130);
    ctx.fillRect(430, 175, 42, 130);

    // 3. Soft salt-and-pepper beard stubble flecks along chin & jaw
    ctx.fillStyle = 'rgba(226, 232, 240, 0.68)';
    for (let i = 0; i < 64; i++) {
      const fx = 62 + ((i * 67) % 388);
      const fy = 382 + ((i * 29) % 112);
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2 + (i % 3) * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Subtle Sergen mustache trim right beneath nose / above mouth (never covers mouth!)
    ctx.fillStyle = 'rgba(39, 39, 42, 0.82)';
    ctx.beginPath();
    ctx.roundRect(198, 250, 116, 16, 8);
    ctx.fill();

    // 5. Characteristic thick dark Sergen eyebrows right above eye band
    ctx.fillStyle = '#18181b';
    ctx.save();
    ctx.translate(188, 132);
    ctx.rotate(0.08);
    ctx.beginPath();
    ctx.roundRect(-42, -10, 84, 20, 8);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(324, 132);
    ctx.rotate(-0.08);
    ctx.beginPath();
    ctx.roundRect(-42, -10, 84, 20, 8);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  bannerTexCache.set(key, tex);
  return tex;
}

/**
 * Ultra Sergen Yalçın curved face overlay: thick dark eyebrows, subtle upper mustache,
 * salt-and-pepper temple sideburns and realistic 3-day stubble beard!
 */
export const SergenBeard3D: React.FC = () => {
  const faceTex = useMemo(() => getSergenFaceDetailTexture(), []);
  return (
    <mesh position={[0, -0.02, 0]} rotation={[0, -Math.PI * 0.43, 0]}>
      <cylinderGeometry args={[0.644, 0.644, 1.08, 32, 1, true, 0, Math.PI * 0.86]} />
      <meshStandardMaterial
        map={faceTex}
        transparent
        depthWrite={false}
        roughness={0.85}
        polygonOffset
        polygonOffsetFactor={-2}
      />
    </mesh>
  );
};

/**
 * Signature Sergen Yalçın slicked-back dark salt-and-pepper hair accents mounted on `headTop`
 */
export const SergenSaltPepperHairOverlay3D: React.FC = () => {
  return (
    <group position={[0, 0.04, 0]}>
      {/* Swept-back voluminous top ridge */}
      <mesh position={[0, 0.22, -0.04]} rotation={[-0.14, 0, 0]} castShadow>
        <boxGeometry args={[1.18, 0.26, 1.18]} />
        <meshStandardMaterial color="#18181b" roughness={0.62} />
      </mesh>
      {/* Signature silver-grey salt-and-pepper streaks at both temples */}
      <mesh position={[-0.58, 0.04, 0.14]}>
        <boxGeometry args={[0.14, 0.28, 0.56]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.68} />
      </mesh>
      <mesh position={[0.58, 0.04, 0.14]}>
        <boxGeometry args={[0.14, 0.28, 0.56]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.68} />
      </mesh>
      {/* Subtle silver highlights across front hairline */}
      <mesh position={[-0.22, 0.28, 0.36]}>
        <boxGeometry args={[0.24, 0.08, 0.34]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
      </mesh>
      <mesh position={[0.24, 0.26, 0.32]}>
        <boxGeometry args={[0.22, 0.08, 0.32]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.65} />
      </mesh>
    </group>
  );
};

export interface SergenClone3DProps {
  variant?: 'coach' | 'jersey';
  position?: [number, number, number];
  rotationY?: number;
  pose?: PoseName;
  poseTime?: number;
  faceMood?: ModernFaceMood;
  speakingRms?: number;
  headLookAtYaw?: number;
  headLookAtPitch?: number;
  eyeLook?: [number, number];
  autoGaitDistance?: number;
  autoGaitSpeed?: number;
  scale?: number;
  rightHandProp?: React.ReactNode;
}

/**
 * V3 Ultra Sergen Yalçın Character:
 * EVERY Sergen in town wears the iconic black-and-white striped #10 SERGEN football jersey,
 * black shorts, dark salt-and-pepper slicked hair, thick eyebrows & 3-day stubble beard!
 */
export const SergenClone3D: React.FC<SergenClone3DProps> = ({
  position = [0, 0, 0],
  rotationY = 0,
  pose = 'sergenHandsPocket',
  faceMood = 'smug',
  speakingRms = 0,
  headLookAtYaw = 0,
  headLookAtPitch = 0,
  eyeLook,
  autoGaitDistance,
  autoGaitSpeed,
  scale = 1,
  rightHandProp,
}) => {
  const jerseyFrontTex = useMemo(() => getJerseyFrontTexture('10', 'SERGEN'), []);
  const jerseyBackTex = useMemo(() => getJerseyBackTexture('10', 'SERGEN'), []);

  return (
    <ModernRobloxCharacter
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
      pose={pose}
      mood={faceMood}
      mouthOpen={speakingRms}
      headLookAtYaw={headLookAtYaw}
      headLookAtPitch={headLookAtPitch}
      eyeLook={eyeLook}
      autoGaitDistance={autoGaitDistance}
      autoGaitSpeed={autoGaitSpeed}
      outfitPreset="casualTee"
      headwear="messyNoGlasses"
      hairColor="#18181b"
      primaryColor="#0f172a"
      secondaryColor="#111827"
      accentColor="#f8fafc"
      skinColor="#eab68f"
      chestPrint={null}
      boneProps={{
        faceFront: <SergenBeard3D />,
        chestFront: (
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[1.64, 1.76]} />
            <meshStandardMaterial map={jerseyFrontTex} roughness={0.55} />
          </mesh>
        ),
        back: (
          <mesh position={[0, 0, -0.04]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.64, 1.76]} />
            <meshStandardMaterial map={jerseyBackTex} roughness={0.55} />
          </mesh>
        ),
        rightHand: rightHandProp,
      }}
    />
  );
};

/**
 * Denizlispor Green-Black Defender (opponent wall in Scene 0 & Scene 5)
 */
export const DenizliDefender3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  number?: string;
  pose?: PoseName;
  mood?: ModernFaceMood;
}> = ({position, rotationY = 0, number = '4', pose = 'idle', mood = 'chill'}) => {
  const tex = useMemo(
    () => getJerseyFrontTexture(number, 'DENİZLİ', '#15803d', '#111827', '#15803d'),
    [number],
  );
  return (
    <ModernRobloxCharacter
      position={position}
      rotation={[0, rotationY, 0]}
      pose={pose}
      mood={mood}
      outfitPreset="casualTee"
      headwear="shortQuiff"
      hairColor="#27272a"
      primaryColor="#15803d"
      secondaryColor="#111827"
      accentColor="#22c55e"
      skinColor="#f1c7a5"
      chestPrint={null}
      boneProps={{
        chestFront: (
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[1.64, 1.76]} />
            <meshStandardMaterial map={tex} roughness={0.55} />
          </mesh>
        ),
        back: (
          <mesh position={[0, 0, -0.04]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.64, 1.76]} />
            <meshStandardMaterial map={tex} roughness={0.55} />
          </mesh>
        ),
      }}
    />
  );
};

/**
 * Goalkeeper that dives dramatically toward the top corner when the free kick arrives!
 */
export const Goalkeeper3D: React.FC<{
  position: [number, number, number];
  diveProgress: number;
  diveDir?: 1 | -1;
}> = ({position, diveProgress, diveDir = 1}) => {
  const p = Math.max(0, Math.min(1, diveProgress));
  const dx = diveDir * p * 2.4;
  const dy = Math.sin(p * Math.PI) * 1.45;
  const roll = -diveDir * p * 1.15;

  return (
    <group position={[position[0] + dx, position[1] + dy, position[2]]} rotation={[0, 0, roll]}>
      <ModernRobloxCharacter
        position={[0, 0, 0]}
        rotation={[0, 0, 0]}
        pose={p > 0.05 ? 'crowdCheer' : 'idle'}
        mood={p > 0.25 ? 'shocked' : 'chill'}
        outfitPreset="casualTee"
        headwear="shortQuiff"
        hairColor="#1f2937"
        primaryColor="#2563eb"
        secondaryColor="#0f172a"
        accentColor="#facc15"
        skinColor="#f1c7a5"
        chestPrint={null}
      />
    </group>
  );
};

/**
 * Night-Match 3D Denizli Stadium Environment with live flickering crowd camera flashes & floodlight beams!
 */
export const DenizliStadiumPitch3D: React.FC<{frame?: number}> = ({frame = 0}) => {
  return (
    <group>
      {/* Lush Striped Football Grass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} receiveShadow>
        <planeGeometry args={[80, 90]} />
        <meshStandardMaterial color="#16a34a" roughness={0.9} />
      </mesh>
      {[-20, -12, -4, 4, 12].map((z, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, z]} receiveShadow>
          <planeGeometry args={[60, 4]} />
          <meshStandardMaterial color="#15803d" roughness={0.9} />
        </mesh>
      ))}

      {/* Crisp White Penalty Box & Goal Line Markings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -10.2]}>
        <planeGeometry args={[32, 0.24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.5]}>
        <planeGeometry args={[18, 0.24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9, 0.02, -4.85]}>
        <planeGeometry args={[0.24, 10.9]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[9, 0.02, -4.85]}>
        <planeGeometry args={[0.24, 10.9]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>

      {/* Glowing Stadium Perimeter Advertising Boards */}
      <mesh position={[0, 0.65, -14.2]} castShadow>
        <boxGeometry args={[36, 1.3, 0.4]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.65, -13.95]}>
        <planeGeometry args={[34, 0.9]} />
        <meshStandardMaterial color="#2563eb" emissive="#1d4ed8" emissiveIntensity={0.6} />
      </mesh>

      {/* Stadium Back Grandstand Tiers + Deterministic Twinkling Crowd Flashes! */}
      {[0, 1, 2, 3].map((tier) => (
        <mesh key={tier} position={[0, 1.8 + tier * 1.6, -17.5 - tier * 2.2]}>
          <boxGeometry args={[48, 1.5, 2.2]} />
          <meshStandardMaterial color={tier % 2 === 0 ? '#1e293b' : '#334155'} roughness={0.85} />
        </mesh>
      ))}
      {Array.from({length: 14}).map((_, i) => {
        const fx = -16 + ((i * 5.7) % 32);
        const fy = 2.6 + (i % 4) * 1.6;
        const fz = -16.8 - (i % 4) * 2.2;
        const active = (frame + i * 7) % 19 < 3;
        if (!active) return null;
        return (
          <mesh key={`flash_${i}`} position={[fx, fy, fz]}>
            <sphereGeometry args={[0.35, 8, 8]} />
            <meshStandardMaterial color="#ffffff" emissive="#fef08a" emissiveIntensity={3.5} />
          </mesh>
        );
      })}

      {/* Glowing Stadium Floodlight Towers + Soft Light Cones */}
      {[-15, 15].map((tx, i) => (
        <group key={i} position={[tx, 0, -21]}>
          <mesh position={[0, 9, 0]}>
            <cylinderGeometry args={[0.35, 0.55, 18, 8]} />
            <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 18.2, 0.4]}>
            <boxGeometry args={[4.6, 2.2, 0.6]} />
            <meshStandardMaterial color="#fef9c3" emissive="#fde047" emissiveIntensity={2.6} />
          </mesh>
          <mesh position={[tx < 0 ? 4.5 : -4.5, 10.5, 6.5]} rotation={[0.45, 0, tx < 0 ? -0.4 : 0.4]}>
            <coneGeometry args={[5.5, 17, 12, 1, true]} />
            <meshStandardMaterial
              color="#fef9c3"
              emissive="#fef08a"
              emissiveIntensity={0.6}
              transparent
              opacity={0.07}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * Living Vibrant Sergen Neighborhood Details overlaid onto SuburbanTownV14:
 * - Waving black-white-gold pennant garlands overhead across the street
 * - Crisp Turkish neighborhood street signs ("10 NUMARA SOKAK", "DOKSAN KIRAATHANESİ")
 * - Cozy sidewalk tea cafe table with umbrella & tulip tea glasses
 * - Soaring sky pigeons circling peacefully overhead
 */
export const LivingSergenTownOverlay3D: React.FC<{
  frame: number;
  hideGarlands?: boolean;
}> = ({frame, hideGarlands = false}) => {
  const streetSignTex = useMemo(
    () => getSignTexture('10 NUMARA SOKAK', 'SERGEN MAHALLESİ', '#0f172a', '#ffffff', '#fde047'),
    [],
  );
  const cafeSignTex = useMemo(
    () => getSignTexture('DOKSAN KAFE', 'ÇAY & FRİKİK', '#14532d', '#ffffff', '#fde047'),
    [],
  );

  return (
    <group>
      {/* 3 Overhead Festive Black-White-Gold Pennant Flag Garlands spanning the street! */}
      {!hideGarlands && [-1.5, -13.5, -25.5].map((gz, gi) => (
        <group key={gi} position={[0, 6.9, gz]}>
          {/* String cable */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.03, 0.03, 13.6, 6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          {/* 11 alternating triangular pennant flags waving gently in the breeze */}
          {Array.from({length: 11}).map((_, fi) => {
            const x = -5.5 + fi * 1.1;
            const sag = -Math.sin((fi / 10) * Math.PI) * 0.72;
            const sway = Math.sin(frame * 0.14 + fi * 0.7 + gi) * 0.22;
            const col = fi % 3 === 0 ? '#0f172a' : fi % 3 === 1 ? '#f8fafc' : '#facc15';
            return (
              <mesh
                key={fi}
                position={[x, sag - 0.38, 0]}
                rotation={[sway, 0, Math.PI]}
              >
                <coneGeometry args={[0.38, 0.72, 3]} />
                <meshStandardMaterial color={col} roughness={0.5} />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* Sidewalk Street Sign Left ("10 NUMARA SOKAK") — cleanly clear of street & lamps */}
      <group position={[-8.6, 0, 5.2]} rotation={[0, 0.45, 0]}>
        <mesh position={[0, 2.2, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 4.4, 8]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
        <mesh position={[0, 4.1, 0]} castShadow>
          <boxGeometry args={[3.4, 1.45, 0.14]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 4.1, 0.09]}>
          <planeGeometry args={[3.22, 1.3]} />
          <meshStandardMaterial map={streetSignTex} roughness={0.4} />
        </mesh>
      </group>

      {/* Sidewalk Cafe Sign & Cozy Tea Table Right ("DOKSAN KAFE") */}
      <group position={[8.6, 0, 5.0]} rotation={[0, -0.45, 0]}>
        <mesh position={[0, 2.2, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 4.4, 8]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
        <mesh position={[0, 4.1, 0]} castShadow>
          <boxGeometry args={[3.4, 1.45, 0.14]} />
          <meshStandardMaterial color="#14532d" />
        </mesh>
        <mesh position={[0, 4.1, 0.09]}>
          <planeGeometry args={[3.22, 1.3]} />
          <meshStandardMaterial map={cafeSignTex} roughness={0.4} />
        </mesh>
        {/* Cozy red-white striped cafe umbrella + round table + 2 Turkish tea glasses */}
        <group position={[-0.6, 0, 1.8]}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.12, 1.3, 8]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0, 1.32, 0]} castShadow>
            <cylinderGeometry args={[1.05, 1.05, 0.12, 16]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.6} />
          </mesh>
          {/* 2 Glowing Tea Glasses */}
          <mesh position={[-0.3, 1.54, 0.2]}>
            <cylinderGeometry args={[0.08, 0.06, 0.28, 10]} />
            <meshStandardMaterial color="#b91c1c" emissive="#991b1b" emissiveIntensity={0.4} roughness={0.2} />
          </mesh>
          <mesh position={[0.3, 1.54, -0.15]}>
            <cylinderGeometry args={[0.08, 0.06, 0.28, 10]} />
            <meshStandardMaterial color="#b91c1c" emissive="#991b1b" emissiveIntensity={0.4} roughness={0.2} />
          </mesh>
          {/* Umbrella pole & canopy */}
          <mesh position={[0, 2.2, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 2.4, 8]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 3.45, 0]} castShadow>
            <coneGeometry args={[1.9, 0.72, 8]} />
            <meshStandardMaterial color="#dc2626" roughness={0.65} />
          </mesh>
        </group>
      </group>

      {/* Circling Sky Pigeons soaring gracefully overhead */}
      {[0, 1, 2].map((bi) => {
        const ang = frame * 0.022 + bi * 2.1;
        const bx = Math.cos(ang) * (10 + bi * 2.5);
        const bz = -10 + Math.sin(ang) * 9;
        const by = 11.5 + Math.sin(frame * 0.09 + bi) * 0.8;
        const flap = Math.sin(frame * 0.45 + bi * 1.3) * 0.45;
        return (
          <group key={bi} position={[bx, by, bz]} rotation={[0, -ang, 0]}>
            <mesh>
              <boxGeometry args={[0.42, 0.22, 0.65]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[-0.45, 0.05, 0]} rotation={[0, 0, flap]}>
              <boxGeometry args={[0.55, 0.08, 0.32]} />
              <meshStandardMaterial color="#cbd5e1" />
            </mesh>
            <mesh position={[0.45, 0.05, 0]} rotation={[0, 0, -flap]}>
              <boxGeometry args={[0.55, 0.08, 0.32]} />
              <meshStandardMaterial color="#cbd5e1" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/**
 * Ground shockwave energy ring expanding cleanly beneath the football when struck!
 */
export const KickShockwave3D: React.FC<{
  position: [number, number, number];
  progress: number; // 0..1
  color?: string;
}> = ({position, progress, color = '#fde047'}) => {
  if (progress <= 0 || progress >= 1) return null;
  const r = 0.4 + progress * 3.4;
  return (
    <mesh position={[position[0], 0.08, position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[r * 0.72, r, 28]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={2.2}
        transparent
        opacity={(1 - progress) * 0.85}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
};

/**
 * Deterministic 3D Black-White-Gold Goal & Triple-HUSS Confetti Explosion (zero Math.random()!)
 */
export const GoalConfettiVFX3D: React.FC<{
  origin: [number, number, number];
  elapsedFrames: number;
}> = ({origin, elapsedFrames}) => {
  if (elapsedFrames < 0 || elapsedFrames > 75) return null;
  const t = elapsedFrames / 60;
  const colors = ['#fde047', '#ffffff', '#0f172a', '#22c55e', '#f97316'];

  return (
    <group position={origin}>
      {Array.from({length: 34}).map((_, i) => {
        const ang = (i * 2.39996) % (Math.PI * 2);
        const speed = 3.2 + (i % 7) * 0.95;
        const upVel = 5.4 + (i % 5) * 1.15;
        const px = Math.cos(ang) * speed * t;
        const pz = Math.sin(ang) * speed * t;
        const py = Math.max(0.08, upVel * t - 4.8 * t * t);
        const rot = elapsedFrames * (0.14 + (i % 4) * 0.06);
        const fade = elapsedFrames > 55 ? Math.max(0, 1 - (elapsedFrames - 55) / 20) : 1;
        return (
          <mesh key={i} position={[px, py, pz]} rotation={[rot, rot * 1.3, rot * 0.7]}>
            <boxGeometry args={[0.24, 0.14, 0.04]} />
            <meshStandardMaterial
              color={colors[i % colors.length]}
              emissive={colors[i % colors.length]}
              emissiveIntensity={0.45}
              transparent
              opacity={fade}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export interface FootballGoal3DProps {
  position?: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
  depth?: number;
  bannerTitle?: string;
  bannerSubtitle?: string;
  bannerBg?: string;
  bannerBorder?: string;
  netRipple?: number; // 0..1 goal impact net shake!
}

export const FootballGoal3D: React.FC<FootballGoal3DProps> = ({
  position = [0, 0, 0],
  rotationY = 0,
  width = 8.4,
  height = 4.5,
  depth = 2.6,
  bannerTitle,
  bannerSubtitle = '',
  bannerBg = '#14532d',
  bannerBorder = '#fde047',
  netRipple = 0,
}) => {
  const bannerTex = useMemo(
    () => (bannerTitle ? getSignTexture(bannerTitle, bannerSubtitle, bannerBg, '#ffffff', bannerBorder) : null),
    [bannerTitle, bannerSubtitle, bannerBg, bannerBorder],
  );

  const postR = 0.16;
  const hw = width / 2;
  const netBulge = netRipple > 0 ? Math.sin(netRipple * Math.PI * 5) * (1 - netRipple) * 0.45 : 0;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Left, Right & Crossbar white posts */}
      <mesh position={[-hw, height / 2, 0]} castShadow>
        <cylinderGeometry args={[postR, postR, height, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      <mesh position={[hw, height / 2, 0]} castShadow>
        <cylinderGeometry args={[postR, postR, height, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      <mesh position={[0, height, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[postR, postR, width + postR * 2, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>

      {/* Back support frame */}
      <mesh position={[-hw, height / 2, -depth]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, height, 10]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
      </mesh>
      <mesh position={[hw, height / 2, -depth]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, height, 10]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
      </mesh>
      <mesh position={[0, height, -depth]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.1, 0.1, width, 10]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
      </mesh>
      <mesh position={[-hw, height, -depth / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, depth, 10]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
      </mesh>
      <mesh position={[hw, height, -depth / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, depth, 10]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
      </mesh>

      {/* Animated Semi-transparent net panels that ripple on goal impact! */}
      <mesh position={[0, height / 2, -depth - netBulge]}>
        <planeGeometry args={[width, height, 8, 6]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.42} side={THREE.DoubleSide} wireframe />
      </mesh>
      <mesh position={[-hw - netBulge * 0.4, height / 2, -depth / 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[depth, height, 4, 6]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.36} side={THREE.DoubleSide} wireframe />
      </mesh>
      <mesh position={[hw + netBulge * 0.4, height / 2, -depth / 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[depth, height, 4, 6]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.36} side={THREE.DoubleSide} wireframe />
      </mesh>

      {/* Optional crossbar stadium banner */}
      {bannerTex && (
        <group position={[0, height + 1.05, 0]}>
          <mesh castShadow>
            <boxGeometry args={[5.8, 1.65, 0.18]} />
            <meshStandardMaterial color="#0f172a" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.11]}>
            <planeGeometry args={[5.55, 1.48]} />
            <meshStandardMaterial map={bannerTex} roughness={0.4} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export interface CurvingSoccerBall3DProps {
  position: [number, number, number];
  spin?: number;
  scale?: number;
  glowColor?: string;
  trailPositions?: [number, number, number][];
}

export const CurvingSoccerBall3D: React.FC<CurvingSoccerBall3DProps> = ({
  position,
  spin = 0,
  scale = 1,
  glowColor = '#fde047',
  trailPositions = [],
}) => {
  return (
    <>
      {trailPositions.map((tp, idx) => {
        const frac = (idx + 1) / (trailPositions.length + 1);
        const r = 0.14 + frac * 0.22;
        return (
          <mesh key={idx} position={tp}>
            <sphereGeometry args={[r, 10, 10]} />
            <meshStandardMaterial
              color={glowColor}
              emissive={glowColor}
              emissiveIntensity={1.8}
              transparent
              opacity={0.22 + frac * 0.48}
            />
          </mesh>
        );
      })}
      <group position={position} scale={scale}>
        <group rotation={[spin * 1.4, spin * 1.9, spin * 0.8]}>
          <mesh castShadow>
            <icosahedronGeometry args={[0.45, 1]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.38, 0]}>
            <icosahedronGeometry args={[0.15, 0]} />
            <meshStandardMaterial color="#111827" roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.38, 0]}>
            <icosahedronGeometry args={[0.15, 0]} />
            <meshStandardMaterial color="#111827" roughness={0.45} />
          </mesh>
          <mesh position={[0.37, 0.08, 0.12]}>
            <icosahedronGeometry args={[0.15, 0]} />
            <meshStandardMaterial color="#111827" roughness={0.45} />
          </mesh>
          <mesh position={[-0.37, -0.08, -0.12]}>
            <icosahedronGeometry args={[0.15, 0]} />
            <meshStandardMaterial color="#111827" roughness={0.45} />
          </mesh>
          <mesh position={[0.1, -0.1, 0.38]}>
            <icosahedronGeometry args={[0.15, 0]} />
            <meshStandardMaterial color="#111827" roughness={0.45} />
          </mesh>
        </group>
        {Math.abs(spin) > 0.2 && (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.64, 0.055, 8, 24]} />
            <meshStandardMaterial
              color={glowColor}
              emissive={glowColor}
              emissiveIntensity={2.0}
              transparent
              opacity={0.85}
            />
          </mesh>
        )}
      </group>
    </>
  );
};

export const HamstringPainVFX3D: React.FC<{
  position: [number, number, number];
  frame: number;
}> = ({position, frame}) => {
  const pulse = 0.85 + Math.sin(frame * 0.65) * 0.25;
  const sweatY = ((frame % 24) / 24) * 1.1;
  return (
    <group position={position}>
      <group position={[-0.45, 1.15, -0.45]} scale={pulse} rotation={[0, frame * 0.18, 0]}>
        <mesh>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={2.2} />
        </mesh>
        <mesh rotation={[0.7, 0.7, 0.7]} scale={0.78}>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={2.4} />
        </mesh>
      </group>
      {[-0.85, 0.85].map((sx, i) => (
        <mesh
          key={i}
          position={[sx * (1 + sweatY * 0.35), 3.6 + Math.sin(sweatY * Math.PI) * 0.45 - sweatY * 0.3, 0.2]}
        >
          <sphereGeometry args={[0.13, 8, 8]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.4} />
        </mesh>
      ))}
    </group>
  );
};

export const PigeonNo103D: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  frame?: number;
}> = ({position = [0, 0, 0], rotationY = 0, frame = 0}) => {
  const bob = Math.abs(Math.sin(frame * 0.22)) * 0.08;
  const wing = Math.sin(frame * 0.35) * 0.18;
  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.58, 0]} castShadow>
        <boxGeometry args={[0.54, 0.52, 0.72]} />
        <meshStandardMaterial color="#64748b" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.58, 0.02]} castShadow>
        <boxGeometry args={[0.57, 0.38, 0.5]} />
        <meshStandardMaterial color="#111827" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.58, 0.29]}>
        <boxGeometry args={[0.24, 0.3, 0.04]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      <mesh position={[-0.1, 0.82, 0.36]} rotation={[0, 0, 0.25]}>
        <boxGeometry args={[0.16, 0.1, 0.06]} />
        <meshStandardMaterial color="#dc2626" roughness={0.4} />
      </mesh>
      <mesh position={[0.1, 0.82, 0.36]} rotation={[0, 0, -0.25]}>
        <boxGeometry args={[0.16, 0.1, 0.06]} />
        <meshStandardMaterial color="#dc2626" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.02, 0.18]} castShadow>
        <boxGeometry args={[0.38, 0.36, 0.38]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.98, 0.44]}>
        <coneGeometry args={[0.08, 0.2, 4]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} />
      </mesh>
      <mesh position={[-0.32, 0.62, 0]} rotation={[0, 0, wing]} castShadow>
        <boxGeometry args={[0.1, 0.36, 0.56]} />
        <meshStandardMaterial color="#475569" roughness={0.7} />
      </mesh>
      <mesh position={[0.32, 0.62, 0]} rotation={[0, 0, -wing]} castShadow>
        <boxGeometry args={[0.1, 0.36, 0.56]} />
        <meshStandardMaterial color="#475569" roughness={0.7} />
      </mesh>
      <mesh position={[-0.14, 0.16, 0]}>
        <boxGeometry args={[0.08, 0.32, 0.08]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.5} />
      </mesh>
      <mesh position={[0.14, 0.16, 0]}>
        <boxGeometry args={[0.08, 0.32, 0.08]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.5} />
      </mesh>
    </group>
  );
};
