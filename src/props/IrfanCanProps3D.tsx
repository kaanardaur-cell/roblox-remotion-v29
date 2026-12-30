import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import type {PoseName} from '../animation/poses';

export type ModernFaceMood = 'chill' | 'smug' | 'shocked' | 'angry' | 'sad' | 'happy' | 'laugh';

const texCache = new Map<string, THREE.CanvasTexture>();

function getIrfanJerseyTexture(
  kit: 'fenerbahce' | 'turkiye',
  side: 'front' | 'back',
  numText = '17',
  nameText = 'KAHVECİ',
): THREE.CanvasTexture {
  const key = `irfan_kit_${kit}_${side}_${numText}_${nameText}`;
  const cached = texCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (kit === 'turkiye') {
    // Authentic Red Turkish National Team Jersey (Ay-Yıldız Podcast Kit!)
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, 512, 512);
    // Subtle shoulder tonal band
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, 512, 46);
    // Crisp white collar trim
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(192, 0);
    ctx.lineTo(256, 54);
    ctx.lineTo(320, 0);
    ctx.stroke();

    if (side === 'front') {
      // Stylized white swoosh on right chest (viewer left)
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(118, 174);
      ctx.quadraticCurveTo(138, 198, 188, 162);
      ctx.stroke();

      // Iconic Red/White Ay-Yıldız (Turkish Flag Patch) on left chest (viewer right)
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(310, 134, 96, 68);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.strokeRect(310, 134, 96, 68);
      // Crescent
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(348, 168, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(354, 168, 15, 0, Math.PI * 2);
      ctx.fill();
      // Star
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(378, 168, 6.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 54px "Montserrat", "Arial Black", sans-serif';
      ctx.fillText(nameText, 256, 128);
      ctx.font = '900 176px "Montserrat", "Arial Black", sans-serif';
      ctx.fillText(numText, 256, 305);
    }
  } else {
    // Authentic Fenerbahçe Yellow-Navy Striped #17 KAHVECİ Jersey!
    const stripeCount = 5;
    const sw = 512 / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#1e3a8a' : '#facc15';
      ctx.fillRect(i * sw, 0, sw + 1, 512);
    }
    // Collar V-neck
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(196, 0);
    ctx.lineTo(256, 64);
    ctx.lineTo(316, 0);
    ctx.stroke();

    if (side === 'front') {
      // Crest badge on viewer-right chest
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(334, 72, 66, 72);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 6;
      ctx.strokeRect(334, 72, 66, 72);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(367, 108, 18, 0, Math.PI * 2);
      ctx.fill();

      // Bold Center Number & Name Plate (#17 KAHVECİ)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
      ctx.fillRect(88, 172, 336, 212);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 8;
      ctx.strokeRect(88, 172, 336, 212);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 128px "Montserrat", "Arial Black", sans-serif';
      ctx.fillText(numText, 256, 254);

      ctx.fillStyle = '#fde047';
      ctx.font = '900 46px "Montserrat", "Arial Black", sans-serif';
      ctx.fillText(nameText, 256, 344);
    } else {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.fillRect(66, 60, 380, 380);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 8;
      ctx.strokeRect(66, 60, 380, 380);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fde047';
      ctx.font = '900 52px "Montserrat", "Arial Black", sans-serif';
      ctx.fillText(nameText, 256, 134);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 184px "Montserrat", "Arial Black", sans-serif';
      ctx.fillText(numText, 256, 304);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

function getDefenderJerseyTexture(style: 'atletico' | 'derby', numText: string): THREE.CanvasTexture {
  const key = `def_kit_${style}_${numText}`;
  const cached = texCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (style === 'atletico') {
    const stripeCount = 5;
    const sw = 512 / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#f8fafc';
      ctx.fillRect(i * sw, 0, sw + 1, 512);
    }
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(140, 170, 232, 180);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 120px "Montserrat", "Arial Black", sans-serif';
    ctx.fillText(numText, 256, 260);
  } else {
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(256, 0, 256, 512);
    ctx.fillStyle = 'rgba(15,23,42,0.85)';
    ctx.fillRect(146, 170, 220, 175);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fde047';
    ctx.font = '900 116px "Montserrat", "Arial Black", sans-serif';
    ctx.fillText(numText, 256, 258);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

function getPlayerFaceOverlayTexture(who: 'irfan' | 'merih'): THREE.CanvasTexture {
  const key = `face_overlay_v4_${who}`;
  const cached = texCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  if (who === 'irfan') {
    // İRFAN CAN KAHVECİ (Authentic T8coYOM4qVE frames 5-6 likeness):
    // LIGHT, SHORT, TRANSLUCENT "kirli sakal" (3-day stubble — skin clearly visible underneath, ZERO heavy solid beard block!)
    const stubbleGrad = ctx.createLinearGradient(0, 320, 0, 512);
    stubbleGrad.addColorStop(0, 'rgba(34, 26, 22, 0.0)');
    stubbleGrad.addColorStop(0.32, 'rgba(34, 26, 22, 0.22)');
    stubbleGrad.addColorStop(0.7, 'rgba(30, 23, 19, 0.34)');
    stubbleGrad.addColorStop(1, 'rgba(26, 20, 16, 0.42)');
    ctx.fillStyle = stubbleGrad;
    ctx.beginPath();
    ctx.moveTo(96, 336);
    ctx.quadraticCurveTo(175, 362, 256, 360);
    ctx.quadraticCurveTo(337, 362, 416, 336);
    ctx.lineTo(426, 512);
    ctx.lineTo(86, 512);
    ctx.closePath();
    ctx.fill();

    // Very light tapered sideburn shadow on temples (subtle, NOT solid black walls!)
    const sideGradL = ctx.createLinearGradient(58, 0, 112, 0);
    sideGradL.addColorStop(0, 'rgba(28, 22, 18, 0.36)');
    sideGradL.addColorStop(1, 'rgba(28, 22, 18, 0.0)');
    ctx.fillStyle = sideGradL;
    ctx.fillRect(58, 185, 54, 180);

    const sideGradR = ctx.createLinearGradient(454, 0, 400, 0);
    sideGradR.addColorStop(0, 'rgba(28, 22, 18, 0.36)');
    sideGradR.addColorStop(1, 'rgba(28, 22, 18, 0.0)');
    ctx.fillStyle = sideGradR;
    ctx.fillRect(400, 185, 54, 180);

    // Deterministic fine stubble grain dots across chin & lower jaw (realistic short kirli sakal texture!)
    ctx.fillStyle = 'rgba(28, 20, 16, 0.32)';
    for (let i = 0; i < 190; i++) {
      const gx = 104 + ((i * 53) % 304);
      const gy = 358 + ((i * 37) % 138);
      // Skip right over mouth opening
      if (gx > 195 && gx < 317 && gy > 320 && gy < 375) continue;
      ctx.fillRect(gx, gy, 4, 4);
    }

    // Light neatly trimmed natural mustache (subtle translucent stroke, NOT heavy!)
    ctx.strokeStyle = 'rgba(30, 22, 18, 0.56)';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(176, 328);
    ctx.quadraticCurveTo(256, 300, 336, 328);
    ctx.stroke();

    // Small light stubble tuft under center lower lip
    ctx.fillStyle = 'rgba(30, 22, 18, 0.44)';
    ctx.beginPath();
    ctx.ellipse(256, 396, 26, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Natural medium-thin slightly arched dark eyebrows (authentic İrfan Can expression!)
    ctx.strokeStyle = 'rgba(26, 20, 17, 0.88)';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(136, 146);
    ctx.quadraticCurveTo(180, 128, 224, 140);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(288, 140);
    ctx.quadraticCurveTo(332, 128, 376, 146);
    ctx.stroke();

    // Subtle warm nose bridge contour
    ctx.fillStyle = 'rgba(135, 86, 56, 0.16)';
    ctx.beginPath();
    ctx.roundRect(246, 196, 20, 62, 8);
    ctx.fill();
  } else {
    // MERİH DEMİRAL (T8coYOM4qVE frames 1-4 & 7): Fair olive skin, CLEAN-SHAVEN sharp jawline (NO heavy chin beard!), sharp curved mustache + tiny soul patch + thick straight fierce eyebrows + faded hairline temples!
    // Subtle dark buzzcut temple/hairline fade along very top edge
    const hairGrad = ctx.createLinearGradient(0, 0, 0, 88);
    hairGrad.addColorStop(0, 'rgba(20, 18, 18, 0.96)');
    hairGrad.addColorStop(0.55, 'rgba(20, 18, 18, 0.62)');
    hairGrad.addColorStop(1, 'rgba(20, 18, 18, 0.0)');
    ctx.fillStyle = hairGrad;
    ctx.fillRect(0, 0, 512, 88);

    // Sharp clean Merih mustache (distinctly downturned corners, NO cheek/chin beard block!)
    ctx.strokeStyle = 'rgba(24, 20, 18, 0.90)';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(176, 326);
    ctx.quadraticCurveTo(256, 294, 336, 326);
    ctx.stroke();

    // Tiny clean soul-patch right under lower lip (zero heavy beard, 100% clean-shaven jaw!)
    ctx.fillStyle = 'rgba(26, 21, 19, 0.72)';
    ctx.beginPath();
    ctx.ellipse(256, 394, 24, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Thick straight fierce Merih warrior eyebrows (lower & bolder!)
    ctx.fillStyle = 'rgba(18, 15, 14, 0.96)';
    ctx.beginPath();
    ctx.roundRect(126, 128, 102, 23, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(284, 128, 102, 23, 6);
    ctx.fill();

    // Clean nose bridge highlight/shadow
    ctx.fillStyle = 'rgba(140, 95, 72, 0.20)';
    ctx.beginPath();
    ctx.roundRect(246, 184, 20, 74, 8);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

const PlayerFaceOverlay3D: React.FC<{who: 'irfan' | 'merih'}> = ({who}) => {
  const tex = useMemo(() => getPlayerFaceOverlayTexture(who), [who]);
  return (
    <group>
      <mesh position={[0, 0, 0]} rotation={[0, -Math.PI * 0.43, 0]}>
        <cylinderGeometry args={[0.644, 0.644, 1.08, 32, 1, true, 0, Math.PI * 0.86]} />
        <meshStandardMaterial
          map={tex}
          transparent
          depthWrite={false}
          roughness={0.82}
          polygonOffset
          polygonOffsetFactor={-2}
        />
      </mesh>
      {/* İrfan Can Kahveci's signature sleek tapered side-parted swept-up hair (NOT a bulky double block!) */}
      {who === 'irfan' && (
        <group position={[0, 0.46, -0.02]}>
          {/* Clean tapered base crown */}
          <mesh position={[0, 0.08, -0.02]} castShadow>
            <cylinderGeometry args={[0.665, 0.655, 0.26, 24]} />
            <meshStandardMaterial color="#1e1917" roughness={0.72} />
          </mesh>
          {/* Sleek swept-up front wave angled gently to one side (matching T8coYOM4qVE frames 5-6!) */}
          <mesh position={[0.06, 0.23, 0.14]} rotation={[-0.18, 0.08, -0.08]} castShadow>
            <boxGeometry args={[1.04, 0.22, 0.86]} />
            <meshStandardMaterial color="#26201d" roughness={0.68} />
          </mesh>
          {/* Subtle styled top texture strand */}
          <mesh position={[-0.12, 0.30, 0.18]} rotation={[-0.22, -0.1, 0.06]} castShadow>
            <boxGeometry args={[0.62, 0.12, 0.64]} />
            <meshStandardMaterial color="#2e2723" roughness={0.65} />
          </mesh>
          {/* Clean tapered back-of-head wrap */}
          <mesh position={[0, -0.14, -0.22]}>
            <cylinderGeometry args={[0.652, 0.648, 0.48, 20, 1, false, Math.PI * 0.6, Math.PI * 0.8]} />
            <meshStandardMaterial color="#1c1816" roughness={0.78} />
          </mesh>
        </group>
      )}
      {/* Merih Demiral's signature tight short buzzcut / crew-fade cap (distinct crisp silhouette against dark studio!) */}
      {who === 'merih' && (
        <group position={[0, 0.44, -0.02]}>
          {/* Tight flat cropped buzz top */}
          <mesh position={[0, 0.08, 0]} castShadow>
            <cylinderGeometry args={[0.655, 0.665, 0.2, 24]} />
            <meshStandardMaterial color="#272423" roughness={0.78} />
          </mesh>
          {/* Slight crisp hairline front ridge */}
          <mesh position={[0, 0.13, 0.15]} castShadow>
            <boxGeometry args={[1.06, 0.12, 0.7]} />
            <meshStandardMaterial color="#2d2928" roughness={0.75} />
          </mesh>
          {/* Clean faded back-of-head wrap */}
          <mesh position={[0, -0.14, -0.22]}>
            <cylinderGeometry args={[0.652, 0.648, 0.44, 20, 1, false, Math.PI * 0.62, Math.PI * 0.76]} />
            <meshStandardMaterial color="#262322" roughness={0.82} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export interface IrfanActorProps {
  position?: [number, number, number];
  rotationY?: number;
  kit?: 'fenerbahce' | 'turkiye';
  pose?: PoseName;
  faceMood?: ModernFaceMood;
  speakingRms?: number;
  headLookAtYaw?: number;
  headLookAtPitch?: number;
  eyeLook?: [number, number];
  autoGaitDistance?: number;
  autoGaitSpeed?: number;
  rightHandGrip?: 'none' | 'uprightCup';
  rightHandProp?: React.ReactNode;
}

/**
 * #17 İrfan Can Kahveci (Fenerbahçe Yellow-Navy Striped OR Turkish National Team Red Kit!)
 */
export const IrfanCan3D: React.FC<IrfanActorProps> = ({
  position = [0, 0, 0],
  rotationY = 0,
  kit = 'fenerbahce',
  pose = 'idle',
  faceMood = 'smug',
  speakingRms = 0,
  headLookAtYaw = 0,
  headLookAtPitch = 0,
  eyeLook,
  autoGaitDistance,
  autoGaitSpeed,
  rightHandGrip = 'none',
  rightHandProp,
}) => {
  const frontTex = useMemo(() => getIrfanJerseyTexture(kit, 'front', '17', 'KAHVECİ'), [kit]);
  const backTex = useMemo(() => getIrfanJerseyTexture(kit, 'back', '17', 'KAHVECİ'), [kit]);

  return (
    <ModernRobloxCharacter
      position={position}
      rotation={[0, rotationY, 0]}
      scale={1.0}
      pose={pose}
      mood={faceMood}
      mouthOpen={speakingRms}
      headLookAtYaw={headLookAtYaw}
      headLookAtPitch={headLookAtPitch}
      eyeLook={eyeLook}
      autoGaitDistance={autoGaitDistance}
      autoGaitSpeed={autoGaitSpeed}
      outfitPreset="casualTee"
      headwear="none"
      hairColor="#1e1917"
      primaryColor={kit === 'turkiye' ? '#dc2626' : '#1e3a8a'}
      secondaryColor={kit === 'turkiye' ? '#18181b' : '#f8fafc'}
      accentColor={kit === 'turkiye' ? '#ffffff' : '#facc15'}
      skinColor="#e5ba98"
      chestPrint={null}
      rightHandGrip={rightHandGrip}
      boneProps={{
        faceFront: <PlayerFaceOverlay3D who="irfan" />,
        chestFront: (
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[1.64, 1.76]} />
            <meshStandardMaterial map={frontTex} roughness={0.5} />
          </mesh>
        ),
        back: (
          <mesh position={[0, 0, -0.04]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.64, 1.76]} />
            <meshStandardMaterial map={backTex} roughness={0.5} />
          </mesh>
        ),
        rightHand: rightHandProp,
      }}
    />
  );
};

/**
 * Merih Demiral in Red Turkish National Team Jersey (Exact T8coYOM4qVE Podcast Studio Partner!)
 */
export const MerihDemiral3D: React.FC<{
  position?: [number, number, number];
  rotationY?: number;
  pose?: PoseName;
  faceMood?: ModernFaceMood;
  speakingRms?: number;
  headLookAtYaw?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  pose = 'podcastChinTouch',
  faceMood = 'chill',
  speakingRms = 0,
  headLookAtYaw = 0,
}) => {
  const frontTex = useMemo(() => getIrfanJerseyTexture('turkiye', 'front', '3', 'DEMİRAL'), []);
  const backTex = useMemo(() => getIrfanJerseyTexture('turkiye', 'back', '3', 'DEMİRAL'), []);

  return (
    <ModernRobloxCharacter
      position={position}
      rotation={[0, rotationY, 0]}
      scale={1.06}
      pose={pose}
      mood={faceMood}
      mouthOpen={speakingRms}
      headLookAtYaw={headLookAtYaw}
      outfitPreset="casualTee"
      headwear="none"
      hairColor="#141416"
      primaryColor="#dc2626"
      secondaryColor="#18181b"
      accentColor="#ffffff"
      skinColor="#f3cfb4"
      chestPrint={null}
      boneProps={{
        faceFront: <PlayerFaceOverlay3D who="merih" />,
        chestFront: (
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[1.64, 1.76]} />
            <meshStandardMaterial map={frontTex} roughness={0.5} />
          </mesh>
        ),
        back: (
          <mesh position={[0, 0, -0.04]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.64, 1.76]} />
            <meshStandardMaterial map={backTex} roughness={0.5} />
          </mesh>
        ),
      }}
    />
  );
};

/**
 * Iconic Steaming Turkish Coffee Porcelain Cup & Saucer (İrfan Can Kahveci's Signature Goal Celebration!)
 */
export const TurkishCoffeeCup3D: React.FC<{
  frame: number;
  scale?: number;
  handMounted?: boolean;
}> = ({frame, scale = 1, handMounted = false}) => {
  return (
    <group
      scale={scale}
      position={handMounted ? [0, 0.08, 0.14] : [0, 0, 0]}
      rotation={handMounted ? [1.28, 0.15, 0] : [0, 0, 0]}
    >
      {/* Porcelain Saucer with Gold Rim */}
      <mesh position={[0, -0.14, 0]}>
        <cylinderGeometry args={[0.38, 0.24, 0.05, 18]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.115, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.36, 0.022, 8, 22]} />
        <meshStandardMaterial color="#facc15" metalness={0.65} roughness={0.25} />
      </mesh>
      {/* Porcelain Cup Body */}
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.18, 0.36, 18]} />
        <meshStandardMaterial color="#ffffff" roughness={0.22} />
      </mesh>
      {/* Gold Cup Rim */}
      <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.245, 0.02, 8, 22]} />
        <meshStandardMaterial color="#facc15" metalness={0.7} roughness={0.22} />
      </mesh>
      {/* Cup Handle */}
      <mesh position={[0.26, 0.06, 0]} rotation={[0, 0, -0.1]}>
        <torusGeometry args={[0.11, 0.032, 8, 16, Math.PI * 1.4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.25} />
      </mesh>
      {/* Rich Foamy Turkish Coffee Top */}
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.03, 16]} />
        <meshStandardMaterial color="#451a03" roughness={0.55} />
      </mesh>
      {/* 3 Deterministic Rising White Steam Puffs */}
      {[0, 1, 2].map((i) => {
        const cycle = ((frame * 0.045 + i * 0.33) % 1);
        const y = 0.34 + cycle * 0.78;
        const x = Math.sin(frame * 0.12 + i * 2.1) * 0.11;
        const opacity = Math.sin(cycle * Math.PI) * 0.65;
        return (
          <mesh key={i} position={[x, y, 0]} scale={0.65 + cycle * 0.65}>
            <dodecahedronGeometry args={[0.11, 0]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={opacity} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Broadcast Shure SM7B Style Podcast Microphone on Boom Arm
 */
const PodcastMic3D: React.FC<{position: [number, number, number]; rotY: number}> = ({
  position,
  rotY,
}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {/* Boom arm coming from desk */}
    <mesh position={[0, -0.58, -0.25]} rotation={[0.45, 0, 0]}>
      <cylinderGeometry args={[0.035, 0.035, 1.35, 10]} />
      <meshStandardMaterial color="#18181b" metalness={0.6} roughness={0.35} />
    </mesh>
    {/* Mic capsule body */}
    <group rotation={[0.32, 0, 0]}>
      <mesh>
        <cylinderGeometry args={[0.12, 0.12, 0.42, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.45} metalness={0.5} />
      </mesh>
      {/* Foam windscreen + silver accent stripes (classic Shure broadcast look) */}
      <mesh position={[0, 0.22, 0]}>
        <capsuleGeometry args={[0.125, 0.16, 8, 14]} />
        <meshStandardMaterial color="#0f172a" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.126, 0.015, 8, 20]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.126, 0.015, 8, 20]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  </group>
);

/**
 * Self-Contained Dark Red-Neon Podcast Studio (Exact T8coYOM4qVE Recreation!)
 * Mounted in isolated pocket at [0, 120, 0] so zero daytime sky bleeds in.
 */
export const PodcastStudio3D: React.FC<{
  origin?: [number, number, number];
  frame: number;
  merihRms: number;
  irfanRms: number;
  isMerihLaughing: boolean;
}> = ({origin = [0, 120, 0], frame, merihRms, irfanRms, isMerihLaughing}) => {
  const [ox, oy, oz] = origin;

  return (
    <group position={[ox, oy, oz]}>
      {/* Enclosed Pitch-Dark Studio Box */}
      <mesh>
        <boxGeometry args={[36, 22, 36]} />
        <meshStandardMaterial color="#09090b" roughness={0.95} side={THREE.BackSide} />
      </mesh>

      {/* Studio Lighting: Warm broadcast key + moody crimson neon backlight + clean facial fill */}
      <ambientLight intensity={0.75} color="#e2e8f0" />
      <directionalLight position={[2, 7, 9]} intensity={1.9} color="#fff7ed" />
      <pointLight position={[-3.2, 4.4, -2.5]} intensity={5.2} distance={14} color="#ef4444" />
      <pointLight position={[3.2, 4.2, -2.5]} intensity={3.2} distance={14} color="#16a34a" />
      <pointLight position={[0, 5.2, 4.5]} intensity={1.6} distance={14} color="#fef3c7" />

      {/* Vertical Glowing Red Neon Studio Tubes Behind Merih (Left Side — matches T8coYOM4qVE!) */}
      {[-4.8, -2.6, -1.1].map((nx, i) => (
        <group key={i} position={[nx, 3.8, -4.6]} rotation={[0, 0, i === 0 ? 0.12 : 0]}>
          <mesh>
            <boxGeometry args={[0.16, 7.6, 0.16]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={3.2} />
          </mesh>
        </group>
      ))}
      <mesh position={[-3.0, 4.2, -4.75]}>
        <boxGeometry args={[3.4, 0.35, 0.12]} />
        <meshStandardMaterial color="#fca5a5" emissive="#ef4444" emissiveIntensity={2.5} />
      </mesh>

      {/* Lush Dark Green Studio Potted Plant Behind İrfan Can (Right Side — matches T8coYOM4qVE!) */}
      <group position={[2.2, 0, -4.2]}>
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.55, 0.42, 1.4, 12]} />
          <meshStandardMaterial color="#1f2937" roughness={0.8} />
        </mesh>
        {Array.from({length: 9}).map((_, li) => {
          const ang = -1.1 + (li / 8) * 2.2;
          const h = 2.4 + (li % 3) * 1.1;
          return (
            <mesh
              key={li}
              position={[Math.sin(ang) * 0.9, 1.6 + h * 0.45, Math.cos(ang) * 0.3]}
              rotation={[0.25, ang, ang * 0.45]}
            >
              <boxGeometry args={[0.24, h, 0.05]} />
              <meshStandardMaterial color={li % 2 === 0 ? '#15803d' : '#166534'} roughness={0.7} />
            </mesh>
          );
        })}
      </group>

      {/* Studio Floor & Sleek Podcast Desk with Front Modesty Panel (hides shoes cleanly!) */}
      <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[32, 32]} />
        <meshStandardMaterial color="#111827" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.56, 1.32]}>
        <boxGeometry args={[10.8, 0.2, 2.2]} />
        <meshStandardMaterial color="#18181b" roughness={0.45} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.72, 2.38]}>
        <boxGeometry args={[10.8, 1.52, 0.14]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} />
      </mesh>
      {/* Steaming Turkish Coffee Cup right on the podcast table in front of İrfan Can! */}
      <group position={[2.15, 1.82, 1.15]}>
        <TurkishCoffeeCup3D frame={frame} scale={0.78} />
      </group>

      {/* Leather Studio Chairs */}
      <mesh position={[-3.0, 1.8, -0.9]}>
        <boxGeometry args={[1.9, 3.2, 0.32]} />
        <meshStandardMaterial color="#1f2937" roughness={0.6} />
      </mesh>
      <mesh position={[3.0, 1.8, -0.9]}>
        <boxGeometry args={[1.9, 3.2, 0.32]} />
        <meshStandardMaterial color="#1f2937" roughness={0.6} />
      </mesh>

      {/* Left Host: Merih Demiral (Red Türkiye Jersey, touching chin -> hearty seated laugh matching T8coYOM4qVE!) */}
      <MerihDemiral3D
        position={[-3.0, 0, 0]}
        rotationY={0.28}
        pose={isMerihLaughing ? 'podcastDeadpanSit' : 'podcastChinTouch'}
        faceMood={isMerihLaughing ? 'laugh' : 'chill'}
        speakingRms={merihRms}
        headLookAtYaw={isMerihLaughing ? 0 : 0.2}
      />
      <PodcastMic3D position={[-2.15, 2.38, 1.05]} rotY={-0.35} />

      {/* Right Guest: İrfan Can Kahveci (Red Türkiye Jersey, deadpan "Golle uyandırmak istiyorum onları ya.") */}
      <IrfanCan3D
        position={[3.0, 0, 0]}
        rotationY={-0.28}
        kit="turkiye"
        pose="podcastDeadpanSit"
        faceMood="smug"
        speakingRms={irfanRms}
        headLookAtYaw={-0.16}
      />
      <PodcastMic3D position={[2.15, 2.38, 1.05]} rotY={0.35} />
    </group>
  );
};

/**
 * Giant Glowing Champions League Scoreboard: "ATLETİCO MADRİD 7 - 0 İRFAN CAN | 89'" -> flips to 7 - 1!
 */
export const UCLScoreboard3D: React.FC<{
  position: [number, number, number];
  scored: boolean;
}> = ({position, scored}) => {
  const tex = useMemo(() => {
    const key = `ucl_scoreboard_${scored ? '7_1' : '7_0'}`;
    const cached = texCache.get(key);
    if (cached) return cached;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 384;
    const ctx = canvas.getContext('2d')!;

    // Deep UEFA Champions League Navy Background
    const grad = ctx.createLinearGradient(0, 0, 1024, 384);
    grad.addColorStop(0, '#020617');
    grad.addColorStop(0.5, '#0f172a');
    grad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 384);

    // Glowing Cyan-Blue Border
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, 1004, 364);

    // Top UCL Header Strip
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(18, 18, 988, 76);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 40px "Montserrat", "Arial Black", sans-serif';
    ctx.fillText("★ ŞAMPİYONLAR LİGİ  •  89' ★", 512, 58);

    // Team Boxes
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(42, 126, 330, 134);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(652, 126, 330, 134);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 42px "Montserrat", "Arial Black", sans-serif';
    ctx.fillText('ATLETİCO', 207, 174);
    ctx.font = '800 32px "Montserrat", "Arial Black", sans-serif';
    ctx.fillStyle = '#fecaca';
    ctx.fillText('MADRİD', 207, 224);

    ctx.fillStyle = '#facc15';
    ctx.font = '900 42px "Montserrat", "Arial Black", sans-serif';
    ctx.fillText('İRFAN CAN', 817, 174);
    ctx.font = '800 32px "Montserrat", "Arial Black", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('KAHVECİ', 817, 224);

    // Giant Score Digits
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 118px "Montserrat", "Arial Black", sans-serif';
    ctx.fillText(`7 - ${scored ? '1' : '0'}`, 512, 198);

    // Bottom Hype Banner
    ctx.fillStyle = scored ? '#facc15' : '#ef4444';
    ctx.fillRect(42, 286, 940, 68);
    ctx.fillStyle = scored ? '#0f172a' : '#ffffff';
    ctx.font = '900 38px "Montserrat", "Arial Black", sans-serif';
    ctx.fillText(
      scored ? '🔥 RÖVEŞATA GOLÜ! (SKOR HÂLÂ 7-1 😭)' : 'ATLETİCO MADRİD 7-0 ÖNDE!',
      512,
      322,
    );

    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    texCache.set(key, t);
    return t;
  }, [scored]);

  return (
    <group position={position}>
      {/* Sleek Suspended Champions League Jumbotron LED Screen (zero blocking pillars!) */}
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[8.4, 3.15]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[8.6, 3.35, 0.22]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
    </group>
  );
};

