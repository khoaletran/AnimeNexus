import type { CharacterFormConfig, EvolutionEdgeConfig, GachaBanner, Rarity, WorldConfig } from "./types";

const externalKinds = [
	"skill", "passive", "model", "recipe", "stat", "item", "trial", "enemy", "modifier",
	"hazard", "boss", "rewardTable", "waveProfile", "bannerGroup", "currency",
] as const;
type ExternalKind = typeof externalKinds[number];
type IdKind = ExternalKind | "family" | "form" | "edge" | "world" | "banner";

export interface ConfigCatalog {
	readonly families: ReadonlyArray<{ readonly id: string; readonly baseFormId: string }>;
	readonly forms: readonly CharacterFormConfig[];
	readonly edges: readonly EvolutionEdgeConfig[];
	readonly worlds: readonly WorldConfig[];
	readonly banners: readonly GachaBanner[];
	readonly references: Readonly<Record<ExternalKind, readonly string[]>>;
}

export interface ConfigIssue {
	readonly code: "DUPLICATE_ID" | "INVALID_REFERENCE" | "SKILL_SLOT_COUNT" | "CROSS_FAMILY"
		| "EDGE_LIST_MISMATCH" | "CYCLE" | "UNREACHABLE" | "POOL_RARITY_MISMATCH";
	readonly id: string;
	readonly detail: string;
}

const slots: Record<Rarity, number> = { Common: 3, Rare: 3, Epic: 4, Legendary: 4, Mythic: 5, Secret: 5 };

export function validateConfig(catalog: ConfigCatalog): ConfigIssue[] {
	const issues = new Array<ConfigIssue>();
	const kinds = new Map<string, IdKind>();
	const forms = new Map<string, CharacterFormConfig>();
	const outgoing = new Map<string, Set<string>>();

	function report(code: ConfigIssue["code"], id: string, detail: string) {
		issues.push({ code, id, detail });
	}
	function register(kind: IdKind, id: string) {
		if (kinds.has(id)) report("DUPLICATE_ID", id, kind);
		else kinds.set(id, kind);
	}
	function reference(owner: string, kind: IdKind, id: string) {
		if (kinds.get(id) !== kind) report("INVALID_REFERENCE", owner, `${kind}: ${id}`);
	}

	for (const kind of externalKinds) {
		for (const id of catalog.references[kind]) register(kind, id);
	}
	for (const family of catalog.families) register("family", family.id);
	for (const form of catalog.forms) {
		register("form", form.id);
		forms.set(form.id, form);
		outgoing.set(form.id, new Set<string>());
	}
	for (const edge of catalog.edges) register("edge", edge.id);
	for (const world of catalog.worlds) register("world", world.id);
	for (const banner of catalog.banners) register("banner", banner.id);

	for (const edge of catalog.edges) {
		reference(edge.id, "form", edge.fromFormId);
		reference(edge.id, "form", edge.toFormId);
		reference(edge.id, "recipe", edge.unlockRecipeId);
		for (const req of edge.requirements) reference(edge.id, "stat", req.statId);
		if (edge.catalystItemId !== undefined) reference(edge.id, "item", edge.catalystItemId);
		if (edge.trialId !== undefined) reference(edge.id, "trial", edge.trialId);

		const from = forms.get(edge.fromFormId);
		const to = forms.get(edge.toFormId);
		if (from === undefined || to === undefined) continue;
		if (from.familyId !== to.familyId) report("CROSS_FAMILY", edge.id, to.id);
		else outgoing.get(from.id)!.add(to.id);
	}

	for (const form of catalog.forms) {
		reference(form.id, "family", form.familyId);
		reference(form.id, "passive", form.passiveId);
		reference(form.id, "model", form.modelId);
		let count = 0;
		for (const skill of form.skillIds) {
			reference(form.id, "skill", skill);
			count++;
		}
		if (count !== slots[form.rarity]) report("SKILL_SLOT_COUNT", form.id, `${form.rarity}: ${count}`);

		const targets = outgoing.get(form.id)!;
		const listed = new Set(form.nextFormIds);
		for (const id of listed) {
			reference(form.id, "form", id);
			if (!targets.has(id)) report("EDGE_LIST_MISMATCH", form.id, id);
		}
		for (const id of targets) {
			if (!listed.has(id)) report("EDGE_LIST_MISMATCH", form.id, id);
		}
	}

	const visited = new Set<string>();
	const active = new Set<string>();
	function visit(id: string) {
		if (visited.has(id)) return;
		visited.add(id);
		active.add(id);
		for (const target of outgoing.get(id)!) {
			if (active.has(target)) report("CYCLE", id, target);
			else visit(target);
		}
		active.delete(id);
	}
	const baseRarityByFamily = new Map<string, Rarity>();
	for (const family of catalog.families) {
		reference(family.id, "form", family.baseFormId);
		const base = forms.get(family.baseFormId);
		if (base === undefined) continue;
		if (base.familyId !== family.id) report("CROSS_FAMILY", family.id, base.id);
		else {
			baseRarityByFamily.set(family.id, base.rarity);
			visit(base.id);
		}
	}
	for (const form of catalog.forms) {
		if (!visited.has(form.id)) report("UNREACHABLE", form.id, form.familyId);
	}
	// Disconnected components can contain cycles as well.
	for (const form of catalog.forms) visit(form.id);

	for (const world of catalog.worlds) {
		for (const id of world.enemyPool) reference(world.id, "enemy", id);
		for (const id of world.eliteModifiers) reference(world.id, "modifier", id);
		for (const id of world.environmentalHazards) reference(world.id, "hazard", id);
		for (const boss of world.bossWaves) reference(world.id, "boss", boss.bossId);
		reference(world.id, "rewardTable", world.rewardTableId);
		reference(world.id, "waveProfile", world.waveProfileId);
	}
	for (const banner of catalog.banners) {
		reference(banner.id, "bannerGroup", banner.groupId);
		reference(banner.id, "currency", banner.currencyId);
		for (const entry of banner.pool) {
			reference(banner.id, "family", entry.characterId);
			const expected = baseRarityByFamily.get(entry.characterId);
			if (expected !== undefined && entry.rarity !== expected) {
				report("POOL_RARITY_MISMATCH", banner.id, `${entry.characterId}: expected ${expected}, got ${entry.rarity}`);
			}
		}
	}
	return issues;
}
