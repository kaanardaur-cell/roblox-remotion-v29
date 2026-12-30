import React, {useMemo} from 'react';
import * as THREE from 'three';

function makeLabelTexture(bg: string, fg: string, line1: string, line2 = ''): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 240);
  ctx.fillStyle = fg;
  ctx.font = '900 54px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (line2) {
    ctx.fillText(line1, 256, 94);
    ctx.font = '900 46px Arial, sans-serif';
    ctx.fillText(line2, 256, 166);
  } else {
    ctx.fillText(line1, 256, 128);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

export const GlowingBook: React.FC<{
  title?: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({title = 'HOW TO BE NORMAL', position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const tex = useMemo(() => makeLabelTexture('#1e3a8a', '#fef08a', title), [title]);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow>
        <boxGeometry args={[1.5, 0.22, 1.15]} />
        <meshStandardMaterial map={tex} emissive="#3b82f6" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[1.35, 0.08, 1.0]} />
        <meshStandardMaterial color="#f8fafc" emissive="#fef9c3" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
};

export const EspressoJug: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const tex = useMemo(() => makeLabelTexture('#064e3b', '#4ade80', '50X', 'ESPRESSO'), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow>
        <cylinderGeometry args={[0.52, 0.6, 1.35, 16]} />
        <meshStandardMaterial map={tex} emissive="#22c55e" emissiveIntensity={0.55} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.24, 0.28, 0.25, 12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
    </group>
  );
};

export const KetchupBottle: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const tex = useMemo(() => makeLabelTexture('#dc2626', '#fef08a', 'KETCHUP'), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.48, 1.65, 14]} />
        <meshStandardMaterial map={tex} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow>
        <coneGeometry args={[0.22, 0.52, 12]} />
        <meshStandardMaterial color="#facc15" roughness={0.3} />
      </mesh>
    </group>
  );
};

export const KetchupPyramid: React.FC<{position?: [number, number, number]}> = ({position = [0, 0, 0]}) => {
  const rows = [
    {y: 0, count: 4, z: 0},
    {y: 2.1, count: 3, z: 0},
    {y: 4.2, count: 2, z: 0},
    {y: 6.3, count: 1, z: 0},
  ];
  return (
    <group position={position}>
      {rows.map((r, ri) =>
        Array.from({length: r.count}, (_, ci) => {
          const x = (ci - (r.count - 1) / 2) * 1.45;
          return <KetchupBottle key={`${ri}-${ci}`} position={[x, r.y, r.z]} scale={1.15} />;
        }),
      )}
    </group>
  );
};

export const BowtiePigeon: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  wingPhase?: number;
  confused?: boolean;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], wingPhase = 0, confused = true}) => (
  <group position={position} rotation={rotation}>
    {/* Body */}
    <mesh position={[0, 0.55, 0]} castShadow>
      <boxGeometry args={[0.85, 0.72, 1.15]} />
      <meshStandardMaterial color="#94a3b8" roughness={0.7} />
    </mesh>
    {/* Head */}
    <mesh position={[0, 1.12, 0.42]} castShadow>
      <boxGeometry args={[0.56, 0.56, 0.56]} />
      <meshStandardMaterial color="#64748b" roughness={0.7} />
    </mesh>
    {/* Beak */}
    <mesh position={[0, 1.06, 0.78]}>
      <coneGeometry args={[0.14, 0.3, 8]} />
      <meshStandardMaterial color="#f59e0b" />
    </mesh>
    {/* Red Bowtie */}
    <mesh position={[-0.14, 0.78, 0.62]} rotation={[0, 0, 0.25]}>
      <boxGeometry args={[0.24, 0.16, 0.1]} />
      <meshStandardMaterial color="#dc2626" />
    </mesh>
    <mesh position={[0.14, 0.78, 0.62]} rotation={[0, 0, -0.25]}>
      <boxGeometry args={[0.24, 0.16, 0.1]} />
      <meshStandardMaterial color="#dc2626" />
    </mesh>
    {/* Flapping Wings */}
    <mesh position={[-0.55, 0.65, 0]} rotation={[0, 0, Math.sin(wingPhase) * 0.45]}>
      <boxGeometry args={[0.22, 0.45, 0.85]} />
      <meshStandardMaterial color="#cbd5e1" />
    </mesh>
    <mesh position={[0.55, 0.65, 0]} rotation={[0, 0, -Math.sin(wingPhase) * 0.45]}>
      <boxGeometry args={[0.22, 0.45, 0.85]} />
      <meshStandardMaterial color="#cbd5e1" />
    </mesh>
    {/* Floating "?" cube */}
    {confused && (
      <mesh position={[0, 1.95 + Math.sin(wingPhase) * 0.15, 0.3]}>
        <boxGeometry args={[0.35, 0.45, 0.15]} />
        <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={0.65} />
      </mesh>
    )}
  </group>
);

