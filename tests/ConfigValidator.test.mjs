import assert from "node:assert/strict";
import test from "node:test";
import { validateConfig } from "../src/shared/ConfigValidator.ts";

function form(id, nextFormIds = []) {
	return {
		id, nextFormIds, familyId: "fam_test", rarity: "Common", primaryRole: "Fighter",
		maxLevel: 1, skillIds: ["skill_a", "skill_b", "skill_c"], passiveId: "passive_test",
		powerBudget: 1, modelId: "model_test",
	};
}

function edge(fromFormId, toFormId) {
	return {
		id: `edge_${fromFormId}_${toFormId}`, fromFormId, toFormId, unlockRecipeId: "recipe_test",
		minRunLevel: 1, requirements: [{ statId: "stat_test", minimum: 0.30, source: "RUN_BUILD" }],
	};
}

function fixture() {
	return {
		families: [{ id: "fam_test", baseFormId: "form_base" }],
		forms: [form("form_base", ["form_next"]), form("form_next")],
		edges: [edge("form_base", "form_next")], worlds: [], banners: [],
		references: {
			skill: ["skill_a", "skill_b", "skill_c", "skill_d", "skill_e"], passive: ["passive_test"],
			model: ["model_test"], recipe: ["recipe_test"], stat: ["stat_test"], item: [], trial: [],
			enemy: [], modifier: [], hazard: [], boss: [], rewardTable: [], waveProfile: [], bannerGroup: [], currency: [],
		},
	};
}

test("distinct branches may converge on one form", () => {
	const catalog = fixture();
	catalog.forms[0].nextFormIds.push("form_side");
	catalog.forms.push(form("form_side", ["form_next"]));
	catalog.edges.push(edge("form_base", "form_side"), edge("form_side", "form_next"));
	assert.deepEqual(validateConfig(catalog), []);
});

test("duplicate form IDs are visible before indexing", () => {
	const catalog = fixture();
	catalog.forms.push(form("form_next"));
	assert.deepEqual(validateConfig(catalog), [{ code: "DUPLICATE_ID", id: "form_next", detail: "form" }]);
});

test("edge target must resolve to a form", () => {
	const catalog = fixture();
	const broken = edge("form_base", "form_missing");
	catalog.edges.push(broken);
	assert.deepEqual(validateConfig(catalog), [{ code: "INVALID_REFERENCE", id: broken.id, detail: "form: form_missing" }]);
});

for (const [rarity, count] of Object.entries({ Common: 3, Rare: 3, Epic: 4, Legendary: 4, Mythic: 5, Secret: 5 })) {
	test(`${rarity} requires exactly ${count} slots`, () => {
		const catalog = fixture();
		const base = catalog.forms[0];
		base.rarity = rarity;
		base.skillIds = catalog.references.skill.slice(0, count);
		assert.deepEqual(validateConfig(catalog), []);
		base.skillIds.pop();
		assert.deepEqual(validateConfig(catalog), [{ code: "SKILL_SLOT_COUNT", id: base.id, detail: `${rarity}: ${count - 1}` }]);
	});
}

test("a back edge makes a cycle", () => {
	const catalog = fixture();
	catalog.forms[1].nextFormIds.push("form_base");
	catalog.edges.push(edge("form_next", "form_base"));
	assert.deepEqual(validateConfig(catalog), [{ code: "CYCLE", id: "form_next", detail: "form_base" }]);
});

test("a disconnected cycle is both cyclic and unreachable", () => {
	const catalog = fixture();
	catalog.forms.push(form("form_loop", ["form_loop"]));
	catalog.edges.push(edge("form_loop", "form_loop"));
	assert.deepEqual(validateConfig(catalog), [
		{ code: "UNREACHABLE", id: "form_loop", detail: "fam_test" },
		{ code: "CYCLE", id: "form_loop", detail: "form_loop" },
	]);
});

test("an edge cannot connect two family bases", () => {
	const catalog = fixture();
	catalog.families.push({ id: "fam_other", baseFormId: "form_other" });
	catalog.forms.push({ ...form("form_other"), familyId: "fam_other" });
	const cross = edge("form_base", "form_other");
	catalog.edges.push(cross);
	assert.deepEqual(validateConfig(catalog), [{ code: "CROSS_FAMILY", id: cross.id, detail: "form_other" }]);
});

test("the declared successors must match the directed edges", () => {
	const catalog = fixture();
	catalog.forms[0].nextFormIds = [];
	assert.deepEqual(validateConfig(catalog), [{ code: "EDGE_LIST_MISMATCH", id: "form_base", detail: "form_next" }]);
});

test("banner entries use the rarity of each family's declared base", () => {
	const catalog = fixture();
	catalog.forms[0].rarity = "Rare";
	catalog.forms.reverse();
	catalog.references.bannerGroup.push("group_test");
	catalog.references.currency.push("currency_test");
	const entry = { characterId: "fam_test", rarity: "Rare", weight: 1 };
	catalog.banners.push({
		id: "banner_test", groupId: "group_test", currencyId: "currency_test", type: "STANDARD",
		singleCost: 1, multiCost: 1, pool: [entry], pity: { epic: 1, legendary: 1 },
	});
	assert.deepEqual(validateConfig(catalog), []);
	entry.rarity = "Common";
	assert.deepEqual(validateConfig(catalog), [{
		code: "POOL_RARITY_MISMATCH", id: "banner_test", detail: "fam_test: expected Rare, got Common",
	}]);
	catalog.families[0].baseFormId = "form_missing";
	assert.ok(validateConfig(catalog).every(issue => issue.code !== "POOL_RARITY_MISMATCH"));
});

test("world and banner references resolve in the required registry", () => {
	const catalog = fixture();
	Object.assign(catalog.references, {
		enemy: ["enemy_test"], boss: ["boss_test"], waveProfile: ["wave_test"], rewardTable: ["reward_test"],
		bannerGroup: ["group_test"], currency: ["currency_test"],
	});
	catalog.worlds.push({
		id: "world_test", name: "Test", theme: "Test", arenaSize: 1, enemyPool: ["enemy_test"],
		eliteModifiers: [], environmentalHazards: [], bossWaves: [{ wave: 1, bossId: "boss_test" }],
		recommendedRoles: ["Fighter"], rewardTableId: "reward_test", waveProfileId: "wave_test",
	});
	catalog.banners.push({
		id: "banner_test", groupId: "group_test", currencyId: "currency_test", type: "STANDARD",
		singleCost: 1, multiCost: 1, pool: [{ characterId: "fam_test", rarity: "Common", weight: 1 }],
		pity: { epic: 1, legendary: 1 },
	});
	assert.deepEqual(validateConfig(catalog), []);
	catalog.worlds[0].bossWaves[0].bossId = "enemy_test";
	catalog.banners[0].pool[0].characterId = "form_base";
	assert.deepEqual(validateConfig(catalog), [
		{ code: "INVALID_REFERENCE", id: "world_test", detail: "boss: enemy_test" },
		{ code: "INVALID_REFERENCE", id: "banner_test", detail: "family: form_base" },
	]);
});
