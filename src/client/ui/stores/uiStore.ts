import { atom } from "@rbxts/charm";
import {
  ModalRecord,
  dismissTopModalRecord,
  popTopModalRecord,
  pushModalRecord,
  removeModalRecordById,
} from "../navigation/modalStack";
import { ViewportProjection, buildViewportProjection } from "../viewport";

export type ToastTone = "info" | "success" | "danger" | "accent";

export interface ToastRecord {
  readonly id: string;
  readonly message: string;
  readonly tone: ToastTone;
}

export interface UiAccessibilityState {
  readonly reducedMotion: boolean;
}

/**
 * UI-only projection atoms. Never store authoritative combat, cooldown, or currency state here.
 */
export const uiViewportAtom = atom<ViewportProjection>(buildViewportProjection(1920, 1080));
export const uiAccessibilityAtom = atom<UiAccessibilityState>({ reducedMotion: false });
export const uiModalStackAtom = atom<readonly ModalRecord[]>([]);
export const uiToastsAtom = atom<readonly ToastRecord[]>([]);

export function setUiViewport(width: number, height: number): void {
  const projected = buildViewportProjection(width, height);
  const prev = uiViewportAtom();
  if (
    prev.width === projected.width &&
    prev.height === projected.height &&
    prev.scale === projected.scale &&
    prev.formFactor === projected.formFactor
  ) {
    return;
  }
  uiViewportAtom(projected);
}

export function setReducedMotion(enabled: boolean): void {
  if (uiAccessibilityAtom().reducedMotion === enabled) {
    return;
  }
  uiAccessibilityAtom({ reducedMotion: enabled });
}

export function pushUiModal(record: ModalRecord): void {
  uiModalStackAtom((current) => pushModalRecord(current, record));
}

export function popTopUiModal(): ModalRecord | undefined {
  let removed: ModalRecord | undefined;
  uiModalStackAtom((current) => {
    const result = popTopModalRecord(current);
    removed = result.removed;
    return result.nextStack;
  });
  return removed;
}

export function dismissTopUiModal(): ModalRecord | undefined {
  let removed: ModalRecord | undefined;
  uiModalStackAtom((current) => {
    const result = dismissTopModalRecord(current);
    removed = result.removed;
    return result.nextStack;
  });
  return removed;
}

export function removeUiModalById(id: string): ModalRecord | undefined {
  let removed: ModalRecord | undefined;
  uiModalStackAtom((current) => {
    const result = removeModalRecordById(current, id);
    removed = result.removed;
    return result.nextStack;
  });
  return removed;
}

export function clearUiModals(): void {
  uiModalStackAtom([]);
}

export function pushUiToast(toast: ToastRecord): void {
  uiToastsAtom((current) => {
    const updated: ToastRecord[] = [];
    for (const item of current) {
      if (item.id !== toast.id) {
        updated.push(item);
      }
    }
    updated.push(toast);
    return updated;
  });
}

export function dismissUiToast(id: string): void {
  uiToastsAtom((current) => {
    const updated: ToastRecord[] = [];
    let changed = false;
    for (const item of current) {
      if (item.id === id) {
        changed = true;
      } else {
        updated.push(item);
      }
    }
    return changed ? updated : current;
  });
}

export function clearUiToasts(): void {
  uiToastsAtom([]);
}

export function resetUiStore(): void {
  uiViewportAtom(buildViewportProjection(1920, 1080));
  uiAccessibilityAtom({ reducedMotion: false });
  uiModalStackAtom([]);
  uiToastsAtom([]);
}
