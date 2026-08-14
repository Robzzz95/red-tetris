// src/client/pages/Game.tsx
import { useEffect } from "react";
import { useGameState } from "../game/GameContext";
import { socket } from "../socket/socket";

const KEY_TO_MOVE: Record<string, number> = {
	ArrowLeft: 0,
	ArrowRight: 1,
	ArrowDown: 2,
	ArrowUp: 3,
	" ": 4, // spacebar = HardDrop
};

export default function Game() {
	const state = useGameState();

	useEffect(() => {
		const handler = (e: KeyboardEvent) => {
			const move = KEY_TO_MOVE[e.key];
			if (move !== undefined) {
				e.preventDefault();
				socket.emit("move", { move });
			}
		};
		window.addEventListener("keydown", handler);
		return () => window.removeEventListener("keydown", handler);
	}, []);

	if (!state.board) return <p>Loading board...</p>;

	const isFallingCell = (row: number, col: number): boolean =>
		state.pieceCells.some((cell) => cell.x === col && cell.y === row);

	return (
		<div>
			<div
				style={{
					display: "grid",
					gridTemplateColumns: `repeat(${state.board[0].length}, 24px)`,
					gridTemplateRows: `repeat(${state.board.length}, 24px)`,
					gap: "1px",
					background: "#111",
				}}
			>
				{state.board.map((row, r) =>
					row.map((cellValue, c) => {
						const falling = isFallingCell(r, c);
						return (
							<div
								key={`${r}-${c}`}
								style={{
									background: falling
										? "#4caf50"
										: cellValue === 0
											? "#222"
											: cellValue === 8
												? "#666" // garbage
												: "#2196f3", // locked piece
								}}
							/>
						);
					})
				)}
			</div>

			<h3>Opponents</h3>
			{state.spectrums.map((s) => (
				<div key={s.playerId}>
					<strong>{s.name}</strong> {s.alive ? "" : "(eliminated)"}
					<div style={{ display: "flex", gap: "2px" }}>
						{s.spectrum.map((h, i) => (
							<div
								key={i}
								style={{
									width: 8,
									height: h * 4,
									background: "#888",
								}}
							/>
						))}
					</div>
				</div>
			))}
		</div>
	);
}
