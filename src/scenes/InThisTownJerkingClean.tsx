import React, {useMemo} from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {RobloxTown} from '../scene/RobloxTown';
import {RobloxSkybox} from '../components/RobloxSkybox';
import {DiscoLivingRoom} from '../locations/DiscoLivingRoom';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {CrowdRow} from '../components/CrowdRow';
import {
  BowtiePigeon,
  ChalkboardAndScore,
  EspressoJug,
  GlowingBook,
  GoldenCrown,
  GoldenThrone,
  KetchupBottle,
  KetchupPyramid,
  RubiksCube3D,
} from '../components/AbsurdProps';
import {DirectorCamera, type ShotCue} from '../camera/DirectorCamera';
import {ImpactFlashOverlay, ParticleBurst, SpeedLinesOverlay} from '../vfx';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {ComicCalloutLayer, type CalloutCue} from '../components/ComicCallout';
import timings from '../data/jerking-clean-timings.json';

export const JERKING_CLEAN_DURATION = 2520; // 42.0s @ 60 FPS

const SHOTS: ShotCue[] = [
  // 1. Sunny Street (0..282)
  {startFrame: 0, endFrame: 282, fromPos: [2.2, 3.6, 10.5], toPos: [-0.5, 3.4, 9.2], fromLookAt: [0, 3.2, 0], toLookAt: [0, 3.2, 1.5], fovFrom: 48, fovTo: 45, ease: 'easeInOut'},
  // 2. Crosswalk Toby 50X Espresso (282..414) - frame 360
  {startFrame: 282, endFrame: 414, fromPos: [3.2, 3.8, 11.2], toPos: [-1.5, 4.2, 9.4], fromLookAt: [0, 3.3, 2.0], toLookAt: [0, 3.5, 2.0], fovFrom: 50, fovTo: 42, ease: 'whip'},
  // 3. Dave's Ketchup Pyramid (414..588)
  {startFrame: 414, endFrame: 588, fromPos: [0, 5.2, 15.5], toPos: [1.8, 7.6, 12.2], fromLookAt: [0, 5.5, -1.5], toLookAt: [0, 7.8, -2.5], fovFrom: 50, fovTo: 44, ease: 'easeInOut'},
  // 4. Mayor Barnaby Siren (588..774)
  {startFrame: 588, endFrame: 774, fromPos: [-3.5, 4.5, 12.5], toPos: [1.5, 4.2, 10.5], fromLookAt: [0, 3.6, 0], toLookAt: [0, 3.8, 0], fovFrom: 48, fovTo: 44, ease: 'easeInOut'},
  // 5. Levitating Grandpa Gus (774..981)
  {startFrame: 774, endFrame: 981, fromPos: [3.0, 4.2, 11.5], toPos: [1.5, 5.8, 10.0], fromLookAt: [0, 4.8, 0], toLookAt: [0, 5.8, 0], fovFrom: 48, fovTo: 44, ease: 'easeOut'},
  // 6. Tax Desk & Rubik's Cube (981..1186)
  {startFrame: 981, endFrame: 1186, fromPos: [-2.8, 4.2, 9.5], toPos: [2.2, 4.0, 8.8], fromLookAt: [0, 3.0, 0], toLookAt: [0, 3.2, 0], fovFrom: 46, fovTo: 42, ease: 'easeInOut'},
  // 7. 4D Chess vs Pigeon (1186..1311) - frame 1230
  {startFrame: 1186, endFrame: 1311, fromPos: [4.2, 4.0, 8.2], toPos: [3.5, 3.6, 7.4], fromLookAt: [0, 2.8, 0], toLookAt: [0.3, 2.7, 0], fovFrom: 46, fovTo: 42, ease: 'easeInOut'},
  // 8. Finals Stage Taunt (1311..1479)
  {startFrame: 1311, endFrame: 1479, fromPos: [0, 5.4, 24.0], toPos: [0, 5.2, 21.0], fromLookAt: [0, 5.5, 0], toLookAt: [0, 5.5, 0], fovFrom: 52, fovTo: 48, ease: 'easeInOut'},
  // 9. Election Climax: FISH -> Golden Throne 50-0 (1479..1617) - frame 1550
  {startFrame: 1479, endFrame: 1617, fromPos: [0, 5.6, 23.0], toPos: [0.5, 6.2, 20.0], fromLookAt: [0, 6.2, 0], toLookAt: [0.4, 6.8, 0], fovFrom: 52, fovTo: 48, ease: 'whip'},
  // 10. Tight Crown Close-Up ("While you were glitching, I locked in.") (1617..1695)
  {startFrame: 1617, endFrame: 1695, fromPos: [0, 4.6, 6.8], toPos: [0, 4.6, 5.8], fromLookAt: [0, 4.5, 0], toLookAt: [0, 4.5, 0], fovFrom: 40, fovTo: 36, ease: 'easeOut'},
  // 11. Calm Night Street Water Era (1695..1899)
  {startFrame: 1695, endFrame: 1899, fromPos: [2.5, 3.6, 10.5], toPos: [-1.5, 3.6, 9.5], fromLookAt: [0, 3.0, 0], toLookAt: [0, 3.0, 1.0], fovFrom: 48, fovTo: 45, ease: 'easeInOut'},
  // 12. Absurd Night Study Montage (1899..2022) - frame 1980 (all 3 spaced >=4.2 apart on open plaza)
  {startFrame: 1899, endFrame: 2022, fromPos: [0, 4.8, 22.5], toPos: [0, 4.5, 20.5], fromLookAt: [0, 3.2, 0], toLookAt: [0, 3.2, 0], fovFrom: 52, fovTo: 48, ease: 'easeInOut'},
  // 13. One Tiny Espresso (2022..2154)
  {startFrame: 2022, endFrame: 2154, fromPos: [1.8, 4.2, 7.2], toPos: [0.5, 4.4, 5.8], fromLookAt: [0, 4.0, 0], toLookAt: [0, 4.2, 0], fovFrom: 44, fovTo: 38, ease: 'easeInOut'},
  // 14. Disco Coffee Tornado (2154..2328) - frame 2240
  {startFrame: 2154, endFrame: 2328, fromPos: [-2.0, 3.6, 12.5], toPos: [1.5, 4.2, 11.2], fromLookAt: [0, 4.0, 0], toLookAt: [0, 4.4, 0], fovFrom: 54, fovTo: 48, rollFrom: -0.05, rollTo: 0.04, ease: 'whip'},
  // 15. Lag Spike & Deadpan Wink Finale (2328..2520)
  {startFrame: 2328, endFrame: 2520, fromPos: [0, 4.6, 6.2], toPos: [0, 4.6, 5.2], fromLookAt: [0, 4.5, 0], toLookAt: [0, 4.5, 0], fovFrom: 40, fovTo: 35, ease: 'easeOut'},
];

