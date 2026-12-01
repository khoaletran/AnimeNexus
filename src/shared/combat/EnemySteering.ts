import { clampToArenaXZ } from "../math/arenaMath";
import type { Vec2XZ } from "../math/arenaMath";

export interface SteeringTarget {
  readonly entityId: string;
  readonly alive: boolean;
  readonly position: Vec2XZ;
}

export interface SteeringNeighbor {
  readonly entityId: string;
  readonly alive: boolean;
  readonly position: Vec2XZ;
}

export interface EnemyStepParams {
  readonly enemyId: string;
  readonly position: Vec2XZ;
  readonly speed: number;
  readonly dt: number;
  readonly targets: readonly SteeringTarget[];
  readonly neighbors: readonly SteeringNeighbor[];
  readonly separationRadius: number;
  readonly separationWeight: number;
  readonly arenaHalfExtent: number;
  readonly boundaryPadding: number;
}

function sqrtApprox(value: number): number {
  if (value <= 0) {
    return 0;
  }
  let guess = value > 1 ? value * 0.5 : 1;
  for (let i = 0; i < 8; i += 1) {
    guess = 0.5 * (guess + value / guess);
  }
  return guess;
}

export function selectNearestAliveTarget(
  enemyPos: Vec2XZ,
  targets: readonly SteeringTarget[],
): SteeringTarget | undefined {
  let nearest: SteeringTarget | undefined = undefined;
  let bestDistSq = 0;

  for (const target of targets) {
    if (!target.alive) {
      continue;
    }

    const dx = target.position.x - enemyPos.x;
    const dz = target.position.z - enemyPos.z;
    const distSq = dx * dx + dz * dz;

    if (nearest === undefined || distSq < bestDistSq) {
      nearest = target;
      bestDistSq = distSq;
    } else if (distSq === bestDistSq && target.entityId < nearest.entityId) {
      nearest = target;
    }
  }

  return nearest;
}

export function computeSteeredEnemyStep(params: EnemyStepParams): Vec2XZ {
  if (params.dt <= 0 || params.speed <= 0) {
    return clampToArenaXZ(
      params.position.x,
      params.position.z,
      params.arenaHalfExtent,
      params.boundaryPadding,
    );
  }

  const target = selectNearestAliveTarget(params.position, params.targets);
  if (target === undefined) {
    return clampToArenaXZ(
      params.position.x,
      params.position.z,
      params.arenaHalfExtent,
      params.boundaryPadding,
    );
  }

  let seekX = target.position.x - params.position.x;
  let seekZ = target.position.z - params.position.z;
  const seekDistSq = seekX * seekX + seekZ * seekZ;
  if (seekDistSq > 1e-8) {
    const seekDist = sqrtApprox(seekDistSq);
    seekX = seekX / seekDist;
    seekZ = seekZ / seekDist;
  } else {
    seekX = 0;
    seekZ = 0;
  }

  let sepX = 0;
  let sepZ = 0;
  const sepRadius = params.separationRadius;
  const sepRadiusSq = sepRadius * sepRadius;

  if (sepRadius > 0 && params.separationWeight > 0) {
    for (const neighbor of params.neighbors) {
      if (!neighbor.alive || neighbor.entityId === params.enemyId) {
        continue;
      }

      const dx = params.position.x - neighbor.position.x;
      const dz = params.position.z - neighbor.position.z;
      const distSq = dx * dx + dz * dz;

      if (distSq >= sepRadiusSq) {
        continue;
      }

      if (distSq <= 1e-8) {
        // Deterministic fallback direction when two enemies overlap identically.
        const pushSign = params.enemyId < neighbor.entityId ? -1 : 1;
        sepX += pushSign;
        continue;
      }

      const dist = sqrtApprox(distSq);
      const strength = (sepRadius - dist) / sepRadius;
      sepX += (dx / dist) * strength;
      sepZ += (dz / dist) * strength;
    }
  }

  let moveX = seekX + sepX * params.separationWeight;
  let moveZ = seekZ + sepZ * params.separationWeight;
  const moveMagSq = moveX * moveX + moveZ * moveZ;
  if (moveMagSq > 1e-8) {
    const moveMag = sqrtApprox(moveMagSq);
    moveX = moveX / moveMag;
    moveZ = moveZ / moveMag;
  } else {
    moveX = 0;
    moveZ = 0;
  }

  return clampToArenaXZ(
    params.position.x + moveX * params.speed * params.dt,
    params.position.z + moveZ * params.speed * params.dt,
    params.arenaHalfExtent,
    params.boundaryPadding,
  );
}
