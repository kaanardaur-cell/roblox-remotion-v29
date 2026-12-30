import type {ModernHeadwearPreset, ModernOutfitPreset} from './ModernRobloxCharacter';
import type {ModernFaceMood} from './ModernVectorFace';

/**
 * OFFICIAL CHANNEL MASCOT — SINGLE SOURCE OF TRUTH
 * Use this protagonist in EVERY new "In this town..." Short unless explicitly overridden.
 *
 * Signature Look:
 * - Camel open overshirt-coat (`nicheCoat`) over dark turtleneck + subtle silver chain
 * - Tousled dark hair + sleek dark round sunglasses with diagonal reflection (`glassesMessy`)
 * - Calm, characteristic half-lidded narrator vibe (`chill`)
 * - Modern soft-beveled V10 proportions (`RoundedBoxGeometry` + beveled cylindrical head)
 */
export const CHANNEL_MASCOT = {
  characterStyle: 'modern' as const,
  outfitPreset: 'nicheCoat' as ModernOutfitPreset,
  headwear: 'glassesMessy' as ModernHeadwearPreset,
  primaryColor: '#c28b52',
  secondaryColor: '#27272a',
  accentColor: '#78350f',
  skinColor: '#F2CCA8',
  defaultMood: 'chill' as ModernFaceMood,
} as const;

/**
 * Spread directly onto `<ModernRobloxCharacter {...CHANNEL_MASCOT_PROPS} />`.
 */
export const CHANNEL_MASCOT_PROPS = {
  outfitPreset: CHANNEL_MASCOT.outfitPreset,
  headwear: CHANNEL_MASCOT.headwear,
  primaryColor: CHANNEL_MASCOT.primaryColor,
  secondaryColor: CHANNEL_MASCOT.secondaryColor,
  accentColor: CHANNEL_MASCOT.accentColor,
  skinColor: CHANNEL_MASCOT.skinColor,
} as const;

/**
 * Spread directly onto `<AnimatedActor {...CHANNEL_MASCOT_ACTOR_PROPS} />` or `BlueprintActorSpec`.
 */
export const CHANNEL_MASCOT_ACTOR_PROPS = {
  characterStyle: 'modern' as const,
  modernOutfit: CHANNEL_MASCOT.outfitPreset,
  modernHeadwear: CHANNEL_MASCOT.headwear,
  modernPrimaryColor: CHANNEL_MASCOT.primaryColor,
  modernSecondaryColor: CHANNEL_MASCOT.secondaryColor,
  modernAccentColor: CHANNEL_MASCOT.accentColor,
  skinColor: CHANNEL_MASCOT.skinColor,
} as const;
