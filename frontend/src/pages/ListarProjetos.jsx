
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

// Importa o contexto que contém as informações compartilhadas sobre a carteira e a conexão com a blockchain.
import { WalletContext } from "../context/WalletContext";
import Navbar from "../components/Navbar";

import "../styles/ListarProjetos.css";

import { getTodosProjetosLei } from "../contracts/contracts";

function ListarProjetos() {

    const { factory, nomeDept, account } = useContext(WalletContext);

    const navigate = useNavigate();

    // O useState() permite armazenar informações que podem mudar ao longo da execução do componente
    const [projetos, setProjetos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState("");

    // O useEffect() permite executar ações externas à renderização, como consultar uma API, acessar a blockchain ou registrar listeners de eventos
    useEffect(() => {

        if(!factory) return;

        async function carregarProjetos() {
            try{
                const retorno = await getTodosProjetosLei(factory);
                console.log("Projetos encontrados:", retorno);

                setProjetos(retorno);
            }
            catch(error){
                console.error(error);
                setErro("Erro ao carregar os projetos de lei");
            }
            finally{
                setLoading(false);
            }

        }

        carregarProjetos();

    }, [factory]);

    function getProjetoStatus(projeto){
        switch(projeto.status){
            case 0:
                if(Date.now() >= projeto.prazo * 1000){
                    return "Aguardando finalização";
                }
                return "Em votação";
            
            case 1:
                return "Aprovado";

            case 2:
                return "Reprovado";

            case 3:
                return "Sem quórum";

            default:
                return "Status desconhecido";
        }
    }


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

                            {projetos.map((projeto) => (

                                <article
                                    className="project-card"
                                    key={projeto.endereco}
                                >

                                    <div className="project-icon">
                                        ⚖️
                                    </div>

                                    <div className="project-info">

                                        <span className="project-number">
                                            PROJETO #{projeto.indice + 1}
                                        </span>

                                        <h3>{projeto.titulo}</h3>

                                        <p>
                                            Autor: {projeto.autor}
                                        </p>

                                        <p>
                                            {projeto.ementa}
                                        </p>

                                        <span className="project-status">
                                            {getProjetoStatus(projeto)}
                                        </span>

                                        <p>
                                            Prazo: {
                                                new Date(projeto.prazo * 1000)
                                                    .toLocaleString("pt-BR")
                                            }
                                        </p>

                                        <div className="project-votes">

                                            <span className="vote-favorable">
                                                Favoráveis: {projeto.votosFavoraveis}
                                            </span>

                                            <span className="vote-against">
                                                Contrários: {projeto.votosContrarios}
                                            </span>

                                            <span className="vote-pending">
                                                Pendentes: {
                                                    projeto.totalDeputados
                                                    - projeto.votosFavoraveis
                                                    - projeto.votosContrarios
                                                }
                                            </span>

                                        </div>

                                        <p>
                                            Contrato: {projeto.endereco}
                                        </p>

                                    </div>

                                    <button
                                        className="project-action"
                                        onClick={() =>
                                            navigate(`/projeto/${projeto.endereco}`)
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
