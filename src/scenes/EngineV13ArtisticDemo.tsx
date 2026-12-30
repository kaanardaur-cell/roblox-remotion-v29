import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {ArtisticCinemaLightingV13} from '../lighting/ArtisticCinemaLightingV13';
import {
  getAsphaltRoadTexture,
  getCobblestoneTexture,
} from '../lighting/ProceduralArtMaterialsV13';
import {ArtisticSkyDomeV13} from '../locations/ArtisticSkyDomeV13';
import {
  ArtisticBuilding3D,
  ArtisticPlazaBench3D,
  ArtisticStreetLamp3D,
  ArtisticTree3D,
  CinemaLookOverlayV13,
} from '../locations/ArtisticWorldAssetsV13';
import {TurkishTeaGlassMeta3D} from '../props/CreatorMetaProps3D';

export const ENGINE_V13_DEMO_DURATION = 240; // 4.0s @ 60 FPS

const DemoCameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();

  let pos: [number, number, number] = [0, 3.0, 9.2];
  let look: [number, number, number] = [0, 2.3, 0];
  let fov = 40;

  if (frame < 60) {
    // 0..60f: Close-up showcase of compact, ultra-rounded V13 Mascot + feathered shadow!
    const p = Easing.inOut(Easing.sin)(frame / 60);
    pos = [interpolate(p, [0, 1], [-1.4, 1.4]), 2.65, interpolate(p, [0, 1], [6.4, 6.8])];
    look = [0, 2.35, 0];
    fov = 38;
  } else if (frame < 120) {
    // 60..120f: Sweeping Golden-Hour Artistic Town Plaza reveal!
    const p = Easing.inOut(Easing.cubic)((frame - 60) / 60);
    pos = [interpolate(p, [0, 1], [-3.8, 3.6]), interpolate(p, [0, 1], [3.6, 5.2]), interpolate(p, [0, 1], [11.5, 14.5])];
    look = [0, 2.8, -4.5];
    fov = 44;
  } else {
    // 120..240f: Artistic Neon Phonk Night Look-Dev Sweep!
    const p = (frame - 120) / 120;
    const ang = -0.35 + p * 0.72;
    pos = [Math.sin(ang) * 10.2, 2.85 + Math.sin(p * Math.PI) * 0.8, Math.cos(ang) * 10.2];
    look = [0, 2.4, -2.0];
    fov = 42;
  }

  useLayoutEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = fov;
    persp.near = 0.03;
    persp.far = 2500;
    persp.position.set(pos[0], pos[1], pos[2]);
    persp.lookAt(look[0], look[1], look[2]);
    persp.updateProjectionMatrix();
  }, [camera, pos[0], pos[1], pos[2], look[0], look[1], look[2], fov]);

  return null;
};

