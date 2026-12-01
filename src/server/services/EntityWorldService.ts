import { createLogger } from "../../shared/Logger";
import type { LifecycleComponent } from "../../shared/utils/Lifecycle";
import { EntityRegistry } from "../systems/EntityRegistry";

export interface M0EntityEvents {
  Spawned: { readonly team: string };
  Despawned: { readonly reason: string };
  LifeStateChanged: { readonly lifeState: "Alive" | "Downed" | "Dead" };
}

export interface EntityWorldService extends LifecycleComponent {
  readonly getEntityRegistry: () => EntityRegistry<M0EntityEvents>;
}

export function createEntityWorldService(): EntityWorldService {
  const logger = createLogger("EntityWorld", ["READY", "SHUTDOWN"]);
  const registry = new EntityRegistry<M0EntityEvents>();

  return {
    id: "EntityWorldService",
    init() {
      logger.info("READY");
    },
    shutdown() {
      logger.info("SHUTDOWN");
    },
    getEntityRegistry: () => registry,
  };
}
