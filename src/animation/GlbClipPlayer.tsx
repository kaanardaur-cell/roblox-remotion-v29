import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader, type GLTF} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {useThree} from '@react-three/fiber';
import {
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const clipGltfLoader = new GLTFLoader();
const clipPromiseCache = new Map<string, Promise<GLTF>>();

function loadClipGltfCached(url: string): Promise<GLTF> {
  let p = clipPromiseCache.get(url);
  if (!p) {
    p = new Promise<GLTF>((resolve, reject) => {
      clipGltfLoader.load(url, resolve, undefined, reject);
    });
    clipPromiseCache.set(url, p);
  }
  return p;
}

export interface GlbClipPlayerProps {
  /** Path relative to public/ for an animated Blender / Mixamo / Moon Animator .glb */
  src: string;
  /** Optional clip name or index inside GLB (default 0) */
  clipNameOrIndex?: string | number;
  /** Start frame offset in composition timeline (default 0) */
  startFrame?: number;
  /** Playback speed multiplier (default 1.0) */
  playbackRate?: number;
  /** Loop clip continuously (default true) */
  loop?: boolean;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

/**
 * Engine V9 Deterministic GLB Keyframe Animation Bridge (`THREE.AnimationMixer`).
 * Scrubs any Blender / Mixamo / Moon Animator `.glb` animation clip deterministically
 * via `mixer.setTime(clipTimeSec)` for 100% frame-accurate Remotion renders.
 */
export const GlbClipPlayer: React.FC<GlbClipPlayerProps> = ({
  src,
  clipNameOrIndex = 0,
  startFrame = 0,
  playbackRate = 1.0,
  loop = true,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {gl, scene, camera} = useThree();

  const [rig, setRig] = useState<{
    root: THREE.Object3D;
    mixer: THREE.AnimationMixer;
    duration: number;
  } | null>(null);

  const handleRef = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const handle = delayRender(`GlbClipPlayer:${src}`);
    handleRef.current = handle;

    loadClipGltfCached(staticFile(src))
      .then((gltf) => {
        if (cancelled) return;
        const root = gltf.scene.clone(true);
        root.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        const mixer = new THREE.AnimationMixer(root);
        let clip: THREE.AnimationClip | undefined;
        if (typeof clipNameOrIndex === 'string') {
          clip = gltf.animations.find((c) => c.name === clipNameOrIndex) ?? gltf.animations[0];
        } else {
          clip = gltf.animations[clipNameOrIndex] ?? gltf.animations[0];
        }
        let duration = 1;
        if (clip) {
          duration = Math.max(0.01, clip.duration);
          const action = mixer.clipAction(clip);
          action.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
          action.clampWhenFinished = !loop;
          action.play();
        }
        setRig({root, mixer, duration});
      })
      .catch((err) => {
        if (!cancelled) cancelRender(err);
      });

    return () => {
      cancelled = true;
      if (handleRef.current !== null) {
        const h = handleRef.current;
        handleRef.current = null;
        continueRender(h);
      }
    };
  }, [src, clipNameOrIndex, loop]);

  useLayoutEffect(() => {
    if (!rig) return;
    const elapsedSec = Math.max(0, (frame - startFrame) / Math.max(1, fps)) * playbackRate;
    const clipTime = loop ? elapsedSec % rig.duration : Math.min(rig.duration, elapsedSec);
    rig.mixer.setTime(clipTime);
    gl.render(scene, camera);

    if (handleRef.current !== null) {
      const h = handleRef.current;
      handleRef.current = null;
      continueRender(h);
    }
  }, [rig, frame, startFrame, fps, playbackRate, loop, gl, scene, camera]);

  if (!rig) return null;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <primitive object={rig.root} />
    </group>
  );
};
