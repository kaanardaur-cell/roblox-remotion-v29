import React, {useMemo} from 'react';
import * as THREE from 'three';
import {interpolate} from 'remotion';
import {
  ModernRobloxCharacter,
  type ModernRobloxCharacterProps,
} from '../components/ModernRobloxCharacter';
import type {PoseName} from '../animation/poses';
import type {ModernFaceMood} from '../components/ModernVectorFace';

export type ManifestIdolId =
  | 'lidya'
  | 'zoktay'
  | 'hilal'
  | 'sueda'
  | 'mina'
  | 'esin'
  | 'mascotIdol';

export type IdolHairStyle = 'ponytail' | 'sleekBob' | 'twinTails' | 'longWavy' | 'none';

export interface ManifestIdolSpec {
  id: ManifestIdolId;
  displayName: string;
  hairStyle: IdolHairStyle;
  hairColor: string;
  hairTipColor: string;
  auraColor: string;
  starClipColor: string;
  charProps: Pick<
    ModernRobloxCharacterProps,
    'outfitPreset' | 'headwear' | 'primaryColor' | 'secondaryColor' | 'accentColor' | 'chestPrint'
  >;
}

/**
 * Stylized 3D Roblox pop-idol presets for all 6 Manifest members + our transformed Channel Mascot!
 * Each member carries their signature color palette, sculpted idol hair silhouette, and stage headset mic.
 */
export const MANIFEST_IDOLS: Record<ManifestIdolId, ManifestIdolSpec> = {
  lidya: {
    id: 'lidya',
    displayName: 'LİDYA',
    hairStyle: 'ponytail',
    hairColor: '#f472b6',
    hairTipColor: '#ec4899',
    auraColor: '#f472b6',
    starClipColor: '#fde047',
    charProps: {
      outfitPreset: 'summerNeon',
      headwear: 'none',
      primaryColor: '#ec4899',
      secondaryColor: '#f8fafc',
      accentColor: '#fde047',
      chestPrint: 'LİDYA',
    },
  },
  zoktay: {
    id: 'zoktay',
    displayName: 'ZOKTAY',
    hairStyle: 'sleekBob',
    hairColor: '#0ea5e9',
    hairTipColor: '#38bdf8',
    auraColor: '#38bdf8',
    starClipColor: '#f472b6',
    charProps: {
      outfitPreset: 'techWindbreaker',
      headwear: 'none',
      primaryColor: '#0284c7',
      secondaryColor: '#0f172a',
      accentColor: '#38bdf8',
      chestPrint: 'ZOKTAY',
    },
  },
  hilal: {
    id: 'hilal',
    displayName: 'HİLAL',
    hairStyle: 'twinTails',
    hairColor: '#7c3aed',
    hairTipColor: '#c084fc',
    auraColor: '#c084fc',
    starClipColor: '#fde047',
    charProps: {
      outfitPreset: 'varsityJacket',
      headwear: 'none',
      primaryColor: '#9333ea',
      secondaryColor: '#1e1b4b',
      accentColor: '#e879f9',
    },
  },
  sueda: {
    id: 'sueda',
    displayName: 'SUEDA',
    hairStyle: 'longWavy',
    hairColor: '#b91c1c',
    hairTipColor: '#fb7185',
    auraColor: '#fb7185',
    starClipColor: '#facc15',
    charProps: {
      outfitPreset: 'streetHoodie',
      headwear: 'none',
      primaryColor: '#e11d48',
      secondaryColor: '#18181b',
      accentColor: '#facc15',
      chestPrint: 'SUEDA',
    },
  },
  mina: {
    id: 'mina',
    displayName: 'MİNA',
    hairStyle: 'longWavy',
    hairColor: '#06b6d4',
    hairTipColor: '#67e8f9',
    auraColor: '#22d3ee',
    starClipColor: '#ffffff',
    charProps: {
      outfitPreset: 'summerNeon',
      headwear: 'none',
      primaryColor: '#0891b2',
      secondaryColor: '#f1f5f9',
      accentColor: '#a5f3fc',
      chestPrint: 'MİNA',
    },
  },
  esin: {
    id: 'esin',
    displayName: 'ESİN',
    hairStyle: 'ponytail',
    hairColor: '#ea580c',
    hairTipColor: '#fb923c',
    auraColor: '#fb923c',
    starClipColor: '#fde047',
    charProps: {
      outfitPreset: 'varsityJacket',
      headwear: 'none',
      primaryColor: '#f97316',
      secondaryColor: '#1e293b',
      accentColor: '#fde047',
    },
  },
  mascotIdol: {
    id: 'mascotIdol',
    displayName: 'MASKOT ★',
    hairStyle: 'none',
    hairColor: '#1f1a17',
    hairTipColor: '#f472b6',
    auraColor: '#fde047',
    starClipColor: '#f472b6',
    charProps: {
      outfitPreset: 'nicheCoat',
      headwear: 'glassesMessy',
      primaryColor: '#ec4899',
      secondaryColor: '#0f172a',
      accentColor: '#fde047',
    },
  },
};

