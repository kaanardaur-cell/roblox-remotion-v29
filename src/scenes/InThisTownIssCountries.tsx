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
  ISS_COUNTRIES_DURATION,
  ISS_COUNTRIES_LINES,
  ISS_COUNTRIES_TIMELINE,
} from '../timeline';
import voRmsJson from '../../public/audio/iss_countries/vo_rms.json';
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter, type ModernRobloxCharacterProps} from '../components/ModernRobloxCharacter';
import {BustlingMetroTown} from '../locations/BustlingMetroTown';
import {ModernSuburbanTown} from '../locations/ModernSuburbanTown';
import {
  AntarcticaIcebergSet3D,
  BrazilRioSet3D,
  EgyptGizaSet3D,
  FranceParisSet3D,
  ItalyRomeSet3D,
  JapanTokyoSet3D,
  TurkeyIstanbulSet3D,
} from '../locations/WorldCountries3D';
import {
  BlockyCamel3D,
  BlockyMummy3D,
  BlockyPenguin3D,
  FrenchBaguette3D,
  GiantRamenBowl3D,
  GiantSoccerBall3D,
  HandTurkishTeaGlass3D,
  ItalianVespa3D,
  JapaneseHeadband3D,
  MarasIceCreamCart3D,
  TurkishFezHat3D,
  TurkishTeaTable3D,
} from '../components/CountryProps3D';
import {StudioEnvironmentIBL} from '../lighting/StudioVisualPolish';
import {CinemaCameraRig, type CinemaShotCue} from '../camera/CinemaCameraRig';
import {CctvTimestampOverlay, SigmaEditFlash} from '../vfx/MemeEngineV11';
import {ChromaticImpactOverlay} from '../vfx/CinemaFX';
import {ViralCaptions} from '../vfx/ViralCaptionEngine';
import {WeatherSystem3D} from '../vfx/WorldVFX3D';
import {SFX_FILES} from '../audio/SFXRegistry';

export const IN_THIS_TOWN_ISS_COUNTRIES_DURATION = ISS_COUNTRIES_DURATION;

const VO_RMS = voRmsJson as Record<string, number[]>;
const T = ISS_COUNTRIES_TIMELINE;
const S = ISS_COUNTRIES_TIMELINE.scenes;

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

const CHAD_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'streetHoodie',
  headwear: 'cap',
  primaryColor: '#ef4444',
  secondaryColor: '#111827',
  accentColor: '#fde047',
  skinColor: '#F2CCA8',
};

const GRANDMA_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'cozyCardigan',
  headwear: 'grandmaBun',
  primaryColor: '#a855f7',
  secondaryColor: '#334155',
  accentColor: '#fbcfe8',
  skinColor: '#F2CCA8',
};

const JAPAN_CHEF_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'casualTee',
  headwear: 'shortQuiff',
  primaryColor: '#f8fafc',
  secondaryColor: '#18181b',
  accentColor: '#dc2626',
  skinColor: '#F2CCA8',
};

const ITALIAN_CHEF_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'mayorTux',
  headwear: 'italianChef',
  primaryColor: '#f8fafc',
  secondaryColor: '#18181b',
  accentColor: '#16a34a',
  skinColor: '#E8BC96',
};

const TURKISH_MASTER_PROPS: Partial<ModernRobloxCharacterProps> = {
  outfitPreset: 'mayorTux',
  headwear: 'none',
  primaryColor: '#b91c1c',
  secondaryColor: '#18181b',
  accentColor: '#facc15',
  skinColor: '#E8BC96',
};

