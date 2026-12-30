import React, {useMemo} from 'react';
import {
  ArtisticCinemaLightingV13,
  type CinemaLightingPresetV13,
} from '../lighting/ArtisticCinemaLightingV13';
import {
  getAsphaltRoadTexture,
  getCobblestoneTexture,
} from '../lighting/ProceduralArtMaterialsV13';
import {ArtisticSkyDomeV13, type ArtisticSkyMoodV13} from './ArtisticSkyDomeV13';
import {
  ArtisticPlazaBench3D,
  ArtisticStreetLamp3D,
  ArtisticTree3D,
} from './ArtisticWorldAssetsV13';
import {DetachedHouseV14} from './DetachedHouseV14';
import {
  makeObstacleBox,
  type CollisionObstacleAABBV14,
} from '../physics/CollisionEngineV14';

/**
 * Static AABB collision obstacles matching the houses, fences & benches in SuburbanTownV14
 * so any character running `resolveSceneCollisions` NEVER walks through a house or fence!
 */
export const SUBURBAN_TOWN_V14_OBSTACLES: CollisionObstacleAABBV14[] = [
  makeObstacleBox('house_left_1', -13.5, -2, 10.5, 11.0),
  makeObstacleBox('house_right_1', 13.5, -2, 10.5, 11.0),
  makeObstacleBox('house_left_2', -14.0, -16, 10.5, 11.0),
  makeObstacleBox('house_right_2', 14.0, -16, 10.5, 11.0),
  makeObstacleBox('house_left_3', -14.0, -30, 10.5, 11.0),
  makeObstacleBox('house_right_3', 14.0, -30, 10.5, 11.0),
  makeObstacleBox('bench_left', -6.8, 2.2, 2.4, 1.3),
  makeObstacleBox('bench_right', 6.8, 2.2, 2.4, 1.3),
];

/**
 * Engine V14 Real Detached-House Suburban Neighborhood (`SuburbanTownV14`):
 * Replaces boxy flat apartments with colorful pitched-roof detached houses, front porches,
 * white picket fences, front lawns, mailboxes, tree-lined sidewalks, moving cars, and hills!
 */
