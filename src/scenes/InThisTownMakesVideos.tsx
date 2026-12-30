import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {
  MAKES_VIDEOS_DURATION,
  MAKES_VIDEOS_LINES,
  MAKES_VIDEOS_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/makes_videos_v2/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {
  ModernRobloxCharacter,
  type ModernRobloxCharacterProps,
} from '../components/ModernRobloxCharacter';
import {CreatorTownMetropolis3D} from '../locations/CreatorTownMetropolis3D';
import {
  DaveBedroom3D,
  DaveMansionDriveway3D,
  GrandmaLivingRoom3D,
  GrandmaResortDeck3D,
  MascotBrokeApartment3D,
  TobyKitchen3D,
  TobyMansionHall3D,
} from '../locations/CreatorHomesAndMansions3D';
import {
  CameraDrone3D,
  CashFountain3D,
  CashStack3D,
  DiamondPlayButton3D,
  GoldenSportsCar3D,
  HandheldPhone3D,
  MoneyRain3D,
  RingLightTripod3D,
  SelfieStickPhone3D,
  StudioHandheldMic3D,
  TurkishTeaGlassMeta3D,
} from '../props/CreatorMetaProps3D';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {MangaSpeedLines} from '../vfx/ViralOverlays2D';
import {ViralCaptions} from '../vfx/ViralCaptionEngine';
import {SFX_FILES} from '../audio/SFXRegistry';

export const IN_THIS_TOWN_MAKES_VIDEOS_DURATION = MAKES_VIDEOS_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = MAKES_VIDEOS_TIMELINE;
const S = MAKES_VIDEOS_TIMELINE.scenes;

const DAVE_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'casualTee',
  headwear: 'shortQuiff',
  primaryColor: '#2563eb',
  secondaryColor: '#1e293b',
  accentColor: '#facc15',
  skinColor: '#F2CCA8',
};

const TOBY_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'messyNoGlasses',
  primaryColor: '#10b981',
  secondaryColor: '#1f2937',
  accentColor: '#fef08a',
  skinColor: '#E8BC96',
};

const GRANDMA_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'grandmaBun',
  primaryColor: '#ec4899',
  secondaryColor: '#4c1d95',
  accentColor: '#fde047',
  skinColor: '#E8BC96',
};

const CHAD_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'streetHoodie',
  headwear: 'backwardsCap',
  primaryColor: '#ef4444',
  secondaryColor: '#111827',
  accentColor: '#fde047',
  skinColor: '#F2CCA8',
};

