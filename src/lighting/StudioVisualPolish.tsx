import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';

export type StudioIBLPreset = 'dayStudio' | 'sunsetWarm' | 'neonNight';

/**
 * Procedural Studio Environment Reflection Map (IBL) for Remotion ThreeCanvas.
 * Requires ZERO external HDRI downloads and gives metallic/plastic Roblox surfaces
 * rich specular depth and vibrant highlights.
 */
export const StudioEnvironmentIBL: React.FC<{preset?: StudioIBLPreset}> = ({
  preset = 'dayStudio',
}) => {
  const {gl, scene} = useThree();

  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envScene = new THREE.Scene();

    const palettes: Record<StudioIBLPreset, {top: string; mid: string; key: string; rim: string}> = {
      dayStudio: {top: '#bae6fd', mid: '#f8fafc', key: '#fef08a', rim: '#38bdf8'},
      sunsetWarm: {top: '#f97316', mid: '#fde68a', key: '#fef08a', rim: '#ec4899'},
      neonNight: {top: '#1e1b4b', mid: '#0f172a', key: '#22d3ee', rim: '#ec4899'},
    };
    const pal = palettes[preset];

    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(40, 16, 12),
      new THREE.MeshBasicMaterial({color: pal.top, side: THREE.BackSide}),
    );
    const keyPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 12),
      new THREE.MeshBasicMaterial({color: pal.key, side: THREE.DoubleSide}),
    );
    keyPanel.position.set(12, 14, 12);
    keyPanel.lookAt(0, 0, 0);

    const rimPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 10),
      new THREE.MeshBasicMaterial({color: pal.rim, side: THREE.DoubleSide}),
    );
    rimPanel.position.set(-14, 10, -10);
    rimPanel.lookAt(0, 0, 0);

    const floorBounce = new THREE.Mesh(
      new THREE.PlaneGeometry(32, 32),
      new THREE.MeshBasicMaterial({color: pal.mid, side: THREE.DoubleSide}),
    );
    floorBounce.rotation.x = -Math.PI / 2;
    floorBounce.position.y = -8;

    envScene.add(skyDome, keyPanel, rimPanel, floorBounce);

    const rt = pmrem.fromScene(envScene, 0.04);
    const prevEnv = scene.environment;
    scene.environment = rt.texture;

    return () => {
      scene.environment = prevEnv;
      rt.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, preset]);

  return null;
};

export interface GroundedShadowProps {
  /** World [x, floorY, z] */
  position: [number, number, number];
  radius?: number;
  heightAboveFloor?: number;
  opacity?: number;
}

let featheredShadowTex: THREE.CanvasTexture | null = null;

function getFeatheredShadowTexture(): THREE.CanvasTexture {
  if (featheredShadowTex) return featheredShadowTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(15, 23, 42, 0.92)');
  g.addColorStop(0.45, 'rgba(15, 23, 42, 0.52)');
  g.addColorStop(0.78, 'rgba(15, 23, 42, 0.14)');
  g.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  featheredShadowTex = tex;
  return tex;
}

/**
 * Engine V13 Feathered Gaussian Radial Contact Shadow:
 * Smoothly dissolves from deep ambient-occlusion center to 0% alpha at the rim (ZERO harsh gray circles!),
 * dynamically softening & shrinking as actor/prop jumps higher.
 */
export const GroundedShadow: React.FC<GroundedShadowProps> = ({
  position,
  radius = 1.4,
  heightAboveFloor = 0,
  opacity = 0.44,
}) => {
  const h = Math.max(0, heightAboveFloor);
  const scale = Math.max(0.35, 1 - h * 0.12);
  const alpha = Math.max(0.08, opacity * (1 - h * 0.1));
  const map = getFeatheredShadowTexture();

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[position[0], position[1] + 0.018, position[2]]}
      scale={[scale, scale, 1]}
    >
      <circleGeometry args={[radius * 1.15, 28]} />
      <meshBasicMaterial
        map={map}
        transparent
        opacity={alpha}
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-2}
      />
    </mesh>
  );
};
