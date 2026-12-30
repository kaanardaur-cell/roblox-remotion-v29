import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import type {ModernFaceMood} from '../components/ModernVectorFace';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {CinemaLensV20Overlay} from '../lighting/CinemaLightingV20';
import {LivingTownWorldV21} from '../locations/LivingTownWorldV21';
import {CozyCinemaCafeV21} from '../locations/CinemaInteriorsV21';
import {EnergyAuraV20} from '../vfx/CinemaVFXV20';
import {evalBeatBounceV20} from '../animation/AnimationEngineV20';

export const ENGINE_V21_SHOWCASE_FPS = 60;
export const ENGINE_V21_SHOWCASE_DURATION = 600; // 10.0s @ 60fps

const S = {
  act1MorningTown: {start: 0, end: 150},      // 0.0..2.5s: LivingTownWorldV21 (Pixar Morning)
  act2HumanMimics: {start: 150, end: 310},    // 2.5..5.2s: Close-up Human Micro-Expressions & Multi-Visemes
  act3CozyCafe: {start: 310, end: 390},       // 5.2..6.5s: CozyCinemaCafeV21 Sunlit Interior
  act4SakuraSpring: {start: 390, end: 475},   // 6.5..7.9s: Cherry Blossom Spring Living Town
  act5NeonRainNight: {start: 475, end: 600},  // 7.9..10.0s: Neon Rain Night Puddles & Party Finale
};

const CameraV21Showcase: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();

  let pos: [number, number, number] = [0, 4.2, 13.5];
  let look: [number, number, number] = [0, 2.8, -3];
  let fov = 48;

  if (frame < S.act1MorningTown.end) {
    const p = frame / S.act1MorningTown.end;
    const ease = Easing.inOut(Easing.cubic)(p);
    pos = [
      interpolate(ease, [0, 1], [-2.8, 1.8]),
      interpolate(ease, [0, 1], [5.8, 3.4]),
      interpolate(ease, [0, 1], [15.5, 8.8]),
    ];
    look = [0, 2.9, -4.5];
    fov = 48;
  } else if (frame < S.act2HumanMimics.end) {
    // Crisp Pixar portrait close-up showing sculpted ears, woven fabric PBR, glossy hair & live multi-visemes!
    const p = (frame - S.act2HumanMimics.start) / (S.act2HumanMimics.end - S.act2HumanMimics.start);
    pos = [
      Math.sin(p * Math.PI * 1.2 - 0.5) * 1.15,
      3.15,
      interpolate(p, [0, 1], [4.5, 4.1]),
    ];
    look = [0, 3.12, 0];
    fov = 34;
  } else if (frame < S.act3CozyCafe.end) {
    // Warm sunlit CozyCinemaCafeV21 interior push-in framing BOTH friends & hand-lettered Roastery menu!
    const p = (frame - S.act3CozyCafe.start) / (S.act3CozyCafe.end - S.act3CozyCafe.start);
    pos = [interpolate(p, [0, 1], [-1.4, 1.0]), 3.5, interpolate(p, [0, 1], [9.4, 7.6])];
    look = [0, 3.1, -2.5];
    fov = 48;
  } else if (frame < S.act4SakuraSpring.end) {
    // Cherry Blossom Spring sweeping orbit around hero & sneakers/denim details
    const p = (frame - S.act4SakuraSpring.start) / (S.act4SakuraSpring.end - S.act4SakuraSpring.start);
    pos = [interpolate(p, [0, 1], [2.6, -2.2]), 3.2, interpolate(p, [0, 1], [9.5, 7.6])];
    look = [0, 2.7, -1.5];
    fov = 46;
  } else {
    // Neon Rain Night dramatic low-angle push with reflective rain puddles & bistro lights!
    const p = (frame - S.act5NeonRainNight.start) / (S.act5NeonRainNight.end - S.act5NeonRainNight.start);
    pos = [Math.sin(p * Math.PI) * 2.2, 2.7, interpolate(p, [0, 1], [10.8, 7.6])];
    look = [0, 2.8, -2.0];
    fov = 48;
  }

  useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(look[0], look[1], look[2]);
  }, [camera, pos[0], pos[1], pos[2], look[0], look[1], look[2], fov]);

  return null;
};

