import React, {useMemo} from 'react';
import * as THREE from 'three';
import {
  ModernRobloxCharacter,
  type ModernRobloxCharacterProps,
} from '../components/ModernRobloxCharacter';
import type {CharacterBoneProps, HandGripType} from '../components/BonePropPortal';
import type {PoseName} from '../animation/poses';
import type {ModernFaceMood} from '../components/ModernVectorFace';

export type GirlHairStyle = 'longWavy' | 'ponytail' | 'sleekBob' | 'twinTails' | 'gothStraight';

export interface TownGirlSpec {
  id: string;
  name: string;
  hairStyle: GirlHairStyle;
  hairColor: string;
  hairHighlight: string;
  clipColor: string;
  charProps: Pick<
    ModernRobloxCharacterProps,
    'outfitPreset' | 'headwear' | 'primaryColor' | 'secondaryColor' | 'accentColor' | 'chestPrint'
  >;
}

export const TOWN_GIRLS: Record<'selin' | 'elif' | 'defne' | 'zeynep' | 'mira', TownGirlSpec> = {
  selin: {
    id: 'selin',
    name: 'SELİN',
    hairStyle: 'longWavy',
    hairColor: '#d97706',
    hairHighlight: '#fbbf24',
    clipColor: '#f472b6',
    charProps: {
      outfitPreset: 'cozyCardigan',
      headwear: 'none',
      primaryColor: '#f472b6',
      secondaryColor: '#f8fafc',
      accentColor: '#fde047',
    },
  },
  elif: {
    id: 'elif',
    name: 'ELİF',
    hairStyle: 'ponytail',
    hairColor: '#78350f',
    hairHighlight: '#b45309',
    clipColor: '#34d399',
    charProps: {
      outfitPreset: 'varsityJacket',
      headwear: 'none',
      primaryColor: '#10b981',
      secondaryColor: '#1e293b',
      accentColor: '#fde047',
    },
  },
  defne: {
    id: 'defne',
    name: 'DEFNE',
    hairStyle: 'sleekBob',
    hairColor: '#3f2a1d',
    hairHighlight: '#7c2d12',
    clipColor: '#c084fc',
    charProps: {
      outfitPreset: 'summerNeon',
      headwear: 'none',
      primaryColor: '#a855f7',
      secondaryColor: '#f1f5f9',
      accentColor: '#f472b6',
    },
  },
  zeynep: {
    id: 'zeynep',
    name: 'ZEYNEP',
    hairStyle: 'twinTails',
    hairColor: '#92400e',
    hairHighlight: '#d97706',
    clipColor: '#38bdf8',
    charProps: {
      outfitPreset: 'cozyCardigan',
      headwear: 'none',
      primaryColor: '#38bdf8',
      secondaryColor: '#f8fafc',
      accentColor: '#f472b6',
    },
  },
  mira: {
    id: 'mira',
    name: 'MİRA ★ GOTİK',
    hairStyle: 'gothStraight',
    hairColor: '#090d16',
    hairHighlight: '#7e22ce',
    clipColor: '#e2e8f0',
    charProps: {
      outfitPreset: 'nicheCoat',
      headwear: 'none',
      primaryColor: '#18181b',
      secondaryColor: '#090d16',
      accentColor: '#a855f7',
    },
  },
};

/** Bone-locked rosy pink blushing cheeks mounted onto `faceMount` (`boneProps.faceFront`) */
export const BlushCheeks3D: React.FC = () => (
  <group position={[0, -0.08, 0.635]}>
    {[-0.28, 0.28].map((cx, i) => (
      <mesh key={i} position={[cx, 0, 0]} scale={[1.35, 0.72, 1]}>
        <circleGeometry args={[0.1, 16]} />
        <meshBasicMaterial color="#fb7185" transparent opacity={0.78} depthWrite={false} />
      </mesh>
    ))}
  </group>
);

