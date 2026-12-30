export type Vec3 = [number, number, number];

export interface AABB3D {
  min: Vec3;
  max: Vec3;
}

/** Standard unscaled R6 character dimensions (root origin y=0 at bottom soles of feet) */
export const R6_BASE_HEIGHT = 5.2;
export const R6_BASE_RADIUS = 1.05;

/**
 * Returns exact root Y coordinate so an R6 character's bottom soles rest cleanly on `surfaceTopY`
 * (e.g., top of a Lego brick, stairs, bench, or curb) with zero sinking or floating.
 */
export function snapFootToSurface(surfaceTopY: number, clearance = 0.004): number {
  return surfaceTopY + clearance;
}

/**
 * Resolves horizontal XZ collision clearance between an R6 actor and a circular/box prop
 * (fire hydrant, cafe table, desk, bench) so arms & legs NEVER clip into the prop!
 */
export function resolvePropClearance(
  actorPos: Vec3,
  actorScale: number,
  propCenter: Vec3,
  propRadius: number,
  minGap = 0.14,
): Vec3 {
  const actorRad = R6_BASE_RADIUS * actorScale;
  const minDist = actorRad + propRadius + minGap;
  const dx = actorPos[0] - propCenter[0];
  const dz = actorPos[2] - propCenter[2];
  const dist = Math.hypot(dx, dz);

  if (dist >= minDist) return actorPos;

  const nx = dist > 0.0001 ? dx / dist : -1;
  const nz = dist > 0.0001 ? dz / dist : 0;
  return [propCenter[0] + nx * minDist, actorPos[1], propCenter[2] + nz * minDist];
}

/**
 * Computes an R6 character's world-space 3D axis-aligned bounding box.
 */
export function getCharacterAABB(position: Vec3, scale = 1): AABB3D {
  const r = R6_BASE_RADIUS * scale;
  const h = R6_BASE_HEIGHT * scale;
  return {
    min: [position[0] - r, position[1], position[2] - r * 0.7],
    max: [position[0] + r, position[1] + h, position[2] + r * 0.7],
  };
}

/**
 * Returns true if two 3D AABBs intersect along all 3 axes.
 */
export function checkAABBOverlap(a: AABB3D, b: AABB3D): boolean {
  return (
    a.min[0] < b.max[0] &&
    a.max[0] > b.min[0] &&
    a.min[1] < b.max[1] &&
    a.max[1] > b.min[1] &&
    a.min[2] < b.max[2] &&
    a.max[2] > b.min[2]
  );
}

/**
 * Zero-Slide Stride Walk Helper:
 * Computes exact interpolated position, facing yaw, and synchronized stride phase
 * matching physical distance traveled so character feet never ice-skate on the ground!
 */
export function evaluateZeroSlideWalk(
  startPos: Vec3,
  endPos: Vec3,
  progress: number,
  actorScale = 1,
): {position: Vec3; yaw: number; stridePhase: number} {
  const t = Math.max(0, Math.min(1, progress));
  const dx = endPos[0] - startPos[0];
  const dy = endPos[1] - startPos[1];
  const dz = endPos[2] - startPos[2];
  const position: Vec3 = [
    startPos[0] + dx * t,
    startPos[1] + dy * t,
    startPos[2] + dz * t,
  ];
  const horizDist = Math.hypot(dx, dz);
  const traveled = horizDist * t;
  const strideLen = Math.max(0.2, 2.2 * actorScale);
  const stridePhase = (traveled / strideLen) * Math.PI * 2;
  const yaw = horizDist > 0.001 ? Math.atan2(dx, dz) : 0;

  return {position, yaw, stridePhase};
}
