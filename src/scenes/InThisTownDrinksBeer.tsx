import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {CinemaAtmosphere} from '../lighting/CinemaAtmosphere';
import {GroundedShadow, StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {useRobloxPBRSurface} from '../materials/PBRSurfacePack';
import {FootstepDustPuffs, LivingAmbientLayer} from '../locations/LivingAmbientLayer';
import {SwayingTree} from '../locations/LivingWorldProps';
import {CrowdSpawner} from '../locations/CrowdSpawner';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {CameraTransitionFX} from '../camera/CameraTransitionFX';
import {LensPolishOverlay} from '../vfx/LensPolishOverlay';
import {AuraFlame3D, ExplosionBurst3D, MoneyCashFountain3D} from '../vfx/WorldVFX3D';
import {AnimeImpactFrames, MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {ComicCalloutLayer, type CalloutCue} from '../components/ComicCallout';
import {AudioDirector, type AudioDirectorManifest} from '../audio/AudioDirector';
import {sfxCue} from '../audio/SFXRegistry';
import {BowtiePigeon3D, LockInDesk3D} from '../components/TimeSpeedProps';
import {
  AstronautBowtiePigeon3D,
  DrinkWaterBillboard3D,
  FoamSwimmingPool3D,
  GiantMugPodium3D,
  IceWaterFountain3D,
  KegSupercar3D,
  MoonLandscape3D,
  OrbitSatellite3D,
  QuantumHoloBoard3D,
  StonksSetup3D,
  WaterBottle3D,
} from '../components/DrinksBeerProps';
import {evaluateRagdollTumble} from '../physics/arcPhysics';
import timeline from '../data/drinks-beer-timeline.json';

export const DRINKS_BEER_DURATION = timeline.durationFrames;

const SC = Object.fromEntries(timeline.scenes.map((s) => [s.id, s])) as Record<
  string,
  {id: string; startFrame: number; endFrame: number}
>;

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
 * Shared Engine V8 PBR Town Street Backdrop + Detailed Multi-Story Town Hall
 * ========================================================================== */
const PBRTownBackdrop: React.FC<{isNight?: boolean; isGolden?: boolean}> = ({
  isNight = false,
  isGolden = false,
}) => {
  const asphaltPBR = useRobloxPBRSurface('wetAsphalt', isNight ? '#1b2030' : '#2d3340', 4, 8);
  const sidewalkPBR = useRobloxPBRSurface('studPlastic', isNight ? '#475569' : '#cbd5e1', 3, 12);
  const brickRedPBR = useRobloxPBRSurface('brickWall', '#b84b39', 3, 5);
  const brickBluePBR = useRobloxPBRSurface('brickWall', '#3b6ea5', 3, 5);
  const marblePBR = useRobloxPBRSurface('polishedMarble', isNight ? '#475569' : '#e2e8f0', 2, 2);

  const winColor = isNight ? '#fde047' : isGolden ? '#fed7aa' : '#93c5fd';
  const winEmissive = isNight ? '#facc15' : '#000000';
  const winIntensity = isNight ? 1.85 : 0;

  return (
    <group>
      {/* Main road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} receiveShadow>
        <planeGeometry args={[14, 48]} />
        <meshStandardMaterial {...asphaltPBR} />
      </mesh>
      {/* Dashed yellow stripes */}
      {[-18, -14, -10, -6, -2, 2, 6].map((z, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, z]}>
          <planeGeometry args={[0.28, 2.0]} />
          <meshStandardMaterial color="#facc15" roughness={0.5} />
        </mesh>
      ))}
      {/* Stud sidewalks */}
      <mesh position={[-8.2, 0.14, -6]} receiveShadow>
        <boxGeometry args={[5.4, 0.28, 48]} />
        <meshStandardMaterial {...sidewalkPBR} />
      </mesh>
      <mesh position={[8.2, 0.14, -6]} receiveShadow>
        <boxGeometry args={[5.4, 0.28, 48]} />
        <meshStandardMaterial {...sidewalkPBR} />
      </mesh>

      {/* Left Red Brick Building */}
      <group position={[-10.2, 6, -11]}>
        <mesh>
          <boxGeometry args={[5.6, 12, 8]} />
          <meshStandardMaterial {...brickRedPBR} />
        </mesh>
        {[-1.6, 1.6].map((wz) =>
          [2.2, -0.6, -3.4].map((wy, j) => (
            <mesh key={`${wz}_${j}`} position={[2.84, wy, wz]}>
              <boxGeometry args={[0.08, 1.35, 1.2]} />
              <meshStandardMaterial color={winColor} emissive={winEmissive} emissiveIntensity={winIntensity} roughness={0.2} />
            </mesh>
          )),
        )}
      </group>

      {/* Right Blue Brick Building */}
      <group position={[10.2, 6.8, -12]}>
        <mesh>
          <boxGeometry args={[5.6, 13.6, 8]} />
          <meshStandardMaterial {...brickBluePBR} />
        </mesh>
        {[-1.6, 1.6].map((wz) =>
          [2.8, 0.0, -2.8].map((wy, j) => (
            <mesh key={`${wz}_${j}`} position={[-2.84, wy, wz]}>
              <boxGeometry args={[0.08, 1.35, 1.2]} />
              <meshStandardMaterial
                color={isNight ? '#38bdf8' : winColor}
                emissive={isNight ? '#38bdf8' : '#000000'}
                emissiveIntensity={isNight ? 1.85 : 0}
                roughness={0.2}
              />
            </mesh>
          )),
        )}
      </group>

      {/* Stylized Multi-Story Roblox Town Hall Facade (replaces flat blank wall!) */}
      <group position={[0, 0, -24]}>
        {/* Main marble/cream facade */}
        <mesh position={[0, 5.2, 0]}>
          <boxGeometry args={[12.8, 10.4, 5.2]} />
          <meshStandardMaterial {...marblePBR} />
        </mesh>
        {/* Pitched roof pediment */}
        <mesh position={[0, 11.4, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[9.4, 3.2, 4]} />
          <meshStandardMaterial color={isNight ? '#1e293b' : '#334155'} roughness={0.65} />
        </mesh>
        {/* Glowing Clock Tower Medallion */}
        <mesh position={[0, 8.6, 2.66]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.25, 1.25, 0.14, 20]} />
          <meshStandardMaterial
            color="#fef9c3"
            emissive="#fde047"
            emissiveIntensity={isNight ? 1.6 : 0.35}
            roughness={0.2}
          />
        </mesh>
        {/* 4 White Classical Columns */}
        {[-4.4, -1.8, 1.8, 4.4].map((cx, idx) => (
          <mesh key={idx} position={[cx, 3.8, 2.85]}>
            <cylinderGeometry args={[0.32, 0.38, 7.6, 12]} />
            <meshStandardMaterial color={isNight ? '#cbd5e1' : '#ffffff'} roughness={0.4} />
          </mesh>
        ))}
        {/* Grand Entrance Doorway */}
        <mesh position={[0, 1.9, 2.66]}>
          <boxGeometry args={[2.2, 3.8, 0.12]} />
          <meshStandardMaterial color="#451a03" roughness={0.6} />
        </mesh>
        {/* 2 Rows of Glowing Windows */}
        {[-3.4, 3.4].map((wx) =>
          [2.8, 6.2].map((wy, j) => (
            <mesh key={`${wx}_${j}`} position={[wx, wy, 2.66]}>
              <boxGeometry args={[1.45, 1.85, 0.1]} />
              <meshStandardMaterial
                color={winColor}
                emissive={winEmissive}
                emissiveIntensity={winIntensity}
                roughness={0.2}
              />
            </mesh>
          )),
        )}
      </group>

      {/* Flanking swaying street trees for lively sidewalk depth */}
      <SwayingTree position={[-6.8, 0.28, -16]} />
      <SwayingTree position={[6.8, 0.28, -16]} />
    </group>
  );
};

