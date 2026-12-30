import React from 'react';
import {useCurrentFrame} from 'remotion';

export type CinemaLightingPreset =
  | 'sunnyCartoon'
  | 'neonArena'
  | 'dramaticNoir'
  | 'heavenlyGodRay'
  | 'redAlertSiren';

export interface CinemaLightingProps {
  preset: CinemaLightingPreset;
  godRayPosition?: [number, number, number];
}

/**
 * Cohesive 3-point cinema lighting presets (Key, Fill, Rim) + optional volumetric god-ray or siren strobe.
 */
export const CinemaLighting: React.FC<CinemaLightingProps> = ({
  preset,
  godRayPosition = [0, 18, 0],
}) => {
  const frame = useCurrentFrame();

  switch (preset) {
    case 'neonArena': {
      const pulse = 0.85 + Math.sin(frame * 0.25) * 0.2;
      return (
        <>
          <ambientLight intensity={0.45} color="#c7d2fe" />
          <hemisphereLight args={['#818cf8', '#0f172a', 0.5]} />
          <directionalLight position={[22, 40, 26]} intensity={1.25} color="#fff7ed" castShadow />
          <pointLight position={[-12, 10, 8]} color="#38bdf8" intensity={38 * pulse} distance={36} />
          <pointLight position={[12, 10, -8]} color="#ec4899" intensity={38 * pulse} distance={36} />
        </>
      );
    }
    case 'dramaticNoir':
      return (
        <>
          <ambientLight intensity={0.22} color="#94a3b8" />
          <directionalLight position={[18, 35, 14]} intensity={1.65} color="#f8fafc" castShadow />
          <pointLight position={[-10, 8, -10]} color="#60a5fa" intensity={24} distance={28} />
        </>
      );
    case 'heavenlyGodRay':
      return (
        <>
          <ambientLight intensity={0.65} color="#fef9c3" />
          <hemisphereLight args={['#fde047', '#1e293b', 0.55]} />
          <directionalLight position={[12, 50, 18]} intensity={1.55} color="#fef08a" castShadow />
          <mesh position={godRayPosition}>
            <cylinderGeometry args={[4.2, 7.0, 36, 24, 1, true]} />
            <meshBasicMaterial color="#fde047" transparent opacity={0.18} side={2} depthWrite={false} />
          </mesh>
        </>
      );
    case 'redAlertSiren': {
      const flash = Math.floor(frame / 6) % 2 === 0;
      return (
        <>
          <ambientLight intensity={0.4} color={flash ? '#fecaca' : '#cbd5e1'} />
          <directionalLight position={[20, 36, 20]} intensity={1.15} color="#f8fafc" castShadow />
          <pointLight position={[-8, 12, 8]} color="#ef4444" intensity={flash ? 60 : 12} distance={40} />
          <pointLight position={[8, 12, 8]} color="#3b82f6" intensity={!flash ? 60 : 12} distance={40} />
        </>
      );
    }
    case 'sunnyCartoon':
    default:
      return (
        <>
          <ambientLight intensity={0.82} color="#fff7ed" />
          <hemisphereLight args={['#bae6fd', '#334155', 0.55]} />
          <directionalLight position={[28, 56, 36]} intensity={1.38} color="#fffbeb" castShadow />
          <directionalLight position={[-20, 18, -16]} intensity={0.45} color="#93c5fd" />
        </>
      );
  }
};
