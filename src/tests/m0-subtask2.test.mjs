import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      !specifier.endsWith(".ts") &&
      !specifier.endsWith(".mjs") &&
      !specifier.endsWith(".js") &&
      context.parentURL
    ) {
      const candidateUrl = new URL(`${specifier}.ts`, context.parentURL);
      if (existsSync(fileURLToPath(candidateUrl))) {
        return nextResolve(candidateUrl.href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});

const { isOverlappingXZ, resolvePlayerContactTick, selectStrongestContactEnemy } =
  await import("../shared/combat/ContactResolver.ts");
const { applyDamageToVitals, calculateDamage, computeArmorDamageReduction } =
  await import("../shared/combat/DamageCalculator.ts");
const { computeSteeredEnemyStep, selectNearestAliveTarget } =
  await import("../shared/combat/EnemySteering.ts");
const { getEnemyPresentationEntry } =
  await import("../shared/configs/enemyPresentationRegistry.ts");
const { ARENA_CONFIG, CONTACT_DAMAGE_CONFIG, ENEMY_BASELINE_CONFIG } =
  await import("../shared/configs/m0Config.ts");

function makePlayer(overrides = {}) {
  return {
    entityId: "ent_player_1",
    alive: true,
    hp: 100,
    maxHp: 100,
    shield: 0,
    armor: 0,
    hurtboxRadius: CONTACT_DAMAGE_CONFIG.playerHurtboxRadius,
    position: { x: 0, z: 0 },
    contactIframeUntil: 0,
    ...overrides,
  };
}

function makeEnemy(entityId, overrides = {}) {
  return {
    entityId,
    alive: true,
    hp: ENEMY_BASELINE_CONFIG.maxHp,
    contactDamage: ENEMY_BASELINE_CONFIG.contactDamage,
    hitboxRadius: ENEMY_BASELINE_CONFIG.hitboxRadius,
    position: { x: 0, z: 0 },
    ...overrides,
  };
}

test("M0 Subtask 2 config & registry: enemy_pirate_grunt baseline values", () => {
  const entry = getEnemyPresentationEntry("enemy_pirate_grunt");
  assert.ok(entry);
  assert.equal(entry.spawnCost, 1);
  assert.equal(entry.hitboxRadius, 1.6);
  assert.equal(ENEMY_BASELINE_CONFIG.maxHp, 100);
  assert.equal(ENEMY_BASELINE_CONFIG.contactDamage, 10);
  assert.equal(ENEMY_BASELINE_CONFIG.movementSpeed, 10);
  assert.equal(ENEMY_BASELINE_CONFIG.hitboxRadius, 1.6);
  assert.equal(CONTACT_DAMAGE_CONFIG.checkRateHz, 20);
  assert.equal(CONTACT_DAMAGE_CONFIG.checkIntervalSeconds, 0.05);
  assert.equal(CONTACT_DAMAGE_CONFIG.globalIframeSeconds, 0.6);
  assert.equal(CONTACT_DAMAGE_CONFIG.playerHurtboxRadius, 1.4);
});

test("Contact Damage 1 & 2: 12 overlapping enemies deal exactly 1 strongest hit without count scaling", () => {
  const player = makePlayer();
  const enemies = [];
  for (let i = 1; i <= 12; i += 1) {
    enemies.push(makeEnemy(`ent_enemy_${String(i).padStart(2, "0")}`, { contactDamage: 10 }));
  }

  const result = resolvePlayerContactTick(
    player,
    enemies,
    10.0,
    CONTACT_DAMAGE_CONFIG.globalIframeSeconds,
  );
  assert.equal(result.hitApplied, true);
  assert.equal(result.damageApplied, 10);
  assert.equal(result.hp, 90);
  assert.equal(result.contactIframeUntil, 10.6);
});

test("Contact Damage 3: re-hit applies every 0.6s when standing still", () => {
  let player = makePlayer({ contactIframeUntil: 0 });
  const enemies = [makeEnemy("ent_enemy_01")];

  const first = resolvePlayerContactTick(player, enemies, 10.0, 0.6);
  assert.equal(first.hitApplied, true);
  assert.equal(first.hp, 90);

  player = makePlayer({ hp: first.hp, contactIframeUntil: first.contactIframeUntil });
  const blocked = resolvePlayerContactTick(player, enemies, 10.55, 0.6);
  assert.equal(blocked.hitApplied, false);
  assert.equal(blocked.hp, 90);

  const second = resolvePlayerContactTick(player, enemies, 10.6, 0.6);
  assert.equal(second.hitApplied, true);
  assert.equal(second.hp, 80);
  assert.equal(second.contactIframeUntil, 11.2);
});

test("Contact Damage 4: standing still without healing leads to death", () => {
  let player = makePlayer({ hp: 20 });
  const enemies = [makeEnemy("ent_enemy_01", { contactDamage: 10 })];

  const hit1 = resolvePlayerContactTick(player, enemies, 1.0, 0.6);
  assert.equal(hit1.hp, 10);
  assert.equal(hit1.alive, true);
  assert.equal(hit1.died, false);

  player = makePlayer({ hp: hit1.hp, contactIframeUntil: hit1.contactIframeUntil });
  const hit2 = resolvePlayerContactTick(player, enemies, 1.6, 0.6);
  assert.equal(hit2.hp, 0);
  assert.equal(hit2.alive, false);
  assert.equal(hit2.died, true);
});

test("Contact Damage 5: tie-break selects highest damage, then smallest EntityId deterministically", () => {
  const player = makePlayer();
  const enemies = [
    makeEnemy("ent_enemy_09", { contactDamage: 15 }),
    makeEnemy("ent_enemy_02", { contactDamage: 20 }),
    makeEnemy("ent_enemy_05", { contactDamage: 20 }),
  ];

  const chosen = selectStrongestContactEnemy(player, enemies);
  assert.ok(chosen);
  assert.equal(chosen.entityId, "ent_enemy_02");
});

test("Contact Damage 6: dead player takes zero contact hits", () => {
  const deadPlayer = makePlayer({ alive: false, hp: 0 });
  const enemies = [makeEnemy("ent_enemy_01")];

  const result = resolvePlayerContactTick(deadPlayer, enemies, 5.0, 0.6);
  assert.equal(result.hitApplied, false);
  assert.equal(result.damageApplied, 0);
  assert.equal(result.alive, false);
});

test("Contact Damage 7: dead enemy deals zero contact damage", () => {
  const player = makePlayer();
  const enemies = [
    makeEnemy("ent_enemy_01", { alive: false, hp: 0, contactDamage: 50 }),
    makeEnemy("ent_enemy_02", { alive: true, hp: 0, contactDamage: 50 }),
  ];

  const result = resolvePlayerContactTick(player, enemies, 5.0, 0.6);
  assert.equal(result.hitApplied, false);
  assert.equal(result.hp, 100);
});

test("Contact Damage 8: boundary overlap (3.0 studs) hits, out-of-range (> 3.0 studs) misses", () => {
  const playerPos = { x: 0, z: 0 };
  assert.equal(isOverlappingXZ(playerPos, 1.4, { x: 3.0, z: 0 }, 1.6), true);
  assert.equal(isOverlappingXZ(playerPos, 1.4, { x: 3.01, z: 0 }, 1.6), false);

  const player = makePlayer();
  const outOfRangeResult = resolvePlayerContactTick(
    player,
    [makeEnemy("ent_enemy_01", { position: { x: 3.01, z: 0 } })],
    5.0,
    0.6,
  );
  assert.equal(outOfRangeResult.hitApplied, false);
});

test("Contact Damage 9: no double-hit race inside same i-frame window", () => {
  let player = makePlayer();
  const enemies = [makeEnemy("ent_enemy_01")];

  const hit = resolvePlayerContactTick(player, enemies, 20.0, 0.6);
  assert.equal(hit.hitApplied, true);

  player = makePlayer({ hp: hit.hp, contactIframeUntil: hit.contactIframeUntil });
  for (const t of [20.0, 20.05, 20.1, 20.3, 20.59]) {
    const retry = resolvePlayerContactTick(player, enemies, t, 0.6);
    assert.equal(retry.hitApplied, false);
    assert.equal(retry.hp, 90);
  }
});

test("DamageCalculator: armor DR caps at 75%, shield absorbs before HP, invulnerable deals 0", () => {
  assert.equal(computeArmorDamageReduction(0), 0);
  assert.equal(computeArmorDamageReduction(100), 0.5);
  assert.equal(computeArmorDamageReduction(1000), 0.75);

  assert.equal(calculateDamage({ baseDamage: 100, armor: 100 }), 50);
  assert.equal(calculateDamage({ baseDamage: 100, isInvulnerable: true }), 0);

  const absorbed = applyDamageToVitals({ hp: 100, maxHp: 100, shield: 15, alive: true }, 25);
  assert.equal(absorbed.shield, 0);
  assert.equal(absorbed.hp, 90);
  assert.equal(absorbed.shieldAbsorbed, 15);
  assert.equal(absorbed.hpLost, 10);
});

test("EnemySteering: seeks nearest alive player, separates from neighbors, clamps inside arena", () => {
  const nearest = selectNearestAliveTarget({ x: 0, z: 0 }, [
    { entityId: "p_dead", alive: false, position: { x: 1, z: 0 } },
    { entityId: "p_far", alive: true, position: { x: 40, z: 0 } },
    { entityId: "p_near", alive: true, position: { x: 10, z: 0 } },
  ]);
  assert.equal(nearest?.entityId, "p_near");

  const nextPos = computeSteeredEnemyStep({
    enemyId: "e1",
    position: { x: 0, z: 0 },
    speed: 10,
    dt: 0.5,
    targets: [{ entityId: "p1", alive: true, position: { x: 20, z: 0 } }],
    neighbors: [{ entityId: "e2", alive: true, position: { x: 0, z: 1 } }],
    separationRadius: 2.8,
    separationWeight: 1.25,
    arenaHalfExtent: ARENA_CONFIG.size,
    boundaryPadding: ARENA_CONFIG.boundaryPadding,
  });
  assert.ok(nextPos.x > 0);
  assert.ok(nextPos.z < 0);

  const clamped = computeSteeredEnemyStep({
    enemyId: "e1",
    position: { x: 79, z: 0 },
    speed: 50,
    dt: 1,
    targets: [{ entityId: "p1", alive: true, position: { x: 200, z: 0 } }],
    neighbors: [],
    separationRadius: 2.8,
    separationWeight: 1.25,
    arenaHalfExtent: ARENA_CONFIG.size,
    boundaryPadding: ARENA_CONFIG.boundaryPadding,
  });
  assert.equal(clamped.x, ARENA_CONFIG.size / 2 - ARENA_CONFIG.boundaryPadding);
});
