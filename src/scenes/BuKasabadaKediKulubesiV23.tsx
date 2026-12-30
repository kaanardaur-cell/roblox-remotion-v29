import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {KEDI_KULUBESI_V23_MANIFEST} from '../data/kediKulubesiV23Data';
import {CinemaPipelineV23} from '../shaders/CinemaPipelineV23';
import {RobloxActorV23} from '../components/RobloxActorV23';
import {evalZeroSlideTranslateV23} from '../animation/AnimEngineV23';
import {
  BreakableWoodenDoor3D,
  CatHouseExterior3D,
  CatHouseInteriorV23,
  CleanMeadowBackdropV23,
  DogHouseExterior3D,
  DogHouseInteriorV23,
  GiantCat3D,
  GiantDog3D,
  SimpleNeighborHouse3D,
} from '../props/PetHousesPropsV23';
import {ViralCameraV23, type ViralShotV23} from '../camera/ViralCameraV23';
import {ViralCaptionsV23, type CaptionLineV23} from '../vfx/ViralCaptionsV23';
import {
  FoundFootageHudV23,
  FreezeCutOverlayV23,
  GlitchTearV23,
} from '../vfx/DiegeticViralUI';
import {AudioDirectorV23} from '../audio/AudioDirectorV23';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {AnimeImpactFrameV20, ParticleBurstV20} from '../vfx/CinemaVFXV20';
import type {SFXId} from '../audio/SFXRegistry';

export const KEDI_KULUBESI_V23_FPS = KEDI_KULUBESI_V23_MANIFEST.fps;
export const KEDI_KULUBESI_V23_DURATION = KEDI_KULUBESI_V23_MANIFEST.totalFrames;

const TINY_HUMAN_SCALE = 0.48;

interface RoommateSpec {
  x: number;
  y: number;
  z: number;
  rotY: number;
  outfit: 'casualTee' | 'cozyCardigan' | 'varsityJacket' | 'executiveSuit';
  headwear: 'shortQuiff' | 'longWavyHair' | 'backwardsCap' | 'shoulderBob';
  color: string;
  fem?: boolean;
}

// Tiny residents living in & around the colorful 2-story houses INSIDE the Colossal Cat House!
const MINI_TOWN_RESIDENTS: RoommateSpec[] = [
  {x: -4.2, y: 0, z: -7.5, rotY: 0.9, outfit: 'cozyCardigan', headwear: 'longWavyHair', color: '#f97316', fem: true},
  {x: 4.2, y: 0, z: -7.2, rotY: -0.9, outfit: 'varsityJacket', headwear: 'backwardsCap', color: '#dc2626'},
  {x: -4.0, y: 0, z: -2.0, rotY: 0.85, outfit: 'executiveSuit', headwear: 'shortQuiff', color: '#0f766e'},
  {x: 4.0, y: 0, z: -1.8, rotY: -0.85, outfit: 'casualTee', headwear: 'shoulderBob', color: '#ec4899', fem: true},
  {x: -3.8, y: 0, z: 3.2, rotY: 0.7, outfit: 'casualTee', headwear: 'backwardsCap', color: '#7c3aed'},
  {x: 3.8, y: 0, z: 3.4, rotY: -0.7, outfit: 'cozyCardigan', headwear: 'longWavyHair', color: '#eab308', fem: true},
  // Residents up on the back loft balcony inside the Cat House
  {x: -4.5, y: 4.78, z: -11.5, rotY: 0.2, outfit: 'varsityJacket', headwear: 'shortQuiff', color: '#16a34a'},
  {x: 4.5, y: 4.78, z: -11.5, rotY: -0.2, outfit: 'casualTee', headwear: 'shoulderBob', color: '#06b6d4', fem: true},
];

function getHeroMouth(frame: number): number {
  for (const ln of KEDI_KULUBESI_V23_MANIFEST.lines) {
    if (frame >= ln.startFrame && frame < ln.endFrame) {
      return ln.rms[frame - ln.startFrame] ?? 0;
    }
  }
  return 0;
}

