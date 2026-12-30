// Canonical Zero-Drift Timelines for InThisTownHeightBank, InThisTownTimeSpeed, and InThisTownCursedSounds
import hbRaw from './data/height-bank-timings.json';
import tsRaw from './data/time-speed-timeline.json';
import cursedSoundsTimeline from './data/cursed-sounds-timeline.json';

// 1. InThisTownHeightBank Timeline
const hbLines = hbRaw.lines;
export const HB_TIMELINE = {
  durationInFrames: 2340,
  lines: hbLines,
  hussPockets: hbRaw.hussPockets,
  s1Start: 0,
  s2Start: hbLines[1].startFrame,
  s3Start: hbLines[2].startFrame,
  s4Start: hbLines[3].startFrame,
  s5Start: hbLines[4].startFrame,
  s6Start: hbLines[5].startFrame,
  s7Start: hbLines[6].startFrame,
  s8Start: hbLines[7].startFrame,
  s9Start: hbLines[8].startFrame,
  s10Start: hbLines[9].startFrame,
  s11Start: hbLines[10].startFrame,
  s12Start: hbLines[11].startFrame,
  s13Start: hbLines[11].endFrame + 14,
  airplaneStartFrame: hbLines[2].startFrame + 32,
  airplanePeakFrame: hbLines[2].startFrame + 82,
  lemonadePopFrame: hbLines[5].startFrame + 72,
  nftPop1Frame: hbLines[6].startFrame + 48,
  nftPop2Frame: hbLines[6].startFrame + 98,
  cryptoCrashFrame: hbLines[8].startFrame + 42,
  buyTapFrame: hbLines[10].startFrame + 78,
  recordScratchFrame: hbLines[11].startFrame - 8,
  lamboDropFrame: hbLines[11].startFrame + 4,
  protagDeflateFrame: hbLines[11].startFrame + 32,
  miniChadLaughFrame: hbLines[11].startFrame + 88,
  winkFrame: hbLines[11].endFrame + 28,
  fadeOutStartFrame: 2298,
};

// 2. InThisTownTimeSpeed Timeline
const tsLines = tsRaw.lines;
export const TS_TIMELINE = {
  durationInFrames: tsRaw.durationInFrames,
  fadeOutStartFrame: tsRaw.fadeOutStartFrame,
  hussFrames: tsRaw.hussFrames,
  hussHits: tsRaw.hussHits,
  huss1Frame: tsRaw.hussFrames[0],
  huss2Frame: tsRaw.hussFrames[1],
  huss3Frame: tsRaw.hussFrames[2],
  huss4Frame: tsRaw.hussFrames[3],
  huss5Frame: tsRaw.hussFrames[4],
  lines: tsLines,
  s1Start: 0,
  s2Start: tsLines[1].startFrame,
  s3Start: tsLines[2].startFrame,
  s4Start: tsLines[3].startFrame,
  s5Start: tsLines[4].startFrame,
  s6Start: tsLines[5].startFrame,
  s7Start: tsLines[6].startFrame,
  s8Start: tsLines[7].startFrame,
  s9Start: tsLines[8].startFrame,
  s10Start: tsLines[9].startFrame,
  s11Start: tsLines[10].startFrame,
  s12Start: tsRaw.silentInhaleStartFrame,
  outroStart: tsRaw.hussFrames[4],
  hydrantStubFrame: tsLines[1].startFrame + 66,
  sneezeFrame: tsLines[3].startFrame + 72,
  tapeSlapFrame: tsLines[5].startFrame + 34,
  megaTripFrame: tsLines[6].startFrame + 78,
  sunPopFrame: tsLines[9].startFrame + 26,
  dinoRebootFrame: tsLines[9].startFrame + 78,
  secondRebootFrame: tsLines[9].startFrame + 132,
  legoStepFrame: tsLines[10].startFrame + 84,
};

// 3. InThisTownCursedSounds Timeline (39.0s, 60 FPS, 2340 frames)
export const CURSED_SOUNDS_TIMELINE = cursedSoundsTimeline;
export const CURSED_SOUNDS_FPS = cursedSoundsTimeline.fps;
export const CURSED_SOUNDS_DURATION = cursedSoundsTimeline.durationFrames;
export const CURSED_SOUNDS_HUSS_FRAMES = cursedSoundsTimeline.hussFrames;
export const CURSED_SOUNDS_SFX_EVENTS = cursedSoundsTimeline.sfxEvents;
export const CURSED_SOUNDS_SCENES = Object.fromEntries(
  cursedSoundsTimeline.scenes.map((s) => [s.id, s]),
) as Record<string, {id: string; startFrame: number; endFrame: number}>;

// 4. InThisTownGirlfriendGoggins Timeline (65.0s, 60 FPS, 3900 frames — zero-drift ffprobe-locked)
export interface GfGogginsLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
}

export const GF_GOGGINS_FPS = 60;
export const GF_GOGGINS_DURATION = 3900; // 65.0s

export const GF_GOGGINS_LINES: GfGogginsLine[] = [
  {
    id: 'vo_01',
    file: 'audio/gf_goggins/vo_01.wav',
    startFrame: 15,
    endFrame: 121,
    durationSec: 1.752,
    text: 'In this town, everyone has a girlfriend.',
  },
  {
    id: 'vo_02',
    file: 'audio/gf_goggins/vo_02.wav',
    startFrame: 150,
    endFrame: 486,
    durationSec: 5.591,
    text: 'Every single street. Every cafe. Holding hands, laughing like the world is perfect.',
  },
  {
    id: 'vo_03',
    file: 'audio/gf_goggins/vo_03.wav',
    startFrame: 528,
    endFrame: 556,
    durationSec: 0.467,
    text: 'Except me.',
  },
  {
    id: 'vo_04',
    file: 'audio/gf_goggins/vo_04.wav',
    startFrame: 636,
    endFrame: 1038,
    durationSec: 6.693,
    text: 'Friday night. Rain pouring down. Walking through empty streets while couples laugh behind warm glowing windows.',
  },
  {
    id: 'vo_05',
    file: 'audio/gf_goggins/vo_05.wav',
    startFrame: 1080,
    endFrame: 1441,
    durationSec: 6.001,
    text: 'Sitting alone at the corner of the bar. Two chairs at every table. Nobody ever takes the second one.',
  },
  {
    id: 'vo_06',
    file: 'audio/gf_goggins/vo_06.wav',
    startFrame: 1488,
    endFrame: 1890,
    durationSec: 6.686,
    text: 'Walking down the cold beach at midnight. Just the dark ocean, the freezing wind, and the noise inside my head.',
  },
  {
    id: 'vo_07',
    file: 'audio/gf_goggins/vo_07.wav',
    startFrame: 1938,
    endFrame: 2275,
    durationSec: 5.611,
    text: 'That night, the loneliness turned into pure rage. No more feeling sorry for myself.',
  },
  {
    id: 'vo_08',
    file: 'audio/gf_goggins/vo_08.wav',
    startFrame: 2304,
    endFrame: 2944,
    durationSec: 10.665,
    text: "Four AM. Freezing rain. No shirt. No excuses. Running until my lungs burn. Who's gonna carry the boats?!",
  },
  {
    id: 'vo_09',
    file: 'audio/gf_goggins/vo_09.wav',
    startFrame: 2976,
    endFrame: 3300,
    durationSec: 5.397,
    text: 'Every heartbreak became another rep. Every lonely night became pure fuel. Stay hard.',
  },
  {
    id: 'vo_10',
    file: 'audio/gf_goggins/vo_10.wav',
    startFrame: 3324,
    endFrame: 3566,
    durationSec: 4.017,
    text: 'They chased temporary love. I forged an unbreakable mind.',
  },
  {
    id: 'vo_11',
    file: 'audio/gf_goggins/vo_11.wav',
    startFrame: 3594,
    endFrame: 3883,
    durationSec: 4.813,
    text: "Now the sun is up. Still alone. Still locked in. And I wouldn't trade it for anything.",
  },
];

export const GF_GOGGINS_TIMELINE = {
  fps: GF_GOGGINS_FPS,
  durationFrames: GF_GOGGINS_DURATION,
  lines: GF_GOGGINS_LINES,
  /** Exact frame where "Except me." finishes -> vine boom + thunder + BGM switches to Dark Anthem */
  darkDropFrame: 558,
  scenes: {
    act1Couples: {start: 0, end: 516},        // 00.0s - 08.6s Sunny suburban couples
    act1ExceptMe: {start: 516, end: 564},     // 08.6s - 09.4s Crash zoom "Except me."
    act2RainStreet: {start: 564, end: 1068},  // 09.4s - 17.8s Rainy night lonely walk + couples under umbrella
    act2Bar: {start: 1068, end: 1476},        // 17.8s - 24.6s Alone at MoodyNeonBar
    act2Beach: {start: 1476, end: 1926},      // 24.6s - 32.1s Midnight MoonlitBeach
    act3Snap: {start: 1926, end: 2292},       // 32.1s - 38.2s Shirt & shades off -> pure rage
    act3Sprint4AM: {start: 2292, end: 2964},  // 38.2s - 49.4s 4:00 AM shirtless freezing rain sprint
    act3Reps: {start: 2964, end: 3312},       // 49.4s - 55.2s Rain push-ups & heavy iron barbell reps
    act3Rooftop: {start: 3312, end: 3582},    // 55.2s - 59.7s SkyscraperRooftop storm climax
    act4Sunrise: {start: 3582, end: 3900},    // 59.7s - 65.0s Golden sunrise iconic mascot walk + fade to black
  },
} as const;

// 5. InThisTownAuraMutation Timeline (48.0s, 60 FPS, 2880 frames — zero-drift ffprobe-locked)
export interface AuraMutationLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'cashier' | 'mascot';
}

export const AURA_MUTATION_FPS = 60;
export const AURA_MUTATION_DURATION = 2190; // 36.5s zero-dead-air viral pacing

export const AURA_MUTATION_LINES: AuraMutationLine[] = [
  {
    id: 'vo_01',
    file: 'audio/aura_mutation/vo_01.wav',
    startFrame: 6,
    endFrame: 275,
    durationSec: 4.479,
    text: 'In this town, every time you lose aura, your body mutates. And I started weak, at ten aura.',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/aura_mutation/vo_02.wav',
    startFrame: 285,
    endFrame: 486,
    durationSec: 3.344,
    text: "Dave waved at someone who wasn't waving at him. Minus fifty thousand aura.",
    speaker: 'narrator',
  },
  {
    id: 'vo_03',
    file: 'audio/aura_mutation/vo_03.wav',
    startFrame: 500,
    endFrame: 736,
    durationSec: 3.919,
    text: 'Toby pulled a door that clearly said push. His brain shut down and became a toaster.',
    speaker: 'narrator',
  },
  {
    id: 'vo_04',
    file: 'audio/aura_mutation/vo_04.wav',
    startFrame: 752,
    endFrame: 1014,
    durationSec: 4.363,
    text: 'Chad tripped on flat air in front of the whole street. Now the town is nine hundred percent cooked.',
    speaker: 'narrator',
  },
  {
    id: 'vo_05',
    file: 'audio/aura_mutation/vo_05.wav',
    startFrame: 1030,
    endFrame: 1425,
    durationSec: 6.573,
    text: 'Me? I stopped being weak and locked in. Sunglasses on. Zero eye contact. One million aura. Untouchable!',
    speaker: 'narrator',
  },
  {
    id: 'vo_06',
    file: 'audio/aura_mutation/vo_06.wav',
    startFrame: 1446,
    endFrame: 1649,
    durationSec: 3.377,
    text: 'Until midnight, on security camera, the cashier handed me my bag and said:',
    speaker: 'narrator',
  },
  {
    id: 'vo_07',
    file: 'audio/aura_mutation/vo_07.wav',
    startFrame: 1659,
    endFrame: 1704,
    durationSec: 0.742,
    text: 'Enjoy your food!',
    speaker: 'cashier',
  },
  {
    id: 'vo_08',
    file: 'audio/aura_mutation/vo_08.wav',
    startFrame: 1736,
    endFrame: 1766,
    durationSec: 0.496,
    text: 'You too.',
    speaker: 'mascot',
  },
  {
    id: 'vo_09',
    file: 'audio/aura_mutation/vo_09.wav',
    startFrame: 1854,
    endFrame: 2019,
    durationSec: 2.743,
    text: "Minus one billion aura. I didn't even make it to the door.",
    speaker: 'narrator',
  },
];

export const AURA_MUTATION_TIMELINE = {
  fps: AURA_MUTATION_FPS,
  durationFrames: AURA_MUTATION_DURATION,
  lines: AURA_MUTATION_LINES,
  daveMutateFrame: 408,
  tobyToasterFrame: 622,
  chadTripFrame: 832,
  chadEmergencyFrame: 896,
  powerUpFrame: 1154,
  recordScratchFrame: 1714,
  youTooShockFrame: 1772,
  gtaCookedFrame: 2026,
  scenes: {
    s1MetroHook: {start: 0, end: 281},
    s2DaveWave: {start: 281, end: 496},
    s3TobyToaster: {start: 496, end: 748},
    s4ChadChaos: {start: 748, end: 1026},
    s5MascotAura: {start: 1026, end: 1440},
    s6NightCctv: {start: 1440, end: 1848},
    s7TvCookedFinale: {start: 1848, end: 2190},
  },
} as const;

// ============================================================================
// IN THIS TOWN, HUSS vs. ISSSSSSS (60.0s exact, 3600 frames @ 60 FPS)
// Zero-dead-air timeline locked strictly to ffprobe durations
// ============================================================================
export interface HussVsIssLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'rival';
}

export const HUSS_VS_ISS_FPS = 60;
export const HUSS_VS_ISS_DURATION = 3390; // 56.5s @ 60 FPS, faster meme pace & zero dead air

export const HUSS_VS_ISS_LINES: HussVsIssLine[] = [
  {
    id: 'vo_01',
    file: 'audio/huss_vs_iss/vo_01.wav',
    startFrame: 6,
    endFrame: 166,
    durationSec: 2.655,
    text: 'In this town, the guy in blue owned the word HUSS, and everybody obeyed him.',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/huss_vs_iss/vo_02.wav',
    startFrame: 220,
    endFrame: 438,
    durationSec: 3.628,
    text: 'Every morning he walked down the block, yelled HUSS, and the entire neighborhood froze like statues.',
    speaker: 'narrator',
  },
  {
    id: 'vo_03',
    file: 'audio/huss_vs_iss/vo_03.wav',
    startFrame: 492,
    endFrame: 710,
    durationSec: 3.625,
    text: 'At the neon lounge, one word made the terrified bartender hand over everything for free.',
    speaker: 'narrator',
  },
  {
    id: 'vo_04',
    file: 'audio/huss_vs_iss/vo_04.wav',
    startFrame: 764,
    endFrame: 989,
    durationSec: 3.736,
    text: 'Everyone bowed to the blue beanie. Except me. I stayed silent and invented a deadlier sound.',
    speaker: 'narrator',
  },
  {
    id: 'vo_05',
    file: 'audio/huss_vs_iss/vo_05.wav',
    startFrame: 1038,
    endFrame: 1269,
    durationSec: 3.839,
    text: 'I trained on the midnight beach in pouring rain, sharpening one syllable until the sky cracked open.',
    speaker: 'narrator',
  },
  {
    id: 'vo_06',
    file: 'audio/huss_vs_iss/vo_06.wav',
    startFrame: 1318,
    endFrame: 1504,
    durationSec: 3.085,
    text: 'Next day at Aura Market, the guy in blue cut straight in front of my line and laughed.',
    speaker: 'narrator',
  },
  {
    id: 'vo_07',
    file: 'audio/huss_vs_iss/vo_07.wav',
    startFrame: 1510,
    endFrame: 1739,
    durationSec: 3.804,
    text: 'Bro, nice goofy sunglasses. Nobody cares about your little snake noise. Watch a real king!',
    speaker: 'rival',
  },
  {
    id: 'vo_08',
    file: 'audio/huss_vs_iss/vo_08.wav',
    startFrame: 1794,
    endFrame: 2026,
    durationSec: 3.864,
    text: "I didn't even blink. I adjusted my glasses, stepped outside, and challenged him for the entire town.",
    speaker: 'narrator',
  },
  {
    id: 'vo_09',
    file: 'audio/huss_vs_iss/vo_09.wav',
    startFrame: 2034,
    endFrame: 2207,
    durationSec: 2.878,
    text: 'He blasted HUSS with a million aura, and the entire street started shaking.',
    speaker: 'narrator',
  },
  {
    id: 'vo_10',
    file: 'audio/huss_vs_iss/vo_10.wav',
    startFrame: 2262,
    endFrame: 2525,
    durationSec: 4.37,
    text: 'Then I took one calm breath and dropped a max power ISS ISS ISS straight through his beam!',
    speaker: 'narrator',
  },
  {
    id: 'vo_11',
    file: 'audio/huss_vs_iss/vo_11.wav',
    startFrame: 2576,
    endFrame: 2819,
    durationSec: 4.041,
    text: 'The soundwave shattered his aura bar past nine thousand and launched his blue beanie straight into orbit!',
    speaker: 'narrator',
  },
  {
    id: 'vo_12',
    file: 'audio/huss_vs_iss/vo_12.wav',
    startFrame: 2870,
    endFrame: 3159,
    durationSec: 4.816,
    text: 'Now the whole town chants ISS ISS ISS. Even the guy in blue bought sunglasses and switched sides.',
    speaker: 'narrator',
  },
  {
    id: 'vo_13',
    file: 'audio/huss_vs_iss/vo_13.wav',
    startFrame: 3205,
    endFrame: 3296,
    durationSec: 1.511,
    text: 'Okay bro, you win. Teach me the way.',
    speaker: 'rival',
  },
];

