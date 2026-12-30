import React, {useMemo} from 'react';
import * as THREE from 'three';

function makeCanvasTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

export const ClockTower: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => {
  const clockTex = useMemo(
    () =>
      makeCanvasTex(256, 256, (ctx) => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, 256, 256);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(128, 128, 108, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(128, 128);
        ctx.lineTo(128, 56);
        ctx.moveTo(128, 128);
        ctx.lineTo(186, 152);
        ctx.stroke();
      }),
    [],
  );

  return (
    <group position={position}>
      {/* Brick Tower Body (height 15 -> top roof at y=17, right at 6x Chad's waist!) */}
      <mesh position={[0, 7.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.5, 15.0, 5.5]} />
        <meshStandardMaterial color="#9a3412" roughness={0.8} />
      </mesh>
      {/* Roof Cap */}
      <mesh position={[0, 16.0, 0]} castShadow>
        <boxGeometry args={[6.4, 2.0, 6.4]} />
        <meshStandardMaterial color="#334155" roughness={0.6} />
      </mesh>
      {/* Clock Face */}
      <mesh position={[0, 12.2, 2.82]}>
        <planeGeometry args={[3.4, 3.4]} />
        <meshStandardMaterial map={clockTex} />
      </mesh>
    </group>
  );
};

export const CartoonCloud: React.FC<{position?: [number, number, number]; scale?: number}> = ({
  position = [0, 0, 0],
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    <mesh><sphereGeometry args={[2.6, 14, 14]} /><meshStandardMaterial color="#ffffff" roughness={0.95} /></mesh>
    <mesh position={[2.2, -0.3, 0.3]}><sphereGeometry args={[2.1, 14, 14]} /><meshStandardMaterial color="#f8fafc" roughness={0.95} /></mesh>
    <mesh position={[-2.1, -0.4, -0.2]}><sphereGeometry args={[2.0, 14, 14]} /><meshStandardMaterial color="#f8fafc" roughness={0.95} /></mesh>
  </group>
);

export const CartoonAirplane: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.65, 0.85, 5.5, 14]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.35} />
    </mesh>
    {/* Wings */}
    <mesh position={[0, -0.1, 0]} castShadow>
      <boxGeometry args={[1.4, 0.18, 6.4]} />
      <meshStandardMaterial color="#ef4444" roughness={0.35} />
    </mesh>
    {/* Tail */}
    <mesh position={[-2.4, 0.8, 0]} castShadow>
      <boxGeometry args={[1.1, 1.4, 0.18]} />
      <meshStandardMaterial color="#ef4444" roughness={0.35} />
    </mesh>
  </group>
);

export const GamingChairWheel: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => (
  <group position={position}>
    {/* Massive Caster Wheel */}
    <mesh position={[0, 0.65, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.65, 0.65, 0.55, 20]} />
      <meshStandardMaterial color="#0f172a" roughness={0.5} />
    </mesh>
    {/* Red RGB Rim */}
    <mesh position={[0.29, 0.65, 0]} rotation={[0, Math.PI / 2, 0]}>
      <torusGeometry args={[0.48, 0.08, 10, 24]} />
      <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.2} />
    </mesh>
    {/* Heavy Chair Leg Strut & RGB Seat Frame above */}
    <mesh position={[0, 1.7, -0.8]} rotation={[0.45, 0, 0]} castShadow>
      <boxGeometry args={[0.7, 0.55, 2.8]} />
      <meshStandardMaterial color="#1e293b" metalness={0.5} />
    </mesh>
    <mesh position={[0, 3.2, -1.8]} castShadow>
      <boxGeometry args={[4.5, 0.8, 4.2]} />
      <meshStandardMaterial color="#dc2626" roughness={0.6} />
    </mesh>
  </group>
);

