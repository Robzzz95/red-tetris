import { useParams } from "react-router-dom";
import { useGameState } from "../game/GameContext";
import { socket } from "../socket/socket";

export default function Lobby() {
	const { room } = useParams();
	const state = useGameState();
	const isHost = state.playerId !== null && state.playerId === state.hostId;

	const handleStart = () => {
		socket.emit("start");
	};

	return (
		<div>
			<h2>Room: {room}</h2>

			{state.error && <p style={{ color: "red" }}>{state.error}</p>}

			<h3>Players</h3>
			{state.spectrums.length === 0 ? (
				<p>Waiting for players...</p>
			) : (
				<ul>
					{state.spectrums.map((p) => (
						<li key={p.playerId}>
							{p.name}
							{p.playerId === state.hostId ? " (host)" : ""}
						</li>
					))}
				</ul>
			)}

			{isHost ? (
				<button onClick={handleStart}>Start Game</button>
			) : (
				<p>Waiting for host to start the game...</p>
			)}
		</div>
	);
}
