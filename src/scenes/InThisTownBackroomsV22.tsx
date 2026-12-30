import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {BACKROOMS_V22_MANIFEST, type BackroomsLineV22} from '../data/backroomsV22Data';
import {
  ModernRobloxCharacter,
  type ModernBodyMutation,
  type ModernRobloxCharacterProps,
} from '../components/ModernRobloxCharacter';
import type {ModernFaceMood} from '../components/ModernVectorFace';
import type {PoseName} from '../animation/poses';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {
  BackroomsEntityV22,
  BackroomsTownV22,
  ShovelProp3D,
} from '../locations/BackroomsTownV22';
import {BlenderPostPipelineV22} from '../shaders/BlenderPostPipelineV22';
import {
  AnimeImpactFrameV20,
  ParticleBurstV20,
  ShockwaveDomeV20,
} from '../vfx/CinemaVFXV20';
import {evalCameraShakeV20} from '../animation/AnimationEngineV20';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {ViralCaptions, type ViralCaptionLine} from '../vfx/ViralCaptionEngine';
import {SFX_FILES} from '../audio/SFXRegistry';

export const BACKROOMS_V22_FPS = BACKROOMS_V22_MANIFEST.fps;
export const BACKROOMS_V22_DURATION = BACKROOMS_V22_MANIFEST.totalFrames;

// Our beloved Engine V21 Soft-Beveled Tactile PBR Characters!
const LEO_V21: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'streetHoodie',
  headwear: 'messyNoGlasses',
  primaryColor: '#2563eb',
  secondaryColor: '#1e293b',
  accentColor: '#facc15',
  skinColor: '#F2CCA8',
  hairColor: '#231710',
  chestPrint: 'LEO',
  irisColor: '#0284c7',
};

const CLONE_MALE_V21: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'executiveSuit',
  headwear: 'shortQuiff',
  primaryColor: '#0f766e',
  secondaryColor: '#1e293b',
  accentColor: '#facc15',
  skinColor: '#F2CCA8',
  hairColor: '#1f1712',
  irisColor: '#111827',
};

const CLONE_FEMALE_V21: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'longWavyHair',
  primaryColor: '#d97706',
  secondaryColor: '#1e293b',
  accentColor: '#fef08a',
  skinColor: '#F5D2B2',
  hairColor: '#3f2314',
  feminineFace: true,
  irisColor: '#111827',
};

function getSfxSrc(key: string | null): string | null {
  if (!key) return null;
  const map: Record<string, string> = {
    vineBoom: SFX_FILES.v11VineBoom.src,
    whoosh: SFX_FILES.airplaneWhoosh.src,
    klaxon: SFX_FILES.v11EmergencyKlaxon.src,
    bonk: SFX_FILES.v11CartoonBonk.src,
  };
  return map[key] ?? null;
}

function getActiveLine(frame: number): {line: BackroomsLineV22; idx: number} {
  const lines = BACKROOMS_V22_MANIFEST.lines;
  for (let i = 0; i < lines.length; i++) {
    if (frame >= lines[i].startFrame && frame <= lines[i].endFrame) {
      return {line: lines[i], idx: i};
    }
  }
  for (let i = lines.length - 1; i >= 0; i--) {
    if (frame >= lines[i].startFrame) return {line: lines[i], idx: i};
  }
  return {line: lines[0], idx: 0};
}

function getSpeakerMouth(frame: number, speaker: 'leo' | 'npc'): number {
  for (const l of BACKROOMS_V22_MANIFEST.lines) {
    if (l.speaker !== speaker) continue;
    if (frame >= l.startFrame && frame <= l.endFrame) {
      const i = Math.min(l.rms.length - 1, Math.max(0, frame - l.startFrame));
      return l.rms[i] ?? 0;
    }
  }
  return 0;
}

interface ClonePlacement {
  x: number;
  z: number;
  rotY: number;
  female: boolean;
  pose: PoseName;
  mood: ModernFaceMood;
  mutation?: ModernBodyMutation;
  speaks?: boolean;
}

