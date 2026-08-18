// src/client/socket/socket.ts
import { io, Socket } from "socket.io-client";

const URL = import.meta.env.VITE_SERVER_URL ?? "http://localhost:3000";

export const socket: Socket = io(URL, {
	autoConnect: false,
});

export function getSessionToken(): string {
	const existing = sessionStorage.getItem("tetris_session_token");
	if (existing) return existing;

	const token = crypto.randomUUID();
	sessionStorage.setItem("tetris_storage_token", token);
	return token;
}
