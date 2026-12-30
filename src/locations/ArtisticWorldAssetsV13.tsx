import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {
  getArtisticPlasterTexture,
  getArtisticWindowTexture,
  getWoodPlankTexture,
} from '../lighting/ProceduralArtMaterialsV13';

/**
 * Engine V13 Organic Multi-Cluster Stylized Tree (replaces flat single-sphere sticks!)
 * Features a tapered warm bark trunk, 5 layered sunlit/shaded foliage puffs, and feathered shadow.
 */
export const ArtisticTree3D: React.FC<{
  position: [number, number, number];
  scale?: number;
  foliageTop?: string;
  foliageMid?: string;
  foliageDeep?: string;
}> = ({
  position,
  scale = 1,
  foliageTop = '#4ade80',
  foliageMid = '#22c55e',
  foliageDeep = '#15803d',
}) => (
  <group position={position} scale={scale}>
    <GroundedShadow position={[0, 0, 0]} radius={2.1} opacity={0.34} />
    {/* Tapered warm trunk with subtle root flare */}
    <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.22, 0.42, 3.0, 12]} />
      <meshStandardMaterial color="#7c4a2d" roughness={0.9} />
    </mesh>
    {/* Subtle secondary branch */}
    <mesh position={[0.45, 2.35, 0.1]} rotation={[0, 0, -0.55]} castShadow>
      <cylinderGeometry args={[0.1, 0.16, 1.2, 8]} />
      <meshStandardMaterial color="#7c4a2d" roughness={0.9} />
    </mesh>
    {/* 5-Cluster Organic Layered Foliage Crown */}
    <mesh position={[0, 4.45, 0]} castShadow>
      <sphereGeometry args={[1.45, 18, 16]} />
      <meshStandardMaterial color={foliageTop} roughness={0.78} />
    </mesh>
    <mesh position={[-1.05, 3.55, 0.45]} castShadow>
      <sphereGeometry args={[1.15, 16, 14]} />
      <meshStandardMaterial color={foliageMid} roughness={0.82} />
    </mesh>
    <mesh position={[1.1, 3.65, 0.3]} castShadow>
      <sphereGeometry args={[1.2, 16, 14]} />
      <meshStandardMaterial color={foliageMid} roughness={0.82} />
    </mesh>
    <mesh position={[0.1, 3.45, -0.95]} castShadow>
      <sphereGeometry args={[1.18, 16, 14]} />
      <meshStandardMaterial color={foliageDeep} roughness={0.85} />
    </mesh>
    <mesh position={[-0.35, 3.2, 0.95]} castShadow>
      <sphereGeometry args={[0.98, 14, 12]} />
      <meshStandardMaterial color={foliageDeep} roughness={0.85} />
    </mesh>
  </group>
);

/**
 * Engine V13 Handcrafted Artistic Building:
 * Painterly textured stucco plaster, recessed framed gradient windows, striped café awning,
 * wrought-iron balconies with colorful flower boxes, warm doorway lantern & cornice roof trim!
 */
