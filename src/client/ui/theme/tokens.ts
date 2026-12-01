export type RgbTuple = readonly [number, number, number];

export interface ColorToken {
  readonly hex: string;
  readonly rgb: RgbTuple;
}

export type RarityName = "Common" | "Rare" | "Epic" | "Legendary" | "Mythic" | "Secret";

export interface RarityToken extends ColorToken {
  readonly label: RarityName;
}

/**
 * Pure color, spacing, corner, and timing tokens from agent.md sections 3.1 and 6.2.
 * Kept free of Roblox globals so Node unit tests and roblox-ts share one source of truth.
 */
export const UI_TOKENS = {
  colors: {
    background: { hex: "#10121C", rgb: [16, 18, 28] as RgbTuple },
    surface: { hex: "#1C2030", rgb: [28, 32, 48] as RgbTuple },
    surfaceElevated: { hex: "#252A40", rgb: [37, 42, 64] as RgbTuple },
    primary: { hex: "#7C3AED", rgb: [124, 58, 237] as RgbTuple },
    accent: { hex: "#FBBF24", rgb: [251, 191, 36] as RgbTuple },
    success: { hex: "#22C55E", rgb: [34, 197, 94] as RgbTuple },
    danger: { hex: "#EF4444", rgb: [239, 68, 68] as RgbTuple },
    info: { hex: "#38BDF8", rgb: [56, 189, 248] as RgbTuple },
    text: { hex: "#F1F5F9", rgb: [241, 245, 249] as RgbTuple },
    textMuted: { hex: "#94A3B8", rgb: [148, 163, 184] as RgbTuple },
    border: { hex: "#334155", rgb: [51, 65, 85] as RgbTuple },
    backdrop: { hex: "#090B12", rgb: [9, 11, 18] as RgbTuple },
  },
  rarity: {
    Common: { hex: "#9CA3AF", rgb: [156, 163, 175] as RgbTuple, label: "Common" },
    Rare: { hex: "#3B82F6", rgb: [59, 130, 246] as RgbTuple, label: "Rare" },
    Epic: { hex: "#A855F7", rgb: [168, 85, 247] as RgbTuple, label: "Epic" },
    Legendary: { hex: "#EAB308", rgb: [234, 179, 8] as RgbTuple, label: "Legendary" },
    Mythic: { hex: "#EF4444", rgb: [239, 68, 68] as RgbTuple, label: "Mythic" },
    Secret: { hex: "#EC4899", rgb: [236, 72, 153] as RgbTuple, label: "Secret" },
  } satisfies Record<RarityName, RarityToken>,
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
  },
  corner: {
    sm: 8,
    md: 10,
    lg: 12,
  },
  animationMs: {
    fast: 150,
    normal: 200,
    slow: 250,
  },
  textSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 20,
    xl: 26,
  },
  minTouchSize: 48,
} as const;

export type UiTokens = typeof UI_TOKENS;