/* ============================================================================
 * Scene 1: Sunny Town Street — Hand-welded H2O bottle & mugs + rich Town Hall
 * ========================================================================== */
const Scene01Street: React.FC<{rms: number}> = ({rms}) => {
  const frame = useCurrentFrame();
  const dur = SC.scene01_street.endFrame - SC.scene01_street.startFrame;
  const walkZ = interpolate(frame, [0, dur], [-1.8, 2.0], {extrapolateRight: 'clamp'});

  return (
    <group>
      <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="dayStudio" />
      <PBRTownBackdrop />
      <LivingAmbientLayer preset="sunnyTown" />

      {/* Protagonist walking calmly holding hand-welded H2O bottle */}
      <group position={[0, 0, walkZ]}>
        <RobloxSeedCharacter
          outfit="Street_Hoodie_Green"
          hair="Black_Messy_Anime"
          skinColor="#F2CCA8"
          pose="sipCoffee"
          position={[0, 0, 0]}
          useLiveFace
          liveFaceMood="smug"
          eyeLook={[Math.sin(frame * 0.06) * 0.3, 0.05]}
          mouthOpen={rms}
          speechGestures
          socketAttachments={[{socket: 'rightHand', item: 'waterBottle', scale: 1.05}]}
        />
        <GroundedShadow position={[0, 0, 0]} radius={1.25} />
        <FootstepDustPuffs position={[0, 0, 0]} stepEveryFrames={18} />
      </group>

      {/* 3 spaced adult townsfolk with short male hair & hand-welded frothy mugs */}
      <group position={[-4.2, 0.28, -3.2]}>
        <RobloxSeedCharacter
          outfit="Office_RedTie"
          hair="Brown_Floof"
          skinColor="#E6B891"
          pose="cheerBounce"
          useLiveFace
          liveFaceMood="happy"
          phaseOffset={0.4}
          socketAttachments={[{socket: 'rightHand', item: 'frothyMug', scale: 1.1}]}
        />
        <GroundedShadow position={[0, 0, 0]} radius={1.15} />
      </group>

      <group position={[4.1, 0.28, -4.8]}>
        <RobloxSeedCharacter
          outfit="Mechanic_Coveralls"
          hair="Brown_Floof"
          skinColor="#D9A173"
          pose="cheerJump"
          useLiveFace
          liveFaceMood="happy"
          phaseOffset={1.3}
          socketAttachments={[{socket: 'leftHand', item: 'frothyMug', scale: 1.1}]}
        />
        <GroundedShadow position={[0, 0, 0]} radius={1.15} />
      </group>

      <group position={[-4.3, 0.28, -9.5]}>
        <RobloxSeedCharacter
          outfit="Worker_HiVis"
          hair="Black_Messy_Anime"
          skinColor="#F5DEC9"
          pose="crowdCheer"
          useLiveFace
          liveFaceMood="happy"
          phaseOffset={2.2}
          socketAttachments={[{socket: 'rightHand', item: 'frothyMug', scale: 1.05}]}
        />
        <GroundedShadow position={[0, 0, 0]} radius={1.15} />
      </group>
    </group>
  );
};

/* ============================================================================
 * Scene 2: Short-Haired Adult Chad & Keg-Powered Red Supercar (Hand-Welded Mug)
 * ========================================================================== */
