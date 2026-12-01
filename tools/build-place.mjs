import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";

// Code-only Rojo sync leaves editable Studio scene instances under the services alone.
const project = JSON.parse(readFileSync("prototype.project.json", "utf8"));
project.tree.Workspace.SurvivorArena = { $path: "assets/studio/SurvivorArena.rbxmx" };
project.tree.StarterPlayer.StarterCharacter = { $path: "assets/studio/StarterCharacter.rbxmx" };
project.tree.Lighting = {
	$properties: {
		Brightness: 3,
		ClockTime: 14.5,
		Ambient: [70 / 255, 70 / 255, 70 / 255],
		OutdoorAmbient: [70 / 255, 70 / 255, 70 / 255],
		GlobalShadows: true,
	},
};
const temporary = ".studio-place.project.json";
writeFileSync(temporary, JSON.stringify(project));
try {
	const result = spawnSync(process.env.NEXUS_ROJO || "rojo",
		["build", temporary, "-o", process.argv[2] || "NexusPrototype.rbxl"], { stdio: "inherit" });
	if (result.error) throw result.error;
	process.exitCode = result.status ?? 1;
} finally {
	rmSync(temporary);
}
