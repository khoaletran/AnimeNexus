export type EntityId = string;
export type EntityLifeState = "Alive" | "Downed" | "Dead";

export interface EntityRegistration {
  readonly ownerId?: EntityId;
  readonly team: string;
}

export interface EntityRecord extends EntityRegistration {
  readonly id: EntityId;
  readonly lifeState: EntityLifeState;
  readonly spatialKey?: string;
}

interface Listener<Payload> {
  invoke?: (payload: Payload) => void;
}

interface ListenerBucket<Payload> {
  listeners: Listener<Payload>[];
}

export class EntityEventBus<Events extends object> {
  private readonly events = new Map<keyof Events, ListenerBucket<Events[keyof Events]>>();
  private count = 0;

  subscribe<K extends keyof Events>(event: K, callback: (payload: Events[K]) => void): () => void {
    let bucket = this.events.get(event);
    if (bucket === undefined) {
      bucket = { listeners: [] };
      this.events.set(event, bucket);
    }

    const activeBucket = bucket;
    const listener: Listener<Events[keyof Events]> = {
      invoke: (payload) => callback(payload as Events[K]),
    };
    activeBucket.listeners.push(listener);
    this.count += 1;

    return () => {
      if (listener.invoke === undefined) return;
      listener.invoke = undefined;
      activeBucket.listeners = activeBucket.listeners.filter((entry) => entry !== listener);
      this.count -= 1;
      if (activeBucket.listeners[0] === undefined) this.events.delete(event);
    };
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    const bucket = this.events.get(event);
    if (bucket === undefined) return;

    const snapshot = [...bucket.listeners];
    for (const listener of snapshot) listener.invoke?.(payload);
  }

  clear(): void {
    for (const [, bucket] of this.events) {
      for (const listener of bucket.listeners) listener.invoke = undefined;
      bucket.listeners = [];
    }
    this.events.clear();
    this.count = 0;
  }

  getListenerCount(): number {
    return this.count;
  }
}

interface RegistryEntry<Events extends object> {
  record: EntityRecord;
  readonly events: EntityEventBus<Events>;
}

export class EntityRegistry<Events extends object> {
  private readonly entries = new Map<EntityId, RegistryEntry<Events>>();
  private nextId = 0;
  private count = 0;

  register(registration: EntityRegistration): EntityId {
    this.nextId += 1;
    const id = `entity:${this.nextId}`;
    this.entries.set(id, {
      record: { id, ownerId: registration.ownerId, team: registration.team, lifeState: "Alive" },
      events: new EntityEventBus<Events>(),
    });
    this.count += 1;
    return id;
  }

  unregister(id: EntityId): boolean {
    const entry = this.entries.get(id);
    if (entry === undefined) return false;

    this.entries.delete(id);
    this.count -= 1;
    entry.events.clear();
    return true;
  }

  get(id: EntityId): EntityRecord | undefined {
    const entry = this.entries.get(id);
    if (entry !== undefined) return { ...entry.record };
  }

  getCount(): number {
    return this.count;
  }

  setLifeState(id: EntityId, lifeState: EntityLifeState): boolean {
    const entry = this.entries.get(id);
    if (entry === undefined) return false;
    entry.record = { ...entry.record, lifeState };
    return true;
  }

  setSpatialMembership(id: EntityId, spatialKey?: string): boolean {
    const entry = this.entries.get(id);
    if (entry === undefined) return false;
    entry.record = { ...entry.record, spatialKey };
    return true;
  }

  subscribe<K extends keyof Events>(
    id: EntityId,
    event: K,
    callback: (payload: Events[K]) => void,
  ): (() => void) | undefined {
    return this.entries.get(id)?.events.subscribe(event, callback);
  }

  emit<K extends keyof Events>(id: EntityId, event: K, payload: Events[K]): void {
    this.entries.get(id)?.events.emit(event, payload);
  }

  getListenerCount(id: EntityId): number {
    return this.entries.get(id)?.events.getListenerCount() ?? 0;
  }
}
