import { Outlet } from "react-router-dom";

function Layout() {
	return (
		<>
			<header>
				<h1>Red Tetris</h1>
				<button>Sign up</button>
			</header>

			<main>
				<Outlet />
			</main>

			<footer>
				Made with React by{" "}
				<a href="https://github.com/Robzzz95">roarslan</a>
			</footer>
		</>
	);
}

export default Layout;