export const HUSS_VS_ISS_TIMELINE = {
  fps: HUSS_VS_ISS_FPS,
  durationFrames: HUSS_VS_ISS_DURATION,
  lines: HUSS_VS_ISS_LINES,
  hussHits: [170, 442, 714, 1743, 2211] as readonly number[],
  issHits: [
    {frame: 993, kind: 'issTriple' as const, duration: 38},
    {frame: 1273, kind: 'issTripleHype' as const, duration: 38},
    {frame: 2529, kind: 'issTripleHype' as const, duration: 40},
    {frame: 2823, kind: 'issTriple' as const, duration: 40},
    {frame: 3163, kind: 'issTriple' as const, duration: 40},
    {frame: 3300, kind: 'issTripleHype' as const, duration: 44},
  ],
  recordScratchFrame: 1786,
  clashExplodeFrame: 2572,
  gtaWinFrame: 3338,
  scenes: {
    s1BlueKingIntro: {start: 0, end: 216},
    s2SuburbanFreeze: {start: 216, end: 488},
    s3NeonBarFree: {start: 488, end: 760},
    s4MascotAwakens: {start: 760, end: 1034},
    s5BeachRainTrain: {start: 1034, end: 1314},
    s6MarketConfrontation: {start: 1314, end: 1790},
    s7StreetStandOff: {start: 1790, end: 2030},
    s8HussBlast: {start: 2030, end: 2258},
    s9BeamClash: {start: 2258, end: 2572},
    s10OrbitLaunch: {start: 2572, end: 2866},
    s11NewKingFinale: {start: 2866, end: 3390},
  },
} as const;

// ============================================================================
// IN THIS TOWN, EVERYONE IS STUDYING FOR MIDTERMS EXCEPT ME (46.5s, 2790f @ 60 FPS)
// Zero-aura, zero-dead-air, fast meme pace locked strictly to ffprobe durations
// ============================================================================
export interface MidtermsPartyLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'chad' | 'professor';
}

export const MIDTERMS_PARTY_FPS = 60;
export const MIDTERMS_PARTY_DURATION = 2800; // 46.67s @ 60 FPS (includes 0.5s 'except me' zoom beat!)

export const MIDTERMS_PARTY_LINES: MidtermsPartyLine[] = [
  {
    id: 'vo_01a',
    file: 'audio/midterms_party/vo_01a.wav',
    startFrame: 6,
    endFrame: 140,
    durationSec: 2.22,
    text: 'In this town, everyone is studying for midterms except me.',
    speaker: 'narrator',
  },
  {
    id: 'vo_01b',
    file: 'audio/midterms_party/vo_01b.wav',
    startFrame: 170,
    endFrame: 308,
    durationSec: 2.283,
    text: "While they cry over textbooks, I'm throwing the biggest party alive!",
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/midterms_party/vo_02.wav',
    startFrame: 356,
    endFrame: 642,
    durationSec: 4.759,
    text: "My roommate Dave hasn't slept in four days. He chugged twelve energy drinks and started reciting math to a trash can.",
    speaker: 'narrator',
  },
  {
    id: 'vo_03',
    file: 'audio/midterms_party/vo_03.wav',
    startFrame: 652,
    endFrame: 960,
    durationSec: 5.12,
    text: 'At 2 AM, the whole town locked themselves inside the quiet library, so I rolled a disco ball straight down the center aisle.',
    speaker: 'narrator',
  },
  {
    id: 'vo_04',
    file: 'audio/midterms_party/vo_04.wav',
    startFrame: 1008,
    endFrame: 1198,
    durationSec: 3.166,
    text: 'Bro, are you insane? Midterms are tomorrow morning! You are going to fail so hard!',
    speaker: 'chad',
  },
  {
    id: 'vo_05',
    file: 'audio/midterms_party/vo_05.wav',
    startFrame: 1208,
    endFrame: 1478,
    durationSec: 4.498,
    text: 'Did I open a single textbook? Nope. I stayed on the rooftop dancing till sunrise. Zero stress, pure vibes!',
    speaker: 'narrator',
  },
  {
    id: 'vo_06',
    file: 'audio/midterms_party/vo_06.wav',
    startFrame: 1530,
    endFrame: 1806,
    durationSec: 4.589,
    text: 'Exam morning hit like a truck. Dave passed out face first on question one, and Chad forgot how to spell his own name.',
    speaker: 'narrator',
  },
  {
    id: 'vo_07',
    file: 'audio/midterms_party/vo_07.wav',
    startFrame: 1816,
    endFrame: 2085,
    durationSec: 4.478,
    text: 'Me? I walked in five minutes late, well rested, circled C on every single question, and handed it to the professor.',
    speaker: 'narrator',
  },
  {
    id: 'vo_08',
    file: 'audio/midterms_party/vo_08.wav',
    startFrame: 2100,
    endFrame: 2255,
    durationSec: 2.572,
    text: 'The professor looked at my paper, smiled, and gave me one hundred percent!',
    speaker: 'narrator',
  },
  {
    id: 'vo_09',
    file: 'audio/midterms_party/vo_09.wav',
    startFrame: 2301,
    endFrame: 2485,
    durationSec: 3.054,
    text: "Best DJ from last night's rooftop party. Automatic A plus!",
    speaker: 'professor',
  },
  {
    id: 'vo_10',
    file: 'audio/midterms_party/vo_10.wav',
    startFrame: 2496,
    endFrame: 2658,
    durationSec: 2.686,
    text: "Now Chad is begging me for party invites while I'm already on summer break!",
    speaker: 'narrator',
  },
];

export const MIDTERMS_PARTY_TIMELINE = {
  fps: MIDTERMS_PARTY_FPS,
  durationFrames: MIDTERMS_PARTY_DURATION,
  lines: MIDTERMS_PARTY_LINES,
  exceptMeZoomFrame: 140,
  issHits: [
    {frame: 312, kind: 'issTriple' as const, duration: 38},
    {frame: 964, kind: 'issTripleHype' as const, duration: 38},
    {frame: 1482, kind: 'issTripleHype' as const, duration: 40},
    {frame: 2259, kind: 'issTriple' as const, duration: 38},
    {frame: 2662, kind: 'issTripleHype' as const, duration: 42},
  ],
  discoDropFrame: 818,
  recordScratchFrame: 2087,
  gradeRevealFrame: 2256,
  victoryBannerFrame: 2706,
  scenes: {
    s1CampusIntro: {start: 0, end: 352},
    s2DaveTrashMath: {start: 352, end: 648},
    s3LibraryDisco: {start: 648, end: 1004},
    s4ChadWarning: {start: 1004, end: 1204},
    s5RooftopParty: {start: 1204, end: 1526},
    s6ExamDisaster: {start: 1526, end: 1812},
    s7MascotCirclesC: {start: 1812, end: 2096},
    s8ProfessorTwist: {start: 2096, end: 2492},
    s9SummerBreakFinale: {start: 2492, end: 2800},
  },
} as const;

// 6. BuKasabadaPazarlik Timeline (39.00s, 60 FPS, 2340 frames — zero-drift ffprobe-locked viral pace)
export interface PazarlikLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'berke';
}

export const PAZARLIK_FPS = 60;
export const PAZARLIK_DURATION = 2340; // 39.00s @ 60fps

export const PAZARLIK_LINES: PazarlikLine[] = [
  {
    id: 'vo_01',
    file: 'audio/pazarlik/vo_01.wav',
    startFrame: 6,
    endFrame: 179,
    durationSec: 2.868,
    text: 'Bu kasabada herkes her şeyle pazarlık yapıyor. Ben hariç.',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/pazarlik/vo_02.wav',
    startFrame: 190,
    endFrame: 370,
    durationSec: 2.997,
    text: 'Komşu Berke yerçekimiyle pazarlık yapıp yarı fiyatına havada uçtu.',
    speaker: 'narrator',
  },
  {
    id: 'vo_03',
    file: 'audio/pazarlik/vo_03.wav',
    startFrame: 381,
    endFrame: 548,
    durationSec: 2.771,
    text: 'Gül Teyze güneşle pazarlık etti, gece saat üçte güneş açtı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_04',
    file: 'audio/pazarlik/vo_04.wav',
    startFrame: 559,
    endFrame: 716,
    durationSec: 2.614,
    text: 'Muhtar Remzi pazarlık ederken kasabayı güvercine sattı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_05',
    file: 'audio/pazarlik/vo_05.wav',
    startFrame: 727,
    endFrame: 909,
    durationSec: 3.03,
    text: 'Ben mi? Pazarlık yapmam. Etiket neyse onu öder, kilitlenirim.',
    speaker: 'narrator',
  },
  {
    id: 'vo_06',
    file: 'audio/pazarlik/vo_06.wav',
    startFrame: 980,
    endFrame: 1165,
    durationSec: 3.071,
    text: 'Sıfır pazarlık, saf odak. Çayımı zamlı fiyattan içip kitap okuyorum.',
    speaker: 'narrator',
  },
  {
    id: 'vo_07',
    file: 'audio/pazarlik/vo_07.wav',
    startFrame: 1174,
    endFrame: 1323,
    durationSec: 2.468,
    text: 'Papyonlu güvercinle sabit fiyattan satranç oynuyorum.',
    speaker: 'narrator',
  },
  {
    id: 'vo_08a',
    file: 'audio/pazarlik/vo_08a.wav',
    startFrame: 1394,
    endFrame: 1433,
    durationSec: 0.647,
    text: 'Berke güldü:',
    speaker: 'narrator',
  },
  {
    id: 'vo_08b',
    file: 'audio/pazarlik/vo_08b.wav',
    startFrame: 1439,
    endFrame: 1540,
    durationSec: 1.67,
    text: 'Kanka, tam fiyat ödeyen enayidir!',
    speaker: 'berke',
  },
  {
    id: 'vo_09',
    file: 'audio/pazarlik/vo_09.wav',
    startFrame: 1551,
    endFrame: 1698,
    durationSec: 2.448,
    text: 'Sonra Berke oksijenle pazarlık yaptı. Hava bitti.',
    speaker: 'narrator',
  },
  {
    id: 'vo_10',
    file: 'audio/pazarlik/vo_10.wav',
    startFrame: 1769,
    endFrame: 1878,
    durationSec: 1.816,
    text: 'Artık kasabanın sabit fiyatlı kralıyım.',
    speaker: 'narrator',
  },
  {
    id: 'vo_11',
    file: 'audio/pazarlik/vo_11.wav',
    startFrame: 1889,
    endFrame: 2045,
    durationSec: 2.592,
    text: 'Tamam. Sadece şu çorap için bir kere pazarlık yapayım.',
    speaker: 'narrator',
  },
  {
    id: 'vo_12',
    file: 'audio/pazarlik/vo_12.wav',
    startFrame: 2061,
    endFrame: 2226,
    durationSec: 2.735,
    text: 'İki saniye sonra pazarlık yüzünden evimi güvercine kaybettim.',
    speaker: 'narrator',
  },
];

export const PAZARLIK_TIMELINE = {
  fps: PAZARLIK_FPS,
  durationFrames: PAZARLIK_DURATION,
  lines: PAZARLIK_LINES,
  benHaricZoomFrame: 142,
  hussHits: [
    {id: 'huss_1', frame: 920, duration: 48},
    {id: 'huss_2', frame: 1334, duration: 48},
    {id: 'huss_3', frame: 1709, duration: 48, withBoom: true},
    {id: 'huss_4', frame: 2272, duration: 48},
  ],
  sfxCues: {
    stamp: 260,
    sunriseChime: 451,
    cashDing1: 803,
    cashDing2: 1042,
    pigeonChess: 1240,
    buzzer: 1590,
    deflate: 1628,
    vineBoom: 1709,
    tap: 1961,
    recordScratch: 2051,
    wingWhoosh: 2082,
    winkDing: 2248,
  },
  fadeOutStartFrame: 2310,
  scenes: {
    s1Sokak: {start: 0, end: 186},
    s2YerCekimi: {start: 186, end: 376},
    s3GeceGunes: {start: 376, end: 554},
    s4MuhtarGuvercin: {start: 554, end: 722},
    s5TamFiyat: {start: 722, end: 974},
    s6ZamliCay: {start: 974, end: 1169},
    s7Satranc: {start: 1169, end: 1388},
    s8BerkeAlay: {start: 1388, end: 1546},
    s9OksijenBitti: {start: 1546, end: 1763},
    s10SabitKral: {start: 1763, end: 1884},
    s11CorapPazarlik: {start: 1884, end: 2055},
    s12EvTapusu: {start: 2055, end: 2234},
    s13WinkFinale: {start: 2234, end: 2340},
  },
} as const;

// ============================================================================
// IN THIS TOWN, EVERY LIE YOU TELL INSTANTLY BECOMES REAL (ZERO-AURA EDITION)
// 100% ffprobe-verified exact 60 FPS timeline (±0 frame drift)
// ============================================================================
export const LIES_REAL_FPS = 60;
export const LIES_REAL_DURATION = 2790; // 46.50s @ 60 FPS

export interface LiesRealLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'dave' | 'toby' | 'mayor' | 'judge' | 'mascot';
}

