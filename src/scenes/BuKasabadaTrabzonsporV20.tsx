import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import voRmsJson from '../../public/audio/trabzon_v20/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {
  ModernRobloxCharacter,
  type ModernRobloxCharacterProps,
} from '../components/ModernRobloxCharacter';
import {GroundedShadow} from '../lighting/StudioVisualPolish';
import {
  CinemaLensV20Overlay,
  VolumetricGodRaysV20,
} from '../lighting/CinemaLightingV20';
import {RealisticTownWorldV19} from '../locations/RealisticTownWorldV19';
import {
  Kemence3D,
  SalahHairAndBeard3D,
  SoccerBall3D,
  TrabzonStadiumV20,
  TrabzonTownBanner3D,
} from '../props/TrabzonPropsV20';
import {
  AnimeImpactFrameV20,
  EnergyAuraV20,
  ParticleBurstV20,
  ShockwaveDomeV20,
} from '../vfx/CinemaVFXV20';
import {
  evalBeatBounceV20,
  evalCameraShakeV20,
} from '../animation/AnimationEngineV20';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {ViralCaptions, type ViralCaptionLine} from '../vfx/ViralCaptionEngine';
import {SFX_FILES} from '../audio/SFXRegistry';
import type {PoseName} from '../animation/poses';

export const BU_KASABADA_TRABZONSPOR_V20_FPS = 60;
export const BU_KASABADA_TRABZONSPOR_V20_DURATION = 1410; // 23.5s @ 60fps

const VO_RMS = voRmsJson as Record<string, number[]>;

const S = {
  s1TownHook: {start: 0, end: 222},          // 0.0..3.7s: Bordo-Mavi Trabzonspor kasabası
  s2MascotFener: {start: 222, end: 324},     // 3.7..5.4s: "2011 şampiyonu Fener dedim!"
  s3AngryLeader: {start: 324, end: 494},     // 5.4..8.2s: "NE DEDİN LAN SEN?! YAKALAYIN ŞUNU!"
  s4MobChase: {start: 494, end: 636},        // 8.2..10.6s: Bütün kasaba fiziksel olarak üzerine saldırıyor!
  s5SalahTransform: {start: 636, end: 782},  // 10.6..13.0s: Bordo-Mavi Aura -> 3D Muhammed Salah dönüşümü!
  s6Stadium3Goals: {start: 782, end: 1084},  // 13.0..18.1s: Galatasaray'a 1-0, 2-0, 3-0 üç roket gol!
  s7KemenceAttack: {start: 1084, end: 1410}, // 18.1..23.5s: 3D Karadeniz Kemençesi çalıp üzerine saldırı!
};

const GOAL_1_FRAME = 816;
const GOAL_2_FRAME = 878;
const GOAL_3_FRAME = 940;
const SALAH_POP_FRAME = 678;
const KEMENCE_CHARGE_FRAME = 1170;

const IMPACT_FRAMES = [324, 678, GOAL_1_FRAME, GOAL_2_FRAME, GOAL_3_FRAME, 1170, 1388];

const LINES: Array<ViralCaptionLine & {file: string}> = [
  {
    id: 'vo_01',
    speaker: 'narrator',
    startFrame: 4,
    endFrame: 221,
    file: 'audio/trabzon_v20/vo_01.wav',
    text: 'Bu kasabada herkes Trabzonsporlu! Ben de şakasına...',
  },
  {
    id: 'vo_02',
    speaker: 'mascot',
    startFrame: 226,
    endFrame: 317,
    file: 'audio/trabzon_v20/vo_02.wav',
    text: '2011 şampiyonu Fener dedim!',
  },
  {
    id: 'vo_03',
    speaker: 'cashier',
    startFrame: 330,
    endFrame: 488,
    file: 'audio/trabzon_v20/vo_03.wav',
    text: 'NE DEDİN LAN SEN?! YAKALAYIN ŞUNU!',
  },
  {
    id: 'vo_04',
    speaker: 'narrator',
    startFrame: 498,
    endFrame: 770,
    file: 'audio/trabzon_v20/vo_04.wav',
    text: "Bütün kasaba üzerime saldırdı! Yetmedi... bir anda Muhammed Salah'a dönüştüler!",
  },
  {
    id: 'vo_05',
    speaker: 'narrator',
    startFrame: 788,
    endFrame: 1072,
    file: 'audio/trabzon_v20/vo_05.wav',
    text: "BİR! İKİ! ÜÇ! Galatasaray'a üç tane salladılar!",
  },
  {
    id: 'vo_06',
    speaker: 'mascot',
    startFrame: 1102,
    endFrame: 1321,
    file: 'audio/trabzon_v20/vo_06.wav',
    text: 'Şimdi de kemençe çalıp üzerime saldırıyorlar! YARDIM EDİN!',
  },
];

