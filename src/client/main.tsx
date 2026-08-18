import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { GameProvider } from "./game/GameContext";
import "./styles.css";

import router from "./router";

ReactDOM.createRoot(document.getElementById("root")!).render(
	<GameProvider>
		<RouterProvider router={router} />
	</GameProvider>
);
