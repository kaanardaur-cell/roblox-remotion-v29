import React, {useMemo} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {
  AURA_MUTATION_DURATION,
  AURA_MUTATION_LINES,
  AURA_MUTATION_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/aura_mutation/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {WeirdCharacter} from '../components/WeirdCharacterFactory';
import {BustlingMetroTown} from '../locations/BustlingMetroTown';
import {ModernSuburbanTown} from '../locations/ModernSuburbanTown';
import {DenseCrowdLayer} from '../locations/DenseCrowdLayer';
import {AuraMarketInterior} from '../locations/AuraMarketInterior';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {
  AuraCounterHUD,
  BrainrotMeterHUD,
  CctvTimestampOverlay,
  EmergencyMeetingBanner,
  GtaStatusBanner,
  LoadingBrainWheel,
  SigmaEditFlash,
  ThousandYardStareVignette,
} from '../vfx/MemeEngineV11';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions} from '../vfx/ViralCaptionEngine';
import {AuraFlame3D} from '../vfx/WorldVFX3D';
import {AnimeImpactFrames} from '../vfx/ViralOverlays2D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const IN_THIS_TOWN_AURA_MUTATION_DURATION = AURA_MUTATION_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = AURA_MUTATION_TIMELINE;
const S = AURA_MUTATION_TIMELINE.scenes;

function getMouthOpen(frame: number): number {
  for (const line of AURA_MUTATION_LINES) {
    if (frame >= line.startFrame && frame <= line.endFrame) {
      const arr = VO_RMS[line.id];
      if (!arr || arr.length === 0) return 0.35;
      const idx = Math.min(arr.length - 1, Math.max(0, frame - line.startFrame));
      return arr[idx] ?? 0;
    }
  }
  return 0;
}

function isSpeaking(frame: number): boolean {
  for (const line of AURA_MUTATION_LINES) {
    if (frame >= line.startFrame - 4 && frame <= line.endFrame + 4) return true;
  }
  return false;
}

function createPushSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, 512, 320);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 18;
    ctx.strokeRect(18, 18, 476, 284);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 132px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PUSH', 256, 134);

    ctx.fillStyle = '#fef08a';
    ctx.font = '900 44px "Segoe UI", Arial, sans-serif';
    ctx.fillText('DO NOT PULL!', 256, 244);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCafeHeaderTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.fillStyle = '#fde047';
    ctx.font = '900 58px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('AURA CAFE', 256, 66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Stylized 3D Storefront Glass Door with HUGE unmistakable "PUSH / DO NOT PULL!" sign */
