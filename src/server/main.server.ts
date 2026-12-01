import { Lifecycle } from "../shared/utils/Lifecycle";
import { createArenaService } from "./services/ArenaService";
import { createEntityWorldService } from "./services/EntityWorldService";
import { createPlayerCharacterService } from "./services/PlayerCharacterService";

const arenaService = createArenaService();
const entityWorldService = createEntityWorldService();
const playerCharacterService = createPlayerCharacterService(entityWorldService);

const lifecycle = new Lifecycle([arenaService, entityWorldService, playerCharacterService]);
game.BindToClose(() => lifecycle.shutdown());
lifecycle.start();
