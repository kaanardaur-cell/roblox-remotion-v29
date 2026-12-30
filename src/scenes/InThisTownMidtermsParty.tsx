import React, {useMemo} from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {
  MIDTERMS_PARTY_DURATION,
  MIDTERMS_PARTY_LINES,
  MIDTERMS_PARTY_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/midterms_party/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter, type ModernRobloxCharacterProps} from '../components/ModernRobloxCharacter';
import {UniversityCampusQuad} from '../locations/UniversityCampusQuad';
import {MidnightLibraryHall} from '../locations/MidnightLibraryHall';
import {RooftopDiscoParty} from '../locations/RooftopDiscoParty';
import {UniversityExamHall} from '../locations/UniversityExamHall';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {
  CctvTimestampOverlay,
  LoadingBrainWheel,
  SigmaEditFlash,
} from '../vfx/MemeEngineV11';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions} from '../vfx/ViralCaptionEngine';
import {WeatherSystem3D} from '../vfx/WorldVFX3D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const IN_THIS_TOWN_MIDTERMS_PARTY_DURATION = MIDTERMS_PARTY_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = MIDTERMS_PARTY_TIMELINE;
const S = MIDTERMS_PARTY_TIMELINE.scenes;

const DAVE_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'messyNoGlasses',
  primaryColor: '#10b981',
  secondaryColor: '#1e293b',
  accentColor: '#facc15',
  skinColor: '#F2CCA8',
};

const CHAD_NERD_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'executiveSuit',
  headwear: 'shortQuiff',
  primaryColor: '#2563eb',
  secondaryColor: '#0f172a',
  accentColor: '#ef4444',
  skinColor: '#F2CCA8',
};

const PROFESSOR_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'mayorTux',
  headwear: 'shortQuiff',
  primaryColor: '#334155',
  secondaryColor: '#0f172a',
  accentColor: '#f59e0b',
  skinColor: '#E5BC96',
};