const KediKulubesiStage3D: React.FC = () => {
  const frame = useCurrentFrame();
  const lines = KEDI_KULUBESI_V23_MANIFEST.lines;

  // 10-Beat Narrative Structure matching user's exact request:
  const b0 = lines[0].startFrame; // Spoiler tease + cats smash in!
  const b0Raid = b0 + Math.round((lines[0].endFrame - b0) * 0.42);
  const b1 = lines[1].startFrame; // Escape sprint outside past Colossal Cat House!
  const b2 = lines[2].startFrame; // Colossal Cat House Exterior showcase!
  const b3 = lines[3].startFrame; // Mini-houses INSIDE the Colossal Cat House!
  const b4 = lines[4].startFrame; // Giant cats return inside the Cat-House mini-city!
  const b5 = lines[5].startFrame; // Eating giant CAT FOOD!
  const b6 = lines[6].startFrame; // MILK Shower!
  const b7 = lines[7].startFrame; // Cats raid again + escape sprint!
  const b7Out = b7 + 84;
  const b8 = lines[8].startFrame; // Unknowingly entering Giant DOG HOUSE!
  const b8In = b8 + 98;
  const b9 = lines[9].startFrame; // Giant Dogs Twist Finale!
  const freezeFrame = lines[9].endFrame - 24;
  const end = KEDI_KULUBESI_V23_DURATION;

  const mouth = getHeroMouth(frame);
  const impactFrames = [b0Raid, b1, b4, b7, b7Out, b9, freezeFrame];

  const run1P = Math.max(0, Math.min(1, (frame - b1) / Math.max(1, b2 - b1)));
  const run1Loc = evalZeroSlideTranslateV23([0, 0, -4.5], [0.6, 0, 7.2], run1P);

  const run2P = Math.max(0, Math.min(1, (frame - b7Out) / Math.max(1, b8 - b7Out)));
  const run2Loc = evalZeroSlideTranslateV23([-1.4, 0, -6.0], [1.2, 0, 6.2], run2P);

  const enterDogP = Math.max(0, Math.min(1, (frame - b8) / Math.max(1, b8In - b8)));
  const enterDogLoc = evalZeroSlideTranslateV23([-1.2, 0, 6.5], [2.2, 0, 2.0], enterDogP);

  const shots: ViralShotV23[] = [
    // Beat 0: Spoiler -> Giant Cats smash in!
    {
      startFrame: 0,
      endFrame: b1,
      preset: 'lowAngleMenace',
      fromPos: [-1.8, 2.2, 10.6],
      toPos: [1.4, 2.8, 9.2],
      lookAt: [0, 2.6, -2.5],
      fovStart: 60,
      fovEnd: 56,
      roll: 0.02,
    },
    // Beat 1: Panic Sprint Escape outside!
    {
      startFrame: b1,
      endFrame: b2,
      preset: 'dutchStairDescent',
      fromPos: [-3.0, 2.6, 12.6],
      toPos: [1.6, 3.0, 11.4],
      lookAt: [run1Loc.position[0], 2.0, run1Loc.position[2]],
      fovStart: 62,
      fovEnd: 58,
      roll: -0.025,
    },
    // Beat 2: Colossal Cat House Exterior Showcase (scale 2.5!)
    {
      startFrame: b2,
      endFrame: b3,
      preset: 'lowAngleMenace',
      fromPos: [-3.4, 2.6, 18.8],
      toPos: [2.4, 3.8, 16.2],
      lookAt: [0.4, 5.6, -4.0],
      fovStart: 64,
      fovEnd: 60,
      roll: -0.02,
    },
    // Beat 3: Wide sweeping reveal of MINIATURE HOUSES INSIDE the Colossal Cat House!
    {
      startFrame: b3,
      endFrame: b4,
      preset: 'birdsEyeTwistReveal',
      fromPos: [-4.6, 5.8, 13.8],
      toPos: [4.2, 4.6, 11.6],
      lookAt: [0, 2.4, -2.0],
      fovStart: 64,
      fovEnd: 60,
      roll: 0,
    },
    // Beat 4: Giant Cats return towering over the mini-houses inside the Cat House!
    {
      startFrame: b4,
      endFrame: b5,
      preset: 'lowAngleMenace',
      fromPos: [-1.4, 2.0, 11.2],
      toPos: [1.4, 2.8, 9.6],
      lookAt: [0, 3.5, -2.5],
      fovStart: 62,
      fovEnd: 58,
      roll: 0.025,
    },
    // Beat 5: Tiny Hero kneeling by giant CAT FOOD bowl
    {
      startFrame: b5,
      endFrame: b6,
      preset: 'overTheShoulderTension',
      fromPos: [2.6, 2.2, 7.2],
      toPos: [-2.0, 2.0, 6.4],
      lookAt: [0, 1.4, -0.8],
      fovStart: 56,
      fovEnd: 52,
      roll: 0,
    },
    // Beat 6: MILK Shower
    {
      startFrame: b6,
      endFrame: b7,
      preset: 'foregroundFramedHero',
      fromPos: [-2.0, 2.8, 9.8],
      toPos: [1.4, 2.6, 8.6],
      lookAt: [0, 2.5, 0.2],
      fovStart: 60,
      fovEnd: 56,
      roll: -0.015,
    },
    // Beat 7a: Cats pounce again!
    {
      startFrame: b7,
      endFrame: b7Out,
      preset: 'whipPanCut',
      fromPos: [-3.0, 2.6, 9.2],
      toPos: [1.6, 2.4, 8.2],
      lookAt: [0, 2.8, -1.5],
      fovStart: 62,
      fovEnd: 58,
      roll: -0.035,
    },
    // Beat 7b: Sprint out in golden-hour meadow!
    {
      startFrame: b7Out,
      endFrame: b8,
      preset: 'dutchStairDescent',
      fromPos: [-3.2, 2.8, 12.8],
      toPos: [1.6, 3.0, 11.6],
      lookAt: [run2Loc.position[0], 1.8, run2Loc.position[2]],
      fovStart: 60,
      fovEnd: 56,
      roll: -0.025,
    },
    // Beat 8a: Walking into DOG HOUSE exterior
    {
      startFrame: b8,
      endFrame: b8In,
      preset: 'foregroundFramedHero',
      fromPos: [-3.2, 2.8, 14.5],
      toPos: [0.8, 3.2, 12.0],
      lookAt: [2.4, 4.2, -3.0],
      fovStart: 62,
      fovEnd: 58,
      roll: 0,
    },
    // Beat 8b: Happy inside DogHouseInterior
    {
      startFrame: b8In,
      endFrame: b9,
      preset: 'overTheShoulderTension',
      fromPos: [-2.2, 2.0, 7.6],
      toPos: [1.4, 2.2, 6.8],
      lookAt: [0, 1.8, 0.5],
      fovStart: 56,
      fovEnd: 52,
      roll: 0,
    },
    // Beat 9: Giant Dogs Twist Finale!
    {
      startFrame: b9,
      endFrame: end + 10,
      preset: 'lowAngleMenace',
      fromPos: [2.0, 2.2, 11.4],
      toPos: [-1.2, 2.8, 10.2],
      lookAt: [0, 3.6, -1.6],
      fovStart: 62,
      fovEnd: 58,
      roll: 0.025,
    },
  ];

  const isIndoor =
    frame < b1 || (frame >= b3 && frame < b7Out) || frame >= b8In;

  return (
    <>
      <ViralCameraV23 frame={frame} fps={60} shots={shots} impactFrames={impactFrames} />

      <CinemaPipelineV23
        enableAO
        aoIntensity={isIndoor ? 0.38 : 0.32}
        enableDoF={frame >= b5 && frame < b7}
        dofFocus={7.2}
        dofAperture={0.00018}
        dofMaxBlur={0.0038}
        bloomStrength={0.23}
        bloomThreshold={1.06}
        saturation={1.16}
        contrast={1.07}
        sharpen={0.24}
        chromatic={impactFrames.some((f) => frame >= f && frame < f + 7) ? 0.0046 : 0.0009}
      />

      {/* BEAT 0: Closed Wooden Door -> Giant Cats SMASH THROUGH IT & Chase Us! */}
      {frame < b1 && (
        <group>
          <CatHouseInteriorV23 frame={frame} showCatFoodBowl={false} showMilkShower={false} showMiniHouseCity={false} />
          {/* Closed 3D Wooden Door that SHATTERS at b0Raid when Giant Cats burst in! */}
          <BreakableWoodenDoor3D
            position={[0, 0, -5.8]}
            brokenProgress={frame < b0Raid ? 0 : Math.min(1, (frame - b0Raid) / 34)}
          />
          <ParticleBurstV20
            frame={frame}
            triggerFrame={b0Raid}
            position={[0, 2.6, -5.4]}
            count={42}
            colors={['#92400e', '#78350f', '#d97706', '#fef08a']}
          />
          <RobloxActorV23
            outfitPreset="streetHoodie"
            headwear="messyNoGlasses"
            primaryColor="#2563eb"
            secondaryColor="#1e293b"
            accentColor="#facc15"
            chestPrint="KEDI"
            position={[0, 0, 2.8]}
            scale={TINY_HUMAN_SCALE}
            pose={frame < b0Raid ? 'talk' : 'dramaticGasp'}
            mood={frame < b0Raid ? 'curious' : 'terrified'}
            mouthOpen={mouth}
            impactFrames={[b0Raid]}
          />
          {(() => {
            const catZ =
              frame < b0Raid
                ? -11.5 // Waiting right behind the wooden door before smashing it!
                : interpolate(Math.min(1, (frame - b0Raid) / 48), [0, 1], [-11.5, -2.5]);
            return (
              <>
                <GiantCat3D frame={frame} variant="tuxedo" position={[0, 0, catZ]} scale={1.55} action={frame < b0Raid ? 'looming' : 'pouncing'} />
                {frame >= b0Raid && (
                  <>
                    <GiantCat3D frame={frame} variant="orangeTabby" position={[-3.8, 0, catZ + 0.8]} rotationY={0.25} scale={1.45} action="pouncing" />
                    <GiantCat3D frame={frame} variant="silverGray" position={[3.8, 0, catZ + 0.8]} rotationY={-0.25} scale={1.45} action="pouncing" />
                  </>
                )}
              </>
            );
          })()}
        </group>
      )}

      {/* BEAT 1: Escape Sprint in Lively Neighborhood Yard — Giant Cats Chasing Behind + Fleeing People + Houses! */}
      {frame >= b1 && frame < b2 && (
        <group>
          <CleanMeadowBackdropV23 frame={frame} />
          <CatHouseExterior3D position={[-1.8, 0, -12.0]} rotationY={0.18} scale={2.35} />
          {/* Surrounding Neighborhood Houses so yard NEVER feels empty! */}
          <SimpleNeighborHouse3D position={[-12.2, 0, -3.5]} rotationY={1.1} bodyColor="#fef3c7" roofColor="#dc2626" />
          <SimpleNeighborHouse3D position={[12.2, 0, -2.8]} rotationY={-1.1} bodyColor="#dbeafe" roofColor="#2563eb" />
          <SimpleNeighborHouse3D position={[12.6, 0, 7.5]} rotationY={-1.3} bodyColor="#dcfce7" roofColor="#ea580c" />

          {/* 3 Giant Cats Physically Chasing Right Behind Hero! */}
          {(() => {
            const chaseZ = interpolate(run1P, [0, 1], [-8.8, 0.8]);
            return (
              <>
                <GiantCat3D frame={frame} variant="tuxedo" position={[-1.4, 0, chaseZ]} scale={1.38} action="pouncing" />
                <GiantCat3D frame={frame} variant="orangeTabby" position={[2.8, 0, chaseZ - 1.2]} rotationY={-0.15} scale={1.32} action="pouncing" />
              </>
            );
          })()}

          {/* Fleeing Tiny Neighbors Running in Panic Around the Yard (Zero Treadmill!) */}
          {[
            {sx: -3.2, sz: -3.0, ex: -6.2, ez: 6.5, out: 'cozyCardigan', hw: 'longWavyHair', col: '#f97316', fem: true},
            {sx: 3.4, sz: -2.0, ex: 6.8, ez: 6.8, out: 'varsityJacket', hw: 'backwardsCap', col: '#dc2626', fem: false},
            {sx: -1.8, sz: 1.0, ex: -4.8, ez: 8.5, out: 'casualTee', hw: 'shoulderBob', col: '#ec4899', fem: true},
          ].map((np, i) => {
            const loc = evalZeroSlideTranslateV23([np.sx, 0, np.sz], [np.ex, 0, np.ez], run1P);
            return (
              <RobloxActorV23
                key={i}
                outfitPreset={np.out as 'cozyCardigan'}
                headwear={np.hw as 'longWavyHair'}
                primaryColor={np.col}
                position={loc.position}
                rotation={[0, loc.rotY, 0]}
                scale={TINY_HUMAN_SCALE}
                pose="stairSprint"
                mood="terrified"
                feminineFace={np.fem}
                autoGaitDistance={loc.distanceTraveled}
                autoGaitSpeed={8.5}
                phaseOffset={i * 0.4}
              />
            );
          })}

          <RobloxActorV23
            outfitPreset="streetHoodie"
            headwear="messyNoGlasses"
            primaryColor="#2563eb"
            secondaryColor="#1e293b"
            accentColor="#facc15"
            chestPrint="KEDI"
            position={run1Loc.position}
            rotation={[0, run1Loc.rotY, 0]}
            scale={TINY_HUMAN_SCALE}
            pose="stairSprint"
            mood="panicked"
            mouthOpen={mouth}
            autoGaitDistance={run1Loc.distanceTraveled}
            autoGaitSpeed={9.2}
          />
        </group>
      )}

      {/* BEAT 2: COLOSSAL Cat House Exterior Showcase (scale 2.55!) + Tiny Humans */}
      {frame >= b2 && frame < b3 && (
        <group>
          <CleanMeadowBackdropV23 frame={frame} />
          <CatHouseExterior3D position={[2.2, 0, -7.2]} rotationY={-0.28} scale={2.55} />
          <RobloxActorV23
            outfitPreset="streetHoodie"
            headwear="messyNoGlasses"
            primaryColor="#2563eb"
            secondaryColor="#1e293b"
            accentColor="#facc15"
            chestPrint="KEDI"
            position={[-2.6, 0, 3.8]}
            rotation={[0, 0.25, 0]}
            scale={TINY_HUMAN_SCALE}
            pose="dramaticPoint"
            mood="curious"
            mouthOpen={mouth}
          />
          {MINI_TOWN_RESIDENTS.slice(0, 3).map((rm, idx) => (
            <RobloxActorV23
              key={idx}
              outfitPreset={rm.outfit}
              headwear={rm.headwear}
              primaryColor={rm.color}
              position={[-4.5 + idx * 3.4, 0, 3.4]}
              rotation={[0, 0.15 - idx * 0.25, 0]}
              scale={TINY_HUMAN_SCALE}
              pose="wave"
              mood="happy"
              feminineFace={rm.fem}
              phaseOffset={idx * 0.5}
            />
          ))}
        </group>
      )}

      {/* BEAT 3..7a: Inside the COLOSSAL Cat House -> Miniature Houses City -> Giant Cats -> Cat Food -> Milk Shower */}
      {frame >= b3 && frame < b7Out && (
        <group>
          <CatHouseInteriorV23
            frame={frame}
            showMiniHouseCity
            showCatFoodBowl={frame >= b5 && frame < b6}
            showMilkShower={frame >= b6 && frame < b7}
          />

          {/* Tiny residents living in & around the miniature houses INSIDE the Cat House! */}
          {MINI_TOWN_RESIDENTS.map((rm, idx) => {
            const panicMode = frame >= b4;
            return (
              <RobloxActorV23
                key={idx}
                outfitPreset={rm.outfit}
                headwear={rm.headwear}
                primaryColor={rm.color}
                position={[rm.x, rm.y, rm.z]}
                rotation={[0, rm.rotY, 0]}
                scale={TINY_HUMAN_SCALE}
                pose={panicMode ? (idx % 2 === 0 ? 'cower' : 'dramaticGasp') : idx % 2 === 0 ? 'wave' : 'cheerBounce'}
                mood={panicMode ? 'terrified' : 'happy'}
                feminineFace={rm.fem}
                phaseOffset={idx * 0.45}
              />
            );
          })}

          {frame < b4 && (
            <RobloxActorV23
              outfitPreset="streetHoodie"
              headwear="messyNoGlasses"
              primaryColor="#2563eb"
              secondaryColor="#1e293b"
              accentColor="#facc15"
              chestPrint="KEDI"
              position={[0, 0, 4.2]}
              scale={TINY_HUMAN_SCALE}
              pose="dramaticPoint"
              mood="happy"
              mouthOpen={mouth}
            />
          )}
          {frame >= b4 && frame < b5 && (
            <RobloxActorV23
              outfitPreset="streetHoodie"
              headwear="messyNoGlasses"
              primaryColor="#2563eb"
              secondaryColor="#1e293b"
              accentColor="#facc15"
              chestPrint="KEDI"
              position={[0, 0, 3.2]}
              scale={TINY_HUMAN_SCALE}
              pose="dramaticGasp"
              mood="terrified"
              mouthOpen={mouth}
              impactFrames={[b4]}
            />
          )}
          {frame >= b5 && frame < b6 && (
            <RobloxActorV23
              outfitPreset="streetHoodie"
              headwear="messyNoGlasses"
              primaryColor="#2563eb"
              secondaryColor="#1e293b"
              accentColor="#facc15"
              chestPrint="KEDI"
              position={[0, 0, 1.35]}
              rotation={[0, Math.PI, 0]}
              scale={TINY_HUMAN_SCALE}
              pose="kneelDespair"
              mood="disgusted"
              mouthOpen={mouth}
              impactFrames={[b5]}
            />
          )}
          {frame >= b6 && frame < b7 && (
            <RobloxActorV23
              outfitPreset="streetHoodie"
              headwear="messyNoGlasses"
              primaryColor="#2563eb"
              secondaryColor="#1e293b"
              accentColor="#facc15"
              chestPrint="KEDI"
              position={[0, 0, 0.8]}
              scale={TINY_HUMAN_SCALE}
              pose="cower"
              mood="exhausted"
              mouthOpen={mouth}
              impactFrames={[b6]}
            />
          )}
          {frame >= b7 && frame < b7Out && (
            <RobloxActorV23
              outfitPreset="streetHoodie"
              headwear="messyNoGlasses"
              primaryColor="#2563eb"
              secondaryColor="#1e293b"
              accentColor="#facc15"
              chestPrint="KEDI"
              position={[0, 0, 2.8]}
              scale={TINY_HUMAN_SCALE}
              pose="dramaticFreeze"
              mood="panicked"
              mouthOpen={mouth}
              impactFrames={[b7]}
            />
          )}

          {/* 3 MASSIVE Giant Cats towering even over the 2-story mini-houses inside! */}
          {frame >= b4 &&
            (() => {
              const raidZ =
                frame < b5
                  ? interpolate(Math.min(1, (frame - b4) / 44), [0, 1], [-11.5, -2.8])
                  : frame >= b7
                    ? interpolate(Math.min(1, (frame - b7) / 36), [0, 1], [-9.5, -2.2])
                    : -3.8;
              const act = frame < b5 || frame >= b7 ? 'pouncing' : 'looming';
              return (
                <>
                  <GiantCat3D frame={frame} variant="orangeTabby" position={[-3.6, 0, raidZ]} rotationY={0.28} scale={1.55} action={act} />
                  {frame < b6 || frame >= b7 ? (
                    <GiantCat3D frame={frame} variant="tuxedo" position={[0, 0, raidZ - 1.2]} scale={1.68} action={act} />
                  ) : null}
                  <GiantCat3D frame={frame} variant="silverGray" position={[3.6, 0, raidZ]} rotationY={-0.28} scale={1.55} action={act} />
                </>
              );
            })()}
        </group>
      )}

      {/* BEAT 7b: Escape Sprint in Golden Meadow */}
      {frame >= b7Out && frame < b8 && (
        <group>
          <CleanMeadowBackdropV23 frame={frame} goldenHour />
          <CatHouseExterior3D position={[-5.2, 0, -12.5]} rotationY={0.35} scale={2.3} />
          <DogHouseExterior3D position={[4.8, 0, 5.2]} rotationY={-0.5} scale={2.0} />
          <RobloxActorV23
            outfitPreset="streetHoodie"
            headwear="messyNoGlasses"
            primaryColor="#2563eb"
            secondaryColor="#1e293b"
            accentColor="#facc15"
            chestPrint="KEDI"
            position={run2Loc.position}
            rotation={[0, run2Loc.rotY, 0]}
            scale={TINY_HUMAN_SCALE}
            pose="stairSprint"
            mood="panicked"
            mouthOpen={mouth}
            autoGaitDistance={run2Loc.distanceTraveled}
            autoGaitSpeed={9.2}
          />
        </group>
      )}

      {/* BEAT 8a: Unknowingly Walking into Giant DOG HOUSE */}
      {frame >= b8 && frame < b8In && (
        <group>
          <CleanMeadowBackdropV23 frame={frame} goldenHour />
          <DogHouseExterior3D position={[3.4, 0, -5.0]} rotationY={-0.36} scale={2.15} />
          <RobloxActorV23
            outfitPreset="streetHoodie"
            headwear="messyNoGlasses"
            primaryColor="#2563eb"
            secondaryColor="#1e293b"
            accentColor="#facc15"
            chestPrint="KEDI"
            position={enterDogLoc.position}
            rotation={[0, enterDogLoc.rotY, 0]}
            scale={TINY_HUMAN_SCALE}
            pose="walk"
            mood="proud"
            mouthOpen={mouth}
            autoGaitDistance={enterDogLoc.distanceTraveled}
            autoGaitSpeed={3.8}
          />
        </group>
      )}

      {/* BEAT 8b & 9: Inside DogHouseInterior -> GIANT DOGS TWIST! */}
      {frame >= b8In && (
        <group>
          <DogHouseInteriorV23 />
          <RobloxActorV23
            outfitPreset="streetHoodie"
            headwear="messyNoGlasses"
            primaryColor="#2563eb"
            secondaryColor="#1e293b"
            accentColor="#facc15"
            chestPrint="KEDI"
            position={[0, 0, 2.4]}
            scale={TINY_HUMAN_SCALE}
            pose={frame < b9 ? 'cheerBounce' : 'dramaticFreeze'}
            mood={frame < b9 ? 'happy' : 'screaming'}
            mouthOpen={mouth}
            impactFrames={[b9]}
          />

          {frame >= b9 &&
            (() => {
              const dogZ = interpolate(Math.min(1, (frame - b9) / 48), [0, 1], [-10.0, -3.2]);
              return (
                <>
                  <GiantDog3D frame={frame} variant="golden" position={[-3.8, 0, dogZ]} rotationY={0.28} scale={1.58} />
                  <GiantDog3D frame={frame} variant="rottweiler" position={[0, 0, dogZ - 1.1]} scale={1.72} />
                  <GiantDog3D frame={frame} variant="dalmatian" position={[3.8, 0, dogZ]} rotationY={-0.28} scale={1.58} />
                </>
              );
            })()}
        </group>
      )}
    </>
  );
};

