/**
 * Engine V14 Deterministic 2D/3D Collision & Separation Solver (`CollisionEngineV14.ts`)
 *
 * Prevents characters from EVER walking through each other or clipping into houses,
 * walls, doors, fences, or cars! 100% pure/deterministic per-frame evaluation for Remotion.
 */

export interface CollisionActorInputV14 {
  id: string;
  /** Desired world ground coordinates [x, z] before collision resolution */
  pos: [number, number];
  /** Cylindrical body radius in world units (default 0.88 matches ModernRobloxCharacter shoulder width!) */
  radius?: number;
  /** Relative push mass (higher mass gets pushed less; default 1.0) */
  mass?: number;
  /** If true, this actor cannot be pushed (e.g., braced firmly against a wall) */
  fixed?: boolean;
}

export interface CollisionObstacleAABBV14 {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface CollisionActorResultV14 {
  id: string;
  position: [number, number, number]; // [x, 0, z]
  x: number;
  z: number;
  /** True if the actor touched another actor or obstacle on this frame */
  collided: boolean;
  /** ID of the primary actor or obstacle hit */
  hitTargetId: string | null;
  /** Normalized penetration / impact severity (0..1+) */
  impactStrength: number;
  /** Unit normal direction pushing THIS actor away from the collision */
  bumpDir: [number, number];
  /** World contact point [x, z] for spawning impact VFX stars/dust! */
  contactPoint: [number, number] | null;
}

export interface CollisionImpactEventV14 {
  actorA: string;
  actorB: string;
  point: [number, number];
  strength: number;
}

export interface SceneCollisionOutputV14 {
  byId: Record<string, CollisionActorResultV14>;
  list: CollisionActorResultV14[];
  impacts: CollisionImpactEventV14[];
}

/**
 * Resolves all circle-circle (character vs character) and circle-AABB (character vs house/wall/door/car)
 * overlaps deterministically over `iterations` passes so actors bounce/push cleanly without ever clipping!
 */
export function resolveSceneCollisions(
  actors: CollisionActorInputV14[],
  obstacles: CollisionObstacleAABBV14[] = [],
  iterations = 6,
): SceneCollisionOutputV14 {
  const state = actors.map((a) => ({
    id: a.id,
    x: a.pos[0],
    z: a.pos[1],
    radius: a.radius ?? 0.88,
    invMass: a.fixed ? 0 : 1 / Math.max(0.1, a.mass ?? 1.0),
    collided: false,
    hitTargetId: null as string | null,
    impactStrength: 0,
    bumpDir: [0, 0] as [number, number],
    contactPoint: null as [number, number] | null,
  }));

  const impacts: CollisionImpactEventV14[] = [];
  const recordedPairs = new Set<string>();

  for (let iter = 0; iter < iterations; iter++) {
    // 1. Character vs Character cylindrical separation
    for (let i = 0; i < state.length; i++) {
      for (let j = i + 1; j < state.length; j++) {
        const a = state[i];
        const b = state[j];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const minDist = a.radius + b.radius;
        const distSq = dx * dx + dz * dz;

        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          // Deterministic fallback axis if centers coincide
          const nx = dist > 1e-5 ? dx / dist : 1;
          const nz = dist > 1e-5 ? dz / dist : 0;
          const overlap = minDist - dist;
          const totalInvMass = a.invMass + b.invMass;
          if (totalInvMass <= 0) continue;

          const pushA = overlap * (a.invMass / totalInvMass);
          const pushB = overlap * (b.invMass / totalInvMass);
          a.x -= nx * pushA;
          a.z -= nz * pushA;
          b.x += nx * pushB;
          b.z += nz * pushB;

          const contactX = a.x + nx * a.radius;
          const contactZ = a.z + nz * a.radius;
          const strength = Math.min(1.5, overlap / 0.45);

          a.collided = true;
          b.collided = true;
          if (strength >= a.impactStrength) {
            a.hitTargetId = b.id;
            a.impactStrength = strength;
            a.bumpDir = [-nx, -nz];
            a.contactPoint = [contactX, contactZ];
          }
          if (strength >= b.impactStrength) {
            b.hitTargetId = a.id;
            b.impactStrength = strength;
            b.bumpDir = [nx, nz];
            b.contactPoint = [contactX, contactZ];
          }

          const pairKey = `${a.id}|${b.id}`;
          if (!recordedPairs.has(pairKey)) {
            recordedPairs.add(pairKey);
            impacts.push({
              actorA: a.id,
              actorB: b.id,
              point: [contactX, contactZ],
              strength,
            });
          }
        }
      }
    }

    // 2. Character vs Static Obstacle AABB separation (houses, doors, fences, benches, cars!)
    for (const a of state) {
      if (a.invMass === 0) continue;
      for (const box of obstacles) {
        const closestX = Math.max(box.minX, Math.min(a.x, box.maxX));
        const closestZ = Math.max(box.minZ, Math.min(a.z, box.maxZ));
        const dx = a.x - closestX;
        const dz = a.z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < a.radius * a.radius) {
          let nx = 0;
          let nz = 0;
          let overlap = 0;

          if (distSq > 1e-6) {
            const dist = Math.sqrt(distSq);
            nx = dx / dist;
            nz = dz / dist;
            overlap = a.radius - dist;
          } else {
            // Center is inside box: push out along nearest edge!
            const left = Math.abs(a.x - box.minX);
            const right = Math.abs(box.maxX - a.x);
            const top = Math.abs(a.z - box.minZ);
            const bot = Math.abs(box.maxZ - a.z);
            const m = Math.min(left, right, top, bot);
            if (m === left) {
              nx = -1;
              overlap = left + a.radius;
            } else if (m === right) {
              nx = 1;
              overlap = right + a.radius;
            } else if (m === top) {
              nz = -1;
              overlap = top + a.radius;
            } else {
              nz = 1;
              overlap = bot + a.radius;
            }
          }

          a.x += nx * overlap;
          a.z += nz * overlap;
          const strength = Math.min(1.5, overlap / 0.4);
          a.collided = true;
          if (strength >= a.impactStrength) {
            a.hitTargetId = box.id;
            a.impactStrength = strength;
            a.bumpDir = [nx, nz];
            a.contactPoint = [closestX, closestZ];
          }
        }
      }
    }
  }

  const byId: Record<string, CollisionActorResultV14> = {};
  const list: CollisionActorResultV14[] = state.map((s) => {
    const res: CollisionActorResultV14 = {
      id: s.id,
      position: [s.x, 0, s.z],
      x: s.x,
      z: s.z,
      collided: s.collided,
      hitTargetId: s.hitTargetId,
      impactStrength: s.impactStrength,
      bumpDir: s.bumpDir,
      contactPoint: s.contactPoint,
    };
    byId[s.id] = res;
    return res;
  });

  return {byId, list, impacts};
}

