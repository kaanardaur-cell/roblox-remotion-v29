import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import type {ModernFaceMood} from '../components/ModernVectorFace';
import type {PoseName} from '../animation/poses';

const texCache = new Map<string, THREE.CanvasTexture>();

type JerseyPattern = 'striped' | 'halved' | 'solid';

function getFootballerJerseyTexture(
  side: 'front' | 'back',
  pattern: JerseyPattern,
  numberText: string,
  nameText: string,
  colorA: string,
  colorB: string,
  crestBg: string,
  accentColor: string,
): THREE.CanvasTexture {
  const key = `ft_jersey|${side}|${pattern}|${numberText}|${nameText}|${colorA}|${colorB}|${crestBg}`;
  const cached = texCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    if (pattern === 'striped') {
      const stripes = 5;
      const sw = 512 / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
        ctx.fillRect(i * sw, 0, sw + 2, 512);
      }
    } else if (pattern === 'halved') {
      ctx.fillStyle = colorA;
      ctx.fillRect(0, 0, 256, 512);
      ctx.fillStyle = colorB;
      ctx.fillRect(256, 0, 256, 512);
    } else {
      ctx.fillStyle = colorA;
      ctx.fillRect(0, 0, 512, 512);
      // Subtle geometric jersey sheen strips
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(48, 0, 42, 512);
      ctx.fillRect(422, 0, 42, 512);
    }

    // Crisp V-neck collar trim
    ctx.fillStyle = colorA;
    ctx.fillRect(0, 0, 512, 28);
    if (side === 'front') {
      ctx.beginPath();
      ctx.moveTo(192, 22);
      ctx.lineTo(256, 76);
      ctx.lineTo(320, 22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 6;
      ctx.stroke();

      // Club crest shield on left chest
      ctx.fillStyle = crestBg;
      ctx.beginPath();
      ctx.roundRect(352, 72, 72, 82, 16);
      ctx.fill();
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(388, 113, 18, 0, Math.PI * 2);
      ctx.fill();

      // Front number & name plate
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(88, 182, 336, 224);
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 9;
      ctx.strokeRect(88, 182, 336, 224);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 132px "Montserrat", "Arial Black", sans-serif';
      ctx.fillText(numberText, 256, 266);

      ctx.fillStyle = '#fde047';
      ctx.font = '900 42px "Montserrat", "Arial Black", sans-serif';
      ctx.fillText(nameText, 256, 362, 308);
    } else {
      // Back match-style huge number + name on top
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.fillRect(62, 58, 388, 388);
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 9;
      ctx.strokeRect(62, 58, 388, 388);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fde047';
      ctx.font = '900 50px "Montserrat", "Arial Black", sans-serif';
      ctx.fillText(nameText, 256, 124, 350);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 218px "Montserrat", "Arial Black", sans-serif';
      ctx.fillText(numberText, 256, 306);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

type FaceStyle = 'kerem' | 'torreira' | 'baris' | 'lukaku';

function getFootballerFaceTexture(style: FaceStyle): THREE.CanvasTexture {
  const key = `ft_face|${style}`;
  const cached = texCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);

    if (style === 'kerem') {
      // Kerem Aktürkoğlu: distinct dark brows, subtle thin mustache + light trimmed jawline stubble
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.roundRect(148, 128, 78, 16, 7);
      ctx.roundRect(286, 128, 78, 16, 7);
      ctx.fill();

      ctx.fillStyle = 'rgba(39, 39, 42, 0.65)';
      ctx.beginPath();
      ctx.roundRect(206, 250, 100, 12, 6);
      ctx.fill();

      const grad = ctx.createLinearGradient(0, 330, 0, 512);
      grad.addColorStop(0, 'rgba(39, 39, 42, 0)');
      grad.addColorStop(0.5, 'rgba(39, 39, 42, 0.52)');
      grad.addColorStop(1, 'rgba(28, 25, 23, 0.72)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(64, 290);
      ctx.lineTo(126, 290);
      ctx.quadraticCurveTo(256, 405, 386, 290);
      ctx.lineTo(448, 290);
      ctx.lineTo(448, 508);
      ctx.lineTo(64, 508);
      ctx.closePath();
      ctx.fill();
    } else if (style === 'torreira') {
      // Torreira: clean-shaven smooth face (NO beard/mustache!) with intense thick dark brows
      ctx.fillStyle = '#111827';
      ctx.save();
      ctx.translate(188, 130);
      ctx.rotate(0.14);
      ctx.beginPath();
      ctx.roundRect(-44, -9, 88, 18, 7);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(324, 130);
      ctx.rotate(-0.14);
      ctx.beginPath();
      ctx.roundRect(-44, -9, 88, 18, 7);
      ctx.fill();
      ctx.restore();
    } else if (style === 'baris') {
      // Barış Alper Yılmaz: golden-brown thick athletic brows + light blondish jawline stubble
      ctx.fillStyle = '#92622a';
      ctx.save();
      ctx.translate(188, 128);
      ctx.rotate(0.08);
      ctx.beginPath();
      ctx.roundRect(-44, -10, 88, 20, 8);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(324, 128);
      ctx.rotate(-0.08);
      ctx.beginPath();
      ctx.roundRect(-44, -10, 88, 20, 8);
      ctx.fill();
      ctx.restore();

      const grad = ctx.createLinearGradient(0, 320, 0, 512);
      grad.addColorStop(0, 'rgba(161, 114, 54, 0)');
      grad.addColorStop(0.5, 'rgba(161, 114, 54, 0.45)');
      grad.addColorStop(1, 'rgba(120, 82, 36, 0.68)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(60, 290);
      ctx.lineTo(128, 290);
      ctx.quadraticCurveTo(256, 402, 384, 290);
      ctx.lineTo(452, 290);
      ctx.lineTo(452, 508);
      ctx.lineTo(60, 508);
      ctx.closePath();
      ctx.fill();
    } else if (style === 'lukaku') {
      // Lukaku: thick jet-black brows, iconic full sculpted chin beard & clean mustache
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.roundRect(142, 124, 88, 20, 8);
      ctx.roundRect(282, 124, 88, 20, 8);
      ctx.fill();

      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.moveTo(46, 236);
      ctx.lineTo(116, 236);
      ctx.quadraticCurveTo(156, 336, 200, 352);
      ctx.quadraticCurveTo(256, 376, 312, 352);
      ctx.quadraticCurveTo(356, 336, 396, 236);
      ctx.lineTo(466, 236);
      ctx.lineTo(466, 510);
      ctx.lineTo(46, 510);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.roundRect(192, 246, 128, 19, 8);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

const FootballerFaceOverlay3D: React.FC<{style: FaceStyle}> = ({style}) => {
  const faceTex = useMemo(() => getFootballerFaceTexture(style), [style]);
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

export interface FootballerActorProps {
  position?: [number, number, number];
  rotationY?: number;
  pose?: PoseName;
  faceMood?: ModernFaceMood;
  speakingRms?: number;
  headLookAtYaw?: number;
  headLookAtPitch?: number;
  eyeLook?: [number, number];
  autoGaitDistance?: number;
  autoGaitSpeed?: number;
  rightHandProp?: React.ReactNode;
}

/**
 * 1. Kerem Aktürkoğlu (#9 AKTÜRKOĞLU — Sarı-Lacivert Çubuklu)
 */
export const KeremAkturkoglu3D: React.FC<FootballerActorProps> = ({
  position = [0, 0, 0],
  rotationY = 0,
  pose = 'idle',
  faceMood = 'shocked',
  speakingRms = 0,
  headLookAtYaw = 0,
  headLookAtPitch = 0,
  eyeLook,
  autoGaitDistance,
  autoGaitSpeed,
}) => {
  const frontTex = useMemo(
    () =>
      getFootballerJerseyTexture('front', 'striped', '9', 'AKTÜRKOĞLU', '#1e3a8a', '#facc15', '#1e3a8a', '#fde047'),
    [],
  );
  const backTex = useMemo(
    () =>
      getFootballerJerseyTexture('back', 'striped', '9', 'AKTÜRKOĞLU', '#1e3a8a', '#facc15', '#1e3a8a', '#fde047'),
    [],
  );

  return (
    <ModernRobloxCharacter
      position={position}
      rotation={[0, rotationY, 0]}
      scale={0.98}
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
      hairColor="#1c1917"
      primaryColor="#1e3a8a"
      secondaryColor="#0f172a"
      accentColor="#facc15"
      skinColor="#f1c7a5"
      chestPrint={null}
      boneProps={{
        faceFront: <FootballerFaceOverlay3D style="kerem" />,
        chestFront: (
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[1.64, 1.76]} />
            <meshStandardMaterial map={frontTex} roughness={0.52} />
          </mesh>
        ),
        back: (
          <mesh position={[0, 0, -0.04]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.64, 1.76]} />
            <meshStandardMaterial map={backTex} roughness={0.52} />
          </mesh>
        ),
      }}
    />
  );
};

/**
 * 2. Torreira (#34 TORREIRA — Sarı-Kırmızı Parçalı, Kısa Boy & Gür Sakal)
 */
export const Torreira3D: React.FC<FootballerActorProps> = ({
  position = [0, 0, 0],
  rotationY = 0,
  pose = 'idle',
  faceMood = 'angry',
  speakingRms = 0,
  headLookAtYaw = 0,
  headLookAtPitch = 0,
  eyeLook,
  autoGaitDistance,
  autoGaitSpeed,
}) => {
  const frontTex = useMemo(
    () =>
      getFootballerJerseyTexture('front', 'halved', '34', 'TORREIRA', '#dc2626', '#facc15', '#991b1b', '#fde047'),
    [],
  );
  const backTex = useMemo(
    () =>
      getFootballerJerseyTexture('back', 'halved', '34', 'TORREIRA', '#dc2626', '#facc15', '#991b1b', '#fde047'),
    [],
  );

  return (
    <ModernRobloxCharacter
      position={position}
      rotation={[0, rotationY, 0]}
      scale={0.85}
      pose={pose}
      mood={faceMood}
      mouthOpen={speakingRms}
      headLookAtYaw={headLookAtYaw}
      headLookAtPitch={headLookAtPitch}
      eyeLook={eyeLook}
      autoGaitDistance={autoGaitDistance}
      autoGaitSpeed={autoGaitSpeed}
      outfitPreset="casualTee"
      headwear="shortQuiff"
      hairColor="#18181b"
      primaryColor="#dc2626"
      secondaryColor="#f8fafc"
      accentColor="#facc15"
      skinColor="#e2b48d"
      chestPrint={null}
      boneProps={{
        faceFront: <FootballerFaceOverlay3D style="torreira" />,
        chestFront: (
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[1.64, 1.76]} />
            <meshStandardMaterial map={frontTex} roughness={0.52} />
          </mesh>
        ),
        back: (
          <mesh position={[0, 0, -0.04]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.64, 1.76]} />
            <meshStandardMaterial map={backTex} roughness={0.52} />
          </mesh>
        ),
      }}
    />
  );
};

/**
 * 3. Barış Alper Yılmaz (#53 BARIŞ ALPER — Sarı-Kırmızı Parçalı, Sarı/Kumral Saç & Atletik Yapı)
 */
export const BarisAlper3D: React.FC<FootballerActorProps> = ({
  position = [0, 0, 0],
  rotationY = 0,
  pose = 'hussFlexShowoff',
  faceMood = 'smug',
  speakingRms = 0,
  headLookAtYaw = 0,
  headLookAtPitch = 0,
  eyeLook,
  autoGaitDistance,
  autoGaitSpeed,
}) => {
  const frontTex = useMemo(
    () =>
      getFootballerJerseyTexture('front', 'halved', '53', 'BARIŞ ALPER', '#dc2626', '#facc15', '#991b1b', '#fde047'),
    [],
  );
  const backTex = useMemo(
    () =>
      getFootballerJerseyTexture('back', 'halved', '53', 'BARIŞ ALPER', '#dc2626', '#facc15', '#991b1b', '#fde047'),
    [],
  );

  return (
    <ModernRobloxCharacter
      position={position}
      rotation={[0, rotationY, 0]}
      scale={1.04}
      pose={pose}
      mood={faceMood}
      mouthOpen={speakingRms}
      headLookAtYaw={headLookAtYaw}
      headLookAtPitch={headLookAtPitch}
      eyeLook={eyeLook}
      autoGaitDistance={autoGaitDistance}
      autoGaitSpeed={autoGaitSpeed}
      outfitPreset="casualTee"
      headwear="messyModern"
      hairColor="#d4a359"
      primaryColor="#dc2626"
      secondaryColor="#f8fafc"
      accentColor="#facc15"
      skinColor="#f2caa4"
      chestPrint={null}
      boneProps={{
        faceFront: <FootballerFaceOverlay3D style="baris" />,
        chestFront: (
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[1.64, 1.76]} />
            <meshStandardMaterial map={frontTex} roughness={0.52} />
          </mesh>
        ),
        back: (
          <mesh position={[0, 0, -0.04]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.64, 1.76]} />
            <meshStandardMaterial map={backTex} roughness={0.52} />
          </mesh>
        ),
      }}
    />
  );
};

