// src/client/router/index.tsx
import { createBrowserRouter } from "react-router-dom";
import Layout from "../components/Layout";
import Landing from "../pages/Landing";
import Room from "../pages/Room";

const router = createBrowserRouter([
	{
		element: <Layout />,
		children: [
			{ path: "/", element: <Landing /> },
			{ path: "/:room/:playerName", element: <Room /> },
		],
	},
]);

export default router;
