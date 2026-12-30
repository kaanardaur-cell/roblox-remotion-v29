import React, {useMemo} from 'react';
import * as THREE from 'three';
import {
  getArchitecturalStuccoPBR,
  getArchitecturalWindowTex,
  getLinearContactAOTex,
  getSlateStoneWallPBR,
} from '../lighting/RealisticMaterialsV19';
import {GroundedShadow} from '../lighting/StudioVisualPolish';

function detHash2D(x: number, z: number): number {
  const h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return h - Math.floor(h);
}

function smoothNoise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = detHash2D(ix, iz);
  const b = detHash2D(ix + 1, iz);
  const c = detHash2D(ix, iz + 1);
  const d = detHash2D(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2D(x: number, z: number): number {
  let v = 0;
  let amp = 0.52;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    v += amp * smoothNoise2D(x * freq, z * freq);
    freq *= 2.05;
    amp *= 0.48;
  }
  return v;
}

/**
 * Deterministic height evaluator shared by SculptedMountainRangeV19 and slope pine trees
 * so every ridge pine snaps 100% cleanly onto the sculpted mountain terrain!
 */
export function evalMountainHeightV19(x: number, z: number): number {
  // Keep central town basin completely flat (x in [-24..24], z in [-34..26])
  const dx = Math.max(0, Math.abs(x) - 24);
  const dzBack = Math.max(0, -z - 33);
  const dzFront = Math.max(0, z - 28);
  const radialDist = Math.sqrt(dx * dx + dzBack * dzBack * 1.1 + dzFront * dzFront);

  const basinMask = Math.min(1, Math.pow(radialDist / 58, 1.38));
  const ridgeNoise = fbm2D(x * 0.024 + 12.4, z * 0.024 + 7.8);
  const secondaryRidge = fbm2D(x * 0.058 + 3.1, z * 0.058 - 4.7);

  // Natural U-shaped alpine valley dip in center-back so blue sky & volumetric clouds fill upper 40% of frame!
  const centerValleyFactor = 0.62 + 0.52 * Math.min(1, Math.abs(x) / 42);
  const backBoost = z < -30 ? 1.15 : 0.82;
  return basinMask * (5.2 + ridgeNoise * 21.0 + secondaryRidge * 5.2) * centerValleyFactor * backBoost - 0.14;
}

/**
 * Engine V19 Sculpted Vertex-Displaced Mountain & Ridge Valley Terrain:
 * Replaces cartoonish green spheres with natural sweeping alpine mountain ridges
 * surrounding the town valley (flat usable center, dramatic sculpted slopes around perimeter)!
 */
export const SculptedMountainRangeV19: React.FC<{
  mode?: 'alpineGreen' | 'winterSnow' | 'goldenValley' | 'nightAlpine';
}> = ({mode = 'alpineGreen'}) => {
  const geom = useMemo(() => {
    const g = new THREE.PlaneGeometry(240, 220, 78, 72);
    g.rotateX(-Math.PI / 2);

    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);

    const cLow = new THREE.Color(
      mode === 'winterSnow'
        ? '#cbd6e2'
        : mode === 'nightAlpine'
          ? '#1e2c42'
          : mode === 'goldenValley'
            ? '#4d6f44'
            : '#3f6e44',
    );
    const cMid = new THREE.Color(
      mode === 'winterSnow'
        ? '#dce4ee'
        : mode === 'nightAlpine'
          ? '#273852'
          : mode === 'goldenValley'
            ? '#648554'
            : '#558453',
    );
    const cPeak = new THREE.Color(
      mode === 'winterSnow'
        ? '#f2f6fa'
        : mode === 'nightAlpine'
          ? '#3d5170'
          : mode === 'goldenValley'
            ? '#94a87e'
            : '#8ba88e',
    );
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const height = evalMountainHeightV19(x, z);
      pos.setY(i, height);

      const hNorm = Math.min(1, Math.max(0, height) / 24);
      if (hNorm < 0.55) {
        tmp.copy(cLow).lerp(cMid, hNorm / 0.55);
      } else {
        tmp.copy(cMid).lerp(cPeak, (hNorm - 0.55) / 0.45);
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, [mode]);

  return (
    <mesh geometry={geom} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.94} metalness={0.02} />
    </mesh>
  );
};

