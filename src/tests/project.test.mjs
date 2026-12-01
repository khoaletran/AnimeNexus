import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../../", import.meta.url);
const project = JSON.parse(readFileSync(new URL("default.project.json", root), "utf8"));

test("the foundation Place maps only the built runtime and npm libraries", () => {
  const { tree } = project;
  const paths = [
    tree.ReplicatedStorage.NexusShared.$path,
    tree.ServerScriptService.NexusServer.$path,
    tree.StarterPlayer.StarterPlayerScripts.NexusClient.$path,
  ];

  assert.equal(tree.$className, "DataModel");
  assert.deepEqual(paths, [
    "out/foundation/shared",
    "out/foundation/server",
    "out/foundation/client",
  ]);
  assert.deepEqual(tree.Workspace, { $ignoreUnknownInstances: true });

  const runtime = tree.ReplicatedStorage.rbxts_include;
  assert.equal(runtime.node_modules["@rbxts"].$path, "node_modules/@rbxts");
  assert.equal(runtime.node_modules["@rbxts-js"].$path, "node_modules/@rbxts-js");

  for (const path of [...paths, runtime.$path]) {
    assert.ok(existsSync(new URL(path, root)), `Missing build output: ${path}`);
  }
});
