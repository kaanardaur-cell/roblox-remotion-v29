import React, {useMemo} from 'react';
import * as THREE from 'three';

function createCardboardModelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Corrugated cardboard brown
    ctx.fillStyle = '#c49a6c';
    ctx.fillRect(0, 0, 512, 1024);
    ctx.strokeStyle = '#8b5e34';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, 488, 1000);

    // Top tag
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(66, 48, 380, 90);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 6;
    ctx.strokeRect(66, 48, 380, 90);
    ctx.fillStyle = '#dc2626';
    ctx.font = '900 44px "Comic Sans MS", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('10/10 MODEL', 256, 108);

    // Crude Sharpie stick-figure / smiley drawing!
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 285, 95, 0, Math.PI * 2);
    ctx.stroke();

    // Goofy marker eyes & huge smile
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(220, 265, 14, 0, Math.PI * 2);
    ctx.arc(294, 272, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(256, 300, 48, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Marker hair scribbles
    ctx.beginPath();
    ctx.moveTo(165, 250);
    ctx.lineTo(130, 380);
    ctx.moveTo(345, 250);
    ctx.lineTo(385, 385);
    ctx.stroke();

    // Stick dress triangle
    ctx.beginPath();
    ctx.moveTo(256, 382);
    ctx.lineTo(155, 720);
    ctx.lineTo(357, 720);
    ctx.closePath();
    ctx.fillStyle = '#f472b6';
    ctx.fill();
    ctx.stroke();

    // Stick arms & legs
    ctx.beginPath();
    ctx.moveTo(222, 460);
    ctx.lineTo(110, 560);
    ctx.moveTo(290, 460);
    ctx.lineTo(402, 560);
    ctx.moveTo(215, 720);
    ctx.lineTo(205, 940);
    ctx.moveTo(297, 720);
    ctx.lineTo(308, 940);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createAtmScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#052e16';
    ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, 492, 300);

    ctx.fillStyle = '#4ade80';
    ctx.font = '900 58px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ROGUE ATM', 256, 98);
    ctx.fillStyle = '#fde047';
    ctx.font = '900 52px monospace';
    ctx.fillText('$1,000,000,000', 256, 185);
    ctx.fillStyle = '#f87171';
    ctx.font = '800 38px monospace';
    ctx.fillText('STOP RUNNING!', 256, 262);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createTruckBadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 180;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ec4899';
    ctx.fillRect(0, 0, 512, 180);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 496, 164);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 52px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BARNABY', 256, 78);
    ctx.fillStyle = '#fde047';
    ctx.font = '900 44px "Segoe UI", Arial, sans-serif';
    ctx.fillText('MONSTER 4X4', 256, 140);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1. Dave's Literal 6-Pack of Red Soda Cans strapped onto his chest!
 */
