import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {CinemaAtmosphere} from '../lighting/CinemaAtmosphere';
import {GroundedShadow, StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {useRobloxPBRSurface} from '../materials/PBRSurfacePack';
import {LivingAmbientLayer} from '../locations/LivingAmbientLayer';
import {SwayingTree} from '../locations/LivingWorldProps';
import {CrowdSpawner} from '../locations/CrowdSpawner';
import {GroceryStore} from '../locations/SceneSetsV6';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {CameraTransitionFX} from '../camera/CameraTransitionFX';
import {LensPolishOverlay} from '../vfx/LensPolishOverlay';
import {ExplosionBurst3D} from '../vfx/WorldVFX3D';
import {AnimeImpactFrames, MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {ComicCalloutLayer, type CalloutCue} from '../components/ComicCallout';
import {AudioDirector, type AudioDirectorManifest} from '../audio/AudioDirector';
import {BGM_FILES, sfxCue} from '../audio/SFXRegistry';
import {BowtiePigeon3D} from '../components/TimeSpeedProps';
import {
  BsodCrashScreen3D,
  ClownHorn3D,
  ClownNosePigeonChess3D,
  CoiledSpring3D,
  CursedVolcanoEruption3D,
  FlyingSunglasses3D,
  GroceryBowlingTower3D,
  HoverAuraRings3D,
  MicrowaveMouth3D,
  NoiseCancelHeadphones3D,
  RgbNeonSneakers3D,
  RubberDuck3D,
  SpinningLoadingEyes3D,
  SteelPipe3D,
} from '../components/CursedSoundsProps';
import {
  CURSED_SOUNDS_DURATION,
  CURSED_SOUNDS_HUSS_FRAMES,
  CURSED_SOUNDS_SCENES as SC,
  CURSED_SOUNDS_SFX_EVENTS as SFX,
  CURSED_SOUNDS_TIMELINE as timeline,
} from '../timeline';

export {CURSED_SOUNDS_DURATION};

function getActiveRms(frame: number): number {
  for (const l of timeline.lines) {
    if (frame >= l.startFrame && frame <= l.endFrame) {
      const idx = Math.max(0, Math.min(l.rmsPerFrame.length - 1, frame - l.startFrame));
      return l.rmsPerFrame[idx] ?? 0;
    }
  }
  return 0;
}

/* ============================================================================
 * Shared Engine V8 PBR Town Street + Multi-Story Roblox Town Hall Backdrop
 * ========================================================================== */
const CursedTownBackdrop: React.FC<{isGolden?: boolean}> = ({isGolden = false}) => {
  const asphaltPBR = useRobloxPBRSurface('wetAsphalt', '#2a303c', 4, 8);
  const sidewalkPBR = useRobloxPBRSurface('studPlastic', '#cbd5e1', 3, 12);
  const brickRedPBR = useRobloxPBRSurface('brickWall', '#b84b39', 3, 5);
  const brickBluePBR = useRobloxPBRSurface('brickWall', '#3b6ea5', 3, 5);
  const marblePBR = useRobloxPBRSurface('polishedMarble', '#e2e8f0', 2, 2);
  const winColor = isGolden ? '#fed7aa' : '#93c5fd';

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} receiveShadow>
        <planeGeometry args={[14, 48]} />
        <meshStandardMaterial {...asphaltPBR} />
      </mesh>
      {[-18, -14, -10, -6, -2, 2, 6].map((z, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, z]}>
          <planeGeometry args={[0.28, 2.0]} />
          <meshStandardMaterial color="#facc15" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[-8.2, 0.14, -6]} receiveShadow>
        <boxGeometry args={[5.4, 0.28, 48]} />
        <meshStandardMaterial {...sidewalkPBR} />
      </mesh>
      <mesh position={[8.2, 0.14, -6]} receiveShadow>
        <boxGeometry args={[5.4, 0.28, 48]} />
        <meshStandardMaterial {...sidewalkPBR} />
      </mesh>
      <group position={[-10.2, 6, -11]}>
        <mesh>
          <boxGeometry args={[5.6, 12, 8]} />
          <meshStandardMaterial {...brickRedPBR} />
        </mesh>
        {[-1.6, 1.6].map((wz) =>
          [2.2, -0.6, -3.4].map((wy, j) => (
            <mesh key={`${wz}_${j}`} position={[2.84, wy, wz]}>
              <boxGeometry args={[0.08, 1.35, 1.2]} />
              <meshStandardMaterial color={winColor} roughness={0.2} />
            </mesh>
          )),
        )}
      </group>
      <group position={[10.2, 6.8, -12]}>
        <mesh>
          <boxGeometry args={[5.6, 13.6, 8]} />
          <meshStandardMaterial {...brickBluePBR} />
        </mesh>
        {[-1.6, 1.6].map((wz) =>
          [2.8, 0.0, -2.8].map((wy, j) => (
            <mesh key={`${wz}_${j}`} position={[-2.84, wy, wz]}>
              <boxGeometry args={[0.08, 1.35, 1.2]} />
              <meshStandardMaterial color={winColor} roughness={0.2} />
            </mesh>
          )),
        )}
      </group>
      {/* Multi-Story Town Hall Facade */}
      <group position={[0, 0, -24]}>
        <mesh position={[0, 5.2, 0]}>
          <boxGeometry args={[12.8, 10.4, 5.2]} />
          <meshStandardMaterial {...marblePBR} />
        </mesh>
        <mesh position={[0, 11.4, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[9.4, 3.2, 4]} />
          <meshStandardMaterial color="#334155" roughness={0.65} />
        </mesh>
        <mesh position={[0, 8.6, 2.66]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.25, 1.25, 0.14, 20]} />
          <meshStandardMaterial color="#fef9c3" emissive="#fde047" emissiveIntensity={0.35} roughness={0.2} />
        </mesh>
        {[-4.4, -1.8, 1.8, 4.4].map((cx, idx) => (
          <mesh key={idx} position={[cx, 3.8, 2.85]}>
            <cylinderGeometry args={[0.32, 0.38, 7.6, 12]} />
            <meshStandardMaterial color="#ffffff" roughness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, 1.9, 2.66]}>
          <boxGeometry args={[2.2, 3.8, 0.12]} />
          <meshStandardMaterial color="#451a03" roughness={0.6} />
        </mesh>
      </group>
      <SwayingTree position={[-6.8, 0.28, -16]} />
      <SwayingTree position={[6.8, 0.28, -16]} />
    </group>
  );
};

/* ============================================================================
 * Scene 1: Sunny Cursed Street — Every Step Spawns Flying Meme Objects + Rings!
 * ========================================================================== */
const Scene01Street: React.FC<{rms: number}> = ({rms}) => {
  const frame = useCurrentFrame();
  const z1 = interpolate(frame, [0, 240], [-3.8, 2.2], {extrapolateRight: 'clamp'});
  const z2 = interpolate(frame, [0, 240], [-5.2, 0.8], {extrapolateRight: 'clamp'});
  const z3 = interpolate(frame, [0, 240], [-7.5, -1.5], {extrapolateRight: 'clamp'});

  const honkDt = Math.max(0, frame - SFX.streetHonk);
  const boingDt = Math.max(0, frame - SFX.streetBoing);
  const quackDt = Math.max(0, frame - SFX.streetQuack);

  return (
    <group>
      <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="dayStudio" />
      <CursedTownBackdrop />
      <LivingAmbientLayer preset="sunnyTown" />

      {/* Center walking citizen — steps spawn clown horn & rubber duck */}
      <group position={[0, 0, z1]}>
        <RobloxSeedCharacter
          outfit="Office_RedTie"
          hair="Brown_Floof"
          skinColor="#F2CCA8"
          pose="walk"
          useLiveFace
          liveFaceMood={frame > SFX.streetHonk ? 'shocked' : 'happy'}
          mouthOpen={rms}
          smoothPhysics
          autoGaitDistance={frame * 0.08}
          autoGaitSpeed={4.8}
        />
        <GroundedShadow position={[0, 0, 0]} radius={1.25} />
        {frame >= SFX.streetHonk && honkDt < 45 && (
          <>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} scale={0.8 + honkDt * 0.14}>
              <ringGeometry args={[0.7, 1.0, 20]} />
              <meshBasicMaterial color="#ef4444" transparent opacity={Math.max(0, 1 - honkDt / 45)} depthWrite={false} />
            </mesh>
            <ClownHorn3D
              position={[1.4 + honkDt * 0.03, 1.2 + honkDt * 0.07, 0.6]}
              rotation={[0, honkDt * 0.14, honkDt * 0.1]}
              scale={1.25}
            />
          </>
        )}
        {frame >= SFX.streetQuack && quackDt < 42 && (
          <RubberDuck3D
            position={[-1.4 - quackDt * 0.025, 1.0 + quackDt * 0.08, 0.8]}
            rotation={[0, quackDt * 0.16, 0]}
            scale={1.15}
          />
        )}
      </group>

      {/* Left sidewalk citizen — steps spawn coiled spring */}
      <group position={[-4.2, 0.28, z2]}>
        <RobloxSeedCharacter
          outfit="Worker_HiVis"
          hair="Black_Messy_Anime"
          skinColor="#E6B891"
          pose="walk"
          useLiveFace
          liveFaceMood="shocked"
          smoothPhysics
          autoGaitDistance={frame * 0.075}
          autoGaitSpeed={4.5}
        />
        <GroundedShadow position={[0, 0, 0]} radius={1.15} />
        {frame >= SFX.streetBoing && boingDt < 48 && (
          <CoiledSpring3D
            position={[1.2, 1.0 + boingDt * 0.08, 0.5]}
            rotation={[boingDt * 0.15, boingDt * 0.1, 0]}
            scale={1.1}
          />
        )}
      </group>

      {/* Right sidewalk citizen — steps spawn bouncing steel pipe */}
      <group position={[4.1, 0.28, z3]}>
        <RobloxSeedCharacter
          outfit="Mechanic_Coveralls"
          hair="Brown_Floof"
          skinColor="#D9A173"
          pose="walk"
          useLiveFace
          liveFaceMood="happy"
          smoothPhysics
          autoGaitDistance={frame * 0.07}
          autoGaitSpeed={4.2}
        />
        <GroundedShadow position={[0, 0, 0]} radius={1.15} />
      </group>
    </group>
  );
};

