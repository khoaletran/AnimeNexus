import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { computeProgressRatio } from "../client/ui/components/progressMath.ts";

const root = new URL("../../", import.meta.url);

test("computeProgressRatio clamps values and guards invalid max or non-finite numbers", () => {
  assert.equal(computeProgressRatio(0, 100), 0);
  assert.equal(computeProgressRatio(50, 100), 0.5);
  assert.equal(computeProgressRatio(150, 100), 1);
  assert.equal(computeProgressRatio(-10, 100), 0);
  assert.equal(computeProgressRatio(10, 0), 0);
  assert.equal(computeProgressRatio(10, -20), 0);
  assert.equal(computeProgressRatio(Number.NaN, 100), 0);
  assert.equal(computeProgressRatio(50, Number.POSITIVE_INFINITY), 0);
});

test("roblox-ts compiled Luau outputs exist for all S1-D2 basic UI components", () => {
  const expectedOutputs = [
    "out/foundation/client/ui/components/init.luau",
    "out/foundation/client/ui/components/progressMath.luau",
    "out/foundation/client/ui/components/Button.luau",
    "out/foundation/client/ui/components/Modal.luau",
    "out/foundation/client/ui/components/ProgressBar.luau",
    "out/foundation/client/ui/components/RarityBorder.luau",
    "out/foundation/client/ui/components/Tooltip.luau",
    "out/foundation/client/ui/components/Toast.luau",
    "out/foundation/client/ui/components/StateView.luau",
    "out/foundation/client/ui/components/Confirmation.luau",
  ];

  for (const relPath of expectedOutputs) {
    assert.ok(existsSync(new URL(relPath, root)), `Missing compiled component: ${relPath}`);
  }
});