function getMouthOpen(
  frame: number,
  speakerFilter?: 'narrator' | 'dave' | 'chad' | 'mascot',
): number {
  for (const line of MAKES_VIDEOS_LINES) {
    if (speakerFilter && line.speaker !== speakerFilter) continue;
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
  for (const line of MAKES_VIDEOS_LINES) {
    if (frame >= line.startFrame - 2 && frame <= line.endFrame + 2) return true;
  }
  return false;
}

/**
 * V2 — 16-Shot Rapid Match-Cut Multi-Angle Camera Controller
 * Zero characters standing on yellow road stripes; generous headroom below top pills!
 */
const MetaCameraControllerV2: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();

  let pos: [number, number, number] = [0, 4.5, 14];
  let look: [number, number, number] = [0, 2.6, 0];
  let fov = 44;
  let roll = 0;

  if (frame < S.s1MetropolisCrane.end) {
    // Shot 1: Fast sweeping crane over giant living Creator Metropolis skyline (billboards, drones, cruising cars!)
    const p = frame / S.s1MetropolisCrane.end;
    const ease = Easing.inOut(Easing.cubic)(p);
    pos = [
      interpolate(ease, [0, 1], [-4.5, 7.6]),
      interpolate(ease, [0, 1], [15.5, 4.4]),
      interpolate(ease, [0, 1], [22.0, 12.2]),
    ];
    look = [
      interpolate(ease, [0, 1], [0, 8.2]),
      interpolate(ease, [0, 1], [9.5, 2.9]),
      interpolate(ease, [0, 1], [-18, 1.5]),
    ];
    fov = interpolate(ease, [0, 1], [50, 43]);
  } else if (frame < S.s2ExceptMeSidewalk.end) {
    // Shot 2: Sidewalk whip-pan -> snappy crashZoom onto Mascot standing cleanly on the tiled sidewalk plaza!
    const zProg =
      frame >= T.exceptMeZoomFrame
        ? Easing.out(Easing.cubic)(Math.min(1, (frame - T.exceptMeZoomFrame) / 11))
        : 0;
    pos = [
      interpolate(zProg, [0, 1], [5.8, 7.8]),
      interpolate(zProg, [0, 1], [3.3, 3.8]),
      interpolate(zProg, [0, 1], [10.8, 6.9]),
    ];
    look = [8.2, interpolate(zProg, [0, 1], [2.8, 3.7]), 1.5];
    fov = interpolate(zProg, [0, 1], [42, 34]);
  } else if (frame < S.s3DaveBedroomBefore.end) {
    // Shot 3: DAVE BEDROOM BEFORE — snappy 3/4 bedroom push-in toward Dave's filming phone!
    const p = (frame - S.s3DaveBedroomBefore.start) / (S.s3DaveBedroomBefore.end - S.s3DaveBedroomBefore.start);
    pos = [interpolate(p, [0, 1], [-3.2, -1.2]), 3.3, interpolate(p, [0, 1], [9.6, 7.4])];
    look = [-0.4, 2.9, -0.5];
    fov = interpolate(p, [0, 1], [44, 38]);
  } else if (frame < S.s4DaveMansionAfter.end) {
    // Shot 4: DAVE MARBLE MANSION AFTER — wide low-angle hero sweep framing full Villa Dave + Dave + Gold Car!
    const p = (frame - S.s4DaveMansionAfter.start) / (S.s4DaveMansionAfter.end - S.s4DaveMansionAfter.start);
    const ang = -0.25 + p * 0.6;
    const dist = interpolate(p, [0, 0.25, 1], [12.5, 15.2, 15.8]);
    pos = [Math.sin(ang) * dist, 3.6 + Math.sin(p * Math.PI) * 0.8, Math.cos(ang) * dist];
    look = [0.1, 3.2, -1.6];
    fov = 46;
  } else if (frame < S.s5TobyKitchenBefore.end) {
    // Shot 5: TOBY KITCHEN BEFORE — angled kitchen shot framing Ring Light + Golden Toast + Toby!
    const p = (frame - S.s5TobyKitchenBefore.start) / (S.s5TobyKitchenBefore.end - S.s5TobyKitchenBefore.start);
    pos = [interpolate(p, [0, 1], [3.6, 1.4]), 3.8, interpolate(p, [0, 1], [9.4, 7.8])];
    look = [0.0, 2.7, 0.2];
    fov = 43;
  } else if (frame < S.s6TobyMansionAfter.end) {
    // Shot 6: TOBY MANSION HALL AFTER — grand marble foyer dolly-out revealing golden chandelier & 3 MANSIONS plaque!
    const p = (frame - S.s6TobyMansionAfter.start) / (S.s6TobyMansionAfter.end - S.s6TobyMansionAfter.start);
    pos = [interpolate(p, [0, 1], [-2.2, 2.4]), 3.5, interpolate(p, [0, 1], [9.2, 11.8])];
    look = [0, 3.4, -2.5];
    fov = 46;
  } else if (frame < S.s7GrandmaHomeBefore.end) {
    // Shot 7: GRANDMA LIVING ROOM BEFORE — cozy living room angle tracking her indoor launching drone!
    const p = (frame - S.s7GrandmaHomeBefore.start) / (S.s7GrandmaHomeBefore.end - S.s7GrandmaHomeBefore.start);
    pos = [interpolate(p, [0, 1], [3.2, -1.2]), 3.3, interpolate(p, [0, 1], [9.6, 8.6])];
    look = [0, 2.9, -0.5];
    fov = 43;
  } else if (frame < S.s8GrandmaResortAfter.end) {
    // Shot 8: GRANDMA ROOFTOP RESORT AFTER — fast celebratory orbit around Cash Fountain & Infinity Pool!
    const p = (frame - S.s8GrandmaResortAfter.start) / (S.s8GrandmaResortAfter.end - S.s8GrandmaResortAfter.start);
    const ang = -0.65 + p * 1.35;
    pos = [Math.sin(ang) * 11.6, 4.1, Math.cos(ang) * 11.6];
    look = [0, 2.6, -1.6];
    fov = 46;
  } else if (frame < S.s9MascotBrokeApt.end) {
    // Shot 9: MASCOT BROKE STUDIO APARTMENT — clean headroom framing Mascot, $0.47 phone, noodles & RENT DUE note!
    const p = (frame - S.s9MascotBrokeApt.start) / (S.s9MascotBrokeApt.end - S.s9MascotBrokeApt.start);
    pos = [interpolate(p, [0, 1], [-2.6, 1.4]), 3.25, interpolate(p, [0, 1], [10.4, 9.6])];
    look = [0.2, 2.8, -0.5];
    fov = 43;
  } else if (frame < S.s10ChadOutsideFlex.end) {
    // Shot 10: EXTERIOR BOULEVARD GLANCE — Chad blasts past in golden sports car down the road!
    const p = (frame - S.s10ChadOutsideFlex.start) / (S.s10ChadOutsideFlex.end - S.s10ChadOutsideFlex.start);
    pos = [interpolate(p, [0, 1], [-2.0, 4.0]), 3.1, 11.2];
    look = [interpolate(p, [0, 1], [-3.0, 3.0]), 2.1, 2.0];
    fov = 44;
  } else if (frame < S.s11FortySevenCents.end) {
    // Shot 11: TIGHT DEADPAN ZOOM inside Mascot's cramped apartment ($0.47 phone + RENT DUE note clearly visible!)
    const p = (frame - S.s11FortySevenCents.start) / (S.s11FortySevenCents.end - S.s11FortySevenCents.start);
    pos = [interpolate(p, [0, 1], [1.2, 0.2]), 3.15, interpolate(p, [0, 1], [9.4, 7.6])];
    look = [0.2, 2.85, -0.4];
    fov = interpolate(p, [0, 1], [42, 37]);
  } else if (frame < S.s12MascotLocksInApt.end) {
    // Shot 12: DUTCH-TILT LOCK-IN inside Mascot's apartment — springs up, grabs mic & flashes Ring Light ON!
    const p = (frame - S.s12MascotLocksInApt.start) / (S.s12MascotLocksInApt.end - S.s12MascotLocksInApt.start);
    pos = [interpolate(p, [0, 1], [-1.8, 0.3]), 2.95, interpolate(p, [0, 1], [9.2, 7.2])];
    look = [0, 3.2, 0];
    fov = 40;
    roll = interpolate(p, [0, 0.45, 1], [-0.08, -0.04, 0]);
  } else if (frame < S.s13ParadoxRec.end) {
    // Shot 13: 4TH-WALL REC ● VIEWFINDER PUSH-IN inside Mascot's apartment!
    const p = (frame - S.s13ParadoxRec.start) / (S.s13ParadoxRec.end - S.s13ParadoxRec.start);
    pos = [0, 3.45, interpolate(p, [0, 1], [7.2, 5.8])];
    look = [0, 3.45, 0];
    fov = interpolate(p, [0, 1], [38, 34]);
  } else if (frame < S.s14AlgorithmCrash.end) {
    // Shot 14: ALGORITHM CRASH AERIAL PULLBACK — Mascot on Gold VIP Plaza Stage, ALL billboards hijacked to 1B+ VIEWS!
    const p = (frame - S.s14AlgorithmCrash.start) / (S.s14AlgorithmCrash.end - S.s14AlgorithmCrash.start);
    const shake = p < 0.09 ? Math.sin(frame * 3.2) * (1 - p / 0.09) * 0.26 : 0;
    pos = [
      Math.sin(p * Math.PI) * 3.2 + shake,
      interpolate(p, [0, 1], [4.2, 10.2]) + shake,
      interpolate(p, [0, 1], [11.5, 22.8]),
    ];
    look = [0, interpolate(p, [0, 1], [4.0, 11.5]), interpolate(p, [0, 1], [-2, -16])];
    fov = interpolate(p, [0, 1], [44, 50]);
  } else if (frame < S.s15PenthouseBoss.end) {
    // Shot 15: GOLDEN SUNSET SKY PENTHOUSE — Diamond Plaque left + Mascot sipping Turkish Tea center + Gold Car right!
    const p = (frame - S.s15PenthouseBoss.start) / (S.s15PenthouseBoss.end - S.s15PenthouseBoss.start);
    pos = [interpolate(p, [0, 1], [-2.8, 2.0]), 3.3, interpolate(p, [0, 1], [12.8, 11.4])];
    look = [0.0, 2.9, -0.4];
    fov = 45;
  } else {
    // Shot 16: SUNSET CLOSE-UP WINK FINALE!
    const p = (frame - S.s16WinkLoopEnd.start) / (S.s16WinkLoopEnd.end - S.s16WinkLoopEnd.start);
    pos = [0.2, 3.65, interpolate(p, [0, 1], [6.2, 5.4])];
    look = [0.2, 3.72, 0.4];
    fov = 35;
  }

  useLayoutEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = fov;
    persp.near = 0.03;
    persp.far = 2500;
    persp.position.set(pos[0], pos[1], pos[2]);
    persp.lookAt(look[0], look[1], look[2]);
    if (roll !== 0) {
      persp.rotation.z += roll;
    }
    persp.updateProjectionMatrix();
  }, [camera, pos[0], pos[1], pos[2], look[0], look[1], look[2], fov, roll]);

  return null;
};

