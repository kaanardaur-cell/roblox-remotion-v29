import React, {useMemo} from 'react';
import {
  RealisticLightingV19,
  type RealisticLightingPresetV19,
} from '../lighting/RealisticLightingV19';
import {
  getHerringboneBrickPBR,
  getLinearContactAOTex,
  getPhotorealAsphaltPBR,
} from '../lighting/RealisticMaterialsV19';
import {FloatingMotesV20, VolumetricGodRaysV20} from '../lighting/CinemaLightingV20';
import {CinematicRainV20} from '../vfx/CinemaVFXV20';
import {PhotorealSkyDomeV19, type PhotorealSkyMoodV19} from './PhotorealSkyDomeV19';
import {
  ArchitecturalBuildingV19,
  DetailedModernSedanV19,
  evalMountainHeightV19,
  RealisticPineTreeV19,
  SculptedMountainRangeV19,
} from './RealisticWorldAssetsV19';
import {ArtisticPlazaBench3D, ArtisticStreetLamp3D} from './ArtisticWorldAssetsV13';
import {
  FallingNatureParticlesV21,
  FireHydrantV21,
  FlowerPlanterBoxV21,
  OverheadBistroStringLightsV21,
  ReflectiveRainPuddlesV21,
  RetroVendingMachineV21,
  SidewalkCafePatioV21,
  SoaringBirdsFlockV21,
  TrafficLightV21,
  WindTreeV21,
} from './LivingWorldPropsV21';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';

export type LivingTownThemeV21 =
  | 'pixarMorning'
  | 'goldenSunset'
  | 'neonRainNight'
  | 'cherryBlossomSpring'
  | 'winterCozy';

export interface LivingTownWorldV21Props {
  frame: number;
  theme?: LivingTownThemeV21;
  /** Render distant moving two-way boulevard cars & parked curb sedans */
  showTraffic?: boolean;
  /** Render live distant background pedestrians physically strolling along far sidewalks */
  showAmbientPedestrians?: boolean;
  /** Render overhead warm Edison cafe string lights spanning the boulevard */
  showStringLights?: boolean;
}

/**
 * Engine V21 ULTRA-LIVE Cinema Town World:
 * Built from the ground up for maximum life, detail, and Pixar/Roblox Future-Lighting immersion:
 * - Wind-swaying multi-layered sidewalk trees (`WindTreeV21`) + drifting sakura petals / pollen / snow
 * - Cozy sidewalk cafe patios with steaming espresso cups, glowing lanterns & bobbing striped umbrellas
 * - Animated 3-lens traffic lights, retro illuminated vending machine, fire hydrants, zebra crosswalk & flower planters
 * - Overhead catenary warm Edison bistro string lights + volumetric sun shafts (`VolumetricGodRaysV20`)
 * - Animated flock of 3D soaring birds + two-way distant boulevard cars + physically walking far-sidewalk townsfolk
 * - Wet clearcoat reflective rain puddles + 3D cinematic rain streaks on `neonRainNight`!
 */
