export interface LifecycleComponent {
  readonly id: string;
  readonly dependencies?: readonly string[];
  init?(): void;
  start?(): void;
  shutdown?(): void;
}

function orderComponents(components: readonly LifecycleComponent[]): LifecycleComponent[] {
  const byId = new Map<string, LifecycleComponent>();
  for (const component of components) {
    if (byId.has(component.id)) throw `Duplicate lifecycle component: ${component.id}`;
    byId.set(component.id, component);
  }

  const order = new Array<LifecycleComponent>();
  const resolved = new Set<string>();
  const path = new Array<string>();

  function visit(id: string) {
    if (resolved.has(id)) return;
    const cycleStart = path.indexOf(id);
    if (cycleStart !== -1) {
      throw `Lifecycle dependency cycle: ${[...path, id].join(" -> ")}`;
    }
    const component = byId.get(id);
    if (component === undefined) {
      throw `Missing lifecycle dependency: ${[...path, id].join(" -> ")}`;
    }

    path.push(id);
    for (const dependency of component.dependencies ?? []) visit(dependency);
    path.pop();
    resolved.add(id);
    order.push(component);
  }

  for (const component of components) visit(component.id);
  return order;
}

export class Lifecycle {
  private readonly order: readonly LifecycleComponent[];
  private readonly entered = new Array<LifecycleComponent>();
  private started = false;
  private starting = false;
  private stopping = false;
  private cleaning = false;

  constructor(components: readonly LifecycleComponent[]) {
    this.order = orderComponents(components);
  }

  start(): void {
    if (this.started || this.stopping) return;
    this.started = true;
    this.starting = true;

    try {
      for (const component of this.order) {
        if (this.stopping) break;
        this.entered.push(component);
        component.init?.();
      }
      for (const component of this.order) {
        if (this.stopping) break;
        component.start?.();
      }
    } catch (failure) {
      this.stopping = true;
      this.starting = false;
      const cleanupFailures = this.cleanup();
      throw `Lifecycle startup failed: ${failure}${cleanupFailures}`;
    }

    this.starting = false;
    if (this.stopping) this.shutdown();
  }

  shutdown(): void {
    this.stopping = true;
    if (this.starting || this.cleaning) return;
    const failures = this.cleanup();
    if (failures !== "") throw `Lifecycle shutdown failed:${failures}`;
  }

  private cleanup(): string {
    this.cleaning = true;
    let failures = "";
    let component = this.entered.pop();
    while (component !== undefined) {
      try {
        component.shutdown?.();
      } catch (failure) {
        failures += `\n${component.id}: ${failure}`;
      }
      component = this.entered.pop();
    }
    this.cleaning = false;
    return failures;
  }
}
