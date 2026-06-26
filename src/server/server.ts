import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import path from "path";
import { env } from "./config/env.js";

const app = Fastify();

app.get("/", async (req, res) => {
	res.code(200).send({ hello: "world" });
});

app.get("/health", async (req, res) => {
	return { status: "ok" };
});

app.register(fastifyStatic, {
	root: path.join(process.cwd(), "dist/client"),
});

async function start() {
	try {
		await app.listen({ host: env.HOST, port: env.PORT });

		console.log("Server running on ${env.PORT}");
	} catch (err) {
		console.error(err);
		process.exit(1);
	}
}

start();
