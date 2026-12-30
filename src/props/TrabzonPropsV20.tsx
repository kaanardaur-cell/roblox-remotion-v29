import React, {useMemo} from 'react';
import * as THREE from 'three';
import {CinemaLightingV20, VolumetricGodRaysV20} from '../lighting/CinemaLightingV20';

/**
 * Helper: crisp Bordo-Mavi Trabzonspor scoreboard / banner canvas texture
 */
function makeTsScoreboardTex(tsGoals: number, gsGoals: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#090d1a';
  ctx.fillRect(0, 0, 768, 256);

  // Left Bordo-Mavi panel (TRABZONSPOR)
  ctx.fillStyle = '#7c1034';
  ctx.fillRect(14, 14, 340, 228);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(14, 14, 340, 24);

  // Right Sarı-Kırmızı panel (GALATASARAY)
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(414, 14, 340, 228);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(414, 14, 340, 24);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Club names
  ctx.font = '900 42px "Arial Black", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('TRABZON', 184, 82);
  ctx.font = '900 36px "Arial Black", sans-serif';
  ctx.fillStyle = '#fde047';
  ctx.fillText('GALATASARAY', 584, 82);

  // Huge bold score numbers
  ctx.font = '900 112px "Arial Black", sans-serif';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText(String(tsGoals), 184, 174);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(gsGoals), 584, 174);

  // Center dash
  ctx.font = '900 84px "Arial Black", sans-serif';
  ctx.fillStyle = '#facc15';
  ctx.fillText('-', 384, 154);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBordoMaviBannerTex(title: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  // Vertical Bordo-Mavi stripes!
  const stripeW = 96;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#7c1034' : '#0ea5e9';
    ctx.fillRect(i * stripeW, 0, stripeW, 192);
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 752, 176);

  ctx.font = '900 68px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 12;
  ctx.strokeText(title, 384, 98);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(title, 384, 98);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 1. Iconic 3D Muhammed Salah Curly Afro Crown + Full Thick Beard attachment
 * Placed directly around a ModernRobloxCharacter's head (y ≈ 3.45 standing).
 */
export const SalahHairAndBeard3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({position = [0, 3.46, 0], scale = 1}) => {
  // Deterministic 360-degree cluster of curly dark afro puffs (front, top, sides AND full back!)
  const curls = useMemo(
    () => [
      // Top & crown
      [0, 0.76, -0.04, 0.42],
      [-0.36, 0.68, -0.02, 0.36],
      [0.36, 0.68, -0.02, 0.36],
      [-0.56, 0.46, -0.06, 0.32],
      [0.56, 0.46, -0.06, 0.32],
      [-0.22, 0.86, 0.16, 0.33],
      [0.22, 0.86, 0.16, 0.33],
      [-0.28, 0.74, 0.34, 0.27],
      [0.28, 0.74, 0.34, 0.27],
      [0, 0.76, 0.38, 0.27],
      // Full back-of-head curls (so rear stadium view has lush Salah afro, zero bald back!)
      [0, 0.86, -0.26, 0.38],
      [-0.42, 0.68, -0.32, 0.36],
      [0.42, 0.68, -0.32, 0.36],
      [-0.52, 0.36, -0.38, 0.34],
      [0.52, 0.36, -0.38, 0.34],
      [0, 0.56, -0.52, 0.42],
      [-0.34, 0.38, -0.54, 0.36],
      [0.34, 0.38, -0.54, 0.36],
      [0, 0.18, -0.56, 0.38],
      [-0.38, 0.08, -0.5, 0.32],
      [0.38, 0.08, -0.5, 0.32],
      [0, -0.08, -0.52, 0.32],
    ],
    [],
  );

  return (
    <group position={position} scale={scale}>
      {/* Full 360-degree Curly Afro Crown */}
      {curls.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <sphereGeometry args={[r, 14, 12]} />
          <meshStandardMaterial color="#171311" roughness={0.92} />
        </mesh>
      ))}
      {/* Signature Snug Full Salah Beard hugging the lower chin & jawline (zero chest droop, mouth stays clear!) */}
      <mesh position={[0, -0.34, 0.46]} scale={[1.35, 0.58, 0.48]} castShadow>
        <sphereGeometry args={[0.31, 16, 12]} />
        <meshStandardMaterial color="#14100e" roughness={0.9} />
      </mesh>
      <mesh position={[-0.34, -0.24, 0.42]} scale={[0.55, 0.68, 0.48]} castShadow>
        <sphereGeometry args={[0.24, 12, 10]} />
        <meshStandardMaterial color="#14100e" roughness={0.9} />
      </mesh>
      <mesh position={[0.34, -0.24, 0.42]} scale={[0.55, 0.68, 0.48]} castShadow>
        <sphereGeometry args={[0.24, 12, 10]} />
        <meshStandardMaterial color="#14100e" roughness={0.9} />
      </mesh>
      {/* Sideburn / jaw connectors */}
      <mesh position={[-0.49, -0.06, 0.28]} scale={[0.32, 0.95, 0.45]} castShadow>
        <sphereGeometry args={[0.22, 10, 10]} />
        <meshStandardMaterial color="#14100e" roughness={0.9} />
      </mesh>
      <mesh position={[0.49, -0.06, 0.28]} scale={[0.32, 0.95, 0.45]} castShadow>
        <sphereGeometry args={[0.22, 10, 10]} />
        <meshStandardMaterial color="#14100e" roughness={0.9} />
      </mesh>
    </group>
  );
};

