import Fastify from "fastify";
import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import path from "path";
import { env } from "./config/env.js";
import { Server } from "socket.io";
import { registerGameSocket } from "./game/gameSocket";

const app = Fastify();
await app.register(cors, {
	origin: env.CLIENT_URL,
	optionsSuccessStatus: 200,
	methods: ["GET", "POST", "DELETE", "UPDATE", "PUT", "PATCH"],
	preflightContinue: false,
});

import { landingRoutes } from "./routes/landing";
await app.register(landingRoutes);

app.get("/", async (req, res) => {
	res.code(200).send({ hello: "world" });
});

app.register(fastifyStatic, {
	root: path.join(process.cwd(), "dist/client"),
});

const io = new Server(app.server, {
	cors: {
		origin: env.CLIENT_URL,
		methods: ["GET", "POST"],
	},
});

io.on("connection", (socket) => {
	registerGameSocket(io, socket);
});

async function start() {
	try {
		await app.listen({ host: env.HOST, port: env.PORT });

		console.log(`Server running on ${env.PORT}`); //linter issue
	} catch (err) {
		console.error(err);
		process.exit(1);
	}
}

start();