/** Bone-locked sculpted 3D Hair for Town Girls & Goth Girl Mira */
export const TownGirlHair3D: React.FC<{
  style: GirlHairStyle;
  hairColor: string;
  highlightColor: string;
  clipColor: string;
}> = ({style, hairColor, highlightColor, clipColor}) => (
  <group position={[0, -0.22, 0]}>
    <mesh position={[0, -0.02, -0.04]} castShadow>
      <boxGeometry args={[1.38, 0.4, 1.34]} />
      <meshStandardMaterial color={hairColor} roughness={0.55} />
    </mesh>
    <mesh position={[-0.24, 0.16, -0.02]} rotation={[0, 0, 0.08]} castShadow>
      <boxGeometry args={[0.82, 0.22, 1.18]} />
      <meshStandardMaterial color={hairColor} roughness={0.54} />
    </mesh>
    <mesh position={[0.24, 0.16, -0.02]} rotation={[0, 0, -0.08]} castShadow>
      <boxGeometry args={[0.82, 0.22, 1.18]} />
      <meshStandardMaterial color={hairColor} roughness={0.54} />
    </mesh>

    {style === 'gothStraight' ? (
      <mesh position={[0, 0.01, 0.56]} castShadow>
        <boxGeometry args={[1.18, 0.24, 0.22]} />
        <meshStandardMaterial color={hairColor} roughness={0.5} />
      </mesh>
    ) : (
      <>
        <mesh position={[-0.38, -0.02, 0.52]} rotation={[0.14, 0.18, 0.3]} castShadow>
          <boxGeometry args={[0.46, 0.3, 0.26]} />
          <meshStandardMaterial color={hairColor} roughness={0.54} />
        </mesh>
        <mesh position={[0.38, -0.02, 0.52]} rotation={[0.14, -0.18, -0.3]} castShadow>
          <boxGeometry args={[0.46, 0.3, 0.26]} />
          <meshStandardMaterial color={hairColor} roughness={0.54} />
        </mesh>
      </>
    )}

    {[-0.68, 0.68].map((sx, i) => (
      <mesh key={i} position={[sx, -0.58, 0.16]} rotation={[0, 0, sx > 0 ? -0.08 : 0.08]} castShadow>
        <boxGeometry args={[0.22, 1.14, 0.36]} />
        <meshStandardMaterial color={style === 'gothStraight' ? highlightColor : hairColor} roughness={0.5} />
      </mesh>
    ))}

    <mesh position={[0, -0.58, -0.56]} castShadow>
      <boxGeometry args={[1.38, 1.24, 0.34]} />
      <meshStandardMaterial color={hairColor} roughness={0.52} />
    </mesh>

    {style === 'ponytail' && (
      <group position={[0.36, 0.34, -0.46]} rotation={[0, 0, -0.35]}>
        <mesh>
          <torusGeometry args={[0.16, 0.06, 8, 16]} />
          <meshStandardMaterial color={clipColor} emissive={clipColor} emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0.18, -0.68, -0.14]} rotation={[0.18, 0, -0.22]} castShadow>
          <boxGeometry args={[0.46, 1.46, 0.36]} />
          <meshStandardMaterial color={highlightColor} roughness={0.48} />
        </mesh>
      </group>
    )}
    {style === 'sleekBob' &&
      [-0.68, 0.68].map((sx, i) => (
        <mesh key={i} position={[sx, -0.74, -0.04]} rotation={[0, 0, sx > 0 ? -0.12 : 0.12]} castShadow>
          <boxGeometry args={[0.26, 0.84, 0.68]} />
          <meshStandardMaterial color={highlightColor} roughness={0.48} />
        </mesh>
      ))}
    {style === 'twinTails' &&
      [-0.84, 0.84].map((tx, i) => (
        <group key={i} position={[tx, 0.12, -0.16]}>
          <mesh>
            <sphereGeometry args={[0.15, 10, 10]} />
            <meshStandardMaterial color={clipColor} emissive={clipColor} emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[tx > 0 ? 0.18 : -0.18, -0.76, -0.04]} rotation={[0.06, 0, tx > 0 ? -0.22 : 0.22]} castShadow>
            <boxGeometry args={[0.34, 1.38, 0.34]} />
            <meshStandardMaterial color={highlightColor} roughness={0.5} />
          </mesh>
        </group>
      ))}
    {(style === 'longWavy' || style === 'gothStraight') && (
      <>
        <mesh position={[0, -1.24, -0.54]} castShadow>
          <boxGeometry args={[1.48, 0.96, 0.34]} />
          <meshStandardMaterial color={highlightColor} roughness={0.5} />
        </mesh>
        {[-0.74, 0.74].map((sx, i) => (
          <mesh key={i} position={[sx, -1.14, -0.14]} rotation={[0, 0, sx > 0 ? -0.1 : 0.1]} castShadow>
            <boxGeometry args={[0.28, 0.96, 0.42]} />
            <meshStandardMaterial color={highlightColor} roughness={0.5} />
          </mesh>
        ))}
      </>
    )}

    <mesh position={[0.42, 0.14, 0.56]} rotation={[0, 0.15, -0.2]}>
      <octahedronGeometry args={[0.13, 0]} />
      <meshStandardMaterial color={clipColor} emissive={clipColor} emissiveIntensity={0.95} roughness={0.2} />
    </mesh>
  </group>
);

