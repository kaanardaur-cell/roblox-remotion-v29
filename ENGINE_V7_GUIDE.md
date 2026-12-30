# Roblox Shorts Engine V7 — Zero-Clipping Sockets, Contact Solver & Visual Polish

Five engine-level systems built into `roblox-remotion` to eliminate spatial clipping, floating props, double-mouth decals, ice-skating walks, and cropped 9:16 frames automatically.

---

## 1. Anatomical Bone-Welded Sockets (`src/components/SocketAttachments.ts`)
Mount accessories directly onto R6 bones (`mouth`, `chin`, `eyes`, `headTop`, `rightHand`, `leftHand`, `back`) so they follow jumps, sits, head nods, and scale changes with **0.00 mm drift**:

```tsx
<RobloxSeedCharacter
  outfit="Street_Hoodie_Green"
  hair="Brown_Floof"
  socketAttachments={[
    {socket: 'mouth', item: 'ductTapeX'},
    {socket: 'chin', item: 'wizardBeard'},
    {socket: 'eyes', item: 'nerdGlasses'},
    {socket: 'rightHand', item: 'coffeeMug'},
    {socket: 'back', item: 'jetpack'},
  ]}
/>
```
Supported built-in items: `ductTapeX`, `wizardBeard`, `nerdGlasses`, `redBowtie`, `coffeeMug`, `jetpack`, `haloRing`, plus any `ViralPropId` (`katana`, `crown`, `megaphone`, `giantHammer`, `cashStack`, `goldenTrophy`, etc.).

## 2. Clean Face Composer (`src/components/FaceFXOverlay.tsx`)
Whenever `mouthOpen > 0.03`, `TalkingMouthOverlay` automatically renders a skin-matched `CleanFaceComposer` mask (`renderOrder = 14`, `polygonOffset`) underneath the animated talking mouth so static PNG grins/mouths NEVER double-layer!

## 3. Mathematical Contact, Clearance & Zero-Slide Physics (`src/physics/contactSolver.ts`)
```ts
import {
  snapFootToSurface,
  resolvePropClearance,
  evaluateZeroSlideWalk,
  getCharacterAABB,
  checkAABBOverlap,
} from '../physics/contactSolver';

// Step cleanly ON TOP of a Lego brick / step (minY === surfaceTopY)
const footY = snapFootToSurface(legoTopY);

// Prevent clipping into fire hydrant / cafe table / desk
const safePos = resolvePropClearance([x, y, z], scale, [1.6, 0, 0.55], 0.52);

// Zero-slide walking synced to physical stride distance
const {position, yaw, stridePhase} = evaluateZeroSlideWalk([-3, 0, 0], [2, 0, 0], t, 1.25);
```

## 4. Multi-Target Auto-Framing (`src/camera/CinemaCameraRig.tsx`)
Pass `frameTargets` on any `CinemaShotCue` to automatically center and frame 2+ actors/props cleanly inside `9:16` without cropping edges or overlapping top HUDs:
```tsx
{
  preset: 'lowAngleHero',
  startFrame: 0,
  endFrame: 120,
  frameTargets: [
    {pos: [-1.1, 2.8, 0.4], width: 2.4, height: 6.4},
    {pos: [2.4, 2.0, 0.2], width: 1.4, height: 2.0},
  ],
  autoFrameFillRatio: 0.72,
}
```

## 5. Studio IBL Reflections & Grounded Shadows (`src/lighting/StudioVisualPolish.tsx`)
```tsx
<StudioEnvironmentIBL preset="dayStudio" /> // 'dayStudio' | 'sunsetWarm' | 'neonNight'
<GroundedShadow position={[x, floorY, z]} radius={1.45} heightAboveFloor={jumpY} />
```
Also available via `studioIBL` on `ShortBlueprint` beats.
