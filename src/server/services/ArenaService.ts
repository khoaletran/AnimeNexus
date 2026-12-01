import { Lighting, PhysicsService, Workspace } from "@rbxts/services";
import { Cleanup } from "../../shared/Cleanup";
import { createLogger } from "../../shared/Logger";
import { ARENA_CONFIG, COLLISION_GROUPS } from "../../shared/configs/m0Config";
import type { LifecycleComponent } from "../../shared/utils/Lifecycle";

function registerCollisionGroupSafe(name: string): void {
  pcall(() => {
    PhysicsService.RegisterCollisionGroup(name);
  });
}

function setCollidableSafe(groupA: string, groupB: string, collidable: boolean): void {
  pcall(() => {
    PhysicsService.CollisionGroupSetCollidable(groupA, groupB, collidable);
  });
}

function toColor3(rgb: readonly [number, number, number]): Color3 {
  return Color3.fromRGB(rgb[0], rgb[1], rgb[2]);
}

function createWall(
  parent: Instance,
  name: string,
  size: Vector3,
  position: Vector3,
  transparency: number,
  color: Color3,
): Part {
  const wall = new Instance("Part");
  wall.Name = name;
  wall.Anchored = true;
  wall.CanCollide = true;
  wall.TopSurface = Enum.SurfaceType.Smooth;
  wall.BottomSurface = Enum.SurfaceType.Smooth;
  wall.Size = size;
  wall.Position = position;
  wall.Transparency = transparency;
  wall.Color = color;
  wall.Material = Enum.Material.SmoothPlastic;
  wall.CollisionGroup = COLLISION_GROUPS.arenaBoundary;
  wall.Parent = parent;
  return wall;
}

export interface ArenaService extends LifecycleComponent {
  readonly getArenaFolder: () => Folder | undefined;
}

export function createArenaService(): ArenaService {
  const logger = createLogger("ArenaService", ["COLLISION_READY", "ARENA_READY", "SHUTDOWN"]);
  let cleanup: Cleanup | undefined;
  let arenaFolder: Folder | undefined;

  return {
    id: "ArenaService",
    init() {
      registerCollisionGroupSafe(COLLISION_GROUPS.player);
      registerCollisionGroupSafe(COLLISION_GROUPS.enemy);
      registerCollisionGroupSafe(COLLISION_GROUPS.arenaBoundary);

      setCollidableSafe(COLLISION_GROUPS.player, COLLISION_GROUPS.enemy, false);
      setCollidableSafe(COLLISION_GROUPS.player, COLLISION_GROUPS.player, false);
      setCollidableSafe(COLLISION_GROUPS.enemy, COLLISION_GROUPS.enemy, false);
      setCollidableSafe(COLLISION_GROUPS.player, COLLISION_GROUPS.arenaBoundary, true);
      setCollidableSafe(COLLISION_GROUPS.enemy, COLLISION_GROUPS.arenaBoundary, true);

      logger.info("COLLISION_READY");
    },
    start() {
      cleanup = new Cleanup();

      Lighting.ClockTime = 14;
      Lighting.Brightness = 2;
      Lighting.Ambient = Color3.fromRGB(130, 140, 155);

      const folder = new Instance("Folder");
      folder.Name = ARENA_CONFIG.name;
      cleanup.add(folder);
      arenaFolder = folder;

      const existing = Workspace.FindFirstChild("SurvivorArena");
      if (!existing) {
        const floor = new Instance("Part");
        floor.Name = "ArenaFloor";
        floor.Anchored = true;
        floor.CanCollide = true;
        floor.TopSurface = Enum.SurfaceType.Smooth;
        floor.BottomSurface = Enum.SurfaceType.Smooth;
        floor.Size = new Vector3(ARENA_CONFIG.size, ARENA_CONFIG.floorThickness, ARENA_CONFIG.size);
        floor.Position = new Vector3(0, ARENA_CONFIG.floorY - ARENA_CONFIG.floorThickness * 0.5, 0);
        floor.Color = toColor3(ARENA_CONFIG.floorColorRgb);
        floor.Material = Enum.Material.SmoothPlastic;
        floor.Parent = folder;
      }

      const half = ARENA_CONFIG.halfSize;
      const wallY = ARENA_CONFIG.floorY + ARENA_CONFIG.wallHeight * 0.5;
      const wallColor = toColor3(ARENA_CONFIG.wallColorRgb);
      const borderColor = toColor3(ARENA_CONFIG.borderColorRgb);
      const span = ARENA_CONFIG.size + ARENA_CONFIG.wallThickness * 2;
      const offset = half + ARENA_CONFIG.wallThickness * 0.5;

      createWall(
        folder,
        "BoundaryNorth",
        new Vector3(span, ARENA_CONFIG.wallHeight, ARENA_CONFIG.wallThickness),
        new Vector3(0, wallY, -offset),
        0.75,
        wallColor,
      );
      createWall(
        folder,
        "BoundarySouth",
        new Vector3(span, ARENA_CONFIG.wallHeight, ARENA_CONFIG.wallThickness),
        new Vector3(0, wallY, offset),
        0.75,
        wallColor,
      );
      createWall(
        folder,
        "BoundaryWest",
        new Vector3(ARENA_CONFIG.wallThickness, ARENA_CONFIG.wallHeight, ARENA_CONFIG.size),
        new Vector3(-offset, wallY, 0),
        0.75,
        wallColor,
      );
      createWall(
        folder,
        "BoundaryEast",
        new Vector3(ARENA_CONFIG.wallThickness, ARENA_CONFIG.wallHeight, ARENA_CONFIG.size),
        new Vector3(offset, wallY, 0),
        0.75,
        wallColor,
      );

      // Visual perimeter curb for top-down readability without blocking movement.
      const curb = new Instance("Part");
      curb.Name = "ArenaCenterMarker";
      curb.Anchored = true;
      curb.CanCollide = false;
      curb.Size = new Vector3(12, 0.1, 12);
      curb.Position = new Vector3(0, ARENA_CONFIG.floorY + 0.05, 0);
      curb.Color = borderColor;
      curb.Material = Enum.Material.SmoothPlastic;
      curb.Transparency = 0.45;
      curb.Parent = folder;

      folder.Parent = Workspace;
      logger.info("ARENA_READY");
    },
    shutdown() {
      cleanup?.destroy();
      cleanup = undefined;
      arenaFolder = undefined;
      logger.info("SHUTDOWN");
    },
    getArenaFolder: () => arenaFolder,
  };
}