export const LIES_REAL_LINES: LiesRealLine[] = [
  {
    id: 'vo_01',
    file: 'audio/lies_real/vo_01.wav',
    startFrame: 6,
    endFrame: 148,
    durationSec: 2.361,
    text: 'In this town, every single lie you tell instantly becomes real.',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/lies_real/vo_02.wav',
    startFrame: 154,
    endFrame: 234,
    durationSec: 1.339,
    text: 'Everyone abuses the rules... except me.',
    speaker: 'narrator',
  },
  {
    id: 'vo_03a',
    file: 'audio/lies_real/vo_03a.wav',
    startFrame: 264,
    endFrame: 322,
    durationSec: 0.965,
    text: 'My neighbor Dave lied and said:',
    speaker: 'narrator',
  },
  {
    id: 'vo_03b',
    file: 'audio/lies_real/vo_03b.wav',
    startFrame: 326,
    endFrame: 406,
    durationSec: 1.341,
    text: 'Bro, I have a crazy six pack!',
    speaker: 'dave',
  },
  {
    id: 'vo_03c',
    file: 'audio/lies_real/vo_03c.wav',
    startFrame: 414,
    endFrame: 552,
    durationSec: 2.303,
    text: 'Boom! Six literal soda cans spawned straight onto his chest.',
    speaker: 'narrator',
  },
  {
    id: 'vo_04a',
    file: 'audio/lies_real/vo_04a.wav',
    startFrame: 562,
    endFrame: 590,
    durationSec: 0.463,
    text: 'Toby bragged:',
    speaker: 'narrator',
  },
  {
    id: 'vo_04b',
    file: 'audio/lies_real/vo_04b.wav',
    startFrame: 594,
    endFrame: 710,
    durationSec: 1.925,
    text: 'My girlfriend is a 10 out of 10 supermodel!',
    speaker: 'toby',
  },
  {
    id: 'vo_04c',
    file: 'audio/lies_real/vo_04c.wav',
    startFrame: 718,
    endFrame: 891,
    durationSec: 2.875,
    text: 'A flat cardboard cutout spawned next to him and instantly tipped over.',
    speaker: 'narrator',
  },
  {
    id: 'vo_05',
    file: 'audio/lies_real/vo_05.wav',
    startFrame: 901,
    endFrame: 1136,
    durationSec: 3.911,
    text: "Chad screamed I'm a billionaire, so a giant rogue ATM chased him down the block spitting cash!",
    speaker: 'narrator',
  },
  {
    id: 'vo_06',
    file: 'audio/lies_real/vo_06.wav',
    startFrame: 1184,
    endFrame: 1332,
    durationSec: 2.465,
    text: 'Me? I only tell the brutal truth, so nothing weird ever happens to me.',
    speaker: 'narrator',
  },
  {
    id: 'vo_07',
    file: 'audio/lies_real/vo_07.wav',
    startFrame: 1342,
    endFrame: 1533,
    durationSec: 3.178,
    text: 'Until Mayor Barnaby sued me for ruining the town vibe and dragged me straight to court.',
    speaker: 'narrator',
  },
  {
    id: 'vo_08',
    file: 'audio/lies_real/vo_08.wav',
    startFrame: 1541,
    endFrame: 1665,
    durationSec: 2.074,
    text: 'Your honor, he stole my giant pink monster truck!',
    speaker: 'mayor',
  },
  {
    id: 'vo_09',
    file: 'audio/lies_real/vo_09.wav',
    startFrame: 1677,
    endFrame: 1861,
    durationSec: 3.065,
    text: 'Two seconds later, a real pink monster truck crashed straight through the courtroom roof!',
    speaker: 'narrator',
  },
  {
    id: 'vo_10',
    file: 'audio/lies_real/vo_10.wav',
    startFrame: 1908,
    endFrame: 2017,
    durationSec: 1.817,
    text: 'Guilty! You are banned from this town forever!',
    speaker: 'judge',
  },
  {
    id: 'vo_11',
    file: 'audio/lies_real/vo_11.wav',
    startFrame: 2027,
    endFrame: 2180,
    durationSec: 2.545,
    text: 'So for the first time ever, I smiled and told one tiny lie.',
    speaker: 'narrator',
  },
  {
    id: 'vo_12',
    file: 'audio/lies_real/vo_12.wav',
    startFrame: 2194,
    endFrame: 2389,
    durationSec: 3.249,
    text: "Actually, I'm the mayor now, and this entire floor is a giant trampoline.",
    speaker: 'mascot',
  },
  {
    id: 'vo_13',
    file: 'audio/lies_real/vo_13.wav',
    startFrame: 2436,
    endFrame: 2602,
    durationSec: 2.773,
    text: 'Instant promotion! Now the whole courtroom bounces while I eat free pizza.',
    speaker: 'narrator',
  },
  {
    id: 'vo_14',
    file: 'audio/lies_real/vo_14.wav',
    startFrame: 2612,
    endFrame: 2697,
    durationSec: 1.412,
    text: 'Honestly, I might lie again tomorrow.',
    speaker: 'narrator',
  },
];

export const LIES_REAL_TIMELINE = {
  fps: LIES_REAL_FPS,
  durationFrames: LIES_REAL_DURATION,
  lines: LIES_REAL_LINES,
  exceptMeZoomFrame: 234,
  sixPackSpawnFrame: 408,
  cardboardSpawnFrame: 712,
  cardboardTipFrame: 795,
  truckCrashFrame: 1674,
  silenceDropFrame: 2182,
  trampolineFrame: 2390,
  winkFrame: 2704,
  fadeOutStartFrame: 2762,
  issHits: [
    {id: 'iss_1', frame: 1142, duration: 36, hype: false},
    {id: 'iss_2', frame: 1866, duration: 36, hype: false},
    {id: 'iss_3', frame: 2392, duration: 40, hype: true},
    {id: 'iss_4', frame: 2722, duration: 36, hype: true},
  ],
  scenes: {
    s1TownHook: {start: 0, end: 154},
    s2ExceptMe: {start: 154, end: 264},
    s3DaveSixPack: {start: 264, end: 562},
    s4TobyCardboard: {start: 562, end: 901},
    s5ChadAtmChase: {start: 901, end: 1184},
    s6BrutalTruth: {start: 1184, end: 1342},
    s7CourtArrest: {start: 1342, end: 1541},
    s8MayorTruckLie: {start: 1541, end: 1674},
    s9TruckCrash: {start: 1674, end: 1908},
    s10JudgeVerdict: {start: 1908, end: 2027},
    s11SilentFirstLie: {start: 2027, end: 2390},
    s12TrampolineFinale: {start: 2390, end: 2612},
    s13WinkLoopEnd: {start: 2612, end: 2790},
  },
} as const;

// ============================================================================
// IN THIS TOWN, EVERY TIME YOU SAY 'ISS!', YOU TELEPORT TO A RANDOM COUNTRY
// 100% ffprobe-verified exact 60 FPS timeline (±0 frame drift, ZERO AURA)
// ============================================================================
export const ISS_COUNTRIES_FPS = 60;
export const ISS_COUNTRIES_DURATION = 3370; // 56.17s @ 60 FPS

export interface IssCountriesLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'chad' | 'italianChef' | 'turkishChef';
}

export const ISS_COUNTRIES_LINES: IssCountriesLine[] = [
  {
    id: 'vo_01a',
    file: 'audio/iss_countries/vo_01a.wav',
    startFrame: 6,
    endFrame: 91,
    durationSec: 1.41,
    text: 'In this town, every single time you say...',
    speaker: 'narrator',
  },
  {
    id: 'vo_01b',
    file: 'audio/iss_countries/vo_01b.wav',
    startFrame: 125,
    endFrame: 223,
    durationSec: 1.637,
    text: 'you instantly teleport to a random country!',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/iss_countries/vo_02.wav',
    startFrame: 229,
    endFrame: 330,
    durationSec: 1.682,
    text: 'Everyone abuses free vacations... except me.',
    speaker: 'narrator',
  },
  {
    id: 'vo_03a',
    file: 'audio/iss_countries/vo_03a.wav',
    startFrame: 360,
    endFrame: 408,
    durationSec: 0.798,
    text: 'My neighbor Dave whispered...',
    speaker: 'narrator',
  },
  {
    id: 'vo_03b',
    file: 'audio/iss_countries/vo_03b.wav',
    startFrame: 434,
    endFrame: 667,
    durationSec: 3.879,
    text: 'and spawned right under a Tokyo Torii gate slurping giant ramen under cherry blossoms!',
    speaker: 'narrator',
  },
  {
    id: 'vo_04a',
    file: 'audio/iss_countries/vo_04a.wav',
    startFrame: 675,
    endFrame: 703,
    durationSec: 0.47,
    text: 'Toby sneezed...',
    speaker: 'narrator',
  },
  {
    id: 'vo_04b',
    file: 'audio/iss_countries/vo_04b.wav',
    startFrame: 730,
    endFrame: 940,
    durationSec: 3.497,
    text: 'landed in Rome, broke dry spaghetti in half, and got chased by an angry Italian chef!',
    speaker: 'narrator',
  },
  {
    id: 'vo_04c',
    file: 'audio/iss_countries/vo_04c.wav',
    startFrame: 944,
    endFrame: 1021,
    durationSec: 1.286,
    text: 'Mamma mia! You broke the pasta!',
    speaker: 'italianChef',
  },
  {
    id: 'vo_05a',
    file: 'audio/iss_countries/vo_05a.wav',
    startFrame: 1029,
    endFrame: 1111,
    durationSec: 1.362,
    text: 'Chad tried to teleport to Paris...',
    speaker: 'narrator',
  },
  {
    id: 'vo_05b',
    file: 'audio/iss_countries/vo_05b.wav',
    startFrame: 1149,
    endFrame: 1314,
    durationSec: 2.758,
    text: 'instead he landed beside a camel in Egypt getting chased by a mummy!',
    speaker: 'narrator',
  },
  {
    id: 'vo_06a',
    file: 'audio/iss_countries/vo_06a.wav',
    startFrame: 1322,
    endFrame: 1414,
    durationSec: 1.525,
    text: 'Even Grandma Rose accidentally said it...',
    speaker: 'narrator',
  },
  {
    id: 'vo_06b',
    file: 'audio/iss_countries/vo_06b.wav',
    startFrame: 1440,
    endFrame: 1570,
    durationSec: 2.16,
    text: 'and started juggling a soccer ball on Copacabana beach!',
    speaker: 'narrator',
  },
  {
    id: 'vo_07a',
    file: 'audio/iss_countries/vo_07a.wav',
    startFrame: 1578,
    endFrame: 1751,
    durationSec: 2.888,
    text: 'Me? I stay home, zero jet lag. Until Chad grabbed my coat and screamed:',
    speaker: 'narrator',
  },
  {
    id: 'vo_07b',
    file: 'audio/iss_countries/vo_07b.wav',
    startFrame: 1755,
    endFrame: 1798,
    durationSec: 0.724,
    text: 'Come with me, bro!',
    speaker: 'chad',
  },
  {
    id: 'vo_07c',
    file: 'audio/iss_countries/vo_07c.wav',
    startFrame: 1836,
    endFrame: 1981,
    durationSec: 2.417,
    text: 'Boom! We spawned in Paris holding baguettes under the Eiffel Tower!',
    speaker: 'narrator',
  },
  {
    id: 'vo_08a',
    file: 'audio/iss_countries/vo_08a.wav',
    startFrame: 1989,
    endFrame: 2047,
    durationSec: 0.97,
    text: 'Chad panicked, yelled it again...',
    speaker: 'narrator',
  },
  {
    id: 'vo_08b',
    file: 'audio/iss_countries/vo_08b.wav',
    startFrame: 2076,
    endFrame: 2246,
    durationSec: 2.838,
    text: 'and dropped us straight into Istanbul with Cappadocia balloons in the sky!',
    speaker: 'narrator',
  },
  {
    id: 'vo_08c',
    file: 'audio/iss_countries/vo_08c.wav',
    startFrame: 2254,
    endFrame: 2561,
    durationSec: 5.109,
    text: 'The Turkish ice cream master tricked Chad three times in a row while calmly serving me hot Turkish tea and baklava!',
    speaker: 'narrator',
  },
  {
    id: 'vo_08d',
    file: 'audio/iss_countries/vo_08d.wav',
    startFrame: 2565,
    endFrame: 2617,
    durationSec: 0.872,
    text: 'Too slow, my friend!',
    speaker: 'turkishChef',
  },
  {
    id: 'vo_09',
    file: 'audio/iss_countries/vo_09.wav',
    startFrame: 2625,
    endFrame: 2745,
    durationSec: 1.996,
    text: 'Chad got mad and spammed it ten times to escape!',
    speaker: 'narrator',
  },
  {
    id: 'vo_10',
    file: 'audio/iss_countries/vo_10.wav',
    startFrame: 2838,
    endFrame: 2994,
    durationSec: 2.597,
    text: 'Now Chad is stuck in Antarctica with four disappointed penguins.',
    speaker: 'narrator',
  },
  {
    id: 'vo_11',
    file: 'audio/iss_countries/vo_11.wav',
    startFrame: 3040,
    endFrame: 3274,
    durationSec: 3.904,
    text: "Meanwhile I'm still in Istanbul drinking free Turkish tea. Honestly, I might say it once more.",
    speaker: 'narrator',
  },
];

export const ISS_COUNTRIES_TIMELINE = {
  fps: ISS_COUNTRIES_FPS,
  durationFrames: ISS_COUNTRIES_DURATION,
  lines: ISS_COUNTRIES_LINES,
  exceptMeZoomFrame: 330,
  recordScratchFrame: 2827,
  silenceEndFrame: 3040,
  winkFrame: 3282,
  fadeOutStartFrame: 3340,
  issTriggers: [
    {id: 'iss_hook', frame: 93, duration: 30, sfx: 'issSingle' as const, label: 'ISS!'},
    {id: 'iss_japan', frame: 410, duration: 24, sfx: 'issSingle' as const, label: 'ISS!'},
    {id: 'iss_italy', frame: 705, duration: 24, sfx: 'issHype' as const, label: 'ISS!'},
    {id: 'iss_egypt', frame: 1113, duration: 34, sfx: 'issDouble' as const, label: 'ISS! ISS!'},
    {id: 'iss_brazil', frame: 1416, duration: 24, sfx: 'issSingle' as const, label: 'ISS!'},
    {id: 'iss_france', frame: 1800, duration: 34, sfx: 'issTriple' as const, label: 'ISS! ISS! ISS!'},
    {id: 'iss_turkey', frame: 2049, duration: 26, sfx: 'issHype' as const, label: 'ISS!'},
    {id: 'iss_spam', frame: 2747, duration: 40, sfx: 'issTripleHype' as const, label: 'ISS! ISS! ISS!'},
    {id: 'iss_final', frame: 3300, duration: 36, sfx: 'issTripleHype' as const, label: 'ISS! ISS! ISS!'},
  ],
  flashFrames: [120, 330, 430, 726, 1145, 1436, 1832, 2072, 2747, 2767, 2787, 2807, 2827, 3040, 3300],
  scenes: {
    s1Hook: {start: 0, end: 229},
    s2ExceptMe: {start: 229, end: 360},
    s3JapanSetup: {start: 360, end: 430},
    s3JapanLand: {start: 430, end: 675},
    s4ItalySetup: {start: 675, end: 726},
    s4ItalyLand: {start: 726, end: 1029},
    s5EgyptSetup: {start: 1029, end: 1145},
    s5EgyptLand: {start: 1145, end: 1322},
    s6BrazilSetup: {start: 1322, end: 1436},
    s6BrazilLand: {start: 1436, end: 1578},
    s7MascotAmbush: {start: 1578, end: 1832},
    s7FranceLand: {start: 1832, end: 1989},
    s8TurkeySetup: {start: 1989, end: 2072},
    s8TurkeyLand: {start: 2072, end: 2625},
    s9SpamSetup: {start: 2625, end: 2747},
    s9GlitchMontage: {start: 2747, end: 2827},
    s10Antarctica: {start: 2827, end: 3040},
    s11IstanbulFinale: {start: 3040, end: 3370},
  },
} as const;

// ============================================================================
// IN THIS TOWN, HUSS! HUSS! HUSS! vs. ISS! ISS! ISS! — PART 2 (ENGINE V12)
// 100% ffprobe-verified exact 60 FPS timeline (±0 frame drift, ZERO AURA)
// ============================================================================
export const HUSS_VS_ISS_V2_FPS = 60;
export const HUSS_VS_ISS_V2_DURATION = 2925; // 48.75s @ 60 FPS

export interface HussVsIssV2Line {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'blueHuss' | 'mascot';
}