export const HelpSign: React.FC<{position?: [number, number, number]; scale?: number}> = ({
  position = [0, 0, 0],
  scale = 1,
}) => {
  const tex = useMemo(
    () =>
      makeCanvasTex(256, 128, (ctx) => {
        ctx.fillStyle = '#fefce8';
        ctx.fillRect(0, 0, 256, 128);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, 246, 118);
        ctx.fillStyle = '#dc2626';
        ctx.font = '900 72px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('HELP', 128, 66);
      }),
    [],
  );
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.1, 1.0, 0.1]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[1.6, 0.85, 0.12]} />
        <meshStandardMaterial map={tex} />
      </mesh>
    </group>
  );
};

export const LemonadeStand: React.FC<{position?: [number, number, number]; scale?: number}> = ({
  position = [0, 0, 0],
  scale = 1,
}) => {
  const signTex = useMemo(
    () =>
      makeCanvasTex(512, 160, (ctx) => {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(0, 0, 512, 160);
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 12;
        ctx.strokeRect(6, 6, 500, 148);
        ctx.fillStyle = '#0f172a';
        ctx.font = '900 54px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('LEMONADE $2', 256, 84);
      }),
    [],
  );
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.65, 0]} castShadow><boxGeometry args={[2.2, 1.3, 1.1]} /><meshStandardMaterial color="#b45309" /></mesh>
      <mesh position={[-1.0, 1.65, 0]}><boxGeometry args={[0.12, 2.0, 0.12]} /><meshStandardMaterial color="#78350f" /></mesh>
      <mesh position={[1.0, 1.65, 0]}><boxGeometry args={[0.12, 2.0, 0.12]} /><meshStandardMaterial color="#78350f" /></mesh>
      <mesh position={[0, 2.55, 0]}><boxGeometry args={[2.4, 0.72, 0.16]} /><meshStandardMaterial map={signTex} /></mesh>
      {/* Glass Jar */}
      <mesh position={[0.45, 1.52, 0.1]}><cylinderGeometry args={[0.24, 0.24, 0.45, 12]} /><meshStandardMaterial color="#fde047" transparent opacity={0.85} /></mesh>
    </group>
  );
};

export const ChadCoinWall: React.FC<{
  crashed: boolean;
  position?: [number, number, number];
}> = ({crashed, position = [0, 0, 0]}) => {
  const tex = useMemo(
    () =>
      makeCanvasTex(512, 320, (ctx) => {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 0, 512, 320);
        ctx.strokeStyle = crashed ? '#ef4444' : '#22c55e';
        ctx.lineWidth = 10;
        ctx.strokeRect(6, 6, 500, 308);
        ctx.fillStyle = '#f8fafc';
        ctx.font = '900 40px Arial, sans-serif';
        ctx.fillText('CHADCOIN LIVE', 26, 54);
        ctx.strokeStyle = crashed ? '#ef4444' : '#22c55e';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(28, 120);
        ctx.lineTo(150, 95);
        ctx.lineTo(250, 105);
        if (crashed) {
          ctx.lineTo(310, 290);
          ctx.lineTo(485, 302);
        } else {
          ctx.lineTo(380, 75);
          ctx.lineTo(485, 65);
        }
        ctx.stroke();
      }),
    [crashed],
  );
  return (
    <mesh position={position} castShadow>
      <boxGeometry args={[26, 16, 0.8]} />
      <meshStandardMaterial map={tex} emissive={crashed ? '#7f1d1d' : '#14532d'} emissiveIntensity={0.4} />
    </mesh>
  );
};

