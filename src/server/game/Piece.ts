export class Piece {
	private _type: PieceType;
	private _rotation: Rotation;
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

	get rotation(): Rotation {
		return this._rotation;
	}

	get x(): number {
		return this._x;
	}

	get y(): number {
		return this._y;
	}

	setRotation(rotation: Rotation): void {
		this._rotation = rotation;
	}

	setPosition(x: number, y: number): void {
		this._x = x;
		this._y = y;
	}
}

export type PieceType = "I" | "J" | "L" | "O" | "S" | "T" | "Z";
export type Rotation = 0 | 1 | 2 | 3;
