export type Rarity = "Common" | "Rare" | "Epic" | "Legendary" | "Mythic" | "Secret";

export type Role =
	| "Fighter" | "Assassin" | "Marksman" | "Mage"
	| "Tank" | "Guardian"
	| "Healer" | "Buffer" | "Debuffer" | "Economist"
	| "Summoner" | "Controller";

export interface CharacterFormConfig {
	readonly id: string;
	readonly familyId: string;
	readonly rarity: Rarity;
	readonly primaryRole: Role;
	readonly secondaryRole?: Role;
	readonly maxLevel: number;
	readonly skillIds: readonly string[];
	readonly passiveId: string;
	readonly powerBudget: number;
	readonly nextFormIds: readonly string[];
	readonly modelId: string;
}

export interface EvolutionRequirement {
	readonly statId: string;
	readonly minimum: number;
	readonly source: "RUN_BUILD";
}

export interface EvolutionEdgeConfig {
	readonly id: string;
	readonly fromFormId: string;
	readonly toFormId: string;
	readonly unlockRecipeId: string;
	readonly minRunLevel: number;
	readonly requirements: readonly EvolutionRequirement[];
	readonly catalystItemId?: string;
	readonly trialId?: string;
}

export interface RunEvolutionState {
	readonly familyId: string;
	readonly currentFormId: string;
	readonly unlockedFormIdsSnapshot: readonly string[];
	readonly trackedFormId?: string;
	readonly path: readonly string[];
	readonly revision: number;
}

export interface WorldConfig {
	readonly id: string;
	readonly name: string;
	readonly theme: string;
	readonly arenaSize: number;
	readonly enemyPool: readonly string[];
	readonly eliteModifiers: readonly string[];
	readonly environmentalHazards: readonly string[];
	readonly bossWaves: ReadonlyArray<{ readonly wave: number; readonly bossId: string }>;
	readonly recommendedRoles: readonly Role[];
	readonly rewardTableId: string;
	readonly waveProfileId: string;
}

export interface GachaBanner {
	readonly id: string;
	readonly groupId: string;
	readonly type: "STANDARD" | "WORLD" | "FEATURED";
	readonly currencyId: string;
	readonly singleCost: number;
	readonly multiCost: number;
	readonly startsAt?: number;
	readonly endsAt?: number;
	readonly pool: ReadonlyArray<{ readonly characterId: string; readonly rarity: Rarity; readonly weight: number }>;
	readonly pity: { readonly epic: number; readonly legendary: number };
}
