// src/client/pages/Game.tsx
import { useEffect } from "react";
import { useGameState } from "../game/GameContext";
import { socket } from "../socket/socket";

const GARBAGE_ID = 8;

const KEY_TO_MOVE: Record<string, number> = {
	ArrowLeft: 0,
	ArrowRight: 1,
	ArrowDown: 2,
	ArrowUp: 3,
	" ": 4,
};

const PREVIEW_SHAPES: Record<string, [number, number][]> = {
	I: [
		[0, 1],
		[1, 1],
		[2, 1],
		[3, 1],
	],
	O: [
		[0, 0],
		[1, 0],
		[0, 1],
		[1, 1],
	],
	T: [
		[1, 0],
		[0, 1],
		[1, 1],
		[2, 1],
	],
	J: [
		[0, 0],
		[0, 1],
		[1, 1],
		[2, 1],
	],
	L: [
		[2, 0],
		[0, 1],
		[1, 1],
		[2, 1],
	],
	S: [
		[1, 0],
		[2, 0],
		[0, 1],
		[1, 1],
	],
	Z: [
		[0, 0],
		[1, 0],
		[1, 1],
		[2, 1],
	],
};

function NextPiecePreview({ type }: { type: string | null }) {
	return (
		<div>
			<h4>Next</h4>
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "repeat(4, 20px)",
					gridTemplateRows: "repeat(2, 20px)",
					gap: "1px",
					background: "#111",
					padding: "4px",
				}}
			>
				{Array.from({ length: 8 }, (_, i) => {
					const x = i % 4;
					const y = Math.floor(i / 4);
					const filled = type
						? PREVIEW_SHAPES[type].some(
								([cx, cy]) => cx === x && cy === y
							)
						: false;
					return (
						<div
							key={i}
							style={{ background: filled ? "#2196f3" : "#222" }}
						/>
					);
				})}
			</div>
		</div>
	);
}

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

	if (!state.board) 
		return <p>Loading board...</p>;

	const isFallingCell = (row: number, col: number): boolean =>
		state.pieceCells.some((cell) => cell.x === col && cell.y === row);

	const isGhostCell = (row: number, col: number): boolean =>
		state.ghostCells.some((cell) => cell.x === col && cell.y === row);

	return (
		<div>
			<div
				style={{
					display: "flex",
					gap: "16px",
					alignItems: "flex-start",
				}}
			>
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
							const ghost = isGhostCell(r, c);
							return (
								<div
									key={`${r}-${c}`}
									style={{
										background: falling
											? "#4caf50"
											: ghost
												? "rgba(76, 175, 80, 0.25)"
												: cellValue === 0
													? "#222"
													: cellValue === GARBAGE_ID
														? "#666"
														: "#2196f3",
									}}
								/>
							);
						})
					)}
				</div>

				<NextPiecePreview type={state.nextPieceType} />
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
