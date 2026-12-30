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
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {
  CRAZY_LAWS_FPS,
  CRAZY_LAWS_MANIFEST,
  type CrazyLawChapterSpec,
  type CrazyLawLine,
} from '../data/crazyLaws9MinData';
import {
  ModernRobloxCharacter,
  type ModernBodyMutation,
  type ModernHeadwearPreset,
  type ModernRobloxCharacterProps,
} from '../components/ModernRobloxCharacter';
import type {ModernFaceMood} from '../components/ModernVectorFace';
import type {PoseName} from '../animation/poses';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {CinemaLensV20Overlay} from '../lighting/CinemaLightingV20';
import {LivingTownWorldV21, type LivingTownThemeV21} from '../locations/LivingTownWorldV21';
import {CozyCinemaCafeV21} from '../locations/CinemaInteriorsV21';
import {CyberNeonPlazaV20, GoldenSunsetPierV20} from '../locations/CinemaLocationsV20';
import {
  AnimeImpactFrameV20,
  EnergyAuraV20,
  ParticleBurstV20,
  ShockwaveDomeV20,
} from '../vfx/CinemaVFXV20';
import {evalBeatBounceV20, evalCameraShakeV20} from '../animation/AnimationEngineV20';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {ViralCaptions, type ViralCaptionLine} from '../vfx/ViralCaptionEngine';
import {SFX_FILES} from '../audio/SFXRegistry';

export const CRAZY_LAWS_MOVIE_FPS = CRAZY_LAWS_FPS;

// 4 Distinct Iconic Engine V21 Cast Members
const LEO_BASE: Partial<ModernRobloxCharacterProps> = {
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

const MAYA_BASE: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'chicDress',
  headwear: 'longWavyHair',
  primaryColor: '#e11d48',
  secondaryColor: '#1e293b',
  accentColor: '#38bdf8',
  skinColor: '#F5D2B2',
  hairColor: '#361e12',
  feminineFace: true,
  irisColor: '#059669',
};

const MAYOR_BASE: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'chaoticTux',
  headwear: 'goldenCrown',
  primaryColor: '#6d28d9',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  skinColor: '#EBC29E',
  hairColor: '#1f2937',
  irisColor: '#dc2626',
};

const CHAD_BASE: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'varsityJacket',
  headwear: 'shortQuiff',
  primaryColor: '#dc2626',
  secondaryColor: '#0f172a',
  accentColor: '#fde047',
  skinColor: '#E8BC96',
  hairColor: '#3d2616',
  irisColor: '#b45309',
};

function getSfxSrc(key: string | null): string | null {
  if (!key) return null;
  const map: Record<string, string> = {
    klaxon: SFX_FILES.v11EmergencyKlaxon.src,
    vineBoom: SFX_FILES.v11VineBoom.src,
    bonk: SFX_FILES.v11CartoonBonk.src,
    chaChing: SFX_FILES.chaChing.src,
    boowomp: SFX_FILES.v11Boowomp.src,
    bassDrop: SFX_FILES.bassDrop.src,
    auraGain: SFX_FILES.v11AuraGain.src,
    whoosh: SFX_FILES.airplaneWhoosh.src,
    winkDing: SFX_FILES.winkDing.src,
    riser: SFX_FILES.v11DramaticRiser.src,
    animeFlash: SFX_FILES.v11AnimeFlash.src,
  };
  return map[key] ?? null;
}

function getActiveLine(lines: CrazyLawLine[], chFrame: number): {line: CrazyLawLine; index: number} {
  for (let i = 0; i < lines.length; i++) {
    if (chFrame >= lines[i].startFrame && chFrame <= lines[i].endFrame) {
      return {line: lines[i], index: i};
    }
  }
  // Fallback to most recently started line so poses/cameras never snap wildly during 0.4s pauses
  for (let i = lines.length - 1; i >= 0; i--) {
    if (chFrame >= lines[i].startFrame) {
      return {line: lines[i], index: i};
    }
  }
  return {line: lines[0], index: 0};
}

function getSpeakerMouth(lines: CrazyLawLine[], chFrame: number, speaker: string): number {
  for (const line of lines) {
    if (line.speaker !== speaker) continue;
    if (chFrame >= line.startFrame && chFrame <= line.endFrame) {
      const idx = Math.min(line.rms.length - 1, Math.max(0, chFrame - line.startFrame));
      return line.rms[idx] ?? 0;
    }
  }
  return 0;
}