/**
 * 2. 3D Karadeniz Kemençesi & Rapidly Moving Bow ("Kemençe Çalıp Saldırma"!)
 */
export const Kemence3D: React.FC<{
  frame: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({frame, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  // Fast energetic Black Sea horon bowing stroke!
  const bowSlide = Math.sin((frame / 60) * Math.PI * 14) * 0.42;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Narrow elongated carved walnut-wood Karadeniz Kemençe body */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 1.38, 0.16]} />
        <meshStandardMaterial color="#8b4513" roughness={0.48} metalness={0.05} />
      </mesh>
      {/* Lighter spruce soundboard front face */}
      <mesh position={[0, -0.04, 0.085]}>
        <boxGeometry args={[0.28, 1.18, 0.02]} />
        <meshStandardMaterial color="#d4a373" roughness={0.55} />
      </mesh>
      {/* Two vertical sound holes (D-shaped slots) */}
      {[-0.075, 0.075].map((sx, i) => (
        <mesh key={i} position={[sx, -0.08, 0.098]}>
          <boxGeometry args={[0.032, 0.24, 0.01]} />
          <meshBasicMaterial color="#1c110a" />
        </mesh>
      ))}
      {/* Neck & tuning peghead at top */}
      <mesh position={[0, 0.92, 0]} castShadow>
        <boxGeometry args={[0.14, 0.52, 0.11]} />
        <meshStandardMaterial color="#5c2e0e" roughness={0.55} />
      </mesh>
      {/* 3 wooden tuning pegs */}
      {[-0.12, 0.12, 0.12].map((px, idx) => (
        <mesh
          key={idx}
          position={[px, 0.98 + idx * 0.07, 0]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.02, 0.02, 0.14, 8]} />
          <meshStandardMaterial color="#2c1608" roughness={0.6} />
        </mesh>
      ))}
      {/* 3 crisp metallic strings running top to bottom */}
      {[-0.045, 0, 0.045].map((sx, i) => (
        <mesh key={i} position={[sx, 0.2, 0.11]}>
          <cylinderGeometry args={[0.007, 0.007, 1.65, 6]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
        </mesh>
      ))}
      {/* Rapidly sawing HORIZONTAL Karadeniz Kemençe Bow (Yay) crossing the strings! */}
      <group position={[bowSlide, -0.18, 0.2]} rotation={[0, 0, Math.PI / 2 + 0.14]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.022, 0.018, 1.45, 8]} />
          <meshStandardMaterial color="#4a2511" roughness={0.5} />
        </mesh>
        {/* Horsehair bow ribbon */}
        <mesh position={[0.055, 0, -0.02]}>
          <boxGeometry args={[0.018, 1.35, 0.018]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
      </group>
    </group>
  );
};

/**
 * 3. 3D Classic Black-and-White Soccer Ball
 */
