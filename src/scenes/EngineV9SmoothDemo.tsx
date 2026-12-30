import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {AnimatedActor, type ActorKeyframe} from '../animation/AnimatedActor';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {CinemaAtmosphere} from '../lighting/CinemaAtmosphere';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {useRobloxPBRSurface} from '../materials/PBRSurfacePack';
import {FootstepDustPuffs, LivingAmbientLayer} from '../locations/LivingAmbientLayer';
import {LensPolishOverlay} from '../vfx/LensPolishOverlay';
import {evalEyeLeadHeadFollow} from '../animation/smoothMotion';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {GroundedShadow} from '../lighting/StudioVisualPolish';

export const ENGINE_V9_DEMO_DURATION = 180; // 3.0s @ 60 FPS

const SmoothDemoStage: React.FC = () => {
  const asphaltPBR = useRobloxPBRSurface('wetAsphalt', '#29303d', 4, 8);
  const sidewalkPBR = useRobloxPBRSurface('studPlastic', '#cbd5e1', 3, 10);
  const brickRedPBR = useRobloxPBRSurface('brickWall', '#b84b39', 3, 5);
  const brickBluePBR = useRobloxPBRSurface('brickWall', '#3b6ea5', 3, 5);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} receiveShadow>
        <planeGeometry args={[14, 40]} />
        <meshStandardMaterial {...asphaltPBR} />
      </mesh>
      {[-14, -10, -6, -2, 2, 6].map((z, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, z]}>
          <planeGeometry args={[0.28, 2.0]} />
          <meshStandardMaterial color="#facc15" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[-7.5, 0.14, -4]} receiveShadow>
        <boxGeometry args={[5, 0.28, 40]} />
        <meshStandardMaterial {...sidewalkPBR} />
      </mesh>
      <mesh position={[7.5, 0.14, -4]} receiveShadow>
        <boxGeometry args={[5, 0.28, 40]} />
        <meshStandardMaterial {...sidewalkPBR} />
      </mesh>
      <mesh position={[-9.8, 5.5, -10]}>
        <boxGeometry args={[5.4, 11, 8]} />
        <meshStandardMaterial {...brickRedPBR} />
      </mesh>
      <mesh position={[9.8, 6.0, -11]}>
        <boxGeometry args={[5.4, 12, 8]} />
        <meshStandardMaterial {...brickBluePBR} />
      </mesh>
    </group>
  );
};

/**
 * Engine V9 Ultra-Smooth Animation Showcase (`180` frames / `3.0s` @ `60 FPS`, `1080x1920`).
 * - Frames 0-68: Curved Catmull-Rom S-walk with Zero-Foot-Slide Gait + Damped Camera
 * - Frames 68-118: Anticipation Crouch -> Stretched High Jump -> Spring Landing Squash + Follow-Through
 * - Frames 118-180: Quaternion SLERP Pose Blend + Eye-Leads-Head Gaze Snap
 */
