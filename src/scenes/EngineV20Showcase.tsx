import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import type {ModernFaceMood} from '../components/ModernVectorFace';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {
  CinemaLensV20Overlay,
  CinemaLightingV20,
  FloatingMotesV20,
  VolumetricGodRaysV20,
} from '../lighting/CinemaLightingV20';
import {
  CyberNeonPlazaV20,
  GoldenSunsetPierV20,
} from '../locations/CinemaLocationsV20';
import {
  AnimeImpactFrameV20,
  EnergyAuraV20,
  ParticleBurstV20,
  ShockwaveDomeV20,
} from '../vfx/CinemaVFXV20';
import {
  evalBeatBounceV20,
  evalCameraShakeV20,
} from '../animation/AnimationEngineV20';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';

export const ENGINE_V20_SHOWCASE_FPS = 60;
export const ENGINE_V20_SHOWCASE_DURATION = 480; // 8.0s @ 60fps

const IMPACT_FRAMES = [240, 275, 360, 395];

const ShowcaseCameraV20: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const shake = evalCameraShakeV20(frame, IMPACT_FRAMES, 0.28, 12);

  let pos: [number, number, number] = [0, 3.4, 7.2];
  let look: [number, number, number] = [0, 3.2, 0];
  let fov = 42;

  if (frame < 120) {
    // Segment 1 (0..120f): Ultra-Sharp 2048px Retina Face & New Mimics Portrait Close-Up!
    const p = frame / 120;
    pos = [
      Math.sin(p * Math.PI * 2) * 0.9,
      3.48,
      interpolate(p, [0, 1], [4.5, 4.1]),
    ];
    look = [0, 3.42, 0];
    fov = 34;
  } else if (frame < 240) {
    // Segment 2 (120..240f): GoldenSunsetPierV20 + New V20 Dances (griddyDance, flossDance, orangeJustice)!
    const p = (frame - 120) / 120;
    const ease = Easing.inOut(Easing.cubic)(p);
    pos = [
      interpolate(ease, [0, 1], [-3.2, 3.2]),
      3.2,
      interpolate(ease, [0, 1], [11.8, 9.6]),
    ];
    look = [0, 2.5, -1.0];
    fov = 46;
  } else if (frame < 360) {
    // Segment 3 (240..360f): CyberNeonPlazaV20 + Rain + EnergyAuraV20 + Shockwave + Anime Impact Frame!
    const p = (frame - 240) / 120;
    pos = [
      interpolate(p, [0, 1], [2.6, -2.4]),
      interpolate(p, [0, 1], [2.4, 3.2]),
      interpolate(p, [0, 1], [8.8, 7.2]),
    ];
    look = [0, 2.7, -0.5];
    fov = 44;
  } else {
    // Segment 4 (360..480f): Grand V20 Finale on CyberNeonPlaza — ParticleBurst + Shockwave + hitTheWoah!
    const p = (frame - 360) / 120;
    pos = [
      Math.sin(p * Math.PI) * 3.5,
      interpolate(p, [0, 1], [3.6, 2.8]),
      interpolate(p, [0, 1], [12.5, 9.5]),
    ];
    look = [0, 2.5, -1.0];
    fov = 48;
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

const ShowcaseWorldV20: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const bounce = evalBeatBounceV20(frame, fps, 128, 0.55, 0.08);

  // Cycle all 4 brand-new V20 moods during Segment 1 portrait showcase!
  const portraitMood: ModernFaceMood =
    frame < 30 ? 'hype' : frame < 60 ? 'sus' : frame < 90 ? 'heartEyes' : 'fireRage';

  if (frame < 120) {
    // SEGMENT 1: Studio Hero Rim 2048px Face & Mimics Showcase
    return (
      <>
        <ShowcaseCameraV20 />
        <CinemaLightingV20 preset="studioHeroRim" />
        <mesh>
          <sphereGeometry args={[120, 20, 14]} />
          <meshBasicMaterial color="#0f172a" side={THREE.BackSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <circleGeometry args={[18, 40]} />
          <meshStandardMaterial color="#1e293b" roughness={0.32} metalness={0.25} />
        </mesh>
        <VolumetricGodRaysV20
          frame={frame}
          position={[0, 11, -5]}
          rotation={[0.2, 0, -0.22]}
          color="#7dd3fc"
          opacity={0.22}
          count={2}
        />
        <FloatingMotesV20 frame={frame} color="#fef08a" count={45} center={[0, 3.6, -2]} />
        <ModernRobloxCharacter
          outfitPreset="streetHoodie"
          headwear="headphonesQuiff"
          primaryColor="#111827"
          secondaryColor="#0f172a"
          accentColor="#38bdf8"
          skinColor="#F2CCA8"
          chestPrint="V20"
          pose={frame < 60 ? 'chefKiss' : frame < 90 ? 'micCheckGroove' : 'dramaticGasp'}
          mood={portraitMood}
          irisColor={portraitMood === 'fireRage' ? '#ea580c' : '#2563eb'}
          position={[0, 0, 0]}
        />
        <GroundedShadow position={[0, 0.03, 0]} radius={1.4} opacity={0.4} />
      </>
    );
  }

  if (frame < 240) {
    // SEGMENT 2: GoldenSunsetPierV20 + New V20 Dances (griddyDance, flossDance, orangeJustice)
    return (
      <>
        <ShowcaseCameraV20 />
        <GoldenSunsetPierV20 frame={frame} />
        {/* 3 characters cleanly spaced 3.5 units apart — zero clipping! */}
        <group position={[-3.5, bounce.liftY, -0.8]} scale={bounce.scale}>
          <ModernRobloxCharacter
            outfitPreset="varsityJacket"
            headwear="backwardsCap"
            primaryColor="#ef4444"
            secondaryColor="#111827"
            accentColor="#fde047"
            skinColor="#F2CCA8"
            pose="flossDance"
            mood="hype"
            position={[0, 0, 0]}
            rotation={[0, 0.25, 0]}
          />
        </group>
        <GroundedShadow position={[-3.5, 0.03, -0.8]} radius={1.25} opacity={0.34} />

        <group position={[0, bounce.liftY, 0.6]} scale={bounce.scale}>
          <ModernRobloxCharacter
            outfitPreset="streetHoodie"
            headwear="headphonesQuiff"
            primaryColor="#111827"
            secondaryColor="#0f172a"
            accentColor="#facc15"
            skinColor="#F2CCA8"
            chestPrint="V20"
            pose="griddyDance"
            mood="hype"
            position={[0, 0, 0]}
          />
        </group>
        <GroundedShadow position={[0, 0.03, 0.6]} radius={1.3} opacity={0.36} />

        <group position={[3.5, bounce.liftY, -0.8]} scale={bounce.scale}>
          <ModernRobloxCharacter
            outfitPreset="chicDress"
            headwear="highPonytail"
            primaryColor="#ec4899"
            secondaryColor="#4c1d95"
            accentColor="#fef08a"
            skinColor="#E8BC96"
            pose="orangeJustice"
            mood="heartEyes"
            position={[0, 0, 0]}
            rotation={[0, -0.25, 0]}
          />
        </group>
        <GroundedShadow position={[3.5, 0.03, -0.8]} radius={1.25} opacity={0.34} />
      </>
    );
  }

  // SEGMENTS 3 & 4: CyberNeonPlazaV20 + Rain + EnergyAuraV20 + ShockwaveDomeV20 + ParticleBurstV20
  const isSegment4 = frame >= 360;
  return (
    <>
      <ShowcaseCameraV20 />
      <CyberNeonPlazaV20 frame={frame} showRain />

      {/* Center Hero powering up with swirling GLSL EnergyAuraV20 */}
      <ModernRobloxCharacter
        outfitPreset="streetHoodie"
        headwear="headphonesQuiff"
        primaryColor="#0f172a"
        secondaryColor="#020617"
        accentColor="#22d3ee"
        skinColor="#F2CCA8"
        chestPrint="V20"
        pose={isSegment4 ? 'hitTheWoah' : 'villainLaugh'}
        mood={isSegment4 ? 'hype' : 'fireRage'}
        irisColor="#06b6d4"
        position={[0, 0, 0]}
      />
      <GroundedShadow position={[0, 0.03, 0]} radius={1.4} opacity={0.42} />

      <EnergyAuraV20
        frame={frame}
        position={[0, 0, 0]}
        color={isSegment4 ? '#f472b6' : '#22d3ee'}
        secondaryColor="#facc15"
        scale={1.15}
      />

      {isSegment4 && (
        <>
          <ModernRobloxCharacter
            outfitPreset="summerNeon"
            headwear="starBeanie"
            primaryColor="#22c55e"
            secondaryColor="#0f172a"
            accentColor="#fde047"
            skinColor="#F2CCA8"
            pose="orangeJustice"
            mood="hype"
            position={[-3.6, 0, -1.6]}
            rotation={[0, 0.3, 0]}
          />
          <ModernRobloxCharacter
            outfitPreset="varsityJacket"
            headwear="cap"
            primaryColor="#a855f7"
            secondaryColor="#1e1b4b"
            accentColor="#38bdf8"
            skinColor="#E8BC96"
            pose="griddyDance"
            mood="hype"
            position={[3.6, 0, -1.6]}
            rotation={[0, -0.3, 0]}
          />
        </>
      )}

      {/* Expanding Fresnel Shockwave Domes & 3D Ballistic Particle Bursts! */}
      <ShockwaveDomeV20 frame={frame} triggerFrame={275} color="#22d3ee" maxRadius={12} />
      <ShockwaveDomeV20 frame={frame} triggerFrame={395} color="#f472b6" maxRadius={13} />
      <ParticleBurstV20 frame={frame} triggerFrame={275} position={[0, 2.6, 0]} count={54} />
      <ParticleBurstV20 frame={frame} triggerFrame={395} position={[0, 2.8, 0]} count={64} />
    </>
  );
};

export const EngineV20Showcase: React.FC = () => {
  const frame = useCurrentFrame();

  const label =
    frame < 120
      ? 'V20 2048PX RETINA FACES'
      : frame < 240
        ? 'GOLDEN PIER + V20 DANCES'
        : frame < 360
          ? 'CYBER RAIN + AURA VFX'
          : 'ENGINE V20 COMPLETE';

  const lensMood =
    frame < 120 ? 'studio' : frame < 240 ? 'golden' : 'cyber';

  return (
    <AbsoluteFill style={{backgroundColor: '#050814'}}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 42, near: 0.05, far: 2500, position: [0, 3.4, 4.5]}}
      >
        <ShowcaseWorldV20 />
      </ThreeCanvas>

      <CinemaLensV20Overlay mood={lensMood} flareIntensity={0.32} />

      {/* Sakuga 3-frame Anime Impact Frame on major power-up drops! */}
      <AnimeImpactFrameV20 triggerFrames={[275, 395]} durationFrames={3} />

      {/* Radial speed lines on impact hits */}
      {((frame >= 278 && frame < 302) || (frame >= 398 && frame < 424)) && (
        <MangaSpeedLines mode="radial" color="#67e8f9" opacity={0.42} />
      )}

      <ChromaticImpactOverlay impactFrames={IMPACT_FRAMES} durationFrames={7} />

      {/* Clean single-line caption indicating active Engine V20 capability */}
      <div
        style={{
          position: 'absolute',
          bottom: '13%',
          left: 36,
          right: 36,
          display: 'flex',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 60,
        }}
      >
        <span
          style={{
            fontFamily: '"Arial Black", "Impact", sans-serif',
            fontSize: 64,
            fontWeight: 900,
            color: '#ffffff',
            WebkitTextStroke: '5px #000000',
            textShadow: '0 8px 0 #000000',
            letterSpacing: 2,
            textAlign: 'center',
          }}
        >
          {label}
        </span>
      </div>
    </AbsoluteFill>
  );
};
