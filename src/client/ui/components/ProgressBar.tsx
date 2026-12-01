import React from "@rbxts/react";
import { useTheme } from "../theme/ThemeProvider";
import { computeProgressRatio } from "./progressMath";

export type ProgressTone = "primary" | "accent" | "success" | "danger" | "info";

export interface ProgressBarProps {
  readonly value: number;
  readonly max: number;
  readonly label?: string;
  readonly showPercent?: boolean;
  readonly tone?: ProgressTone;
  readonly disabled?: boolean;
  readonly loading?: boolean;
  readonly error?: boolean;
  readonly height?: number;
  readonly layoutOrder?: number;
}

export function ProgressBar(props: ProgressBarProps): React.ReactElement {
  const theme = useTheme();
  const tone = props.tone ?? "primary";
  const barHeight = props.height ?? 20;
  const ratio = computeProgressRatio(props.value, props.max);
  const percent = math.round(ratio * 100);

  let fillColor = theme.colors.primary;
  if (tone === "accent") {
    fillColor = theme.colors.accent;
  } else if (tone === "success") {
    fillColor = theme.colors.success;
  } else if (tone === "danger") {
    fillColor = theme.colors.danger;
  } else if (tone === "info") {
    fillColor = theme.colors.info;
  }

  const isDisabled = props.disabled ?? false;

  if (props.error) {
    fillColor = theme.colors.danger;
  } else if (props.loading || isDisabled) {
    fillColor = theme.colors.textMuted;
  }

  const rightText = props.loading
    ? "..."
    : props.showPercent
      ? `${percent}%`
      : `${props.value}/${props.max}`;

  return (
    <frame
      LayoutOrder={props.layoutOrder}
      Size={new UDim2(1, 0, 0, barHeight + (props.label !== undefined ? 20 : 0))}
      BackgroundTransparency={1}
    >
      {props.label !== undefined ? (
        <frame key="LabelRow" Size={new UDim2(1, 0, 0, 18)} BackgroundTransparency={1}>
          <textlabel
            key="LeftLabel"
            Text={props.label}
            Font={theme.fonts.medium}
            TextSize={theme.textSize.xs}
            TextColor3={theme.colors.text}
            TextXAlignment={Enum.TextXAlignment.Left}
            BackgroundTransparency={1}
            Size={new UDim2(0.7, 0, 1, 0)}
          />
          <textlabel
            key="RightLabel"
            Text={rightText}
            Font={theme.fonts.medium}
            TextSize={theme.textSize.xs}
            TextColor3={props.error ? theme.colors.danger : theme.colors.textMuted}
            TextXAlignment={Enum.TextXAlignment.Right}
            BackgroundTransparency={1}
            Position={UDim2.fromScale(0.7, 0)}
            Size={new UDim2(0.3, 0, 1, 0)}
          />
        </frame>
      ) : undefined}
      <frame
        key="Track"
        Position={new UDim2(0, 0, 0, props.label !== undefined ? 20 : 0)}
        Size={new UDim2(1, 0, 0, barHeight)}
        BackgroundColor3={theme.colors.background}
        BackgroundTransparency={isDisabled ? 0.45 : 0}
        BorderSizePixel={0}
      >
        <uicorner CornerRadius={new UDim(0, theme.corner.sm)} />
        <uistroke
          Color={props.error ? theme.colors.danger : theme.colors.border}
          Thickness={props.error ? 1.5 : 1}
          Transparency={isDisabled ? 0.5 : 0}
        />
        <frame
          key="Fill"
          Size={UDim2.fromScale(props.loading ? 0.35 : ratio, 1)}
          BackgroundColor3={fillColor}
          BackgroundTransparency={isDisabled ? 0.45 : 0}
          BorderSizePixel={0}
        >
          <uicorner CornerRadius={new UDim(0, theme.corner.sm)} />
        </frame>
      </frame>
    </frame>
  );
}
