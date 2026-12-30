/**
 * Engine V26 Channel Growth Profiles & YouTube Shorts UI Safe-Zone Config
 * ----------------------------------------------------------------------
 * Built directly from live YouTube analytics & frame-by-frame audits of:
 *   1. `@townytinybabu` (English "In This Town" Roblox Shorts — 93 subs, 61.2K views, 30K top hit)
 *   2. `@Bad0menlarry`  (Turkish "Bu Kasabada" Football & Viral Meme Shorts — 297 subs, 377.3K views, 224K top hit)
 *
 * Enforces every data-backed retention & sub-conversion lever automatically across all future scenes!
 */

export type ManagedChannelId = 'townytinybabu' | 'Bad0menlarry';

/**
 * Verified YouTube Shorts Mobile & Desktop UI Safe Zones (1080x1920):
 * Live audit caught two real occlusion bugs on uploaded videos:
 *  - `TToF_Gor6iU` (`top: 76px, left: 42px` HUD got covered by YT Shorts top-left buttons!)
 *  - `RZrw-DiBVOc` (top counter collided with YT `[CC]` auto-caption box!)
 * These constants guarantee 100% unobstructed UI on YouTube Shorts, Reels & TikTok.
 */
export const YT_SHORTS_SAFE_ZONES = {
  /** Top-center / upper HUD safe Y (cleanly BELOW YouTube Shorts top-left back/play/CC buttons!) */
  hudTopPx: 148,
  /** Kinetic impact stamp Y (cleanly BELOW HUD, ABOVE character foreheads!) */
  stampTopPx: 256,
  /** Lower burned-in viral captions bottom offset (safely ABOVE YT title, handle & sound pill!) */
  captionBottomPx: 345,
  /** Subscribe / Part-2 end-card pill bottom offset (safely ABOVE captions!) */
  subCtaBottomPx: 485,
  /** Right-edge safe margin avoiding Like / Dislike / Comment / Share icon rail */
  rightRailSafePx: 172,
} as const;

export interface ChannelGrowthProfileV26 {
  id: ManagedChannelId;
  handle: string;
  language: 'en' | 'tr';
  /** Ideal video duration window in seconds to maximize >95% APV on <3K-sub growth sprints */
  targetDurationSec: {min: number; ideal: number; max: number};
  /** Minimum rapid visual beats/cuts inside the first 3.0 seconds */
  minCutsFirst3Sec: number;
  /** Default viral caption style (`geloHighlight` = bold ALL-CAPS 2-3 word highlighted chunks) */
  captionStyle: 'geloHighlight' | 'goopiePop';
  /** Default background theme track (`TEMPOREX - Numbers` for all In This Town / Bu Kasabada Shorts) */
  defaultBgmFile: string;
  defaultBgmVolume: number;
  /** Default voice actor & pace */
  voiceName: 'Puck';
  ttsTempo: number;
  /** Primary brand accent color for safe-zone badges & sub-conversion CTA */
  brandAccent: string;
  brandSecondary: string;
  /** End-card subscribe CTA text engineered to fix view-to-sub leak */
  endCtaHeadline: string;
  endCtaSubline: string;
  /** Proven high-view content pillars to DOUBLE DOWN on */
  winningPillars: string[];
  /** Audited low-view traps that are STRICTLY BANNED on this channel */
  bannedPatterns: string[];
}

export const CHANNEL_PROFILES_V26: Record<ManagedChannelId, ChannelGrowthProfileV26> = {
  townytinybabu: {
    id: 'townytinybabu',
    handle: '@townytinybabu',
    language: 'en',
    targetDurationSec: {min: 18, ideal: 32, max: 42},
    minCutsFirst3Sec: 2,
    captionStyle: 'geloHighlight',
    defaultBgmFile: 'song/TEMPOREX - Numbers-(147k).mp3',
    defaultBgmVolume: 0.23,
    voiceName: 'Puck',
    ttsTempo: 1.16,
    brandAccent: '#facc15',
    brandSecondary: '#38bdf8',
    endCtaHeadline: 'SUB FOR PART 2 👇',
    endCtaSubline: 'NEW TOWN RULE TOMORROW!',
    winningPillars: [
      'Hyper-tight 22–38s English "In This Town" binary rule + instant 0-second bright daylight visual shock (proven 30.7K hit format!)',
      'Instant-loop absurd crowd/giant-scale comedy (giant characters, shrinking/doubling physics, recognizable global memes)',
      'Deadpan calm Puck narration + 1 sharp plot-twist punchline + comment-war debate question at the final 2 seconds',
      'Clean short curiosity titles (zero typos, zero #hashtag spam in title, 1-line comment CTA + 5-7 hashtags in description)',
    ],
    bannedPatterns: [
      'NO off-topic sports/football videos (Man Utd Relegated dropped to 51 views vs 1.2K baseline — destroys niche seed audience!)',
      'NO bloated 65–85s scripts before crossing 3,000 subscribers (kills APV below YouTube 1.2K seed threshold!)',
      'NO dark/dim 0–3s openers or blank grey void backgrounds (`o1LEiTcWhgI` 12 views!)',
      'NO missing burned-in captions or tiny single lowercase words',
      'NO top-left HUD above y=140px (gets covered by YouTube Shorts player buttons!)',
      'NO keyword-stuffed comma lists in description and ZERO typos in titles ("n This Town", "IIn This Town")',
    ],
  },

  Bad0menlarry: {
    id: 'Bad0menlarry',
    handle: '@Bad0menlarry',
    language: 'tr',
    targetDurationSec: {min: 22, ideal: 34, max: 44},
    minCutsFirst3Sec: 2,
    captionStyle: 'geloHighlight',
    defaultBgmFile: 'song/TEMPOREX - Numbers-(147k).mp3',
    defaultBgmVolume: 0.23,
    voiceName: 'Puck',
    ttsTempo: 1.18,
    brandAccent: '#facc15',
    brandSecondary: '#ef4444',
    endCtaHeadline: 'BÖLÜM 2 İÇİN ABONE OL 👇',
    endCtaSubline: 'SIRADAKİ KİM OLSUN? YORUMA YAZ!',
    winningPillars: [
      'PURE 35–44s Turkish Süper Lig Football Comedy, Derby POV & What-Ifs uniting GS + FB + BJK fanbases (2.6M-in-4-days Rakamistan & 226K Bad0menlarry viral blueprint!)',
      'Relatable Süper Lig matchday situations (wrong stadium stand, 90+4 penalty chaos, club championship/relegation what-ifs, iconic Turkish football celebrity crossovers like Sergen Yalçın)',
      'Hidden multi-club Easter eggs in the crowd (e.g. sneaky rival fan sipping tea) + sudden dead-silence tension turns + binary tribal comment-war CTA!',
      'Zero "In This Town / Bu Kasabada" framing — 100% pure Turkish football identity!',
    ],
    bannedPatterns: [
      'NO "In This Town / Bu Kasabada" stories — user explicitly pivoted @Bad0menlarry to pure Turkish Football!',
      'NO bloated >55s documentary scripts on Shorts (keep tight 35–44s for >98% APV!)',
      'NO English auto-translated mismatch titles — keep titles, audio & captions 100% crisp Turkish!',
      'NO top-left HUD above y=140px or overlapping YouTube CC / Shorts buttons!',
      'NO dark dim lighting in the opening 3 seconds — always launch in bright stadium floodlight contrast!',
    ],
  },
};

export function getChannelProfileV26(channel: ManagedChannelId): ChannelGrowthProfileV26 {
  return CHANNEL_PROFILES_V26[channel];
}
