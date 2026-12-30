# Roblox Shorts Engine V9 — Ultra-Smooth Animation Suite Guide

Engine V9 upgrades `roblox-remotion` with Disney-grade fluid animation physics — **100% deterministic, zero `Math.random()`, zero breaking changes**.

---

## 1. Smooth Motion Physics on `AnimatedActor` (One-Line Upgrade!)
Turn on all four V9 smoothness systems on any `<AnimatedActor>` or `ShortBlueprint` actor:

```tsx
<AnimatedActor
  outfit="Street_Hoodie_Green"
  hair="Black_Messy_Anime"
  useLiveFace
  smoothPhysics      // Quaternion SLERP pose blending + Disney follow-through joint lag + hair bounce + organic breathing
  splinePath         // Smooth C1 Catmull-Rom curved keyframe paths + SLERP body rotation
  autoAnticipation   // Automatic pre-jump crouch + mid-air vertical stretch + spring landing squash
  zeroSlideGait      // Distance-locked walk/run stride (zero foot-sliding!)
  keyframes={myKeyframes}
/>
```

---

## 2. Eye-Leads-Head Gaze & Volume-Preserving Squash on `RobloxSeedCharacter`
Make eyes dart ~3 frames ahead of the head turn with damped spring follow-through:

```tsx
<RobloxSeedCharacter
  outfit="Street_Hoodie_Green"
  hair="Black_Messy_Anime"
  pose="fingerGuns"
  useLiveFace
  smoothPhysics
  volumeSquashY={0.86} // True volume-preserving squash [1/sqrt(sy), sy, 1/sqrt(sy)]
  gazeTarget={{yaw: 0.35, pitch: 0.06, elapsedSec: (frame - turnStart) / fps}}
/>
```

---

## 3. Inertial Spring-Damped Cinema Camera (`CinemaCameraRig`)
Enable causal exponential damping inside each shot (automatically resets cleanly on hard scene cuts so the camera never drags across cuts):

```tsx
<CinemaCameraRig shots={shots} smoothDamping dampingFrames={9} />
```

---

## 4. Deterministic Blender / Mixamo / Moon Animator GLB Clip Bridge (`GlbClipPlayer`)
Scrub real `.glb` animation clips frame-accurately inside Remotion (`mixer.setTime`):

```tsx
<GlbClipPlayer
  src="assets/clips/backflip_dance.glb"
  startFrame={60}
  playbackRate={1.0}
  loop
  position={[0, 0, 0]}
/>
```

---

## 5. Showcase Composition
Registered in `src/Root.tsx` as **`EngineV9SmoothDemo`** (`180` frames / `3.0s` @ `60 FPS`, `1080x1920`).
