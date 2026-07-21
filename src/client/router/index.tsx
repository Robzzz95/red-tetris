import { createBrowserRouter } from "react-router-dom";
import Landing from "../pages/Landing";
import Lobby from "../pages/Lobby";
import Game from "../pages/Game"; 


const router = createBrowserRouter([
    {
        path: "/",
        element: <Landing />,
    },
    {
        path: "/lobby",
        element: <Lobby />,
    },
    {
        path: "/game",
        element: <Game />,
    },
]);

export default router;