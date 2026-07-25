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
    const navigate =useNavigate();

    function play() {
        navigate("/lobby");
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
    <main>
        <h1>{landing.title}</h1>
        <p>{landing.subtitle}</p>
        <button onClick={play}>Play</button>
    </main>);
}

export default Landing;
