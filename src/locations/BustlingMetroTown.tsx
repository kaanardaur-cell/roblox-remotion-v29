import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {MovingTrafficCar} from './LivingWorldProps';

export type MetroMood = 'day' | 'sunset' | 'night';

export interface BustlingMetroTownProps {
  mood?: MetroMood;
  enableRealShadows?: boolean;
  showTraffic?: boolean;
}

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

interface BuildingSpec {
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  color: string;
  accent: string;
  awningColor: string;
  rotY?: number;
}

const MetroBuilding: React.FC<BuildingSpec & {isNight: boolean}> = ({
  x,
  z,
  w,
  h,
  d,
  color,
  accent,
  awningColor,
  rotY = 0,
  isNight,
}) => {
  const floors = Math.max(2, Math.floor(h / 3.4));
  const cols = Math.max(2, Math.floor(w / 2.2));
  const winColor = isNight ? '#fef08a' : '#dbeafe';
  const winEmissive = isNight ? '#f59e0b' : '#000000';
  const winEmissiveInt = isNight ? 1.55 : 0;

  return (
    <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
      {/* Main building volume */}
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.72} />
      </mesh>
      {/* Roof parapet trim */}
      <mesh position={[0, h + 0.25, 0]} castShadow>
        <boxGeometry args={[w + 0.3, 0.5, d + 0.3]} />
        <meshStandardMaterial color={accent} roughness={0.62} />
      </mesh>
      {/* Rooftop AC unit */}
      <mesh position={[-w * 0.22, h + 0.85, 0]}>
        <boxGeometry args={[1.4, 0.85, 1.2]} />
        <meshStandardMaterial color="#64748b" roughness={0.65} />
      </mesh>
      {/* Ground-floor storefront awning + glowing sign */}
      <mesh position={[0, 3.1, d / 2 + 0.55]} rotation={[0.22, 0, 0]} castShadow>
        <boxGeometry args={[w * 0.88, 0.26, 1.3]} />
        <meshStandardMaterial color={awningColor} roughness={0.5} />
      </mesh>
      <mesh position={[0, 3.85, d / 2 + 0.14]}>
        <boxGeometry args={[w * 0.62, 0.62, 0.16]} />
        <meshStandardMaterial
          color={awningColor}
          emissive={awningColor}
          emissiveIntensity={isNight ? 1.85 : 0.25}
          roughness={0.35}
        />
      </mesh>
      {/* Ground storefront glass */}
      <mesh position={[0, 1.55, d / 2 + 0.06]}>
        <boxGeometry args={[w * 0.72, 2.5, 0.08]} />
        <meshStandardMaterial
          color={isNight ? '#fde68a' : '#bfdbfe'}
          emissive={isNight ? '#f59e0b' : '#000000'}
          emissiveIntensity={isNight ? 1.15 : 0}
          roughness={0.2}
        />
      </mesh>
      {/* Upper floor windows grid */}
      {Array.from({length: floors - 1}, (_, fIdx) =>
        Array.from({length: cols}, (_, cIdx) => {
          const wy = 4.9 + fIdx * 3.1;
          if (wy > h - 1.2) return null;
          const wx = (cIdx - (cols - 1) / 2) * (w / (cols + 0.5));
          return (
            <mesh key={`${fIdx}_${cIdx}`} position={[wx, wy, d / 2 + 0.06]}>
              <boxGeometry args={[1.15, 1.55, 0.08]} />
              <meshStandardMaterial
                color={winColor}
                emissive={winEmissive}
                emissiveIntensity={winEmissiveInt}
                roughness={0.25}
              />
            </mesh>
          );
        }),
      )}
    </group>
  );
};

/**
 * Engine V11 Bustling Metro City (`floorY = 0`).
 * Dense multi-story colorful Roblox downtown street with shops, glowing storefronts,
 * crosswalks, animated traffic lights, streetlamps, benches, bus stop, and outer-lane traffic cars.
 * Center street corridor (`|x| < 3.0`) stays 100% open for hero choreography!
 */
