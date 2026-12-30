import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import manifestJson from '../../public/audio/engine_v23_showcase/manifest.json';
import {CinemaPipelineV23} from '../shaders/CinemaPipelineV23';
import {RobloxActorV23} from '../components/RobloxActorV23';
import {
  BackstageSoundstageV23,
  DenseBlenderTownV23,
  DioramaScaleWrapperV23,
  GlossySecretBoardroomV23,
} from '../locations/ViralWorldsV23';
import {ViralCameraV23, type ViralShotV23} from '../camera/ViralCameraV23';
import {
  ViralCaptionsV23,
  type CaptionLineV23,
  type ViralCaptionStyleV23,
} from '../vfx/ViralCaptionsV23';
import {
  CommentCard3D,
  FoundFootageHudV23,
  FreezeCutOverlayV23,
  GlitchTearV23,
} from '../vfx/DiegeticViralUI';
import {AudioDirectorV23} from '../audio/AudioDirectorV23';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {AnimeImpactFrameV20} from '../vfx/CinemaVFXV20';
import type {SFXId} from '../audio/SFXRegistry';

interface ShowcaseManifestV23 {
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  voFile: string;
  lines: Array<{
    id: string;
    speaker: 'hero' | 'director';
    text: string;
    mood: string;
    sfx: string | null;
    startFrame: number;
    endFrame: number;
    words: Array<{word: string; startFrame: number; endFrame: number}>;
    rms: number[];
  }>;
}

const MANIFEST = manifestJson as ShowcaseManifestV23;

export const ENGINE_V23_SHOWCASE_FPS = MANIFEST.fps;
export const ENGINE_V23_SHOWCASE_DURATION = MANIFEST.totalFrames;

function getSpeakerMouth(frame: number, speaker: 'hero' | 'director'): number {
  for (const ln of MANIFEST.lines) {
    if (ln.speaker !== speaker) continue;
    if (frame >= ln.startFrame && frame < ln.endFrame) {
      const idx = frame - ln.startFrame;
      return ln.rms[idx] ?? 0;
    }
  }
  return 0;
}

