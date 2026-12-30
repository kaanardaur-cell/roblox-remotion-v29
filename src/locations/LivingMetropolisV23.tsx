import React, {useMemo} from 'react';
import {CinemaLightingV23, type CinemaLightingPresetV23} from '../lighting/CinemaLightingV23';
import {
  getAwningStripeTexV23,
  getBillboardTexV23,
  getCityAsphaltTexV23,
  getFacadeTexV23,
  getSidewalkPaverTexV23,
  getSkyscraperGridTexV23,
  getStorefrontSignTexV23,
} from '../materials/CityMaterialsV23';
import {CityLifeLayerV23, CityVehicleV23} from './CityLifeLayerV23';

export type MetropolisAtmosphereV23 =
  | 'sunnyMetropolis'
  | 'goldenHourCity'
  | 'cyberNeonNight'
  | 'rainyGlossyStreet';

const ATMO_TO_LIGHTING: Record<MetropolisAtmosphereV23, CinemaLightingPresetV23> = {
  sunnyMetropolis: 'daylightCrispTown',
  goldenHourCity: 'goldenHourCity',
  cyberNeonNight: 'cyberNeonNight',
  rainyGlossyStreet: 'rainyGlossyStreet',
};

interface ShopBuildingSpec {
  x: number;
  z: number;
  rotY: number;
  floors: number;
  width: number;
  depth: number;
  variant: 'brick' | 'plaster' | 'timber';
  color: string;
  signLabel: string;
  signBg: string;
  signBorder: string;
  awningColor: string;
  hasOutdoorCafe?: boolean;
  hasWaterTower?: boolean;
}

const NEIGHBORHOOD_BLOCKS: ShopBuildingSpec[] = [
  // Left & right hero boulevard multi-story mixed-use shops (spaced with side alleys!)
  {x: -13.2, z: 7.5, rotY: Math.PI / 2, floors: 3, width: 8.6, depth: 6.4, variant: 'brick', color: '#c2654c', signLabel: 'CAFE', signBg: '#1e1b4b', signBorder: '#facc15', awningColor: '#dc2626', hasOutdoorCafe: true},
  {x: 13.2, z: 7.5, rotY: -Math.PI / 2, floors: 2, width: 8.6, depth: 6.4, variant: 'plaster', color: '#fef3c7', signLabel: 'BAKERY', signBg: '#78350f', signBorder: '#fb923c', awningColor: '#16a34a', hasOutdoorCafe: true},
  {x: -13.2, z: -6.5, rotY: Math.PI / 2, floors: 4, width: 9.2, depth: 6.6, variant: 'plaster', color: '#dbeafe', signLabel: 'ARCADE', signBg: '#090d16', signBorder: '#ec4899', awningColor: '#7c3aed', hasWaterTower: true},
  {x: 13.2, z: -6.5, rotY: -Math.PI / 2, floors: 3, width: 9.2, depth: 6.6, variant: 'timber', color: '#d6b48c', signLabel: 'MARKET', signBg: '#14532d', signBorder: '#4ade80', awningColor: '#2563eb'},
  // Across the rear cross-avenue (z = -32) -> deep urban neighborhood blocks!
  {x: -16.5, z: -32.0, rotY: 0, floors: 4, width: 10.5, depth: 7.2, variant: 'brick', color: '#b45309', signLabel: 'BURGER', signBg: '#450a0a', signBorder: '#facc15', awningColor: '#ef4444', hasWaterTower: true},
  {x: 0.0, z: -33.0, rotY: 0, floors: 5, width: 12.0, depth: 7.6, variant: 'brick', color: '#475569', signLabel: 'HOTEL', signBg: '#0f172a', signBorder: '#38bdf8', awningColor: '#0284c7'},
  {x: 16.5, z: -32.0, rotY: 0, floors: 3, width: 10.5, depth: 7.2, variant: 'plaster', color: '#fce7f3', signLabel: 'DINER', signBg: '#3b0764', signBorder: '#f472b6', awningColor: '#db2777'},
  // Outer flank blocks so wide/side angles NEVER see empty void
  {x: -31.0, z: -18.0, rotY: Math.PI / 2, floors: 4, width: 11.0, depth: 7.0, variant: 'brick', color: '#9a3412', signLabel: 'GYM', signBg: '#111827', signBorder: '#22d3ee', awningColor: '#0f766e'},
  {x: 31.0, z: -18.0, rotY: -Math.PI / 2, floors: 4, width: 11.0, depth: 7.0, variant: 'plaster', color: '#fef9c3', signLabel: 'BANK', signBg: '#1e293b', signBorder: '#facc15', awningColor: '#1d4ed8'},
];

