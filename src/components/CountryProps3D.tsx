import React, {useMemo} from 'react';
import * as THREE from 'three';

function createMarasSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 180;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, 512, 180);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 12;
    ctx.strokeRect(8, 8, 496, 164);
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 46px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MARAŞ DONDURMA', 256, 78);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 34px "Segoe UI", Arial, sans-serif';
    ctx.fillText('TURKISH ICE CREAM', 256, 136);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** 🇯🇵 Giant Steaming Ramen Bowl with Chopsticks */
export const GiantRamenBowl3D: React.FC<{
  position?: [number, number, number];
  frame: number;
  scale?: number;
}> = ({position = [0, 0, 0], frame, scale = 1}) => (
  <group position={position} scale={scale}>
    {/* Red-black lacquered ramen bowl */}
    <mesh position={[0, 0.55, 0]} castShadow>
      <cylinderGeometry args={[1.15, 0.68, 1.05, 18]} />
      <meshStandardMaterial color="#18181b" roughness={0.3} />
    </mesh>
    <mesh position={[0, 1.02, 0]}>
      <cylinderGeometry args={[1.17, 1.12, 0.16, 18]} />
      <meshStandardMaterial color="#dc2626" roughness={0.35} />
    </mesh>
    {/* Golden broth + wavy noodles */}
    <mesh position={[0, 0.98, 0]}>
      <cylinderGeometry args={[1.04, 1.04, 0.12, 18]} />
      <meshStandardMaterial color="#f59e0b" roughness={0.25} />
    </mesh>
    {/* Soft-boiled egg half & pink-white narutomaki */}
    <mesh position={[-0.38, 1.08, 0.2]}>
      <cylinderGeometry args={[0.26, 0.26, 0.08, 14]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
    <mesh position={[-0.38, 1.13, 0.2]}>
      <cylinderGeometry args={[0.14, 0.14, 0.05, 12]} />
      <meshStandardMaterial color="#f97316" />
    </mesh>
    <mesh position={[0.42, 1.08, 0.18]}>
      <cylinderGeometry args={[0.24, 0.24, 0.08, 14]} />
      <meshStandardMaterial color="#f472b6" />
    </mesh>
    {/* Chopsticks lifting golden noodles */}
    <group position={[0.15, 1.65 + Math.sin(frame * 0.22) * 0.15, 0.1]} rotation={[0.15, 0.2, -0.35]}>
      <mesh position={[0, 0.2, 0.08]} rotation={[0, 0, 0.12]}>
        <boxGeometry args={[0.07, 1.6, 0.07]} />
        <meshStandardMaterial color="#b45309" />
      </mesh>
      <mesh position={[0.12, 0.2, -0.06]} rotation={[0, 0, -0.08]}>
        <boxGeometry args={[0.07, 1.6, 0.07]} />
        <meshStandardMaterial color="#b45309" />
      </mesh>
      <mesh position={[0.04, -0.35, 0]}>
        <boxGeometry args={[0.28, 0.55, 0.22]} />
        <meshStandardMaterial color="#fde047" />
      </mesh>
    </group>
    {/* Rising steam puffs */}
    {[0, 1, 2].map((i) => {
      const p = (frame * 0.04 + i * 0.33) % 1;
      return (
        <mesh key={i} position={[(i - 1) * 0.35, 1.35 + p * 1.3, 0]} scale={0.22 + p * 0.22}>
          <sphereGeometry args={[0.5, 10, 10]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={(1 - p) * 0.45} />
        </mesh>
      );
    })}
  </group>
);

/** 🇮🇹 Classic Red Italian Vespa Scooter */
export const ItalianVespa3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    {/* Wheels */}
    <mesh position={[-0.95, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.42, 0.42, 0.28, 16]} />
      <meshStandardMaterial color="#18181b" roughness={0.85} />
    </mesh>
    <mesh position={[0.95, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.42, 0.42, 0.28, 16]} />
      <meshStandardMaterial color="#18181b" roughness={0.85} />
    </mesh>
    {/* Red vintage chassis */}
    <mesh position={[-0.4, 0.92, 0]} castShadow>
      <boxGeometry args={[1.5, 0.72, 0.85]} />
      <meshStandardMaterial color="#dc2626" roughness={0.28} metalness={0.2} />
    </mesh>
    <mesh position={[0.72, 1.25, 0]} rotation={[0, 0, 0.22]} castShadow>
      <boxGeometry args={[0.38, 1.45, 0.75]} />
      <meshStandardMaterial color="#dc2626" roughness={0.28} metalness={0.2} />
    </mesh>
    {/* Leather seat & handlebars + round headlight */}
    <mesh position={[-0.45, 1.38, 0]}>
      <boxGeometry args={[1.05, 0.26, 0.65]} />
      <meshStandardMaterial color="#451a03" roughness={0.7} />
    </mesh>
    <mesh position={[0.62, 1.98, 0]}>
      <boxGeometry args={[0.18, 0.16, 1.28]} />
      <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.2} />
    </mesh>
    <mesh position={[0.88, 1.88, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.2, 0.2, 0.18, 14]} />
      <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={1.1} />
    </mesh>
  </group>
);