export const SuburbanTownV14: React.FC<{
  frame: number;
  mood?: ArtisticSkyMoodV13;
  lightingPreset?: CinemaLightingPresetV13;
  showCar?: boolean;
}> = ({frame, mood = 'goldenDay', lightingPreset = 'goldenDay', showCar = true}) => {
  const isNight = mood === 'neonPhonkNight';
  const cobbleTex = useMemo(
    () => getCobblestoneTexture(10, 12, isNight ? '#334155' : '#f1e8db'),
    [isNight],
  );
  const asphaltTex = useMemo(() => getAsphaltRoadTexture(3, 12, isNight), [isNight]);
  const carZ = 18 - ((frame * 0.14) % 58);

  return (
    <>
      <ArtisticCinemaLightingV13 preset={lightingPreset} />
      <ArtisticSkyDomeV13 mood={mood} />

      {/* Lush Suburban Grass Terrain & Distant Rolling Green Hills */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, -10]} receiveShadow>
        <planeGeometry args={[150, 150]} />
        <meshStandardMaterial color={isNight ? '#14532d' : '#86efac'} roughness={0.94} />
      </mesh>
      {[
        [-32, 2.4, -56, 22, '#4ade80'],
        [0, 3.2, -64, 26, '#22c55e'],
        [34, 2.5, -56, 22, '#4ade80'],
      ].map(([hx, hy, hz, hr, hc], i) => (
        <mesh key={i} position={[hx as number, -(hr as number) * 0.65 + (hy as number), hz as number]}>
          <sphereGeometry args={[hr as number, 24, 16]} />
          <meshStandardMaterial color={isNight ? '#1e293b' : (hc as string)} roughness={0.95} />
        </mesh>
      ))}

      {/* Broad Sidewalks + Clean Neighborhood Road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -14]} receiveShadow>
        <planeGeometry args={[18.5, 76]} />
        <meshStandardMaterial map={cobbleTex} roughness={0.78} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -14]} receiveShadow>
        <planeGeometry args={[9.6, 76]} />
        <meshStandardMaterial map={asphaltTex} roughness={0.82} />
      </mesh>

      {/* LEFT SIDE DETACHED HOUSES (Facing Street +X!) */}
      <DetachedHouseV14
        position={[-14.2, 0, -2]}
        rotation={[0, Math.PI / 2, 0]}
        style="familyTwoStory"
        wallColor="#fef3c7"
        roofColor="#b91c1c"
        shutterColor="#1e3a8a"
        doorColor="#92400e"
        isNight={isNight}
        showGarage
      />
      <DetachedHouseV14
        position={[-14.5, 0, -16.5]}
        rotation={[0, Math.PI / 2, 0]}
        style="cottage"
        wallColor="#fce7f3"
        roofColor="#7e22ce"
        shutterColor="#db2777"
        doorColor="#be185d"
        isNight={isNight}
      />
      <DetachedHouseV14
        position={[-14.5, 0, -30]}
        rotation={[0, Math.PI / 2, 0]}
        style="woodenPorch"
        wallColor="#ffedd5"
        roofColor="#15803d"
        shutterColor="#166534"
        doorColor="#78350f"
        isNight={isNight}
      />

      {/* RIGHT SIDE DETACHED HOUSES (Facing Street -X!) */}
      <DetachedHouseV14
        position={[14.2, 0, -2]}
        rotation={[0, -Math.PI / 2, 0]}
        style="modernVilla"
        wallColor="#e0f2fe"
        roofColor="#1e293b"
        shutterColor="#0284c7"
        doorColor="#0f172a"
        isNight={isNight}
        showGarage
      />
      <DetachedHouseV14
        position={[14.5, 0, -16.5]}
        rotation={[0, -Math.PI / 2, 0]}
        style="familyTwoStory"
        wallColor="#dcfce7"
        roofColor="#c2410c"
        shutterColor="#15803d"
        doorColor="#9a3412"
        isNight={isNight}
      />
      <DetachedHouseV14
        position={[14.5, 0, -30]}
        rotation={[0, -Math.PI / 2, 0]}
        style="cottage"
        wallColor="#fef9c3"
        roofColor="#1d4ed8"
        shutterColor="#2563eb"
        doorColor="#1e3a8a"
        isNight={isNight}
      />

      {/* CUL-DE-SAC HERO DETACHED HOUSE AT FAR END OF THE STREET (Framing the Vista!) */}
      <DetachedHouseV14
        position={[0, 0, -44]}
        rotation={[0, 0, 0]}
        scale={1.15}
        style="familyTwoStory"
        wallColor="#ffedd5"
        roofColor="#dc2626"
        shutterColor="#0369a1"
        doorColor="#78350f"
        isNight={isNight}
        showGarage
      />

      {/* Tree-Lined Sidewalks, Street Lamps & Park Benches */}
      {[-7.2, 7.2].map((sx, si) =>
        [-8.5, -23.0, -36.5].map((sz, zi) => (
          <ArtisticTree3D key={`t_${si}_${zi}`} position={[sx, 0, sz]} scale={1.08 + (zi % 2) * 0.1} />
        )),
      )}
      {[-6.2, 6.2].map((sx, si) =>
        [-3.5, -16.5, -29.5].map((sz, zi) => (
          <ArtisticStreetLamp3D key={`l_${si}_${zi}`} position={[sx, 0, sz]} isNight={isNight} />
        )),
      )}
      <ArtisticPlazaBench3D position={[-6.8, 0, 2.2]} rotation={[0, 0.35, 0]} />
      <ArtisticPlazaBench3D position={[6.8, 0, 2.2]} rotation={[0, -0.35, 0]} />

      {/* Passing Neighborhood Car on the Far Lane */}
      {showCar && (
        <group position={[2.2, 0, carZ]}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[2.3, 0.8, 4.0]} />
            <meshStandardMaterial color="#ef4444" roughness={0.32} metalness={0.35} />
          </mesh>
          <mesh position={[0, 1.25, -0.15]} castShadow>
            <boxGeometry args={[1.95, 0.58, 2.15]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.25} />
          </mesh>
          {[-1.2, 1.2].map((wx, i) => (
            <React.Fragment key={i}>
              <mesh position={[wx, 0.35, 1.2]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.35, 0.35, 0.24, 12]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
              <mesh position={[wx, 0.35, -1.2]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.35, 0.35, 0.24, 12]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
            </React.Fragment>
          ))}
        </group>
      )}
    </>
  );
};
