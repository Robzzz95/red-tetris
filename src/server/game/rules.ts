import { Piece, type PieceType, type Rotation } from "./Piece";

export const PIECES: Record<PieceType, number[][]> = {
	I: [
		[0, 0, 0, 0],
		[1, 1, 1, 1],
		[0, 0, 0, 0],
		[0, 0, 0, 0],
	],

	O: [
		[1, 1],
		[1, 1],
	],

	T: [
		[0, 1, 0],
		[1, 1, 1],
		[0, 0, 0],
	],

	J: [
		[1, 0, 0],
		[1, 1, 1],
		[0, 0, 0],
	],

	L: [
		[0, 0, 1],
		[1, 1, 1],
		[0, 0, 0],
	],

	S: [
		[0, 1, 1],
		[1, 1, 0],
		[0, 0, 0],
	],

	Z: [
		[1, 1, 0],
		[0, 1, 1],
		[0, 0, 0],
	],
};

const TYPE_TO_ID: Record<PieceType, number> = {
	I: 1,
	O: 2,
	T: 3,
	J: 4,
	L: 5,
	S: 6,
	Z: 7,
};

export const GARBAGE_ID = 8;
type KickTransition = "0>1" | "1>2" | "2>3" | "3>0";

const I_KICKS: Record<KickTransition, [number, number][]> = {
	"0>1": [
		[0, 0],
		[-2, 0],
		[1, 0],
		[-2, -1],
		[1, 2],
	],
	"1>2": [
		[0, 0],
		[-1, 0],
		[2, 0],
		[-1, 2],
		[2, -1],
	],
	"2>3": [
		[0, 0],
		[2, 0],
		[-1, 0],
		[2, 1],
		[-1, -2],
	],
	"3>0": [
		[0, 0],
		[1, 0],
		[-2, 0],
		[1, -2],
		[-2, 1],
	],
};

const JLSTZ_KICKS: Record<KickTransition, [number, number][]> = {
	"0>1": [
		[0, 0],
		[-1, 0],
		[-1, 1],
		[0, -2],
		[-1, -2],
	],

	"1>2": [
		[0, 0],
		[1, 0],
		[1, -1],
		[0, 2],
		[1, 2],
	],

	"2>3": [
		[0, 0],
		[1, 0],
		[1, 1],
		[0, -2],
		[1, -2],
	],

	"3>0": [
		[0, 0],
		[-1, 0],
		[-1, -1],
		[0, 2],
		[-1, 2],
	],
};

export function tryRotateClockwise(board: number[][], piece: Piece): boolean {
	if (piece.type === "O") {
		return true;
	}

	const oldRotation = piece.rotation;
	const oldX = piece.x;
	const oldY = piece.y;
	const newRotation = ((oldRotation + 1) % 4) as Rotation;

	piece.setRotation(newRotation);

	if (canPlace(board, piece)) {
		return true;
	}

	piece.setPosition(oldX, oldY);

	const key = `${oldRotation}>${newRotation}` as KickTransition;
	const kicks = piece.type === "I" ? I_KICKS[key] : JLSTZ_KICKS[key];

	for (const [dx, dy] of kicks) {
		piece.setPosition(oldX + dx, oldY - dy);
		if (canPlace(board, piece)) {
			return true;
		}
	}

	piece.setRotation(oldRotation);
	piece.setPosition(oldX, oldY);
	return false;
}

export function rotateClockwise(shape: number[][]): number[][] {
	const rows = shape.length;
	const cols = shape[0].length;

	const rotated = Array.from({ length: cols }, () => Array(rows).fill(0));

	for (let row = 0; row < rows; row++) {
		for (let col = 0; col < cols; col++) {
			rotated[col][rows - 1 - row] = shape[row][col];
		}
	}

	return rotated;
}

export function getShape(piece: Piece): number[][] {
	let shape = PIECES[piece.type].map((row) => [...row]);

	for (let i = 0; i < piece.rotation; i++) {
		shape = rotateClockwise(shape);
	}

	return shape;
}