const ArtisticV13World: React.FC<{isNight: boolean}> = ({isNight}) => {
  const cobbleTex = useMemo(() => getCobblestoneTexture(7, 7, isNight ? '#475569' : '#efe7db'), [isNight]);
  const asphaltTex = useMemo(() => getAsphaltRoadTexture(3, 8, isNight), [isNight]);

  return (
    <>
      <DemoCameraRig />
      <ArtisticCinemaLightingV13 preset={isNight ? 'neonPhonkNight' : 'goldenDay'} />
      <ArtisticSkyDomeV13 mood={isNight ? 'neonPhonkNight' : 'goldenDay'} />

      {/* Textured Painterly Cobblestone Plaza + Stylized Asphalt Avenue */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[85, 85]} />
        <meshStandardMaterial color={isNight ? '#1e293b' : '#86efac'} roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]} receiveShadow>
        <planeGeometry args={[28, 34]} />
        <meshStandardMaterial map={cobbleTex} roughness={isNight ? 0.35 : 0.78} metalness={isNight ? 0.25 : 0.02} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -11]} receiveShadow>
        <planeGeometry args={[12, 34]} />
        <meshStandardMaterial map={asphaltTex} roughness={isNight ? 0.22 : 0.85} metalness={isNight ? 0.35 : 0.04} />
      </mesh>

      {/* Handcrafted Artistic Town Buildings with Textured Plaster, Balconies & Flower Boxes */}
      <ArtisticBuilding3D
        position={[-11.2, 0, -8]}
        rotation={[0, 0.38, 0]}
        width={8.5}
        height={13}
        wallColor={isNight ? '#312e81' : '#fde6c8'}
        trimColor={isNight ? '#a855f7' : '#c2410c'}
        awningColor={isNight ? '#ec4899' : '#e11d48'}
        isNight={isNight}
      />
      <ArtisticBuilding3D
        position={[11.2, 0, -8]}
        rotation={[0, -0.38, 0]}
        width={8.5}
        height={15}
        wallColor={isNight ? '#1e1b4b' : '#dbeafe'}
        trimColor={isNight ? '#38bdf8' : '#1d4ed8'}
        awningColor={isNight ? '#06b6d4' : '#f59e0b'}
        isNight={isNight}
      />
      <ArtisticBuilding3D
        position={[0, 0, -21]}
        width={11.5}
        height={18}
        wallColor={isNight ? '#3b0764' : '#fce7f3'}
        trimColor={isNight ? '#f472b6' : '#be185d'}
        awningColor={isNight ? '#facc15' : '#10b981'}
        isNight={isNight}
      />

      {/* Organic Multi-Cluster Trees & Curved Glowing Streetlamps */}
      <ArtisticTree3D
        position={[-6.8, 0, -3.5]}
        scale={1.05}
        foliageTop={isNight ? '#a855f7' : '#4ade80'}
        foliageMid={isNight ? '#7e22ce' : '#22c55e'}
        foliageDeep={isNight ? '#3b0764' : '#15803d'}
      />
      <ArtisticTree3D
        position={[6.8, 0, -3.5]}
        scale={1.1}
        foliageTop={isNight ? '#38bdf8' : '#86efac'}
        foliageMid={isNight ? '#0284c7' : '#22c55e'}
        foliageDeep={isNight ? '#1e3a8a' : '#15803d'}
      />
      <ArtisticStreetLamp3D position={[-4.5, 0, -5.2]} rotation={[0, 0.3, 0]} isNight={isNight} glowColor={isNight ? '#e879f9' : '#fde68a'} />
      <ArtisticStreetLamp3D position={[4.5, 0, -5.2]} rotation={[0, Math.PI - 0.3, 0]} isNight={isNight} glowColor={isNight ? '#38bdf8' : '#fde68a'} />
      <ArtisticPlazaBench3D position={[-4.2, 0, 0.8]} rotation={[0, 0.45, 0]} />

      {/* Official Channel Mascot — Compact, Ultra-Rounded Engine V13 with Feathered Gaussian Shadow! */}
      <GroundedShadow position={[0, 0, 0]} radius={1.2} opacity={0.44} />
      <ModernRobloxCharacter
        {...CHANNEL_MASCOT_PROPS}
        position={[0, 0, 0]}
        pose={isNight ? 'countCashBounceV12' : 'penthouseSipBossV12'}
        mood={isNight ? 'sigmaMewing' : 'chill'}
        smoothPhysics
        autoBlink
        boneProps={!isNight ? {rightHand: <TurkishTeaGlassMeta3D scale={1.1} />} : undefined}
        rightHandGrip={!isNight ? 'uprightCup' : 'none'}
      />

      {/* 2 Charming V13 Supporting Townsfolk with Soft Blush & Rounded Limbs */}
      <GroundedShadow position={[-2.9, 0, -1.8]} radius={1.1} opacity={0.38} />
      <ModernRobloxCharacter
        outfitPreset="streetHoodie"
        headwear="headphonesQuiff"
        primaryColor="#f472b6"
        secondaryColor="#1e293b"
        accentColor="#fef08a"
        position={[-2.9, 0, -1.8]}
        rotation={[0, 0.42, 0]}
        pose="wave"
        mood="happy"
        smoothPhysics
        autoBlink
      />
      <GroundedShadow position={[2.9, 0, -1.6]} radius={1.1} opacity={0.38} />
      <ModernRobloxCharacter
        outfitPreset="varsityJacket"
        headwear="starBeanie"
        primaryColor="#38bdf8"
        secondaryColor="#0f172a"
        accentColor="#facc15"
        position={[2.9, 0, -1.6]}
        rotation={[0, -0.45, 0]}
        pose="crowdCheer"
        mood="happy"
        smoothPhysics
        autoBlink
      />
    </>
  );
};

export const EngineV13ArtisticDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const isNight = frame >= 120;

  return (
    <AbsoluteFill style={{backgroundColor: isNight ? '#09061a' : '#2563eb'}}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 40, near: 0.03, far: 2500, position: [-1.4, 2.65, 6.4]}}
      >
        <ArtisticV13World isNight={isNight} />
      </ThreeCanvas>

      <CinemaLookOverlayV13 mood={isNight ? 'neonPhonkNight' : 'goldenDay'} />

      {/* Clean Showcase Label Pill */}
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 50,
        }}
      >
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.82)',
            border: `3px solid ${isNight ? '#e879f9' : '#facc15'}`,
            borderRadius: 999,
            padding: '10px 28px',
            fontFamily: '"Arial Black", sans-serif',
            fontSize: 28,
            color: '#ffffff',
            letterSpacing: 1.4,
            boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
          }}
        >
          {isNight ? 'ENGINE V13 • NEON NIGHT LOOK-DEV' : 'ENGINE V13 • ARTISTIC GOLDEN DAY'}
        </div>
      </div>
    </AbsoluteFill>
  );
};
