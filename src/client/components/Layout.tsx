import { Link, Outlet } from "react-router-dom";

function Layout() {
	return (
		<>
			<header>
				<Link to="/" className="title">
					Red Tetris
				</Link>
				<button>Sign up</button>
			</header>

			<main>
				<Outlet />
			</main>

			<footer>
				Made with React by
				<a href="https://github.com/Robzzz95">roarslan</a>
			</footer>
		</>
	);
}

export default Layout;
