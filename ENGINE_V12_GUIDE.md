# Engine V12 — Articulated Limbs, Bone-Locked Prop Grips & Realistic Weight

## What Changed
1. **True 2-Segment Articulated Elbows & Knees (`ModernRobloxCharacter.tsx`):**
   - Arms split cleanly into `Shoulder -> Elbow -> HandGrip` with smooth rounded elbow joint caps and sculpted thumb clasps.
   - Legs split cleanly into `Hip -> Knee -> Sneaker` with smooth rounded knee joint caps while keeping soles anchored strictly at `y = 0`.
2. **Universal Bone-Locked Prop Portals (`src/components/BonePropPortal.tsx`):**
   - Pass ANY custom React 3D prop directly into `boneProps` on `<ModernRobloxCharacter>` or `<AnimatedActor>`.
   - Props are mounted straight into the live moving Three.js skeleton bones (`RightHandGrip`, `LeftHandGrip`, `HeadTopMount`, `FaceMount`, `ChestFrontMount`, `BackMount`) via `@react-three/fiber` `createPortal` — **0% floating, 0% world-coordinate guessing!**
3. **6 New Realistic Prop-Interaction Poses (`src/animation/poses.ts` + `src/animation/realisticMotionV12.ts`):**
   - `sipDrink`, `eatBite`, `holdTrayWaiter`, `chaseSwingTool`, `phoneScroll`, `sitRelaxed`
   - Plus automatic bent-knee & bent-elbow locomotion in `walk`, `run`, `march`, and `evalZeroSlideGait`!

## Copy-Paste Usage Example
```tsx
<ModernRobloxCharacter
  {...CHANNEL_MASCOT_PROPS}
  pose="sipDrink"
  mood="smug"
  rightHandGrip="uprightCup"
  boneProps={{
    rightHand: <MyTeaGlass3D />,
    headTop: <MyHat3D />,
  }}
  smoothPhysics
/>
```
