import { Piece } from "./Piece";

export class Player {
	private _id: string;
	private _name: string;
	private _socketId: string;
	private _board: number[][];
	private _alive: boolean;
	private _currentPiece: Piece | null;
	private _pieceIndex: number;
	private _sessionToken;

	constructor(
		id: string,
		name: string,
		socketId: string,
		sessionToken: string
	) {
		this._id = id;
		this._name = name;
		this._socketId = socketId;
		this._board = createBoard();
		this._alive = true;
		this._currentPiece = null;
		this._pieceIndex = 0;
		this._sessionToken = sessionToken;
	}

	//getters
	get id(): string {
		return this._id;
	}
	get name(): string {
		return this._name;
	}
	get board(): number[][] {
		return this._board;
	}
	get alive(): boolean {
		return this._alive;
	}
	get socketId(): string {
		return this._socketId;
	}
	get currentPiece(): Piece | null {
		return this._currentPiece;
	}
	get pieceIndex(): number {
		return this._pieceIndex;
	}
	get sessionToken(): string {
		return this._sessionToken;
	}
	// setters
	setCurrentPiece(piece: Piece | null): void {
		this._currentPiece = piece;
	}
	setBoard(board: number[][]): void {
		this._board = board;
	}

	incrementPieceIndex(): void {
		this._pieceIndex++;
	}

	reset(): void {
		this._board = createBoard();
		this._alive = true;
		this._currentPiece = null;
		this._pieceIndex = 0;
	}

	eliminate(): void {
		this._alive = false;
	}

	updateSocket(socketId: string): void {
		this._socketId = socketId;
	}
}

const BOARD_HEIGHT = 20;
const BOARD_WIDTH = 10;
function createBoard(): number[][] {
	return Array.from({ length: BOARD_HEIGHT }, () =>
		Array(BOARD_WIDTH).fill(0)
	);
}
