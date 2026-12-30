import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {ArtisticCinemaLightingV13} from '../lighting/ArtisticCinemaLightingV13';
import {
  getArtisticWindowTexture,
  getAsphaltRoadTexture,
  getCobblestoneTexture,
  getWoodPlankTexture,
} from '../lighting/ProceduralArtMaterialsV13';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {ArtisticSkyDomeV13} from './ArtisticSkyDomeV13';
import {
  ArtisticBuilding3D,
  ArtisticStreetLamp3D,
  ArtisticTree3D,
} from './ArtisticWorldAssetsV13';

/** Audio-Reactive 3D Subwoofer Speaker Tower (cones physically pump with beatRms!) */
export const PhonkSpeakerTower3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  beatRms?: number;
  accentColor?: string;
}> = ({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  beatRms = 0,
  accentColor = '#e879f9',
}) => {
  const conePulse = 1 + beatRms * 0.24;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <GroundedShadow position={[0, 0, 0]} radius={2.2} opacity={0.48} />
      {/* Matte Obsidian Speaker Cabinet */}
      <mesh position={[0, 2.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 5.5, 2.1]} />
        <meshStandardMaterial color="#0f172a" roughness={0.55} metalness={0.25} />
      </mesh>
      {/* Glowing Neon Edge Frame */}
      <mesh position={[0, 2.75, 1.07]}>
        <boxGeometry args={[2.52, 5.42, 0.05]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={1.2 + beatRms * 1.8}
          wireframe
        />
      </mesh>
      {/* Twin Pumping Bass Cones */}
      {[1.55, 3.9].map((cy, idx) => (
        <group key={idx} position={[0, cy, 1.06]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.88, 0.1, 12, 28]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={1.4 + beatRms * 2.2}
            />
          </mesh>
          <mesh scale={[conePulse, conePulse, 1]} position={[0, 0, beatRms * 0.14]}>
            <circleGeometry args={[0.82, 24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.45} />
          </mesh>
          <mesh scale={[conePulse, conePulse, 1]} position={[0, 0, 0.04 + beatRms * 0.18]}>
            <sphereGeometry args={[0.26, 14, 12]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={1.6 + beatRms * 2.0}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Hydraulic Bouncing Neon Sports Car (suspension physically bounces on every beat!) */
export const HydraulicPhonkCar3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  beatRms?: number;
  bodyColor?: string;
  neonColor?: string;
}> = ({
  position,
  rotation = [0, 0, 0],
  beatRms = 0,
  bodyColor = '#4c1d95',
  neonColor = '#38bdf8',
}) => {
  const bounceY = beatRms * 0.34;
  const tiltX = Math.sin(beatRms * Math.PI) * 0.06;
  return (
    <group position={position} rotation={rotation}>
      <GroundedShadow position={[0, 0, 0]} radius={3.6} opacity={0.5} />
      {/* Underglow Neon Pool */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[3.5, 6.6]} />
        <meshBasicMaterial
          color={neonColor}
          transparent
          opacity={0.35 + beatRms * 0.45}
          depthWrite={false}
        />
      </mesh>
      {/* Bouncing Hydraulic Chassis */}
      <group position={[0, bounceY, 0]} rotation={[tiltX, 0, 0]}>
        <mesh position={[0, 0.88, 0]} castShadow>
          <boxGeometry args={[3.0, 0.82, 6.2]} />
          <meshPhysicalMaterial color={bodyColor} metalness={0.75} roughness={0.2} clearcoat={0.7} />
        </mesh>
        <mesh position={[0, 1.54, -0.25]} castShadow>
          <boxGeometry args={[2.4, 0.76, 2.9]} />
          <meshPhysicalMaterial color="#09090b" metalness={0.85} roughness={0.12} clearcoat={0.9} />
        </mesh>
        {/* Glowing Headlights */}
        {[-1.0, 1.0].map((hx, i) => (
          <mesh key={i} position={[hx, 0.9, 3.12]}>
            <boxGeometry args={[0.66, 0.22, 0.08]} />
            <meshStandardMaterial color="#ffffff" emissive={neonColor} emissiveIntensity={2.8} />
          </mesh>
        ))}
      </group>
      {/* 4 Grounded Wheels */}
      {[
        [-1.5, 0.5, 1.95],
        [1.5, 0.5, 1.95],
        [-1.5, 0.5, -1.95],
        [1.5, 0.5, -1.95],
      ].map(([wx, wy, wz], i) => (
        <mesh key={i} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.5, 0.5, 0.36, 16]} />
          <meshStandardMaterial color="#111827" roughness={0.75} />
        </mesh>
      ))}
    </group>
  );
};

/** Expanding Glowing 3D Shockwave Ring triggered by Bass Peaks */
export const ShockwaveRing3D: React.FC<{
  position: [number, number, number];
  beatRms: number;
  color?: string;
}> = ({position, beatRms, color = '#38bdf8'}) => {
  const frame = useCurrentFrame();
  const s = 1.0 + ((frame % 24) / 24) * 5.2 + beatRms * 1.4;
  const op = Math.max(0.05, (1 - (frame % 24) / 24) * (0.45 + beatRms * 0.5));
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} scale={[s, s, 1]}>
      <ringGeometry args={[0.72, 0.92, 36]} />
      <meshBasicMaterial color={color} transparent opacity={op} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
};

/**
 * Engine V13 Artistic Neon Phonk Night Town (`PhonkNeonTown3D`):
 * Shader night sky dome, wet reflective asphalt, cobblestone sidewalks, textured night buildings
 * with warm glowing windows & flower boxes, curved glowing streetlamps, organic neon-lit trees,
 * and audio-reactive pulsing speaker towers!
 */
export const PhonkNeonTown3D: React.FC<{
  beatRms?: number;
  goldMode?: boolean;
}> = ({beatRms = 0, goldMode = false}) => {
  const cobbleTex = useMemo(() => getCobblestoneTexture(6, 8, '#334155'), []);
  const wetAsphaltTex = useMemo(() => getAsphaltRoadTexture(3, 10, true), []);

  const accentA = goldMode ? '#facc15' : '#e879f9';
  const accentB = goldMode ? '#fb923c' : '#38bdf8';

  return (
    <>
      <ArtisticCinemaLightingV13
        preset={goldMode ? 'dreamySunset' : 'neonPhonkNight'}
        exposure={goldMode ? 1.1 : 1.15 + beatRms * 0.08}
      />
      <ArtisticSkyDomeV13 mood={goldMode ? 'dreamySunset' : 'neonPhonkNight'} />

      {/* Outer Dark Ground + Textured Cobblestone Sidewalks + Wet Reflective Phonk Boulevard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#0f172a" roughness={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-10.5, -0.01, -8]} receiveShadow>
        <planeGeometry args={[8.5, 68]} />
        <meshStandardMaterial map={cobbleTex} roughness={0.35} metalness={0.22} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10.5, -0.01, -8]} receiveShadow>
        <planeGeometry args={[8.5, 68]} />
        <meshStandardMaterial map={cobbleTex} roughness={0.35} metalness={0.22} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -8]} receiveShadow>
        <planeGeometry args={[13.5, 68]} />
        <meshPhysicalMaterial
          map={wetAsphaltTex}
          roughness={0.18}
          metalness={0.32}
          clearcoat={0.75}
          clearcoatRoughness={0.18}
        />
      </mesh>

      {/* Neon Curb Strips Pulsing with Bass */}
      {[-6.8, 6.8].map((cx, i) => (
        <mesh key={i} position={[cx, 0.06, -8]}>
          <boxGeometry args={[0.18, 0.12, 66]} />
          <meshStandardMaterial
            color={i === 0 ? accentA : accentB}
            emissive={i === 0 ? accentA : accentB}
            emissiveIntensity={1.6 + beatRms * 2.4}
          />
        </mesh>
      ))}

      {/* Handcrafted V13 Night Buildings with Glowing Curtained Windows */}
      <ArtisticBuilding3D
        position={[-14.5, 0, -14]}
        rotation={[0, 0.2, 0]}
        width={9}
        height={16}
        wallColor="#1e1b4b"
        trimColor={accentA}
        awningColor={accentB}
        isNight
      />
      <ArtisticBuilding3D
        position={[14.5, 0, -14]}
        rotation={[0, -0.2, 0]}
        width={9}
        height={17}
        wallColor="#312e81"
        trimColor={accentB}
        awningColor={accentA}
        isNight
      />
      <ArtisticBuilding3D
        position={[-14.5, 0, 2]}
        rotation={[0, 0.35, 0]}
        width={8.5}
        height={13}
        wallColor="#3b0764"
        trimColor={accentA}
        awningColor={accentB}
        isNight
      />
      <ArtisticBuilding3D
        position={[14.5, 0, 2]}
        rotation={[0, -0.35, 0]}
        width={8.5}
        height={14}
        wallColor="#1e293b"
        trimColor={accentB}
        awningColor={accentA}
        isNight
      />
      <ArtisticBuilding3D
        position={[0, 0, -28]}
        width={13}
        height={21}
        wallColor="#1e1b4b"
        trimColor={accentA}
        awningColor={accentB}
        isNight
      />

      {/* Organic Neon-Lit V13 Trees & Glowing Streetlamps */}
      <ArtisticTree3D
        position={[-8.6, 0, -6]}
        scale={1.05}
        foliageTop={goldMode ? '#fbbf24' : '#c084fc'}
        foliageMid={goldMode ? '#d97706' : '#7e22ce'}
        foliageDeep="#1e1b4b"
      />
      <ArtisticTree3D
        position={[8.6, 0, -6]}
        scale={1.05}
        foliageTop={goldMode ? '#fde047' : '#38bdf8'}
        foliageMid={goldMode ? '#ea580c' : '#0284c7'}
        foliageDeep="#0f172a"
      />
      <ArtisticStreetLamp3D position={[-7.5, 0, -12]} rotation={[0, 0.2, 0]} isNight glowColor={accentA} />
      <ArtisticStreetLamp3D position={[7.5, 0, -12]} rotation={[0, Math.PI - 0.2, 0]} isNight glowColor={accentB} />
      <ArtisticStreetLamp3D position={[-7.5, 0, 2]} rotation={[0, 0.2, 0]} isNight glowColor={accentB} />
      <ArtisticStreetLamp3D position={[7.5, 0, 2]} rotation={[0, Math.PI - 0.2, 0]} isNight glowColor={accentA} />
    </>
  );
};

/**
 * Engine V13 Cozy Quiet Interior Café (`MascotQuietCafe3D`) contrasting the insane bass outside:
 * Warm hardwood planks, glowing café window showing neon night outside, shuddering wooden table!
 */
export const MascotQuietCafe3D: React.FC<{beatRms?: number}> = ({beatRms = 0}) => {
  const woodTex = useMemo(() => getWoodPlankTexture('#854d27', 3, 3), []);
  const winTex = useMemo(() => getArtisticWindowTexture(true, '#c084fc'), []);
  const jitter = beatRms > 0.45 ? Math.sin(beatRms * 38) * 0.035 * beatRms : 0;

  return (
    <>
      <color attach="background" args={['#291d18']} />
      <ArtisticCinemaLightingV13 preset="cozyInterior" />

      {/* Warm Hardwood Café Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 16]} />
        <meshStandardMaterial map={woodTex} roughness={0.68} />
      </mesh>
      {/* Cozy Cream & Espresso Café Walls */}
      <mesh position={[0, 5, -4.8]} receiveShadow>
        <boxGeometry args={[18, 10, 0.4]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.4, -4.55]}>
        <boxGeometry args={[18, 2.8, 0.14]} />
        <meshStandardMaterial color="#78350f" roughness={0.78} />
      </mesh>

      {/* Glowing Café Window Looking Out at Neon Phonk Night */}
      <mesh position={[0, 5.2, -4.54]}>
        <planeGeometry args={[5.8, 3.2]} />
        <meshStandardMaterial
          map={winTex}
          emissive="#c026d3"
          emissiveIntensity={0.45 + beatRms * 1.15}
        />
      </mesh>
      {/* Warm Hanging Pendant Lamps */}
      {[-3.2, 3.2].map((lx, i) => (
        <group key={i} position={[lx, 6.2, -1.2]}>
          <mesh>
            <coneGeometry args={[0.7, 0.6, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.25, 0]}>
            <sphereGeometry args={[0.22, 12, 10]} />
            <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={2.6} />
          </mesh>
        </group>
      ))}

      {/* Café Wooden Table (physically shudders when outside bass peaks!) */}
      <group position={[1.55 + jitter, 0, 0.7]}>
        <mesh position={[0, 0.72, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.2, 1.44, 12]} />
          <meshStandardMaterial color="#1f2937" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.48, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.25, 1.25, 0.14, 24]} />
          <meshStandardMaterial map={woodTex} roughness={0.65} />
        </mesh>
        {/* Extra Tea Saucer Shuddering */}
        <mesh position={[-0.25, 1.58, 0.15]}>
          <cylinderGeometry args={[0.26, 0.18, 0.05, 14]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.2} />
        </mesh>
      </group>
    </>
  );
};
