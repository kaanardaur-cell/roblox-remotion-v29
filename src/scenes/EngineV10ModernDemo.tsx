import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {AnimatedActor, type ActorKeyframe} from '../animation/AnimatedActor';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {CHANNEL_MASCOT_ACTOR_PROPS, CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernSuburbanTown} from '../locations/ModernSuburbanTown';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {LensPolishOverlay} from '../vfx/LensPolishOverlay';
import vo01Rms from '../data/vo_01_rms.json';

export const ENGINE_V10_DEMO_DURATION = 180; // 3.0s @ 60 FPS

/**
 * Engine V10 Modern Stylized Roblox Avatar & Cozy Suburban World Showcase (`180` frames / `3.0s` @ `60 FPS`).
 * - Beat 1 (0-89, Day): Blue star-beanie + "in this town!" hoodie hero walking smoothly (`zeroSlideGait`)
 *   and laughing (`^ ^` face) in ModernSuburbanTown (day) with real directional ground shadows!
 * - Beat 2 (90-179, Night): Cozy starry night suburban street with glowing house silhouettes, streetlamps,
 *   hero + executiveSuit rival, Eye-Leads-Head gaze turn & RMS talking lip-sync!
 */
export const EngineV10ModernDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const isNight = frame >= 90;
  const rmsArr = vo01Rms.rmsPerFrame;
  const mouthOpen = rmsArr[frame % rmsArr.length] ?? 0;

  const dayKeyframes: ActorKeyframe[] = useMemo(
    () => [
      {
        frame: 0,
        position: [-1.4, 0, -2.5],
        rotation: [0, 0.25, 0],
        pose: 'walk',
        ease: 'linear',
      },
      {
        frame: 44,
        position: [0.0, 0, 0.2],
        rotation: [0, 0.02, 0],
        pose: 'cheerBounce',
        blendFrames: 10,
        ease: 'easeOut',
      },
      {
        frame: 89,
        position: [0.0, 0, 0.4],
        rotation: [0, 0, 0],
        pose: 'wave',
        blendFrames: 10,
        ease: 'easeInOut',
      },
    ],
    [],
  );

  const shots: CinemaShotCue[] = useMemo(
    () => [
      {
        id: 'v10_day',
        preset: 'modernFraming',
        startFrame: 0,
        endFrame: 90,
        target: [0, 2.25, 0.1],
        distanceScale: 1.12,
      },
      {
        id: 'v10_night',
        preset: 'modernFraming',
        startFrame: 90,
        endFrame: 180,
        target: [0, 2.3, 0.0],
        distanceScale: 1.32,
      },
    ],
    [],
  );

  const gazeElapsed = Math.max(0, (frame - 110) / 60);

  return (
    <AbsoluteFill style={{backgroundColor: isNight ? '#111833' : '#8ecae6'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 44, near: 0.03, far: 1500, position: [0, 3.6, 12]}}
      >
        <CinemaCameraRig shots={shots} smoothDamping dampingFrames={8} />
        <StudioEnvironmentIBL preset={isNight ? 'neonNight' : 'dayStudio'} />
        <ModernSuburbanTown mood={isNight ? 'night' : 'day'} enableRealShadows />

        {!isNight ? (
          <AnimatedActor
            outfit="Street_Hoodie_Green"
            {...CHANNEL_MASCOT_ACTOR_PROPS}
            modernMood="chill"
            mouthOpen={frame >= 55 ? 0.45 : 0}
            smoothPhysics
            splinePath
            zeroSlideGait
            showContactShadow={false}
            floorY={0}
            keyframes={dayKeyframes}
          />
        ) : (
          <group>
            {/* Official Channel Mascot (Camel Coat + Black Turtleneck + Dark Round Sunglasses) */}
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              pose="fingerGuns"
              position={[-1.45, 0, 0.35]}
              rotation={[0, 0.2, 0]}
              mood="chill"
              mouthOpen={mouthOpen}
              speechGestures
              smoothPhysics
              gazeTarget={{yaw: 0.3, pitch: 0.04, elapsedSec: gazeElapsed}}
            />

            {/* Niche Streetwear Companion (Olive Bucket Hat + Cozy Cardigan) */}
            <ModernRobloxCharacter
              outfitPreset="cozyCardigan"
              headwear="bucketHat"
              primaryColor="#4d6b53"
              secondaryColor="#1f2937"
              accentColor="#d97706"
              pose="smugFold"
              position={[1.55, 0, -0.1]}
              rotation={[0, -0.28, 0]}
              mood="smug"
              smoothPhysics
            />
          </group>
        )}
      </ThreeCanvas>

      <LensPolishOverlay
        preset={isNight ? 'subtleFilm' : 'warmSun'}
        sunPosPct={isNight ? [76, 16] : [80, 14]}
        intensity={isNight ? 0.55 : 0.72}
      />

      <div
        style={{
          position: 'absolute',
          top: 96,
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '13px 28px',
          borderRadius: 999,
          background: isNight ? 'rgba(15, 23, 42, 0.86)' : 'rgba(255, 255, 255, 0.88)',
          border: isNight ? '2px solid #60a5fa' : '2px solid #2563eb',
          color: isNight ? '#f8fafc' : '#0f172a',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontWeight: 900,
          fontSize: 28,
          letterSpacing: 1.0,
          boxShadow: '0 10px 26px rgba(0,0,0,0.28)',
          whiteSpace: 'nowrap',
        }}
      >
        {isNight ? 'ENGINE V10 • MODERN NIGHT SUBURB' : 'ENGINE V10 • MODERN BEVELED AVATAR'}
      </div>
    </AbsoluteFill>
  );
};