/**
 * Bone-locked sculpted 3D Pop-Idol hair mounted cleanly onto `headTopMount`
 * (offset y = -0.22 puts it flush on the rounded head crown with zero floating!).
 */
export const ManifestIdolHair3D: React.FC<{
  style: IdolHairStyle;
  hairColor: string;
  tipColor: string;
  starColor: string;
}> = ({style, hairColor, tipColor, starColor}) => {
  if (style === 'none') {
    // Glowing golden/pink star clip on Mascot's signature dark messy hair!
    return (
      <group position={[0.42, -0.02, 0.56]} rotation={[0, 0.2, -0.25]}>
        <mesh>
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial
            color={starColor}
            emissive={starColor}
            emissiveIntensity={1.2}
            roughness={0.2}
          />
        </mesh>
      </group>
    );
  }

  return (
    <group position={[0, -0.22, 0]}>
      {/* Sleek idol hair base wrapping top & sides naturally (zero helmet dome!) */}
      <mesh position={[0, -0.02, -0.04]} castShadow>
        <boxGeometry args={[1.38, 0.4, 1.34]} />
        <meshStandardMaterial color={hairColor} roughness={0.55} metalness={0.04} />
      </mesh>
      {/* Soft top volume layers */}
      <mesh position={[-0.24, 0.16, -0.02]} rotation={[0, 0, 0.1]} castShadow>
        <boxGeometry args={[0.82, 0.24, 1.18]} />
        <meshStandardMaterial color={hairColor} roughness={0.54} />
      </mesh>
      <mesh position={[0.24, 0.16, -0.02]} rotation={[0, 0, -0.1]} castShadow>
        <boxGeometry args={[0.82, 0.24, 1.18]} />
        <meshStandardMaterial color={hairColor} roughness={0.54} />
      </mesh>
      {/* Stylish asymmetric idol curtain bangs framing forehead */}
      <mesh position={[-0.38, -0.02, 0.52]} rotation={[0.16, 0.18, 0.32]} castShadow>
        <boxGeometry args={[0.46, 0.32, 0.26]} />
        <meshStandardMaterial color={hairColor} roughness={0.54} />
      </mesh>
      <mesh position={[0.38, -0.02, 0.52]} rotation={[0.16, -0.18, -0.32]} castShadow>
        <boxGeometry args={[0.46, 0.32, 0.26]} />
        <meshStandardMaterial color={hairColor} roughness={0.54} />
      </mesh>
      {/* Long side face-framing idol locks visible cleanly from front! */}
      {[-0.68, 0.68].map((sx, i) => (
        <mesh key={i} position={[sx, -0.58, 0.16]} rotation={[0, 0, sx > 0 ? -0.08 : 0.08]} castShadow>
          <boxGeometry args={[0.22, 1.12, 0.36]} />
          <meshStandardMaterial color={tipColor} roughness={0.5} />
        </mesh>
      ))}
      {/* Flowing back curtain */}
      <mesh position={[0, -0.56, -0.56]} castShadow>
        <boxGeometry args={[1.36, 1.16, 0.34]} />
        <meshStandardMaterial color={hairColor} roughness={0.54} />
      </mesh>

      {/* Style-specific silhouette visible even from front 3/4 view! */}
      {style === 'ponytail' && (
        <group position={[0.36, 0.34, -0.46]} rotation={[0, 0, -0.35]}>
          <mesh>
            <torusGeometry args={[0.16, 0.06, 8, 16]} />
            <meshStandardMaterial color={starColor} emissive={starColor} emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[0.18, -0.68, -0.14]} rotation={[0.18, 0, -0.22]} castShadow>
            <boxGeometry args={[0.46, 1.46, 0.36]} />
            <meshStandardMaterial color={tipColor} roughness={0.46} />
          </mesh>
        </group>
      )}

      {style === 'sleekBob' && (
        <>
          {[-0.68, 0.68].map((sx, i) => (
            <mesh key={i} position={[sx, -0.74, -0.04]} rotation={[0, 0, sx > 0 ? -0.12 : 0.12]} castShadow>
              <boxGeometry args={[0.26, 0.84, 0.68]} />
              <meshStandardMaterial color={tipColor} roughness={0.46} />
            </mesh>
          ))}
        </>
      )}

      {style === 'twinTails' && (
        <>
          {[-0.84, 0.84].map((tx, i) => (
            <group key={i} position={[tx, 0.12, -0.16]}>
              <mesh>
                <sphereGeometry args={[0.15, 10, 10]} />
                <meshStandardMaterial color={starColor} emissive={starColor} emissiveIntensity={0.85} />
              </mesh>
              <mesh position={[tx > 0 ? 0.18 : -0.18, -0.76, -0.04]} rotation={[0.06, 0, tx > 0 ? -0.22 : 0.22]} castShadow>
                <boxGeometry args={[0.34, 1.38, 0.34]} />
                <meshStandardMaterial color={tipColor} roughness={0.48} />
              </mesh>
            </group>
          ))}
        </>
      )}

      {style === 'longWavy' && (
        <>
          <mesh position={[0, -1.16, -0.54]} castShadow>
            <boxGeometry args={[1.48, 0.92, 0.34]} />
            <meshStandardMaterial color={tipColor} roughness={0.48} />
          </mesh>
          {[-0.74, 0.74].map((sx, i) => (
            <mesh key={i} position={[sx, -1.06, -0.14]} rotation={[0, 0, sx > 0 ? -0.12 : 0.12]} castShadow>
              <boxGeometry args={[0.28, 0.92, 0.42]} />
              <meshStandardMaterial color={tipColor} roughness={0.48} />
            </mesh>
          ))}
        </>
      )}

      {/* Glowing Idol Star Hair Clip */}
      <mesh position={[0.42, 0.14, 0.56]} rotation={[0, 0.15, -0.2]}>
        <octahedronGeometry args={[0.13, 0]} />
        <meshStandardMaterial
          color={starColor}
          emissive={starColor}
          emissiveIntensity={1.25}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
};

