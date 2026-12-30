# Roblox Shorts Engine V5 — Production Guide

Everything added in **Engine V5** on top of V3/V4 so new viral Roblox Shorts render faster, look sharper, never crop heads, and sync audio + lip-sync automatically.

---

## 1. Welded Hand/Head Props, Toon Outlines, Gaze & Procedural Costumes
- `src/components/RobloxSeedCharacter.tsx` & `src/animation/AnimatedActor.tsx`:
  - `rightHandProp?: ViralPropId` / `leftHandProp?: ViralPropId` — welded directly onto animated R6 shoulder/hand joints (`katana`, `giantHammer`, `cashStack`, `goldenTrophy`, `microphone`, `smartphone`, etc.).
  - `headProp?: ViralPropId` — welded directly onto `HairMount` (`crown`, etc.).
  - `archetype?: CharacterArchetypeId` (`src/components/ProceduralCharacterPresets.ts`): 16 instant viral roles (`billionaire`, `judge`, `cop`, `doctor`, `superhero`, `hacker`, `beggar`, `grandma`, `chef`, `prisoner`, `president`, `ninja`, `gamer`, `scientist`, `astronaut`, `referee`) with procedural torso patterns, capes, and hats.
  - `headLookAtYaw` / `headLookAtPitch`: smooth additive head tracking.
  - `toonOutline?: boolean`: subtle anime dark BackSide outline shell.

## 2. Custom GLSL Shaders & Roblox Stud Textures (`src/materials/ShadersV5.tsx`)
- `<EnergyAuraShaderMaterial />` — animated rising Fresnel + FBM plasma flame (now powering `AuraFlame3D`).
- `<MoltenLavaShaderMaterial />` — flowing glowing magma crust & fissures (now powering `VolcanoArena`).
- `<PortalSwirlShaderMaterial />` — hypnotic swirling portal vortex (now powering `PortalVortex3D`).
- `useRobloxStudTexture()`, `useBuildingWindowTexture()`, `useNeonSignTexture()` — procedural Roblox plastic studs, illuminated skyscraper window grids, and glowing readable signs (now upgrading `CyberpunkNeonAlley`, `SkyscraperRooftop`, `CourtroomStage`, `VolcanoArena`, `CloudHeaven`).

## 3. Smart Auto-Framing Camera (`src/camera/CinemaCameraRig.tsx`)
Pass `autoFrameSubjectHeight` (e.g., `5.2 * scale` for an R6 character) and optional `autoFrameFillRatio` (default `0.56`) on any `CinemaShotCue`:
```tsx
{
  preset: 'crashZoom',
  startFrame: 105,
  endFrame: 210,
  target: [0, 3.2, 0],
  autoFrameSubjectHeight: 7.6,
  autoFrameFillRatio: 0.54,
}
```
Guarantees vertical `1080x1920` framing NEVER crops heads or zooms into torsos.

## 4. Automated Audio + Lip-Sync Pipeline & SFX Registry
- **Typed SFX & BGM Registry** (`src/audio/SFXRegistry.ts`):
  ```tsx
  sfxCue('vineBoom', 105)
  sfxCue('chaChing', 315)
  BGM_FILES.pizzicato // 'audio/height_bank/bgm_pizzicato.wav'
  ```
- **One-Command Script-to-Timeline CLI** (`scripts/build-short-audio.mjs`):
  - Generates constant-speed `edge-tts` VO + broadcast EQ + `ffprobe` durations + 60 FPS RMS envelopes (`rmsPerFrame`) + karaoke word timings + `HUSS!` frame pockets.
  - Also supports verifying existing audio folders:
    `node scripts/build-short-audio.mjs --verify-dir=public/audio/height_bank --fps=60`

## 5. Data-Driven Short Engine (`src/engine/ShortBlueprint.tsx`)
Build full Shorts declaratively with `<ShortBlueprintPlayer blueprint={...} />` (see `src/scenes/EngineV5Showcase.tsx`).
