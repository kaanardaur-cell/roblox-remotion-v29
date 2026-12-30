import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {
  CinemaLightingV20,
  FloatingMotesV20,
  VolumetricGodRaysV20,
} from '../lighting/CinemaLightingV20';
import {getPhotorealAsphaltPBR} from '../lighting/RealisticMaterialsV19';
import {getWoodPlankTexture} from '../lighting/ProceduralArtMaterialsV13';
import {PhotorealSkyDomeV19} from './PhotorealSkyDomeV19';
import {CinematicRainV20} from '../vfx/CinemaVFXV20';

/**
 * Helper: crisp canvas neon sign texture (cached deterministically)
 */
function makeNeonSignTexture(text: string, fg: string, bg = '#080c1c'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 172);
  ctx.shadowColor = fg;
  ctx.shadowBlur = 24;
  ctx.fillStyle = fg;
  ctx.font = '900 84px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 98);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Engine V20 Location #1 — GoldenSunsetPierV20
 * Pixar-style wooden boardwalk pier over a shimmering GLSL animated sunset ocean,
 * warm hanging string lights, volumetric golden god rays, floating fireflies, and horizon sun!
 * Playable deck sits cleanly at y = 0 (X = -5.5..+5.5, Z = -20..+16).
 */
export const GoldenSunsetPierV20: React.FC<{frame: number}> = ({frame}) => {
  const woodTex = useMemo(() => getWoodPlankTexture('#a46b42', 4, 14), []);

  // Animated GLSL Sunset Ocean with glistening golden sun reflection path!
  const waterMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: {value: 0},
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vec3 deepSea = vec3(0.08, 0.17, 0.34);
          vec3 sunsetWater = vec3(0.86, 0.42, 0.32);
          vec3 sunGold = vec3(1.0, 0.88, 0.52);

          float distZ = clamp((-vWorldPos.z + 10.0) / 110.0, 0.0, 1.0);
          float w1 = sin(vWorldPos.x * 0.55 + vWorldPos.z * 0.42 + uTime * 2.2);
          float w2 = cos(vWorldPos.x * 0.85 - vWorldPos.z * 0.65 - uTime * 1.7);
          float wave = (w1 + w2) * 0.5;

          vec3 col = mix(deepSea, sunsetWater, smoothstep(0.08, 0.88, distZ));
          // Sparkling sunset reflection path centered down the horizon
          float path = exp(-pow(vWorldPos.x * 0.075, 2.0)) * smoothstep(0.05, 0.75, distZ);
          float sparkle = pow(max(0.0, wave * 0.5 + 0.5), 4.0);
          col += sunGold * path * (0.48 + sparkle * 0.85);
          col += vec3(1.0, 0.72, 0.45) * max(0.0, wave) * 0.08;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useLayoutEffect(() => {
    waterMat.uniforms.uTime.value = frame / 60;
  }, [waterMat, frame]);

  const postZs = [-18, -12, -6, 0, 6];

  return (
    <group>
      <CinemaLightingV20 preset="sunsetMagicHour" />
      <PhotorealSkyDomeV19 mood="goldenHour" />

      {/* Glowing Horizon Sun Orb */}
      <mesh position={[0, 11, -110]}>
        <sphereGeometry args={[10.5, 28, 22]} />
        <meshBasicMaterial color="#ffe49e" />
      </mesh>
      <mesh position={[0, 11, -112]}>
        <sphereGeometry args={[16.5, 28, 22]} />
        <meshBasicMaterial
          color="#fb923c"
          transparent
          opacity={0.32}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Shimmering Sunset Ocean below Pier (y = -2.4) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.4, -40]} material={waterMat}>
        <planeGeometry args={[260, 220]} />
      </mesh>

      {/* Main Wooden Pier Boardwalk Deck anchored with top surface at y = 0 */}
      <mesh position={[0, -0.25, -2]} receiveShadow castShadow>
        <boxGeometry args={[11.6, 0.5, 38]} />
        <meshStandardMaterial map={woodTex} roughness={0.78} metalness={0.04} />
      </mesh>

      {/* Timber Side Railings, Pilings & Warm Hanging Fairy String Lights */}
      {postZs.map((pz, i) => (
        <group key={i}>
          {[-5.55, 5.55].map((px, side) => (
            <group key={side} position={[px, 0, pz]}>
              {/* Vertical timber piling */}
              <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.38, 5.4, 0.38]} />
                <meshStandardMaterial color="#5c3a21" roughness={0.86} />
              </mesh>
              {/* Tall light-string wooden pole */}
              <mesh position={[0, 3.3, 0]} castShadow>
                <cylinderGeometry args={[0.1, 0.13, 6.6, 10]} />
                <meshStandardMaterial color="#4a2e1a" roughness={0.85} />
              </mesh>
              {/* Warm glowing pier lantern bulb */}
              <mesh position={[side === 0 ? 0.35 : -0.35, 6.2, 0]}>
                <sphereGeometry args={[0.24, 14, 12]} />
                <meshBasicMaterial color="#fef08a" />
              </mesh>
            </group>
          ))}
          {/* Overhead string of warm glowing fairy bulbs arcing across pier */}
          {[-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2].map((bx, bIdx) => {
            const sag = (1 - Math.pow(bx / 5.2, 2)) * 1.1;
            return (
              <mesh key={bIdx} position={[bx, 6.1 - sag, pz]}>
                <sphereGeometry args={[0.13, 10, 10]} />
                <meshBasicMaterial color={bIdx % 2 === 0 ? '#fde047' : '#fed7aa'} />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* Side Horizontal Wooden Handrails */}
      {[-5.55, 5.55].map((px, side) => (
        <group key={side}>
          <mesh position={[px, 1.55, -2]} castShadow>
            <boxGeometry args={[0.22, 0.18, 36]} />
            <meshStandardMaterial color="#6e4628" roughness={0.82} />
          </mesh>
          <mesh position={[px, 0.9, -2]} castShadow>
            <boxGeometry args={[0.16, 0.14, 36]} />
            <meshStandardMaterial color="#6e4628" roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Warm local point light glow from overhead string lights */}
      <pointLight position={[0, 5.5, 0]} color="#ffd580" intensity={16} distance={22} decay={2} />
      <pointLight position={[0, 5.5, -12]} color="#fb923c" intensity={18} distance={26} decay={2} />

      {/* Volumetric Golden God Rays streaming down from the sunset sky */}
      <VolumetricGodRaysV20
        frame={frame}
        position={[0, 13, -14]}
        rotation={[0.35, 0, -0.18]}
        color="#ffd280"
        opacity={0.22}
        count={3}
      />

      {/* Floating Golden Fireflies / Sunlit Dust Motes */}
      <FloatingMotesV20 frame={frame} color="#fef08a" count={70} center={[0, 4.5, -4]} />
    </group>
  );
};

/**
 * Engine V20 Location #2 — CyberNeonPlazaV20
 * Rain-slicked wet cyberpunk neon avenue with towering lit skyscrapers, holographic signs,
 * glowing cyan/magenta arches, volumetric neon shafts, and slanting 3D rain + ground ripples!
 * Playable street sits cleanly at y = 0 (X = -6.5..+6.5, Z = -24..+14).
 */
export const CyberNeonPlazaV20: React.FC<{frame: number; showRain?: boolean}> = ({
  frame,
  showRain = true,
}) => {
  const wetAsphalt = useMemo(() => getPhotorealAsphaltPBR(4, 14, true), []);
  const signLeft = useMemo(() => makeNeonSignTexture('V20 LIVE', '#22d3ee', '#071124'), []);
  const signRight = useMemo(() => makeNeonSignTexture('CYBER', '#f472b6', '#180720'), []);
  const signCenter = useMemo(() => makeNeonSignTexture('NEON CITY', '#facc15', '#100c1e'), []);

  const buildings: Array<{
    pos: [number, number, number];
    size: [number, number, number];
    accent: string;
  }> = [
    {pos: [-12.5, 11, -4], size: [8.5, 22, 10], accent: '#22d3ee'},
    {pos: [12.5, 13, -6], size: [8.5, 26, 10], accent: '#f472b6'},
    {pos: [-13.5, 15, -18], size: [9.5, 30, 11], accent: '#a855f7'},
    {pos: [13.5, 14, -19], size: [9.5, 28, 11], accent: '#38bdf8'},
    {pos: [0, 19, -34], size: [22, 38, 10], accent: '#facc15'},
  ];

  return (
    <group>
      <CinemaLightingV20 preset="cyberNeonRain" />

      {/* Deep cyberpunk midnight sky dome */}
      <mesh>
        <sphereGeometry args={[180, 24, 16]} />
        <meshBasicMaterial color="#070b1a" side={THREE.BackSide} />
      </mesh>

      {/* Wet Rain-Slicked Reflective Asphalt Boulevard (y = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -8]} receiveShadow>
        <planeGeometry args={[28, 66]} />
        <meshStandardMaterial
          map={wetAsphalt.map}
          bumpMap={wetAsphalt.bumpMap}
          bumpScale={0.045}
          color="#162038"
          roughness={0.18}
          metalness={0.35}
        />
      </mesh>

      {/* Glowing Neon Curb Light Strips framing the boulevard */}
      {[-6.8, 6.8].map((cx, sIdx) => (
        <mesh key={sIdx} position={[cx, 0.08, -8]}>
          <boxGeometry args={[0.24, 0.16, 48]} />
          <meshBasicMaterial color={sIdx === 0 ? '#22d3ee' : '#f472b6'} />
        </mesh>
      ))}

      {/* Overhead Glowing Cyberpunk Neon Arch Gates */}
      {[-14, -2].map((az, idx) => {
        const col = idx === 0 ? '#f472b6' : '#22d3ee';
        return (
          <group key={idx} position={[0, 0, az]}>
            <mesh position={[-7.2, 4.8, 0]}>
              <boxGeometry args={[0.35, 9.6, 0.35]} />
              <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[7.2, 4.8, 0]}>
              <boxGeometry args={[0.35, 9.6, 0.35]} />
              <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 9.5, 0]}>
              <boxGeometry args={[14.8, 0.32, 0.32]} />
              <meshBasicMaterial color={col} />
            </mesh>
          </group>
        );
      })}

      {/* Towering Lit Cyberpunk Skyscrapers */}
      {buildings.map((b, bIdx) => (
        <group key={bIdx} position={b.pos}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={b.size} />
            <meshStandardMaterial color="#0f172a" roughness={0.42} metalness={0.35} />
          </mesh>
          {/* Neon vertical corner edge trim */}
          <mesh position={[b.pos[0] < 0 ? b.size[0] / 2 + 0.06 : -b.size[0] / 2 - 0.06, 0, b.size[2] / 2 - 0.1]}>
            <boxGeometry args={[0.18, b.size[1] * 0.92, 0.18]} />
            <meshBasicMaterial color={b.accent} />
          </mesh>
          {/* Horizontal lit window bands */}
          {Array.from({length: 7}).map((_, row) => (
            <mesh
              key={row}
              position={[
                0,
                -b.size[1] * 0.34 + row * (b.size[1] * 0.11),
                b.size[2] / 2 + 0.05,
              ]}
            >
              <planeGeometry args={[b.size[0] * 0.72, 0.42]} />
              <meshBasicMaterial
                color={row % 2 === 0 ? b.accent : '#e2e8f0'}
                transparent
                opacity={0.78}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Glowing Holographic Neon Billboards */}
      <mesh position={[-8.1, 6.2, -3.5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[5.4, 2.0]} />
        <meshBasicMaterial map={signLeft} />
      </mesh>
      <mesh position={[8.1, 7.0, -5.5]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[5.4, 2.0]} />
        <meshBasicMaterial map={signRight} />
      </mesh>
      <mesh position={[0, 12.5, -28.8]}>
        <planeGeometry args={[12.0, 4.4]} />
        <meshBasicMaterial map={signCenter} />
      </mesh>

      {/* Neon Point Light Pools reflecting on wet asphalt & characters */}
      <pointLight position={[-5.5, 4.2, -2]} color="#22d3ee" intensity={26} distance={20} decay={2} />
      <pointLight position={[5.5, 4.2, -2]} color="#f472b6" intensity={26} distance={20} decay={2} />
      <pointLight position={[0, 6.0, -14]} color="#a855f7" intensity={28} distance={26} decay={2} />

      {/* Volumetric Neon Light Shafts */}
      <VolumetricGodRaysV20
        frame={frame}
        position={[0, 13, -12]}
        rotation={[0.25, 0, -0.25]}
        color="#38bdf8"
        opacity={0.2}
        count={3}
      />

      {/* Floating Neon Embers + Slanting 3D Cinematic Rain */}
      <FloatingMotesV20 frame={frame} color="#67e8f9" count={55} center={[0, 5, -6]} />
      {showRain && <CinematicRainV20 frame={frame} count={150} color="#bae6fd" />}
    </group>
  );
};