/** Bone-locked Pop-Idol Ear-Hook Stage Headset Mic (mounted onto `faceFront` / `faceMount`) */
export const IdolHeadsetMic3D: React.FC<{glowColor: string}> = ({glowColor}) => (
  <group>
    {/* Ear-piece hub on right ear */}
    <mesh position={[0.63, -0.02, 0.08]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.09, 0.09, 0.08, 12]} />
      <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.25} />
    </mesh>
    {/* Slim boom wire curving cleanly to cheek */}
    <mesh position={[0.46, -0.14, 0.42]} rotation={[0.22, -0.68, 0.25]}>
      <boxGeometry args={[0.035, 0.035, 0.62]} />
      <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
    </mesh>
    {/* Glowing mic capsule */}
    <mesh position={[0.25, -0.22, 0.67]}>
      <sphereGeometry args={[0.06, 10, 10]} />
      <meshStandardMaterial color={glowColor} emissive={glowColor} emissiveIntensity={1.4} />
    </mesh>
  </group>
);

/** Crisp compact 3D floating neon Idol Name Badge above head */
export const IdolNameBadge3D: React.FC<{
  label: string;
  accentColor: string;
  position: [number, number, number];
  scale?: number;
}> = ({label, accentColor, position, scale = 1}) => {
  const tex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Rounded neon pill background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 10;
    const r = 36;
    const x = 10;
    const y = 12;
    const w = canvas.width - 20;
    const h = canvas.height - 24;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 50px "Arial Black", "Montserrat", "Noto Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 2, canvas.width - 56);

    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [label, accentColor]);

  return (
    <mesh position={position} scale={scale}>
      <planeGeometry args={[2.15, 0.54]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** 3D Sparkle + Neon Pillar Transformation Burst */
export const ManifestMorphBurst3D: React.FC<{
  progress: number; // 0..1 across transformation window
  color: string;
}> = ({progress, color}) => {
  if (progress <= 0 || progress >= 1) return null;
  const bell = Math.sin(progress * Math.PI);
  const pillarRadius = 0.65 + bell * 1.15;
  const ringY = progress * 4.6;

  return (
    <group>
      {/* Vertical neon transformation light column */}
      <mesh position={[0, 2.8, 0]}>
        <cylinderGeometry args={[pillarRadius * 0.72, pillarRadius, 6.2, 18, 1, true]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={bell * 0.52}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Expanding ascending sparkle rings */}
      <mesh position={[0, ringY, 0]} rotation={[Math.PI / 2, 0, progress * 4]}>
        <torusGeometry args={[1.1 + bell * 0.8, 0.08, 8, 24]} />
        <meshBasicMaterial color="#fde047" transparent opacity={bell * 0.9} depthWrite={false} />
      </mesh>
      <mesh position={[0, 4.4 - ringY * 0.6, 0]} rotation={[Math.PI / 2, 0, -progress * 5]}>
        <torusGeometry args={[1.35 + bell * 0.6, 0.07, 8, 24]} />
        <meshBasicMaterial color={color} transparent opacity={bell * 0.85} depthWrite={false} />
      </mesh>
      {/* 10 spiraling glowing star sparkles */}
      {Array.from({length: 10}).map((_, i) => {
        const a = (i / 10) * Math.PI * 2 + progress * 6.5;
        const r = 0.9 + bell * 1.25;
        const y = ((i * 0.48 + progress * 4.4) % 4.8) + 0.3;
        return (
          <mesh key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]} rotation={[progress * 8, i, 0]}>
            <octahedronGeometry args={[0.18 * bell + 0.05, 0]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? '#fde047' : color}
              transparent
              opacity={bell}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Full-Featured Morphing Manifest Dancer:
 * Starts as a regular townsperson (`normalProps`), erupts in a neon sparkle transformation at `morphFrame`,
 * and seamlessly morphs into the target Manifest idol (`idolId`) performing custom Manifest choreography!
 */
export const MorphingManifestDancer: React.FC<{
  frame: number;
  morphFrame: number;
  idolId: ManifestIdolId;
  normalProps: Partial<ModernRobloxCharacterProps>;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  preMorphPose?: PoseName;
  dancePose: PoseName;
  phaseOffset?: number;
  mood?: ModernFaceMood;
  mouthOpen?: number;
  winkRightEye?: boolean;
  badgeText?: string;
  badgeYOffset?: number;
  showBadge?: boolean;
  rightHandProp?: ModernRobloxCharacterProps['rightHandProp'];
}> = ({
  frame,
  morphFrame,
  idolId,
  normalProps,
  position,
  rotation = [0, 0, 0],
  scale = 1,
  preMorphPose = 'cheerBounce',
  dancePose,
  phaseOffset = 0,
  mood = 'happy',
  mouthOpen = 0,
  winkRightEye = false,
  badgeText,
  badgeYOffset = 0,
  showBadge = true,
  rightHandProp,
}) => {
  const idol = MANIFEST_IDOLS[idolId];
  const MORPH_DUR = 24;
  const elapsed = frame - morphFrame;
  const isMorphing = elapsed >= 0 && elapsed < MORPH_DUR;
  const isTransformed = elapsed >= 10; // exact peak flash swap!
  const morphProgress = isMorphing ? elapsed / MORPH_DUR : 0;

  // Punchy spring-like scale pop right on transformation swap!
  const popScale = isMorphing
    ? 1 + Math.sin(morphProgress * Math.PI) * 0.16
    : 1;

  const activePose: PoseName = isMorphing
    ? 'manifestTransformPop'
    : isTransformed
      ? dancePose
      : preMorphPose;

  // Align manifestTransformPop t=0 cleanly with frame === morphFrame!
  const activePhase = isMorphing ? -morphFrame / 60 : phaseOffset;
  const badgeOpacityScale = isTransformed
    ? interpolate(elapsed, [10, 20], [0.01, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
    : 0;

  return (
    <group position={position} rotation={rotation} scale={scale * popScale}>
      {/* Glowing idol stage ring under feet once transformed */}
      {isTransformed && (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.92, 1.22, 24]} />
          <meshBasicMaterial
            color={idol.auraColor}
            transparent
            opacity={0.72}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {isTransformed ? (
        <ModernRobloxCharacter
          key={`idol_${idol.id}`}
          {...idol.charProps}
          pose={activePose}
          phaseOffset={activePhase}
          mood={mood}
          mouthOpen={mouthOpen}
          winkRightEye={winkRightEye}
          rightHandProp={rightHandProp}
          boneProps={{
            headTop: (
              <ManifestIdolHair3D
                style={idol.hairStyle}
                hairColor={idol.hairColor}
                tipColor={idol.hairTipColor}
                starColor={idol.starClipColor}
              />
            ),
            faceFront: <IdolHeadsetMic3D glowColor={idol.auraColor} />,
          }}
        />
      ) : (
        <ModernRobloxCharacter
          key={`normal_${idol.id}`}
          {...normalProps}
          pose={activePose}
          phaseOffset={activePhase}
          mood={mood}
          mouthOpen={mouthOpen}
          winkRightEye={winkRightEye}
          rightHandProp={rightHandProp}
        />
      )}

      {/* Sparkle & Neon Pillar Transformation Burst */}
      {isMorphing && <ManifestMorphBurst3D progress={morphProgress} color={idol.auraColor} />}

      {/* Compact Floating Neon Idol Name Tag */}
      {showBadge && isTransformed && badgeOpacityScale > 0.05 && (
        <IdolNameBadge3D
          label={badgeText ?? `★ ${idol.displayName}`}
          accentColor={idol.auraColor}
          position={[0, 5.18 + badgeYOffset, 0]}
          scale={badgeOpacityScale * 0.92}
        />
      )}
    </group>
  );
};