export const LivingTownWorldV21: React.FC<LivingTownWorldV21Props> = ({
  frame,
  theme = 'pixarMorning',
  showTraffic = true,
  showAmbientPedestrians = true,
  showStringLights = true,
}) => {
  const isNight = theme === 'neonRainNight';
  const isWinter = theme === 'winterCozy';
  const isGolden = theme === 'goldenSunset';
  const isSakura = theme === 'cherryBlossomSpring';

  const lightPreset: RealisticLightingPresetV19 = isNight
    ? 'cinematicNight'
    : isWinter
      ? 'winterAlpineDay'
      : isGolden
        ? 'goldenHour'
        : 'alpineCrispDay';

  const skyMood: PhotorealSkyMoodV19 = lightPreset;
  const mountainMode = isNight
    ? 'nightAlpine'
    : isWinter
      ? 'winterSnow'
      : isGolden
        ? 'goldenValley'
        : 'alpineGreen';

  const treeVariant: 'emerald' | 'sakura' | 'autumn' | 'winter' = isSakura
    ? 'sakura'
    : isGolden
      ? 'autumn'
      : isWinter
        ? 'winter'
        : 'emerald';

  const asphalt = useMemo(() => getPhotorealAsphaltPBR(4, 14, isNight), [isNight]);
  const crossAsphalt = useMemo(() => getPhotorealAsphaltPBR(14, 3, isNight), [isNight]);
  const herringbone = useMemo(
    () => getHerringboneBrickPBR(12, 14, isWinter ? '#cbd5e1' : isGolden ? '#d6c3b4' : '#c5ccd4'),
    [isWinter, isGolden],
  );
  const aoTex = useMemo(() => getLinearContactAOTex(), []);

  // Two-way smooth distant cross-avenue boulevard traffic!
  const car1X = ((frame * 0.14 + 26) % 76) - 38;
  const car2X = 38 - ((frame * 0.11 + 12) % 76);

  // Far-sidewalk ambient strolling pedestrians (strictly outside main stage X = ±7.2 & far Z, ZERO treadmill walking!)
  const t = frame / 60;
  const ped1Z = -22 + ((t * 2.4) % 18); // Walks south along far-left sidewalk x = -7.2
  const ped2Z = -4 - ((t * 2.1) % 18);  // Walks north along far-right sidewalk x = +7.2

  const pineCoords: Array<[number, number, number, number]> = [
    [-26, -39, 1.7, 1.1],
    [-18, -42, 1.65, 2.2],
    [-11, -46, 1.8, 0.7],
    [-3, -52, 1.95, 1.6],
    [6, -50, 1.85, 2.5],
    [14, -44, 1.75, 1.9],
    [22, -40, 1.8, 2.8],
    [-31, -50, 2.05, 1.3],
    [29, -46, 1.95, 0.5],
    [-16, -62, 2.2, 2.4],
    [10, -64, 2.15, 0.9],
  ];
  const pineTrees: Array<[number, number, number, number, number]> = pineCoords.map(
    ([tx, tz, ts, tr]) => [tx, Math.max(0, evalMountainHeightV19(tx, tz)), tz, ts, tr],
  );

  return (
    <group>
      <RealisticLightingV19 preset={lightPreset} />
      {/* Warm Pixar streetlamp key fill on Night mode so hero faces glow warmly against the deep blue rain! */}
      {isNight && (
        <pointLight
          position={[0.5, 5.4, 4.6]}
          color="#ffe4b5"
          intensity={26}
          distance={20}
          decay={1.6}
        />
      )}
      <PhotorealSkyDomeV19 mood={skyMood} />
      <SculptedMountainRangeV19 mode={mountainMode} />

      {/* Living Sky: Flock of 3D Soaring Birds (day/sunset/spring!) */}
      {!isNight && <SoaringBirdsFlockV21 frame={frame} yBase={15.8} />}

      {/* Central Herringbone Interlocking Brick Plaza & Sidewalks */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -8]} receiveShadow>
        <planeGeometry args={[54, 64]} />
        <meshStandardMaterial
          map={herringbone.map}
          bumpMap={herringbone.bumpMap}
          bumpScale={0.06}
          roughness={isNight ? 0.36 : 0.82}
        />
      </mesh>

      {/* Main Photographic Aggregate Asphalt Boulevard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, -8]} receiveShadow>
        <planeGeometry args={[10.4, 64]} />
        <meshStandardMaterial
          map={asphalt.map}
          bumpMap={asphalt.bumpMap}
          bumpScale={0.075}
          roughness={isNight ? 0.3 : 0.88}
        />
      </mesh>
      {/* Cross Street Asphalt Avenue */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.017, -18]} receiveShadow>
        <planeGeometry args={[58, 8.4]} />
        <meshStandardMaterial
          map={crossAsphalt.map}
          bumpMap={crossAsphalt.bumpMap}
          bumpScale={0.075}
          roughness={isNight ? 0.3 : 0.88}
        />
      </mesh>

      {/* Crisp Road Center Dashes + Bold White Zebra Crosswalk at Intersection! */}
      {[-28, -24, -8, -2, 4, 10, 16].map((dz, idx) => (
        <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, dz]} receiveShadow>
          <planeGeometry args={[0.18, 2.5]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.82} />
        </mesh>
      ))}
      {[-3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9].map((zx, idx) => (
        <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={[zx, 0.024, -12.6]} receiveShadow>
          <planeGeometry args={[0.68, 2.6]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.78} />
        </mesh>
      ))}

      {/* Wet Glossy Mirror Rain Puddles on Neon Night (or subtle morning dew on spring!) */}
      {(isNight || isSakura) && <ReflectiveRainPuddlesV21 opacity={isNight ? 0.82 : 0.34} />}

      {/* Raised Concrete Sidewalk Curbs + Ground Contact AO Strips */}
      {[-5.38, 5.38].map((cx, sideIdx) => (
        <group key={sideIdx}>
          <mesh position={[cx, 0.11, 2.5]} castShadow receiveShadow>
            <boxGeometry args={[0.38, 0.22, 31]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.84} />
          </mesh>
          <mesh position={[cx, 0.11, -30]} castShadow receiveShadow>
            <boxGeometry args={[0.38, 0.22, 16]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.84} />
          </mesh>
          <mesh
            position={[cx + (sideIdx === 0 ? 0.55 : -0.55), 0.024, 2.5]}
            rotation={[-Math.PI / 2, 0, sideIdx === 0 ? Math.PI / 2 : -Math.PI / 2]}
          >
            <planeGeometry args={[31, 0.85]} />
            <meshBasicMaterial map={aoTex} transparent depthWrite={false} />
          </mesh>
        </group>
      ))}

      {/* Architectural Buildings Framing Both Sides & Closing the Horizon Vista */}
      <ArchitecturalBuildingV19
        position={[-13.0, 0, -2.5]}
        rotation={[0, Math.PI / 2, 0]}
        width={11.5}
        height={6.8}
        depth={9.0}
        wallColor={isWinter ? '#eef2f6' : '#f7f1e6'}
        roofColor={isGolden ? '#7c3f2c' : '#576473'}
        style="gabledHouse"
        isNight={isNight || isGolden}
      />
      <ArchitecturalBuildingV19
        position={[13.0, 0, -3.5]}
        rotation={[0, -Math.PI / 2, 0]}
        width={11.8}
        height={11.8}
        depth={8.8}
        wallColor={isWinter ? '#e8edf2' : '#f2f4f8'}
        roofColor="#64748b"
        awningColor={isSakura ? '#ec4899' : isGolden ? '#d97706' : '#2563eb'}
        signText="ARTISAN BAKERY"
        style="mainStreet"
        isNight={isNight || isGolden}
      />
      <ArchitecturalBuildingV19
        position={[-13.8, 0, -27.5]}
        rotation={[0, 0.25, 0]}
        width={12.0}
        height={7.2}
        depth={9.5}
        wallColor="#ebeef3"
        roofColor="#6b7785"
        signText="STUDIO WORKSHOP"
        style="workshopArch"
        isNight={isNight || isGolden}
      />
      <ArchitecturalBuildingV19
        position={[0.5, 0, -32.8]}
        rotation={[0, 0, 0]}
        width={16.0}
        height={13.4}
        depth={9.5}
        wallColor={isWinter ? '#dde5ef' : '#e6dfd3'}
        roofColor="#475569"
        awningColor={isSakura ? '#db2777' : '#0284c7'}
        signText="GRAND CENTRAL"
        style="mainStreet"
        isNight={isNight || isGolden}
      />
      <ArchitecturalBuildingV19
        position={[14.4, 0, -26.5]}
        rotation={[0, -0.32, 0]}
        width={10.8}
        height={6.8}
        depth={8.8}
        wallColor="#f6efe4"
        roofColor="#64748b"
        signText="ROASTERY CAFE"
        style="gabledHouse"
        isNight={isNight || isGolden}
      />
      <ArchitecturalBuildingV19
        position={[-13.4, 0, 11.5]}
        rotation={[0, Math.PI / 2, 0]}
        width={10.5}
        height={10.4}
        depth={8.5}
        wallColor="#eef2f6"
        roofColor="#64748b"
        awningColor="#2563eb"
        signText="CORNER MARKET"
        style="mainStreet"
        isNight={isNight || isGolden}
      />
      <ArchitecturalBuildingV19
        position={[13.4, 0, 11.5]}
        rotation={[0, -Math.PI / 2, 0]}
        width={10.5}
        height={6.6}
        depth={8.5}
        wallColor="#f7f3ec"
        roofColor="#5e6b7a"
        style="gabledHouse"
        isNight={isNight || isGolden}
      />

      {/* Engine V21 Wind-Swaying Sidewalk Trees framing the boulevard (clear of road!) */}
      <WindTreeV21 frame={frame} position={[-6.9, 0, -9.8]} scale={1.12} seed={1} variant={treeVariant} />
      <WindTreeV21 frame={frame} position={[6.9, 0, -9.8]} scale={1.18} seed={2} variant={treeVariant} />
      <WindTreeV21 frame={frame} position={[-7.1, 0, 5.2]} scale={1.08} seed={3} variant={treeVariant} />
      <WindTreeV21 frame={frame} position={[7.1, 0, 5.2]} scale={1.14} seed={4} variant={treeVariant} />
      <WindTreeV21 frame={frame} position={[-8.8, 0, -23.5]} scale={1.32} seed={5} variant={treeVariant} />
      <WindTreeV21 frame={frame} position={[8.8, 0, -23.5]} scale={1.28} seed={6} variant={treeVariant} />

      {/* Engine V21 Cozy Sidewalk Cafe Patios with Steaming Espresso & Bobbing Umbrellas! */}
      <SidewalkCafePatioV21
        frame={frame}
        position={[7.2, 0, -3.2]}
        rotationY={-0.35}
        umbrellaColor={isSakura ? '#ec4899' : '#dc2626'}
        isNight={isNight || isGolden}
      />
      <SidewalkCafePatioV21
        frame={frame}
        position={[-7.2, 0, -1.6]}
        rotationY={0.4}
        umbrellaColor={isGolden ? '#d97706' : '#0284c7'}
        isNight={isNight || isGolden}
      />

      {/* Animated Traffic Light, Retro Glowing Vending Machine, Fire Hydrant, Flower Planters & Streetlamps */}
      <TrafficLightV21 frame={frame} position={[5.9, 0, -13.2]} rotationY={-0.25} />
      <RetroVendingMachineV21
        position={[-7.6, 0, 1.8]}
        rotationY={Math.PI / 2}
        accentColor="#e11d48"
        isNight={isNight || isGolden}
      />
      <FireHydrantV21 position={[5.95, 0, 1.4]} />
      <FlowerPlanterBoxV21 frame={frame} position={[-6.4, 0, -5.8]} rotationY={Math.PI / 2} />
      <FlowerPlanterBoxV21 frame={frame} position={[6.4, 0, -6.4]} rotationY={-Math.PI / 2} />
      <FlowerPlanterBoxV21 frame={frame} position={[-6.4, 0, 8.6]} rotationY={Math.PI / 2} />

      {/* Overhead Warm Bistro Edison String Lights spanning high across the boulevard */}
      {showStringLights && (
        <OverheadBistroStringLightsV21 frame={frame} isNight={isNight || isGolden} />
      )}

      {/* Classic Streetlamps & Benches along the promenade */}
      <ArtisticStreetLamp3D position={[-6.1, 0, -13.2]} isNight={isNight || isGolden} />
      <ArtisticStreetLamp3D position={[6.1, 0, 8.8]} isNight={isNight || isGolden} />
      <ArtisticStreetLamp3D position={[-6.1, 0, 8.8]} isNight={isNight || isGolden} />
      <ArtisticPlazaBench3D position={[7.4, 0, 2.2]} rotation={[0, -Math.PI / 2, 0]} />

      {/* Two-Way Smooth Moving Cross-Street Cars & Curb Sedans */}
      {showTraffic && (
        <>
          <DetailedModernSedanV19
            position={[car1X, 0, -16.4]}
            rotationY={Math.PI / 2}
            bodyColor="#334155"
            headlightsOn={isNight || isGolden}
          />
          <DetailedModernSedanV19
            position={[car2X, 0, -19.8]}
            rotationY={-Math.PI / 2}
            bodyColor={isSakura ? '#be185d' : '#1d4ed8'}
            headlightsOn={isNight || isGolden}
          />
        </>
      )}

      {/* Living Background Pedestrians physically walking along far sidewalks (zero treadmill, zero main-road clutter!) */}
      {showAmbientPedestrians && (
        <>
          <ModernRobloxCharacter
            outfitPreset="cozyCardigan"
            headwear="bucketHat"
            primaryColor="#0d9488"
            secondaryColor="#1e293b"
            accentColor="#f59e0b"
            position={[-7.2, 0, ped1Z]}
            rotation={[0, 0, 0]}
            pose="walk"
            autoGaitDistance={t * 2.4}
            autoGaitSpeed={2.4}
            mood="happy"
            phaseOffset={0.4}
          />
          <ModernRobloxCharacter
            outfitPreset="streetHoodie"
            headwear="backwardsCap"
            primaryColor="#6366f1"
            secondaryColor="#18181b"
            accentColor="#38bdf8"
            position={[7.4, 0, ped2Z]}
            rotation={[0, Math.PI, 0]}
            pose="walk"
            autoGaitDistance={t * 2.1}
            autoGaitSpeed={2.1}
            mood="chill"
            phaseOffset={1.9}
          />
        </>
      )}

      {/* Distant Mountain Ridge Evergreen Pines */}
      {pineTrees.map(([tx, ty, tz, ts, tr], idx) => (
        <RealisticPineTreeV19
          key={idx}
          position={[tx, ty, tz]}
          scale={ts}
          rotationY={tr}
          snowDusted={isWinter}
        />
      ))}

      {/* Atmospheric Living Particles: Sakura Petals / Golden Leaves / Winter Snow / Sunlit Pollen / Rain */}
      {isNight ? (
        <CinematicRainV20 frame={frame} count={140} color="#93c5fd" />
      ) : (
        <FallingNatureParticlesV21
          frame={frame}
          mode={isSakura ? 'sakura' : isGolden ? 'leaves' : isWinter ? 'snow' : 'pollen'}
          count={isSakura || isWinter ? 78 : 54}
        />
      )}

      {/* Volumetric Sun Shafts & Shimmering Dust Motes */}
      {(isGolden || theme === 'pixarMorning' || isSakura) && (
        <VolumetricGodRaysV20
          frame={frame}
          position={[isGolden ? 8 : 5, 13, -12]}
          rotation={[0.25, 0, isGolden ? -0.42 : -0.26]}
          color={isGolden ? '#ffd280' : isSakura ? '#ffe4e6' : '#fffbeb'}
          opacity={isGolden ? 0.24 : 0.14}
          count={3}
        />
      )}
      <FloatingMotesV20
        frame={frame}
        count={48}
        color={isNight ? '#38bdf8' : isSakura ? '#fbcfe8' : '#fef08a'}
        size={0.055}
      />
    </group>
  );
};
