import React, {useMemo} from 'react';
import * as THREE from 'three';
import {
  ArtisticCinemaLightingV13,
  type CinemaLightingPresetV13,
} from '../lighting/ArtisticCinemaLightingV13';
import {
  getAsphaltRoadTexture,
  getCobblestoneTexture,
  getWoodPlankTexture,
} from '../lighting/ProceduralArtMaterialsV13';
import {ArtisticSkyDomeV13, type ArtisticSkyMoodV13} from './ArtisticSkyDomeV13';
import {
  ArtisticBuilding3D,
  ArtisticPlazaBench3D,
  ArtisticStreetLamp3D,
  ArtisticTree3D,
} from './ArtisticWorldAssetsV13';

/** Crisp colorful 3D shop sign attached to town buildings */
const ShopSign3D: React.FC<{
  text: string;
  bgColor: string;
  textColor?: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
}> = ({text, bgColor, textColor = '#ffffff', position, rotation = [0, 0, 0], width = 3.2}) => {
  const tex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = textColor;
    ctx.font = '900 54px "Arial Black", "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 66, 460);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text, bgColor, textColor]);

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, 0.8]} />
      <meshBasicMaterial map={tex} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** Central 3D Plaza Fountain with glowing turquoise water & stone rim */
const PlazaFountain3D: React.FC<{position: [number, number, number]; frame: number}> = ({
  position,
  frame,
}) => {
  const spray = 0.25 + Math.abs(Math.sin(frame * 0.16)) * 0.35;
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.2, 2.5, 0.6, 20]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.95, 20]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.35} roughness={0.15} />
      </mesh>
      <mesh position={[0, 1.15, 0]} castShadow>
        <cylinderGeometry args={[0.36, 0.48, 1.3, 14]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.75, 0]} castShadow>
        <cylinderGeometry args={[0.95, 0.55, 0.28, 16]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
      </mesh>
      {/* Animated Water Jet */}
      <mesh position={[0, 2.25 + spray * 0.4, 0]}>
        <coneGeometry args={[0.38, 0.9 + spray, 12]} />
        <meshStandardMaterial color="#7dd3fc" transparent opacity={0.78} roughness={0.1} />
      </mesh>
    </group>
  );
};

