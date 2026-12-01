import assert from "node:assert/strict";
import { test } from "node:test";
import { EntityEventBus, EntityRegistry } from "../server/systems/EntityRegistry.ts";

test("registration stores ownership, team and state and exposes an independent count", () => {
  const registry = new EntityRegistry();
  const ownerId = registry.register({ team: "players" });
  const childId = registry.register({ team: "players", ownerId });
  const debug = { getCount: () => registry.getCount() };

  assert.equal(debug.getCount(), 2);
  assert.deepEqual(registry.get(childId), {
    id: childId,
    ownerId,
    team: "players",
    lifeState: "Alive",
  });
  assert.equal(registry.setLifeState(childId, "Downed"), true);
  assert.equal(registry.setSpatialMembership(childId, "cell:2:9"), true);
  assert.equal(registry.get(childId).lifeState, "Downed");
  assert.equal(registry.get(childId).spatialKey, "cell:2:9");
  assert.equal(registry.setSpatialMembership(childId), true);
  assert.equal(registry.get(childId).spatialKey, undefined);
  assert.equal(registry.unregister(childId), true);
  assert.equal(registry.unregister(childId), false);
  assert.equal(registry.get(childId), undefined);
  assert.equal(registry.setLifeState(childId, "Dead"), false);
  assert.equal(registry.setSpatialMembership(childId, "cell:0:0"), false);
  assert.equal(debug.getCount(), 1);
  assert.notEqual(registry.register({ team: "players", ownerId }), childId);
});

test("subscriptions are isolated per entity and per event", () => {
  const registry = new EntityRegistry();
  const first = registry.register({ team: "one" });
  const second = registry.register({ team: "two" });
  const observed = [];
  const stop = registry.subscribe(first, "damage", (amount) => observed.push(amount));
  registry.subscribe(first, "heal", () => observed.push("wrong event"));
  registry.subscribe(second, "damage", () => observed.push("wrong entity"));

  registry.emit(first, "damage", 7);
  stop();
  stop();
  registry.emit(first, "damage", 8);

  assert.deepEqual(observed, [7]);
  assert.equal(registry.getListenerCount(first), 1);
  assert.equal(registry.getListenerCount(second), 1);
});

test("unsubscribe during emission skips the removed listener and supports self-unsubscribe", () => {
  const bus = new EntityEventBus();
  const observed = [];
  const stopFirst = bus.subscribe("tick", () => {
    observed.push("first");
    stopFirst();
    stopSecond();
    bus.subscribe("tick", () => observed.push("added"));
  });
  const stopSecond = bus.subscribe("tick", () => observed.push("removed"));
  bus.subscribe("tick", () => observed.push("last"));

  bus.emit("tick", 1);
  bus.emit("tick", 2);

  assert.deepEqual(observed, ["first", "last", "last", "added"]);
  assert.equal(bus.getListenerCount(), 2);
});

test("destroying the entity cancels remaining in-flight delivery and later emissions", () => {
  const registry = new EntityRegistry();
  const id = registry.register({ team: "players" });
  const observed = [];
  registry.subscribe(id, "tick", () => {
    observed.push("destroy");
    assert.equal(registry.unregister(id), true);
  });
  const stopSkipped = registry.subscribe(id, "tick", () => observed.push("skipped"));

  registry.emit(id, "tick", 1);
  registry.emit(id, "tick", 2);
  stopSkipped();

  assert.deepEqual(observed, ["destroy"]);
  assert.equal(
    registry.subscribe(id, "tick", () => {}),
    undefined,
  );
  assert.equal(registry.getListenerCount(id), 0);
});

test("five thousand register and unregister cycles release listeners and invalidate handles", () => {
  const registry = new EntityRegistry();
  const staleHandles = [];
  const staleIds = [];
  let deliveries = 0;

  for (let index = 0; index < 5000; index += 1) {
    const id = registry.register({ team: "stress" });
    staleIds.push(id);
    staleHandles.push(
      registry.subscribe(id, "tick", () => {
        deliveries += 1;
      }),
    );
    registry.emit(id, "tick", index);
    assert.equal(registry.unregister(id), true);
    assert.equal(registry.getListenerCount(id), 0);
  }

  const current = registry.register({ team: "stress" });
  registry.subscribe(current, "tick", () => {
    deliveries += 1;
  });
  for (const id of staleIds) registry.emit(id, "tick", 0);
  for (const stop of staleHandles) stop();
  registry.emit(current, "tick", 1);

  assert.equal(new Set(staleIds).size, 5000);
  assert.equal(registry.getCount(), 1);
  assert.equal(registry.getListenerCount(current), 1);
  assert.equal(deliveries, 5001);
});

test("clearing a bus releases slots and stale disconnects cannot touch a new subscription", () => {
  const bus = new EntityEventBus();
  const prior = bus.subscribe("tick", () => assert.fail("cleared listener ran"));
  bus.clear();
  assert.equal(bus.getListenerCount(), 0);
  let received = 0;
  bus.subscribe("tick", (value) => {
    received = value;
  });
  prior();
  bus.emit("tick", 12);
  assert.equal(received, 12);
  assert.equal(bus.getListenerCount(), 1);
});
