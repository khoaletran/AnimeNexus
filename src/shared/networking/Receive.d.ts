export function receive<T>(
  handler: (player: Player, raw: unknown, argumentCount: number) => T,
): (player: Player, ...args: unknown[]) => T;