/**
 * Champions League / Derby Floodlit Night Pitch Turf + 4 Towering Stadium Floodlights!
 */
export const UCLNightStadiumPitch3D: React.FC<{frame: number}> = ({frame}) => {
  const stars = useMemo(
    () =>
      Array.from({length: 40}).map((_, i) => ({
        x: ((i * 37) % 90) - 45,
        y: 22 + (i % 6) * 4.5,
        z: -35 - (i % 5) * 8,
        s: 0.14 + (i % 3) * 0.07,
      })),
    [],
  );

  return (
    <group>
      {/* Midnight Champions League Sky Dome */}
      <mesh>
        <sphereGeometry args={[120, 24, 24]} />
        <meshBasicMaterial color="#050d21" side={THREE.BackSide} />
      </mesh>
      {/* Twinkling UCL Night Stars */}
      {stars.map((st, idx) => (
        <mesh key={idx} position={[st.x, st.y, st.z]} scale={0.85 + 0.3 * Math.sin(frame * 0.18 + idx)}>
          <octahedronGeometry args={[st.s, 0]} />
          <meshBasicMaterial color="#e0f2fe" />
        </mesh>
      ))}
      {/* Night Stadium Lighting */}
      <ambientLight intensity={0.85} color="#bfdbfe" />
      <directionalLight position={[-12, 22, 10]} intensity={2.2} color="#f0f9ff" castShadow />
      <directionalLight position={[12, 20, -6]} intensity={1.4} color="#93c5fd" />

      {/* Alternating Mowed Green Stadium Pitch Turf */}
      {Array.from({length: 12}).map((_, i) => (
        <mesh
          key={i}
          position={[0, 0.01, 14 - i * 3.0]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[32, 3.02]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#15803d' : '#166534'} roughness={0.85} />
        </mesh>
      ))}
      {/* Crisp White Touchline & Penalty Box Markings */}
      <mesh position={[0, 0.025, -4.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12.5, 0.16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[-6.2, 0.025, -7.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.16, 6.2]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[6.2, 0.025, -7.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.16, 6.2]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0.025, 4.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 0.16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Dark Stadium Crowd Grandstand Rim Behind Goal */}
      <mesh position={[0, 4.5, -18.5]}>
        <boxGeometry args={[42, 9.5, 4.0]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>
      {/* Glowing Champions League Advertising Boards */}
      <mesh position={[0, 0.65, -13.4]}>
        <boxGeometry args={[24, 1.15, 0.24]} />
        <meshStandardMaterial color="#1d4ed8" emissive="#0284c7" emissiveIntensity={1.1} />
      </mesh>

      {/* 4 Towering Stadium Floodlight Masts with Glowing Light Banks */}
      {[
        [-11.5, -14],
        [11.5, -14],
        [-12.5, 6],
        [12.5, 6],
      ].map(([fx, fz], idx) => (
        <group key={idx} position={[fx, 0, fz]}>
          <mesh position={[0, 8.5, 0]}>
            <cylinderGeometry args={[0.24, 0.38, 17, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0, 17.2, 0]} rotation={[0.35, fx > 0 ? -0.45 : 0.45, 0]}>
            <boxGeometry args={[3.4, 1.5, 0.4]} />
            <meshBasicMaterial color="#f0f9ff" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * Opponent Defender (Atletico Madrid Red-White Stripes OR Red-Yellow Derby Sliding Defender!)
 */
export const OpponentDefender3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  style: 'atletico' | 'derby';
  number: string;
  pose?: PoseName;
  mood?: ModernFaceMood;
}> = ({position, rotation = [0, 0, 0], style, number, pose = 'idle', mood = 'angry'}) => {
  const tex = useMemo(() => getDefenderJerseyTexture(style, number), [style, number]);
  return (
    <group position={position} rotation={rotation}>
      <ModernRobloxCharacter
        position={[0, 0, 0]}
        rotation={[0, 0, 0]}
        pose={pose}
        mood={mood}
        outfitPreset="casualTee"
        headwear="shortQuiff"
        hairColor="#1c1917"
        primaryColor={style === 'atletico' ? '#dc2626' : '#b91c1c'}
        secondaryColor={style === 'atletico' ? '#1e3a8a' : '#f8fafc'}
        accentColor="#ffffff"
        skinColor="#e5b893"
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
    </group>
  );
};
