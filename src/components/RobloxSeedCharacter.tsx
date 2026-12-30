import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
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
import {
  FACE_EMOTIONS,
  HAIRSTYLES,
  OUTFITS,
  type FaceId,
  type HairId,
  type OutfitId,
} from '../assets/catalog';
import {
  blendPoses,
  evaluatePose,
  type PoseName,
} from '../animation/poses';
import {
  applyMicroLifeLayer,
  blendPosesSmooth,
  evalEyeLeadHeadFollow,
  evalFollowThroughPose,
  evalVolumePreservingSquash,
  evalZeroSlideGait,
} from '../animation/smoothMotion';
import {attachPropToRig, type PropId} from './PropRegistry';
import {buildViralPropObject, type ViralPropId} from '../props/ViralProps3D';
import {
  applyProceduralCostumeToRig,
  type CharacterArchetypeId,
} from './ProceduralCharacterPresets';
import {
  attachSocketItemsToRig,
  type SocketAttachmentSpec,
} from './SocketAttachments';
import {
  buildProceduralLiveFaceMesh,
  drawProceduralLiveFace,
  type LiveFaceMood,
  type LiveFaceRigHandle,
} from './ProceduralLiveFace';
import {
  buildFaceEffectGroup,
  buildTalkingMouthGroup,
  updateFaceEffect,
  updateTalkingMouth,
  type FaceEffectId,
} from './FaceFXOverlay';

const gltfLoader = new GLTFLoader();
const texLoader = new THREE.TextureLoader();

const gltfPromiseCache = new Map<string, Promise<GLTF>>();
const texPromiseCache = new Map<string, Promise<THREE.Texture>>();

function loadGltfCached(url: string): Promise<GLTF> {
  let p = gltfPromiseCache.get(url);
  if (!p) {
    p = new Promise<GLTF>((resolve, reject) => {
      gltfLoader.load(url, resolve, undefined, reject);
    });
    gltfPromiseCache.set(url, p);
  }
  return p;
}

function loadTextureCached(url: string): Promise<THREE.Texture> {
  let p = texPromiseCache.get(url);
  if (!p) {
    p = new Promise<THREE.Texture>((resolve, reject) => {
      texLoader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.needsUpdate = true;
          resolve(tex);
        },
        undefined,
        reject,
      );
    });
    texPromiseCache.set(url, p);
  }
  return p;
}

