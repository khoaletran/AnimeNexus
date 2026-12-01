function isFiniteNumber(value: number): boolean {
  return value - value === 0;
}

/**
 * Computes a clamped [0, 1] progress ratio.
 * Guards non-finite inputs and max <= 0 without Math.* so Node tests and roblox-ts share one helper.
 */
export function computeProgressRatio(value: number, max: number): number {
  if (!isFiniteNumber(value) || !isFiniteNumber(max) || max <= 0) {
    return 0;
  }
  const ratio = value / max;
  if (ratio <= 0) {
    return 0;
  }
  if (ratio >= 1) {
    return 1;
  }
  return ratio;
}
