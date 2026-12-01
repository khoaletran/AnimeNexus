import assert from "node:assert/strict";
import { test } from "node:test";
import { Lifecycle } from "../shared/utils/Lifecycle.ts";

function component(id, trace, dependencies = []) {
  return {
    id,
    dependencies,
    init: () => trace.push(`init:${id}`),
    start: () => trace.push(`start:${id}`),
    shutdown: () => trace.push(`shutdown:${id}`),
  };
}

test("initializes and starts dependencies once, then cleans them up in reverse order", () => {
  const trace = [];
  const lifecycle = new Lifecycle([
    component("Root", trace, ["IO", "View"]),
    component("View", trace, ["IO"]),
    component("IO", trace),
  ]);

  lifecycle.start();
  lifecycle.start();
  lifecycle.shutdown();
  lifecycle.shutdown();

  assert.deepEqual(trace, [
    "init:IO",
    "init:View",
    "init:Root",
    "start:IO",
    "start:View",
    "start:Root",
    "shutdown:Root",
    "shutdown:View",
    "shutdown:IO",
  ]);
});

test("reports the cycle path before calling any hooks", () => {
  const trace = [];
  assert.throws(
    () => new Lifecycle([component("A", trace, ["B"]), component("B", trace, ["A"])]),
    /Lifecycle dependency cycle: A -> B -> A/,
  );
  assert.deepEqual(trace, []);
});

test("reports missing and duplicate dependencies", () => {
  assert.throws(() => new Lifecycle([{ id: "A", dependencies: ["Missing"] }]), /A -> Missing/);
  assert.throws(
    () => new Lifecycle([{ id: "A" }, { id: "A" }]),
    /Duplicate lifecycle component: A/,
  );
});

test("rolls back partial initialization and preserves startup and cleanup failures", () => {
  const trace = [];
  const lifecycle = new Lifecycle([
    component("Dependency", trace),
    {
      id: "Broken",
      dependencies: ["Dependency"],
      init() {
        throw "init error";
      },
      shutdown() {
        throw "cleanup error";
      },
    },
    component("Skipped", trace),
  ]);

  assert.throws(() => lifecycle.start(), /startup failed: init error\nBroken: cleanup error/);
  lifecycle.shutdown();
  assert.deepEqual(trace, ["init:Dependency", "shutdown:Dependency"]);
});

test("a shutdown requested during startup prevents later hooks and cleans up", () => {
  const trace = [];
  const lifecycle = new Lifecycle([
    { ...component("Stop", trace), init: () => lifecycle.shutdown() },
    component("Skipped", trace),
  ]);

  lifecycle.start();

  assert.deepEqual(trace, ["shutdown:Stop"]);
});

test("a failed start releases components that initialized before any starts ran", () => {
  const trace = [];
  const lifecycle = new Lifecycle([
    {
      ...component("First", trace),
      start() {
        throw "start error";
      },
    },
    component("Second", trace),
  ]);

  assert.throws(() => lifecycle.start(), /startup failed: start error/);
  assert.deepEqual(trace, ["init:First", "init:Second", "shutdown:Second", "shutdown:First"]);
});