function getMouthOpen(
  frame: number,
  speakerFilter?: 'narrator' | 'chad' | 'italianChef' | 'turkishChef',
): number {
  for (const line of ISS_COUNTRIES_LINES) {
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
  for (const line of ISS_COUNTRIES_LINES) {
    if (frame >= line.startFrame - 3 && frame <= line.endFrame + 3) return true;
  }
  return false;
}

/** Crisp Vector Country Flag Pill (renders actual vivid flags on Windows/Chromium!) */
const MiniFlagBadge: React.FC<{code: string}> = ({code}) => {
  const base: React.CSSProperties = {
    width: 36,
    height: 24,
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
    flexShrink: 0,
    border: '1.5px solid rgba(255,255,255,0.45)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };
  if (code === 'JP') {
    return (
      <div style={{...base, background: '#ffffff'}}>
        <div style={{width: 13, height: 13, borderRadius: '50%', background: '#dc2626'}} />
      </div>
    );
  }
  if (code === 'IT') {
    return (
      <div style={{...base, background: 'linear-gradient(90deg, #16a34a 0 33.3%, #ffffff 33.3% 66.6%, #dc2626 66.6% 100%)'}} />
    );
  }
  if (code === 'EG') {
    return (
      <div style={{...base, background: 'linear-gradient(180deg, #dc2626 0 33.3%, #ffffff 33.3% 66.6%, #18181b 66.6% 100%)'}}>
        <div style={{width: 6, height: 6, borderRadius: '50%', background: '#d97706'}} />
      </div>
    );
  }
  if (code === 'BR') {
    return (
      <div style={{...base, background: '#16a34a'}}>
        <div style={{width: 16, height: 16, background: '#facc15', transform: 'rotate(45deg)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: 8, height: 8, borderRadius: '50%', background: '#1d4ed8'}} />
        </div>
      </div>
    );
  }
  if (code === 'FR') {
    return (
      <div style={{...base, background: 'linear-gradient(90deg, #1d4ed8 0 33.3%, #ffffff 33.3% 66.6%, #dc2626 66.6% 100%)'}} />
    );
  }
  if (code === 'TR') {
    return (
      <div style={{...base, background: '#dc2626'}}>
        <div style={{width: 12, height: 12, borderRadius: '50%', background: '#ffffff', position: 'relative', left: -3}} />
        <div style={{width: 9, height: 9, borderRadius: '50%', background: '#dc2626', position: 'absolute', left: 12}} />
        <div style={{color: '#ffffff', fontSize: 10, fontWeight: 900, position: 'absolute', right: 6}}>★</div>
      </div>
    );
  }
  if (code === 'AQ') {
    return (
      <div style={{...base, background: '#0284c7'}}>
        <div style={{width: 14, height: 11, borderRadius: '45% 55% 40% 60%', background: '#f8fafc'}} />
      </div>
    );
  }
  return (
    <div style={{...base, background: '#1d4ed8'}}>
      <div style={{width: 16, height: 16, borderRadius: '50%', background: '#22c55e'}} />
    </div>
  );
};

/** Crisp Passport Country Stamp Pill at Top Safe Margin */
const CountryStampBadge: React.FC<{
  code: string;
  country: string;
  startFrame: number;
  endFrame: number;
  accentColor: string;
}> = ({code, country, startFrame, endFrame, accentColor}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const local = frame - startFrame;
  const dur = endFrame - startFrame;
  const pop = spring({frame: local, fps, config: {damping: 11, stiffness: 280}});
  const fade = interpolate(local, [Math.max(1, dur - 8), dur], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 100,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 70,
        opacity: fade,
        transform: `scale(${0.65 + pop * 0.35})`,
      }}
    >
      <div
        style={{
          background: 'rgba(9, 13, 24, 0.90)',
          border: `3.5px solid ${accentColor}`,
          color: '#ffffff',
          padding: '12px 30px',
          borderRadius: 999,
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontWeight: 900,
          fontSize: 30,
          letterSpacing: 1.2,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          boxShadow: `0 10px 28px rgba(0,0,0,0.5), 0 0 18px ${accentColor}55`,
        }}
      >
        <MiniFlagBadge code={code} />
        <span>{country}</span>
      </div>
    </div>
  );
};

/** Signature Channel "ISS!" Teleport Comic Slam */
const IssSlamPopup: React.FC<{
  label: string;
  startFrame: number;
  durationFrames: number;
}> = ({label, startFrame, durationFrames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0 || local >= durationFrames) return null;

  const pop = spring({frame: local, fps, config: {damping: 9, stiffness: 310, mass: 0.55}});
  const fade = interpolate(local, [durationFrames - 6, durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: '20%',
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 74,
        opacity: fade,
        transform: `scale(${0.45 + pop * 0.7}) rotate(-6deg)`,
      }}
    >
      <div
        style={{
          fontFamily: '"Arial Black", "Montserrat", sans-serif',
          fontWeight: 900,
          fontSize: label.length > 8 ? 88 : 108,
          color: '#fde047',
          letterSpacing: 3,
          WebkitTextStroke: '5px #09090b',
          textShadow: '0 10px 28px rgba(0,0,0,0.68), 0 0 24px rgba(250,204,21,0.55)',
        }}
      >
        {label}
      </div>
    </div>
  );
};

/** Glowing Cyan-Gold Teleport Portal Ring under feet */
const TeleportRing3D: React.FC<{position: [number, number, number]; progress: number}> = ({
  position,
  progress,
}) => (
  <group position={position}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08 + progress * 2.4, 0]}>
      <torusGeometry args={[1.25 + progress * 0.65, 0.12, 10, 24]} />
      <meshStandardMaterial
        color="#22d3ee"
        emissive="#38bdf8"
        emissiveIntensity={1.8}
        transparent
        opacity={Math.max(0, 1 - progress * 0.85)}
      />
    </mesh>
  </group>
);

