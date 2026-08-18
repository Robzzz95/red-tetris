import Fastify from "fastify";
import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import fastifyIO from "@wick_studio/fastify-socket.io";
import path from "path";
import { env } from "./config/env.js";
import { registerGameSocket } from "./game/gameSocket";

const app = Fastify();

await app.register(cors, {
	origin: env.CLIENT_URL,
	optionsSuccessStatus: 200,
	methods: ["GET", "POST", "DELETE", "UPDATE", "PUT", "PATCH"],
	preflightContinue: false,
});

await app.register(fastifyIO, {
	cors: {
		origin: env.CLIENT_URL,
		methods: ["GET", "POST"],
	},
});

import { landingRoutes } from "./routes/landing";
await app.register(landingRoutes);

app.get("/", async (req, res) => {
	res.code(200).send({ hello: "world" });
});

app.register(fastifyStatic, {
	root: path.join(process.cwd(), "dist/client"),
});

async function start() {
	try {
		await app.listen({ host: env.HOST, port: env.PORT });

		app.io.on("connection", (socket) => {
			registerGameSocket(app.io, socket);
		});

		console.log(`Server running on ${env.PORT}`);
	} catch (err) {
		console.error(err);
		process.exit(1);
	}
}

start();
