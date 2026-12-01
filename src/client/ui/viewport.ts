export const REFERENCE_VIEWPORT = {
  width: 1920,
  height: 1080,
} as const;

export type DeviceFormFactor = "mobile" | "tablet" | "desktop";

export interface ViewportProjection {
  readonly width: number;
  readonly height: number;
  readonly scale: number;
  readonly formFactor: DeviceFormFactor;
}

function isPositiveFinite(value: number): boolean {
  return value - value === 0 && value > 0;
}

/**
 * Computes a bounded UIScale factor relative to the 1920x1080 desktop baseline.
 * Kept free of Math.* and Roblox globals so Node tests and roblox-ts execute identically.
 */
export function calculateViewportScale(
  width: number,
  height: number,
  minScale = 0.55,
  maxScale = 1.25,
): number {
  if (!isPositiveFinite(width) || !isPositiveFinite(height)) {
    return 1;
  }

  const ratioX = width / REFERENCE_VIEWPORT.width;
  const ratioY = height / REFERENCE_VIEWPORT.height;
  const rawScale = ratioX < ratioY ? ratioX : ratioY;

  if (rawScale < minScale) {
    return minScale;
  }
  if (rawScale > maxScale) {
    return maxScale;
  }
  return rawScale;
}

export function classifyDeviceFormFactor(width: number, height: number): DeviceFormFactor {
  if (!isPositiveFinite(width) || !isPositiveFinite(height)) {
    return "desktop";
  }

  const shortest = width < height ? width : height;
  if (shortest < 600) {
    return "mobile";
  }
  if (shortest < 900) {
    return "tablet";
  }
  return "desktop";
}

export function buildViewportProjection(width: number, height: number): ViewportProjection {
  const safeWidth = isPositiveFinite(width) ? width : REFERENCE_VIEWPORT.width;
  const safeHeight = isPositiveFinite(height) ? height : REFERENCE_VIEWPORT.height;
  return {
    width: safeWidth,
    height: safeHeight,
    scale: calculateViewportScale(safeWidth, safeHeight),
    formFactor: classifyDeviceFormFactor(safeWidth, safeHeight),
  };
}