export const InThisTownIssCountries: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  // Dynamic positions (100% deterministic)
  // Italy: Angry Italian chef chasing Toby across x = -5 -> +5.5
  const italyRunProg = interpolate(frame, [810, S.s4ItalyLand.end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const tobyRunX = interpolate(italyRunProg, [0, 1], [-1.0, 5.6]);
  const chefRunX = tobyRunX - 4.0;

  // Egypt: Mummy creeping closer to panicked Chad
  const mummyZ = interpolate(frame, [S.s5EgyptLand.start, S.s5EgyptLand.end], [-4.8, -0.8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Brazil: Soccer ball juggle bounce
  const ballBounce = Math.abs(Math.sin(Math.max(0, frame - S.s6BrazilLand.start) * 0.22)) * 2.2;

  // Mascot walking calmly before Chad grabs him
  const mascotWalkZ = interpolate(frame, [S.s7MascotAmbush.start, 1710], [2.5, 0.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 22 DISTINCT VIRAL CAMERA ANGLES — ZERO CONSECUTIVE PRESET REPEATS!
  const cameraShots = useMemo<CinemaShotCue[]>(
    () => [
      // Beat 1: Hook craneReveal over bustling town
      {
        startFrame: S.s1Hook.start,
        endFrame: S.s1Hook.end,
        preset: 'craneReveal',
        target: [0, 2.6, 0],
        distanceScale: 1.08,
        yawOffset: 0.16,
      },
      // Beat 2: Exact "except me." 0.50s freeze zoom (clean full torso & tousled hair framing!)
      {
        startFrame: S.s2ExceptMe.start,
        endFrame: S.s2ExceptMe.end,
        preset: 'modernFraming',
        target: [0, 2.75, 0],
        distanceScale: 1.06,
        yawOffset: 0.0,
      },
      // Beat 3A: Dave whispers ISS! (modernFraming)
      {
        startFrame: S.s3JapanSetup.start,
        endFrame: S.s3JapanSetup.end,
        preset: 'modernFraming',
        target: [0, 2.7, 0],
        distanceScale: 0.9,
        yawOffset: -0.14,
      },
      // Beat 3B: JAPAN Torii Gate + Sakura + Giant Ramen reveal (wide modernFraming -> snapZoomTriple)
      {
        startFrame: S.s3JapanLand.start,
        endFrame: 555,
        preset: 'modernFraming',
        target: [0.3, 2.9, -0.5],
        distanceScale: 1.38,
        yawOffset: -0.14,
        frameTargets: [
          {pos: [-1.8, 2.7, 0], width: 2.6, height: 5.2},
          {pos: [2.2, 2.7, -0.4], width: 2.6, height: 5.2},
        ],
      },
      {
        startFrame: 555,
        endFrame: S.s3JapanLand.end,
        preset: 'snapZoomTriple',
        target: [0.2, 2.5, 0.2],
        distanceScale: 1.18,
        yawOffset: 0.1,
        frameTargets: [
          {pos: [-1.6, 2.5, 0], width: 2.4, height: 5.0},
          {pos: [2.0, 2.5, -0.2], width: 2.4, height: 5.0},
        ],
      },
      // Beat 4A: Toby sneezes ISS! (fisheyeCloseUp)
      {
        startFrame: S.s4ItalySetup.start,
        endFrame: S.s4ItalySetup.end,
        preset: 'fisheyeCloseUp',
        target: [0, 2.9, 0],
        distanceScale: 0.84,
        yawOffset: 0.08,
      },
      // Beat 4B: ITALY Colosseum & Vespa peek -> Chef chase (peekingCorner -> trackingSideScroll)
      {
        startFrame: S.s4ItalyLand.start,
        endFrame: 815,
        preset: 'peekingCorner',
        target: [0.3, 2.7, -0.5],
        distanceScale: 1.28,
        yawOffset: 0.16,
        frameTargets: [
          {pos: [-1.4, 2.6, 0], width: 2.6, height: 5.0},
          {pos: [2.0, 2.8, -0.4], width: 2.6, height: 5.6},
        ],
      },
      {
        startFrame: 815,
        endFrame: S.s4ItalyLand.end,
        preset: 'trackingSideScroll',
        target: [tobyRunX - 1.5, 2.6, 0],
        distanceScale: 1.18,
        yawOffset: 0.04,
        frameTargets: [
          {pos: [tobyRunX, 2.5, 0], width: 2.2, height: 4.8},
          {pos: [chefRunX, 2.6, 0], width: 2.4, height: 4.8},
        ],
      },
      // Beat 5A: Chad flexes trying for Paris (modernFraming)
      {
        startFrame: S.s5EgyptSetup.start,
        endFrame: S.s5EgyptSetup.end,
        preset: 'modernFraming',
        target: [0, 2.8, 0],
        distanceScale: 0.9,
        yawOffset: -0.15,
      },
      // Beat 5B: EGYPT Pyramids + Camel + Mummy (dutchAngleTension -> fisheyeCloseUp)
      {
        startFrame: S.s5EgyptLand.start,
        endFrame: 1245,
        preset: 'dutchAngleTension',
        target: [0, 2.7, -1.2],
        distanceScale: 1.18,
        yawOffset: -0.18,
        frameTargets: [
          {pos: [-2.6, 2.6, 0], width: 2.4, height: 4.8},
          {pos: [2.4, 2.6, -1.2], width: 3.0, height: 4.8},
        ],
      },
      {
        startFrame: 1245,
        endFrame: S.s5EgyptLand.end,
        preset: 'fisheyeCloseUp',
        target: [0.3, 2.8, 0.2],
        distanceScale: 0.94,
        yawOffset: 0.14,
      },
      // Beat 6A: Grandma Rose accidentally says it (lowAngleHero)
      {
        startFrame: S.s6BrazilSetup.start,
        endFrame: S.s6BrazilSetup.end,
        preset: 'lowAngleHero',
        target: [0, 2.7, 0],
        distanceScale: 0.92,
        yawOffset: 0.14,
      },
      // Beat 6B: BRAZIL Copacabana Beach + Christ the Redeemer (front-facing craneReveal so Grandma's face & Christ the Redeemer BOTH shine!)
      {
        startFrame: S.s6BrazilLand.start,
        endFrame: S.s6BrazilLand.end,
        preset: 'craneReveal',
        target: [0.3, 3.0, -0.5],
        distanceScale: 1.28,
        yawOffset: -0.12,
        frameTargets: [
          {pos: [-1.2, 2.6, 0], width: 2.4, height: 5.0},
          {pos: [1.8, 2.4, 0.4], width: 2.0, height: 4.5},
        ],
      },
      // Beat 7A: Mascot home walk -> Chad grabs coat (dollyZoom -> dialoguePingPong)
      {
        startFrame: S.s7MascotAmbush.start,
        endFrame: 1710,
        preset: 'dollyZoom',
        target: [0, 2.7, mascotWalkZ],
        distanceScale: 0.96,
        yawOffset: -0.14,
      },
      {
        startFrame: 1710,
        endFrame: S.s7MascotAmbush.end,
        preset: 'dialoguePingPong',
        target: [0, 2.8, 0],
        distanceScale: 0.96,
        yawOffset: 0.16,
        frameTargets: [
          {pos: [-1.6, 2.7, 0], width: 2.2, height: 4.8},
          {pos: [1.6, 2.7, 0], width: 2.2, height: 4.8},
        ],
      },
      // Beat 7B: FRANCE Paris Eiffel Tower + Baguettes (whipPanCut -> modernFraming)
      {
        startFrame: S.s7FranceLand.start,
        endFrame: S.s7FranceLand.end,
        preset: 'whipPanCut',
        target: [0, 3.0, -0.6],
        distanceScale: 1.14,
        yawOffset: 0.12,
        frameTargets: [
          {pos: [-1.8, 2.8, 0], width: 2.2, height: 4.8},
          {pos: [1.8, 2.8, 0], width: 2.2, height: 4.8},
        ],
      },
      // Beat 8A: Chad panics in Paris (crashZoom)
      {
        startFrame: S.s8TurkeySetup.start,
        endFrame: S.s8TurkeySetup.end,
        preset: 'crashZoom',
        target: [-1.8, 2.9, 0],
        distanceScale: 0.86,
        yawOffset: -0.1,
      },
      // Beat 8B: TURKEY ISTANBUL! Galata + Blue Mosque + Cappadocia Balloons -> Maraş Dondurma Trick -> Turkish Çay!
      {
        startFrame: S.s8TurkeyLand.start,
        endFrame: 2248,
        preset: 'wormEyeSkyline',
        target: [0, 4.4, -3.5],
        distanceScale: 1.18,
        yawOffset: 0.06,
      },
      {
        startFrame: 2248,
        endFrame: 2450,
        preset: 'snapZoomTriple',
        target: [-1.75, 2.85, -0.5],
        distanceScale: 1.12,
        yawOffset: -0.18,
        frameTargets: [
          {pos: [-3.3, 2.7, 0.6], width: 2.3, height: 5.0},
          {pos: [-0.3, 3.0, -1.5], width: 3.6, height: 5.8},
        ],
      },
      {
        startFrame: 2450,
        endFrame: S.s8TurkeyLand.end,
        preset: 'modernFraming',
        target: [1.4, 2.6, 0.6],
        distanceScale: 1.12,
        yawOffset: 0.14,
        frameTargets: [
          {pos: [-2.2, 2.6, 0.2], width: 2.6, height: 4.8},
          {pos: [3.2, 2.6, 0.8], width: 2.6, height: 4.8},
        ],
      },
      // Beat 9: Chad spams ISS! -> Rapid 0.35s World Glitch Montage (handheldChaos)
      {
        startFrame: S.s9SpamSetup.start,
        endFrame: S.s9GlitchMontage.end,
        preset: 'handheldChaos',
        target: [0, 2.7, 0],
        distanceScale: 0.96,
        yawOffset: 0.18,
      },
      // Beat 10: ANTARCTICA — DEAD SILENCE Iceberg + 4 Staring Penguins (securityCctv -> dollyZoom)
      {
        startFrame: S.s10Antarctica.start,
        endFrame: 2925,
        preset: 'securityCctv',
        target: [0, 2.2, -0.4],
        distanceScale: 1.16,
        yawOffset: 0.15,
      },
      {
        startFrame: 2925,
        endFrame: S.s10Antarctica.end,
        preset: 'dollyZoom',
        target: [0, 2.5, -0.2],
        distanceScale: 0.98,
        yawOffset: -0.08,
        frameTargets: [
          {pos: [-2.8, 1.5, 0.8], width: 2.0, height: 3.0},
          {pos: [0, 2.6, -0.4], width: 2.2, height: 4.8},
          {pos: [2.8, 1.5, 0.8], width: 2.0, height: 3.0},
        ],
      },
      // Beat 11: SUNSET ISTANBUL FINALE — Mascot Sipping Turkish Çay + Deadpan Wink (overheadGodSpin -> crashZoom)
      {
        startFrame: S.s11IstanbulFinale.start,
        endFrame: 3175,
        preset: 'overheadGodSpin',
        target: [0, 2.8, 0.2],
        distanceScale: 1.08,
        yawOffset: 0.1,
      },
      {
        startFrame: 3175,
        endFrame: T.winkFrame,
        preset: 'modernFraming',
        target: [0.3, 2.9, 0.4],
        distanceScale: 1.05,
        yawOffset: -0.08,
      },
      {
        startFrame: T.winkFrame,
        endFrame: S.s11IstanbulFinale.end,
        preset: 'modernFraming',
        target: [0.2, 3.0, 0.4],
        distanceScale: 0.94,
        yawOffset: 0.0,
      },
    ],
    [tobyRunX, chefRunX, mascotWalkZ],
  );

  // Smooth BGM Sidechain Ducking + 2 Hard Silence Drops!
  const bgmVolume = (f: number) => {
    // Hard silence drop #2: Antarctica Penguin Stare (100% DEAD SILENCE!)
    if (f >= T.recordScratchFrame && f < T.silenceEndFrame) return 0;
    // Hard duck #1: "except me." 0.50s freeze zoom
    if (f >= T.exceptMeZoomFrame && f < T.exceptMeZoomFrame + 30) return 0.025;
    // Duck cleanly on every ISS! trigger
    for (const trig of T.issTriggers) {
      if (f >= trig.frame - 2 && f <= trig.frame + trig.duration) return 0.04;
    }
    if (f >= T.fadeOutStartFrame) {
      return interpolate(f, [T.fadeOutStartFrame, T.durationFrames], [0.16, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    }
    return isSpeaking(f) ? 0.13 : 0.24;
  };

  // Lip-sync RMS
  const chadMouth = getMouthOpen(frame, 'chad');
  const italianMouth = getMouthOpen(frame, 'italianChef');
  const turkishMouth = getMouthOpen(frame, 'turkishChef');
  const mascotMouth = getMouthOpen(frame, 'narrator') * 0.45;

  const fadeToBlack = interpolate(frame, [T.fadeOutStartFrame, T.durationFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Dynamic sky color matching each country!
  const skyColor = useMemo(() => {
    if (frame >= S.s11IstanbulFinale.start) return '#fb923c'; // Istanbul Golden Sunset
    if (frame >= S.s10Antarctica.start) return '#bae6fd'; // Antarctica Polar Sky
    if (frame >= S.s9GlitchMontage.start) {
      const idx = Math.floor((frame - S.s9GlitchMontage.start) / 20) % 4;
      return ['#fbcfe8', '#7dd3fc', '#fde68a', '#38bdf8'][idx];
    }
    if (frame >= S.s8TurkeyLand.start) return '#fb923c'; // Istanbul Sunset
    if (frame >= S.s7FranceLand.start) return '#4c1d95'; // Twilight Paris Lavender-Indigo
    if (frame >= S.s6BrazilLand.start && frame < S.s7MascotAmbush.start) return '#38bdf8'; // Rio Tropical Sky
    if (frame >= S.s5EgyptLand.start && frame < S.s6BrazilSetup.start) return '#fde68a'; // Egypt Desert Sun
    if (frame >= S.s4ItalyLand.start && frame < S.s5EgyptSetup.start) return '#7dd3fc'; // Rome Mediterranean Sky
    if (frame >= S.s3JapanLand.start && frame < S.s4ItalySetup.start) return '#fbcfe8'; // Sakura Pink Sky
    return '#38bdf8';
  }, [frame]);

  const iblPreset =
    frame >= S.s7FranceLand.start && frame < S.s8TurkeyLand.start
      ? 'neonNight'
      : frame >= S.s8TurkeyLand.start && frame < S.s10Antarctica.start
        ? 'sunsetWarm'
        : frame >= S.s11IstanbulFinale.start
          ? 'sunsetWarm'
          : 'dayStudio';

  // Which country is active during the rapid-fire glitch montage (2747..2827)
  const glitchIdx = Math.min(3, Math.max(0, Math.floor((frame - S.s9GlitchMontage.start) / 20)));

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      {/* ===== AUDIO MIX: BGM + ZERO-DRIFT VO + SIGNATURE ISS! + CULTURAL MEME SFX ===== */}
      <Audio src={staticFile('audio/gf_goggins/bgm_dreamcore.mp3')} volume={bgmVolume} loop />

      {/* All 22 ffprobe-synced voiceover tracks */}
      {ISS_COUNTRIES_LINES.map((line) => (
        <Sequence
          key={line.id}
          from={line.startFrame}
          durationInFrames={Math.max(10, line.endFrame - line.startFrame + 6)}
        >
          <Audio src={staticFile(line.file)} volume={1.0} />
        </Sequence>
      ))}

      {/* Every ISS! Teleport Audio Trigger */}
      {T.issTriggers.map((trig) => (
        <Sequence key={trig.id} from={trig.frame} durationInFrames={trig.duration + 10}>
          <Audio src={staticFile(SFX_FILES[trig.sfx].src)} volume={0.94} />
        </Sequence>
      ))}

      {/* Teleport Anime Flash Zing + subtle tactile whoosh on every country jump */}
      {[430, 726, 1145, 1436, 1832, 2072, 2767, 2787, 2807].map((tf, i) => (
        <React.Fragment key={`flash_sfx_${i}`}>
          <Sequence from={tf} durationInFrames={30}>
            <Audio src={staticFile(SFX_FILES.v11AnimeFlash.src)} volume={0.72} />
          </Sequence>
          {i < 6 && (
            <Sequence from={tf} durationInFrames={36}>
              <Audio src={staticFile(SFX_FILES.airplaneWhoosh.src)} volume={0.34} />
            </Sequence>
          )}
        </React.Fragment>
      ))}

      {/* Beat 2: "except me." 0.50s freeze -> VINE BOOM */}
      <Sequence from={T.exceptMeZoomFrame} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.92} />
      </Sequence>

      {/* Beat 3: Japan Giant Ramen slurp + Rizz */}
      <Sequence from={560} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.slurp.src)} volume={0.78} />
      </Sequence>
      <Sequence from={600} durationInFrames={65}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.62} />
      </Sequence>

      {/* Beat 4: Italy spaghetti snap + Goofy Bongo chase + Klaxon */}
      <Sequence from={795} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.78} />
      </Sequence>
      <Sequence from={825} durationInFrames={90}>
        <Audio src={staticFile(SFX_FILES.v11GoofyBongo.src)} volume={0.68} />
      </Sequence>
      <Sequence from={890} durationInFrames={45}>
        <Audio src={staticFile(SFX_FILES.v11EmergencyKlaxon.src)} volume={0.55} />
      </Sequence>

      {/* Beat 5: Egypt camel bonk + sad boowomp */}
      <Sequence from={1195} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.74} />
      </Sequence>
      <Sequence from={1250} durationInFrames={62}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.76} />
      </Sequence>

      {/* Beat 6: Brazil soccer ball bounces + crowd gasp */}
      <Sequence from={1465} durationInFrames={32}>
        <Audio src={staticFile(SFX_FILES.boing.src)} volume={0.7} />
      </Sequence>
      <Sequence from={1505} durationInFrames={32}>
        <Audio src={staticFile(SFX_FILES.boing.src)} volume={0.7} />
      </Sequence>
      <Sequence from={1515} durationInFrames={52}>
        <Audio src={staticFile(SFX_FILES.v11CrowdGasp.src)} volume={0.62} />
      </Sequence>

      {/* Beat 7: France Paris arrival boom */}
      <Sequence from={1834} durationInFrames={55}>
        <Audio src={staticFile(SFX_FILES.v11VineBoom.src)} volume={0.85} />
      </Sequence>

      {/* Beat 8: Turkey Istanbul — Maraş Ice Cream 3x Trick (Boing + Bonk + Error) + Turkish Tea Rizz! */}
      <Sequence from={2285} durationInFrames={34}>
        <Audio src={staticFile(SFX_FILES.boing.src)} volume={0.74} />
      </Sequence>
      <Sequence from={2345} durationInFrames={34}>
        <Audio src={staticFile(SFX_FILES.v11CartoonBonk.src)} volume={0.76} />
      </Sequence>
      <Sequence from={2405} durationInFrames={40}>
        <Audio src={staticFile(SFX_FILES.v11WindowsError.src)} volume={0.78} />
      </Sequence>
      <Sequence from={2470} durationInFrames={68}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.72} />
      </Sequence>
      <Sequence from={2500} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.slurp.src)} volume={0.68} />
      </Sequence>

      {/* Beat 9: Glitch montage dramatic riser */}
      <Sequence from={2740} durationInFrames={70}>
        <Audio src={staticFile(SFX_FILES.v11DramaticRiser.src)} volume={0.76} />
      </Sequence>

      {/* Beat 10: ANTARCTICA Record Scratch -> DEAD SILENCE -> Boowomp + Tiny Penguin Squeak! */}
      <Sequence from={T.recordScratchFrame} durationInFrames={42}>
        <Audio src={staticFile(SFX_FILES.v11RecordScratch.src)} volume={0.88} />
      </Sequence>
      <Sequence from={2960} durationInFrames={65}>
        <Audio src={staticFile(SFX_FILES.v11Boowomp.src)} volume={0.82} />
      </Sequence>
      <Sequence from={3010} durationInFrames={28}>
        <Audio src={staticFile(SFX_FILES.squeak.src)} volume={0.78} />
      </Sequence>

      {/* Beat 11: Istanbul Sunset Finale Rizz + Wink Ding */}
      <Sequence from={3044} durationInFrames={70}>
        <Audio src={staticFile(SFX_FILES.v11RizzChord.src)} volume={0.7} />
      </Sequence>
      <Sequence from={T.winkFrame} durationInFrames={36}>
        <Audio src={staticFile(SFX_FILES.winkDing.src)} volume={0.88} />
      </Sequence>

      {/* ===== 3D WORLD ===== */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 46, near: 0.03, far: 2500, position: [0, 3.6, 12]}}
      >
        <color attach="background" args={[skyColor]} />
        <StudioEnvironmentIBL preset={iblPreset} />
        <CinemaCameraRig shots={cameraShots} impactFrames={[...T.flashFrames]} />

        {/* SCENE 1: TOWN HOOK */}
        <Sequence layout="none" from={S.s1Hook.start} durationInFrames={S.s1Hook.end - S.s1Hook.start}>
          <BustlingMetroTown mood="day" showTraffic />
          <ModernRobloxCharacter {...DAVE_PROPS} pose="crowdCheer" mood="laugh" position={[-2.8, 0, -0.5]} smoothPhysics />
          <ModernRobloxCharacter {...TOBY_PROPS} pose="fingerGuns" mood="happy" position={[2.8, 0, -0.8]} smoothPhysics />
          <ModernRobloxCharacter {...CHAD_PROPS} pose="flexDoubleBicep" mood="smug" position={[0, 0, -2.5]} smoothPhysics />
          {frame >= 93 && (
            <TeleportRing3D position={[0, 0, -2.5]} progress={Math.min(1, (frame - 93) / 30)} />
          )}
        </Sequence>

        {/* SCENE 2: "EXCEPT ME." 0.50s FREEZE ZOOM */}
        <Sequence layout="none" from={S.s2ExceptMe.start} durationInFrames={S.s2ExceptMe.end - S.s2ExceptMe.start}>
          <BustlingMetroTown mood="day" showTraffic={false} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= T.exceptMeZoomFrame ? 'fingerGuns' : 'smugFold'}
            mood={frame >= T.exceptMeZoomFrame ? 'smug' : 'chill'}
            mouthOpen={mascotMouth}
            position={[0, 0, 0]}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 3A: DAVE WHISPERS ISS! */}
        <Sequence layout="none" from={S.s3JapanSetup.start} durationInFrames={S.s3JapanSetup.end - S.s3JapanSetup.start}>
          <ModernSuburbanTown mood="day" />
          <ModernRobloxCharacter {...DAVE_PROPS} pose="talk" mood="smug" position={[0, 0, 0]} smoothPhysics />
          {frame >= 410 && (
            <TeleportRing3D position={[0, 0, 0]} progress={Math.min(1, (frame - 410) / 20)} />
          )}
        </Sequence>

        {/* SCENE 3B: 🇯🇵 JAPAN — Tokyo Torii Gate, Sakura Petals & Giant Ramen! */}
        <Sequence layout="none" from={S.s3JapanLand.start} durationInFrames={S.s3JapanLand.end - S.s3JapanLand.start}>
          <JapanTokyoSet3D />
          <WeatherSystem3D mode="sakuraPetals" count={48} bounds={[16, 12, 12]} origin={[0, 0, -2]} />
          <ModernRobloxCharacter
            {...DAVE_PROPS}
            pose="crowdCheer"
            mood="laugh"
            position={[-1.4, 0, 0]}
            rotation={[0, 0.35, 0]}
            smoothPhysics
          />
          <GiantRamenBowl3D position={[0.2, 0, 0.85]} frame={frame} scale={1.08} />
          <ModernRobloxCharacter
            {...JAPAN_CHEF_PROPS}
            pose="bowRespect"
            mood="happy"
            position={[2.2, 0, -0.4]}
            rotation={[0, -0.45, 0]}
            boneProps={{headTop: <JapaneseHeadband3D position={[0, -0.36, 0]} />}}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 4A: TOBY SNEEZES ISS! */}
        <Sequence layout="none" from={S.s4ItalySetup.start} durationInFrames={S.s4ItalySetup.end - S.s4ItalySetup.start}>
          <ModernSuburbanTown mood="day" />
          <ModernRobloxCharacter {...TOBY_PROPS} pose="shocked" mood="shocked" position={[0, 0, 0]} smoothPhysics />
          {frame >= 705 && (
            <TeleportRing3D position={[0, 0, 0]} progress={Math.min(1, (frame - 705) / 21)} />
          )}
        </Sequence>

        {/* SCENE 4B: 🇮🇹 ITALY — Colosseum, Vespa & Angry Italian Chef Chasing Toby! */}
        <Sequence layout="none" from={S.s4ItalyLand.start} durationInFrames={S.s4ItalyLand.end - S.s4ItalyLand.start}>
          <ItalyRomeSet3D />
          <ItalianVespa3D position={[4.5, 0, -3.5]} rotation={[0, -0.55, 0]} scale={1.15} />
          {frame < 815 ? (
            <>
              <ModernRobloxCharacter
                {...TOBY_PROPS}
                pose="shocked"
                mood="shocked"
                position={[-1.4, 0, 0]}
                rotation={[0, 0.3, 0]}
                smoothPhysics
              />
              {/* Snapped yellow dry spaghetti sticks in front of Toby */}
              <mesh position={[-1.1, 2.55, 0.85]} rotation={[0, 0, 0.45]}>
                <boxGeometry args={[0.95, 0.08, 0.08]} />
                <meshStandardMaterial color="#facc15" />
              </mesh>
              <mesh position={[-1.7, 2.55, 0.85]} rotation={[0, 0, -0.45]}>
                <boxGeometry args={[0.95, 0.08, 0.08]} />
                <meshStandardMaterial color="#facc15" />
              </mesh>
              <ModernRobloxCharacter
                {...ITALIAN_CHEF_PROPS}
                pose="dramaticPoint"
                mood="angry"
                mouthOpen={italianMouth}
                position={[2.0, 0, -0.4]}
                rotation={[0, -0.45, 0]}
                smoothPhysics
              />
            </>
          ) : (
            <>
              <ModernRobloxCharacter
                {...TOBY_PROPS}
                pose="run"
                mood="shocked"
                position={[tobyRunX, 0, 0]}
                rotation={[0, Math.PI / 2, 0]}
                smoothPhysics
              />
              <ModernRobloxCharacter
                {...ITALIAN_CHEF_PROPS}
                pose="chaseSwingTool"
                mood="angry"
                mouthOpen={italianMouth}
                position={[chefRunX, 0, 0]}
                rotation={[0, Math.PI / 2, 0]}
                smoothPhysics
              />
            </>
          )}
        </Sequence>

        {/* SCENE 5A: CHAD TRIES TO TELEPORT TO PARIS */}
        <Sequence layout="none" from={S.s5EgyptSetup.start} durationInFrames={S.s5EgyptSetup.end - S.s5EgyptSetup.start}>
          <BustlingMetroTown mood="day" showTraffic={false} />
          <ModernRobloxCharacter {...CHAD_PROPS} pose="flexDoubleBicep" mood="smug" position={[0, 0, 0]} smoothPhysics />
          {frame >= 1113 && (
            <TeleportRing3D position={[0, 0, 0]} progress={Math.min(1, (frame - 1113) / 32)} />
          )}
        </Sequence>

        {/* SCENE 5B: 🇪🇬 EGYPT — 3 Pyramids, Sphinx, Goofy Camel & Mummy! */}
        <Sequence layout="none" from={S.s5EgyptLand.start} durationInFrames={S.s5EgyptLand.end - S.s5EgyptLand.start}>
          <EgyptGizaSet3D />
          <ModernRobloxCharacter
            {...CHAD_PROPS}
            pose="shocked"
            mood="shocked"
            position={[-2.9, 0, 0.6]}
            rotation={[0, 0.35, 0]}
            smoothPhysics
          />
          <BlockyCamel3D position={[3.2, 0, -1.7]} rotation={[0, -0.72, 0]} frame={frame} scale={1.12} />
          <BlockyMummy3D position={[-0.25, 0, mummyZ + 1.4]} rotation={[0, -0.25, 0]} frame={frame} scale={1.04} />
        </Sequence>

        {/* SCENE 6A: GRANDMA ROSE ACCIDENTALLY SAYS IT */}
        <Sequence layout="none" from={S.s6BrazilSetup.start} durationInFrames={S.s6BrazilSetup.end - S.s6BrazilSetup.start}>
          <ModernSuburbanTown mood="day" />
          <ModernRobloxCharacter {...GRANDMA_PROPS} pose="shocked" mood="happy" position={[0, 0, 0]} smoothPhysics />
          {frame >= 1416 && (
            <TeleportRing3D position={[0, 0, 0]} progress={Math.min(1, (frame - 1416) / 20)} />
          )}
        </Sequence>

        {/* SCENE 6B: 🇧🇷 BRAZIL — Copacabana Beach, Christ the Redeemer & Soccer Juggle! */}
        <Sequence layout="none" from={S.s6BrazilLand.start} durationInFrames={S.s6BrazilLand.end - S.s6BrazilLand.start}>
          <BrazilRioSet3D />
          <ModernRobloxCharacter
            {...GRANDMA_PROPS}
            pose="crowdCheer"
            mood="laugh"
            position={[-0.8, 0, 0]}
            rotation={[0, 0.2, 0]}
            smoothPhysics
          />
          <GiantSoccerBall3D position={[1.55, 0.8 + ballBounce, 0.45]} frame={frame} scale={1.08} />
        </Sequence>

        {/* SCENE 7A: MASCOT CALM HOME WALK -> CHAD GRABS COAT & YELLS ISS! ISS! ISS! */}
        <Sequence layout="none" from={S.s7MascotAmbush.start} durationInFrames={S.s7MascotAmbush.end - S.s7MascotAmbush.start}>
          <ModernSuburbanTown mood="day" />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= 1710 ? 'shocked' : 'walk'}
            mood={frame >= 1710 ? 'shocked' : 'chill'}
            position={[frame >= 1710 ? 1.5 : 0, 0, mascotWalkZ]}
            rotation={[0, frame >= 1710 ? -0.35 : 0, 0]}
            autoGaitDistance={Math.abs(mascotWalkZ - 2.5)}
            smoothPhysics
          />
          {frame >= 1700 && (
            <ModernRobloxCharacter
              {...CHAD_PROPS}
              pose="dramaticPoint"
              mood="laugh"
              mouthOpen={chadMouth}
              position={[-1.5, 0, 0]}
              rotation={[0, 0.45, 0]}
              smoothPhysics
            />
          )}
          {frame >= 1800 && (
            <TeleportRing3D position={[0, 0, 0]} progress={Math.min(1, (frame - 1800) / 32)} />
          )}
        </Sequence>

        {/* SCENE 7B + 8A: 🇫🇷 FRANCE — Twilight Paris, Eiffel Tower & Giant Baguettes! */}
        <Sequence layout="none" from={S.s7FranceLand.start} durationInFrames={S.s8TurkeySetup.end - S.s7FranceLand.start}>
          <FranceParisSet3D />
          <ModernRobloxCharacter
            {...CHAD_PROPS}
            pose={frame >= S.s8TurkeySetup.start ? 'shocked' : 'holdTrayWaiter'}
            mood={frame >= S.s8TurkeySetup.start ? 'shocked' : 'laugh'}
            position={[-1.9, 0, 0]}
            rotation={[0, 0.22, 0]}
            rightHandGrip="carryUnderArm"
            boneProps={{rightHand: <FrenchBaguette3D scale={0.85} />}}
            smoothPhysics
          />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="holdTrayWaiter"
            mood="chill"
            position={[1.9, 0, 0]}
            rotation={[0, -0.22, 0]}
            rightHandGrip="carryUnderArm"
            boneProps={{rightHand: <FrenchBaguette3D scale={0.85} />}}
            smoothPhysics
          />
          {frame >= 2049 && (
            <TeleportRing3D position={[0, 0, 0]} progress={Math.min(1, (frame - 2049) / 23)} />
          )}
        </Sequence>

        {/* SCENE 8B + 9A: 🇹🇷 TURKEY ISTANBUL — Galata Tower, Blue Mosque, Cappadocia Balloons, Maraş Dondurma & Turkish Tea! */}
        <Sequence layout="none" from={S.s8TurkeyLand.start} durationInFrames={S.s9SpamSetup.end - S.s8TurkeyLand.start}>
          <TurkeyIstanbulSet3D frame={frame} />
          {/* Maraş Dondurma Cart + Fez-Wearing Turkish Ice Cream Master */}
          <MarasIceCreamCart3D position={[-0.3, 0, -1.5]} rotation={[0, 0.12, 0]} frame={frame} />
          <ModernRobloxCharacter
            {...TURKISH_MASTER_PROPS}
            pose="fingerGuns"
            mood="laugh"
            mouthOpen={turkishMouth}
            position={[-0.3, 0, -2.55]}
            boneProps={{headTop: <TurkishFezHat3D position={[0, 0.16, 0]} />}}
            smoothPhysics
          />

          {/* Chad getting tricked 3 times in a row by the ice cream stick! */}
          <ModernRobloxCharacter
            {...CHAD_PROPS}
            pose={frame >= 2625 ? 'dramaticPoint' : frame >= 2405 ? 'facepalm' : 'shocked'}
            mood={frame >= 2625 ? 'angry' : 'shocked'}
            position={[-3.2, 0, 0.6]}
            rotation={[0, 0.52, 0]}
            smoothPhysics
          />

          {/* Official Mascot calmly sipping bone-locked hot Turkish Tea (İnce Belli Çay) + Simit + Baklava! */}
          <TurkishTeaTable3D position={[3.8, 0, 1.9]} scale={0.95} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose="sipDrink"
            mood="smug"
            position={[3.8, 0, 0.4]}
            rotation={[0, -0.32, 0]}
            rightHandGrip="uprightCup"
            boneProps={{rightHand: <HandTurkishTeaGlass3D scale={0.95} />}}
            smoothPhysics
          />
        </Sequence>

        {/* SCENE 9B: RAPID-FIRE 0.35s WORLD GLITCH MONTAGE (Japan -> Italy -> Egypt -> Brazil) */}
        <Sequence layout="none" from={S.s9GlitchMontage.start} durationInFrames={S.s9GlitchMontage.end - S.s9GlitchMontage.start}>
          {glitchIdx === 0 && <JapanTokyoSet3D />}
          {glitchIdx === 1 && <ItalyRomeSet3D />}
          {glitchIdx === 2 && <EgyptGizaSet3D />}
          {glitchIdx === 3 && <BrazilRioSet3D />}
          <ModernRobloxCharacter
            {...CHAD_PROPS}
            pose="shocked"
            mood="shocked"
            position={[0, Math.abs(Math.sin(frame * 0.6)) * 1.4, 0]}
            rotation={[0, frame * 0.45, 0.25]}
            smoothPhysics
          />
          <TeleportRing3D position={[0, 0, 0]} progress={((frame - S.s9GlitchMontage.start) % 20) / 20} />
        </Sequence>

        {/* SCENE 10: 🇦🇶 ANTARCTICA — DEAD SILENCE Iceberg + 4 Staring Disappointed Penguins! */}
        <Sequence layout="none" from={S.s10Antarctica.start} durationInFrames={S.s10Antarctica.end - S.s10Antarctica.start}>
          <AntarcticaIcebergSet3D />
          <WeatherSystem3D mode="snow" count={45} bounds={[14, 12, 12]} origin={[0, 0, -1]} />
          {/* Shivering Chad trapped in the middle of the iceberg */}
          <ModernRobloxCharacter
            {...CHAD_PROPS}
            pose="facepalm"
            mood="sad"
            position={[Math.sin(frame * 1.4) * 0.08, 0, -0.5]}
            smoothPhysics
          />
          {/* 4 Deadpan Penguins showing adorable white bellies & orange beaks staring at Chad */}
          <BlockyPenguin3D position={[-3.0, 0, 0.6]} rotation={[0, 0.55, 0]} scale={0.96} />
          <BlockyPenguin3D position={[3.0, 0, 0.6]} rotation={[0, -0.55, 0]} scale={0.96} />
          <BlockyPenguin3D position={[-1.9, 0, -2.0]} rotation={[0, 0.32, 0]} scale={0.92} />
          <BlockyPenguin3D position={[1.9, 0, -2.0]} rotation={[0, -0.32, 0]} scale={0.92} />
        </Sequence>

        {/* SCENE 11: 🇹🇷 SUNSET ISTANBUL FINALE — Mascot Sipping Free Turkish Tea + Deadpan Wink! */}
        <Sequence layout="none" from={S.s11IstanbulFinale.start} durationInFrames={S.s11IstanbulFinale.end - S.s11IstanbulFinale.start}>
          <TurkeyIstanbulSet3D frame={frame} />
          <WeatherSystem3D mode="confettiStorm" count={36} bounds={[14, 12, 10]} origin={[0, 0, -1]} />
          <TurkishTeaTable3D position={[1.75, 0, 1.55]} scale={1.0} />
          <ModernRobloxCharacter
            {...CHANNEL_MASCOT_PROPS}
            pose={frame >= T.winkFrame ? 'fingerGuns' : 'sipDrink'}
            mood="smug"
            winkRightEye={frame >= T.winkFrame}
            mouthOpen={mascotMouth}
            position={[0, 0, 0.4]}
            scale={1.08}
            rightHandGrip="uprightCup"
            boneProps={{rightHand: <HandTurkishTeaGlass3D scale={0.95} />}}
            smoothPhysics
          />
          <MarasIceCreamCart3D position={[-4.5, 0, -3.2]} rotation={[0, 0.42, 0]} frame={frame} />
        </Sequence>
      </ThreeCanvas>

      {/* ===== 2D VIRAL COUNTRY PASSPORT STAMPS & OVERLAYS ===== */}
      <CountryStampBadge code="GL" country="RULE: SAY 'ISS!' = TELEPORT" startFrame={0} endFrame={225} accentColor="#facc15" />
      <CountryStampBadge code="JP" country="TOKYO, JAPAN" startFrame={S.s3JapanLand.start} endFrame={S.s3JapanLand.end} accentColor="#f43f5e" />
      <CountryStampBadge code="IT" country="ROME, ITALY" startFrame={S.s4ItalyLand.start} endFrame={S.s4ItalyLand.end} accentColor="#22c55e" />
      <CountryStampBadge code="EG" country="GIZA, EGYPT" startFrame={S.s5EgyptLand.start} endFrame={S.s5EgyptLand.end} accentColor="#f59e0b" />
      <CountryStampBadge code="BR" country="RIO DE JANEIRO, BRAZIL" startFrame={S.s6BrazilLand.start} endFrame={S.s6BrazilLand.end} accentColor="#10b981" />
      <CountryStampBadge code="FR" country="PARIS, FRANCE" startFrame={S.s7FranceLand.start} endFrame={S.s8TurkeySetup.end} accentColor="#818cf8" />
      <CountryStampBadge code="TR" country="ISTANBUL, TURKEY" startFrame={S.s8TurkeyLand.start} endFrame={S.s9SpamSetup.end} accentColor="#ef4444" />
      <CountryStampBadge code="AQ" country="ANTARCTICA (-40°C)" startFrame={S.s10Antarctica.start} endFrame={S.s10Antarctica.end} accentColor="#38bdf8" />
      <CountryStampBadge code="TR" country="ISTANBUL • FREE ÇAY" startFrame={S.s11IstanbulFinale.start} endFrame={T.fadeOutStartFrame} accentColor="#f97316" />

      <CctvTimestampOverlay
        cameraName="CAM-07 // ANTARCTICA ICEBERG"
        startFrame={S.s10Antarctica.start}
        endFrame={2925}
      />

      {/* Signature Channel "ISS!" Teleport Slams */}
      {T.issTriggers.map((trig) => (
        <IssSlamPopup
          key={`pop_${trig.id}`}
          label={trig.label}
          startFrame={trig.frame}
          durationFrames={trig.duration}
        />
      ))}

      <SigmaEditFlash beatFrames={[...T.flashFrames]} />
      <ChromaticImpactOverlay impactFrames={[...T.flashFrames]} />

      {/* Crisp English 1-2 Word Boxless Viral Captions */}
      <ViralCaptions lines={ISS_COUNTRIES_LINES} maxWordsPerChunk={2} bottom="27%" locale="en-US" />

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
