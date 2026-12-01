import { ReplicatedStorage, RunService, Workspace } from "@rbxts/services";
import { Cleanup } from "../../shared/Cleanup";
import { createLogger } from "../../shared/Logger";
import {
  computeSteeredEnemyStep,
  type SteeringNeighbor,
  type SteeringTarget,
} from "../../shared/combat/EnemySteering";
import { getEnemyPresentationEntry } from "../../shared/configs/enemyPresentationRegistry";
import {
  ARENA_CONFIG,
  COLLISION_GROUPS,
  ENEMY_BASELINE_CONFIG,
} from "../../shared/configs/m0Config";
import { clampToArenaXZ, type Vec2XZ, type Vec3 } from "../../shared/math/arenaMath";
import type { LifecycleComponent } from "../../shared/utils/Lifecycle";
import type { EntityId } from "../systems/EntityRegistry";
import type { EntityWorldService } from "./EntityWorldService";
import type { PlayerCharacterService } from "./PlayerCharacterService";

export interface EnemyRuntimeState {
  readonly entityId: EntityId;
  readonly enemyId: string;
  readonly maxHp: number;
  hp: number;
  alive: boolean;
  readonly contactDamage: number;
  readonly movementSpeed: number;
  readonly hitboxRadius: number;
  readonly spawnCost: number;
  readonly heightOffset: number;
  position: Vec3;
  model?: Model;
  readonly cleanup: Cleanup;
}

export interface EnemyDamageResult {
  readonly hit: boolean;
  readonly died: boolean;
  readonly hp: number;
  readonly maxHp: number;
}

export interface EnemyService extends LifecycleComponent {
  readonly spawnEnemy: (enemyId: string, spawnPosition: Vec2XZ) => EnemyRuntimeState | undefined;
  readonly applyEnemyDamage: (entityId: EntityId, amount: number) => EnemyDamageResult;
  readonly despawnEnemy: (entityId: EntityId, reason?: string) => void;
  readonly clearAllEnemies: (reason?: string) => void;
  readonly getAliveEnemies: () => readonly EnemyRuntimeState[];
  readonly getAliveEnemyCount: () => number;
}

const ENEMY_FOLDER_NAME = "Enemies";

function sanitizeAndPrepareEnemyModel(model: Model): void {
  let firstPart: BasePart | undefined;

  for (const descendant of model.GetDescendants()) {
    if (
      descendant.IsA("Script") ||
      descendant.IsA("LocalScript") ||
      descendant.IsA("ModuleScript") ||
      descendant.IsA("RemoteEvent") ||
      descendant.IsA("RemoteFunction") ||
      descendant.IsA("BindableEvent") ||
      descendant.IsA("BindableFunction") ||
      descendant.IsA("PackageLink")
    ) {
      descendant.Destroy();
      continue;
    }

    if (descendant.IsA("BasePart")) {
      descendant.Anchored = true;
      descendant.CanCollide = false;
      descendant.CanTouch = false;
      descendant.CollisionGroup = COLLISION_GROUPS.enemy;
      if (firstPart === undefined) {
        firstPart = descendant;
      }
    }
  }

  if (model.PrimaryPart === undefined) {
    const hrp = model.FindFirstChild("HumanoidRootPart");
    if (hrp && hrp.IsA("BasePart")) {
      model.PrimaryPart = hrp;
    } else if (firstPart !== undefined) {
      model.PrimaryPart = firstPart;
    }
  }
}

function resolveEnemyTemplate(
  folderPath: readonly string[],
  templateName: string,
): Model | undefined {
  let current: Instance = ReplicatedStorage;
  for (const segment of folderPath) {
    const child = current.FindFirstChild(segment);
    if (!child) {
      return undefined;
    }
    current = child;
  }

  const found = current.FindFirstChild(templateName);
  if (found && found.IsA("Model")) {
    return found;
  }
  return undefined;
}