/** 🇮🇹 Chef's Wooden Rolling Pin & Snapped Spaghetti */
export const RollingPin3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
}> = ({position = [0, 0, 0], rotation = [0, 0, 0]}) => (
  <group position={position} rotation={rotation}>
    <mesh castShadow>
      <cylinderGeometry args={[0.14, 0.14, 1.15, 12]} />
      <meshStandardMaterial color="#d97706" roughness={0.65} />
    </mesh>
    <mesh position={[0, 0.72, 0]}>
      <cylinderGeometry args={[0.06, 0.06, 0.35, 10]} />
      <meshStandardMaterial color="#92400e" />
    </mesh>
    <mesh position={[0, -0.72, 0]}>
      <cylinderGeometry args={[0.06, 0.06, 0.35, 10]} />
      <meshStandardMaterial color="#92400e" />
    </mesh>
  </group>
);

/** 🇪🇬 Goofy Blocky Desert Camel */
export const BlockyCamel3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  frame: number;
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], frame, scale = 1}) => {
  const chew = Math.sin(frame * 0.25) * 0.08;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* 4 long desert legs */}
      {[
        [-0.75, 1.0, 0.42],
        [0.75, 1.0, 0.42],
        [-0.75, 1.0, -0.42],
        [0.75, 1.0, -0.42],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]} castShadow>
          <boxGeometry args={[0.32, 2.0, 0.32]} />
          <meshStandardMaterial color="#d4a373" roughness={0.85} />
        </mesh>
      ))}
      {/* Torso + Hump + Colorful Saddle */}
      <mesh position={[0, 2.2, 0]} castShadow>
        <boxGeometry args={[2.2, 1.15, 1.15]} />
        <meshStandardMaterial color="#d4a373" roughness={0.85} />
      </mesh>
      <mesh position={[0, 3.05, 0]} castShadow>
        <boxGeometry args={[1.1, 0.85, 0.95]} />
        <meshStandardMaterial color="#bc8a5f" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.85, 0]}>
        <boxGeometry args={[1.28, 0.28, 1.24]} />
        <meshStandardMaterial color="#dc2626" roughness={0.7} />
      </mesh>
      {/* Long curved neck + goofy head */}
      <mesh position={[1.25, 2.95, 0]} rotation={[0, 0, -0.35]} castShadow>
        <boxGeometry args={[0.45, 1.55, 0.45]} />
        <meshStandardMaterial color="#d4a373" />
      </mesh>
      <group position={[1.75, 3.65, 0]} rotation={[0, 0, chew]}>
        <mesh castShadow>
          <boxGeometry args={[1.0, 0.62, 0.56]} />
          <meshStandardMaterial color="#d4a373" />
        </mesh>
        <mesh position={[0.25, 0.12, 0.3]}>
          <boxGeometry args={[0.14, 0.14, 0.05]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
        <mesh position={[0.25, 0.12, -0.3]}>
          <boxGeometry args={[0.14, 0.14, 0.05]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      </group>
    </group>
  );
};

