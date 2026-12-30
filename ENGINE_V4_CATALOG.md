# Roblox Shorts Engine V4 — Production Catalog

Quick-reference guide for all **Engine V4** camera presets, transitions, 3D VFX, 2D overlays, text FX, poses, face FX, props, 3D scene sets, and crowd AI.

---

## 1. Cinema Camera Director (`src/camera/CinemaCameraRig.tsx`)
Vertical `1080x1920` Shorts camera (`near={0.03}`, `far={2500}`).

```tsx
<CinemaCameraRig
  shots={[
    {preset: 'dollyZoom', startFrame: 0, endFrame: 60, target: [0, 3, 0]},
    {preset: 'crashZoom', startFrame: 60, endFrame: 120, target: [0, 2.5, 0]},
  ]}
  impactFrames={[60]}
/>
<CinematicLetterbox barPercent={9} startFrame={0} endFrame={120} />
```

**15 Shot Presets (`CinemaShotPreset`)**:
`dollyZoom`, `lowAngleHero`, `birdEyeDrop`, `orbit360`, `crashZoom`, `dutchAngleTension`, `overTheShoulder`, `handheldChaos`, `whipPanCut`, `trackingSideScroll`, `craneReveal`, `microEyeCloseUp`, `povFirstPerson`, `dramaticPullBack`, `spiralKnockout`.

## 2. Camera Transitions (`src/camera/CameraTransitionFX.tsx`)
```tsx
<CameraTransitionFX type="zoomBlurWhip" cutFrame={120} durationFrames={14} />
```
Types: `irisWipe` | `zoomBlurWhip` | `glitchCut` | `impactFlashCut`.

## 3. 3D Anime & Blockbuster VFX (`src/vfx/WorldVFX3D.tsx`)
All deterministic (zero `Math.random()` flicker):
- `<AuraFlame3D position={[0,0,0]} mode="saiyan" | "dark" | "angelic" | "toxic" intensity={1} scale={1} />`
- `<LightningBolt3D start={[0,12,0]} end={[0,0,0]} color="#38bdf8" branches={3} />`
- `<ExplosionBurst3D position={[0,0,0]} startFrame={268} durationFrames={45} scale={1.4} />`
- `<GhostAfterimage getPositionAtFrame={(f) => [x, y, z]} count={5} frameSpacing={3} />`
- `<GroundCrackDecal position={[0,0.02,0]} startFrame={155} scale={1.3} />`
- `<PortalVortex3D position={[4,3,-2]} radius={2.4} />`
- `<LaserBeam3D start={[-1,3,0]} end={[4,3,-2]} color="#38bdf8" radius={0.45} />`
- `<SlashArc3D position={[2,2.8,0.6]} startFrame={152} durationFrames={20} color="#22d3ee" />`
- `<MoneyCashFountain3D position={[0,0.4,0]} count={30} spread={4.5} height={8.5} />`
- `<WeatherSystem3D mode="rain" | "snow" | "embers" | "sakuraPetals" | "confettiStorm" | "floatingDust" count={48} />`

## 4. 2D Viral & Sakuga Overlays (`src/vfx/ViralOverlays2D.tsx`)
- `<AnimeImpactFrames impactFrame={155} durationFrames={4} accentColor="#ef4444" />`
- `<GlitchRGBOverlay intensity={0.75} active />`
- `<VHSCamcorderOverlay label="CAM-01 // EVIDENCE" fps={60} />`
- `<ComicPanelSplit mode="2-panel" | "3-panel" />`
- `<MangaSpeedLines mode="radial" | "horizontal" | "menacing" />`
- `<PowerScouterHUD label="AURA POWER" value={14250} maxValue={9999} />`
- `<ReactionStickerPop type="skull" | "alert" | "crown" | "fire" | "heartbreak" | "100" | "questionMarks" | "menacingKanji" startFrame={0} />`
- `<MoodColorGrade preset="flashbackSepia" | "dramaticNoir" | "redAlertPulse" | "heavenlyBloom" | "cyberpunkNeon" | "freezeDesaturate" />`

## 5. Kinetic Text FX (`src/vfx/TextMotionFX.tsx`)
- `<FloatingPopText text="+9999 AURA!" startFrame={275} color="#fde047" />`
- `<ComicOnomatopoeia word="SLASH!!" startFrame={152} color="#22d3ee" />`
- `<KineticWordPop words={['ENGINE', 'V4', 'LIVE!']} startFrame={608} framesPerWord={16} />`

## 6. Poses & Face FX (`src/animation/poses.ts`, `src/components/FaceFXOverlay.tsx`)
- **New V4 Poses**: `animePowerUp`, `kamehamehaCharge`, `jojoMenacing`, `domainExpansion`, `uppercutLaunch`, `dropkick`, `cryingFetal`, `phoneDoomscroll`, `dabFreeze`, `tackleDive`, `evilLaugh`, `bowRespect` (plus existing `backflip`, `moonwalk`, `salute`).
- **New V4 FaceFX (`faceEffect`)**: `cryingWaterfall`, `laserEyes`, `blushLines`, `shockedJawDrop`, `sunglassesDrop`, `haloRing`.

## 7. Viral 3D Props (`src/props/ViralProps3D.tsx`)
`<ViralProp3D propId="..." position={[0,0,0]} />`
IDs: `microphone`, `goldenTrophy`, `megaphone`, `katana`, `cashStack`, `giantHammer`, `smartphone`, `throneChair`, `laptop`, `crown`.

## 8. 3D Scene Sets & Crowd AI (`src/locations/SceneSetsV4.tsx`, `src/locations/CrowdSpawner.tsx`)
- **Environments (`floorY = 0`)**: `<CyberpunkNeonAlley />`, `<SkyscraperRooftop />`, `<CourtroomStage />`, `<VolcanoArena />`, `<CloudHeaven />`.
- **Crowd**: `<CrowdSpawner count={12} behavior="cheering" | "panickingRun" | "pointingLaughing" | "stunnedFreeze" | "waveJump" layout="arc" | "row" />`.
