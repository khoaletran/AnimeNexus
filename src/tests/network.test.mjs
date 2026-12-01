import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { createIntentGate } from "../shared/networking/IntentGate.ts";
import { networkConfig, readPing } from "../shared/networking/Protocol.ts";

const root = new URL("../../", import.meta.url);

const wire = {
  recordWithKeys(value, first, second) {
    return (
      value !== null &&
      typeof value === "object" &&
      Object.getPrototypeOf(value) === Object.prototype &&
      Object.keys(value).every((key) => key === first || key === second)
    );
  },
  isString: (value) => typeof value === "string",
  isNumber: (value) => typeof value === "number",
  byteLength: (value) => Buffer.byteLength(value),
};
const intent = (requestId = "id-a", sequence = 1) => ({ requestId, payload: { sequence } });
const query = "PingQuery";
const event = "PingEvent";

function setup(overrides = {}, handler) {
  const config = { ...networkConfig, ...overrides };
  let now = 0;
  const calls = [];
  const logs = [];
  function ping(user, request) {
    calls.push([user, request]);
    return handler ? handler(request) : { sequence: request.payload.sequence, serverTime: now };
  }
  const gate = createIntentGate(
    config,
    (_route, raw) => readPing(raw, wire, config),
    (a, b) => a.sequence === b.sequence,
    () => now,
    { PingEvent: ping, PingQuery: ping },
    (...fields) => logs.push(fields),
  );
  return {
    send: (raw, route = query, user = 1, arity = 1) => gate.dispatch(user, route, raw, arity),
    advance: (seconds) => {
      now += seconds;
    },
    leave: gate.forget,
    calls,
    logs,
  };
}

test("malformed or non-intent fields never reach the handler", () => {
  const invalid = [
    undefined,
    null,
    "ping",
    [],
    {},
    { requestId: 1, payload: { sequence: 0 } },
    intent(""),
    intent("é".repeat(33)),
    intent("a", "1"),
    intent("a", -1),
    intent("a", 1.5),
    intent("a", NaN),
    intent("a", Infinity),
    intent("a", -Infinity),
    intent("a", networkConfig.maxSequence + 1),
    { requestId: "a", payload: null },
    { requestId: "a", payload: {} },
    { ...intent(), userId: 2 },
    { requestId: "a", payload: { sequence: 1, hp: 5 } },
  ];
  for (const raw of invalid) {
    const fixture = setup();
    assert.equal(fixture.send(raw).code, "INVALID_PAYLOAD");
    assert.equal(fixture.calls.length, 0);
  }
  const fixture = setup();
  assert.equal(fixture.send(intent(), query, 1, 2).code, "INVALID_PAYLOAD");
  assert.ok(fixture.send(intent("é".repeat(32), networkConfig.maxSequence)).ok);
  assert.ok(fixture.send(intent("zero", 0)).ok);
});

test("malformed traffic consumes the route budget; another route and player remain available", () => {
  const fixture = setup({
    routes: { ...networkConfig.routes, PingQuery: { capacity: 1, refillPerSecond: 2 } },
  });
  assert.equal(fixture.send({}).code, "INVALID_PAYLOAD");
  assert.equal(fixture.send(intent()).code, "RATE_LIMITED");
  assert.ok(fixture.send(intent(), event).ok);
  assert.ok(fixture.send(intent(), query, 2).ok);
  fixture.advance(0.5);
  assert.ok(fixture.send(intent("another")).ok);
});

test("aggregate player budget spans both transports", () => {
  const fixture = setup({ player: { capacity: 1, refillPerSecond: 1 } });
  assert.ok(fixture.send(intent(), event).ok);
  assert.equal(fixture.send(intent("other")).code, "RATE_LIMITED");
  assert.ok(fixture.send(intent("other"), query, 2).ok);
});

