import { Lifecycle } from "../shared/utils/Lifecycle";
import { createArenaService } from "./services/ArenaService";
import { createCombatService } from "./services/CombatService";
import { createEnemyService } from "./services/EnemyService";
import { createEntityWorldService } from "./services/EntityWorldService";
import { createPlayerCharacterService } from "./services/PlayerCharacterService";

const arenaService = createArenaService();
const entityWorldService = createEntityWorldService();
const playerCharacterService = createPlayerCharacterService(entityWorldService);
const enemyService = createEnemyService(entityWorldService, playerCharacterService);
const combatService = createCombatService(entityWorldService, playerCharacterService, enemyService);

const lifecycle = new Lifecycle([
  arenaService,
  entityWorldService,
  playerCharacterService,
  enemyService,
  combatService,
]);
game.BindToClose(() => lifecycle.shutdown());
lifecycle.start();
