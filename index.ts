import "react-native-gesture-handler";
import { registerRootComponent } from "expo";

import App from "./src/App";
import "./src/services/locationTask";

registerRootComponent(App);