interface CastState {
  leoPos: [number, number, number];
  leoRotY: number;
  leoMood: ModernFaceMood;
  leoPose: PoseName;
  leoMut: ModernBodyMutation;
  leoHeadwear: ModernHeadwearPreset;
  mayaPos: [number, number, number];
  mayaRotY: number;
  mayaMood: ModernFaceMood;
  mayaPose: PoseName;
  mayaHeadwear: ModernHeadwearPreset;
  chadPos: [number, number, number];
  chadRotY: number;
  chadMood: ModernFaceMood;
  chadPose: PoseName;
  chadHeadwear: ModernHeadwearPreset;
  mayorPos: [number, number, number];
  mayorRotY: number;
  mayorMood: ModernFaceMood;
  mayorPose: PoseName;
  mayorVisible: boolean;
  zeroGravity: boolean;
  leoAura: boolean;
  chadZappedAt: number | null;
  mayorAlarmAt: number | null;
  dawnVictory: boolean;
}

function evalChapterCast(chapter: CrazyLawChapterSpec, chFrame: number): CastState {
  const {line, index} = getActiveLine(chapter.lines, chFrame);
  const num = chapter.num;
  const t = chFrame / CRAZY_LAWS_FPS;
  const speaking = chFrame >= line.startFrame && chFrame <= line.endFrame;
  const sp = line.speaker;

  // Base non-clipping stage positions (>= 3.2 units apart!)
  let leoPos: [number, number, number] = [-1.8, 0, 1.2];
  let mayaPos: [number, number, number] = [1.8, 0, 1.2];
  let chadPos: [number, number, number] = [4.9, 0, -1.6];
  let mayorPos: [number, number, number] = [0.0, 0, -4.8];

  let leoRotY = 0.14;
  let mayaRotY = -0.14;
  let chadRotY = -0.35;
  let mayorRotY = 0;

  let leoMood: ModernFaceMood = 'curious';
  let mayaMood: ModernFaceMood = 'happy';
  let chadMood: ModernFaceMood = 'smug';
  let mayorMood: ModernFaceMood = 'scheming';

  let leoPose: PoseName = 'idle';
  let mayaPose: PoseName = 'idle';
  let chadPose: PoseName = 'idle';
  let mayorPose: PoseName = 'idle';

  let leoMut: ModernBodyMutation = 'normal';
  let leoHeadwear: ModernHeadwearPreset = 'messyNoGlasses';
  let mayaHeadwear: ModernHeadwearPreset = 'longWavyHair';
  let chadHeadwear: ModernHeadwearPreset = 'shortQuiff';
  let mayorVisible = true;
  let zeroGravity = false;
  let leoAura = false;
  let chadZappedAt: number | null = null;
  let mayorAlarmAt: number | null = null;
  let dawnVictory = false;

  // Apply active speaker's authored mood & pose cleanly!
  const lineMood = line.mood as ModernFaceMood;
  const linePose = line.pose as PoseName;

  if (sp === 'leo') {
    leoMood = lineMood;
    leoPose = speaking ? linePose : 'idle';
  } else if (sp === 'maya') {
    mayaMood = lineMood;
    mayaPose = speaking ? linePose : 'idle';
  } else if (sp === 'chad') {
    chadMood = lineMood;
    chadPose = speaking ? linePose : 'idle';
  } else if (sp === 'mayor') {
    mayorMood = lineMood;
    mayorPose = speaking ? linePose : 'idle';
  }

  // Chapter-specific story choreography, physical movement & visual gags!
  if (num === 1) {
    // Ch1: Smiling Is Illegal -> Banana slip -> Physical chase down boulevard!
    mayorVisible = index >= 3 && index <= 6;
    if (index >= 4 && index <= 9) {
      if (sp !== 'leo') leoMood = 'deadpan';
      if (sp !== 'maya') mayaMood = index >= 8 ? 'embarrassed' : 'deadpan';
    }
    if (index === 6 || index === 7) {
      chadPose = 'dramaticKneel';
      chadMood = 'panicked';
    }
    if (index >= 10 && index <= 13) {
      // Physical sprint chase along road (ZERO treadmill walking!)
      const chaseStart = chapter.lines[10].startFrame;
      const chaseEnd = chapter.lines[13].endFrame;
      const cp = Math.min(1, Math.max(0, (chFrame - chaseStart) / Math.max(1, chaseEnd - chaseStart)));
      const runZ = interpolate(cp, [0, 1], [2.5, -13.5]);
      leoPos = [-1.7, 0, runZ];
      mayaPos = [1.7, 0, runZ - 0.8];
      chadPos = [0.0, 0, runZ + 5.2];
      leoRotY = Math.PI;
      mayaRotY = Math.PI;
      chadRotY = Math.PI;
      leoPose = 'run';
      mayaPose = 'run';
      chadPose = 'run';
      chadMood = 'fireRage';
    }
  } else if (num === 2) {
    // Ch2: CozyCinemaCafeV21 — Every Word Costs $1,000!
    leoPos = [-2.2, 0, -0.8];
    mayaPos = [1.4, 0, -0.8];
    chadPos = [4.6, 0, -2.0];
    mayorPos = [-4.6, 0, -3.2];
    mayorVisible = index <= 2;
    if (index >= 6 && index <= 8) {
      chadPose = 'dramaticKneel';
      chadMood = 'crying';
    }
    if (index >= 12) {
      chadPose = 'dramaticKneel';
      chadMood = 'terrified';
    }
  } else if (num === 3) {
    // Ch3: Cherry Blossom Spring — Every Lie Comes True (REAL 3D Mutations!)
    mayorVisible = index <= 2;
    if (index >= 2 && index <= 6) {
      leoMut = 'giantTower';
      leoAura = true;
    }
    if (index >= 5) {
      mayaHeadwear = 'goldenCrown';
    }
    if (index >= 7 && index <= 10) {
      leoMut = 'tinyGoblin';
      leoHeadwear = 'trafficCone';
    }
    if (index >= 9) {
      chadHeadwear = 'catOnHead';
    }
    if (index >= 11) {
      leoMut = 'normal';
      leoHeadwear = 'messyNoGlasses';
      leoAura = true;
    }
  } else if (num === 4) {
    // Ch4: Walking Is Banned — Dance Only!
    mayorVisible = index <= 2 || index >= 12;
    if (index >= 4) {
      if (sp !== 'leo') leoPose = 'griddyDance';
      if (sp !== 'maya') mayaPose = 'orangeJustice';
      if (index >= 7 && sp !== 'chad') chadPose = 'flossDance';
      leoMood = sp === 'leo' ? lineMood : 'hype';
      mayaMood = sp === 'maya' ? lineMood : 'laugh';
    }
  } else if (num === 5) {
    // Ch5: GoldenSunsetPierV20 — Saying 'No' Flips Gravity!
    leoPos = [-1.7, 0, 1.5];
    mayaPos = [1.7, 0, 1.5];
    chadPos = [0.0, 0, -2.8];
    mayorPos = [0.0, 0, -7.2];
    mayorVisible = index <= 2;

    const floatingNow = (index >= 4 && index <= 10) || index >= 13;
    zeroGravity = floatingNow;
    if (index >= 4 && index <= 10) {
      const bounce = index >= 7 && index <= 9 ? Math.abs(Math.sin(t * 4.5)) * 2.8 : 2.3 + Math.sin(t * 2.4) * 0.45;
      leoPos = [-1.7, bounce, 1.5];
      mayaPos = [1.7, bounce + 0.35, 1.5];
      chadPos = [0.0, bounce + 0.6, -2.8];
      if (sp !== 'leo') leoMood = 'panicked';
      if (sp !== 'maya') mayaMood = 'terrified';
    } else if (index >= 13) {
      chadPos = [0.0, 2.8 + Math.sin(t * 3) * 0.5, -2.8];
      chadMood = 'crying';
    }
  } else if (num === 6) {
    // Ch6: Golden Sunset — Compliments Only!
    mayorVisible = index <= 1;
    chadPos = [0.0, 0, -3.0];
    chadRotY = 0;
    if (index === 2) chadZappedAt = chapter.lines[2].startFrame + 22;
    if (index >= 7 && index <= 9) {
      chadMood = 'embarrassed';
    }
    if (index >= 10) {
      chadMood = 'hype';
      chadPose = 'cheerBounce';
      leoAura = true;
    }
  } else if (num === 7) {
    // Ch7: CyberNeonPlazaV20 — Silent Stealth in Neon Rain!
    leoPos = [-1.8, 0, 2.2];
    mayaPos = [1.8, 0, 2.2];
    chadPos = [4.8, 0, 0.2];
    mayorPos = [0.0, 0.8, -5.2];
    mayorVisible = true;
    if (index === 4) chadZappedAt = chapter.lines[4].startFrame + 18;
    if (index === 6 || index === 7) mayorAlarmAt = chapter.lines[6].startFrame + 20;
    if (index >= 13) leoAura = true;
  } else if (num === 8) {
    // Ch8 Finale: Neon Rain Night -> Cherry Blossom Sunrise Victory!
    leoPos = [-1.7, 0, 1.8];
    mayaPos = [1.7, 0, 1.8];
    chadPos = [-4.6, 0, -0.6];
    mayorPos = [0.0, 0, -3.2];
    mayorVisible = true;
    dawnVictory = index >= 9;
    leoAura = index >= 5;
    if (index >= 10) {
      mayorPose = 'flossDance';
      mayorMood = 'crying';
      if (sp !== 'leo') leoPose = 'cheerBounce';
      if (sp !== 'maya') mayaPose = 'orangeJustice';
      if (sp !== 'chad') chadPose = 'griddyDance';
    }
  }

  // Never allow stationary `run` (enforces ZERO treadmill walking globally!)
  if (num !== 1) {
    if (leoPose === 'run') leoPose = 'cheerBounce';
    if (mayaPose === 'run') mayaPose = 'cheerBounce';
    if (chadPose === 'run') chadPose = 'cheerBounce';
    if (mayorPose === 'run') mayorPose = 'stompRage';
  }

  return {
    leoPos,
    leoRotY,
    leoMood,
    leoPose,
    leoMut,
    leoHeadwear,
    mayaPos,
    mayaRotY,
    mayaMood,
    mayaPose,
    mayaHeadwear,
    chadPos,
    chadRotY,
    chadMood,
    chadPose,
    chadHeadwear,
    mayorPos,
    mayorRotY,
    mayorMood,
    mayorPose,
    mayorVisible,
    zeroGravity,
    leoAura,
    chadZappedAt,
    mayorAlarmAt,
    dawnVictory,
  };
}

