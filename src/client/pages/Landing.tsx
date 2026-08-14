import { useEffect, useState } from "react";
import { getLanding } from "../api/landing";
import { useNavigate } from "react-router-dom";

interface LandingData {
	title: string;
	subtitle: string;
	button: string;
}

function Landing() {
	const [landing, setLanding] = useState<LandingData | null>(null);
	const [room, setRoom] = useState("");
	const [playerName, setPlayerName] = useState("");
	const navigate = useNavigate();

	function play(e: React.FormEvent) {
		e.preventDefault();
		const trimmedRoom = room.trim();
		const trimmedName = playerName.trim();
		if (!trimmedRoom || !trimmedName) return;
		navigate(
			`/${encodeURIComponent(trimmedRoom)}/${encodeURIComponent(trimmedName)}`
		);
	}

	useEffect(() => {
		async function load() {
			const data = await getLanding();
			setLanding(data);
		}
		load();
	}, []);

	if (!landing) {
		return <div>Loading...</div>;
	}

	return (
		<div className="landing">
			<h1>{landing.title}</h1>
			<p>{landing.subtitle}</p>
			<form onSubmit={play}>
				<input
					type="text"
					placeholder="Room name"
					value={room}
					onChange={(e) => setRoom(e.target.value)}
				/>
				<input
					type="text"
					placeholder="Your name"
					value={playerName}
					onChange={(e) => setPlayerName(e.target.value)}
				/>
				<button type="submit">{landing.button}</button>
			</form>
		</div>
	);
}

export default Landing;
