# Roblox Remotion Engine V23 — Viral Cinema Overhaul

Engine V23 synthesizes visual and retention craft observed directly across 10M–17M view viral 3D Roblox Shorts (`@goopie_yt`, `@GeloStories98`, `@r6rants`) while keeping our beloved Engine V21 tactile PBR `ModernRobloxCharacter` body silhouette.

---

## 1. Real GPU Cinema Post-Processing & Lighting (`src/shaders/CinemaPipelineV23.tsx` + `src/lighting/CinemaLightingV23.tsx`)
- **`<CinemaPipelineV23 />`**:
  - 4× MSAA HDR `WebGLRenderTarget` (`HalfFloatType`)
  - Real GPU **Contact Ambient Occlusion (`GTAOPass`)** grounding furniture, floors & feet
  - Tuned **`UnrealBloomPass`** (`bloomThreshold = 1.06`) so only true emissives glow without white washout
  - Optional real GPU **Depth-of-Field (`BokehPass`)** for shallow foreground/background focus blur
  - **`OutputPass`** + **`CinemaGradeShaderV23`** (4-tap unsharp clarity, filmic split-tone, edge chromatic optics)
- **`<CinemaLightingV23 preset="..." />`**: 5 viral cinema presets (`'blenderWarmInterior'`, `'daylightCrispTown'`, `'darkGlossyBoardroom'`, `'blizzardFogClimax'`, `'liminalBackrooms'`) + `<WindowLightShaftsV23 />`.

## 2. Hybrid 3D Mimic Actor & 12-Principles Animation (`src/components/RobloxActorV23.tsx` + `src/animation/AnimEngineV23.ts`)
- **`<RobloxActorV23 />`**: wraps our Engine V21 tactile PBR character with:
  - **Real 3D Sculpted Facial Rig (`Face3DRigV23`)**: 3D articulated eyebrows that pop off the forehead, 3D curved upper/lower eyelids (half-lidded deadpan/smug/exhausted gazes + smooth blinks), and recessed 3D open mouth cavity with 3D white teeth & pink tongue!
  - **Built-in Bone-Locked Viral Props**: `v23RightProp` / `v23LeftProp` (`'icedCoffeeCup'`, `'magnifyingGlass'`, `'cookieProp'`, `'shovelSteel'`), `v23FaceProp` (`'ductTapeMouth'`), and `woodenStilts` (auto-lifts feet cleanly).
  - **`autoSpeakerLife` & `impactFrames`**: zero frozen-statue talking + automatic volume-preserving squash-and-stretch on impacts!
- **7 New V23 Poses (`src/animation/poses.ts`)**: `'crawlPanic'`, `'giantPeerOver'`, `'stairSprint'`, `'boomMicInterrupt'`, `'dramaticFreeze'`, `'whisperSecret'`, `'kneelDespair'`.

## 3. Multi-Layer & Scale-Contrast Viral Worlds (`src/locations/ViralWorldsV23.tsx` + `src/locations/LivingMetropolisV23.tsx`)
- **`<LivingMetropolisV23 frame={frame} atmosphere="sunnyMetropolis | goldenHourCity | cyberNeonNight | rainyGlossyStreet" />`** *(DEFAULT OUTDOOR WORLD)*:
  - 4 deep urban layers: Hero street (paver sidewalks, animated traffic lights, bus stop + billboard, cafe umbrellas/tables, glowing 3D shop signs `CAFE/BAKERY/ARCADE/MARKET/HOTEL/BURGER`, overhead Edison string lights), varied 2–5 story neighborhood blocks (brick/plaster/timber PBR textures from `src/materials/CityMaterialsV23.ts`, AC units, water towers), 360° towering skyscraper skyline + Ferris wheel + crane, and `CityLifeLayerV23` (flowing two-way cross-avenue traffic, 10 zero-treadmill pedestrians, soaring birds & rain).
- **`<DenseBlenderTownV23 frame={frame} showCitySkyline showAmbientTraffic />`**: suburban town with optional distant skyline & ambient traffic.
- **`<BackstageSoundstageV23 frame={frame} boomMicDrop={...} />`**: glossy beveled hardwood floor, brick wall, sunlit window light shafts, overhead metal truss spotlights, costume rack & descending boom mic!
- **`<GlossySecretBoardroomV23 frame={frame} />`**: dark acoustic walls, blooming ceiling LED panels, mirror-gloss oval mahogany table, tabletop mics & wall screen.
- **`<DioramaScaleWrapperV23>`**: drops ANY full 3D town onto a tabletop miniature plinth or giant hand in 1 line for 10M-view scale twists!

## 4. Viral Cinema Camera Director (`src/camera/ViralCameraV23.tsx`)
- **`<ViralCameraV23 shots={[...]} />`**: 7 declarative viral camera presets (`'lowAngleMenace'`, `'dutchStairDescent'`, `'birdsEyeTwistReveal'`, `'overTheShoulderTension'`, `'whipPanCut'`, `'snapPunchZoom'`, `'foregroundFramedHero'`) with auto-clamped 9:16 safe-zone FOV & handheld micro-motion.

## 5. Emotional Gemini `Puck` Voiceover, Word-Sync Captions & Diegetic 3D UI
- **Default Voiceover (`scripts/audio_pipeline_v23.py`):** Always uses **`gemini-3.8-flash-tts`** with **`voice: "Puck"`** and per-line emotional `speech_metadata` `style` acting directions (e.g., dramatic suspense, breathless panic, disgusted comedy, screaming terror) so every narration feels alive and human — never flat robotic TTS!
- **`<ViralCaptionsV23 stylePreset="goopiePop | geloHighlight | r6UpperCaps" />`**: exact word-frame pop with zero emojis & strict safe-zone positioning.
- **`src/vfx/DiegeticViralUI.tsx`**: `<CommentCard3D />`, `<FoundFootageHudV23 />`, `<GlitchTearV23 />`, `<FreezeCutOverlayV23 />`.
- **`<AudioDirectorV23 />`**: automatic camera-cut micro-whoosh SFX, footstep foley, dynamic BGM ducking, comedic **BGM mute-drops**, and seamless loop-out fade!

---

## Verification Showcase
- Composition ID: `EngineV23Showcase` (`1080×1920` @ `60 fps`)
- Render command:
  `npx.cmd remotion render build_v23_showcase EngineV23Showcase out/EngineV23_Showcase_60fps.mp4 --gl=angle --concurrency=4`
