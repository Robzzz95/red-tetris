import { FastifyInstance } from "fastify";

export async function landingRoutes(app: FastifyInstance) {
	app.get("/api/landing", async () => {
		return {
			title: "Red Tetris",
			subtitle: `Server time: ${new Date().toLocaleDateString()}`,
			button: "Play",
		};
	});
}
