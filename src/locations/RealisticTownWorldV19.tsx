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
import {PhotorealSkyDomeV19, type PhotorealSkyMoodV19} from './PhotorealSkyDomeV19';
import {
  ArchitecturalBuildingV19,
  CarnivalFairStallV19,
  DetailedModernSedanV19,
  evalMountainHeightV19,
  RealisticPineTreeV19,
  SculptedMountainRangeV19,
} from './RealisticWorldAssetsV19';
import {ArtisticPlazaBench3D, ArtisticStreetLamp3D} from './ArtisticWorldAssetsV13';

export type RealisticTownThemeV19 =
  | 'alpineCrisp'
  | 'winterAlpine'
  | 'goldenHour'
  | 'cinematicNight';

export interface RealisticTownWorldV19Props {
  frame: number;
  theme?: RealisticTownThemeV19;
  /** Optional custom parked/driving vehicles */
  showCars?: boolean;
  /** Optional plaza fair stall & overhead pennant strings */
  showFairStall?: boolean;
}

/**
 * Engine V19 Photorealistic Outdoor Town World (Roblox Future-Lighting Aesthetic):
 * - Volumetric GLSL FBM Cumulus Cloud Sky Dome + 4096x4096 soft sunlit shadows & cool sky shadow fill
 * - Vertex-displaced alpine mountain ridges & layered spruce/pine trees (ZERO cartoon spheres!)
 * - Photographic fine-aggregate asphalt road + raised beveled concrete curbs + herringbone brick plaza
 * - Detailed gabled houses, curved workshop arch, recessed porch alcoves & multi-story main street
 * - Sculpted modern sedans parked along the curb + moving distant boulevard traffic!
 */
