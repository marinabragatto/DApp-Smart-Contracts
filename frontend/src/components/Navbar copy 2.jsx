import logo from "../assets/jus.png";
import banner from "../assets/planalto.png";

function NavBar({ onConnect, connecting }) {
    return (
        <header className="initial-header">

            <div
                className="initial-header-banner"
                style={{ backgroundImage: `url(${banner})` }}
                aria-hidden="true"
            />

            <div className="initial-header-content">
                <div className="initial-brand">
                    <div className="initial-logo">
                        <img src={logo} alt="LeiChain" />
                    </div>

                    <div className="initial-brand-text">
                        <h1>LeiChain</h1>
                        <p>Democracia e transparência em blockchain</p>
                    </div>
                </div>

                <button
                    className="connect-button"
                    onClick={onConnect}
                    disabled={connecting}
                >
                    <svg
                        className="connect-icon"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="7.5" r="4.5" />
                        <path d="M3 21c0-4.4 4-7 9-7s9 2.6 9 7z" />
                    </svg>
                    {connecting ? "Conectando..." : "Conectar com MetaMask"}
                </button>
            </div>

            <div className="initial-header-stripe" />
        </header>
    );
}

export default NavBar;