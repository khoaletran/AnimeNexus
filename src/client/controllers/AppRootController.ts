import type { LifecycleComponent } from "../../shared/utils/Lifecycle";
import { mountAppRoot } from "../ui";

export function createAppRootController(): LifecycleComponent {
  let dispose: (() => void) | undefined;

  return {
    id: "AppRootController",
    start() {
      dispose = mountAppRoot();
    },
    shutdown() {
      dispose?.();
    },
  };
}
