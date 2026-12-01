import { Players, ReplicatedStorage, RunService, UserInputService } from "@rbxts/services";
import { Cleanup } from "../../shared/Cleanup";
import { MOVEMENT_INTENT_CONFIG } from "../../shared/configs/m0Config";
import { normalizeMoveIntent, type Vec2XZ } from "../../shared/math/arenaMath";
import { moveIntentEventName, type MoveIntent } from "../../shared/networking/MoveProtocol";
import { networkFolder } from "../../shared/networking/Protocol";
import type { LifecycleComponent } from "../../shared/utils/Lifecycle";

function readKeyboardXZ(): Vec2XZ {
  let x = 0;
  let z = 0;
  if (UserInputService.IsKeyDown(Enum.KeyCode.W) || UserInputService.IsKeyDown(Enum.KeyCode.Up)) {
    z -= 1;
  }
  if (UserInputService.IsKeyDown(Enum.KeyCode.S) || UserInputService.IsKeyDown(Enum.KeyCode.Down)) {
    z += 1;
  }
  if (UserInputService.IsKeyDown(Enum.KeyCode.A) || UserInputService.IsKeyDown(Enum.KeyCode.Left)) {
    x -= 1;
  }
  if (
    UserInputService.IsKeyDown(Enum.KeyCode.D) ||
    UserInputService.IsKeyDown(Enum.KeyCode.Right)
  ) {
    x += 1;
  }
  return { x, z };
}

function readTouchFallbackXZ(localPlayer: Player): Vec2XZ {
  if (!UserInputService.TouchEnabled) {
    return { x: 0, z: 0 };
  }
  const humanoid = localPlayer.Character?.FindFirstChildOfClass("Humanoid");
  if (!humanoid) {
    return { x: 0, z: 0 };
  }
  const moveDir = humanoid.MoveDirection;
  return { x: moveDir.X, z: moveDir.Z };
}

function hasDirectionChanged(a: Vec2XZ, b: Vec2XZ, epsilon: number): boolean {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return dx * dx + dz * dz >= epsilon * epsilon;
}

export function createMovementController(): LifecycleComponent {
  let cleanup: Cleanup | undefined;
  let moveRemote: RemoteEvent | undefined;
  let sequence = 0;

  function sendIntent(intent: Vec2XZ): void {
    if (!moveRemote || moveRemote.Parent === undefined) return;
    sequence += 1;
    const payload: MoveIntent = {
      requestId: `mv_${sequence}`,
      payload: { x: intent.x, z: intent.z },
    };
    moveRemote.FireServer(payload);
  }

  return {
    id: "MovementController",
    start() {
      cleanup = new Cleanup();
      const localPlayer = Players.LocalPlayer;
      let gamepadXZ: Vec2XZ = { x: 0, z: 0 };
      let lastSent: Vec2XZ = { x: 0, z: 0 };
      let timeSinceSend = 0;

      cleanup.add(
        task.spawn(() => {
          const folder = ReplicatedStorage.WaitForChild(networkFolder);
          const remote = folder.WaitForChild(moveIntentEventName);
          if (remote.IsA("RemoteEvent")) {
            moveRemote = remote;
          }
        }),
      );

      cleanup.add(
        UserInputService.InputChanged.Connect((input) => {
          if (
            input.UserInputType === Enum.UserInputType.Gamepad1 &&
            input.KeyCode === Enum.KeyCode.Thumbstick1
          ) {
            // Thumbstick Y is positive up, which maps to -Z in top-down world space.
            gamepadXZ = { x: input.Position.X, z: -input.Position.Y };
          }
        }),
      );

      cleanup.add(
        RunService.Heartbeat.Connect((dt) => {
          if (!moveRemote) return;

          const kb = readKeyboardXZ();
          let raw = kb;
          if (raw.x === 0 && raw.z === 0) {
            raw =
              gamepadXZ.x !== 0 || gamepadXZ.z !== 0 ? gamepadXZ : readTouchFallbackXZ(localPlayer);
          }

          const normalized = normalizeMoveIntent(raw.x, raw.z, MOVEMENT_INTENT_CONFIG.deadzone);
          timeSinceSend += dt;

          const changed = hasDirectionChanged(
            normalized,
            lastSent,
            MOVEMENT_INTENT_CONFIG.directionEpsilon,
          );
          const isMoving = normalized.x !== 0 || normalized.z !== 0;
          const stoppedNow = !isMoving && (lastSent.x !== 0 || lastSent.z !== 0);
          const keepaliveDue = isMoving && timeSinceSend >= MOVEMENT_INTENT_CONFIG.keepaliveSeconds;

          if (
            stoppedNow ||
            ((changed || keepaliveDue) &&
              timeSinceSend >= MOVEMENT_INTENT_CONFIG.sendIntervalSeconds)
          ) {
            lastSent = normalized;
            timeSinceSend = 0;
            sendIntent(normalized);
          }
        }),
      );
    },
    shutdown() {
      sendIntent({ x: 0, z: 0 });
      cleanup?.destroy();
      cleanup = undefined;
      moveRemote = undefined;
    },
  };
}
