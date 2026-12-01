import React from "@rbxts/react";
import { useTheme } from "../theme/ThemeProvider";
import { RarityName } from "../theme/tokens";

export interface RarityBorderProps {
  readonly rarity: RarityName;
  readonly disabled?: boolean;
  readonly selected?: boolean;
  readonly layoutOrder?: number;
  readonly size?: UDim2;
  readonly children?: React.ReactNode;
}

export function RarityBorder(props: RarityBorderProps): React.ReactElement {
  const theme = useTheme();
  const rarityToken = theme.rarity[props.rarity];
  const isDisabled = props.disabled ?? false;
  const isSelected = props.selected ?? false;

  return (
    <frame
      LayoutOrder={props.layoutOrder}
      Size={props.size ?? UDim2.fromOffset(180, 180)}
      BackgroundColor3={theme.colors.surface}
      BackgroundTransparency={isDisabled ? 0.45 : 0}
      BorderSizePixel={0}
    >
      <uicorner CornerRadius={new UDim(0, theme.corner.md)} />
      <uistroke
        Color={rarityToken.color}
        Thickness={isSelected ? 3 : 2}
        Transparency={isDisabled ? 0.55 : 0}
      />
      <uipadding
        PaddingTop={new UDim(0, theme.spacing.sm)}
        PaddingBottom={new UDim(0, theme.spacing.sm)}
        PaddingLeft={new UDim(0, theme.spacing.sm)}
        PaddingRight={new UDim(0, theme.spacing.sm)}
      />
      {/* Accessibility invariant: always render rarity text label alongside border color. */}
      <frame
        key="RarityBadge"
        Size={new UDim2(0, 92, 0, 22)}
        BackgroundColor3={rarityToken.color}
        BackgroundTransparency={isDisabled ? 0.6 : 0.15}
        BorderSizePixel={0}
        ZIndex={3}
      >
        <uicorner CornerRadius={new UDim(0, theme.corner.sm)} />
        <textlabel
          Text={rarityToken.label}
          Font={theme.fonts.bold}
          TextSize={theme.textSize.xs}
          TextColor3={theme.colors.background}
          TextTransparency={isDisabled ? 0.45 : 0}
          BackgroundTransparency={1}
          Size={UDim2.fromScale(1, 1)}
          ZIndex={4}
        />
      </frame>
      <frame key="Content" Size={UDim2.fromScale(1, 1)} BackgroundTransparency={1}>
        {props.children}
      </frame>
    </frame>
  );
}