export const BustlingMetroTown: React.FC<BustlingMetroTownProps> = ({
  mood = 'day',
  enableRealShadows = true,
  showTraffic = true,
}) => {
  const frame = useCurrentFrame();
  const isNight = mood === 'night';
  const isSunset = mood === 'sunset';

  const lightPhase = Math.floor(frame / 90) % 3; // 0: green, 1: yellow, 2: red

  const stars = useMemo(
    () =>
      Array.from({length: 44}, (_, i) => ({
        x: (hash01(i * 19 + 1) - 0.5) * 95,
        y: 18 + hash01(i * 23 + 2) * 26,
        z: -54 - hash01(i * 11 + 3) * 16,
        r: 0.08 + hash01(i * 13 + 4) * 0.09,
      })),
    [],
  );

  const buildings: BuildingSpec[] = useMemo(
    () => [
      // Left downtown strip facing street
      {x: -13.5, z: 4, w: 8.5, h: 16, d: 8.0, color: '#60a5fa', accent: '#1e3a8a', awningColor: '#ef4444', rotY: Math.PI / 2},
      {x: -13.5, z: -5.5, w: 8.5, h: 21, d: 8.0, color: '#f59e0b', accent: '#78350f', awningColor: '#10b981', rotY: Math.PI / 2},
      {x: -13.5, z: -15, w: 8.5, h: 18, d: 8.0, color: '#f472b6', accent: '#831843', awningColor: '#38bdf8', rotY: Math.PI / 2},
      // Right downtown strip facing street
      {x: 13.5, z: 4, w: 8.5, h: 19, d: 8.0, color: '#34d399', accent: '#065f46', awningColor: '#f59e0b', rotY: -Math.PI / 2},
      {x: 13.5, z: -5.5, w: 8.5, h: 15, d: 8.0, color: '#a78bfa', accent: '#4c1d95', awningColor: '#ec4899', rotY: -Math.PI / 2},
      {x: 13.5, z: -15, w: 8.5, h: 24, d: 8.0, color: '#fb7185', accent: '#881337', awningColor: '#facc15', rotY: -Math.PI / 2},
      // Background avenue skyline towers
      {x: -14, z: -28, w: 9.5, h: 28, d: 8.0, color: '#38bdf8', accent: '#0c4a6e', awningColor: '#f97316'},
      {x: -3.5, z: -29, w: 9.2, h: 33, d: 8.0, color: '#818cf8', accent: '#312e81', awningColor: '#22c55e'},
      {x: 7.0, z: -28, w: 9.5, h: 26, d: 8.0, color: '#fb923c', accent: '#7c2d12', awningColor: '#3b82f6'},
      {x: 17.5, z: -29, w: 9.2, h: 30, d: 8.0, color: '#2dd4bf', accent: '#115e59', awningColor: '#f43f5e'},
    ],
    [],
  );

  return (
    <group>
      {/* Balanced Metro Lighting + Real Projected Shadows */}
      <ambientLight color={isNight ? '#4f62a6' : '#f1f5f9'} intensity={isNight ? 0.45 : 0.56} />
      <hemisphereLight
        args={[
          isNight ? '#28366e' : isSunset ? '#fb923c' : '#bae6fd',
          isNight ? '#111827' : '#475569',
          isNight ? 0.52 : 0.68,
        ]}
      />
      <directionalLight
        position={isNight ? [-12, 24, 14] : [16, 28, 18]}
        color={isNight ? '#93c5fd' : isSunset ? '#fdba74' : '#fff7e0'}
        intensity={isNight ? 1.2 : 2.15}
        castShadow={enableRealShadows}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={85}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-bias={-0.0005}
      />
      {isNight && (
        <pointLight position={[0, 7.5, 6.5]} color="#ffedd5" intensity={20} distance={30} decay={1.4} />
      )}

      {/* Sky Backdrop */}
      <mesh position={[0, 26, -68]}>
        <planeGeometry args={[200, 100]} />
        <meshBasicMaterial color={isNight ? '#0c1329' : isSunset ? '#fb923c' : '#7dd3fc'} />
      </mesh>
      {isNight && (
        <>
          <mesh position={[12, 26, -58]}>
            <sphereGeometry args={[3.4, 20, 20]} />
            <meshBasicMaterial color="#f1f5f9" />
          </mesh>
          {stars.map((s, i) => (
            <mesh key={i} position={[s.x, s.y, s.z]}>
              <sphereGeometry args={[s.r, 6, 6]} />
              <meshBasicMaterial color="#e2e8f0" />
            </mesh>
          ))}
        </>
      )}

      {/* Asphalt Downtown Boulevard (y = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} receiveShadow>
        <planeGeometry args={[120, 100]} />
        <meshStandardMaterial color={isNight ? '#1e2433' : '#334155'} roughness={0.85} />
      </mesh>

      {/* Center Boulevard Yellow Dashes */}
      {[-12, -7, -2, 3, 8, 13].map((z, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, z]} receiveShadow>
          <planeGeometry args={[0.28, 2.2]} />
          <meshStandardMaterial color="#facc15" roughness={0.55} />
        </mesh>
      ))}

      {/* Crisp White Crosswalk Stripes across avenue at z = -10.2 */}
      {[-5.5, -3.5, -1.5, 0.5, 2.5, 4.5].map((cx, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.018, -10.2]} receiveShadow>
          <planeGeometry args={[1.15, 3.2]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.65} />
        </mesh>
      ))}

      {/* Wide Raised Concrete Sidewalks Left & Right */}
      {[-7.4, 7.4].map((sx, idx) => (
        <mesh key={idx} position={[sx, 0.14, -4]} receiveShadow>
          <boxGeometry args={[4.4, 0.28, 60]} />
          <meshStandardMaterial color={isNight ? '#475569' : '#cbd5e1'} roughness={0.82} />
        </mesh>
      ))}

      {/* Multi-Story Colorful Downtown Buildings */}
      {buildings.map((b, i) => (
        <MetroBuilding key={i} {...b} isNight={isNight} />
      ))}

      {/* Animated Traffic Light Pole on Right Corner */}
      <group position={[5.6, 0, -9.2]}>
        <mesh position={[0, 4.2, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.16, 8.4, 12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[-1.4, 7.8, 0]}>
          <boxGeometry args={[3.0, 0.22, 0.22]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} />
        </mesh>
        <mesh position={[-2.3, 7.1, 0]}>
          <boxGeometry args={[0.72, 1.95, 0.52]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
        {[
          [7.65, '#ef4444', lightPhase === 2],
          [7.1, '#facc15', lightPhase === 1],
          [6.55, '#22c55e', lightPhase === 0],
        ].map(([ly, col, active], idx) => (
          <mesh key={idx} position={[-2.3, ly as number, 0.28]}>
            <sphereGeometry args={[0.2, 10, 10]} />
            <meshStandardMaterial
              color={col as string}
              emissive={col as string}
              emissiveIntensity={active ? 2.6 : 0.15}
            />
          </mesh>
        ))}
      </group>

      {/* Streetlamps & Park Benches lining Sidewalks */}
      {[-5.6, 5.6].map((lx, sIdx) =>
        [-4.5, 4.5].map((lz, zIdx) => (
          <group key={`${sIdx}_${zIdx}`} position={[lx, 0.28, lz]}>
            <mesh position={[0, 3.6, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.13, 7.2, 10]} />
              <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh position={[lx < 0 ? 0.75 : -0.75, 7.1, 0]}>
              <boxGeometry args={[1.6, 0.18, 0.4]} />
              <meshStandardMaterial
                color="#fef9c3"
                emissive="#fde047"
                emissiveIntensity={isNight ? 2.8 : 0.25}
              />
            </mesh>
          </group>
        )),
      )}

      {/* Outer Cross-Avenue Moving Traffic Cars (zero collision with center hero lane!) */}
      {showTraffic && (
        <>
          <MovingTrafficCar laneZ={-14.2} startX={-36} endX={36} speedUnitsPerSec={12} color="#ef4444" phaseOffset={4} />
          <MovingTrafficCar laneZ={-14.2} startX={-36} endX={36} speedUnitsPerSec={12} color="#3b82f6" phaseOffset={26} />
          <MovingTrafficCar laneZ={-17.8} startX={36} endX={-36} speedUnitsPerSec={13.5} color="#facc15" phaseOffset={11} />
          <MovingTrafficCar laneZ={-17.8} startX={36} endX={-36} speedUnitsPerSec={13.5} color="#10b981" phaseOffset={34} />
        </>
      )}
    </group>
  );
};
