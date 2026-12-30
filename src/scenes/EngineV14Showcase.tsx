import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {CinemaLookOverlayV13} from '../locations/ArtisticWorldAssetsV13';
import {
  SUBURBAN_TOWN_V14_OBSTACLES,
  SuburbanTownV14,
} from '../locations/SuburbanTownV14';
import {
  computeLookAtAngles,
  evalAutoCrossfade,
  evalCharacterPath,
  type PathWaypointV14,
} from '../animation/LocomotionEngineV14';
import {
  resolveTrajectoryCollisions,
} from '../physics/CollisionEngineV14';
import {
  CollisionImpactStarVFX3D,
  FootstepDustVFX3D,
} from '../vfx/GroundAndImpactVFX3D';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';

export const ENGINE_V14_SHOWCASE_DURATION = 480; // 8.0s @ 60 FPS

const MASCOT_PATH: PathWaypointV14[] = [
  {frame: 0, pos: [-3.6, 2.2], facingYaw: Math.PI / 2},
  {frame: 215, pos: [0.35, 2.2], easing: 'linear'}, // walks toward center -> collides with Berk!
  {frame: 265, pos: [-1.45, 2.2], facingYaw: Math.PI / 2}, // steps back cleanly
  {frame: 480, pos: [-1.45, 2.2], facingYaw: 0.72},
];

const BERK_PATH: PathWaypointV14[] = [
  {frame: 0, pos: [4.2, 2.2], facingYaw: -Math.PI / 2},
  {frame: 215, pos: [-0.35, 2.2], easing: 'linear'}, // jogs toward center -> collides with Mascot!
  {frame: 265, pos: [1.45, 2.2], facingYaw: -Math.PI / 2}, // bounces back cleanly
  {frame: 480, pos: [1.45, 2.2], facingYaw: -0.72},
];

const BUMP_FRAME = 205;

