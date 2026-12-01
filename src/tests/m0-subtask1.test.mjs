import assert from "node:assert/strict";
import test from "node:test";
import { getCharacterPresentation } from "../shared/configs/characterPresentationRegistry.ts";
import { ARENA_CONFIG, CAMERA_CONFIG, PLAYER_BASELINE_CONFIG } from "../shared/configs/m0Config.ts";
import {
  clampToArenaXZ,
  computeTopDownCameraPose,
  normalizeMoveIntent,
  smoothFollow,
  stepMovementXZ,
} from "../shared/math/arenaMath.ts";
import { createIntentGate } from "../shared/networking/IntentGate.ts";
import {
  moveIntentEventName,
  moveNetworkConfig,
  readMoveIntent,
} from "../shared/networking/MoveProtocol.ts";
import { EntityRegistry } from "../server/systems/EntityRegistry.ts";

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

test("M0 Subtask 1 baseline configs and presentation registry match spec", () => {
  assert.equal(ARENA_CONFIG.size, 160);
  assert.equal(PLAYER_BASELINE_CONFIG.characterId, "char_rubber_brawler_base");
  assert.equal(PLAYER_BASELINE_CONFIG.maxHp, 200);
  assert.equal(PLAYER_BASELINE_CONFIG.movementSpeed, 16);
  assert.equal(CAMERA_CONFIG.pitchDegrees, 60);

  const presentation = getCharacterPresentation(PLAYER_BASELINE_CONFIG.characterId);
  assert.ok(presentation !== undefined);
  assert.equal(presentation.familyId, "fam_rubber_brawler");
  assert.equal(presentation.rigType, "R6");
  assert.equal(presentation.modelAssetPath, "assets/studio/StarterCharacter.rbxmx");
  assert.equal(presentation.provenance.securityAudited, true);
});

test("arenaMath normalizes move intent, clamps 160x160 arena bounds, and steps movement", () => {
  assert.deepEqual(normalizeMoveIntent(0.05, 0.04, 0.08), { x: 0, z: 0 });
  assert.deepEqual(normalizeMoveIntent(Number.NaN, 1, 0.08), { x: 0, z: 0 });

  const diag = normalizeMoveIntent(1, 1, 0.08);
  const diagMag = Math.hypot(diag.x, diag.z);
  assert.ok(Math.abs(diagMag - 1) < 1e-4);

  const clamped = clampToArenaXZ(120, -95, ARENA_CONFIG.size, ARENA_CONFIG.boundaryPadding);
  assert.deepEqual(clamped, { x: 78, z: -78 });

  const stepped = stepMovementXZ(
    { x: 0, z: 0 },
    { x: 1, z: 0 },
    PLAYER_BASELINE_CONFIG.movementSpeed,
    1,
    ARENA_CONFIG.size,
    ARENA_CONFIG.boundaryPadding,
  );
  assert.deepEqual(stepped, { x: 16, z: 0 });
});

test("computeTopDownCameraPose and smoothFollow produce stable 60-degree top-down camera", () => {
  const pose = computeTopDownCameraPose(
    { x: 10, y: 3, z: -5 },
    CAMERA_CONFIG.pitchDegrees,
    CAMERA_CONFIG.distance,
    CAMERA_CONFIG.heightOffset,
  );
  assert.deepEqual(pose.lookAt, { x: 10, y: 5, z: -5 });
  assert.equal(pose.position.x, 10);
  // sin(60 deg) ~ 0.866025, cos(60 deg) ~ 0.5
  assert.ok(Math.abs(pose.position.y - (5 + 38 * Math.sin(Math.PI / 3))) < 1e-3);
  assert.ok(Math.abs(pose.position.z - (-5 + 38 * Math.cos(Math.PI / 3))) < 1e-3);

  const smoothed = smoothFollow({ x: 0, y: 0, z: 0 }, { x: 10, y: 0, z: 0 }, 0.06, 0.12);
  assert.ok(smoothed.x > 0 && smoothed.x < 10);
  assert.deepEqual(smoothFollow({ x: 1, y: 2, z: 3 }, { x: 10, y: 0, z: 0 }, 0, 0.12), {
    x: 1,
    y: 2,
    z: 3,
  });
});

test("MoveProtocol and IntentGate validate move intents and reject malformed payloads", () => {
  const received = [];
  let now = 0;
  const gate = createIntentGate(
    moveNetworkConfig,
    (_route, raw) => readMoveIntent(raw, wire, moveNetworkConfig),
    (prev, inc) => prev.x === inc.x && prev.z === inc.z,
    () => now,
    {
      [moveIntentEventName]: (_userId, req) => {
        received.push(req.payload);
        return req.payload;
      },
    },
    () => {},
  );

  const okReply = gate.dispatch(
    1,
    moveIntentEventName,
    {
      requestId: "mv_1",
      payload: { x: 0.5, z: -0.5 },
    },
    1,
  );
  assert.equal(okReply.ok, true);
  assert.equal(received.length, 1);

  const invalidCases = [
    { requestId: "", payload: { x: 0, z: 0 } },
    { requestId: "mv_2", payload: { x: 1.5, z: 0 } },
    { requestId: "mv_3", payload: { x: Number.NaN, z: 0 } },
    { requestId: "mv_4", payload: { x: 0, z: Number.POSITIVE_INFINITY } },
    { requestId: "mv_5", payload: { x: 0, z: 0, hp: 999 } },
  ];

  for (const bad of invalidCases) {
    const reply = gate.dispatch(1, moveIntentEventName, bad, 1);
    assert.equal(reply.ok, false);
    assert.equal(reply.code, "INVALID_PAYLOAD");
  }
  assert.equal(received.length, 1);
});

test("EntityRegistry cleanly releases player entity and listeners on despawn", () => {
  const registry = new EntityRegistry();
  const id = registry.register({ ownerId: "1", team: "Player" });
  let calls = 0;
  registry.subscribe(id, "Spawned", () => {
    calls += 1;
  });
  registry.emit(id, "Spawned", { team: "Player" });
  assert.equal(calls, 1);
  assert.equal(registry.getCount(), 1);
  assert.equal(registry.getListenerCount(id), 1);

  assert.equal(registry.unregister(id), true);
  assert.equal(registry.getCount(), 0);
  assert.equal(registry.getListenerCount(id), 0);
});
