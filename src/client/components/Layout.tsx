import { Outlet } from "react-router-dom";

function Layout() {
    return (
        <>
            <header>
                <h1>Red Tetris</h1>
            </header>

            <main>
                <Outlet />
            </main>

            <footer>
                Made with React
            </footer>
        </>
    );
}

export default Layout;