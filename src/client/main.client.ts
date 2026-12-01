import { Players } from "@rbxts/services";
import { Lifecycle } from "../shared/utils/Lifecycle";
import { createAppRootController } from "./controllers/AppRootController";
import { createCombatFeedbackController } from "./controllers/CombatFeedbackController";
import { createMovementController } from "./controllers/MovementController";
import { createTopDownCameraController } from "./controllers/TopDownCameraController";

const lifecycle = new Lifecycle([
  createAppRootController(),
  createTopDownCameraController(),
  createMovementController(),
  createCombatFeedbackController(),
]);
const localPlayer = Players.LocalPlayer;

function shutdown() {
  removing.Disconnect();
  destroying.Disconnect();
  lifecycle.shutdown();
}

const removing = Players.PlayerRemoving.Connect((player) => {
  if (player === localPlayer) shutdown();
});
const destroying = script.Destroying.Connect(shutdown);

try {
  localPlayer.WaitForChild("PlayerGui");
  lifecycle.start();
} catch (failure) {
  shutdown();
  throw failure;
}