export const HUSS_VS_ISS_V2_LINES: HussVsIssV2Line[] = [
  {
    id: 'vo_01',
    file: 'audio/huss_vs_iss_v2/vo_01.wav',
    startFrame: 6,
    endFrame: 205,
    durationSec: 3.314,
    text: 'In this town, the Blue HUSS Guy came back for a rematch with a giant golden megaphone!',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/huss_vs_iss_v2/vo_02.wav',
    startFrame: 211,
    endFrame: 293,
    durationSec: 1.366,
    text: 'The whole town ran for cover... except me.',
    speaker: 'narrator',
  },
  {
    id: 'vo_03',
    file: 'audio/huss_vs_iss_v2/vo_03.wav',
    startFrame: 323,
    endFrame: 491,
    durationSec: 2.793,
    text: 'Yo bro, I trained in the mountains! Taste Super HUSS 2.0!',
    speaker: 'blueHuss',
  },
  {
    id: 'vo_04',
    file: 'audio/huss_vs_iss_v2/vo_04.wav',
    startFrame: 543,
    endFrame: 721,
    durationSec: 2.972,
    text: "He blasted Dave's coffee and Toby's entire bench straight down the street!",
    speaker: 'narrator',
  },
  {
    id: 'vo_05a',
    file: 'audio/huss_vs_iss_v2/vo_05a.wav',
    startFrame: 729,
    endFrame: 781,
    durationSec: 0.864,
    text: 'Me? I calmly whispered one...',
    speaker: 'narrator',
  },
  {
    id: 'vo_05b',
    file: 'audio/huss_vs_iss_v2/vo_05b.wav',
    startFrame: 815,
    endFrame: 948,
    durationSec: 2.211,
    text: 'and everything snapped right back while delivering me a free pizza!',
    speaker: 'narrator',
  },
  {
    id: 'vo_06',
    file: 'audio/huss_vs_iss_v2/vo_06.wav',
    startFrame: 958,
    endFrame: 1183,
    durationSec: 3.748,
    text: 'Blue HUSS Guy snapped, rolled out a giant speaker tower, and challenged me in front of the whole town!',
    speaker: 'narrator',
  },
  {
    id: 'vo_07',
    file: 'audio/huss_vs_iss_v2/vo_07.wav',
    startFrame: 1252,
    endFrame: 1451,
    durationSec: 3.312,
    text: 'His mega blast shook the entire stadium and pushed the score to 99 to 0!',
    speaker: 'narrator',
  },
  {
    id: 'vo_08',
    file: 'audio/huss_vs_iss_v2/vo_08.wav',
    startFrame: 1457,
    endFrame: 1593,
    durationSec: 2.27,
    text: 'Bro, you are completely cooked! Bow down to the HUSS King!',
    speaker: 'blueHuss',
  },
  {
    id: 'vo_09',
    file: 'audio/huss_vs_iss_v2/vo_09.wav',
    startFrame: 1607,
    endFrame: 1787,
    durationSec: 2.998,
    text: 'I set down my tea, adjusted my sunglasses, and charged the forbidden triple...',
    speaker: 'narrator',
  },
  {
    id: 'vo_10',
    file: 'audio/huss_vs_iss_v2/vo_10.wav',
    startFrame: 1795,
    endFrame: 1859,
    durationSec: 1.073,
    text: 'Cute megaphone. Watch this.',
    speaker: 'mascot',
  },
  {
    id: 'vo_11',
    file: 'audio/huss_vs_iss_v2/vo_11.wav',
    startFrame: 1922,
    endFrame: 2141,
    durationSec: 3.643,
    text: 'Both sound waves collided in mid air until my triple ISS shattered his golden megaphone!',
    speaker: 'narrator',
  },
  {
    id: 'vo_12',
    file: 'audio/huss_vs_iss_v2/vo_12.wav',
    startFrame: 2149,
    endFrame: 2339,
    durationSec: 3.166,
    text: 'He flew across the arena and crash landed straight into a rubber duck kiddie pool!',
    speaker: 'narrator',
  },
  {
    id: 'vo_13',
    file: 'audio/huss_vs_iss_v2/vo_13.wav',
    startFrame: 2349,
    endFrame: 2516,
    durationSec: 2.787,
    text: 'Two seconds later, he walked over, bowed down, and begged me for one lesson.',
    speaker: 'narrator',
  },
  {
    id: 'vo_14',
    file: 'audio/huss_vs_iss_v2/vo_14.wav',
    startFrame: 2522,
    endFrame: 2624,
    durationSec: 1.704,
    text: 'Okay, you win... please teach me how to do it!',
    speaker: 'blueHuss',
  },
  {
    id: 'vo_15',
    file: 'audio/huss_vs_iss_v2/vo_15.wav',
    startFrame: 2632,
    endFrame: 2759,
    durationSec: 2.123,
    text: 'He took a deep breath, tried his hardest, and made this noise...',
    speaker: 'narrator',
  },
];

export const HUSS_VS_ISS_V2_TIMELINE = {
  fps: HUSS_VS_ISS_V2_FPS,
  durationFrames: HUSS_VS_ISS_V2_DURATION,
  lines: HUSS_VS_ISS_V2_LINES,
  exceptMeZoomFrame: 293,
  round1HussFrame: 493,
  round1IssFrame: 783,
  round2HussFrame: 1185,
  score99Frame: 1235,
  recordScratch1Frame: 1595,
  beamClashStartFrame: 1862,
  tripleIssBurstFrame: 1874,
  megaphoneShatterFrame: 2085,
  score999Frame: 2155,
  recordScratch2Frame: 2761,
  squeakFrame: 2788,
  winkFrame: 2832,
  finalIssFrame: 2852,
  fadeOutStartFrame: 2894,
  flashFrames: [150, 293, 493, 783, 1185, 1874, 2085, 2155, 2852],
  scenes: {
    s1Hook: {start: 0, end: 211},
    s2ExceptMe: {start: 211, end: 323},
    s3Round1Megaphone: {start: 323, end: 729},
    s4Round1IssCounter: {start: 729, end: 958},
    s5ArenaReveal: {start: 958, end: 1185},
    s6SuperHussOverdrive: {start: 1185, end: 1595},
    s7SilenceLockIn: {start: 1595, end: 1862},
    s8AnimeBeamClash: {start: 1862, end: 2149},
    s9DuckPoolCrash: {start: 2149, end: 2349},
    s10HumbledRematch: {start: 2349, end: 2632},
    s11SqueakWinkFinale: {start: 2632, end: 2925},
  },
} as const;

// 7. BuKasabadaBahaneler Timeline (45.00s, 60 FPS, 2700 frames — nonstop viral zero-gap ffprobe-locked)
export interface BahanelerLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'kerem';
}

export const BAHANELER_FPS = 60;
export const BAHANELER_DURATION = 2700; // 45.00s @ 60fps

export const BAHANELER_LINES: BahanelerLine[] = [
  {
    id: 'vo_01',
    file: 'audio/bahaneler/vo_01.wav',
    startFrame: 4,
    endFrame: 216,
    durationSec: 3.518,
    text: 'Bu kasabada herkesin uydurduğu bahaneler anında gerçek oluyor. Ben hariç.',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/bahaneler/vo_02.wav',
    startFrame: 219,
    endFrame: 437,
    durationSec: 3.631,
    text: 'Komşu Kerem işe gitmemek için yolda dinozor var dedi, sokağa dev T-Rex indi.',
    speaker: 'narrator',
  },
  {
    id: 'vo_03',
    file: 'audio/bahaneler/vo_03.wav',
    startFrame: 440,
    endFrame: 672,
    durationSec: 3.858,
    text: 'Zeynep Abla misafirden kaçmak için evim uçtu dedi, apartmanı bulutlara çıktı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_04',
    file: 'audio/bahaneler/vo_04.wav',
    startFrame: 675,
    endFrame: 904,
    durationSec: 3.804,
    text: 'Berber Hüseyin telefonum denize düştü dedi, dükkanın ortasında okyanus açıldı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_05',
    file: 'audio/bahaneler/vo_05.wav',
    startFrame: 907,
    endFrame: 1110,
    durationSec: 3.373,
    text: 'Ben mi? Asla bahane uydurmam. İşim varsa giderim, kilitlenirim.',
    speaker: 'narrator',
  },
  {
    id: 'vo_06',
    file: 'audio/bahaneler/vo_06.wav',
    startFrame: 1164,
    endFrame: 1416,
    durationSec: 4.194,
    text: 'Sıfır yalan, saf dürüstlük. Yağmurda şemsiyesiz yürüyüp tam saatinde çayımı içiyorum.',
    speaker: 'narrator',
  },
  {
    id: 'vo_07',
    file: 'audio/bahaneler/vo_07.wav',
    startFrame: 1419,
    endFrame: 1589,
    durationSec: 2.828,
    text: 'Müdüre bile canım istemedi deyip gözümü kırpmadan selam veriyorum.',
    speaker: 'narrator',
  },
  {
    id: 'vo_08a',
    file: 'audio/bahaneler/vo_08a.wav',
    startFrame: 1643,
    endFrame: 1678,
    durationSec: 0.576,
    text: 'Kerem güldü:',
    speaker: 'narrator',
  },
  {
    id: 'vo_08b',
    file: 'audio/bahaneler/vo_08b.wav',
    startFrame: 1682,
    endFrame: 1791,
    durationSec: 1.808,
    text: 'Kanka, dürüst yaşayan boşa yorulur!',
    speaker: 'kerem',
  },
  {
    id: 'vo_09',
    file: 'audio/bahaneler/vo_09.wav',
    startFrame: 1794,
    endFrame: 2014,
    durationSec: 3.66,
    text: 'Sonra Kerem faturadan kaçmak için ben aslında yokum dedi. Anında silindi.',
    speaker: 'narrator',
  },
  {
    id: 'vo_10',
    file: 'audio/bahaneler/vo_10.wav',
    startFrame: 2068,
    endFrame: 2167,
    durationSec: 1.644,
    text: 'Artık kasabanın en dürüst kralıyım.',
    speaker: 'narrator',
  },
  {
    id: 'vo_11',
    file: 'audio/bahaneler/vo_11.wav',
    startFrame: 2170,
    endFrame: 2388,
    durationSec: 3.631,
    text: 'Tamam. Sadece şu sıkıcı toplantıdan kaçmak için bir kere bahane uydurayım.',
    speaker: 'narrator',
  },
  {
    id: 'vo_12',
    file: 'audio/bahaneler/vo_12.wav',
    startFrame: 2396,
    endFrame: 2602,
    durationSec: 3.42,
    text: 'İki saniye sonra turuncu kedi güneş gözlüğü takıp arabamla önümden drift attı.',
    speaker: 'narrator',
  },
];

export const BAHANELER_TIMELINE = {
  fps: BAHANELER_FPS,
  durationFrames: BAHANELER_DURATION,
  lines: BAHANELER_LINES,
  benHaricZoomFrame: 178,
  hussHits: [
    {id: 'huss_1', frame: 1113, duration: 48},
    {id: 'huss_2', frame: 1592, duration: 48},
    {id: 'huss_3', frame: 2017, duration: 48, withBoom: true},
    {id: 'huss_4', frame: 2642, duration: 48},
  ],
  sfxCues: {
    trexDrop: 344,
    aptFly: 560,
    oceanOpen: 795,
    honestDing: 1007,
    teaRizz: 1279,
    salute: 1494,
    error404: 1929,
    keremDelete: 1949,
    vineBoom: 2017,
    tap: 2300,
    recordScratch: 2390,
    driftStart: 2414,
    boowomp: 2540,
    winkDing: 2620,
  },
  fadeOutStartFrame: 2672,
  scenes: {
    s1Sokak: {start: 0, end: 218},
    s2Trex: {start: 218, end: 439},
    s3UcanApartman: {start: 439, end: 674},
    s4OkyanusBerber: {start: 674, end: 906},
    s5AslaBahane: {start: 906, end: 1163},
    s6SafDurustluk: {start: 1163, end: 1418},
    s7Mudur: {start: 1418, end: 1642},
    s8KeremAlay: {start: 1642, end: 1793},
    s9KeremSilindi: {start: 1793, end: 2067},
    s10DurustKral: {start: 2067, end: 2169},
    s11ToplantiBahane: {start: 2169, end: 2394},
    s12KediDrift: {start: 2394, end: 2606},
    s13Wink: {start: 2606, end: 2700},
  },
} as const;

// 8. BuKasabadaIssGecmis Timeline (48.80s, 60 FPS, 2928 frames — Native Turkish +25%/+6Hz + glitch-free inline ISS!)
export interface IssGecmisLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'kerem';
}

export const ISS_GECMIS_FPS = 60;
export const ISS_GECMIS_DURATION = 2928; // 48.80s @ 60fps

export const ISS_GECMIS_LINES: IssGecmisLine[] = [
  {
    id: 'vo_01',
    file: 'audio/iss_gecmis/vo_01.wav',
    startFrame: 4,
    endFrame: 244,
    durationSec: 3.994,
    text: 'Bu kasabada her ISSS sesi dünyayı yüzlerce yıl geçmişe götürüyor. Ben hariç.',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/iss_gecmis/vo_02.wav',
    startFrame: 247,
    endFrame: 438,
    durationSec: 3.177,
    text: 'Komşu Mert sıcak kahvesini höpürdetip yanlışlıkla bir ISSS yaptı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_03',
    file: 'audio/iss_gecmis/vo_03.wav',
    startFrame: 441,
    endFrame: 699,
    durationSec: 4.289,
    text: 'Sokağın ortasında Osmanlı pazarı açıldı, baharatçılar ve kavuklu dedeler etrafımızı sardı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_04',
    file: 'audio/iss_gecmis/vo_04.wav',
    startFrame: 702,
    endFrame: 1011,
    durationSec: 5.136,
    text: 'Zeynep Teyze çayını üflerken bir ISS ISS daha kaçırdı, mahalle komple Antik Mısır piramitlerine ışınlandı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_05',
    file: 'audio/iss_gecmis/vo_05.wav',
    startFrame: 1014,
    endFrame: 1294,
    durationSec: 4.656,
    text: 'Kerem şov yapmak için üçlü ISS bastı, sokağı dev T-Rex’ler ve patlayan volkanlar bastı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_06',
    file: 'audio/iss_gecmis/vo_06.wav',
    startFrame: 1297,
    endFrame: 1650,
    durationSec: 5.879,
    text: 'Ben mi? Ağzımdan tek bir ISSS çıkmaz. Herkes dinozordan kaçarken ben 2026’da sessizce çayımı içiyorum.',
    speaker: 'narrator',
  },
  {
    id: 'vo_07a',
    file: 'audio/iss_gecmis/vo_07a.wav',
    startFrame: 1653,
    endFrame: 1687,
    durationSec: 0.566,
    text: 'Kerem güldü:',
    speaker: 'narrator',
  },
  {
    id: 'vo_07b',
    file: 'audio/iss_gecmis/vo_07b.wav',
    startFrame: 1691,
    endFrame: 1826,
    durationSec: 2.237,
    text: 'Kanka, geçmişe gitmeden tarih öğrenilmez!',
    speaker: 'kerem',
  },
  {
    id: 'vo_08',
    file: 'audio/iss_gecmis/vo_08.wav',
    startFrame: 1829,
    endFrame: 2107,
    durationSec: 4.626,
    text: 'Sonra Kerem dev bir üçlü ISSSS patlattı, dünya daha oluşmadan boş uzayda tek başına kaldı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_09',
    file: 'audio/iss_gecmis/vo_09.wav',
    startFrame: 2111,
    endFrame: 2244,
    durationSec: 2.214,
    text: 'Artık 2026’nın tek ve sessiz kralıyım.',
    speaker: 'narrator',
  },
  {
    id: 'vo_10',
    file: 'audio/iss_gecmis/vo_10.wav',
    startFrame: 2247,
    endFrame: 2469,
    durationSec: 3.688,
    text: 'Tamam. Sadece şu kaynar çaydan küçük bir yudum alayım, hiç ses çıkarmam.',
    speaker: 'narrator',
  },
  {
    id: 'vo_11',
    file: 'audio/iss_gecmis/vo_11.wav',
    startFrame: 2476,
    endFrame: 2830,
    durationSec: 5.892,
    text: 'Ağzımdan yanlışlıkla tek bir ISSS kaçtı. İki saniye sonra Osmanlı pazarında fesli T-Rex’e çay satarken buldum kendimi.',
    speaker: 'narrator',
  },
];

export const ISS_GECMIS_TIMELINE = {
  fps: ISS_GECMIS_FPS,
  durationFrames: ISS_GECMIS_DURATION,
  lines: ISS_GECMIS_LINES,
  benHaricZoomFrame: 211,
  issWarps: [
    {id: 'iss_intro', frame: 50, duration: 24, kind: 'issSingle' as const, label: 'ISSS!', playAudio: false, portal: false},
    {id: 'iss_osmanli', frame: 390, duration: 28, kind: 'issSingle' as const, label: 'ISSS!', playAudio: false, portal: true},
    {id: 'iss_misir', frame: 796, duration: 32, kind: 'issDouble' as const, label: 'ISS! ISS!', playAudio: false, portal: true},
    {id: 'iss_dino', frame: 1093, duration: 34, kind: 'issTriple' as const, label: 'ISS! ISS! ISS!', playAudio: false, portal: true},
    {id: 'iss_no_iss', frame: 1388, duration: 24, kind: 'issSingle' as const, label: 'ISSS! ✕', playAudio: false, portal: false, isBlocked: true},
    {id: 'iss_bigbang', frame: 1907, duration: 36, kind: 'issTripleHype' as const, label: 'ISSSSS!', playAudio: false, portal: true, withBoom: true},
    {id: 'iss_accidental', frame: 2557, duration: 28, kind: 'issSingle' as const, label: 'ISSS!', playAudio: false, portal: true},
    {id: 'iss_finale', frame: 2868, duration: 44, kind: 'issTripleHype' as const, label: 'ISSSSS!', playAudio: true, portal: false},
  ],
  sfxCues: {
    coffeeSlurp: 310,
    osmanliWarp: 408,
    misirWarp: 816,
    dinoWarp: 1114,
    teaRizz: 1490,
    spaceWarp: 1924,
    spaceError: 1966,
    tap: 2380,
    recordScratch: 2468,
    trexTeaWarp: 2576,
    chaChing: 2700,
    boowomp: 2775,
    winkDing: 2847,
  },
  fadeOutStartFrame: 2898,
  scenes: {
    s1Modern2026: {start: 0, end: 246},
    s2MertIss: {start: 246, end: 408},
    s3OsmanliPazari: {start: 408, end: 701},
    s4AntikMisir: {start: 701, end: 1013},
    s5DinozorCagi: {start: 1013, end: 1296},
    s6Sessiz2026: {start: 1296, end: 1652},
    s7KeremAlay: {start: 1652, end: 1828},
    s8BuyukPatlama: {start: 1828, end: 2110},
    s9Kral2026: {start: 2110, end: 2246},
    s10KaynarCay: {start: 2246, end: 2475},
    s11OsmanliTrexCay: {start: 2475, end: 2834},
    s12WinkFinal: {start: 2834, end: 2928},
  },
} as const;

