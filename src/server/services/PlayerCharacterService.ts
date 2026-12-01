import {
  Players,
  ReplicatedStorage,
  RunService,
  ServerStorage,
  StarterPlayer,
  Workspace,
} from "@rbxts/services";
import { Cleanup } from "../../shared/Cleanup";
import { createLogger } from "../../shared/Logger";
import {
  getCharacterPresentation,
  type CharacterPresentationEntry,
} from "../../shared/configs/characterPresentationRegistry";
import {
  ARENA_CONFIG,
  COLLISION_GROUPS,
  PLAYER_BASELINE_CONFIG,
} from "../../shared/configs/m0Config";
import {
  clampToArenaXZ,
  normalizeMoveIntent,
  type Vec2XZ,
  type Vec3,
} from "../../shared/math/arenaMath";
import { createIntentGate } from "../../shared/networking/IntentGate";
import {
  moveIntentEventName,
  moveNetworkConfig,
  readMoveIntent,
} from "../../shared/networking/MoveProtocol";
import { networkFolder, type WireTypes } from "../../shared/networking/Protocol";
import { receive } from "../../shared/networking/Receive";
import type { LifecycleComponent } from "../../shared/utils/Lifecycle";
import type { EntityId } from "../systems/EntityRegistry";
import type { EntityWorldService } from "./EntityWorldService";

export interface PlayerRuntimeState {
  readonly userId: number;
  readonly entityId: EntityId;
  readonly characterId: string;
  readonly maxHp: number;
  hp: number;
  shield: number;
  armor: number;
  alive: boolean;
  contactIframeUntil: number;
  movementSpeed: number;
  readonly hurtboxRadius: number;
  moveIntent: Vec2XZ;
  position: Vec3;
  character?: Model;
  humanoid?: Humanoid;
  rootPart?: BasePart;
  readonly cleanup: Cleanup;
}

const wire: WireTypes = {
  recordWithKeys: (value, first, second): value is Readonly<Record<string, unknown>> => {
    if (!typeIs(value, "table")) return false;
    for (const [key] of pairs(value)) {
      if (key !== first && key !== second) return false;
    }
    return true;
  },
  isString: (value): value is string => typeIs(value, "string"),
  byteLength: (value) => value.size(),
  isNumber: (value): value is number => typeIs(value, "number"),
};

const CORE_R6_PARTS = new Set<string>([
  "HumanoidRootPart",
  "Torso",
  "Head",
  "Left Arm",
  "Right Arm",
  "Left Leg",
  "Right Leg",
]);

function stripUntrustedModelInstances(model: Model): void {
  for (const desc of model.GetDescendants()) {
    if (
      desc.IsA("BaseScript") ||
      desc.IsA("RemoteEvent") ||
      desc.IsA("RemoteFunction") ||
      desc.IsA("PackageLink")
    ) {
      desc.Destroy();
    }
  }
}

function findTemplateInContainer(
  container: Instance | undefined,
  names: readonly string[],
): Model | undefined {
  if (!container) return undefined;
  for (const candidateName of names) {
    const found = container.FindFirstChild(candidateName);
    if (found && found.IsA("Model")) {
      return found;
    }
  }
  return undefined;
}

function resolveCharacterTemplate(entry: CharacterPresentationEntry): Model | undefined {
  const repAssets = ReplicatedStorage.FindFirstChild("Assets");
  const repChars = repAssets?.FindFirstChild("Characters");
  const fromRep = findTemplateInContainer(repChars, entry.studioModelNames);
  if (fromRep) return fromRep;

  const srvAssets = ServerStorage.FindFirstChild("Assets");
  const srvChars = srvAssets?.FindFirstChild("Characters");
  const fromSrv = findTemplateInContainer(srvChars, entry.studioModelNames);
  if (fromSrv) return fromSrv;

  const fromStarter = findTemplateInContainer(StarterPlayer, entry.studioModelNames);
  if (fromStarter) return fromStarter;

  return undefined;
}