/* ============================================================================
 * Scene 2: Chad Aura-Farms a Steel Pipe + Sunglasses Fly Off in Shock!
 * ========================================================================== */
const Scene02ChadPipe: React.FC<{rms: number}> = ({rms}) => {
  const frame = useCurrentFrame();
  const pipeHitLocal = SFX.chadMetalPipe - SC.scene02_chad_pipe.startFrame; // ~80
  const hit = frame >= pipeHitLocal;
  const dt = Math.max(0, frame - pipeHitLocal);
  const walkZ = interpolate(frame, [0, pipeHitLocal], [-1.8, 0.4], {extrapolateRight: 'clamp'});

  // Clattering steel pipe bounces right off Chad's shoe!
  const pipeX = 0.75 + dt * 0.045;
  const pipeY = Math.max(0.24, 0.45 + Math.abs(Math.sin(dt * 0.24)) * Math.max(0, 2.2 - dt * 0.045));
  const pipeZ = walkZ + 0.85 + dt * 0.025;

  return (
    <group>
      <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="dayStudio" />
      <CursedTownBackdrop />
      <LivingAmbientLayer preset="sunnyTown" />

      <group position={[0, 0, walkZ]}>
        <RobloxSeedCharacter
          outfit="Businessman_Suit"
          hair="Brown_Floof"
          skinColor="#E6B891"
          pose={hit ? 'shockedBackstep' : 'walk'}
          blendFromPose={hit ? 'walk' : null}
          blendAlpha={hit ? Math.min(1, dt / 6) : 1}
          wearingShades={!hit}
          useLiveFace
          liveFaceMood={hit ? 'shocked' : 'smug'}
          eyeLook={hit ? [0.25, -0.35] : [0, 0.05]}
          mouthOpen={hit ? 0.9 : rms * 0.3}
          smoothPhysics
        />
        {/* Snug gold chain on suit chest */}
        <mesh position={[0, 3.48, 0.53]} scale={[1.05, 0.8, 0.25]}>
          <torusGeometry args={[0.38, 0.065, 8, 16]} />
          <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.18} />
        </mesh>
        <GroundedShadow position={[0, 0, 0]} radius={1.3} />

        {/* Sunglasses literally launching upward off Chad's shocked face! */}
        {hit && (
          <FlyingSunglasses3D
            position={[dt * 0.03, 4.55 + dt * 0.12 - dt * dt * 0.0025, 0.85 + dt * 0.04]}
            rotation={[dt * 0.28, dt * 0.14, -dt * 0.22]}
            scale={1.2}
          />
        )}
      </group>

      {/* Gleaming Metallic Steel Pipe spawning & clattering right off his shoe! */}
      {hit && (
        <>
          <SteelPipe3D
            position={[pipeX, pipeY, pipeZ]}
            rotation={[dt * 0.22, dt * 0.18, 0.4 + dt * 0.25]}
            scale={1.08}
          />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.08, walkZ + 0.5]} scale={0.8 + dt * 0.22}>
            <ringGeometry args={[0.8, 1.2, 24]} />
            <meshBasicMaterial color="#e2e8f0" transparent opacity={Math.max(0, 1 - dt / 30)} depthWrite={false} />
          </mesh>
        </>
      )}
    </group>
  );
};

/* ============================================================================
 * Scene 3: Grandma Rose Sneezes -> Frozen Tilted Windows XP BSOD Statue!
 * ========================================================================== */