// 9. BuKasabadaHussUtopya Timeline (48.43s, 60 FPS, 2906 frames — Native Turkish +25%/+6Hz + glitch-free inline HUSS!)
export interface HussUtopyaLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'arda';
}

export const HUSS_UTOPYA_FPS = 60;
export const HUSS_UTOPYA_DURATION = 2906; // 48.43s @ 60fps

export const HUSS_UTOPYA_LINES: HussUtopyaLine[] = [
  {
    id: 'vo_01',
    file: 'audio/huss_utopya/vo_01.wav',
    startFrame: 4,
    endFrame: 217,
    durationSec: 3.544,
    text: 'Bu kasabada her HUSS seni bambaşka bir ütopyaya ışınlıyor. Ben hariç.',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/huss_utopya/vo_02.wav',
    startFrame: 220,
    endFrame: 512,
    durationSec: 4.854,
    text: 'Komşu Berk kahvaltıda yanlışlıkla bir HUSS kaçırdı, kendini dev çikolata şelalesinin ortasında buldu.',
    speaker: 'narrator',
  },
  {
    id: 'vo_03',
    file: 'audio/huss_utopya/vo_03.wav',
    startFrame: 515,
    endFrame: 805,
    durationSec: 4.833,
    text: 'Hülya Teyze çayını üflerken iki kez HUSS HUSS dedi, her şeyin bedava olduğu altın bulut şehrine uçtu.',
    speaker: 'narrator',
  },
  {
    id: 'vo_04',
    file: 'audio/huss_utopya/vo_04.wav',
    startFrame: 808,
    endFrame: 1089,
    durationSec: 4.679,
    text: 'Emir şov yapıp üçlü HUSS bastı, sınırsız internetli dev neon oyun gezegenine ışınlandı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_05',
    file: 'audio/huss_utopya/vo_05.wav',
    startFrame: 1092,
    endFrame: 1454,
    durationSec: 6.023,
    text: 'Ben mi? Ağzımdan tek bir HUSS çıkmaz. Herkes ütopyada keyif çatarken ben 2026’da sessizce çayımı içiyorum.',
    speaker: 'narrator',
  },
  {
    id: 'vo_06a',
    file: 'audio/huss_utopya/vo_06a.wav',
    startFrame: 1457,
    endFrame: 1493,
    durationSec: 0.592,
    text: 'Arda güldü:',
    speaker: 'narrator',
  },
  {
    id: 'vo_06b',
    file: 'audio/huss_utopya/vo_06b.wav',
    startFrame: 1497,
    endFrame: 1657,
    durationSec: 2.662,
    text: 'Kanka, gerçek dünyada takılan tek dinozor sensin!',
    speaker: 'arda',
  },
  {
    id: 'vo_07',
    file: 'audio/huss_utopya/vo_07.wav',
    startFrame: 1660,
    endFrame: 2045,
    durationSec: 6.403,
    text: 'Sonra Arda en kusursuz ütopya için dev bir HUSS patlattı, evren fazla mükemmel olunca bembeyaz bekleme odasına sıkıştı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_08',
    file: 'audio/huss_utopya/vo_08.wav',
    startFrame: 2049,
    endFrame: 2183,
    durationSec: 2.218,
    text: 'Artık 2026’nın tek ve gerçek kralıyım.',
    speaker: 'narrator',
  },
  {
    id: 'vo_09',
    file: 'audio/huss_utopya/vo_09.wav',
    startFrame: 2186,
    endFrame: 2406,
    durationSec: 3.661,
    text: 'Tamam. Sadece şu odanın ortasından tek bir adım atayım, hiç ses çıkarmam.',
    speaker: 'narrator',
  },
  {
    id: 'vo_10',
    file: 'audio/huss_utopya/vo_10.wav',
    startFrame: 2413,
    endFrame: 2807,
    durationSec: 6.552,
    text: 'Ayağım bloğa basınca yanlışlıkla minik bir HUSS kaçtı. İki saniye sonra sonsuz Pazartesi ve dev matematik sınavı ütopyasında kaldım.',
    speaker: 'narrator',
  },
];

export const HUSS_UTOPYA_TIMELINE = {
  fps: HUSS_UTOPYA_FPS,
  durationFrames: HUSS_UTOPYA_DURATION,
  lines: HUSS_UTOPYA_LINES,
  benHaricZoomFrame: 180,
  hussWarps: [
    {id: 'huss_intro', frame: 50, duration: 24, label: 'HUSS!', playAudio: false, portal: false},
    {id: 'huss_choco', frame: 323, duration: 26, label: 'HUSS!', playAudio: false, portal: true},
    {id: 'huss_cloud', frame: 620, duration: 34, label: 'HUSS! HUSS!', playAudio: false, portal: true},
    {id: 'huss_cyber', frame: 868, duration: 42, label: 'HUSS! HUSS! HUSS!', playAudio: false, portal: true},
    {id: 'huss_no_huss', frame: 1183, duration: 24, label: 'HUSS! ✕', playAudio: false, portal: false, isBlocked: true},
    {id: 'huss_mega', frame: 1788, duration: 48, label: 'HUUUSSSS!', playAudio: false, portal: true, withBoom: true},
    {id: 'huss_brick', frame: 2522, duration: 26, label: 'HUSS!', playAudio: false, portal: true},
    {id: 'huss_finale', frame: 2846, duration: 46, label: 'HUSS!', playAudio: true, portal: false},
  ],
  sfxCues: {
    coffeeSlurp: 270,
    chocoWarp: 342,
    cloudWarp: 644,
    cyberWarp: 898,
    teaRizz: 1320,
    whiteVoidWarp: 1811,
    loadingError: 1865,
    tap: 2316,
    recordScratch: 2404,
    examWarp: 2542,
    examBell: 2671,
    boowomp: 2746,
    winkDing: 2824,
  },
  fadeOutStartFrame: 2876,
  scenes: {
    s1Modern2026: {start: 0, end: 219},
    s2CikolataUtopya: {start: 219, end: 514},
    s3AltinBulut: {start: 514, end: 807},
    s4NeonOyun: {start: 807, end: 1091},
    s5Sessiz2026: {start: 1091, end: 1456},
    s6ArdaAlay: {start: 1456, end: 1659},
    s7BeklemeOdasi: {start: 1659, end: 2048},
    s8Kral2026: {start: 2048, end: 2185},
    s9SivriBlok: {start: 2185, end: 2412},
    s10SonsuzPazartesi: {start: 2412, end: 2811},
    s11WinkFinal: {start: 2811, end: 2906},
  },
} as const;

// ============================================================================
// WATCH IN THIS TOWN — CHANNEL MASCOT STUDIO INTRO + OWN-VIDEOS BEAT MONTAGE
// 100% ffprobe + audio-onset verified exact 60 FPS timeline (±0 frame drift, ZERO AURA)
// Audio: Extracted exact Reel audio (11.4939s -> 690 frames @ 60 FPS)
// ============================================================================
export const WATCH_EDIT_FPS = 60;
export const WATCH_EDIT_DURATION = 690; // 11.50s @ 60 FPS (seamless loop!)

export interface WatchIntroBeat {
  id: string;
  start: number;
  end: number;
  text: string;
  phase: 'fallBack' | 'standAndSnap';
  isPunchline?: boolean;
}

export interface WatchMontageCut {
  id: string;
  clip: string;
  start: number;
  end: number;
  label: string;
  highlightWord?: string;
  flashColor: string;
  isMajorDrop?: boolean;
  /** Safe vertical placement so callouts NEVER overlap source scoreboards or subtitles */
  textTop?: string;
}

/**
 * Exact reference-matched intro beats with crisp pure-black screen cuts between EVERY beat:
 * - 0..44:   "Watch Netflix" (stands -> falls straight backward!)   -> 44..48 BLACK
 * - 48..96:  "Watch YouTube" (stands -> falls straight backward!)   -> 96..100 BLACK
 * - 100..152:"Scroll on TikTok" (stands -> falls straight backward!)-> 152..156 BLACK
 * - 156..206:"Watch Disney" (stands -> falls straight backward!)    -> 206..211 BLACK
 * - 211..318:"Watch in this town" (flat on back -> RISES STRAIGHT UP -> RAISES HAND -> FINGER SNAP @ 296!) -> 318..322 BLACK
 */
export const WATCH_EDIT_INTRO_BEATS: WatchIntroBeat[] = [
  {id: 'b1_movie', start: 0, end: 44, text: '"Watch a Movie"', phase: 'fallBack'},
  {id: 'b2_series', start: 48, end: 96, text: '"Binge a Series"', phase: 'fallBack'},
  {id: 'b3_anime', start: 100, end: 152, text: '"Watch Anime"', phase: 'fallBack'},
  {id: 'b4_twitch', start: 156, end: 206, text: '"Watch Twitch"', phase: 'fallBack'},
  {
    id: 'b5_town_rise',
    start: 211,
    end: 318,
    text: '"Watch In This Town"',
    phase: 'standAndSnap',
    isPunchline: true,
  },
];

export const WATCH_EDIT_MONTAGE_CUTS: WatchMontageCut[] = [
  {
    id: 'c01',
    clip: 'clips/watch_edit/clip_01.mp4',
    start: 322,
    end: 362,
    label: 'IN THIS',
    highlightWord: 'TOWN',
    flashColor: 'rgba(255, 255, 255, 0.85)',
    isMajorDrop: true,
  },
  {
    id: 'c02',
    clip: 'clips/watch_edit/clip_02.mp4',
    start: 362,
    end: 392,
    label: 'THIS',
    flashColor: 'rgba(255, 255, 255, 0.45)',
  },
  {
    id: 'c03',
    clip: 'clips/watch_edit/clip_03.mp4',
    start: 392,
    end: 433,
    label: 'TOWN',
    flashColor: 'rgba(250, 204, 21, 0.55)',
    isMajorDrop: true,
  },
  {
    id: 'c04',
    clip: 'clips/watch_edit/clip_04.mp4',
    start: 433,
    end: 470,
    label: 'IN',
    flashColor: 'rgba(255, 255, 255, 0.45)',
    textTop: '14%',
  },
  {
    id: 'c05',
    clip: 'clips/watch_edit/clip_05.mp4',
    start: 470,
    end: 488,
    label: 'THIS',
    flashColor: 'rgba(56, 189, 248, 0.55)',
    textTop: '16%',
  },
  {
    id: 'c06',
    clip: 'clips/watch_edit/clip_06.mp4',
    start: 488,
    end: 544,
    label: 'TOWN',
    flashColor: 'rgba(250, 204, 21, 0.65)',
    isMajorDrop: true,
    textTop: '16%',
  },
  {
    id: 'c07',
    clip: 'clips/watch_edit/clip_07.mp4',
    start: 544,
    end: 577,
    label: 'IN',
    highlightWord: 'THIS',
    flashColor: 'rgba(255, 255, 255, 0.6)',
    isMajorDrop: true,
    textTop: '80%',
  },
  {
    id: 'c08',
    clip: 'clips/watch_edit/clip_08.mp4',
    start: 577,
    end: 602,
    label: 'TOWN',
    flashColor: 'rgba(255, 255, 255, 0.45)',
    textTop: '14%',
  },
  {
    id: 'c09',
    clip: 'clips/watch_edit/clip_09.mp4',
    start: 602,
    end: 653,
    label: 'IN THIS',
    highlightWord: 'TOWN',
    flashColor: 'rgba(250, 204, 21, 0.62)',
    isMajorDrop: true,
    textTop: '14%',
  },
  {
    id: 'c10',
    clip: 'clips/watch_edit/clip_10.mp4',
    start: 653,
    end: 684,
    label: 'IN THIS',
    highlightWord: 'TOWN!',
    flashColor: 'rgba(255, 255, 255, 0.85)',
    isMajorDrop: true,
    textTop: '80%',
  },
];

export const WATCH_EDIT_TIMELINE = {
  fps: WATCH_EDIT_FPS,
  totalFrames: WATCH_EDIT_DURATION,
  audioFile: 'audio/watch_edit/reel_audio.wav',
  snapSfxFile: 'audio/watch_edit/finger_snap.wav',
  standUpStartFrame: 211,
  snapReadyFrame: 252,
  fingerSnapFrame: 296,
  dropBlackStartFrame: 318,
  dropFrame: 322,
  blackLoopStartFrame: 684,
  introBeats: WATCH_EDIT_INTRO_BEATS,
  montageCuts: WATCH_EDIT_MONTAGE_CUTS,
  majorImpactFrames: [322, 392, 488, 544, 602, 653],
} as const;

// ============================================================================
// IN THIS TOWN, EVERYONE MAKES "IN THIS TOWN" VIDEOS... EXCEPT ME — V2 FAST
// Home-to-Mansion Match Cuts, 16 Pro Camera Angles, 49.60s @ 60 FPS (ZERO AURA)
// ============================================================================
export const MAKES_VIDEOS_FPS = 60;
export const MAKES_VIDEOS_DURATION = 2976; // 49.60s @ 60 FPS (fast viral pacing!)

export interface MakesVideosLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'dave' | 'chad' | 'mascot';
}

export const MAKES_VIDEOS_LINES: MakesVideosLine[] = [
  {
    id: 'vo_01',
    file: 'audio/makes_videos_v2/vo_01.wav',
    startFrame: 4,
    endFrame: 133,
    durationSec: 2.137,
    text: 'In this town, everyone makes In This Town videos!',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/makes_videos_v2/vo_02.wav',
    startFrame: 136,
    endFrame: 329,
    durationSec: 3.204,
    text: "Every street is a film set, everyone's getting rich... except me.",
    speaker: 'narrator',
  },
  {
    id: 'vo_03',
    file: 'audio/makes_videos_v2/vo_03.wav',
    startFrame: 352,
    endFrame: 641,
    durationSec: 4.804,
    text: 'Dave filmed ten seconds in his bedroom—boom, fifty million views and a marble mansion!',
    speaker: 'narrator',
  },
  {
    id: 'vo_04',
    file: 'audio/makes_videos_v2/vo_04.wav',
    startFrame: 644,
    endFrame: 844,
    durationSec: 3.323,
    text: 'Smash subscribe, bro! This gold car paid itself off in five minutes!',
    speaker: 'dave',
  },
  {
    id: 'vo_05',
    file: 'audio/makes_videos_v2/vo_05.wav',
    startFrame: 848,
    endFrame: 1113,
    durationSec: 4.409,
    text: 'Toby filmed his breakfast toast in his kitchen—boom, three luxury mansions before lunch!',
    speaker: 'narrator',
  },
  {
    id: 'vo_06',
    file: 'audio/makes_videos_v2/vo_06.wav',
    startFrame: 1117,
    endFrame: 1336,
    durationSec: 3.644,
    text: 'Even Grandma Rose launched a drone in her living room and retired on a rooftop resort!',
    speaker: 'narrator',
  },
  {
    id: 'vo_07',
    file: 'audio/makes_videos_v2/vo_07.wav',
    startFrame: 1340,
    endFrame: 1525,
    durationSec: 3.077,
    text: "Me? I'm honestly so sick of this trend! I refuse to sell out.",
    speaker: 'narrator',
  },
  {
    id: 'vo_08',
    file: 'audio/makes_videos_v2/vo_08.wav',
    startFrame: 1528,
    endFrame: 1664,
    durationSec: 2.258,
    text: 'Haha! Enjoy your tiny room, bro!',
    speaker: 'chad',
  },
  {
    id: 'vo_09',
    file: 'audio/makes_videos_v2/vo_09.wav',
    startFrame: 1668,
    endFrame: 1873,
    durationSec: 3.415,
    text: 'Okay... I have forty-seven cents and rent is due in ten minutes.',
    speaker: 'narrator',
  },
  {
    id: 'vo_10',
    file: 'audio/makes_videos_v2/vo_10.wav',
    startFrame: 1890,
    endFrame: 2077,
    durationSec: 3.116,
    text: 'Alright, fine! Rent wins. Watch me make ONE video.',
    speaker: 'mascot',
  },
  {
    id: 'vo_11',
    file: 'audio/makes_videos_v2/vo_11.wav',
    startFrame: 2081,
    endFrame: 2357,
    durationSec: 4.599,
    text: 'In this town, everyone makes In This Town videos... except me. Wait—did I just create a paradox?',
    speaker: 'mascot',
  },
  {
    id: 'vo_12',
    file: 'audio/makes_videos_v2/vo_12.wav',
    startFrame: 2366,
    endFrame: 2638,
    durationSec: 4.522,
    text: 'Two seconds later, I broke the algorithm! One billion views and cash raining everywhere!',
    speaker: 'narrator',
  },
  {
    id: 'vo_13',
    file: 'audio/makes_videos_v2/vo_13.wav',
    startFrame: 2642,
    endFrame: 2795,
    durationSec: 2.545,
    text: 'Now I own the penthouse, the diamond plaque, and half the town.',
    speaker: 'narrator',
  },
  {
    id: 'vo_14',
    file: 'audio/makes_videos_v2/vo_14.wav',
    startFrame: 2799,
    endFrame: 2935,
    durationSec: 2.263,
    text: 'Still sick of this trend... right after part two tomorrow.',
    speaker: 'narrator',
  },
];

