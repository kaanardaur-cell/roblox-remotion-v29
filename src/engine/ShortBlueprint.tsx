import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {AnimatedActor, type ActorKeyframe} from '../animation/AnimatedActor';
import {CinemaCameraRig, CinematicLetterbox, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {CameraTransitionFX, type CameraTransitionType} from '../camera/CameraTransitionFX';
import {CinemaLighting, type CinemaLightingPreset} from '../lighting/CinemaLighting';
import {CinemaAtmosphere, type CinemaAtmospherePreset} from '../lighting/CinemaAtmosphere';
import {StudioEnvironmentIBL, type StudioIBLPreset} from '../lighting/StudioVisualPolish';
import type {SocketAttachmentSpec} from '../components/SocketAttachments';
import {AudioDirector, type AudioDirectorManifest} from '../audio/AudioDirector';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import type {HairId, OutfitId} from '../assets/catalog';
import type {CharacterArchetypeId} from '../components/ProceduralCharacterPresets';
import type {ModernHeadwearPreset, ModernOutfitPreset} from '../components/ModernRobloxCharacter';
import type {ViralPropId} from '../props/ViralProps3D';
import {
  CloudHeaven,
  CourtroomStage,
  CrowdSpawner,
  CyberpunkNeonAlley,
  GroceryStore,
  JailCell,
  LuxuryMansion,
  ModernSuburbanTown,
  SchoolClassroom,
  SkyscraperRooftop,
  VolcanoArena,
  LivingAmbientLayer,
  type CrowdBehavior,
  type LivingAmbientPreset,
} from '../locations';
import {
  LensPolishOverlay,
  MoodColorGrade,
  WeatherSystem3D,
  type LensPolishPreset,
  type MoodGradePreset,
  type WeatherMode,
} from '../vfx';

export type BlueprintEnvironmentId =
  | 'cyberpunkAlley'
  | 'rooftop'
  | 'courtroom'
  | 'volcano'
  | 'cloudHeaven'
  | 'classroom'
  | 'grocery'
  | 'jail'
  | 'mansion'
  | 'suburbanDay'
  | 'suburbanNight';

export interface BlueprintActorSpec {
  id: string;
  outfit: OutfitId;
  hair?: HairId | null;
  skinColor?: string;
  archetype?: CharacterArchetypeId | null;
  rightHandProp?: ViralPropId | null;
  leftHandProp?: ViralPropId | null;
  headProp?: ViralPropId | null;
  socketAttachments?: SocketAttachmentSpec[];
  toonOutline?: boolean;
  bodyPreset?: 'standard' | 'giant' | 'buff' | 'lanky';
  floorY?: number;
  /** Optional RMS envelope array at video FPS for live mouth lip-sync */
  rmsPerFrame?: number[];
  rmsStartFrame?: number;
  /** Engine V8: Procedural 512x512 live animated face (eyes, blink, brows, mouth) */
  useLiveFace?: boolean;
  /** Engine V8: Subtle RMS-driven head/arm speech gesture accents */
  speechGestures?: boolean;
  /** Engine V9: Quaternion SLERP blending, Disney follow-through lag, hair bounce & micro-life */
  smoothPhysics?: boolean;
  /** Engine V9: C1 Catmull-Rom curved keyframe paths & SLERP body rotation */
  splinePath?: boolean;
  /** Engine V9: Auto jump anticipation crouch, mid-air stretch & spring landing squash */
  autoAnticipation?: boolean;
  /** Engine V9: Distance-locked zero-foot-slide walk/run gait */
  zeroSlideGait?: boolean;
  /** Engine V10: Opt into soft-beveled stylized ModernRobloxCharacter */
  characterStyle?: 'legacy' | 'modern';
  modernOutfit?: ModernOutfitPreset;
  modernHeadwear?: ModernHeadwearPreset;
  modernPrimaryColor?: string;
  modernSecondaryColor?: string;
  modernAccentColor?: string;
  modernChestPrint?: string | null;
  keyframes: ActorKeyframe[];
}

export interface BlueprintBeatSpec {
  id: string;
  startFrame: number;
  endFrame: number;
  environment: BlueprintEnvironmentId;
  lighting: CinemaLightingPreset;
  /** Engine V8: Cinema ACESFilmic tone mapping + fog + volumetric shafts */
  atmosphere?: CinemaAtmospherePreset;
  /** Engine V8: Living ambient world package (birds, motes, traffic light, streetlamps) */
  ambientLayer?: LivingAmbientPreset;
  /** Engine V8: Cinema anamorphic sun/neon lens flare + subtle vignette */
  lensPolish?: LensPolishPreset;
  studioIBL?: StudioIBLPreset;
  weather?: WeatherMode;
  moodGrade?: MoodGradePreset;
  letterbox?: boolean;
  crowd?: {
    count: number;
    behavior: CrowdBehavior;
    centerZ?: number;
    spread?: number;
  };
  /** Optional custom 3D children for this beat */
  extra3D?: (frame: number) => React.ReactNode;
  /** Optional custom 2D overlays for this beat */
  extra2D?: (frame: number) => React.ReactNode;
}

export interface BlueprintTransitionSpec {
  cutFrame: number;
  type: CameraTransitionType;
  color?: string;
}

export interface ShortBlueprint {
  id: string;
  durationInFrames: number;
  shots: CinemaShotCue[];
  /** Engine V9: Enable deterministic inertial camera damping within each shot */
  cameraSmoothDamping?: boolean;
  impactFrames?: number[];
  beats: BlueprintBeatSpec[];
  actors: BlueprintActorSpec[];
  transitions?: BlueprintTransitionSpec[];
  captions?: CaptionCue[];
  audio?: AudioDirectorManifest;
}

function renderEnvironment(env: BlueprintEnvironmentId): React.ReactNode {
  switch (env) {
    case 'cyberpunkAlley':
      return <CyberpunkNeonAlley />;
    case 'rooftop':
      return <SkyscraperRooftop />;
    case 'courtroom':
      return <CourtroomStage />;
    case 'volcano':
      return <VolcanoArena />;
    case 'cloudHeaven':
      return <CloudHeaven />;
    case 'classroom':
      return <SchoolClassroom />;
    case 'grocery':
      return <GroceryStore />;
    case 'jail':
      return <JailCell />;
    case 'mansion':
      return <LuxuryMansion />;
    case 'suburbanDay':
      return <ModernSuburbanTown mood="day" />;
    case 'suburbanNight':
      return <ModernSuburbanTown mood="night" />;
  }
}

/**
 * Engine V5 Data-Driven Short Player:
 * Renders an entire vertical 1080x1920 Roblox Short from a declarative `ShortBlueprint`.
 */
export const ShortBlueprintPlayer: React.FC<{blueprint: ShortBlueprint}> = ({blueprint}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const activeBeat =
    blueprint.beats.find((b) => frame >= b.startFrame && frame < b.endFrame) ??
    blueprint.beats[blueprint.beats.length - 1];

  return (
    <AbsoluteFill style={{backgroundColor: '#020617'}}>
      {blueprint.audio && <AudioDirector manifest={blueprint.audio} />}

      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 46, near: 0.03, far: 2500, position: [0, 3.5, 14]}}
      >
        <CinemaCameraRig
          shots={blueprint.shots}
          impactFrames={blueprint.impactFrames ?? []}
          smoothDamping={blueprint.cameraSmoothDamping ?? false}
        />
        {activeBeat.atmosphere ? (
          <CinemaAtmosphere preset={activeBeat.atmosphere} />
        ) : (
          <CinemaLighting preset={activeBeat.lighting} />
        )}
        {activeBeat.studioIBL && <StudioEnvironmentIBL preset={activeBeat.studioIBL} />}
        {renderEnvironment(activeBeat.environment)}
        {activeBeat.ambientLayer && <LivingAmbientLayer preset={activeBeat.ambientLayer} />}

        {activeBeat.weather && <WeatherSystem3D mode={activeBeat.weather} count={46} />}
        {activeBeat.crowd && (
          <CrowdSpawner
            count={activeBeat.crowd.count}
            behavior={activeBeat.crowd.behavior}
            centerZ={activeBeat.crowd.centerZ ?? -5.8}
            spread={activeBeat.crowd.spread ?? 9}
          />
        )}

        {blueprint.actors.map((actor) => {
          let mouthOpen = 0;
          if (actor.rmsPerFrame && actor.rmsPerFrame.length > 0) {
            const idx = frame - (actor.rmsStartFrame ?? 0);
            if (idx >= 0 && idx < actor.rmsPerFrame.length) {
              mouthOpen = actor.rmsPerFrame[idx];
            }
          }
          return (
            <AnimatedActor
              key={actor.id}
              outfit={actor.outfit}
              hair={actor.hair ?? null}
              skinColor={actor.skinColor}
              archetype={actor.archetype ?? null}
              rightHandProp={actor.rightHandProp ?? null}
              leftHandProp={actor.leftHandProp ?? null}
              headProp={actor.headProp ?? null}
              socketAttachments={actor.socketAttachments ?? []}
              toonOutline={actor.toonOutline ?? false}
              bodyPreset={actor.bodyPreset ?? 'standard'}
              floorY={actor.floorY ?? 0}
              mouthOpen={mouthOpen}
              useLiveFace={actor.useLiveFace ?? false}
              speechGestures={actor.speechGestures ?? false}
              smoothPhysics={actor.smoothPhysics ?? false}
              splinePath={actor.splinePath ?? false}
              autoAnticipation={actor.autoAnticipation ?? false}
              zeroSlideGait={actor.zeroSlideGait ?? false}
              characterStyle={actor.characterStyle ?? 'legacy'}
              modernOutfit={actor.modernOutfit}
              modernHeadwear={actor.modernHeadwear}
              modernPrimaryColor={actor.modernPrimaryColor}
              modernSecondaryColor={actor.modernSecondaryColor}
              modernAccentColor={actor.modernAccentColor}
              modernChestPrint={actor.modernChestPrint}
              keyframes={actor.keyframes}
            />
          );
        })}

        {activeBeat.extra3D ? activeBeat.extra3D(frame) : null}
      </ThreeCanvas>

      {activeBeat.moodGrade && <MoodColorGrade preset={activeBeat.moodGrade} intensity={0.75} />}
      {activeBeat.lensPolish && <LensPolishOverlay preset={activeBeat.lensPolish} />}
      {activeBeat.letterbox && (
        <CinematicLetterbox
          barPercent={9}
          startFrame={activeBeat.startFrame}
          endFrame={activeBeat.endFrame}
        />
      )}
      {activeBeat.extra2D ? activeBeat.extra2D(frame) : null}

      {blueprint.captions && blueprint.captions.length > 0 && (
        <ShortsHUD captions={blueprint.captions} />
      )}

      {(blueprint.transitions ?? []).map((tr, idx) => (
        <CameraTransitionFX
          key={idx}
          type={tr.type}
          cutFrame={tr.cutFrame}
          color={tr.color}
        />
      ))}
    </AbsoluteFill>
  );
};
