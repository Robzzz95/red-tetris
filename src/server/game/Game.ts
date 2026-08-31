import { Piece, PieceType } from "./Piece";
import { Player } from "./Player";
import {
	canPlace,
	applyPieceToBoard,
	clearLines,
	addPenaltyLines,
	generateBag,
	isGameOver,
	tryRotateClockwise,
} from "./rules";

export enum Move {
	Left,
	Right,
	Down,
	Rotate,
	HardDrop,
}

export class Game {
	private _id: string;
	private _players: Player[];
	private _started: boolean;
	private _pieceQueue: PieceType[];
	private _hostId: string | null;

	constructor(id: string) {
		this._id = id;
		this._players = [];
		this._started = false;
		this._pieceQueue = [];
		this._hostId = null;
	}

	// getters
	get id(): string {
		return this._id;
	}
	get players(): Player[] {
		return this._players;
	}
	get started(): boolean {
		return this._started;
	}
	get hostId(): string | null {
		return this._hostId;
	}

	addPlayer(player: Player): void {
		if (this._players.some((p) => p.id === player.id)) return;
		this._players.push(player);
		if (this._hostId === null) {
			this._hostId = player.id;
		}
	}

	removePlayer(playerId: string): void {
		this._players = this._players.filter(
			(player) => player.id !== playerId
		);

		if (this._hostId === playerId) {
			this._hostId =
				this._players.length > 0 ? this._players[0].id : null;
		}
	}

	getPlayer(id: string): Player | undefined {
		return this._players.find((player) => player.id === id);
	}

	isEmpty(): boolean {
		return this._players.length === 0;
	}

	findWinner(): Player | undefined {
		if (this._players.length <= 1) return undefined;
		const alivePlayers = this._players.filter((p) => p.alive);
		return alivePlayers.length === 1 ? alivePlayers[0] : undefined;
	}

	isAllEliminated(): boolean {
		return this._players.length > 0 && this._players.every((p) => !p.alive);
	}

	start(): void {
		this._players.forEach((player) => player.reset());
		this._pieceQueue = [];
		this._started = true;
		this._players.forEach((player) => this.spawnPiece(player));
	}

	stop(): void {
		this._started = false;
	}

	reset(): void {
		this._started = false;
		this._players.forEach((player) => player.reset());
		this._pieceQueue = [];
	}

	// --- piece queue ---

	private ensureQueueLength(length: number): void {
		while (this._pieceQueue.length < length) {
			this._pieceQueue.push(...generateBag());
		}
	}

	getNextPieceType(player: Player): PieceType | null {
		const nextIndex = player.pieceIndex;
		this.ensureQueueLength(nextIndex + 1);
		return this._pieceQueue[nextIndex] ?? null;
	}

	spawnPiece(player: Player): void {
		const index = player.pieceIndex;
		this.ensureQueueLength(index + 1);
		const type = this._pieceQueue[index];
		player.incrementPieceIndex();

		const piece = new Piece(type);

		if (isGameOver(player.board, piece)) {
			player.eliminate();
			return;
		}

		player.setCurrentPiece(piece);
	}

	// --- movement ---

	movePiece(player: Player, move: Move): void {
		if (!this._started || !player.alive || !player.currentPiece) return;

		const piece = player.currentPiece;

		switch (move) {
			case Move.Left:
				this.tryMove(player, piece, -1, 0);
				break;
			case Move.Right:
				this.tryMove(player, piece, 1, 0);
				break;
			case Move.Down:
				if (!this.tryMove(player, piece, 0, 1)) {
					this.lockPiece(player);
				}
				break;
			case Move.Rotate: {
				tryRotateClockwise(player.board, piece);
				break;
			}
			case Move.HardDrop:
				while (this.tryMove(player, piece, 0, 1)) {
					// keep dropping
				}
				this.lockPiece(player);
				break;
		}
	}

	private tryMove(
		player: Player,
		piece: Piece,
		dx: number,
		dy: number
	): boolean {
		const x = piece.x + dx;
		const y = piece.y + dy;
		const previousX = piece.x;
		const previousY = piece.y;

		piece.setPosition(x, y);

		if (!canPlace(player.board, piece)) {
			piece.setPosition(previousX, previousY);
			return false;
		}

		return true;
	}

	// --- locking / lines ---

	lockPiece(player: Player): void {
		const piece = player.currentPiece;
		if (!piece) return;

		const lockedBoard = applyPieceToBoard(player.board, piece);
		const { board: clearedBoard, cleared } = clearLines(lockedBoard);

		player.setBoard(clearedBoard);
		player.setCurrentPiece(null);

		if (cleared > 1) {
			this.distributePenalty(player.id, cleared - 1);
		}

		this.spawnPiece(player);
	}

	private distributePenalty(fromPlayerId: string, count: number): void {
		this._players
			.filter((p) => p.id !== fromPlayerId && p.alive)
			.forEach((p) => {
				p.setBoard(addPenaltyLines(p.board, count));

				if (p.currentPiece && !canPlace(p.board, p.currentPiece)) {
					p.eliminate();
				}
			});
	}

	// --- game loop ---

	tick(): void {
		if (!this._started) return;

		this._players
			.filter((p) => p.alive)
			.forEach((player) => {
				if (!player.currentPiece) return;
				if (!this.tryMove(player, player.currentPiece, 0, 1)) {
					this.lockPiece(player);
				}
			});

		const winner = this.findWinner();
		const allEliminated = this.isAllEliminated();
		if (winner || allEliminated) {
			this.stop();
		}
	}
}