/** Cute Stylized Moving Cartoon Car */
const TownCar3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  color: string;
}> = ({position, rotationY = 0, color}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, 0.65, 0]} castShadow>
      <boxGeometry args={[2.4, 0.8, 4.0]} />
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.35} />
    </mesh>
    <mesh position={[0, 1.25, -0.15]} castShadow>
      <boxGeometry args={[2.0, 0.6, 2.2]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.25} />
    </mesh>
    {[-1.25, 1.25].map((wx, i) => (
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
);

/**
 * Engine V14 Living, Wide & Vibrant 3D Town Environment:
 * 12+ colorful multi-story houses/shops, rolling distant hills, plaza fountain,
 * flower planters, moving cars, street lamps & trees so the town feels genuinely alive!
 */
export const LivingVibrantTownV14: React.FC<{
  frame: number;
  mood?: ArtisticSkyMoodV13;
  lightingPreset?: CinemaLightingPresetV13;
  gothCorner?: boolean;
}> = ({frame, mood = 'goldenDay', lightingPreset = 'goldenDay', gothCorner = false}) => {
  const isNight = mood === 'neonPhonkNight';
  const cobbleTex = useMemo(
    () => getCobblestoneTexture(10, 10, isNight ? '#334155' : '#f1e8db'),
    [isNight],
  );
  const asphaltTex = useMemo(() => getAsphaltRoadTexture(4, 10, isNight), [isNight]);

  const car1X = ((frame * 0.11) % 38) - 19;
  const car2X = 19 - ((frame * 0.09 + 14) % 38);

  return (
    <>
      <ArtisticCinemaLightingV13 preset={lightingPreset} />
      <ArtisticSkyDomeV13 mood={mood} />

      {/* Lush Green Ground & Rolling Distant Hills */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color={isNight ? '#1e1b4b' : '#86efac'} roughness={0.92} />
      </mesh>
      {/* Distant Scenic Rolling Hills (low & wide so skyline buildings & Town Hall shine!) */}
      {[
        [-32, 1.5, -52, 20, '#4ade80'],
        [0, 1.2, -62, 22, '#22c55e'],
        [32, 1.6, -52, 20, '#4ade80'],
      ].map(([hx, hy, hz, hr, hc], idx) => (
        <mesh key={idx} position={[hx as number, -(hr as number) * 0.7 + (hy as number), hz as number]}>
          <sphereGeometry args={[hr as number, 24, 16]} />
          <meshStandardMaterial color={isNight ? '#1e293b' : (hc as string)} roughness={0.95} />
        </mesh>
      ))}
      {/* Grand Central Town Hall / Clock Tower closing the avenue vista! */}
      <ArtisticBuilding3D
        position={[0, 0, -44]}
        width={11.5}
        height={21.0}
        wallColor={isNight ? '#312e81' : '#fef3c7'}
        trimColor="#f59e0b"
        awningColor="#e11d48"
        isNight={isNight}
      />

      {/* Broad Cobblestone Plaza & Main Boulevard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} receiveShadow>
        <planeGeometry args={[46, 58]} />
        <meshStandardMaterial map={cobbleTex} roughness={isNight ? 0.35 : 0.78} />
      </mesh>
      {/* Clean Asphalt Avenue + Cross Street */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -12]} receiveShadow>
        <planeGeometry args={[11.5, 52]} />
        <meshStandardMaterial map={asphaltTex} roughness={0.82} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, -14]} receiveShadow>
        <planeGeometry args={[44, 7.5]} />
        <meshStandardMaterial map={asphaltTex} roughness={0.82} />
      </mesh>

      {/* 12+ Colorful Multi-Story Buildings & Shops Framing Both Sides + Deep Horizon! */}
      {/* Row 1 (Foreground Left & Right) */}
      <ArtisticBuilding3D
        position={[-11.5, 0, -4]}
        rotation={[0, 0.25, 0]}
        width={8.5}
        height={13.5}
        wallColor="#fde6c8"
        trimColor="#ea580c"
        awningColor="#f43f5e"
        isNight={isNight}
      />
      <ShopSign3D text="🥖 FIRIN" bgColor="#ea580c" position={[-7.2, 4.2, -4]} rotation={[0, Math.PI / 2 + 0.25, 0]} />

      <ArtisticBuilding3D
        position={[11.5, 0, -4]}
        rotation={[0, -0.25, 0]}
        width={8.5}
        height={14.5}
        wallColor="#dbeafe"
        trimColor="#2563eb"
        awningColor="#ec4899"
        isNight={isNight}
      />
      <ShopSign3D text="💐 ÇİÇEKÇİ" bgColor="#ec4899" position={[7.2, 4.2, -4]} rotation={[0, -Math.PI / 2 - 0.25, 0]} />

      {/* Row 2 (Mid-Street Left & Right) */}
      <ArtisticBuilding3D
        position={[-12.8, 0, -14]}
        rotation={[0, 0.14, 0]}
        width={9.2}
        height={16.5}
        wallColor="#fce7f3"
        trimColor="#db2777"
        awningColor="#a855f7"
        isNight={isNight}
      />
      <ArtisticBuilding3D
        position={[12.8, 0, -14]}
        rotation={[0, -0.14, 0]}
        width={9.2}
        height={15.5}
        wallColor={gothCorner ? '#312e81' : '#fef3c7'}
        trimColor={gothCorner ? '#9333ea' : '#d97706'}
        awningColor={gothCorner ? '#1e1b4b' : '#10b981'}
        isNight={isNight}
      />

      {/* Row 3 (Deep Avenue Left, Center-Left, Center-Right, Right) */}
      <ArtisticBuilding3D
        position={[-13.5, 0, -25]}
        rotation={[0, 0.08, 0]}
        width={10}
        height={18.0}
        wallColor="#dcfce7"
        trimColor="#16a34a"
        awningColor="#0ea5e9"
        isNight={isNight}
      />
      <ArtisticBuilding3D
        position={[13.5, 0, -25]}
        rotation={[0, -0.08, 0]}
        width={10}
        height={19.0}
        wallColor="#ede9fe"
        trimColor="#7c3aed"
        awningColor="#f472b6"
        isNight={isNight}
      />
      <ArtisticBuilding3D
        position={[-7.5, 0, -36]}
        width={8.5}
        height={15.0}
        wallColor="#ffedd5"
        trimColor="#f97316"
        awningColor="#eab308"
        isNight={isNight}
      />
      <ArtisticBuilding3D
        position={[7.5, 0, -36]}
        width={8.5}
        height={16.5}
        wallColor="#e0f2fe"
        trimColor="#0284c7"
        awningColor="#ec4899"
        isNight={isNight}
      />
      <ArtisticBuilding3D
        position={[-18.5, 0, -34]}
        width={9.5}
        height={14.0}
        wallColor="#fef9c3"
        trimColor="#ca8a04"
        awningColor="#22c55e"
        isNight={isNight}
      />
      <ArtisticBuilding3D
        position={[18.5, 0, -34]}
        width={9.5}
        height={17.5}
        wallColor="#ffe4e6"
        trimColor="#e11d48"
        awningColor="#6366f1"
        isNight={isNight}
      />
      {/* Far Background Townhouses */}
      <ArtisticBuilding3D position={[-22, 0, -18]} width={8} height={12} wallColor="#f1f5f9" trimColor="#64748b" awningColor="#f59e0b" isNight={isNight} />
      <ArtisticBuilding3D position={[22, 0, -18]} width={8} height={13} wallColor="#fae8ff" trimColor="#a21caf" awningColor="#14b8a6" isNight={isNight} />

      {/* Central Scenic Fountain & Plaza Props */}
      <PlazaFountain3D position={[0, 0, -21]} frame={frame} />

      {/* Trees, Lamps, Benches & Flower Planters */}
      <ArtisticTree3D position={[-6.8, 0, -2.5]} scale={1.08} />
      <ArtisticTree3D position={[6.8, 0, -2.5]} scale={1.12} />
      <ArtisticTree3D position={[-7.2, 0, -10.0]} scale={1.15} />
      <ArtisticTree3D position={[7.2, 0, -10.0]} scale={1.1} />
      <ArtisticTree3D position={[-6.8, 0, -20.5]} scale={1.2} />
      <ArtisticTree3D position={[6.8, 0, -20.5]} scale={1.18} />

      <ArtisticStreetLamp3D position={[-6.1, 0, -6.5]} isNight={isNight} />
      <ArtisticStreetLamp3D position={[6.1, 0, -6.5]} isNight={isNight} />
      <ArtisticStreetLamp3D position={[-6.1, 0, -17.5]} isNight={isNight} />
      <ArtisticStreetLamp3D position={[6.1, 0, -17.5]} isNight={isNight} />

      <ArtisticPlazaBench3D position={[-7.2, 0, 1.5]} rotation={[0, 0.45, 0]} />
      <ArtisticPlazaBench3D position={[7.2, 0, 1.5]} rotation={[0, -0.45, 0]} />

      {/* Moving Cars along the Cross Boulevard */}
      <TownCar3D position={[car1X, 0, -13.0]} rotationY={Math.PI / 2} color="#ec4899" />
      <TownCar3D position={[car2X, 0, -15.6]} rotationY={-Math.PI / 2} color="#38bdf8" />
    </>
  );
};