const Scene02ChadKegCar: React.FC<{rms: number}> = ({rms}) => {
  return (
    <group>
      <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="dayStudio" />
      <PBRTownBackdrop />
      <LivingAmbientLayer preset="sunnyTown" />

      <KegSupercar3D position={[1.3, 0, -2.0]} rotationY={-0.38} />
      <GroundedShadow position={[1.3, 0, -2.0]} radius={3.2} opacity={0.32} />

      {/* Adult short-haired Chad gripping frothy mug cleanly in right hand */}
      <group position={[-1.9, 0, 0.55]} rotation={[0, 0.22, 0]}>
        <RobloxSeedCharacter
          outfit="Businessman_Suit"
          hair="Brown_Floof"
          skinColor="#E6B891"
          pose="sipCoffee"
          wearingShades
          useLiveFace
          liveFaceMood="smug"
          eyeLook={[0.2, 0.05]}
          mouthOpen={rms * 0.4}
          speechGestures
          socketAttachments={[{socket: 'rightHand', item: 'frothyMug', scale: 1.15}]}
        />
        {/* Snug gold chain sitting flat against chest lapel */}
        <mesh position={[0, 3.48, 0.53]} rotation={[0.04, 0, 0]} scale={[1.05, 0.8, 0.25]}>
          <torusGeometry args={[0.38, 0.065, 8, 16]} />
          <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.18} />
        </mesh>
        <GroundedShadow position={[0, 0, 0]} radius={1.25} />
      </group>
    </group>
  );
};

/* ============================================================================
 * Scene 3: Summer Dave Submerged Cleanly in Golden Foam Pool (Zero Leg Poke!)
 * ========================================================================== */
const Scene03DavePool: React.FC = () => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame * 0.1) * 0.1;
  return (
    <group>
      <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="dayStudio" />
      <FoamSwimmingPool3D />
      <LivingAmbientLayer preset="sunnyTown" showTrafficLight={false} showStreetlamps={false} />

      {/* Adult Dave in vibrant summer neon vest, submerged cleanly below golden pool surface, holding 2 hand-welded mugs */}
      <group position={[0, -1.42 + bob, 0]}>
        <RobloxSeedCharacter
          outfit="Worker_HiVis"
          hair="Brown_Floof"
          skinColor="#F2CCA8"
          pose="cheerBounce"
          useLiveFace
          liveFaceMood="happy"
          eyeLook={[Math.sin(frame * 0.07) * 0.35, 0.15]}
          socketAttachments={[
            {socket: 'leftHand', item: 'frothyMug', scale: 1.15},
            {socket: 'rightHand', item: 'frothyMug', scale: 1.15},
          ]}
        />
      </group>
    </group>
  );
};

/* ============================================================================
 * Scene 4: Mayor Barnaby Inside Giant Beer Mug Podium
 * ========================================================================== */
const Scene04MayorMug: React.FC<{rms: number}> = ({rms}) => {
  return (
    <group>
      <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="dayStudio" />
      <PBRTownBackdrop />
      <LivingAmbientLayer preset="sunnyTown" />

      <GiantMugPodium3D position={[0, 0, 0]} />
      <GroundedShadow position={[0, 0.5, 0]} radius={2.4} opacity={0.3} />

      <RobloxSeedCharacter
        outfit="Mayor_Tuxedo"
        hair="Brown_Floof"
        skinColor="#F5DEC9"
        pose="dramaticPoint"
        position={[0, 0.85, 0]}
        useLiveFace
        liveFaceMood="happy"
        mouthOpen={rms}
        speechGestures
      />
    </group>
  );
};

/* ============================================================================
 * Scene 5: Grandma Rose Hiccup-Rocketing Into Orbit
 * ========================================================================== */
const Scene05RoseOrbit: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SC.scene05_rose_orbit.endFrame - SC.scene05_rose_orbit.startFrame;
  const roseY = 0.6 + interpolate(frame, [0, dur], [0, 11.2], {extrapolateRight: 'clamp'}) + Math.sin(frame * 0.3) * 0.22;

  return (
    <group>
      <CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts={false} />
      <StudioEnvironmentIBL preset="dayStudio" />

      {[
        [-4.5, 5.2, -5.5],
        [4.2, 8.0, -6.5],
        [-3.8, 11.4, -7.2],
        [3.6, 13.5, -8.0],
      ].map(([cx, cy, cz], idx) => (
        <group key={idx} position={[cx, cy, cz]}>
          <mesh>
            <boxGeometry args={[3.8, 1.1, 2.0]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
          <mesh position={[0.4, 0.65, 0]}>
            <boxGeometry args={[2.2, 0.85, 1.5]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.9} />
          </mesh>
        </group>
      ))}

      <OrbitSatellite3D position={[3.0, 12.2, -4.5]} />
      <group position={[-2.6, 10.6 + Math.sin(frame * 0.18) * 0.3, -2.0]} rotation={[0, 0.55, 0]}>
        <BowtiePigeon3D scale={1.35} />
      </group>

      <group position={[0, roseY, 0]} rotation={[0, Math.sin(frame * 0.08) * 0.25, Math.sin(frame * 0.14) * 0.1]}>
        <RobloxSeedCharacter
          outfit="School_Cardigan"
          hair="Blonde_Bob"
          skinColor="#F5DEC9"
          pose="superheroFly"
          useLiveFace
          liveFaceMood="shocked"
          eyeLook={[0, 0.45]}
          socketAttachments={[{socket: 'rightHand', item: 'frothyMug', scale: 1.25}]}
        />
      </group>

      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh
          key={i}
          position={[Math.sin(frame * 0.15 + i * 1.4) * 0.75, Math.max(0.4, roseY - 0.8 - i * 1.15), -0.3]}
        >
          <sphereGeometry args={[0.26 + (i % 2) * 0.1, 10, 8]} />
          <meshStandardMaterial color="#fef08a" transparent opacity={0.72} roughness={0.12} />
        </mesh>
      ))}
    </group>
  );
};

