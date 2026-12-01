import React from "@rbxts/react";
import { GuiService, UserInputService } from "@rbxts/services";
import { useModalStack } from "../hooks/useAtom";
import {
  clearUiModals,
  dismissTopUiModal,
  pushUiModal,
  removeUiModalById,
  uiModalStackAtom,
} from "../stores/uiStore";
import { useTheme } from "../theme/ThemeProvider";
import { getTopModalRecord, isDismissKeyName } from "./modalStack";

export interface ModalRenderControls {
  readonly close: () => void;
}

export interface OpenModalOptions {
  readonly id: string;
  readonly title?: string;
  readonly dismissible?: boolean;
  readonly initialFocus?: GuiObject;
  readonly onDismiss?: () => void;
  readonly render: (controls: ModalRenderControls) => React.ReactNode;
}

export interface NavigationContextValue {
  readonly openModal: (options: OpenModalOptions) => void;
  readonly closeModal: (id: string) => void;
  readonly closeTopModal: () => void;
  readonly clearModals: () => void;
}

interface ModalRuntimeMeta {
  readonly render: (controls: ModalRenderControls) => React.ReactNode;
  readonly onDismiss?: () => void;
  readonly restoreFocusTo?: GuiObject;
  readonly initialFocus?: GuiObject;
}

const DEFAULT_NAVIGATION_CONTEXT: NavigationContextValue = {
  openModal: () => {},
  closeModal: () => {},
  closeTopModal: () => {},
  clearModals: () => {},
};

export const NavigationContext = React.createContext<NavigationContextValue>(
  DEFAULT_NAVIGATION_CONTEXT,
);

function restoreFocusSafely(target?: GuiObject): void {
  if (target && target.Parent !== undefined) {
    GuiService.SelectedObject = target;
    return;
  }
  const current = GuiService.SelectedObject;
  if (current && current.Parent === undefined) {
    GuiService.SelectedObject = undefined;
  }
}

export interface NavigationProviderProps {
  readonly children?: React.ReactNode;
}

export function NavigationProvider(props: NavigationProviderProps): React.ReactElement {
  const theme = useTheme();
  const modalStack = useModalStack();
  // Keep functions and GuiObject refs out of Charm atoms because Charm deep-freezes tables.
  const metaMapRef = React.useRef(new Map<string, ModalRuntimeMeta>());

  const closeModal = React.useCallback((id: string) => {
    const removed = removeUiModalById(id);
    const meta = metaMapRef.current.get(id);
    metaMapRef.current.delete(id);
    if (removed && meta) {
      if (meta.onDismiss) {
        meta.onDismiss();
      }
      const nextTop = getTopModalRecord(uiModalStackAtom());
      const nextMeta = nextTop ? metaMapRef.current.get(nextTop.id) : undefined;
      restoreFocusSafely(nextMeta?.initialFocus ?? meta.restoreFocusTo);
    }
  }, []);

  const closeTopModal = React.useCallback(() => {
    const removed = dismissTopUiModal();
    if (!removed) {
      return;
    }
    const meta = metaMapRef.current.get(removed.id);
    metaMapRef.current.delete(removed.id);
    if (meta) {
      if (meta.onDismiss) {
        meta.onDismiss();
      }
      const nextTop = getTopModalRecord(uiModalStackAtom());
      const nextMeta = nextTop ? metaMapRef.current.get(nextTop.id) : undefined;
      restoreFocusSafely(nextMeta?.initialFocus ?? meta.restoreFocusTo);
    }
  }, []);

  const openModal = React.useCallback((options: OpenModalOptions) => {
    const previousFocus = GuiService.SelectedObject;
    metaMapRef.current.set(options.id, {
      render: options.render,
      onDismiss: options.onDismiss,
      restoreFocusTo: previousFocus,
      initialFocus: options.initialFocus,
    });

    pushUiModal({
      id: options.id,
      title: options.title,
      dismissible: options.dismissible ?? true,
    });

    if (options.initialFocus && options.initialFocus.Parent !== undefined) {
      GuiService.SelectedObject = options.initialFocus;
    }
  }, []);

  const clearModals = React.useCallback(() => {
    const top = getTopModalRecord(uiModalStackAtom());
    const topMeta = top ? metaMapRef.current.get(top.id) : undefined;
    metaMapRef.current.clear();
    clearUiModals();
    restoreFocusSafely(topMeta?.restoreFocusTo);
  }, []);

  React.useEffect(() => {
    const connection = UserInputService.InputBegan.Connect((input) => {
      if (!isDismissKeyName(input.KeyCode.Name)) {
        return;
      }
      if (getTopModalRecord(uiModalStackAtom()) !== undefined) {
        closeTopModal();
      }
    });

    const metaMap = metaMapRef.current;
    return () => {
      connection.Disconnect();
      metaMap.clear();
      clearUiModals();
    };
  }, [closeTopModal]);

  const contextValue = React.useMemo<NavigationContextValue>(
    () => ({
      openModal,
      closeModal,
      closeTopModal,
      clearModals,
    }),
    [openModal, closeModal, closeTopModal, clearModals],
  );

  return (
    <NavigationContext.Provider value={contextValue}>
      {props.children}
      {modalStack.map((record, index) => {
        const meta = metaMapRef.current.get(record.id);
        if (!meta) {
          return undefined;
        }
        const zIndex = 100 + index * 10;
        const closeSelf = () => closeModal(record.id);

        return (
          <frame
            key={`ModalLayer_${record.id}`}
            Size={UDim2.fromScale(1, 1)}
            BackgroundTransparency={1}
            ZIndex={zIndex}
          >
            <textbutton
              key="Backdrop"
              Text=""
              AutoButtonColor={false}
              Size={UDim2.fromScale(1, 1)}
              BackgroundColor3={theme.colors.backdrop}
              BackgroundTransparency={0.45}
              BorderSizePixel={0}
              ZIndex={zIndex}
              Event={{
                Activated: () => {
                  if (record.dismissible) {
                    closeSelf();
                  }
                },
              }}
            />
            <frame
              key="ModalHost"
              Size={UDim2.fromScale(1, 1)}
              BackgroundTransparency={1}
              ZIndex={zIndex + 1}
            >
              {meta.render({ close: closeSelf })}
            </frame>
          </frame>
        );
      })}
    </NavigationContext.Provider>
  );
}

export function useNavigation(): NavigationContextValue {
  return React.useContext(NavigationContext);
}