/**
 * Scene 1 Front Door Siege Set (Interior Hallway + Shaking Door + Exterior Porch!)
 */
export const FrontDoorSiegeSet3D: React.FC<{
  frame: number;
  exteriorView: boolean;
}> = ({frame, exteriorView}) => {
  const woodTex = useMemo(() => getWoodPlankTexture('#9a6337', 4, 4), []);
  // Door vibrates violently every time the girls pound on it!
  const doorImpact = Math.pow(Math.abs(Math.sin(frame * 0.42)), 4.0);
  const doorShake = doorImpact * 0.1;

  if (!exteriorView) {
    // INTERIOR HALLWAY: Rich Pixar-grade cozy lighting, sunbeam through door glass, pulsing danger rim, trim & wall art!
    return (
      <>
        <ArtisticCinemaLightingV13 preset="cozyInterior" />
        <color attach="background" args={['#1e1b4b']} />

        {/* Warm Ceiling Lamp Glow + Pulsing Pink-Red Door Danger Rim Light */}
        <pointLight position={[0.4, 5.8, -1.2]} color="#fef08a" intensity={2.6} distance={14} decay={1.6} />
        <pointLight
          position={[0, 3.4, 2.1]}
          color="#f472b6"
          intensity={1.4 + doorImpact * 3.8}
          distance={10}
          decay={1.8}
        />

        {/* Wood Floor + Cozy Navy-Gold Patterned Rug */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[18, 18]} />
          <meshStandardMaterial map={woodTex} roughness={0.58} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -0.5]} receiveShadow>
          <planeGeometry args={[4.8, 3.6]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.9} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, -0.5]}>
          <ringGeometry args={[1.45, 1.62, 4]} />
          <meshStandardMaterial color="#facc15" roughness={0.85} />
        </mesh>

        {/* Cozy Warm Back Hallway Wall + Baseboard Trim + Framed Wall Art */}
        <mesh position={[0, 4.5, -4.2]} receiveShadow>
          <boxGeometry args={[18, 9.0, 0.5]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.84} />
        </mesh>
        <mesh position={[0, 0.25, -3.92]}>
          <boxGeometry args={[18, 0.5, 0.14]} />
          <meshStandardMaterial color="#78350f" roughness={0.65} />
        </mesh>
        {/* Framed Wall Painting & Cozy Coat Rack */}
        <group position={[1.4, 3.6, -3.9]}>
          <mesh castShadow>
            <boxGeometry args={[2.1, 1.5, 0.12]} />
            <meshStandardMaterial color="#78350f" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.07]}>
            <planeGeometry args={[1.82, 1.22]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
          <mesh position={[0, -0.25, 0.08]}>
            <circleGeometry args={[0.38, 16]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
        </group>
        {/* Hanging Ceiling Pendant Lamp */}
        <group position={[0.4, 6.4, -1.2]}>
          <mesh position={[0, 0.9, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.8, 8]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh>
            <coneGeometry args={[0.68, 0.45, 16]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.35} metalness={0.3} />
          </mesh>
          <mesh position={[0, -0.18, 0]}>
            <sphereGeometry args={[0.24, 12, 12]} />
            <meshBasicMaterial color="#fef9c3" />
          </mesh>
        </group>

        {/* Hallway Wall flanking far side of door + Baseboard + Crisp Wood Doorframe */}
        <mesh position={[-4.5, 4.5, 1.4]} receiveShadow>
          <boxGeometry args={[6.2, 9.0, 0.5]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.85} />
        </mesh>
        <mesh position={[-4.5, 0.25, 1.12]}>
          <boxGeometry args={[6.2, 0.5, 0.12]} />
          <meshStandardMaterial color="#78350f" roughness={0.65} />
        </mesh>
        <mesh position={[0, 7.2, 1.4]}>
          <boxGeometry args={[3.2, 3.6, 0.5]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.85} />
        </mesh>
        {/* Solid Dark Wood Doorframe Molding */}
        <mesh position={[-1.52, 2.75, 1.38]}>
          <boxGeometry args={[0.22, 5.6, 0.42]} />
          <meshStandardMaterial color="#451a03" roughness={0.55} />
        </mesh>
        <mesh position={[1.52, 2.75, 1.38]}>
          <boxGeometry args={[0.22, 5.6, 0.42]} />
          <meshStandardMaterial color="#451a03" roughness={0.55} />
        </mesh>
        <mesh position={[0, 5.5, 1.38]}>
          <boxGeometry args={[3.26, 0.24, 0.42]} />
          <meshStandardMaterial color="#451a03" roughness={0.55} />
        </mesh>

        {/* Shaking Wooden Front Door + Panel Molding + Brass Handle + Translucent Glass Window */}
        <group position={[0, 0, 1.35 + doorShake]} rotation={[doorShake * 0.42, 0, 0]}>
          <mesh position={[0, 2.7, 0]} castShadow>
            <boxGeometry args={[2.9, 5.4, 0.24]} />
            <meshStandardMaterial color="#854d0e" roughness={0.52} />
          </mesh>
          {/* Decorative Recessed Lower Panel */}
          <mesh position={[0, 1.45, -0.14]}>
            <boxGeometry args={[2.1, 1.9, 0.06]} />
            <meshStandardMaterial color="#713f12" roughness={0.6} />
          </mesh>
          {/* Brass Door Handle */}
          <mesh position={[1.05, 2.35, -0.18]}>
            <boxGeometry args={[0.38, 0.14, 0.16]} />
            <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
          </mesh>
          {/* Translucent Glass Window so pushing girls outside are clearly visible! */}
          <mesh position={[0, 4.05, -0.14]}>
            <planeGeometry args={[1.85, 1.55]} />
            <meshBasicMaterial color="#e0f2fe" transparent opacity={0.28} side={THREE.DoubleSide} />
          </mesh>
          {/* Dramatic Pink-Gold Sunbeam streaming in through the glass window! */}
          <mesh position={[0, 3.3, -1.65]} rotation={[Math.PI / 2 - 0.35, 0, 0]}>
            <coneGeometry args={[1.55, 3.6, 16, 1, true]} />
            <meshBasicMaterial
              color="#fbcfe8"
              transparent
              opacity={0.14 + doorImpact * 0.12}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          {/* Comic Impact Shockwave Ring bursting off door on every pound! */}
          {doorImpact > 0.25 && (
            <mesh position={[0, 2.7, -0.22]} scale={0.7 + doorImpact * 1.1}>
              <ringGeometry args={[0.75, 1.05, 20]} />
              <meshBasicMaterial
                color="#fde047"
                transparent
                opacity={doorImpact * 0.85}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>
      </>
    );
  }

  // EXTERIOR PORCH: Girls pounding and pushing the door from outside!
  return (
    <>
      <LivingVibrantTownV14 frame={frame} mood="goldenDay" lightingPreset="goldenDay" />
      {/* Mascot's Cozy House Porch behind the pushing girls */}
      <group position={[0, 0, -2.4]}>
        <mesh position={[0, 4.5, -0.4]} castShadow receiveShadow>
          <boxGeometry args={[9.2, 9.0, 1.0]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.82} />
        </mesh>
        {/* Porch Roof */}
        <mesh position={[0, 6.2, 1.2]} rotation={[0.25, 0, 0]} castShadow>
          <boxGeometry args={[5.4, 0.35, 2.8]} />
          <meshStandardMaterial color="#e11d48" roughness={0.65} />
        </mesh>
        {/* Shaking Front Door */}
        <group position={[0, 0, 0.2 - doorShake]}>
          <mesh position={[0, 2.7, 0]} castShadow>
            <boxGeometry args={[2.9, 5.4, 0.24]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          <mesh position={[1.05, 2.35, 0.18]}>
            <boxGeometry args={[0.38, 0.14, 0.16]} />
            <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 4.05, 0.14]}>
            <planeGeometry args={[1.6, 1.25]} />
            <meshBasicMaterial color="#bae6fd" />
          </mesh>
        </group>
      </group>
    </>
  );
};

/**
 * Reusable 3D Turkish Bakery Storefront ("🥖 FIRIN") with striped awning,
 * warm display window, wooden bread counter, and golden loaves!
 */
export const BakeryShopFront3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
}> = ({position = [0, 0, -4.6], rotation = [0, 0, 0]}) => (
  <group position={position} rotation={rotation}>
    {/* Warm Cream Brick Facade */}
    <mesh position={[0, 4.2, -1.6]} castShadow receiveShadow>
      <boxGeometry args={[9.6, 8.4, 3.0]} />
      <meshStandardMaterial color="#fef3c7" roughness={0.8} />
    </mesh>
    {/* Wooden Trim Base */}
    <mesh position={[0, 0.75, -0.05]} castShadow>
      <boxGeometry args={[9.7, 1.5, 0.35]} />
      <meshStandardMaterial color="#92400e" roughness={0.65} />
    </mesh>
    {/* Glowing Bakery Display Window */}
    <mesh position={[-1.4, 2.6, 0.02]}>
      <planeGeometry args={[4.6, 2.5]} />
      <meshStandardMaterial color="#fef9c3" emissive="#fde047" emissiveIntensity={0.45} roughness={0.2} />
    </mesh>
    {/* Outdoor Wooden Bread Display Shelf + Golden Loaves! */}
    <group position={[-1.4, 1.55, 0.45]}>
      <mesh castShadow>
        <boxGeometry args={[4.4, 0.16, 0.75]} />
        <meshStandardMaterial color="#78350f" roughness={0.6} />
      </mesh>
      {[-1.4, -0.5, 0.4, 1.3].map((bx, i) => (
        <mesh key={i} position={[bx, 0.25, 0]} scale={[0.9, 0.55, 0.65]} castShadow>
          <sphereGeometry args={[0.36, 12, 10]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#d97706' : '#f59e0b'} roughness={0.7} />
        </mesh>
      ))}
    </group>
    {/* Bakery Entrance Door on Right */}
    <mesh position={[2.6, 2.3, 0.02]}>
      <boxGeometry args={[2.1, 4.2, 0.2]} />
      <meshStandardMaterial color="#78350f" roughness={0.55} />
    </mesh>
    <mesh position={[2.6, 3.0, 0.14]}>
      <planeGeometry args={[1.4, 1.8]} />
      <meshBasicMaterial color="#fef08a" />
    </mesh>
    {/* Striped Red-White Awning */}
    <group position={[0, 4.55, 0.85]} rotation={[0.32, 0, 0]}>
      {[-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6].map((ax, i) => (
        <mesh key={i} position={[ax, 0, 0]} castShadow>
          <boxGeometry args={[1.2, 0.18, 1.9]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#dc2626' : '#ffffff'} roughness={0.55} />
        </mesh>
      ))}
    </group>
    {/* Big Crisp "🥖 FIRIN" Signboard */}
    <ShopSign3D text="🥖 TAZE FIRIN" bgColor="#b45309" textColor="#fef08a" position={[0, 5.8, 0.15]} width={6.2} />
  </group>
);

/**
 * Reusable 3D Street-Corner Gothic Cafe ("☕ GOTH KAFE") with black-purple awning,
 * corner bistro table, black umbrella & neon sign!
 */
export const GothCafeCorner3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
}> = ({position = [2.6, 0, -2.8], rotation = [0, -0.35, 0]}) => (
  <group position={position} rotation={rotation}>
    {/* Corner Building Facade (2 Perpendicular Walls forming a True Street Corner!) */}
    <mesh position={[0.4, 4.4, -2.0]} castShadow receiveShadow>
      <boxGeometry args={[7.2, 8.8, 3.8]} />
      <meshStandardMaterial color="#1e1b4b" roughness={0.75} />
    </mesh>
    {/* Purple Neon Trim Strip */}
    <mesh position={[0.4, 4.6, -0.05]}>
      <boxGeometry args={[7.3, 0.18, 0.18]} />
      <meshStandardMaterial color="#a855f7" emissive="#9333ea" emissiveIntensity={1.5} />
    </mesh>
    {/* Black & Purple Striped Corner Awning */}
    <group position={[0.4, 4.15, 0.8]} rotation={[0.3, 0, 0]}>
      {[-2.4, -1.2, 0, 1.2, 2.4].map((ax, i) => (
        <mesh key={i} position={[ax, 0, 0]} castShadow>
          <boxGeometry args={[1.2, 0.16, 1.8]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#090d16' : '#7e22ce'} roughness={0.5} />
        </mesh>
      ))}
    </group>
    {/* Neon "☕ GOTH KAFE" Corner Sign */}
    <ShopSign3D text="☕ GOTH KAFE" bgColor="#090d16" textColor="#c084fc" position={[0.4, 5.55, 0.05]} width={5.2} />
    {/* Corner Bistro Table & Black Patio Umbrella */}
    <group position={[-0.6, 0, 1.3]}>
      <mesh position={[0, 1.15, 0]} castShadow>
        <cylinderGeometry args={[0.85, 0.85, 0.12, 18]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.58, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 1.16, 10]} />
        <meshStandardMaterial color="#334155" metalness={0.6} />
      </mesh>
      {/* Umbrella Pole & Black-Purple Canopy cleanly above standing height */}
      <mesh position={[0, 2.95, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 3.8, 8]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0, 4.95, 0]} castShadow>
        <coneGeometry args={[1.9, 0.72, 8]} />
        <meshStandardMaterial color="#18181b" roughness={0.55} />
      </mesh>
    </group>
  </group>
);