export const EngineV9SmoothDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const keyframes: ActorKeyframe[] = useMemo(
    () => [
      {
        frame: 0,
        position: [-2.4, 0, -5.5],
        rotation: [0, 0.38, 0],
        pose: 'walk',
        liveFaceMood: 'happy',
        ease: 'linear',
      },
      {
        frame: 34,
        position: [1.4, 0, -2.2],
        rotation: [0, -0.28, 0],
        pose: 'walk',
        liveFaceMood: 'smug',
        ease: 'easeInOut',
      },
      {
        frame: 68,
        position: [-0.8, 0, 0.4],
        rotation: [0, 0.12, 0],
        pose: 'walk',
        liveFaceMood: 'smug',
        ease: 'easeInOut',
      },
      {
        frame: 112,
        position: [0.3, 0, 1.2],
        rotation: [0, 0, 0],
        pose: 'superheroFly',
        jumpArcHeight: 4.2,
        liveFaceMood: 'shocked',
        blendFrames: 10,
        ease: 'easeInOut',
      },
      {
        frame: 124,
        position: [0.3, 0, 1.2],
        rotation: [0, 0, 0],
        pose: 'heroLand',
        liveFaceMood: 'smug',
        blendFrames: 10,
        ease: 'easeOut',
      },
      {
        frame: 146,
        position: [0.3, 0, 1.2],
        rotation: [0, 0.08, 0],
        pose: 'fingerGuns',
        liveFaceMood: 'happy',
        blendFrames: 14,
        ease: 'easeOut',
      },
    ],
    [],
  );

  const shots: CinemaShotCue[] = useMemo(
    () => [
      {
        id: 'v9_walk_jump',
        preset: 'trackingSideScroll',
        startFrame: 0,
        endFrame: 128,
        target: (f) => {
          if (f < 68) {
            const t = f / 68;
            return [-2.0 + t * 1.4, 2.7, -4.5 + t * 4.8];
          }
          const jt = Math.min(1, (f - 68) / 44);
          const arcY = 4 * 4.2 * jt * (1 - jt);
          return [0.1, 2.8 + arcY * 0.65, 1.0];
        },
        distanceScale: 1.48,
      },
      {
        id: 'v9_gaze_close',
        preset: 'dollyZoom',
        startFrame: 128,
        endFrame: 180,
        target: [0.3, 3.25, 1.2],
        distanceScale: 1.08,
      },
    ],
    [],
  );

  const isGazeBeat = frame >= 128;
  const gazeElapsed = Math.max(0, (frame - 134) / 60);
  const gazeState = evalEyeLeadHeadFollow(0.32, 0.06, gazeElapsed);

  const statusLabel =
    frame < 68
      ? 'ENGINE V9 • SPLINE + ZERO-SLIDE GAIT'
      : frame < 124
        ? 'ENGINE V9 • ANTICIPATION + SQUASH & STRETCH'
        : 'ENGINE V9 • SLERP + EYE-LEADS-HEAD GAZE';

  return (
    <AbsoluteFill style={{backgroundColor: '#87cefa'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 45, near: 0.03, far: 1500, position: [0, 3.5, 12]}}
      >
        <CinemaCameraRig shots={shots} smoothDamping dampingFrames={9} />
        <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts />
        <StudioEnvironmentIBL preset="dayStudio" />

        <SmoothDemoStage />
        <LivingAmbientLayer preset="sunnyTown" />

        {!isGazeBeat ? (
          <AnimatedActor
            outfit="Street_Hoodie_Green"
            hair="Black_Messy_Anime"
            skinColor="#F2CCA8"
            useLiveFace
            smoothPhysics
            splinePath
            autoAnticipation
            zeroSlideGait
            floorY={0}
            keyframes={keyframes}
          />
        ) : (
          <group>
            <RobloxSeedCharacter
              outfit="Street_Hoodie_Green"
              hair="Black_Messy_Anime"
              skinColor="#F2CCA8"
              pose="fingerGuns"
              blendFromPose="heroLand"
              blendAlpha={Math.min(1, (frame - 128) / 16)}
              position={[0.3, 0, 1.2]}
              useLiveFace
              liveFaceMood="happy"
              smoothPhysics
              gazeTarget={{yaw: 0.32, pitch: 0.06, elapsedSec: gazeElapsed}}
              eyeLook={gazeState.eyeLook}
            />
            <GroundedShadow position={[0.3, 0, 1.2]} radius={1.25} />
          </group>
        )}

        <FootstepDustPuffs
          position={[0.3, 0, 1.2]}
          triggerFrames={[112]}
          scale={1.35}
        />
      </ThreeCanvas>

      <LensPolishOverlay preset="warmSun" sunPosPct={[78, 16]} intensity={0.85} />

      <div
        style={{
          position: 'absolute',
          top: 96,
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '14px 28px',
          borderRadius: 999,
          background: 'rgba(15, 23, 42, 0.86)',
          border: '2px solid #38bdf8',
          color: '#f8fafc',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontWeight: 900,
          fontSize: 28,
          letterSpacing: 1.0,
          boxShadow: '0 10px 26px rgba(0,0,0,0.3)',
          whiteSpace: 'nowrap',
        }}
      >
        {statusLabel}
      </div>
    </AbsoluteFill>
  );
};
