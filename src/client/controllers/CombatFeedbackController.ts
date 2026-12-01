import { Players, ReplicatedStorage } from "@rbxts/services";
import { Cleanup } from "../../shared/Cleanup";
import {
  COMBAT_NETWORK_FOLDER_NAME,
  COMBAT_PRESENTATION_REMOTE_NAME,
  type CombatPresentationMessage,
} from "../../shared/networking/CombatPresentationProtocol";
import type { LifecycleComponent } from "../../shared/utils/Lifecycle";

function isCombatMessage(raw: unknown): raw is CombatPresentationMessage {
  return typeIs(raw, "table") && typeIs((raw as { kind?: unknown }).kind, "string");
}

export function createCombatFeedbackController(): LifecycleComponent {
  let cleanup: Cleanup | undefined;
  let activeFlashThread: thread | undefined;
  let activeHighlight: Highlight | undefined;

  function clearActiveFlash(): void {
    if (activeFlashThread !== undefined) {
      pcall(() => task.cancel(activeFlashThread as thread));
      activeFlashThread = undefined;
    }
    if (activeHighlight !== undefined) {
      activeHighlight.Destroy();
      activeHighlight = undefined;
    }
  }

  function triggerPlayerDamageFlash(iframeSeconds: number): void {
    const localPlayer = Players.LocalPlayer;
    if (!localPlayer) return;

    const character = localPlayer.Character;
    if (!character || character.Parent === undefined) return;

    clearActiveFlash();

    const highlight = new Instance("Highlight");
    highlight.Name = "CombatDamageFlash";
    highlight.FillColor = Color3.fromRGB(239, 68, 68);
    highlight.OutlineColor = Color3.fromRGB(251, 191, 36);
    highlight.FillTransparency = 0.45;
    highlight.OutlineTransparency = 0.2;
    highlight.Adornee = character;
    highlight.Parent = character;
    activeHighlight = highlight;

    const duration = math.max(0.15, iframeSeconds);
    activeFlashThread = task.delay(duration, () => {
      if (activeHighlight === highlight) {
        activeHighlight = undefined;
      }
      if (highlight.Parent !== undefined) {
        highlight.Destroy();
      }
      activeFlashThread = undefined;
    });
  }

  return {
    id: "CombatFeedbackController",
    start() {
      cleanup = new Cleanup();
      const localPlayer = Players.LocalPlayer;

      const folder = ReplicatedStorage.WaitForChild(COMBAT_NETWORK_FOLDER_NAME, 10);
      if (!folder) return;

      const remote = folder.WaitForChild(COMBAT_PRESENTATION_REMOTE_NAME, 10);
      if (!remote || !remote.IsA("RemoteEvent")) return;

      cleanup.add(
        remote.OnClientEvent.Connect((raw: unknown) => {
          if (!isCombatMessage(raw)) return;
          if (
            raw.kind === "PlayerDamaged" &&
            localPlayer !== undefined &&
            raw.userId === localPlayer.UserId
          ) {
            triggerPlayerDamageFlash(raw.iframeSeconds);
          } else if (
            raw.kind === "PlayerDied" &&
            localPlayer !== undefined &&
            raw.userId === localPlayer.UserId
          ) {
            clearActiveFlash();
          }
        }),
      );
    },
    shutdown() {
      clearActiveFlash();
      cleanup?.destroy();
      cleanup = undefined;
    },
  };
}
