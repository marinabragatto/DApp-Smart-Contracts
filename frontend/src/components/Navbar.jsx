import { useNavigate } from "react-router-dom";
import "../styles/Navbar.css";

function Navbar({ nomeDept, active }) {
    const navigate = useNavigate();

    return (
        <aside className="sidebar">
            <div className="brand">
                <div className="brand-icon">⚖</div>
                <div>
                    <h2>LeiChain</h2>
                    <span>Democracia em blockchain</span>
                </div>
            </div>

            <div className="menu">
                <p className="menu-label">MENU PRINCIPAL</p>

                <button
                    className={`menu-item ${active === "perfil" ? "active" : ""}`}
                    onClick={() => navigate("/perfil")}
                >
                    <span>▦</span> Visão geral
                </button>

                <button
                    className={`menu-item ${active === "projetos" ? "active" : ""}`}
                    onClick={() => navigate("/listar-projetos")}
                >
                    <span>📄</span> Projetos de lei
                </button>

                {nomeDept && (
                    <>
                        <p className="menu-label">ÁREA DO DEPUTADO</p>

                        <button
                            className={`menu-item ${active === "criar-projeto" ? "active" : ""}`}
                            onClick={() => navigate("/perfil/criar-projeto")}
                        >
                            <span>＋</span> Criar projeto
                        </button>

                        <button className="menu-item" onClick={() => navigate("/listar-projetos")}>
                            <span>✓</span> Votações
                        </button>
                    </>
                )}
            </div>

            <div className="sidebar-bottom">
                <span className="flag">🇧🇷</span>
                <p>Transparência e participação</p>
            </div>
        </aside>
    );
}

export default Navbar;