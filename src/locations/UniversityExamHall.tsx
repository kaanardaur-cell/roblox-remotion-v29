import React, {useMemo} from 'react';
import * as THREE from 'three';

function createChalkboardTexture(gradeReveal: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 440;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 0, 1024, 440);
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 22;
    ctx.strokeRect(11, 11, 1002, 418);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 72px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MIDTERM EXAM', 512, 105);

    ctx.fillStyle = '#fde047';
    ctx.font = '800 44px "Segoe UI", Arial, sans-serif';
    ctx.fillText(
      gradeReveal ? 'RESULT: 100% A+ (AUTOMATIC PASS!)' : '99% OF YOUR FINAL GRADE  •  NO TALKING!',
      512,
      188,
    );

    // Fun chalk math scribbles
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.font = '700 36px monospace';
    ctx.fillText('Q1: ∫(x² + pain) dx = ???   Q2: 2 + 2 = C', 512, 285);
    ctx.fillStyle = '#f87171';
    ctx.font = '900 48px monospace';
    ctx.fillText(gradeReveal ? 'BEST DJ = INSTANT A+ 🎧' : 'TIME LEFT: 00:05', 512, 368);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface UniversityExamHallProps {
  /** Flips the chalkboard to celebrate the 100% A+ plot twist! */
  gradeReveal?: boolean;
}

/**
 * Brand-new Stylized 3D University Exam Hall (`floorY = 0`, high ceiling at `y = 14.8`).
 * Clean light-tiled auditorium floor, huge green chalkboard with midterm scribbles,
 * Professor's wooden podium in front-center (`z = -4.2`), and neatly spaced student exam desks
 * with exam papers on top — leaving plenty of open floor space so zero characters clip!
 */
export const UniversityExamHall: React.FC<UniversityExamHallProps> = ({gradeReveal = false}) => {
  const chalkTex = useMemo(() => createChalkboardTexture(gradeReveal), [gradeReveal]);

  return (
    <group>
      {/* Crisp Bright Morning Classroom Lighting */}
      <ambientLight intensity={0.78} color="#f8fafc" />
      <hemisphereLight args={['#e0f2fe', '#64748b', 0.6]} />
      <directionalLight
        position={[4, 13, 8]}
        intensity={1.35}
        color="#fffbeb"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
      />

      {/* Clean Cream/Slate Auditorium Floor (y = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.55} />
      </mesh>

      {/* High Ceiling (y = 14.8) & Classroom Walls */}
      <mesh position={[0, 14.8, -2]}>
        <boxGeometry args={[28, 0.3, 28]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      {[-3.4, 0, 3.4].map((lx, i) => (
        <mesh key={i} position={[lx, 12.6, -2]}>
          <boxGeometry args={[1.0, 0.14, 12]} />
          <meshStandardMaterial color="#ffffff" emissive="#f8fafc" emissiveIntensity={1.4} />
        </mesh>
      ))}
      <mesh position={[0, 7.4, -7.8]} receiveShadow>
        <boxGeometry args={[26, 14.8, 0.4]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.85} />
      </mesh>
      <mesh position={[-10.2, 7.4, -1.5]}>
        <boxGeometry args={[0.4, 14.8, 22]} />
        <meshStandardMaterial color="#fde68a" roughness={0.85} />
      </mesh>
      <mesh position={[10.2, 7.4, -1.5]}>
        <boxGeometry args={[0.4, 14.8, 22]} />
        <meshStandardMaterial color="#fde68a" roughness={0.85} />
      </mesh>

      {/* Giant Green Chalkboard on Front Wall */}
      <mesh position={[0, 6.2, -7.52]}>
        <boxGeometry args={[10.8, 4.7, 0.16]} />
        <meshStandardMaterial color="#78350f" roughness={0.65} />
      </mesh>
      <mesh position={[0, 6.2, -7.42]}>
        <planeGeometry args={[10.4, 4.4]} />
        <meshStandardMaterial map={chalkTex} roughness={0.78} />
      </mesh>

      {/* Professor's Front Wooden Podium (z = -3.0, cleanly in front of Professor at z = -4.3!) */}
      <group position={[0, 0, -3.0]}>
        <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 2.9, 1.25]} />
          <meshStandardMaterial color="#78350f" roughness={0.62} />
        </mesh>
        <mesh position={[0, 2.96, 0.05]} rotation={[0.14, 0, 0]} castShadow>
          <boxGeometry args={[2.35, 0.16, 1.45]} />
          <meshStandardMaterial color="#92400e" roughness={0.5} />
        </mesh>
        {/* Exam Paper with giant red A+ sitting cleanly on podium */}
        <mesh position={[0, 3.07, 0.1]} rotation={[-Math.PI / 2 + 0.14, 0, 0]}>
          <planeGeometry args={[0.92, 1.15]} />
          <meshStandardMaterial color="#ffffff" roughness={0.85} />
        </mesh>
      </group>

      {/* Side Student Exam Desks (Left x = -3.4 & Right x = +3.4 at z = 0.6 — wide open center aisle!) */}
      {[-3.4, 3.4].map((dx, idx) => (
        <group key={idx} position={[dx, 0, 0.6]}>
          <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.3, 0.16, 1.35]} />
            <meshStandardMaterial color="#b45309" roughness={0.6} />
          </mesh>
          {[-0.95, 0.95].map((lx, li) =>
            [-0.5, 0.5].map((lz, zi) => (
              <mesh key={`${li}_${zi}`} position={[lx, 0.77, lz]} castShadow>
                <boxGeometry args={[0.14, 1.54, 0.14]} />
                <meshStandardMaterial color="#334155" metalness={0.5} />
              </mesh>
            )),
          )}
          {/* White Midterm Exam Booklet on top of desk */}
          <mesh position={[0, 1.65, 0]} rotation={[-Math.PI / 2, 0, 0.06]}>
            <planeGeometry args={[0.9, 0.7]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
