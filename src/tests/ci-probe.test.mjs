import assert from "node:assert/strict";
import { test } from "node:test";

test("S1-B5 intentional CI failure probe", () => {
  assert.fail("Intentional failure to verify the pull-request test gate");
});