export const BuKasabadaKediKulubesiV23: React.FC = () => {
  const frame = useCurrentFrame();
  const lines = KEDI_KULUBESI_V23_MANIFEST.lines;
  const b0Raid = lines[0].startFrame + Math.round((lines[0].endFrame - lines[0].startFrame) * 0.42);
  const b1 = lines[1].startFrame;
  const b2 = lines[2].startFrame;
  const b3 = lines[3].startFrame;
  const b4 = lines[4].startFrame;
  const b7 = lines[7].startFrame;
  const b7Out = b7 + 84;
  const b8 = lines[8].startFrame;
  const b9 = lines[9].startFrame;
  const freezeFrame = lines[9].endFrame - 24;

  const captionLines: CaptionLineV23[] = lines.map((l) => ({
    id: l.id,
    text: l.text,
    startFrame: l.startFrame,
    endFrame: l.endFrame,
    words: l.words,
  }));

  const sfxCues = [
    ...lines
      .filter((l) => Boolean(l.sfx))
      .map((l) => ({id: l.sfx as SFXId, frame: l.startFrame, volume: 0.86})),
    {id: 'v11CrowdGasp' as SFXId, frame: b0Raid, volume: 0.84},
    {id: 'v11DramaticRiser' as SFXId, frame: b9 - 8, volume: 0.82},
    {id: 'v11RecordScratch' as SFXId, frame: freezeFrame, volume: 0.9},
  ];

  const footsteps: number[] = [];
  for (let f = b1 + 4; f < b2; f += 14) footsteps.push(f);
  for (let f = b7Out + 4; f < b8; f += 14) footsteps.push(f);

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      <AudioDirectorV23
        totalFrames={KEDI_KULUBESI_V23_DURATION}
        voSrc={KEDI_KULUBESI_V23_MANIFEST.voFile}
        bgmSrc="audio/gf_goggins/bgm_dreamcore.mp3"
        bgmBaseVolume={0.2}
        bgmDuckVolume={0.09}
        speechWindows={lines.map((l) => ({startFrame: l.startFrame, endFrame: l.endFrame}))}
        bgmMuteDrops={[{startFrame: b9, endFrame: freezeFrame}]}
        cutFrames={[b0Raid, b1, b2, b3, b4, lines[5].startFrame, lines[6].startFrame, b7, b7Out, b8, b9]}
        footstepFrames={footsteps}
        sfxCues={sfxCues}
      />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 60, near: 0.05, far: 1000, position: [-1.8, 2.2, 10.6]}}
      >
        <KediKulubesiStage3D />
      </ThreeCanvas>

      <FoundFootageHudV23
        frame={frame}
        fps={60}
        badgeText={frame >= b9 ? 'KÖPEK KULÜBESİ?!' : 'KEDİ ŞEHRİ'}
        alertMode={frame >= b9 || frame < b1}
        showScanlines={false}
      />

      <GlitchTearV23
        frame={frame}
        active={
          [b0Raid, b4, b7, b9].some((f) => frame >= f && frame < f + 6) ||
          frame >= KEDI_KULUBESI_V23_DURATION - 10
        }
      />

      {((frame >= b1 && frame < b2) || (frame >= b7 && frame < b8)) && (
        <MangaSpeedLines mode="radial" color="#fef08a" opacity={0.26} />
      )}
      <AnimeImpactFrameV20 triggerFrames={[b0Raid, b4, b9]} durationFrames={2} />
      <FreezeCutOverlayV23 active={frame >= freezeFrame} label="EYVAH..." />

      <ViralCaptionsV23 lines={captionLines} stylePreset="geloHighlight" />
    </AbsoluteFill>
  );
};
