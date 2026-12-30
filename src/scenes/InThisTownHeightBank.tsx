import React, {useMemo} from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {RobloxSkybox} from '../components/RobloxSkybox';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {GlowingBook} from '../components/AbsurdProps';
import {
  BlockyBird,
  CartoonAirplane,
  CartoonCloud,
  ChadCoinWall,
  ClockTower,
  CoffeeCup,
  GamingChairWheel,
  GoldLamborghini,
  HelpSign,
  LamboKeychain,
  LemonadeStand,
  SmartphoneProp,
} from '../components/HeightBankProps';
import {DirectorCamera, type ShotCue} from '../camera/DirectorCamera';
import {ImpactFlashOverlay, ParticleBurst, SpeedLinesOverlay} from '../vfx';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {ComicCalloutLayer, type CalloutCue} from '../components/ComicCallout';
import {clamp01, easeOutBack, easeOutCubic} from '../animation/poses';
import {HB_TIMELINE as T} from '../timeline';

export const HEIGHT_BANK_DURATION = T.durationInFrames; // 39.0s @ 60 FPS

const SHOTS: ShotCue[] = [
  // 1. Sunny Street Contrast (0 .. s2Start)
  {startFrame: T.s1Start, endFrame: T.s2Start, fromPos: [0, 5.5, 42.0], toPos: [2.0, 7.0, 36.0], fromLookAt: [0, 12.0, -10.0], toLookAt: [0, 13.5, -10.0], fovFrom: 54, fovTo: 50, ease: 'easeInOut'},
  // 2. Giant Chad & Clock Tower (s2Start .. s3Start)
  {startFrame: T.s2Start, endFrame: T.s3Start, fromPos: [5.0, 12.0, 46.0], toPos: [2.5, 16.0, 42.0], fromLookAt: [-1.5, 17.5, 0], toLookAt: [-1.0, 19.0, 0], fovFrom: 50, fovTo: 48, ease: 'easeInOut'},
  // 3. Grandma Rose in Horizontal Cloud Bank + Visible Airplane (s3Start .. s4Start)
  {startFrame: T.s3Start, endFrame: T.s4Start, fromPos: [3.0, 22.0, 44.0], toPos: [0.0, 31.0, 40.0], fromLookAt: [0, 26.0, 0], toLookAt: [0, 30.5, 0], fovFrom: 52, fovTo: 48, ease: 'easeOut'},
  // 4. Macro Bug Toby under Gaming Chair Wheel (s4Start .. s5Start)
  {startFrame: T.s4Start, endFrame: T.s5Start, fromPos: [0.25, 0.62, 2.65], toPos: [-0.15, 0.56, 2.25], fromLookAt: [0, 0.45, 0], toLookAt: [0, 0.45, 0], fovFrom: 48, fovTo: 44, ease: 'easeInOut'},
  // 5. 0.3 ft Protagonist Dragging Giant Book Behind Him (s5Start .. s6Start)
  {startFrame: T.s5Start, endFrame: T.s6Start, fromPos: [1.5, 1.0, 4.4], toPos: [0.5, 0.9, 3.8], fromLookAt: [0, 0.65, 0], toLookAt: [0, 0.65, 0], fovFrom: 48, fovTo: 44, ease: 'easeInOut'},
  // 6. Day 1 Lemonade Stand + Growth Pop (s6Start .. s7Start)
  {startFrame: T.s6Start, endFrame: T.s7Start, fromPos: [0.2, 1.8, 6.8], toPos: [0.2, 2.1, 6.2], fromLookAt: [-0.2, 1.3, 0], toLookAt: [-0.1, 1.4, 0], fovFrom: 48, fovTo: 45, ease: 'easeOut'},
  // 7. Day 30 Shadow NFTs Fast Montage (s7Start .. s8Start)
  {startFrame: T.s7Start, endFrame: T.s8Start, fromPos: [-2.0, 4.0, 17.5], toPos: [1.8, 7.5, 22.5], fromLookAt: [0, 4.0, 0], toLookAt: [0, 6.8, 0], fovFrom: 50, fovTo: 50, ease: 'easeInOut'},
  // 8. Giant Chad Taunt & Flick (s8Start .. s9Start)
  {startFrame: T.s8Start, endFrame: T.s9Start, fromPos: [0, 10.0, 42.0], toPos: [3.0, 12.0, 38.0], fromLookAt: [0, 14.0, 0], toLookAt: [0, 14.5, 0], fovFrom: 50, fovTo: 46, ease: 'easeInOut'},
  // 9. Crypto Crash & Balloon Deflate (s9Start .. s10Start)
  {startFrame: T.s9Start, endFrame: T.s10Start, fromPos: [0, 12.0, 38.0], toPos: [0, 8.0, 30.0], fromLookAt: [0, 14.0, -4.0], toLookAt: [0, 10.0, -4.0], fovFrom: 52, fovTo: 48, ease: 'whip'},
  // 10. Tallest Man in Town (s10Start .. s11Start)
  {startFrame: T.s10Start, endFrame: T.s11Start, fromPos: [0, 5.5, 56.0], toPos: [0, 7.5, 50.0], fromLookAt: [0, 16.0, 0], toLookAt: [0, 17.5, 0], fovFrom: 48, fovTo: 46, ease: 'easeOut'},
  // 11. One Small Treat (Gold Lamborghini Phone) (s11Start .. s12Start)
  {startFrame: T.s11Start, endFrame: T.s12Start, fromPos: [3.0, 24.0, 26.0], toPos: [1.5, 25.0, 23.0], fromLookAt: [0, 24.0, 0], toLookAt: [0, 24.5, 0], fovFrom: 44, fovTo: 40, ease: 'easeInOut'},
  // 12. Gold Lambo Reveal -> Clean Cut to Macro Keychain + Ant Protagonist + Laughing Mini Chad (s12Start .. s13Start)
  {startFrame: T.s12Start, endFrame: T.s12Start + 45, fromPos: [12.0, 10.0, 34.0], toPos: [9.0, 8.0, 28.0], fromLookAt: [-1.0, 6.0, -2.0], toLookAt: [-1.0, 4.0, -2.0], fovFrom: 50, fovTo: 48, ease: 'easeOut'},
  {startFrame: T.s12Start + 45, endFrame: T.s13Start, fromPos: [0.25, 0.95, 4.4], toPos: [0.15, 0.88, 3.9], fromLookAt: [0.15, 0.72, -0.5], toLookAt: [0.15, 0.68, -0.5], fovFrom: 46, fovTo: 42, ease: 'easeOut'},
  // 13 & Outro. Tight Deadpan Wink (s13Start .. durationInFrames)
  {startFrame: T.s13Start, endFrame: T.durationInFrames, fromPos: [-0.35, 0.42, 0.98], toPos: [-0.35, 0.42, 0.86], fromLookAt: [-0.35, 0.38, 0], toLookAt: [-0.35, 0.38, 0], fovFrom: 38, fovTo: 34, ease: 'easeOut'},
];