export const RubiksCube3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const colors = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#f97316', '#f8fafc'];
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {[-0.34, 0, 0.34].map((x, xi) =>
        [-0.34, 0, 0.34].map((y, yi) =>
          [-0.34, 0, 0.34].map((z, zi) => (
            <mesh key={`${xi}${yi}${zi}`} position={[x, y, z]} castShadow>
              <boxGeometry args={[0.3, 0.3, 0.3]} />
              <meshStandardMaterial color={colors[(xi + yi * 2 + zi * 3) % colors.length]} roughness={0.3} />
            </mesh>
          )),
        ),
      )}
    </group>
  );
};

export const GoldenThrone: React.FC<{position?: [number, number, number]}> = ({position = [0, 0, 0]}) => (
  <group position={position}>
    {/* Seat */}
    <mesh position={[0, 1.2, 0]} castShadow>
      <boxGeometry args={[3.2, 0.6, 2.8]} />
      <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.18} />
    </mesh>
    {/* High Backrest */}
    <mesh position={[0, 3.6, -1.15]} castShadow>
      <boxGeometry args={[3.2, 4.4, 0.55]} />
      <meshStandardMaterial color="#f59e0b" metalness={0.88} roughness={0.18} />
    </mesh>
    {/* Armrests */}
    <mesh position={[-1.4, 2.0, 0]} castShadow>
      <boxGeometry args={[0.45, 1.2, 2.6]} />
      <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.18} />
    </mesh>
    <mesh position={[1.4, 2.0, 0]} castShadow>
      <boxGeometry args={[0.45, 1.2, 2.6]} />
      <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.18} />
    </mesh>
  </group>
);

export const GoldenCrown: React.FC<{position?: [number, number, number]; scale?: number}> = ({
  position = [0, 0, 0],
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    <mesh castShadow>
      <cylinderGeometry args={[0.72, 0.65, 0.45, 8]} />
      <meshStandardMaterial color="#facc15" metalness={0.9} roughness={0.15} emissive="#eab308" emissiveIntensity={0.25} />
    </mesh>
    {[0, 1, 2, 3, 4].map((i) => {
      const a = (i / 5) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.58, 0.35, Math.sin(a) * 0.58]}>
          <coneGeometry args={[0.16, 0.42, 6]} />
          <meshStandardMaterial color="#fde047" metalness={0.9} roughness={0.15} />
        </mesh>
      );
    })}
  </group>
);

export const ChalkboardAndScore: React.FC<{
  boardText: string;
  scoreBrain: number;
  scoreJerk: number;
  position?: [number, number, number];
}> = ({boardText, scoreBrain, scoreJerk, position = [0, 0, 0]}) => {
  const boardTex = useMemo(() => makeLabelTexture('#064e3b', '#f8fafc', boardText), [boardText]);
  const scoreStr = `BRAIN ${String(scoreBrain).padStart(2, '0')} - ${String(scoreJerk).padStart(2, '0')} JERK`;
  const scoreTex = useMemo(() => makeLabelTexture('#090d16', '#fde047', scoreStr), [scoreStr]);
  const bannerTex = useMemo(() => makeLabelTexture('#dc2626', '#ffffff', 'TOWN MAYOR', '& IQ FINALS'), []);

  return (
    <group position={position}>
      {/* Banner */}
      <mesh position={[0, 13.5, 0]} castShadow>
        <boxGeometry args={[12.5, 2.8, 0.4]} />
        <meshStandardMaterial map={bannerTex} />
      </mesh>
      {/* Scoreboard */}
      <mesh position={[0, 10.3, 0.1]} castShadow>
        <boxGeometry args={[10.5, 2.1, 0.4]} />
        <meshStandardMaterial map={scoreTex} />
      </mesh>
      {/* Chalkboard */}
      <mesh position={[0, 6.2, 0.15]} castShadow>
        <boxGeometry args={[8.5, 4.4, 0.35]} />
        <meshStandardMaterial map={boardTex} />
      </mesh>
    </group>
  );
};
