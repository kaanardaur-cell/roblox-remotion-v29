import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {ModernRobloxCharacter, type ModernOutfitPreset, type ModernHeadwearPreset} from '../components/ModernRobloxCharacter';
import type {PoseName} from '../animation/poses';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {
  CameraDrone3D,
  CreatorBillboard3D,
  GoldenSportsCar3D,
  RingLightTripod3D,
  SelfieStickPhone3D,
  CashStack3D,
} from '../props/CreatorMetaProps3D';

export type CreatorMetropolisMode = 'boulevard' | 'penthouse';

export interface CreatorTownMetropolis3DProps {
  mode?: CreatorMetropolisMode;
  mood?: 'day' | 'sunset';
  /** When true (Act 3 Paradox Explosion), ALL skyline billboards hijack to 1B+ VIEWS! */
  hijacked?: boolean;
  /** Render the bustling crowd of 10+ animated V12 filming citizens & cruising cars */
  showLivingCrowd?: boolean;
  /** Hide center boulevard actors when a specific hero scene takes center stage */
  clearCenterRadius?: number;
}

interface SkyscraperSpec {
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  color: string;
  trim: string;
  glass?: boolean;
}

const CITY_BUILDINGS: SkyscraperSpec[] = [
  // Left avenue skyline (x < -12)
  {x: -17, z: -26, w: 9, h: 24, d: 9, color: '#93c5fd', trim: '#1d4ed8', glass: true},
  {x: -16, z: -12, w: 8.5, h: 17, d: 8.5, color: '#fde68a', trim: '#d97706'},
  {x: -17, z: 2, w: 9, h: 20, d: 9, color: '#f9a8d4', trim: '#db2777'},
  {x: -16, z: 16, w: 8.5, h: 15, d: 8.5, color: '#a7f3d0', trim: '#059669'},
  {x: -29, z: -18, w: 10, h: 32, d: 10, color: '#c4b5fd', trim: '#6d28d9', glass: true},
  {x: -28, z: 8, w: 10, h: 26, d: 10, color: '#bae6fd', trim: '#0284c7', glass: true},
  // Right avenue skyline (x > +12)
  {x: 17, z: -26, w: 9, h: 26, d: 9, color: '#fca5a5', trim: '#dc2626'},
  {x: 16, z: -12, w: 8.5, h: 18, d: 8.5, color: '#bfdbfe', trim: '#2563eb', glass: true},
  {x: 17, z: 2, w: 9, h: 22, d: 9, color: '#fed7aa', trim: '#ea580c'},
  {x: 16, z: 16, w: 8.5, h: 16, d: 8.5, color: '#ddd6fe', trim: '#7c3aed'},
  {x: 29, z: -18, w: 10, h: 34, d: 10, color: '#99f6e4', trim: '#0d9488', glass: true},
  {x: 28, z: 8, w: 10, h: 28, d: 10, color: '#fef08a', trim: '#ca8a04'},
  // Grand rear horizon towers (z < -34)
  {x: -9, z: -40, w: 11, h: 38, d: 10, color: '#60a5fa', trim: '#1e40af', glass: true},
  {x: 4, z: -42, w: 12, h: 42, d: 11, color: '#f472b6', trim: '#9d174d', glass: true},
  {x: 18, z: -40, w: 11, h: 35, d: 10, color: '#34d399', trim: '#065f46', glass: true},
  {x: -24, z: -40, w: 12, h: 30, d: 10, color: '#fbbf24', trim: '#92400e'},
];

const MetropolisTower: React.FC<SkyscraperSpec & {isSunset: boolean}> = ({
  x,
  z,
  w,
  h,
  d,
  color,
  trim,
  glass,
  isSunset,
}) => {
  const rows = Math.max(3, Math.min(8, Math.floor(h / 4.2)));
  const cols = Math.max(2, Math.min(4, Math.floor(w / 2.6)));
  const winColor = isSunset ? '#fef08a' : '#e0f2fe';

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          color={color}
          roughness={glass ? 0.25 : 0.65}
          metalness={glass ? 0.35 : 0.05}
        />
      </mesh>
      {/* Roof parapet trim */}
      <mesh position={[0, h + 0.35, 0]}>
        <boxGeometry args={[w + 0.4, 0.7, d + 0.4]} />
        <meshStandardMaterial color={trim} roughness={0.45} />
      </mesh>
      {/* Glowing window bands on front + inner avenue faces */}
      {Array.from({length: rows}, (_, r) => {
        const wy = 4.2 + r * ((h - 5.5) / rows);
        return Array.from({length: cols}, (_, c) => {
          const wx = ((c + 0.5) / cols - 0.5) * (w * 0.78);
          return (
            <mesh key={`${r}_${c}`} position={[wx, wy, d / 2 + 0.06]}>
              <planeGeometry args={[1.25, 1.65]} />
              <meshStandardMaterial
                color={winColor}
                emissive={isSunset ? '#f59e0b' : '#bae6fd'}
                emissiveIntensity={isSunset ? 1.15 : 0.25}
              />
            </mesh>
          );
        });
      })}
    </group>
  );
};