const IMPACT_FRAMES = [
  ...T.hussPockets.map((h) => h.startFrame),
  T.cryptoCrashFrame,
];

function buildKaraokeCaptions(): CaptionCue[] {
  const cues: CaptionCue[] = [];
  for (const line of T.lines) {
    const rawWords = line.text.split(/\s+/);
    const totalFrames = Math.max(12, line.endFrame - line.startFrame);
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

export const InThisTownHeightBank: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const FLOOR_Y = 0.05;

  const captions = useMemo(() => buildKaraokeCaptions(), []);
  const callouts: CalloutCue[] = useMemo(
    () => [
      ...T.hussPockets.map((h, i) => ({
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
      {
        text: '-99%',
        startFrame: T.cryptoCrashFrame,
        durationFrames: 75,
        xPercent: 52,
        yPercent: 25,
        rotateDeg: -11,
        color: '#ffffff',
        badgeColor: '#dc2626',
        fontSize: 120,
      },
      {
        text: 'SOLD!',
        startFrame: T.nftPop1Frame,
        durationFrames: 26,
        xPercent: 74,
        yPercent: 28,
        rotateDeg: 10,
        color: '#4ade80',
        badgeColor: '#0f172a',
        fontSize: 70,
      },
      {
        text: 'SOLD!',
        startFrame: T.nftPop2Frame,
        durationFrames: 26,
        xPercent: 26,
        yPercent: 26,
        rotateDeg: -10,
        color: '#4ade80',
        badgeColor: '#0f172a',
        fontSize: 70,
      },
    ],
    [],
  );

  // Dynamic sidechain ducking for BGM (-19 dB under speech -> -13 dB in pauses)
  const isSpeakingAt = (f: number) =>
    T.lines.some((l) => f >= l.startFrame - 3 && f <= l.endFrame + 3);

  const s1 = frame < T.s2Start;
  const s2 = frame >= T.s2Start && frame < T.s3Start;
  const s3 = frame >= T.s3Start && frame < T.s4Start;
  const s4 = frame >= T.s4Start && frame < T.s5Start;
  const s5 = frame >= T.s5Start && frame < T.s6Start;
  const s6 = frame >= T.s6Start && frame < T.s7Start;
  const s7 = frame >= T.s7Start && frame < T.s8Start;
  const s8 = frame >= T.s8Start && frame < T.s9Start;
  const s9 = frame >= T.s9Start && frame < T.s10Start;
  const s10 = frame >= T.s10Start && frame < T.s11Start;
  const s11 = frame >= T.s11Start && frame < T.s12Start;
  const s12 = frame >= T.s12Start && frame < T.s13Start;
  const s13 = frame >= T.s13Start;

  // Dynamic foot-anchored scales locked to T
  const lemPop =
    frame >= T.lemonadePopFrame
      ? spring({frame: frame - T.lemonadePopFrame, fps, config: {damping: 9, stiffness: 220}, from: 0.18, to: 0.35})
      : 0.18;

  const nftScale =
    frame < T.nftPop1Frame
      ? 0.5
      : frame < T.nftPop2Frame
        ? 0.5 + easeOutBack((frame - T.nftPop1Frame) / 24) * 0.7
        : frame < T.nftPop2Frame + 42
          ? 1.2 + easeOutBack((frame - T.nftPop2Frame) / 24) * 1.2
          : 2.4;

  const chadCrashU = clamp01((frame - T.cryptoCrashFrame) / 96);
  const chadCrashScale = 6.0 - easeOutCubic(chadCrashU) * 5.75;
  const chadWobble = frame >= T.cryptoCrashFrame && frame < T.cryptoCrashFrame + 100 ? Math.abs(Math.sin(frame * 0.8)) * 0.65 : 0;

  const protagDeflateU = clamp01((frame - T.protagDeflateFrame) / 36);
  const protagFinalScale = frame < T.protagDeflateFrame ? 6.2 : 6.2 - easeOutCubic(protagDeflateU) * 6.12;

  // Smooth fade to black 38.30 - 39.00
  const fadeBlack = frame >= T.fadeOutStartFrame ? clamp01((frame - T.fadeOutStartFrame) / 42) : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#090d16'}}>
      {/* CLEAN SIDECHAIN-DUCKED 26s EVOLVING BGM */}
      <Sequence from={0} durationInFrames={T.s9Start - 9}>
        <Audio
          src={staticFile('audio/height_bank/bgm_pizzicato.wav')}
          volume={(f) => (isSpeakingAt(f) ? 0.12 : 0.24)}
        />
      </Sequence>
      <Sequence from={T.s10Start} durationInFrames={T.s11Start - T.s10Start}>
        <Audio src={staticFile('audio/height_bank/bgm_choir.wav')} volume={0.65} />
      </Sequence>
      <Sequence from={T.s11Start} durationInFrames={Math.max(10, T.recordScratchFrame - T.s11Start)}>
        <Audio
          src={staticFile('audio/height_bank/bgm_treat.wav')}
          volume={(f) => (isSpeakingAt(T.s11Start + f) ? 0.13 : 0.24)}
        />
      </Sequence>

      {/* ALL 12 STEADY-SPEED VO LINES */}
      {T.lines.map((l) => (
        <Sequence key={l.id} from={l.startFrame} durationInFrames={Math.max(12, l.endFrame - l.startFrame + 6)}>
          <Audio src={staticFile(l.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* 4 TAMED HUSS! POCKETS */}
      {T.hussPockets.map((h) => (
        <Sequence key={h.index} from={h.startFrame} durationInFrames={52}>
          <Audio src={staticFile('audio/height_bank/huss_085.wav')} volume={0.72} />
        </Sequence>
      ))}

      {/* CLEAN BALANCED COMEDY SFX LOCKED TO HB_TIMELINE */}
      <Sequence from={T.airplanePeakFrame}><Audio src={staticFile('audio/height_bank/sfx_plane.wav')} volume={0.75} /></Sequence>
      <Sequence from={T.lemonadePopFrame}><Audio src={staticFile('audio/height_bank/sfx_chaching.wav')} volume={0.7} /></Sequence>
      <Sequence from={T.lemonadePopFrame + 6}><Audio src={staticFile('audio/height_bank/sfx_boing.wav')} volume={0.65} /></Sequence>
      <Sequence from={T.nftPop1Frame}><Audio src={staticFile('audio/height_bank/sfx_chaching.wav')} volume={0.65} /></Sequence>
      <Sequence from={T.nftPop2Frame}><Audio src={staticFile('audio/height_bank/sfx_boing.wav')} volume={0.65} /></Sequence>
      <Sequence from={T.s9Start + 4}><Audio src={staticFile('audio/height_bank/sfx_crash_deflate.wav')} volume={0.75} /></Sequence>
      <Sequence from={T.hussPockets[2].startFrame}><Audio src={staticFile('audio/height_bank/sfx_vine_boom.wav')} volume={0.95} /></Sequence>
      <Sequence from={T.buyTapFrame}><Audio src={staticFile('audio/height_bank/sfx_tap.wav')} volume={0.75} /></Sequence>
      <Sequence from={T.recordScratchFrame}><Audio src={staticFile('audio/height_bank/sfx_scratch.wav')} volume={0.82} /></Sequence>
      <Sequence from={T.lamboDropFrame}><Audio src={staticFile('audio/height_bank/sfx_rev.wav')} volume={0.75} /></Sequence>
      <Sequence from={T.protagDeflateFrame + 6}><Audio src={staticFile('audio/height_bank/sfx_deflate.wav')} volume={0.78} /></Sequence>
      <Sequence from={T.miniChadLaughFrame}><Audio src={staticFile('audio/height_bank/sfx_cackle.wav')} volume={0.85} /></Sequence>
      <Sequence from={T.winkFrame}><Audio src={staticFile('audio/height_bank/sfx_wink_ding.wav')} volume={0.8} /></Sequence>

      <AbsoluteFill style={{filter: 'contrast(1.08) saturate(1.14)'}}>
        <ThreeCanvas
          width={width}
          height={height}
          shadows
          dpr={1}
          camera={{fov: 48, near: 0.03, far: 2500, position: [0, 5, 36]}}
        >
          <DirectorCamera shots={SHOTS} impactFrames={IMPACT_FRAMES} />
          <RobloxSkybox mode="day" />
          <ambientLight intensity={0.85} color="#fff7ed" />
          <directionalLight position={[35, 70, 45]} intensity={1.35} castShadow />

          {/* Open Asphalt Street + Colorful 3-Story Town Buildings */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[600, 600]} />
            <meshStandardMaterial color="#334155" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.025, -16]} receiveShadow>
            <boxGeometry args={[240, 0.05, 16]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.85} />
          </mesh>
          {/* Colorful Town Buildings reaching ~11 units high (right to skyscraper Protagonist's knees!) */}
          {[-26, -13, 0, 13, 26].map((bx, i) => (
            <group key={i} position={[bx, 0, -24]}>
              <mesh position={[0, 5.5, 0]} castShadow receiveShadow>
                <boxGeometry args={[10, 11, 8]} />
                <meshStandardMaterial color={['#f87171', '#fbbf24', '#60a5fa', '#4ade80', '#c084fc'][i]} roughness={0.72} />
              </mesh>
              <mesh position={[0, 11.4, 0]} castShadow>
                <boxGeometry args={[10.8, 0.8, 8.8]} />
                <meshStandardMaterial color="#1e293b" roughness={0.6} />
              </mesh>
            </group>
          ))}

          {/* SCENE 1 (0..240): 3 Varied Giant Billionaires with Coffee Cups + 6 Tiny Citizens - frame 90 */}
          {s1 && (
            <>
              {[
                {x: -11.5, z: -10, s: 4.4, outfit: 'Businessman_Suit' as const, hair: 'Black_Messy_Anime' as const},
                {x: 0, z: -13, s: 5.0, outfit: 'Mayor_Tuxedo' as const, hair: 'Blonde' as const},
                {x: 11.5, z: -10, s: 4.6, outfit: 'Dark_Suit_Jacket' as const, hair: 'Brown_Floof' as const},
              ].map((b, i) => (
                <group key={i}>
                  <RobloxSeedCharacter
                    outfit={b.outfit}
                    hair={b.hair}
                    face="smug"
                    wearingShades={true}
                    pose="sipCoffee"
                    scale={b.s}
                    position={[b.x, FLOOR_Y, b.z]}
                    phaseOffset={i * 0.4}
                  />
                  {/* Visible White Coffee Cup in each giant's right hand */}
                  <CoffeeCup position={[b.x - b.s * 1.15, FLOOR_Y + b.s * 3.1, b.z + b.s * 0.9]} scale={b.s * 0.65} />
                </group>
              ))}
              {[-6, -3, -0.5, 2.2, 5.0, 8.0].map((tx, i) => (
                <RobloxSeedCharacter
                  key={`tiny-${i}`}
                  outfit={i % 2 === 0 ? 'Casual_GreyHoodie' : 'Office_RedTie'}
                  hair="Brown_Floof"
                  face="shocked"
                  pose="scurry"
                  scale={0.28}
                  position={[tx + Math.sin(frame * 0.08 + i) * 1.4, FLOOR_Y, 6.0 + (i % 3) * 1.8]}
                  rotation={[0, i % 2 === 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
                  phaseOffset={i * 0.3}
                />
              ))}
            </>
          )}

          {/* SCENE 2 (240..408): Giant Chad (6x) Leaning Elbow on Clock Tower + Glowing Phone */}
          {s2 && (
            <>
              <ClockTower position={[-7.2, FLOOR_Y, -0.5]} />
              <RobloxSeedCharacter
                outfit="Businessman_Suit"
                hair="Blonde"
                face="smug"
                wearingShades={true}
                heldProp="chain"
                pose="leanScroll"
                scale={6.0}
                position={[2.5, FLOOR_Y, 0]}
                rotation={[0, -0.15, 0]}
              />
              {/* Glowing Smartphone in Chad's right hand */}
              <SmartphoneProp position={[0.2, 20.5, 5.2]} rotation={[0.25, 0.3, 0]} scale={2.8} />
            </>
          )}

          {/* SCENE 3 (s3Start..s4Start): Grandma Rose in Wide Horizontal Cloud Bank + 3 Birds + Airplane */}
          {s3 && (
            <>
              <RobloxSeedCharacter
                outfit="School_Cardigan"
                hair="Blonde_Bob"
                face={frame >= T.airplanePeakFrame - 10 ? 'shocked' : 'happy'}
                pose="wave"
                scale={6.5}
                position={[0, FLOOR_Y, 0]}
              />
              {/* Wide horizontal cloud bank around her neck/shoulders (NEVER covering her face!) */}
              <CartoonCloud position={[-13.5, 24.8, 1.5]} scale={2.4} />
              <CartoonCloud position={[-7.5, 24.2, -1.0]} scale={2.2} />
              <CartoonCloud position={[7.5, 24.5, -1.0]} scale={2.2} />
              <CartoonCloud position={[13.5, 25.0, 1.5]} scale={2.4} />
              <CartoonCloud position={[0, 23.5, -6.5]} scale={3.2} />
              {/* 3 Blocky Fluttering Birds */}
              {[-7.5, 7.2, -4.5].map((bx, i) => (
                <BlockyBird
                  key={i}
                  position={[bx + Math.sin(frame * 0.08 + i) * 1.2, 31.5 + i * 1.4, 3.5]}
                  wingPhase={frame * 0.4 + i}
                  scale={1.3}
                />
              ))}
              {/* Clearly Visible White Cartoon Airplane Flying Right Across Past Her Head */}
              <CartoonAirplane
                position={[-20 + ((frame - T.airplaneStartFrame) / 85) * 44, 33.8, 6.2]}
                rotation={[0, 0, -0.04]}
                scale={1.8}
              />
            </>
          )}

          {/* SCENE 4 (576..744): Bug-Sized Toby (0.12x) Under Gaming Chair Wheel + Safe HELP Sign */}
          {s4 && (
            <>
              <GamingChairWheel position={[0, FLOOR_Y, -0.35]} />
              <RobloxSeedCharacter
                outfit="Office_RedTie"
                hair="Blonde"
                face="shocked"
                pose="waveSign"
                scale={0.12}
                position={[0, FLOOR_Y, 0.35]}
              />
              <HelpSign position={[0.18, FLOOR_Y + 0.45 + Math.sin(frame * 0.45) * 0.05, 0.42]} scale={0.28} />
            </>
          )}

          {/* SCENE 5 (s5Start..s6Start): 0.3 ft Protagonist Visibly Dragging Giant Book Along Sidewalk Behind Him */}
          {s5 && (
            <>
              <mesh position={[0, 0.45, -1.8]} castShadow receiveShadow>
                <boxGeometry args={[14, 0.9, 2.2]} />
                <meshStandardMaterial color="#94a3b8" roughness={0.9} />
              </mesh>
              <RobloxSeedCharacter
                outfit="Street_Hoodie_Green"
                hair="Brown_Floof"
                face="angry"
                pose="dragHeavy"
                scale={0.18}
                position={[0.35 + ((frame - T.s5Start) / Math.max(1, T.s6Start - T.s5Start)) * 0.7, FLOOR_Y, 0.5]}
                rotation={[0, Math.PI / 2, 0]}
              />
              {/* Oversized book dragged on the sidewalk BEHIND him (never on his head!) */}
              <GlowingBook
                title="LOCK IN 101"
                position={[-0.75 + ((frame - T.s5Start) / Math.max(1, T.s6Start - T.s5Start)) * 0.7, FLOOR_Y + 0.16, 0.5]}
                rotation={[0.05, 0, 0]}
                scale={1.1}
              />
            </>
          )}

          {/* SCENE 6 (960..1128): Day 1 Lemonade Stand + Growth Pop (money spawns beside jar, NOT on face!) */}
          {s6 && (
            <>
              <LemonadeStand position={[-1.4, FLOOR_Y, 0]} scale={0.8} />
              <RobloxSeedCharacter
                outfit="Street_Hoodie_Green"
                hair="Brown_Floof"
                face={frame >= 1038 ? 'bigSmile' : 'calmSmile'}
                pose={frame >= 1038 ? 'cheerJump' : 'talk'}
                scale={lemPop}
                position={[1.1, FLOOR_Y, 0.2]}
              />
              <ParticleBurst preset="cashBills" triggerFrame={1038} position={[-1.2, 1.4, 0.3]} count={22} />
            </>
          )}

          {/* SCENE 7 (1128..1356): Day 30 Shadow NFTs — Cleanly Separated From Desk & HUD - frame 1200 */}
          {s7 && (
            <>
              {/* Desk clearly in front (z = 2.6) so growing Protagonist at z = -1.2 NEVER clips desk! */}
              <mesh position={[0, 1.2, 2.6]} castShadow><boxGeometry args={[3.8, 0.22, 1.8]} /><meshStandardMaterial color="#92400e" /></mesh>
              <mesh position={[0, 1.6, 2.5]} rotation={[-0.35, 0, 0]}><boxGeometry args={[1.1, 0.7, 0.1]} /><meshStandardMaterial color="#0f172a" emissive="#4ade80" emissiveIntensity={0.5} /></mesh>
              {/* Dark Shadow Silhouette on Back Wall */}
              <mesh position={[0, 5.0, -4.5]}><boxGeometry args={[6.5, 9.5, 0.3]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
              <mesh position={[0, 4.2, -4.3]}><boxGeometry args={[2.4, 5.6, 0.1]} /><meshStandardMaterial color="#090d16" /></mesh>
              <RobloxSeedCharacter
                outfit="Street_Hoodie_Green"
                hair="Brown_Floof"
                face="smug"
                wearingShades={true}
                pose="typeBlur"
                scale={nftScale}
                position={[0, FLOOR_Y, -1.2]}
              />
              <ParticleBurst preset="sparks" triggerFrame={1170} position={[-2.5, 3.5, 1.5]} count={22} />
              <ParticleBurst preset="cashBills" triggerFrame={1230} position={[2.5, 5.5, 1.5]} count={28} />
            </>
          )}

          {/* SCENE 8 (1356..1524): Giant Chad (6x) Taunts & Flicks Protagonist (2.4x) */}
          {s8 && (
            <>
              <RobloxSeedCharacter
                outfit="Businessman_Suit"
                hair="Blonde"
                face="laugh"
                wearingShades={true}
                heldProp="chain"
                pose="flickTaunt"
                scale={6.0}
                position={[-5.2, FLOOR_Y, -1.0]}
                rotation={[0, 0.45, 0]}
              />
              <RobloxSeedCharacter
                outfit="Street_Hoodie_Green"
                hair="Brown_Floof"
                face="angry"
                pose="smugFold"
                scale={2.4}
                position={[4.8, FLOOR_Y, 2.0]}
                rotation={[0, -0.45, 0]}
              />
            </>
          )}

          {/* SCENE 9 (s9Start..s10Start): Live Crypto Crash & Balloon Deflate (6.0 -> 0.25) */}
          {s9 && (
            <>
              <ChadCoinWall crashed={frame >= T.cryptoCrashFrame} position={[0, 14.0, -7.5]} />
              <RobloxSeedCharacter
                outfit="Businessman_Suit"
                hair="Blonde"
                face={frame >= T.cryptoCrashFrame ? 'shocked' : 'smug'}
                pose={frame >= T.cryptoCrashFrame ? 'balloonPanic' : 'talk'}
                scale={chadCrashScale}
                squashStretch={chadWobble}
                position={[0, FLOOR_Y, 0]}
              />
              <ParticleBurst preset="dustCloud" triggerFrame={T.cryptoCrashFrame} position={[0, 6.0, 0.5]} count={28} />
            </>
          )}

          {/* SCENE 10 (1752..1908): Epic Wide Skyscraper Protagonist (6.2x) + Intact Face + Mini Chad at Feet - frame 1770 */}
          {s10 && (
            <>
              <mesh position={[0, 22, 0]}>
                <cylinderGeometry args={[6.5, 9.5, 44, 24, 1, true]} />
                <meshBasicMaterial color="#fde047" transparent opacity={0.16} side={2} depthWrite={false} />
              </mesh>
              <RobloxSeedCharacter
                outfit="Street_Hoodie_Green"
                hair="Brown_Floof"
                face="smug"
                pose="smugFold"
                scale={6.2}
                position={[0, FLOOR_Y, -1.0]}
              />
              {/* Tiny defeated mini Chad clearly standing between Protagonist's shoes! */}
              <RobloxSeedCharacter
                outfit="Businessman_Suit"
                hair="Blonde"
                face="shocked"
                pose="cower"
                scale={0.42}
                position={[0, FLOOR_Y, 6.5]}
                rotation={[0, Math.PI, 0]}
              />
            </>
          )}

          {/* SCENE 11 (1908..2040): One Small Treat (Phone Tap) */}
          {s11 && (
            <RobloxSeedCharacter
              outfit="Street_Hoodie_Green"
              hair="Brown_Floof"
              face="smug"
              pose="phoneTap"
              scale={6.2}
              position={[0, FLOOR_Y, 0]}
            />
          )}

          {/* SCENE 12 (2040..2196): Gold Lamborghini + Recognizable Key Fob + Ant Protagonist + Laughing Mini Chad - frame 2130 */}
          {s12 && (
            <>
              <GoldLamborghini
                position={[-2.4, FLOOR_Y, -6.5]}
                rotation={[0, 0.45, 0]}
                scale={1.0}
              />
              <LamboKeychain position={[0.45, FLOOR_Y, 0]} />
              <RobloxSeedCharacter
                outfit="Street_Hoodie_Green"
                hair="Brown_Floof"
                face={frame >= 2070 ? 'shocked' : 'smug'}
                pose={frame >= 2070 && frame < 2110 ? 'balloonPanic' : 'idle'}
                scale={protagFinalScale}
                position={[-0.45, FLOOR_Y, 0.1]}
              />
              {/* Mini Chad visibly pointing & laughing hysterically in background! */}
              {frame >= 2080 && (
                <RobloxSeedCharacter
                  outfit="Businessman_Suit"
                  hair="Blonde"
                  face="laugh"
                  pose="laughPoint"
                  scale={0.28}
                  position={[1.35, FLOOR_Y, -1.8]}
                  rotation={[0, -0.35, 0]}
                />
              )}
              <ParticleBurst preset="dustCloud" triggerFrame={2070} position={[-0.45, 1.2, 0.1]} count={22} />
            </>
          )}

          {/* SCENE 13 & OUTRO (2196..2340): Tight Deadpan Closed-Eye Wink - frame 2220 */}
          {s13 && (
            <>
              <LamboKeychain position={[0.45, FLOOR_Y, 0]} />
              <RobloxSeedCharacter
                outfit="Street_Hoodie_Green"
                hair="Brown_Floof"
                face="neutral"
                winkRightEye={frame >= 2214}
                pose="winkIdle"
                scale={0.08}
                position={[-0.35, FLOOR_Y, 0]}
              />
            </>
          )}
        </ThreeCanvas>
      </AbsoluteFill>

      {/* TOP HUD COUNTER PILL (Scenes 6 & 7, strictly top: 110px) */}
      {(s6 || s7) && (
        <AbsoluteFill style={{pointerEvents: 'none', alignItems: 'center', top: 110}}>
          <div
            style={{
              backgroundColor: 'rgba(9, 13, 22, 0.92)',
              border: '6px solid #22c55e',
              borderRadius: 999,
              padding: '14px 40px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.65)',
              fontFamily: '"Inter", "Arial Black", sans-serif',
              fontSize: 54,
              fontWeight: 900,
              color: '#4ade80',
            }}
          >
            {s6
              ? frame >= 1038
                ? '$2  →  0.5 ft'
                : '$0  →  0.3 ft'
              : frame < 1170
                ? '$500  →  1.5 ft'
                : frame < 1230
                  ? '$12K  →  4.5 ft'
                  : '$50K  →  9 ft'}
          </div>
        </AbsoluteFill>
      )}

      {/* SCOREBOARD BANNER (Scene 10) */}
      {s10 && (
        <AbsoluteFill style={{pointerEvents: 'none', alignItems: 'center', top: 110}}>
          <div
            style={{
              backgroundColor: '#090d16',
              border: '7px solid #facc15',
              borderRadius: 20,
              padding: '16px 46px',
              boxShadow: '0 12px 32px rgba(0,0,0,0.75)',
              fontFamily: '"Inter", "Arial Black", sans-serif',
              fontSize: 64,
              fontWeight: 900,
              color: '#fde047',
            }}
          >
            ME 1 – 0 CHAD
          </div>
        </AbsoluteFill>
      )}

      {/* PHONE SCREEN BUY UI OVERLAY (Scene 11: upper-middle top: 28%, ZERO overlap with subtitles at bottom: 11%!) */}
      {s11 && (
        <AbsoluteFill style={{pointerEvents: 'none', alignItems: 'center', top: '28%'}}>
          <div
            style={{
              width: 460,
              backgroundColor: '#0f172a',
              border: '10px solid #e2e8f0',
              borderRadius: 40,
              padding: 30,
              textAlign: 'center',
              boxShadow: '0 20px 50px rgba(0,0,0,0.75)',
              fontFamily: '"Inter", "Arial Black", sans-serif',
            }}
          >
            <div style={{fontSize: 34, fontWeight: 900, color: '#fde047', marginBottom: 12}}>
              GOLD LAMBORGHINI
            </div>
            <div style={{fontSize: 42, fontWeight: 900, color: '#ffffff', marginBottom: 20}}>
              $49,999.99
            </div>
            <div
              style={{
                backgroundColor: frame >= 1998 ? '#15803d' : '#22c55e',
                transform: frame >= 1998 ? 'scale(0.92)' : 'scale(1)',
                color: '#ffffff',
                fontSize: 44,
                fontWeight: 900,
                padding: '14px 0',
                borderRadius: 18,
                border: '5px solid #ffffff',
              }}
            >
              {frame >= 1998 ? 'PURCHASED!' : 'BUY NOW'}
            </div>
          </div>
        </AbsoluteFill>
      )}

      <SpeedLinesOverlay active={s9 || (s12 && frame < 2095)} intensity={0.48} />
      <ImpactFlashOverlay impactFrames={IMPACT_FRAMES} />
      <ComicCalloutLayer callouts={callouts} />
      {/* Karaoke subtitles safely at topPercent={77} (lower third / ~bottom 11%) ONLY for lines 1..12 */}
      {frame < 2196 && <ShortsHUD captions={captions} topPercent={77} />}

      {/* Smooth Pure-Black Fade Out (38.30 - 39.00) */}
      {fadeBlack > 0 && (
        <AbsoluteFill style={{backgroundColor: `rgba(0,0,0,${fadeBlack})`, pointerEvents: 'none', zIndex: 60}} />
      )}
    </AbsoluteFill>
  );
};
