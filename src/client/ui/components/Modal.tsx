import React from "@rbxts/react";
import { useTheme } from "../theme/ThemeProvider";

export interface ModalProps {
  readonly title: string;
  readonly onClose?: () => void;
  readonly dismissible?: boolean;
  readonly size?: UDim2;
  readonly errorText?: string;
  readonly loading?: boolean;
  readonly children?: React.ReactNode;
}

export function Modal(props: ModalProps): React.ReactElement {
  const theme = useTheme();
  const canDismiss = (props.dismissible ?? true) && !(props.loading ?? false);
  const showClose = props.dismissible !== false;
  const panelSize = props.size ?? UDim2.fromOffset(520, 360);
  const hasError = props.errorText !== undefined && props.errorText !== "";
  const bodyOffset = theme.minTouchSize + theme.spacing.sm + (hasError ? 36 + theme.spacing.sm : 0);

  return (
    <frame
      Active={true}
      AnchorPoint={new Vector2(0.5, 0.5)}
      Position={UDim2.fromScale(0.5, 0.5)}
      Size={panelSize}
      BackgroundColor3={theme.colors.surface}
      BorderSizePixel={0}
    >
      <uicorner CornerRadius={new UDim(0, theme.corner.lg)} />
      <uistroke Color={theme.colors.border} Thickness={1.5} />
      <uipadding
        PaddingTop={new UDim(0, theme.spacing.md)}
        PaddingBottom={new UDim(0, theme.spacing.md)}
        PaddingLeft={new UDim(0, theme.spacing.md)}
        PaddingRight={new UDim(0, theme.spacing.md)}
      />
      <uilistlayout
        FillDirection={Enum.FillDirection.Vertical}
        Padding={new UDim(0, theme.spacing.sm)}
        SortOrder={Enum.SortOrder.LayoutOrder}
      />
      <frame
        key="Header"
        LayoutOrder={1}
        Size={new UDim2(1, 0, 0, theme.minTouchSize)}
        BackgroundTransparency={1}
      >
        <textlabel
          key="Title"
          Text={props.title}
          Font={theme.fonts.bold}
          TextSize={theme.textSize.lg}
          TextColor3={theme.colors.text}
          TextXAlignment={Enum.TextXAlignment.Left}
          BackgroundTransparency={1}
          Size={new UDim2(1, showClose ? -(theme.minTouchSize + theme.spacing.sm) : 0, 1, 0)}
        />
        {showClose ? (
          <textbutton
            key="CloseButton"
            Text="X"
            Font={theme.fonts.bold}
            TextSize={theme.textSize.md}
            TextColor3={canDismiss ? theme.colors.text : theme.colors.textMuted}
            BackgroundColor3={theme.colors.surfaceElevated}
            BackgroundTransparency={canDismiss ? 0 : 0.5}
            AutoButtonColor={canDismiss}
            Active={canDismiss}
            BorderSizePixel={0}
            AnchorPoint={new Vector2(1, 0.5)}
            Position={new UDim2(1, 0, 0.5, 0)}
            Size={UDim2.fromOffset(theme.minTouchSize, theme.minTouchSize)}
            Event={{
              Activated: () => {
                if (canDismiss && props.onClose) {
                  props.onClose();
                }
              },
            }}
          >
            <uicorner CornerRadius={new UDim(0, theme.corner.sm)} />
            <uistroke Color={theme.colors.border} Thickness={1} />
          </textbutton>
        ) : undefined}
      </frame>
      {hasError ? (
        <frame
          key="ErrorBanner"
          LayoutOrder={2}
          Size={new UDim2(1, 0, 0, 36)}
          BackgroundColor3={theme.colors.danger}
          BackgroundTransparency={0.82}
          BorderSizePixel={0}
        >
          <uicorner CornerRadius={new UDim(0, theme.corner.sm)} />
          <uistroke Color={theme.colors.danger} Thickness={1} />
          <uipadding
            PaddingLeft={new UDim(0, theme.spacing.sm)}
            PaddingRight={new UDim(0, theme.spacing.sm)}
          />
          <textlabel
            Text={props.errorText}
            Font={theme.fonts.medium}
            TextSize={theme.textSize.sm}
            TextColor3={theme.colors.text}
            TextXAlignment={Enum.TextXAlignment.Left}
            TextTruncate={Enum.TextTruncate.AtEnd}
            BackgroundTransparency={1}
            Size={UDim2.fromScale(1, 1)}
          />
        </frame>
      ) : undefined}
      <frame
        key="Body"
        LayoutOrder={3}
        Size={new UDim2(1, 0, 1, -bodyOffset)}
        BackgroundTransparency={1}
      >
        {props.children}
      </frame>
    </frame>
  );
}