const Scene03RoseBsod: React.FC = () => {
  const frame = useCurrentFrame();
  const crashLocal = SFX.roseShutdown - SC.scene03_rose_bsod.startFrame; // ~62
  const crashed = frame >= crashLocal;
  const tiltZ = crashed ? 0.26 : Math.sin(frame * 0.18) * 0.04;

  return (
    <group>
      <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="dayStudio" />
      <CursedTownBackdrop />
      <LivingAmbientLayer preset="sunnyTown" />

      <group position={[0, 0, 0]} rotation={[0, 0, tiltZ]}>
        <RobloxSeedCharacter
          outfit="School_Cardigan"
          hair="Blonde_Bob"
          skinColor="#F5DEC9"
          pose={crashed ? 'idle' : 'shocked'}
          useLiveFace
          liveFaceMood={crashed ? 'neutral' : 'shocked'}
          autoBlink={!crashed}
          smoothPhysics={false}
        />
        {crashed && <SpinningLoadingEyes3D position={[0, 4.72, 0.62]} />}
      </group>
      <GroundedShadow position={[0, 0, 0]} radius={1.25} />

      {/* Bright Blue ":( TOWN.EXE CRASHED" BSOD Screen cleanly unobstructed above Grandma Rose! */}
      {crashed && <BsodCrashScreen3D position={[0, 6.85, -0.3]} />}
    </group>
  );
};

/* ============================================================================
 * Scene 4: Microwave-Mouth Toby Whispering Beside Confused Bowtie Pigeon!
 * ========================================================================== */
const Scene04TobyMicrowave: React.FC = () => {
  const frame = useCurrentFrame();
  const woodPBR = useRobloxPBRSurface('woodPlanks', '#8f5d38', 2, 2);
  const microLocal = SFX.tobyMicrowave - SC.scene04_toby_microwave.startFrame; // ~48
  const active = frame >= microLocal;

  return (
    <group>
      <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="dayStudio" />
      <CursedTownBackdrop />
      <LivingAmbientLayer preset="sunnyTown" />

      {/* Park Bench */}
      <group position={[0.4, 0, -0.6]}>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[5.4, 0.24, 1.5]} />
          <meshStandardMaterial {...woodPBR} />
        </mesh>
        <mesh position={[0, 2.05, -0.65]}>
          <boxGeometry args={[5.4, 1.4, 0.22]} />
          <meshStandardMaterial {...woodPBR} />
        </mesh>
        {[-2.2, 2.2].map((bx, i) => (
          <mesh key={i} position={[bx, 0.52, 0]}>
            <boxGeometry args={[0.28, 1.04, 1.3]} />
            <meshStandardMaterial color="#334155" roughness={0.6} />
          </mesh>
        ))}
      </group>

      {/* Toby leaning slightly toward pigeon with Glowing Microwave Window + Spinning Burrito on his mouth! */}
      <group position={[-0.75, 0, 0.15]} rotation={[0, 0.24, active ? -0.08 : 0]}>
        <RobloxSeedCharacter
          outfit="Casual_GreyHoodie"
          hair="Brown_Floof"
          skinColor="#F2CCA8"
          pose="idle"
          useLiveFace
          liveFaceMood="neutral"
          eyeLook={[0.45, -0.1]}
          smoothPhysics
        />
        {active && <MicrowaveMouth3D position={[0, 4.18, 0.72]} active />}
        <GroundedShadow position={[0, 0, 0]} radius={1.25} />
      </group>

      {/* Confused Bowtie Pigeon staring right back from the bench armrest! */}
      <group position={[2.0, 1.2, 0.05]} rotation={[0, -0.65, 0]}>
        <BowtiePigeon3D scale={1.35} />
      </group>
    </group>
  );
};

/* ============================================================================
 * Scene 5: Levitating Silent Protagonist Gliding Past Baffled Chad!
 * ========================================================================== */
const Scene05FloatSilence: React.FC<{rms: number}> = ({rms}) => {
  const frame = useCurrentFrame();
  const dur = SC.scene05_float_silence.endFrame - SC.scene05_float_silence.startFrame;
  const glideZ = interpolate(frame, [0, dur], [-2.5, 2.0], {extrapolateRight: 'clamp'});
  const hoverY = 0.65 + Math.sin(frame * 0.12) * 0.12;

  return (
    <group>
      <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="dayStudio" />
      <CursedTownBackdrop />
      <LivingAmbientLayer preset="sunnyTown" />

      {/* Protagonist floating smoothly 2 inches above ground with glowing cyan rings */}
      <group position={[-0.6, 0, glideZ]}>
        <RobloxSeedCharacter
          outfit="Street_Hoodie_Green"
          hair="Black_Messy_Anime"
          skinColor="#F2CCA8"
          pose="smugFold"
          position={[0, hoverY, 0]}
          useLiveFace
          liveFaceMood="smug"
          mouthOpen={rms}
          smoothPhysics
        />
        <HoverAuraRings3D position={[0, 0, 0]} intensity={1.0} />
        <GroundedShadow position={[0, 0, 0]} radius={1.3} heightAboveFloor={hoverY} />
      </group>

      {/* Completely baffled Chad cleanly spaced outside Protagonist's shoulder */}
      <group position={[3.15, 0.28, -1.6]} rotation={[0, -0.45, 0]}>
        <RobloxSeedCharacter
          outfit="Businessman_Suit"
          hair="Brown_Floof"
          skinColor="#E6B891"
          pose="shocked"
          useLiveFace
          liveFaceMood="shocked"
          eyeLook={[-0.6, -0.2]}
          smoothPhysics
        />
        <GroundedShadow position={[0, 0, 0]} radius={1.2} />
      </group>
    </group>
  );
};

/* ============================================================================
 * Scene 6: Silent Grocery Hover + Background Shopper Slipping Into Bowling Pins!
 * ========================================================================== */
