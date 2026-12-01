import React from "@rbxts/react";
import { RarityName, RgbTuple, UI_TOKENS } from "./tokens";

export interface RobloxRarityTheme {
  readonly color: Color3;
  readonly hex: string;
  readonly label: RarityName;
}

export interface RobloxTheme {
  readonly colors: {
    readonly background: Color3;
    readonly surface: Color3;
    readonly surfaceElevated: Color3;
    readonly primary: Color3;
    readonly accent: Color3;
    readonly success: Color3;
    readonly danger: Color3;
    readonly info: Color3;
    readonly text: Color3;
    readonly textMuted: Color3;
    readonly border: Color3;
    readonly backdrop: Color3;
  };
  readonly rarity: Record<RarityName, RobloxRarityTheme>;
  readonly spacing: typeof UI_TOKENS.spacing;
  readonly corner: typeof UI_TOKENS.corner;
  readonly animationMs: typeof UI_TOKENS.animationMs;
  readonly animationSeconds: {
    readonly fast: number;
    readonly normal: number;
    readonly slow: number;
  };
  readonly textSize: typeof UI_TOKENS.textSize;
  readonly fonts: {
    readonly bold: Enum.Font;
    readonly medium: Enum.Font;
    readonly regular: Enum.Font;
  };
  readonly minTouchSize: number;
}

function toColor3(rgb: RgbTuple): Color3 {
  return Color3.fromRGB(rgb[0], rgb[1], rgb[2]);
}

export const DEFAULT_THEME: RobloxTheme = {
  colors: {
    background: toColor3(UI_TOKENS.colors.background.rgb),
    surface: toColor3(UI_TOKENS.colors.surface.rgb),
    surfaceElevated: toColor3(UI_TOKENS.colors.surfaceElevated.rgb),
    primary: toColor3(UI_TOKENS.colors.primary.rgb),
    accent: toColor3(UI_TOKENS.colors.accent.rgb),
    success: toColor3(UI_TOKENS.colors.success.rgb),
    danger: toColor3(UI_TOKENS.colors.danger.rgb),
    info: toColor3(UI_TOKENS.colors.info.rgb),
    text: toColor3(UI_TOKENS.colors.text.rgb),
    textMuted: toColor3(UI_TOKENS.colors.textMuted.rgb),
    border: toColor3(UI_TOKENS.colors.border.rgb),
    backdrop: toColor3(UI_TOKENS.colors.backdrop.rgb),
  },
  rarity: {
    Common: {
      color: toColor3(UI_TOKENS.rarity.Common.rgb),
      hex: UI_TOKENS.rarity.Common.hex,
      label: UI_TOKENS.rarity.Common.label,
    },
    Rare: {
      color: toColor3(UI_TOKENS.rarity.Rare.rgb),
      hex: UI_TOKENS.rarity.Rare.hex,
      label: UI_TOKENS.rarity.Rare.label,
    },
    Epic: {
      color: toColor3(UI_TOKENS.rarity.Epic.rgb),
      hex: UI_TOKENS.rarity.Epic.hex,
      label: UI_TOKENS.rarity.Epic.label,
    },
    Legendary: {
      color: toColor3(UI_TOKENS.rarity.Legendary.rgb),
      hex: UI_TOKENS.rarity.Legendary.hex,
      label: UI_TOKENS.rarity.Legendary.label,
    },
    Mythic: {
      color: toColor3(UI_TOKENS.rarity.Mythic.rgb),
      hex: UI_TOKENS.rarity.Mythic.hex,
      label: UI_TOKENS.rarity.Mythic.label,
    },
    Secret: {
      color: toColor3(UI_TOKENS.rarity.Secret.rgb),
      hex: UI_TOKENS.rarity.Secret.hex,
      label: UI_TOKENS.rarity.Secret.label,
    },
  },
  spacing: UI_TOKENS.spacing,
  corner: UI_TOKENS.corner,
  animationMs: UI_TOKENS.animationMs,
  animationSeconds: {
    fast: UI_TOKENS.animationMs.fast / 1000,
    normal: UI_TOKENS.animationMs.normal / 1000,
    slow: UI_TOKENS.animationMs.slow / 1000,
  },
  textSize: UI_TOKENS.textSize,
  fonts: {
    bold: Enum.Font.GothamBold,
    medium: Enum.Font.GothamMedium,
    regular: Enum.Font.Gotham,
  },
  minTouchSize: UI_TOKENS.minTouchSize,
};

export const ThemeContext = React.createContext<RobloxTheme>(DEFAULT_THEME);

export interface ThemeProviderProps {
  readonly theme?: RobloxTheme;
  readonly children?: React.ReactNode;
}

export function ThemeProvider(props: ThemeProviderProps): React.ReactElement {
  const value = props.theme ?? DEFAULT_THEME;
  return <ThemeContext.Provider value={value}>{props.children}</ThemeContext.Provider>;
}

export function useTheme(): RobloxTheme {
  return React.useContext(ThemeContext);
}