export const LiteralSixPack3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({position = [0, 2.7, 0.56], scale = 1}) => {
  const offsets: [number, number][] = [
    [-0.42, 0.34],
    [0.0, 0.34],
    [0.42, 0.34],
    [-0.42, -0.34],
    [0.0, -0.34],
    [0.42, -0.34],
  ];

  return (
    <group position={position} scale={scale}>
      {/* Plastic 6-pack rings holder */}
      <mesh position={[0, 0.08, -0.02]}>
        <boxGeometry args={[1.28, 0.92, 0.06]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.65} roughness={0.25} />
      </mesh>
      {offsets.map(([ox, oy], idx) => (
        <group key={idx} position={[ox, oy, 0.14]}>
          {/* Bright red soda can body */}
          <mesh castShadow>
            <cylinderGeometry args={[0.17, 0.17, 0.54, 16]} />
            <meshStandardMaterial color="#dc2626" metalness={0.35} roughness={0.25} />
          </mesh>
          {/* Crisp white soda stripe */}
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.175, 0.175, 0.14, 16]} />
            <meshStandardMaterial color="#ffffff" roughness={0.35} />
          </mesh>
          {/* Metallic silver top & bottom rims */}
          <mesh position={[0, 0.275, 0]}>
            <cylinderGeometry args={[0.155, 0.17, 0.04, 16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.275, 0]}>
            <cylinderGeometry args={[0.17, 0.155, 0.04, 16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * 2. Toby's 2D Flat Cardboard Cutout "10/10 Supermodel Girlfriend" (tips over sideways!)
 */
export const CardboardGirlfriend3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  tipAngle?: number;
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], tipAngle = 0, scale = 1}) => {
  const tex = useMemo(() => createCardboardModelTexture(), []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Pivot at bottom edge so it tips over cleanly onto the floor! */}
      <group rotation={[0, 0, tipAngle]}>
        <mesh position={[0, 2.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 4.5, 0.09]} />
          <meshStandardMaterial color="#b08968" roughness={0.9} />
        </mesh>
        {/* Front Sharpie doodle face */}
        <mesh position={[0, 2.25, 0.052]}>
          <planeGeometry args={[2.06, 4.46]} />
          <meshStandardMaterial map={tex} roughness={0.85} />
        </mesh>
        {/* Wooden cardboard easel strut in back */}
        <mesh position={[0, 1.35, -0.55]} rotation={[0.38, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 2.8, 0.07]} />
          <meshStandardMaterial color="#9c6644" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * 3. Giant Rogue ATM Machine on tiny running legs spraying spinning 3D green dollar bills!
 */
export const GiantRogueATM3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  frame: number;
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], frame, scale = 1}) => {
  const screenTex = useMemo(() => createAtmScreenTexture(), []);
  const stride = Math.sin(frame * 0.42);
  const bob = Math.abs(Math.cos(frame * 0.42)) * 0.25;

  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={rotation} scale={scale}>
      {/* Giant Steel/Green ATM Cabinet */}
      <mesh position={[0, 3.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.9, 4.4, 2.1]} />
        <meshStandardMaterial color="#15803d" metalness={0.3} roughness={0.38} />
      </mesh>
      {/* Metallic Silver Front Bezel */}
      <mesh position={[0, 3.6, 1.08]} castShadow>
        <boxGeometry args={[2.5, 3.5, 0.14]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.28} />
      </mesh>
      {/* Glowing ATM Screen */}
      <mesh position={[0, 4.35, 1.16]}>
        <planeGeometry args={[2.15, 1.35]} />
        <meshStandardMaterial map={screenTex} emissive="#22c55e" emissiveIntensity={0.35} />
      </mesh>
      {/* Keypad & Cash Dispenser Slot */}
      <mesh position={[0, 2.95, 1.18]}>
        <boxGeometry args={[1.45, 0.55, 0.12]} />
        <meshStandardMaterial color="#334155" roughness={0.4} />
      </mesh>
      <mesh position={[0, 2.25, 1.18]}>
        <boxGeometry args={[1.6, 0.24, 0.16]} />
        <meshStandardMaterial color="#09090b" />
      </mesh>
      {/* Angry Red Eyebrows above screen! */}
      <mesh position={[-0.55, 5.15, 1.18]} rotation={[0, 0, -0.25]}>
        <boxGeometry args={[0.9, 0.18, 0.1]} />
        <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0.55, 5.15, 1.18]} rotation={[0, 0, 0.25]}>
        <boxGeometry args={[0.9, 0.18, 0.1]} />
        <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.6} />
      </mesh>

      {/* Tiny Cartoon Running Legs */}
      <group position={[-0.75, 1.1, 0]} rotation={[stride * 0.9, 0, 0]}>
        <mesh position={[0, -0.55, 0]} castShadow>
          <boxGeometry args={[0.45, 1.1, 0.45]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0, -1.05, 0.18]}>
          <boxGeometry args={[0.52, 0.28, 0.72]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
      </group>
      <group position={[0.75, 1.1, 0]} rotation={[-stride * 0.9, 0, 0]}>
        <mesh position={[0, -0.55, 0]} castShadow>
          <boxGeometry args={[0.45, 1.1, 0.45]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0, -1.05, 0.18]}>
          <boxGeometry args={[0.52, 0.28, 0.72]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
      </group>

      {/* Fountain of 10 Spinning 3D Green Dollar Bills shooting out front */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((bi) => {
        const phase = ((frame * 0.075 + bi * 0.19) % 1);
        const bx = Math.sin(bi * 2.1 + frame * 0.08) * (0.4 + phase * 1.4);
        const by = 2.25 + phase * 1.8 - phase * phase * 2.2;
        const bz = 1.3 + phase * 3.8;
        return (
          <mesh
            key={`bill_${bi}`}
            position={[bx, by, bz]}
            rotation={[frame * 0.14 + bi, frame * 0.11 + bi * 0.7, bi * 0.5]}
            castShadow
          >
            <boxGeometry args={[0.72, 0.36, 0.03]} />
            <meshStandardMaterial color="#22c55e" emissive="#16a34a" emissiveIntensity={0.25} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * 4. Giant Hot-Pink Blocky Monster Truck crashing straight through the courtroom roof!
 */
export const PinkMonsterTruck3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const badgeTex = useMemo(() => createTruckBadgeTexture(), []);
  const wheelCoords: [number, number][] = [
    [-2.05, 1.95],
    [2.05, 1.95],
    [-2.05, -1.95],
    [2.05, -1.95],
  ];

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* 4 Massive Black Knobby Monster Wheels (radius = 1.25 -> axle at y = 1.25 so wheels touch y = 0!) */}
      {wheelCoords.map(([wx, wz], idx) => (
        <group key={`w_${idx}`} position={[wx, 1.25, wz]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
            <cylinderGeometry args={[1.25, 1.25, 1.15, 20]} />
            <meshStandardMaterial color="#18181b" roughness={0.85} />
          </mesh>
          {/* Bright Pink/Chrome Rim */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.62, 0.62, 1.2, 14]} />
            <meshStandardMaterial color="#f472b6" metalness={0.6} roughness={0.25} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.25, 0.25, 1.24, 12]} />
            <meshStandardMaterial color="#fde047" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Heavy Lifted Suspension Axles */}
      <mesh position={[0, 1.25, 1.95]}>
        <boxGeometry args={[4.1, 0.35, 0.35]} />
        <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.25, -1.95]}>
        <boxGeometry args={[4.1, 0.35, 0.35]} />
        <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Suspension struts */}
      {wheelCoords.map(([wx, wz], idx) => (
        <mesh key={`st_${idx}`} position={[wx * 0.65, 1.85, wz]}>
          <cylinderGeometry args={[0.14, 0.14, 1.2, 10]} />
          <meshStandardMaterial color="#facc15" metalness={0.6} roughness={0.25} />
        </mesh>
      ))}

      {/* Lower Hot-Pink Truck Chassis Body */}
      <mesh position={[0, 2.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 1.45, 5.8]} />
        <meshStandardMaterial color="#ec4899" roughness={0.28} metalness={0.18} />
      </mesh>
      {/* Cab Roof */}
      <mesh position={[0, 4.05, -0.35]} castShadow>
        <boxGeometry args={[3.15, 1.35, 2.75]} />
        <meshStandardMaterial color="#db2777" roughness={0.3} metalness={0.15} />
      </mesh>
      {/* Tinted Windshield */}
      <mesh position={[0, 4.08, 1.05]}>
        <boxGeometry args={[2.8, 0.95, 0.08]} />
        <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.8} />
      </mesh>
      {/* Chrome Grille & Yellow Headlights */}
      <mesh position={[0, 2.72, 2.94]}>
        <boxGeometry args={[2.1, 0.68, 0.12]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[-1.28, 2.85, 2.94]}>
        <boxGeometry args={[0.52, 0.38, 0.14]} />
        <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={1.4} />
      </mesh>
      <mesh position={[1.28, 2.85, 2.94]}>
        <boxGeometry args={[0.52, 0.38, 0.14]} />
        <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={1.4} />
      </mesh>
      {/* Side Badges */}
      <mesh position={[1.72, 2.8, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2.8, 1.0]} />
        <meshStandardMaterial map={badgeTex} roughness={0.35} />
      </mesh>
      <mesh position={[-1.72, 2.8, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.8, 1.0]} />
        <meshStandardMaterial map={badgeTex} roughness={0.35} />
      </mesh>
      {/* Chrome Vertical Exhaust Stacks */}
      <mesh position={[-1.45, 4.5, -1.9]}>
        <cylinderGeometry args={[0.14, 0.16, 2.1, 12]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
      </mesh>
      <mesh position={[1.45, 4.5, -1.9]}>
        <cylinderGeometry args={[0.14, 0.16, 2.1, 12]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
      </mesh>
    </group>
  );
};