/**
 * 4. Lukaku (#11 LUKAKU — Fenerbahçe Sarı-Lacivert Çubuklu Forma, İri & Heybetli Yapı, Koyu Ten & Gür Sakal)
 */
export const Lukaku3D: React.FC<FootballerActorProps> = ({
  position = [0, 0, 0],
  rotationY = 0,
  pose = 'smugFold',
  faceMood = 'smug',
  speakingRms = 0,
  headLookAtYaw = 0,
  headLookAtPitch = 0,
  eyeLook,
  autoGaitDistance,
  autoGaitSpeed,
  rightHandProp,
}) => {
  const frontTex = useMemo(
    () =>
      getFootballerJerseyTexture('front', 'striped', '11', 'LUKAKU', '#1e3a8a', '#facc15', '#1e3a8a', '#fde047'),
    [],
  );
  const backTex = useMemo(
    () =>
      getFootballerJerseyTexture('back', 'striped', '11', 'LUKAKU', '#1e3a8a', '#facc15', '#1e3a8a', '#fde047'),
    [],
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[1.18, 1.12, 1.16]}>
      <ModernRobloxCharacter
        position={[0, 0, 0]}
        rotation={[0, 0, 0]}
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
        headwear="shortQuiff"
        hairColor="#09090b"
        primaryColor="#1e3a8a"
        secondaryColor="#0f172a"
        accentColor="#facc15"
        skinColor="#6b442a"
        chestPrint={null}
        boneProps={{
          faceFront: <FootballerFaceOverlay3D style="lukaku" />,
          chestFront: (
            <mesh position={[0, 0, 0.04]}>
              <planeGeometry args={[1.64, 1.76]} />
              <meshStandardMaterial map={frontTex} roughness={0.52} />
            </mesh>
          ),
          back: (
            <mesh position={[0, 0, -0.04]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.64, 1.76]} />
              <meshStandardMaterial map={backTex} roughness={0.52} />
            </mesh>
          ),
          rightHand: rightHandProp,
        }}
      />
    </group>
  );
};

