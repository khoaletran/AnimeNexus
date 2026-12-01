import type { GateLimits, Intent, IntentReply, WireTypes } from "./Protocol";

export const moveIntentEventName = "MoveIntentEvent";
export type MoveRoute = typeof moveIntentEventName;

export interface MovePayload {
  readonly x: number;
  readonly z: number;
}

export interface MoveReceipt {
  readonly x: number;
  readonly z: number;
}

export type MoveIntent = Intent<MovePayload>;
export type MoveReply = IntentReply<MoveReceipt>;

export interface MoveNetworkConfig extends GateLimits<MoveRoute> {
  readonly maxRequestIdBytes: number;
}

export const moveNetworkConfig: MoveNetworkConfig = {
  player: { capacity: 40, refillPerSecond: 25 },
  routes: {
    MoveIntentEvent: { capacity: 30, refillPerSecond: 25 },
  },
  maxRequestIdBytes: 64,
  replaySeconds: 2,
  maxReceiptsPerPlayer: 64,
  anomalyWindowSeconds: 10,
  anomalyThreshold: 5,
};

export function readMoveIntent(
  raw: unknown,
  wire: WireTypes,
  config: MoveNetworkConfig,
): MoveIntent | undefined {
  if (!wire.recordWithKeys(raw, "requestId", "payload")) return undefined;
  const { requestId, payload } = raw;
  if (
    !wire.isString(requestId) ||
    requestId === "" ||
    wire.byteLength(requestId) > config.maxRequestIdBytes
  ) {
    return undefined;
  }
  if (!wire.recordWithKeys(payload, "x", "z")) return undefined;
  const x = payload.x;
  const z = payload.z;
  if (!wire.isNumber(x) || !wire.isNumber(z) || !(x >= -1 && x <= 1) || !(z >= -1 && z <= 1)) {
    return undefined;
  }
  return { requestId, payload: { x, z } };
}