export const EngineV14Showcase: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // 1. Evaluate deterministic zero-slide locomotion paths
  const mascotLoc = evalCharacterPath(MASCOT_PATH, frame, fps);
  const berkLoc = evalCharacterPath(BERK_PATH, frame, fps);

  // 2. Resolve deterministic ANTI-TUNNELING collisions (face-to-face bump, ZERO pass-through!)
  const col = resolveTrajectoryCollisions(
    (f) => {
      const m = evalCharacterPath(MASCOT_PATH, f, fps);
      const b = evalCharacterPath(BERK_PATH, f, fps);
      return [
        {id: 'mascot', pos: [m.x, m.z], radius: 0.94, mass: 1.1},
        {id: 'berk', pos: [b.x, b.z], radius: 0.94, mass: 1.0},
      ];
    },
    SUBURBAN_TOWN_V14_OBSTACLES,
    0,
    frame,
    3,
  );

  const mCol = col.byId.mascot;
  const bCol = col.byId.berk;

  // 3. Collision reaction window (bumpRecoil + impact star VFX)
  const inBumpWindow = frame >= BUMP_FRAME && frame < BUMP_FRAME + 36;
  const bumpImpactProgress =
    frame >= BUMP_FRAME && frame < BUMP_FRAME + 22 ? (frame - BUMP_FRAME) / 22 : 0;

  // 4. Natural Auto-LookAt so characters lock eyes after colliding!
  const postBump = frame >= BUMP_FRAME + 36;
  const mascotLook = postBump
    ? computeLookAtAngles(mCol.position, mascotLoc.facingYaw, [bCol.x, 3.4, bCol.z])
    : {headLookAtYaw: 0, headLookAtPitch: 0, eyeLook: [0, 0] as [number, number]};
  const berkLook = postBump
    ? computeLookAtAngles(bCol.position, berkLoc.facingYaw, [mCol.x, 3.4, mCol.z])
    : {headLookAtYaw: 0, headLookAtPitch: 0, eyeLook: [0, 0] as [number, number]};

  const mascotFade = evalAutoCrossfade('bumpRecoil', BUMP_FRAME + 36, frame, 12);
  const berkFade = evalAutoCrossfade('bumpRecoil', BUMP_FRAME + 36, frame, 12);

  const cameraShots: CinemaShotCue[] = useMemo(
    () => [
      // Shot 1 (0..90): Crisp Detached-House Neighborhood Showcase (zero fog washout!)
      {
        id: 'v14_wide_suburb',
        preset: 'modernFraming',
        startFrame: 0,
        endFrame: 95,
        target: [0, 3.8, -6],
        frameTargets: [
          {pos: [-6.5, 3.8, -2], width: 4, height: 8.5},
          {pos: [6.5, 3.8, -2], width: 4, height: 8.5},
        ],
        distanceScale: 1.04,
      },
      // Shot 2 (95..190): Zero-Slide Locomotion + Footstep Dust!
      {
        id: 'v14_locomotion',
        preset: 'modernFraming',
        startFrame: 95,
        endFrame: 190,
        target: [0, 2.7, 2.2],
        frameTargets: [
          {pos: [-3.2, 2.6, 2.2], width: 2.2, height: 5.2},
          {pos: [3.2, 2.6, 2.2], width: 2.2, height: 5.2},
        ],
        distanceScale: 1.06,
      },
      // Shot 3 (190..280): Collision Impact Moment (Zero Interpenetration + Bump Recoil!)
      {
        id: 'v14_collision',
        preset: 'modernFraming',
        startFrame: 190,
        endFrame: 280,
        target: [0, 2.7, 2.2],
        frameTargets: [
          {pos: [-1.4, 2.7, 2.2], width: 2.2, height: 5.0},
          {pos: [1.4, 2.7, 2.2], width: 2.2, height: 5.0},
        ],
        distanceScale: 1.02,
      },
      // Shot 4 (280..480): Post-Collision Auto-LookAt!
      {
        id: 'v14_lookat',
        preset: 'modernFraming',
        startFrame: 280,
        endFrame: 480,
        target: [0, 2.9, 2.2],
        frameTargets: [
          {pos: [-1.5, 2.9, 2.2], width: 2.2, height: 4.8},
          {pos: [1.5, 2.9, 2.2], width: 2.2, height: 4.8},
        ],
        distanceScale: 1.02,
      },
    ],
    [],
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#020617'}}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 42, near: 0.03, far: 2500, position: [0, 4.5, 14]}}
      >
        <CinemaCameraRig shots={cameraShots} impactFrames={[BUMP_FRAME]} />
        <SuburbanTownV14 frame={frame} mood="goldenDay" lightingPreset="goldenDay" />

        {/* Channel Mascot with Zero-Slide Gait + Collision Separation + Auto LookAt */}
        <GroundedShadow position={mCol.position} />
        <ModernRobloxCharacter
          {...CHANNEL_MASCOT_PROPS}
          position={mCol.position}
          rotation={[0, mascotLoc.facingYaw, 0]}
          pose={inBumpWindow ? 'bumpRecoil' : mascotLoc.autoPose}
          phaseOffset={inBumpWindow ? -BUMP_FRAME / 60 : 0}
          blendFromPose={mascotFade.blendFromPose}
          blendAlpha={mascotFade.blendAlpha}
          autoGaitDistance={inBumpWindow ? undefined : mascotLoc.autoGaitDistance}
          autoGaitSpeed={mascotLoc.autoGaitSpeed}
          headLookAtYaw={mascotLook.headLookAtYaw}
          headLookAtPitch={mascotLook.headLookAtPitch}
          eyeLook={mascotLook.eyeLook}
          mood={inBumpWindow ? 'shocked' : 'deadpan'}
        />
        <FootstepDustVFX3D
          position={mCol.position}
          facingYaw={mascotLoc.facingYaw}
          speed={inBumpWindow ? 0 : mascotLoc.speed}
          frame={frame}
        />

        {/* Neighbor Berk with Zero-Slide Gait + Collision Separation + Auto LookAt */}
        <GroundedShadow position={bCol.position} />
        <ModernRobloxCharacter
          outfitPreset="varsityJacket"
          headwear="starBeanie"
          primaryColor="#2563eb"
          secondaryColor="#1e293b"
          accentColor="#facc15"
          position={bCol.position}
          rotation={[0, berkLoc.facingYaw, 0]}
          pose={inBumpWindow ? 'bumpRecoil' : berkLoc.autoPose}
          phaseOffset={inBumpWindow ? -BUMP_FRAME / 60 : 0.3}
          blendFromPose={berkFade.blendFromPose}
          blendAlpha={berkFade.blendAlpha}
          autoGaitDistance={inBumpWindow ? undefined : berkLoc.autoGaitDistance}
          autoGaitSpeed={berkLoc.autoGaitSpeed}
          headLookAtYaw={berkLook.headLookAtYaw}
          headLookAtPitch={berkLook.headLookAtPitch}
          eyeLook={berkLook.eyeLook}
          mood={inBumpWindow ? 'shocked' : 'happy'}
        />
        <FootstepDustVFX3D
          position={bCol.position}
          facingYaw={berkLoc.facingYaw}
          speed={inBumpWindow ? 0 : berkLoc.speed}
          frame={frame + 12}
        />

        {/* Collision Impact Star & Shockwave right at exact Contact Point! */}
        {bumpImpactProgress > 0 && (
          <CollisionImpactStarVFX3D
            contactPoint={mCol.contactPoint ?? [0, 2.2]}
            progress={bumpImpactProgress}
          />
        )}
      </ThreeCanvas>

      <CinemaLookOverlayV13 mood="goldenDay" />

      {/* Clean Diagnostic Engine V14 Badge */}
      <div
        style={{
          position: 'absolute',
          top: '6%',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          border: '3px solid #38bdf8',
          borderRadius: 16,
          padding: '10px 24px',
          color: '#ffffff',
          fontFamily: '"Arial Black", "Montserrat", sans-serif',
          fontSize: 26,
          fontWeight: 900,
          whiteSpace: 'nowrap',
        }}
      >
        ENGINE V14:{' '}
        <span style={{color: '#fde047'}}>
          {frame < 95
            ? 'MÜSTAKİL EVLER'
            : frame < 190
              ? 'SIFIR KAYMALI YÜRÜYÜŞ'
              : frame < 280
                ? 'ÇARPIŞMA FİZİĞİ'
                : 'OTOMATİK BAKIŞ (LOOK-AT)'}
        </span>
      </div>
    </AbsoluteFill>
  );
};
