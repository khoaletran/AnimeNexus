import React from "@rbxts/react";
import { useTheme } from "../theme/ThemeProvider";
import { Button } from "./Button";

export type ViewStateKind = "loading" | "error" | "empty";

export interface StateViewProps {
  readonly state: ViewStateKind;
  readonly title: string;
  readonly message?: string;
  readonly retryLabel?: string;
  readonly onRetry?: () => void;
  readonly disabled?: boolean;
}

export function StateView(props: StateViewProps): React.ReactElement {
  const theme = useTheme();
  const accentColor =
    props.state === "error"
      ? theme.colors.danger
      : props.state === "loading"
        ? theme.colors.info
        : theme.colors.textMuted;

  const badgeText =
    props.state === "loading" ? "LOADING" : props.state === "error" ? "ERROR" : "EMPTY";

  return (
    <frame
      AnchorPoint={new Vector2(0.5, 0.5)}
      Position={UDim2.fromScale(0.5, 0.5)}
      Size={UDim2.fromOffset(360, 220)}
      BackgroundColor3={theme.colors.surface}
      BorderSizePixel={0}
    >
      <uicorner CornerRadius={new UDim(0, theme.corner.lg)} />
      <uistroke Color={accentColor} Thickness={1.5} />
      <uipadding
        PaddingTop={new UDim(0, theme.spacing.lg)}
        PaddingBottom={new UDim(0, theme.spacing.lg)}
        PaddingLeft={new UDim(0, theme.spacing.lg)}
        PaddingRight={new UDim(0, theme.spacing.lg)}
      />
      <uilistlayout
        FillDirection={Enum.FillDirection.Vertical}
        HorizontalAlignment={Enum.HorizontalAlignment.Center}
        VerticalAlignment={Enum.VerticalAlignment.Center}
        Padding={new UDim(0, theme.spacing.sm)}
        SortOrder={Enum.SortOrder.LayoutOrder}
      />
      <textlabel
        key="Badge"
        LayoutOrder={1}
        Text={badgeText}
        Font={theme.fonts.bold}
        TextSize={theme.textSize.xs}
        TextColor3={accentColor}
        BackgroundTransparency={1}
        Size={new UDim2(1, 0, 0, 18)}
      />
      <textlabel
        key="Title"
        LayoutOrder={2}
        Text={props.title}
        Font={theme.fonts.bold}
        TextSize={theme.textSize.lg}
        TextColor3={theme.colors.text}
        BackgroundTransparency={1}
        Size={new UDim2(1, 0, 0, 26)}
        TextWrapped={true}
      />
      {props.message !== undefined && props.message !== "" ? (
        <textlabel
          key="Message"
          LayoutOrder={3}
          Text={props.message}
          Font={theme.fonts.regular}
          TextSize={theme.textSize.sm}
          TextColor3={theme.colors.textMuted}
          BackgroundTransparency={1}
          AutomaticSize={Enum.AutomaticSize.Y}
          Size={new UDim2(1, 0, 0, 0)}
          TextWrapped={true}
        />
      ) : undefined}
      {props.state === "error" && props.onRetry ? (
        <Button
          layoutOrder={4}
          label={props.retryLabel ?? "Retry"}
          variant="primary"
          disabled={props.disabled}
          onClick={props.onRetry}
        />
      ) : undefined}
    </frame>
  );
}