export interface RobloxSeedCharacterProps {
  outfit: OutfitId;
  hair?: HairId | null;
  face?: FaceId | null;
  /** Optional individual hat path under public/, e.g. 'assets/accessories/hats/...' */
  hatPath?: string | null;
  skinColor?: string;
  pose?: PoseName;
  phaseOffset?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Optional fine-tuning for hair offset in HairMount local space */
  hairOffset?: [number, number, number];
  /** Optional cool 3D black sunglasses mounted directly over FaceMount */
  wearingShades?: boolean;
  /** Optional yellow nose clip mounted directly onto FaceMount (nose position) */
  wearingNoseClip?: boolean;
  /** Optional physical 3D prop welded directly to animated hand/shoulder joint */
  heldProp?: PropId | null;
  /** Optional smooth crossfade from another pose (0..1) */
  blendFromPose?: PoseName | null;
  blendAlpha?: number;
  /** Body proportion preset layered cleanly over scale */
  bodyPreset?: 'standard' | 'giant' | 'buff' | 'lanky';
  /** Configurable basketball/sports jersey overlay */
  jersey?: {number: string; primaryColor: string; trimColor: string} | null;
  /** Backwards-compatible shorthand for red-and-white #11 Yao Ming jersey */
  yaoMingJersey?: boolean;
  /** Automatic deterministic eye blink every ~3.2s (default true) */
  autoBlink?: boolean;
  /** Optional vertical landing squash-and-stretch impulse (0..1) */
  squashStretch?: number;
  /** Optional deadpan closed right-eye wink overlay */
  winkRightEye?: boolean;
  /** Live audio-driven mouth openness (0..1) */
  mouthOpen?: number;
  /** Optional anime reaction overlay on FaceMount */
  faceEffect?: FaceEffectId;
  /** Engine V5: ViralProp3D welded directly onto RightShoulder hand grip */
  rightHandProp?: ViralPropId | null;
  /** Engine V5: ViralProp3D welded directly onto LeftShoulder hand grip */
  leftHandProp?: ViralPropId | null;
  /** Engine V5: ViralProp3D welded directly onto HairMount / Head */
  headProp?: ViralPropId | null;
  /** Engine V5: Procedural archetype costume + hat/cape */
  archetype?: CharacterArchetypeId | null;
  /** Engine V5: Additive head look-at yaw (radians) */
  headLookAtYaw?: number;
  /** Engine V5: Additive head look-at pitch (radians) */
  headLookAtPitch?: number;
  /** Engine V5: Optional subtle anime BackSide toon outline */
  toonOutline?: boolean;
  /** Engine V7: Bone-welded anatomical socket attachments (mouth, chin, eyes, headTop, hands, back) */
  socketAttachments?: SocketAttachmentSpec[];
  /** Engine V8: Enable high-res animated procedural cartoon face (moving pupils, eyebrows, smooth blink, phoneme mouth) */
  useLiveFace?: boolean;
  /** Engine V8: Emotion preset when `useLiveFace` is enabled */
  liveFaceMood?: LiveFaceMood;
  /** Engine V8: Normalized eye tracking look vector [x, y] in [-1..1] */
  eyeLook?: [number, number];
  /** Engine V8: Subtle speech-driven head bob & hand gesture accent tied to `mouthOpen` */
  speechGestures?: boolean;
  /** Engine V9: Enable Quaternion SLERP blending, Disney follow-through joint lag, hair bounce & micro-life breathing */
  smoothPhysics?: boolean;
  /** Engine V9: Distance-locked zero-foot-slide gait cumulative distance (world units) for walk/run poses */
  autoGaitDistance?: number;
  /** Engine V9: Instantaneous world movement speed (units/sec) paired with `autoGaitDistance` */
  autoGaitSpeed?: number;
  /** Engine V9: True volume-preserving squash & stretch along Y (1.0 = neutral, <1 = squash, >1 = stretch) */
  volumeSquashY?: number;
  /** Engine V9: Eye-Leads-Head gaze target (eyes snap first, head follows smoothly via damped spring) */
  gazeTarget?: {yaw: number; pitch: number; elapsedSec: number} | null;
}