/**
 * Engine V19 Layered Realistic Evergreen Pine / Spruce Tree:
 * Tapered bark trunk + 7 stacked organic radial branch whorls (NOT lollipop balls!),
 * supporting lush alpine green or crisp snow-dusted spruce silhouettes!
 */
export const RealisticPineTreeV19: React.FC<{
  position: [number, number, number];
  scale?: number;
  rotationY?: number;
  snowDusted?: boolean;
}> = ({position, scale = 1, rotationY = 0, snowDusted = false}) => {
  const tiers = [
    {y: 2.35, r: 2.25, h: 1.55, count: 6, col: snowDusted ? '#8fa3ad' : '#254d38'},
    {y: 3.35, r: 1.98, h: 1.45, count: 6, col: snowDusted ? '#9db0ba' : '#2c5c42'},
    {y: 4.35, r: 1.72, h: 1.38, count: 6, col: snowDusted ? '#b4c5ce' : '#336b4b'},
    {y: 5.3, r: 1.44, h: 1.28, count: 5, col: snowDusted ? '#c7d5dd' : '#3a7a55'},
    {y: 6.2, r: 1.15, h: 1.18, count: 5, col: snowDusted ? '#d9e4eb' : '#438a60'},
    {y: 7.0, r: 0.82, h: 1.08, count: 4, col: snowDusted ? '#e6eff5' : '#4c996b'},
    {y: 7.75, r: 0.48, h: 1.02, count: 1, col: snowDusted ? '#f1f6fa' : '#57a876'},
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <GroundedShadow position={[0, 0, 0]} radius={2.2} opacity={0.34} />
      {/* Tapered Organic Bark Trunk */}
      <mesh position={[0, 2.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.38, 4.6, 10]} />
        <meshStandardMaterial color="#4e3b31" roughness={0.94} />
      </mesh>
      {/* Multi-Whorl Layered Spruce Boughs */}
      {tiers.map((tier, tIdx) => (
        <group key={tIdx} position={[0, tier.y, 0]} rotation={[0, tIdx * 0.65, 0]}>
          {/* Core dense bough cone */}
          <mesh castShadow receiveShadow>
            <coneGeometry args={[tier.r, tier.h, 7]} />
            <meshStandardMaterial color={tier.col} roughness={0.88} flatShading />
          </mesh>
          {/* Asymmetrical protruding outer needle branch tufts */}
          {tier.count > 1 &&
            Array.from({length: tier.count}, (_, bIdx) => {
              const ang = (bIdx / tier.count) * Math.PI * 2 + tIdx * 0.42;
              const dist = tier.r * 0.46;
              return (
                <mesh
                  key={bIdx}
                  position={[Math.cos(ang) * dist, -tier.h * 0.14, Math.sin(ang) * dist]}
                  rotation={[Math.sin(ang) * 0.32, -ang, -Math.cos(ang) * 0.32]}
                  castShadow
                  receiveShadow
                >
                  <coneGeometry args={[tier.r * 0.44, tier.h * 0.72, 5]} />
                  <meshStandardMaterial
                    color={snowDusted && bIdx % 2 === 0 ? '#eef4f8' : tier.col}
                    roughness={0.86}
                    flatShading
                  />
                </mesh>
              );
            })}
        </group>
      ))}
    </group>
  );
};

/**
 * Engine V19 Realistic Architectural Building:
 * Features gabled pitched roof OR curved workshop barrel-roof OR main-street multi-story cornice,
 * REAL recessed 3D doorway porch alcove (authentic deep shadow pocket!), recessed multi-pane windows,
 * dark stone retaining planters, striped shop awning, and ground contact AO!
 */