const Scene06GroceryHover: React.FC<{rms: number}> = ({rms}) => {
  const frame = useCurrentFrame();
  const crashLocal = SFX.groceryBowling - SC.scene06_grocery_hover.startFrame; // ~72
  const hoverY = 0.62 + Math.sin(frame * 0.12) * 0.1;
  const glideZ = interpolate(frame, [0, 180], [-1.5, 1.5], {extrapolateRight: 'clamp'});

  const slipped = frame >= crashLocal;
  const slipDt = Math.max(0, frame - crashLocal);
  const shopperY = slipped ? Math.max(0.2, 4.0 * Math.sin(Math.min(1, slipDt / 32) * Math.PI)) : 0;
  const shopperRotX = slipped ? slipDt * 0.24 : 0;

  return (
    <group>
      <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor={false} volumetricShafts={false} enableFog={false} />
      <StudioEnvironmentIBL preset="dayStudio" />
      <GroceryStore />

      {/* Protagonist serenely hovering down open left grocery lane */}
      <group position={[-1.65, 0, glideZ + 1.2]}>
        <RobloxSeedCharacter
          outfit="Street_Hoodie_Green"
          hair="Black_Messy_Anime"
          skinColor="#F2CCA8"
          pose="smugFold"
          position={[0, hoverY, 0]}
          useLiveFace
          liveFaceMood="smug"
          mouthOpen={rms}
          smoothPhysics
        />
        <HoverAuraRings3D position={[0, 0, 0]} />
        <GroundedShadow position={[0, 0, 0]} radius={1.25} heightAboveFloor={hoverY} />

        {/* Telekinetic floating shopping basket + golden loaf of bread */}
        <group position={[1.55, 2.25 + Math.sin(frame * 0.14) * 0.18, 0.55]}>
          <mesh>
            <boxGeometry args={[1.2, 0.68, 0.85]} />
            <meshStandardMaterial color="#ef4444" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.52 + Math.sin(frame * 0.2) * 0.15, 0]} rotation={[0, 0, 0.2]}>
            <boxGeometry args={[0.92, 0.42, 0.48]} />
            <meshStandardMaterial color="#d97706" roughness={0.75} />
          </mesh>
        </group>
      </group>

      {/* Background shopper & bowling pin tower cleanly in open tiled aisle IN FRONT of blue counter (ZERO clipping!) */}
      <group position={[1.85, shopperY, 0.2]} rotation={[shopperRotX, 0, slipped ? slipDt * 0.15 : 0]}>
        <RobloxSeedCharacter
          outfit="Worker_HiVis"
          hair="Brown_Floof"
          skinColor="#E6B891"
          pose={slipped ? 'balloonPanic' : 'walk'}
          useLiveFace
          liveFaceMood="shocked"
        />
      </group>
      <GroceryBowlingTower3D crashFrame={crashLocal + 6} position={[2.25, 0, -0.95]} scale={1.38} />
    </group>
  );
};

/* ============================================================================
 * Scene 7: Chess vs. Clown-Horn Bowtie Pigeon (Inflating Red Clown Nose!)
 * ========================================================================== */
const Scene07PigeonHonk: React.FC<{rms: number}> = ({rms}) => {
  const honk1Local = SFX.pigeonHonk1 - SC.scene07_pigeon_honk.startFrame;
  const honk2Local = SFX.pigeonHonk2 - SC.scene07_pigeon_honk.startFrame;

  return (
    <group>
      <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="dayStudio" />
      <CursedTownBackdrop />
      <LivingAmbientLayer preset="sunnyTown" />

      <ClownNosePigeonChess3D honkFrames={[honk1Local, honk2Local]} position={[0.4, 0, 0]} />

      <RobloxSeedCharacter
        outfit="Street_Hoodie_Green"
        hair="Black_Messy_Anime"
        skinColor="#F2CCA8"
        pose="dramaticPoint"
        position={[-1.8, 0, 0.2]}
        rotation={[0, 0.48, 0]}
        useLiveFace
        liveFaceMood="neutral"
        eyeLook={[0.55, -0.15]}
        mouthOpen={rms}
        speechGestures
        smoothPhysics
      />
      <GroundedShadow position={[-1.8, 0, 0.2]} radius={1.25} />
    </group>
  );
};

/* ============================================================================
 * Scene 8: Chad's Neon RGB Drip Taunt on Festival Stage
 * ========================================================================== */
const Scene08ChadRgbDrip: React.FC<{rms: number}> = ({rms}) => {
  const frame = useCurrentFrame();
  const stagePBR = useRobloxPBRSurface('polishedMarble', '#e2e8f0', 4, 4);
  const hoverY = 0.65 + Math.sin(frame * 0.14) * 0.1;

  return (
    <group>
      <CinemaAtmosphere preset="goldenHour" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="sunsetWarm" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[32, 32]} />
        <meshStandardMaterial {...stagePBR} />
      </mesh>
      <CrowdSpawner count={12} behavior="cheering" centerZ={-7.5} spread={10} />

      {/* Hovering Protagonist cleanly spaced on left (ZERO arm overlap with Chad!) */}
      <group position={[-2.4, 0, 0.2]} rotation={[0, 0.26, 0]}>
        <RobloxSeedCharacter
          outfit="Street_Hoodie_Green"
          hair="Black_Messy_Anime"
          skinColor="#F2CCA8"
          pose="smugFold"
          position={[0, hoverY, 0]}
          useLiveFace
          liveFaceMood="neutral"
          eyeLook={[0.55, 0]}
          smoothPhysics
        />
        <HoverAuraRings3D position={[0, 0, 0]} />
        <GroundedShadow position={[0, 0, 0]} radius={1.2} heightAboveFloor={hoverY} />
      </group>

      {/* Sleek black-and-gold riser elevating Chad's glowing rainbow RGB sneakers clearly ABOVE bottom subtitles! */}
      <group position={[2.25, 0, 0.25]}>
        <mesh position={[0, 0.52, 0]}>
          <boxGeometry args={[2.9, 1.04, 2.4]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[2.96, 0.08, 2.46]} />
          <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={0.4} metalness={0.8} roughness={0.2} />
        </mesh>
        <group position={[0, 1.08, 0]} rotation={[0, -0.28, 0]}>
          <RobloxSeedCharacter
            outfit="Businessman_Suit"
            hair="Brown_Floof"
            skinColor="#E6B891"
            pose="evilLaugh"
            useLiveFace
            liveFaceMood="smug"
            mouthOpen={rms}
            speechGestures
            smoothPhysics
          />
          <RgbNeonSneakers3D position={[0, 0, 0]} />
        </group>
      </group>
    </group>
  );
};

/* ============================================================================
 * Scene 9: Nuclear Reverb Step — Neon-Green Shockwave Rockets Chad Into Sky!
 * ========================================================================== */
const Scene09NuclearReverb: React.FC = () => {
  const frame = useCurrentFrame();
  const blastLocal = SFX.chadNuclearStep - SC.scene09_nuclear_reverb.startFrame; // ~46
  const blasted = frame >= blastLocal;
  const dt = Math.max(0, frame - blastLocal);
  const stagePBR = useRobloxPBRSurface('polishedMarble', '#e2e8f0', 4, 4);

  const chadY = blasted ? dt * 0.32 + dt * dt * 0.004 : 0;
  const chadRotY = blasted ? dt * 0.42 : -0.28;
  const chadRotX = blasted ? dt * 0.16 : 0;

  return (
    <group>
      <CinemaAtmosphere preset="goldenHour" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="sunsetWarm" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[32, 32]} />
        <meshStandardMaterial {...stagePBR} />
      </mesh>
      <CrowdSpawner count={10} behavior="stunnedFreeze" centerZ={-7.5} spread={10} />

      {/* Protagonist calmly hovering on left */}
      <group position={[-2.3, 0, 0.6]} rotation={[0, 0.28, 0]}>
        <RobloxSeedCharacter
          outfit="Street_Hoodie_Green"
          hair="Black_Messy_Anime"
          skinColor="#F2CCA8"
          pose="fingerGuns"
          position={[0, 0.65, 0]}
          useLiveFace
          liveFaceMood="smug"
          eyeLook={[0.45, 0.45]}
          smoothPhysics
        />
        <HoverAuraRings3D position={[0, 0, 0]} />
        <GroundedShadow position={[0, 0, 0]} radius={1.2} heightAboveFloor={0.65} />
      </group>

      {/* Chad slamming RGB sneakers -> rocketing spinning straight into clouds! */}
      <group position={[1.4, chadY, -0.3]} rotation={[chadRotX, chadRotY, blasted ? dt * 0.18 : 0]}>
        <RobloxSeedCharacter
          outfit="Businessman_Suit"
          hair="Brown_Floof"
          skinColor="#E6B891"
          pose={blasted ? 'balloonPanic' : 'stompRage'}
          useLiveFace
          liveFaceMood="shocked"
        />
        <RgbNeonSneakers3D position={[0, 0, 0]} />
      </group>

      {/* Double layered vivid neon-green cartoon reverb shockwave rings! */}
      {blasted && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.4, 0.14, -0.3]} scale={1.1 + dt * 0.52}>
            <ringGeometry args={[1.05, 2.05, 32]} />
            <meshBasicMaterial
              color="#22c55e"
              transparent
              opacity={Math.max(0, 1 - dt / 36)}
              depthWrite={false}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.4, 0.18, -0.3]} scale={0.75 + dt * 0.42}>
            <ringGeometry args={[0.8, 1.35, 32]} />
            <meshBasicMaterial
              color="#bbf7d0"
              transparent
              opacity={Math.max(0, 1 - dt / 32)}
              depthWrite={false}
            />
          </mesh>
          <ExplosionBurst3D position={[1.4, 1.2, -0.3]} startFrame={blastLocal} scale={1.35} />
        </>
      )}
    </group>
  );
};

