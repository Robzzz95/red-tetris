import { Server, Socket } from "socket.io";
import { Game, Move } from "./Game";
import { Player } from "./Player";
import { getSpectrum, getPieceCells } from "./rules";

const games = new Map<string, Game>();
const tickIntervals = new Map<string, NodeJS.Timeout>();
const disconnectTimers = new Map<string, NodeJS.Timeout>();

const TICK_MS = 800;
const RECONNECT_GRACE_MS = 15_000;

function getOrCreateGame(room: string): Game {
	let game = games.get(room);
	if (!game) {
		game = new Game(room);
		games.set(room, game);
	}
	return game;
}

function timerKey(room: string, playerId: string): string {
	return `${room}:${playerId}`;
}

function broadcastState(io: Server, room: string, game: Game): void {
	game.players.forEach((player) => {
		io.to(player.socketId).emit("state", {
			board: player.board,
			pieceCells: player.currentPiece
				? getPieceCells(player.currentPiece)
				: [],
			alive: player.alive,
		});
	});

	const spectrums = game.players.map((p) => ({
		playerId: p.id,
		name: p.name,
		alive: p.alive,
		spectrum: getSpectrum(p.board),
	}));

	io.to(room).emit("spectrums", { hostId: game.hostId, players: spectrums });

	const winner = game.findWinner();
	if (winner) {
		io.to(room).emit("gameOver", {
			winnerId: winner.id,
			winnerName: winner.name,
		});
	}
}

function startTickLoop(io: Server, room: string): void {
	if (tickIntervals.has(room)) return;

	const interval = setInterval(() => {
		const game = games.get(room);
		if (!game || !game.started) {
			clearInterval(interval);
			tickIntervals.delete(room);
			return;
		}

		game.tick();
		broadcastState(io, room, game);

		if (!game.started) {
			clearInterval(interval);
			tickIntervals.delete(room);
		}
	}, TICK_MS);

	tickIntervals.set(room, interval);
}

export function registerGameSocket(io: Server, socket: Socket): void {
	let currentRoom: string | null = null;
	let currentPlayerId: string | null = null;

	socket.on(
		"join",
		({ room, playerName }: { room: string; playerName: string }) => {
			if (!room || !playerName) return;

			const game = getOrCreateGame(room);
			const playerId = playerName; // stable across refreshes, unique per room

			const existingPlayer = game.getPlayer(playerId);

			if (existingPlayer) {
				// reconnect: cancel pending removal, re-attach the new socket
				const key = timerKey(room, playerId);
				const pendingRemoval = disconnectTimers.get(key);
				if (pendingRemoval) {
					clearTimeout(pendingRemoval);
					disconnectTimers.delete(key);
				}
				existingPlayer.updateSocket(socket.id);
			} else {
				if (game.started) {
					socket.emit("joinError", {
						message: "Game already in progress",
					});
					return;
				}
				const player = new Player(playerId, playerName, socket.id);
				game.addPlayer(player);
			}

			currentRoom = room;
			currentPlayerId = playerId;

			socket.join(room);
			socket.emit("joined", {
				room,
				playerId,
				isHost: game.hostId === playerId,
				reconnected: !!existingPlayer,
			});

			broadcastState(io, room, game);
		}
	);

	socket.on("start", () => {
		if (!currentRoom || !currentPlayerId) return;
		const game = games.get(currentRoom);
		if (!game) return;

		if (game.hostId !== currentPlayerId) {
			socket.emit("startError", {
				message: "Only the host can start the game",
			});
			return;
		}

		game.start();
		startTickLoop(io, currentRoom);
		broadcastState(io, currentRoom, game);
	});

	socket.on("move", ({ move }: { move: Move }) => {
		if (!currentRoom || !currentPlayerId) return;
		const game = games.get(currentRoom);
		if (!game) return;

		const player = game.getPlayer(currentPlayerId);
		if (!player) return;

		game.movePiece(player, move);
		broadcastState(io, currentRoom, game);
	});

	socket.on("disconnect", () => {
		if (!currentRoom || !currentPlayerId) return;

		const room = currentRoom;
		const playerId = currentPlayerId;
		const key = timerKey(room, playerId);

		// grace period: only actually remove the player if they
		// haven't reconnected (same room+playerId) by the time this fires
		const timeout = setTimeout(() => {
			disconnectTimers.delete(key);

			const game = games.get(room);
			if (!game) return;

			game.removePlayer(playerId);

			if (game.isEmpty()) {
				games.delete(room);
				const interval = tickIntervals.get(room);
				if (interval) clearInterval(interval);
				tickIntervals.delete(room);
			} else {
				io.to(room).emit("hostChanged", { hostId: game.hostId });
				broadcastState(io, room, game);
			}
		}, RECONNECT_GRACE_MS);

		disconnectTimers.set(key, timeout);
	});
}
