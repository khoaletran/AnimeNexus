export const pingEventName = "PingEvent";
export const pingQueryName = "PingQuery";
export type PingRoute = typeof pingEventName | typeof pingQueryName;

export interface Intent<Payload> {
  readonly requestId: string;
  readonly payload: Payload;
}

export interface PingPayload {
  readonly sequence: number;
}
export interface PingReceipt {
  readonly sequence: number;
  readonly serverTime: number;
}
export type PingIntent = Intent<PingPayload>;
export type PingReply = IntentReply<PingReceipt>;

export type RejectCode =
  | "INVALID_PAYLOAD"
  | "RATE_LIMITED"
  | "REQUEST_CONFLICT"
  | "IN_PROGRESS"
  | "REPLAY_CACHE_FULL"
  | "HANDLER_ERROR";

export type IntentReply<Result> =
  | { readonly ok: true; readonly requestId: string; readonly result: Result }
  | { readonly ok: false; readonly requestId?: string; readonly code: RejectCode };

export interface BucketLimit {
  readonly capacity: number;
  readonly refillPerSecond: number;
}

export interface GateLimits<Route extends string> {
  readonly player: BucketLimit;
  readonly routes: Readonly<Record<Route, BucketLimit>>;
  readonly replaySeconds: number;
  readonly maxReceiptsPerPlayer: number;
  readonly anomalyWindowSeconds: number;
  readonly anomalyThreshold: number;
}

export interface NetworkConfig extends GateLimits<PingRoute> {
  readonly maxRequestIdBytes: number;
  readonly maxSequence: number;
}

export const networkFolder = "IntentNetwork";
export const networkConfig: NetworkConfig = {
  player: { capacity: 16, refillPerSecond: 8 },
  routes: {
    PingEvent: { capacity: 8, refillPerSecond: 4 },
    PingQuery: { capacity: 4, refillPerSecond: 2 },
  },
  maxRequestIdBytes: 64,
  maxSequence: 2147483647,
  replaySeconds: 30,
  maxReceiptsPerPlayer: 256,
  anomalyWindowSeconds: 10,
  anomalyThreshold: 3,
};

export interface WireTypes {
  readonly recordWithKeys: (
    value: unknown,
    first: string,
    second?: string,
  ) => value is Readonly<Record<string, unknown>>;
  readonly isString: (value: unknown) => value is string;
  readonly byteLength: (value: string) => number;
  readonly isNumber: (value: unknown) => value is number;
}

export function readPing(
  raw: unknown,
  wire: WireTypes,
  config: NetworkConfig,
): PingIntent | undefined {
  if (!wire.recordWithKeys(raw, "requestId", "payload")) return undefined;
  const { requestId, payload } = raw;
  if (
    !wire.isString(requestId) ||
    requestId === "" ||
    wire.byteLength(requestId) > config.maxRequestIdBytes
  )
    return undefined;
  if (!wire.recordWithKeys(payload, "sequence")) return undefined;
  const sequence = payload.sequence;
  if (
    !wire.isNumber(sequence) ||
    !(sequence >= 0 && sequence <= config.maxSequence) ||
    sequence % 1 !== 0
  )
    return undefined;
  return { requestId, payload: { sequence } };
}