test("a retry returns the original result after admission; changed payload or route conflicts", () => {
  const fixture = setup();
  const first = fixture.send(intent());
  fixture.advance(1);
  assert.deepEqual(fixture.send(intent()), first);
  assert.equal(fixture.send(intent("id-a", 2)).code, "REQUEST_CONFLICT");
  assert.equal(fixture.send(intent(), event).code, "REQUEST_CONFLICT");
  assert.equal(fixture.calls.length, 1);
  assert.equal(fixture.send(intent(), query, 2).result.serverTime, 1);
});

test("a handler exception returns a cached failure and the next request can succeed", () => {
  const fixture = setup({}, (request) => {
    if (request.payload.sequence === 1) throw new Error("private handler details");
    return { sequence: request.payload.sequence, serverTime: 0 };
  });
  const failure = fixture.send(intent());
  assert.deepEqual(failure, { ok: false, requestId: "id-a", code: "HANDLER_ERROR" });
  assert.deepEqual(fixture.send(intent()), failure);
  assert.ok(fixture.send(intent("next", 2)).ok);
  assert.equal(fixture.calls.length, 2);
});

test("an in-flight request reserves its ID before the handler can re-enter", () => {
  const fixture = setup({}, (request) => {
    assert.equal(fixture.send(request).code, "IN_PROGRESS");
    assert.equal(fixture.send(intent(request.requestId, 2)).code, "REQUEST_CONFLICT");
    return { sequence: request.payload.sequence, serverTime: 0 };
  });
  assert.ok(fixture.send(intent()).ok);
  assert.equal(fixture.calls.length, 1);
});

test("receipt capacity preserves live receipts; expiry and leaving release state", () => {
  const fixture = setup({ maxReceiptsPerPlayer: 1, replaySeconds: 2 });
  const first = fixture.send(intent());
  assert.equal(fixture.send(intent("new")).code, "REPLAY_CACHE_FULL");
  assert.deepEqual(fixture.send(intent()), first);
  fixture.advance(2);
  assert.ok(fixture.send(intent("new")).ok);
  fixture.leave(1);
  assert.ok(fixture.send(intent("new", 2)).ok);
  assert.equal(fixture.calls.length, 3);
});

test("anomaly logs aggregate by player, route and reason, once per threshold window", () => {
  const fixture = setup({ anomalyThreshold: 2, anomalyWindowSeconds: 2 });
  fixture.send({});
  fixture.send({}, query, 2);
  fixture.send({}, event);
  assert.equal(fixture.logs.length, 0);
  fixture.send({});
  fixture.send({});
  assert.deepEqual(fixture.logs, [[1, query, "INVALID_PAYLOAD", 2]]);
  fixture.advance(2);
  fixture.send({});
  fixture.send({});
  assert.equal(fixture.logs.length, 2);
});

test("non-monotonic clock never drains bucket tokens", () => {
  const fixture = setup({
    player: { capacity: 2, refillPerSecond: 1 },
    routes: { ...networkConfig.routes, PingQuery: { capacity: 2, refillPerSecond: 1 } },
  });
  assert.ok(fixture.send(intent("id-1", 1)).ok);
  fixture.advance(-5);
  assert.ok(fixture.send(intent("id-2", 2)).ok);
  assert.equal(fixture.send(intent("id-3", 3)).code, "RATE_LIMITED");
});

test("roblox-ts compiled Luau outputs exist for S1-A2 networking", () => {
  const expectedOutputs = [
    "out/foundation/shared/networking/init.luau",
    "out/foundation/shared/networking/Protocol.luau",
    "out/foundation/shared/networking/IntentGate.luau",
    "out/foundation/shared/networking/Server.luau",
    "out/foundation/shared/networking/Client.luau",
    "out/foundation/shared/networking/Receive.luau",
    "out/foundation/server/Network.server.luau",
  ];

  for (const relPath of expectedOutputs) {
    assert.ok(existsSync(new URL(relPath, root)), `Missing compiled output: ${relPath}`);
  }
});