/** 🇪🇬 Toilet-Paper Wrapped Blocky Mummy */
export const BlockyMummy3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  frame: number;
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], frame, scale = 1}) => {
  const waddle = Math.sin(frame * 0.32);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Legs */}
      <mesh position={[-0.42, 0.95, waddle * 0.25]} rotation={[waddle * 0.4, 0, 0]} castShadow>
        <boxGeometry args={[0.72, 1.9, 0.72]} />
        <meshStandardMaterial color="#f5f5dc" roughness={0.9} />
      </mesh>
      <mesh position={[0.42, 0.95, -waddle * 0.25]} rotation={[-waddle * 0.4, 0, 0]} castShadow>
        <boxGeometry args={[0.72, 1.9, 0.72]} />
        <meshStandardMaterial color="#ebe5ce" roughness={0.9} />
      </mesh>
      {/* Bandaged Torso */}
      <mesh position={[0, 2.85, 0]} castShadow>
        <boxGeometry args={[1.75, 1.95, 0.92]} />
        <meshStandardMaterial color="#f5f5dc" roughness={0.9} />
      </mesh>
      {/* Bandage stripes */}
      {[2.2, 2.65, 3.1, 3.5].map((by, i) => (
        <mesh key={i} position={[0, by, 0]} rotation={[0, 0, i % 2 === 0 ? 0.07 : -0.07]}>
          <boxGeometry args={[1.82, 0.16, 0.98]} />
          <meshStandardMaterial color="#d6cfc2" roughness={0.95} />
        </mesh>
      ))}
      {/* Zombie outstretched arms */}
      <mesh position={[-1.25, 3.45, 0.85]} rotation={[Math.PI / 2 - 0.15, 0, 0]} castShadow>
        <boxGeometry args={[0.68, 1.75, 0.68]} />
        <meshStandardMaterial color="#f5f5dc" roughness={0.9} />
      </mesh>
      <mesh position={[1.25, 3.45, 0.85]} rotation={[Math.PI / 2 - 0.15, 0, 0]} castShadow>
        <boxGeometry args={[0.68, 1.75, 0.68]} />
        <meshStandardMaterial color="#f5f5dc" roughness={0.9} />
      </mesh>
      {/* Bandaged Head + Glowing Yellow Eyes */}
      <mesh position={[0, 4.45, 0]} castShadow>
        <boxGeometry args={[1.22, 1.22, 1.22]} />
        <meshStandardMaterial color="#f5f5dc" roughness={0.9} />
      </mesh>
      <mesh position={[0, 4.5, 0.62]}>
        <boxGeometry args={[0.88, 0.34, 0.06]} />
        <meshStandardMaterial color="#18181b" />
      </mesh>
      <mesh position={[-0.22, 4.5, 0.66]}>
        <boxGeometry args={[0.18, 0.16, 0.04]} />
        <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[0.22, 4.5, 0.66]}>
        <boxGeometry args={[0.18, 0.16, 0.04]} />
        <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
};

function createSoccerBallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 512);
    // Bold classic soccer ball black pentagons & seam grid
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    const drawPentagon = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#111827';
      ctx.fill();
      ctx.stroke();
    };
    const pts: [number, number][] = [
      [64, 85], [192, 85], [320, 85], [448, 85],
      [128, 256], [256, 256], [384, 256], [0, 256], [512, 256],
      [64, 426], [192, 426], [320, 426], [448, 426],
    ];
    for (const [x, y] of pts) {
      drawPentagon(x, y, 42);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** 🇧🇷 Giant Bouncing Authentic Black-and-White Soccer Ball */
export const GiantSoccerBall3D: React.FC<{
  position?: [number, number, number];
  frame: number;
  scale?: number;
}> = ({position = [0, 0, 0], frame, scale = 1}) => {
  const ballTex = useMemo(() => createSoccerBallTexture(), []);
  return (
    <group position={position} rotation={[frame * 0.12, frame * 0.18, 0]} scale={scale}>
      <mesh castShadow>
        <sphereGeometry args={[0.75, 20, 16]} />
        <meshStandardMaterial map={ballTex} roughness={0.32} />
      </mesh>
    </group>
  );
};

/** 🇮🇹 Classic Tall White Italian Chef Hat (Toque) + Handlebar Mustache */
export const ItalianChefHat3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 5.05, 0],
}) => (
  <group position={position}>
    {/* White headband cylinder */}
    <mesh position={[0, 0.2, 0]} castShadow>
      <cylinderGeometry args={[0.64, 0.62, 0.45, 16]} />
      <meshStandardMaterial color="#ffffff" roughness={0.45} />
    </mesh>
    {/* Puffy chef toque crown */}
    <mesh position={[0, 0.68, 0]} castShadow>
      <sphereGeometry args={[0.78, 14, 12]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.45} />
    </mesh>
    <mesh position={[-0.36, 0.62, 0.2]}>
      <sphereGeometry args={[0.45, 10, 10]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.45} />
    </mesh>
    <mesh position={[0.36, 0.62, 0.2]}>
      <sphereGeometry args={[0.45, 10, 10]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.45} />
    </mesh>
    {/* Dark expressive handlebar mustache on face front */}
    <mesh position={[-0.22, -0.78, 0.66]} rotation={[0, 0, 0.25]}>
      <boxGeometry args={[0.42, 0.12, 0.08]} />
      <meshStandardMaterial color="#18181b" />
    </mesh>
    <mesh position={[0.22, -0.78, 0.66]} rotation={[0, 0, -0.25]}>
      <boxGeometry args={[0.42, 0.12, 0.08]} />
      <meshStandardMaterial color="#18181b" />
    </mesh>
  </group>
);

