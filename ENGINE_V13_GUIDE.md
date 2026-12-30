# Engine V13 — Compact Rounded Characters & Artistic Cinema Look-Dev Guide

Engine V13 upgrades the entire `roblox-remotion` visual stack from flat WebGL blocks to a boutique **Pixar / Blender Cycles stylized animation aesthetic** while remaining 100% deterministic (zero `Math.random()`, zero external HDRI/texture downloads) and 100% compatible with Engine V12 bone-locked props (`BonePropPortal`) and articulated limbs.

## 1. Compact, Ultra-Rounded Characters (`ModernRobloxCharacter.tsx` + `ModernVectorFace.ts`)
- **Compact Eye-Pleasing Ratio (`0.86x`):** Sleeker shoulders (`1.72` torso width), rounder plump stylized head (`36`-segment smooth lathe), and charming compact silhouette with soles strictly anchored at `y = 0`.
- **Ultra-Soft Bevels & Seamless Joint Caps:** `RoundedBoxGeometry` upgraded to `segments: 5` and generous chamfer radii (`0.20–0.22`) plus color-matched spherical caps on Shoulders, Elbows, Hips, and Knees so V12 bends never expose sharp seams.
- **Soft-Touch Vinyl & Fabric PBR:** `MeshPhysicalMaterial` with subtle skin `clearcoat: 0.14`, cozy fabric `sheen: 0.25`, glossy accents, and feathered radial-gradient rosy cheeks on `ModernVectorFace.ts`.
- **Feathered Gaussian Shadows (`StudioVisualPolish.tsx`):** Global `GroundedShadow` upgraded from flat gray circles to a smooth Gaussian radial alpha fade!

## 2. Artistic Lighting & ACES Filmic Tone Mapping (`src/lighting/ArtisticCinemaLightingV13.tsx`)
Use `<ArtisticCinemaLightingV13 preset="..." />` inside every new `<ThreeCanvas>`:
- Presets: `'goldenDay'` | `'dreamySunset'` | `'neonPhonkNight'` | `'cozyInterior'` | `'cleanStudio'`
- Automatically configures `THREE.ACESFilmicToneMapping`, calibrated exposure (`1.05–1.14`), `2048×2048` soft directional shadows, warm key light, cool fill, and crisp silhouette rim light.

## 3. Procedural Artistic Textures (`src/lighting/ProceduralArtMaterialsV13.ts`)
Cached deterministic `CanvasTexture` generators:
- `getCobblestoneTexture(rx, ry, tint)` — warm painterly stone plaza pavers
- `getAsphaltRoadTexture(rx, ry, isWet)` — dark mineral-grain asphalt with subtle wet sheen
- `getArtisticPlasterTexture(baseHex, rx, ry)` — handcrafted warm stucco walls
- `getWoodPlankTexture(baseHex, rx, ry)` — stylized warm interior/deck wood planks
- `getMarbleVeinTexture(rx, ry)` — polished cream-and-gold marble veining
- `getArtisticWindowTexture(isNight, tint)` — gradient window panes with curtains & sunlit reflections

## 4. Atmospheric Sky Dome & Artistic Assets
- `src/locations/ArtisticSkyDomeV13.tsx`: Multi-stop GLSL gradient sky dome + glowing sun/moon halo + drifting 3D puffy cloud clusters (`'goldenDay' | 'pastelMorning' | 'dreamySunset' | 'neonPhonkNight'`).
- `src/locations/ArtisticWorldAssetsV13.tsx`: `ArtisticTree3D`, `ArtisticBuilding3D`, `ArtisticStreetLamp3D`, `ArtisticPlazaBench3D`, and `CinemaLookOverlayV13`.
