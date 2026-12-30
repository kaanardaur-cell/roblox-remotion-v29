# Roblox Remotion Engine V21 — Ultra-Live Pixar Cinema Reference

Engine V21 upgrades the entire `roblox-remotion` pipeline from the ground up with realistic tactile PBR Roblox characters, human-like multi-viseme micro-expressions, and extraordinarily alive 3D towns & interiors — while keeping 100% backward compatibility with all existing scenes.

---

## 1. Realistic Tactile PBR Roblox Characters (`src/materials/CharacterPBRV21.ts` + `ModernRobloxCharacter.tsx`)
Every `<ModernRobloxCharacter />` automatically gains:
- **Procedural Micro-PBR Garment & Skin Maps (`CharacterPBRV21.ts`)**:
  - `getFabricWeavePBRV21()` — woven cotton/fleece bump + roughness map with soft velvety `sheen: 0.48` on hoodies, jackets, tees, jerseys.
  - `getDenimTwillPBRV21()` — 45° diagonal denim/twill bump + roughness map on pants & shorts.
  - `getSoftSkinMicroPBRV21()` — warm Pixar vinyl-skin micro-grain + subtle warm subsurface-like sheen (`#ffcab0`) & soft clearcoat.
  - `createHairMaterialV21(color)` — directional strand bump + Pixar glossy `clearcoat: 0.58` for luminous hair highlights.
- **Sculptural 3D Character Detail Upgrades**:
  - **Anatomical Neck Cylinder** connecting torso & head cleanly (zero floating-head gap during tilts).
  - **Sculpted 3D Pixar-Roblox Ears** (`showEars?: boolean`, default `true`, auto-hidden when headwear covers sides like `headphonesQuiff`, `longWavyHair`, `shoulderBob`, `tvHead`, `toasterHead`, `none`).
  - **Detailed 3D Sneakers** — contrasting toe-cap overlay, 3D shoelace bars, padded ankle collar cuff.
  - **Crew-Neck Collar & Streetwear Waist Belt + Metallic Buckle** on casual/streetwear presets.
  - **Continuous Organic Human Breathing** (subtle chest rise/expand synced deterministically to `frame / fps`) + expressive mood head tilts!

---

## 2. Human Micro-Expressions & Multi-Phoneme Visemes (`src/components/ModernVectorFace.ts`)
Built atop the 2048×2048 4×-retina 16×-anisotropic face mesh:
- **True Multi-Phoneme Visemes while speaking (`mouthOpen > 0.05`)**:
  - Cycles smoothly across **`A/Ah`** (full 3D cavity, upper teeth & moist pink tongue), **`O/U`** (pursed rounded O-lips + specular lip highlight), **`E/I`** (wide stretched speaking grin), **`F/V`** (upper front teeth resting gently against lower lip), and **`M/B/P`** (pressed closed lip-pinch on syllable troughs!).
- **Live Eyebrow Asymmetry & Speech Micro-Bounce**:
  - Eyebrows bounce naturally with speech energy and carry subtle independent L/R organic micro-asymmetry.
- **Organic Pupil Micro-Dilation & Forehead Hair AO**:
  - Subtle real-time pupil breathing + upper-forehead hair-shadow ambient occlusion blending the face seamlessly under 3D hair.
- **5 New Human Micro-Expression Moods**:
  - `'curious'` (high asymmetric arched brow, intrigued tilt & slight smile)
  - `'embarrassed'` (rich rose cheek blush + diagonal blush hatches, temple sweat drop, sheepish wavy grin)
  - `'proud'` (triumphant closed curved eyes + broad gleaming toothy D-smile)
  - `'panicked'` (tiny trembling pinprick pupils, double forehead tension arcs, wide gasping mouth)
  - `'mischievous'` (sly asymmetric brows, glancing half-lidded eyes, sharp corner smirk with canine glint)

---

## 3. Ultra-Detailed Living Worlds & Interiors
### `LivingTownWorldV21` (`src/locations/LivingTownWorldV21.tsx`)
5 cinema themes: `'pixarMorning'`, `'goldenSunset'`, `'neonRainNight'`, `'cherryBlossomSpring'`, `'winterCozy'`.
Includes (`src/locations/LivingWorldPropsV21.tsx`):
- `WindTreeV21` — wind-swaying multi-layered sidewalk trees (emerald, sakura pink, autumn gold, frosted winter)
- `SidewalkCafePatioV21` — bistro tables, chairs, bobbing striped umbrellas, glowing lanterns & steaming espresso cups
- `TrafficLightV21` — live cycling Red / Amber / Green traffic signal
- `RetroVendingMachineV21` — backlit glowing street drink machine with colorful cans
- `OverheadBistroStringLightsV21` — catenary warm Edison festoon lights swaying gently above the street
- `SoaringBirdsFlockV21` — 3D flapping birds gliding across the valley sky
- `FallingNatureParticlesV21` — sakura petals, golden leaves, snow, or sunlit pollen
- `ReflectiveRainPuddlesV21` — glossy mirror-like clearcoat rain puddles on wet asphalt
- Two-way moving boulevard cars + physically walking far-sidewalk ambient pedestrians (zero treadmill walking!).

### `CozyCinemaCafeV21` (`src/locations/CinemaInteriorsV21.tsx`)
Warm oak-plank Pixar coffee shop interior with exposed brick accent wall, tall sunlit arched windows pouring `VolumetricGodRaysV20`, espresso machine with rising steam, glass croissant display, hanging warm Edison pendant lamps, potted plants, and floating golden dust motes.

---

## 4. Verification Composition
- Composition ID: `EngineV21Showcase` (`600` frames = `10.0s` @ `60 fps`, `1080x1920`)
- Render command:
  `npx.cmd remotion render src/index.ts EngineV21Showcase out/EngineV21_Showcase_60fps.mp4 --gl=angle --concurrency=4`
