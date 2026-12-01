import type { atom } from "@rbxts/charm";
import type React from "@rbxts/react";
import type ReactRoblox from "@rbxts/react-roblox";

export type FoundationStack = [
  typeof React.createElement,
  typeof ReactRoblox.createRoot,
  typeof atom,
];
