import React, {useMemo} from 'react';
import * as THREE from 'three';
import {
  getArtisticPlasterTexture,
  getArtisticWindowTexture,
  getWoodPlankTexture,
} from '../lighting/ProceduralArtMaterialsV13';

export type DetachedHouseStyleV14 = 'cottage' | 'familyTwoStory' | 'modernVilla' | 'woodenPorch';

export interface DetachedHouseV14Props {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  style?: DetachedHouseStyleV14;
  wallColor?: string;
  roofColor?: string;
  trimColor?: string;
  shutterColor?: string;
  doorColor?: string;
  isNight?: boolean;
  showFence?: boolean;
  showMailbox?: boolean;
  showGarage?: boolean;
}

/**
 * Builds a true extruded triangular prism gable roof geometry (pitched eaves + ridge!)
 * so every detached house has an unmistakable pitched silhouette instead of a flat box!
 */
function buildGableRoofGeometry(width: number, height: number, depth: number): THREE.ExtrudeGeometry {
  const halfW = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-halfW, 0);
  shape.lineTo(0, height);
  shape.lineTo(halfW, 0);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
  });
  geom.translate(0, 0, -depth / 2);
  geom.computeVertexNormals();
  return geom;
}

/** Framed 3D Window with Sill, Louvered Shutters & Flower Box */
const ShutteredWindow3D: React.FC<{
  position: [number, number, number];
  shutterColor: string;
  winTex: THREE.CanvasTexture;
  isNight: boolean;
  withFlowerBox?: boolean;
}> = ({position, shutterColor, winTex, isNight, withFlowerBox = false}) => (
  <group position={position}>
    {/* Crisp White Window Frame */}
    <mesh castShadow>
      <boxGeometry args={[1.65, 1.85, 0.14]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.5} />
    </mesh>
    {/* Recessed Glass Pane */}
    <mesh position={[0, 0, 0.08]}>
      <planeGeometry args={[1.38, 1.58]} />
      <meshStandardMaterial
        map={winTex}
        emissive={isNight ? '#fbbf24' : '#000000'}
        emissiveIntensity={isNight ? 0.9 : 0}
        roughness={0.18}
      />
    </mesh>
    {/* Window Cross Mullions */}
    <mesh position={[0, 0, 0.095]}>
      <boxGeometry args={[1.42, 0.07, 0.04]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
    <mesh position={[0, 0, 0.095]}>
      <boxGeometry args={[0.07, 1.62, 0.04]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
    {/* Left & Right 3D Open Shutters */}
    {[-1.08, 1.08].map((sx, i) => (
      <mesh key={i} position={[sx, 0, 0.05]} castShadow>
        <boxGeometry args={[0.46, 1.84, 0.08]} />
        <meshStandardMaterial color={shutterColor} roughness={0.62} />
      </mesh>
    ))}
    {/* Protruding Window Sill */}
    <mesh position={[0, -0.96, 0.12]} castShadow>
      <boxGeometry args={[1.88, 0.14, 0.28]} />
      <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
    </mesh>
    {/* Optional Wooden Flower Box */}
    {withFlowerBox && (
      <group position={[0, -1.14, 0.22]}>
        <mesh castShadow>
          <boxGeometry args={[1.55, 0.3, 0.36]} />
          <meshStandardMaterial color="#92400e" roughness={0.8} />
        </mesh>
        {[-0.45, 0, 0.45].map((fx, fi) => (
          <mesh key={fi} position={[fx, 0.2, 0]}>
            <sphereGeometry args={[0.18, 10, 8]} />
            <meshStandardMaterial color={fi === 1 ? '#facc15' : '#f43f5e'} roughness={0.65} />
          </mesh>
        ))}
      </group>
    )}
  </group>
);

/**
 * Engine V14 Real Architectural 3D Detached House (`DetachedHouseV14`):
 * True pitched gable roof with eaves, brick chimney, elevated wooden front porch with
 * steps/posts/railings & lantern, 3D shuttered windows, green lawn lot, stone walkway,
 * white picket fence, colorful mailbox, and optional attached garage!
 */
export const DetachedHouseV14: React.FC<DetachedHouseV14Props> = ({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  style = 'familyTwoStory',
  wallColor = '#fef3c7',
  roofColor = '#b91c1c',
  trimColor = '#f8fafc',
  shutterColor = '#1e3a8a',
  doorColor = '#78350f',
  isNight = false,
  showFence = true,
  showMailbox = true,
  showGarage = false,
}) => {
  const isTwoStory = style === 'familyTwoStory';
  const isModern = style === 'modernVilla';
  const bodyW = isTwoStory ? 8.6 : 7.8;
  const bodyH = isTwoStory ? 7.6 : 4.8;
  const bodyD = 7.4;
  const roofH = isModern ? 1.8 : 3.2;

  const plasterTex = useMemo(() => getArtisticPlasterTexture(wallColor, 2, 2), [wallColor]);
  const woodTex = useMemo(() => getWoodPlankTexture('#8c5a32', 3, 2), []);
  const winTex = useMemo(() => getArtisticWindowTexture(isNight), [isNight]);
  const gableGeom = useMemo(
    () => buildGableRoofGeometry(bodyW + 1.15, roofH, bodyD + 1.0),
    [bodyW, roofH, bodyD],
  );
  const porchRoofGeom = useMemo(
    () => buildGableRoofGeometry(bodyW * 0.62, 1.35, 2.8),
    [bodyW],
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Lush Front & Side Lawn Yard Plot */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 1.4]} receiveShadow>
        <planeGeometry args={[bodyW + 4.4, bodyD + 6.4]} />
        <meshStandardMaterial color={isNight ? '#14532d' : '#4ade80'} roughness={0.92} />
      </mesh>
      {/* Charming Stone Front Walkway leading from Sidewalk to Porch Steps */}
      {[3.8, 4.9, 6.0, 7.0].map((sz, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, sz]} receiveShadow>
          <planeGeometry args={[1.65, 0.82]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
        </mesh>
      ))}

      {/* Stone Foundation Plinth */}
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[bodyW + 0.32, 0.76, bodyD + 0.32]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.88} />
      </mesh>

      {/* Main House Walls */}
      <mesh position={[0, 0.76 + bodyH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[bodyW, bodyH, bodyD]} />
        <meshStandardMaterial
          map={style === 'woodenPorch' ? woodTex : plasterTex}
          color={style === 'woodenPorch' ? '#fde6c8' : '#ffffff'}
          roughness={0.8}
        />
      </mesh>
      {/* Crisp Corner Vertical Trim Boards */}
      {[-bodyW / 2, bodyW / 2].map((cx, i) =>
        [-bodyD / 2, bodyD / 2].map((cz, j) => (
          <mesh key={`${i}_${j}`} position={[cx, 0.76 + bodyH / 2, cz]}>
            <boxGeometry args={[0.24, bodyH + 0.04, 0.24]} />
            <meshStandardMaterial color={trimColor} roughness={0.55} />
          </mesh>
        )),
      )}

      {/* TRUE Pitched Gable Tiled Roof + Brick Chimney! */}
      <group position={[0, 0.74 + bodyH, 0]}>
        {isModern ? (
          <>
            {/* Sloped Modern Shed Roof with Overhanging Eaves */}
            <mesh position={[0, 0.45, 0]} rotation={[0.16, 0, 0]} castShadow>
              <boxGeometry args={[bodyW + 1.2, 0.42, bodyD + 1.4]} />
              <meshStandardMaterial color={roofColor} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <boxGeometry args={[bodyW + 0.4, 0.32, bodyD + 0.4]} />
              <meshStandardMaterial color={trimColor} roughness={0.55} />
            </mesh>
          </>
        ) : (
          <>
            {/* Gable Attic Wall Fill */}
            <mesh geometry={gableGeom} castShadow receiveShadow>
              <meshStandardMaterial color={roofColor} roughness={0.68} />
            </mesh>
            {/* Left & Right Thick Roof Shingle Slopes with Crisp Overhangs */}
            {[-1, 1].map((side) => {
              const halfSpan = (bodyW + 1.35) / 2;
              const slopeLen = Math.hypot(halfSpan, roofH) + 0.35;
              const angle = Math.atan2(roofH, halfSpan);
              return (
                <mesh
                  key={side}
                  position={[side * (halfSpan / 2), roofH / 2 + 0.14, 0]}
                  rotation={[0, 0, -side * angle]}
                  castShadow
                >
                  <boxGeometry args={[slopeLen, 0.28, bodyD + 1.35]} />
                  <meshStandardMaterial color={roofColor} roughness={0.62} />
                </mesh>
              );
            })}
            {/* Ridge Cap Beam */}
            <mesh position={[0, roofH + 0.2, 0]} castShadow>
              <boxGeometry args={[0.34, 0.28, bodyD + 1.4]} />
              <meshStandardMaterial color={trimColor} roughness={0.55} />
            </mesh>
            {/* Classic Brick Chimney + Cap */}
            <group position={[bodyW * 0.26, roofH * 0.72, -1.2]}>
              <mesh castShadow>
                <boxGeometry args={[1.05, 2.2, 1.05]} />
                <meshStandardMaterial color="#9a3412" roughness={0.85} />
              </mesh>
              <mesh position={[0, 1.18, 0]}>
                <boxGeometry args={[1.28, 0.2, 1.28]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.75} />
              </mesh>
            </group>
          </>
        )}
      </group>

      {/* Elevated Wooden Front Porch + Steps + Columns + Railings + Porch Roof! */}
      <group position={[0, 0, bodyD / 2 + 1.15]}>
        {/* Wooden Deck Platform */}
        <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
          <boxGeometry args={[bodyW * 0.62, 0.76, 2.3]} />
          <meshStandardMaterial map={woodTex} roughness={0.68} />
        </mesh>
        {/* Front Wooden Steps */}
        <mesh position={[0, 0.26, 1.35]} castShadow>
          <boxGeometry args={[2.2, 0.26, 0.52]} />
          <meshStandardMaterial map={woodTex} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.12, 1.78]} castShadow>
          <boxGeometry args={[2.2, 0.24, 0.45]} />
          <meshStandardMaterial map={woodTex} roughness={0.7} />
        </mesh>
        {/* White Porch Support Columns & Railings */}
        {[-bodyW * 0.28, bodyW * 0.28].map((px, i) => (
          <group key={i} position={[px, 0.76, 0.96]}>
            <mesh position={[0, 1.72, 0]} castShadow>
              <boxGeometry args={[0.24, 3.45, 0.24]} />
              <meshStandardMaterial color={trimColor} roughness={0.5} />
            </mesh>
          </group>
        ))}
        {/* Porch Railing Bars (left & right of entry steps) */}
        {[-bodyW * 0.21, bodyW * 0.21].map((rx, i) => (
          <mesh key={i} position={[rx, 1.55, 0.96]} castShadow>
            <boxGeometry args={[bodyW * 0.16, 0.12, 0.14]} />
            <meshStandardMaterial color={trimColor} />
          </mesh>
        ))}
        {/* Pitched Porch Entry Canopy */}
        <mesh geometry={porchRoofGeom} position={[0, 4.18, 0.1]} castShadow>
          <meshStandardMaterial color={roofColor} roughness={0.62} />
        </mesh>
        {/* Warm Porch Lantern */}
        <mesh position={[1.38, 3.2, -1.02]}>
          <sphereGeometry args={[0.18, 12, 10]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#fbbf24"
            emissiveIntensity={isNight ? 3.5 : 1.1}
          />
        </mesh>
      </group>

      {/* Framed Front Wooden Door + Brass Knob */}
      <group position={[0, 0.76, bodyD / 2 + 0.06]}>
        <mesh position={[0, 1.55, 0]} castShadow>
          <boxGeometry args={[1.85, 3.1, 0.16]} />
          <meshStandardMaterial color={trimColor} roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.52, 0.04]} castShadow>
          <boxGeometry args={[1.55, 2.86, 0.14]} />
          <meshStandardMaterial color={doorColor} roughness={0.58} />
        </mesh>
        <mesh position={[0.52, 1.45, 0.14]}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>

      {/* Ground-Floor Shuttered Windows (Left & Right of Porch) */}
      <ShutteredWindow3D
        position={[-bodyW * 0.31, 2.65, bodyD / 2 + 0.04]}
        shutterColor={shutterColor}
        winTex={winTex}
        isNight={isNight}
        withFlowerBox
      />
      <ShutteredWindow3D
        position={[bodyW * 0.31, 2.65, bodyD / 2 + 0.04]}
        shutterColor={shutterColor}
        winTex={winTex}
        isNight={isNight}
        withFlowerBox
      />

      {/* Second-Floor Windows (if Two-Story Family Detached House!) */}
      {isTwoStory && (
        <>
          <ShutteredWindow3D
            position={[-bodyW * 0.28, 6.05, bodyD / 2 + 0.04]}
            shutterColor={shutterColor}
            winTex={winTex}
            isNight={isNight}
          />
          <ShutteredWindow3D
            position={[0, 6.05, bodyD / 2 + 0.04]}
            shutterColor={shutterColor}
            winTex={winTex}
            isNight={isNight}
            withFlowerBox
          />
          <ShutteredWindow3D
            position={[bodyW * 0.28, 6.05, bodyD / 2 + 0.04]}
            shutterColor={shutterColor}
            winTex={winTex}
            isNight={isNight}
          />
        </>
      )}

      {/* Optional Side Garage */}
      {showGarage && (
        <group position={[bodyW / 2 + 2.2, 0, -0.4]}>
          <mesh position={[0, 2.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 4.2, 5.8]} />
            <meshStandardMaterial map={plasterTex} roughness={0.82} />
          </mesh>
          <mesh position={[0, 4.35, 0]} castShadow>
            <boxGeometry args={[4.8, 0.38, 6.2]} />
            <meshStandardMaterial color={roofColor} roughness={0.62} />
          </mesh>
          {/* Slatted White Garage Door */}
          <mesh position={[0, 1.55, 2.94]}>
            <boxGeometry args={[3.4, 2.8, 0.12]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
          </mesh>
        </group>
      )}

      {/* Front Yard Hedge Bushes */}
      {[-bodyW * 0.38, bodyW * 0.38].map((bx, i) => (
        <mesh key={i} position={[bx, 0.55, bodyD / 2 + 1.65]} castShadow>
          <sphereGeometry args={[0.72, 12, 10]} />
          <meshStandardMaterial color="#16a34a" roughness={0.85} />
        </mesh>
      ))}

      {/* Classic White Wooden Picket Fence along Front Yard */}
      {showFence && (
        <group position={[0, 0, bodyD / 2 + 3.7]}>
          {/* Left & Right Fence Rails (open in middle for front walkway!) */}
          {[-bodyW * 0.36, bodyW * 0.36].map((fx, i) => (
            <group key={i} position={[fx, 0, 0]}>
              <mesh position={[0, 0.85, 0]}>
                <boxGeometry args={[bodyW * 0.44, 0.1, 0.08]} />
                <meshStandardMaterial color="#f8fafc" />
              </mesh>
              <mesh position={[0, 0.35, 0]}>
                <boxGeometry args={[bodyW * 0.44, 0.1, 0.08]} />
                <meshStandardMaterial color="#f8fafc" />
              </mesh>
              {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((px, pi) => (
                <mesh key={pi} position={[px, 0.62, 0]} castShadow>
                  <boxGeometry args={[0.18, 1.24, 0.08]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.55} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      )}

      {/* Cute Roadside Mailbox */}
      {showMailbox && (
        <group position={[1.45, 0, bodyD / 2 + 3.9]}>
          <mesh position={[0, 0.72, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.08, 1.44, 8]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0, 1.48, 0]} castShadow>
            <boxGeometry args={[0.42, 0.36, 0.68]} />
            <meshStandardMaterial color="#ef4444" roughness={0.35} />
          </mesh>
        </group>
      )}
    </group>
  );
};