const IMPACT_FRAMES = [
  ...timings.hussPockets.map((h) => h.startFrame),
  1530, // 50-0 throne drop
  1656, // vine-boom on "locked in."
  2370, // lag spike snap
];

function buildKaraokeCaptions(): CaptionCue[] {
  const cues: CaptionCue[] = [];
  for (const line of timings.lines) {
    const rawWords = line.text.split(/\s+/);
    const totalFrames = Math.max(12, line.endFrame - line.startFrame);
    // Split into 3-word chunks so text stays crisp & centered in 9:16
    for (let c = 0; c < rawWords.length; c += 3) {
      const slice = rawWords.slice(c, c + 3);
      const chunkStart = line.startFrame + Math.round((c / rawWords.length) * totalFrames);
      const chunkEnd =
        c + 3 >= rawWords.length
          ? line.endFrame
          : line.startFrame + Math.round(((c + 3) / rawWords.length) * totalFrames) - 1;
      const chunkDur = Math.max(6, chunkEnd - chunkStart);
      const words = slice.map((w, wi) => ({
        text: w.toUpperCase(),
        startFrame: chunkStart + Math.round((wi / slice.length) * chunkDur),
        endFrame:
          wi === slice.length - 1
            ? chunkEnd
            : chunkStart + Math.round(((wi + 1) / slice.length) * chunkDur) - 1,
      }));
      cues.push({
        text: slice.join(' ').toUpperCase(),
        startFrame: chunkStart,
        endFrame: chunkEnd,
        words,
      });
    }
  }
  return cues;
}