interface BackroomsBeatState {
  leoPos: [number, number, number];
  leoRotY: number;
  leoPose: PoseName;
  leoMood: ModernFaceMood;
  clones: ClonePlacement[];
  entityPos: [number, number, number] | null;
  entityScale: number;
  loopNumber: number;
  digProgress: number;
  holdingShovel: boolean;
  ceilingHoleOpen: boolean;
  chaosFlicker: boolean;
  speedLines: boolean;
  camPos: [number, number, number];
  camLook: [number, number, number];
  camFov: number;
  camRoll: number;
}

function evalBackroomsState(frame: number): BackroomsBeatState {
  const {line, idx} = getActiveLine(frame);
  const p = Math.min(
    1,
    Math.max(0, (frame - line.startFrame) / Math.max(1, line.endFrame - line.startFrame)),
  );
  const ease = Easing.inOut(Easing.cubic)(p);

  let leoPos: [number, number, number] = [0, 0, 3.6];
  let leoRotY = 0;
  let leoPose: PoseName = 'idle';
  let leoMood: ModernFaceMood = 'worried';

  // Multiplying eerie identical clones (strictly spaced >= 3.0 units apart inside open boulevard!)
  let clones: ClonePlacement[] = [
    {x: -3.6, z: -2.6, rotY: 0.28, female: false, pose: 'wave', mood: 'cursedSmile', speaks: true},
    {x: 3.6, z: -2.6, rotY: -0.28, female: true, pose: 'wave', mood: 'cursedSmile'},
  ];

  let digProgress = 0;
  let holdingShovel = false;
  let ceilingHoleOpen = false;
  let chaosFlicker = false;
  let speedLines = false;
  let entityPos: [number, number, number] | null = [-3.3, 0, -18.0]; // Peeking right beside EXIT archway so glowing eyes catch viewers' attention!
  let entityScale = 1.0;
  let loopNumber = 1;

  // Wider cinematic framing across ALL beats!
  let camPos: [number, number, number] = [0, 4.2, 12.6];
  let camLook: [number, number, number] = [0, 3.2, -3.0];
  let camFov = 58;
  let camRoll = 0;

  if (idx === 0) {
    // Beat 1: Wide eerie establishing shot of the whole Backrooms neighborhood, ceiling grid & 2 smiling neighbors!
    leoPos = [0, 0, 3.4];
    leoRotY = 0;
    leoPose = 'talk';
    leoMood = 'worried';
    camPos = [interpolate(ease, [0, 1], [-2.2, 1.4]), 4.0, interpolate(ease, [0, 1], [13.2, 10.6])];
    camLook = [0, 3.8, -5.5];
    camFov = 60;
  } else if (idx === 1) {
    // Beat 2: Wide unobstructed chase shot as Leo sprints full-speed toward the glowing green EXIT -> arch!
    const zRun = interpolate(p, [0, 1], [3.4, -19.5]);
    leoPos = [0, 0, zRun];
    leoRotY = Math.PI;
    leoPose = 'run';
    leoMood = 'hype';
    speedLines = true;
    clones = [
      {x: -4.8, z: -3.5, rotY: 0.4, female: false, pose: 'wave', mood: 'cursedSmile'},
      {x: 4.8, z: -3.5, rotY: -0.4, female: true, pose: 'wave', mood: 'cursedSmile'},
      {x: -4.8, z: -12.5, rotY: 0.4, female: true, pose: 'dramaticPoint', mood: 'cursedSmile'},
      {x: 4.8, z: -12.5, rotY: -0.4, female: false, pose: 'dramaticPoint', mood: 'cursedSmile'},
    ];
    camPos = [-0.6, 3.7, zRun + 8.4];
    camLook = [0, 3.5, zRun - 6.0];
    camFov = 62;
    camRoll = -0.03;
  } else if (idx === 2) {
    // Beat 3: LOOP #2 SNAP BACK! 4 multiplying clones (including an absurd longNeckGiraffe clone peering over!)
    leoPos = [0, 0, 3.6];
    leoRotY = Math.PI;
    leoPose = 'dramaticGasp';
    leoMood = 'terrified';
    chaosFlicker = true;
    loopNumber = 2;
    entityPos = [3.5, 0, -17.6];
    entityScale = 1.02;
    clones = [
      {x: -3.2, z: -1.8, rotY: 0.25, female: false, pose: 'wave', mood: 'cursedSmile', speaks: true},
      {x: 3.2, z: -1.8, rotY: -0.25, female: true, pose: 'wave', mood: 'cursedSmile'},
      {x: -5.4, z: -6.2, rotY: 0.2, female: true, pose: 'wave', mood: 'cursedSmile', mutation: 'longNeckGiraffe'},
      {x: 5.4, z: -6.2, rotY: -0.2, female: false, pose: 'griddyDance', mood: 'cursedSmile'},
    ];
    camPos = [-1.4 + interpolate(ease, [0, 1], [-0.8, 0.8]), 3.8, 7.6];
    camLook = [-0.4, 3.2, -2.0];
    camFov = 56;
  } else if (idx === 3) {
    // Beat 4: Wide dramatic reaction shot of Leo freaking out with mutating clones looming behind him!
    leoPos = [0, 0, 3.4];
    leoRotY = 0;
    leoPose = 'dramaticGasp';
    leoMood = 'panicked';
    loopNumber = 2;
    entityPos = [0, 0, -18.4];
    entityScale = 1.06;
    clones = [
      {x: -3.4, z: -2.0, rotY: 0.25, female: false, pose: 'dramaticPoint', mood: 'cursedSmile'},
      {x: 3.4, z: -2.0, rotY: -0.25, female: true, pose: 'dramaticPoint', mood: 'cursedSmile'},
      {x: -5.4, z: -6.5, rotY: 0.2, female: true, pose: 'wave', mood: 'cursedSmile', mutation: 'longNeckGiraffe'},
      {x: 5.4, z: -6.5, rotY: -0.2, female: false, pose: 'griddyDance', mood: 'cursedSmile'},
    ];
    camPos = [interpolate(ease, [0, 1], [1.6, -1.2]), 3.7, 10.6];
    camLook = [0, 3.1, 1.0];
    camFov = 54;
  } else if (idx === 4) {
    // Beat 5 (15.6s..21.0s): CHAOTIC LOOP #14..#47 ESCALATION — Giant Tower, Long-Neck, Tiny Goblin & Griddy Clones!
    chaosFlicker = true;
    speedLines = true;
    loopNumber = Math.floor(interpolate(p, [0, 1], [14, 47]));
    entityPos = [0, 0, -16.8];
    entityScale = 1.1;
    const zigX = p < 0.5 ? interpolate(p * 2, [0, 1], [0.0, -3.2]) : interpolate((p - 0.5) * 2, [0, 1], [-3.2, 3.2]);
    const zigZ = interpolate(p, [0, 1], [3.2, -3.2]);
    leoPos = [zigX, 0, zigZ];
    leoRotY = p < 0.5 ? -Math.PI * 0.72 : Math.PI * 0.72;
    leoPose = 'run';
    leoMood = 'screaming';
    clones = [
      {x: -5.2, z: 1.8, rotY: Math.PI / 2, female: false, pose: 'griddyDance', mood: 'cursedSmile'},
      {x: 5.2, z: 1.8, rotY: -Math.PI / 2, female: true, pose: 'dramaticPoint', mood: 'cursedSmile', mutation: 'longNeckGiraffe'},
      {x: -5.4, z: -3.4, rotY: Math.PI / 2, female: true, pose: 'flossDance', mood: 'cursedSmile', mutation: 'tinyGoblin'},
      {x: 5.4, z: -3.4, rotY: -Math.PI / 2, female: false, pose: 'wave', mood: 'cursedSmile', mutation: 'giantTower'},
      {x: -3.2, z: -8.2, rotY: 0.2, female: false, pose: 'wave', mood: 'cursedSmile'},
      {x: 3.2, z: -8.2, rotY: -0.2, female: true, pose: 'wave', mood: 'cursedSmile'},
    ];
    camPos = [zigX * 0.45, 5.2, zigZ + 11.4];
    camLook = [zigX * 0.3, 2.8, zigZ - 3.5];
    camFov = 62;
    camRoll = Math.sin(frame * 0.25) * 0.045;
  } else if (idx === 5) {
    // Beat 6: Wide sinister semi-circle of 6 absurd clones + looming Shadow Entity!
    leoPos = [0, 0, 2.6];
    leoRotY = Math.PI;
    leoPose = 'shocked';
    leoMood = 'terrified';
    chaosFlicker = true;
    loopNumber = 47;
    entityPos = [0, 0, -14.0];
    entityScale = 1.12;
    clones = [
      {x: -2.8, z: -2.4, rotY: 0.28, female: false, pose: 'dramaticPoint', mood: 'cursedSmile', speaks: true},
      {x: 2.8, z: -2.4, rotY: -0.28, female: true, pose: 'dramaticPoint', mood: 'cursedSmile'},
      {x: -5.4, z: -0.6, rotY: 0.85, female: true, pose: 'griddyDance', mood: 'cursedSmile', mutation: 'longNeckGiraffe'},
      {x: 5.4, z: -0.6, rotY: -0.85, female: false, pose: 'wave', mood: 'cursedSmile', mutation: 'giantTower'},
      {x: -3.4, z: -6.8, rotY: 0.15, female: false, pose: 'wave', mood: 'cursedSmile'},
      {x: 3.4, z: -6.8, rotY: -0.15, female: true, pose: 'flossDance', mood: 'cursedSmile', mutation: 'tinyGoblin'},
    ];
    camPos = [interpolate(ease, [0, 1], [-1.8, 1.8]), 4.4, 10.4];
    camLook = [0, 2.9, -1.8];
    camFov = 60;
  } else if (idx === 6) {
    // Beat 7: CLEAN BUG-FREE DIGGING! Leo swings bone-welded 3D Steel Shovel into pit at [0,0,-1.35]!
    const chopCycle = Math.floor(frame / 18) % 2;
    leoPos = [0, 0, 0.35];
    leoRotY = Math.PI;
    leoPose = chopCycle === 0 ? 'heavyPunchWindup' : 'stompRage';
    leoMood = 'fireRage';
    holdingShovel = true;
    speedLines = true;
    loopNumber = 47;
    entityPos = [-3.6, 0, -16.2];
    entityScale = 1.02;
    digProgress = interpolate(p, [0, 1], [0.15, 0.92]);
    clones = [
      {x: -5.2, z: -3.6, rotY: 0.65, female: false, pose: 'shocked', mood: 'cursedSmile'},
      {x: -4.4, z: -8.4, rotY: 0.25, female: true, pose: 'wave', mood: 'cursedSmile', mutation: 'longNeckGiraffe'},
      {x: 3.4, z: -9.2, rotY: -0.25, female: false, pose: 'dramaticPoint', mood: 'cursedSmile'},
      {x: 6.2, z: 3.2, rotY: -1.1, female: true, pose: 'wave', mood: 'cursedSmile'},
    ];
    camPos = [4.6, 4.3, -4.4];
    camLook = [-0.2, 1.8, -0.8];
    camFov = 58;
  } else if (idx === 7) {
    // Beat 8: Wide high-angle crane shot watching Leo arc cleanly into the glowing blue vortex pit!
    digProgress = 1.0;
    loopNumber = 47;
    entityPos = null;
    const dropY =
      p < 0.35
        ? interpolate(p / 0.35, [0, 1], [0, 2.1])
        : interpolate((p - 0.35) / 0.65, [0, 1], [2.1, -5.0]);
    const jumpZ = interpolate(Math.min(1, p * 1.45), [0, 1], [0.35, -1.35]);
    leoPos = [0, dropY, jumpZ];
    leoRotY = Math.PI;
    leoPose = 'siuuuLand';
    leoMood = 'hype';
    clones = [
      {x: -3.6, z: -1.4, rotY: Math.PI / 2, female: false, pose: 'dramaticPoint', mood: 'cursedSmile'},
      {x: 3.6, z: -1.4, rotY: -Math.PI / 2, female: true, pose: 'dramaticPoint', mood: 'cursedSmile'},
      {x: -3.2, z: -5.4, rotY: 0.4, female: true, pose: 'wave', mood: 'cursedSmile'},
      {x: 3.2, z: -5.4, rotY: -0.4, female: false, pose: 'wave', mood: 'cursedSmile'},
    ];
    camPos = [1.2, 8.8, 5.2];
    camLook = [0, 0.8, -1.6];
    camFov = 60;
  } else if (idx === 8) {
    // Beat 9: CHAOTIC CEILING DROP TWIST -> LOOP #999!
    digProgress = 1.0;
    ceilingHoleOpen = true;
    chaosFlicker = true;
    speedLines = true;
    loopNumber = p < 0.72 ? 48 : 999;
    entityPos = [0, 0, -16.2];
    entityScale = 1.14;
    const fallY =
      p < 0.72
        ? interpolate(Easing.in(Easing.quad)(p / 0.72), [0, 1], [13.2, 0.0])
        : 0.0;
    leoPos = [0, fallY, -4.0 + interpolate(p, [0, 1], [0, 5.6])];
    leoRotY = 0;
    leoPose = p < 0.72 ? 'dramaticGasp' : 'dramaticKneel';
    leoMood = p < 0.72 ? 'screaming' : 'crying';
    clones = [
      {x: -4.2, z: -1.6, rotY: 0.45, female: false, pose: 'wave', mood: 'cursedSmile'},
      {x: 4.2, z: -1.6, rotY: -0.45, female: true, pose: 'wave', mood: 'cursedSmile'},
      {x: -4.6, z: -6.2, rotY: 0.35, female: true, pose: 'dramaticPoint', mood: 'cursedSmile', mutation: 'longNeckGiraffe'},
      {x: 4.6, z: -6.2, rotY: -0.35, female: false, pose: 'griddyDance', mood: 'cursedSmile'},
    ];
    camPos = [2.2, Math.max(3.6, fallY * 0.58 + 3.0), 10.8];
    camLook = [0, fallY + 2.2, leoPos[2]];
    camFov = 62;
  } else {
    // Beat 10: LOOP #999 Eerie Finale — Crying Leo surrounded by 6 mutating clones + Giant Towering Shadow Entity!
    digProgress = 1.0;
    ceilingHoleOpen = true;
    chaosFlicker = true;
    loopNumber = 999;
    entityPos = [0, 0, -11.2];
    entityScale = 1.16;
    leoPos = [0, 0, 2.2];
    leoRotY = 0;
    leoPose = 'dramaticKneel';
    leoMood = 'crying';
    clones = [
      {x: -3.2, z: 0.4, rotY: 0.6, female: false, pose: 'wave', mood: 'cursedSmile', speaks: true},
      {x: 3.2, z: 0.4, rotY: -0.6, female: true, pose: 'wave', mood: 'cursedSmile'},
      {x: -5.4, z: -3.2, rotY: 0.45, female: true, pose: 'griddyDance', mood: 'cursedSmile', mutation: 'longNeckGiraffe'},
      {x: 5.4, z: -3.2, rotY: -0.45, female: false, pose: 'dramaticPoint', mood: 'cursedSmile', mutation: 'giantTower'},
      {x: -2.8, z: -5.8, rotY: 0.2, female: false, pose: 'flossDance', mood: 'cursedSmile', mutation: 'tinyGoblin'},
      {x: 2.8, z: -5.8, rotY: -0.2, female: true, pose: 'wave', mood: 'cursedSmile'},
    ];
    camPos = [interpolate(ease, [0, 1], [-1.2, 0.7]), 4.2, interpolate(ease, [0, 1], [12.0, 10.2])];
    camLook = [0, 2.9, -0.5];
    camFov = 58;
  }

  return {
    leoPos,
    leoRotY,
    leoPose,
    leoMood,
    clones,
    entityPos,
    entityScale,
    loopNumber,
    digProgress,
    holdingShovel,
    ceilingHoleOpen,
    chaosFlicker,
    speedLines,
    camPos,
    camLook,
    camFov,
    camRoll,
  };
}