/** Full 3D V2 World Switching Cleanly Between Living Metropolis, Homes, Luxury Mansions & Sunset Penthouse! */
const MakesVideosWorld3DV2: React.FC = () => {
  const frame = useCurrentFrame();

  const mouthNarrator = getMouthOpen(frame, 'narrator');
  const mouthDave = getMouthOpen(frame, 'dave');
  const mouthChad = getMouthOpen(frame, 'chad');
  const mouthMascot = getMouthOpen(frame, 'mascot');

  const chadDriveX =
    frame >= S.s10ChadOutsideFlex.start && frame < S.s10ChadOutsideFlex.end
      ? interpolate(frame, [S.s10ChadOutsideFlex.start, S.s10ChadOutsideFlex.end], [-15, 15], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : -30;

  // Determine which 3D location is active right now (100% crisp location transitions!)
  const inMetropolisIntro = frame < S.s3DaveBedroomBefore.start;
  const inDaveBedroom = frame >= S.s3DaveBedroomBefore.start && frame < S.s4DaveMansionAfter.start;
  const inDaveMansion = frame >= S.s4DaveMansionAfter.start && frame < S.s5TobyKitchenBefore.start;
  const inTobyKitchen = frame >= S.s5TobyKitchenBefore.start && frame < S.s6TobyMansionAfter.start;
  const inTobyMansion = frame >= S.s6TobyMansionAfter.start && frame < S.s7GrandmaHomeBefore.start;
  const inGrandmaHome = frame >= S.s7GrandmaHomeBefore.start && frame < S.s8GrandmaResortAfter.start;
  const inGrandmaResort = frame >= S.s8GrandmaResortAfter.start && frame < S.s9MascotBrokeApt.start;
  const inMascotBrokeApt =
    (frame >= S.s9MascotBrokeApt.start && frame < S.s10ChadOutsideFlex.start) ||
    (frame >= S.s11FortySevenCents.start && frame < S.s14AlgorithmCrash.start);
  const inChadExterior = frame >= S.s10ChadOutsideFlex.start && frame < S.s11FortySevenCents.start;
  const inAlgorithmCrash = frame >= S.s14AlgorithmCrash.start && frame < S.s15PenthouseBoss.start;
  const inPenthouse = frame >= S.s15PenthouseBoss.start;

  return (
    <>
      <MetaCameraControllerV2 />

      {/* 1. ACT 1 (0..352f): LIVING CREATOR METROPOLIS — Mascot cleanly on the wide tiled SIDEWALK PLAZA (ZERO road standing!) */}
      {inMetropolisIntro && (
        <>
          <CreatorTownMetropolis3D mode="boulevard" mood="day" showLivingCrowd clearCenterRadius={0} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[8.2, 0, 1.5]}
            rotation={[0, -0.35, 0]}
            pose="smugFold"
            mood="deadpan"
            mouthOpen={mouthNarrator}
            smoothPhysics
            autoBlink
          />
        </>
      )}

      {/* 2A. DAVE BEFORE (352..476f): Inside Dave's Humble Bedroom filming on selfie stick! */}
      {inDaveBedroom && (
        <>
          <DaveBedroom3D />
          <RingLightTripod3D position={[-2.6, 0, 1.6]} rotation={[0, 0.72, 0]} lit />
          <ModernRobloxCharacter
            {...DAVE_PROPS}
            position={[-0.4, 0, -0.5]}
            rotation={[0, 0.25, 0]}
            pose="filmSelfieV12"
            mood="happy"
            smoothPhysics
            autoBlink
            boneProps={{rightHand: <SelfieStickPhone3D screenMode="rec" scale={1.05} />}}
            rightHandGrip="toolSwing"
          />
        </>
      )}

      {/* 2B. DAVE AFTER (476..848f): SNAP MATCH-CUT -> Gleaming Marble Villa Driveway + Pool + Solid Gold Sports Car! */}
      {inDaveMansion && (
        <>
          <DaveMansionDriveway3D />
          <GoldenSportsCar3D position={[2.4, 0, -1.2]} rotation={[0, -0.45, 0]} scale={0.95} />
          <ModernRobloxCharacter
            {...DAVE_PROPS}
            position={[-2.0, 0, 0.8]}
            rotation={[0, 0.35, 0]}
            pose="countCashBounceV12"
            mood="happy"
            mouthOpen={mouthDave}
            smoothPhysics
            autoBlink
            boneProps={{
              rightHand: <CashStack3D scale={1.15} />,
              leftHand: <CashStack3D scale={1.15} />,
            }}
            rightHandGrip="pointForward"
            leftHandGrip="pointForward"
          />
          <MoneyRain3D center={[0, 0, 0]} count={44} spreadX={14} spreadZ={12} height={14} />
        </>
      )}

      {/* 3A. TOBY BEFORE (848..978f): Inside Toby's Bright Kitchen filming his breakfast toast! */}
      {inTobyKitchen && (
        <>
          <TobyKitchen3D />
          <RingLightTripod3D position={[-2.4, 0, 1.8]} rotation={[0, 0.8, 0]} lit color="#fef08a" />
          <ModernRobloxCharacter
            {...TOBY_PROPS}
            position={[-0.6, 0, -1.2]}
            rotation={[0, 0.28, 0]}
            pose="filmSelfieV12"
            mood="happy"
            smoothPhysics
            autoBlink
            boneProps={{rightHand: <SelfieStickPhone3D screenMode="rec" scale={1.0} />}}
            rightHandGrip="toolSwing"
          />
        </>
      )}

      {/* 3B. TOBY AFTER (978..1117f): SNAP MATCH-CUT -> Luxury Marble Mansion Grand Foyer + Golden Chandelier! */}
      {inTobyMansion && (
        <>
          <TobyMansionHall3D />
          <ModernRobloxCharacter
            {...TOBY_PROPS}
            position={[0, 0, -0.4]}
            pose="countCashBounceV12"
            mood="happy"
            smoothPhysics
            autoBlink
            boneProps={{
              rightHand: <CashStack3D scale={1.15} />,
              leftHand: <CashStack3D scale={1.15} />,
            }}
            rightHandGrip="pointForward"
            leftHandGrip="pointForward"
          />
          <MoneyRain3D center={[0, 0, -1]} count={42} spreadX={14} spreadZ={12} height={13} />
        </>
      )}

      {/* 4A. GRANDMA BEFORE (1117..1226f): Inside Grandma Rose's Cozy Living Room launching her camera drone! */}
      {inGrandmaHome && (
        <>
          <GrandmaLivingRoom3D />
          <ModernRobloxCharacter
            {...GRANDMA_PROPS}
            position={[0.2, 0, -0.4]}
            rotation={[0, 0.15, 0]}
            pose="crowdCheer"
            mood="happy"
            smoothPhysics
            autoBlink
          />
          <CameraDrone3D center={[0, 4.4, 0.5]} orbitRadius={2.6} orbitSpeed={0.07} phase={0.2} scale={1.05} />
        </>
      )}

      {/* 4B. GRANDMA AFTER (1226..1340f): SNAP MATCH-CUT -> Luxury Rooftop Infinity-Pool Resort + Giant Cash Fountain! */}
      {inGrandmaResort && (
        <>
          <GrandmaResortDeck3D />
          <CashFountain3D position={[0, 0, -2.8]} />
          <ModernRobloxCharacter
            {...GRANDMA_PROPS}
            position={[-2.2, 0, 1.8]}
            rotation={[0, 0.35, 0]}
            pose="crowdCheer"
            mood="happy"
            smoothPhysics
            autoBlink
            boneProps={{rightHand: <CashStack3D scale={1.15} />}}
            rightHandGrip="pointForward"
          />
          <CameraDrone3D center={[0, 5.4, -1]} orbitRadius={4.6} orbitSpeed={0.06} phase={1.2} scale={1.2} />
          <MoneyRain3D center={[0, 0, -1]} count={48} spreadX={14} spreadZ={12} height={14} />
        </>
      )}

      {/* 5. MASCOT BROKE APARTMENT (1340..1528f & 1668..2362f): Inside Tiny Studio Room with $0.47 phone, Noodles & RENT DUE note! */}
      {inMascotBrokeApt && (
        <>
          <MascotBrokeApartment3D ringLightOn={frame >= T.ringLightFlashFrame} />
          {frame < S.s12MascotLocksInApt.start ? (
            /* Slouched defeated on wooden chair checking $0.47 phone */
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[0, 0.35, -0.4]}
              pose="brokeSighSlouchV12"
              mood="deadpan"
              mouthOpen={mouthNarrator}
              smoothPhysics
              autoBlink
              boneProps={{rightHand: <HandheldPhone3D mode="broke" scale={1.12} />}}
              rightHandGrip="pointForward"
            />
          ) : (
            /* Springs upright inside apartment, turns ON Ring Light & drops the 4th-Wall Paradox! */
            <>
              <RingLightTripod3D
                position={[-2.1, 0, 2.0]}
                rotation={[0, 0.65, 0]}
                lit={frame >= T.ringLightFlashFrame}
                color="#fef08a"
              />
              <ModernRobloxCharacter
                {...CHANNEL_MASCOT_PROPS}
                position={[0, 0, 0.4]}
                pose="grabMicLockInV12"
                mood="sigmaMewing"
                mouthOpen={mouthMascot}
                smoothPhysics
                autoBlink
                boneProps={{rightHand: <StudioHandheldMic3D scale={1.08} />}}
                rightHandGrip="toolSwing"
              />
            </>
          )}
        </>
      )}

      {/* 6. EXTERIOR WINDOW GLANCE (1528..1668f): Chad blasts past down the boulevard in his golden sports car! */}
      {inChadExterior && (
        <>
          <CreatorTownMetropolis3D mode="boulevard" mood="day" showLivingCrowd={false} />
          <group position={[chadDriveX, 0, 2.2]}>
            <GoldenSportsCar3D rotation={[0, Math.PI / 2, 0]} scale={0.92} wheelSpin={frame * 0.45} />
            <ModernRobloxCharacter
              {...CHAD_PROPS}
              position={[0, 1.1, 0]}
              rotation={[0, Math.PI, 0]}
              pose="countCashBounceV12"
              mood="happy"
              mouthOpen={mouthChad}
              smoothPhysics
              boneProps={{rightHand: <CashStack3D scale={1.15} />}}
              rightHandGrip="pointForward"
            />
          </group>
        </>
      )}

      {/* 7. ALGORITHM CRASH (2362..2642f): Elevated Gold VIP Stage in front of hijacked 1B+ VIEWS Metropolis Skyline! */}
      {inAlgorithmCrash && (
        <>
          <CreatorTownMetropolis3D mode="boulevard" mood="day" hijacked showLivingCrowd clearCenterRadius={9.5} />
          {/* Grand Elevated White & Gold VIP Creator Plaza Stage (ZERO standing on asphalt road stripes!) */}
          <group position={[0, 0, 0]}>
            <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[6.4, 6.9, 0.9, 32]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.92, 0]}>
              <torusGeometry args={[6.4, 0.16, 12, 36]} />
              <meshStandardMaterial color="#facc15" metalness={0.88} roughness={0.18} />
            </mesh>
            <ModernRobloxCharacter
              {...CHANNEL_MASCOT_PROPS}
              position={[0, 0.9, 0]}
              pose="countCashBounceV12"
              mood="sigmaMewing"
              mouthOpen={mouthNarrator}
              smoothPhysics
              autoBlink
              boneProps={{
                rightHand: <CashStack3D scale={1.2} />,
                leftHand: <CashStack3D scale={1.2} />,
              }}
              rightHandGrip="pointForward"
              leftHandGrip="pointForward"
            />
            <ModernRobloxCharacter
              {...DAVE_PROPS}
              position={[-4.2, 0.9, 1.4]}
              rotation={[0, 0.75, 0]}
              pose="shocked"
              mood="shocked"
              smoothPhysics
            />
            <ModernRobloxCharacter
              {...TOBY_PROPS}
              position={[4.2, 0.9, 1.4]}
              rotation={[0, -0.75, 0]}
              pose="shocked"
              mood="shocked"
              smoothPhysics
            />
            <ModernRobloxCharacter
              {...CHAD_PROPS}
              position={[-3.2, 0.9, -3.5]}
              rotation={[0, 0.45, 0]}
              pose="shocked"
              mood="shocked"
              smoothPhysics
            />
          </group>
          <CameraDrone3D center={[0, 6.2, 0]} orbitRadius={4.8} orbitSpeed={0.07} phase={0.2} scale={1.15} />
          <CameraDrone3D center={[0, 7.0, 0]} orbitRadius={5.6} orbitSpeed={-0.06} phase={3.2} scale={1.1} />
          <MoneyRain3D center={[0, 0, -2]} count={80} spreadX={22} spreadZ={18} height={18} />
        </>
      )}

      {/* 8. ACT 4 (2642..2976f): GOLDEN SUNSET SKY PENTHOUSE — Diamond Plaque + Mascot Sipping Turkish Tea + Gold Car! */}
      {inPenthouse && (
        <>
          <CreatorTownMetropolis3D mode="penthouse" mood="sunset" hijacked />
          <DiamondPlayButton3D position={[-2.25, 0, -0.2]} />
          <GoldenSportsCar3D position={[4.1, 0, -2.5]} rotation={[0, -0.65, 0]} scale={0.9} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            position={[0.2, 0, 0.4]}
            pose="penthouseSipBossV12"
            mood="chill"
            winkRightEye={frame >= T.winkFrame}
            mouthOpen={mouthNarrator}
            smoothPhysics
            autoBlink
            boneProps={{rightHand: <TurkishTeaGlassMeta3D scale={1.15} />}}
            rightHandGrip="uprightCup"
          />
          <MoneyRain3D center={[0, 0, -2]} count={36} spreadX={16} spreadZ={12} height={14} />
        </>
      )}
    </>
  );
};