function ensureAttachment(parent: BasePart, attachmentName: string, offset: Vector3): Attachment {
  const existing = parent.FindFirstChild(attachmentName);
  if (existing && existing.IsA("Attachment")) {
    return existing;
  }
  const attachment = new Instance("Attachment");
  attachment.Name = attachmentName;
  attachment.Position = offset;
  attachment.Parent = parent;
  return attachment;
}

function prepareCharacterModel(
  model: Model,
  entry: CharacterPresentationEntry,
): { readonly humanoid: Humanoid; readonly rootPart: BasePart } | undefined {
  stripUntrustedModelInstances(model);

  const humanoid = model.FindFirstChildOfClass("Humanoid");
  const rootCandidate = model.FindFirstChild(entry.rootPartName) ?? model.PrimaryPart;
  if (!humanoid || !rootCandidate || !rootCandidate.IsA("BasePart")) {
    return undefined;
  }

  model.PrimaryPart = rootCandidate;

  for (const desc of model.GetDescendants()) {
    if (desc.IsA("BasePart")) {
      desc.CollisionGroup = COLLISION_GROUPS.player;
      if (!CORE_R6_PARTS.has(desc.Name)) {
        // Keep decorative outfit/hat parts decoupled from physics collision.
        desc.CanCollide = false;
        desc.Massless = true;
      }
    }
  }

  ensureAttachment(rootCandidate, entry.hurtboxAttachment, Vector3.zero);
  const rightArm = model.FindFirstChild("Right Arm") ?? model.FindFirstChild("RightHand");
  if (rightArm && rightArm.IsA("BasePart")) {
    ensureAttachment(rightArm, entry.skillOriginAttachment, new Vector3(0, -1, 0));
  } else {
    ensureAttachment(rootCandidate, entry.skillOriginAttachment, new Vector3(1.5, 0, -1));
  }

  humanoid.MaxHealth = PLAYER_BASELINE_CONFIG.maxHp;
  humanoid.Health = PLAYER_BASELINE_CONFIG.maxHp;
  humanoid.WalkSpeed = PLAYER_BASELINE_CONFIG.movementSpeed;
  humanoid.JumpPower = 0;
  humanoid.JumpHeight = 0;
  humanoid.AutoRotate = true;

  const spawn = ARENA_CONFIG.spawnPosition;
  model.PivotTo(new CFrame(spawn.x, spawn.y, spawn.z));
  pcall(() => rootCandidate.SetNetworkOwner(undefined));

  return { humanoid, rootPart: rootCandidate };
}

export interface PlayerCharacterService extends LifecycleComponent {
  readonly getPlayerState: (userId: number) => PlayerRuntimeState | undefined;
  readonly getActivePlayers: () => readonly PlayerRuntimeState[];
  readonly respawnPlayer: (userId: number) => void;
  readonly syncPlayerHealthPresentation: (userId: number) => void;
}

