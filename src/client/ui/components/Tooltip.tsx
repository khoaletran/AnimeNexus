import React from "@rbxts/react";
import { useTheme } from "../theme/ThemeProvider";

export interface TooltipProps {
  readonly visible: boolean;
  readonly title: string;
  readonly description?: string;
  readonly errorText?: string;
  readonly position?: UDim2;
}

export function Tooltip(props: TooltipProps): React.ReactElement | undefined {
  const theme = useTheme();

  if (!props.visible) {
    return undefined;
  }

  const hasError = props.errorText !== undefined && props.errorText !== "";

  return (
    <frame
      Active={false}
      Position={props.position ?? UDim2.fromOffset(0, 0)}
      AutomaticSize={Enum.AutomaticSize.Y}
      Size={new UDim2(0, 260, 0, 0)}
      BackgroundColor3={theme.colors.surfaceElevated}
      BorderSizePixel={0}
      ZIndex={200}
    >
      <uicorner CornerRadius={new UDim(0, theme.corner.sm)} />
      <uistroke Color={hasError ? theme.colors.danger : theme.colors.border} Thickness={1} />
      <uipadding
        PaddingTop={new UDim(0, theme.spacing.sm)}
        PaddingBottom={new UDim(0, theme.spacing.sm)}
        PaddingLeft={new UDim(0, theme.spacing.sm)}
        PaddingRight={new UDim(0, theme.spacing.sm)}
      />
      <uilistlayout
        FillDirection={Enum.FillDirection.Vertical}
        Padding={new UDim(0, theme.spacing.xs)}
        SortOrder={Enum.SortOrder.LayoutOrder}
      />
      <textlabel
        key="Title"
        LayoutOrder={1}
        Text={props.title}
        Font={theme.fonts.bold}
        TextSize={theme.textSize.sm}
        TextColor3={theme.colors.text}
        TextXAlignment={Enum.TextXAlignment.Left}
        AutomaticSize={Enum.AutomaticSize.Y}
        Size={new UDim2(1, 0, 0, 0)}
        BackgroundTransparency={1}
        TextWrapped={true}
      />
      {props.description !== undefined && props.description !== "" ? (
        <textlabel
          key="Description"
          LayoutOrder={2}
          Text={props.description}
          Font={theme.fonts.regular}
          TextSize={theme.textSize.xs}
          TextColor3={theme.colors.textMuted}
          TextXAlignment={Enum.TextXAlignment.Left}
          AutomaticSize={Enum.AutomaticSize.Y}
          Size={new UDim2(1, 0, 0, 0)}
          BackgroundTransparency={1}
          TextWrapped={true}
        />
      ) : undefined}
      {hasError ? (
        <textlabel
          key="Error"
          LayoutOrder={3}
          Text={props.errorText}
          Font={theme.fonts.medium}
          TextSize={theme.textSize.xs}
          TextColor3={theme.colors.danger}
          TextXAlignment={Enum.TextXAlignment.Left}
          AutomaticSize={Enum.AutomaticSize.Y}
          Size={new UDim2(1, 0, 0, 0)}
          BackgroundTransparency={1}
          TextWrapped={true}
        />
      ) : undefined}
    </frame>
  );
}
