import React, {useMemo} from 'react';
import * as THREE from 'three';

function createSignTexture(
  title: string,
  subtitle: string,
  bgColor: string,
  borderColor: string,
  titleColor: string,
  subtitleColor: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Neon border frame
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

    // Main title
    ctx.fillStyle = titleColor;
    ctx.font = '900 108px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = borderColor;
    ctx.shadowBlur = 18;
    ctx.fillText(title, canvas.width / 2, subtitle ? 105 : 132);

    if (subtitle) {
      ctx.shadowBlur = 0;
      ctx.fillStyle = subtitleColor;
      ctx.font = '800 38px "Segoe UI", Arial, sans-serif';
      ctx.fillText(subtitle, canvas.width / 2, 198);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCheckeredFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const tiles = 8;
    const size = canvas.width / tiles;
    for (let y = 0; y < tiles; y++) {
      for (let x = 0; x < tiles; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#e2e8f0' : '#cbd5e1';
        ctx.fillRect(x * size, y * size, size, size);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.strokeRect(x * size, y * size, size, size);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createPosScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 192);
    ctx.fillStyle = '#22c55e';
    ctx.font = '900 32px monospace';
    ctx.fillText('AURA POS', 18, 42);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 22px monospace';
    ctx.fillText('AURA MEAL   $9.99', 18, 92);
    ctx.fillText('AURA WATER  $2.00', 18, 126);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 28px monospace';
    ctx.fillText('TOTAL: $11.99', 18, 170);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBagLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 44px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AURA', 128, 108);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px "Segoe UI", Arial, sans-serif';
    ctx.fillText('MARKET', 128, 154);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface AuraMarketInteriorProps {
  /** Whether to highlight the glass EXIT door behind the counter/side (great for "didn't even make it to the door!") */
  showExitDoor?: boolean;
}

/**
 * Stylized 3D late-night convenience store: "AURA MARKET"
 * Built with real floor tiles, glowing neon sign, checkout counter + POS cash register + takeout bag,
 * stocked snack shelves, illuminated drink cooler fridge, ceiling fluorescent lights, and an EXIT door.
 */
export const AuraMarketInterior: React.FC<AuraMarketInteriorProps> = ({showExitDoor = true}) => {
  const floorTex = useMemo(() => createCheckeredFloorTexture(), []);
  const mainSignTex = useMemo(
    () => createSignTexture('AURA MARKET', 'OPEN 24/7  •  +1000 AURA DEALS', '#0b1120', '#38bdf8', '#fde047', '#7dd3fc'),
    [],
  );
  const drinksSignTex = useMemo(
    () => createSignTexture('AURA DRINKS', '', '#082f49', '#22d3ee', '#38bdf8', '#ffffff'),
    [],
  );
  const snacksSignTex = useMemo(
    () => createSignTexture('SIGMA SNACKS', '', '#451a03', '#f59e0b', '#fde047', '#ffffff'),
    [],
  );
  const exitSignTex = useMemo(
    () => createSignTexture('EXIT', '', '#450a0a', '#ef4444', '#ffffff', ''),
    [],
  );
  const posTex = useMemo(() => createPosScreenTexture(), []);
  const bagTex = useMemo(() => createBagLabelTexture(), []);

  const snackColors = ['#ef4444', '#facc15', '#3b82f6', '#22c55e', '#a855f7', '#f97316'];
  const bottleColors = ['#38bdf8', '#22c55e', '#f472b6', '#facc15', '#c084fc'];

  return (
    <group>
      {/* Bright convenience-store interior lighting */}
      <ambientLight intensity={0.78} color="#f1f5f9" />
      <hemisphereLight args={['#e0f2fe', '#334155', 0.6]} />
      <directionalLight
        position={[3, 12, 6]}
        intensity={1.15}
        color="#fffbeb"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
      />
      <pointLight position={[0, 7.6, -1.2]} intensity={2.2} distance={24} color="#e0f2fe" />
      <pointLight position={[-4.5, 5.5, -2.5]} intensity={1.4} distance={14} color="#38bdf8" />
      <pointLight position={[4.5, 5.5, -2.5]} intensity={1.3} distance={14} color="#fef08a" />

      {/* Clean Tiled Store Floor at y = 0 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]} receiveShadow>
        <planeGeometry args={[28, 26]} />
        <meshStandardMaterial map={floorTex} roughness={0.38} metalness={0.06} />
      </mesh>

      {/* High Ceiling (y = 14.8) so high-angle CCTV cameras stay 100% INSIDE the store! */}
      <mesh position={[0, 14.8, -2]}>
        <boxGeometry args={[28, 0.3, 28]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      {[-3.4, 0, 3.4].map((lx, i) => (
        <mesh key={i} position={[lx, 12.4, -2.5]}>
          <boxGeometry args={[0.95, 0.16, 12.5]} />
          <meshStandardMaterial color="#ffffff" emissive="#e0f2fe" emissiveIntensity={1.6} />
        </mesh>
      ))}

      {/* Tall Back Wall */}
      <mesh position={[0, 7.4, -7.2]} receiveShadow>
        <boxGeometry args={[26, 14.8, 0.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} />
      </mesh>
      {/* Neon cyan horizontal accent band on back wall */}
      <mesh position={[0, 4.9, -6.96]}>
        <boxGeometry args={[25.6, 0.16, 0.08]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.3} />
      </mesh>
      {/* Big Glowing "AURA MARKET" Main Sign */}
      <mesh position={[0, 6.95, -6.92]}>
        <boxGeometry args={[7.8, 1.95, 0.18]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      <mesh position={[0, 6.95, -6.81]}>
        <planeGeometry args={[7.65, 1.82]} />
        <meshStandardMaterial map={mainSignTex} emissive="#ffffff" emissiveMap={mainSignTex} emissiveIntensity={0.75} />
      </mesh>

      {/* Left & Right Tall Walls */}
      <mesh position={[-9.5, 7.4, -1.5]} receiveShadow>
        <boxGeometry args={[0.4, 14.8, 22]} />
        <meshStandardMaterial color="#334155" roughness={0.75} />
      </mesh>
      <mesh position={[9.5, 7.4, -1.5]} receiveShadow>
        <boxGeometry args={[0.4, 14.8, 22]} />
        <meshStandardMaterial color="#334155" roughness={0.75} />
      </mesh>

      {/* ===== CHECKOUT COUNTER (Center-Back, z = -1.9) ===== */}
      <group position={[0, 0, -1.9]}>
        {/* Main counter body */}
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.2, 2.7, 1.55]} />
          <meshStandardMaterial color="#0f172a" roughness={0.55} />
        </mesh>
        {/* Front glowing neon trim */}
        <mesh position={[0, 2.38, 0.79]}>
          <boxGeometry args={[6.0, 0.14, 0.06]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.4} />
        </mesh>
        <mesh position={[0, 0.35, 0.79]}>
          <boxGeometry args={[6.0, 0.12, 0.06]} />
          <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={1.0} />
        </mesh>
        {/* Clean countertop */}
        <mesh position={[0, 2.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.45, 0.18, 1.78]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.1} />
        </mesh>

        {/* POS Cash Register Monitor (Left side of counter) */}
        <group position={[-1.7, 2.87, 0.05]} rotation={[0, 0.25, 0]}>
          <mesh position={[0, 0.14, 0]} castShadow>
            <boxGeometry args={[1.05, 0.28, 0.85]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.56, -0.08]} castShadow>
            <boxGeometry args={[0.16, 0.55, 0.16]} />
            <meshStandardMaterial color="#334155" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.96, -0.04]} rotation={[-0.22, 0, 0]} castShadow>
            <boxGeometry args={[0.96, 0.72, 0.1]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.96, 0.02]} rotation={[-0.22, 0, 0]}>
            <planeGeometry args={[0.84, 0.6]} />
            <meshStandardMaterial map={posTex} emissive="#ffffff" emissiveMap={posTex} emissiveIntensity={0.75} />
          </mesh>
        </group>

        {/* Takeout Food Bag ("AURA MARKET") in center-right of counter */}
        <group position={[0.45, 2.87, 0.15]}>
          <mesh position={[0, 0.54, 0]} castShadow>
            <boxGeometry args={[0.78, 1.08, 0.52]} />
            <meshStandardMaterial color="#d97706" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.56, 0.27]}>
            <planeGeometry args={[0.68, 0.78]} />
            <meshStandardMaterial map={bagTex} roughness={0.8} />
          </mesh>
          {/* Folded top edge */}
          <mesh position={[0, 1.12, 0]}>
            <boxGeometry args={[0.8, 0.1, 0.36]} />
            <meshStandardMaterial color="#b45309" roughness={0.9} />
          </mesh>
        </group>

        {/* Mini Impulse Candy Rack (Right end of counter) */}
        <group position={[2.2, 2.87, 0.1]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[1.1, 0.9, 0.55]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
          {[-0.32, 0, 0.32].map((cx, idx) => (
            <mesh key={idx} position={[cx, 0.62, 0.12]}>
              <boxGeometry args={[0.22, 0.42, 0.24]} />
              <meshStandardMaterial color={snackColors[idx]} roughness={0.4} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ===== ILLUMINATED DRINK COOLER FRIDGE (Left Back Wall) ===== */}
      <group position={[-4.8, 0, -5.8]} rotation={[0, 0.18, 0]}>
        <mesh position={[0, 3.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 6.0, 1.4]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        {/* Bright backlit fridge interior */}
        <mesh position={[0, 2.8, 0.62]}>
          <planeGeometry args={[3.0, 4.4]} />
          <meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={0.75} />
        </mesh>
        {/* Top "AURA DRINKS" header */}
        <mesh position={[0, 5.45, 0.72]}>
          <planeGeometry args={[3.1, 0.72]} />
          <meshStandardMaterial map={drinksSignTex} emissive="#ffffff" emissiveMap={drinksSignTex} emissiveIntensity={0.65} />
        </mesh>
        {/* 4 rows of colorful glowing drink bottles */}
        {[1.1, 2.15, 3.2, 4.25].map((ry, rIdx) => (
          <group key={rIdx} position={[0, ry, 0.52]}>
            <mesh position={[0, -0.32, 0.1]}>
              <boxGeometry args={[3.0, 0.08, 0.6]} />
              <meshStandardMaterial color="#e2e8f0" />
            </mesh>
            {[-1.1, -0.55, 0, 0.55, 1.1].map((bx, bIdx) => (
              <mesh key={bIdx} position={[bx, 0.08, 0.12]}>
                <cylinderGeometry args={[0.14, 0.15, 0.62, 10]} />
                <meshStandardMaterial
                  color={bottleColors[(rIdx + bIdx) % bottleColors.length]}
                  emissive={bottleColors[(rIdx + bIdx) % bottleColors.length]}
                  emissiveIntensity={0.28}
                  roughness={0.22}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* ===== STOCKED SNACK SHELF UNIT (Right Back Wall) ===== */}
      <group position={[4.8, 0, -5.8]} rotation={[0, -0.18, 0]}>
        <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 5.6, 1.3]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>
        <mesh position={[0, 5.15, 0.68]}>
          <planeGeometry args={[3.1, 0.68]} />
          <meshStandardMaterial map={snacksSignTex} emissive="#ffffff" emissiveMap={snacksSignTex} emissiveIntensity={0.55} />
        </mesh>
        {[0.9, 1.95, 3.0, 4.05].map((sy, sIdx) => (
          <group key={sIdx} position={[0, sy, 0.42]}>
            <mesh position={[0, -0.26, 0.16]}>
              <boxGeometry args={[3.15, 0.1, 0.72]} />
              <meshStandardMaterial color="#cbd5e1" />
            </mesh>
            {[-1.15, -0.58, 0, 0.58, 1.15].map((px, pIdx) => (
              <mesh key={pIdx} position={[px, 0.15, 0.18]} castShadow>
                <boxGeometry args={[0.42, 0.64, 0.34]} />
                <meshStandardMaterial
                  color={snackColors[(sIdx * 2 + pIdx) % snackColors.length]}
                  roughness={0.42}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* ===== SIDE AISLE SNACK SHELVES (Flanking foreground subtly) ===== */}
      {[-6.2, 6.2].map((sx, idx) => (
        <group key={idx} position={[sx, 0, 0.8]} rotation={[0, sx < 0 ? 1.35 : -1.35, 0]}>
          <mesh position={[0, 2.2, 0]} castShadow>
            <boxGeometry args={[3.6, 4.4, 1.1]} />
            <meshStandardMaterial color="#334155" roughness={0.65} />
          </mesh>
          {[1.1, 2.2, 3.3].map((sy, r) => (
            <group key={r} position={[0, sy, 0.42]}>
              {[-1.2, -0.4, 0.4, 1.2].map((px, c) => (
                <mesh key={c} position={[px, 0.15, 0.12]}>
                  <boxGeometry args={[0.56, 0.62, 0.36]} />
                  <meshStandardMaterial color={snackColors[(r + c + idx * 3) % snackColors.length]} roughness={0.45} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}

      {/* ===== GLOWING GLASS EXIT DOOR (Visible behind protagonist in Scene 7!) ===== */}
      {showExitDoor && (
        <group position={[0, 0, -5.6]}>
          {/* Subtle night glass storefront frame when looking toward exit */}
          <mesh position={[0, 5.25, -0.8]}>
            <boxGeometry args={[1.65, 0.55, 0.18]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.4} />
          </mesh>
          <mesh position={[0, 5.25, -0.69]}>
            <planeGeometry args={[1.52, 0.44]} />
            <meshStandardMaterial map={exitSignTex} emissive="#ef4444" emissiveMap={exitSignTex} emissiveIntensity={1.1} />
          </mesh>
        </group>
      )}
    </group>
  );
};