export const ArtisticBuilding3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  depth?: number;
  wallColor?: string;
  trimColor?: string;
  awningColor?: string;
  isNight?: boolean;
}> = ({
  position,
  rotation = [0, 0, 0],
  width = 8.5,
  height = 14,
  depth = 8.0,
  wallColor = '#fde6c8',
  trimColor = '#c2410c',
  awningColor = '#e11d48',
  isNight = false,
}) => {
  const plasterTex = useMemo(() => getArtisticPlasterTexture(wallColor, 2, 3), [wallColor]);
  const winTex = useMemo(() => getArtisticWindowTexture(isNight), [isNight]);
  const floors = Math.max(2, Math.min(4, Math.floor((height - 3.6) / 3.4)));
  const cols = width >= 9 ? 3 : 2;

  return (
    <group position={position} rotation={rotation}>
      {/* Stone Plinth Base */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.28, 1.1, depth + 0.28]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
      </mesh>
      {/* Textured Painterly Plaster Body */}
      <mesh position={[0, height / 2 + 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height - 0.8, depth]} />
        <meshStandardMaterial map={plasterTex} roughness={0.82} />
      </mesh>
      {/* Sculpted Roof Cornice & Warm Pitched Cap */}
      <mesh position={[0, height + 0.35, 0]} castShadow>
        <boxGeometry args={[width + 0.65, 0.65, depth + 0.65]} />
        <meshStandardMaterial color={trimColor} roughness={0.62} />
      </mesh>
      <mesh position={[0, height + 1.05, 0]} castShadow>
        <boxGeometry args={[width - 0.6, 0.85, depth - 0.6]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.75} />
      </mesh>

      {/* Storefront Wooden Doorway + Warm Glowing Lantern */}
      <mesh position={[0, 1.85, depth / 2 + 0.08]}>
        <boxGeometry args={[2.1, 3.0, 0.14]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>
      <mesh position={[0, 2.25, depth / 2 + 0.17]}>
        <planeGeometry args={[1.4, 1.55]} />
        <meshBasicMaterial map={winTex} />
      </mesh>
      {/* Striped Boutique Awning */}
      <group position={[0, 3.65, depth / 2 + 0.72]} rotation={[0.28, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[width * 0.86, 0.18, 1.5]} />
          <meshStandardMaterial color={awningColor} roughness={0.65} />
        </mesh>
        {[-2.2, 0, 2.2].map((sx, i) => (
          <mesh key={i} position={[sx, 0.02, 0]}>
            <boxGeometry args={[0.72, 0.19, 1.52]} />
            <meshStandardMaterial color="#ffffff" roughness={0.65} />
          </mesh>
        ))}
      </group>
      {/* Warm Entry Wall Lantern */}
      <mesh position={[1.55, 2.9, depth / 2 + 0.25]}>
        <sphereGeometry args={[0.18, 12, 10]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#fbbf24"
          emissiveIntensity={isNight ? 3.2 : 1.0}
        />
      </mesh>

      {/* Upper Floor Recessed Framed Windows + Flower-Box Balconies! */}
      {Array.from({length: floors}, (_, r) => {
        const wy = 5.6 + r * 3.35;
        return Array.from({length: cols}, (_, c) => {
          const wx = ((c + 0.5) / cols - 0.5) * (width * 0.72);
          return (
            <group key={`${r}_${c}`} position={[wx, wy, depth / 2 + 0.06]}>
              {/* White Window Frame */}
              <mesh>
                <boxGeometry args={[1.85, 2.15, 0.14]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.55} />
              </mesh>
              {/* Artistic Gradient Glass Pane */}
              <mesh position={[0, 0, 0.09]}>
                <planeGeometry args={[1.55, 1.85]} />
                <meshStandardMaterial
                  map={winTex}
                  emissive={isNight ? '#fbbf24' : '#000000'}
                  emissiveIntensity={isNight ? 0.85 : 0}
                  roughness={0.2}
                />
              </mesh>
              {/* Charming Flower Box on Lowest Upper Floor */}
              {r === 0 && (
                <group position={[0, -1.16, 0.24]}>
                  <mesh castShadow>
                    <boxGeometry args={[1.75, 0.34, 0.42]} />
                    <meshStandardMaterial color="#92400e" roughness={0.8} />
                  </mesh>
                  {[-0.52, 0, 0.52].map((fx, fi) => (
                    <mesh key={fi} position={[fx, 0.24, 0]}>
                      <sphereGeometry args={[0.2, 10, 8]} />
                      <meshStandardMaterial
                        color={fi === 1 ? '#facc15' : '#f43f5e'}
                        roughness={0.7}
                      />
                    </mesh>
                  ))}
                </group>
              )}
            </group>
          );
        });
      })}
    </group>
  );
};

/**
 * Engine V13 Elegant Curved Streetlamp with Emissive Globe & Warm Volumetric Glow Pool
 */
export const ArtisticStreetLamp3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  isNight?: boolean;
  glowColor?: string;
}> = ({position, rotation = [0, 0, 0], isNight = false, glowColor = '#fde68a'}) => (
  <group position={position} rotation={rotation}>
    <GroundedShadow position={[0, 0, 0]} radius={0.75} opacity={0.32} />
    {/* Fluted Base + Matte Iron Post */}
    <mesh position={[0, 0.45, 0]} castShadow>
      <cylinderGeometry args={[0.18, 0.28, 0.9, 12]} />
      <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.45} />
    </mesh>
    <mesh position={[0, 3.1, 0]} castShadow>
      <cylinderGeometry args={[0.09, 0.13, 4.6, 10]} />
      <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.45} />
    </mesh>
    {/* Overhanging Arm + Warm Lantern Globe */}
    <mesh position={[0.45, 5.35, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.06, 0.08, 1.0, 8]} />
      <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.45} />
    </mesh>
    <mesh position={[0.92, 5.1, 0]}>
      <sphereGeometry args={[0.3, 16, 14]} />
      <meshStandardMaterial
        color={glowColor}
        emissive={glowColor}
        emissiveIntensity={isNight ? 3.5 : 1.1}
        roughness={0.15}
      />
    </mesh>
    {/* Soft Volumetric Glow Halo */}
    {isNight && (
      <>
        <mesh position={[0.92, 5.1, 0]}>
          <sphereGeometry args={[0.82, 14, 12]} />
          <meshBasicMaterial color={glowColor} transparent opacity={0.18} depthWrite={false} />
        </mesh>
        <pointLight position={[0.92, 4.7, 0]} intensity={5.5} distance={14} color={glowColor} />
      </>
    )}
  </group>
);