/** Top Safe Context Pill (Zero Hair Overlap!) */
const TopMetaPill: React.FC<{text: string; accent?: string; isAlert?: boolean}> = ({
  text,
  accent = '#38bdf8',
  isAlert = false,
}) => (
  <div
    style={{
      position: 'absolute',
      top: 52,
      left: 0,
      right: 0,
      display: 'flex',
      justifyContent: 'center',
      pointerEvents: 'none',
      zIndex: 50,
    }}
  >
    <div
      style={{
        background: isAlert ? 'rgba(127, 29, 29, 0.9)' : 'rgba(15, 23, 42, 0.84)',
        border: `3px solid ${accent}`,
        borderRadius: 999,
        padding: '10px 28px',
        boxShadow: `0 6px 24px rgba(0,0,0,0.45), 0 0 18px ${accent}55`,
        fontFamily: '"Arial Black", "Montserrat", sans-serif',
        fontSize: 29,
        fontWeight: 900,
        color: '#ffffff',
        letterSpacing: 1.4,
      }}
    >
      {text}
    </div>
  </div>
);

/** Live 4th-Wall REC ● Viewfinder Overlay during Mascot's Paradox Recording */
const RecViewfinderHUD: React.FC<{localFrame: number}> = ({localFrame}) => {
  const sec = Math.floor(localFrame / 60);
  const cs = Math.floor(((localFrame % 60) / 60) * 100);
  const blink = Math.floor(localFrame / 14) % 2 === 0;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 45}}>
      {[
        {top: 130, left: 50, borderTop: '6px solid #fff', borderLeft: '6px solid #fff'},
        {top: 130, right: 50, borderTop: '6px solid #fff', borderRight: '6px solid #fff'},
        {bottom: 130, left: 50, borderBottom: '6px solid #fff', borderLeft: '6px solid #fff'},
        {bottom: 130, right: 50, borderBottom: '6px solid #fff', borderRight: '6px solid #fff'},
      ].map((st, i) => (
        <div key={i} style={{position: 'absolute', width: 68, height: 68, opacity: 0.85, ...st}} />
      ))}
      <div
        style={{
          position: 'absolute',
          top: 152,
          left: 84,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          fontFamily: '"Consolas", "Arial Black", monospace',
          fontSize: 34,
          fontWeight: 900,
          color: '#ffffff',
          textShadow: '0 3px 10px rgba(0,0,0,0.9)',
        }}
      >
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: '50%',
            backgroundColor: '#ef4444',
            opacity: blink ? 1 : 0.2,
            boxShadow: '0 0 14px #ef4444',
          }}
        />
        <span>{`REC 00:0${sec}:${String(cs).padStart(2, '0')}`}</span>
      </div>
    </AbsoluteFill>
  );
};

