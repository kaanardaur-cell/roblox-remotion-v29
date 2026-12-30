import React, {useLayoutEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {useRobloxPBRSurface} from '../materials/PBRSurfacePack';
import {SwayingTree} from './LivingWorldProps';

export type SuburbanMood = 'day' | 'sunset' | 'night';

export interface ModernSuburbanTownProps {
  mood?: SuburbanMood;
  /** Toggle real directional shadow casting (default true) */
  enableRealShadows?: boolean;
}

function hash01(seed: number): number {
  const n = Math.sin(seed * 12.9898 + 78.233) * 43758.5453123;
  return n - Math.floor(n);
}

const SuburbanHouse: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  wallColor: string;
  roofColor: string;
  isNight: boolean;
  showSilhouettes?: boolean;
}> = ({
  position,
  rotationY = 0,
  wallColor,
  roofColor,
  isNight,
  showSilhouettes = true,
}) => {
  const winColor = isNight ? '#fef3c7' : '#bae6fd';
  const winEmissive = isNight ? '#fde68a' : '#000000';
  const winEmissiveIntensity = isNight ? 1.85 : 0;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main 2-story house body */}
      <mesh position={[0, 3.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.4, 7.2, 6.2]} />
        <meshStandardMaterial color={wallColor} roughness={0.78} />
      </mesh>
      {/* Pitched gabled roof */}
      <mesh position={[0, 8.65, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[5.8, 3.1, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.72} />
      </mesh>
      {/* Brick chimney */}
      <mesh position={[2.2, 8.8, -1.2]} castShadow>
        <boxGeometry args={[0.9, 2.2, 0.9]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.85} />
      </mesh>
      {/* Cozy Front Porch + Door */}
      <mesh position={[0, 0.2, 3.6]} receiveShadow>
        <boxGeometry args={[3.2, 0.4, 1.4]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.7, 3.14]}>
        <boxGeometry args={[1.35, 2.8, 0.14]} />
        <meshStandardMaterial color="#a16207" roughness={0.65} />
      </mesh>
      {/* Porch awning */}
      <mesh position={[0, 3.25, 3.65]}>
        <boxGeometry args={[3.4, 0.22, 1.5]} />
        <meshStandardMaterial color={roofColor} roughness={0.72} />
      </mesh>

      {/* Upstairs & Downstairs Windows with Shutters + Cute Night Silhouettes */}
      {[
        [-2.1, 5.1],
        [0, 5.1],
        [2.1, 5.1],
        [-2.2, 2.0],
        [2.2, 2.0],
      ].map(([wx, wy], idx) => (
        <group key={idx} position={[wx, wy, 3.14]}>
          <mesh>
            <boxGeometry args={[1.25, 1.45, 0.08]} />
            <meshStandardMaterial
              color={winColor}
              emissive={winEmissive}
              emissiveIntensity={winEmissiveIntensity}
              roughness={0.25}
            />
          </mesh>
          {/* Dark shutters flanking window */}
          <mesh position={[-0.78, 0, 0.02]}>
            <boxGeometry args={[0.24, 1.48, 0.08]} />
            <meshStandardMaterial color="#1e293b" roughness={0.75} />
          </mesh>
          <mesh position={[0.78, 0, 0.02]}>
            <boxGeometry args={[0.24, 1.48, 0.08]} />
            <meshStandardMaterial color="#1e293b" roughness={0.75} />
          </mesh>
          {/* Cute blocky person silhouette inside lit night window! */}
          {isNight && showSilhouettes && idx < 4 && (
            <group position={[0, -0.25, 0.06]}>
              <mesh position={[0, 0.34, 0]}>
                <sphereGeometry args={[0.14, 8, 8]} />
                <meshBasicMaterial color="#0f172a" />
              </mesh>
              <mesh position={[0, 0.0, 0]}>
                <boxGeometry args={[0.32, 0.48, 0.04]} />
                <meshBasicMaterial color="#0f172a" />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  );
};

/**
 * Engine V10 Cozy Stylized Suburban Roblox Neighborhood (`@larpniverse` aesthetic).
 * Rolling green hills, wooden backyard fences, 2-story houses with glowing night silhouettes,
 * streetlamps, hydrants, parked car, and real soft projected character shadows!
 */
export const ModernSuburbanTown: React.FC<ModernSuburbanTownProps> = ({
  mood = 'day',
  enableRealShadows = true,
}) => {
  const {scene, gl} = useThree();
  const isNight = mood === 'night';
  const isSunset = mood === 'sunset';

  const woodFencePBR = useRobloxPBRSurface('woodPlanks', '#8b5e3c', 4, 1);

  const skyColor = isNight ? '#111833' : isSunset ? '#f59e6c' : '#8ecae6';
  const fogColor = isNight ? '#162044' : isSunset ? '#fbbf8c' : '#cde8f6';

  useLayoutEffect(() => {
    const prevBg = scene.background;
    const prevFog = scene.fog;
    const prevTM = gl.toneMapping;
    const prevExp = gl.toneMappingExposure;

    scene.background = new THREE.Color(skyColor);
    scene.fog = new THREE.Fog(fogColor, 34, 140);
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = isNight ? 1.08 : 1.06;

    return () => {
      scene.background = prevBg;
      scene.fog = prevFog;
      gl.toneMapping = prevTM;
      gl.toneMappingExposure = prevExp;
    };
  }, [scene, gl, skyColor, fogColor, isNight]);

  const stars = useMemo(
    () =>
      Array.from({length: 55}, (_, i) => ({
        x: (hash01(i * 13 + 1) - 0.5) * 62,
        y: 12 + hash01(i * 13 + 2) * 26,
        z: -24 - hash01(i * 13 + 3) * 26,
        r: 0.06 + hash01(i * 13 + 4) * 0.07,
      })),
    [],
  );

  return (
    <group>
      {/* Real Soft Projected Sunlight / Moonlight Shadows */}
      <ambientLight
        color={isNight ? '#4f62a6' : '#f1f5f9'}
        intensity={isNight ? 0.42 : 0.55}
      />
      <hemisphereLight
        args={[
          isNight ? '#28366e' : isSunset ? '#ffad66' : '#bde0fe',
          isNight ? '#111827' : '#4d7c4f',
          isNight ? 0.5 : 0.65,
        ]}
      />
      <directionalLight
        position={isNight ? [-12, 22, 14] : [14, 24, 16]}
        color={isNight ? '#93c5fd' : isSunset ? '#ffb36b' : '#fff7e0'}
        intensity={isNight ? 1.15 : 2.15}
        castShadow={enableRealShadows}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={75}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0005}
      />
      {isNight && (
        <pointLight
          position={[0, 7.2, 6.5]}
          color="#ffedd5"
          intensity={18}
          distance={28}
          decay={1.4}
        />
      )}

      {/* Lush Grass Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -8]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color={isNight ? '#1f3a29' : '#528c47'} roughness={0.92} />
      </mesh>

      {/* Clean Suburban Asphalt Street + Yellow Center Dashes */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[10.8, 70]} />
        <meshStandardMaterial color={isNight ? '#222733' : '#3a414f'} roughness={0.86} />
      </mesh>
      {[-22, -16, -10, -4, 2, 8, 14].map((z, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, z]} receiveShadow>
          <planeGeometry args={[0.26, 2.4]} />
          <meshStandardMaterial color="#eab308" roughness={0.6} />
        </mesh>
      ))}

      {/* Raised Concrete Sidewalks */}
      {[-6.8, 6.8].map((sx, idx) => (
        <mesh key={idx} position={[sx, 0.12, 0]} receiveShadow>
          <boxGeometry args={[2.8, 0.24, 70]} />
          <meshStandardMaterial color={isNight ? '#64748b' : '#cbd5e1'} roughness={0.82} />
        </mesh>
      ))}

      {/* Warm Wooden Backyard Plank Fence spanning behind hero street */}
      <group position={[0, 0, -11.2]}>
        <mesh position={[0, 1.85, 0]} receiveShadow castShadow>
          <boxGeometry args={[46, 3.7, 0.28]} />
          <meshStandardMaterial {...woodFencePBR} />
        </mesh>
        {[-18, -12, -6, 0, 6, 12, 18].map((fx, i) => (
          <mesh key={i} position={[fx, 1.95, 0.14]} castShadow>
            <boxGeometry args={[0.32, 3.9, 0.34]} />
            <meshStandardMaterial color="#6b4428" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Cozy 2-Story Suburban Houses */}
      <SuburbanHouse
        position={[0, 0, -17.5]}
        wallColor="#2563eb"
        roofColor="#1e293b"
        isNight={isNight}
      />
      <SuburbanHouse
        position={[-12.2, 0, -16.8]}
        rotationY={0.14}
        wallColor="#c28e5c"
        roofColor="#7f1d1d"
        isNight={isNight}
      />
      <SuburbanHouse
        position={[12.2, 0, -17.0]}
        rotationY={-0.14}
        wallColor="#9a4a3a"
        roofColor="#334155"
        isNight={isNight}
      />

      {/* Rolling Green Hills Along Horizon */}
      {[
        [-22, -2.2, -38, 19],
        [0, -1.8, -42, 22],
        [24, -2.5, -39, 20],
      ].map(([hx, hy, hz, hr], idx) => (
        <mesh key={idx} position={[hx, hy, hz]} scale={[1.6, 0.65, 1.0]}>
          <sphereGeometry args={[hr, 22, 14]} />
          <meshStandardMaterial color={isNight ? '#1a3225' : '#4a853f'} roughness={0.95} />
        </mesh>
      ))}

      {/* Cozy Street Details: Curved Streetlamps, Red Hydrant, Stylized Parked Car, Trees */}
      {[
        [-5.7, -5.5, 0],
        [5.7, -9.5, Math.PI],
      ].map(([lx, lz, rotY], idx) => (
        <group key={idx} position={[lx, 0.24, lz]} rotation={[0, rotY, 0]}>
          <mesh position={[0, 3.1, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.14, 6.2, 8]} />
            <meshStandardMaterial color="#334155" roughness={0.55} />
          </mesh>
          <mesh position={[0.75, 6.1, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.07, 0.08, 1.5, 8]} />
            <meshStandardMaterial color="#334155" roughness={0.55} />
          </mesh>
          <mesh position={[1.38, 5.98, 0]}>
            <boxGeometry args={[0.48, 0.16, 0.34]} />
            <meshStandardMaterial
              color={isNight ? '#fef08a' : '#e2e8f0'}
              emissive={isNight ? '#fde047' : '#000000'}
              emissiveIntensity={isNight ? 2.4 : 0}
            />
          </mesh>
          {isNight && (
            <pointLight position={[1.38, 5.4, 0]} color="#fef08a" intensity={5.2} distance={16} decay={2} />
          )}
        </group>
      ))}

      {/* Cute Red Fire Hydrant on Left Curb */}
      <group position={[-5.6, 0.24, -1.5]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.28, 1.1, 10]} />
          <meshStandardMaterial color="#dc2626" roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.12, 0]}>
          <sphereGeometry args={[0.25, 10, 8]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.4} />
        </mesh>
      </group>

      {/* Stylized Blocky Green Parked Car on Left Curb */}
      <group position={[-4.2, 0, -8.5]} rotation={[0, 0.04, 0]}>
        <mesh position={[0, 0.72, 0]} castShadow>
          <boxGeometry args={[2.1, 0.85, 4.2]} />
          <meshStandardMaterial color="#16a34a" roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.42, -0.25]} castShadow>
          <boxGeometry args={[1.82, 0.72, 2.0]} />
          <meshStandardMaterial color="#15803d" roughness={0.45} />
        </mesh>
        {[
          [-1.08, 0.42, 1.3],
          [1.08, 0.42, 1.3],
          [-1.08, 0.42, -1.3],
          [1.08, 0.42, -1.3],
        ].map(([wx, wy, wz], i) => (
          <mesh key={i} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.42, 0.42, 0.3, 12]} />
            <meshStandardMaterial color="#111827" roughness={0.85} />
          </mesh>
        ))}
      </group>

      <SwayingTree position={[-8.8, 0, -9.2]} />
      <SwayingTree position={[8.8, 0, -9.8]} />

      {/* Crisp Night Starfield & Moon */}
      {isNight && (
        <group>
          <mesh position={[9.5, 17.5, -34]}>
            <sphereGeometry args={[2.1, 20, 16]} />
            <meshBasicMaterial color="#fef9c3" />
          </mesh>
          {stars.map((s, idx) => (
            <mesh key={idx} position={[s.x, s.y, s.z]}>
              <octahedronGeometry args={[s.r, 0]} />
              <meshBasicMaterial color="#e2e8f0" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