const CrazyLawsCamera: React.FC<{
  chapter: CrazyLawChapterSpec;
  chFrame: number;
  cast: CastState;
  aspectMode: 'landscape' | 'portrait';
}> = ({chapter, chFrame, cast, aspectMode}) => {
  const {camera} = useThree();
  const {line, index} = getActiveLine(chapter.lines, chFrame);
  const isPort = aspectMode === 'portrait';

  const impactFrames = chapter.lines
    .filter((l) => l.sfx === 'vineBoom' || l.sfx === 'bassDrop' || l.sfx === 'bonk' || l.sfx === 'animeFlash')
    .map((l) => l.startFrame + 6);
  const shake = evalCameraShakeV20(chFrame, impactFrames, 0.24, 10);

  const lineProg = Math.min(
    1,
    Math.max(0, (chFrame - line.startFrame) / Math.max(1, line.endFrame - line.startFrame)),
  );
  const ease = Easing.inOut(Easing.cubic)(lineProg);

  let pos: [number, number, number] = [0, 3.8, isPort ? 10.6 : 9.2];
  let look: [number, number, number] = [0, 2.8, -1.5];
  let fov = isPort ? 48 : 44;

  // Dynamic Active-Speaker Camera Framing (cuts crisply every line to whoever is talking!)
  if (line.speaker === 'leo') {
    const [lx, ly, lz] = cast.leoPos;
    const giantBoost = cast.leoMut === 'giantTower' ? 2.8 : cast.leoMut === 'tinyGoblin' ? -1.1 : 0;
    const dist = (isPort ? 6.0 : 5.5) + (cast.leoMut === 'giantTower' ? 4.4 : 0);
    pos = [lx + interpolate(ease, [0, 1], [-0.8, 0.7]), 3.15 + ly + giantBoost * 0.72, lz + dist];
    look = [lx, 3.05 + ly + giantBoost * 0.68, lz];
    fov = isPort ? 42 : 38;
  } else if (line.speaker === 'maya') {
    const [mx, my, mz] = cast.mayaPos;
    pos = [mx + interpolate(ease, [0, 1], [0.8, -0.6]), 3.15 + my, mz + (isPort ? 5.9 : 5.4)];
    look = [mx, 3.05 + my, mz];
    fov = isPort ? 42 : 38;
  } else if (line.speaker === 'mayor') {
    const [rx, ry, rz] = cast.mayorPos;
    pos = [rx + interpolate(ease, [0, 1], [-1.2, 1.2]), 3.3 + ry, rz + (isPort ? 6.2 : 5.5)];
    look = [rx, 3.15 + ry, rz];
    fov = isPort ? 44 : 40;
  } else if (line.speaker === 'chad') {
    const [cx, cy, cz] = cast.chadPos;
    pos = [cx + interpolate(ease, [0, 1], [-0.9, 0.8]), 3.15 + cy, cz + (isPort ? 6.0 : 5.5)];
    look = [cx, 3.0 + cy, cz];
    fov = isPort ? 44 : 40;
  } else {
    // Narrator: sweeping wide cinematic establishing shot framing the whole cast & living V21 world!
    const side = index % 2 === 0 ? 1 : -1;
    const midZ = (cast.leoPos[2] + cast.mayorPos[2]) * 0.35;
    const zeroGExtraZ = cast.zeroGravity ? 3.2 : 0;
    const zeroGExtraY = cast.zeroGravity ? 1.8 : 0;
    pos = [
      side * interpolate(ease, [0, 1], [2.6, -1.8]),
      (isPort ? 4.5 : 4.2) + zeroGExtraY,
      midZ + (isPort ? 12.6 : 10.6) + zeroGExtraZ,
    ];
    look = [0, 2.9 + (cast.zeroGravity ? 2.2 : 0), midZ - 1.2];
    fov = isPort ? 52 : 48;
  }

  useLayoutEffect(() => {
    camera.position.set(pos[0] + shake.dx, pos[1] + shake.dy, pos[2]);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(look[0], look[1], look[2]);
    camera.rotation.z += shake.roll;
  }, [camera, pos[0], pos[1], pos[2], look[0], look[1], look[2], fov, shake.dx, shake.dy, shake.roll]);

  return null;
};

