import React from "@rbxts/react";
import { useTheme } from "../theme/ThemeProvider";
import { Button } from "./Button";
import { Modal } from "./Modal";

export interface ConfirmationProps {
  readonly title: string;
  readonly message: string;
  readonly confirmLabel?: string;
  readonly cancelLabel?: string;
  readonly danger?: boolean;
  readonly loading?: boolean;
  readonly disabled?: boolean;
  readonly errorText?: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

export function Confirmation(props: ConfirmationProps): React.ReactElement {
  const theme = useTheme();
  const isBlocked = (props.loading ?? false) || (props.disabled ?? false);

  return (
    <Modal
      title={props.title}
      onClose={props.onCancel}
      dismissible={!isBlocked}
      loading={props.loading}
      errorText={props.errorText}
      size={UDim2.fromOffset(440, 240)}
    >
      <frame Size={UDim2.fromScale(1, 1)} BackgroundTransparency={1}>
        <uilistlayout
          FillDirection={Enum.FillDirection.Vertical}
          VerticalAlignment={Enum.VerticalAlignment.Bottom}
          Padding={new UDim(0, theme.spacing.md)}
          SortOrder={Enum.SortOrder.LayoutOrder}
        />
        <textlabel
          key="Message"
          LayoutOrder={1}
          Text={props.message}
          Font={theme.fonts.regular}
          TextSize={theme.textSize.md}
          TextColor3={theme.colors.text}
          TextXAlignment={Enum.TextXAlignment.Left}
          TextYAlignment={Enum.TextYAlignment.Top}
          TextWrapped={true}
          BackgroundTransparency={1}
          Size={new UDim2(1, 0, 1, -(theme.minTouchSize + theme.spacing.md))}
        />
        <frame
          key="Actions"
          LayoutOrder={2}
          Size={new UDim2(1, 0, 0, theme.minTouchSize)}
          BackgroundTransparency={1}
        >
          <uilistlayout
            FillDirection={Enum.FillDirection.Horizontal}
            HorizontalAlignment={Enum.HorizontalAlignment.Right}
            Padding={new UDim(0, theme.spacing.sm)}
            SortOrder={Enum.SortOrder.LayoutOrder}
          />
          <Button
            layoutOrder={1}
            label={props.cancelLabel ?? "Cancel"}
            variant="ghost"
            disabled={isBlocked}
            onClick={props.onCancel}
          />
          <Button
            layoutOrder={2}
            label={props.confirmLabel ?? "Confirm"}
            variant={props.danger ? "danger" : "primary"}
            loading={props.loading}
            disabled={props.disabled}
            error={props.errorText !== undefined && props.errorText !== ""}
            onClick={props.onConfirm}
          />
        </frame>
      </frame>
    </Modal>
  );
}