/**
 * Team-colored 3D Transformation Energy Pillar, Swirling Rings & Bursting Stars!
 */
export const FootballTransformVFX3D: React.FC<{
  position: [number, number, number];
  elapsedFrames: number;
  colorA: string;
  colorB: string;
}> = ({position, elapsedFrames, colorA, colorB}) => {
  if (elapsedFrames < 0 || elapsedFrames > 34) return null;
  const p = elapsedFrames / 34;
  const pillarOpacity = Math.sin(p * Math.PI) * 0.65;
  const ringR = 0.8 + p * 2.8;

  return (
    <group position={position}>
      {/* Glowing vertical transformation beam */}
      <mesh position={[0, 4.5, 0]}>
        <cylinderGeometry args={[1.25 * (1 - p * 0.4), 1.6 * (1 - p * 0.3), 9.0, 20, 1, true]} />
        <meshStandardMaterial
          color={colorA}
          emissive={colorA}
          emissiveIntensity={2.6}
          transparent
          opacity={pillarOpacity}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Two counter-rotating team-colored energy rings */}
      <mesh position={[0, 1.2 + p * 3.0, 0]} rotation={[Math.PI / 2, 0, elapsedFrames * 0.25]}>
        <torusGeometry args={[ringR, 0.14, 10, 28]} />
        <meshStandardMaterial
          color={colorB}
          emissive={colorB}
          emissiveIntensity={2.8}
          transparent
          opacity={1 - p}
        />
      </mesh>
      <mesh position={[0, 3.6 - p * 2.0, 0]} rotation={[Math.PI / 2, 0, -elapsedFrames * 0.3]}>
        <torusGeometry args={[ringR * 0.82, 0.12, 10, 28]} />
        <meshStandardMaterial
          color={colorA}
          emissive={colorA}
          emissiveIntensity={2.8}
          transparent
          opacity={1 - p}
        />
      </mesh>
      {/* 16 Bursting Stars (100% deterministic!) */}
      {Array.from({length: 16}).map((_, i) => {
        const ang = (i * Math.PI * 2) / 16;
        const dist = 0.7 + p * (2.6 + (i % 3) * 0.7);
        const y = 1.6 + Math.sin(ang * 2) * 1.1 + p * 1.6;
        return (
          <mesh
            key={i}
            position={[Math.cos(ang) * dist, y, Math.sin(ang) * dist]}
            rotation={[elapsedFrames * 0.2, elapsedFrames * 0.3, 0]}
          >
            <octahedronGeometry args={[0.22 * (1 - p * 0.5), 0]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? colorA : colorB}
              emissive={i % 2 === 0 ? colorA : colorB}
              emissiveIntensity={2.5}
              transparent
              opacity={1 - p}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Oversized Comedic 3D Double-Cheeseburger Prop for the Lukaku weight-gain gag!
 * Supports `bitten` mode showing a clear giant bite taken out of the burger!
 */
export const GiantBurger3D: React.FC<{scale?: number; bitten?: boolean}> = ({
  scale = 1,
  bitten = false,
}) => {
  const thetaStart = bitten ? 0.65 : 0;
  const thetaLen = bitten ? Math.PI * 1.42 : Math.PI * 2;
  return (
    <group scale={scale}>
      {/* Bottom Bun */}
      <mesh position={[0, -0.22, 0]} castShadow>
        <cylinderGeometry args={[0.48, 0.44, 0.18, 16, 1, false, thetaStart, thetaLen]} />
        <meshStandardMaterial color="#d97706" roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
      {/* Double Beef Patties */}
      <mesh position={[0, -0.06, 0]} castShadow>
        <cylinderGeometry args={[0.5, 0.5, 0.14, 16, 1, false, thetaStart, thetaLen]} />
        <meshStandardMaterial color="#57260e" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.5, 0.5, 0.14, 16, 1, false, thetaStart, thetaLen]} />
        <meshStandardMaterial color="#57260e" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      {/* Melted Cheddar Cheese Slice */}
      <mesh
        position={bitten ? [0.1, 0.03, -0.06] : [0, 0.03, 0]}
        rotation={[0, 0.35, 0]}
      >
        <boxGeometry args={[bitten ? 0.68 : 0.88, 0.05, bitten ? 0.68 : 0.88]} />
        <meshStandardMaterial color="#facc15" roughness={0.4} />
      </mesh>
      {/* Crispy Green Lettuce */}
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.53, 0.49, 0.06, 12, 1, false, thetaStart, thetaLen]} />
        <meshStandardMaterial color="#22c55e" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      {/* Top Sesame Bun */}
      <mesh position={[0, 0.34, 0]} castShadow>
        <sphereGeometry args={[0.49, 16, 12, thetaStart, thetaLen, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.65} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/**
 * Deterministic 3D Flying Burger Crumbs when Bakkal Mahmut takes a giant bite!
 */
export const BurgerCrumbsVFX3D: React.FC<{
  position: [number, number, number];
  elapsedFrames: number;
}> = ({position, elapsedFrames}) => {
  if (elapsedFrames < 0 || elapsedFrames > 26) return null;
  const p = elapsedFrames / 26;
  const colors = ['#f59e0b', '#facc15', '#22c55e', '#78350f', '#fde68a'];
  return (
    <group position={position}>
      {Array.from({length: 14}).map((_, i) => {
        const ang = -0.9 + (i / 13) * 1.8;
        const speed = 1.4 + (i % 4) * 0.45;
        const vx = Math.sin(ang) * speed;
        const vz = 0.8 + Math.cos(ang) * speed * 0.7;
        const vy = 1.1 + (i % 3) * 0.45;
        const x = vx * p;
        const z = vz * p;
        const y = vy * p - 3.6 * p * p;
        const s = (0.11 + (i % 3) * 0.03) * (1 - p * 0.55);
        return (
          <mesh key={i} position={[x, y, z]} rotation={[p * 8 + i, p * 6, i]}>
            <boxGeometry args={[s, s * 0.7, s]} />
            <meshStandardMaterial color={colors[i % colors.length]} roughness={0.7} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Visible Cartoon 3D Wind Gust Ribbons & Swirling Air Puffs hitting Berk's Shoulder!
 */
export const WindGustVFX3D: React.FC<{
  targetPosition: [number, number, number];
  progress: number;
  frame: number;
}> = ({targetPosition, progress, frame}) => {
  if (progress <= 0 || progress >= 1) return null;
  const opacity = Math.sin(progress * Math.PI) * 0.88;
  const [tx, ty, tz] = targetPosition;
  return (
    <group>
      {/* 4 Sweeping Translucent Sky-Cyan Wind Streaks traveling from left directly onto Berk's shoulder */}
      {[
        {dy: 0.45, dz: 0.55, len: 2.45, lag: 0.0, curl: 1},
        {dy: 0.08, dz: 0.65, len: 2.95, lag: 0.08, curl: -1},
        {dy: -0.28, dz: 0.5, len: 2.2, lag: 0.16, curl: 1},
        {dy: 0.26, dz: 0.42, len: 2.0, lag: 0.12, curl: -1},
      ].map((s, idx) => {
        const lp = Math.max(0, Math.min(1, (progress - s.lag) / (1 - s.lag)));
        const headX = tx - 4.6 + lp * 4.35;
        const waveY = ty + s.dy + Math.sin(lp * Math.PI * 2.5 + idx) * 0.18;
        return (
          <group key={idx} position={[headX, waveY, tz + s.dz]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.095, s.len, 6, 12]} />
              <meshStandardMaterial
                color="#7dd3fc"
                emissive="#0ea5e9"
                emissiveIntensity={2.0}
                transparent
                opacity={opacity * 0.95}
                depthWrite={false}
              />
            </mesh>
            {/* Classic anime wind swirl ring at the tip */}
            <mesh
              position={[s.len * 0.52, s.curl * 0.2, 0]}
              rotation={[0, 0, frame * 0.25 * s.curl]}
            >
              <torusGeometry args={[0.25, 0.055, 8, 18, Math.PI * 1.45]} />
              <meshStandardMaterial
                color="#e0f2fe"
                emissive="#38bdf8"
                emissiveIntensity={2.2}
                transparent
                opacity={opacity}
                depthWrite={false}
              />
            </mesh>
          </group>
        );
      })}
      {/* Soft misty air puffs right at shoulder contact */}
      {progress > 0.58 &&
        [0, 1, 2, 3].map((pIdx) => {
          const cp = (progress - 0.58) / 0.42;
          const ang = (pIdx * Math.PI) / 2 + cp * 2.2;
          return (
            <mesh
              key={pIdx}
              position={[
                tx + 0.15 + Math.cos(ang) * cp * 0.9,
                ty + Math.sin(ang) * cp * 0.7,
                tz + 0.3,
              ]}
              scale={0.35 + cp * 0.45}
            >
              <dodecahedronGeometry args={[0.32, 0]} />
              <meshStandardMaterial
                color="#f0f9ff"
                emissive="#bae6fd"
                emissiveIntensity={1.1}
                transparent
                opacity={(1 - cp) * 0.72}
                depthWrite={false}
              />
            </mesh>
          );
        })}
    </group>
  );
};

/**
 * Self-Contained Outer Space Cutaway Pocket (mounted high at [0, 140, 0])
 * Shows the blazing soccer ball rocketing across deep starry space past Earth & ringed Saturn!
 */
export const OuterSpaceBallCutaway3D: React.FC<{
  origin?: [number, number, number];
  progress: number;
  frame: number;
}> = ({origin = [0, 140, 0], progress, frame}) => {
  const [ox, oy, oz] = origin;
  const ballX = -4.6 + progress * 9.8;
  const ballY = -3.0 + progress * 6.4;
  const ballZ = -2.2 + Math.sin(progress * Math.PI) * 1.4;

  // Deterministic 56-star deep cosmos field
  const stars = useMemo(
    () =>
      Array.from({length: 56}).map((_, i) => {
        const theta = ((i * 137.508) % 360) * (Math.PI / 180);
        const yBand = ((i % 14) - 6.5) * 3.8;
        const r = 24 + (i % 5) * 4.5;
        return {
          x: Math.cos(theta) * r,
          y: yBand,
          z: -16 - Math.abs(Math.sin(theta)) * 22,
          size: 0.12 + (i % 4) * 0.06,
          tint: i % 5 === 0 ? '#fde68a' : i % 3 === 0 ? '#bae6fd' : '#ffffff',
        };
      }),
    [],
  );

  return (
    <group position={[ox, oy, oz]}>
      {/* Deep Space Pitch-Black Cosmos Dome (zero sky bleed from town!) */}
      <mesh>
        <sphereGeometry args={[68, 24, 24]} />
        <meshBasicMaterial color="#020617" side={THREE.BackSide} />
      </mesh>
      <ambientLight intensity={1.15} color="#cbd5e1" />
      <directionalLight position={[14, 10, 16]} intensity={2.4} color="#fffbeb" />
      <pointLight position={[ballX, ballY, ballZ + 2]} intensity={3.5} distance={16} color="#fb923c" />

      {/* Twinkling Starfield */}
      {stars.map((s, idx) => (
        <mesh
          key={idx}
          position={[s.x, s.y, s.z]}
          scale={0.8 + 0.35 * Math.sin(frame * 0.25 + idx)}
        >
          <octahedronGeometry args={[s.size, 0]} />
          <meshBasicMaterial color={s.tint} />
        </mesh>
      ))}

      {/* Glowing Planet Earth (Bottom-Left Curve) */}
      <group position={[-6.8, -8.2, -16.5]} rotation={[0.25, frame * 0.008, 0.18]}>
        <mesh>
          <sphereGeometry args={[7.8, 32, 32]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.45} metalness={0.1} />
        </mesh>
        {/* Stylized green continent patches */}
        <mesh position={[2.8, 3.6, 6.2]} scale={[2.8, 1.9, 1.2]}>
          <sphereGeometry args={[1, 14, 14]} />
          <meshStandardMaterial color="#16a34a" roughness={0.7} />
        </mesh>
        <mesh position={[-2.4, 2.2, 6.9]} scale={[2.3, 2.5, 1.1]}>
          <sphereGeometry args={[1, 14, 14]} />
          <meshStandardMaterial color="#22c55e" roughness={0.7} />
        </mesh>
        {/* Earth Cyan Atmospheric Glow Ring */}
        <mesh scale={1.06}>
          <sphereGeometry args={[7.8, 28, 28]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.18} side={THREE.BackSide} />
        </mesh>
      </group>

      {/* Ringed Saturn (Upper-Right Distance) */}
      <group position={[6.6, 5.8, -22]} rotation={[0.45, 0.2, -0.35]}>
        <mesh>
          <sphereGeometry args={[2.1, 24, 24]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.65} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.75, 4.15, 36]} />
          <meshBasicMaterial color="#fde68a" transparent opacity={0.72} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Small Cratered Moon (Upper-Left) */}
      <mesh position={[-4.5, 6.8, -19]}>
        <sphereGeometry args={[1.25, 20, 20]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.85} />
      </mesh>

      {/* Fiery Comet Trail Behind the Spinning Soccer Ball */}
      {[1, 2, 3, 4, 5, 6, 7].map((tIdx) => {
        const back = tIdx * 0.62;
        const r = Math.max(0.14, 0.56 - tIdx * 0.065);
        return (
          <mesh
            key={tIdx}
            position={[ballX - back * 1.02, ballY - back * 0.67, ballZ - back * 0.08]}
          >
            <sphereGeometry args={[r, 12, 12]} />
            <meshBasicMaterial
              color={tIdx <= 2 ? '#fef08a' : tIdx <= 4 ? '#fb923c' : '#ef4444'}
              transparent
              opacity={0.78 - tIdx * 0.095}
              depthWrite={false}
            />
          </mesh>
        );
      })}

      {/* Blazing Classic White/Black Soccer Ball Rocketing Through Space! */}
      <group
        position={[ballX, ballY, ballZ]}
        rotation={[frame * 0.45, frame * 0.38, frame * 0.25]}
        scale={1.45}
      >
        <mesh>
          <sphereGeometry args={[0.48, 20, 20]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} emissive="#fef9c3" emissiveIntensity={0.35} />
        </mesh>
        {/* Black Pentagon Patches */}
        {[
          [0, 0.46, 0],
          [0, -0.46, 0],
          [0.44, 0.14, 0],
          [-0.44, -0.14, 0],
          [0, 0.14, 0.44],
          [0, -0.14, -0.44],
        ].map(([px, py, pz], pIdx) => (
          <mesh key={pIdx} position={[px, py, pz]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * Tiny Wind-Blown Green Leaf that barely touches Berk's shoulder before his dramatic Torreira dive!
 */
export const FallingLeaf3D: React.FC<{
  position: [number, number, number];
  frame: number;
}> = ({position, frame}) => {
  return (
    <group
      position={position}
      rotation={[Math.sin(frame * 0.25) * 0.5, frame * 0.18, Math.cos(frame * 0.2) * 0.4]}
    >
      <mesh>
        <boxGeometry args={[0.38, 0.04, 0.22]} />
        <meshStandardMaterial color="#4ade80" emissive="#22c55e" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
};