export const GoldLamborghini: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const gold = <meshStandardMaterial color="#facc15" metalness={0.92} roughness={0.14} />;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Low Wedge Body */}
      <mesh position={[0, 0.72, 0]} castShadow><boxGeometry args={[3.4, 0.75, 7.2]} />{gold}</mesh>
      {/* Sleek Cabin */}
      <mesh position={[0, 1.32, -0.3]} castShadow><boxGeometry args={[2.7, 0.65, 3.2]} /><meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.1} /></mesh>
      {/* Spoiler */}
      <mesh position={[0, 1.35, -3.3]} castShadow><boxGeometry args={[3.3, 0.14, 0.65]} />{gold}</mesh>
      {/* 4 Wheels */}
      {[[-1.65, 0.45, 2.1], [1.65, 0.45, 2.1], [-1.65, 0.45, -2.1], [1.65, 0.45, -2.1]].map((wp, i) => (
        <mesh key={i} position={wp as [number, number, number]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.45, 0.45, 0.42, 16]} />
          <meshStandardMaterial color="#111827" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
};

export const LamboKeychain: React.FC<{position?: [number, number, number]}> = ({
  position = [0, 0, 0],
}) => (
  <group position={position}>
    {/* Metallic Silver-Grey Car Key Fob Body */}
    <mesh position={[0, 0.62, 0]} castShadow>
      <boxGeometry args={[0.68, 1.15, 0.24]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.22} />
    </mesh>
    {/* Dark Recessed Button Panel */}
    <mesh position={[0, 0.45, 0.125]}>
      <boxGeometry args={[0.48, 0.56, 0.03]} />
      <meshStandardMaterial color="#1e293b" roughness={0.4} />
    </mesh>
    {/* 3 Silver Remote Buttons */}
    {[0.6, 0.45, 0.3].map((by, i) => (
      <mesh key={i} position={[0, by, 0.145]}>
        <boxGeometry args={[0.3, 0.09, 0.03]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
      </mesh>
    ))}
    {/* Bright Gold Lamborghini Shield Emblem */}
    <mesh position={[0, 0.96, 0.13]}>
      <boxGeometry args={[0.3, 0.34, 0.04]} />
      <meshStandardMaterial color="#facc15" metalness={0.95} roughness={0.12} emissive="#ca8a04" emissiveIntensity={0.25} />
    </mesh>
    {/* Shiny Silver Metal Key Blade extending out the side */}
    <mesh position={[0.62, 0.35, 0]} rotation={[0, 0, -0.12]} castShadow>
      <boxGeometry args={[0.68, 0.16, 0.05]} />
      <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
    </mesh>
    {/* Chrome Key Ring on Top */}
    <mesh position={[0, 1.38, 0]}>
      <torusGeometry args={[0.26, 0.045, 12, 28]} />
      <meshStandardMaterial color="#f1f5f9" metalness={0.95} roughness={0.1} />
    </mesh>
  </group>
);

export const CoffeeCup: React.FC<{position?: [number, number, number]; scale?: number}> = ({
  position = [0, 0, 0],
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    <mesh castShadow>
      <cylinderGeometry args={[0.38, 0.28, 0.82, 14]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0, 0]}>
      <cylinderGeometry args={[0.36, 0.32, 0.32, 14]} />
      <meshStandardMaterial color="#92400e" roughness={0.75} />
    </mesh>
    <mesh position={[0, 0.44, 0]}>
      <cylinderGeometry args={[0.41, 0.41, 0.1, 14]} />
      <meshStandardMaterial color="#0f172a" roughness={0.45} />
    </mesh>
  </group>
);

export const SmartphoneProp: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh castShadow>
      <boxGeometry args={[0.55, 1.05, 0.08]} />
      <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.25} />
    </mesh>
    <mesh position={[0, 0, 0.045]}>
      <planeGeometry args={[0.46, 0.92]} />
      <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.85} />
    </mesh>
  </group>
);

export const BlockyBird: React.FC<{
  position?: [number, number, number];
  wingPhase?: number;
  scale?: number;
}> = ({position = [0, 0, 0], wingPhase = 0, scale = 1}) => (
  <group position={position} scale={scale}>
    <mesh><boxGeometry args={[0.6, 0.4, 0.8]} /><meshStandardMaterial color="#38bdf8" /></mesh>
    <mesh position={[-0.55, 0.05, 0]} rotation={[0, 0, Math.sin(wingPhase) * 0.6]}><boxGeometry args={[0.6, 0.1, 0.45]} /><meshStandardMaterial color="#e0f2fe" /></mesh>
    <mesh position={[0.55, 0.05, 0]} rotation={[0, 0, -Math.sin(wingPhase) * 0.6]}><boxGeometry args={[0.6, 0.1, 0.45]} /><meshStandardMaterial color="#e0f2fe" /></mesh>
  </group>
);