export const MAKES_VIDEOS_TIMELINE = {
  fps: MAKES_VIDEOS_FPS,
  durationFrames: MAKES_VIDEOS_DURATION,
  lines: MAKES_VIDEOS_LINES,
  exceptMeZoomFrame: 329,
  daveMansionCutFrame: 476,
  tobyMansionCutFrame: 978,
  grandmaResortCutFrame: 1226,
  chadRevFrame: 1528,
  boowompFrame: 1750,
  recordScratchFrame: 1874,
  ringLightFlashFrame: 1995,
  uploadBoomFrame: 2362,
  winkFrame: 2936,
  fadeOutStartFrame: 2954,
  flashFrames: [329, 476, 978, 1226, 1995, 2362, 2642],
  scenes: {
    s1MetropolisCrane: {start: 0, end: 272},
    s2ExceptMeSidewalk: {start: 272, end: 352},
    s3DaveBedroomBefore: {start: 352, end: 476},
    s4DaveMansionAfter: {start: 476, end: 848},
    s5TobyKitchenBefore: {start: 848, end: 978},
    s6TobyMansionAfter: {start: 978, end: 1117},
    s7GrandmaHomeBefore: {start: 1117, end: 1226},
    s8GrandmaResortAfter: {start: 1226, end: 1340},
    s9MascotBrokeApt: {start: 1340, end: 1528},
    s10ChadOutsideFlex: {start: 1528, end: 1668},
    s11FortySevenCents: {start: 1668, end: 1874},
    s12MascotLocksInApt: {start: 1874, end: 2081},
    s13ParadoxRec: {start: 2081, end: 2362},
    s14AlgorithmCrash: {start: 2362, end: 2642},
    s15PenthouseBoss: {start: 2642, end: 2905},
    s16WinkLoopEnd: {start: 2905, end: 2976},
  },
} as const;

// ============================================================================
// IN THIS TOWN, EVERYONE BLASTS HUSS PHONK... EXCEPT ME (ENGINE V13)
// 100% ffprobe + beat-onset locked 60 FPS timeline (±0 frame drift, ZERO AURA)
// ============================================================================
export const HUSS_PHONK_FPS = 60;
export const HUSS_PHONK_DURATION = 1686; // 28.10s @ 60 FPS

export interface HussPhonkLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'mascot';
}

export const HUSS_PHONK_LINES: HussPhonkLine[] = [
  {
    id: 'vo_01',
    file: 'audio/huss_phonk/vo_01.wav',
    startFrame: 4,
    endFrame: 201,
    durationSec: 3.267,
    text: 'In this town, everyone blasts HUSS phonk nonstop... except me.',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/huss_phonk/vo_02.wav',
    startFrame: 1156,
    endFrame: 1325,
    durationSec: 2.804,
    text: 'My tea just spilled. Okay—watch how a REAL edit hits.',
    speaker: 'mascot',
  },
  {
    id: 'vo_03',
    file: 'audio/huss_phonk/vo_03.wav',
    startFrame: 1612,
    endFrame: 1661,
    durationSec: 0.813,
    text: 'Stay quiet next time.',
    speaker: 'mascot',
  },
];

export const HUSS_PHONK_TIMELINE = {
  fps: HUSS_PHONK_FPS,
  durationFrames: HUSS_PHONK_DURATION,
  lines: HUSS_PHONK_LINES,
  musicStartFrame: 228,
  musicEndFrame: 1148,
  exceptMeZoomFrame: 174,
  dropFrame: 316,
  recordScratchFrame: 1148,
  fingerSnapFrame: 1338,
  climaxBlackStartFrame: 1352,
  climaxDropFrame: 1356,
  winkFrame: 1662,
  blackLoopStartFrame: 1680,
  // Exact beat-hit timestamps for zoom punch, micro tilt & blink-cuts!
  blitzHits: [
    {id: 'h1', start: 232, end: 246, who: 'dave' as const, word: 'HUSS!'},
    {id: 'h2', start: 246, end: 258, who: 'toby' as const, word: 'HUSS!'},
    {id: 'h3', start: 258, end: 292, who: 'grandma' as const, word: 'HUSS!'},
    {id: 'h4', start: 292, end: 304, who: 'chad' as const, word: 'HUSS!'},
    {id: 'h5', start: 304, end: 316, who: 'all' as const, word: 'PHONK!'},
  ],
  beatCutFrames: [
    232, 246, 258, 292, 304, 316, 366, 418, 468, 498, 550, 602, 678, 732, 786, 856, 912, 960, 1000,
    1356, 1420, 1485, 1555,
  ],
  majorImpactFrames: [174, 316, 498, 678, 856, 1000, 1338, 1356, 1420, 1485],
  scenes: {
    s1HookWide: {start: 0, end: 72},
    s2HookSpeakers: {start: 72, end: 140},
    s3HookExceptMe: {start: 140, end: 228},
    s4BlitzHuss: {start: 228, end: 316},
    s5DaveDriftEdit: {start: 316, end: 498},
    s6TobySubwooferEdit: {start: 498, end: 678},
    s7GrandmaPhonkEdit: {start: 678, end: 856},
    s8WholeTownMob: {start: 856, end: 1000},
    s9MascotQuietCafe: {start: 1000, end: 1148},
    s10TeaSpillSnap: {start: 1148, end: 1352},
    s11GoldenIssClimax: {start: 1356, end: 1680},
  },
} as const;

// ============================================================================
// BU KASABADA HERKES HUSS PHONK AÇIYOR... BEN HARİÇ (TÜRKÇE V13)
// 100% ffprobe + beat-onset locked 60 FPS timeline (±0 frame drift, ZERO AURA)
// ============================================================================
export const TR_HUSS_PHONK_FPS = 60;
export const TR_HUSS_PHONK_DURATION = 1718; // 28.63s @ 60 FPS

export const TR_HUSS_PHONK_LINES: HussPhonkLine[] = [
  {
    id: 'vo_01',
    file: 'audio/huss_phonk_tr/vo_01.wav',
    startFrame: 4,
    endFrame: 173,
    durationSec: 2.802,
    text: 'Bu kasabada herkes durmadan HUSS phonk açıyor... ben hariç.',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/huss_phonk_tr/vo_02.wav',
    startFrame: 1154,
    endFrame: 1363,
    durationSec: 3.476,
    text: 'Çayım döküldü. Tamam, gerçek edit nasıl olur izle.',
    speaker: 'mascot',
  },
  {
    id: 'vo_03',
    file: 'audio/huss_phonk_tr/vo_03.wav',
    startFrame: 1622,
    endFrame: 1693,
    durationSec: 1.181,
    text: 'Bir dahakine sessiz olun.',
    speaker: 'mascot',
  },
];

export const TR_HUSS_PHONK_TIMELINE = {
  fps: TR_HUSS_PHONK_FPS,
  durationFrames: TR_HUSS_PHONK_DURATION,
  lines: TR_HUSS_PHONK_LINES,
  musicStartFrame: 228,
  musicEndFrame: 1148,
  exceptMeZoomFrame: 162,
  dropFrame: 316,
  recordScratchFrame: 1148,
  fingerSnapFrame: 1372,
  climaxBlackStartFrame: 1386,
  climaxDropFrame: 1390,
  winkFrame: 1694,
  blackLoopStartFrame: 1712,
  blitzHits: [
    {id: 'h1', start: 232, end: 246, who: 'dave' as const, word: 'HUSS!'},
    {id: 'h2', start: 246, end: 258, who: 'toby' as const, word: 'HUSS!'},
    {id: 'h3', start: 258, end: 292, who: 'grandma' as const, word: 'HUSS!'},
    {id: 'h4', start: 292, end: 304, who: 'chad' as const, word: 'HUSS!'},
    {id: 'h5', start: 304, end: 316, who: 'all' as const, word: 'PHONK!'},
  ],
  beatCutFrames: [
    232, 246, 258, 292, 304, 316, 366, 418, 468, 498, 550, 602, 678, 732, 786, 856, 912, 960, 1000,
    1390, 1454, 1518, 1584,
  ],
  majorImpactFrames: [162, 316, 498, 678, 856, 1000, 1372, 1390, 1454, 1518],
  scenes: {
    s1HookWide: {start: 0, end: 72},
    s2HookSpeakers: {start: 72, end: 136},
    s3HookExceptMe: {start: 136, end: 228},
    s4BlitzHuss: {start: 228, end: 316},
    s5DaveDriftEdit: {start: 316, end: 498},
    s6TobySubwooferEdit: {start: 498, end: 678},
    s7GrandmaPhonkEdit: {start: 678, end: 856},
    s8WholeTownMob: {start: 856, end: 1000},
    s9MascotQuietCafe: {start: 1000, end: 1148},
    s10TeaSpillSnap: {start: 1148, end: 1386},
    s11GoldenIssClimax: {start: 1390, end: 1712},
  },
} as const;

// 11. BuKasabadaVideoZengini Timeline (47.27s, 60 FPS, 2836 frames — ffprobe-locked 0-drift faster viral pace!)
export interface VideoZenginiLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'arda';
}

export const VIDEO_ZENGINI_FPS = 60;
export const VIDEO_ZENGINI_DURATION = 2836; // 47.27s @ 60fps

export const VIDEO_ZENGINI_LINES: VideoZenginiLine[] = [
  {
    id: 'vo_01',
    file: 'audio/video_zengini/vo_01.wav',
    startFrame: 6,
    endFrame: 230,
    durationSec: 3.72,
    text: "Bu kasabada herkes 'Bu kasabada' videosu çekip milyonlar kazanıyor. Ben hariç.",
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/video_zengini/vo_02.wav',
    startFrame: 242,
    endFrame: 491,
    durationSec: 4.14,
    text: 'Komşu Berk kamerayı yamuk bir patatese çevirip 3 saniye video attı, ertesi gün altın villa dikti.',
    speaker: 'narrator',
  },
  {
    id: 'vo_03',
    file: 'audio/video_zengini/vo_03.wav',
    startFrame: 502,
    endFrame: 702,
    durationSec: 3.331,
    text: 'Gül Teyze tost makinesinden video yükledi, algoritmayı kırıp altın limuzin aldı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_04',
    file: 'audio/video_zengini/vo_04.wav',
    startFrame: 714,
    endFrame: 938,
    durationSec: 3.717,
    text: 'Muhtar Remzi papyonlu güvercini çekip attı, kasabaya altın helikopterle iniş yaptı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_05',
    file: 'audio/video_zengini/vo_05.wav',
    startFrame: 950,
    endFrame: 1161,
    durationSec: 3.508,
    text: 'Ben mi? 14 saat 3D animasyon, ışık, ses, montaj yaparım.',
    speaker: 'narrator',
  },
  {
    id: 'vo_06',
    file: 'audio/video_zengini/vo_06.wav',
    startFrame: 1210,
    endFrame: 1372,
    durationSec: 2.688,
    text: 'Sıfır ucuz numara, saf kalite. Param yok ama vizyonum var.',
    speaker: 'narrator',
  },
  {
    id: 'vo_07a',
    file: 'audio/video_zengini/vo_07a.wav',
    startFrame: 1422,
    endFrame: 1455,
    durationSec: 0.547,
    text: 'Arda güldü:',
    speaker: 'narrator',
  },
  {
    id: 'vo_07b',
    file: 'audio/video_zengini/vo_07b.wav',
    startFrame: 1460,
    endFrame: 1695,
    durationSec: 3.9,
    text: 'Kanka, millet 2 saniyelik video ile ada alıyor, sen hâlâ kare kare render alıyorsun!',
    speaker: 'arda',
  },
  {
    id: 'vo_08',
    file: 'audio/video_zengini/vo_08.wav',
    startFrame: 1707,
    endFrame: 1947,
    durationSec: 3.984,
    text: 'Sonra Arda aynı anda 10 video atıp algoritmayı kandırmaya çalıştı. Hesabı sıfırlandı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_09',
    file: 'audio/video_zengini/vo_09.wav',
    startFrame: 2002,
    endFrame: 2125,
    durationSec: 2.044,
    text: 'Artık kasabanın tek gerçek içerik üreticisi benim.',
    speaker: 'narrator',
  },
  {
    id: 'vo_10',
    file: 'audio/video_zengini/vo_10.wav',
    startFrame: 2137,
    endFrame: 2382,
    durationSec: 4.081,
    text: "Tamam. Sadece bir kere şu boş duvara bakıp 'Bu kasabada' videosu atayım, ne kaybederim?",
    speaker: 'narrator',
  },
  {
    id: 'vo_11',
    file: 'audio/video_zengini/vo_11.wav',
    startFrame: 2394,
    endFrame: 2710,
    durationSec: 5.264,
    text: '2 saniye sonra benim videoyu kimse izlemedi, papyonlu güvercin boş duvarımı çekip 50 milyon izlenmeyle bilgisayarımı aldı.',
    speaker: 'narrator',
  },
];

export const VIDEO_ZENGINI_TIMELINE = {
  fps: VIDEO_ZENGINI_FPS,
  durationFrames: VIDEO_ZENGINI_DURATION,
  lines: VIDEO_ZENGINI_LINES,
  benHaricZoomFrame: 196,
  s2VillaFrame: 368,
  s3LimoFrame: 602,
  s4HeliFrame: 826,
  s8CrashFrame: 1835,
  s11StealFrame: 2545,
  hussHits: [
    {frame: 1164, file: 'audio/video_zengini/huss_068.wav', duration: 35, hasBoom: false},
    {frame: 1375, file: 'audio/video_zengini/huss_068.wav', duration: 35, hasBoom: false},
    {frame: 1950, file: 'audio/video_zengini/huss_078.wav', duration: 41, hasBoom: true},
    {frame: 2758, file: 'audio/video_zengini/huss_078.wav', duration: 41, hasBoom: false},
  ],
  recordScratchFrame: 2384,
  silenceStartFrame: 2388,
  winkFrame: 2730,
  fadeOutStartFrame: 2800,
  scenes: {
    s1StreetHook: {start: 0, end: 236},
    s2BerkPotatoVilla: {start: 236, end: 496},
    s3GulTeyzeToasterLimo: {start: 496, end: 708},
    s4MuhtarPigeonHeli: {start: 708, end: 944},
    s5RenderRoom14Hours: {start: 944, end: 1204},
    s6SigmaQualityTea: {start: 1204, end: 1416},
    s7ArdaMockery: {start: 1416, end: 1701},
    s8ArdaShadowban: {start: 1701, end: 1996},
    s9RealCreatorKing: {start: 1996, end: 2131},
    s10EmptyWallAttempt: {start: 2131, end: 2388},
    s11PigeonStealsPC: {start: 2388, end: 2716},
    s12WinkEnd: {start: 2716, end: 2836},
  },
} as const;

// 12. BuKasabadaManifest Timeline (43.50s, 60 FPS, 2610 frames — ffprobe-locked 0-drift)
export interface ManifestTownLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'arda';
}

export const MANIFEST_TOWN_FPS = 60;
export const MANIFEST_TOWN_DURATION = 2610; // 43.50s @ 60fps

