export interface EnemyPresentationEntry {
  readonly enemyId: string;
  readonly displayName: string;
  readonly templateName: string;
  readonly folderPath: readonly string[];
  readonly spawnCost: number;
  readonly hitboxRadius: number;
  readonly heightOffset: number;
}

export const ENEMY_PRESENTATION_REGISTRY: Readonly<Record<string, EnemyPresentationEntry>> = {
  enemy_pirate_grunt: {
    enemyId: "enemy_pirate_grunt",
    displayName: "Corsair Raider",
    templateName: "enemy_pirate_grunt",
    folderPath: ["Assets", "Enemies"],
    spawnCost: 1,
    hitboxRadius: 1.6,
    heightOffset: 3,
  },
};

export function getEnemyPresentationEntry(enemyId: string): EnemyPresentationEntry | undefined {
  return ENEMY_PRESENTATION_REGISTRY[enemyId];
}
