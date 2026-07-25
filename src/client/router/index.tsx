import { createBrowserRouter } from "react-router-dom";
import Layout from "../components/Layout";
import Landing from "../pages/Landing";
import Lobby from "../pages/Lobby";
import Game from "../pages/Game"; 


const router = createBrowserRouter([{

    element: <Layout />,
    
    children: [
        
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
    ]
    }
]);

export default router;