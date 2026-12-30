import React, {useMemo} from 'react';
import * as THREE from 'three';
import {GroundedShadow, StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';

export interface MinimalStudioStage3DProps {
  /** 0..1 tension ramp right before the beat drop (darkens studio slightly + adds golden hero rim light) */
  dropTension?: number;
  /** Radius of grounded contact shadow under the Mascot */
  shadowRadius?: number;
  /** Optional Z shift for shadow when sitting back */
  shadowZ?: number;
}

/**
 * Clean minimal 3D studio cyclorama stage tailored for the viral "Watch in this town" intro.
 * Features a seamless curved gray cyclorama backdrop, soft key/rim studio lighting, and
 * grounded contact shadow with zero floor Z-fighting.
 */
export const MinimalStudioStage3D: React.FC<MinimalStudioStage3DProps> = ({
  dropTension = 0,
  shadowRadius = 1.25,
  shadowZ = 0,
}) => {
  const t = Math.max(0, Math.min(1, dropTension));

  // Smoothly shift studio backdrop from crisp cool-gray into high-contrast slate on stand-up drop!
  const bgColor = useMemo(() => {
    const base = new THREE.Color('#c5cedb');
    const tense = new THREE.Color('#64748b');
    return '#' + base.lerp(tense, t).getHexString();
  }, [t]);

  const floorColor = useMemo(() => {
    const base = new THREE.Color('#b6c0cf');
    const tense = new THREE.Color('#475569');
    return '#' + base.lerp(tense, t).getHexString();
  }, [t]);

  const cycloramaColor = useMemo(() => {
    const base = new THREE.Color('#cfd7e3');
    const tense = new THREE.Color('#55657c');
    return '#' + base.lerp(tense, t).getHexString();
  }, [t]);

  return (
    <>
      <color attach="background" args={[bgColor]} />
      <fog attach="fog" args={[bgColor, 18, 48]} />
      <StudioEnvironmentIBL preset={t > 0.55 ? 'sunsetWarm' : 'dayStudio'} />

      {/* Balanced Softbox Studio Lighting */}
      <ambientLight intensity={0.85 - t * 0.18} color="#f8fafc" />
      <hemisphereLight args={['#ffffff', '#94a3b8', 0.65 - t * 0.15]} />
      <directionalLight
        position={[4.5, 11, 7.5]}
        intensity={1.35 + t * 0.35}
        color={t > 0.4 ? '#fff7ed' : '#ffffff'}
        castShadow
      />
      {/* Cool Studio Rim Light carving camel coat & dark hair */}
      <directionalLight
        position={[-5.5, 6.5, -5.5]}
        intensity={0.95 + t * 1.15}
        color={t > 0.3 ? '#facc15' : '#e0f2fe'}
      />
      {/* Subtle Golden Hero Back-Rim Glow during pre-drop stand-up */}
      {t > 0.05 && (
        <pointLight
          position={[0, 3.2, -3.2]}
          intensity={t * 6.5}
          distance={14}
          color="#fbbf24"
        />
      )}

      {/* Matte Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color={floorColor} roughness={0.88} metalness={0.04} />
      </mesh>

      {/* Seamless Curved Cyclorama Sweep Wall */}
      <mesh position={[0, 7.5, -11]} receiveShadow>
        <cylinderGeometry args={[18, 18, 18, 36, 1, true, Math.PI * 0.65, Math.PI * 0.7]} />
        <meshStandardMaterial
          color={cycloramaColor}
          roughness={0.94}
          metalness={0.02}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Subtle Soft Studio Floor Spotlight Pool */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <circleGeometry args={[4.4, 36]} />
        <meshBasicMaterial
          color={t > 0.35 ? '#fef08a' : '#f1f5f9'}
          transparent
          opacity={0.14 + t * 0.16}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      {/* Grounded Contact Shadow directly beneath Mascot */}
      <GroundedShadow
        position={[0, 0, shadowZ]}
        radius={shadowRadius}
        heightAboveFloor={0}
        opacity={0.34}
      />
    </>
  );
};
