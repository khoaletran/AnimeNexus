import { ReplicatedStorage } from "@rbxts/services";
import {
  networkFolder,
  pingEventName,
  pingQueryName,
  type PingIntent,
  type PingReply,
} from "./Protocol";

export function connectPingClient() {
  const folder = ReplicatedStorage.WaitForChild(networkFolder);
  const event = folder.WaitForChild(pingEventName);
  const query = folder.WaitForChild(pingQueryName);
  assert(event.IsA("RemoteEvent") && query.IsA("RemoteFunction"), "Invalid ping remote classes");
  const outbound = event as RemoteEvent<(request: PingIntent) => void>;
  const inbound = event as RemoteEvent<(reply: PingReply) => void>;
  const invoke = query as RemoteFunction<(request: PingIntent) => PingReply>;
  return {
    send: (request: PingIntent) => outbound.FireServer(request),
    onReply: (listener: (reply: PingReply) => void) => inbound.OnClientEvent.Connect(listener),
    query: (request: PingIntent) => invoke.InvokeServer(request),
  };
}
