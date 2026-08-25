// src/client/pages/Room.tsx
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useGameState, useJoin } from "../game/GameContext";
import Lobby from "./Lobby";
import Game from "./Game";
import { socket } from "../socket/socket";

export default function Room() {
	const { room, playerName } = useParams();
	const join = useJoin();
	const state = useGameState();

	useEffect(() => {
		if (room && playerName) join(room, playerName);
		return () => {
			socket.emit("leave");
		};
	}, [room, playerName]);

	if (!state.joined) return <p>Connecting...</p>;
	if (state.error) return <p>Error: {state.error}</p>;

	return state.started ? <Game /> : <Lobby />;
}