const MultiStoryShopBuildingV23: React.FC<{
  spec: ShopBuildingSpec;
  nightLit: boolean;
  frame: number;
}> = ({spec, nightLit, frame}) => {
  const facadeTex = useMemo(() => getFacadeTexV23(spec.variant, spec.color), [spec.variant, spec.color]);
  const signTex = useMemo(
    () => getStorefrontSignTexV23(spec.signLabel, spec.signBg, '#ffffff', spec.signBorder),
    [spec.signLabel, spec.signBg, spec.signBorder],
  );
  const awningTex = useMemo(() => getAwningStripeTexV23(spec.awningColor), [spec.awningColor]);

  const floorH = 3.2;
  const totalH = spec.floors * floorH;
  const halfW = spec.width * 0.5;
  const halfD = spec.depth * 0.5;
  const swaySign = Math.sin(frame * 0.05 + spec.x) * 0.04;

  return (
    <group position={[spec.x, 0, spec.z]} rotation={[0, spec.rotY, 0]}>
      {/* Main Building Mass */}
      <mesh position={[0, totalH * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[spec.width, totalH, spec.depth]} />
        <meshStandardMaterial map={facadeTex} roughness={0.78} />
      </mesh>
      {/* Roof Cornice & Parapet Rim */}
      <mesh position={[0, totalH + 0.25, 0]} castShadow>
        <boxGeometry args={[spec.width + 0.45, 0.5, spec.depth + 0.45]} />
        <meshStandardMaterial color="#334155" roughness={0.72} />
      </mesh>
      {/* Rooftop HVAC Unit / Water Tower */}
      <mesh position={[-halfW * 0.45, totalH + 0.9, -0.5]} castShadow>
        <boxGeometry args={[1.6, 0.9, 1.4]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.5} roughness={0.45} />
      </mesh>
      {spec.hasWaterTower && (
        <group position={[halfW * 0.45, totalH + 0.5, 0]}>
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 1.7, 6]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0, 2.1, 0]} castShadow>
            <cylinderGeometry args={[0.95, 0.95, 1.5, 12]} />
            <meshStandardMaterial color="#78350f" roughness={0.8} />
          </mesh>
          <mesh position={[0, 3.1, 0]}>
            <coneGeometry args={[1.1, 0.7, 12]} />
            <meshStandardMaterial color="#334155" roughness={0.7} />
          </mesh>
        </group>
      )}

      {/* Ground Floor Storefront Door + Striped Awning + Glowing 3D Shop Sign */}
      <mesh position={[-halfW * 0.42, 1.35, halfD + 0.08]}>
        <boxGeometry args={[1.45, 2.6, 0.16]} />
        <meshPhysicalMaterial color="#1e293b" roughness={0.18} clearcoat={0.9} />
      </mesh>
      <mesh position={[halfW * 0.25, 1.45, halfD + 0.08]}>
        <boxGeometry args={[2.8, 2.1, 0.14]} />
        <meshStandardMaterial
          color="#bae6fd"
          emissive="#fde68a"
          emissiveIntensity={nightLit ? 1.15 : 0.35}
          roughness={0.15}
        />
      </mesh>
      {/* Striped Shop Awning */}
      <mesh position={[0, 2.95, halfD + 0.95]} rotation={[0.38, 0, 0]} castShadow>
        <boxGeometry args={[spec.width * 0.86, 0.14, 1.9]} />
        <meshStandardMaterial map={awningTex} roughness={0.72} />
      </mesh>
      {/* Glowing Storefront Signboard */}
      <group position={[0, 3.85, halfD + 0.22]} rotation={[0, 0, swaySign]}>
        <mesh castShadow>
          <boxGeometry args={[4.2, 1.28, 0.22]} />
          <meshStandardMaterial
            color={spec.signBg}
            emissive={spec.signBorder}
            emissiveIntensity={nightLit ? 0.55 : 0.18}
          />
        </mesh>
        <mesh position={[0, 0, 0.13]}>
          <planeGeometry args={[4.05, 1.18]} />
          <meshBasicMaterial map={signTex} />
        </mesh>
      </group>

      {/* Upper-Floor Recessed Windows + Flower Boxes + Exterior AC Units */}
      {Array.from({length: spec.floors - 1}, (_, fi) => {
        const wy = (fi + 1) * floorH + 1.65;
        return (
          <group key={fi}>
            {[-halfW * 0.55, 0, halfW * 0.55].map((wx, wi) => (
              <group key={wi} position={[wx, wy, halfD + 0.06]}>
                <mesh>
                  <boxGeometry args={[1.4, 1.55, 0.12]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.5} />
                </mesh>
                <mesh position={[0, 0, 0.07]}>
                  <planeGeometry args={[1.15, 1.3]} />
                  <meshStandardMaterial
                    color={nightLit ? '#fef08a' : '#7dd3fc'}
                    emissive="#fde047"
                    emissiveIntensity={nightLit && (fi + wi) % 2 === 0 ? 1.3 : 0.22}
                  />
                </mesh>
                {/* Window Sill / Flower Planter */}
                <mesh position={[0, -0.84, 0.16]} castShadow>
                  <boxGeometry args={[1.45, 0.18, 0.34]} />
                  <meshStandardMaterial color="#78350f" roughness={0.8} />
                </mesh>
              </group>
            ))}
            {/* Wall-mounted AC Unit on right side */}
            {fi === 0 && (
              <mesh position={[halfW * 0.78, wy - 0.5, halfD + 0.26]} castShadow>
                <boxGeometry args={[0.75, 0.52, 0.48]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.55} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Outdoor Sidewalk Cafe Tables & Striped Umbrellas */}
      {spec.hasOutdoorCafe && (
        <group position={[0, 0, halfD + 2.3]}>
          {[-1.8, 1.8].map((tx, ti) => (
            <group key={ti} position={[tx, 0, 0]}>
              <mesh position={[0, 0.85, 0]} castShadow>
                <cylinderGeometry args={[0.75, 0.75, 0.1, 16]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.42, 0]} castShadow>
                <cylinderGeometry args={[0.08, 0.12, 0.85, 8]} />
                <meshStandardMaterial color="#1e293b" />
              </mesh>
              {/* Cafe Umbrella */}
              <mesh position={[0, 2.3, 0]} castShadow>
                <cylinderGeometry args={[0.05, 0.05, 2.9, 8]} />
                <meshStandardMaterial color="#475569" />
              </mesh>
              <mesh position={[0, 3.35, 0]} castShadow>
                <coneGeometry args={[1.55, 0.65, 8]} />
                <meshStandardMaterial map={awningTex} roughness={0.7} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
};

/** Layer 3: 360° Towering City Skyline + Ferris Wheel + Construction Crane */
const DistantSkylineV23: React.FC<{
  frame: number;
  nightLit: boolean;
}> = ({frame, nightLit}) => {
  const dayTex = useMemo(() => getSkyscraperGridTexV23(false, '#38bdf8'), []);
  const nightTex = useMemo(() => getSkyscraperGridTexV23(true, '#38bdf8'), []);
  const glassTex = nightLit ? nightTex : dayTex;

  const towers = [
    [-56, -68, 12, 44, 12],
    [-38, -74, 14, 58, 14],
    [-18, -70, 12, 48, 12],
    [2, -78, 16, 72, 14],
    [22, -72, 13, 52, 12],
    [40, -76, 15, 62, 14],
    [58, -66, 12, 42, 12],
    [-64, -36, 12, 46, 12],
    [64, -34, 12, 48, 12],
    [-58, 22, 14, 40, 14],
    [58, 20, 14, 42, 14],
    [0, 56, 16, 52, 14],
  ];

  return (
    <group>
      {towers.map(([tx, tz, w, h, d], i) => (
        <group key={i} position={[tx, h * 0.5, tz]}>
          <mesh>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial
              map={glassTex}
              emissive={nightLit ? '#fef08a' : '#000000'}
              emissiveMap={nightLit ? glassTex : undefined}
              emissiveIntensity={nightLit ? 0.65 : 0}
              roughness={0.25}
              metalness={0.35}
            />
          </mesh>
          {/* Rooftop Red Aviation Beacon */}
          <mesh position={[0, h * 0.5 + 1.2, 0]}>
            <cylinderGeometry args={[0.16, 0.24, 2.4, 6]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
          <mesh position={[0, h * 0.5 + 2.5, 0]}>
            <sphereGeometry args={[0.42, 8, 8]} />
            <meshStandardMaterial
              color="#ef4444"
              emissive="#ef4444"
              emissiveIntensity={Math.sin(frame * 0.14 + i) > 0 ? 2.4 : 0.4}
            />
          </mesh>
        </group>
      ))}

      {/* Iconic Distant Glowing Ferris Wheel Silhouette */}
      <group position={[-15, 22, -60]} rotation={[0, 0.22, 0]}>
        <mesh rotation={[0, 0, frame * 0.008]}>
          <torusGeometry args={[12, 0.45, 8, 32]} />
          <meshStandardMaterial
            color="#f472b6"
            emissive="#ec4899"
            emissiveIntensity={nightLit ? 1.8 : 0.55}
          />
        </mesh>
        <mesh position={[-4.5, -9, 0]} rotation={[0, 0, -0.25]}>
          <cylinderGeometry args={[0.35, 0.55, 20, 8]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[4.5, -9, 0]} rotation={[0, 0, 0.25]}>
          <cylinderGeometry args={[0.35, 0.55, 20, 8]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
      </group>

      {/* Distant Construction Crane */}
      <group position={[34, 0, -58]}>
        <mesh position={[0, 22, 0]}>
          <boxGeometry args={[1.4, 44, 1.4]} />
          <meshStandardMaterial color="#eab308" roughness={0.6} />
        </mesh>
        <mesh position={[-7, 43, 0]}>
          <boxGeometry args={[22, 1.2, 1.2]} />
          <meshStandardMaterial color="#eab308" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
};

export interface LivingMetropolisV23Props {
  frame: number;
  atmosphere?: MetropolisAtmosphereV23;
  withLighting?: boolean;
}

/**
 * Engine V23.5 Default Living Metropolis Outdoor World:
 * Eliminates "empty stage" backgrounds from EVERY angle with 4 rich depth layers:
 * 1. Hero street & bustling sidewalk cafes, crosswalks, bus stop, traffic lights, parked cars & Edison lights
 * 2. Multi-story varied brick/plaster/timber neighborhood blocks with AC units, flower boxes & water towers
 * 3. 360° towering glass skyscraper skyline, Ferris wheel & crane
 * 4. Two-way cross-avenue traffic, 10 zero-treadmill pedestrians, soaring birds & 4 atmosphere modes!
 */
export const LivingMetropolisV23: React.FC<LivingMetropolisV23Props> = ({
  frame,
  atmosphere = 'sunnyMetropolis',
  withLighting = true,
}) => {
  const isNight = atmosphere === 'cyberNeonNight';
  const isRain = atmosphere === 'rainyGlossyStreet';
  const isLightsOn = isNight || isRain || atmosphere === 'goldenHourCity';
  const t = frame / 60;

  const asphaltTex = useMemo(() => getCityAsphaltTexV23(isRain), [isRain]);
  const sidewalkTex = useMemo(() => getSidewalkPaverTexV23(), []);
  const billboardTex = useMemo(
    () => getBillboardTexV23('CITY EXPRESS', 'OPEN 24 HOURS', '#0f172a', '#facc15'),
    [],
  );

  // Traffic light phase cycle (green -> yellow -> red)
  const sigPhase = Math.floor(t * 0.4) % 3;

  return (
    <group>
      {withLighting && <CinemaLightingV23 preset={ATMO_TO_LIGHTING[atmosphere]} shadowBounds={42} />}

      {/* Base City Ground Plane */}
      <mesh position={[0, -0.02, -16]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[240, 240]} />
        <meshStandardMaterial color={isNight ? '#111827' : '#3f7d44'} roughness={0.9} />
      </mesh>

      {/* Main North-South Hero Boulevard Asphalt + Cross-Avenue Asphalt */}
      <mesh position={[0, 0.015, -10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10.4, 120]} />
        <meshPhysicalMaterial
          map={asphaltTex}
          roughness={isRain ? 0.16 : 0.84}
          clearcoat={isRain ? 0.85 : 0}
        />
      </mesh>
      <mesh position={[0, 0.018, -22.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[130, 9.6]} />
        <meshPhysicalMaterial
          map={asphaltTex}
          roughness={isRain ? 0.16 : 0.84}
          clearcoat={isRain ? 0.85 : 0}
        />
      </mesh>

      {/* Glossy Rain Puddles on Road when rainyGlossyStreet */}
      {isRain &&
        [
          [-2.1, -3.5, 1.8],
          [2.4, 4.2, 1.5],
          [-1.2, -11.5, 2.2],
          [2.2, -19.5, 1.9],
        ].map(([px, pz, pr], i) => (
          <mesh key={`pud_${i}`} position={[px, 0.026, pz]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[pr, 20]} />
            <meshPhysicalMaterial color="#1e293b" roughness={0.04} clearcoat={1} metalness={0.25} />
          </mesh>
        ))}

      {/* Dashed Center Lane Markings + Zebra Crosswalks */}
      {[-34, -28, -14, -8, -2, 4, 10, 16].map((dz, i) => (
        <mesh key={i} position={[0, 0.028, dz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.24, 2.6]} />
          <meshStandardMaterial color="#facc15" roughness={0.7} />
        </mesh>
      ))}
      {[-3.6, -2.2, -0.8, 0.6, 2.0, 3.4].map((cx, i) => (
        <React.Fragment key={`zw_${i}`}>
          <mesh position={[cx, 0.03, 1.8]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.72, 2.4]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.72} />
          </mesh>
          <mesh position={[cx, 0.03, -15.6]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.72, 2.4]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.72} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Interlocking Stone Sidewalks on Both Sides & Cross-Avenue */}
      {[-6.9, 6.9].map((sx, i) => (
        <mesh key={`sw_${i}`} position={[sx, 0.08, -10]} receiveShadow>
          <boxGeometry args={[3.4, 0.16, 120]} />
          <meshStandardMaterial map={sidewalkTex} roughness={0.78} />
        </mesh>
      ))}
      <mesh position={[0, 0.085, -28.0]} receiveShadow>
        <boxGeometry args={[130, 0.16, 3.2]} />
        <meshStandardMaterial map={sidewalkTex} roughness={0.78} />
      </mesh>

      {/* Street Furniture: Animated Traffic Lights, Bus Stop + Billboard, Streetlamps, Hydrants & Curb-Parked Cars */}
      {[-6.0, 6.0].map((lx, si) => (
        <group key={`tl_${si}`} position={[lx, 0, -16.8]}>
          <mesh position={[0, 3.1, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.15, 6.2, 10]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, 5.2, 0]}>
            <boxGeometry args={[0.52, 1.45, 0.52]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          {[
            {y: 5.62, col: '#ef4444', on: sigPhase === 2},
            {y: 5.2, col: '#facc15', on: sigPhase === 1},
            {y: 4.78, col: '#22c55e', on: sigPhase === 0},
          ].map((bulb, bi) => (
            <mesh key={bi} position={[0, bulb.y, 0.28]}>
              <sphereGeometry args={[0.14, 10, 8]} />
              <meshStandardMaterial
                color={bulb.col}
                emissive={bulb.col}
                emissiveIntensity={bulb.on ? 2.4 : 0.15}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Bus Stop Shelter + Glowing City Billboard */}
      <group position={[-7.2, 0, -1.2]}>
        <mesh position={[0, 1.6, 0]} castShadow>
          <boxGeometry args={[0.2, 3.2, 3.8]} />
          <meshPhysicalMaterial color="#38bdf8" roughness={0.1} transparent opacity={0.45} />
        </mesh>
        <mesh position={[0.9, 3.25, 0]} castShadow>
          <boxGeometry args={[2.1, 0.16, 4.1]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} />
        </mesh>
        <mesh position={[0.12, 1.75, 2.05]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.6, 2.4]} />
          <meshStandardMaterial
            map={billboardTex}
            emissive="#ffffff"
            emissiveMap={billboardTex}
            emissiveIntensity={isLightsOn ? 0.55 : 0.15}
          />
        </mesh>
      </group>

      {/* Streetlamps, Fire Hydrants & Overhead Warm Edison String Lights */}
      {[-12, -2, 8].map((lz, i) => (
        <React.Fragment key={`lamp_${i}`}>
          {[-6.2, 6.2].map((lx, si) => (
            <group key={si} position={[lx, 0, lz]}>
              <mesh position={[0, 2.9, 0]} castShadow>
                <cylinderGeometry args={[0.1, 0.14, 5.8, 10]} />
                <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
              </mesh>
              <mesh position={[lx < 0 ? 0.45 : -0.45, 5.8, 0]}>
                <sphereGeometry args={[0.3, 12, 10]} />
                <meshStandardMaterial
                  color="#fffbeb"
                  emissive="#fde047"
                  emissiveIntensity={isLightsOn ? 2.1 : 1.1}
                />
              </mesh>
            </group>
          ))}
          {/* Overhead String Light Cable + Warm Bulbs spanning street */}
          <mesh position={[0, 6.1, lz]}>
            <boxGeometry args={[12.4, 0.04, 0.04]} />
            <meshBasicMaterial color="#1e293b" />
          </mesh>
          {[-4.2, -2.1, 0, 2.1, 4.2].map((bx, bi) => (
            <mesh key={bi} position={[bx, 5.95, lz]}>
              <sphereGeometry args={[0.11, 8, 8]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#facc15"
                emissiveIntensity={isLightsOn ? 2.0 : 0.9}
              />
            </mesh>
          ))}
        </React.Fragment>
      ))}

      {/* Curbside Fire Hydrants & Parked Cars */}
      <mesh position={[5.9, 0.42, 4.5]} castShadow>
        <cylinderGeometry args={[0.18, 0.22, 0.85, 10]} />
        <meshStandardMaterial color="#dc2626" roughness={0.4} />
      </mesh>
      <CityVehicleV23
        kind="sedan"
        color="#3b82f6"
        position={[4.0, 0, 12.2]}
        rotationY={Math.PI}
        lightsOn={isLightsOn}
      />

      {/* Layer 2: Multi-Story Varied Neighborhood Buildings */}
      {NEIGHBORHOOD_BLOCKS.map((b, i) => (
        <MultiStoryShopBuildingV23 key={i} spec={b} nightLit={isNight || isRain} frame={frame} />
      ))}

      {/* Layer 3: 360° Towering Skyscrapers + Ferris Wheel + Crane */}
      <DistantSkylineV23 frame={frame} nightLit={isNight} />

      {/* Layer 4: High-Altitude Drifting Puffy Clouds (kept cleanly above skyscraper silhouettes!) */}
      {[
        [-38, 68, -112, 8.5],
        [10, 74, -124, 10.2],
        [48, 66, -108, 7.8],
      ].map(([cx, cy, cz, cs], i) => (
        <group key={`cld_${i}`} position={[((cx + t * 1.1 + 80) % 160) - 80, cy, cz]} scale={[1.8, 0.55, 1.0]}>
          <mesh>
            <sphereGeometry args={[cs, 14, 12]} />
            <meshStandardMaterial color={isNight ? '#1e293b' : '#ffffff'} roughness={0.95} />
          </mesh>
          <mesh position={[cs * 0.75, -0.5, 0]}>
            <sphereGeometry args={[cs * 0.72, 12, 10]} />
            <meshStandardMaterial color={isNight ? '#1e293b' : '#ffffff'} roughness={0.95} />
          </mesh>
        </group>
      ))}

      {/* Live Flowing Traffic, Zero-Treadmill Pedestrians, Birds & Rain */}
      <CityLifeLayerV23 frame={frame} lightsOn={isLightsOn} showRain={isRain} />
    </group>
  );
};