/** 🇯🇵 Crisp White-and-Red Japanese Hachimaki Chef Headband */
export const JapaneseHeadband3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 4.78, 0],
}) => (
  <group position={position}>
    <mesh>
      <cylinderGeometry args={[0.66, 0.66, 0.22, 18]} />
      <meshStandardMaterial color="#ffffff" roughness={0.5} />
    </mesh>
    {/* Red sun emblem front */}
    <mesh position={[0, 0, 0.665]}>
      <circleGeometry args={[0.09, 14]} />
      <meshStandardMaterial color="#dc2626" />
    </mesh>
  </group>
);

/** 🇫🇷 Giant Golden French Baguette */
export const FrenchBaguette3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh castShadow>
      <capsuleGeometry args={[0.22, 1.55, 8, 14]} />
      <meshStandardMaterial color="#d97706" roughness={0.68} />
    </mesh>
    {[-0.45, 0, 0.45].map((y, i) => (
      <mesh key={i} position={[0, y, 0.19]} rotation={[0, 0, 0.45]}>
        <boxGeometry args={[0.32, 0.07, 0.06]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.5} />
      </mesh>
    ))}
  </group>
);

/** 🇹🇷 Authentic Maraş Dondurma (Turkish Ice Cream) Cart + Trick Stick! */
export const MarasIceCreamCart3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  frame: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], frame}) => {
  const signTex = useMemo(() => createMarasSignTexture(), []);
  const trickSpin = Math.sin(frame * 0.32) * 0.65;

  return (
    <group position={position} rotation={rotation}>
      {/* Red-and-Gold Ornate Cart Body */}
      <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 2.3, 1.65]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.42} />
      </mesh>
      <mesh position={[0, 2.45, 0]}>
        <boxGeometry args={[3.6, 0.18, 1.82]} />
        <meshStandardMaterial color="#facc15" metalness={0.65} roughness={0.25} />
      </mesh>
      {/* Front Sign */}
      <mesh position={[0, 1.35, 0.85]}>
        <planeGeometry args={[2.95, 1.05]} />
        <meshStandardMaterial map={signTex} roughness={0.35} />
      </mesh>
      {/* 4 Taller Brass Canopy Poles + Raised Red/Gold Canopy (y = 6.15 so Fez & face are 100% clear!) */}
      {[
        [-1.55, 4.25, -0.72],
        [1.55, 4.25, -0.72],
        [-1.55, 4.25, 0.72],
        [1.55, 4.25, 0.72],
      ].map(([px, py, pz], i) => (
        <mesh key={i} position={[px, py, pz]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 3.6, 10]} />
          <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, 6.15, 0]} castShadow>
        <boxGeometry args={[3.85, 0.42, 2.1]} />
        <meshStandardMaterial color="#dc2626" roughness={0.45} />
      </mesh>
      <mesh position={[0, 6.4, 0]}>
        <boxGeometry args={[3.9, 0.14, 2.15]} />
        <meshStandardMaterial color="#facc15" metalness={0.7} roughness={0.25} />
      </mesh>
      {/* Hanging Brass Bells cleanly raised above Master's head (y = 5.75) */}
      {[-1.1, -0.35, 0.35, 1.1].map((bx, i) => (
        <mesh key={i} position={[bx, 5.75, 0.92]}>
          <coneGeometry args={[0.14, 0.28, 10]} />
          <meshStandardMaterial color="#fde047" metalness={0.85} roughness={0.18} />
        </mesh>
      ))}
      {/* Long Metal Maraş Trick Stick with Ice Cream Cone spinning away from Chad! */}
      <group position={[0.45, 2.85, 1.05]} rotation={[0.1, trickSpin, 0.15]}>
        <mesh position={[0, 0, 0.95]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 2.2, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
        </mesh>
        {/* Waffle cone + white vanilla scoop */}
        <mesh position={[0, -0.15, 2.02]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.2, 0.55, 12]} />
          <meshStandardMaterial color="#d97706" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.18, 2.02]}>
          <sphereGeometry args={[0.24, 12, 12]} />
          <meshStandardMaterial color="#fffbeb" roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
};