// Protagonist (Channel Mascot wearing neutral casual jacket!)
const PROTAGONIST_PROPS: Partial<ModernRobloxCharacterProps> = {
  ...CHANNEL_MASCOT_PROPS,
  outfitPreset: 'varsityJacket',
  headwear: 'glassesMessy',
  primaryColor: '#1e3a8a',
  secondaryColor: '#0f172a',
  accentColor: '#facc15',
  chestPrint: 'FB?',
};

// Trabzonspor Bordo-Mavi Fan Preset!
const makeTsFanProps = (
  headwear: ModernRobloxCharacterProps['headwear'],
  chestPrint = 'TS 61',
): Partial<ModernRobloxCharacterProps> => ({
  outfitPreset: 'casualTee',
  headwear,
  primaryColor: '#7c1034',
  secondaryColor: '#0c4a6e',
  accentColor: '#38bdf8',
  skinColor: '#F2CCA8',
  chestPrint,
});

// Muhammed Salah (Trabzonspor #11 Bordo-Mavi Kit — wears SalahHairAndBeard3D over headwear='none'!)
const SALAH_TS_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'casualTee',
  headwear: 'none',
  primaryColor: '#7c1034',
  secondaryColor: '#0ea5e9',
  accentColor: '#38bdf8',
  skinColor: '#d99e73',
  chestPrint: 'SALAH 11',
};

// Galatasaray Sarı-Kırmızı Defender / Goalkeeper Presets!
const GS_GK_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'casualTee',
  headwear: 'shortQuiff',
  primaryColor: '#eab308',
  secondaryColor: '#111827',
  accentColor: '#b91c1c',
  skinColor: '#F2CCA8',
  chestPrint: 'GS 1',
};

const GS_DEF_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'casualTee',
  headwear: 'backwardsCap',
  primaryColor: '#b91c1c',
  secondaryColor: '#111827',
  accentColor: '#facc15',
  skinColor: '#E8BC96',
  chestPrint: 'GS',
};

function getMouthOpen(frame: number, speaker?: string): number {
  for (const line of LINES) {
    if (speaker && line.speaker !== speaker) continue;
    if (frame >= line.startFrame && frame <= line.endFrame) {
      const arr = VO_RMS[line.id];
      if (!arr || arr.length === 0) return 0.4;
      const idx = Math.min(arr.length - 1, Math.max(0, frame - line.startFrame));
      return arr[idx] ?? 0;
    }
  }
  return 0;
}

