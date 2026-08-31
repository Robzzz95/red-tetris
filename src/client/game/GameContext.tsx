// src/client/game/GameContext.tsx
import {
	createContext,
	useContext,
	useEffect,
	useReducer,
	ReactNode,
} from "react";
import { socket, getSessionToken } from "../socket/socket";

type SpectrumEntry = {
	playerId: string;
	name: string;
	alive: boolean;
	spectrum: number[];
};

type Cell = { x: number; y: number };

type GameState = {
	joined: boolean;
	playerId: string | null;
	isHost: boolean;
	started: boolean;
	board: number[][] | null;
	pieceCells: Cell[];
	ghostCells: Cell[];
	nextPieceType: string | null;
	alive: boolean;
	spectrums: SpectrumEntry[];
	hostId: string | null;
	winnerName: string | null;
	error: string | null;
};

type Action =
	| { type: "JOINED"; playerId: string }
	| { type: "JOIN_ERROR"; message: string }
	| {
			type: "STATE";
			board: number[][];
			pieceCells: Cell[];
			ghostCells: Cell[];
			nextPieceType: string | null;
			alive: boolean;
	  }
	| { type: "SPECTRUMS"; spectrums: SpectrumEntry[]; hostId: string }
	| { type: "HOST_CHANGED"; hostId: string }
	| { type: "GAME_OVER"; winnerName: string }
	| { type: "STARTED" };

const initialState: GameState = {
	joined: false,
	playerId: null,
	isHost: false,
	started: false,
	board: null,
	pieceCells: [],
	ghostCells: [],
	nextPieceType: null,
	alive: true,
	spectrums: [],
	hostId: null,
	winnerName: null,
	error: null,
};

function reducer(state: GameState, action: Action): GameState {
	switch (action.type) {
		case "JOINED":
			return {
				...state,
				joined: true,
				playerId: action.playerId,
				error: null,
			};
		case "JOIN_ERROR":
			return { ...state, error: action.message };
		case "STATE":
			return {
				...state,
				board: action.board,
				pieceCells: action.pieceCells,
				ghostCells: action.ghostCells,
				nextPieceType: action.nextPieceType,
				alive: action.alive,
			};
		case "SPECTRUMS":
			return {
				...state,
				spectrums: action.spectrums,
				hostId: action.hostId,
			};
		case "HOST_CHANGED":
			return { ...state, hostId: action.hostId };
		case "GAME_OVER":
			return { ...state, started: false, winnerName: action.winnerName };
		case "STARTED":
			return { ...state, started: true, winnerName: null };
		default:
			return state;
	}
}

const GameStateContext = createContext<GameState>(initialState);
const GameDispatchContext = createContext<
	(room: string, playerName: string) => void
>(() => {});

export function GameProvider({ children }: { children: ReactNode }) {
	const [state, dispatch] = useReducer(reducer, initialState);

	useEffect(() => {
		socket.on("joined", ({ playerId }) =>
			dispatch({ type: "JOINED", playerId })
		);
		socket.on("joinError", ({ message }) =>
			dispatch({ type: "JOIN_ERROR", message })
		);
		socket.on(
			"state",
			({ board, pieceCells, ghostCells, nextPieceType, alive }) =>
				dispatch({
					type: "STATE",
					board,
					pieceCells,
					ghostCells,
					nextPieceType,
					alive,
				})
		);
		socket.on("spectrums", ({ hostId, players }) =>
			dispatch({ type: "SPECTRUMS", spectrums: players, hostId })
		);
		socket.on("hostChanged", ({ hostId }) =>
			dispatch({ type: "HOST_CHANGED", hostId })
		);
		socket.on("gameOver", ({ winnerName }) =>
			dispatch({ type: "GAME_OVER", winnerName })
		);
		socket.on("gameStarted", () => dispatch({ type: "STARTED" }));

		return () => {
			socket.off("joined");
			socket.off("joinError");
			socket.off("state");
			socket.off("spectrums");
			socket.off("gameOver");
			socket.off("hostChanged");
			socket.off("gameStarted");
		};
	}, []);

	const join = (room: string, playerName: string) => {
		if (!socket.connected) socket.connect();
		socket.emit("join", {
			room,
			playerName,
			sessionToken: getSessionToken(),
		});
	};

	return (
		<GameStateContext.Provider value={state}>
			<GameDispatchContext.Provider value={join}>
				{children}
			</GameDispatchContext.Provider>
		</GameStateContext.Provider>
	);
}

export const useGameState = () => useContext(GameStateContext);
export const useJoin = () => useContext(GameDispatchContext);