export const ArchitecturalBuildingV19: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  depth?: number;
  wallColor?: string;
  roofColor?: string;
  trimColor?: string;
  style?: 'gabledHouse' | 'mainStreet' | 'workshopArch';
  signText?: string;
  awningColor?: string;
  isNight?: boolean;
}> = ({
  position,
  rotation = [0, 0, 0],
  width = 10,
  height = 10,
  depth = 8.4,
  wallColor = '#eceff3',
  roofColor = '#6f7b87',
  trimColor = '#4a5564',
  style = 'mainStreet',
  signText,
  awningColor = '#3b82f6',
  isNight = false,
}) => {
  const stucco = useMemo(() => getArchitecturalStuccoPBR(wallColor, 2, 2), [wallColor]);
  const slate = useMemo(() => getSlateStoneWallPBR(3, 1), []);
  const winTex = useMemo(() => getArchitecturalWindowTex(isNight, 2, 2, '#eef2f6'), [isNight]);
  const wideWinTex = useMemo(() => getArchitecturalWindowTex(isNight, 4, 3, '#64748b'), [isNight]);
  const aoTex = useMemo(() => getLinearContactAOTex(), []);

  const signTex = useMemo(() => {
    if (!signText) return null;
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 112;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 112);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 504, 104);
    ctx.fillStyle = '#1e293b';
    ctx.font = '800 50px "Segoe UI", "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(signText, 256, 58, 460);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [signText]);

  const gableGeom = useMemo(() => {
    const shape = new THREE.Shape();
    const hw = width * 0.5;
    const gh = Math.min(4.2, width * 0.34);
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(0, gh);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {depth: depth, bevelEnabled: false});
    g.translate(0, 0, -depth * 0.5);
    g.computeVertexNormals();
    return g;
  }, [width, depth]);

  const archGeom = useMemo(() => {
    const shape = new THREE.Shape();
    const r = width * 0.48;
    shape.absarc(0, 0, r, 0, Math.PI, false);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {depth: depth * 0.96, bevelEnabled: false});
    g.translate(0, 0, -depth * 0.48);
    g.computeVertexNormals();
    return g;
  }, [width, depth]);

  const gableH = Math.min(4.2, width * 0.34);
  const slopeLen = Math.sqrt((width * 0.5 + 0.55) ** 2 + gableH ** 2);
  const slopeAng = Math.atan2(gableH, width * 0.5);
  const upperFloors = style === 'mainStreet' ? Math.max(1, Math.min(3, Math.floor((height - 4) / 3.4))) : 0;

  return (
    <group position={position} rotation={rotation}>
      {/* Ground Contact AO Strip along front & sides */}
      <mesh position={[0, 0.025, depth / 2 + 0.55]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width + 1.2, 1.3]} />
        <meshBasicMaterial map={aoTex} transparent depthWrite={false} />
      </mesh>

      {/* Main Architectural Body (split cleanly so right-side porch alcove has real 3D inset depth!) */}
      <mesh position={[-width * 0.16, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width * 0.68, height, depth]} />
        <meshStandardMaterial
          map={stucco.map}
          bumpMap={stucco.bumpMap}
          bumpScale={0.04}
          roughness={0.86}
        />
      </mesh>
      {/* Back half behind recessed porch alcove */}
      <mesh position={[width * 0.34, height / 2, -depth * 0.14]} castShadow receiveShadow>
        <boxGeometry args={[width * 0.32, height, depth * 0.72]} />
        <meshStandardMaterial
          map={stucco.map}
          bumpMap={stucco.bumpMap}
          bumpScale={0.04}
          roughness={0.86}
        />
      </mesh>
      {/* Porch Overhang Upper Wall & Right Pillar forming true shadowed entryway alcove! */}
      <mesh position={[width * 0.34, height - (height - 3.9) / 2, depth * 0.36]} castShadow receiveShadow>
        <boxGeometry args={[width * 0.32, Math.max(1.2, height - 3.9), depth * 0.28]} />
        <meshStandardMaterial
          map={stucco.map}
          bumpMap={stucco.bumpMap}
          bumpScale={0.04}
          roughness={0.86}
        />
      </mesh>
      <mesh position={[width * 0.47, 1.95, depth * 0.44]} castShadow receiveShadow>
        <boxGeometry args={[0.62, 3.9, 0.75]} />
        <meshStandardMaterial
          map={stucco.map}
          bumpMap={stucco.bumpMap}
          bumpScale={0.04}
          roughness={0.84}
        />
      </mesh>

      {/* Deep Recessed Entryway Door + Step Threshold */}
      <mesh position={[width * 0.32, 1.65, depth * 0.23]} castShadow>
        <boxGeometry args={[1.65, 3.1, 0.16]} />
        <meshStandardMaterial color="#18202c" roughness={0.28} metalness={0.3} />
      </mesh>
      <mesh position={[width * 0.32, 1.85, depth * 0.28]}>
        <planeGeometry args={[1.18, 2.3]} />
        <meshStandardMaterial map={winTex} roughness={0.14} metalness={0.35} />
      </mesh>
      <mesh position={[width * 0.34, 0.08, depth * 0.37]} receiveShadow>
        <boxGeometry args={[width * 0.34, 0.16, depth * 0.32]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.88} />
      </mesh>

      {/* Large Ground-Floor Architectural Multi-Pane Window + Stone Retaining Planter Wall */}
      <group position={[-width * 0.18, 2.35, depth / 2 + 0.03]}>
        <mesh castShadow>
          <boxGeometry args={[width * 0.52, 2.75, 0.18]} />
          <meshStandardMaterial color={trimColor} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.1]}>
          <planeGeometry args={[width * 0.48, 2.45]} />
          <meshStandardMaterial
            map={wideWinTex}
            roughness={0.14}
            metalness={0.32}
            emissive={isNight ? '#f59e0b' : '#000000'}
            emissiveIntensity={isNight ? 0.65 : 0}
          />
        </mesh>
      </group>
      {/* Textured Dark Slate Stone Planter Wall along Ground Front (just like Frame 2!) */}
      <mesh position={[-width * 0.18, 0.62, depth / 2 + 0.56]} castShadow receiveShadow>
        <boxGeometry args={[width * 0.56, 1.24, 0.92]} />
        <meshStandardMaterial
          map={slate.map}
          bumpMap={slate.bumpMap}
          bumpScale={0.08}
          roughness={0.92}
        />
      </mesh>

      {/* Optional Striped Boutique Awning */}
      {style === 'mainStreet' && (
        <group position={[-width * 0.16, 4.05, depth / 2 + 0.72]} rotation={[0.3, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[width * 0.62, 0.14, 1.45]} />
            <meshStandardMaterial color={awningColor} roughness={0.72} />
          </mesh>
          {[-1.8, -0.6, 0.6, 1.8].map((sx, idx) => (
            <mesh key={idx} position={[sx, 0.015, 0]}>
              <boxGeometry args={[0.52, 0.15, 1.47]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.72} />
            </mesh>
          ))}
        </group>
      )}

      {/* Upper-Story Recessed Windows on Main Street Buildings */}
      {upperFloors > 0 &&
        Array.from({length: upperFloors}, (_, fl) => {
          const wy = 5.9 + fl * 3.2;
          const cols = Math.max(2, Math.round(width / 3.0));
          return Array.from({length: cols}, (_, ci) => {
            const wx = ((ci + 0.5) / cols - 0.5) * (width * 0.78);
            return (
              <group key={`${fl}_${ci}`} position={[wx, wy, depth / 2 + 0.05]}>
                <mesh castShadow>
                  <boxGeometry args={[1.65, 1.9, 0.16]} />
                  <meshStandardMaterial color="#f1f5f9" roughness={0.62} />
                </mesh>
                <mesh position={[0, 0, 0.095]}>
                  <planeGeometry args={[1.38, 1.62]} />
                  <meshStandardMaterial
                    map={winTex}
                    roughness={0.14}
                    metalness={0.35}
                    emissive={isNight ? '#fbbf24' : '#000000'}
                    emissiveIntensity={isNight ? 0.85 : 0}
                  />
                </mesh>
                {/* Concrete Window Sill */}
                <mesh position={[0, -0.98, 0.12]} castShadow>
                  <boxGeometry args={[1.82, 0.14, 0.28]} />
                  <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
                </mesh>
              </group>
            );
          });
        })}

      {/* Roof Architectures: Gabled Pitched Roof / Curved Workshop Arch / Main Street Cornice */}
      {style === 'gabledHouse' && (
        <group position={[0, height, 0]}>
          <mesh geometry={gableGeom} castShadow receiveShadow>
            <meshStandardMaterial
              map={stucco.map}
              bumpMap={stucco.bumpMap}
              bumpScale={0.04}
              roughness={0.86}
            />
          </mesh>
          {/* Left & Right Overhanging Pitched Roof Planes */}
          <mesh
            position={[-width * 0.25 - 0.1, gableH * 0.5 + 0.08, 0]}
            rotation={[0, 0, slopeAng]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[slopeLen, 0.24, depth + 0.9]} />
            <meshStandardMaterial color={roofColor} roughness={0.76} />
          </mesh>
          <mesh
            position={[width * 0.25 + 0.1, gableH * 0.5 + 0.08, 0]}
            rotation={[0, 0, -slopeAng]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[slopeLen, 0.24, depth + 0.9]} />
            <meshStandardMaterial color={roofColor} roughness={0.76} />
          </mesh>
        </group>
      )}

      {style === 'workshopArch' && (
        <group position={[0, height, 0]}>
          {/* Symmetric Curved Industrial Hangar / Workshop Barrel Roof (matching Frame 2!) */}
          <mesh geometry={archGeom} castShadow receiveShadow>
            <meshStandardMaterial color={roofColor} roughness={0.74} />
          </mesh>
          <mesh position={[0, width * 0.16, depth * 0.49]}>
            <planeGeometry args={[width * 0.56, 2.2]} />
            <meshStandardMaterial map={wideWinTex} roughness={0.18} metalness={0.3} />
          </mesh>
        </group>
      )}

      {style === 'mainStreet' && (
        <group position={[0, height, 0]}>
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[width + 0.65, 0.7, depth + 0.65]} />
            <meshStandardMaterial color={roofColor} roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.9, 0]} castShadow>
            <boxGeometry args={[width - 0.4, 0.5, depth - 0.4]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
          </mesh>
        </group>
      )}

      {/* Crisp Architectural Signboard */}
      {signTex && (
        <mesh
          position={[0, style === 'workshopArch' ? height + width * 0.36 : 4.55, depth / 2 + 0.22]}
          castShadow
        >
          <boxGeometry args={[Math.min(width * 0.55, 4.4), 0.92, 0.16]} />
          <meshStandardMaterial map={signTex} roughness={0.42} />
        </mesh>
      )}
    </group>
  );
};

