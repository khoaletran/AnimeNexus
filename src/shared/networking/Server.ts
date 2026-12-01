import { Players, ReplicatedStorage } from "@rbxts/services";
import { createIntentGate } from "./IntentGate";
import {
  networkConfig,
  networkFolder,
  pingEventName,
  pingQueryName,
  readPing,
  type PingIntent,
  type PingReply,
  type WireTypes,
} from "./Protocol";
import { receive } from "./Receive";

const wire: WireTypes = {
  recordWithKeys: (value, first, second): value is Readonly<Record<string, unknown>> => {
    if (!typeIs(value, "table")) return false;
    for (const [key] of pairs(value)) {
      if (key !== first && key !== second) return false;
    }
    return true;
  },
  isString: (value): value is string => typeIs(value, "string"),
  byteLength: (value) => value.size(),
  isNumber: (value): value is number => typeIs(value, "number"),
};

export interface PingServerHandle {
  readonly folder: Folder;
  readonly dispose: () => void;
}

export function startPingServer(): PingServerHandle {
  assert(!ReplicatedStorage.FindFirstChild(networkFolder), "Intent network already registered");
  const ping = (_userId: number, request: PingIntent) => ({
    sequence: request.payload.sequence,
    serverTime: os.clock(),
  });
  const gate = createIntentGate(
    networkConfig,
    (_route, raw) => readPing(raw, wire, networkConfig),
    (previous, incoming) => previous.sequence === incoming.sequence,
    os.clock,
    { PingEvent: ping, PingQuery: ping },
    (userId, route, code, count) =>
      warn(`Intent rejected user=${userId} route=${route} code=${code} count=${count}`),
  );

  const folder = new Instance("Folder");
  folder.Name = networkFolder;
  const event = new Instance("RemoteEvent") as RemoteEvent<(reply: PingReply) => void>;
  event.Name = pingEventName;
  const eventConnection = event.OnServerEvent.Connect(
    receive((player, raw, count) => {
      const reply = gate.dispatch(player.UserId, pingEventName, raw, count);
      if (reply.ok || reply.code !== "RATE_LIMITED") event.FireClient(player, reply);
    }),
  );
  event.Parent = folder;

  const query = new Instance("RemoteFunction");
  query.Name = pingQueryName;
  query.OnServerInvoke = receive((player, raw, count) =>
    gate.dispatch(player.UserId, pingQueryName, raw, count),
  );
  query.Parent = folder;
  const removingConnection = Players.PlayerRemoving.Connect((player) => gate.forget(player.UserId));
  folder.Parent = ReplicatedStorage;

  let disposed = false;
  return {
    folder,
    dispose: () => {
      if (disposed) return;
      disposed = true;
      eventConnection.Disconnect();
      removingConnection.Disconnect();
      query.OnServerInvoke = () => ({ ok: false, code: "HANDLER_ERROR" });
      if (folder.Parent !== undefined) folder.Destroy();
    },
  };
}