export const MANIFEST_TOWN_LINES: ManifestTownLine[] = [
  {
    id: 'vo_01',
    file: 'audio/manifest_town/vo_01.wav',
    startFrame: 6,
    endFrame: 216,
    durationSec: 3.486,
    text: 'Bu kasabada herkes 24 saat Manifest dinleyip koreografi yapıyor. Ben hariç.',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/manifest_town/vo_02.wav',
    startFrame: 228,
    endFrame: 466,
    durationSec: 3.962,
    text: 'Komşu Berk yeşil ışıkta arabanın üstüne çıkıp nakaratta koreografi patlattı, trafik kilitlendi.',
    speaker: 'narrator',
  },
  {
    id: 'vo_03',
    file: 'audio/manifest_town/vo_03.wav',
    startFrame: 478,
    endFrame: 695,
    durationSec: 3.601,
    text: 'Gül Teyze pazarda dev hoparlör açtı, domatesler bile ritimle dans etmeye başladı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_04',
    file: 'audio/manifest_town/vo_04.wav',
    startFrame: 707,
    endFrame: 948,
    durationSec: 4.01,
    text: 'Muhtar Remzi belediye hoparlöründen konser verdi, papyonlu güvercin sahnede moonwalk yaptı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_05',
    file: 'audio/manifest_town/vo_05.wav',
    startFrame: 960,
    endFrame: 1184,
    durationSec: 3.725,
    text: 'Ben mi? Kulaklığımı takarım, sıfır dans, sıfır gürültü, sadece çay ve huzur.',
    speaker: 'narrator',
  },
  {
    id: 'vo_06a',
    file: 'audio/manifest_town/vo_06a.wav',
    startFrame: 1234,
    endFrame: 1267,
    durationSec: 0.547,
    text: 'Arda güldü:',
    speaker: 'narrator',
  },
  {
    id: 'vo_06b',
    file: 'audio/manifest_town/vo_06b.wav',
    startFrame: 1272,
    endFrame: 1522,
    durationSec: 4.16,
    text: 'Kanka, bütün kasaba koreografiyi ezberledi, sen hâlâ taş devrinde sessizce çay içiyorsun!',
    speaker: 'arda',
  },
  {
    id: 'vo_07',
    file: 'audio/manifest_town/vo_07.wav',
    startFrame: 1534,
    endFrame: 1783,
    durationSec: 4.136,
    text: 'Sonra Arda son seste üçlü koreografi denedi, dönmekten pembe hortuma dönüşüp uzaya uçtu.',
    speaker: 'narrator',
  },
  {
    id: 'vo_08',
    file: 'audio/manifest_town/vo_08.wav',
    startFrame: 1840,
    endFrame: 1979,
    durationSec: 2.312,
    text: 'Artık bu kasabada dans etmeyen tek normal insan benim.',
    speaker: 'narrator',
  },
  {
    id: 'vo_09',
    file: 'audio/manifest_town/vo_09.wav',
    startFrame: 1991,
    endFrame: 2177,
    durationSec: 3.09,
    text: 'Tamam. Sadece bir saniyeliğine kulaklığı çıkarayım, sanki ne olacak?',
    speaker: 'narrator',
  },
  {
    id: 'vo_10',
    file: 'audio/manifest_town/vo_10.wav',
    startFrame: 2220,
    endFrame: 2450,
    durationSec: 3.833,
    text: '2 saniye sonra ayağım kendiliğinden oynadı, papyonlu güvercinle meydanda baş dansçı oldum.',
    speaker: 'narrator',
  },
];

export const MANIFEST_TOWN_TIMELINE = {
  fps: MANIFEST_TOWN_FPS,
  durationFrames: MANIFEST_TOWN_DURATION,
  lines: MANIFEST_TOWN_LINES,
  benHaricZoomFrame: 181,
  s7TornadoFrame: 1660,
  recordScratchFrame: 2179,
  silenceStartFrame: 2183,
  chorusDropFrame: 2214,
  winkFrame: 2508,
  fadeOutStartFrame: 2574,
  hussHits: [
    {frame: 1188, file: 'audio/manifest_town/huss_058.wav', duration: 35, hasBoom: false},
    {frame: 1787, file: 'audio/manifest_town/huss_068.wav', duration: 41, hasBoom: true},
    {frame: 2536, file: 'audio/manifest_town/huss_068.wav', duration: 41, hasBoom: false},
  ],
  scenes: {
    s1ConcertHook: {start: 0, end: 222},
    s2BerkCarDance: {start: 222, end: 472},
    s3GulTeyzeMarket: {start: 472, end: 701},
    s4MuhtarPigeonMoonwalk: {start: 701, end: 954},
    s5SilenceTea: {start: 954, end: 1228},
    s6ArdaMockery: {start: 1228, end: 1528},
    s7ArdaPinkTornado: {start: 1528, end: 1834},
    s8SunsetNormalKing: {start: 1834, end: 1985},
    s9HeadphonesOff: {start: 1985, end: 2183},
    s10MascotLeadDancer: {start: 2183, end: 2495},
    s11WinkEnd: {start: 2495, end: 2610},
  },
} as const;

// 13. BuKasabadaGalatasaray Timeline (59.12s, 60 FPS, 3547 frames — ffprobe-locked 0-drift)
export interface GsTownLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'mascot' | 'arda';
}

export const GS_TOWN_FPS = 60;
export const GS_TOWN_DURATION = 3547; // 59.12s @ 60fps

export const GS_TOWN_LINES: GsTownLine[] = [
  {
    id: 'vo_00',
    file: 'audio/gs_town/vo_00.wav',
    startFrame: 6,
    endFrame: 168,
    durationSec: 2.692,
    text: 'Ben hiçbir zaman kendi genlerimden vazgeçmedim.',
    speaker: 'mascot',
  },
  {
    id: 'vo_01',
    file: 'audio/gs_town/vo_01.wav',
    startFrame: 184,
    endFrame: 518,
    durationSec: 5.554,
    text: 'Bu kasabada herkes Galatasaraylı, rüzgar esse kendini yere atıp faul bekliyor, şikeyle şampiyon oluyor. Ben hariç.',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/gs_town/vo_02.wav',
    startFrame: 528,
    endFrame: 799,
    durationSec: 4.504,
    text: "Komşu Berk'in omzuna tek bir yaprak değdi, on metre yuvarlandı, VAR'dan anında penaltı ve kupa aldı.",
    speaker: 'narrator',
  },
  {
    id: 'vo_03',
    file: 'audio/gs_town/vo_03.wav',
    startFrame: 809,
    endFrame: 1113,
    durationSec: 5.062,
    text: "Gül Teyze'nin terliğine pazarda domates çarptı, hakem güvercin domatese kırmızı kart verip teyzeyi şampiyon yaptı.",
    speaker: 'narrator',
  },
  {
    id: 'vo_04',
    file: 'audio/gs_town/vo_04.wav',
    startFrame: 1123,
    endFrame: 1407,
    durationSec: 4.725,
    text: 'Muhtar Remzi hiç maça çıkmadan masa başında damga bastı, tabela sıfır sıfırdan doksan dokuz sıfıra döndü.',
    speaker: 'narrator',
  },
  {
    id: 'vo_05',
    file: 'audio/gs_town/vo_05.wav',
    startFrame: 1419,
    endFrame: 1615,
    durationSec: 3.252,
    text: 'Şöyle bir yukarı bakıyorum... Bu kasabada kesin bir yapı var.',
    speaker: 'mascot',
  },
  {
    id: 'vo_06a',
    file: 'audio/gs_town/vo_06a.wav',
    startFrame: 1662,
    endFrame: 1739,
    durationSec: 1.282,
    text: 'Arda ve bütün kasaba güldü:',
    speaker: 'narrator',
  },
  {
    id: 'vo_06b',
    file: 'audio/gs_town/vo_06b.wav',
    startFrame: 1744,
    endFrame: 2050,
    durationSec: 5.085,
    text: 'Kanka, on dört yıldır şampiyon olamıyorsunuz! Gel sarı-kırmızı giy, iki kere yere yat, hemen kupa al!',
    speaker: 'arda',
  },
  {
    id: 'vo_07',
    file: 'audio/gs_town/vo_07.wav',
    startFrame: 2060,
    endFrame: 2341,
    durationSec: 4.668,
    text: 'Dedim ki: Asla! Bu çubuklu baba mirası, ben kendi genlerimden vazgeçmem!',
    speaker: 'mascot',
  },
  {
    id: 'vo_08',
    file: 'audio/gs_town/vo_08.wav',
    startFrame: 2353,
    endFrame: 2675,
    durationSec: 5.354,
    text: 'Sonra Arda su birikintisinde üçlü takla faulü denedi, o kadar hızlı döndü ki VAR kendine kırmızı kart verip uzaya yolladı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_09',
    file: 'audio/gs_town/vo_09.wav',
    startFrame: 2726,
    endFrame: 2925,
    durationSec: 3.31,
    text: 'Ertesi gün yürürken ayağım minik bir taşa takıldı, neredeyse düşüyordum...',
    speaker: 'narrator',
  },
  {
    id: 'vo_10',
    file: 'audio/gs_town/vo_10.wav',
    startFrame: 2963,
    endFrame: 3419,
    durationSec: 7.587,
    text: 'Hakem güvercin hemen koşup bana masa başı kupa uzattı; elinin tersiyle ittim! Şikesiz, alın teriyle, sonuna kadar Fenerbahçe!',
    speaker: 'mascot',
  },
];

export const GS_TOWN_TIMELINE = {
  fps: GS_TOWN_FPS,
  durationFrames: GS_TOWN_DURATION,
  lines: GS_TOWN_LINES,
  benHaricZoomFrame: 482,
  s2LeafHitFrame: 566,
  s2VarDropFrame: 626,
  s3TomatoHitFrame: 845,
  s3RedCardFrame: 899,
  s4ScoreFlipFrame: 1218,
  s5YapiHologramFrame: 1461,
  s8ArdaSpinFrame: 2443,
  s9TripFrame: 2778,
  recordScratchFrame: 2927,
  silenceStartFrame: 2931,
  stadiumDropFrame: 2959,
  s10PushTrophyFrame: 3061,
  s10FbExplosionFrame: 3095,
  winkFrame: 3469,
  fadeOutStartFrame: 3517,
  hussHits: [
    {frame: 1620, file: 'audio/gs_town/huss_058.wav', duration: 35, hasBoom: false},
    {frame: 2680, file: 'audio/gs_town/huss_068.wav', duration: 41, hasBoom: true},
    {frame: 3487, file: 'audio/gs_town/huss_068.wav', duration: 41, hasBoom: false},
  ],
  scenes: {
    s0BabaPhoto: {start: 0, end: 184},
    s1GsSquareHook: {start: 184, end: 528},
    s2BerkLeafDive: {start: 528, end: 809},
    s3GulTomatoRedCard: {start: 809, end: 1123},
    s4MuhtarDesk99: {start: 1123, end: 1419},
    s5LookUpYapiMeme: {start: 1419, end: 1662},
    s6ArdaMock14Years: {start: 1662, end: 2060},
    s7MascotCubukluPride: {start: 2060, end: 2353},
    s8ArdaTripleDiveOrbit: {start: 2353, end: 2726},
    s9PebbleTripSilence: {start: 2726, end: 2931},
    s10RejectTrophyFbGlory: {start: 2931, end: 3433},
    s11LookUpWinkEnd: {start: 3433, end: 3547},
  },
} as const;

// 14. BuKasabadaTekErkek Timeline (46.07s, 60 FPS, 2764 frames — ffprobe-locked 0-drift)
export interface TekErkekLine {
  id: string;
  file: string;
  startFrame: number;
  endFrame: number;
  durationSec: number;
  text: string;
  speaker: 'narrator' | 'mascot';
}

export const TEK_ERKEK_FPS = 60;
export const TEK_ERKEK_DURATION = 2764; // 46.07s @ 60fps

export const TEK_ERKEK_LINES: TekErkekLine[] = [
  {
    id: 'vo_01',
    file: 'audio/tek_erkek/vo_01.wav',
    startFrame: 6,
    endFrame: 242,
    durationSec: 3.933,
    text: 'Bu kasabada tek erkek benim... Daha sabah uyanır uyanmaz kasabanın kızları kapımı zorluyor.',
    speaker: 'mascot',
  },
  {
    id: 'vo_02',
    file: 'audio/tek_erkek/vo_02.wav',
    startFrame: 254,
    endFrame: 569,
    durationSec: 5.234,
    text: 'Dışarı çıktığım an bütün sokak peşime takılıyor; çiçekler, hediyeler, pankartlar... Ama ben kimseye aşık olmam.',
    speaker: 'narrator',
  },
  {
    id: 'vo_03',
    file: 'audio/tek_erkek/vo_03.wav',
    startFrame: 581,
    endFrame: 820,
    durationSec: 3.967,
    text: 'Selin fırının önünde yolumu kesip dev çiçek buketi uzattı, ekmeğimi alıp dümdüz yürüdüm.',
    speaker: 'narrator',
  },
  {
    id: 'vo_04',
    file: 'audio/tek_erkek/vo_04.wav',
    startFrame: 830,
    endFrame: 1074,
    durationSec: 4.064,
    text: 'Defne ve Zeynep meydanda konfeti patlatıp hediye yağdırdı, ben sadece çayımı içip geçtim.',
    speaker: 'narrator',
  },
  {
    id: 'vo_05',
    file: 'audio/tek_erkek/vo_05.wav',
    startFrame: 1121,
    endFrame: 1370,
    durationSec: 4.14,
    text: 'Bütün kasaba peşimde ama kalbim taş gibi... Ta ki sokağın köşesindeki o gotik kızı görene kadar.',
    speaker: 'narrator',
  },
  {
    id: 'vo_06',
    file: 'audio/tek_erkek/vo_06.wav',
    startFrame: 1404,
    endFrame: 1708,
    durationSec: 5.063,
    text: 'Diğerleri gibi peşimden koşmuyordu bile, tek başına siyah kahvesini içiyordu. Anında aşık oldum.',
    speaker: 'mascot',
  },
  {
    id: 'vo_07',
    file: 'audio/tek_erkek/vo_07.wav',
    startFrame: 1720,
    endFrame: 2031,
    durationSec: 5.169,
    text: 'Hemen karşısına geçtim, derin bir nefes aldım ve bütün kaslarımı sıkarak efsane hareketimi patlattım:',
    speaker: 'mascot',
  },
  {
    id: 'vo_08',
    file: 'audio/tek_erkek/vo_08.wav',
    startFrame: 2157,
    endFrame: 2398,
    durationSec: 4.006,
    text: 'Üçüncü huss pozunda gotik kızın buzları anında eridi, gözlerinden mor kalpler fışkırdı!',
    speaker: 'narrator',
  },
  {
    id: 'vo_09',
    file: 'audio/tek_erkek/vo_09.wav',
    startFrame: 2408,
    endFrame: 2652,
    durationSec: 4.057,
    text: 'Artık kasabanın geri kalanı şokta izliyor, biz gotik kızla kahvemizi alıp havalıca yürüyoruz.',
    speaker: 'narrator',
  },
];

export const TEK_ERKEK_TIMELINE = {
  fps: TEK_ERKEK_FPS,
  durationFrames: TEK_ERKEK_DURATION,
  lines: TEK_ERKEK_LINES,
  s1DoorOutsideFrame: 151,
  noLoveZoomFrame: 505,
  gothSpotFrame: 1312,
  recordScratchFrame: 1372,
  silenceStartFrame: 1376,
  gothHeartFirstFrame: 1664,
  tripleHussStart: 2037,
  tripleHuss2: 2073,
  tripleHuss3: 2109,
  winkFrame: 2686,
  fadeOutStartFrame: 2736,
  hussHits: [
    {frame: 1079, file: 'audio/tek_erkek/huss_058.wav', duration: 35, hasBoom: false, label: 'HUSS!'},
    {frame: 2037, file: 'audio/tek_erkek/huss_058.wav', duration: 33, hasBoom: false, label: 'HUSS!'},
    {frame: 2073, file: 'audio/tek_erkek/huss_058.wav', duration: 33, hasBoom: false, label: 'HUSS!!'},
    {frame: 2109, file: 'audio/tek_erkek/huss_068.wav', duration: 41, hasBoom: true, label: 'HUSS!!!'},
    {frame: 2706, file: 'audio/tek_erkek/huss_068.wav', duration: 41, hasBoom: false, label: 'HUSS!'},
  ],
  scenes: {
    s1DoorSiege: {start: 0, end: 254},
    s2ChaseNoLove: {start: 254, end: 581},
    s3SelinBakery: {start: 581, end: 830},
    s4DefneZeynepPlaza: {start: 830, end: 1121},
    s5SpotGothMira: {start: 1121, end: 1404},
    s6GothIcedCoffee: {start: 1404, end: 1720},
    s7TripleHussFlex: {start: 1720, end: 2157},
    s8GothImpressed: {start: 2157, end: 2408},
    s9SunsetWalkShocked: {start: 2408, end: 2664},
    s10WinkFinale: {start: 2664, end: 2764},
  },
} as const;