export function canPlace(board: number[][], piece: Piece): boolean {
	const shape = getShape(piece);

	for (let row = 0; row < shape.length; row++) {
		for (let col = 0; col < shape[row].length; col++) {
			// empty cell, ignore it
			if (shape[row][col] === 0) {
				continue;
			}

			const boardX = piece.x + col;
			const boardY = piece.y + row;

			// outside left/right/bottom boundaries
			if (
				boardX < 0 ||
				boardX >= board[0].length ||
				boardY < 0 ||
				boardY >= board.length
			) {
				return false;
			}

			// collision with existing block
			if (board[boardY][boardX] !== 0) {
				return false;
			}
		}
	}

	return true;
}

export function applyPieceToBoard(board: number[][], piece: Piece): number[][] {
	const shape = getShape(piece);
	const newBoard = board.map((row) => [...row]);

	for (let row = 0; row < shape.length; row++) {
		for (let col = 0; col < shape[row].length; col++) {
			if (shape[row][col] === 0) continue;
			const boardY = piece.y + row;
			const boardX = piece.x + col;
			if (
				boardY >= 0 &&
				boardY < newBoard.length &&
				boardX >= 0 &&
				boardX < newBoard[0].length
			) {
				newBoard[boardY][boardX] = TYPE_TO_ID[piece.type];
			}
		}
	}
	return newBoard;
}

export function clearLines(board: number[][]): {
	board: number[][];
	cleared: number;
} {
	const width = board[0].length;
	const remaining: number[][] = [];
	let cleared = 0;

	for (const row of board) {
		const isFull = row.every((cell) => cell !== 0);
		const isGarbageRow = row.includes(GARBAGE_ID);

		if (isFull && !isGarbageRow) {
			cleared++;
		} else {
			remaining.push(row);
		}
	}

	const newRows = Array.from({ length: cleared }, () => Array(width).fill(0));
	return { board: [...newRows, ...remaining], cleared };
}

export function getSpectrum(board: number[][]): number[] {
	const width = board[0].length;
	const heights = new Array(width).fill(0);
	for (let col = 0; col < width; col++) {
		for (let row = 0; row < board.length; row++) {
			if (board[row][col] !== 0) {
				heights[col] = board.length - row;
				break;
			}
		}
	}
	return heights;
}

export function generateBag(): PieceType[] {
	const bag: PieceType[] = ["I", "O", "T", "J", "L", "S", "Z"];
	for (let i = bag.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[bag[i], bag[j]] = [bag[j], bag[i]];
	}
	return bag;
}

export function isGameOver(board: number[][], piece: Piece): boolean {
	return !canPlace(board, piece);
}

export function addPenaltyLines(board: number[][], count: number): number[][] {
	if (count <= 0) return board;
	count = Math.min(count, board.length);
	const width = board[0].length;
	const newRows = Array.from({ length: count }, () => {
		const gapCol = Math.floor(Math.random() * width);
		const row = Array(width).fill(GARBAGE_ID);
		row[gapCol] = 0;
		return row;
	});

	// drop the top `count` rows, append garbage at the bottom
	return [...board.slice(count), ...newRows];
}

export function getPieceCells(piece: Piece): { x: number; y: number }[] {
	const shape = getShape(piece);
	const cells: { x: number; y: number }[] = [];

	for (let row = 0; row < shape.length; row++) {
		for (let col = 0; col < shape[row].length; col++) {
			if (shape[row][col] !== 0) {
				cells.push({ x: piece.x + col, y: piece.y + row });
			}
		}
	}

	return cells;
}

export function getGhostPiece(board: number[][], piece: Piece): Piece {
	const ghost = new Piece(piece.type);
	ghost.setRotation(piece.rotation);
	ghost.setPosition(piece.x, piece.y);

	while (canPlace(board, ghost)) {
		ghost.setPosition(ghost.x, ghost.y + 1);
	}
	ghost.setPosition(ghost.x, ghost.y - 1);

	return ghost;
}