/** Reusable 3D Town Girl Component with Proper Hair, Outfit, Optional Blush & Bone-Locked Props! */
export const TownGirl3D: React.FC<{
  girlId: keyof typeof TOWN_GIRLS;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  pose?: PoseName;
  phaseOffset?: number;
  mood?: ModernFaceMood;
  blush?: boolean;
  rightHandProp?: ModernRobloxCharacterProps['rightHandProp'];
  boneProps?: CharacterBoneProps;
  rightHandGrip?: HandGripType;
  leftHandGrip?: HandGripType;
}> = ({
  girlId,
  position,
  rotation = [0, 0, 0],
  scale = 1,
  pose = 'idle',
  phaseOffset = 0,
  mood = 'happy',
  blush = false,
  rightHandProp = null,
  boneProps,
  rightHandGrip = 'none',
  leftHandGrip = 'none',
}) => {
  const g = TOWN_GIRLS[girlId];
  return (
    <ModernRobloxCharacter
      {...g.charProps}
      position={position}
      rotation={rotation}
      scale={scale}
      pose={pose}
      phaseOffset={phaseOffset}
      mood={mood}
      rightHandProp={rightHandProp}
      rightHandGrip={rightHandGrip}
      leftHandGrip={leftHandGrip}
      boneProps={{
        ...boneProps,
        headTop: (
          <TownGirlHair3D
            style={g.hairStyle}
            hairColor={g.hairColor}
            highlightColor={g.hairHighlight}
            clipColor={g.clipColor}
          />
        ),
        faceFront: blush ? <BlushCheeks3D /> : boneProps?.faceFront,
      }}
    />
  );
};

