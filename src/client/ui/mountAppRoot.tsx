import React from "@rbxts/react";
import ReactRoblox from "@rbxts/react-roblox";
import { Players } from "@rbxts/services";
import { AppRoot } from "./AppRoot";
import { resetUiStore } from "./stores/uiStore";
import { RobloxTheme } from "./theme/ThemeProvider";

export interface MountAppRootOptions {
  readonly displayOrder?: number;
  readonly theme?: RobloxTheme;
}

/**
 * Mounts AppRoot into LocalPlayer.PlayerGui and returns an idempotent dispose callback.
 */
export function mountAppRoot(
  children?: React.ReactNode,
  options?: MountAppRootOptions,
): () => void {
  const localPlayer = Players.LocalPlayer;
  const playerGui = localPlayer.WaitForChild("PlayerGui");
  const root = ReactRoblox.createRoot(playerGui);
  let unmounted = false;

  root.render(
    <AppRoot displayOrder={options?.displayOrder} theme={options?.theme}>
      {children}
    </AppRoot>,
  );

  return () => {
    if (unmounted) {
      return;
    }
    unmounted = true;
    root.unmount();
    resetUiStore();
  };
}