const PushDoorStorefront3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  rattling?: boolean;
}> = ({position, rotation = [0, 0, 0], rattling = false}) => {
  const frame = useCurrentFrame();
  const pushTex = useMemo(() => createPushSignTexture(), []);
  const headerTex = useMemo(() => createCafeHeaderTexture(), []);

  // Subtle frustrated door rattle when Toby yanks backwards on a PUSH door!
  const rattleRotY = rattling ? Math.sin(frame * 1.55) * 0.032 : 0;

  return (
    <group position={position} rotation={rotation}>
      {/* Storefront brick/wall surround */}
      <mesh position={[-1.95, 3.0, -0.18]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 6.0, 0.45]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
      </mesh>
      <mesh position={[1.95, 3.0, -0.18]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 6.0, 0.45]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
      </mesh>
      <mesh position={[0, 5.55, -0.18]} castShadow>
        <boxGeometry args={[5.0, 0.9, 0.5]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      {/* Cute "AURA CAFE" header sign above door */}
      <mesh position={[0, 5.55, 0.1]}>
        <planeGeometry args={[3.4, 0.72]} />
        <meshStandardMaterial map={headerTex} emissive="#ffffff" emissiveMap={headerTex} emissiveIntensity={0.35} />
      </mesh>
      {/* Red/White striped awning */}
      <mesh position={[0, 5.02, 0.42]} rotation={[0.25, 0, 0]} castShadow>
        <boxGeometry args={[3.6, 0.22, 0.95]} />
        <meshStandardMaterial color="#ef4444" roughness={0.55} />
      </mesh>

      {/* Outer metallic door frame */}
      <mesh position={[-1.36, 2.5, 0]} castShadow>
        <boxGeometry args={[0.16, 5.0, 0.24]} />
        <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.35} />
      </mesh>
      <mesh position={[1.36, 2.5, 0]} castShadow>
        <boxGeometry args={[0.16, 5.0, 0.24]} />
        <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.35} />
      </mesh>
      <mesh position={[0, 4.95, 0]} castShadow>
        <boxGeometry args={[2.88, 0.16, 0.24]} />
        <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.35} />
      </mesh>

      {/* Dark warm interior behind the glass */}
      <mesh position={[0, 2.48, -0.25]}>
        <planeGeometry args={[2.65, 4.9]} />
        <meshStandardMaterial color="#1e293b" emissive="#fbbf24" emissiveIntensity={0.14} />
      </mesh>

      {/* Rattling Glass Door Panel (pivoted on left hinge!) */}
      <group position={[-1.25, 0, 0]} rotation={[0, rattleRotY, 0]}>
        {/* Door border rails */}
        <mesh position={[1.25, 0.35, 0.04]} castShadow>
          <boxGeometry args={[2.5, 0.7, 0.12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.35} roughness={0.35} />
        </mesh>
        <mesh position={[1.25, 4.72, 0.04]} castShadow>
          <boxGeometry args={[2.5, 0.34, 0.12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.35} roughness={0.35} />
        </mesh>
        <mesh position={[0.12, 2.55, 0.04]}>
          <boxGeometry args={[0.24, 4.4, 0.12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.35} roughness={0.35} />
        </mesh>
        <mesh position={[2.38, 2.55, 0.04]}>
          <boxGeometry args={[0.24, 4.4, 0.12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.35} roughness={0.35} />
        </mesh>

        {/* Glass pane */}
        <mesh position={[1.25, 2.6, 0.04]}>
          <boxGeometry args={[2.06, 3.85, 0.06]} />
          <meshStandardMaterial color="#bae6fd" transparent opacity={0.42} roughness={0.1} metalness={0.2} />
        </mesh>

        {/* HUGE UNMISTAKABLE RED/WHITE "PUSH" SIGN mounted right at eye level */}
        <mesh position={[1.15, 3.35, 0.1]}>
          <boxGeometry args={[1.82, 1.14, 0.04]} />
          <meshStandardMaterial color="#991b1b" roughness={0.4} />
        </mesh>
        <mesh position={[1.15, 3.35, 0.13]}>
          <planeGeometry args={[1.76, 1.08]} />
          <meshStandardMaterial
            map={pushTex}
            emissive="#ffffff"
            emissiveMap={pushTex}
            emissiveIntensity={0.22}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>

        {/* Metallic Door Handle Bar (Right edge of door — right where Toby yanks it!) */}
        <mesh position={[2.12, 2.2, 0.28]} castShadow>
          <cylinderGeometry args={[0.075, 0.075, 1.15, 12]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[2.12, 2.66, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.24, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[2.12, 1.74, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.24, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
};

export const InThisTownAuraMutation: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const mouthOpen = getMouthOpen(frame);
  const speaking = isSpeaking(frame);

  // Dreamcore BGM cuts dead silent at recordScratchFrame for peak comedic impact!
  const bgmVol = useMemo(() => {
    if (frame >= T.recordScratchFrame) return 0;
    const base = speaking ? 0.22 : 0.36;
    if (frame > T.recordScratchFrame - 10) {
      return base * Math.max(0, (T.recordScratchFrame - frame) / 10);
    }
    return base;
  }, [frame, speaking]);

  const shots: CinemaShotCue[] = useMemo(
    () => [
      // SCENE 1A (0.0s - 2.4s): High sweeping diagonal crane reveal across downtown & mutants
      {
        id: 's1a_crane_intro',
        preset: 'craneReveal',
        startFrame: S.s1MetroHook.start,
        endFrame: 145,
        target: [0, 2.3, -1.6],
        yawOffset: -0.45,
        distanceScale: 1.05,
        frameTargets: [
          {pos: [-3.3, 2.6, -1.8], width: 2.2, height: 5.4},
          {pos: [0, 2.2, 0.2], width: 2.0, height: 4.5},
          {pos: [3.3, 3.2, -2.0], width: 2.2, height: 6.5},
        ],
      },
      // SCENE 1B (2.4s - 4.7s): Tilted right-diagonal Dutch angle pushing onto weak 10-aura protagonist
      {
        id: 's1b_dutch_weak',
        preset: 'dutchAngleTension',
        startFrame: 145,
        endFrame: S.s1MetroHook.end,
        target: [0, 2.1, 0.2],
        yawOffset: 0.72,
        distanceScale: 1.38,
        autoFrameSubjectHeight: 4.9,
        autoFrameFillRatio: 0.56,
      },
      // SCENE 2A (4.7s - 6.8s): Angled suburban 2-shot — pink-hoodie neighbor ignores waving Dave
      {
        id: 's2a_dave_ots',
        preset: 'peekingCorner',
        startFrame: S.s2DaveWave.start,
        endFrame: T.daveMutateFrame,
        target: [0.0, 2.4, -0.4],
        yawOffset: -0.35,
        distanceScale: 1.48,
        frameTargets: [
          {pos: [-2.4, 2.3, 1.0], width: 2.0, height: 5.0},
          {pos: [1.4, 2.5, -1.6], width: 2.2, height: 5.4},
        ],
      },
      // SCENE 2B (6.8s - 8.3s): Sharp right-diagonal 3-beat snap zoom onto mutated LongNeck Dave (unobstructed!)
      {
        id: 's2b_dave_snap_right',
        preset: 'snapZoomTriple',
        startFrame: T.daveMutateFrame,
        endFrame: S.s2DaveWave.end,
        target: [1.4, 3.3, -1.6],
        yawOffset: 0.58,
        distanceScale: 1.6,
        autoFrameSubjectHeight: 7.4,
        autoFrameFillRatio: 0.6,
      },
      // SCENE 3A (8.3s - 10.4s): Right-angled 3/4 storefront view of Toby yanking the "PUSH" door
      {
        id: 's3_toby_pull_push_door',
        preset: 'modernFraming',
        startFrame: S.s3TobyToaster.start,
        endFrame: T.tobyToasterFrame,
        target: [-0.25, 2.75, 0.1],
        yawOffset: 0.42,
        distanceScale: 1.48,
        frameTargets: [
          {pos: [-1.5, 3.0, -0.5], width: 3.4, height: 5.8},
          {pos: [1.0, 2.4, 0.6], width: 2.2, height: 5.2},
        ],
      },
      // SCENE 3B (10.4s - 12.5s): 0.5x Ultra-wide fisheye panic close-up on Toaster Toby
      {
        id: 's3_toby_toaster_fisheye',
        preset: 'fisheyeCloseUp',
        startFrame: T.tobyToasterFrame,
        endFrame: S.s3TobyToaster.end,
        target: [0.25, 2.75, 0.45],
        yawOffset: -0.22,
        distanceScale: 1.9,
        autoFrameSubjectHeight: 6.4,
        autoFrameFillRatio: 0.58,
      },
      // SCENE 4A (12.5s - 14.8s): Ground-level left-diagonal worm's-eye looking UP as Chad trips on flat air
      {
        id: 's4a_chad_worm_trip',
        preset: 'wormEyeSkyline',
        startFrame: S.s4ChadChaos.start,
        endFrame: T.chadEmergencyFrame,
        target: [0, 2.2, 0.1],
        yawOffset: -0.64,
        distanceScale: 1.48,
        autoFrameSubjectHeight: 5.6,
        autoFrameFillRatio: 0.56,
      },
      // SCENE 4B (14.8s - 17.1s): High top-down spinning bird's-eye over the 999% cooked mutated street!
      {
        id: 's4b_chaos_overhead_spin',
        preset: 'overheadGodSpin',
        startFrame: T.chadEmergencyFrame,
        endFrame: S.s4ChadChaos.end,
        target: [0, 1.2, -0.2],
        distanceScale: 1.38,
      },
      // SCENE 5A (17.1s - 19.2s): Tight tilted Dutch push-in as weak protagonist locks in & charges up
      {
        id: 's5a_lockin_dutch',
        preset: 'dutchAngleTension',
        startFrame: S.s5MascotAura.start,
        endFrame: T.powerUpFrame,
        target: [0, 2.2, 0.2],
        yawOffset: -0.34,
        distanceScale: 1.28,
        autoFrameSubjectHeight: 4.8,
        autoFrameFillRatio: 0.58,
      },
      // SCENE 5B (19.2s - 24.0s): Heroic right-diagonal worm's-eye reveal of powered-up Mascot + Golden Aura!
      {
        id: 's5b_mascot_worm',
        preset: 'wormEyeSkyline',
        startFrame: T.powerUpFrame,
        endFrame: S.s5MascotAura.end,
        target: [0, 2.7, 0.2],
        yawOffset: 0.32,
        distanceScale: 1.58,
        autoFrameSubjectHeight: 6.2,
        autoFrameFillRatio: 0.56,
      },
      {
        id: 's6_aura_market_cctv',
        preset: 'securityCctv',
        startFrame: S.s6NightCctv.start,
        endFrame: S.s6NightCctv.end,
        target: [0, 3.4, -2.5],
        distanceScale: 0.92,
      },
      {
        id: 's7_tv_fisheye_market',
        preset: 'fisheyeCloseUp',
        startFrame: S.s7TvCookedFinale.start,
        endFrame: S.s7TvCookedFinale.end,
        target: [0, 2.95, 0.3],
        distanceScale: 2.05,
        autoFrameSubjectHeight: 6.6,
        autoFrameFillRatio: 0.58,
      },
    ],
    [],
  );

  const isInMarket = frame >= S.s6NightCctv.start;
  const heroWalk1 = (frame / 60) * 1.9;
  const heroWalk5 = Math.max(0, (frame - T.powerUpFrame) / 60) * 2.2;
  const daveMutated = frame >= T.daveMutateFrame;
  const tobyIsToaster = frame >= T.tobyToasterFrame;
  const isPoweredUp = frame >= T.powerUpFrame;
  const powerScale = interpolate(
    frame,
    [T.powerUpFrame - 6, T.powerUpFrame + 16],
    [0.8, 1.14],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const fadeToBlack = interpolate(frame, [AURA_MUTATION_DURATION - 45, AURA_MUTATION_DURATION], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Toby's frustrated pulling recoil motion before toaster mutation
  const tobyPullOffset = !tobyIsToaster ? Math.sin(frame * 0.45) * 0.16 : 0;

  return (
    <AbsoluteFill style={{backgroundColor: isInMarket ? '#0f172a' : '#7dd3fc'}}>
      {/* ===== AUDIO LAYER ===== */}
      <Sequence from={0} durationInFrames={T.recordScratchFrame + 6}>
        <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVol} />
      </Sequence>

      {AURA_MUTATION_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame + 8}
        >
          <Audio src={staticFile(line.file)} volume={0.96} />
        </Sequence>
      ))}

      {/* Engine V11 Meme SFX Hits (locked strictly to tight 36.5s timeline!) */}
      <Sequence from={T.daveMutateFrame} durationInFrames={70}>
        <Audio src={staticFile(SFX_FILES.v11AuraLoss.src)} volume={0.8} />
      </Sequence>
      <Sequence from={T.daveMutateFrame + 14} durationInFrames={65}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.tobyToasterFrame} durationInFrames={48}>
        <Audio src={staticFile(SFX_FILES.v11WindowsError.src)} volume={0.8} />
      </Sequence>
      <Sequence from={T.tobyToasterFrame + 40} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.8} />
      </Sequence>
      <Sequence from={T.chadTripFrame} durationInFrames={110}>
        <Audio src={staticFile(SFX_FILES.v11MetalPipe.src)} volume={0.72} />
      </Sequence>
      <Sequence from={T.chadEmergencyFrame} durationInFrames={76}>
        <Audio src={staticFile(SFX_FILES.v11EmergencyKlaxon.src)} volume={0.62} />
      </Sequence>
      {/* Weak -> Strong Lock-In Power-Up Evolution! */}
      <Sequence from={T.powerUpFrame - 4} durationInFrames={54}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.powerUpFrame} durationInFrames={70}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.86} />
      </Sequence>
      <Sequence from={T.powerUpFrame + 16} durationInFrames={82}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.78} />
      </Sequence>
      {/* Hard Record Scratch -> Total Silence -> "You too." -> Vine Boom + Crowd Gasp! */}
      <Sequence from={T.recordScratchFrame} durationInFrames={32}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.84} />
      </Sequence>
      <Sequence from={T.youTooShockFrame} durationInFrames={82}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.88} />
      </Sequence>
      <Sequence from={T.youTooShockFrame + 14} durationInFrames={58}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.76} />
      </Sequence>
      <Sequence from={S.s7TvCookedFinale.start + 10} durationInFrames={70}>
        <Audio src={staticFile(SFX_FILES.v11AuraLoss.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.gtaCookedFrame} durationInFrames={130}>
        <Audio src={staticFile(SFX_FILES.v11GtaWasted.src)} volume={0.88} />
      </Sequence>

      {/* ===== 3D WORLD CANVAS ===== */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 46, near: 0.03, far: 2500, position: [0, 3.6, 12]}}
      >
        <CinemaCameraRig
          shots={shots}
          smoothDamping
          dampingFrames={5}
          impactFrames={[
            T.daveMutateFrame,
            T.tobyToasterFrame,
            T.chadTripFrame,
            T.powerUpFrame,
            T.youTooShockFrame,
            S.s7TvCookedFinale.start + 10,
            T.gtaCookedFrame,
          ]}
        />
        <StudioEnvironmentIBL preset={isInMarket ? 'neonNight' : 'dayStudio'} />

        {/* SCENE 1: Protagonist Starts WEAK (small, plain grey tee, no sunglasses, 10 aura!) */}
        <Sequence layout="none" from={S.s1MetroHook.start} durationInFrames={S.s1MetroHook.end - S.s1MetroHook.start}>
          <BustlingMetroTown mood="day" enableRealShadows showTraffic />
          <DenseCrowdLayer count={10} safeCenterCorridorHalfWidth={3.6} seed={101} />
          <ModernRobloxCharacter
            outfitPreset="casualTee"
            headwear="messyNoGlasses"
            primaryColor="#94a3b8"
            secondaryColor="#334155"
            accentColor="#64748b"
            skinColor="#F2CCA8"
            pose="walk"
            mood="sad"
            mouthOpen={mouthOpen * 0.45}
            headLookAtPitch={0.2}
            autoGaitDistance={heroWalk1}
            autoGaitSpeed={1.9}
            position={[0, 0, 0.2]}
            scale={0.78}
            smoothPhysics
          />
          <WeirdCharacter archetype="WeirdTvGuy" position={[-3.3, 0, -1.8]} rotation={[0, 0.45, 0]} />
          <WeirdCharacter archetype="LongNeckNeighbor" position={[3.3, 0, -2.0]} rotation={[0, -0.45, 0]} />
          <WeirdCharacter archetype="SharkBrainrotKid" position={[-3.5, 0, -5.5]} rotation={[0, 0.35, 0]} />
          <WeirdCharacter archetype="CatHeadIntrovert" position={[3.5, 0, -5.2]} rotation={[0, -0.35, 0]} />
        </Sequence>

        {/* SCENE 2: Suburban Street — Dave Waves Over-the-Shoulder -> Mutates Into LongNeckNeighbor! */}
        <Sequence layout="none" from={S.s2DaveWave.start} durationInFrames={S.s2DaveWave.end - S.s2DaveWave.start}>
          <ModernSuburbanTown mood="day" enableRealShadows />
          {!daveMutated ? (
            <ModernRobloxCharacter
              outfitPreset="cozyCardigan"
              headwear="bucketHat"
              primaryColor="#10b981"
              secondaryColor="#1e293b"
              accentColor="#facc15"
              pose="wave"
              mood="happy"
              position={[1.4, 0, -1.6]}
              rotation={[0, -0.4, 0]}
              smoothPhysics
            />
          ) : (
            <WeirdCharacter
              archetype="LongNeckNeighbor"
              pose="shockedBackstep"
              position={[1.4, 0, -1.6]}
              rotation={[0, 0.42, 0]}
            />
          )}
          {/* Neighbor on left sidewalk completely ignoring Dave & walking away */}
          <ModernRobloxCharacter
            outfitPreset="streetHoodie"
            headwear="headphonesQuiff"
            primaryColor="#ec4899"
            secondaryColor="#1e293b"
            pose="walk"
            mood="deadpan"
            position={[-2.4, 0, 1.0]}
            rotation={[0, 2.75, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 3: Toby VISIBLY PULLS A "PUSH" DOOR -> Brain Shuts Down & Becomes a Toaster! */}
        <Sequence layout="none" from={S.s3TobyToaster.start} durationInFrames={S.s3TobyToaster.end - S.s3TobyToaster.start}>
          <BustlingMetroTown mood="day" enableRealShadows showTraffic={false} />
          <PushDoorStorefront3D
            position={[-1.45, 0, -0.65]}
            rotation={[0, 0.42, 0]}
            rattling={!tobyIsToaster}
          />
          {!tobyIsToaster ? (
            <ModernRobloxCharacter
              outfitPreset="streetHoodie"
              headwear="messyNoGlasses"
              primaryColor="#f97316"
              secondaryColor="#1e293b"
              accentColor="#fde047"
              pose="fishingYank"
              mood="angry"
              position={[0.78 + tobyPullOffset, 0, 0.5 + tobyPullOffset * 0.35]}
              rotation={[0, -1.24, 0]}
              smoothPhysics
            />
          ) : (
            <WeirdCharacter
              archetype="ToasterBrainDude"
              position={[0.45, 0, 0.75]}
              rotation={[0, 0.14, 0]}
              mood="brainLoading"
            />
          )}
        </Sequence>

        {/* SCENE 4: Chad Trips on Flat Air -> Town Brainrot Chaos 999% */}
        <Sequence layout="none" from={S.s4ChadChaos.start} durationInFrames={S.s4ChadChaos.end - S.s4ChadChaos.start}>
          <BustlingMetroTown mood="day" enableRealShadows showTraffic />
          <WeirdCharacter
            archetype="WideChonkBoss"
            pose={frame >= T.chadTripFrame ? 'shockedBackstep' : 'walk'}
            position={[0, 0, 0.1]}
          />
          <WeirdCharacter archetype="SharkBrainrotKid" position={[-2.9, 0, -1.2]} rotation={[0, 0.45, 0]} />
          <WeirdCharacter archetype="TinfoilConspiracyMan" position={[2.9, 0, -1.2]} rotation={[0, -0.45, 0]} />
          <WeirdCharacter archetype="TinyGoblinCitizen" position={[1.5, 0, 1.5]} rotation={[0, -0.45, 0]} />
        </Sequence>

        {/* SCENE 5: WEAK -> POWER-UP EVOLUTION! */}
        <Sequence layout="none" from={S.s5MascotAura.start} durationInFrames={S.s5MascotAura.end - S.s5MascotAura.start}>
          <BustlingMetroTown mood="sunset" enableRealShadows showTraffic />
          <DenseCrowdLayer count={10} safeCenterCorridorHalfWidth={3.8} seed={505} />
          {isPoweredUp && (
            <AuraFlame3D position={[0, 0.1, -1.15]} mode="saiyan" scale={1.15} intensity={0.85} />
          )}
          {!isPoweredUp ? (
            <ModernRobloxCharacter
              outfitPreset="casualTee"
              headwear="messyNoGlasses"
              primaryColor="#94a3b8"
              secondaryColor="#334155"
              skinColor="#F2CCA8"
              pose="animePowerUp"
              mood="angry"
              mouthOpen={mouthOpen * 0.6}
              position={[0, 0, 0.2]}
              scale={0.8}
              smoothPhysics
            />
          ) : (
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              pose="walk"
              mood="chill"
              mouthOpen={mouthOpen * 0.4}
              autoGaitDistance={heroWalk5}
              autoGaitSpeed={2.2}
              position={[0, 0, 0.2]}
              scale={powerScale}
              smoothPhysics
            />
          )}
        </Sequence>

        {/* SCENE 6: MIDNIGHT AURA MARKET SECURITY CCTV — Cashier Hands Bag -> "Enjoy your food!" -> "You too." */}
        <Sequence layout="none" from={S.s6NightCctv.start} durationInFrames={S.s6NightCctv.end - S.s6NightCctv.start}>
          <AuraMarketInterior showExitDoor={false} />
          {/* Friendly Aura Market Cashier behind the checkout counter */}
          <ModernRobloxCharacter
            outfitPreset="casualTee"
            headwear="cap"
            primaryColor="#0ea5e9"
            secondaryColor="#0f172a"
            accentColor="#fde047"
            pose={frame >= 1656 && frame <= 1712 ? 'wave' : 'idle'}
            mood={frame >= T.youTooShockFrame ? 'shocked' : 'happy'}
            mouthOpen={frame >= 1659 && frame <= 1704 ? mouthOpen : 0}
            position={[0.35, 0, -3.4]}
            rotation={[0, 0, 0]}
            smoothPhysics
          />
          {/* Official Mascot standing at the Aura Market checkout counter */}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="idle"
            mood={frame >= T.youTooShockFrame ? 'thousandYardStare' : 'chill'}
            mouthOpen={frame >= 1736 && frame <= 1766 ? mouthOpen : 0}
            position={[-0.25, 0, 0.5]}
            rotation={[0, 0.28, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 7: STILL INSIDE AURA MARKET (Didn't Even Make It to the Door!) -> TV Head Mutation + BRO IS COOKED! */}
        <Sequence layout="none" from={S.s7TvCookedFinale.start} durationInFrames={S.s7TvCookedFinale.end - S.s7TvCookedFinale.start}>
          <AuraMarketInterior showExitDoor />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            headwear="tvHead"
            bodyMutation="bigHeadBobble"
            pose="shocked"
            mood="thousandYardStare"
            position={[0, 0, 0.5]}
            smoothPhysics
          />
        </Sequence>
      </ThreeCanvas>

      {/* ===== 2D VIRAL MEME OVERLAYS ===== */}
      {frame < 135 && (
        <div
          style={{
            position: 'absolute',
            top: 108,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: interpolate(frame, [0, 10, 115, 135], [0, 1, 1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            pointerEvents: 'none',
            zIndex: 68,
          }}
        >
          <div
            style={{
              background: 'rgba(9, 13, 24, 0.86)',
              border: '2.5px solid rgba(250, 204, 21, 0.88)',
              color: '#f8fafc',
              padding: '12px 28px',
              borderRadius: 999,
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontWeight: 900,
              fontSize: 30,
              letterSpacing: 1.0,
              boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
            }}
          >
            POV: LOSING AURA MUTATES YOU 💀
          </div>
        </div>
      )}

      {/* Scene 1: Weak Starting Aura Badge */}
      <AuraCounterHUD delta={10} startFrame={150} durationFrames={125} label="AURA (WEAK)" />

      {/* Scene 2: Dave -50,000 AURA */}
      <AuraCounterHUD delta={-50000} startFrame={T.daveMutateFrame} durationFrames={88} />

      {/* Scene 3: Toby -100,000 AURA + Brain Buffering (triggers right when brain becomes a toaster!) */}
      <AuraCounterHUD delta={-100000} startFrame={T.tobyToasterFrame} durationFrames={124} topPx={105} />
      <LoadingBrainWheel startFrame={T.tobyToasterFrame} durationFrames={124} xPct={50} yPct={23} caption="BRAIN BUFFERING... 0%" />

      {/* Scene 4: Chad Emergency Meeting + 999% Brainrot */}
      <EmergencyMeetingBanner text="AURA EMERGENCY" startFrame={T.chadEmergencyFrame} durationFrames={128} />
      <BrainrotMeterHUD startFrame={T.chadTripFrame} durationFrames={190} label="COOKED" targetPercent={999} />

      {/* Scene 5: Weak -> Strong Evolution (+1,000,000 AURA + Sakuga Flash!) */}
      <AnimeImpactFrames impactFrame={T.powerUpFrame} durationFrames={3} accentColor="#facc15" />
      <AuraCounterHUD delta={1000000} startFrame={T.powerUpFrame} durationFrames={280} />
      <SigmaEditFlash beatFrames={[T.powerUpFrame, T.powerUpFrame + 75, T.powerUpFrame + 145]} />

      {/* Scene 6: AURA MARKET CCTV + Thousand Yard Stare Shock */}
      <CctvTimestampOverlay
        cameraName="CAM-04 // AURA MARKET"
        startFrame={S.s6NightCctv.start}
        endFrame={S.s6NightCctv.end}
      />
      <ThousandYardStareVignette
        startFrame={T.youTooShockFrame}
        durationFrames={76}
      />

      {/* Scene 7: -999,999,999 AURA + GTA BRO IS COOKED */}
      <AuraCounterHUD delta={-999999999} startFrame={S.s7TvCookedFinale.start + 8} durationFrames={165} />
      <GtaStatusBanner
        title="BRO IS COOKED"
        subtitle={`SAID "YOU TOO" AT AURA MARKET`}
        startFrame={T.gtaCookedFrame}
        durationFrames={165}
        accentColor="#ef4444"
      />

      <ChromaticImpactOverlay
        impactFrames={[
          T.daveMutateFrame,
          T.tobyToasterFrame,
          T.chadTripFrame,
          T.powerUpFrame,
          T.youTooShockFrame,
          S.s7TvCookedFinale.start + 10,
          T.gtaCookedFrame,
        ]}
      />
      <ViralCaptions lines={AURA_MUTATION_LINES} maxWordsPerChunk={2} bottom="27%" />

      {/* Smooth Fade to Pure Black */}
      {fadeToBlack > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#000000',
            opacity: fadeToBlack,
            pointerEvents: 'none',
            zIndex: 80,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