interface CrowdCitizenSpec {
  id: string;
  baseX: number;
  baseZ: number;
  rotY: number;
  outfit: ModernOutfitPreset;
  headwear: ModernHeadwearPreset;
  primary: string;
  pose: PoseName;
  walkAmpZ?: number;
  propType?: 'selfie' | 'cash' | 'none';
  phase: number;
}

const LIVING_CROWD: CrowdCitizenSpec[] = [
  {id: 'bg1', baseX: -9.8, baseZ: -16, rotY: 0.7, outfit: 'streetHoodie', headwear: 'headphonesQuiff', primary: '#ec4899', pose: 'filmSelfieV12', propType: 'selfie', phase: 0.2},
  {id: 'bg2', baseX: 9.8, baseZ: -15, rotY: -0.6, outfit: 'varsityJacket', headwear: 'backwardsCap', primary: '#3b82f6', pose: 'countCashBounceV12', propType: 'cash', phase: 1.4},
  {id: 'bg3', baseX: -10.2, baseZ: -5, rotY: 1.1, outfit: 'casualTee', headwear: 'bucketHat', primary: '#f59e0b', pose: 'filmSelfieV12', propType: 'selfie', phase: 2.1},
  {id: 'bg4', baseX: 10.4, baseZ: -4, rotY: -1.2, outfit: 'techWindbreaker', headwear: 'starBeanie', primary: '#10b981', pose: 'crowdCheer', propType: 'none', phase: 0.8},
  {id: 'bg5', baseX: -9.5, baseZ: 7, rotY: 0, outfit: 'cozyCardigan', headwear: 'shortQuiff', primary: '#8b5cf6', pose: 'walk', walkAmpZ: 4.5, propType: 'none', phase: 0.5},
  {id: 'bg6', baseX: 9.6, baseZ: 9, rotY: Math.PI, outfit: 'summerNeon', headwear: 'cap', primary: '#06b6d4', pose: 'walk', walkAmpZ: 4.2, propType: 'none', phase: 2.6},
  {id: 'bg7', baseX: -10.6, baseZ: -24, rotY: 0.5, outfit: 'executiveSuit', headwear: 'messyModern', primary: '#ef4444', pose: 'countCashBounceV12', propType: 'cash', phase: 3.1},
  {id: 'bg8', baseX: 10.5, baseZ: -23, rotY: -0.5, outfit: 'streetHoodie', headwear: 'propellerHat', primary: '#eab308', pose: 'filmSelfieV12', propType: 'selfie', phase: 1.9},
  {id: 'bg9', baseX: -9.6, baseZ: 15, rotY: 0.9, outfit: 'casualTee', headwear: 'catOnHead', primary: '#f43f5e', pose: 'crowdCheer', propType: 'none', phase: 2.9},
  {id: 'bg10', baseX: 9.8, baseZ: 16, rotY: -0.9, outfit: 'varsityJacket', headwear: 'headphonesQuiff', primary: '#6366f1', pose: 'filmSelfieV12', propType: 'selfie', phase: 0.4},
];

/**
 * MASSIVE LIVING CREATOR METROPOLIS (Engine V12):
 * 16 towering pastel/glass buildings, wide 4-lane boulevard, cruising golden sports cars,
 * 4 orbiting camera drones with blinking red REC lights, glowing LED mega-billboards that
 * hijack to "1B+ VIEWS!" in Act 3, 10+ lively background Engine V12 creators filming & cheering,
 * AND a luxury Sunset Sky Penthouse Terrace mode (`mode="penthouse"`) overlooking the skyline!
 */
