import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const [mode, base, ...extra] = process.argv.slice(2);
let paths = ["src/**/*.{ts,tsx,mjs}"];

if (mode !== undefined) {
  if (mode !== "--changed" || !/^[a-f0-9]{40}$/.test(base ?? "") || extra.length > 0) {
    throw new Error("Usage: npm run format:check [-- --changed <base commit SHA>]");
  }

  paths = execFileSync(
    "git",
    ["diff", "--name-only", "--diff-filter=ACMRT", "-z", base, "HEAD", "--"],
    {
      encoding: "utf8",
    },
  )
    .split("\0")
    .filter(Boolean)
    .map((path) => `./${path}`);
}

if (paths.length === 0) {
  console.log("No changed files to format-check.");
} else {
  const prettier = fileURLToPath(
    new URL("../../node_modules/prettier/bin/prettier.cjs", import.meta.url),
  );
  const result = spawnSync(process.execPath, [prettier, "--check", "--ignore-unknown", ...paths], {
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
