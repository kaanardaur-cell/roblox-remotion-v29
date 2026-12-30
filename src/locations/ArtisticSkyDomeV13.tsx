import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';

export type ArtisticSkyMoodV13 = 'goldenDay' | 'dreamySunset' | 'neonPhonkNight' | 'pastelMorning';

export interface ArtisticSkyDomeV13Props {
  mood?: ArtisticSkyMoodV13;
  showClouds?: boolean;
  showSunOrMoon?: boolean;
}

const SKY_PALETTES: Record<
  ArtisticSkyMoodV13,
  {top: string; mid: string; horizon: string; orbColor: string; orbHalo: string; cloudColor: string}
> = {
  goldenDay: {
    top: '#2563eb',
    mid: '#7dd3fc',
    horizon: '#fef3c7',
    orbColor: '#fffbeb',
    orbHalo: '#fde68a',
    cloudColor: '#ffffff',
  },
  pastelMorning: {
    top: '#38bdf8',
    mid: '#bae6fd',
    horizon: '#fce7f3',
    orbColor: '#fffbeb',
    orbHalo: '#fbcfe8',
    cloudColor: '#fff7ed',
  },
  dreamySunset: {
    top: '#312e81',
    mid: '#ec4899',
    horizon: '#fdba74',
    orbColor: '#fef08a',
    orbHalo: '#fb923c',
    cloudColor: '#fed7aa',
  },
  neonPhonkNight: {
    top: '#09061a',
    mid: '#1e1042',
    horizon: '#581c87',
    orbColor: '#f5d0fe',
    orbHalo: '#c026d3',
    cloudColor: '#3b0764',
  },
};

const CLOUD_CLUSTERS = [
  {x: -28, y: 26, z: -64, s: 2.2, speed: 0.02},
  {x: 6, y: 31, z: -72, s: 2.6, speed: 0.015},
  {x: 34, y: 24, z: -60, s: 2.0, speed: 0.022},
  {x: -44, y: 22, z: -48, s: 1.8, speed: 0.018},
  {x: 46, y: 29, z: -52, s: 2.1, speed: 0.016},
  {x: -10, y: 36, z: -80, s: 2.8, speed: 0.012},
];

/**
 * Engine V13 Artistic Gradient Shader Sky Dome + Glowing Sun/Moon Halo + Stylized Puffy 3D Clouds.
 * Replaces flat solid background colors with lush Pixar-inspired atmospheric depth!
 */
export const ArtisticSkyDomeV13: React.FC<ArtisticSkyDomeV13Props> = ({
  mood = 'goldenDay',
  showClouds = true,
  showSunOrMoon = true,
}) => {
  const frame = useCurrentFrame();
  const pal = SKY_PALETTES[mood];

  const shaderMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: {value: new THREE.Color(pal.top)},
        uMid: {value: new THREE.Color(pal.mid)},
        uHorizon: {value: new THREE.Color(pal.horizon)},
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.34, h));
          col = mix(col, uTop, smoothstep(0.32, 0.88, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, [pal.top, pal.mid, pal.horizon]);

  return (
    <group>
      {/* Atmospheric Multi-Stop Gradient Sky Sphere */}
      <mesh material={shaderMat}>
        <sphereGeometry args={[145, 32, 24]} />
      </mesh>

      {/* Glowing Volumetric Sun or Moon Halo */}
      {showSunOrMoon && (
        <group position={[18, mood === 'dreamySunset' ? 18 : 34, -95]}>
          <mesh>
            <sphereGeometry args={[7.5, 24, 24]} />
            <meshBasicMaterial color={pal.orbColor} toneMapped={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[12.5, 24, 24]} />
            <meshBasicMaterial color={pal.orbHalo} transparent opacity={0.24} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* Drifting Stylized Puffy 3D Cloud Clusters */}
      {showClouds &&
        CLOUD_CLUSTERS.map((c, idx) => {
          const driftX = ((c.x + frame * c.speed + 65) % 130) - 65;
          return (
            <group key={idx} position={[driftX, c.y, c.z]} scale={c.s}>
              <mesh position={[0, 0, 0]}>
                <sphereGeometry args={[2.1, 14, 12]} />
                <meshStandardMaterial color={pal.cloudColor} roughness={0.95} />
              </mesh>
              <mesh position={[-1.9, -0.35, 0.2]}>
                <sphereGeometry args={[1.55, 14, 12]} />
                <meshStandardMaterial color={pal.cloudColor} roughness={0.95} />
              </mesh>
              <mesh position={[1.95, -0.3, -0.1]}>
                <sphereGeometry args={[1.6, 14, 12]} />
                <meshStandardMaterial color={pal.cloudColor} roughness={0.95} />
              </mesh>
              <mesh position={[0.5, 0.75, -0.3]}>
                <sphereGeometry args={[1.45, 14, 12]} />
                <meshStandardMaterial color={pal.cloudColor} roughness={0.95} />
              </mesh>
            </group>
          );
        })}
    </group>
  );
};