const TrabzonCameraV20: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const shake = evalCameraShakeV20(frame, IMPACT_FRAMES, 0.36, 14);

  let pos: [number, number, number] = [0, 4.4, 14.2];
  let look: [number, number, number] = [0, 3.0, -4];
  let fov = 48;
  let roll = shake.roll;

  if (frame < S.s1TownHook.end) {
    // Shot 1: Wide sunlit push-in down Bordo-Mavi Trabzonspor boulevard!
    const p = frame / S.s1TownHook.end;
    const ease = Easing.inOut(Easing.cubic)(p);
    pos = [
      interpolate(ease, [0, 1], [-2.4, 1.4]),
      interpolate(ease, [0, 1], [5.4, 3.8]),
      interpolate(ease, [0, 1], [15.5, 10.6]),
    ];
    look = [0, 3.2, -5.5];
    fov = 48;
  } else if (frame < S.s2MascotFener.end) {
    // Shot 2: Active-speaker crisp close-up on Protagonist saying "2011 şampiyonu Fener dedim!"
    const p = (frame - S.s2MascotFener.start) / (S.s2MascotFener.end - S.s2MascotFener.start);
    pos = [interpolate(p, [0, 1], [0.8, 0.2]), 3.35, interpolate(p, [0, 1], [7.8, 6.2])];
    look = [0, 3.25, 2.0];
    fov = 38;
  } else if (frame < S.s3AngryLeader.end) {
    // Shot 3: Active-speaker ultra-intense close-up on raging Trabzonspor Leader ("NE DEDİN LAN SEN?!")
    const p = (frame - S.s3AngryLeader.start) / (S.s3AngryLeader.end - S.s3AngryLeader.start);
    const punch = Easing.out(Easing.cubic)(Math.min(1, p * 3));
    pos = [
      interpolate(p, [0, 1], [-0.8, 0.5]),
      3.3,
      interpolate(punch, [0, 1], [3.5, 1.8]),
    ];
    look = [0, 3.25, -2.5];
    fov = 36;
    roll += -0.05;
  } else if (frame < S.s4MobChase.end) {
    // Shot 4: Dynamic tracking shot as Protagonist sprints away while angry Bordo-Mavi mob charges!
    const p = (frame - S.s4MobChase.start) / (S.s4MobChase.end - S.s4MobChase.start);
    const runnerZ = interpolate(p, [0, 1], [0.0, 11.5]);
    pos = [3.2, 3.4, runnerZ + 6.4];
    look = [0, 2.6, runnerZ - 2.4];
    fov = 50;
  } else if (frame < S.s5SalahTransform.end) {
    // Shot 5: Dramatic low-angle orbit around Bordo-Mavi Aura -> Muhammed Salah transformation!
    const p = (frame - S.s5SalahTransform.start) / (S.s5SalahTransform.end - S.s5SalahTransform.start);
    const ang = -0.35 + p * 0.7;
    const dist = frame >= SALAH_POP_FRAME ? 6.6 : 7.8;
    pos = [Math.sin(ang) * dist, 3.1, Math.cos(ang) * dist];
    look = [0, 3.0, 0];
    fov = 42;
  } else if (frame < S.s6Stadium3Goals.end) {
    // Shot 6: Night Stadium camera framing 3 Salah-TS players blasting 3 rockets into Galatasaray's net + live scoreboard!
    const p = (frame - S.s6Stadium3Goals.start) / (S.s6Stadium3Goals.end - S.s6Stadium3Goals.start);
    if (frame < GOAL_3_FRAME + 28) {
      // Behind/beside Salah strikers looking straight at the Galatasaray goal & live scoreboard!
      pos = [
        interpolate(p, [0, 0.6], [-2.8, 2.8]),
        4.6,
        interpolate(p, [0, 0.6], [8.8, 6.4]),
      ];
      look = [0, 3.8, -14.5];
      fov = 50;
    } else {
      // Cut to celebrating 3 Muhammed Salahs with GS scoreboard glowing behind!
      pos = [0, 3.4, 7.6];
      look = [0, 3.1, -3.5];
      fov = 48;
    }
  } else {
    // Shot 7: KEMENÇE HORON ATTACK CLIMAX!
    if (frame < KEMENCE_CHARGE_FRAME) {
      // Protagonist terrified close-up ("Şimdi de kemençe çalıp üzerime saldırıyorlar!")
      const p = (frame - S.s7KemenceAttack.start) / (KEMENCE_CHARGE_FRAME - S.s7KemenceAttack.start);
      pos = [0.6, 3.3, interpolate(p, [0, 1], [7.2, 6.2])];
      look = [0, 3.2, 2.2];
      fov = 40;
    } else {
      // POV-style reverse shot from behind terrified protagonist as Kemençe-playing Salahs & mob sprint straight at camera!
      const p = (frame - KEMENCE_CHARGE_FRAME) / (S.s7KemenceAttack.end - KEMENCE_CHARGE_FRAME);
      const jitterX = Math.sin(frame * 0.85) * (0.14 + p * 0.25);
      const jitterY = Math.cos(frame * 1.05) * (0.12 + p * 0.2);
      pos = [jitterX, 3.0 + jitterY, 7.8];
      look = [0, 2.8, interpolate(p, [0, 1], [-10.0, 2.5])];
      fov = interpolate(p, [0, 1], [50, 40]);
      roll += Math.sin(frame * 0.55) * 0.05;
    }
  }

  useLayoutEffect(() => {
    camera.position.set(pos[0] + shake.dx, pos[1] + shake.dy, pos[2]);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(look[0], look[1], look[2]);
    camera.rotation.z += roll;
  }, [camera, pos[0], pos[1], pos[2], look[0], look[1], look[2], fov, roll, shake.dx, shake.dy]);

  return null;
};