export function createEnemyService(
  entityWorldService: EntityWorldService,
  playerCharacterService: PlayerCharacterService,
): EnemyService {
  const logger = createLogger("EnemyService", [
    "ENEMY_MODEL_MISSING",
    "ENEMY_UNKNOWN_ID",
    "SHUTDOWN",
  ]);
  const enemies = new Map<EntityId, EnemyRuntimeState>();
  const missingModelLogged = new Set<string>();
  let serviceCleanup: Cleanup | undefined;
  let enemiesFolder: Folder | undefined;

  function despawnEnemyInternal(entityId: EntityId, reason: string): void {
    const state = enemies.get(entityId);
    if (!state) {
      return;
    }

    enemies.delete(entityId);
    state.alive = false;
    state.cleanup.destroy();

    const registry = entityWorldService.getEntityRegistry();
    registry.emit(entityId, "Despawned", { reason });
    registry.unregister(entityId);
  }

  function applyEnemyDamageInternal(entityId: EntityId, amount: number): EnemyDamageResult {
    const state = enemies.get(entityId);
    if (!state || !state.alive || state.hp <= 0 || amount <= 0) {
      return {
        hit: false,
        died: false,
        hp: state ? state.hp : 0,
        maxHp: state ? state.maxHp : 0,
      };
    }

    const applied = math.min(state.hp, amount);
    state.hp -= applied;

    if (state.hp <= 0) {
      state.hp = 0;
      state.alive = false;
      const registry = entityWorldService.getEntityRegistry();
      registry.setLifeState(entityId, "Dead");
      despawnEnemyInternal(entityId, "Defeated");
      return {
        hit: true,
        died: true,
        hp: 0,
        maxHp: state.maxHp,
      };
    }

    return {
      hit: true,
      died: false,
      hp: state.hp,
      maxHp: state.maxHp,
    };
  }

  return {
    id: "EnemyService",
    dependencies: ["ArenaService", "EntityWorldService", "PlayerCharacterService"],
    start() {
      serviceCleanup = new Cleanup();

      const existingFolder = Workspace.FindFirstChild(ENEMY_FOLDER_NAME);
      if (existingFolder && existingFolder.IsA("Folder")) {
        enemiesFolder = existingFolder;
      } else {
        const created = new Instance("Folder");
        created.Name = ENEMY_FOLDER_NAME;
        created.Parent = Workspace;
        serviceCleanup.add(created);
        enemiesFolder = created;
      }

      serviceCleanup.add(
        RunService.Heartbeat.Connect((dt) => {
          const clampedDt = math.min(dt, 0.1);
          if (clampedDt <= 0) {
            return;
          }

          const targets: SteeringTarget[] = [];
          for (const player of playerCharacterService.getActivePlayers()) {
            if (player.alive && player.hp > 0) {
              targets.push({
                entityId: player.entityId,
                alive: true,
                position: { x: player.position.x, z: player.position.z },
              });
            }
          }

          if (targets.size() === 0) {
            return;
          }

          const neighbors: SteeringNeighbor[] = [];
          for (const [, enemy] of enemies) {
            if (enemy.alive && enemy.hp > 0) {
              neighbors.push({
                entityId: enemy.entityId,
                alive: true,
                position: { x: enemy.position.x, z: enemy.position.z },
              });
            }
          }

          for (const [, enemy] of enemies) {
            if (!enemy.alive || enemy.hp <= 0) {
              continue;
            }

            const prevX = enemy.position.x;
            const prevZ = enemy.position.z;
            const stepped = computeSteeredEnemyStep({
              enemyId: enemy.entityId,
              position: { x: prevX, z: prevZ },
              speed: enemy.movementSpeed,
              dt: clampedDt,
              targets,
              neighbors,
              separationRadius: ENEMY_BASELINE_CONFIG.separationRadius,
              separationWeight: ENEMY_BASELINE_CONFIG.separationWeight,
              arenaHalfExtent: ARENA_CONFIG.size,
              boundaryPadding: ARENA_CONFIG.boundaryPadding,
            });

            enemy.position = {
              x: stepped.x,
              y: enemy.heightOffset,
              z: stepped.z,
            };

            if (enemy.model && enemy.model.Parent !== undefined) {
              const dx = stepped.x - prevX;
              const dz = stepped.z - prevZ;
              const currentPos = new Vector3(stepped.x, enemy.heightOffset, stepped.z);
              if (dx * dx + dz * dz > 1e-6) {
                enemy.model.PivotTo(
                  CFrame.lookAt(
                    currentPos,
                    new Vector3(stepped.x + dx, enemy.heightOffset, stepped.z + dz),
                  ),
                );
              } else {
                enemy.model.PivotTo(new CFrame(currentPos));
              }
            }
          }
        }),
      );
    },
    shutdown() {
      const ids: EntityId[] = [];
      for (const [id] of enemies) {
        ids.push(id);
      }
      for (const id of ids) {
        despawnEnemyInternal(id, "Shutdown");
      }
      missingModelLogged.clear();
      serviceCleanup?.destroy();
      serviceCleanup = undefined;
      enemiesFolder = undefined;
      logger.info("SHUTDOWN");
    },
    spawnEnemy: (enemyId: string, spawnPosition: Vec2XZ) => {
      const entry = getEnemyPresentationEntry(enemyId);
      if (!entry) {
        logger.warn("ENEMY_UNKNOWN_ID");
        return undefined;
      }

      const clampedSpawn = clampToArenaXZ(
        spawnPosition.x,
        spawnPosition.z,
        ARENA_CONFIG.size,
        ARENA_CONFIG.boundaryPadding,
      );

      const registry = entityWorldService.getEntityRegistry();
      const entityId = registry.register({
        ownerId: "WaveDirector",
        team: "Enemy",
      });

      const enemyCleanup = new Cleanup();
      const state: EnemyRuntimeState = {
        entityId,
        enemyId: entry.enemyId,
        maxHp: ENEMY_BASELINE_CONFIG.maxHp,
        hp: ENEMY_BASELINE_CONFIG.maxHp,
        alive: true,
        contactDamage: ENEMY_BASELINE_CONFIG.contactDamage,
        movementSpeed: ENEMY_BASELINE_CONFIG.movementSpeed,
        hitboxRadius: entry.hitboxRadius,
        spawnCost: entry.spawnCost,
        heightOffset: entry.heightOffset,
        position: {
          x: clampedSpawn.x,
          y: entry.heightOffset,
          z: clampedSpawn.z,
        },
        cleanup: enemyCleanup,
      };

      const template = resolveEnemyTemplate(entry.folderPath, entry.templateName);
      if (template) {
        const clone = template.Clone();
        clone.Name = `${entry.enemyId}_${entityId}`;
        sanitizeAndPrepareEnemyModel(clone);
        clone.PivotTo(new CFrame(clampedSpawn.x, entry.heightOffset, clampedSpawn.z));
        clone.Parent = enemiesFolder ?? Workspace;
        enemyCleanup.add(clone);
        state.model = clone;
      } else if (!missingModelLogged.has(entry.enemyId)) {
        missingModelLogged.add(entry.enemyId);
        logger.warn("ENEMY_MODEL_MISSING");
      }

      enemies.set(entityId, state);
      registry.setLifeState(entityId, "Alive");
      registry.emit(entityId, "Spawned", { team: "Enemy" });
      return state;
    },
    applyEnemyDamage: applyEnemyDamageInternal,
    despawnEnemy: (entityId: EntityId, reason = "Despawned") => {
      despawnEnemyInternal(entityId, reason);
    },
    clearAllEnemies: (reason = "Cleared") => {
      const ids: EntityId[] = [];
      for (const [id] of enemies) {
        ids.push(id);
      }
      for (const id of ids) {
        despawnEnemyInternal(id, reason);
      }
    },
    getAliveEnemies: () => {
      const list: EnemyRuntimeState[] = [];
      for (const [, state] of enemies) {
        if (state.alive && state.hp > 0) {
          list.push(state);
        }
      }
      return list;
    },
    getAliveEnemyCount: () => {
      let count = 0;
      for (const [, state] of enemies) {
        if (state.alive && state.hp > 0) {
          count += 1;
        }
      }
      return count;
    },
  };
}
