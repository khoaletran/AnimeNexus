export type LogLevel = "debug" | "info" | "warn" | "error";
export type LogThreshold = LogLevel | "off";

export const loggerConfig: Readonly<{ studio: LogThreshold; production: LogThreshold }> = {
  studio: "debug",
  production: "warn",
};

const priority: Readonly<Record<LogLevel, number>> = { debug: 0, info: 1, warn: 2, error: 3 };
type LogSink = (level: LogLevel, line: string) => void;

function studioSink(level: LogLevel, line: string) {
  if (level === "warn" || level === "error") {
    warn(line);
  } else {
    print(line);
  }
}

// Declare tags and event codes as source constants. Keep runtime values out of the catalog.
export function createLogger<Event extends string>(
  tag: string,
  eventCodes: readonly Event[],
  threshold = game.GetService("RunService").IsStudio()
    ? loggerConfig.studio
    : loggerConfig.production,
  sink: LogSink = studioSink,
) {
  const allowed = new Set(eventCodes);

  function log(level: LogLevel, event: Event) {
    if (threshold !== "off" && priority[level] >= priority[threshold] && allowed.has(event)) {
      sink(level, `[${level}][${tag}] ${event}`);
    }
  }

  return {
    debug: (event: Event) => log("debug", event),
    info: (event: Event) => log("info", event),
    warn: (event: Event) => log("warn", event),
    error: (event: Event) => log("error", event),
  };
}
