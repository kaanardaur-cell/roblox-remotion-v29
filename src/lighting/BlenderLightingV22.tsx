import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export type BlenderLightMoodV22 = 'brightExterior' | 'cozyInterior' | 'dramaticTower' | 'goldenSun';

export interface BlenderLightingV22Props {
  mood?: BlenderLightMoodV22;
  shadowBounds?: number;
  exposure?: number;
}

/**
 * Engine V22 Blender Cycles/Eevee-Inspired Crisp High-Contrast Lighting Rig:
 * - ZERO muddy close-range fog (crystal-clear vivid foreground & midground like @goopie.yt!)
 * - Razor-crisp directional sun shadows (4096x4096 PCFSoftShadowMap, tight shadow-radius 1.4!)
 * - Bright sky-blue / warm-wood bounce hemisphere fill + clean PMREM specular IBL for glossy hair & props!
 */
export const BlenderLightingV22: React.FC<BlenderLightingV22Props> = ({
  mood = 'brightExterior',
  shadowBounds = 32,
  exposure,
}) => {
  const {gl, scene} = useThree();

  const spec =
    mood === 'cozyInterior'
      ? {
          bg: '#6bb8fa',
          fogNear: 65,
          fogFar: 220,
          fogColor: '#a8d8ff',
          exp: 0.92,
          envInt: 0.42,
          ambColor: '#fff5e6',
          ambInt: 0.24,
          hemiSky: '#fff8eb',
          hemiGround: '#9c6839',
          hemiInt: 0.55,
          keyPos: [10, 14, 12] as [number, number, number],
          keyColor: '#fff4e0',
          keyInt: 1.55,
          fillPos: [-12, 8, 8] as [number, number, number],
          fillColor: '#bae6fd',
          fillInt: 0.32,
          rimPos: [0, 10, -14] as [number, number, number],
          rimColor: '#fde68a',
          rimInt: 0.52,
        }
      : mood === 'dramaticTower'
        ? {
            bg: '#50321c',
            fogNear: 32,
            fogFar: 140,
            fogColor: '#694429',
            exp: 0.95,
            envInt: 0.42,
            ambColor: '#ffdcb8',
            ambInt: 0.22,
            hemiSky: '#93c5fd',
            hemiGround: '#59331a',
            hemiInt: 0.48,
            keyPos: [14, 32, 16] as [number, number, number],
            keyColor: '#ffe7ba',
            keyInt: 1.85,
            fillPos: [-16, 12, 14] as [number, number, number],
            fillColor: '#7dd3fc',
            fillInt: 0.28,
            rimPos: [-10, 18, -18] as [number, number, number],
            rimColor: '#fbbf24',
            rimInt: 0.65,
          }
        : mood === 'goldenSun'
          ? {
              bg: '#ffad70',
              fogNear: 55,
              fogFar: 190,
              fogColor: '#ffd0a6',
              exp: 0.94,
              envInt: 0.46,
              ambColor: '#ffedd5',
              ambInt: 0.18,
              hemiSky: '#93c5fd',
              hemiGround: '#8c5533',
              hemiInt: 0.52,
              keyPos: [26, 20, 18] as [number, number, number],
              keyColor: '#ffd599',
              keyInt: 1.9,
              fillPos: [-18, 12, 14] as [number, number, number],
              fillColor: '#93c5fd',
              fillInt: 0.28,
              rimPos: [-14, 14, -20] as [number, number, number],
              rimColor: '#fda4af',
              rimInt: 0.6,
            }
          : {
              // brightExterior: crisp azure sky, rich saturated colors & sharp sunlit shadows (zero blowout!)
              bg: '#4d9ef5',
              fogNear: 78,
              fogFar: 250,
              fogColor: '#8ec7ff',
              exp: 0.9,
              envInt: 0.42,
              ambColor: '#e0f2fe',
              ambInt: 0.16,
              hemiSky: '#7cc4fa',
              hemiGround: '#4a7a38',
              hemiInt: 0.52,
              keyPos: [20, 32, 18] as [number, number, number],
              keyColor: '#fffaf0',
              keyInt: 1.85,
              fillPos: [-18, 14, 16] as [number, number, number],
              fillColor: '#93c5fd',
              fillInt: 0.24,
              rimPos: [-12, 16, -22] as [number, number, number],
              rimColor: '#fef08a',
              rimInt: 0.45,
            };

  useLayoutEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure ?? spec.exp;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;

    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    if ('environmentIntensity' in scene) {
      (scene as THREE.Scene & {environmentIntensity: number}).environmentIntensity = spec.envInt;
    }
    scene.background = new THREE.Color(spec.bg);
    // Linear far-distance haze ONLY so close/midground stays 100% razor-sharp!
    scene.fog = new THREE.Fog(spec.fogColor, spec.fogNear, spec.fogFar);

    return () => {
      envRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, spec, exposure]);

  return (
    <>
      <ambientLight color={spec.ambColor} intensity={spec.ambInt} />
      <hemisphereLight args={[spec.hemiSky, spec.hemiGround, spec.hemiInt]} />

      {/* Crisp Angled Sunlight Key casting sharp Blender-style ground shadows */}
      <directionalLight
        position={spec.keyPos}
        color={spec.keyColor}
        intensity={spec.keyInt}
        castShadow
        shadow-mapSize-width={4096}
        shadow-mapSize-height={4096}
        shadow-radius={1.4}
        shadow-bias={-0.0003}
        shadow-normalBias={0.025}
        shadow-camera-near={1}
        shadow-camera-far={120}
        shadow-camera-left={-shadowBounds}
        shadow-camera-right={shadowBounds}
        shadow-camera-top={shadowBounds}
        shadow-camera-bottom={-shadowBounds}
      />

      <directionalLight position={spec.fillPos} color={spec.fillColor} intensity={spec.fillInt} />
      <directionalLight position={spec.rimPos} color={spec.rimColor} intensity={spec.rimInt} />
    </>
  );
};