/** Bone-Locked 3D Flower Bouquet (mounts directly into `boneProps.rightHand` — ZERO floating!) */
export const FlowerBouquetHeld3D: React.FC<{scale?: number}> = ({scale = 1}) => (
  <group scale={scale} position={[0, 0.18, 0]}>
    <mesh position={[0, 0.18, 0]} castShadow>
      <coneGeometry args={[0.3, 0.78, 10]} />
      <meshStandardMaterial color="#f472b6" roughness={0.52} />
    </mesh>
    {[
      [-0.16, 0.62, 0.1, '#ef4444'],
      [0.16, 0.62, 0.1, '#fde047'],
      [0, 0.72, -0.06, '#ec4899'],
      [-0.08, 0.56, -0.14, '#ffffff'],
      [0.12, 0.58, -0.12, '#f43f5e'],
    ].map(([fx, fy, fz, col], i) => (
      <mesh key={i} position={[fx as number, fy as number, fz as number]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshStandardMaterial color={col as string} emissive={col as string} emissiveIntensity={0.25} />
      </mesh>
    ))}
  </group>
);

/** Bone-Locked Crisp Golden Turkish Bread Loaf (`boneProps.rightHand`, `rightHandGrip="carryUnderArm"`) */
export const TurkishBreadLoaf3D: React.FC<{scale?: number}> = ({scale = 1}) => (
  <group scale={scale} position={[0, 0.05, 0.08]}>
    <mesh castShadow scale={[0.62, 1.35, 0.52]}>
      <sphereGeometry args={[0.42, 14, 12]} />
      <meshStandardMaterial color="#d97706" roughness={0.72} />
    </mesh>
    {/* Crisp golden baker's score marks */}
    {[-0.22, 0, 0.22].map((sy, i) => (
      <mesh key={i} position={[0, sy, 0.2]} rotation={[0, 0, 0.35]}>
        <boxGeometry args={[0.32, 0.06, 0.06]} />
        <meshStandardMaterial color="#fef08a" roughness={0.6} />
      </mesh>
    ))}
  </group>
);

/** Bone-Locked Sleek Goth Iced Coffee Cup with Lid & Straw (`boneProps.rightHand`, `rightHandGrip="uprightCup"`) */
export const IcedCoffeeHeld3D: React.FC<{scale?: number}> = ({scale = 1}) => (
  <group scale={scale} position={[0, 0.16, 0]}>
    {/* Dark Espresso Cup */}
    <mesh position={[0, 0.18, 0]} castShadow>
      <cylinderGeometry args={[0.18, 0.13, 0.44, 14]} />
      <meshStandardMaterial color="#18181b" roughness={0.25} metalness={0.2} />
    </mesh>
    {/* Purple Coffee Sleeve */}
    <mesh position={[0, 0.16, 0]}>
      <cylinderGeometry args={[0.172, 0.15, 0.18, 14]} />
      <meshStandardMaterial color="#7e22ce" roughness={0.5} />
    </mesh>
    {/* Dome Lid & Straw */}
    <mesh position={[0, 0.42, 0]}>
      <sphereGeometry args={[0.175, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#e2e8f0" transparent opacity={0.65} />
    </mesh>
    <mesh position={[0.02, 0.56, 0]} rotation={[0, 0, -0.1]}>
      <cylinderGeometry args={[0.022, 0.022, 0.36, 8]} />
      <meshStandardMaterial color="#a855f7" />
    </mesh>
  </group>
);

/** 3D Wrapped Gift Box */
export const GiftBox3D: React.FC<{position: [number, number, number]; color?: string}> = ({
  position,
  color = '#ec4899',
}) => (
  <group position={position}>
    <mesh position={[0, 0.35, 0]} castShadow>
      <boxGeometry args={[0.7, 0.7, 0.7]} />
      <meshStandardMaterial color={color} roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.35, 0]}>
      <boxGeometry args={[0.74, 0.14, 0.74]} />
      <meshStandardMaterial color="#fde047" />
    </mesh>
    <mesh position={[0, 0.35, 0]}>
      <boxGeometry args={[0.14, 0.74, 0.74]} />
      <meshStandardMaterial color="#fde047" />
    </mesh>
  </group>
);

/** Floating Rising 3D Heart & Love Emotes (💜 / 😍 / ❤️) */
export const FloatingHearts3D: React.FC<{
  frame: number;
  origin: [number, number, number];
  emoji?: string;
  count?: number;
}> = ({frame, origin, emoji = '💜', count = 8}) => {
  const heartTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 128, 128);
    ctx.font = '88px "Segoe UI Emoji", "Arial", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, 64, 68);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [emoji]);

  return (
    <group position={origin}>
      {Array.from({length: count}).map((_, i) => {
        const y = ((frame * 0.085 + i * 0.58) % 3.1) + 0.35;
        const x = Math.sin(i * 1.9 + frame * 0.08) * 1.15;
        const z = Math.cos(i * 1.4) * 0.55;
        return (
          <mesh key={i} position={[x, y, z]}>
            <planeGeometry args={[0.62, 0.62]} />
            <meshBasicMaterial map={heartTex} transparent depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
};
