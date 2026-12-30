# Roblox Remotion Engine V22 — Blender-Grade Shader, Character & Architecture Overhaul

Engine V22 is a radical ground-up visual overhaul inspired directly by top-performing Blender / Roblox Studio viral Shorts (`@goopie.yt` aesthetic): razor-crisp tight-beveled Roblox proportions, sculpted multi-tuft glossy hair, real GPU post-processing shaders (`EffectComposer` + `UnrealBloomPass` + custom GLSL Blender color grading & unsharp mask), hyper-dressed storybook interiors & mansions, and declarative multi-angle cinema cameras.

---

## 1. Real GPU Post-Processing Shader Pipeline (`src/shaders/BlenderPostPipelineV22.tsx`)
Drop `<BlenderPostPipelineV22 />` inside any `<ThreeCanvas>` to upgrade raw WebGL into a crisp Blender Cycles/Eevee render:
- **Multisampled HDR RenderTarget** (`HalfFloatType`, `samples: 4`) for razor-sharp anti-aliased geometry edges.
- **GPU `UnrealBloomPass`**: sunlit windows, glowing warm house windows, red warning beacons, and glossy hair highlights genuinely bloom into adjacent pixels.
- **Custom `BlenderGradeShaderV22` (GLSL)**: 4-tap unsharp-mask clarity, vibrant Roblox saturation (`1.18`), filmic S-curve contrast (`1.07`), warm sunlight highlight tint, and delicate lens vignette.
- **`OutputPass`**: accurate ACES Filmic -> sRGB display transform.

## 2. Crisp Blender Lighting (`src/lighting/BlenderLightingV22.tsx`)
- Presets: `'brightExterior'`, `'cozyInterior'`, `'dramaticTower'`, `'goldenSun'`.
- Eliminates milky close-range exponential fog — uses clean far-distance linear fog (`near: 55..68`) + tight `4096×4096` angled sunlight shadows (`shadow-radius: 1.4`) + PMREM studio reflections.

## 3. Authentic Blender Roblox Character (`src/components/BlenderRobloxCharacterV22.tsx` + `src/animation/BlenderAnimV22.ts`)
- **True Tight-Beveled Roblox Silhouette**: crisp `0.05–0.06` bevel radius, clean classic proportions, ZERO puffy sausage limbs or protruding bubble elbow/knee spheres!
- **Sculpted Multi-Tuft Glossy 3D Hair (`hairStyle`)**:
  - `'spikyHero'` (layered tapered crown spikes, sweeping forehead bangs & temple locks with glossy `clearcoat: 0.72`)
  - `'layeredBob'`, `'slickQuiff'`, `'topHatRich'`, `'coolShadesBob'`
- **Wrapped High-Contrast Outfit & Sneaker Textures (`outfit`)**: `'starHeroTee'`, `'richSuit'`, `'streetJacket'`, `'goldChainTee'`, `'cuteCardigan'`.
- **Fluid Keyframed Animation (`BlenderAnimV22.ts`)**: `'idle'`, `'talk'`, `'excitedWave'`, `'tableLean'`, `'windowAdmire'`, `'walk'`, `'run'`, `'shockedGasp'`, `'dramaticPoint'`, `'celebrateJump'`, `'smugBoss'`, `'danceGroove'`, plus smooth `blendBlenderPoseV22`.

## 4. Hyper-Dressed Storybook Worlds (`src/locations/BlenderWorldsV22.tsx`)
- **`<BlenderHomeInteriorV22 frame={frame} />`**: striped pastel wallpaper, wooden ceiling planks + dark beams, star-patterned rug, red/white gingham dining table loaded with 3D pancakes/teapot/bread/mug, hanging pine air freshener, and a huge OPEN sunlit 3D window with red curtains & potted flower looking directly out onto 3D lush rolling green flower hills!
- **`<BlenderTownPlazaV22 frame={frame} />`**: grand golden-roofed mansion, gold-trimmed red carpet catching crisp angled sun shadows, 3D curved-frond palm trees, striped umbrellas, multi-story timber-framed houses with 2nd-floor balconies & blooming glowing windows, high observation bridge with pulsing red beacons, and `"NEVER LEAVE THIS TOWN."` wooden gate!

## 5. Declarative Cinema Camera Director (`src/camera/BlenderCameraV22.tsx`)
`<BlenderCameraDirectorV22 frame={frame} fps={fps} shots={[...]} />` supports smooth Bezier dolly/push-in, FOV zoom, Dutch roll, and organic handheld micro-drift across extreme low-angle tilts, high-angle bird's-eye cranes, over-the-shoulder walks, dining-table depth shots, and 3/4 window portraits.

---

## Verification Showcase
- Composition ID: `EngineV22Showcase` (`480` frames = `8.0s` @ `60 fps`, `1080x1920`)
- Render command: `npx.cmd remotion render src/index.ts EngineV22Showcase out/EngineV22_Showcase_60fps.mp4 --gl=angle --concurrency=4`
