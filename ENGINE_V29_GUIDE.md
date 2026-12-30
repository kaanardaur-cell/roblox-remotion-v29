# Engine V29 — Pixar Series & Fluid Motion Studio Guide

Engine V29 upgrades `roblox-remotion` from one-off Shorts into a **multi-episode 3D series production studio** with zero-slide physical locomotion, live eye-lead head tracking, true airborne goalkeeper dives, and 15 new series/football poses.

## What's New in Engine V29

1. **Zero-Slide Waypoint Locomotion & Physics (`src/animation/CinemaMotionV29.ts`):**
   - `evalWaypointsV29(waypoints, frame, fps)` — C1 Catmull-Rom smooth 3D trajectories with exact cumulative arc-length `travelDistance` (locks footsteps 1:1 to ground via `evalZeroSlideGait`, eliminating treadmill skating), automatic heading `autoYaw`, curve `bankRoll`, and sprint `accelPitch`.
   - `evalPoseTimelineV29(frame, timeline)` — 10-frame quintic smootherstep Quaternion SLERP crossfade between poses.
   - `evalGkDivePhysicsV29(...)` — True airborne horizontal goalkeeper dive arc (`offsetX`, `offsetY`, `rollZ`).
   - `evalLookAtTargetV29(...)` — World-space anatomical yaw/pitch solver feeding 3-frame eye-lead-before-head tracking.

2. **Flagship Series Actor (`src/components/CinemaActorV29.tsx`):**
   - `smoothPhysics={true}` enabled by default (Disney follow-through hair/arm lag + organic micro-life breathing).
   - Declarative props: `waypoints`, `poseTimeline`, `gkDive`, `lookAtTarget`, `seatLock` (prevents seated actors from ever popping onto sofa cushions).

3. **15 New Series Acting & Football Master Poses (`src/animation/poses.ts`):**
   - **Series / Sitcom / Drama:** `sitTalkPassionate`, `sitLaughHard`, `sitSchemeThink`, `dramaticStareDown`, `argumentPointHand`, `shoulderTapTurn`, `walkCasualSwagger`, `phoneCallWalk`, `slamTableAngry`, `broHugCelebrate`, `leanAgainstWallCool`, `coachTacticsBoard`.
   - **Football:** `footballStepoverFeint`, `backpedalSprint`, `footballLeftStrike`.
   - **Custom Jersey Numbers:** `gsMatchKit`, `fbMatchKit`, `bjkMatchKit`, `amedMatchKit`, `realMadridKit` all honor custom `jerseyNumber`.

4. **Reusable Multi-Episode Series Kit (`src/series/SeriesEngineV29.tsx`):**
   - `SeriesCharacterProfileV29` & `<SeriesCastActorV29 />` — Define recurring characters once and reuse identically across episodes.
   - `buildDialogueShotListV29(...)` — Automatic 180-degree rule shot/reverse-shot dialogue camera planner.
   - `<SeriesEpisodeTitleCardV29 />` & `<SeriesCliffhangerCardV29 />` — Sleek cold-open episode stamp & cliffhanger end card.

5. **Showcase Composition:**
   - Render `EngineV29SeriesShowcase` (`1080×1920 @ 60 FPS`, 12s) via Remotion to preview all V29 animation upgrades live.