/**
 * Engine V19 Detailed Modern Sports Sedan (inspired directly by Frame 1's Civic-style car!):
 * Sculpted hood, aerodynamic bumper & intake grille, angular LED headlights, sky-reflecting
 * tinted windshield, side mirrors, dark rubber tires with metallic multi-spoke alloy rims!
 */
export const DetailedModernSedanV19: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  bodyColor?: string;
  headlightsOn?: boolean;
}> = ({position, rotationY = 0, bodyColor = '#4b5563', headlightsOn = true}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Soft Underbody Contact Shadow */}
    <GroundedShadow position={[0, 0, 0]} radius={2.55} opacity={0.58} />

    {/* Lower Sculpted Chassis Body */}
    <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.16, 0.74, 4.75]} />
      <meshStandardMaterial color={bodyColor} roughness={0.28} metalness={0.48} />
    </mesh>
    {/* Sloped Sport Hood */}
    <mesh position={[0, 1.06, 1.38]} rotation={[0.14, 0, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.06, 0.22, 1.68]} />
      <meshStandardMaterial color={bodyColor} roughness={0.26} metalness={0.5} />
    </mesh>
    {/* Aerodynamic Cabin & Roofline */}
    <mesh position={[0, 1.46, -0.22]} castShadow receiveShadow>
      <boxGeometry args={[1.86, 0.68, 2.28]} />
      <meshStandardMaterial color={bodyColor} roughness={0.26} metalness={0.48} />
    </mesh>
    {/* Angled Tinted Sky-Reflecting Front Windshield */}
    <mesh position={[0, 1.41, 0.96]} rotation={[-0.58, 0, 0]}>
      <boxGeometry args={[1.78, 0.08, 0.92]} />
      <meshStandardMaterial color="#1e293b" roughness={0.08} metalness={0.82} />
    </mesh>
    {/* Angled Rear Glass */}
    <mesh position={[0, 1.41, -1.42]} rotation={[0.54, 0, 0]}>
      <boxGeometry args={[1.76, 0.08, 0.92]} />
      <meshStandardMaterial color="#1e293b" roughness={0.08} metalness={0.82} />
    </mesh>
    {/* Side Windows */}
    {[-0.94, 0.94].map((sx, idx) => (
      <mesh key={idx} position={[sx, 1.46, -0.22]}>
        <boxGeometry args={[0.04, 0.5, 1.95]} />
        <meshStandardMaterial color="#1e293b" roughness={0.1} metalness={0.78} />
      </mesh>
    ))}
    {/* Side Mirrors */}
    {[-1.12, 1.12].map((mx, idx) => (
      <mesh key={idx} position={[mx, 1.2, 0.68]} castShadow>
        <boxGeometry args={[0.24, 0.14, 0.22]} />
        <meshStandardMaterial color={bodyColor} roughness={0.3} metalness={0.45} />
      </mesh>
    ))}

    {/* Front Grille, Chrome Accent Bar & Lower Side Intakes */}
    <mesh position={[0, 0.86, 2.38]}>
      <boxGeometry args={[1.88, 0.22, 0.08]} />
      <meshStandardMaterial color="#111827" roughness={0.55} />
    </mesh>
    <mesh position={[0, 0.96, 2.39]}>
      <boxGeometry args={[1.64, 0.09, 0.08]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.8} />
    </mesh>
    <mesh position={[0, 0.54, 2.38]}>
      <boxGeometry args={[1.92, 0.26, 0.1]} />
      <meshStandardMaterial color="#1f2937" roughness={0.65} />
    </mesh>
    {/* Sharp Angular LED Headlights */}
    {[-0.72, 0.72].map((hx, idx) => (
      <mesh key={idx} position={[hx, 0.92, 2.39]} rotation={[0, hx > 0 ? -0.18 : 0.18, 0]}>
        <boxGeometry args={[0.56, 0.17, 0.08]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#f8fafc"
          emissiveIntensity={headlightsOn ? 1.8 : 0.2}
          roughness={0.12}
        />
      </mesh>
    ))}
    {/* Red Rear Taillights */}
    {[-0.74, 0.74].map((tx, idx) => (
      <mesh key={idx} position={[tx, 0.94, -2.39]}>
        <boxGeometry args={[0.52, 0.16, 0.06]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#dc2626"
          emissiveIntensity={headlightsOn ? 1.4 : 0.25}
          roughness={0.18}
        />
      </mesh>
    ))}

    {/* 4 Realistic Tires + Metallic Multi-Spoke Alloy Rims */}
    {[
      [-1.04, 0.42, 1.48],
      [1.04, 0.42, 1.48],
      [-1.04, 0.42, -1.48],
      [1.04, 0.42, -1.48],
    ].map(([wx, wy, wz], idx) => (
      <group key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.28, 22]} />
          <meshStandardMaterial color="#1e242d" roughness={0.86} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.28, 0.28, 0.3, 16]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.22} metalness={0.85} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.1, 0.1, 0.32, 10]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.7} />
        </mesh>
      </group>
    ))}
  </group>
);