const TrabzonWorldV20: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const mascotMouth = getMouthOpen(frame, 'mascot');
  const leaderMouth = getMouthOpen(frame, 'cashier');

  // --- STADIUM SCENE (Shot 6: Galatasaray'a 3 Gol!) ---
  if (frame >= S.s6Stadium3Goals.start && frame < S.s7KemenceAttack.start) {
    const tsGoals =
      frame >= GOAL_3_FRAME ? 3 : frame >= GOAL_2_FRAME ? 2 : frame >= GOAL_1_FRAME ? 1 : 0;

    // Ball flight trajectories for Goal 1, Goal 2, Goal 3!
    const evalBall = (
      kickF: number,
      hitF: number,
      startX: number,
      targetX: number,
      targetY: number,
    ): [number, number, number] | null => {
      if (frame < kickF || frame > hitF + 18) return null;
      const p = Math.min(1, (frame - kickF) / Math.max(1, hitF - kickF));
      const arc = Math.sin(p * Math.PI) * 2.2;
      return [
        interpolate(p, [0, 1], [startX, targetX]),
        interpolate(p, [0, 1], [0.55, targetY]) + arc,
        interpolate(p, [0, 1], [-1.5, -15.4]),
      ];
    };

    const ball1 = evalBall(792, GOAL_1_FRAME, -3.5, -2.8, 3.2);
    const ball2 = evalBall(852, GOAL_2_FRAME, 0.0, 2.9, 3.4);
    const ball3 = evalBall(914, GOAL_3_FRAME, 3.5, 0.0, 3.6);
    const activeBall = ball3 ?? ball2 ?? ball1;

    const bounce = evalBeatBounceV20(frame, fps, 134, 0.6, 0.08);
    const celebrating = frame >= GOAL_3_FRAME + 16;

    return (
      <>
        <TrabzonCameraV20 />
        <TrabzonStadiumV20 frame={frame} tsGoals={tsGoals} />

        {/* 3 Muhammed Salahs in Bordo-Mavi #11 Kits blasting 3 goals! (spaced 3.5 units apart) */}
        {[
          {x: -3.5, z: -1.5, pose: celebrating ? ('siuuuLand' as PoseName) : ('dropkick' as PoseName)},
          {x: 0.0, z: -0.5, pose: celebrating ? ('griddyDance' as PoseName) : ('uppercutLaunch' as PoseName)},
          {x: 3.5, z: -1.5, pose: celebrating ? ('orangeJustice' as PoseName) : ('dropkick' as PoseName)},
        ].map((st, idx) => (
          <group
            key={idx}
            position={[st.x, celebrating ? bounce.liftY : 0, st.z]}
            rotation={[0, celebrating ? 0 : Math.PI, 0]}
            scale={celebrating ? bounce.scale : [1, 1, 1]}
          >
            <ModernRobloxCharacter
              {...SALAH_TS_PROPS}
              position={[0, 0, 0]}
              pose={st.pose}
              mood="hype"
              irisColor="#0ea5e9"
              phaseOffset={idx * 0.8}
            />
            <SalahHairAndBeard3D position={[0, 3.46, 0]} />
          </group>
        ))}

        {/* Terrified / Crying Galatasaray Goalkeeper & 2 Defenders in front of goal! */}
        <group position={[0, 0, -13.6]}>
          <ModernRobloxCharacter
            {...GS_GK_PROPS}
            position={[0, 0, 0]}
            pose={tsGoals >= 2 ? 'dramaticKneel' : 'dramaticGasp'}
            mood={tsGoals >= 1 ? 'crying' : 'terrified'}
          />
          <GroundedShadow position={[0, 0.03, 0]} radius={1.2} opacity={0.32} />
        </group>
        {[-4.2, 4.2].map((dx, i) => (
          <group key={i} position={[dx, 0, -9.8]}>
            <ModernRobloxCharacter
              {...GS_DEF_PROPS}
              position={[0, 0, 0]}
              pose={tsGoals >= 3 ? 'dramaticKneel' : 'shocked'}
              mood={tsGoals >= 2 ? 'crying' : 'terrified'}
            />
            <GroundedShadow position={[0, 0.03, 0]} radius={1.2} opacity={0.3} />
          </group>
        ))}

        {/* Rocket Soccer Ball flying into the net! */}
        {activeBall && (
          <SoccerBall3D
            position={activeBall}
            rotation={[frame * 0.4, frame * 0.3, 0]}
            scale={1.15}
          />
        )}

        {/* Engine V20 Goal Shockwaves & Spark Bursts on every single goal! */}
        <ShockwaveDomeV20 frame={frame} triggerFrame={GOAL_1_FRAME} position={[-2.8, 3.0, -15]} color="#38bdf8" maxRadius={9} />
        <ShockwaveDomeV20 frame={frame} triggerFrame={GOAL_2_FRAME} position={[2.9, 3.2, -15]} color="#7c1034" maxRadius={10} />
        <ShockwaveDomeV20 frame={frame} triggerFrame={GOAL_3_FRAME} position={[0, 3.4, -15]} color="#facc15" maxRadius={13} />
        <ParticleBurstV20 frame={frame} triggerFrame={GOAL_1_FRAME} position={[-2.8, 3.0, -15]} count={36} colors={['#38bdf8', '#7c1034', '#ffffff']} />
        <ParticleBurstV20 frame={frame} triggerFrame={GOAL_2_FRAME} position={[2.9, 3.2, -15]} count={36} colors={['#38bdf8', '#facc15', '#ffffff']} />
        <ParticleBurstV20 frame={frame} triggerFrame={GOAL_3_FRAME} position={[0, 3.4, -15]} count={56} colors={['#38bdf8', '#7c1034', '#facc15', '#ffffff']} />
      </>
    );
  }

  // --- TOWN SCENES (Shots 1, 2, 3, 4, 5 & Shot 7 Kemençe Horon Charge!) ---
  const isKemenceShot = frame >= S.s7KemenceAttack.start;
  const isSalahScene = frame >= S.s5SalahTransform.start && frame < S.s6Stadium3Goals.start;
  const isChaseScene = frame >= S.s4MobChase.start && frame < S.s5SalahTransform.start;
  const isAngryScene = frame >= S.s3AngryLeader.start && frame < S.s4MobChase.start;

  const chaseProg = isChaseScene
    ? (frame - S.s4MobChase.start) / (S.s4MobChase.end - S.s4MobChase.start)
    : 0;
  const runnerZ = isChaseScene ? interpolate(chaseProg, [0, 1], [0.0, 11.5]) : 2.2;
  const mobChaseZ = isChaseScene ? interpolate(chaseProg, [0, 1], [-7.5, 5.0]) : -2.5;

  const kemenceProg =
    frame >= KEMENCE_CHARGE_FRAME
      ? (frame - KEMENCE_CHARGE_FRAME) / (S.s7KemenceAttack.end - KEMENCE_CHARGE_FRAME)
      : 0;
  // Physical forward charge toward camera during Kemençe climax (ZERO treadmill walking!)
  const kemenceZ = interpolate(kemenceProg, [0, 1], [-13.5, 4.2]);

  return (
    <>
      <TrabzonCameraV20 />

      {/* Engine V19/V20 Town World — Golden Hour dramatic dusk for Kemençe Finale, Alpine Crisp for Day! */}
      <RealisticTownWorldV19
        frame={frame}
        theme={isKemenceShot ? 'goldenHour' : 'alpineCrisp'}
        showCars={false}
        showFairStall={false}
      />

      <TrabzonTownBanner3D position={[0, 0, -14.5]} />

      {isKemenceShot && (
        <VolumetricGodRaysV20
          frame={frame}
          position={[0, 12, -10]}
          rotation={[0.3, 0, -0.2]}
          color="#ffd280"
          opacity={0.22}
          count={3}
        />
      )}

      {/* Shot 5: Dedicated Muhammed Salah Transformation Centerpiece! */}
      {isSalahScene && (
        <>
          <group position={[0, 0, 0]}>
            <ModernRobloxCharacter
              {...(frame >= SALAH_POP_FRAME ? SALAH_TS_PROPS : makeTsFanProps('shortQuiff'))}
              position={[0, 0, 0]}
              pose={frame >= SALAH_POP_FRAME ? 'siuuuLand' : 'animePowerUp'}
              mood={frame >= SALAH_POP_FRAME ? 'hype' : 'fireRage'}
              irisColor="#0ea5e9"
            />
            {frame >= SALAH_POP_FRAME && <SalahHairAndBeard3D position={[0, 3.46, 0]} />}
            <GroundedShadow position={[0, 0.03, 0]} radius={1.4} opacity={0.4} />
          </group>
          <EnergyAuraV20
            frame={frame}
            position={[0, 0.05, 0]}
            color="#38bdf8"
            secondaryColor="#7c1034"
            scale={1.25}
          />
          <ShockwaveDomeV20 frame={frame} triggerFrame={SALAH_POP_FRAME} position={[0, 0.4, 0]} color="#38bdf8" maxRadius={12} />
          <ParticleBurstV20 frame={frame} triggerFrame={SALAH_POP_FRAME} position={[0, 2.8, 0]} count={52} colors={['#38bdf8', '#7c1034', '#facc15', '#ffffff']} />
        </>
      )}

      {/* Protagonist (hidden during Salah solo transform AND during first-person POV Kemençe charge so mob is 100% unobstructed!) */}
      {!isSalahScene && frame < KEMENCE_CHARGE_FRAME && (
        <group
          position={[0, 0, runnerZ]}
          rotation={[0, isChaseScene ? 0 : 0, 0]}
        >
          <ModernRobloxCharacter
            {...PROTAGONIST_PROPS}
            position={[0, 0, 0]}
            pose={
              isChaseScene
                ? 'run'
                : isKemenceShot
                  ? 'dramaticGasp'
                  : frame >= S.s2MascotFener.start && frame < S.s3AngryLeader.start
                    ? 'talk'
                    : 'idle'
            }
            mood={
              isKemenceShot
                ? 'screaming'
                : isChaseScene
                  ? 'terrified'
                  : frame >= S.s2MascotFener.start
                    ? 'sus'
                    : 'smug'
            }
            mouthOpen={mascotMouth}
            speechGestures={frame >= S.s2MascotFener.start && frame < S.s3AngryLeader.start}
          />
          <GroundedShadow position={[0, 0.03, 0]} radius={1.25} opacity={0.34} />
        </group>
      )}

      {/* Shots 1, 2, 3, 4: Bordo-Mavi Trabzonspor Fans (dancing -> raging -> physically chasing!) */}
      {!isSalahScene && !isKemenceShot && (
        <>
          {/* Trabzonspor Mob Leader */}
          <group position={[0, 0, isChaseScene ? mobChaseZ : -2.5]}>
            <ModernRobloxCharacter
              {...makeTsFanProps('shortQuiff', 'TS 61')}
              position={[0, 0, 0]}
              pose={
                isChaseScene
                  ? 'run'
                  : isAngryScene
                    ? frame < 410
                      ? 'heavyPunchWindup'
                      : 'dramaticPoint'
                    : 'griddyDance'
              }
              mood={isAngryScene || isChaseScene ? 'fireRage' : 'hype'}
              mouthOpen={leaderMouth}
            />
            <GroundedShadow position={[0, 0.03, 0]} radius={1.25} opacity={0.34} />
          </group>

          {/* 4 Surrounding Bordo-Mavi Trabzonspor Town Fans (spaced >= 3.5 units apart) */}
          {[
            {x: -3.6, zOff: -1.8, hw: 'cap' as const, dance: 'flossDance' as PoseName},
            {x: 3.6, zOff: -1.8, hw: 'backwardsCap' as const, dance: 'orangeJustice' as PoseName},
            {x: -3.5, zOff: -6.2, hw: 'starBeanie' as const, dance: 'cheerBounce' as PoseName},
            {x: 3.5, zOff: -6.2, hw: 'propellerHat' as const, dance: 'micCheckGroove' as PoseName},
          ].map((f, idx) => (
            <group key={idx} position={[f.x, 0, (isChaseScene ? mobChaseZ : -2.5) + f.zOff]}>
              <ModernRobloxCharacter
                {...makeTsFanProps(f.hw, 'TS 61')}
                position={[0, 0, 0]}
                pose={isChaseScene ? 'run' : isAngryScene ? 'stompRage' : f.dance}
                mood={isAngryScene || isChaseScene ? 'fireRage' : 'hype'}
                phaseOffset={idx * 0.7}
              />
              <GroundedShadow position={[0, 0.03, 0]} radius={1.2} opacity={0.3} />
            </group>
          ))}
        </>
      )}

      {/* Shot 7: KEMENÇE HORON ATTACK — 3 Muhammed Salahs + Bordo-Mavi Fans PLAYING 3D KEMENÇE & CHARGING! */}
      {isKemenceShot && (
        <>
          {[
            {x: 0.0, zOff: 0.0, isSalah: true},
            {x: -3.5, zOff: -2.4, isSalah: true},
            {x: 3.5, zOff: -2.4, isSalah: true},
            {x: -3.4, zOff: -6.8, isSalah: false},
            {x: 3.4, zOff: -6.8, isSalah: false},
          ].map((c, idx) => {
            const zPos = kemenceZ + c.zOff;
            const charging = frame >= KEMENCE_CHARGE_FRAME;
            return (
              <group key={idx} position={[c.x, 0, zPos]}>
                <ModernRobloxCharacter
                  {...(c.isSalah ? SALAH_TS_PROPS : makeTsFanProps('starBeanie', 'TS 61'))}
                  position={[0, 0, 0]}
                  pose={charging ? 'run' : 'griddyDance'}
                  mood="fireRage"
                  irisColor="#ef4444"
                  phaseOffset={idx * 0.55}
                />
                {c.isSalah && <SalahHairAndBeard3D position={[0, 3.46, 0]} />}
                {/* 3D Karadeniz Kemençe & rapidly sawing bow right in front of chest! */}
                <Kemence3D
                  frame={frame + idx * 7}
                  position={[0.12, 2.32, 0.98]}
                  rotation={[0.08, -0.1, -0.18]}
                  scale={1.25}
                />
                <GroundedShadow position={[0, 0.03, 0]} radius={1.25} opacity={0.34} />
              </group>
            );
          })}

          {/* Center Charging Salah's Fiery Bordo-Mavi Kemençe Aura! */}
          <EnergyAuraV20
            frame={frame}
            position={[0, 0.05, kemenceZ]}
            color="#7c1034"
            secondaryColor="#38bdf8"
            scale={1.3}
          />
          <ShockwaveDomeV20
            frame={frame}
            triggerFrame={KEMENCE_CHARGE_FRAME}
            position={[0, 0.5, kemenceZ]}
            color="#facc15"
            maxRadius={12}
          />
        </>
      )}
    </>
  );
};

