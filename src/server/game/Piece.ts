export class Piece {
	private _type: PieceType;
	private _rotation: number;
	private _x: number;
	private _y: number;

	constructor(type: PieceType) {
		this._type = type;
		this._rotation = 0;
		this._x = 4;
		this._y = 0;
	}

	// getters

	get type(): PieceType {
		return this._type;
	}

	get rotation(): number {
		return this._rotation;
	}

	get x(): number {
		return this._x;
	}

	get y(): number {
		return this._y;
	}

	rotateClockwise(): void {
		this._rotation = (this._rotation + 1) % 4;
	}

	rotateCounterClockwise(): void {
		this._rotation = (this._rotation + 3) % 4;
	}

	moveLeft(): void {
		this._x--;
	}

	moveRight(): void {
		this._x++;
	}

	moveDown(): void {
		this._y++;
	}

	setPosition(x: number, y: number): void {
		this._x = x;
		this._y = y;
	}

	resetPosition(): void {
		this._rotation = 0;
		this.setPosition(4, 0);
	}
}

export type PieceType = "I" | "J" | "L" | "O" | "S" | "T" | "Z";