function getMouthOpen(frame: number, speakerFilter?: 'narrator' | 'chad' | 'professor'): number {
  for (const line of MIDTERMS_PARTY_LINES) {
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
  for (const line of MIDTERMS_PARTY_LINES) {
    if (frame >= line.startFrame - 3 && frame <= line.endFrame + 3) return true;
  }
  return false;
}

/** Clean Top-Safe College/Party Stat Pill (Zero "Aura"!) */
const TopStatusPill: React.FC<{
  text: string;
  startFrame: number;
  durationFrames: number;
  borderColor: string;
  textColor?: string;
}> = ({text, startFrame, durationFrames, borderColor, textColor = '#f8fafc'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const pop = spring({frame: local, fps, config: {damping: 11, stiffness: 250}});
  const fade = interpolate(local, [durationFrames - 10, durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 106,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 68,
        opacity: fade,
        transform: `scale(${0.65 + pop * 0.35})`,
      }}
    >
      <div
        style={{
          background: 'rgba(9, 13, 24, 0.88)',
          border: `3px solid ${borderColor}`,
          color: textColor,
          padding: '12px 28px',
          borderRadius: 999,
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontWeight: 900,
          fontSize: 30,
          letterSpacing: 1.0,
          boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Crisp spring-popping golden-emerald "ISS! ISS! ISS!" comic slam */
const IssPopup: React.FC<{startFrame: number; durationFrames: number}> = ({
  startFrame,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const pop = spring({frame: local, fps, config: {damping: 10, stiffness: 280, mass: 0.65}});
  const fade = interpolate(local, [durationFrames - 7, durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: '13%',
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 72,
        opacity: fade,
        transform: `scale(${0.45 + pop * 0.65}) rotate(-4deg)`,
      }}
    >
      <div
        style={{
          fontFamily: 'Impact, "Arial Black", system-ui, sans-serif',
          fontSize: 88,
          fontWeight: 900,
          letterSpacing: 2,
          color: '#fde047',
          WebkitTextStroke: '5px #020617',
          textShadow: '0 8px 0 #020617, 0 0 36px rgba(74, 222, 128, 0.92)',
        }}
      >
        ISS! ISS! ISS!
      </div>
    </div>
  );
};

/** Clean Top-Safe Grade A+ Finale Banner (never blocks characters!) */
const TopGradeVictoryBanner: React.FC<{startFrame: number; durationFrames: number}> = ({
  startFrame,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const pop = spring({frame: local, fps, config: {damping: 12, stiffness: 220}});
  return (
    <div
      style={{
        position: 'absolute',
        top: 108,
        left: 64,
        right: 64,
        zIndex: 74,
        pointerEvents: 'none',
        transform: `scale(${0.5 + pop * 0.5})`,
      }}
    >
      <div
        style={{
          background: 'rgba(6, 12, 24, 0.92)',
          border: '3px solid #22c55e',
          borderRadius: 20,
          padding: '14px 24px',
          textAlign: 'center',
          boxShadow: '0 12px 32px rgba(0,0,0,0.55)',
        }}
      >
        <div
          style={{
            fontFamily: 'Impact, "Arial Black", sans-serif',
            fontSize: 56,
            color: '#4ade80',
            letterSpacing: 2.5,
            WebkitTextStroke: '2px #020617',
          }}
        >
          100% A+ PASSED!
        </div>
        <div
          style={{
            fontFamily: 'system-ui, sans-serif',
            fontSize: 22,
            fontWeight: 900,
            color: '#fef08a',
            letterSpacing: 2,
          }}
        >
          ZERO STUDYING • SUMMER BREAK MODE 🎧🎉
        </div>
      </div>
    </div>
  );
};

export const InThisTownMidtermsParty: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const narratorMouth = getMouthOpen(frame, 'narrator');
  const chadMouth = getMouthOpen(frame, 'chad');
  const profMouth = getMouthOpen(frame, 'professor');
  const speaking = isSpeaking(frame);

  // Smooth Dreamcore BGM with ducking + 0.5s beat pause on "except me" + hard record-scratch silence!
  const bgmVol = useMemo(() => {
    if (frame >= T.recordScratchFrame && frame < T.gradeRevealFrame) return 0;
    if (frame >= T.exceptMeZoomFrame && frame < T.exceptMeZoomFrame + 30) return 0.12;
    const inIss = T.issHits.some((ih) => frame >= ih.frame && frame < ih.frame + ih.duration);
    if (inIss) return 0.13;
    return speaking ? 0.22 : 0.35;
  }, [frame, speaking]);

  // 14 completely distinct, lively camera angles across 4 brand-new 3D environments!
  const shots: CinemaShotCue[] = useMemo(
    () => [
      // 1A: High sweeping crane over Sunny University Campus Quad ("In this town, everyone is studying for midterms except me.")
      {
        id: 's1a_campus_crane',
        preset: 'craneReveal',
        startFrame: S.s1CampusIntro.start,
        endFrame: T.exceptMeZoomFrame,
        target: [0, 2.5, -1.0],
        yawOffset: -0.42,
        distanceScale: 1.06,
        frameTargets: [
          {pos: [-3.4, 2.4, -2.0], width: 2.2, height: 5.2},
          {pos: [0, 2.5, 0.4], width: 2.2, height: 5.4},
          {pos: [3.4, 2.4, -2.0], width: 2.2, height: 5.2},
        ],
      },
      // 1B: 0.50s DRAMATIC PAUSE + CRASH ZOOM straight onto our Mascot right after "except me."!
      {
        id: 's1b_except_me_zoom',
        preset: 'crashZoom',
        startFrame: T.exceptMeZoomFrame,
        endFrame: T.exceptMeZoomFrame + 30,
        target: [0, 2.65, 0.4],
        yawOffset: 0.15,
        distanceScale: 1.15,
        autoFrameSubjectHeight: 4.8,
        autoFrameFillRatio: 0.68,
      },
      // 1C: Tilted right-diagonal Dutch push-in as Mascot dances! ("While they cry over textbooks...")
      {
        id: 's1c_campus_dutch',
        preset: 'dutchAngleTension',
        startFrame: T.exceptMeZoomFrame + 30,
        endFrame: S.s1CampusIntro.end,
        target: [0, 2.5, 0.4],
        yawOffset: 0.56,
        distanceScale: 1.48,
        autoFrameSubjectHeight: 5.6,
        autoFrameFillRatio: 0.56,
      },
      // 2A: Sunset Campus — side scroll watching sleepless Dave shake at the trash can!
      {
        id: 's2a_dave_trash_scroll',
        preset: 'trackingSideScroll',
        startFrame: S.s2DaveTrashMath.start,
        endFrame: 500,
        target: [1.1, 2.2, -0.6],
        yawOffset: -0.25,
        distanceScale: 1.42,
        frameTargets: [
          {pos: [-0.2, 2.4, -0.4], width: 2.2, height: 5.4},
          {pos: [2.6, 1.4, -0.8], width: 1.6, height: 2.6},
        ],
      },
      // 2B: 3-beat punch snap zoom onto trembling Dave reciting math to the trash can!
      {
        id: 's2b_dave_snap',
        preset: 'snapZoomTriple',
        startFrame: 500,
        endFrame: S.s2DaveTrashMath.end,
        target: [1.0, 2.3, -0.6],
        yawOffset: 0.35,
        distanceScale: 1.48,
        frameTargets: [
          {pos: [-0.2, 2.4, -0.4], width: 2.2, height: 5.4},
          {pos: [2.6, 1.4, -0.8], width: 1.6, height: 2.6},
        ],
      },
      // 3A: 2 AM Quiet Library — peekingCorner watching stressed students study at green lamps
      {
        id: 's3a_library_quiet',
        preset: 'peekingCorner',
        startFrame: S.s3LibraryDisco.start,
        endFrame: T.discoDropFrame,
        target: [0, 2.6, -1.6],
        yawOffset: -0.28,
        distanceScale: 1.45,
        frameTargets: [
          {pos: [-3.4, 2.4, -1.8], width: 2.2, height: 5.2},
          {pos: [0, 2.5, 0.4], width: 2.2, height: 5.4},
          {pos: [3.4, 2.4, -1.8], width: 2.2, height: 5.2},
        ],
      },
      // 3B: Low-angle disco explosion inside the library as spinning disco ball drops!
      {
        id: 's3b_library_disco_low',
        preset: 'lowAngleHero',
        startFrame: T.discoDropFrame,
        endFrame: S.s3LibraryDisco.end,
        target: [0, 2.8, -0.2],
        yawOffset: 0.32,
        distanceScale: 1.56,
        frameTargets: [
          {pos: [-2.4, 2.0, -0.4], width: 2.0, height: 4.5},
          {pos: [0, 3.2, 0.4], width: 2.4, height: 6.4},
          {pos: [3.2, 2.4, -1.6], width: 2.2, height: 5.2},
        ],
      },
      // 4: Clean unobstructed 2-shot inside the library — Angry Chad vs Unbothered Mascot!
      {
        id: 's4_chad_warning_2shot',
        preset: 'modernFraming',
        startFrame: S.s4ChadWarning.start,
        endFrame: S.s4ChadWarning.end,
        target: [0, 2.5, 0.3],
        yawOffset: -0.2,
        distanceScale: 1.28,
        frameTargets: [
          {pos: [-1.55, 2.5, 0.3], width: 2.2, height: 5.4},
          {pos: [1.55, 2.5, 0.3], width: 2.2, height: 5.4},
        ],
      },
      // 5A: Midnight Rooftop Disco Party — lowAngleHero showing glowing LED tiles & dancers!
      {
        id: 's5a_rooftop_worm',
        preset: 'lowAngleHero',
        startFrame: S.s5RooftopParty.start,
        endFrame: 1365,
        target: [0, 2.6, -0.4],
        yawOffset: 0.28,
        distanceScale: 1.54,
        frameTargets: [
          {pos: [-2.8, 2.5, -1.2], width: 2.2, height: 5.4},
          {pos: [0, 2.7, 0.6], width: 2.4, height: 5.8},
          {pos: [2.8, 2.5, -1.2], width: 2.2, height: 5.4},
        ],
      },
      // 5B: 0.5x Fisheye party hype shot on Mascot & rooftop partygoers!
      {
        id: 's5b_rooftop_fisheye',
        preset: 'fisheyeCloseUp',
        startFrame: 1365,
        endFrame: S.s5RooftopParty.end,
        target: [0, 2.7, 0.6],
        yawOffset: -0.2,
        distanceScale: 1.92,
        autoFrameSubjectHeight: 6.0,
        autoFrameFillRatio: 0.58,
      },
      // 6A: Exam Hall Morning — security CCTV looking down over exhausted students!
      {
        id: 's6a_exam_cctv',
        preset: 'securityCctv',
        startFrame: S.s6ExamDisaster.start,
        endFrame: 1665,
        target: [0, 3.0, -1.0],
        distanceScale: 0.94,
      },
      // 6B: Tilted Dutch angle on Dave & Chad completely fried at their exam desks!
      {
        id: 's6b_exam_fried_dutch',
        preset: 'dutchAngleTension',
        startFrame: 1665,
        endFrame: S.s6ExamDisaster.end,
        target: [0, 2.4, 0.2],
        yawOffset: -0.22,
        distanceScale: 1.48,
        frameTargets: [
          {pos: [-3.4, 2.3, -0.4], width: 2.4, height: 5.0},
          {pos: [3.4, 2.3, -0.4], width: 2.4, height: 5.0},
        ],
      },
      // 7: Well-rested Mascot walks cleanly up the center aisle to Professor's podium!
      {
        id: 's7_mascot_hand_in',
        preset: 'modernFraming',
        startFrame: S.s7MascotCirclesC.start,
        endFrame: S.s7MascotCirclesC.end,
        target: [0, 2.6, -1.2],
        yawOffset: 0.28,
        distanceScale: 1.38,
        frameTargets: [
          {pos: [0, 2.6, -4.2], width: 2.2, height: 5.4},
          {pos: [0.3, 2.5, 0.2], width: 2.2, height: 5.4},
        ],
      },
      // 8A: 3-beat snap zoom onto Professor revealing 100% A+ on the chalkboard!
      {
        id: 's8a_prof_grade_snap',
        preset: 'snapZoomTriple',
        startFrame: S.s8ProfessorTwist.start,
        endFrame: 2290,
        target: [0, 3.2, -4.2],
        yawOffset: -0.24,
        distanceScale: 1.42,
        frameTargets: [
          {pos: [0, 4.8, -6.8], width: 5.2, height: 4.5},
          {pos: [0, 2.6, -4.2], width: 2.2, height: 5.4},
        ],
      },
      // 8B: Clean unobstructed 2-shot of Sunglass-Wearing Dancing Professor + Celebrating Mascot + 100% A+ Chalkboard!
      {
        id: 's8b_prof_sunglasses_twist',
        preset: 'modernFraming',
        startFrame: 2290,
        endFrame: S.s8ProfessorTwist.end,
        target: [0.6, 2.9, -3.5],
        yawOffset: -0.14,
        distanceScale: 1.38,
        frameTargets: [
          {pos: [-0.8, 2.7, -4.1], width: 2.4, height: 5.6},
          {pos: [2.2, 2.7, -3.4], width: 2.4, height: 5.6},
        ],
      },
      // 9: Summer Break Rooftop Finale — wide celebratory crane + hero framing!
      {
        id: 's9_summer_rooftop_finale',
        preset: 'modernFraming',
        startFrame: S.s9SummerBreakFinale.start,
        endFrame: S.s9SummerBreakFinale.end,
        target: [0, 2.6, -0.2],
        yawOffset: -0.22,
        distanceScale: 1.5,
        frameTargets: [
          {pos: [-3.1, 2.4, -0.8], width: 2.2, height: 5.2},
          {pos: [0, 2.7, 0.5], width: 2.4, height: 5.8},
          {pos: [3.0, 2.6, -0.8], width: 2.2, height: 5.4},
        ],
      },
    ],
    [],
  );

  // Environment backdrop helpers
  const inLibrary =
    (frame >= S.s3LibraryDisco.start && frame < S.s3LibraryDisco.end) ||
    (frame >= S.s4ChadWarning.start && frame < S.s4ChadWarning.end);
  const inRooftop =
    (frame >= S.s5RooftopParty.start && frame < S.s5RooftopParty.end) ||
    frame >= S.s9SummerBreakFinale.start;
  const inExam =
    frame >= S.s6ExamDisaster.start && frame < S.s8ProfessorTwist.end;
  const isCampusSunset = frame >= S.s2DaveTrashMath.start && frame < S.s2DaveTrashMath.end;

  const isDarkBg = inLibrary || inRooftop;
  const bgHex = isDarkBg ? '#090b1a' : inExam ? '#e2e8f0' : isCampusSunset ? '#fb923c' : '#7dd3fc';

  // Smooth walking progressions
  const s1Walk = Math.min(2.4, (frame / 60) * 1.6);
  const s7Walk = Math.min(2.6, (Math.max(0, frame - S.s7MascotCirclesC.start) / 60) * 1.5);
  const s7MascotZ = interpolate(frame, [S.s7MascotCirclesC.start, S.s7MascotCirclesC.start + 130], [2.4, -0.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const fadeToBlack = interpolate(frame, [MIDTERMS_PARTY_DURATION - 36, MIDTERMS_PARTY_DURATION], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const allImpactFrames = useMemo(
    () => [
      T.exceptMeZoomFrame,
      ...T.issHits.map((x) => x.frame),
      T.discoDropFrame,
      T.gradeRevealFrame,
    ],
    [],
  );

  return (
    <AbsoluteFill style={{backgroundColor: bgHex}}>
      {/* ===== AUDIO LAYER ===== */}
      <Sequence from={0} durationInFrames={MIDTERMS_PARTY_DURATION}>
        <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVol} loop />
      </Sequence>

      {MIDTERMS_PARTY_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={line.endFrame - line.startFrame + 6}
        >
          <Audio src={staticFile(line.file)} volume={0.96} />
        </Sequence>
      ))}

      {/* Signature "ISS! ISS! ISS!" Hits */}
      {T.issHits.map((ih, idx) => (
        <Sequence key={`iss_${idx}`} from={ih.frame} durationInFrames={ih.duration + 6}>
          <Audio src={staticFile(SFX_FILES[ih.kind].src)} volume={0.94} />
        </Sequence>
      ))}

      {/* Clean Supporting Meme SFX */}
      <Sequence from={T.exceptMeZoomFrame} durationInFrames={46}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.72} />
      </Sequence>
      <Sequence from={495} durationInFrames={48}>
        <Audio src={staticFile(SFX_FILES.v11WindowsError.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.discoDropFrame} durationInFrames={65}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.8} />
      </Sequence>
      <Sequence from={1645} durationInFrames={48}>
        <Audio src={staticFile(SFX_FILES.v11WindowsError.src)} volume={0.8} />
      </Sequence>
      <Sequence from={1710} durationInFrames={64}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.recordScratchFrame} durationInFrames={30}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.84} />
      </Sequence>
      <Sequence from={T.gradeRevealFrame} durationInFrames={76}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.86} />
      </Sequence>
      <Sequence from={T.gradeRevealFrame + 14} durationInFrames={60}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.78} />
      </Sequence>
      <Sequence from={2300} durationInFrames={72}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.78} />
      </Sequence>
      <Sequence from={T.victoryBannerFrame} durationInFrames={70}>
        <Audio src={staticFile(SFX_FILES.v11AuraGain.src)} volume={0.84} />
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
          impactFrames={allImpactFrames}
        />
        <StudioEnvironmentIBL preset={isDarkBg ? 'neonNight' : 'dayStudio'} />

        {/* SCENE 1: Sunny University Campus — Stressed Students Crying While Squishy Mascot Dances! */}
        <Sequence layout="none" from={S.s1CampusIntro.start} durationInFrames={S.s1CampusIntro.end - S.s1CampusIntro.start}>
          <UniversityCampusQuad mood="day" enableRealShadows />
          <WeatherSystem3D mode="confettiStorm" count={36} bounds={[12, 12, 10]} origin={[0, 0, 0]} />
          {/* Clean Dancing Mascot right down center walkway */}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= T.exceptMeZoomFrame + 30 ? 'crowdCheer' : frame >= T.exceptMeZoomFrame ? 'smugFold' : 'walk'}
            mood={frame >= T.exceptMeZoomFrame + 30 ? 'laugh' : 'smug'}
            mouthOpen={frame >= T.issHits[0].frame ? 0.85 : narratorMouth * 0.45}
            autoGaitDistance={frame < T.exceptMeZoomFrame ? s1Walk : 0}
            autoGaitSpeed={frame < T.exceptMeZoomFrame ? 1.6 : 0}
            position={[0, 0, 0.4]}
            scale={1.06}
            smoothPhysics
          />
          {/* Stressed Students cleanly spaced on left & right (ZERO furniture overlap!) */}
          <ModernRobloxCharacter
            {...DAVE_PROPS}
            pose="facepalm"
            mood="sad"
            position={[-3.4, 0, -2.0]}
            rotation={[0, 0.45, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHAD_NERD_PROPS}
            pose="typeBlur"
            mood="angry"
            position={[3.4, 0, -2.0]}
            rotation={[0, -0.45, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            outfitPreset="streetHoodie"
            headwear="headphonesQuiff"
            primaryColor="#ec4899"
            secondaryColor="#1e293b"
            pose="strain"
            mood="shocked"
            position={[-3.5, 0, -6.2]}
            rotation={[0, 0.3, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            outfitPreset="casualTee"
            headwear="bucketHat"
            primaryColor="#f97316"
            secondaryColor="#1e293b"
            pose="facepalm"
            mood="sad"
            position={[3.5, 0, -6.2]}
            rotation={[0, -0.3, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 2: Sunset Campus — Sleepless Dave Reciting Math to the Campus Trash Can! */}
        <Sequence layout="none" from={S.s2DaveTrashMath.start} durationInFrames={S.s2DaveTrashMath.end - S.s2DaveTrashMath.start}>
          <UniversityCampusQuad mood="sunset" enableRealShadows />
          {/* Sleepless Dave passionately lecturing the trash can at [2.6, 0, -0.8]! */}
          <ModernRobloxCharacter
            {...DAVE_PROPS}
            pose={frame >= 495 ? 'dramaticPoint' : 'talk'}
            mood="brainLoading"
            mouthOpen={0.65}
            position={[-0.2, 0, -0.4]}
            rotation={[0, 1.38, 0]}
            smoothPhysics
          />
          {/* Confused campus bystander watching from afar */}
          <ModernRobloxCharacter
            outfitPreset="casualTee"
            headwear="cap"
            primaryColor="#38bdf8"
            secondaryColor="#1e293b"
            pose="shocked"
            mood="shocked"
            position={[-3.8, 0, -3.5]}
            rotation={[0, 0.7, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 3: 2 AM Quiet Library -> Mascot Rolls In a Spinning Disco Ball & Boombox! */}
        <Sequence layout="none" from={S.s3LibraryDisco.start} durationInFrames={S.s3LibraryDisco.end - S.s3LibraryDisco.start}>
          <MidnightLibraryHall discoActive={frame >= T.discoDropFrame} />
          {frame >= T.discoDropFrame && (
            <WeatherSystem3D mode="confettiStorm" count={42} bounds={[12, 12, 10]} origin={[0, 0, 0]} />
          )}
          {/* Mascot walking in -> clean party dance when ball drops! */}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= T.discoDropFrame ? 'crowdCheer' : 'walk'}
            mood="laugh"
            mouthOpen={frame >= 956 ? 0.85 : narratorMouth * 0.4}
            autoGaitDistance={frame < T.discoDropFrame ? ((frame - S.s3LibraryDisco.start) / 60) * 1.4 : 0}
            autoGaitSpeed={frame < T.discoDropFrame ? 1.4 : 0}
            position={[0.3, 0, 0.4]}
            scale={1.06}
            smoothPhysics
          />
          {/* Stressed students at side study aisles */}
          <ModernRobloxCharacter
            {...DAVE_PROPS}
            pose={frame >= T.discoDropFrame ? 'shocked' : 'typeBlur'}
            mood={frame >= T.discoDropFrame ? 'shocked' : 'sad'}
            position={[-3.3, 0, -2.2]}
            rotation={[0, 0.9, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHAD_NERD_PROPS}
            pose={frame >= T.discoDropFrame ? 'dramaticPoint' : 'typeBlur'}
            mood="angry"
            position={[3.3, 0, -2.2]}
            rotation={[0, -0.9, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 4: Library Confrontation — Angry Nerd Chad vs Unbothered Mascot! */}
        <Sequence layout="none" from={S.s4ChadWarning.start} durationInFrames={S.s4ChadWarning.end - S.s4ChadWarning.start}>
          <MidnightLibraryHall discoActive />
          <ModernRobloxCharacter
            {...CHAD_NERD_PROPS}
            pose={frame >= 1100 ? 'dramaticPoint' : 'talk'}
            mood="angry"
            mouthOpen={chadMouth}
            position={[-1.55, 0, 0.3]}
            rotation={[0, 1.15, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="fingerGuns"
            mood="smug"
            position={[1.55, 0, 0.3]}
            rotation={[0, -1.15, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 5: Midnight Rooftop Disco Party — Zero Stress, Pure Vibes! */}
        <Sequence layout="none" from={S.s5RooftopParty.start} durationInFrames={S.s5RooftopParty.end - S.s5RooftopParty.start}>
          <RooftopDiscoParty />
          <WeatherSystem3D mode="confettiStorm" count={56} bounds={[14, 12, 10]} origin={[0, 0, 0]} />
          {/* Mascot center stage doing clean crowdCheer / fingerGuns */}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= 1365 ? 'flexDoubleBicep' : 'crowdCheer'}
            mood="laugh"
            mouthOpen={frame >= 1474 ? 0.9 : narratorMouth * 0.4}
            position={[0, 0, 0.6]}
            scale={1.08}
            smoothPhysics
          />
          {/* Lively party crowd flanking cleanly on the LED floor */}
          <ModernRobloxCharacter
            outfitPreset="summerNeon"
            headwear="headphonesQuiff"
            primaryColor="#ec4899"
            secondaryColor="#1e293b"
            pose="crowdCheer"
            mood="laugh"
            position={[-2.8, 0, -1.2]}
            rotation={[0, 0.4, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            outfitPreset="streetHoodie"
            headwear="cap"
            primaryColor="#38bdf8"
            secondaryColor="#0f172a"
            pose="wave"
            mood="happy"
            position={[2.8, 0, -1.2]}
            rotation={[0, -0.4, 0]}
            smoothPhysics
          />
          {/* Secret foreshadowing cameo: Professor subtly vibing behind the DJ booth in sunglasses! */}
          <ModernRobloxCharacter
            {...PROFESSOR_PROPS}
            headwear="glassesMessy"
            pose="crowdCheer"
            mood="laugh"
            position={[0, 0, -5.6]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 6: Exam Morning Disaster — Dave & Chad Totally Fried at Their Exam Desks! */}
        <Sequence layout="none" from={S.s6ExamDisaster.start} durationInFrames={S.s6ExamDisaster.end - S.s6ExamDisaster.start}>
          <UniversityExamHall gradeReveal={false} />
          <ModernRobloxCharacter
            {...PROFESSOR_PROPS}
            pose="smugFold"
            mood="neutral"
            position={[0, 0, -4.2]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...DAVE_PROPS}
            pose="facepalm"
            mood="brainLoading"
            position={[-3.4, 0, -0.65]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHAD_NERD_PROPS}
            pose="shocked"
            mood="shocked"
            position={[3.4, 0, -0.65]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 7: Well-Rested Mascot Struts Up the Center Aisle & Hands In All-C Exam! */}
        <Sequence layout="none" from={S.s7MascotCirclesC.start} durationInFrames={S.s7MascotCirclesC.end - S.s7MascotCirclesC.start}>
          <UniversityExamHall gradeReveal={false} />
          <ModernRobloxCharacter
            {...PROFESSOR_PROPS}
            pose="idle"
            mood="happy"
            position={[0, 0, -4.2]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= S.s7MascotCirclesC.start + 130 ? 'fingerGuns' : 'walk'}
            mood="smug"
            mouthOpen={narratorMouth * 0.4}
            autoGaitDistance={frame < S.s7MascotCirclesC.start + 130 ? s7Walk : 0}
            autoGaitSpeed={frame < S.s7MascotCirclesC.start + 130 ? 1.5 : 0}
            position={[0.3, 0, s7MascotZ]}
            rotation={[0, -0.22, 0]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...DAVE_PROPS}
            pose="facepalm"
            mood="sad"
            position={[-3.4, 0, -0.65]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHAD_NERD_PROPS}
            pose="shocked"
            mood="shocked"
            position={[3.4, 0, -0.65]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 8: THE PLOT TWIST — Professor Gives 100% A+, Puts On Matching Sunglasses & Dances! */}
        <Sequence layout="none" from={S.s8ProfessorTwist.start} durationInFrames={S.s8ProfessorTwist.end - S.s8ProfessorTwist.start}>
          <UniversityExamHall gradeReveal={frame >= T.gradeRevealFrame} />
          {frame >= T.gradeRevealFrame && (
            <WeatherSystem3D mode="confettiStorm" count={44} bounds={[12, 12, 10]} origin={[0, 0, -2]} />
          )}
          {/* Cool Professor puts on matching dark sunglasses & cheers (100% unobstructed!) */}
          <ModernRobloxCharacter
            {...PROFESSOR_PROPS}
            headwear={frame >= 2290 ? 'glassesMessy' : 'shortQuiff'}
            pose={frame >= 2290 ? 'crowdCheer' : 'fingerGuns'}
            mood="laugh"
            mouthOpen={profMouth}
            position={[frame >= 2290 ? -0.8 : 0, 0, -4.1]}
            rotation={[0, frame >= 2290 ? 0.18 : 0, 0]}
            smoothPhysics
          />
          {/* Mascot celebrating cleanly beside Professor on the right */}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= T.gradeRevealFrame ? 'flexDoubleBicep' : 'smugFold'}
            mood="laugh"
            position={[2.2, 0, -3.4]}
            rotation={[0, -0.25, 0]}
            scale={1.06}
            smoothPhysics
          />
          {/* Jaw-dropped Chad & Dave on the sides */}
          <ModernRobloxCharacter
            {...DAVE_PROPS}
            pose="shocked"
            mood="shocked"
            position={[-3.4, 0, -0.65]}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHAD_NERD_PROPS}
            pose="shocked"
            mood="shocked"
            position={[3.4, 0, -0.65]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 9: SUMMER BREAK FINALE — Mascot & Professor Vibing on Rooftop While Chad Begs for an Invite! */}
        <Sequence layout="none" from={S.s9SummerBreakFinale.start} durationInFrames={S.s9SummerBreakFinale.end - S.s9SummerBreakFinale.start}>
          <RooftopDiscoParty />
          <WeatherSystem3D mode="confettiStorm" count={60} bounds={[14, 12, 10]} origin={[0, 0, 0]} />
          {/* Mascot center dance floor */}
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= 2654 ? 'flexDoubleBicep' : 'crowdCheer'}
            mood="laugh"
            mouthOpen={frame >= 2654 ? 0.9 : 0.15}
            position={[0, 0, 0.5]}
            scale={1.1}
            smoothPhysics
          />
          {/* Cool Sunglass-Wearing Professor partying right beside him */}
          <ModernRobloxCharacter
            {...PROFESSOR_PROPS}
            headwear="glassesMessy"
            pose="crowdCheer"
            mood="laugh"
            position={[3.0, 0, -0.8]}
            rotation={[0, -0.35, 0]}
            smoothPhysics
          />
          {/* Humbled Nerd Chad begging on the left */}
          <ModernRobloxCharacter
            {...CHAD_NERD_PROPS}
            pose="bowRespect"
            mood="sad"
            position={[-3.1, 0, -0.8]}
            rotation={[0, 0.45, 0]}
            smoothPhysics
          />
        </Sequence>
      </ThreeCanvas>

      {/* ===== 2D VIRAL OVERLAYS (100% ZERO AURA!) ===== */}
      <TopStatusPill
        text="POV: EVERYONE STUDIES EXCEPT ME 🎧📚"
        startFrame={0}
        durationFrames={135}
        borderColor="#facc15"
      />
      <TopStatusPill
        text="DAVE SLEEP: 0 HOURS ☕💀"
        startFrame={355}
        durationFrames={130}
        borderColor="#ef4444"
        textColor="#fca5a5"
      />
      <LoadingBrainWheel
        startFrame={495}
        durationFrames={142}
        xPct={50}
        yPct={22}
        caption="MATH.EXE STOPPED WORKING"
      />
      <TopStatusPill
        text="STRESS: 0% • PURE VIBES 🪩"
        startFrame={1210}
        durationFrames={250}
        borderColor="#38bdf8"
        textColor="#7dd3fc"
      />
      <CctvTimestampOverlay
        cameraName="CAM-02 // EXAM HALL"
        startFrame={S.s6ExamDisaster.start}
        endFrame={1665}
      />
      <TopStatusPill
        text="MIDTERM GRADE: 100% (A+) ✅"
        startFrame={T.gradeRevealFrame}
        durationFrames={225}
        borderColor="#22c55e"
        textColor="#4ade80"
      />

      {/* Signature Golden-Emerald "ISS! ISS! ISS!" Popups */}
      {T.issHits.map((ih, idx) => (
        <IssPopup key={`iss_pop_${idx}`} startFrame={ih.frame} durationFrames={ih.duration} />
      ))}

      <SigmaEditFlash beatFrames={[305, T.discoDropFrame, 1474, T.gradeRevealFrame, 2654]} />
      <TopGradeVictoryBanner startFrame={T.victoryBannerFrame} durationFrames={90} />
      <ChromaticImpactOverlay impactFrames={allImpactFrames} />

      {/* Exact Same Viral 1-2 Word Boxless Captions */}
      <ViralCaptions lines={MIDTERMS_PARTY_LINES} maxWordsPerChunk={2} bottom="27%" />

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
