import { useContext } from "react";
import { Link } from "react-router-dom";
import { WalletContext } from "../context/WalletContext";
import logo from "../assets/jus.png";
// Use o MESMO import de banner que você usou no Initial.jsx:
import banner from "../assets/planalto.png";
import "../styles/Initial.css";   // reaproveita o cabeçalho da página inicial
import "../styles/Navbar.css";    // só o que é novo: links e carteira

// active: "inicio" (ou "perfil") | "projetos" | "criar" | "votacoes"
function Navbar({ nomeDept, active }) {
    const { account } = useContext(WalletContext);

    const links = [
        { key: "inicio", label: "Início", to: "/perfil" },
        { key: "projetos", label: "Projetos de Lei", to: "/projetos/todos" },
        ...(nomeDept
            ? [{ key: "criar", label: "Criar Projeto", to: "/perfil/criar-projeto" }]
            : []),
        { key: "votacoes", label: "Votações", to: "/projetos/todos" },
    ];

    const current = active === "perfil" ? "inicio" : active;

    return (
        <header className="initial-header lc-header">

            {/* Banner do Planalto (igual ao da página inicial) */}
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

                {/* No lugar do botão "Conectar com MetaMask" */}
                {account && (
                    <div className="connect-button lc-wallet">
                        <svg
                            className="connect-icon"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <circle cx="12" cy="7.5" r="4.5" />
                            <path d="M3 21c0-4.4 4-7 9-7s9 2.6 9 7z" />
                        </svg>
                        Carteira conectada - {account.slice(0, 6)}...{account.slice(-4)}
                    </div>
                )}
            </div>

            {/* Mesma faixa escura, agora com os links */}
            <nav className="initial-header-stripe lc-nav" aria-label="Navegação principal">
                {links.map((item) => (
                    <Link
                        key={item.key}
                        to={item.to}
                        className={`lc-link ${current === item.key ? "is-active" : ""}`}
                        aria-current={current === item.key ? "page" : undefined}
                    >
                        {item.label}
                    </Link>
                ))}
            </nav>

        </header>
    );
}

export default Navbar;