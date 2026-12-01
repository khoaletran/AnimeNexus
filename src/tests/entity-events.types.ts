import type { EntityRegistry } from "../server/systems/EntityRegistry";

interface Events {
  damage: { amount: number };
  heal: { hp: number };
}

type Assert<T extends true> = T;
type Emit = EntityRegistry<Events>["emit"];
type EventKey = Parameters<Emit>[1];

export type DamageAcceptsAmount = Assert<
  Emit extends (id: string, event: "damage", payload: { amount: number }) => void ? true : false
>;
export type DamageRejectsHealPayload = Assert<
  Emit extends (id: string, event: "damage", payload: { hp: number }) => void ? false : true
>;
export type RejectsUnknownEvent = Assert<"missing" extends EventKey ? false : true>;