const CrazyLawsChapterWorld: React.FC<{
  chapter: CrazyLawChapterSpec;
  chFrame: number;
  aspectMode: 'landscape' | 'portrait';
}> = ({chapter, chFrame, aspectMode}) => {
  const cast = evalChapterCast(chapter, chFrame);
  const leoMouth = getSpeakerMouth(chapter.lines, chFrame, 'leo');
  const mayaMouth = getSpeakerMouth(chapter.lines, chFrame, 'maya');
  const chadMouth = getSpeakerMouth(chapter.lines, chFrame, 'chad');
  const mayorMouth = getSpeakerMouth(chapter.lines, chFrame, 'mayor');

  const bounce = evalBeatBounceV20(chFrame, CRAZY_LAWS_FPS, 124, 0.45, 0.05);
  const isDancingCh = chapter.num === 4 || (chapter.num === 8 && cast.dawnVictory);

  const renderEnvironment = () => {
    if (chapter.num === 2) {
      return <CozyCinemaCafeV21 frame={chFrame * 2} />;
    }
    if (chapter.num === 5) {
      return <GoldenSunsetPierV20 frame={chFrame * 2} />;
    }
    if (chapter.num === 7) {
      return <CyberNeonPlazaV20 frame={chFrame * 2} showRain />;
    }
    const theme: LivingTownThemeV21 =
      chapter.num === 3
        ? 'cherryBlossomSpring'
        : chapter.num === 6
          ? 'goldenSunset'
          : chapter.num === 8
            ? cast.dawnVictory
              ? 'cherryBlossomSpring'
              : 'neonRainNight'
            : 'pixarMorning';
    return (
      <LivingTownWorldV21
        frame={chFrame * 2}
        theme={theme}
        showTraffic={chapter.num !== 1}
        showAmbientPedestrians
        showStringLights
      />
    );
  };

  // Trigger frames for shockwaves & particle bursts on big comedic beats!
  const burstFrames = chapter.lines
    .filter((l) => l.sfx === 'bassDrop' || l.sfx === 'auraGain' || l.sfx === 'bonk' || l.sfx === 'animeFlash')
    .map((l) => l.startFrame + 8);

  return (
    <>
      <CrazyLawsCamera
        chapter={chapter}
        chFrame={chFrame}
        cast={cast}
        aspectMode={aspectMode}
      />
      {renderEnvironment()}

      {/* 1. LEO (Engine V21 Hero) */}
      <group
        position={[
          cast.leoPos[0],
          cast.leoPos[1] + (isDancingCh ? bounce.liftY : 0),
          cast.leoPos[2],
        ]}
        rotation={[cast.zeroGravity ? 0.14 : 0, cast.leoRotY, cast.zeroGravity ? 0.12 : 0]}
        scale={isDancingCh ? bounce.scale : [1, 1, 1]}
      >
        <ModernRobloxCharacter
          {...LEO_BASE}
          headwear={cast.leoHeadwear}
          bodyMutation={cast.leoMut}
          pose={cast.leoPose}
          mood={cast.leoMood}
          mouthOpen={leoMouth}
          speechGestures
        />
        {!cast.zeroGravity && <GroundedShadow position={[0, 0.03, 0]} radius={1.25} opacity={0.34} />}
      </group>

      {/* 2. MAYA (Engine V21 Co-Star) */}
      <group
        position={[
          cast.mayaPos[0],
          cast.mayaPos[1] + (isDancingCh ? bounce.liftY * 0.85 : 0),
          cast.mayaPos[2],
        ]}
        rotation={[cast.zeroGravity ? -0.12 : 0, cast.mayaRotY, cast.zeroGravity ? -0.15 : 0]}
      >
        <ModernRobloxCharacter
          {...MAYA_BASE}
          headwear={cast.mayaHeadwear}
          pose={cast.mayaPose}
          mood={cast.mayaMood}
          mouthOpen={mayaMouth}
          speechGestures
          phaseOffset={0.9}
        />
        {!cast.zeroGravity && <GroundedShadow position={[0, 0.03, 0]} radius={1.2} opacity={0.32} />}
      </group>

      {/* 3. CHAD / OFFICER / BARISTA */}
      <group
        position={[
          cast.chadPos[0],
          cast.chadPos[1] + (isDancingCh ? bounce.liftY * 0.7 : 0),
          cast.chadPos[2],
        ]}
        rotation={[0, cast.chadRotY, cast.zeroGravity ? 0.2 : 0]}
      >
        <ModernRobloxCharacter
          {...CHAD_BASE}
          headwear={cast.chadHeadwear}
          pose={cast.chadPose}
          mood={cast.chadMood}
          mouthOpen={chadMouth}
          speechGestures
          phaseOffset={1.7}
        />
        {!cast.zeroGravity && <GroundedShadow position={[0, 0.03, 0]} radius={1.2} opacity={0.32} />}
      </group>

      {/* 4. MAYOR CHAOTIC (Comic Villain) */}
      {cast.mayorVisible && (
        <group position={cast.mayorPos} rotation={[0, cast.mayorRotY, 0]}>
          <ModernRobloxCharacter
            {...MAYOR_BASE}
            pose={cast.mayorPose}
            mood={cast.mayorMood}
            mouthOpen={mayorMouth}
            speechGestures
            phaseOffset={2.4}
          />
          <GroundedShadow position={[0, 0.03, 0]} radius={1.3} opacity={0.36} />
        </group>
      )}

      {/* Engine V20/V21 Energy Auras, Shockwaves & Celebratory Spark Bursts */}
      {cast.leoAura && (
        <EnergyAuraV20
          frame={chFrame * 2}
          position={[cast.leoPos[0], 0.05, cast.leoPos[2]]}
          color={chapter.num === 8 ? '#facc15' : '#38bdf8'}
          secondaryColor="#f472b6"
          scale={1.15}
        />
      )}
      {burstFrames.map((bf, idx) => (
        <React.Fragment key={idx}>
          <ShockwaveDomeV20
            frame={chFrame * 2}
            triggerFrame={bf * 2}
            position={[0, 1.2, 0]}
            color={idx % 2 === 0 ? '#38bdf8' : '#facc15'}
            maxRadius={11}
          />
          <ParticleBurstV20
            frame={chFrame * 2}
            triggerFrame={bf * 2}
            position={[0, 2.8, 0]}
            count={40}
            colors={['#38bdf8', '#facc15', '#f472b6', '#ffffff']}
          />
        </React.Fragment>
      ))}
      {cast.chadZappedAt !== null && (
        <ShockwaveDomeV20
          frame={chFrame * 2}
          triggerFrame={cast.chadZappedAt * 2}
          position={[cast.chadPos[0], 1.5, cast.chadPos[2]]}
          color="#22d3ee"
          maxRadius={6}
        />
      )}
      {cast.mayorAlarmAt !== null && (
        <ShockwaveDomeV20
          frame={chFrame * 2}
          triggerFrame={cast.mayorAlarmAt * 2}
          position={[cast.mayorPos[0], 3.2, cast.mayorPos[2]]}
          color="#ef4444"
          maxRadius={7}
        />
      )}
    </>
  );
};

