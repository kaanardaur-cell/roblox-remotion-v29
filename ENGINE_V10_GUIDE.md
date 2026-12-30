# Roblox Shorts Engine V10 — Modern Stylized Avatar & Official Channel Mascot Guide

Engine V10 introduces sleek, soft-beveled modern Roblox characters (`RoundedBoxGeometry` + beveled cylindrical head + real 3D layered clothing + curved minimalist vector faces) and a cozy suburban neighborhood, while remaining 100% backwards-compatible with every existing composition.

---

## 0. OFFICIAL CHANNEL MASCOT (DEFAULT PROTAGONIST FOR EVERY NEW VIDEO)
Defined in `src/components/ChannelMascot.ts` — ALWAYS use this protagonist for every new `"In this town..."` Short unless explicitly told otherwise:
- **Outfit:** `nicheCoat` (camel open overshirt-coat `#c28b52` over dark turtleneck `#27272a` + silver chain + `#78350f` pocket accent)
- **Headwear:** `glassesMessy` (tousled dark hair + sleek dark round sunglasses with diagonal reflection)
- **Default Mood:** `chill`

```tsx
import {CHANNEL_MASCOT_PROPS, CHANNEL_MASCOT_ACTOR_PROPS} from '../components/ChannelMascot';

// Direct 3D character:
<ModernRobloxCharacter {...CHANNEL_MASCOT_PROPS} mood="chill" pose="walk" mouthOpen={rmsValue} smoothPhysics />

// AnimatedActor / ShortBlueprint:
<AnimatedActor outfit="Street_Hoodie_Green" {...CHANNEL_MASCOT_ACTOR_PROPS} modernMood="chill" keyframes={...} />
```

---

## 1. `<ModernRobloxCharacter>` (`src/components/ModernRobloxCharacter.tsx`)
Drop-in modern procedural character with soft beveled limbs, 3D layered outfits, headwear, and curved minimalist vector face:
- **Outfits:** `'nicheCoat' | 'varsityJacket' | 'techWindbreaker' | 'streetHoodie' | 'executiveSuit' | 'cozyCardigan' | 'casualTee' | 'mayorTux' | 'summerNeon' | 'chaoticTux'`
- **Headwear:** `'glassesMessy' | 'bucketHat' | 'headphonesQuiff' | 'backwardsCap' | 'shortQuiff' | 'messyModern' | 'cap' | 'starBeanie' | 'grandmaBun' | 'goldenCrown' | 'trafficCone' | 'propellerHat' | 'pigeonOnHead' | 'none'`
- **Moods:** `'chill' | 'happy' | 'laugh' | 'smug' | 'shocked' | 'angry' | 'sad' | 'neutral' | 'deadpan' | 'derpy'`

---

## 2. `<ModernSuburbanTown>` (`src/locations/ModernSuburbanTown.tsx`)
Cozy suburban neighborhood with rolling green hills, wooden backyard fences, 2-story houses with glowing night silhouettes, parked car, red hydrant, streetlamps, warm night fill light, and real `2048x2048` projected shadows:

```tsx
<ModernSuburbanTown mood="day" enableRealShadows />
<ModernSuburbanTown mood="night" enableRealShadows />
```

---

## 3. Showcase Composition
Registered in `src/Root.tsx` as **`EngineV10ModernDemo`** (`180` frames / `3.0s` @ `60 FPS`, `1080x1920`).
