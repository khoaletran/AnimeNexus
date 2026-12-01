import React from "@rbxts/react";
import { Workspace } from "@rbxts/services";
import { useViewportScale } from "./hooks/useAtom";
import { NavigationProvider } from "./navigation/NavigationProvider";
import { setUiViewport } from "./stores/uiStore";
import { RobloxTheme, ThemeProvider } from "./theme/ThemeProvider";

export interface AppRootProps {
  readonly theme?: RobloxTheme;
  readonly displayOrder?: number;
  readonly children?: React.ReactNode;
}

export function AppRoot(props: AppRootProps): React.ReactElement {
  const scale = useViewportScale();

  React.useEffect(() => {
    let viewportConnection: RBXScriptConnection | undefined;

    const bindCamera = (camera: Camera | undefined) => {
      if (viewportConnection) {
        viewportConnection.Disconnect();
        viewportConnection = undefined;
      }
      if (!camera) {
        return;
      }

      const syncViewport = () => {
        const size = camera.ViewportSize;
        setUiViewport(size.X, size.Y);
      };

      syncViewport();
      viewportConnection = camera.GetPropertyChangedSignal("ViewportSize").Connect(syncViewport);
    };

    bindCamera(Workspace.CurrentCamera);
    const cameraConnection = Workspace.GetPropertyChangedSignal("CurrentCamera").Connect(() => {
      bindCamera(Workspace.CurrentCamera);
    });

    return () => {
      cameraConnection.Disconnect();
      if (viewportConnection) {
        viewportConnection.Disconnect();
      }
    };
  }, []);

  return (
    <screengui
      key="NexusAppRoot"
      ResetOnSpawn={false}
      ZIndexBehavior={Enum.ZIndexBehavior.Sibling}
      ScreenInsets={Enum.ScreenInsets.CoreUISafeInsets}
      IgnoreGuiInset={false}
      DisplayOrder={props.displayOrder ?? 10}
    >
      <uiscale key="ViewportScale" Scale={scale} />
      <frame key="SafeAreaRoot" Size={UDim2.fromScale(1, 1)} BackgroundTransparency={1}>
        <ThemeProvider theme={props.theme}>
          <NavigationProvider>{props.children}</NavigationProvider>
        </ThemeProvider>
      </frame>
    </screengui>
  );
}
