import { ReplicatedStorage, RunService } from "@rbxts/services";
import { Cleanup } from "../../shared/Cleanup";
import { createLogger } from "../../shared/Logger";
import {
  resolvePlayerContactTick,
  type ContactEnemyState,
} from "../../shared/combat/ContactResolver";
import { CONTACT_DAMAGE_CONFIG } from "../../shared/configs/m0Config";
import {
  COMBAT_NETWORK_FOLDER_NAME,
  COMBAT_PRESENTATION_REMOTE_NAME,
  type CombatPresentationMessage,
} from "../../shared/networking/CombatPresentationProtocol";
import type { LifecycleComponent } from "../../shared/utils/Lifecycle";
import type { EnemyService } from "./EnemyService";
import type { EntityWorldService } from "./EntityWorldService";
import type { PlayerCharacterService } from "./PlayerCharacterService";

export interface CombatService extends LifecycleComponent {
  readonly broadcastCombatEvent: (message: CombatPresentationMessage) => void;
}

export function createCombatService(
  entityWorldService: EntityWorldService,
  playerCharacterService: PlayerCharacterService,
  enemyService: EnemyService,
): CombatService {
  const logger = createLogger("CombatService", [
    "PLAYER_CONTACT_HIT",
    "PLAYER_DEFEATED",
    "SHUTDOWN",
  ]);
  let serviceCleanup: Cleanup | undefined;
  let presentationRemote: RemoteEvent | undefined;
  let accumulator = 0;

  function broadcastEvent(message: CombatPresentationMessage): void {
    if (presentationRemote && presentationRemote.Parent !== undefined) {
      presentationRemote.FireAllClients(message);
    }
  }

  function runContactStep(nowSeconds: number): void {
    const aliveEnemies = enemyService.getAliveEnemies();
    if (aliveEnemies.size() === 0) {
      return;
    }

    const enemySnapshots: ContactEnemyState[] = [];
    for (const enemy of aliveEnemies) {
      enemySnapshots.push({
        entityId: enemy.entityId,
        alive: enemy.alive,
        hp: enemy.hp,
        contactDamage: enemy.contactDamage,
        hitboxRadius: enemy.hitboxRadius,
        position: { x: enemy.position.x, z: enemy.position.z },
      });
    }

    const registry = entityWorldService.getEntityRegistry();

    for (const player of playerCharacterService.getActivePlayers()) {
      if (!player.alive || player.hp <= 0) {
        continue;
      }

      const result = resolvePlayerContactTick(
        {
          entityId: player.entityId,
          alive: player.alive,
          hp: player.hp,
          maxHp: player.maxHp,
          shield: player.shield,
          armor: player.armor,
          hurtboxRadius: player.hurtboxRadius,
          position: { x: player.position.x, z: player.position.z },
          contactIframeUntil: player.contactIframeUntil,
        },
        enemySnapshots,
        nowSeconds,
        CONTACT_DAMAGE_CONFIG.globalIframeSeconds,
      );

      if (!result.hitApplied || result.sourceEnemyId === undefined) {
        continue;
      }

      // Single authoritative commit point for contact damage and i-frame expiry.
      player.hp = result.hp;
      player.shield = result.shield;
      player.alive = result.alive;
      player.contactIframeUntil = result.contactIframeUntil;
      playerCharacterService.syncPlayerHealthPresentation(player.userId);

      logger.debug("PLAYER_CONTACT_HIT");
      broadcastEvent({
        kind: "PlayerDamaged",
        userId: player.userId,
        entityId: player.entityId,
        sourceEnemyId: result.sourceEnemyId,
        amount: result.damageApplied,
        hp: result.hp,
        maxHp: player.maxHp,
        shield: result.shield,
        iframeSeconds: CONTACT_DAMAGE_CONFIG.globalIframeSeconds,
      });

      if (result.died) {
        registry.setLifeState(player.entityId, "Dead");
        logger.info("PLAYER_DEFEATED");
        broadcastEvent({
          kind: "PlayerDied",
          userId: player.userId,
          entityId: player.entityId,
        });
      }
    }
  }

  return {
    id: "CombatService",
    dependencies: ["EntityWorldService", "PlayerCharacterService", "EnemyService"],
    start() {
      serviceCleanup = new Cleanup();
      accumulator = 0;

      let folder = ReplicatedStorage.FindFirstChild(COMBAT_NETWORK_FOLDER_NAME);
      if (!folder) {
        const createdFolder = new Instance("Folder");
        createdFolder.Name = COMBAT_NETWORK_FOLDER_NAME;
        createdFolder.Parent = ReplicatedStorage;
        serviceCleanup.add(createdFolder);
        folder = createdFolder;
      }

      const existingRemote = folder.FindFirstChild(COMBAT_PRESENTATION_REMOTE_NAME);
      if (existingRemote && existingRemote.IsA("RemoteEvent")) {
        presentationRemote = existingRemote;
      } else {
        const createdRemote = new Instance("RemoteEvent");
        createdRemote.Name = COMBAT_PRESENTATION_REMOTE_NAME;
        createdRemote.Parent = folder;
        serviceCleanup.add(createdRemote);
        presentationRemote = createdRemote;
      }

      serviceCleanup.add(
        RunService.Heartbeat.Connect((dt) => {
          accumulator += math.min(dt, 0.1);
          const interval = CONTACT_DAMAGE_CONFIG.checkIntervalSeconds;
          if (accumulator < interval) {
            return;
          }

          while (accumulator >= interval) {
            accumulator -= interval;
          }

          runContactStep(os.clock());
        }),
      );
    },
    shutdown() {
      accumulator = 0;
      serviceCleanup?.destroy();
      serviceCleanup = undefined;
      presentationRemote = undefined;
      logger.info("SHUTDOWN");
    },
    broadcastCombatEvent: broadcastEvent,
  };
}
