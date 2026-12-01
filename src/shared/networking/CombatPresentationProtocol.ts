export const COMBAT_PRESENTATION_REMOTE_NAME = "CombatPresentationEvent";
export const COMBAT_NETWORK_FOLDER_NAME = "CombatNetwork";

export type CombatPresentationMessage =
  | {
      readonly kind: "PlayerDamaged";
      readonly userId: number;
      readonly entityId: string;
      readonly sourceEnemyId: string;
      readonly amount: number;
      readonly hp: number;
      readonly maxHp: number;
      readonly shield: number;
      readonly iframeSeconds: number;
    }
  | {
      readonly kind: "PlayerDied";
      readonly userId: number;
      readonly entityId: string;
    }
  | {
      readonly kind: "PlayerRespawned";
      readonly userId: number;
      readonly entityId: string;
      readonly hp: number;
      readonly maxHp: number;
      readonly shield: number;
    }
  | {
      readonly kind: "EnemyDamaged";
      readonly entityId: string;
      readonly amount: number;
      readonly hp: number;
      readonly maxHp: number;
    }
  | {
      readonly kind: "EnemyDied";
      readonly entityId: string;
    };
