import React, {useMemo} from 'react';
import * as THREE from 'three';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

export interface MovingTrafficCarProps {
  laneZ?: number;
  startX?: number;
  endX?: number;
  speedUnitsPerSec?: number;
  color?: string;
  phaseOffset?: number;
}

/** Deterministic blocky cartoon car cruising along a street lane with spinning wheels & headlights */
export const MovingTrafficCar: React.FC<MovingTrafficCarProps> = ({
  laneZ = -7.5,
  startX = -38,
  endX = 38,
  speedUnitsPerSec = 14,
  color = '#ef4444',
  phaseOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const span = endX - startX;
  const dist = ((frame / fps) * speedUnitsPerSec + phaseOffset) % Math.abs(span);
  const dir = span >= 0 ? 1 : -1;
  const x = startX + dist * dir;
  const wheelSpin = (frame / fps) * speedUnitsPerSec * 1.4;

  return (
    <group position={[x, 0.05, laneZ]} rotation={[0, dir > 0 ? 0 : Math.PI, 0]}>
      <mesh position={[0, 0.85, 0]} castShadow>
        <boxGeometry args={[4.4, 0.9, 2.2]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
      <mesh position={[-0.25, 1.6, 0]} castShadow>
        <boxGeometry args={[2.3, 0.78, 1.9]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.2} />
      </mesh>
      {/* Headlights */}
      <mesh position={[2.22, 0.85, -0.65]}>
        <boxGeometry args={[0.08, 0.28, 0.42]} />
        <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[2.22, 0.85, 0.65]}>
        <boxGeometry args={[0.08, 0.28, 0.42]} />
        <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={1.6} />
      </mesh>
      {/* 4 Spinning Wheels */}
      {[[-1.3, 0.42, 1.15], [1.3, 0.42, 1.15], [-1.3, 0.42, -1.15], [1.3, 0.42, -1.15]].map((wp, i) => (
        <mesh key={i} position={wp as [number, number, number]} rotation={[Math.PI / 2, 0, wheelSpin]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.3, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
};

export interface SwayingTreeProps {
  position?: [number, number, number];
  scale?: number;
  phaseOffset?: number;
}

/** Stylized blocky Roblox tree whose canopy gently sways in the breeze */
export const SwayingTree: React.FC<SwayingTreeProps> = ({
  position = [0, 0, 0],
  scale = 1,
  phaseOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const swayZ = Math.sin((frame / fps) * 2.2 + phaseOffset) * 0.045;

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 2.0, 0]} castShadow>
        <boxGeometry args={[0.9, 4.0, 0.9]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      <group position={[0, 4.0, 0]} rotation={[0, 0, swayZ]}>
        <mesh position={[0, 1.4, 0]} castShadow>
          <boxGeometry args={[3.6, 2.8, 3.6]} />
          <meshStandardMaterial color="#22c55e" roughness={0.78} />
        </mesh>
        <mesh position={[0, 3.2, 0]} castShadow>
          <boxGeometry args={[2.3, 1.4, 2.3]} />
          <meshStandardMaterial color="#4ade80" roughness={0.78} />
        </mesh>
      </group>
    </group>
  );
};

export interface SpeechBubble3DProps {
  text: string;
  position: [number, number, number];
  startFrame?: number;
  durationFrames?: number;
  bgColor?: string;
  textColor?: string;
  scale?: number;
}

/** Crisp 3D comic speech bubble floating above any character's head with spring pop-in */
export const SpeechBubble3D: React.FC<SpeechBubble3DProps> = ({
  text,
  position,
  startFrame = 0,
  durationFrames = 90,
  bgColor = '#ffffff',
  textColor = '#090d16',
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const elapsed = frame - startFrame;

  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 192;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = bgColor;
    ctx.fillRect(10, 10, 492, 172);
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, 492, 172);
    ctx.fillStyle = textColor;
    ctx.font = '900 58px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 98, 448);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  }, [text, bgColor, textColor]);

  if (elapsed < 0 || elapsed >= durationFrames) return null;

  const pop = spring({
    frame: elapsed,
    fps,
    config: {damping: 10, stiffness: 300, mass: 0.4},
    from: 0.1,
    to: 1.0,
  });

  const bob = Math.sin(elapsed * 0.15) * 0.12;
  const s = scale * pop;

  return (
    <group position={[position[0], position[1] + bob, position[2]]} scale={[s, s, s]}>
      <mesh renderOrder={18}>
        <planeGeometry args={[4.4, 1.65]} />
        <meshBasicMaterial map={tex} depthWrite={false} />
      </mesh>
      <mesh position={[-0.6, -1.05, 0]} rotation={[0, 0, Math.PI]} renderOrder={18}>
        <coneGeometry args={[0.28, 0.5, 3]} />
        <meshBasicMaterial color={bgColor} depthWrite={false} />
      </mesh>
    </group>
  );
};