/** Animated 1B+ Views Counter Rocket Overlay */
const ViewCounterRocketHUD: React.FC<{elapsed: number}> = ({elapsed}) => {
  const p = Math.min(1, Math.max(0, elapsed / 85));
  const curved = Math.pow(p, 2.2);
  const views = Math.floor(10 + curved * 1000000000);
  const formatted = views >= 1000000000 ? '1,000,000,000+' : views.toLocaleString('en-US');

  return (
    <div
      style={{
        position: 'absolute',
        top: 128,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 55,
      }}
    >
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(20, 83, 45, 0.92), rgba(15, 23, 42, 0.92))',
          border: '4px solid #facc15',
          borderRadius: 24,
          padding: '12px 34px',
          textAlign: 'center',
          boxShadow: '0 10px 32px rgba(0,0,0,0.6), 0 0 28px rgba(250, 204, 21, 0.5)',
        }}
      >
        <div
          style={{
            fontFamily: '"Arial Black", sans-serif',
            fontSize: 21,
            color: '#4ade80',
            letterSpacing: 3,
          }}
        >
          VIEWS EXPLODING
        </div>
        <div
          style={{
            fontFamily: '"Arial Black", monospace',
            fontSize: 52,
            color: '#fef08a',
            WebkitTextStroke: '2px #000',
            lineHeight: 1.1,
          }}
        >
          {formatted}
        </div>
      </div>
    </div>
  );
};