const WorldV21Showcase: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Act 3: Cozy Sunlit Cinema Cafe Interior!
  if (frame >= S.act3CozyCafe.start && frame < S.act3CozyCafe.end) {
    const speakWave = Math.max(0, Math.sin(frame * 0.24) * 0.55 + 0.35);
    return (
      <>
        <CameraV21Showcase />
        <CozyCinemaCafeV21 frame={frame} />

        {/* Two Expressive Characters chatting inside the sunlit cafe (spaced 3.4 units apart!) */}
        <group position={[-1.7, 0, -1.2]} rotation={[0, 0.38, 0]}>
          <ModernRobloxCharacter
            outfitPreset="cozyCardigan"
            headwear="messyNoGlasses"
            primaryColor="#0d9488"
            secondaryColor="#1e293b"
            accentColor="#f59e0b"
            hairColor="#2b1b12"
            pose="talk"
            mood="curious"
            mouthOpen={speakWave}
            irisColor="#0284c7"
          />
          <GroundedShadow position={[0, 0.02, 0]} radius={1.2} opacity={0.35} />
        </group>
        <group position={[1.7, 0, -1.2]} rotation={[0, -0.38, 0]}>
          <ModernRobloxCharacter
            outfitPreset="chicDress"
            headwear="longWavyHair"
            primaryColor="#e11d48"
            secondaryColor="#1e293b"
            accentColor="#facc15"
            hairColor="#3f2314"
            feminineFace
            pose="idle"
            mood="embarrassed"
            irisColor="#15803d"
            phaseOffset={1.2}
          />
          <GroundedShadow position={[0, 0.02, 0]} radius={1.2} opacity={0.35} />
        </group>
      </>
    );
  }

  // Outdoor Living Town themes for Acts 1, 2, 4, 5
  const townTheme =
    frame >= S.act5NeonRainNight.start
      ? 'neonRainNight'
      : frame >= S.act4SakuraSpring.start
        ? 'cherryBlossomSpring'
        : frame >= S.act2HumanMimics.start
          ? 'goldenSunset'
          : 'pixarMorning';

  // Act 2: Cycle through all 5 brand-new Engine V21 Human Micro-Expressions + Multi-Viseme Speech!
  const act2Local = frame - S.act2HumanMimics.start;
  const mimicMood: ModernFaceMood =
    act2Local < 34
      ? 'curious'
      : act2Local < 66
        ? 'mischievous'
        : act2Local < 98
          ? 'embarrassed'
          : act2Local < 130
            ? 'proud'
            : 'hype';
  const liveSpeechMouth =
    frame >= S.act2HumanMimics.start && frame < S.act2HumanMimics.end
      ? Math.max(0, Math.sin(act2Local * 0.28) * 0.45 + Math.cos(act2Local * 0.17) * 0.3 + 0.25)
      : 0;

  const partyBounce = evalBeatBounceV20(frame, fps, 128, 0.5, 0.06);
  const isNightFinale = frame >= S.act5NeonRainNight.start;
  const isCloseUp = frame >= S.act2HumanMimics.start && frame < S.act2HumanMimics.end;

  return (
    <>
      <CameraV21Showcase />
      <LivingTownWorldV21
        frame={frame}
        theme={townTheme}
        showTraffic={!isCloseUp}
        showAmbientPedestrians={!isCloseUp}
        showStringLights
      />

      {/* Hero Center Character (showcases V21 woven PBR hoodie, sculpted ears, glossy hair, sneakers & human mimics!) */}
      <group
        position={[0, isNightFinale ? partyBounce.liftY : 0, 0]}
        scale={isNightFinale ? partyBounce.scale : [1, 1, 1]}
      >
        <ModernRobloxCharacter
          outfitPreset="streetHoodie"
          headwear="messyNoGlasses"
          primaryColor="#2563eb"
          secondaryColor="#1e293b"
          accentColor="#facc15"
          hairColor="#231710"
          chestPrint="V21"
          pose={
            isNightFinale
              ? 'griddyDance'
              : isCloseUp
                ? 'talk'
                : frame >= S.act4SakuraSpring.start
                  ? 'chefKiss'
                  : 'micCheckGroove'
          }
          mood={isCloseUp ? mimicMood : isNightFinale ? 'hype' : 'proud'}
          mouthOpen={liveSpeechMouth}
          irisColor="#0284c7"
        />
        <GroundedShadow position={[0, 0.03, 0]} radius={1.25} opacity={0.35} />
      </group>

      {/* Flanking Friends during Wide Morning, Sakura Spring & Neon Rain Night! (spaced 3.4 units apart) */}
      {!isCloseUp && (
        <>
          <group position={[-3.4, isNightFinale ? partyBounce.liftY * 0.7 : 0, -2.2]} rotation={[0, 0.22, 0]}>
            <ModernRobloxCharacter
              outfitPreset="varsityJacket"
              headwear="shortQuiff"
              primaryColor="#dc2626"
              secondaryColor="#0f172a"
              accentColor="#fde047"
              hairColor="#3d2616"
              pose={isNightFinale ? 'flossDance' : 'cheerBounce'}
              mood={isNightFinale ? 'laugh' : 'mischievous'}
              irisColor="#b45309"
              phaseOffset={0.7}
            />
            <GroundedShadow position={[0, 0.03, 0]} radius={1.2} opacity={0.32} />
          </group>

          <group position={[3.4, isNightFinale ? partyBounce.liftY * 0.7 : 0, -2.2]} rotation={[0, -0.22, 0]}>
            <ModernRobloxCharacter
              outfitPreset="chicDress"
              headwear="longWavyHair"
              primaryColor="#ec4899"
              secondaryColor="#1e293b"
              accentColor="#38bdf8"
              hairColor="#2d1a10"
              feminineFace
              pose={isNightFinale ? 'orangeJustice' : 'wave'}
              mood={isNightFinale ? 'heartEyes' : 'happy'}
              irisColor="#059669"
              phaseOffset={1.5}
            />
            <GroundedShadow position={[0, 0.03, 0]} radius={1.2} opacity={0.32} />
          </group>
        </>
      )}

      {/* Subtle Neon Energy Aura on Night Finale! */}
      {isNightFinale && (
        <EnergyAuraV20
          frame={frame}
          position={[0, 0.05, 0]}
          color="#38bdf8"
          secondaryColor="#f472b6"
          scale={1.15}
        />
      )}
    </>
  );
};

export const EngineV21Showcase: React.FC = () => {
  const frame = useCurrentFrame();
  const lensMood =
    frame >= S.act5NeonRainNight.start
      ? 'cyber'
      : frame >= S.act2HumanMimics.start && frame < S.act4SakuraSpring.start
        ? 'golden'
        : 'crisp';

  return (
    <AbsoluteFill style={{backgroundColor: '#050814'}}>
      <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={0.35} loop />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 48, near: 0.05, far: 2500, position: [-2.8, 5.8, 15.5]}}
      >
        <WorldV21Showcase />
      </ThreeCanvas>

      <CinemaLensV20Overlay mood={lensMood} flareIntensity={0.22} />
    </AbsoluteFill>
  );
};
