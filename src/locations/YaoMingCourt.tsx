import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RobloxSkybox} from '../components/RobloxSkybox';
import {NoiseMaterial} from '../materials/robloxMaterials';

function createScoreboardTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 148);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 54px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 82);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface YaoMingCourtProps {
  scoreYao?: number;
  rimShake?: number;
}

/**
 * Pro Basketball Court scaled for 2.3x giant Yao Ming rigs:
 * - RimCenter = [11.8, 16.5, 0] (rimY = 16.5 so 2.3x Yao Ming never hits head on backboard)
 * - Scoreboard = "HOME 00 - 00 YAO" -> "HOME 00 - 50 YAO"
 */
export const YaoMingCourt: React.FC<YaoMingCourtProps> = ({
  scoreYao = 0,
  rimShake = 0,
}) => {
  const scoreText = `HOME 00 - ${String(scoreYao).padStart(2, '0')} YAO`;
  const scoreTex = useMemo(() => createScoreboardTexture(scoreText), [scoreText]);

  return (
    <group>
      <RobloxSkybox mode="sunset" />
      <ambientLight intensity={0.85} color="#fff7ed" />
      <hemisphereLight args={['#fed7aa', '#1e293b', 0.65]} />
      <directionalLight position={[18, 32, 18]} intensity={1.45} color="#fffbeb" castShadow />

      {/* Outer Arena Asphalt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <NoiseMaterial kind="asphalt" color="#1e293b" repeat={[26, 26]} bumpScale={0.1} roughness={0.9} />
      </mesh>

      {/* Hardwood Pro Court */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[36, 0.12, 22]} />
        <NoiseMaterial kind="wood" color="#b45309" repeat={[12, 7]} bumpScale={0.08} roughness={0.65} />
      </mesh>

      {/* Red Paint Keys */}
      {[-11.5, 11.5].map((kx, i) => (
        <mesh key={i} position={[kx, 0.09, 0]} receiveShadow>
          <boxGeometry args={[7.5, 0.04, 7.6]} />
          <NoiseMaterial kind="stucco" color="#991b1b" repeat={[3, 3]} roughness={0.75} />
        </mesh>
      ))}

      {/* Center Circle */}
      <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.8, 3.15, 36]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>

      {/* TALL PRO HOOP (RimCenter = [11.8, 16.5, 0], rimY = 16.5) */}
      <group position={[14.2, rimShake, 0]}>
        {/* Heavy Pole */}
        <mesh position={[0, 9.2, 0]} castShadow>
          <cylinderGeometry args={[0.45, 0.5, 18.4, 14]} />
          <NoiseMaterial kind="metal" color="#0f172a" roughness={0.4} />
        </mesh>
        {/* Pad */}
        <mesh position={[0, 4.0, 0]} castShadow>
          <boxGeometry args={[1.3, 8.0, 1.3]} />
          <NoiseMaterial kind="stucco" color="#dc2626" roughness={0.6} />
        </mesh>
        {/* Extension Arm */}
        <mesh position={[-1.0, 17.5, 0]} castShadow>
          <boxGeometry args={[2.2, 0.45, 0.45]} />
          <NoiseMaterial kind="metal" color="#334155" roughness={0.4} />
        </mesh>
        {/* Backboard (bottom at 15.8, top at 20.6) */}
        <mesh position={[-1.75, 18.2, 0]} castShadow>
          <boxGeometry args={[0.22, 4.8, 6.6]} />
          <NoiseMaterial kind="stucco" color="#f8fafc" roughness={0.3} />
        </mesh>
        {/* Red Shooter's Square */}
        <mesh position={[-1.62, 17.6, 0]}>
          <boxGeometry args={[0.05, 1.8, 2.2]} />
          <meshStandardMaterial color="#dc2626" roughness={0.45} />
        </mesh>
        {/* Orange Rim (center at local [-2.4, 16.5, 0] => world [11.8, 16.5, 0]) */}
        <mesh position={[-2.4, 16.5, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.88, 0.11, 12, 28]} />
          <meshStandardMaterial color="#ea580c" roughness={0.35} />
        </mesh>
        {/* White Hanging HoopNet */}
        <mesh position={[-2.4, 15.65, 0]}>
          <cylinderGeometry args={[0.85, 0.55, 1.6, 12, 1, true]} />
          <meshStandardMaterial color="#f8fafc" wireframe transparent opacity={0.85} />
        </mesh>
      </group>

      {/* Scoreboard above court */}
      <group position={[0, 18.5, -13.5]}>
        <mesh castShadow>
          <boxGeometry args={[12.5, 3.8, 0.6]} />
          <NoiseMaterial kind="metal" color="#0f172a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.32]}>
          <planeGeometry args={[11.8, 3.4]} />
          <meshBasicMaterial map={scoreTex} />
        </mesh>
      </group>

      {/* Bleachers */}
      <group position={[0, 0, -14.0]}>
        {[0, 1, 2, 3].map((row) => (
          <mesh key={row} position={[0, 0.7 + row * 1.0, -row * 1.5]} castShadow receiveShadow>
            <boxGeometry args={[30, 0.4, 1.4]} />
            <NoiseMaterial kind="wood" color="#78350f" repeat={[10, 1]} roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