/** 🇹🇷 Hand-Held Tulip Turkish Tea Glass (İnce Belli Çay) for Engine V12 BonePropPortal! */
export const HandTurkishTeaGlass3D: React.FC<{scale?: number}> = ({scale = 1}) => (
  <group scale={scale}>
    <mesh position={[0, -0.18, 0]}>
      <cylinderGeometry args={[0.3, 0.22, 0.05, 14]} />
      <meshStandardMaterial color="#ffffff" roughness={0.25} />
    </mesh>
    <mesh position={[0, 0.08, 0]}>
      <cylinderGeometry args={[0.17, 0.13, 0.48, 14]} />
      <meshStandardMaterial color="#b91c1c" emissive="#dc2626" emissiveIntensity={0.5} transparent opacity={0.92} />
    </mesh>
  </group>
);

/** 🇹🇷 Red Ottoman Fez Hat with Tassel (bone-locked via headTop!) */
export const TurkishFezHat3D: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 5.15, 0],
}) => (
  <group position={position}>
    <mesh castShadow>
      <cylinderGeometry args={[0.44, 0.56, 0.62, 16]} />
      <meshStandardMaterial color="#b91c1c" roughness={0.75} />
    </mesh>
    <mesh position={[0.38, -0.05, 0.12]} rotation={[0, 0, -0.35]}>
      <cylinderGeometry args={[0.04, 0.06, 0.45, 8]} />
      <meshStandardMaterial color="#18181b" />
    </mesh>
  </group>
);