/* ============================================================================
 * Scene 6: Quantum Math Lock-In (Crisp Unobstructed HoloBoard + Visible H2O!)
 * ========================================================================== */
const Scene06QuantumMath: React.FC<{rms: number}> = ({rms}) => {
  const floorPBR = useRobloxPBRSurface('polishedMarble', '#1e293b', 4, 4);
  return (
    <group>
      <CinemaAtmosphere preset="cyberNight" applyBackgroundColor volumetricShafts={false} />
      <StudioEnvironmentIBL preset="neonNight" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial {...floorPBR} />
      </mesh>

      <LockInDesk3D position={[0, 0, 0.85]} />
      {/* H2O bottle placed visibly right on top of front-right desk corner */}
      <WaterBottle3D position={[1.55, 1.58, 1.05]} scale={0.95} />
      <QuantumHoloBoard3D position={[0, 0.1, 0]} />

      <RobloxSeedCharacter
        outfit="Street_Hoodie_Green"
        hair="Black_Messy_Anime"
        skinColor="#F2CCA8"
        pose="typeBlur"
        position={[0, 0, -0.45]}
        useLiveFace
        liveFaceMood="smug"
        mouthOpen={rms}
        speechGestures
        socketAttachments={[{socket: 'eyes', item: 'nerdGlasses', scale: 1.05}]}
      />
      {/* Subtle angelic aura moved cleanly behind torso so board text & face stay razor-sharp */}
      <AuraFlame3D position={[0, 0.1, -1.35]} mode="angelic" intensity={0.28} />
      <GroundedShadow position={[0, 0, -0.45]} radius={1.4} />
    </group>
  );
};

/* ============================================================================
 * Scene 7: Stock-Trading Bowtie Pigeon (Unobstructed STONKS Chart!)
 * ========================================================================== */
const Scene07PigeonStocks: React.FC<{rms: number}> = ({rms}) => {
  const frame = useCurrentFrame();
  const floorPBR = useRobloxPBRSurface('woodPlanks', '#334155', 4, 4);
  const typeBob = Math.abs(Math.sin(frame * 0.55)) * 0.16;

  return (
    <group>
      <CinemaAtmosphere preset="cyberNight" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="neonNight" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial {...floorPBR} />
      </mesh>

      <StonksSetup3D position={[0, 0, 0]} />

      <RobloxSeedCharacter
        outfit="Street_Hoodie_Green"
        hair="Black_Messy_Anime"
        skinColor="#F2CCA8"
        pose="dramaticPoint"
        position={[-1.75, 0, 0.6]}
        rotation={[0, 0.32, 0]}
        useLiveFace
        liveFaceMood="happy"
        eyeLook={[0.45, 0.15]}
        mouthOpen={rms}
        speechGestures
      />
      <GroundedShadow position={[-1.75, 0, 0.6]} radius={1.25} />

      <group position={[1.15, 1.52 + typeBob, 0.1]} rotation={[0.18, -0.25, 0]}>
        <BowtiePigeon3D scale={1.35} />
      </group>

      <MoneyCashFountain3D position={[0.4, 1.6, 0.2]} count={28} />
    </group>
  );
};

/* ============================================================================
 * Scene 8: Town Finals Taunt — Short-Haired Dizzy Chad Holding Welded Mugs
 * ========================================================================== */
const Scene08ChadTaunt: React.FC<{rms: number}> = ({rms}) => {
  const frame = useCurrentFrame();
  const wobbleZ = 0.28 + Math.sin(frame * 0.16) * 0.11;
  const stagePBR = useRobloxPBRSurface('polishedMarble', '#e2e8f0', 4, 4);

  return (
    <group>
      <CinemaAtmosphere preset="goldenHour" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="sunsetWarm" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[32, 32]} />
        <meshStandardMaterial {...stagePBR} />
      </mesh>
      <CrowdSpawner count={12} behavior="cheering" centerZ={-7.5} spread={10} />

      <RobloxSeedCharacter
        outfit="Street_Hoodie_Green"
        hair="Black_Messy_Anime"
        skinColor="#F2CCA8"
        pose="idle"
        position={[-2.0, 0, 0.2]}
        rotation={[0, 0.25, 0]}
        useLiveFace
        liveFaceMood="neutral"
        eyeLook={[0.55, 0.05]}
      />
      <GroundedShadow position={[-2.0, 0, 0.2]} radius={1.2} />

      {/* Dizzy short-haired Chad gripping frothy mugs cleanly in both hands */}
      <group position={[2.0, 0, 0.1]} rotation={[0, -0.28, wobbleZ]}>
        <RobloxSeedCharacter
          outfit="Businessman_Suit"
          hair="Brown_Floof"
          skinColor="#E6B891"
          pose="evilLaugh"
          useLiveFace
          liveFaceMood="smug"
          faceEffect="dizzySpiral"
          mouthOpen={rms}
          speechGestures
          socketAttachments={[
            {socket: 'leftHand', item: 'frothyMug', scale: 1.05},
            {socket: 'rightHand', item: 'frothyMug', scale: 1.05},
          ]}
        />
      </group>
      <GroundedShadow position={[2.0, 0, 0.1]} radius={1.3} />
    </group>
  );
};

/* ============================================================================
 * Scene 9: Wide Framed Billboard Crash (Full Billboard + Flying Chad + Hero!)
 * ========================================================================== */