/* ============================================================================
 * Scene 10: The Silent King — Golden Crown + Giant White Headphones + Crawling Town!
 * ========================================================================== */
const Scene10SilentKing: React.FC<{rms: number}> = ({rms}) => {
  const frame = useCurrentFrame();
  const hoverY = 0.95 + Math.sin(frame * 0.12) * 0.12;

  return (
    <group>
      <CinemaAtmosphere preset="goldenHour" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="sunsetWarm" />
      <CursedTownBackdrop isGolden />
      <LivingAmbientLayer preset="goldenTown" />

      {/* Majestic Hovering Silent King wearing Golden Crown + Giant Noise-Canceling Headphones */}
      <group position={[0, 0, 0.6]}>
        <group position={[0, hoverY, 0]}>
          <RobloxSeedCharacter
            outfit="Street_Hoodie_Green"
            hair="Black_Messy_Anime"
            skinColor="#F2CCA8"
            pose="smugFold"
            headProp="crown"
            useLiveFace
            liveFaceMood="smug"
            mouthOpen={rms}
            smoothPhysics
          />
          <NoiseCancelHeadphones3D position={[0, 4.48, 0]} />
        </group>
        <HoverAuraRings3D position={[0, 0, 0]} intensity={1.1} />
        <GroundedShadow position={[0, 0, 0]} radius={1.4} heightAboveFloor={hoverY} />
      </group>

      {/* Humbled townsfolk crawling carefully on hands & knees below so they make zero footsteps! */}
      <group position={[-3.0, 0, -1.0]} rotation={[0, 0.45, 0]}>
        <RobloxSeedCharacter
          outfit="Businessman_Suit"
          hair="Brown_Floof"
          skinColor="#E6B891"
          pose="crawlDesperate"
          useLiveFace
          liveFaceMood="sad"
        />
        <GroundedShadow position={[0, 0, 0]} radius={1.2} />
      </group>
      <group position={[3.0, 0, -1.0]} rotation={[0, -0.45, 0]}>
        <RobloxSeedCharacter
          outfit="Casual_GreyHoodie"
          hair="Brown_Floof"
          skinColor="#F2CCA8"
          pose="crawlDesperate"
          useLiveFace
          liveFaceMood="sad"
        />
        <GroundedShadow position={[0, 0, 0]} radius={1.2} />
      </group>
    </group>
  );
};

/* ============================================================================
 * Scene 11: Floating Battery 1% -> 0% & Dropping Softly to Sidewalk
 * ========================================================================== */
const Scene11BatteryZero: React.FC<{rms: number}> = ({rms}) => {
  const frame = useCurrentFrame();
  const batLocal = SFX.batteryLow - SC.scene11_battery_zero.startFrame; // ~44
  const dropY =
    frame < batLocal + 16
      ? 0.85 + Math.sin(frame * 0.14) * 0.08
      : interpolate(frame, [batLocal + 16, batLocal + 68], [0.85, 0.05], {extrapolateRight: 'clamp'});
  const auraFlicker =
    frame < batLocal
      ? 1
      : frame < batLocal + 22
        ? (Math.floor(frame / 3) % 2 === 0 ? 0.65 : 0.08)
        : 0;

  return (
    <group>
      <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="dayStudio" />
      <CursedTownBackdrop />
      <LivingAmbientLayer preset="sunnyTown" />

      <group position={[0, 0, 0]}>
        <group position={[0, dropY, 0]}>
          <RobloxSeedCharacter
            outfit="Street_Hoodie_Green"
            hair="Black_Messy_Anime"
            skinColor="#F2CCA8"
            pose={frame >= batLocal + 16 ? 'shocked' : 'idle'}
            headProp="crown"
            useLiveFace
            liveFaceMood={frame >= batLocal ? 'shocked' : 'neutral'}
            eyeLook={[0, -0.45]}
            mouthOpen={rms}
            smoothPhysics
          />
          <NoiseCancelHeadphones3D position={[0, 4.48, 0]} />
        </group>
        {auraFlicker > 0 && <HoverAuraRings3D position={[0, 0, 0]} intensity={auraFlicker} />}
        <GroundedShadow position={[0, 0, 0]} radius={1.3} heightAboveFloor={dropY} />
      </group>
    </group>
  );
};

/* ============================================================================
 * Scene 12: First Step Plays EVERY Cursed Sound At Once (Volcano Eruption + Fainting Pigeon!)
 * ========================================================================== */
