import React from "@rbxts/react";
import { useToasts } from "../hooks/useAtom";
import { ToastTone, dismissUiToast } from "../stores/uiStore";
import { useTheme } from "../theme/ThemeProvider";

export interface ToastProps {
  readonly message: string;
  readonly tone?: ToastTone;
  readonly layoutOrder?: number;
  readonly onDismiss?: () => void;
}

export function Toast(props: ToastProps): React.ReactElement {
  const theme = useTheme();
  const tone = props.tone ?? "info";

  let accentColor = theme.colors.info;
  if (tone === "success") {
    accentColor = theme.colors.success;
  } else if (tone === "danger") {
    accentColor = theme.colors.danger;
  } else if (tone === "accent") {
    accentColor = theme.colors.accent;
  }

  return (
    <textbutton
      LayoutOrder={props.layoutOrder}
      Text=""
      AutoButtonColor={true}
      Size={new UDim2(0, 300, 0, theme.minTouchSize)}
      BackgroundColor3={theme.colors.surfaceElevated}
      BorderSizePixel={0}
      Event={{
        Activated: () => {
          if (props.onDismiss) {
            props.onDismiss();
          }
        },
      }}
    >
      <uicorner CornerRadius={new UDim(0, theme.corner.sm)} />
      <uistroke Color={accentColor} Thickness={1.5} />
      <uipadding
        PaddingLeft={new UDim(0, theme.spacing.md)}
        PaddingRight={new UDim(0, theme.spacing.md)}
      />
      <textlabel
        Text={props.message}
        Font={theme.fonts.medium}
        TextSize={theme.textSize.sm}
        TextColor3={theme.colors.text}
        TextXAlignment={Enum.TextXAlignment.Left}
        TextTruncate={Enum.TextTruncate.AtEnd}
        BackgroundTransparency={1}
        Size={UDim2.fromScale(1, 1)}
      />
    </textbutton>
  );
}

export function ToastHost(): React.ReactElement {
  const theme = useTheme();
  const toasts = useToasts();

  return (
    <frame
      key="ToastHost"
      AnchorPoint={new Vector2(1, 0)}
      Position={new UDim2(1, -theme.spacing.md, 0, theme.spacing.md)}
      Size={new UDim2(0, 310, 0, 260)}
      BackgroundTransparency={1}
      ZIndex={300}
    >
      <uilistlayout
        FillDirection={Enum.FillDirection.Vertical}
        HorizontalAlignment={Enum.HorizontalAlignment.Right}
        Padding={new UDim(0, theme.spacing.sm)}
        SortOrder={Enum.SortOrder.LayoutOrder}
      />
      {toasts.map((toast, index) => (
        <Toast
          key={toast.id}
          layoutOrder={index + 1}
          message={toast.message}
          tone={toast.tone}
          onDismiss={() => dismissUiToast(toast.id)}
        />
      ))}
    </frame>
  );
}