const Showcase3DStageV23: React.FC = () => {
  const frame = useCurrentFrame();
  const lines = MANIFEST.lines;
  const b1 = lines[1]?.startFrame ?? 140;
  const b2 = lines[2]?.startFrame ?? 280;
  const b3 = lines[3]?.startFrame ?? 420;
  const end = MANIFEST.totalFrames;

  const beat = frame < b1 ? 0 : frame < b2 ? 1 : frame < b3 ? 2 : 3;
  const heroMouth = getSpeakerMouth(frame, 'hero');
  const dirMouth = getSpeakerMouth(frame, 'director');

  const shots: ViralShotV23[] = [
    {
      startFrame: 0,
      endFrame: b1,
      preset: 'lowAngleMenace',
      fromPos: [-2.2, 3.6, 14.4],
      toPos: [1.4, 4.1, 11.8],
      lookAt: [0, 3.6, -4.0],
      fovStart: 62,
      fovEnd: 58,
      roll: -0.02,
    },
    {
      startFrame: b1,
      endFrame: b2,
      preset: 'foregroundFramedHero',
      fromPos: [-2.4, 3.3, 10.6],
      toPos: [1.4, 3.2, 9.2],
      lookAt: [0, 2.9, -0.8],
      fovStart: 60,
      fovEnd: 55,
      roll: 0.02,
    },
    {
      startFrame: b2,
      endFrame: b3,
      preset: 'birdsEyeTwistReveal',
      fromPos: [0.6, 5.2, 8.8],
      toPos: [2.8, 9.2, 11.4],
      lookAt: [0, 2.7, -1.6],
      fovStart: 58,
      fovEnd: 62,
      roll: -0.03,
    },
    {
      startFrame: b3,
      endFrame: end + 10,
      preset: 'overTheShoulderTension',
      fromPos: [-2.4, 3.8, 7.6],
      toPos: [1.8, 3.5, 6.2],
      lookAt: [0, 2.9, -1.6],
      fovStart: 54,
      fovEnd: 48,
      roll: 0,
    },
  ];

  const impactFrames = [8, b1, b2, b3];
  const boomDrop =
    beat === 1
      ? Easing.out(Easing.back(1.4))(
          interpolate(frame, [b1, b1 + 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        )
      : 0;

  return (
    <>
      <ViralCameraV23 frame={frame} fps={60} shots={shots} impactFrames={impactFrames} />

      {/* Full Engine V23 GPU Pipeline: 4x MSAA + GTAO Contact AO + Tuned Bloom + Shallow DoF Bokeh on Studio Beat + Clarity! */}
      <CinemaPipelineV23
        enableAO
        aoIntensity={beat === 3 ? 0.48 : 0.36}
        enableDoF={beat === 1}
        dofFocus={8.4}
        dofAperture={0.00022}
        dofMaxBlur={0.0045}
        bloomStrength={0.24}
        bloomThreshold={1.06}
        saturation={1.16}
        contrast={1.07}
        sharpen={0.25}
        chromatic={impactFrames.some((f) => frame >= f && frame < f + 7) ? 0.0045 : 0.0009}
      />

      {/* BEAT 0: DenseBlenderTownV23 + Wooden Stilts Hero + 3D Articulated Mimics (@GeloStories98 17M look!) */}
      {beat === 0 && (
        <group>
          <DenseBlenderTownV23 frame={frame} />
          <RobloxActorV23
            outfitPreset="streetHoodie"
            headwear="messyNoGlasses"
            primaryColor="#2563eb"
            secondaryColor="#1e293b"
            accentColor="#facc15"
            chestPrint="V23"
            position={[0, 0, 1.4]}
            pose="dramaticGasp"
            mood="shocked"
            mouthOpen={heroMouth}
            woodenStilts
            v23RightProp="icedCoffeeCup"
            impactFrames={[8]}
          />
          <RobloxActorV23
            outfitPreset="cozyCardigan"
            headwear="longWavyHair"
            primaryColor="#ea580c"
            secondaryColor="#1e293b"
            position={[-3.4, 0, -2.2]}
            rotation={[0, 0.32, 0]}
            pose="wave"
            mood="curious"
            woodenStilts
            feminineFace
          />
          <RobloxActorV23
            outfitPreset="executiveSuit"
            headwear="shortQuiff"
            primaryColor="#0f766e"
            secondaryColor="#1e293b"
            position={[3.4, 0, -2.2]}
            rotation={[0, -0.32, 0]}
            pose="dramaticPoint"
            mood="smug"
            woodenStilts
            v23FaceProp="ductTapeMouth"
          />
        </group>
      )}

      {/* BEAT 1: BackstageSoundstageV23 + Boom Mic Drop + 3D Floating Comment Cards + Shallow DoF (@goopie_yt 2.4M look!) */}
      {beat === 1 && (
        <group>
          <BackstageSoundstageV23 frame={frame} boomMicDrop={boomDrop} />
          <RobloxActorV23
            outfitPreset="varsityJacket"
            headwear="backwardsCap"
            primaryColor="#dc2626"
            secondaryColor="#1e293b"
            accentColor="#facc15"
            position={[0, 0, 0.2]}
            pose="boomMicInterrupt"
            mood="angry"
            mouthOpen={dirMouth}
            impactFrames={[b1]}
          />
          <GroundedShadow position={[0, 0.02, 0.2]} radius={1.25} opacity={0.34} />
          {/* Diegetic 3D Floating Social Comment Cards cleanly framed inside 9:16 width! */}
          <CommentCard3D
            frame={frame}
            position={[-2.15, 4.55, -2.0]}
            rotation={[0, 0.2, 0.03]}
            author="@roblox_fan99"
            text="ENGINE V23 IS INSANE!!"
            likes="24.8K"
            scale={0.58}
          />
          <CommentCard3D
            frame={frame}
            position={[2.15, 3.95, -2.2]}
            rotation={[0, -0.2, -0.03]}
            author="@goopie_watcher"
            text="WAIT... FREE HIM NOW!"
            likes="19.4K"
            scale={0.58}
          />
          {/* Foreground Softly Blurred Yellow Studio Crate for True Cinema Depth! */}
          <mesh position={[-3.1, 1.2, 5.4]} rotation={[0.1, 0.4, 0]}>
            <boxGeometry args={[1.4, 1.4, 1.4]} />
            <meshStandardMaterial color="#facc15" roughness={0.6} />
          </mesh>
        </group>
      )}

      {/* BEAT 2: DioramaScaleWrapperV23 — Giant Hero Peering Over Miniature Town Inside a Room (@goopie_yt 10M twist!) */}
      {beat === 2 && (
        <group>
          <BackstageSoundstageV23 frame={frame} boomMicDrop={0} />
          {/* Tabletop Miniature Town Diorama clipped cleanly to the wooden circular plinth! */}
          <DioramaScaleWrapperV23 position={[0, 1.6, -1.2]} scale={0.09} plinthRadius={3.2}>
            <DenseBlenderTownV23 frame={frame} withLighting={false} compactDiorama />
          </DioramaScaleWrapperV23>
          {/* Wooden Table Supporting the Miniature Town */}
          <mesh position={[0, 0.72, -1.2]} castShadow receiveShadow>
            <cylinderGeometry args={[0.9, 1.2, 1.45, 16]} />
            <meshStandardMaterial color="#78350f" roughness={0.68} />
          </mesh>
          {/* Giant Hero Peering Over With Magnifying Glass & 3D Shocked Mimic! */}
          <RobloxActorV23
            outfitPreset="streetHoodie"
            headwear="messyNoGlasses"
            primaryColor="#2563eb"
            secondaryColor="#1e293b"
            accentColor="#facc15"
            chestPrint="V23"
            position={[0, 0, -5.2]}
            scale={1.85}
            pose="giantPeerOver"
            mood="screaming"
            mouthOpen={heroMouth}
            v23RightProp="magnifyingGlass"
            impactFrames={[b2]}
          />
        </group>
      )}

      {/* BEAT 3: GlossySecretBoardroomV23 — Dark Glossy Mahogany Table + Smug Half-Lidded 3D Mimic (@r6rants 9.6M look!) */}
      {beat === 3 && (
        <group>
          <GlossySecretBoardroomV23 frame={frame} />
          <RobloxActorV23
            outfitPreset="mayorTux"
            headwear="goldenCrown"
            primaryColor="#111827"
            secondaryColor="#1e293b"
            accentColor="#facc15"
            position={[0, 0, -4.2]}
            scale={1.12}
            pose="whisperSecret"
            mood="smug"
            mouthOpen={dirMouth}
            v23LeftProp="cookieProp"
            impactFrames={[b3]}
          />
          <RobloxActorV23
            outfitPreset="executiveSuit"
            headwear="shortQuiff"
            primaryColor="#334155"
            position={[-3.3, 0, -3.2]}
            rotation={[0, 0.45, 0]}
            pose="dramaticFreeze"
            mood="sus"
            v23FaceProp="ductTapeMouth"
          />
          <RobloxActorV23
            outfitPreset="executiveSuit"
            headwear="shoulderBob"
            primaryColor="#475569"
            position={[3.3, 0, -3.2]}
            rotation={[0, -0.45, 0]}
            pose="kneelDespair"
            mood="worried"
            feminineFace
          />
        </group>
      )}
    </>
  );
};

export const EngineV23Showcase: React.FC = () => {
  const frame = useCurrentFrame();
  const lines = MANIFEST.lines;
  const b1 = lines[1]?.startFrame ?? 140;
  const b2 = lines[2]?.startFrame ?? 280;
  const b3 = lines[3]?.startFrame ?? 420;

  // Cycle through all 3 viral caption styles across the 4 beats so every style is verified!
  const captionStyle: ViralCaptionStyleV23 =
    frame < b1
      ? 'geloHighlight'
      : frame < b2
        ? 'goopiePop'
        : frame < b3
          ? 'r6UpperCaps'
          : 'goopiePop';

  const captionLines: CaptionLineV23[] = lines.map((l) => ({
    id: l.id,
    text: l.text,
    startFrame: l.startFrame,
    endFrame: l.endFrame,
    words: l.words,
  }));

  const sfxCues = lines
    .filter((l) => Boolean(l.sfx))
    .map((l) => ({id: l.sfx as SFXId, frame: l.startFrame, volume: 0.85}));

  return (
    <AbsoluteFill style={{backgroundColor: '#0b101b'}}>
      <AudioDirectorV23
        totalFrames={MANIFEST.totalFrames}
        voSrc={MANIFEST.voFile}
        bgmSrc="audio/gf_goggins/bgm_dreamcore.mp3"
        bgmBaseVolume={0.2}
        bgmDuckVolume={0.1}
        speechWindows={lines.map((l) => ({startFrame: l.startFrame, endFrame: l.endFrame}))}
        bgmMuteDrops={[{startFrame: b1, endFrame: b1 + 24}]}
        cutFrames={[b1, b2, b3]}
        sfxCues={sfxCues}
      />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 58, near: 0.05, far: 1000, position: [-2.2, 2.5, 11.4]}}
      >
        <Showcase3DStageV23 />
      </ThreeCanvas>

      {/* Subtle Corner HUD + Seamless Loop Glitch */}
      <FoundFootageHudV23
        frame={frame}
        fps={60}
        badgeText={frame >= b2 ? 'ENGINE V23' : 'LIVE 60FPS'}
        alertMode={frame >= b1 && frame < b2}
        showScanlines={false}
      />
      <GlitchTearV23
        frame={frame}
        active={
          [b1, b2, b3].some((cf) => frame >= cf && frame < cf + 6) ||
          frame >= MANIFEST.totalFrames - 8
        }
      />
      <FreezeCutOverlayV23 active={frame >= b1 && frame < b1 + 14} label="CUT!" />

      {frame >= b2 && frame < b3 && (
        <MangaSpeedLines mode="radial" color="#fef08a" opacity={0.28} />
      )}
      <AnimeImpactFrameV20 triggerFrames={[b2, b3]} durationFrames={2} />

      <ViralCaptionsV23 lines={captionLines} stylePreset={captionStyle} topPx={135} />
    </AbsoluteFill>
  );
};