const Scene09BillboardCrash: React.FC = () => {
  const frame = useCurrentFrame();
  const launchFrame = 34;
  const hitFrame = 68;
  const cracked = frame >= hitFrame;

  const puffScale =
    frame < launchFrame
      ? 1 + interpolate(frame, [10, launchFrame], [0, 0.16], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
      : 1;

  let chadPos: [number, number, number] = [1.8, 0, 0.4];
  let chadRot: [number, number, number] = [0, -0.25, 0];

  if (frame >= launchFrame && frame < hitFrame) {
    const tSec = (frame - launchFrame) / 60;
    const rag = evaluateRagdollTumble(tSec, [1.8, 0.2, 0.4], [-2.1, 14.5, -8.8], 0);
    chadPos = [
      interpolate(frame, [launchFrame, hitFrame], [1.8, 0.6]),
      interpolate(frame, [launchFrame, hitFrame], [0.2, 6.2]),
      interpolate(frame, [launchFrame, hitFrame], [0.4, -4.9]),
    ];
    chadRot = rag.rotation;
  } else if (frame >= hitFrame) {
    const slideY = interpolate(frame, [hitFrame, 185], [6.2, 4.6], {extrapolateRight: 'clamp'});
    chadPos = [0.6, slideY, -4.9];
    chadRot = [0.22, 0.1, 1.32];
  }

  return (
    <group>
      <CinemaAtmosphere preset="goldenHour" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="sunsetWarm" />
      <PBRTownBackdrop isGolden />
      <DrinkWaterBillboard3D position={[0, 0, -5.8]} cracked={cracked} />

      <RobloxSeedCharacter
        outfit="Street_Hoodie_Green"
        hair="Black_Messy_Anime"
        skinColor="#F2CCA8"
        pose="fingerGuns"
        position={[-2.6, 0, 1.2]}
        rotation={[0, 0.3, 0]}
        useLiveFace
        liveFaceMood="smug"
        eyeLook={[0.45, 0.35]}
      />
      <GroundedShadow position={[-2.6, 0, 1.2]} radius={1.2} />

      <group position={chadPos} rotation={chadRot} scale={puffScale}>
        <RobloxSeedCharacter
          outfit="Businessman_Suit"
          hair="Brown_Floof"
          skinColor="#E6B891"
          pose={frame >= launchFrame ? 'balloonPanic' : 'shockedBackstep'}
          useLiveFace
          liveFaceMood="shocked"
          faceEffect={cracked ? 'dizzySpiral' : 'none'}
        />
      </group>

      {cracked && <ExplosionBurst3D position={[0.6, 6.4, -4.6]} startFrame={hitFrame} scale={1.15} />}
    </group>
  );
};

/* ============================================================================
 * Scene 10: Golden-Crowned Mayor + Crystal Ice-Water Fountain + H2O Bottles!
 * ========================================================================== */
const Scene10WaterFountain: React.FC<{rms: number}> = ({rms}) => {
  return (
    <group>
      <CinemaAtmosphere preset="goldenHour" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="sunsetWarm" />
      <PBRTownBackdrop isGolden />
      <LivingAmbientLayer preset="goldenTown" />

      <IceWaterFountain3D position={[0, 0, -4.8]} />

      <RobloxSeedCharacter
        outfit="Mayor_Tuxedo"
        hair="Black_Messy_Anime"
        skinColor="#F2CCA8"
        pose="smugFold"
        position={[0, 0, 0.8]}
        headProp="crown"
        useLiveFace
        liveFaceMood="smug"
        mouthOpen={rms}
        speechGestures
      />
      <GroundedShadow position={[0, 0, 0.8]} radius={1.35} />

      {/* Humbled short-haired Chad & Dave visibly drinking hand-welded H2O bottles */}
      <group position={[-2.85, 0, -0.7]} rotation={[0, 0.36, 0]}>
        <RobloxSeedCharacter
          outfit="Businessman_Suit"
          hair="Brown_Floof"
          skinColor="#E6B891"
          pose="sipCoffee"
          useLiveFace
          liveFaceMood="happy"
          socketAttachments={[{socket: 'rightHand', item: 'waterBottle', scale: 1.15}]}
        />
        <GroundedShadow position={[0, 0, 0]} radius={1.15} />
      </group>
      <group position={[2.85, 0, -0.7]} rotation={[0, -0.36, 0]}>
        <RobloxSeedCharacter
          outfit="Casual_GreyHoodie"
          hair="Black_Messy_Anime"
          skinColor="#F2CCA8"
          pose="sipCoffee"
          useLiveFace
          liveFaceMood="happy"
          socketAttachments={[{socket: 'leftHand', item: 'waterBottle', scale: 1.15}]}
        />
        <GroundedShadow position={[0, 0, 0]} radius={1.15} />
      </group>
    </group>
  );
};

/* ============================================================================
 * Scene 11: Night Street — Arm Actively Lifting Hand-Welded MicroMug!
 * ========================================================================== */
const Scene11TinySip: React.FC<{rms: number}> = ({rms}) => {
  return (
    <group>
      <CinemaAtmosphere preset="cyberNight" applyBackgroundColor volumetricShafts />
      <StudioEnvironmentIBL preset="neonNight" />
      <PBRTownBackdrop isNight />
      <LivingAmbientLayer preset="nightTown" />

      {/* Protagonist actively raising arm in sipCoffee pose holding tiny welded microMug */}
      <RobloxSeedCharacter
        outfit="Mayor_Tuxedo"
        hair="Black_Messy_Anime"
        skinColor="#F2CCA8"
        pose="sipCoffee"
        position={[0, 0, 0]}
        headProp="crown"
        useLiveFace
        liveFaceMood="smug"
        eyeLook={[0.42, 0.08]}
        mouthOpen={rms}
        speechGestures
        socketAttachments={[{socket: 'rightHand', item: 'microMug', scale: 1.15}]}
      />
      <GroundedShadow position={[0, 0, 0]} radius={1.25} />
    </group>
  );
};

/* ============================================================================
 * Scene 12: Tiny Hiccup Rocket Launch -> Landing on the Moon!
 * ========================================================================== */
const Scene12MoonLaunch: React.FC<{rms: number}> = ({rms}) => {
  const frame = useCurrentFrame();
  const onMoon = frame >= 24;

  const launchY = interpolate(frame, [0, 22], [0, 18], {extrapolateRight: 'clamp'});
  const moonDropY = interpolate(frame, [24, 44], [9.5, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  if (!onMoon) {
    return (
      <group>
        <CinemaAtmosphere preset="cyberNight" applyBackgroundColor volumetricShafts={false} />
        <StudioEnvironmentIBL preset="neonNight" />
        <PBRTownBackdrop isNight />
        <group position={[0, launchY, 0]}>
          <RobloxSeedCharacter
            outfit="Mayor_Tuxedo"
            hair="Black_Messy_Anime"
            skinColor="#F2CCA8"
            pose="superheroFly"
            headProp="crown"
            useLiveFace
            liveFaceMood="shocked"
          />
          <AuraFlame3D position={[0, -0.5, 0]} mode="saiyan" intensity={1.1} />
        </group>
      </group>
    );
  }

  return (
    <group>
      <color attach="background" args={['#02040a']} />
      <ambientLight intensity={0.45} color="#cbd5e1" />
      <directionalLight position={[12, 16, 12]} intensity={2.1} color="#ffffff" />
      <directionalLight position={[-10, 8, -10]} intensity={1.1} color="#38bdf8" />
      <StudioEnvironmentIBL preset="neonNight" />
      <MoonLandscape3D />

      <RobloxSeedCharacter
        outfit="Mayor_Tuxedo"
        hair="Black_Messy_Anime"
        skinColor="#F2CCA8"
        pose={moonDropY > 0.2 ? 'superheroFly' : 'idle'}
        position={[-1.0, moonDropY, 0.3]}
        rotation={[0, 0.2, 0]}
        headProp="crown"
        useLiveFace
        liveFaceMood="shocked"
        eyeLook={[0.4, 0.1]}
        mouthOpen={rms}
      />
      <GroundedShadow position={[-1.0, 0, 0.3]} radius={1.3} heightAboveFloor={moonDropY} />

      <AstronautBowtiePigeon3D position={[1.7, 0, 0.2]} rotationY={-0.45} scale={1.35} />
      <GroundedShadow position={[1.7, 0, 0.2]} radius={0.9} />
    </group>
  );
};

/* ============================================================================
 * Scene 13: Deadpan Moon Wink Close-Up + Final HUSS! #4 + Smooth Fade Out
 * ========================================================================== */
const Scene13MoonWink: React.FC<{globalFrame: number}> = ({globalFrame}) => {
  const isWinking = globalFrame >= timeline.winkFrame;
  return (
    <group>
      <color attach="background" args={['#02040a']} />
      <ambientLight intensity={0.5} color="#e2e8f0" />
      <directionalLight position={[10, 14, 14]} intensity={2.2} color="#ffffff" />
      <directionalLight position={[-10, 8, -10]} intensity={1.25} color="#60a5fa" />
      <StudioEnvironmentIBL preset="neonNight" />
      <MoonLandscape3D />

      <RobloxSeedCharacter
        outfit="Mayor_Tuxedo"
        hair="Black_Messy_Anime"
        skinColor="#F2CCA8"
        pose="idle"
        position={[-0.4, 0, 0.4]}
        rotation={[0, 0.06, 0]}
        headProp="crown"
        useLiveFace
        liveFaceMood="neutral"
        eyeLook={[0, 0]}
        autoBlink={false}
        winkRightEye={isWinking}
      />
      <GroundedShadow position={[-0.4, 0, 0.4]} radius={1.25} />

      <AstronautBowtiePigeon3D position={[2.2, 0, -1.2]} rotationY={-0.5} scale={1.25} />
    </group>
  );
};

/* ============================================================================
 * Main Composition: InThisTownDrinksBeer V2 (Fast Viral VO + Dreamcore BGM)
 * ========================================================================== */
export const InThisTownDrinksBeer: React.FC = () => {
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
        target: (_f, lf) => [
          0,
          2.8,
          interpolate(lf, [0, SC.scene01_street.endFrame - SC.scene01_street.startFrame], [-1.8, 2.0], {
            extrapolateRight: 'clamp',
          }),
        ],
        distanceScale: 1.45,
        yawOffset: 0.06,
      },
      {
        id: 's2',
        preset: 'lowAngleHero',
        startFrame: SC.scene02_chad_keg_car.startFrame,
        endFrame: SC.scene02_chad_keg_car.endFrame,
        target: [-0.15, 2.4, -0.6],
        distanceScale: 2.05,
      },
      {
        id: 's3',
        preset: 'craneReveal',
        startFrame: SC.scene03_dave_pool.startFrame,
        endFrame: SC.scene03_dave_pool.endFrame,
        target: [0, 2.1, 0],
        distanceScale: 1.48,
      },
      {
        id: 's4',
        preset: 'dutchAngleTension',
        startFrame: SC.scene04_mayor_mug.startFrame,
        endFrame: SC.scene04_mayor_mug.endFrame,
        target: [0, 3.2, 0],
        distanceScale: 1.65,
      },
      {
        id: 's5',
        preset: 'dramaticPullBack',
        startFrame: SC.scene05_rose_orbit.startFrame,
        endFrame: SC.scene05_rose_orbit.endFrame,
        target: (_f, lf) => [
          0,
          3.2 +
            interpolate(lf, [0, SC.scene05_rose_orbit.endFrame - SC.scene05_rose_orbit.startFrame], [0, 10.6], {
              extrapolateRight: 'clamp',
            }),
          -0.5,
        ],
        distanceScale: 1.55,
      },
      {
        id: 's6',
        preset: 'dollyZoom',
        startFrame: SC.scene06_quantum_math.startFrame,
        endFrame: SC.scene06_quantum_math.endFrame,
        target: [0, 3.4, -0.2],
        distanceScale: 1.62,
      },
      {
        id: 's7',
        preset: 'lowAngleHero',
        startFrame: SC.scene07_pigeon_stocks.startFrame,
        endFrame: SC.scene07_pigeon_stocks.endFrame,
        target: [-0.2, 3.0, 0.1],
        distanceScale: 2.02,
      },
      {
        id: 's8',
        preset: 'handheldChaos',
        startFrame: SC.scene08_chad_taunt.startFrame,
        endFrame: SC.scene08_chad_taunt.endFrame,
        target: [0, 2.7, 0.1],
        distanceScale: 1.85,
        shakeScale: 0.65,
      },
      {
        // Wide dramatic shot showing FULL "DRINK WATER" billboard, flying/splatted Chad, AND Protagonist!
        id: 's9',
        preset: 'dramaticPullBack',
        startFrame: SC.scene09_billboard_crash.startFrame,
        endFrame: SC.scene09_billboard_crash.endFrame,
        target: [0, 4.3, -2.8],
        distanceScale: 2.85,
      },
      {
        id: 's10',
        preset: 'lowAngleHero',
        startFrame: SC.scene10_water_fountain.startFrame,
        endFrame: SC.scene10_water_fountain.endFrame,
        target: [0, 3.3, -1.2],
        distanceScale: 2.68,
      },
      {
        id: 's11',
        preset: 'dollyZoom',
        startFrame: SC.scene11_tiny_sip.startFrame,
        endFrame: SC.scene11_tiny_sip.endFrame,
        target: [0.05, 3.1, 0.1],
        distanceScale: 1.32,
      },
      {
        id: 's12',
        preset: 'dramaticPullBack',
        startFrame: SC.scene12_moon_launch.startFrame,
        endFrame: SC.scene12_moon_launch.endFrame,
        target: (_f, lf) => (lf < 24 ? [0, 3.5 + lf * 0.55, 0] : [0.3, 2.6, 0.2]),
        distanceScale: 1.42,
      },
      {
        id: 's13',
        preset: 'dollyZoom',
        startFrame: SC.scene13_moon_wink.startFrame,
        endFrame: SC.scene13_moon_wink.endFrame,
        target: [-0.4, 4.15, 0.4],
        distanceScale: 0.62,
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

  const hussCallouts: CalloutCue[] = useMemo(
    () =>
      timeline.hussFrames.map((hf, idx) => ({
        text: 'HUSS!',
        startFrame: hf,
        durationFrames: 46,
        xPercent: 50,
        yPercent: 24,
        rotateDeg: idx % 2 === 0 ? -8 : 7,
        color: '#FFE600',
        badgeColor: '#dc2626',
        fontSize: 108,
      })),
    [],
  );

  // Zero-drift SFX + Professor Why88 Dreamcore BGM (RMS sidechain-ducked -> hard cut on recordScratch before Moon launch!)
  const audioManifest: AudioDirectorManifest = useMemo(
    () => ({
      bgmTracks: [
        {
          src: timeline.bgmDreamcoreSrc,
          startFrame: 0,
          durationInFrames: Math.max(10, SC.scene12_moon_launch.startFrame - 5),
          baseVolume: 0.34,
          duckedVolume: 0.14,
        },
      ],
      voClips: timeline.lines.map((l) => ({
        src: l.src,
        startFrame: l.startFrame,
        durationInFrames: Math.max(10, l.endFrame - l.startFrame + 6),
        volume: 1.0,
        rmsPerFrame: l.rmsPerFrame,
      })),
      sfxClips: [
        {src: 'audio/drinks_beer/sfx_glug_hic.wav', startFrame: SC.scene01_street.startFrame + 95, volume: 0.58},
        {src: 'audio/drinks_beer/sfx_glug_hic.wav', startFrame: SC.scene02_chad_keg_car.startFrame + 65, volume: 0.62},
        {src: 'audio/drinks_beer/sfx_foam_splash.wav', startFrame: SC.scene03_dave_pool.startFrame + 48, volume: 0.62},
        {src: 'audio/drinks_beer/sfx_glug_hic.wav', startFrame: SC.scene05_rose_orbit.startFrame + 55, volume: 0.58},
        {src: 'audio/drinks_beer/sfx_rocket_whoosh.wav', startFrame: SC.scene05_rose_orbit.startFrame + 82, volume: 0.62},
        sfxCue('keys', SC.scene06_quantum_math.startFrame + 52, 0.54),
        sfxCue('keys', SC.scene07_pigeon_stocks.startFrame + 28, 0.54),
        {src: 'audio/drinks_beer/sfx_pigeon_coo.wav', startFrame: SC.scene07_pigeon_stocks.startFrame + 56, volume: 0.66},
        sfxCue('chaChing', SC.scene07_pigeon_stocks.startFrame + 72, 0.7),
        sfxCue('laughDeep', SC.scene08_chad_taunt.startFrame + 16, 0.65),
        {
          src: 'audio/drinks_beer/sfx_balloon_hic_crash.wav',
          startFrame: SC.scene09_billboard_crash.startFrame + 12,
          volume: 0.78,
        },
        sfxCue('vineBoom', timeline.hussFrames[2], 0.92),
        sfxCue('recordScratch', SC.scene12_moon_launch.startFrame - 5, 0.8),
        {
          src: 'audio/drinks_beer/sfx_tiny_hic_moon.wav',
          startFrame: SC.scene12_moon_launch.startFrame + 6,
          volume: 0.72,
        },
        sfxCue('winkDing', timeline.winkFrame, 0.8),
      ],
      hussFrames: timeline.hussFrames,
      hussSrc: timeline.hussSrc,
      hussVolume: 0.78,
    }),
    [],
  );

  const isNightLens =
    (frame >= SC.scene06_quantum_math.startFrame && frame < SC.scene08_chad_taunt.startFrame) ||
    frame >= SC.scene11_tiny_sip.startFrame;

  let topBannerText = '';
  let topBannerColor = '#facc15';
  if (frame >= SC.scene08_chad_taunt.startFrame && frame < SC.scene09_billboard_crash.startFrame + 68) {
    topBannerText = 'TOWN GENIUS FINALS • CLEAR 00 – 00 FOAM';
    topBannerColor = '#38bdf8';
  } else if (frame >= SC.scene09_billboard_crash.startFrame + 68 && frame < SC.scene10_water_fountain.startFrame) {
    topBannerText = 'CLEAR 50 – 00 FOAM • GENIUS WINS!';
    topBannerColor = '#4ade80';
  } else if (frame >= SC.scene10_water_fountain.startFrame && frame < SC.scene10_water_fountain.endFrame) {
    topBannerText = 'ME 50 – 0 CHAD';
    topBannerColor = '#facc15';
  }

  const fadeOutOpacity = interpolate(frame, [timeline.fadeStartFrame, DRINKS_BEER_DURATION], [0, 1], {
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
        <CinemaCameraRig shots={shots} impactFrames={timeline.hussFrames} />

        <Sequence layout="none" from={SC.scene01_street.startFrame} durationInFrames={SC.scene01_street.endFrame - SC.scene01_street.startFrame}>
          <Scene01Street rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene02_chad_keg_car.startFrame} durationInFrames={SC.scene02_chad_keg_car.endFrame - SC.scene02_chad_keg_car.startFrame}>
          <Scene02ChadKegCar rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene03_dave_pool.startFrame} durationInFrames={SC.scene03_dave_pool.endFrame - SC.scene03_dave_pool.startFrame}>
          <Scene03DavePool />
        </Sequence>
        <Sequence layout="none" from={SC.scene04_mayor_mug.startFrame} durationInFrames={SC.scene04_mayor_mug.endFrame - SC.scene04_mayor_mug.startFrame}>
          <Scene04MayorMug rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene05_rose_orbit.startFrame} durationInFrames={SC.scene05_rose_orbit.endFrame - SC.scene05_rose_orbit.startFrame}>
          <Scene05RoseOrbit />
        </Sequence>
        <Sequence layout="none" from={SC.scene06_quantum_math.startFrame} durationInFrames={SC.scene06_quantum_math.endFrame - SC.scene06_quantum_math.startFrame}>
          <Scene06QuantumMath rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene07_pigeon_stocks.startFrame} durationInFrames={SC.scene07_pigeon_stocks.endFrame - SC.scene07_pigeon_stocks.startFrame}>
          <Scene07PigeonStocks rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene08_chad_taunt.startFrame} durationInFrames={SC.scene08_chad_taunt.endFrame - SC.scene08_chad_taunt.startFrame}>
          <Scene08ChadTaunt rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene09_billboard_crash.startFrame} durationInFrames={SC.scene09_billboard_crash.endFrame - SC.scene09_billboard_crash.startFrame}>
          <Scene09BillboardCrash />
        </Sequence>
        <Sequence layout="none" from={SC.scene10_water_fountain.startFrame} durationInFrames={SC.scene10_water_fountain.endFrame - SC.scene10_water_fountain.startFrame}>
          <Scene10WaterFountain rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene11_tiny_sip.startFrame} durationInFrames={SC.scene11_tiny_sip.endFrame - SC.scene11_tiny_sip.startFrame}>
          <Scene11TinySip rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene12_moon_launch.startFrame} durationInFrames={SC.scene12_moon_launch.endFrame - SC.scene12_moon_launch.startFrame}>
          <Scene12MoonLaunch rms={activeRms} />
        </Sequence>
        <Sequence layout="none" from={SC.scene13_moon_wink.startFrame} durationInFrames={SC.scene13_moon_wink.endFrame - SC.scene13_moon_wink.startFrame}>
          <Scene13MoonWink globalFrame={frame} />
        </Sequence>
      </ThreeCanvas>

      <LensPolishOverlay
        preset={isNightLens ? 'neonBloom' : 'warmSun'}
        sunPosPct={isNightLens ? [24, 18] : [78, 16]}
        intensity={0.82}
      />

      {((frame >= timeline.hussFrames[0] && frame < timeline.hussFrames[0] + 40) ||
        (frame >= SC.scene12_moon_launch.startFrame && frame < SC.scene12_moon_launch.startFrame + 26)) && (
        <MangaSpeedLines mode="radial" opacity={0.48} />
      )}

      <AnimeImpactFrames impactFrame={timeline.hussFrames[2]} durationFrames={3} accentColor="#facc15" />

      <CameraTransitionFX type="impactFlashCut" cutFrame={SC.scene06_quantum_math.startFrame} />
      <CameraTransitionFX type="impactFlashCut" cutFrame={SC.scene10_water_fountain.startFrame} />
      <CameraTransitionFX type="zoomBlurWhip" cutFrame={SC.scene12_moon_launch.startFrame} />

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

      <ComicCalloutLayer callouts={hussCallouts} />
      <ShortsHUD captions={captions} topPercent={78} maxWordsPerChunk={3} />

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