/**
 * Convenience helper: builds an AABB collision box from center `[x, z]` and size `[width, depth]`.
 */
export function makeObstacleBox(
  id: string,
  centerX: number,
  centerZ: number,
  width: number,
  depth: number,
): CollisionObstacleAABBV14 {
  return {
    id,
    minX: centerX - width / 2,
    maxX: centerX + width / 2,
    minZ: centerZ - depth / 2,
    maxZ: centerZ + depth / 2,
  };
}

/**
 * Engine V14 Anti-Tunneling Deterministic Trajectory Collision Solver:
 * Marches deterministically from `startFrame` to `targetFrame` applying per-frame desired
 * velocity deltas through `resolveSceneCollisions` so two characters walking straight toward
 * each other ALWAYS stop & bounce FACE-TO-FACE and can NEVER tunnel through each other!
 */
export function resolveTrajectoryCollisions(
  sampleDesiredAtFrame: (f: number) => CollisionActorInputV14[],
  obstacles: CollisionObstacleAABBV14[],
  startFrame: number,
  targetFrame: number,
  stepFrames = 2,
): SceneCollisionOutputV14 {
  const init = sampleDesiredAtFrame(startFrame);
  if (targetFrame <= startFrame) {
    return resolveSceneCollisions(init, obstacles);
  }

  let cur = resolveSceneCollisions(init, obstacles);
  let prevDesired = init;

  for (let f = startFrame + stepFrames; f <= targetFrame; f += stepFrames) {
    const nextDesired = sampleDesiredAtFrame(f);
    const stepped: CollisionActorInputV14[] = nextDesired.map((a, idx) => {
      const prevD = prevDesired[idx] ?? a;
      const curR = cur.byId[a.id];
      const dx = a.pos[0] - prevD.pos[0];
      const dz = a.pos[1] - prevD.pos[1];
      return {
        ...a,
        pos: curR ? [curR.x + dx, curR.z + dz] : a.pos,
      };
    });
    cur = resolveSceneCollisions(stepped, obstacles);
    prevDesired = nextDesired;
  }

  return cur;
}
