export async function getLanding() {
	const response = await fetch("http://localhost:3000/api/landing");
	if (!response.ok) throw new Error("Failed to load landing page.");
	return response.json();
}