export const RobloxSeedCharacter: React.FC<RobloxSeedCharacterProps> = ({
  outfit,
  hair = null,
  face = null,
  hatPath = null,
  skinColor = '#F2CCA8',
  pose = 'idle',
  phaseOffset = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  hairOffset = [0, 0.05, 0],
  wearingShades = false,
  wearingNoseClip = false,
  heldProp = null,
  blendFromPose = null,
  blendAlpha = 1,
  bodyPreset = 'standard',
  jersey = null,
  yaoMingJersey = false,
  autoBlink = true,
  squashStretch = 0,
  winkRightEye = false,
  mouthOpen = 0,
  faceEffect = 'none',
  rightHandProp = null,
  leftHandProp = null,
  headProp = null,
  archetype = null,
  headLookAtYaw = 0,
  headLookAtPitch = 0,
  toonOutline = false,
  socketAttachments = [],
  useLiveFace = false,
  liveFaceMood = 'happy',
  eyeLook = [0, 0],
  speechGestures = true,
  smoothPhysics = false,
  autoGaitDistance,
  autoGaitSpeed = 4.0,
  volumeSquashY = 1,
  gazeTarget = null,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {gl, scene, camera} = useThree();

  const outfitUrl = staticFile(OUTFITS[outfit]);
  const hairUrl = hair ? staticFile(HAIRSTYLES[hair]) : null;
  const hatUrl = hatPath ? staticFile(hatPath) : null;
  const faceUrl = face ? staticFile(FACE_EMOTIONS[face]) : null;

  // Synchronous delayRender on mount so Remotion waits until GLBs + textures are drawn
  const [initHandle] = useState(() =>
    delayRender(`Init RobloxSeedCharacter(${outfit}, ${hair ?? 'none'}, ${face})`),
  );
  const pendingHandleRef = useRef<number | null>(initHandle);

  const [loaded, setLoaded] = useState<{
    key: string;
    body: THREE.Object3D;
    liveFace: LiveFaceRigHandle | null;
  } | null>(null);

  const activeJersey = jersey ?? (yaoMingJersey ? {number: '11', primaryColor: '#dc2626', trimColor: '#ffffff'} : null);
  const jerseyKey = activeJersey ? `${activeJersey.number}_${activeJersey.primaryColor}_${activeJersey.trimColor}` : '';
  const socketKey = socketAttachments.length
    ? socketAttachments.map((s) => `${s.socket}:${s.item}:${s.scale ?? 1}:${(s.offset ?? []).join(',')}`).join(';')
    : '';
  const assetKey = `${outfitUrl}|${hairUrl ?? ''}|${hatUrl ?? ''}|${faceUrl}|${skinColor}|${hairOffset.join(',')}|${wearingShades}|${wearingNoseClip}|${heldProp ?? ''}|${jerseyKey}|${autoBlink}|${faceEffect}|${rightHandProp ?? ''}|${leftHandProp ?? ''}|${headProp ?? ''}|${archetype ?? ''}|${toonOutline}|${socketKey}|${useLiveFace}`;

  useEffect(() => {
    let cancelled = false;
    if (pendingHandleRef.current === null) {
      pendingHandleRef.current = delayRender(`Reload RobloxSeedCharacter(${outfit}, ${face})`);
    }
    const handle = pendingHandleRef.current;

    Promise.all([
      loadGltfCached(outfitUrl),
      hairUrl ? loadGltfCached(hairUrl) : Promise.resolve(null),
      hatUrl ? loadGltfCached(hatUrl) : Promise.resolve(null),
      faceUrl ? loadTextureCached(faceUrl) : Promise.resolve(null),
    ])
      .then(([bodyGltf, hairGltf, hatGltf, faceTex]) => {
        if (cancelled) return;

        const body = bodyGltf.scene.clone(true);
        body.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            if (obj.name === 'Head' && obj.material instanceof THREE.MeshStandardMaterial) {
              const mat = obj.material.clone();
              mat.color = new THREE.Color(skinColor);
              obj.material = mat;
            }
          }
        });

        const hairObj = hairGltf ? hairGltf.scene.clone(true) : null;
        if (hairObj) {
          hairObj.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
            }
          });
        }

        const hatObj = hatGltf ? hatGltf.scene.clone(true) : null;
        if (hatObj) {
          hatObj.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
            }
          });
        }

        const faceMount = body.getObjectByName('FaceMount');
        let liveFace: LiveFaceRigHandle | null = null;
        if (faceMount && useLiveFace) {
          liveFace = buildProceduralLiveFaceMesh();
          faceMount.add(liveFace.mesh);
        } else if (faceMount && faceTex) {
          const faceGeo = new THREE.PlaneGeometry(0.92, 0.92);
          const faceMat = new THREE.MeshBasicMaterial({
            map: faceTex,
            transparent: true,
            alphaTest: 0.05,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -4,
            polygonOffsetUnits: -4,
          });
          const faceMesh = new THREE.Mesh(faceGeo, faceMat);
          faceMesh.name = 'AttachedFace';
          faceMesh.position.set(0, 0, 0.025);
          faceMesh.renderOrder = 10;
          faceMount.add(faceMesh);
        }

        if (faceMount) {
          const winkGroup = new THREE.Group();
          winkGroup.name = 'WinkRightOverlay';
          const skinMask = new THREE.Mesh(
            new THREE.PlaneGeometry(0.32, 0.30),
            new THREE.MeshBasicMaterial({color: skinColor, depthWrite: false}),
          );
          skinMask.position.set(0.18, 0.05, 0.032);
          skinMask.renderOrder = 11;
          const winkLine = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.055, 0.02),
            new THREE.MeshBasicMaterial({color: '#090d16'}),
          );
          winkLine.position.set(0.18, 0.05, 0.042);
          winkLine.rotation.z = -0.14;
          winkLine.renderOrder = 12;
          winkGroup.add(skinMask, winkLine);
          winkGroup.visible = false;
          faceMount.add(winkGroup);

          faceMount.add(buildTalkingMouthGroup(skinColor));
          const fxGroup = buildFaceEffectGroup(faceEffect);
          if (fxGroup) faceMount.add(fxGroup);
        }

        if (faceMount && wearingShades) {
          const shadesGroup = new THREE.Group();
          shadesGroup.name = 'AttachedShades';
          shadesGroup.position.set(0, 0.14, 0.08);
          const lensMat = new THREE.MeshStandardMaterial({
            color: '#090d16',
            metalness: 0.72,
            roughness: 0.16,
          });
          const leftLens = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.07), lensMat);
          leftLens.position.set(-0.24, 0, 0);
          const rightLens = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.07), lensMat);
          rightLens.position.set(0.24, 0, 0);
          const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.06), lensMat);
          bridge.position.set(0, 0.04, 0);
          shadesGroup.add(leftLens, rightLens, bridge);
          faceMount.add(shadesGroup);
        }

        if (faceMount && wearingNoseClip) {
          const clipMesh = new THREE.Mesh(
            new THREE.BoxGeometry(0.22, 0.24, 0.24),
            new THREE.MeshStandardMaterial({color: '#facc15', roughness: 0.35}),
          );
          clipMesh.name = 'AttachedNoseClip';
          clipMesh.position.set(0, -0.02, 0.08);
          faceMount.add(clipMesh);
        }

        if (faceMount && autoBlink) {
          const blinkBar = new THREE.Mesh(
            new THREE.PlaneGeometry(0.68, 0.22),
            new THREE.MeshStandardMaterial({
              color: skinColor,
              roughness: 0.75,
            }),
          );
          blinkBar.name = 'BlinkOverlay';
          blinkBar.position.set(0, 0.14, 0.025);
          blinkBar.visible = false;
          faceMount.add(blinkBar);
        }

        // Welded hand/torso props via shared PropRegistry
        const rShoulder = body.getObjectByName('RightShoulder');
        const lShoulder = body.getObjectByName('LeftShoulder');
        const torsoNode = body.getObjectByName('Torso');
        if (heldProp) {
          attachPropToRig(heldProp, rShoulder, lShoulder, torsoNode);
        }

        // Engine V5: Procedural archetype costume & welded ViralProp3D hand/head mounts
        if (archetype) {
          applyProceduralCostumeToRig(body, archetype);
        }
        if (socketAttachments.length > 0) {
          attachSocketItemsToRig(body, socketAttachments);
        }
        if (rightHandProp && rShoulder) {
          const propObj = buildViralPropObject(rightHandProp);
          propObj.position.set(0, -1.78, 0.42);
          propObj.rotation.set(Math.PI / 2, 0, 0);
          rShoulder.add(propObj);
        }
        if (leftHandProp && lShoulder) {
          const propObj = buildViralPropObject(leftHandProp);
          propObj.position.set(0, -1.78, 0.42);
          propObj.rotation.set(Math.PI / 2, 0, 0);
          lShoulder.add(propObj);
        }
        if (toonOutline) {
          const outlineMat = new THREE.MeshBasicMaterial({
            color: '#020617',
            side: THREE.BackSide,
          });
          const meshesToOutline: THREE.Mesh[] = [];
          body.traverse((obj) => {
            if (obj instanceof THREE.Mesh && obj.geometry && obj.name !== 'BlinkOverlay' && obj.name !== 'WinkRightOverlay') {
              meshesToOutline.push(obj);
            }
          });
          for (const m of meshesToOutline) {
            const shell = new THREE.Mesh(m.geometry, outlineMat);
            shell.scale.set(1.045, 1.045, 1.045);
            m.add(shell);
          }
        }

        if (activeJersey) {
          // Anchor shoulders cleanly outside jShell (2.06 wide) so arms never clip into torso
          if (lShoulder) lShoulder.position.x += 0.14;
          if (rShoulder) rShoulder.position.x -= 0.14;
          for (const armObj of [lShoulder, rShoulder]) {
            if (armObj) {
              const sleeve = new THREE.Mesh(
                new THREE.BoxGeometry(1.06, 0.72, 1.06),
                new THREE.MeshStandardMaterial({color: activeJersey.primaryColor, roughness: 0.65}),
              );
              sleeve.position.set(0, -0.36, 0);
              sleeve.castShadow = true;
              const bareArm = new THREE.Mesh(
                new THREE.BoxGeometry(1.03, 1.32, 1.03),
                new THREE.MeshStandardMaterial({color: skinColor, roughness: 0.75}),
              );
              bareArm.position.set(0, -1.36, 0);
              bareArm.castShadow = true;
              armObj.add(sleeve, bareArm);
            }
          }
          const torsoObj = body.getObjectByName('Torso');
          if (torsoObj) {
            const jCanvas = document.createElement('canvas');
            jCanvas.width = 256;
            jCanvas.height = 256;
            const ctx = jCanvas.getContext('2d');
            if (ctx) {
              ctx.fillStyle = activeJersey.primaryColor;
              ctx.fillRect(0, 0, 256, 256);
              ctx.fillStyle = activeJersey.trimColor;
              ctx.fillRect(0, 0, 26, 256);
              ctx.fillRect(230, 0, 26, 256);
              ctx.font = 'bold 130px Arial, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(activeJersey.number, 128, 138);
            }
            const jTex = new THREE.CanvasTexture(jCanvas);
            jTex.colorSpace = THREE.SRGBColorSpace;
            jTex.needsUpdate = true;
            const jShell = new THREE.Mesh(
              new THREE.BoxGeometry(2.06, 2.04, 1.06),
              new THREE.MeshStandardMaterial({map: jTex, roughness: 0.65}),
            );
            jShell.castShadow = true;
            torsoObj.add(jShell);
          }
          for (const legName of ['LeftHip', 'RightHip']) {
            const hip = body.getObjectByName(legName);
            if (hip) {
              const shorts = new THREE.Mesh(
                new THREE.BoxGeometry(1.04, 1.1, 1.04),
                new THREE.MeshStandardMaterial({color: activeJersey.primaryColor, roughness: 0.7}),
              );
              shorts.position.set(0, -0.55, 0);
              hip.add(shorts);
            }
          }
        }

        const hairMount = body.getObjectByName('HairMount');
        if (hairMount) {
          if (hairObj) {
            hairObj.position.set(hairOffset[0], hairOffset[1], hairOffset[2]);
            hairMount.add(hairObj);
          }
          if (hatObj) {
            hatObj.position.set(0, 0.06, 0);
            hairMount.add(hatObj);
          }
          if (headProp) {
            const hpObj = buildViralPropObject(headProp);
            hpObj.position.set(0, 0.48, 0);
            hairMount.add(hpObj);
          }
        }

        setLoaded({key: assetKey, body, liveFace});
      })
      .catch((err) => {
        console.error('Failed loading character assets:', err);
        if (handle !== null) {
          cancelRender(err instanceof Error ? err : new Error(String(err)));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [assetKey]);

  const joints = useMemo(() => {
    if (!loaded) return null;
    const b = loaded.body;
    return {
      torso: b.getObjectByName('Torso'),
      neck: b.getObjectByName('NeckPivot'),
      hairMount: b.getObjectByName('HairMount'),
      lShoulder: b.getObjectByName('LeftShoulder'),
      rShoulder: b.getObjectByName('RightShoulder'),
      lHip: b.getObjectByName('LeftHip'),
      rHip: b.getObjectByName('RightHip'),
      blink: b.getObjectByName('BlinkOverlay'),
      wink: b.getObjectByName('WinkRightOverlay'),
      mouth: b.getObjectByName('TalkingMouthOverlay'),
      faceFx: b.getObjectByName('FaceFXOverlay'),
    };
  }, [loaded]);

  // Apply deterministic pose (or V9 smooth SLERP + follow-through + micro-life + zero-slide gait) synchronously
  useLayoutEffect(() => {
    if (!joints) return;

    const samplePoseAt = (f: number) => {
      const target =
        autoGaitDistance !== undefined && (pose === 'walk' || pose === 'run')
          ? evalZeroSlideGait(
              Math.max(0, autoGaitDistance - ((frame - f) / Math.max(1, fps)) * autoGaitSpeed),
              autoGaitSpeed,
            )
          : evaluatePose(pose, f, fps, phaseOffset);

      if (blendFromPose && blendAlpha < 1) {
        const from = evaluatePose(blendFromPose, f, fps, phaseOffset);
        return smoothPhysics ? blendPosesSmooth(from, target, blendAlpha) : blendPoses(from, target, blendAlpha);
      }
      return target;
    };

    let p = samplePoseAt(frame);
    let hairSway: [number, number, number] = [0, 0, 0];
    if (smoothPhysics) {
      const ft = evalFollowThroughPose(samplePoseAt, frame);
      p = applyMicroLifeLayer(ft.pose, frame / Math.max(1, fps), phaseOffset, 1.0);
      hairSway = ft.hairSwayRot;
    }

    const gaze = gazeTarget
      ? evalEyeLeadHeadFollow(gazeTarget.yaw, gazeTarget.pitch, gazeTarget.elapsedSec)
      : null;
    const activeEyeLook: [number, number] = gaze ? gaze.eyeLook : eyeLook;
    const activeHeadYaw = headLookAtYaw + (gaze ? gaze.headYaw : 0);
    const activeHeadPitch = headLookAtPitch + (gaze ? gaze.headPitch : 0);

    const blinkCycle = Math.floor(fps * 3.2);
    const localBlink = (frame + Math.round(phaseOffset * 23)) % blinkCycle;
    // Smooth 6-frame organic blink curve (0 -> 1 -> 0)
    const smoothBlink =
      !winkRightEye && autoBlink && localBlink >= 0 && localBlink < 6
        ? Math.sin((localBlink / 5) * Math.PI)
        : 0;

    if (loaded?.liveFace) {
      drawProceduralLiveFace(loaded.liveFace.ctx, {
        mood: liveFaceMood,
        eyeX: activeEyeLook[0],
        eyeY: activeEyeLook[1],
        blink: smoothBlink,
        mouthOpen,
        winkRight: winkRightEye,
      });
      loaded.liveFace.texture.needsUpdate = true;
      if (joints.blink) joints.blink.visible = false;
      if (joints.wink) joints.wink.visible = false;
      if (joints.mouth) joints.mouth.visible = false;
    } else {
      if (joints.blink) {
        joints.blink.visible = !winkRightEye && autoBlink && localBlink >= 0 && localBlink < 3;
      }
      if (joints.wink) {
        joints.wink.visible = winkRightEye;
      }
      updateTalkingMouth(joints.mouth, mouthOpen);
    }
    updateFaceEffect(joints.faceFx, faceEffect, frame, fps);

    // Subtle speech-driven head bob & rhythmic hand gesture accent when talking
    const talkEnergy = speechGestures && mouthOpen > 0.06 ? mouthOpen : 0;
    const talkHeadPitch = talkEnergy > 0 ? Math.sin(frame * 0.42) * 0.08 * talkEnergy : 0;
    const talkHeadYaw = talkEnergy > 0 ? Math.cos(frame * 0.28) * 0.06 * talkEnergy : 0;
    const talkArmAccent = talkEnergy > 0 ? Math.sin(frame * 0.36) * 0.14 * talkEnergy : 0;

    if (joints.torso) {
      joints.torso.position.set(
        p.torsoPosOffset[0],
        3.0 + p.torsoPosOffset[1],
        p.torsoPosOffset[2],
      );
      joints.torso.rotation.set(p.torsoRot[0], p.torsoRot[1], p.torsoRot[2]);
    }
    if (joints.neck) {
      joints.neck.rotation.set(
        p.neckRot[0] + activeHeadPitch + talkHeadPitch,
        p.neckRot[1] + activeHeadYaw + talkHeadYaw,
        p.neckRot[2],
      );
    }
    if (joints.hairMount && smoothPhysics) {
      joints.hairMount.rotation.set(hairSway[0], hairSway[1], hairSway[2]);
    }
    if (joints.lShoulder) {
      joints.lShoulder.rotation.set(
        p.leftShoulderRot[0] - talkArmAccent,
        p.leftShoulderRot[1],
        p.leftShoulderRot[2],
      );
    }
    if (joints.rShoulder) {
      joints.rShoulder.rotation.set(
        p.rightShoulderRot[0] + talkArmAccent,
        p.rightShoulderRot[1],
        p.rightShoulderRot[2],
      );
    }
    if (joints.lHip) {
      joints.lHip.rotation.set(p.leftHipRot[0], p.leftHipRot[1], p.leftHipRot[2]);
    }
    if (joints.rHip) {
      joints.rHip.rotation.set(p.rightHipRot[0], p.rightHipRot[1], p.rightHipRot[2]);
    }

    gl.render(scene, camera);

    if (loaded && loaded.key === assetKey && pendingHandleRef.current !== null) {
      const h = pendingHandleRef.current;
      pendingHandleRef.current = null;
      continueRender(h);
    }
  }, [joints, loaded, assetKey, pose, blendFromPose, blendAlpha, autoBlink, winkRightEye, mouthOpen, faceEffect, headLookAtYaw, headLookAtPitch, useLiveFace, liveFaceMood, eyeLook, speechGestures, smoothPhysics, autoGaitDistance, autoGaitSpeed, gazeTarget, frame, fps, phaseOffset, gl, scene, camera]);

  if (!loaded) {
    return null;
  }

  const presetDims: Record<'standard' | 'giant' | 'buff' | 'lanky', [number, number, number]> = {
    standard: [1, 1, 1],
    giant: [1.04, 1.08, 1.04],
    buff: [1.26, 1.0, 1.22],
    lanky: [0.85, 1.18, 0.85],
  };
  const [px, py, pz] = presetDims[bodyPreset];
  const sq = Math.max(0, Math.min(1, squashStretch));
  const [vsx, vsy, vsz] = volumeSquashY !== 1 ? evalVolumePreservingSquash(volumeSquashY) : [1, 1, 1];
  const finalScale: [number, number, number] = [
    scale * px * vsx * (1 + sq * 0.1),
    scale * py * vsy * (1 - sq * 0.16),
    scale * pz * vsz * (1 + sq * 0.1),
  ];

  return (
    <group position={position} rotation={rotation} scale={finalScale}>
      <primitive object={loaded.body} />
    </group>
  );
};