export const SoccerBall3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position, rotation = [0, 0, 0], scale = 1}) => {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.35} />
      </mesh>
      {/* Classic dark pentagon patch accents */}
      {[
        [0, 0.4, 0],
        [0, -0.4, 0],
        [0.38, 0.1, 0.1],
        [-0.38, 0.1, 0.1],
        [0, 0.12, 0.39],
        [0, 0.12, -0.39],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[0.13, 8, 8]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * 4. Overhead Bordo-Mavi Trabzonspor Town Banner
 */
export const TrabzonTownBanner3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, -14],
}) => {
  const tex = useMemo(() => makeBordoMaviBannerTex('BORDO MAVİ KASABA'), []);
  return (
    <group position={position}>
      {[-6.4, 6.4].map((px, i) => (
        <mesh key={i} position={[px, 4.4, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.24, 8.8, 12]} />
          <meshStandardMaterial color="#7c1034" roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 8.0, 0]} castShadow>
        <boxGeometry args={[13.2, 2.2, 0.26]} />
        <meshStandardMaterial color="#0ea5e9" roughness={0.4} />
      </mesh>
      <mesh position={[0, 8.0, 0.16]}>
        <planeGeometry args={[12.8, 2.0]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
};

/**
 * 5. Engine V20 Night Football Stadium for the "Salah -> Galatasaray'a 3 Gol" Blitz!
 * - Striped lush emerald pitch (y = 0)
 * - Full white 3D goal frame & net at z = -15
 * - Towering Bordo-Mavi stadium stands + giant live scoreboard (`tsGoals` - `0`)
 * - Stadium floodlight towers with VolumetricGodRaysV20!
 */
export const TrabzonStadiumV20: React.FC<{frame: number; tsGoals: number}> = ({
  frame,
  tsGoals,
}) => {
  const scoreTex = useMemo(() => makeTsScoreboardTex(tsGoals, 0), [tsGoals]);

  return (
    <group>
      <CinemaLightingV20 preset="studioHeroRim" shadowBounds={32} />

      {/* Night stadium sky */}
      <mesh>
        <sphereGeometry args={[180, 24, 16]} />
        <meshBasicMaterial color="#081022" side={THREE.BackSide} />
      </mesh>

      {/* Striped lush emerald stadium turf at y = 0 */}
      {Array.from({length: 12}).map((_, idx) => (
        <mesh
          key={idx}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, -24 + idx * 4]}
          receiveShadow
        >
          <planeGeometry args={[48, 4.02]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#15803d' : '#16a34a'}
            roughness={0.82}
          />
        </mesh>
      ))}

      {/* Crisp white penalty box & goal line markings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -15]}>
        <planeGeometry args={[32, 0.22]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -3.5]}>
        <planeGeometry args={[18, 0.22]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {[-9, 9].map((lx, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[lx, 0.02, -9.25]}>
          <planeGeometry args={[0.22, 11.7]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}

      {/* Full 3D White Football Goal Frame + Net at z = -15 */}
      <group position={[0, 0, -15]}>
        {/* Left & Right Goalposts */}
        {[-4.4, 4.4].map((gx, i) => (
          <mesh key={i} position={[gx, 2.2, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.14, 4.4, 12]} />
            <meshStandardMaterial color="#ffffff" roughness={0.25} />
          </mesh>
        ))}
        {/* Crossbar */}
        <mesh position={[0, 4.4, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 9.0, 12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.25} />
        </mesh>
        {/* Translucent Goal Netting Box */}
        <mesh position={[0, 2.2, -1.5]}>
          <boxGeometry args={[8.7, 4.3, 3.0]} />
          <meshBasicMaterial color="#e2e8f0" wireframe transparent opacity={0.45} />
        </mesh>
      </group>

      {/* Bordo-Mavi Stadium Grandstands & Advertising Boards behind goal */}
      <mesh position={[0, 1.0, -20.5]} receiveShadow>
        <boxGeometry args={[46, 2.0, 1.0]} />
        <meshStandardMaterial color="#7c1034" roughness={0.5} />
      </mesh>
      <mesh position={[0, 4.8, -24.5]} receiveShadow>
        <boxGeometry args={[48, 6.2, 7.0]} />
        <meshStandardMaterial color="#0f172a" roughness={0.65} />
      </mesh>
      {/* Alternating Bordo & Sky-Blue Stadium Seat Rows */}
      {[2.6, 4.0, 5.4, 6.8].map((ry, i) => (
        <mesh key={i} position={[0, ry, -20.9 - i * 0.65]}>
          <boxGeometry args={[44, 0.65, 0.6]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#7c1034' : '#38bdf8'} roughness={0.6} />
        </mesh>
      ))}

      {/* Giant Glowing Live Scoreboard ("TRABZON 3 - 0 GALATASARAY") */}
      <group position={[0, 11.4, -22.5]}>
        <mesh castShadow>
          <boxGeometry args={[14.2, 4.8, 0.6]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.34]}>
          <planeGeometry args={[13.5, 4.4]} />
          <meshBasicMaterial map={scoreTex} />
        </mesh>
      </group>

      {/* Towering Stadium Floodlights + Engine V20 Volumetric God Rays */}
      {[-16, 16].map((fx, i) => (
        <group key={i} position={[fx, 0, -21]}>
          <mesh position={[0, 9.5, 0]}>
            <cylinderGeometry args={[0.35, 0.5, 19, 10]} />
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, 19.2, 0.6]}>
            <boxGeometry args={[4.4, 2.2, 0.6]} />
            <meshBasicMaterial color="#fffbeb" />
          </mesh>
        </group>
      ))}
      <VolumetricGodRaysV20
        frame={frame}
        position={[-10, 14, -14]}
        rotation={[0.25, 0, -0.45]}
        color="#e0f2fe"
        opacity={0.18}
        count={2}
      />
      <VolumetricGodRaysV20
        frame={frame}
        position={[10, 14, -14]}
        rotation={[0.25, 0, 0.45]}
        color="#fde68a"
        opacity={0.16}
        count={2}
      />
    </group>
  );
};