const BackroomsCameraV22: React.FC<{
  state: BackroomsBeatState;
  impactFrames: number[];
}> = ({state, impactFrames}) => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const shake = evalCameraShakeV20(frame, impactFrames, 0.36, 15);

  useLayoutEffect(() => {
    camera.position.set(
      state.camPos[0] + shake.dx,
      state.camPos[1] + shake.dy,
      state.camPos[2],
    );
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = state.camFov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(state.camLook[0], state.camLook[1], state.camLook[2]);
    camera.rotation.z += state.camRoll + shake.roll;
  }, [
    camera,
    state.camPos[0],
    state.camPos[1],
    state.camPos[2],
    state.camLook[0],
    state.camLook[1],
    state.camLook[2],
    state.camFov,
    state.camRoll,
    shake.dx,
    shake.dy,
    shake.roll,
  ]);

  return null;
};

const BackroomsWorldSceneV22: React.FC<{
  state: BackroomsBeatState;
  impactFrames: number[];
}> = ({state, impactFrames}) => {
  const frame = useCurrentFrame();
  const leoMouth = getSpeakerMouth(frame, 'leo');
  const npcMouth = getSpeakerMouth(frame, 'npc');
  const lines = BACKROOMS_V22_MANIFEST.lines;

  const digStart = lines[6].startFrame;
  const landFrame = Math.round(lines[8].startFrame + (lines[8].endFrame - lines[8].startFrame) * 0.72);
  const shovelChopRot = Math.sin(frame * 0.42) * 0.35;

  return (
    <>
      <BackroomsCameraV22 state={state} impactFrames={impactFrames} />

      {/* Real GPU HDR EffectComposer + UnrealBloomPass + BlenderGradeShaderV22! */}
      <BlenderPostPipelineV22
        bloomStrength={0.26}
        bloomThreshold={1.06}
        saturation={1.15}
        contrast={1.09}
        sharpen={0.25}
        vignette={0.18}
        warmth={0.04}
      />

      <BackroomsTownV22
        frame={frame}
        digProgress={state.digProgress}
        ceilingHoleOpen={state.ceilingHoleOpen}
        chaosFlicker={state.chaosFlicker}
      />

      {/* LEO (Our beloved Engine V21 ModernRobloxCharacter with bone-welded 3D Steel Shovel!) */}
      <group position={state.leoPos} rotation={[0, state.leoRotY, 0]}>
        <ModernRobloxCharacter
          {...LEO_V21}
          pose={state.leoPose}
          mood={state.leoMood}
          mouthOpen={leoMouth}
          speechGestures
          boneProps={
            state.holdingShovel
              ? {
                  rightHand: (
                    <ShovelProp3D
                      position={[0, -0.05, 0.32]}
                      rotation={[Math.PI * 0.14 + shovelChopRot, 0, 0]}
                      scale={1.15}
                    />
                  ),
                }
              : undefined
          }
        />
        {state.leoPos[1] <= 0.25 && (
          <GroundedShadow position={[0, 0.03, 0]} radius={1.25} opacity={0.34} />
        )}
      </group>

      {/* MULTIPLYING IDENTICAL CREEPY BACKROOMS CLONES (lively rapid speech gestures + fast energetic bounce!) */}
      {state.clones.map((c, idx) => {
        const isTalkingNow = Boolean(c.speaks && npcMouth > 0.06);
        const talkBounceY = isTalkingNow ? Math.abs(Math.sin(frame * 0.42 + idx)) * 0.14 : 0;
        const talkLeanZ = isTalkingNow ? Math.sin(frame * 0.32 + idx) * 0.12 : 0;
        return (
          <group
            key={idx}
            position={[c.x, talkBounceY, c.z + talkLeanZ]}
            rotation={[0, c.rotY + (isTalkingNow ? Math.sin(frame * 0.28) * 0.08 : 0), 0]}
          >
            <ModernRobloxCharacter
              {...(c.female ? CLONE_FEMALE_V21 : CLONE_MALE_V21)}
              bodyMutation={c.mutation ?? 'normal'}
              pose={isTalkingNow ? 'talk' : c.pose}
              mood={c.mood}
              mouthOpen={c.speaks ? npcMouth : 0}
              speechGestures={Boolean(c.speaks)}
              autoBlink={false}
              phaseOffset={idx * 0.35}
            />
            <GroundedShadow position={[0, 0.03 - talkBounceY, 0]} radius={1.2} opacity={0.32} />
          </group>
        );
      })}

      {/* Hidden-Detail Creepy Pitch-Black Backrooms Shadow Entity with Glowing White Eyes! */}
      {state.entityPos && (
        <BackroomsEntityV22
          frame={frame}
          position={state.entityPos}
          scale={state.entityScale}
        />
      )}

      {/* Flying Dirt Chunks bursting out of the Pit on Every Shovel Strike! */}
      {[12, 42, 74, 108, 142, 174].map((off, idx) => (
        <ParticleBurstV20
          key={idx}
          frame={frame}
          triggerFrame={digStart + off}
          position={[0, 0.55, -1.35]}
          count={30}
          colors={['#78350f', '#5c3a1e', '#b9a662', '#3b2410']}
        />
      ))}

      {/* Impact Shockwave & Dust Burst when Leo Slams Down From the Ceiling! */}
      <ShockwaveDomeV20
        frame={frame}
        triggerFrame={landFrame}
        position={[0, 0.35, 1.4]}
        color="#fef08a"
        maxRadius={11}
      />
      <ParticleBurstV20
        frame={frame}
        triggerFrame={landFrame}
        position={[0, 0.9, 1.4]}
        count={48}
        colors={['#fef08a', '#d4c37b', '#ffffff']}
      />
    </>
  );
};