export const InThisTownMakesVideos: React.FC = () => {
  const frame = useCurrentFrame();
  const speaking = isSpeaking(frame);

  const bgmPart1Vol = frame >= T.recordScratchFrame ? 0 : speaking ? 0.14 : 0.24;
  const bgmPart2Vol =
    frame < T.uploadBoomFrame
      ? 0
      : frame >= T.fadeOutStartFrame
        ? interpolate(frame, [T.fadeOutStartFrame, MAKES_VIDEOS_DURATION], [0.24, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : speaking
          ? 0.15
          : 0.28;

  // Dynamic Location Pill tracking every BEFORE -> AFTER Home-to-Mansion jump!
  let pillText = 'CREATOR METROPOLIS • LIVE';
  let pillAccent = '#38bdf8';
  let pillAlert = false;
  if (frame >= S.s3DaveBedroomBefore.start && frame < S.s4DaveMansionAfter.start) {
    pillText = "DAVE'S BEDROOM • 10s CLIP";
    pillAccent = '#60a5fa';
  } else if (frame >= S.s4DaveMansionAfter.start && frame < S.s5TobyKitchenBefore.start) {
    pillText = 'VILLA DAVE • 50M VIEWS';
    pillAccent = '#facc15';
  } else if (frame >= S.s5TobyKitchenBefore.start && frame < S.s6TobyMansionAfter.start) {
    pillText = "TOBY'S KITCHEN • TOAST CLIP";
    pillAccent = '#34d399';
  } else if (frame >= S.s6TobyMansionAfter.start && frame < S.s7GrandmaHomeBefore.start) {
    pillText = "TOBY'S MANSION • 100M VIEWS";
    pillAccent = '#4ade80';
  } else if (frame >= S.s7GrandmaHomeBefore.start && frame < S.s8GrandmaResortAfter.start) {
    pillText = "GRANDMA'S LIVING ROOM";
    pillAccent = '#f472b6';
  } else if (frame >= S.s8GrandmaResortAfter.start && frame < S.s9MascotBrokeApt.start) {
    pillText = 'ROOFTOP RESORT • RETIRED';
    pillAccent = '#38bdf8';
  } else if (frame >= S.s9MascotBrokeApt.start && frame < S.s12MascotLocksInApt.start) {
    pillText = 'TINY APARTMENT • $0.47 LEFT';
    pillAccent = '#ef4444';
    pillAlert = true;
  } else if (frame >= S.s12MascotLocksInApt.start && frame < S.s14AlgorithmCrash.start) {
    pillText = 'RECORDING ONE VIDEO...';
    pillAccent = '#ef4444';
  } else if (frame >= S.s14AlgorithmCrash.start && frame < S.s15PenthouseBoss.start) {
    pillText = 'ALGORITHM CRASHED';
    pillAccent = '#facc15';
  } else if (frame >= S.s15PenthouseBoss.start) {
    pillText = 'SKY PENTHOUSE • BOSS MODE';
    pillAccent = '#fbbf24';
  }

  let flashOpacity = 0;
  for (const ff of T.flashFrames) {
    if (frame >= ff && frame <= ff + 6) {
      flashOpacity = Math.max(
        flashOpacity,
        interpolate(frame, [ff, ff + 6], [ff === T.uploadBoomFrame ? 0.8 : 0.52, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      );
    }
  }

  const fadeBlack = interpolate(frame, [T.fadeOutStartFrame, MAKES_VIDEOS_DURATION], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      {/* BGM Part 1: Classic Dreamcore (Act 1 & Act 2) */}
      <Sequence from={0} durationInFrames={T.recordScratchFrame}>
        <Audio src={staticFile('audio/intro_song.mp3')} volume={bgmPart1Vol} loop />
      </Sequence>

      {/* BGM Part 2: Triumphant Rich Victory Beat (Algorithm Crash -> Sunset Penthouse) */}
      <Sequence
        from={T.uploadBoomFrame}
        durationInFrames={MAKES_VIDEOS_DURATION - T.uploadBoomFrame}
      >
        <Audio src={staticFile('audio/yaoming_beat.mp3')} volume={bgmPart2Vol} loop />
      </Sequence>

      {/* All 14 fast V2 ffprobe-locked TTS Lines */}
      {MAKES_VIDEOS_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame + 6}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Crisp Match-Cut & Meme SFX Hits */}
      <Sequence from={T.exceptMeZoomFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.daveMansionCutFrame} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.chaChing.src)} volume={0.84} />
      </Sequence>
      <Sequence from={T.tobyMansionCutFrame} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.chaChing.src)} volume={0.84} />
      </Sequence>
      <Sequence from={T.grandmaResortCutFrame} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.65} />
      </Sequence>
      <Sequence from={T.chadRevFrame} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.rev.src)} volume={0.68} />
      </Sequence>
      <Sequence from={T.boowompFrame} durationInFrames={50}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.recordScratchFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.84} />
      </Sequence>
      <Sequence from={T.ringLightFlashFrame} durationInFrames={35}>
        <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.74} />
      </Sequence>
      <Sequence from={T.uploadBoomFrame - 6} durationInFrames={16}>
        <Audio src={staticFile(SFX_FILES.tap.src)} volume={0.82} />
      </Sequence>
      <Sequence from={T.uploadBoomFrame} durationInFrames={70}>
        <Audio src={staticFile(SFX_FILES.bassDrop.src)} volume={0.88} />
      </Sequence>
      <Sequence from={T.uploadBoomFrame + 14} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.chaChing.src)} volume={0.82} />
      </Sequence>
      <Sequence from={S.s15PenthouseBoss.start + 35} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.slurp.src)} volume={0.62} />
      </Sequence>
      <Sequence from={T.winkFrame} durationInFrames={38}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.85} />
      </Sequence>

      {/* Main 3D Canvas */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        dpr={1}
        camera={{fov: 44, near: 0.03, far: 2500, position: [-4.5, 15.5, 22]}}
      >
        <MakesVideosWorld3DV2 />
      </ThreeCanvas>

      {/* Top Safe Location Pill */}
      <TopMetaPill text={pillText} accent={pillAccent} isAlert={pillAlert} />

      {/* 4th-Wall REC Viewfinder HUD */}
      {frame >= S.s13ParadoxRec.start && frame < S.s14AlgorithmCrash.start && (
        <RecViewfinderHUD localFrame={frame - S.s13ParadoxRec.start} />
      )}

      {/* 1B+ Views Counter Explosion HUD */}
      {frame >= S.s14AlgorithmCrash.start && frame < S.s15PenthouseBoss.start && (
        <ViewCounterRocketHUD elapsed={frame - S.s14AlgorithmCrash.start} />
      )}

      {/* Anime Speed Lines on Ring-Light Lock-In & Algorithm Crash */}
      {((frame >= T.ringLightFlashFrame && frame < T.ringLightFlashFrame + 22) ||
        (frame >= T.uploadBoomFrame && frame < T.uploadBoomFrame + 28)) && (
        <MangaSpeedLines mode="radial" color="#fef08a" opacity={0.42} />
      )}

      {/* Word-by-Word Viral Captions (English locale="en-US") */}
      <ViralCaptions
        lines={MAKES_VIDEOS_LINES}
        maxWordsPerChunk={2}
        bottom="24%"
        locale="en-US"
      />

      {/* Crisp Match-Cut Flash & RGB Chromatic Punch */}
      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#ffffff',
            opacity: flashOpacity,
            pointerEvents: 'none',
            zIndex: 70,
          }}
        />
      )}
      <ChromaticImpactOverlay
        impactFrames={[T.exceptMeZoomFrame, T.daveMansionCutFrame, T.tobyMansionCutFrame, T.uploadBoomFrame]}
        durationFrames={7}
      />

      {/* Seamless Loop Fade-Out */}
      {fadeBlack > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#000000',
            opacity: fadeBlack,
            pointerEvents: 'none',
            zIndex: 90,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
