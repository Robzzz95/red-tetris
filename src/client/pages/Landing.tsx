import { useEffect, useState } from "react";
import { LandingData } from "../types/landing";
import { getLanding } from "../api/landing";

function Landing() {
	const [landing, setLanding] = useState<LandingData | null>(null);

    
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
        <button>{landing.button}</button>
    </main>);
}

export default Landing;