/**
 * 5. Tasty Blocky Pepperoni Pizza Slice + Floating Golden Crown Overlay (fits above hair/glasses!)
 */
export const PizzaSlice3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    {/* Golden crust */}
    <mesh position={[0, 0, -0.45]}>
      <boxGeometry args={[0.92, 0.16, 0.2]} />
      <meshStandardMaterial color="#d97706" roughness={0.7} />
    </mesh>
    {/* Cheese wedge */}
    <mesh position={[0, -0.01, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
      <coneGeometry args={[0.52, 1.02, 3]} />
      <meshStandardMaterial color="#facc15" roughness={0.45} />
    </mesh>
    {/* Pepperonis */}
    {[
      [-0.14, 0.08, -0.15],
      [0.16, 0.08, -0.05],
      [0.0, 0.08, 0.22],
    ].map(([px, py, pz], i) => (
      <mesh key={i} position={[px, py, pz]}>
        <cylinderGeometry args={[0.11, 0.11, 0.04, 12]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.4} />
      </mesh>
    ))}
  </group>
);

export const FloatingGoldenCrown3D: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({position = [0, 5.45, 0], scale = 1}) => (
  <group position={position} scale={scale}>
    <mesh castShadow>
      <cylinderGeometry args={[0.62, 0.56, 0.36, 16]} />
      <meshStandardMaterial color="#facc15" metalness={0.82} roughness={0.2} emissive="#ca8a04" emissiveIntensity={0.25} />
    </mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.52, 0.28, Math.sin(a) * 0.52]}>
          <coneGeometry args={[0.16, 0.38, 4]} />
          <meshStandardMaterial color="#fde047" metalness={0.85} roughness={0.18} />
        </mesh>
      );
    })}
    {/* Red royal gem front */}
    <mesh position={[0, 0.05, 0.59]}>
      <octahedronGeometry args={[0.12]} />
      <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.7} />
    </mesh>
  </group>
);

