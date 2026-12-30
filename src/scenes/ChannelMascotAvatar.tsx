import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {AuraFlame3D} from '../vfx/WorldVFX3D';

/**
 * 1080x1080 Square Channel Profile Picture featuring the official CHANNEL_MASCOT.
 * Framed cleanly for circular crops on YouTube, TikTok, and Instagram.
 */
export const ChannelMascotAvatar: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 42%, #1e293b 0%, #090d16 68%, #020617 100%)',
      }}
    >
      {/* Subtle golden-emerald radial halo behind the character */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 48%, rgba(250, 204, 21, 0.26) 0%, rgba(56, 189, 248, 0.14) 36%, transparent 66%)',
          pointerEvents: 'none',
        }}
      />

      <ThreeCanvas
        width={1080}
        height={1080}
        shadows
        camera={{fov: 34, near: 0.05, far: 100, position: [0.45, 3.75, 6.9]}}
        onCreated={({camera}) => {
          camera.lookAt(0, 3.65, 0);
        }}
      >
        <StudioEnvironmentIBL preset="dayStudio" />
        {/* Warm golden rim light + crisp key light for avatar pop */}
        <directionalLight position={[4, 7, 5]} intensity={2.1} color="#fff7ed" />
        <directionalLight position={[-4.5, 5, -3]} intensity={1.6} color="#facc15" />
        <pointLight position={[0, 4.2, 3.2]} intensity={8} distance={15} color="#ffffff" />

        {/* Subtle golden aura cleanly behind him */}
        <AuraFlame3D position={[0, 0.4, -1.65]} mode="saiyan" scale={1.05} intensity={0.45} />

        {/* Official Channel Mascot centered in confident hero portrait pose */}
        <ModernRobloxCharacter
          {...CHANNEL_MASCOT_PROPS}
          pose="smugFold"
          mood="smug"
          mouthOpen={0.18}
          headLookAtYaw={-0.12}
          headLookAtPitch={0.04}
          position={[0, 0, 0]}
          rotation={[0, 0.16, 0]}
        />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