/**
 * Engine V19 Outdoor Plaza Fair / Market Stall with Bulb String Lights & Overhead Pennants (Frames 3 & 4!)
 */
export const CarnivalFairStallV19: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  accentColor?: string;
  isNight?: boolean;
}> = ({position, rotationY = 0, accentColor = '#3b82f6', isNight = false}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Counter Base */}
    <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
      <boxGeometry args={[6.4, 1.4, 2.2]} />
      <meshStandardMaterial color="#e2e8f0" roughness={0.82} />
    </mesh>
    {/* Back Wall & Side Pillars */}
    <mesh position={[0, 2.4, -0.98]} castShadow receiveShadow>
      <boxGeometry args={[6.4, 3.4, 0.22]} />
      <meshStandardMaterial color="#cbd5e1" roughness={0.84} />
    </mesh>
    {[-3.05, 3.05].map((px, i) => (
      <mesh key={i} position={[px, 2.45, 0.95]} castShadow>
        <boxGeometry args={[0.24, 3.6, 0.24]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.72} />
      </mesh>
    ))}
    {/* Overhanging Canopy Roof */}
    <mesh position={[0, 4.35, 0.15]} castShadow receiveShadow>
      <boxGeometry args={[6.9, 0.38, 2.9]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.76} />
    </mesh>
    {/* Hanging Festive 3D String Light Bulbs under Eaves */}
    {[-2.8, -2.0, -1.2, -0.4, 0.4, 1.2, 2.0, 2.8].map((bx, i) => (
      <mesh key={i} position={[bx, 3.98, 1.52]} castShadow>
        <sphereGeometry args={[0.13, 10, 10]} />
        <meshStandardMaterial
          color={isNight ? '#fef08a' : '#64748b'}
          emissive={isNight ? '#fbbf24' : '#000000'}
          emissiveIntensity={isNight ? 2.8 : 0}
          roughness={0.3}
        />
      </mesh>
    ))}
    {/* Overhead Triangle Pennant Flags */}
    {[-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4].map((fx, i) => (
      <mesh key={i} position={[fx, 4.82, 1.48]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.24, 0.42, 3]} />
        <meshStandardMaterial color={i % 2 === 0 ? accentColor : '#f8fafc'} roughness={0.7} />
      </mesh>
    ))}
  </group>
);