export const SERGEN_TOWN_FPS = 60;
export const SERGEN_TOWN_DURATION = 2346;

export const SERGEN_TOWN_LINES = [
  {
    id: 'sergen_denizli_intro',
    file: 'audio/sergen_town/sergen_denizli_intro.wav',
    startFrame: 4,
    endFrame: 117,
    durationSec: 1.878,
    text: "En güzel frikik Denizli'ye attığım frikik golü.",
    speaker: 'sergen',
  },
  {
    id: 'vo_01',
    file: 'audio/sergen_town/vo_01.wav',
    startFrame: 198,
    endFrame: 426,
    durationSec: 3.795,
    text: 'Bu kasabada herkes Sergen Yalçın, bütün mahalle frikik çekiyor. Ben hariç.',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/sergen_town/vo_02.wav',
    startFrame: 444,
    endFrame: 657,
    durationSec: 3.546,
    text: 'Mahalleli doksana takmaya çalışırken, ben sakin sakin topun başına geçtim.',
    speaker: 'narrator',
  },
  {
    id: 'vo_03',
    file: 'audio/sergen_town/vo_03.wav',
    startFrame: 675,
    endFrame: 803,
    durationSec: 2.14,
    text: 'Tam vuracaktım ki yan taraftaki Sergen bağırdı:',
    speaker: 'narrator',
  },
  {
    id: 'yapma_balta',
    file: 'audio/sergen_town/yapma_balta.wav',
    startFrame: 809,
    endFrame: 918,
    durationSec: 1.82,
    text: 'Yapma balta, yapma! Sen onu yapamazsın!',
    speaker: 'sergen',
  },
  {
    id: 'vo_04',
    file: 'audio/sergen_town/vo_04.wav',
    startFrame: 938,
    endFrame: 1130,
    durationSec: 3.206,
    text: 'Aldırmadım. Sol ayağımla doksana öyle bir astım ki baraj dondu kaldı.',
    speaker: 'narrator',
  },
  {
    id: 'vo_05',
    file: 'audio/sergen_town/vo_05.wav',
    startFrame: 1188,
    endFrame: 1471,
    durationSec: 4.721,
    text: "İyi şut ama sen bir de benim Denizli'ye attığım frikik golünü gör! Top kadrajdan çıkıp geri giriyor!",
    speaker: 'sergen',
  },
  {
    id: 'vo_06',
    file: 'audio/sergen_town/vo_06.wav',
    startFrame: 1686,
    endFrame: 1880,
    durationSec: 3.241,
    text: 'Artık dayanamadım. Gözlüğü düzelttim, Denizli deplasmanına çıktım!',
    speaker: 'narrator',
  },
  {
    id: 'vo_07',
    file: 'audio/sergen_town/vo_07.wav',
    startFrame: 1896,
    endFrame: 2090,
    durationSec: 3.224,
    text: 'Kadrajdan çıkarıp doksana çaktım! Bütün Sergenler ayakta alkışladı.',
    speaker: 'narrator',
  },
] as const;

export const SERGEN_TOWN_TIMELINE = {
  fps: SERGEN_TOWN_FPS,
  durationFrames: SERGEN_TOWN_DURATION,
  lines: SERGEN_TOWN_LINES,
  benHaricZoomFrame: 396,
  mascotKickFrame: 984,
  sergenKickFrame: 1452,
  sergenHamstringFrame: 1564,
  recordScratchFrame: 1660,
  mascotDenizliKickFrame: 1876,
  mascotDenizliGoalFrame: 1948,
  tripleHuss1Frame: 2112,
  tripleHuss2Frame: 2148,
  tripleHuss3Frame: 2184,
  winkFrame: 2252,
  fadeOutStartFrame: 2300,
  hussHits: [
    {frame: 1138, file: 'audio/gs_town/huss_058.wav', duration: 35, hasBoom: false, label: 'HUSS!'},
    {frame: 1516, file: 'audio/gs_town/huss_068.wav', duration: 41, hasBoom: true, label: 'HUSS!!'},
    // Complete Zero-Overlap Triple HUSS! HUSS!! HUSS!!! Climax Trilogy!
    {frame: 2112, file: 'audio/gs_town/huss_058.wav', duration: 35, hasBoom: false, label: 'HUSS!'},
    {frame: 2148, file: 'audio/gs_town/huss_058.wav', duration: 35, hasBoom: false, label: 'HUSS!!'},
    {frame: 2184, file: 'audio/gs_town/huss_068.wav', duration: 44, hasBoom: true, label: 'HUSS!!!'},
  ],
  scenes: {
    s0DenizliHook: {start: 0, end: 192},
    s1TownIntro: {start: 192, end: 438},
    s2MascotStepsUp: {start: 438, end: 669},
    s3YapmaBalta: {start: 669, end: 932},
    s4MascotGoal: {start: 932, end: 1182},
    s5SergenDenizli: {start: 1182, end: 1660},
    s6MascotDenizli: {start: 1660, end: 2112},
    s7WinkFinale: {start: 2112, end: 2346},
  },
} as const;

export const FUTBOLCU_DONUSUM_FPS = 60;
export const FUTBOLCU_DONUSUM_DURATION = 2100;

export const FUTBOLCU_DONUSUM_LINES = [
  {
    id: 'vo_01',
    file: 'audio/futbolcu_donusum/vo_01.wav',
    startFrame: 6,
    endFrame: 302,
    durationSec: 4.928,
    text: "Biri boş kaleye kaçırıp Kerem Aktürkoğlu'na dönüştü! Bu kasabada herkes futbolcuya dönüşüyor. Ben hariç.",
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/futbolcu_donusum/vo_02.wav',
    startFrame: 322,
    endFrame: 559,
    durationSec: 3.944,
    text: "Komşu Berk'in omzuna minik bir rüzgar esti, kendini yere atınca anında Torreira'ya dönüştü.",
    speaker: 'narrator',
  },
  {
    id: 'vo_03',
    file: 'audio/futbolcu_donusum/vo_03.wav',
    startFrame: 581,
    endFrame: 806,
    durationSec: 3.751,
    text: "Fırıncı Cem topu kaleye değil uzaya vurdu, bir saniyede Barış Alper Yılmaz'a dönüştü.",
    speaker: 'narrator',
  },
  {
    id: 'vo_04',
    file: 'audio/futbolcu_donusum/vo_04.wav',
    startFrame: 828,
    endFrame: 1035,
    durationSec: 3.448,
    text: "Bakkal Mahmut üçüncü burgeri yiyip kilo alınca gözümüzün önünde Lukaku'ya dönüştü.",
    speaker: 'narrator',
  },
  {
    id: 'vo_05',
    file: 'audio/futbolcu_donusum/vo_05.wav',
    startFrame: 1057,
    endFrame: 1268,
    durationSec: 3.509,
    text: 'Ben mi? Hiçbir futbolcuya dönüşmem. Normal halimle sakince kilitlenirim.',
    speaker: 'narrator',
  },
  {
    id: 'vo_06',
    file: 'audio/futbolcu_donusum/vo_06.wav',
    startFrame: 1343,
    endFrame: 1521,
    durationSec: 2.964,
    text: 'Tamam... Sadece bir kere şu frikiği çekeyim, ne olabilir ki?',
    speaker: 'narrator',
  },
  {
    id: 'vo_07',
    file: 'audio/futbolcu_donusum/vo_07.wav',
    startFrame: 1605,
    endFrame: 1825,
    durationSec: 3.66,
    text: "Doksana astığım an siyah-beyaz ışık patladı, bizzat Sergen Yalçın'a dönüştüm!",
    speaker: 'narrator',
  },
] as const;

export const FUTBOLCU_DONUSUM_TIMELINE = {
  fps: FUTBOLCU_DONUSUM_FPS,
  durationFrames: FUTBOLCU_DONUSUM_DURATION,
  lines: FUTBOLCU_DONUSUM_LINES,
  keremMissFrame: 34,
  keremTransformFrame: 74,
  mascotCutFrame: 138,
  benHaricZoomFrame: 270,
  torreiraDiveFrame: 370,
  torreiraTransformFrame: 438,
  barisKickFrame: 621,
  barisTransformFrame: 701,
  lukakuInflateFrame: 878,
  lukakuTransformFrame: 944,
  recordScratchFrame: 1322,
  mascotKickFrame: 1531,
  mascotGoalFrame: 1595,
  sergenTransformFrame: 1653,
  tripleHuss1Frame: 1843,
  tripleHuss2Frame: 1888,
  tripleHuss3Frame: 1933,
  winkFrame: 2005,
  fadeOutStartFrame: 2053,
  hussHits: [
    // Full uncut 0.68s 3-beat HUSS! HUSS!! HUSS!!! lock-in after "Normal halimle sakince kilitlenirim."
    {frame: 1274, file: 'audio/gs_town/huss_068.wav', duration: 42, hasBoom: false, label: 'HUSS!'},
    // Complete Zero-Overlap Uncut Triple HUSS! HUSS!! HUSS!!! Trilogy (as #10 Sergen Yalçın!)
    {frame: 1843, file: 'audio/gs_town/huss_068.wav', duration: 42, hasBoom: false, label: 'HUSS!'},
    {frame: 1888, file: 'audio/gs_town/huss_068.wav', duration: 42, hasBoom: false, label: 'HUSS!!'},
    {frame: 1933, file: 'audio/gs_town/huss_068.wav', duration: 44, hasBoom: true, label: 'HUSS!!!'},
  ],
  scenes: {
    s1KeremHook: {start: 0, end: 316},
    s2TorreiraDive: {start: 316, end: 575},
    s3BarisSpaceKick: {start: 575, end: 822},
    s4LukakuBurger: {start: 822, end: 1051},
    s5MascotResist: {start: 1051, end: 1322},
    s6MascotToSergen: {start: 1322, end: 1843},
    s7TripleHussWink: {start: 1843, end: 2100},
  },
} as const;

export const IRFAN_CAN_FPS = 60;
export const IRFAN_CAN_DURATION = 2924;

export const IRFAN_CAN_LINES = [
  {
    id: 'podcast_intro_a',
    file: 'audio/irfan_can/podcast_intro.wav',
    startFrame: 2,
    endFrame: 157,
    durationSec: 2.583,
    text: "Sabah erken maçlar biliyorsun, saat 5'te 7'de...",
    speaker: 'merih',
    audioMuted: false,
    isMasterPodcastAudio: true,
    audioDurationFrames: 317,
  },
  {
    id: 'podcast_intro_b',
    file: 'audio/irfan_can/podcast_intro.wav',
    startFrame: 159,
    endFrame: 259,
    durationSec: 1.667,
    text: 'Golle uyandırmak istiyorum onları ya.',
    speaker: 'irfan',
    audioMuted: true,
  },
  {
    id: 'vo_01',
    file: 'audio/irfan_can/vo_01.wav',
    startFrame: 325,
    endFrame: 616,
    durationSec: 4.848,
    text: 'Bu kasabada herkes İrfan Can Kahveci, bütün mahalle sabah beşte kahve içip şut çekiyor. Ben hariç.',
    speaker: 'narrator',
  },
  {
    id: 'vo_02',
    file: 'audio/irfan_can/vo_02.wav',
    startFrame: 632,
    endFrame: 881,
    durationSec: 4.153,
    text: 'Tam sakin sakin frikik atacaktım ki, yan taraftan bir İrfan Can omzuma yaslanıp bağırdı:',
    speaker: 'narrator',
  },
  {
    id: 'irfan_rekor',
    file: 'audio/irfan_can/irfan_rekor.wav',
    startFrame: 887,
    endFrame: 993,
    durationSec: 1.76,
    text: 'Hadi ulan, benim rekoru kıracaksın!',
    speaker: 'irfan',
  },
  {
    id: 'vo_03',
    file: 'audio/irfan_can/vo_03.wav',
    startFrame: 1001,
    endFrame: 1188,
    durationSec: 3.114,
    text: 'Aldırmadım, sol ayağımla doksana öyle bir astım ki baraj dondu kaldı!',
    speaker: 'narrator',
  },
  {
    id: 'vo_04',
    file: 'audio/irfan_can/vo_04.wav',
    startFrame: 1206,
    endFrame: 1543,
    durationSec: 5.617,
    text: "Ama durmadılar! Şampiyonlar Ligi'nde Atletico Madrid yedi sıfır öndeyken, bir İrfan Can havada röveşatayla doksana çaktı!",
    speaker: 'narrator',
  },
  {
    id: 'vo_05',
    file: 'audio/irfan_can/vo_05.wav',
    startFrame: 1551,
    endFrame: 1792,
    durationSec: 4.015,
    text: 'Skor hâlâ yedi bir ama sanki kupayı almış gibi karşımızda keyifle Türk kahvesini yudumladı!',
    speaker: 'narrator',
  },
  {
    id: 'vo_06',
    file: 'audio/irfan_can/vo_06.wav',
    startFrame: 1810,
    endFrame: 2076,
    durationSec: 4.432,
    text: 'Yetmedi, kayarak gelen rakibi çimlere oturtup kameraya dönerek o meşhur rahat el hareketini çekti!',
    speaker: 'narrator',
  },
  {
    id: 'vo_07',
    file: 'audio/irfan_can/vo_07.wav',
    startFrame: 2112,
    endFrame: 2293,
    durationSec: 3.021,
    text: 'Tamam... Ben de şu bomboş kaleye rahatça vurayım, ne olabilir ki?',
    speaker: 'narrator',
  },
  {
    id: 'vo_08',
    file: 'audio/irfan_can/vo_08.wav',
    startFrame: 2361,
    endFrame: 2658,
    durationSec: 4.944,
    text: "Boş kaleye kaçırdığım an bizzat Kerem Aktürkoğlu'na dönüştüm! İrfan Can'la kol kola girip kasabayı kapattık!",
    speaker: 'narrator',
  },
] as const;

export const IRFAN_CAN_TIMELINE = {
  fps: IRFAN_CAN_FPS,
  durationFrames: IRFAN_CAN_DURATION,
  lines: IRFAN_CAN_LINES,
  podcastStart: 2,
  podcastIrfanCut: 159,
  podcastLaughCut: 261,
  benHaricZoomFrame: 582,
  irfanRekorFrame: 887,
  s2MascotKickFrame: 1029,
  s2MascotGoalFrame: 1075,
  s3RovesataKickFrame: 1477,
  s3RovesataGoalFrame: 1519,
  s3CoffeeSipFrame: 1738,
  s4DribbleSpinFrame: 1838,
  s4CoolWaveFrame: 1998,
  recordScratchFrame: 2090,
  s5MascotKickFrame: 2301,
  s5MascotGoalFrame: 2353,
  s5KeremTransformFrame: 2376,
  s5KolKolaFrame: 2515,
  tripleHuss1Frame: 2672,
  tripleHuss2Frame: 2717,
  tripleHuss3Frame: 2762,
  winkFrame: 2832,
  fadeOutStartFrame: 2878,
  hussHits: [
    {frame: 2672, file: 'audio/gs_town/huss_068.wav', duration: 42, hasBoom: false, label: 'HUSS!'},
    {frame: 2717, file: 'audio/gs_town/huss_068.wav', duration: 42, hasBoom: false, label: 'HUSS!!'},
    {frame: 2762, file: 'audio/gs_town/huss_068.wav', duration: 44, hasBoom: true, label: 'HUSS!!!'},
  ],
  scenes: {
    s0PodcastHook: {start: 0, end: 319},
    s1TownIntro: {start: 319, end: 626},
    s2FreeKickRekor: {start: 626, end: 1200},
    s3AtleticoRovesata: {start: 1200, end: 1804},
    s4CoolWaveDribble: {start: 1804, end: 2090},
    s5CoffeeFreeKick: {start: 2090, end: 2672},
    s6TripleHussWink: {start: 2672, end: 2924},
  },
} as const;