/** Engine V13 Rounded Wood & Iron Plaza Bench */
export const ArtisticPlazaBench3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
}> = ({position, rotation = [0, 0, 0]}) => {
  const woodTex = useMemo(() => getWoodPlankTexture('#b46b3b', 2, 1), []);
  return (
    <group position={position} rotation={rotation}>
      <GroundedShadow position={[0, 0, 0]} radius={2.1} opacity={0.28} />
      <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 0.2, 1.1]} />
        <meshStandardMaterial map={woodTex} roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.68, -0.48]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[3.6, 0.85, 0.16]} />
        <meshStandardMaterial map={woodTex} roughness={0.75} />
      </mesh>
      {[-1.55, 1.55].map((lx, i) => (
        <mesh key={i} position={[lx, 0.46, 0]} castShadow>
          <boxGeometry args={[0.18, 0.92, 1.05]} />
          <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Engine V13 Lightweight 2D Cinema Look-Dev Polish Overlay:
 * Adds gentle sunlit atmospheric bloom haze or neon-noir glow + soft cinema edge vignette.
 */
export const CinemaLookOverlayV13: React.FC<{
  mood?: 'goldenDay' | 'dreamySunset' | 'neonPhonkNight';
}> = ({mood = 'goldenDay'}) => {
  const topGlow =
    mood === 'neonPhonkNight'
      ? 'radial-gradient(circle at 50% 18%, rgba(192, 38, 211, 0.14) 0%, rgba(56, 189, 248, 0.06) 40%, rgba(0,0,0,0) 72%)'
      : mood === 'dreamySunset'
        ? 'radial-gradient(circle at 75% 14%, rgba(251, 146, 60, 0.22) 0%, rgba(254, 215, 170, 0.08) 45%, rgba(0,0,0,0) 75%)'
        : 'radial-gradient(circle at 78% 12%, rgba(254, 240, 138, 0.2) 0%, rgba(255, 255, 255, 0.05) 45%, rgba(0,0,0,0) 75%)';

  return (
    <>
      <AbsoluteFill style={{background: topGlow, mixBlendMode: 'screen', pointerEvents: 'none', zIndex: 30}} />
      <AbsoluteFill
        style={{
          background:
            mood === 'neonPhonkNight'
              ? 'radial-gradient(circle, rgba(0,0,0,0) 54%, rgba(9,6,26,0.45) 100%)'
              : 'radial-gradient(circle, rgba(0,0,0,0) 62%, rgba(15,23,42,0.22) 100%)',
          pointerEvents: 'none',
          zIndex: 31,
        }}
      />
    </>
  );
};