export const InThisTownJerkingClean: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const captions = useMemo(() => buildKaraokeCaptions(), []);
  const hussCallouts: CalloutCue[] = useMemo(
    () =>
      timings.hussPockets.map((h, i) => ({
        text: 'HUSS!',
        startFrame: h.startFrame,
        durationFrames: 48,
        xPercent: i % 2 === 0 ? 50 : 52,
        yPercent: 22,
        rotateDeg: i % 2 === 0 ? -9 : 8,
        color: '#FFE600',
        badgeColor: '#dc2626',
        fontSize: 108,
      })),
    [],
  );

  // Scene selectors
  const isCrosswalk = frame >= 282 && frame < 414;
  const isKetchup = frame >= 414 && frame < 588;
  const isSiren = frame >= 588 && frame < 774;
  const isParkGus = frame >= 774 && frame < 981;
  const isTaxDesk = frame >= 981 && frame < 1186;
  const isChess = frame >= 1186 && frame < 1311;
  const isStage = frame >= 1311 && frame < 1617;
  const isCrownClose = frame >= 1617 && frame < 1695;
  const isNightStreet = frame >= 1695 && frame < 1899;
  const isStudyMontage = frame >= 1899 && frame < 2022;
  const isTinyEspresso = frame >= 2022 && frame < 2154;
  const isDiscoTornado = frame >= 2154 && frame < 2328;
  const isLagWink = frame >= 2328;

  const sirenFlash = isSiren && Math.floor(frame / 6) % 2 === 0;
  const trafficRed = isCrosswalk && Math.floor(frame / 8) % 2 === 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#090d16'}}>
      {/* 1. PURE INSTRUMENTAL BGM (0..26.6s pizzicato, silence 26.7..35.9, disco 36.0..39.4) */}
      <Sequence from={0} durationInFrames={1596}>
        <Audio src={staticFile('audio/jerking_clean/bgm_pizzicato.wav')} volume={0.35} />
      </Sequence>
      <Sequence from={2160} durationInFrames={204}>
        <Audio src={staticFile('audio/jerking_clean/bgm_disco.wav')} volume={0.48} />
      </Sequence>

      {/* 2. ALL 15 STEADY-SPEED VO LINES (atempo = 1.0) */}
      {timings.lines.map((l) => (
        <Sequence key={l.id} from={l.startFrame} durationInFrames={Math.max(12, l.endFrame - l.startFrame + 6)}>
          <Audio src={staticFile(l.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* 3. 5 DEDICATED HUSS! POCKETS */}
      {timings.hussPockets.map((h) => (
        <Sequence key={h.index} from={h.startFrame} durationInFrames={52}>
          <Audio src={staticFile('audio/jerking_clean/huss_085.wav')} volume={0.95} />
        </Sequence>
      ))}

      {/* 4. ABSURD COMEDY SFX */}
      <Sequence from={342}><Audio src={staticFile('audio/jerking_clean/sfx_slurp_zap.wav')} volume={0.75} /></Sequence>
      <Sequence from={492}><Audio src={staticFile('audio/jerking_clean/sfx_ketchup_egypt.wav')} volume={0.75} /></Sequence>
      <Sequence from={648}><Audio src={staticFile('audio/jerking_clean/sfx_klaxon.wav')} volume={0.75} /></Sequence>
      <Sequence from={696}><Audio src={staticFile('audio/jerking_clean/sfx_klaxon.wav')} volume={0.75} /></Sequence>
      <Sequence from={828}><Audio src={staticFile('audio/jerking_clean/sfx_sci_hum.wav')} volume={0.75} /></Sequence>
      <Sequence from={1032}><Audio src={staticFile('audio/jerking_clean/sfx_keyboard_ding.wav')} volume={0.75} /></Sequence>
      <Sequence from={1218}><Audio src={staticFile('audio/jerking_clean/sfx_chess_pigeon.wav')} volume={0.75} /></Sequence>
      <Sequence from={1320}><Audio src={staticFile('audio/jerking_clean/sfx_crowd_laugh.wav')} volume={0.7} /></Sequence>
      <Sequence from={1506}><Audio src={staticFile('audio/jerking_clean/sfx_buzzer_pop.wav')} volume={0.8} /></Sequence>
      <Sequence from={1554}><Audio src={staticFile('audio/jerking_clean/sfx_choir_chime.wav')} volume={0.8} /></Sequence>
      <Sequence from={1599}><Audio src={staticFile('audio/jerking_clean/sfx_scratch.wav')} volume={0.85} /></Sequence>
      <Sequence from={1656}><Audio src={staticFile('audio/jerking_clean/sfx_vine_boom.wav')} volume={0.9} /></Sequence>
      <Sequence from={2190}><Audio src={staticFile('audio/jerking_clean/sfx_tornado.wav')} volume={0.75} /></Sequence>
      <Sequence from={2370}><Audio src={staticFile('audio/jerking_clean/sfx_lag_boing.wav')} volume={0.85} /></Sequence>
      <Sequence from={2412}><Audio src={staticFile('audio/jerking_clean/sfx_wink_ding.wav')} volume={0.85} /></Sequence>

      <AbsoluteFill style={{filter: isNightStreet || isStudyMontage ? 'contrast(1.12)' : 'contrast(1.08) saturate(1.12)'}}>
        <ThreeCanvas width={width} height={height} shadows dpr={1} camera={{fov: 48, near: 0.1, far: 300}}>
          <DirectorCamera shots={SHOTS} impactFrames={IMPACT_FRAMES} />

          {/* ENVIRONMENT */}
          {isDiscoTornado || isLagWink ? (
            <>
              <DiscoLivingRoom />
              {/* Spinning mirrored disco ball */}
              <mesh position={[0, 8.2, 0]} rotation={[0, frame * 0.12, 0]}>
                <icosahedronGeometry args={[0.9, 1]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
              </mesh>
            </>
          ) : isStage || isStudyMontage ? (
            <>
              <RobloxSkybox mode={isStudyMontage ? 'night' : 'sunset'} />
              <ambientLight intensity={isStudyMontage ? 0.65 : 0.9} />
              <directionalLight position={[12, 24, 16]} intensity={1.3} castShadow />
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
                <planeGeometry args={[120, 120]} />
                <meshStandardMaterial color={isStudyMontage ? '#1e293b' : '#334155'} roughness={0.85} />
              </mesh>
            </>
          ) : (
            <RobloxTown
              mood={sirenFlash ? 'alert' : isNightStreet ? 'night' : 'day'}
              showLawBillboard={false}
              hideSigns={true}
            />
          )}

          {/* SCENE 1 (0..282): Sunny Street + Protagonist with book + 3 espresso townsfolk */}
          {frame < 282 && (
            <>
              <RobloxSeedCharacter
                outfit="Street_Hoodie_Green"
                hair="Brown_Floof"
                face="calmSmile"
                pose="walk"
                position={[0, 0.2, -1.5 + (frame / 282) * 3.5]}
              />
              <GlowingBook
                title="HOW TO BE NORMAL"
                position={[0.7, 3.0, -0.5 + (frame / 282) * 3.5]}
                rotation={[-0.3, 0, 0]}
                scale={0.75}
              />
              {[-4.8, 4.5, -2.5].map((xPos, idx) => (
                <group key={idx} position={[xPos, 0.2, -3.5 - idx * 1.8]}>
                  <RobloxSeedCharacter
                    outfit={idx === 0 ? 'Office_RedTie' : idx === 1 ? 'Worker_HiVis' : 'Waiter_Vest'}
                    hair={idx === 1 ? 'Blonde' : 'Bacon_Brown'}
                    face="shocked"
                    pose="glitchTwitch"
                    phaseOffset={idx * 0.4}
                  />
                  <EspressoJug position={[0.9, 2.8, 0.6]} scale={0.55} />
                </group>
              ))}
            </>
          )}

          {/* SCENE 2 (282..414): Crosswalk — Toby 50X Espresso + 360 spin + traffic light */}
          {isCrosswalk && (
            <>
              <RobloxSeedCharacter
                outfit="Office_RedTie"
                hair="Blonde"
                face="shocked"
                pose="glitchTwitch"
                position={[0, 0.2, 2.0]}
                rotation={[0, ((frame - 282) / 132) * Math.PI * 2, 0]}
              />
              <EspressoJug position={[1.35, 3.2, 2.4]} scale={0.9} />
              {/* Traffic Light */}
              <group position={[-4.2, 0, -1.0]}>
                <mesh position={[0, 4.5, 0]} castShadow><cylinderGeometry args={[0.18, 0.22, 9.0, 10]} /><meshStandardMaterial color="#1e293b" /></mesh>
                <mesh position={[0, 8.2, 0]} castShadow><boxGeometry args={[1.1, 2.4, 0.8]} /><meshStandardMaterial color="#0f172a" /></mesh>
                <mesh position={[0, 8.8, 0.42]}><sphereGeometry args={[0.28, 12, 12]} /><meshStandardMaterial color={trafficRed ? '#ef4444' : '#450a0a'} emissive={trafficRed ? '#ef4444' : '#000000'} emissiveIntensity={1.5} /></mesh>
                <mesh position={[0, 7.6, 0.42]}><sphereGeometry args={[0.28, 12, 12]} /><meshStandardMaterial color={!trafficRed ? '#22c55e' : '#052e16'} emissive={!trafficRed ? '#22c55e' : '#000000'} emissiveIntensity={1.5} /></mesh>
              </group>
            </>
          )}

          {/* SCENE 3 (414..588): Dave's Giant Ketchup Pyramid */}
          {isKetchup && (
            <>
              <KetchupPyramid position={[0, 0.1, -2.5]} />
              <RobloxSeedCharacter
                outfit="Waiter_Vest"
                hair="Bacon_Brown"
                face="laugh"
                pose="ketchupShake"
                position={[0, 8.3, -2.2]}
              />
              <KetchupBottle position={[-1.4, 9.2 + Math.sin(frame * 0.4) * 0.6, -1.3]} scale={0.75} />
              <KetchupBottle position={[1.4, 9.2 - Math.sin(frame * 0.4) * 0.6, -1.3]} scale={0.75} />
              <BowtiePigeon position={[-3.8, 6.2 + Math.sin(frame * 0.2) * 0.8, 0.5]} rotation={[0, 0.7, 0]} wingPhase={frame * 0.5} />
              <BowtiePigeon position={[3.8, 5.5 + Math.cos(frame * 0.2) * 0.8, 0.5]} rotation={[0, -0.7, 0]} wingPhase={frame * 0.5 + 1} />
            </>
          )}

          {/* SCENE 4 (588..774): Mayor Barnaby Siren & Fishing Rod */}
          {isSiren && (
            <>
              <RobloxSeedCharacter
                outfit="Mayor_Tuxedo"
                hair="Blonde"
                face="shocked"
                pose="fishingYank"
                position={[0, 0.2, -1.2]}
              />
              {/* Mayor Podium + Giant Red Siren Button */}
              <mesh position={[0, 1.4, 0.6]} castShadow><boxGeometry args={[3.2, 2.6, 1.4]} /><meshStandardMaterial color="#78350f" roughness={0.7} /></mesh>
              <mesh position={[0, 2.85, 0.6]}><cylinderGeometry args={[0.55, 0.55, 0.35, 16]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={sirenFlash ? 2.0 : 0.3} /></mesh>
              {/* Golden Fishing Rod + Swinging Boot */}
              <mesh position={[0.4, 3.8, 1.2]} rotation={[0.4 + Math.sin(frame * 0.25) * 0.35, 0, 0]}><cylinderGeometry args={[0.06, 0.08, 4.2, 8]} /><meshStandardMaterial color="#facc15" metalness={0.8} /></mesh>
              <mesh position={[0.4 + Math.sin(frame * 0.25) * 1.1, 3.2, 2.8]}><boxGeometry args={[0.6, 0.8, 0.9]} /><meshStandardMaterial color="#334155" /></mesh>
            </>
          )}

          {/* SCENE 5 (774..981): Levitating Grandpa Gus (Jerk Dance) */}
          {isParkGus && (
            <>
              {/* Park Bench */}
              <mesh position={[0, 0.9, 0]} castShadow><boxGeometry args={[5.5, 0.35, 1.8]} /><meshStandardMaterial color="#92400e" /></mesh>
              <mesh position={[0, 1.9, -0.75]} castShadow><boxGeometry args={[5.5, 1.6, 0.3]} /><meshStandardMaterial color="#78350f" /></mesh>
              {/* Grandpa Gus levitating 3 units above bench */}
              <RobloxSeedCharacter
                outfit="Hospital_Patient"
                hair="Brown_Floof"
                face="yeah"
                pose="jerkDance"
                position={[0, 4.2 + Math.sin(frame * 0.15) * 0.35, 0.3]}
                rotation={[0, 0.25, 0]}
              />
              {/* Orbiting Teacups & Cyan Lightning */}
              {[0, 1, 2].map((i) => {
                const a = frame * 0.09 + (i * Math.PI * 2) / 3;
                return (
                  <mesh key={i} position={[Math.cos(a) * 3.0, 5.5 + Math.sin(a * 2) * 0.4, Math.sin(a) * 3.0]}>
                    <cylinderGeometry args={[0.35, 0.24, 0.42, 12]} />
                    <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.7} />
                  </mesh>
                );
              })}
            </>
          )}

          {/* SCENE 6 (981..1186): Light-Speed Taxes & Rubik's Cube */}
          {isTaxDesk && (
            <>
              <RobloxSeedCharacter
                outfit="Street_Hoodie_Green"
                hair="Brown_Floof"
                face="calmSmile"
                wearingShades={true}
                pose="typeBlur"
                position={[0, 0.2, -0.8]}
              />
              {/* Wooden Desk + TAXES Laptop */}
              <mesh position={[0, 2.0, 0.6]} castShadow><boxGeometry args={[4.8, 0.28, 2.2]} /><meshStandardMaterial color="#92400e" /></mesh>
              <mesh position={[0, 2.45, 0.5]} rotation={[-0.35, 0, 0]}><boxGeometry args={[1.4, 0.9, 0.12]} /><meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={0.45} /></mesh>
              <RubiksCube3D position={[2.6, 4.2 + Math.sin(frame * 0.12) * 0.3, 0.8]} rotation={[frame * 0.08, frame * 0.11, 0]} scale={0.95} />
              <ParticleBurst preset="cashBills" triggerFrame={990} durationFrames={190} position={[0, 3.8, 0.5]} count={24} />
            </>
          )}

          {/* SCENE 7 (1186..1311): 4D Chess vs Bowtie Pigeon - frame 1230 */}
          {isChess && (
            <>
              <RobloxSeedCharacter
                outfit="Street_Hoodie_Green"
                hair="Brown_Floof"
                face="smug"
                wearingShades={true}
                pose="sit"
                position={[-2.4, 0.2, 0]}
                rotation={[0, Math.PI / 2, 0]}
              />
              {/* Glowing Chessboard Table */}
              <mesh position={[0, 1.9, 0]} castShadow><boxGeometry args={[3.2, 0.35, 3.2]} /><meshStandardMaterial color="#1e293b" emissive="#38bdf8" emissiveIntensity={0.2} /></mesh>
              {/* Golden King Piece */}
              <mesh position={[-0.3 + Math.sin((frame - 1186) * 0.08) * 0.6, 2.55, 0]} castShadow><cylinderGeometry args={[0.22, 0.32, 0.95, 12]} /><meshStandardMaterial color="#facc15" metalness={0.85} /></mesh>
              <BowtiePigeon position={[2.1, 2.1, 0]} rotation={[0, -Math.PI / 2, 0]} wingPhase={frame * 0.15} confused={true} />
            </>
          )}

          {/* SCENE 8 & 9 (1311..1617): Mayor & IQ Finals Taunt -> FISH -> 50-0 Golden Throne */}
          {isStage && (
            <group position={[0, 0, 0]}>
              <CrowdRow count={10} position={[0, 0.2, -6.0]} bpm={120} />
              <ChalkboardAndScore
                boardText={frame >= 1530 ? '2 + 2 = 4' : frame >= 1488 ? '2+2 = FISH' : '2 + 2 = ?'}
                scoreBrain={frame >= 1530 ? 50 : 0}
                scoreJerk={0}
                position={[0, 0, -2.5]}
              />
              {/* Toby on left */}
              <RobloxSeedCharacter
                outfit="Office_RedTie"
                hair="Blonde"
                face={frame >= 1488 ? 'shocked' : 'laugh'}
                pose={frame >= 1488 ? 'shocked' : 'glitchTwitch'}
                position={[-2.8, 0.2, 0]}
                rotation={[0, 0.3, 0]}
              />
              {frame < 1488 && <EspressoJug position={[-3.8, 3.2, 0.6]} scale={0.75} />}
              {frame >= 1488 && <ParticleBurst preset="dustCloud" triggerFrame={1488} durationFrames={80} position={[-2.8, 5.2, 0]} count={28} />}
              {/* Protagonist on right -> floats on Golden Throne at 1530 */}
              {frame >= 1530 ? (
                <group position={[2.6, 1.4 + Math.sin((frame - 1530) * 0.08) * 0.25, 0.5]}>
                  <GoldenThrone position={[0, 0, 0]} />
                  <RobloxSeedCharacter
                    outfit="Street_Hoodie_Green"
                    hair="Brown_Floof"
                    face="smug"
                    pose="sit"
                    position={[0, 1.5, 0.3]}
                  />
                  <GoldenCrown position={[0, 5.8, 0.3]} scale={1.15} />
                </group>
              ) : (
                <RobloxSeedCharacter
                  outfit="Street_Hoodie_Green"
                  hair="Brown_Floof"
                  face="calmSmile"
                  pose="smugFold"
                  position={[2.8, 0.2, 0]}
                  rotation={[0, -0.3, 0]}
                />
              )}
            </group>
          )}

          {/* SCENE 10 (1617..1695): Crown Close-Up */}
          {isCrownClose && (
            <>
              <RobloxSeedCharacter
                outfit="Street_Hoodie_Green"
                hair="Brown_Floof"
                face="smug"
                pose="smugFold"
                position={[0, 0.2, 0]}
              />
              <GoldenCrown position={[0, 5.4, 0]} scale={1.15} />
            </>
          )}

          {/* SCENE 11 (1695..1899): Calm Night Street Water Era */}
          {isNightStreet && (
            <>
              <RobloxSeedCharacter
                outfit="Street_Hoodie_Green"
                hair="Brown_Floof"
                face="calmSmile"
                pose="walk"
                position={[0, 0.2, -1.5 + ((frame - 1695) / 204) * 3.0]}
              />
              <EspressoJug position={[-3.2, 0.6, 0.5]} rotation={[0, 0, 1.4]} scale={0.7} />
              <mesh position={[2.8, 0.9, 0.8]} castShadow><cylinderGeometry args={[0.35, 0.35, 1.4, 12]} /><meshStandardMaterial color="#38bdf8" transparent opacity={0.85} /></mesh>
            </>
          )}

          {/* SCENE 12 (1899..2022): Night Study Montage (Toby -4.4, Dave 0, Gus +4.4 -> >=4.2 apart on open plaza) */}
          {isStudyMontage && (
            <group position={[0, 0, 0]}>
              {/* Toby holding book upside down */}
              <RobloxSeedCharacter outfit="Office_RedTie" hair="Blonde" face="confused" wearingShades={true} pose="talk" position={[-4.4, 0.2, 0]} />
              <GlowingBook title="ABC 123" position={[-4.4, 2.8, 1.2]} rotation={[Math.PI * 0.85, 0, Math.PI]} scale={0.95} />
              {/* Dave with huge calculator below chin */}
              <RobloxSeedCharacter outfit="Waiter_Vest" hair="Bacon_Brown" face="angry" wearingShades={true} pose="typeBlur" position={[0, 0.2, 0]} />
              <mesh position={[0, 1.65, 1.45]} rotation={[-0.45, 0, 0]} castShadow><boxGeometry args={[1.6, 1.9, 0.32]} /><meshStandardMaterial color="#334155" /></mesh>
              {/* Gus playing chess with potted plant */}
              <RobloxSeedCharacter outfit="Hospital_Patient" hair="Brown_Floof" face="calmSmile" wearingShades={true} pose="sit" position={[4.4, 0.2, 0]} />
              <mesh position={[4.4, 1.6, 1.6]} castShadow><cylinderGeometry args={[0.5, 0.38, 0.8, 10]} /><meshStandardMaterial color="#b45309" /></mesh>
              <mesh position={[4.4, 2.55, 1.6]} castShadow><sphereGeometry args={[0.68, 10, 10]} /><meshStandardMaterial color="#22c55e" /></mesh>
            </group>
          )}

          {/* SCENE 13 (2022..2154): One Tiny Espresso */}
          {isTinyEspresso && (
            <>
              <RobloxSeedCharacter outfit="Street_Hoodie_Green" hair="Brown_Floof" face="smug" pose="burritoBite" position={[0, 0.2, 0]} />
              <mesh position={[-0.2, 4.1, 0.95]} castShadow><cylinderGeometry args={[0.16, 0.12, 0.25, 10]} /><meshStandardMaterial color="#facc15" metalness={0.85} /></mesh>
            </>
          )}

          {/* SCENE 14 (2154..2328): Disco Coffee Tornado (y = 0.12 >= rugTopY 0.06 + 0.05) */}
          {isDiscoTornado && (
            <>
              <RobloxSeedCharacter outfit="Street_Hoodie_Green" hair="Brown_Floof" face="shocked" pose="glitchTwitch" position={[0, 0.12, 0]} />
              {/* Swirling coffee tornado */}
              {Array.from({length: 18}, (_, i) => {
                const a = frame * 0.16 + i * 0.7;
                const h = 1.8 + (i / 18) * 6.5;
                const r = 1.4 + (i / 18) * 2.6;
                return (
                  <mesh key={i} position={[Math.cos(a) * r, h, Math.sin(a) * r]} rotation={[a, a * 0.5, 0]}>
                    <sphereGeometry args={[0.24, 8, 8]} />
                    <meshStandardMaterial color="#451a03" roughness={0.5} />
                  </mesh>
                );
              })}
              <GoldenCrown position={[Math.cos(frame * 0.12) * 2.8, 6.2, Math.sin(frame * 0.12) * 2.8]} scale={1.1} />
              <BowtiePigeon position={[Math.cos(frame * 0.1 + 2) * 3.2, 4.8, Math.sin(frame * 0.1 + 2) * 3.2]} rotation={[0, -frame * 0.1, 0]} wingPhase={frame * 0.45} />
            </>
          )}

          {/* SCENE 15 (2328..2520): Lag Spike & Deadpan Wink Finale */}
          {isLagWink && (
            <RobloxSeedCharacter
              outfit="Street_Hoodie_Green"
              hair="Brown_Floof"
              face={frame >= 2412 ? 'smug' : 'shocked'}
              pose={frame >= 2370 && frame < 2412 ? 'recoil' : 'idle'}
              position={[0, 0.12, 0]}
              rotation={[0, frame >= 2370 && frame < 2412 ? 0.61 : 0, 0]}
            />
          )}
        </ThreeCanvas>
      </AbsoluteFill>

      <SpeedLinesOverlay active={isCrosswalk || isDiscoTornado} intensity={0.55} />
      <ImpactFlashOverlay impactFrames={IMPACT_FRAMES} />
      <ComicCalloutLayer callouts={hussCallouts} />
      <ShortsHUD captions={captions} />
    </AbsoluteFill>
  );
};
