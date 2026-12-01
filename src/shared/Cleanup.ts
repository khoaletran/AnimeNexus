export type CleanupResource = RBXScriptConnection | Instance | thread | (() => void);

export class Cleanup {
  private readonly resources: CleanupResource[] = [];
  private readonly registered = new Set<CleanupResource>();
  private destroyed = false;

  add<Resource extends CleanupResource>(resource: Resource): Resource {
    if (this.destroyed) {
      error("Cannot add a resource to a destroyed cleanup scope", 2);
    }
    if (!this.registered.has(resource)) {
      this.registered.add(resource);
      this.resources.push(resource);
    }
    return resource;
  }

  // Close the scope before callbacks run. Return the number of failed disposals.
  destroy(): number {
    if (this.destroyed) {
      return 0;
    }
    this.destroyed = true;
    this.registered.clear();

    let failures = 0;
    let resource = this.resources.pop();
    while (resource !== undefined) {
      const current = resource;
      const [ok] = pcall(() => {
        if (typeIs(current, "RBXScriptConnection")) {
          current.Disconnect();
        } else if (typeIs(current, "Instance")) {
          current.Destroy();
        } else if (typeIs(current, "thread")) {
          if (coroutine.status(current) !== "dead") {
            task.cancel(current);
          }
        } else {
          current();
        }
      });

      if (!ok) {
        failures += 1;
      }
      resource = this.resources.pop();
    }
    return failures;
  }
}