export const BuKasabadaTrabzonsporV20: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Dynamic kinetic goal flash during the 3-goal Galatasaray blitz!
  let goalPop = '';
  let goalLocal = 0;
  if (frame >= GOAL_1_FRAME && frame < GOAL_1_FRAME + 42) {
    goalPop = '1 - 0!';
    goalLocal = frame - GOAL_1_FRAME;
  } else if (frame >= GOAL_2_FRAME && frame < GOAL_2_FRAME + 42) {
    goalPop = '2 - 0!';
    goalLocal = frame - GOAL_2_FRAME;
  } else if (frame >= GOAL_3_FRAME && frame < GOAL_3_FRAME + 55) {
    goalPop = '3 - 0!';
    goalLocal = frame - GOAL_3_FRAME;
  }

  const gScale = spring({
    frame: goalLocal,
    fps,
    config: {damping: 10, stiffness: 360, mass: 0.5},
  });

  const isStadium = frame >= S.s6Stadium3Goals.start && frame < S.s7KemenceAttack.start;
  const isKemence = frame >= S.s7KemenceAttack.start;

  // Classic Channel Dreamcore BGM (same signature track used across all "Bu Kasabada..." videos!)
  // Sidechain-ducked cleanly under speech, hard-cut during the Fener record-scratch beat,
  // and cleanly hands off to Karadeniz kemençe right as the kemençe charge bursts in!
  const speechActive = LINES.some((l) => frame >= l.startFrame && frame <= l.endFrame);
  const inRecordScratchGap = frame >= 314 && frame < 328;
  const classicBgmVolume =
    inRecordScratchGap || frame >= KEMENCE_CHARGE_FRAME
      ? 0
      : speechActive
        ? 0.15
        : 0.28;

  return (
    <AbsoluteFill style={{backgroundColor: '#050814'}}>
      {/* Classic Channel BGM (audio/gf_goggins/bgm_dreamcore.mp3) throughout the video */}
      <Audio
        src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')}
        volume={classicBgmVolume}
        loop
      />

      {/* Authentic High-Tempo Karadeniz Kemençe Horon Track right on the Kemençe Charge Climax! */}
      <Sequence
        from={KEMENCE_CHARGE_FRAME}
        durationInFrames={BU_KASABADA_TRABZONSPOR_V20_DURATION - KEMENCE_CHARGE_FRAME}
      >
        <Audio src={staticFile('audio/trabzon_v20/kemence_horon.wav')} volume={0.58} />
      </Sequence>

      {/* All 6 Snappy Turkish Voiceover Lines */}
      {LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame + 8}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Viral Meme SFX Hits */}
      <Sequence from={314} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.85} />
      </Sequence>
      <Sequence from={324} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.9} />
      </Sequence>
      <Sequence from={340} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11EmergencyKlaxon.src)} volume={0.55} />
      </Sequence>
      <Sequence from={636} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11DramaticRiser.src)} volume={0.75} />
      </Sequence>
      <Sequence from={SALAH_POP_FRAME} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.92} />
      </Sequence>
      <Sequence from={GOAL_1_FRAME} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.85} />
      </Sequence>
      <Sequence from={GOAL_2_FRAME} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.85} />
      </Sequence>
      <Sequence from={GOAL_3_FRAME} durationInFrames={44}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.92} />
      </Sequence>
      <Sequence from={786} durationInFrames={35}>
        <Audio src={staticFile('audio/gs_town/sfx_whistle.wav')} volume={0.8} />
      </Sequence>
      <Sequence from={1386} durationInFrames={24}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.95} />
      </Sequence>

      {/* Main Engine V20 3D Canvas */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 48, near: 0.05, far: 2500, position: [-2.4, 5.4, 15.5]}}
      >
        <TrabzonWorldV20 />
      </ThreeCanvas>

      {/* Engine V20 Optical Cinema Lens Overlay */}
      <CinemaLensV20Overlay
        mood={isStadium ? 'studio' : isKemence ? 'golden' : 'crisp'}
        flareIntensity={isStadium || isKemence ? 0.3 : 0.14}
      />

      {/* Sakuga 2-frame Anime Impact Frames on Fener Shock, Salah Transform, Goal 3 & Climax! */}
      <AnimeImpactFrameV20 triggerFrames={[324, SALAH_POP_FRAME, GOAL_3_FRAME, 1388]} durationFrames={2} />

      {/* Manga Radial Speed Lines during Rage, Salah Power-Up & Kemençe Charge! */}
      {((frame >= 326 && frame < 360) ||
        (frame >= SALAH_POP_FRAME + 2 && frame < SALAH_POP_FRAME + 30) ||
        (frame >= KEMENCE_CHARGE_FRAME && frame < S.s7KemenceAttack.end)) && (
        <MangaSpeedLines
          mode="radial"
          color={frame >= KEMENCE_CHARGE_FRAME ? '#38bdf8' : '#fef08a'}
          opacity={0.38}
        />
      )}

      {/* Bold Goal Score Flash (1-0!, 2-0!, 3-0!) positioned cleanly below 3D scoreboard */}
      {goalPop && (
        <div
          style={{
            position: 'absolute',
            top: '34%',
            left: 36,
            right: 36,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 62,
            transform: `scale(${0.75 + gScale * 0.32})`,
          }}
        >
          <span
            style={{
              fontFamily: '"Arial Black", "Impact", sans-serif',
              fontSize: 112,
              fontWeight: 900,
              color: '#38bdf8',
              WebkitTextStroke: '6px #7c1034',
              textShadow: '0 10px 0 #000000',
              letterSpacing: 3,
            }}
          >
            {goalPop}
          </span>
        </div>
      )}

      {/* Clean Turkish Word-by-Word Viral Captions (Zero Emojis / Zero Floating Head Badges!) */}
      <ViralCaptions lines={LINES} maxWordsPerChunk={2} bottom="14%" locale="tr-TR" />

      <ChromaticImpactOverlay impactFrames={IMPACT_FRAMES} durationFrames={7} />
    </AbsoluteFill>
  );
};