export const InThisTownBackroomsV22: React.FC = () => {
  const frame = useCurrentFrame();
  const lines = BACKROOMS_V22_MANIFEST.lines;
  const state = evalBackroomsState(frame);

  const captionLines: ViralCaptionLine[] = lines.map((l) => ({
    id: l.id,
    speaker: l.speaker === 'npc' ? 'cashier' : l.speaker === 'leo' ? 'mascot' : 'narrator',
    startFrame: l.startFrame,
    endFrame: l.endFrame,
    text: l.text,
  }));

  const digStart = lines[6].startFrame;
  const landFrame = Math.round(lines[8].startFrame + (lines[8].endFrame - lines[8].startFrame) * 0.72);
  const loopSnapFrame = lines[2].startFrame;
  const impactFrames = [
    loopSnapFrame,
    lines[4].startFrame,
    digStart + 12,
    digStart + 74,
    digStart + 142,
    landFrame,
    lines[9].startFrame,
  ];

  const speechActive = lines.some((l) => frame >= l.startFrame && frame <= l.endFrame);

  return (
    <AbsoluteFill style={{backgroundColor: '#1a1608'}}>
      {/* Eerie Backrooms Buzzing Fluorescent Light Hum throughout! */}
      <Audio
        src={staticFile(BACKROOMS_V22_MANIFEST.humFile)}
        volume={speechActive ? 0.26 : 0.42}
        loop
      />

      {/* Subtle Haunted Classic Channel Dreamcore Undertone */}
      <Audio
        src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')}
        volume={speechActive ? 0.08 : 0.16}
        loop
      />

      {/* Crisp Pre-Mixed English Multi-Character VO Master */}
      <Audio src={staticFile(BACKROOMS_V22_MANIFEST.voFile)} volume={1.0} />

      {/* Timed Viral SFX Hits + Shovel Strikes + Ceiling Slam */}
      {lines.map((l) => {
        const sfxSrc = getSfxSrc(l.sfx);
        if (!sfxSrc) return null;
        return (
          <Sequence key={`sfx_${l.id}`} from={l.startFrame} durationInFrames={36}>
            <Audio src={staticFile(sfxSrc)} volume={0.84} />
          </Sequence>
        );
      })}
      {[42, 108].map((off, i) => (
        <Sequence key={`dig_sfx_${i}`} from={digStart + off} durationInFrames={24}>
          <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.76} />
        </Sequence>
      ))}
      {/* Extra Viral Comedy/Horror SFX: Record Scratch on Loop Snap, Crowd Gasp on Mutating Clones, Riser on Pit Jump! */}
      <Sequence from={Math.max(0, loopSnapFrame - 10)} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.85} />
      </Sequence>
      <Sequence from={lines[4].startFrame + 12} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.78} />
      </Sequence>
      <Sequence from={lines[7].startFrame} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11DramaticRiser.src)} volume={0.75} />
      </Sequence>
      <Sequence from={landFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.92} />
      </Sequence>
      <Sequence from={landFrame + 2} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.84} />
      </Sequence>

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 60, near: 0.05, far: 1200, position: [-2.2, 4.0, 13.2]}}
      >
        <BackroomsWorldSceneV22 state={state} impactFrames={impactFrames} />
      </ThreeCanvas>

      {/* Subtle Backrooms Found-Footage VHS Scanlines + REC Camcorder Corner HUD + Escalating LOOP # Counter! */}
      <AbsoluteFill style={{pointerEvents: 'none', zIndex: 42}}>
        {/* Subtle retro CRT scanlines */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(0,0,0,0.08) 0px, rgba(0,0,0,0.08) 2px, transparent 2px, transparent 6px)',
            opacity: 0.42,
          }}
        />
        {/* Clean Minimal Found-Footage Top-Left REC + Escalating LOOP # Counter */}
        <div
          style={{
            position: 'absolute',
            top: 34,
            left: 32,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            fontFamily: '"Consolas", "Courier New", monospace',
            textShadow: '0 3px 8px rgba(0,0,0,0.85)',
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <div
              style={{
                width: 15,
                height: 15,
                borderRadius: '50%',
                backgroundColor: '#ef4444',
                opacity: Math.floor(frame / 22) % 2 === 0 ? 1 : 0.25,
                boxShadow: '0 0 12px #ef4444',
              }}
            />
            <span style={{color: '#ffffff', fontSize: 26, fontWeight: 900, letterSpacing: 1.5}}>
              REC  00:{String(Math.floor(frame / 60)).padStart(2, '0')}:{String(frame % 60).padStart(2, '0')}
            </span>
          </div>
          <div
            style={{
              background: 'rgba(15, 10, 10, 0.78)',
              border: `3px solid ${state.loopNumber >= 47 ? '#ef4444' : '#facc15'}`,
              borderRadius: 10,
              padding: '4px 14px',
              alignSelf: 'flex-start',
            }}
          >
            <span
              style={{
                color: state.loopNumber >= 47 ? '#fca5a5' : '#fef08a',
                fontSize: 28,
                fontWeight: 900,
                letterSpacing: 1.5,
              }}
            >
              LOOP #{state.loopNumber}
            </span>
          </div>
        </div>
        {/* Brief Horizontal VHS Glitch Tear Strips on Loop Teleportations & Seamless End-Loop Cut! */}
        {(impactFrames.some((f) => frame >= f && frame < f + 9) || frame >= BACKROOMS_V22_DURATION - 10) && (
          <>
            <div
              style={{
                position: 'absolute',
                top: `${(frame * 37) % 75}%`,
                left: 0,
                right: 0,
                height: 44,
                background: 'rgba(56, 189, 248, 0.28)',
                mixBlendMode: 'screen',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: `${(frame * 53 + 22) % 80}%`,
                left: 0,
                right: 0,
                height: 26,
                background: 'rgba(244, 63, 94, 0.32)',
                mixBlendMode: 'screen',
              }}
            />
          </>
        )}
      </AbsoluteFill>

      {/* Chaotic Radial Speed Lines during Panic Sprint, Digging Frenzy & Ceiling Fall! */}
      {state.speedLines && (
        <MangaSpeedLines mode="radial" color="#fef08a" opacity={0.32} />
      )}

      {/* 2-Frame Glitch/Impact Flash on Non-Euclidean Loop Snap, Clone Panic & Ceiling Slam! */}
      <AnimeImpactFrameV20 triggerFrames={[loopSnapFrame, lines[4].startFrame, landFrame]} durationFrames={2} />

      {/* Crisp Word-by-Word Viral Captions (Zero Emojis / Zero Floating Head Badges!) */}
      <ViralCaptions lines={captionLines} maxWordsPerChunk={2} bottom="14%" locale="en-US" />

      <ChromaticImpactOverlay impactFrames={impactFrames} durationFrames={6} />
    </AbsoluteFill>
  );
};
