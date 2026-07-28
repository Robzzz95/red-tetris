class Game {
	private _id: string;
	private _players: Player[];
	private _started: boolean;
	private _pieceQueue: PieceType[];

	constructor(id: string) {
		this._id = id;
		this._players = [];
		this._started = false;
		this._pieceQueue = [];
	}

	//getters
	get id(): string {
		return this._id;
	}
	get players(): Player[] {
		return this._players;
	}
	get started(): boolean {
		return this._started;
	}

	addPlayer(playerId: string): void {
		this._players = this._players.filter(
			(player) => player.id !== playerId
		);
	}

	removePlayer(playerId: string): void {
		this._players = this._players.filter(
			(player) => player.id !== playerId
		);
	}

	getPlayer(id: string): Player | undefined {
		return this._players.find((player) => player.id === id);
	}

	//add reset all the players boards, generate a piece queue and start the game
	start(): void {
		this._started = true;
	}

	//stop the game before restarting, might add into the history
	stop(): void {
		this._started = false;
	}

	reset(): void {
		this._started = false;
		this._players.forEach((player) => player.reset);
		this._pieceQueue = [];
	}
	/*
	findWinner(): void? {
		const alivePlayers =
    	this._players.filter(
    	    p => p.alive
    	);

		if (alivePlayers.length === 1)
    		return alivePlayers[0];
		}
	 */

	/*
	isEmpty(): boolean {
	    return this._players.length === 0;
	}
	//later the gameService? can do 
	if (game.isEmpty()) {
	    delete game;
	}
	*/
	/*
	after finishing the piece class
	spawnPiece(player)
	
	movePiece(player, Move.Left)
	
	rotatePiece(player)
	
	lockPiece(player)
	
	tick()
	*/
}

enum Move {
	Left,
	Right,
	Down,
	Rotate,
	HardDrop,
}
