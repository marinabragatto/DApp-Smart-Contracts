
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { WalletContext } from "../context/WalletContext";
import Navbar from "../components/Navbar";

import "../styles/ListarProjetos.css";

import { getTodosProjetosLei } from "../contracts/contracts";

function ListarProjetos() {

    const { factory, nomeDept, account } = useContext(WalletContext);

    const navigate = useNavigate();

    const [projetos, setProjetos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {

        async function carregarProjetos() {
            const retorno = await getTodosProjetosLei(factory);
            
        }

        carregarProjetos();

        // return () => {
        //     ativo = false;
        // };

    }, [factory]);

    return (
        <div className="dashboard">

            <Navbar nomeDept={nomeDept} active="listar-projetos" />

            <main className="main-content">

                <header className="topbar">
                    <div>
                        <span className="breadcrumb">
                            LeiChain / Projetos de lei
                        </span>

                        <h1>Projetos de lei</h1>
                    </div>

                    <div className="wallet-info">
                        <span className="wallet-status"></span>
                        <span>Carteira conectada</span>

                        <strong>
                            {account
                                ? `${account.slice(0, 6)}...${account.slice(-4)}`
                                : "Não conectada"
                            }
                        </strong>
                    </div>
                </header>

                <section className="welcome">
                    <div>
                        <span className="welcome-tag">
                            TRANSPARÊNCIA LEGISLATIVA
                        </span>

                        <h2>Projetos cadastrados</h2>

                        <p>
                            Consulte todas as propostas legislativas
                            registradas na blockchain.
                        </p>
                    </div>

                    <div className="welcome-symbol">⚖️</div>
                </section>

                <section className="section projects-section">

                    <div className="section-heading">
                        <div>
                            <h2>Todos os projetos</h2>

                            <p>
                                Projetos registrados na plataforma LeiChain.
                            </p>
                        </div>

                        <span className="projects-count">
                            {projetos.length} projetos
                        </span>
                    </div>

                    {loading ? (

                        <div className="projects-message">
                            Carregando projetos...
                        </div>

                    ) : erro ? (

                        <div className="projects-message error">
                            {erro}
                        </div>

                    ) : projetos.length === 0 ? (

                        <div className="projects-message">
                            <span>📄</span>
                            <h3>Nenhum projeto encontrado</h3>
                            <p>
                                Ainda não existem projetos cadastrados
                                na blockchain.
                            </p>
                        </div>

                    ) : (

                        <div className="projects-list">

                            {projetos.map((projeto, index) => (

                                <article
                                    className="project-card"
                                    key={projeto.endereco}
                                >

                                    <div className="project-icon">
                                        ⚖️
                                    </div>

                                    <div className="project-info">

                                        <span className="project-number">
                                            PROJETO #{projetos.length - index}
                                        </span>

                                        <h3>{projeto.titulo}</h3>

                                        <p>
                                            Contrato: {projeto.endereco}
                                        </p>

                                    </div>

                                    <button
                                        className="project-action"
                                        onClick={() =>
                                            navigate(
                                                `/projeto/${projeto.endereco}`
                                            )
                                        }
                                    >
                                        Consultar projeto →
                                    </button>

                                </article>

                            ))}

                        </div>

                    )}

                </section>

                <footer className="footer">
                    <span>LeiChain © 2026</span>
                    <span>Transparência • Participação • Tecnologia</span>
                </footer>

            </main>
        </div>
    );
}

export default ListarProjetos;