export const CreatorTownMetropolis3D: React.FC<CreatorTownMetropolis3DProps> = ({
  mode = 'boulevard',
  mood = 'day',
  hijacked = false,
  showLivingCrowd = true,
  clearCenterRadius = 0,
}) => {
  const frame = useCurrentFrame();
  const isSunset = mood === 'sunset';
  const skyColor = isSunset ? '#fb923c' : '#7dd3fc';
  const fogColor = isSunset ? '#fdba74' : '#bae6fd';

  // Deterministic cruising boulevard golden traffic cars
  const car1Z = -32 + ((frame * 0.22) % 64);
  const car2Z = 32 - ((frame * 0.25 + 18) % 64);

  const visibleCrowd = useMemo(() => {
    if (!showLivingCrowd) return [];
    if (clearCenterRadius <= 0) return LIVING_CROWD;
    return LIVING_CROWD.filter(
      (c) => Math.hypot(c.baseX, c.baseZ) > clearCenterRadius,
    );
  }, [showLivingCrowd, clearCenterRadius]);

  if (mode === 'penthouse') {
    return (
      <>
        <color attach="background" args={[skyColor]} />
        <fog attach="fog" args={[fogColor, 34, 115]} />
        <StudioEnvironmentIBL preset="sunsetWarm" />

        {/* Warm Golden-Hour Sunset Lighting */}
        <ambientLight intensity={0.78} color="#ffedd5" />
        <hemisphereLight args={['#fde68a', '#7c2d12', 0.65]} />
        <directionalLight position={[-12, 16, -18]} intensity={1.9} color="#fbbf24" castShadow />
        <directionalLight position={[10, 8, 12]} intensity={0.85} color="#fed7aa" />

        {/* Glowing Sunset Sun Sphere on Horizon */}
        <mesh position={[0, 14, -68]}>
          <sphereGeometry args={[9.5, 24, 24]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>

        {/* Elevated Luxury Glass Penthouse Terrace (y = 0) */}
        <mesh position={[0, -0.5, 0]} receiveShadow>
          <boxGeometry args={[22, 1.0, 20]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.35} metalness={0.08} />
        </mesh>
        {/* Warm Teak Wood Center Deck */}
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[17, 15]} />
          <meshStandardMaterial color="#92400e" roughness={0.72} />
        </mesh>
        {/* Gold-Trimmed Glass Balcony Railings */}
        <mesh position={[0, 0.85, -9.8]}>
          <boxGeometry args={[22, 1.6, 0.14]} />
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.35} roughness={0.1} />
        </mesh>
        <mesh position={[0, 1.68, -9.8]}>
          <boxGeometry args={[22.2, 0.14, 0.22]} />
          <meshStandardMaterial color="#facc15" metalness={0.88} roughness={0.18} />
        </mesh>
        <mesh position={[-10.8, 0.85, 0]}>
          <boxGeometry args={[0.14, 1.6, 20]} />
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.35} roughness={0.1} />
        </mesh>
        <mesh position={[10.8, 0.85, 0]}>
          <boxGeometry args={[0.14, 1.6, 20]} />
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.35} roughness={0.1} />
        </mesh>

        {/* Lower Glowing Creator Metropolis Skyline Surrounding the Penthouse! */}
        <group position={[0, -18, -16]}>
          {CITY_BUILDINGS.map((b, i) => (
            <MetropolisTower key={i} {...b} isSunset />
          ))}
          <CreatorBillboard3D
            position={[4, 46, -40]}
            width={14}
            height={6.5}
            hijacked
          />
          <CreatorBillboard3D
            position={[-17, 29, -24]}
            rotation={[0, 0.35, 0]}
            width={10}
            height={5}
            hijacked
          />
          <CreatorBillboard3D
            position={[17, 30, -24]}
            rotation={[0, -0.35, 0]}
            width={10}
            height={5}
            hijacked
          />
        </group>

        {/* Orbiting Celebration Camera Drones around the Penthouse! */}
        <CameraDrone3D center={[0, 7.2, -3]} orbitRadius={9.2} orbitSpeed={0.022} phase={0.4} scale={1.1} />
        <CameraDrone3D center={[0, 8.6, -5]} orbitRadius={11.5} orbitSpeed={-0.018} phase={2.8} scale={1.0} />
      </>
    );
  }

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[fogColor, 36, 105]} />
      <StudioEnvironmentIBL preset={isSunset ? 'sunsetWarm' : 'dayStudio'} />

      {/* Bright Vibrant Cinema Day/Sunset Lighting */}
      <ambientLight intensity={0.88} color={isSunset ? '#ffedd5' : '#ffffff'} />
      <hemisphereLight args={[skyColor, '#cbd5e1', 0.62]} />
      <directionalLight
        position={[14, 24, 16]}
        intensity={1.55}
        color={isSunset ? '#fde68a' : '#fffbeb'}
        castShadow
      />
      <directionalLight position={[-14, 12, -12]} intensity={0.65} color="#e0f2fe" />

      {/* Giant Ground Plane (Lush Park Grass Outer + Sidewalks + Wide 4-Lane Boulevard) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial color="#86efac" roughness={0.92} />
      </mesh>
      {/* Left & Right Wide Urban Sidewalks */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-10.5, -0.01, -6]} receiveShadow>
        <planeGeometry args={[7.5, 90]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10.5, -0.01, -6]} receiveShadow>
        <planeGeometry args={[7.5, 90]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.85} />
      </mesh>
      {/* Center 4-Lane Asphalt Boulevard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} receiveShadow>
        <planeGeometry args={[13.6, 90]} />
        <meshStandardMaterial color="#334155" roughness={0.88} />
      </mesh>
      {/* Crisp Dashed Center Yellow Divider Stripes */}
      {Array.from({length: 14}, (_, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.012, -36 + i * 5.2]}
        >
          <planeGeometry args={[0.32, 2.5]} />
          <meshBasicMaterial color="#facc15" polygonOffset polygonOffsetFactor={-1} />
        </mesh>
      ))}
      {/* Crosswalk Stripes at z = -8 */}
      {Array.from({length: 7}, (_, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[-5.4 + i * 1.8, 0.012, -8]}
        >
          <planeGeometry args={[0.95, 3.0]} />
          <meshBasicMaterial color="#f8fafc" polygonOffset polygonOffsetFactor={-1} />
        </mesh>
      ))}

      {/* Towering 16-Building Creator Metropolis Skyline */}
      {CITY_BUILDINGS.map((b, i) => (
        <MetropolisTower key={i} {...b} isSunset={isSunset} />
      ))}

      {/* Giant Animated Rooftop & Mid-Skyline LED Mega-Billboards (ALL hijack to 1B+ VIEWS in Act 3!) */}
      <CreatorBillboard3D
        position={[-1.5, 16.5, -34.2]}
        width={15.5}
        height={6.8}
        title="TRENDING #1"
        subtitle="IN THIS TOWN LIVE"
        accent="#38bdf8"
        hijacked={hijacked}
      />
      <CreatorBillboard3D
        position={[4, 45.5, -36]}
        width={15}
        height={7}
        title="100M VIEWS!"
        subtitle="EVERYONE FILMS"
        accent="#f472b6"
        hijacked={hijacked}
      />
      <CreatorBillboard3D
        position={[-16, 20.5, -12]}
        rotation={[0, Math.PI / 2, 0]}
        width={9}
        height={4.5}
        title="50M VIEWS!"
        subtitle="POST DAILY"
        accent="#f472b6"
        hijacked={hijacked}
      />
      <CreatorBillboard3D
        position={[16, 21.5, -12]}
        rotation={[0, -Math.PI / 2, 0]}
        width={9}
        height={4.5}
        title="SUBSCRIBE!"
        subtitle="CREATOR TOWN"
        accent="#4ade80"
        hijacked={hijacked}
      />
      <CreatorBillboard3D
        position={[-17, 27.5, -24]}
        rotation={[0, 0.45, 0]}
        width={10}
        height={4.8}
        title="LIVE NOW"
        subtitle="100M CLUB"
        accent="#facc15"
        hijacked={hijacked}
      />
      <CreatorBillboard3D
        position={[17, 29.5, -24]}
        rotation={[0, -0.45, 0]}
        width={10}
        height={4.8}
        title="VIRAL HIT!"
        subtitle="MILLIONAIRE TOWN"
        accent="#a855f7"
        hijacked={hijacked}
      />

      {/* Sidewalk Trees & Street Ring-Light Filming Stations */}
      {[-22, -10, 4, 16].map((tz, i) => (
        <React.Fragment key={i}>
          <group position={[-12.2, 0, tz]}>
            <mesh position={[0, 1.5, 0]} castShadow>
              <cylinderGeometry args={[0.28, 0.36, 3.0, 8]} />
              <meshStandardMaterial color="#78350f" roughness={0.9} />
            </mesh>
            <mesh position={[0, 3.8, 0]} castShadow>
              <sphereGeometry args={[1.65, 12, 10]} />
              <meshStandardMaterial color="#22c55e" roughness={0.78} />
            </mesh>
          </group>
          <group position={[12.2, 0, tz]}>
            <mesh position={[0, 1.5, 0]} castShadow>
              <cylinderGeometry args={[0.28, 0.36, 3.0, 8]} />
              <meshStandardMaterial color="#78350f" roughness={0.9} />
            </mesh>
            <mesh position={[0, 3.8, 0]} castShadow>
              <sphereGeometry args={[1.65, 12, 10]} />
              <meshStandardMaterial color="#16a34a" roughness={0.78} />
            </mesh>
          </group>
        </React.Fragment>
      ))}

      {/* Street-Corner Ring Lights glowing everywhere across the filming town */}
      <RingLightTripod3D position={[-8.4, 0, -14.5]} rotation={[0, 0.9, 0]} lit />
      <RingLightTripod3D position={[8.4, 0, -13.5]} rotation={[0, -0.8, 0]} lit color="#fef08a" />
      <RingLightTripod3D position={[-8.5, 0, -3.5]} rotation={[0, 1.2, 0]} lit color="#bae6fd" />
      <RingLightTripod3D position={[8.5, 0, 14.5]} rotation={[0, -1.0, 0]} lit color="#f9a8d4" />

      {/* 4 Orbiting Animated 3D Camera Drones Overhead! */}
      <CameraDrone3D center={[0, 9.5, -14]} orbitRadius={9.5} orbitSpeed={0.024} phase={0.3} scale={1.15} />
      <CameraDrone3D center={[-6, 12.2, -4]} orbitRadius={7.5} orbitSpeed={-0.02} phase={1.7} scale={1.0} />
      <CameraDrone3D center={[6, 11.4, 4]} orbitRadius={8.2} orbitSpeed={0.021} phase={3.5} scale={1.05} />
      <CameraDrone3D center={[0, 15.0, -24]} orbitRadius={12.0} orbitSpeed={-0.017} phase={5.1} scale={1.25} />

      {/* Cruising Golden Sports Cars along Outer Traffic Lanes (clear of center hero area!) */}
      {showLivingCrowd && (
        <>
          <GoldenSportsCar3D position={[-4.5, 0, car1Z]} rotation={[0, 0, 0]} scale={0.78} wheelSpin={frame * 0.25} />
          <GoldenSportsCar3D position={[4.5, 0, car2Z]} rotation={[0, Math.PI, 0]} scale={0.78} wheelSpin={frame * 0.25} />
        </>
      )}

      {/* 10+ Lively Engine V12 Background Citizens Filming, Walking & Counting Cash! */}
      {visibleCrowd.map((c) => {
        const walkOffset = c.walkAmpZ ? Math.sin(frame * 0.035 + c.phase) * c.walkAmpZ : 0;
        const walkFacing =
          c.walkAmpZ && Math.cos(frame * 0.035 + c.phase) < 0 ? c.rotY + Math.PI : c.rotY;
        const boneProps =
          c.propType === 'selfie'
            ? {rightHand: <SelfieStickPhone3D screenMode={hijacked ? 'viral' : 'rec'} scale={0.92} />}
            : c.propType === 'cash'
              ? {rightHand: <CashStack3D scale={0.95} />}
              : undefined;

        return (
          <ModernRobloxCharacter
            key={c.id}
            outfitPreset={c.outfit}
            headwear={c.headwear}
            primaryColor={c.primary}
            secondaryColor="#1e293b"
            accentColor="#facc15"
            position={[c.baseX, 0, c.baseZ + walkOffset]}
            rotation={[0, walkFacing, 0]}
            pose={hijacked ? 'shocked' : c.pose}
            mood={hijacked ? 'shocked' : 'happy'}
            phaseOffset={c.phase}
            smoothPhysics
            autoBlink
            boneProps={boneProps}
            rightHandGrip={c.propType === 'selfie' ? 'toolSwing' : c.propType === 'cash' ? 'pointForward' : 'none'}
          />
        );
      })}
    </>
  );
};
