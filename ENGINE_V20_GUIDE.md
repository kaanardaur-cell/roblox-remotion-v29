# Engine V20 — Pixar 2048px Faces, 12-Principles Animation, Volumetric Lighting, Next-Gen VFX & New Worlds

Engine V20 upgrades `roblox-remotion` across **5 core pillars** while remaining **100% deterministic** (zero `Math.random()`, 60fps Remotion-safe) and backwards-compatible with every existing Short.

---

## 1. Ultra-Sharp 2048px 4× Retina Pixar Faces (`src/components/ModernVectorFace.ts`)
- Upgraded face canvas from `1024×1024` to **`2048×2048`** with `anisotropy = 16`, trilinear mipmaps (`LinearMipmapLinearFilter`), high-quality smoothing, and `toneMapped: false` so whites stay crisp and inks stay rich under ACES Filmic.
- Added **radial iris fibers**, luminous **lower-iris bounced caustic crescent**, and **dual sharp Pixar studio-window catchlights**.
- **4 Brand-New Viral Moods (`ModernFaceMood`):**
  - `'hype'` — dilated starry pupils with pulsing 4-point anime star glints + wide ecstatic D-grin
  - `'heartEyes'` — 3D radial-shaded glossy red hearts + beaming smile
  - `'sus'` — classic asymmetrical Rock-eyebrow raise + squinted suspicious pupil
  - `'fireRage'` — glowing fiery amber-red iris rings + furrowed brows + gritted teeth

---

## 2. 12-Principles Animation Engine & 8 New Poses
- **New Deterministic Motion Toolkit (`src/animation/AnimationEngineV20.ts`):**
  - `evalAnticipationOvershoot(t, anticipationAmt, overshootAmt)` — true wind-up dip + elastic overshoot settle
  - `evalBeatBounceV20(frame, fps, bpm, beatRms, intensity)` — volume-preserving squash & stretch (`sx = sz = 1/sqrt(sy)`) synced to song BPM/RMS
  - `evalSecondaryFollowThrough(currPose, prevPose, whipFactor)` — rotational inertia follow-through on neck & shoulders
  - `evalCameraShakeV20(frame, triggerFrames, intensity, decayFrames)` — layered organic camera trauma shake
  - `evalElasticPunch(elapsedFrames, settleFrames)` — snappy spring pop-in
- **8 Brand-New Viral Dance & Acting Poses (`src/animation/poses.ts`):**
  - Dances: `'griddyDance'`, `'flossDance'`, `'hitTheWoah'`, `'orangeJustice'`, `'micCheckGroove'`
  - Acting: `'dramaticGasp'`, `'chefKiss'`, `'villainLaugh'`

---

## 3. Volumetric Cinematic Lighting V20 (`src/lighting/CinemaLightingV20.tsx`)
- **`<CinemaLightingV20 preset="..." />`**: Uses Three.js **`RoomEnvironment` PMREM IBL** + `ACESFilmicToneMapping` + `4096×4096` `PCFSoftShadowMap` + 3-to-4-point Pixar key/fill/rim separation.
  - Presets: `'pixarGolden'`, `'cyberNeonRain'`, `'studioHeroRim'`, `'alpineCrystal'`, `'dramaticNoir'`, `'sunsetMagicHour'`
- **`<VolumetricGodRaysV20 frame={frame} ... />`**: Custom GLSL Fresnel-faded volumetric light shafts with zero hard cone edges and subtle animated dust shimmer.
- **`<FloatingMotesV20 frame={frame} ... />`**: Deterministic glowing sunlit dust motes / fireflies / neon embers.
- **`<CinemaLensV20Overlay mood="..." />`**: Subtle optical vignette + horizontal anamorphic lens flare streak.

---

## 4. Next-Gen Deterministic VFX Pack (`src/vfx/CinemaVFXV20.tsx`)
- **`<EnergyAuraV20 />`**: Multi-shell swirling GLSL rising energy column + glowing ground halo + spiraling spark orbs.
- **`<ShockwaveDomeV20 />`**: Expanding translucent GLSL Fresnel shockwave dome + crisp ground ring on bass drops/impacts.
- **`<ParticleBurstV20 />`**: 3D ballistic gravity + air-drag particle explosion.
- **`<CinematicRainV20 />`**: Slanting 3D rain streaks + expanding ground puddle ripple rings.
- **`<AnimeImpactFrameV20 />`**: Authentic 2–3 frame sakuga high-contrast B&W/inverted impact flash overlay.

---

## 5. New Reusable 3D Worlds (`src/locations/CinemaLocationsV20.tsx`)
- **`<GoldenSunsetPierV20 frame={frame} />`**: Wooden boardwalk pier (`y = 0`) over a shimmering GLSL animated sunset ocean with golden sun reflection path, hanging warm fairy string lights, volumetric golden god rays, and fireflies.
- **`<CyberNeonPlazaV20 frame={frame} showRain />`**: Rain-slicked wet reflective asphalt avenue (`y = 0`), towering lit cyberpunk skyscrapers, holographic neon billboards, glowing cyan/magenta arches, neon volumetric beams, and 3D rain + puddle ripples.
- **Demo Composition:** `EngineV20Showcase` (`src/scenes/EngineV20Showcase.tsx`, `1080×1920 @ 60fps`, `480` frames).
