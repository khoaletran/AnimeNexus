export interface DamageCalculationInput {
  readonly baseDamage: number;
  readonly flatBonus?: number;
  readonly skillRatio?: number;
  readonly applicableBonusSum?: number;
  readonly isCrit?: boolean;
  readonly critMultiplier?: number;
  readonly vulnerabilityMultiplier?: number;
  readonly elementFactor?: number;
  readonly armor?: number;
  readonly extraDamageReduction?: number;
  readonly maxTotalDamageReduction?: number;
  readonly isInvulnerable?: boolean;
}

export interface VitalsSnapshot {
  readonly hp: number;
  readonly maxHp: number;
  readonly shield: number;
  readonly alive: boolean;
}

export interface VitalsDamageResult {
  readonly hp: number;
  readonly maxHp: number;
  readonly shield: number;
  readonly alive: boolean;
  readonly shieldAbsorbed: number;
  readonly hpLost: number;
  readonly totalApplied: number;
}

const DEFAULT_MAX_TOTAL_DR = 0.75;

function clampUnit(value: number, upper: number): number {
  if (value <= 0) {
    return 0;
  }
  return value > upper ? upper : value;
}

export function computeArmorDamageReduction(armor: number): number {
  if (armor <= 0) {
    return 0;
  }
  const reduction = armor / (armor + 100);
  return reduction > DEFAULT_MAX_TOTAL_DR ? DEFAULT_MAX_TOTAL_DR : reduction;
}

export function calculateDamage(input: DamageCalculationInput): number {
  if (input.isInvulnerable) {
    return 0;
  }

  const basePlusFlat = input.baseDamage + (input.flatBonus ?? 0);
  const skillRatio = input.skillRatio ?? 1;
  const bonusMultiplier = 1 + (input.applicableBonusSum ?? 0);
  const critMultiplier = input.isCrit ? (input.critMultiplier ?? 1.5) : 1;
  const vulnerabilityMultiplier = input.vulnerabilityMultiplier ?? 1;
  const elementFactor = input.elementFactor ?? 1;

  const rawDamage =
    basePlusFlat *
    skillRatio *
    bonusMultiplier *
    critMultiplier *
    vulnerabilityMultiplier *
    elementFactor;

  if (rawDamage <= 0) {
    return 0;
  }

  const armorDr = computeArmorDamageReduction(input.armor ?? 0);
  const drCap = input.maxTotalDamageReduction ?? DEFAULT_MAX_TOTAL_DR;
  const totalDr = clampUnit(armorDr + (input.extraDamageReduction ?? 0), drCap);
  const finalDamage = rawDamage * (1 - totalDr);

  return finalDamage > 0 ? finalDamage : 0;
}

export function applyDamageToVitals(vitals: VitalsSnapshot, damage: number): VitalsDamageResult {
  const isCurrentlyAlive = vitals.alive && vitals.hp > 0;
  if (!isCurrentlyAlive || damage <= 0) {
    return {
      hp: vitals.hp,
      maxHp: vitals.maxHp,
      shield: vitals.shield,
      alive: isCurrentlyAlive,
      shieldAbsorbed: 0,
      hpLost: 0,
      totalApplied: 0,
    };
  }

  const positiveShield = vitals.shield > 0 ? vitals.shield : 0;
  const shieldAbsorbed = damage < positiveShield ? damage : positiveShield;
  const updatedShield = positiveShield - shieldAbsorbed;
  const remainingDamage = damage - shieldAbsorbed;

  const hpLost = remainingDamage < vitals.hp ? remainingDamage : vitals.hp;
  const updatedHp = vitals.hp - hpLost;
  const updatedAlive = updatedHp > 0;

  return {
    hp: updatedHp,
    maxHp: vitals.maxHp,
    shield: updatedShield,
    alive: updatedAlive,
    shieldAbsorbed,
    hpLost,
    totalApplied: shieldAbsorbed + hpLost,
  };
}
