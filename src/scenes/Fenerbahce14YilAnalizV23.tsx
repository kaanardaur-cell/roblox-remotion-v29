import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {FB_14YIL_V23_MANIFEST} from '../data/fb14YilV23Data';
import {CinemaPipelineV23} from '../shaders/CinemaPipelineV23';
import {RobloxActorV23} from '../components/RobloxActorV23';
import {
  KadikoyStadiumStageV23,
  PersonPlaque3D,
  SEASON_META,
  SeasonBanner3D,
  SeasonVisualGagV23,
  SuperLigTrophy3D,
} from '../props/FenerbahceHistoryPropsV23';
import {
  ViralCameraV23,
  type ViralCameraPresetV23,
  type ViralShotV23,
} from '../camera/ViralCameraV23';
import {ViralCaptionsV23, type CaptionLineV23} from '../vfx/ViralCaptionsV23';
import {FoundFootageHudV23} from '../vfx/DiegeticViralUI';
import {AudioDirectorV23} from '../audio/AudioDirectorV23';
import type {ModernFaceMood} from '../components/ModernVectorFace';
import type {SFXId} from '../audio/SFXRegistry';

export const FB_14YIL_V23_FPS = FB_14YIL_V23_MANIFEST.fps;
export const FB_14YIL_V23_DURATION = FB_14YIL_V23_MANIFEST.totalFrames;

const PRESET_CYCLE: ViralCameraPresetV23[] = [
  'foregroundFramedHero',
  'lowAngleMenace',
  'foregroundFramedHero',
  'lowAngleMenace',
  'foregroundFramedHero',
  'lowAngleMenace',
];

function getBeatIndex(frame: number): number {
  const lines = FB_14YIL_V23_MANIFEST.lines;
  for (let i = lines.length - 1; i >= 0; i--) {
    if (frame >= lines[i].startFrame) return i;
  }
  return 0;
}

/** Smooth 7-frame moving-average mouth envelope so lip-sync NEVER flickers or jitters */
function getSmoothMouth(frame: number): number {
  for (const ln of FB_14YIL_V23_MANIFEST.lines) {
    if (frame >= ln.startFrame && frame < ln.endFrame) {
      const idx = frame - ln.startFrame;
      let sum = 0;
      let count = 0;
      for (let d = -3; d <= 3; d++) {
        const k = idx + d;
        if (k >= 0 && k < ln.rms.length) {
          sum += ln.rms[k];
          count++;
        }
      }
      return count > 0 ? Math.min(0.85, (sum / count) * 0.9) : 0;
    }
  }
  return 0;
}