const Scene12CursedAvalanche: React.FC<{rms: number}> = ({rms}) => {
  const frame = useCurrentFrame();
  const impactLocal = SFX.avalancheImpact - SC.scene12_cursed_avalanche.startFrame; // ~8
  const erupted = frame >= impactLocal;
  const faintAngle = erupted
    ? interpolate(frame, [impactLocal + 6, impactLocal + 26], [0, Math.PI / 2], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  return (
    <group>
      <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="dayStudio" />
      <CursedTownBackdrop />
      <LivingAmbientLayer preset="sunnyTown" />

      <group position={[0, 0, 0]}>
        <RobloxSeedCharacter
          outfit="Street_Hoodie_Green"
          hair="Black_Messy_Anime"
          skinColor="#F2CCA8"
          pose={erupted ? 'shockedBackstep' : 'walk'}
          headProp="crown"
          useLiveFace
          liveFaceMood="shocked"
          mouthOpen={rms}
          smoothPhysics
        />
        <NoiseCancelHeadphones3D position={[0, 4.48, 0]} />
        <GroundedShadow position={[0, 0, 0]} radius={1.3} />
      </group>

      {erupted && <CursedVolcanoEruption3D startFrame={impactLocal} position={[0, 0.15, 0.55]} />}

      {/* Bowtie Pigeon fainting sideways onto the grass! */}
      <group position={[2.6, 0.28, 0.4]} rotation={[0, -0.4, faintAngle]}>
        <BowtiePigeon3D scale={1.3} />
      </group>
    </group>
  );
};

/* ============================================================================
 * Scene 13: Deadpan Duck-Squeak Wink Close-Up + Settling Smoke + Final HUSS! #4
 * ========================================================================== */
const Scene13DuckWink: React.FC<{globalFrame: number}> = ({globalFrame}) => {
  const frame = useCurrentFrame();
  const isWinking = globalFrame >= SFX.winkDuckSqueak; // 36.90s crisp closed right-eye wink!

  return (
    <group>
      <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts={false} />
      <StudioEnvironmentIBL preset="dayStudio" />
      <CursedTownBackdrop />

      <group position={[0, 0, 0]}>
        <RobloxSeedCharacter
          outfit="Street_Hoodie_Green"
          hair="Black_Messy_Anime"
          skinColor="#F2CCA8"
          pose="idle"
          headProp="crown"
          useLiveFace
          liveFaceMood="neutral"
          eyeLook={[0, 0]}
          autoBlink={false}
          winkRightEye={isWinking}
        />
        <NoiseCancelHeadphones3D position={[0, 4.48, 0]} />
      </group>

      {/* Soft settling cartoon smoke puffs drifting gently past in foreground */}
      {[-1.5, 1.6, -0.8].map((sx, i) => (
        <mesh key={i} position={[sx, 2.8 + frame * 0.015 + i * 0.3, 1.4 - i * 0.2]}>
          <sphereGeometry args={[0.55, 10, 8]} />
          <meshStandardMaterial color="#f1f5f9" transparent opacity={Math.max(0, 0.38 - frame * 0.004)} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/* ============================================================================
 * Main Composition: InThisTownCursedSounds (39.0s, 1080x1920, 60 FPS, 2340f)
 * ========================================================================== */
export const InThisTownCursedSounds: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const activeRms = getActiveRms(frame);

  const shots: CinemaShotCue[] = useMemo(
    () => [
      {
        id: 's1',
        preset: 'trackingSideScroll',
        startFrame: SC.scene01_street.startFrame,
        endFrame: SC.scene01_street.endFrame,
        target: (_f, lf) => [0, 2.7, interpolate(lf, [0, 240], [-3.8, 2.2], {extrapolateRight: 'clamp'})],
        distanceScale: 1.55,
      },
      {
        id: 's2',
        preset: 'handheldChaos',
        startFrame: SC.scene02_chad_pipe.startFrame,
        endFrame: SC.scene02_chad_pipe.endFrame,
        target: [0.2, 2.8, 0.2],
        distanceScale: 1.58,
        shakeScale: 0.45,
      },
      {
        id: 's3',
        preset: 'dutchAngleTension',
        startFrame: SC.scene03_rose_bsod.startFrame,
        endFrame: SC.scene03_rose_bsod.endFrame,
        target: [0, 4.1, 0],
        distanceScale: 1.62,
      },
      {
        id: 's4',
        preset: 'dollyZoom',
        startFrame: SC.scene04_toby_microwave.startFrame,
        endFrame: SC.scene04_toby_microwave.endFrame,
        target: [0.35, 3.0, 0.1],
        distanceScale: 1.38,
      },
      {
        id: 's5',
        preset: 'lowAngleHero',
        startFrame: SC.scene05_float_silence.startFrame,
        endFrame: SC.scene05_float_silence.endFrame,
        target: [0.4, 2.6, 0.0],
        distanceScale: 2.18,
      },
      {
        id: 's6',
        preset: 'trackingSideScroll',
        startFrame: SC.scene06_grocery_hover.startFrame,
        endFrame: SC.scene06_grocery_hover.endFrame,
        target: [0.2, 2.75, 0.3],
        distanceScale: 1.98,
      },
      {
        id: 's7',
        preset: 'dollyZoom',
        startFrame: SC.scene07_pigeon_honk.startFrame,
        endFrame: SC.scene07_pigeon_honk.endFrame,
        target: [-0.05, 2.7, 0.1],
        distanceScale: 1.78,
      },
      {
        id: 's8',
        preset: 'lowAngleHero',
        startFrame: SC.scene08_chad_rgb_drip.startFrame,
        endFrame: SC.scene08_chad_rgb_drip.endFrame,
        target: [0, 2.55, 0.2],
        distanceScale: 2.42,
      },
      {
        id: 's9',
        preset: 'dramaticPullBack',
        startFrame: SC.scene09_nuclear_reverb.startFrame,
        endFrame: SC.scene09_nuclear_reverb.endFrame,
        target: [0, 3.6, -0.5],
        distanceScale: 2.45,
      },
      {
        id: 's10',
        preset: 'lowAngleHero',
        startFrame: SC.scene10_silent_king.startFrame,
        endFrame: SC.scene10_silent_king.endFrame,
        target: [0, 3.1, -0.2],
        distanceScale: 2.35,
      },
      {
        id: 's11',
        preset: 'dollyZoom',
        startFrame: SC.scene11_battery_zero.startFrame,
        endFrame: SC.scene11_battery_zero.endFrame,
        target: [0, 3.1, 0],
        distanceScale: 1.38,
      },
      {
        id: 's12',
        preset: 'handheldChaos',
        startFrame: SC.scene12_cursed_avalanche.startFrame,
        endFrame: SC.scene12_cursed_avalanche.endFrame,
        target: [0.3, 2.7, 0.3],
        distanceScale: 1.85,
        shakeScale: 1.15,
      },
      {
        id: 's13',
        preset: 'dollyZoom',
        startFrame: SC.scene13_duck_wink.startFrame,
        endFrame: SC.scene13_duck_wink.endFrame,
        target: [0, 4.18, 0],
        distanceScale: 0.68,
      },
    ],
    [],
  );

  const captions: CaptionCue[] = useMemo(
    () =>
      timeline.lines.map((l) => ({
        text: l.text.toUpperCase(),
        startFrame: l.startFrame,
        endFrame: l.endFrame,
        words: l.words.map((w) => ({
          text: w.text.toUpperCase(),
          startFrame: w.startFrame,
          endFrame: w.endFrame,
        })),
      })),
    [],
  );

  // All 4 HUSS! popups + punchy comic meme SFX badges (safely placed so zero face/subtitle overlap!)
  const callouts: CalloutCue[] = useMemo(
    () => [
      ...CURSED_SOUNDS_HUSS_FRAMES.map((hf, idx) => ({
        text: 'HUSS!',
        startFrame: hf,
        durationFrames: 48,
        xPercent: 50,
        yPercent: 24,
        rotateDeg: idx % 2 === 0 ? -8 : 7,
        color: '#FFE600',
        badgeColor: '#dc2626',
        fontSize: 108,
      })),
      {text: '*HONK!*', startFrame: SFX.streetHonk, durationFrames: 26, xPercent: 74, yPercent: 34, rotateDeg: 9, color: '#ffffff', badgeColor: '#ef4444', fontSize: 56},
      {text: '*BOING!*', startFrame: SFX.streetBoing, durationFrames: 26, xPercent: 26, yPercent: 36, rotateDeg: -9, color: '#ffffff', badgeColor: '#22c55e', fontSize: 56},
      {text: '*METAL PIPE!*', startFrame: SFX.chadMetalPipe, durationFrames: 34, xPercent: 50, yPercent: 24, rotateDeg: -7, color: '#f8fafc', badgeColor: '#475569', fontSize: 66},
      {text: '*MMMM BEEP!*', startFrame: SFX.tobyMicrowave, durationFrames: 36, xPercent: 50, yPercent: 24, rotateDeg: -6, color: '#fef08a', badgeColor: '#b45309', fontSize: 62},
      {text: '*STRIKE!*', startFrame: SFX.groceryBowling, durationFrames: 30, xPercent: 74, yPercent: 18, rotateDeg: 9, color: '#ffffff', badgeColor: '#dc2626', fontSize: 56},
      {text: '*HONK!*', startFrame: SFX.pigeonHonk1, durationFrames: 24, xPercent: 72, yPercent: 34, rotateDeg: 8, color: '#ffffff', badgeColor: '#ef4444', fontSize: 60},
      {text: '*HONK!*', startFrame: SFX.pigeonHonk2, durationFrames: 24, xPercent: 72, yPercent: 30, rotateDeg: -8, color: '#ffffff', badgeColor: '#ef4444', fontSize: 60},
      {text: '*REVERB!*', startFrame: SFX.chadNuclearStep, durationFrames: 34, xPercent: 50, yPercent: 17, rotateDeg: -7, color: '#bbf7d0', badgeColor: '#15803d', fontSize: 68},
      {text: '*SQUEAK!*', startFrame: SFX.winkDuckSqueak, durationFrames: 28, xPercent: 72, yPercent: 30, rotateDeg: 8, color: '#fef08a', badgeColor: '#ca8a04', fontSize: 56},
    ],
    [],
  );

  const audioManifest: AudioDirectorManifest = useMemo(
    () => ({
      bgmTracks: [
        // Nostalgic Dreamcore BGM softly ducked so cursed meme soundboard SFX cut straight through!
        {
          src: 'audio/drinks_beer/bgm_dreamcore.wav',
          startFrame: 0,
          durationInFrames: SC.scene09_nuclear_reverb.startFrame - 6,
          baseVolume: 0.22,
          duckedVolume: 0.1,
        },
        // Majestic orchestral choir for Scene 10 Silent King
        {
          src: BGM_FILES.choir,
          startFrame: SC.scene10_silent_king.startFrame,
          durationInFrames: SC.scene10_silent_king.endFrame - SC.scene10_silent_king.startFrame,
          baseVolume: 0.28,
          duckedVolume: 0.14,
        },
        // TOTAL BGM SILENCE from Scene 11 ("Wait.") through Scene 13 for maximum shitpost punch!
      ],
      voClips: timeline.lines.map((l) => ({
        src: l.src,
        startFrame: l.startFrame,
        durationInFrames: Math.max(10, l.endFrame - l.startFrame + 6),
        volume: 1.0,
        rmsPerFrame: l.rmsPerFrame,
      })),
      sfxClips: [
        {src: 'audio/cursed_sounds/clown_honk.wav', startFrame: SFX.streetHonk, volume: 0.72},
        {src: 'audio/cursed_sounds/cartoon_boing.wav', startFrame: SFX.streetBoing, volume: 0.72},
        {src: 'audio/cursed_sounds/wet_squelch.wav', startFrame: SFX.streetSquelch, volume: 0.68},
        {src: 'audio/cursed_sounds/duck_quack.wav', startFrame: SFX.streetQuack, volume: 0.72},
        {src: 'audio/cursed_sounds/metal_pipe_clang.wav', startFrame: SFX.chadMetalPipe, volume: 0.92},
        {src: 'audio/cursed_sounds/windows_shutdown_chime.wav', startFrame: SFX.roseShutdown, volume: 0.85},
        {src: 'audio/cursed_sounds/microwave_hum_beep.wav', startFrame: SFX.tobyMicrowave, volume: 0.84},
        {src: 'audio/cursed_sounds/cartoon_slip_bowling.wav', startFrame: SFX.groceryBowling, volume: 0.8},
        {src: 'audio/cursed_sounds/clown_honk.wav', startFrame: SFX.pigeonHonk1, volume: 0.82},
        {src: 'audio/cursed_sounds/clown_honk.wav', startFrame: SFX.pigeonHonk2, volume: 0.82},
        sfxCue('laughDeep', SC.scene08_chad_rgb_drip.startFrame + 16, 0.68),
        {src: 'audio/cursed_sounds/reverb_fart_echo.wav', startFrame: SFX.chadNuclearStep, volume: 0.95},
        {src: 'audio/cursed_sounds/metal_pipe_clang.wav', startFrame: SFX.chadNuclearStep + 22, volume: 0.78},
        sfxCue('vineBoom', CURSED_SOUNDS_HUSS_FRAMES[2], 0.95),
        {src: 'audio/cursed_sounds/taco_bell_gong.wav', startFrame: SFX.tacoBellGong, volume: 0.92},
        {src: 'audio/cursed_sounds/battery_slide_down.wav', startFrame: SFX.batteryLow, volume: 0.82},
        {src: 'audio/cursed_sounds/cursed_avalanche.wav', startFrame: SFX.avalancheImpact, volume: 0.96},
        sfxCue('vineBoom', SFX.avalancheImpact + 88, 0.9),
        {src: 'audio/cursed_sounds/rubber_duck_squeak.wav', startFrame: SFX.winkDuckSqueak, volume: 0.85},
      ],
      hussFrames: CURSED_SOUNDS_HUSS_FRAMES,
      hussSrc: timeline.hussSrc,
      hussVolume: 0.78,
    }),
    [],
  );

  // Top Scoreboard Banner (Scenes 8, 9, 10)
  let topBannerText = '';
  let topBannerColor = '#38bdf8';
  if (frame >= SC.scene08_chad_rgb_drip.startFrame && frame < SFX.chadNuclearStep) {
    topBannerText = 'SILENCE 00 – 00 NOISE';
    topBannerColor = '#38bdf8';
  } else if (frame >= SFX.chadNuclearStep && frame < SC.scene10_silent_king.startFrame) {
    topBannerText = 'SILENCE 50 – 00 NOISE';
    topBannerColor = '#4ade80';
  } else if (frame >= SC.scene10_silent_king.startFrame && frame < SC.scene10_silent_king.endFrame) {
    topBannerText = 'ME 50 – 0 CHAD • SILENT KING';
    topBannerColor = '#facc15';
  }

  // Holographic Floating Battery HUD for Scene 11 (cleanly at top: 24% — zero face/subtitle overlap!)
  const showBatteryHud = frame >= SC.scene11_battery_zero.startFrame && frame < SC.scene11_battery_zero.endFrame;
  const batteryIsZero = frame >= SFX.batteryLow + 14;
  const batteryBlink = Math.floor(frame / 6) % 2 === 0;

  // Smooth fade to pure black at end (38.25s -> 39.00s = f2295 -> f2340)
  const fadeOutOpacity = interpolate(frame, [2295, CURSED_SOUNDS_DURATION], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#020617'}}>
      <AudioDirector manifest={audioManifest} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 46, near: 0.03, far: 2500, position: [0, 3.2, 13]}}
      >
        <CinemaCameraRig
          shots={shots}
          impactFrames={[...CURSED_SOUNDS_HUSS_FRAMES, SFX.chadMetalPipe, SFX.chadNuclearStep, SFX.avalancheImpact]}
          smoothDamping
          dampingFrames={7}
        />

        <Sequence layout="none" from={SC.scene01_street.startFrame} durationInFrames={SC.scene01_street.endFrame - SC.scene01_street.startFrame}>
          <Scene01Street rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene02_chad_pipe.startFrame} durationInFrames={SC.scene02_chad_pipe.endFrame - SC.scene02_chad_pipe.startFrame}>
          <Scene02ChadPipe rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene03_rose_bsod.startFrame} durationInFrames={SC.scene03_rose_bsod.endFrame - SC.scene03_rose_bsod.startFrame}>
          <Scene03RoseBsod />
        </Sequence>
        <Sequence layout="none" from={SC.scene04_toby_microwave.startFrame} durationInFrames={SC.scene04_toby_microwave.endFrame - SC.scene04_toby_microwave.startFrame}>
          <Scene04TobyMicrowave />
        </Sequence>
        <Sequence layout="none" from={SC.scene05_float_silence.startFrame} durationInFrames={SC.scene05_float_silence.endFrame - SC.scene05_float_silence.startFrame}>
          <Scene05FloatSilence rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene06_grocery_hover.startFrame} durationInFrames={SC.scene06_grocery_hover.endFrame - SC.scene06_grocery_hover.startFrame}>
          <Scene06GroceryHover rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene07_pigeon_honk.startFrame} durationInFrames={SC.scene07_pigeon_honk.endFrame - SC.scene07_pigeon_honk.startFrame}>
          <Scene07PigeonHonk rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene08_chad_rgb_drip.startFrame} durationInFrames={SC.scene08_chad_rgb_drip.endFrame - SC.scene08_chad_rgb_drip.startFrame}>
          <Scene08ChadRgbDrip rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene09_nuclear_reverb.startFrame} durationInFrames={SC.scene09_nuclear_reverb.endFrame - SC.scene09_nuclear_reverb.startFrame}>
          <Scene09NuclearReverb />
        </Sequence>
        <Sequence layout="none" from={SC.scene10_silent_king.startFrame} durationInFrames={SC.scene10_silent_king.endFrame - SC.scene10_silent_king.startFrame}>
          <Scene10SilentKing rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene11_battery_zero.startFrame} durationInFrames={SC.scene11_battery_zero.endFrame - SC.scene11_battery_zero.startFrame}>
          <Scene11BatteryZero rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene12_cursed_avalanche.startFrame} durationInFrames={SC.scene12_cursed_avalanche.endFrame - SC.scene12_cursed_avalanche.startFrame}>
          <Scene12CursedAvalanche rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene13_duck_wink.startFrame} durationInFrames={SC.scene13_duck_wink.endFrame - SC.scene13_duck_wink.startFrame}>
          <Scene13DuckWink globalFrame={frame} />
        </Sequence>
      </ThreeCanvas>

      <LensPolishOverlay preset="warmSun" sunPosPct={[78, 16]} intensity={0.78} />

      {/* Radial Manga Speed Lines during Nuclear Reverb Blast & Cursed Avalanche */}
      {((frame >= SFX.chadNuclearStep && frame < SFX.chadNuclearStep + 40) ||
        (frame >= SFX.avalancheImpact && frame < SC.scene13_duck_wink.startFrame)) && (
        <MangaSpeedLines mode="radial" opacity={0.46} />
      )}

      {/* 3-Frame High-Contrast Sakuga Impact Flash on HUSS! #3 + Cursed Avalanche */}
      <AnimeImpactFrames impactFrame={CURSED_SOUNDS_HUSS_FRAMES[2]} durationFrames={3} accentColor="#4ade80" />
      <AnimeImpactFrames impactFrame={SFX.avalancheImpact} durationFrames={3} accentColor="#facc15" />

      <CameraTransitionFX type="impactFlashCut" cutFrame={SC.scene06_grocery_hover.startFrame} />
      <CameraTransitionFX type="impactFlashCut" cutFrame={SC.scene10_silent_king.startFrame} />

      {/* Top Scoreboard Pill (Scenes 8-10) */}
      {topBannerText && (
        <div
          style={{
            position: 'absolute',
            top: 96,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '14px 32px',
            borderRadius: 999,
            background: 'rgba(15, 23, 42, 0.88)',
            border: `3px solid ${topBannerColor}`,
            color: '#ffffff',
            fontFamily: '"Arial Black", system-ui, sans-serif',
            fontWeight: 900,
            fontSize: 32,
            letterSpacing: 1.1,
            boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
            whiteSpace: 'nowrap',
            zIndex: 40,
          }}
        >
          {topBannerText}
        </div>
      )}

      {/* Holographic Single-Line Battery 1% -> 0% HUD safely at top: 10% well above golden crown! */}
      {showBatteryHud && (
        <div
          style={{
            position: 'absolute',
            top: '10%',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '12px 28px',
            borderRadius: 20,
            background: 'rgba(15, 23, 42, 0.92)',
            border: `4px solid ${batteryIsZero ? '#ef4444' : '#f97316'}`,
            color: batteryIsZero && batteryBlink ? '#ff3b3b' : '#ffffff',
            fontFamily: '"Arial Black", system-ui, sans-serif',
            fontWeight: 900,
            fontSize: 34,
            letterSpacing: 1.2,
            boxShadow: '0 0 32px rgba(239,68,68,0.55)',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            whiteSpace: 'nowrap',
            zIndex: 42,
          }}
        >
          <span>🪫 FLOAT BATTERY:</span>
          <span style={{color: '#ef4444'}}>{batteryIsZero ? '0%' : '1%'}</span>
        </div>
      )}

      {/* All 4 HUSS! Popups + Meme Soundboard Comic Badges */}
      <ComicCalloutLayer callouts={callouts} />

      {/* Centered 2-3 word karaoke captions at bottom ~11% (NO subtitle during silent wink beat!) */}
      <ShortsHUD captions={captions} topPercent={78} maxWordsPerChunk={3} />

      {/* Smooth Pure-Black Fade Out (38.25s -> 39.00s) */}
      {fadeOutOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#000000',
            opacity: fadeOutOpacity,
            pointerEvents: 'none',
            zIndex: 90,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
