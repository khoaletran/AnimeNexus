import { Players, RunService, Workspace } from "@rbxts/services";
import { Cleanup } from "../../shared/Cleanup";
import { CAMERA_CONFIG } from "../../shared/configs/m0Config";
import { computeTopDownCameraPose, smoothFollow, type Vec3 } from "../../shared/math/arenaMath";
import type { LifecycleComponent } from "../../shared/utils/Lifecycle";

function toVector3(vec: Vec3): Vector3 {
  return new Vector3(vec.x, vec.y, vec.z);
}

export function createTopDownCameraController(): LifecycleComponent {
  let cleanup: Cleanup | undefined;
  let currentFocus: Vec3 | undefined;

  return {
    id: "TopDownCameraController",
    start() {
      cleanup = new Cleanup();
      const localPlayer = Players.LocalPlayer;

      const camera = Workspace.CurrentCamera;
      if (camera) {
        camera.CameraType = Enum.CameraType.Scriptable;
        camera.FieldOfView = CAMERA_CONFIG.fieldOfView;
      }

      cleanup.add(
        RunService.RenderStepped.Connect((dt) => {
          const activeCamera = Workspace.CurrentCamera;
          if (!activeCamera) return;

          if (activeCamera.CameraType !== Enum.CameraType.Scriptable) {
            activeCamera.CameraType = Enum.CameraType.Scriptable;
          }
          activeCamera.FieldOfView = CAMERA_CONFIG.fieldOfView;

          const character = localPlayer.Character;
          const root = character?.FindFirstChild("HumanoidRootPart");
          if (!root || !root.IsA("BasePart")) return;

          const target: Vec3 = {
            x: root.Position.X,
            y: root.Position.Y,
            z: root.Position.Z,
          };

          if (!currentFocus) {
            currentFocus = target;
          } else {
            currentFocus = smoothFollow(currentFocus, target, dt, CAMERA_CONFIG.smoothTime);
          }

          const pose = computeTopDownCameraPose(
            currentFocus,
            CAMERA_CONFIG.pitchDegrees,
            CAMERA_CONFIG.distance,
            CAMERA_CONFIG.heightOffset,
          );

          activeCamera.CFrame = CFrame.lookAt(toVector3(pose.position), toVector3(pose.lookAt));
        }),
      );
    },
    shutdown() {
      cleanup?.destroy();
      cleanup = undefined;
      currentFocus = undefined;

      const camera = Workspace.CurrentCamera;
      if (camera) {
        camera.CameraType = Enum.CameraType.Custom;
      }
    },
  };
}