/** Smooth clamped cubic blend helper (0 -> 1 between startP and endP) */
function smoothBlend(localProgress: number, startP: number, endP: number): number {
  return interpolate(localProgress, [startP, endP], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
}

const FenerbahceStage3D: React.FC = () => {
  const frame = useCurrentFrame();
  const lines = FB_14YIL_V23_MANIFEST.lines;
  const beatIdx = getBeatIndex(frame);
  const activeLine = lines[beatIdx] ?? lines[0];
  const dur = Math.max(1, activeLine.endFrame - activeLine.startFrame);
  const localProgress = Math.max(0, Math.min(1, (frame - activeLine.startFrame) / dur));

  const smoothMouth = getSmoothMouth(frame);

  // Subtle camera impact ONLY on the 3 major physical impacts
  const shockImpactFrames = [
    lines[1].startFrame + Math.round((lines[1].endFrame - lines[1].startFrame) * 0.34),
    lines[7].startFrame + Math.round((lines[7].endFrame - lines[7].startFrame) * 0.36),
    lines[10].startFrame + Math.round((lines[10].endFrame - lines[10].startFrame) * 0.39),
  ];

  // Silky-smooth cinema camera (gentle horizontal glide, zero sudden flips)
  const shots: ViralShotV23[] = lines.map((l, idx) => {
    const preset = PRESET_CYCLE[idx % PRESET_CYCLE.length];
    const side = idx % 2 === 0 ? -1 : 1;
    return {
      startFrame: idx === 0 ? 0 : l.startFrame,
      endFrame: idx === lines.length - 1 ? FB_14YIL_V23_DURATION + 10 : lines[idx + 1].startFrame,
      preset,
      fromPos: [side * 0.85, 2.9, 11.4],
      toPos: [-side * 0.55, 3.05, 10.2],
      lookAt: [0, 3.45, -2.0],
      fovStart: 59,
      fovEnd: 56,
      roll: side * -0.008,
      handheld: 0.008,
    };
  });

  const midAlpha = smoothBlend(localProgress, 0.36, 0.56);
  const lateAlpha = smoothBlend(localProgress, 0.50, 0.70);

  // Shared anti-jitter actor defaults: ZERO RMS bouncing, ZERO RMS head/arm twitching!
  const stableActorProps = {
    autoSpeakerLife: false,
    speechGestures: false,
    smoothPhysics: true,
  } as const;

  const heroMood = (activeLine.mood || 'curious') as ModernFaceMood;

  return (
    <>
      <ViralCameraV23
        frame={frame}
        fps={FB_14YIL_V23_FPS}
        shots={shots}
        impactFrames={shockImpactFrames}
        shakeMagnitude={0.05}
      />

      <CinemaPipelineV23
        enableAO
        aoIntensity={0.36}
        bloomStrength={0.24}
        bloomThreshold={1.1}
        saturation={1.14}
        contrast={1.06}
        sharpen={0.2}
        chromatic={0.0005}
      />

      <KadikoyStadiumStageV23 frame={frame} />

      {/* Top Season Banner cleanly positioned at y=8.45, z=-6.0 */}
      <SeasonBanner3D beatIdx={beatIdx} position={[0, 8.45, -6.0]} />

      {/* Season-Specific 3D Event Diorama + Unobstructed EventSubBanner3D at y=6.22, z=-6.0 */}
      <SeasonVisualGagV23 beatIdx={beatIdx} frame={frame} localProgress={localProgress} />

      {/* ===================================================================== */}
      {/* BEAT 0 (HOOK): FB #10 glides in smoothly and looks up at locked Trophy */}
      {/* ===================================================================== */}
      {beatIdx === 0 && (() => {
        const walkP = smoothBlend(localProgress, 0.0, 0.42);
        const heroX = interpolate(walkP, [0, 1], [-2.1, 0]);
        const heroRotY = interpolate(walkP, [0, 1], [0.55, 0.05]);
        const lookAlpha = smoothBlend(localProgress, 0.34, 0.54);
        return (
          <RobloxActorV23
            {...stableActorProps}
            outfitPreset="fbMatchKit"
            headwear="messyNoGlasses"
            hairColor="#231710"
            primaryColor="#facc15"
            secondaryColor="#172554"
            position={[heroX, 0, 1.5]}
            rotation={[0, heroRotY, 0]}
            pose="lookUpYapiMeme"
            blendFromPose="walk"
            blendAlpha={lookAlpha}
            mood={heroMood}
            mouthOpen={smoothMouth}
          />
        );
      })()}

      {/* ===================================================================== */}
      {/* BEAT 1 (2014-15): RİZE OTOBÜS KURŞUNLANMA OLAYI!                      */}
      {/* ===================================================================== */}
      {beatIdx === 1 && (() => {
        const hitHappened = localProgress >= 0.34;
        return (
          <>
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="fbMatchKit"
              headwear="messyNoGlasses"
              hairColor="#231710"
              primaryColor="#facc15"
              secondaryColor="#172554"
              position={[-1.75, 0, 1.5]}
              rotation={[0, 0.25, 0]}
              pose="kneelDespair"
              blendFromPose="shockedBackstep"
              blendAlpha={midAlpha}
              mood={hitHappened ? 'terrified' : 'worried'}
              mouthOpen={smoothMouth * 0.7}
            />
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="executiveSuit"
              headwear="shortQuiff"
              hairColor="#4b5563"
              primaryColor="#1e3a8a"
              secondaryColor="#0f172a"
              chestPrint="KARTAL"
              position={[1.85, 0, 1.45]}
              rotation={[0, -0.35, 0]}
              pose="facepalm"
              blendFromPose="dramaticGasp"
              blendAlpha={midAlpha}
              phaseOffset={1.3}
              mood={hitHappened ? 'crying' : 'worried'}
            />
            <PersonPlaque3D name="İSMAİL KARTAL" position={[1.05, 0.22, 2.3]} />
          </>
        );
      })()}

      {/* ===================================================================== */}
      {/* BEAT 2 (2015-16): VAN PERSIE vs VİTOR PEREİRA FACE-TO-FACE FIGHT!     */}
      {/* Beşiktaş walks cleanly in back corridor (z=-2.1) with Trophy!         */}
      {/* ===================================================================== */}
      {beatIdx === 2 && (() => {
        const bjkX = interpolate(localProgress, [0, 1], [-4.2, 4.2]);
        return (
          <>
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="fbMatchKit"
              headwear="messyNoGlasses"
              hairColor="#3f2b1d"
              primaryColor="#facc15"
              secondaryColor="#172554"
              chestPrint="VAN PERSIE"
              position={[-1.25, 0, 1.35]}
              rotation={[0, Math.PI * 0.44, 0]}
              pose="shovePushFight"
              blendFromPose="dramaticPoint"
              blendAlpha={midAlpha}
              mood="fireRage"
              mouthOpen={smoothMouth}
            />
            <PersonPlaque3D name="VAN PERSİE" position={[-1.05, 0.22, 2.3]} />

            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="executiveSuit"
              headwear="shortQuiff"
              hairColor="#111827"
              primaryColor="#1e293b"
              secondaryColor="#0f172a"
              chestPrint="PEREIRA"
              position={[1.25, 0, 1.35]}
              rotation={[0, -Math.PI * 0.44, 0]}
              pose="boxingCombo"
              blendFromPose="shovePushFight"
              blendAlpha={midAlpha}
              phaseOffset={1.8}
              mood="fireRage"
              mouthOpen={0.42}
            />
            <PersonPlaque3D name="VİTOR PEREİRA" position={[1.05, 0.22, 2.3]} />

            {/* Beşiktaş player walking cleanly behind them (z=-2.1) stealing the Trophy! */}
            <group position={[bjkX, 0, -2.1]}>
              <RobloxActorV23
                {...stableActorProps}
                outfitPreset="fbMatchKit"
                headwear="shortQuiff"
                hairColor="#0f172a"
                primaryColor="#f8fafc"
                secondaryColor="#0f172a"
                chestPrint="BJK"
                position={[0, 0, 0]}
                rotation={[0, Math.PI * 0.48, 0]}
                pose="walk"
                phaseOffset={3.1}
                mood="proud"
              />
              <SuperLigTrophy3D position={[0.4, 2.5, 0.35]} rotationY={frame * 0.04} scale={0.52} />
            </group>
          </>
        );
      })()}

      {/* ===================================================================== */}
      {/* BEAT 3 (2016-17): ADVOCAAT WRONG SQUAD & FREE-KICK OVER CROSSBAR      */}
      {/* ===================================================================== */}
      {beatIdx === 3 && (() => {
        const runP = smoothBlend(localProgress, 0.0, 0.38);
        const kickX = interpolate(runP, [0, 1], [-2.1, -1.15]);
        const despairAlpha = smoothBlend(localProgress, 0.32, 0.54);
        return (
          <>
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="fbMatchKit"
              headwear="messyNoGlasses"
              hairColor="#231710"
              primaryColor="#facc15"
              secondaryColor="#172554"
              position={[kickX, 0, 1.35]}
              rotation={[0, interpolate(runP, [0, 1], [0.35, 0.12]), 0]}
              pose="facepalm"
              blendFromPose="walk"
              blendAlpha={despairAlpha}
              mood="exhausted"
            />
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="executiveSuit"
              headwear="shortQuiff"
              hairColor="#e2e8f0"
              primaryColor="#334155"
              chestPrint="ADVOCAAT"
              position={[1.65, 0, 1.3]}
              rotation={[0, -0.35, 0]}
              pose="facepalm"
              blendFromPose="brokeSighSlouchV12"
              blendAlpha={midAlpha}
              phaseOffset={2.2}
              mood="exhausted"
            />
            <PersonPlaque3D name="DİCK ADVOCAAT" position={[1.05, 0.22, 2.3]} />
          </>
        );
      })()}

      {/* ===================================================================== */}
      {/* BEAT 4 (2017-18): AYKUT KOCAMAN 72 vs 75 CHASE                        */}
      {/* ===================================================================== */}
      {beatIdx === 4 && (
        <>
          <RobloxActorV23
            {...stableActorProps}
            outfitPreset="techWindbreaker"
            headwear="glassesMessy"
            hairColor="#1f2937"
            primaryColor="#1e293b"
            secondaryColor="#172554"
            chestPrint="KOCAMAN"
            position={[-1.4, 0, 1.4]}
            rotation={[0, 0.25, 0]}
            pose="chestPound"
            blendFromPose="dramaticPoint"
            blendAlpha={midAlpha}
            mood="proud"
            mouthOpen={smoothMouth}
          />
          <PersonPlaque3D name="AYKUT KOCAMAN" position={[-1.05, 0.22, 2.3]} />

          <RobloxActorV23
            {...stableActorProps}
            outfitPreset="gsMatchKit"
            headwear="backwardsCap"
            primaryColor="#dc2626"
            secondaryColor="#facc15"
            position={[1.9, 0, 1.15]}
            rotation={[0, -0.35, 0]}
            pose="siuuuLand"
            blendFromPose="cheerBounce"
            blendAlpha={lateAlpha}
            phaseOffset={2.5}
            mood="proud"
          />
        </>
      )}

      {/* ===================================================================== */}
      {/* BEAT 5 (2018-19): COCU CRISIS (17. SIRA) -> ERSUN YANAL RESCUE (6.)   */}
      {/* Smooth continuous blends & rotations (ZERO 1-frame pops!)             */}
      {/* ===================================================================== */}
      {beatIdx === 5 && (() => {
        const cocuWalkBlend = smoothBlend(localProgress, 0.34, 0.46);
        const cocuOutP = smoothBlend(localProgress, 0.38, 0.64);
        const ersunInP = smoothBlend(localProgress, 0.48, 0.76);
        const ersunStopBlend = smoothBlend(localProgress, 0.70, 0.86);
        const heroRescueBlend = smoothBlend(localProgress, 0.48, 0.68);
        const cocuX = interpolate(cocuOutP, [0, 1], [1.4, 6.2]);
        const ersunX = interpolate(ersunInP, [0, 1], [5.8, 1.45]);
        return (
          <>
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="fbMatchKit"
              headwear="messyNoGlasses"
              hairColor="#231710"
              primaryColor="#facc15"
              secondaryColor="#172554"
              position={[-1.4, 0, 1.4]}
              rotation={[0, 0.2, 0]}
              pose="dramaticPoint"
              blendFromPose="kneelDespair"
              blendAlpha={heroRescueBlend}
              mood={localProgress < 0.54 ? 'panicked' : 'proud'}
            />
            {cocuOutP < 0.99 && (
              <>
                <RobloxActorV23
                  {...stableActorProps}
                  outfitPreset="executiveSuit"
                  headwear="shortQuiff"
                  hairColor="#a16207"
                  primaryColor="#1e293b"
                  chestPrint="COCU"
                  position={[cocuX, 0, 1.25]}
                  rotation={[0, interpolate(cocuWalkBlend, [0, 1], [-0.35, Math.PI * 0.45]), 0]}
                  pose="walk"
                  blendFromPose="shockedBackstep"
                  blendAlpha={cocuWalkBlend}
                  phaseOffset={3.1}
                  mood="panicked"
                />
                {cocuOutP < 0.4 && (
                  <PersonPlaque3D name="PHİLLİP COCU" position={[1.05, 0.22, 2.3]} accentHex="#ef4444" />
                )}
              </>
            )}
            {ersunInP > 0.01 && (
              <>
                <RobloxActorV23
                  {...stableActorProps}
                  outfitPreset="executiveSuit"
                  headwear="messyModern"
                  hairColor="#94a3b8"
                  primaryColor="#1e293b"
                  chestPrint="YANAL"
                  position={[ersunX, 0, 1.25]}
                  rotation={[0, interpolate(ersunStopBlend, [0, 1], [-Math.PI * 0.45, -0.35]), 0]}
                  pose="dramaticPoint"
                  blendFromPose="walk"
                  blendAlpha={ersunStopBlend}
                  phaseOffset={4.2}
                  mood="proud"
                />
                {ersunInP > 0.5 && (
                  <PersonPlaque3D name="ERSUN YANAL" position={[1.05, 0.22, 2.3]} />
                )}
              </>
            )}
          </>
        );
      })()}

      {/* ===================================================================== */}
      {/* BEAT 6 (2019-20): REFEREE RED CARD + ERSUN YANAL WALKING OFF PITCH!   */}
      {/* Smooth turn & walk-off (ZERO instant 108-deg snap!)                   */}
      {/* ===================================================================== */}
      {beatIdx === 6 && (() => {
        const turnBlend = smoothBlend(localProgress, 0.34, 0.50);
        const leaveP = smoothBlend(localProgress, 0.42, 0.98);
        const yanalX = interpolate(leaveP, [0, 1], [1.6, 5.4]);
        return (
          <>
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="executiveSuit"
              headwear="shortQuiff"
              hairColor="#0f172a"
              primaryColor="#0f172a"
              secondaryColor="#0f172a"
              chestPrint="HAKEM"
              position={[-1.95, 0, 1.2]}
              rotation={[0, 0.42, 0]}
              pose="dramaticPoint"
              phaseOffset={1.1}
              mood="angry"
            />
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="fbMatchKit"
              headwear="messyNoGlasses"
              hairColor="#231710"
              primaryColor="#facc15"
              secondaryColor="#172554"
              position={[-0.25, 0, 1.4]}
              rotation={[0, -0.22, 0]}
              pose="kneelDespair"
              blendFromPose="shockedBackstep"
              blendAlpha={midAlpha}
              mood="crying"
            />
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="executiveSuit"
              headwear="messyModern"
              hairColor="#94a3b8"
              primaryColor="#1e293b"
              chestPrint="YANAL"
              position={[yanalX, 0, 1.1]}
              rotation={[0, interpolate(turnBlend, [0, 1], [-0.35, Math.PI * 0.48]), 0]}
              pose="walk"
              blendFromPose="facepalm"
              blendAlpha={turnBlend}
              phaseOffset={3.9}
              mood="exhausted"
            />
            <PersonPlaque3D name="ERSUN YANAL" position={[1.05, 0.22, 2.3]} />
          </>
        );
      })()}

      {/* ===================================================================== */}
      {/* BEAT 7 (2020-21): KADIKÖY SİVASSPOR 1-2 BOŞ KALE DİREK!               */}
      {/* Smooth sprint -> dramaticKneel blend (ZERO snap!)                     */}
      {/* ===================================================================== */}
      {beatIdx === 7 && (() => {
        const sprintP = smoothBlend(localProgress, 0.0, 0.38);
        const kneelBlend = smoothBlend(localProgress, 0.32, 0.54);
        const heroX = interpolate(sprintP, [0, 1], [-2.35, -1.25]);
        return (
          <>
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="fbMatchKit"
              headwear="messyNoGlasses"
              hairColor="#231710"
              primaryColor="#facc15"
              secondaryColor="#172554"
              position={[heroX, 0, 1.35]}
              rotation={[0, interpolate(sprintP, [0, 1], [0.42, 0.2]), 0]}
              pose="dramaticKneel"
              blendFromPose="run"
              blendAlpha={kneelBlend}
              mood={localProgress < 0.38 ? 'proud' : 'crying'}
            />
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="techWindbreaker"
              headwear="shortQuiff"
              hairColor="#111827"
              beardStyle="chimaevChinstrap"
              primaryColor="#1e3a8a"
              chestPrint="EMRE"
              position={[1.65, 0, 1.35]}
              rotation={[0, -0.35, 0]}
              pose="kneelDespair"
              blendFromPose="dramaticGasp"
              blendAlpha={midAlpha}
              phaseOffset={4.6}
              mood="panicked"
            />
            <PersonPlaque3D name="EMRE BELÖZOĞLU" position={[1.05, 0.22, 2.3]} />
          </>
        );
      })()}

      {/* ===================================================================== */}
      {/* BEAT 8 (2021-22): PEREIRA OUT -> KARTAL IN, TRABZONSPOR BREAKAWAY!    */}
      {/* ===================================================================== */}
      {beatIdx === 8 && (() => {
        const pereiraX = interpolate(localProgress, [0, 0.55], [-1.2, -5.4], {extrapolateRight: 'clamp'});
        const kartalP = smoothBlend(localProgress, 0.20, 0.65);
        const kartalStopBlend = smoothBlend(localProgress, 0.58, 0.78);
        const kartalX = interpolate(kartalP, [0, 1], [4.6, 1.35]);
        const tsX = interpolate(localProgress, [0, 1], [-4.0, 4.0]);
        return (
          <>
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="executiveSuit"
              headwear="shortQuiff"
              hairColor="#111827"
              primaryColor="#1e293b"
              chestPrint="PEREIRA"
              position={[pereiraX, 0, 1.2]}
              rotation={[0, -Math.PI * 0.48, 0]}
              pose="walk"
              phaseOffset={1.2}
              mood="angry"
            />
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="executiveSuit"
              headwear="shortQuiff"
              hairColor="#4b5563"
              primaryColor="#1e3a8a"
              chestPrint="KARTAL"
              position={[kartalX, 0, 1.35]}
              rotation={[0, interpolate(kartalStopBlend, [0, 1], [-Math.PI * 0.45, -0.3]), 0]}
              pose="dramaticPoint"
              blendFromPose="walk"
              blendAlpha={kartalStopBlend}
              phaseOffset={5.1}
              mood="proud"
            />
            <PersonPlaque3D name="İSMAİL KARTAL" position={[1.05, 0.22, 2.3]} />

            {/* Trabzonspor (Bordo-Mavi) player sprinting cleanly in back corridor (z=-1.7) with Trophy! */}
            <group position={[tsX, 0, -1.7]}>
              <RobloxActorV23
                {...stableActorProps}
                outfitPreset="fbMatchKit"
                headwear="backwardsCap"
                primaryColor="#7f1d1d"
                secondaryColor="#38bdf8"
                chestPrint="TS"
                position={[0, 0, 0]}
                rotation={[0, Math.PI * 0.48, 0]}
                pose="run"
                phaseOffset={2.7}
                mood="proud"
              />
              <SuperLigTrophy3D position={[0.45, 2.5, 0.3]} rotationY={frame * 0.05} scale={0.52} />
            </group>
          </>
        );
      })()}

      {/* ===================================================================== */}
      {/* BEAT 9 (2022-23): JORGE JESUS HIGH-LINE BROKEN IN DERBIES (0-3 / 2-4) */}
      {/* Smooth turn & celebration blend (ZERO 180-degree snap!)               */}
      {/* ===================================================================== */}
      {beatIdx === 9 && (() => {
        const breakP = smoothBlend(localProgress, 0.0, 0.52);
        const celBlend = smoothBlend(localProgress, 0.46, 0.68);
        const rivalZ = interpolate(breakP, [0, 1], [2.2, -1.0]);
        return (
          <>
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="techWindbreaker"
              headwear="longWavyHair"
              hairColor="#e2e8f0"
              primaryColor="#f8fafc"
              secondaryColor="#172554"
              chestPrint="JESUS"
              position={[-1.45, 0, 1.35]}
              rotation={[0, 0.35, 0]}
              pose="facepalm"
              blendFromPose="dramaticPoint"
              blendAlpha={midAlpha}
              mood={localProgress > 0.45 ? 'angry' : 'proud'}
              mouthOpen={smoothMouth}
            />
            <PersonPlaque3D name="JORGE JESUS" position={[-1.05, 0.22, 2.3]} />

            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="gsMatchKit"
              headwear="backwardsCap"
              primaryColor="#dc2626"
              secondaryColor="#facc15"
              position={[1.65, 0, rivalZ]}
              rotation={[0, interpolate(celBlend, [0, 1], [Math.PI, -0.35]), 0]}
              pose="siuuuLand"
              blendFromPose="run"
              blendAlpha={celBlend}
              phaseOffset={3.3}
              mood="proud"
            />
          </>
        );
      })()}

      {/* ===================================================================== */}
      {/* BEAT 10 (2023-24): 99 PUAN CRUSHED BY FAST-DROPPING 102 TOWER!        */}
      {/* ===================================================================== */}
      {beatIdx === 10 && (() => {
        const crushBlend = smoothBlend(localProgress, 0.36, 0.54);
        const crushed = localProgress >= 0.40;
        return (
          <>
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="fbMatchKit"
              headwear="messyNoGlasses"
              hairColor="#231710"
              primaryColor="#facc15"
              secondaryColor="#172554"
              position={[-1.65, 0, 1.35]}
              rotation={[0, 0.2, 0]}
              pose="kneelDespair"
              blendFromPose="cheerBounce"
              blendAlpha={crushBlend}
              mood={crushed ? 'crying' : 'happy'}
            />
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="cozyCardigan"
              headwear="shortQuiff"
              hairColor="#4b5563"
              primaryColor="#f8fafc"
              secondaryColor="#172554"
              chestPrint="KARTAL"
              position={[0.1, 0, 1.15]}
              rotation={[0, -0.1, 0]}
              pose="kneelDespair"
              blendFromPose="cheerBounce"
              blendAlpha={crushBlend}
              phaseOffset={6.1}
              mood={crushed ? 'terrified' : 'happy'}
            />
            <PersonPlaque3D name="İSMAİL KARTAL" position={[0.1, 0.22, 2.3]} />
            <RobloxActorV23
              {...stableActorProps}
              outfitPreset="gsMatchKit"
              headwear="backwardsCap"
              primaryColor="#dc2626"
              secondaryColor="#facc15"
              position={[2.15, 0, 1.05]}
              rotation={[0, -0.35, 0]}
              pose="siuuuLand"
              blendFromPose="cheerBounce"
              blendAlpha={crushBlend}
              phaseOffset={6.9}
              mood="proud"
            />
          </>
        );
      })()}

      {/* ===================================================================== */}
      {/* BEAT 11 (2024-25): MOURINHO ARRIVAL & 90+3' LATE EQUALIZER SHOCK!     */}
      {/* ===================================================================== */}
      {beatIdx === 11 && (
        <>
          <RobloxActorV23
            {...stableActorProps}
            outfitPreset="fbMatchKit"
            headwear="messyNoGlasses"
            hairColor="#231710"
            primaryColor="#facc15"
            secondaryColor="#172554"
            position={[-1.55, 0, 1.4]}
            rotation={[0, 0.25, 0]}
            pose="kneelDespair"
            blendFromPose="shockedBackstep"
            blendAlpha={lateAlpha}
            mood={localProgress > 0.5 ? 'crying' : 'worried'}
          />
          <RobloxActorV23
            {...stableActorProps}
            outfitPreset="mayorTux"
            headwear="shortQuiff"
            hairColor="#cbd5e1"
            primaryColor="#0f172a"
            secondaryColor="#1e293b"
            chestPrint="MOURINHO"
            position={[1.65, 0, 1.3]}
            rotation={[0, -0.35, 0]}
            pose="facepalm"
            blendFromPose="smugFold"
            blendAlpha={lateAlpha}
            phaseOffset={7.6}
            mood={localProgress > 0.5 ? 'shocked' : 'smug'}
          />
          <PersonPlaque3D name="JOSE MOURİNHO" position={[1.05, 0.22, 2.3]} />
        </>
      )}

      {/* ===================================================================== */}
      {/* BEAT 12 (2025-26): 11 DRAWS WALL & CROSSBAR HEARTBREAK!               */}
      {/* ===================================================================== */}
      {beatIdx === 12 && (
        <RobloxActorV23
          {...stableActorProps}
          outfitPreset="fbMatchKit"
          headwear="messyNoGlasses"
          hairColor="#231710"
          primaryColor="#facc15"
          secondaryColor="#172554"
          position={[-0.2, 0, 1.45]}
          rotation={[0, 0.08, 0]}
          pose="kneelDespair"
          blendFromPose="brokeSighSlouchV12"
          blendAlpha={midAlpha}
          mood="exhausted"
        />
      )}

      {/* ===================================================================== */}
      {/* BEAT 13 (FINALE): FB #10 & YÖNETİM LOOKING UP AT LOCKED TROPHY        */}
      {/* ===================================================================== */}
      {beatIdx === 13 && (
        <>
          <RobloxActorV23
            {...stableActorProps}
            outfitPreset="fbMatchKit"
            headwear="messyNoGlasses"
            hairColor="#231710"
            primaryColor="#facc15"
            secondaryColor="#172554"
            position={[-1.35, 0, 1.45]}
            rotation={[0, 0.2, 0]}
            pose="lookUpYapiMeme"
            mood="worried"
            mouthOpen={smoothMouth}
          />
          <RobloxActorV23
            {...stableActorProps}
            outfitPreset="mayorTux"
            headwear="glassesMessy"
            hairColor="#cbd5e1"
            primaryColor="#0f172a"
            chestPrint="BASKAN"
            position={[1.55, 0, 1.35]}
            rotation={[0, -0.3, 0]}
            pose="lookUpYapiMeme"
            phaseOffset={8.3}
            mood="worried"
          />
          <PersonPlaque3D name="YÖNETİM" position={[1.05, 0.22, 2.3]} />
        </>
      )}
    </>
  );
};

export const Fenerbahce14YilAnalizV23: React.FC = () => {
  const frame = useCurrentFrame();
  const lines = FB_14YIL_V23_MANIFEST.lines;
  const beatIdx = getBeatIndex(frame);
  const meta = SEASON_META[beatIdx] ?? SEASON_META[0];
  const cutFrames = lines.map((l) => l.startFrame);

  const captionLines: CaptionLineV23[] = lines.map((l) => ({
    id: l.id,
    text: l.text,
    startFrame: l.startFrame,
    endFrame: l.endFrame,
    words: l.words,
  }));

  const sfxCues = lines
    .filter((l) => Boolean(l.sfx))
    .map((l) => ({id: l.sfx as SFXId, frame: l.startFrame, volume: 0.84}));

  const beat10 = lines[10]?.startFrame ?? 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#091534'}}>
      <AudioDirectorV23
        totalFrames={FB_14YIL_V23_DURATION}
        voSrc={FB_14YIL_V23_MANIFEST.voFile}
        bgmSrc="audio/gf_goggins/bgm_dreamcore.mp3"
        bgmBaseVolume={0.18}
        bgmDuckVolume={0.09}
        speechWindows={lines.map((l) => ({startFrame: l.startFrame, endFrame: l.endFrame}))}
        bgmMuteDrops={[{startFrame: beat10, endFrame: beat10 + 36}]}
        cutFrames={cutFrames}
        sfxCues={sfxCues}
      />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 59, near: 0.05, far: 1000, position: [-0.85, 2.9, 11.4]}}
      >
        <FenerbahceStage3D />
      </ThreeCanvas>

      <FoundFootageHudV23
        frame={frame}
        fps={FB_14YIL_V23_FPS}
        badgeText={meta.season}
        alertMode={beatIdx === 1 || beatIdx === 5 || beatIdx === 10}
        showScanlines={false}
      />

      <ViralCaptionsV23 lines={captionLines} stylePreset="geloHighlight" />
    </AbsoluteFill>
  );
};
