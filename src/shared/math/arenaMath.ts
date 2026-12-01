export interface Vec2XZ {
  readonly x: number;
  readonly z: number;
}

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

const PI_APPROX = 3.141592653589793;

function isFiniteNumber(value: number): boolean {
  return value - value === 0;
}

function sqrtApprox(value: number): number {
  if (!isFiniteNumber(value) || value <= 0) {
    return 0;
  }
  let guess = value > 1 ? value * 0.5 : 1;
  for (let i = 0; i < 8; i += 1) {
    guess = 0.5 * (guess + value / guess);
  }
  return guess;
}

function clampRange(value: number, minValue: number, maxValue: number): number {
  if (value < minValue) {
    return minValue;
  }
  if (value > maxValue) {
    return maxValue;
  }
  return value;
}

function sinDeg(degrees: number): number {
  const rad = (degrees * PI_APPROX) / 180;
  const r2 = rad * rad;
  const r3 = rad * r2;
  const r5 = r3 * r2;
  const r7 = r5 * r2;
  const r9 = r7 * r2;
  return rad - r3 / 6 + r5 / 120 - r7 / 5040 + r9 / 362880;
}

function cosDeg(degrees: number): number {
  const rad = (degrees * PI_APPROX) / 180;
  const r2 = rad * rad;
  const r4 = r2 * r2;
  const r6 = r4 * r2;
  const r8 = r6 * r2;
  return 1 - r2 / 2 + r4 / 24 - r6 / 720 + r8 / 40320;
}

/**
 * Normalizes a movement intent vector on XZ, clamping magnitude <= 1 and zeroing below deadzone.
 */
export function normalizeMoveIntent(x: number, z: number, deadzone = 0.08): Vec2XZ {
  if (!isFiniteNumber(x) || !isFiniteNumber(z)) {
    return { x: 0, z: 0 };
  }
  const magSq = x * x + z * z;
  const safeDeadzone = isFiniteNumber(deadzone) && deadzone >= 0 ? deadzone : 0;
  if (magSq <= 0 || magSq < safeDeadzone * safeDeadzone) {
    return { x: 0, z: 0 };
  }
  if (magSq > 1) {
    const mag = sqrtApprox(magSq);
    if (mag <= 0) {
      return { x: 0, z: 0 };
    }
    return { x: x / mag, z: z / mag };
  }
  return { x, z };
}

export function clampToArenaXZ(x: number, z: number, arenaSize: number, padding: number): Vec2XZ {
  const half = isFiniteNumber(arenaSize) && arenaSize > 0 ? arenaSize * 0.5 : 80;
  const safePad = isFiniteNumber(padding) && padding >= 0 ? padding : 0;
  const limit = half > safePad ? half - safePad : 0;
  const safeX = isFiniteNumber(x) ? x : 0;
  const safeZ = isFiniteNumber(z) ? z : 0;
  return {
    x: clampRange(safeX, -limit, limit),
    z: clampRange(safeZ, -limit, limit),
  };
}

export function stepMovementXZ(
  current: Vec2XZ,
  intent: Vec2XZ,
  speed: number,
  dt: number,
  arenaSize: number,
  padding: number,
): Vec2XZ {
  if (!isFiniteNumber(speed) || speed <= 0 || !isFiniteNumber(dt) || dt <= 0) {
    return clampToArenaXZ(current.x, current.z, arenaSize, padding);
  }
  const dir = normalizeMoveIntent(intent.x, intent.z, 0);
  return clampToArenaXZ(
    current.x + dir.x * speed * dt,
    current.z + dir.z * speed * dt,
    arenaSize,
    padding,
  );
}

export function computeTopDownCameraPose(
  target: Vec3,
  pitchDegrees: number,
  distance: number,
  heightOffset: number,
): { readonly position: Vec3; readonly lookAt: Vec3 } {
  const safePitch = isFiniteNumber(pitchDegrees) ? clampRange(pitchDegrees, 15, 85) : 60;
  const safeDist = isFiniteNumber(distance) && distance > 0 ? distance : 38;
  const safeHeight = isFiniteNumber(heightOffset) ? heightOffset : 0;

  const lookAt: Vec3 = {
    x: isFiniteNumber(target.x) ? target.x : 0,
    y: (isFiniteNumber(target.y) ? target.y : 0) + safeHeight,
    z: isFiniteNumber(target.z) ? target.z : 0,
  };

  const position: Vec3 = {
    x: lookAt.x,
    y: lookAt.y + safeDist * sinDeg(safePitch),
    z: lookAt.z + safeDist * cosDeg(safePitch),
  };

  return { position, lookAt };
}

export function smoothFollow(current: Vec3, target: Vec3, dt: number, smoothTime: number): Vec3 {
  if (!isFiniteNumber(dt) || dt <= 0) {
    return current;
  }
  if (!isFiniteNumber(smoothTime) || smoothTime <= 0) {
    return target;
  }
  const alpha = dt / (dt + smoothTime);
  return {
    x: current.x + (target.x - current.x) * alpha,
    y: current.y + (target.y - current.y) * alpha,
    z: current.z + (target.z - current.z) * alpha,
  };
}