export const RealisticTownWorldV19: React.FC<RealisticTownWorldV19Props> = ({
  frame,
  theme = 'alpineCrisp',
  showCars = true,
  showFairStall = true,
}) => {
  const isWinter = theme === 'winterAlpine';
  const isNight = theme === 'cinematicNight';

  const lightPreset: RealisticLightingPresetV19 =
    theme === 'winterAlpine'
      ? 'winterAlpineDay'
      : theme === 'goldenHour'
        ? 'goldenHour'
        : theme === 'cinematicNight'
          ? 'cinematicNight'
          : 'alpineCrispDay';

  const skyMood: PhotorealSkyMoodV19 = lightPreset;
  const mountainMode =
    theme === 'winterAlpine'
      ? 'winterSnow'
      : theme === 'goldenHour'
        ? 'goldenValley'
        : theme === 'cinematicNight'
          ? 'nightAlpine'
          : 'alpineGreen';

  const asphalt = useMemo(() => getPhotorealAsphaltPBR(4, 14, isNight), [isNight]);
  const crossAsphalt = useMemo(() => getPhotorealAsphaltPBR(14, 3, isNight), [isNight]);
  const herringbone = useMemo(
    () => getHerringboneBrickPBR(12, 14, isWinter ? '#c6ccd4' : '#bcc2c9'),
    [isWinter],
  );
  const aoTex = useMemo(() => getLinearContactAOTex(), []);

  // Gentle moving background car along cross-avenue (zero distracting clutter)
  const bgCarX = ((frame * 0.12 + 24) % 72) - 36;

  // Forest pine placements snapped dynamically onto exact mountain ridge & town perimeter elevations!
  const pineCoords: Array<[number, number, number, number]> = [
    // Close boulevard & building-gap trees
    [-20, -24, 1.3, 0.3],
    [19, -22, 1.35, 0.8],
    [-21, -8, 1.2, 1.2],
    [20, -6, 1.25, 0.4],
    [-19, 8, 1.2, 2.1],
    [19, 10, 1.15, 0.9],
    // Mid-slope & ridge treeline silhouetting dramatically against the sky & mountains (like dhlhN9yYEGk!)
    [-26, -39, 1.7, 1.1],
    [-18, -42, 1.65, 2.2],
    [-11, -46, 1.8, 0.7],
    [-3, -52, 1.95, 1.6],
    [6, -50, 1.85, 2.5],
    [14, -44, 1.75, 1.9],
    [22, -40, 1.8, 2.8],
    [29, -46, 1.95, 0.5],
    [-31, -50, 2.05, 1.3],
    [-16, -62, 2.2, 2.4],
    [10, -64, 2.15, 0.9],
    [26, -58, 2.2, 1.7],
    [-28, -28, 1.5, 0.6],
    [28, -28, 1.55, 2.0],
  ];
  const pineTrees: Array<[number, number, number, number, number]> = pineCoords.map(
    ([tx, tz, ts, tr]) => [tx, Math.max(0, evalMountainHeightV19(tx, tz)), tz, ts, tr],
  );

  return (
    <group>
      <RealisticLightingV19 preset={lightPreset} />
      <PhotorealSkyDomeV19 mood={skyMood} />
      <SculptedMountainRangeV19 mode={mountainMode} />

      {/* Central Herringbone Interlocking Brick Town Plaza & Sidewalks */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -8]} receiveShadow>
        <planeGeometry args={[52, 62]} />
        <meshStandardMaterial
          map={herringbone.map}
          bumpMap={herringbone.bumpMap}
          bumpScale={0.055}
          roughness={isNight ? 0.45 : 0.84}
        />
      </mesh>

      {/* Main Photographic Aggregate Asphalt Boulevard (Z-axis) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, -8]} receiveShadow>
        <planeGeometry args={[10.4, 62]} />
        <meshStandardMaterial
          map={asphalt.map}
          bumpMap={asphalt.bumpMap}
          bumpScale={0.07}
          roughness={isNight ? 0.38 : 0.9}
        />
      </mesh>
      {/* Cross Street Asphalt Avenue */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.017, -18]} receiveShadow>
        <planeGeometry args={[56, 8.2]} />
        <meshStandardMaterial
          map={crossAsphalt.map}
          bumpMap={crossAsphalt.bumpMap}
          bumpScale={0.07}
          roughness={isNight ? 0.38 : 0.9}
        />
      </mesh>

      {/* Subtle Crisp Road Center Dash Lines */}
      {[-28, -24, -10, -4, 2, 8, 14].map((dz, idx) => (
        <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, dz]} receiveShadow>
          <planeGeometry args={[0.18, 2.6]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.85} />
        </mesh>
      ))}

      {/* Raised Beveled Concrete Sidewalk Curbs + Ground Contact AO Strips */}
      {[-5.38, 5.38].map((cx, sideIdx) => (
        <group key={sideIdx}>
          {/* Curb stone segments before & after intersection */}
          <mesh position={[cx, 0.11, 2.5]} castShadow receiveShadow>
            <boxGeometry args={[0.38, 0.22, 32]} />
            <meshStandardMaterial color="#cbd3dc" roughness={0.85} />
          </mesh>
          <mesh position={[cx, 0.11, -30]} castShadow receiveShadow>
            <boxGeometry args={[0.38, 0.22, 16]} />
            <meshStandardMaterial color="#cbd3dc" roughness={0.85} />
          </mesh>
          {/* Soft dark contact AO strip along curb edge on the asphalt! */}
          <mesh
            position={[cx + (sideIdx === 0 ? 0.55 : -0.55), 0.024, 2.5]}
            rotation={[-Math.PI / 2, 0, sideIdx === 0 ? Math.PI / 2 : -Math.PI / 2]}
          >
            <planeGeometry args={[32, 0.85]} />
            <meshBasicMaterial map={aoTex} transparent depthWrite={false} />
          </mesh>
        </group>
      ))}

      {/* Architectural Buildings Framing Both Sides & Closing the Horizon Vista */}
      {/* Left Foreground: Gabled Crisp Architectural House with Recessed Porch & Stone Planter (Frame 2 inspiration!) */}
      <ArchitecturalBuildingV19
        position={[-12.6, 0, -2.5]}
        rotation={[0, Math.PI / 2, 0]}
        width={11.5}
        height={6.6}
        depth={9.0}
        wallColor={isWinter ? '#eef2f6' : '#f4f1ea'}
        roofColor={isWinter ? '#6c7784' : '#576473'}
        style="gabledHouse"
        isNight={isNight}
      />

      {/* Right Foreground: Multi-Story Main Street Bakery with Striped Awning & Recessed Windows (Frame 4 inspiration!) */}
      <ArchitecturalBuildingV19
        position={[12.8, 0, -3.5]}
        rotation={[0, -Math.PI / 2, 0]}
        width={11.8}
        height={11.5}
        depth={8.8}
        wallColor={isWinter ? '#e8edf2' : '#eef1f6'}
        roofColor="#64748b"
        awningColor={isWinter ? '#475569' : '#2563eb'}
        signText="BAKERY"
        style="mainStreet"
        isNight={isNight}
      />

      {/* Left Mid-Deep: Curved Barrel-Roof Workshop ("WORKSHOP" — Frame 2 inspiration!) */}
      <ArchitecturalBuildingV19
        position={[-13.5, 0, -27.5]}
        rotation={[0, 0.25, 0]}
        width={12.0}
        height={7.2}
        depth={9.5}
        wallColor={isWinter ? '#e5eaf0' : '#ebeef3'}
        roofColor="#6b7785"
        signText="TOWN WORKSHOP"
        style="workshopArch"
        isNight={isNight}
      />

      {/* Center-Back Vista: Grand Multi-Story Main Street Town Block closing the street cleanly! */}
      <ArchitecturalBuildingV19
        position={[0.5, 0, -32.5]}
        rotation={[0, 0, 0]}
        width={15.5}
        height={13.0}
        depth={9.5}
        wallColor={isWinter ? '#e9eef4' : '#f3f4f6'}
        roofColor="#5b6877"
        awningColor={isWinter ? '#334155' : '#0ea5e9'}
        signText="CENTRAL PLAZA"
        style="mainStreet"
        isNight={isNight}
      />

      {/* Right Mid-Deep: Gabled Modern Café House */}
      <ArchitecturalBuildingV19
        position={[14.2, 0, -26.5]}
        rotation={[0, -0.32, 0]}
        width={10.8}
        height={6.8}
        depth={8.8}
        wallColor={isWinter ? '#edf1f6' : '#f5f0e6'}
        roofColor="#64748b"
        signText="CAFE"
        style="gabledHouse"
        isNight={isNight}
      />

      {/* Foreground Flanking Buildings so Wide-Angle Shots Have Zero Empty Void */}
      <ArchitecturalBuildingV19
        position={[-13.2, 0, 11.5]}
        rotation={[0, Math.PI / 2, 0]}
        width={10.5}
        height={10.2}
        depth={8.5}
        wallColor={isWinter ? '#eaeff5' : '#edf1f5'}
        roofColor="#64748b"
        awningColor="#3b82f6"
        signText="MARKET"
        style="mainStreet"
        isNight={isNight}
      />
      <ArchitecturalBuildingV19
        position={[13.2, 0, 11.5]}
        rotation={[0, -Math.PI / 2, 0]}
        width={10.5}
        height={6.4}
        depth={8.5}
        wallColor={isWinter ? '#f1f5f9' : '#f7f3ec'}
        roofColor="#5e6b7a"
        style="gabledHouse"
        isNight={isNight}
      />

      {/* Optional Plaza Fair Stall with Hanging String Bulbs & Pennants (Frames 3 & 4!) */}
      {showFairStall && (
        <CarnivalFairStallV19
          position={[-7.6, 0, -11.4]}
          rotationY={Math.PI / 2}
          accentColor={isWinter ? '#64748b' : '#2563eb'}
          isNight={isNight}
        />
      )}

      {/* Sculpted Modern Sedans Parked Along Curb + Moving Cross-Street Traffic */}
      {showCars && (
        <>
          <DetailedModernSedanV19
            position={[-3.75, 0, 3.8]}
            rotationY={0.04}
            bodyColor="#4b5563"
            headlightsOn={isNight || true}
          />
          <DetailedModernSedanV19
            position={[3.8, 0, -9.2]}
            rotationY={Math.PI - 0.03}
            bodyColor={isWinter ? '#94a3b8' : '#1e3a8a'}
            headlightsOn={isNight}
          />
          <DetailedModernSedanV19
            position={[bgCarX, 0, -18.0]}
            rotationY={Math.PI / 2}
            bodyColor="#cbd5e1"
            headlightsOn={isNight}
          />
        </>
      )}

      {/* Layered Evergreen Pine / Spruce Trees Wrapping Valley & Slopes */}
      {pineTrees.map(([tx, ty, tz, ts, tr], idx) => (
        <RealisticPineTreeV19
          key={idx}
          position={[tx, ty, tz]}
          scale={ts}
          rotationY={tr}
          snowDusted={isWinter}
        />
      ))}

      {/* Street Lamps & Benches Grounding the Boulevard */}
      <ArtisticStreetLamp3D position={[-6.1, 0, 1.2]} rotation={[0, 0, 0]} isNight={isNight} />
      <ArtisticStreetLamp3D position={[6.1, 0, -2.0]} rotation={[0, Math.PI, 0]} isNight={isNight} />
      <ArtisticStreetLamp3D position={[-6.1, 0, -13.2]} rotation={[0, 0, 0]} isNight={isNight} />
      <ArtisticStreetLamp3D position={[6.1, 0, -13.2]} rotation={[0, Math.PI, 0]} isNight={isNight} />
      <ArtisticPlazaBench3D position={[7.4, 0, 2.2]} rotation={[0, -Math.PI / 2, 0]} />
      <ArtisticPlazaBench3D position={[-7.4, 0, 6.4]} rotation={[0, Math.PI / 2, 0]} />
    </group>
  );
};
