import assert from "node:assert/strict";
import { test } from "node:test";
import { createLogger, loggerConfig } from "../shared/Logger.ts";

test("each threshold emits only the matching and higher levels with a module tag", () => {
  const levels = ["debug", "info", "warn", "error"];
  for (const threshold of [...levels, "off"]) {
    const lines = [];
    const logger = createLogger("Inventory", ["ready"], threshold, (...entry) => lines.push(entry));
    for (const level of levels) {
      logger[level]("ready");
    }
    const expected = threshold === "off" ? [] : levels.slice(levels.indexOf(threshold));
    assert.deepEqual(
      lines,
      expected.map((level) => [level, `[${level}][Inventory] ready`]),
    );
  }
  assert.equal(loggerConfig.studio, "debug");
  assert.equal(loggerConfig.production, "warn");
});

test("unknown events and extra arguments never reach the sink", () => {
  const lines = [];
  const logger = createLogger("Inventory", ["ready"], "debug", (_, line) => lines.push(line));
  const sampleToken = "synthetic-token-value";
  const samplePlayerData = { playerName: "SyntheticPlayer" };

  logger.error(sampleToken);
  logger.error(samplePlayerData);
  logger.error("toString");
  logger.info("ready", sampleToken, samplePlayerData);

  assert.deepEqual(lines, ["[info][Inventory] ready"]);
});
