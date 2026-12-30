# Roblox Remotion Engine V24 — Cinema Director, GPU Transitions & Visual-Bug-Zero Overhaul

Engine V24 upgrades `roblox-remotion` based on a full codebase audit + systematic analysis of 10M–50M view viral 3D & AI animation Shorts (Zack D. Films, Blender Roblox storytelling channels, and Pixar-style vertical Shorts).

---

## 1. Mandatory Storytelling & Cinematography Rules (NEVER VIOLATE)
1. **"Show, Don't Hide!" (Mandatory Subject Insert Rule):**
   - Whenever the narrator mentions a specific object, prop, place, or micro-action (a cup of tea, a sugar cube, a trash can, a World Cup trophy, a phone screen, a house, a punch), cut to a **dedicated 1.2–2.2s Subject Insert / Macro Close-Up (`preset="macroInsert"` or `preset="macroToWide"`)** with `subjectBounds` so THAT exact object fills **45–72% of the 9:16 screen** cleanly!
   - NEVER bury a mentioned gag or prop in a wide distant shot or crop it off the side of 9:16!
2. **1.4–2.5 Second Dynamic Shot Cadence:**
   - Break every 4–6 second spoken line into **2–3 distinct camera angles** (e.g., `macroInsert` on the action -> `whipPanRight` into `shotReverseB` reaction close-up -> `crashZoomOut` wide payoff!).
   - Keep the camera moving 85%+ of the time (weighted push-ins, smooth orbits, macro pull-backs, micro handheld breathing).
3. **Seamless GPU-Blurred Transitions (No Flat Static Cuts):**
   - Connect dramatic beats with `CinemaDirectorV24` + `CinemaPipelineV24` transitions:
     - `whipPanLeft` / `whipPanRight` / `whipPanUp` (physical camera whip + 9-tap GLSL directional motion blur + whoosh SFX)
     - `crashZoomIn` / `crashZoomOut` (FOV snap + 9-tap GLSL radial zoom-blur)
     - `matchAction` (cut on peak limb motion across angles)
4. **Visual-Bug-Zero Rigging & Pre-Render Gate:**
   - Always use **`<CinemaActorV24 />`** (zero floating 3D mouth-box / double-eyebrow overlap, safe default `headwear="shortQuiff"` with zero accidental sunglasses, accepts `shirtColor`/`pantsColor`/`shoeColor` aliases, true grounded `lieFlatBack`/`lieFlatFaceDown`, and smooth 8-frame `poseTimeline` crossfading!).
   - Always use native bone-welded kits (`outfitPreset`) and `boneProps` — NEVER attach static sibling planes outside the rig.
   - Always run a **multi-shot still inspection** across ALL scenes (checking jerseys, props, lighting exposure, 9:16 edge framing, and captions) BEFORE running the final 60 FPS render.

---

## 2. Core V24 Modules
- **`src/shaders/CinemaPipelineV24.tsx`:** 4× MSAA HDR `EffectComposer` + `GTAOPass` (contact shadows) + Safe Controlled `UnrealBloomPass` (`threshold = 1.20`, zero white floor blowouts!) + `CinemaOpticsShaderV24` (9-tap GLSL Directional Whip-Pan Blur + Radial Crash-Zoom Blur + 4-tap Unsharp Clarity + Filmic Split-Tone).
- **`src/camera/CinemaDirectorV24.tsx`:** Declarative 9:16 Cinema Camera Director with **`computeSafeFrameDistanceV24()`** (mathematical 9:16 framing guarantee!), **`evalTransitionOpticsV24()`** (live `motionBlur` & `zoomBlur` driver for `CinemaPipelineV24`), 8 shot presets (`macroInsert`, `macroToWide`, `shotReverseA`, `shotReverseB`, `lowAngleHero`, `orbitReveal`, `dutchTension`, `actionTrack`), and 7 transitions (`hardCut`, `whipPanLeft`, `whipPanRight`, `whipPanUp`, `crashZoomIn`, `crashZoomOut`, `matchAction`).
- **`src/animation/CinemaMotionV24.ts`:** `evalPoseTimelineV24()` (smooth 8-frame crossfade between poses — zero 1-frame limb snapping!), `evalHitStopFrameV24()` (3-frame anime/cinema impact freeze!), `evalArcTrajectoryV24()`, and `enforceMinSeparationV24()` (zero-clipping spacing guard).
- **`src/components/CinemaActorV24.tsx`:** Clean 2048×2048 Pixar-face visual-bug-zero actor wrapper with safe defaults, `poseTimeline`, `lieFlatBack` / `lieFlatFaceDown`, and automatic impact squash-and-stretch.
- **`scripts/audio_pipeline_v23.py`:** 3-tier genuine **`Puck`** TTS fallback (`gemini-3.8-flash-tts` -> `gemini-3.8-flash-lite-tts` -> `gemini-2.5-flash-preview-tts`, all using genuine `Puck`) with automatic daily-quota detection.
