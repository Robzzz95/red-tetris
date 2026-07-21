import dotenv from "dotenv";

dotenv.config();

export const env = {
	HOST: process.env.SERVER_HOST ?? "0.0.0.0",
	PORT: Number(process.env.SERVER_PORT ?? null),
	CLIENT_URL: process.env.CLIENT_URL,
};