export interface CrazyLawsChapterViewProps {
  chapterIndex: number; // 0..7
  aspectMode: 'landscape' | 'portrait';
  /** Frame offset inside chapter (0 for full chapter, or short.startFrameInChapter for vertical Shorts!) */
  startOffsetFrame?: number;
  /** Audio file override (chapter VO master or Short VO master) */
  voFileOverride?: string;
}

export const CrazyLawsChapterView: React.FC<CrazyLawsChapterViewProps> = ({
  chapterIndex,
  aspectMode,
  startOffsetFrame = 0,
  voFileOverride,
}) => {
  const localFrame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const chapter = CRAZY_LAWS_MANIFEST.chapters[chapterIndex];
  const chFrame = localFrame + startOffsetFrame;

  // Remap chapter lines to local composition frames for crisp ViralCaptions & SFX!
  const captionLines: ViralCaptionLine[] = chapter.lines
    .map((l) => ({
      id: l.id,
      speaker: l.speaker === 'maya' ? 'cashier' : l.speaker === 'mayor' ? 'mascot' : 'narrator',
      startFrame: l.startFrame - startOffsetFrame,
      endFrame: l.endFrame - startOffsetFrame,
      text: l.text,
    }))
    .filter((l) => l.endFrame >= 0);

  const speechActive = chapter.lines.some((l) => chFrame >= l.startFrame && chFrame <= l.endFrame);
  const bgmVol = speechActive ? 0.13 : 0.24;

  const impactLocalFrames = chapter.lines
    .filter((l) => l.sfx === 'bassDrop' || l.sfx === 'animeFlash')
    .map((l) => l.startFrame + 6 - startOffsetFrame)
    .filter((f) => f >= 0);

  const lensMood =
    chapter.num === 7
      ? 'cyber'
      : chapter.num === 2 || chapter.num === 5 || chapter.num === 6
        ? 'golden'
        : 'crisp';

  // Clean subtle chapter title banner ONLY during opening 2.0s of each chapter (zero clutter afterwards!)
  const showBanner = localFrame < 62;
  const bannerOpacity = interpolate(localFrame, [0, 8, 48, 62], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isPort = aspectMode === 'portrait';

  return (
    <AbsoluteFill style={{backgroundColor: '#050814'}}>
      {/* Classic Channel Dreamcore BGM (sidechain ducked cleanly under speech!) */}
      <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVol} loop />

      {/* Pre-mixed Single Master VO WAV (sample-accurate lip-sync, zero audio drift!) */}
      <Audio src={staticFile(voFileOverride ?? chapter.voFile)} volume={1.0} />

      {/* Timed Viral Meme SFX Hits */}
      {chapter.lines.map((l) => {
        const sfxSrc = getSfxSrc(l.sfx);
        const fLocal = l.startFrame - startOffsetFrame;
        if (!sfxSrc || fLocal < 0) return null;
        return (
          <Sequence key={`sfx_${l.id}`} from={fLocal} durationInFrames={36}>
            <Audio src={staticFile(sfxSrc)} volume={0.78} />
          </Sequence>
        );
      })}

      {/* Engine V21 3D Canvas (Native 1920x1080 16:9 Movie OR Native 1080x1920 9:16 Short!) */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        dpr={1}
        camera={{fov: isPort ? 48 : 44, near: 0.05, far: 2500, position: [0, 4.2, 11]}}
      >
        <CrazyLawsChapterWorld
          chapter={chapter}
          chFrame={chFrame}
          aspectMode={aspectMode}
        />
      </ThreeCanvas>

      <CinemaLensV20Overlay mood={lensMood} flareIntensity={0.2} />

      {/* Sakuga 2-frame impact hits on mega twists */}
      <AnimeImpactFrameV20 triggerFrames={impactLocalFrames} durationFrames={2} />

      {/* Subtle radial speed lines right on bass-drop / climax twists */}
      {impactLocalFrames.some((f) => localFrame >= f + 2 && localFrame < f + 18) && (
        <MangaSpeedLines mode="radial" color="#fef08a" opacity={0.32} />
      )}

      {/* Clean Minimal Opening Hour Title Banner (fades out cleanly after 2 seconds!) */}
      {showBanner && (
        <div
          style={{
            position: 'absolute',
            top: isPort ? '10%' : '8%',
            left: 48,
            right: 48,
            display: 'flex',
            justifyContent: 'center',
            opacity: bannerOpacity,
            pointerEvents: 'none',
            zIndex: 60,
          }}
        >
          <div
            style={{
              background: 'rgba(9, 13, 26, 0.78)',
              border: '3px solid #facc15',
              borderRadius: 16,
              padding: isPort ? '14px 28px' : '12px 34px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
            }}
          >
            <span
              style={{
                fontFamily: '"Arial Black", "Impact", sans-serif',
                fontSize: isPort ? 40 : 44,
                fontWeight: 900,
                color: '#fef08a',
                letterSpacing: 1.5,
                textShadow: '0 4px 0 #000000',
              }}
            >
              {chapter.hourLabel}
            </span>
          </div>
        </div>
      )}

      {/* Crisp Word-by-Word Captions (tuned cleanly for 16:9 landscape AND 9:16 portrait!) */}
      <ViralCaptions
        lines={captionLines}
        maxWordsPerChunk={2}
        bottom={isPort ? '14%' : '8%'}
        locale="en-US"
      />

      <ChromaticImpactOverlay impactFrames={impactLocalFrames} durationFrames={5} />
    </AbsoluteFill>
  );
};

// Exported Chapter Movie Components (16:9 1920x1080 @ 30fps)
export const CrazyLawsCh1Movie: React.FC = () => <CrazyLawsChapterView chapterIndex={0} aspectMode="landscape" />;
export const CrazyLawsCh2Movie: React.FC = () => <CrazyLawsChapterView chapterIndex={1} aspectMode="landscape" />;
export const CrazyLawsCh3Movie: React.FC = () => <CrazyLawsChapterView chapterIndex={2} aspectMode="landscape" />;
export const CrazyLawsCh4Movie: React.FC = () => <CrazyLawsChapterView chapterIndex={3} aspectMode="landscape" />;
export const CrazyLawsCh5Movie: React.FC = () => <CrazyLawsChapterView chapterIndex={4} aspectMode="landscape" />;
export const CrazyLawsCh6Movie: React.FC = () => <CrazyLawsChapterView chapterIndex={5} aspectMode="landscape" />;
export const CrazyLawsCh7Movie: React.FC = () => <CrazyLawsChapterView chapterIndex={6} aspectMode="landscape" />;
export const CrazyLawsCh8Movie: React.FC = () => <CrazyLawsChapterView chapterIndex={7} aspectMode="landscape" />;

// Exported 5 Native 9:16 Vertical Shorts Components (1080x1920 @ 30fps)
const makeShortComp = (chapterIndex: number): React.FC => () => {
  const ch = CRAZY_LAWS_MANIFEST.chapters[chapterIndex];
  const sh = ch.short!;
  return (
    <CrazyLawsChapterView
      chapterIndex={chapterIndex}
      aspectMode="portrait"
      startOffsetFrame={sh.startFrameInChapter}
      voFileOverride={sh.voFile}
    />
  );
};

export const CrazyLawsShort01: React.FC = makeShortComp(0);
export const CrazyLawsShort02: React.FC = makeShortComp(1);
export const CrazyLawsShort03: React.FC = makeShortComp(2);
export const CrazyLawsShort04: React.FC = makeShortComp(4);
export const CrazyLawsShort05: React.FC = makeShortComp(7);
