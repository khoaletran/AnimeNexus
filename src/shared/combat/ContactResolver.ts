import type { Vec2XZ } from "../math/arenaMath";
import { applyDamageToVitals, calculateDamage } from "./DamageCalculator";

export interface ContactPlayerState {
  readonly entityId: string;
  readonly alive: boolean;
  readonly hp: number;
  readonly maxHp: number;
  readonly shield: number;
  readonly armor: number;
  readonly hurtboxRadius: number;
  readonly position: Vec2XZ;
  readonly contactIframeUntil: number;
}

export interface ContactEnemyState {
  readonly entityId: string;
  readonly alive: boolean;
  readonly hp: number;
  readonly contactDamage: number;
  readonly hitboxRadius: number;
  readonly position: Vec2XZ;
}

export interface ContactTickResult {
  readonly hitApplied: boolean;
  readonly sourceEnemyId?: string;
  readonly damageApplied: number;
  readonly hp: number;
  readonly shield: number;
  readonly alive: boolean;
  readonly died: boolean;
  readonly contactIframeUntil: number;
}

export function isOverlappingXZ(a: Vec2XZ, radiusA: number, b: Vec2XZ, radiusB: number): boolean {
  const combinedRadius = radiusA + radiusB;
  if (combinedRadius < 0) {
    return false;
  }
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return dx * dx + dz * dz <= combinedRadius * combinedRadius;
}

export function selectStrongestContactEnemy(
  player: ContactPlayerState,
  enemies: readonly ContactEnemyState[],
): ContactEnemyState | undefined {
  let strongest: ContactEnemyState | undefined = undefined;

  for (const enemy of enemies) {
    if (!enemy.alive || enemy.hp <= 0 || enemy.contactDamage <= 0) {
      continue;
    }

    if (
      !isOverlappingXZ(player.position, player.hurtboxRadius, enemy.position, enemy.hitboxRadius)
    ) {
      continue;
    }

    if (strongest === undefined) {
      strongest = enemy;
      continue;
    }

    if (enemy.contactDamage > strongest.contactDamage) {
      strongest = enemy;
    } else if (
      enemy.contactDamage === strongest.contactDamage &&
      enemy.entityId < strongest.entityId
    ) {
      // Tie-break deterministically by stable EntityId so selection never depends on iteration order.
      strongest = enemy;
    }
  }

  return strongest;
}

export function resolvePlayerContactTick(
  player: ContactPlayerState,
  enemies: readonly ContactEnemyState[],
  nowSeconds: number,
  globalIframeSeconds: number,
): ContactTickResult {
  const isPlayerAlive = player.alive && player.hp > 0;
  if (!isPlayerAlive) {
    return {
      hitApplied: false,
      damageApplied: 0,
      hp: player.hp,
      shield: player.shield,
      alive: false,
      died: false,
      contactIframeUntil: player.contactIframeUntil,
    };
  }

  if (nowSeconds < player.contactIframeUntil) {
    return {
      hitApplied: false,
      damageApplied: 0,
      hp: player.hp,
      shield: player.shield,
      alive: true,
      died: false,
      contactIframeUntil: player.contactIframeUntil,
    };
  }

  const strongest = selectStrongestContactEnemy(player, enemies);
  if (strongest === undefined) {
    return {
      hitApplied: false,
      damageApplied: 0,
      hp: player.hp,
      shield: player.shield,
      alive: true,
      died: false,
      contactIframeUntil: player.contactIframeUntil,
    };
  }

  const finalDamage = calculateDamage({
    baseDamage: strongest.contactDamage,
    armor: player.armor,
  });

  const updatedVitals = applyDamageToVitals(
    {
      hp: player.hp,
      maxHp: player.maxHp,
      shield: player.shield,
      alive: true,
    },
    finalDamage,
  );

  return {
    hitApplied: true,
    sourceEnemyId: strongest.entityId,
    damageApplied: updatedVitals.totalApplied,
    hp: updatedVitals.hp,
    shield: updatedVitals.shield,
    alive: updatedVitals.alive,
    died: !updatedVitals.alive,
    contactIframeUntil: nowSeconds + globalIframeSeconds,
  };
}
