export const ARENA_CONFIG = {
  name: "M0Arena",
  size: 160,
  halfSize: 80,
  floorY: 0,
  floorThickness: 2,
  wallHeight: 12,
  wallThickness: 4,
  boundaryPadding: 2,
  spawnPosition: { x: 0, y: 3.5, z: 0 },
  floorColorRgb: [198, 206, 218] as const,
  borderColorRgb: [120, 134, 152] as const,
  wallColorRgb: [72, 86, 108] as const,
} as const;

export const PLAYER_BASELINE_CONFIG = {
  characterId: "char_rubber_brawler_base",
  familyId: "fam_rubber_brawler",
  formId: "form_rubber_base",
  maxHp: 200,
  movementSpeed: 16,
  hurtboxRadius: 1.4,
  collisionGroup: "Player",
} as const;

export const CAMERA_CONFIG = {
  pitchDegrees: 60,
  yawDegrees: 0,
  distance: 38,
  fieldOfView: 50,
  heightOffset: 2,
  smoothTime: 0.12,
} as const;

export const MOVEMENT_INTENT_CONFIG = {
  deadzone: 0.08,
  sendIntervalSeconds: 0.05,
  directionEpsilon: 0.02,
  keepaliveSeconds: 0.25,
} as const;

export const COLLISION_GROUPS = {
  player: "Player",
  enemy: "Enemy",
  arenaBoundary: "ArenaBoundary",
} as const;

export const ENEMY_BASELINE_CONFIG = {
  pirateGruntId: "enemy_pirate_grunt",
  maxHp: 100,
  contactDamage: 10,
  movementSpeed: 10,
  hitboxRadius: 1.6,
  spawnCost: 1,
  separationRadius: 2.8,
  separationWeight: 1.25,
} as const;

export const CONTACT_DAMAGE_CONFIG = {
  checkRateHz: 20,
  checkIntervalSeconds: 0.05,
  globalIframeSeconds: 0.6,
  playerHurtboxRadius: 1.4,
  enemyHitboxRadius: 1.6,
  maxTotalDamageReduction: 0.75,
} as const;
