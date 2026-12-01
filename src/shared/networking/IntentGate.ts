import type { BucketLimit, GateLimits, Intent, IntentReply, RejectCode } from "./Protocol";

interface Bucket {
  tokens: number;
  updatedAt: number;
}

function charge(bucket: Bucket, limit: BucketLimit, now: number): boolean {
  const elapsed = now > bucket.updatedAt ? now - bucket.updatedAt : 0;
  const refilled = bucket.tokens + elapsed * limit.refillPerSecond;
  if (now > bucket.updatedAt) bucket.updatedAt = now;
  bucket.tokens = refilled > limit.capacity ? limit.capacity : refilled;
  if (bucket.tokens < 1) return false;
  bucket.tokens -= 1;
  return true;
}

interface Receipt<Route, Payload, Result> {
  readonly route: Route;
  readonly payload: Payload;
  reply?: IntentReply<Result>;
  expiresAt: number;
}

interface Session<Route, Payload, Result> {
  all: Bucket;
  routes: Map<Route, Bucket>;
  receipts: Map<string, Receipt<Route, Payload, Result>>;
  receiptCount: number;
  anomalies: Map<string, { since: number; count: number }>;
}

type Handler<Payload, Result> = (userId: number, request: Intent<Payload>) => Result;

export function createIntentGate<Route extends string, Payload, Result>(
  config: GateLimits<Route>,
  read: (route: Route, raw: unknown) => Intent<Payload> | undefined,
  samePayload: (previous: Payload, incoming: Payload) => boolean,
  nowSeconds: () => number,
  handlers: Readonly<Record<Route, Handler<Payload, Result>>>,
  log: (userId: number, route: Route, code: RejectCode, count: number) => void,
) {
  const sessions = new Map<number, Session<Route, Payload, Result>>();

  function dispatch(
    userId: number,
    route: Route,
    raw: unknown,
    argumentCount: number,
  ): IntentReply<Result> {
    const now = nowSeconds();
    let session = sessions.get(userId);
    if (session === undefined) {
      session = {
        all: { tokens: config.player.capacity, updatedAt: now },
        routes: new Map(),
        receipts: new Map(),
        receiptCount: 0,
        anomalies: new Map(),
      };
      sessions.set(userId, session);
    }
    const anomalies = session.anomalies;
    function reject(code: RejectCode, requestId?: string): IntentReply<Result> {
      const key = route + "/" + code;
      let entry = anomalies.get(key);
      if (entry === undefined || now - entry.since >= config.anomalyWindowSeconds) {
        entry = { since: now, count: 0 };
        anomalies.set(key, entry);
      }
      entry.count++;
      if (entry.count === config.anomalyThreshold) log(userId, route, code, entry.count);
      return { ok: false, code, requestId };
    }

    if (!charge(session.all, config.player, now)) return reject("RATE_LIMITED");
    const limit = config.routes[route];
    let bucket = session.routes.get(route);
    if (bucket === undefined) {
      bucket = { tokens: limit.capacity, updatedAt: now };
      session.routes.set(route, bucket);
    }
    if (!charge(bucket, limit, now)) return reject("RATE_LIMITED");
    const request = argumentCount === 1 ? read(route, raw) : undefined;
    if (request === undefined) return reject("INVALID_PAYLOAD");

    const { requestId, payload } = request;
    const previous = session.receipts.get(requestId);
    if (previous !== undefined && (previous.reply === undefined || previous.expiresAt > now)) {
      if (route !== previous.route || !samePayload(previous.payload, payload))
        return reject("REQUEST_CONFLICT", requestId);
      return previous.reply ?? reject("IN_PROGRESS", requestId);
    }
    if (session.receiptCount >= config.maxReceiptsPerPlayer) {
      for (const [id, receipt] of session.receipts) {
        if (receipt.reply !== undefined && receipt.expiresAt <= now) {
          session.receipts.delete(id);
          session.receiptCount--;
        }
      }
      if (session.receiptCount >= config.maxReceiptsPerPlayer)
        return reject("REPLAY_CACHE_FULL", requestId);
    }

    // Reserve before invoking the handler: a concurrent retry must not dispatch twice.
    const receipt: Receipt<Route, Payload, Result> = { route, payload, expiresAt: now };
    if (!session.receipts.has(requestId)) session.receiptCount++;
    session.receipts.set(requestId, receipt);
    let reply: IntentReply<Result>;
    try {
      const result = handlers[route](userId, request);
      reply = { ok: true, requestId, result };
    } catch {
      reply = reject("HANDLER_ERROR", requestId);
    }
    receipt.reply = reply;
    receipt.expiresAt = nowSeconds() + config.replaySeconds;
    return reply;
  }

  return { dispatch, forget: (userId: number) => sessions.delete(userId) };
}
