import React from "@rbxts/react";
import { useTheme } from "../theme/ThemeProvider";

export type ButtonVariant = "primary" | "secondary" | "accent" | "danger" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps {
  readonly label: string;
  readonly onClick?: () => void;
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly disabled?: boolean;
  readonly loading?: boolean;
  readonly error?: boolean;
  readonly layoutOrder?: number;
  readonly width?: UDim;
}

export function Button(props: ButtonProps): React.ReactElement {
  const theme = useTheme();
  const variant = props.variant ?? "primary";
  const size = props.size ?? "md";
  const isBlocked = (props.disabled ?? false) || (props.loading ?? false);

  let backgroundColor = theme.colors.primary;
  let textColor = theme.colors.text;
  let backgroundTransparency = 0;

  if (variant === "secondary") {
    backgroundColor = theme.colors.surfaceElevated;
  } else if (variant === "accent") {
    backgroundColor = theme.colors.accent;
    textColor = theme.colors.background;
  } else if (variant === "danger") {
    backgroundColor = theme.colors.danger;
  } else if (variant === "ghost") {
    backgroundColor = theme.colors.surface;
    backgroundTransparency = 0.35;
  }

  if (isBlocked) {
    backgroundTransparency = 0.55;
    textColor = theme.colors.textMuted;
  }

  const height = size === "sm" ? 36 : size === "lg" ? 54 : theme.minTouchSize;
  const textSize =
    size === "sm" ? theme.textSize.sm : size === "lg" ? theme.textSize.lg : theme.textSize.md;
  const displayLabel = props.loading ? `${props.label} ...` : props.label;
  const strokeColor = props.error
    ? theme.colors.danger
    : variant === "ghost"
      ? theme.colors.border
      : backgroundColor;

  return (
    <textbutton
      Text={displayLabel}
      Font={theme.fonts.bold}
      TextSize={textSize}
      TextColor3={textColor}
      AutoButtonColor={!isBlocked}
      Active={!isBlocked}
      BackgroundColor3={backgroundColor}
      BackgroundTransparency={backgroundTransparency}
      BorderSizePixel={0}
      LayoutOrder={props.layoutOrder}
      Size={new UDim2(props.width ?? new UDim(0, 140), new UDim(0, height))}
      Event={{
        Activated: () => {
          if (!isBlocked && props.onClick) {
            props.onClick();
          }
        },
      }}
    >
      <uicorner CornerRadius={new UDim(0, theme.corner.sm)} />
      <uistroke
        Color={strokeColor}
        Thickness={props.error ? 2 : 1}
        Transparency={isBlocked ? 0.5 : 0}
      />
      <uipadding
        PaddingLeft={new UDim(0, theme.spacing.md)}
        PaddingRight={new UDim(0, theme.spacing.md)}
      />
    </textbutton>
  );
}