export function createPlayerCharacterService(
  entityWorldService: EntityWorldService,
): PlayerCharacterService {
  const logger = createLogger("PlayerCharacterService", [
    "PLAYER_REGISTERED",
    "PLAYER_REMOVED",
    "MODEL_MISSING",
    "SHUTDOWN",
  ]);
  const states = new Map<number, PlayerRuntimeState>();
  let serviceCleanup: Cleanup | undefined;
  let moveRemote: RemoteEvent | undefined;

  const gate = createIntentGate(
    moveNetworkConfig,
    (_route, raw) => readMoveIntent(raw, wire, moveNetworkConfig),
    (previous, incoming) => previous.x === incoming.x && previous.z === incoming.z,
    os.clock,
    {
      MoveIntentEvent: (userId, request) => {
        const state = states.get(userId);
        const normalized = normalizeMoveIntent(request.payload.x, request.payload.z, 0.08);
        if (state) {
          state.moveIntent = normalized;
        }
        return normalized;
      },
    },
    (userId, route, code, count) => {
      warn(`Move intent rejected user=${userId} route=${route} code=${code} count=${count}`);
    },
  );

  function bindCharacterToState(player: Player, state: PlayerRuntimeState, model: Model): void {
    const entry = getCharacterPresentation(state.characterId);
    if (!entry) {
      logger.warn("MODEL_MISSING");
      return;
    }

    const prepared = prepareCharacterModel(model, entry);
    if (!prepared) {
      logger.warn("MODEL_MISSING");
      return;
    }

    state.character = model;
    state.humanoid = prepared.humanoid;
    state.rootPart = prepared.rootPart;
    state.hp = state.maxHp;
    state.shield = 0;
    state.alive = true;
    state.contactIframeUntil = 0;
    state.position = {
      x: prepared.rootPart.Position.X,
      y: prepared.rootPart.Position.Y,
      z: prepared.rootPart.Position.Z,
    };

    const registry = entityWorldService.getEntityRegistry();
    registry.setLifeState(state.entityId, "Alive");
    registry.emit(state.entityId, "Spawned", { team: "Player" });
  }

  function spawnWithPresentation(player: Player, state: PlayerRuntimeState): void {
    const entry = getCharacterPresentation(state.characterId);
    if (!entry) {
      logger.warn("MODEL_MISSING");
      return;
    }

    const currentCharacter = player.Character;
    if (currentCharacter && currentCharacter.Parent !== undefined) {
      bindCharacterToState(player, state, currentCharacter);
      return;
    }

    const template = resolveCharacterTemplate(entry);
    if (!template) {
      logger.warn("MODEL_MISSING");
      return;
    }

    const clone = template.Clone();
    clone.Name = player.Name;
    player.Character = clone;
    clone.Parent = Workspace;
    bindCharacterToState(player, state, clone);
  }

  function teardownPlayer(userId: number): void {
    const state = states.get(userId);
    if (!state) return;

    states.delete(userId);
    state.cleanup.destroy();
    gate.forget(userId);

    const registry = entityWorldService.getEntityRegistry();
    registry.emit(state.entityId, "Despawned", { reason: "PlayerRemoved" });
    registry.unregister(state.entityId);
    logger.info("PLAYER_REMOVED");
  }

  function registerPlayer(player: Player): void {
    if (states.has(player.UserId)) return;

    const registry = entityWorldService.getEntityRegistry();
    const entityId = registry.register({
      ownerId: tostring(player.UserId),
      team: "Player",
    });

    const playerCleanup = new Cleanup();
    const state: PlayerRuntimeState = {
      userId: player.UserId,
      entityId,
      characterId: PLAYER_BASELINE_CONFIG.characterId,
      maxHp: PLAYER_BASELINE_CONFIG.maxHp,
      hp: PLAYER_BASELINE_CONFIG.maxHp,
      shield: 0,
      armor: 0,
      alive: true,
      contactIframeUntil: 0,
      movementSpeed: PLAYER_BASELINE_CONFIG.movementSpeed,
      hurtboxRadius: PLAYER_BASELINE_CONFIG.hurtboxRadius,
      moveIntent: { x: 0, z: 0 },
      position: { ...ARENA_CONFIG.spawnPosition },
      cleanup: playerCleanup,
    };
    states.set(player.UserId, state);

    playerCleanup.add(
      player.CharacterAdded.Connect((character) => {
        bindCharacterToState(player, state, character);
      }),
    );

    playerCleanup.add(
      player.CharacterRemoving.Connect(() => {
        state.character = undefined;
        state.humanoid = undefined;
        state.rootPart = undefined;
        state.alive = false;
        state.contactIframeUntil = 0;
        state.moveIntent = { x: 0, z: 0 };
        registry.setLifeState(state.entityId, "Dead");
      }),
    );

    logger.info("PLAYER_REGISTERED");
    spawnWithPresentation(player, state);
  }

  return {
    id: "PlayerCharacterService",
    dependencies: ["ArenaService", "EntityWorldService"],
    start() {
      serviceCleanup = new Cleanup();

      let folder = ReplicatedStorage.FindFirstChild(networkFolder);
      if (!folder) {
        const createdFolder = new Instance("Folder");
        createdFolder.Name = networkFolder;
        createdFolder.Parent = ReplicatedStorage;
        serviceCleanup.add(createdFolder);
        folder = createdFolder;
      }

      const existingMove = folder.FindFirstChild(moveIntentEventName);
      if (existingMove && existingMove.IsA("RemoteEvent")) {
        moveRemote = existingMove;
      } else {
        const createdRemote = new Instance("RemoteEvent");
        createdRemote.Name = moveIntentEventName;
        createdRemote.Parent = folder;
        serviceCleanup.add(createdRemote);
        moveRemote = createdRemote;
      }

      serviceCleanup.add(
        moveRemote.OnServerEvent.Connect(
          receive((player, raw, count) => {
            gate.dispatch(player.UserId, moveIntentEventName, raw, count);
          }),
        ),
      );

      serviceCleanup.add(Players.PlayerAdded.Connect(registerPlayer));
      serviceCleanup.add(Players.PlayerRemoving.Connect((player) => teardownPlayer(player.UserId)));

      for (const player of Players.GetPlayers()) {
        registerPlayer(player);
      }

      serviceCleanup.add(
        RunService.Heartbeat.Connect(() => {
          for (const [, state] of states) {
            const humanoid = state.humanoid;
            const rootPart = state.rootPart;
            if (
              !humanoid ||
              !rootPart ||
              rootPart.Parent === undefined ||
              !state.alive ||
              state.hp <= 0
            ) {
              continue;
            }

            humanoid.WalkSpeed = state.movementSpeed;
            humanoid.Move(new Vector3(state.moveIntent.x, 0, state.moveIntent.z), false);

            const pos = rootPart.Position;
            const clamped = clampToArenaXZ(
              pos.X,
              pos.Z,
              ARENA_CONFIG.size,
              ARENA_CONFIG.boundaryPadding,
            );
            if (clamped.x !== pos.X || clamped.z !== pos.Z) {
              rootPart.CFrame = new CFrame(clamped.x, pos.Y, clamped.z);
            }

            state.position = {
              x: clamped.x,
              y: pos.Y,
              z: clamped.z,
            };
          }
        }),
      );
    },
    shutdown() {
      const userIds: number[] = [];
      for (const [userId] of states) {
        userIds.push(userId);
      }
      for (const userId of userIds) {
        teardownPlayer(userId);
      }
      serviceCleanup?.destroy();
      serviceCleanup = undefined;
      moveRemote = undefined;
      logger.info("SHUTDOWN");
    },
    getPlayerState: (userId: number) => states.get(userId),
    getActivePlayers: () => {
      const list: PlayerRuntimeState[] = [];
      for (const [, state] of states) {
        list.push(state);
      }
      return list;
    },
    respawnPlayer: (userId: number) => {
      const player = Players.GetPlayerByUserId(userId);
      const state = states.get(userId);
      if (!player || !state) return;
      state.hp = state.maxHp;
      state.shield = 0;
      state.alive = true;
      state.contactIframeUntil = 0;
      state.moveIntent = { x: 0, z: 0 };
      spawnWithPresentation(player, state);
    },
    syncPlayerHealthPresentation: (userId: number) => {
      const state = states.get(userId);
      if (!state || !state.humanoid || state.humanoid.Parent === undefined) return;
      state.humanoid.MaxHealth = state.maxHp;
      state.humanoid.Health = math.max(0, math.min(state.maxHp, state.hp));
    },
  };
}
