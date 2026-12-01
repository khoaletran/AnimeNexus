import { Getter, subscribe } from "@rbxts/charm";
import React from "@rbxts/react";
import { ModalRecord, getTopModalRecord } from "../navigation/modalStack";
import {
  ToastRecord,
  uiAccessibilityAtom,
  uiModalStackAtom,
  uiToastsAtom,
  uiViewportAtom,
} from "../stores/uiStore";
import { DeviceFormFactor } from "../viewport";

function defaultEquals<T>(current: T, incoming: T): boolean {
  return current === incoming;
}

/**
 * Subscribes a React component to a Charm atom/computed getter with unmount cleanup.
 */
export function useAtom<T>(source: Getter<T>): T {
  const [value, setValue] = React.useState<T>(() => source());

  React.useEffect(() => {
    const latest = source();
    setValue((prev) => (prev === latest ? prev : latest));
    return subscribe(source, (nextValue) => {
      setValue(nextValue);
    });
  }, [source]);

  return value;
}

/**
 * Subscribes only to a derived slice of a Charm atom so unrelated updates do not rerender the component.
 */
export function useAtomSelector<T, R>(
  source: Getter<T>,
  selector: (value: T) => R,
  isEqual: (prev: R, next: R) => boolean = defaultEquals,
): R {
  const selectorRef = React.useRef(selector);
  selectorRef.current = selector;

  const equalsRef = React.useRef(isEqual);
  equalsRef.current = isEqual;

  const [slice, setSlice] = React.useState<R>(() => selector(source()));

  React.useEffect(() => {
    const initialSlice = selectorRef.current(source());
    setSlice((prev) => (equalsRef.current(prev, initialSlice) ? prev : initialSlice));

    return subscribe(source, (nextState) => {
      const nextSlice = selectorRef.current(nextState);
      setSlice((prev) => (equalsRef.current(prev, nextSlice) ? prev : nextSlice));
    });
  }, [source]);

  return slice;
}

export function useViewportScale(): number {
  return useAtomSelector(uiViewportAtom, (viewport) => viewport.scale);
}

export function useDeviceFormFactor(): DeviceFormFactor {
  return useAtomSelector(uiViewportAtom, (viewport) => viewport.formFactor);
}

export function useReducedMotion(): boolean {
  return useAtomSelector(uiAccessibilityAtom, (accessibility) => accessibility.reducedMotion);
}

export function useModalStack(): readonly ModalRecord[] {
  return useAtom(uiModalStackAtom);
}

export function useTopModalId(): string | undefined {
  return useAtomSelector(uiModalStackAtom, (stack) => getTopModalRecord(stack)?.id);
}

export function useToasts(): readonly ToastRecord[] {
  return useAtom(uiToastsAtom);
}