/**
 * Giant Absurd Background Gag Props (Rubber Duck, Purple Sofa, Flying Bagel)
 */
export const GiantRubberDuck3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh position={[0, 0.65, 0]} castShadow>
      <boxGeometry args={[1.4, 1.1, 1.9]} />
      <meshStandardMaterial color="#facc15" roughness={0.35} />
    </mesh>
    <mesh position={[0, 1.55, 0.6]} castShadow>
      <boxGeometry args={[1.05, 0.95, 1.05]} />
      <meshStandardMaterial color="#fde047" roughness={0.35} />
    </mesh>
    {/* Orange beak */}
    <mesh position={[0, 1.45, 1.25]}>
      <boxGeometry args={[0.58, 0.28, 0.45]} />
      <meshStandardMaterial color="#f97316" roughness={0.4} />
    </mesh>
    {/* Cute eyes */}
    <mesh position={[-0.32, 1.72, 1.14]}>
      <boxGeometry args={[0.14, 0.16, 0.06]} />
      <meshStandardMaterial color="#111827" />
    </mesh>
    <mesh position={[0.32, 1.72, 1.14]}>
      <boxGeometry args={[0.14, 0.16, 0.06]} />
      <meshStandardMaterial color="#111827" />
    </mesh>
  </group>
);

export const FloatingPurpleSofa3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh position={[0, 0.45, 0]} castShadow>
      <boxGeometry args={[2.8, 0.65, 1.15]} />
      <meshStandardMaterial color="#9333ea" roughness={0.75} />
    </mesh>
    <mesh position={[0, 1.1, -0.45]} castShadow>
      <boxGeometry args={[2.8, 1.0, 0.3]} />
      <meshStandardMaterial color="#7e22ce" roughness={0.75} />
    </mesh>
    <mesh position={[-1.28, 0.82, 0]} castShadow>
      <boxGeometry args={[0.3, 0.72, 1.15]} />
      <meshStandardMaterial color="#7e22ce" roughness={0.75} />
    </mesh>
    <mesh position={[1.28, 0.82, 0]} castShadow>
      <boxGeometry args={[0.3, 0.72, 1.15]} />
      <meshStandardMaterial color="#7e22ce" roughness={0.75} />
    </mesh>
  </group>
);

export const FlyingGiantBagel3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh castShadow>
      <torusGeometry args={[1.0, 0.42, 14, 24]} />
      <meshStandardMaterial color="#d97706" roughness={0.62} />
    </mesh>
    {/* Cream cheese sheen */}
    <mesh position={[0, 0, 0.14]}>
      <torusGeometry args={[1.0, 0.24, 10, 20]} />
      <meshStandardMaterial color="#fef3c7" roughness={0.4} />
    </mesh>
  </group>
);
