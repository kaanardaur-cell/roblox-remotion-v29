# Roblox Shorts Engine V8 — Cinema Look-Dev & Living World Guide

Engine V8 upgrades `roblox-remotion` with expressive live cartoon faces, procedural PBR textures, filmic atmosphere, living world details, and cinema lens polish — **100% deterministic, zero external HDRI/texture downloads, and fully backwards-compatible**.

---

## 1. Procedural Live Face & Speech Gestures (`src/components/ProceduralLiveFace.ts`)
Enable dynamic `512x512` cartoon eyes (pupil tracking + specular glints), smooth 6-frame blinking, mood eyebrows (`happy | angry | shocked | smug | sad | neutral`), blush, phoneme lip-sync mouths, and rhythmic head/arm speech accents directly on `RobloxSeedCharacter` or `AnimatedActor`:

```tsx
<RobloxSeedCharacter
  outfit="Street_Hoodie_Green"
  hair="Black_Messy_Anime"
  useLiveFace
  liveFaceMood="smug"
  eyeLook={[0.35, 0.1]}
  mouthOpen={rmsValue}
  speechGestures
/>
```

---

## 2. Procedural PBR Surface Pack (`src/materials/PBRSurfacePack.tsx`)
Drop-in cached `albedo + bump + roughness` maps for `'studPlastic' | 'wetAsphalt' | 'brickWall' | 'woodPlanks' | 'polishedMarble'`:

```tsx
const roadPBR = useRobloxPBRSurface('wetAsphalt', '#242933', 4, 8);
<meshStandardMaterial {...roadPBR} />
```

---

## 3. Cinema Atmosphere (`src/lighting/CinemaAtmosphere.tsx`)
Configures `ACESFilmicToneMapping`, balanced exposure, depth `<fog />`, 3-point cinema lighting, and optional volumetric light shafts (`'sunnyDream' | 'goldenHour' | 'cyberNight' | 'volcanic'`):

```tsx
<CinemaAtmosphere preset="sunnyDream" applyBackgroundColor volumetricShafts />
```

---

## 4. Living Ambient World Layer (`src/locations/LivingAmbientLayer.tsx`)
One-line living street ambiance (`AmbientBirds3D`, `SunlightMotes3D`, `TrafficLight3D`, `StreetlampCone3D`, `FootstepDustPuffs`):

```tsx
<LivingAmbientLayer preset="sunnyTown" />
<FootstepDustPuffs position={[0, 0, 0]} stepEveryFrames={20} />
```

---

## 5. Cinema Lens Polish Overlay (`src/vfx/LensPolishOverlay.tsx`)
Tasteful 2D anamorphic sun/neon streak flare, ghost rings, and film vignette (`'warmSun' | 'neonBloom' | 'subtleFilm'`):

```tsx
<LensPolishOverlay preset="warmSun" sunPosPct={[78, 16]} intensity={0.9} />
```

---

## 6. `ShortBlueprint` Integration & Showcase
All V8 upgrades are wired into `src/engine/ShortBlueprint.tsx` (`atmosphere`, `ambientLayer`, `lensPolish`, `useLiveFace`, `speechGestures`) and demonstrated in the registered `EngineV8LookDevDemo` composition (`180` frames / `3.0s` @ `60 FPS`, `1080x1920`).
