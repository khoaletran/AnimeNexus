import { Lifecycle } from "../shared/utils/Lifecycle";
import { exampleService } from "./services/ExampleService";

const lifecycle = new Lifecycle([exampleService]);
game.BindToClose(() => lifecycle.shutdown());
lifecycle.start();