/** 🇹🇷 Cozy Table with Tulip Turkish Tea (İnce Belli Çay) + Simit + Baklava! */
export const TurkishTeaTable3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], scale = 1}) => (
  <group position={position} scale={scale}>
    {/* Round tea table */}
    <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[1.15, 1.15, 0.14, 18]} />
      <meshStandardMaterial color="#92400e" roughness={0.55} />
    </mesh>
    <mesh position={[0, 0.78, 0]} castShadow>
      <cylinderGeometry args={[0.16, 0.35, 1.55, 12]} />
      <meshStandardMaterial color="#451a03" />
    </mesh>
    {/* Tulip Turkish Tea Glass (İnce Belli Çay) on saucer */}
    <group position={[-0.35, 1.65, 0.15]}>
      <mesh>
        <cylinderGeometry args={[0.34, 0.24, 0.05, 14]} />
        <meshStandardMaterial color="#ffffff" roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.18, 0.14, 0.52, 14]} />
        <meshStandardMaterial color="#b91c1c" emissive="#dc2626" emissiveIntensity={0.45} transparent opacity={0.9} />
      </mesh>
    </group>
    {/* Crispy Golden Simit */}
    <mesh position={[0.38, 1.72, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.28, 0.1, 10, 18]} />
      <meshStandardMaterial color="#b45309" roughness={0.65} />
    </mesh>
    {/* Golden Pistachio Baklava Tray */}
    <group position={[0.05, 1.68, -0.4]}>
      <mesh>
        <boxGeometry args={[0.85, 0.08, 0.55]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
      </mesh>
      {[-0.22, 0.0, 0.22].map((bx, i) => (
        <mesh key={i} position={[bx, 0.12, 0]}>
          <boxGeometry args={[0.2, 0.16, 0.32]} />
          <meshStandardMaterial color="#d97706" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 0.21, 0]}>
        <boxGeometry args={[0.62, 0.04, 0.22]} />
        <meshStandardMaterial color="#4ade80" roughness={0.7} />
      </mesh>
    </group>
  </group>
);

/** 🇹🇷 Floating Colorful Cappadocia Hot Air Balloon */
export const CappadociaBalloon3D: React.FC<{
  position?: [number, number, number];
  colorA: string;
  colorB: string;
  scale?: number;
}> = ({position = [0, 0, 0], colorA, colorB, scale = 1}) => (
  <group position={position} scale={scale}>
    <mesh castShadow>
      <sphereGeometry args={[1.55, 14, 12]} />
      <meshStandardMaterial color={colorA} roughness={0.45} />
    </mesh>
    <mesh position={[0, 0, 0]} scale={[1.03, 0.45, 1.03]}>
      <sphereGeometry args={[1.55, 14, 10]} />
      <meshStandardMaterial color={colorB} roughness={0.45} />
    </mesh>
    <mesh position={[0, -1.65, 0]}>
      <cylinderGeometry args={[0.55, 0.35, 0.5, 10]} />
      <meshStandardMaterial color={colorB} />
    </mesh>
    {/* Wicker basket */}
    <mesh position={[0, -2.55, 0]}>
      <boxGeometry args={[0.68, 0.55, 0.68]} />
      <meshStandardMaterial color="#92400e" roughness={0.85} />
    </mesh>
  </group>
);

/** 🇦🇶 Adorable Deadpan Blocky Penguin */
export const BlockyPenguin3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    {/* Black body + white belly */}
    <mesh position={[0, 1.05, 0]} castShadow>
      <boxGeometry args={[1.05, 1.85, 0.92]} />
      <meshStandardMaterial color="#0f172a" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.95, 0.45]}>
      <boxGeometry args={[0.72, 1.38, 0.08]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.45} />
    </mesh>
    {/* Flippers */}
    <mesh position={[-0.62, 1.05, 0]} rotation={[0, 0, 0.2]}>
      <boxGeometry args={[0.2, 0.92, 0.45]} />
      <meshStandardMaterial color="#0f172a" />
    </mesh>
    <mesh position={[0.62, 1.05, 0]} rotation={[0, 0, -0.2]}>
      <boxGeometry args={[0.2, 0.92, 0.45]} />
      <meshStandardMaterial color="#0f172a" />
    </mesh>
    {/* Deadpan eyes + orange beak + orange feet */}
    <mesh position={[-0.22, 1.65, 0.48]}>
      <boxGeometry args={[0.14, 0.14, 0.05]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
    <mesh position={[0.22, 1.65, 0.48]}>
      <boxGeometry args={[0.14, 0.14, 0.05]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
    <mesh position={[-0.22, 1.65, 0.51]}>
      <boxGeometry args={[0.07, 0.07, 0.04]} />
      <meshStandardMaterial color="#09090b" />
    </mesh>
    <mesh position={[0.22, 1.65, 0.51]}>
      <boxGeometry args={[0.07, 0.07, 0.04]} />
      <meshStandardMaterial color="#09090b" />
    </mesh>
    <mesh position={[0, 1.45, 0.58]}>
      <boxGeometry args={[0.32, 0.16, 0.34]} />
      <meshStandardMaterial color="#f97316" roughness={0.4} />
    </mesh>
    <mesh position={[-0.28, 0.08, 0.18]}>
      <boxGeometry args={[0.32, 0.14, 0.48]} />
      <meshStandardMaterial color="#f97316" />
    </mesh>
    <mesh position={[0.28, 0.08, 0.18]}>
      <boxGeometry args={[0.32, 0.14, 0.48]} />
      <meshStandardMaterial color="#f97316" />
    </mesh>
  </group>
);
