
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";

import { WalletContext } from "../context/WalletContext";
import Navbar from "../components/NavbarAntiga";

import "../styles/ListarProjetos.css";

import { getTodosProjetosLei, getContratoPL } from "../contracts/contracts";

function ListarProjetos() {

    const { tipo } = useParams();
    const meusProjetos = tipo === "meus";

    const { factory, nomeDept, account } = useContext(WalletContext);

    const navigate = useNavigate();

    // O useState() permite armazenar informações que podem mudar ao longo da execução do componente
    const [projetos, setProjetos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState("");
    const [horario, setHorario] = useState(Date.now());

    // O useEffect permite executar ações externas à renderização, como acessar a blockchain ou registrar listeners de eventos
    useEffect(() => {


        console.log("meus projetos: ", meusProjetos, tipo)

        if(!factory) return;

        let ativo = true;
        // armazena contratos que tem listeners para evitar que o mesmo contrato seja monitorado varias vezes 
        const contratosEscutados = new Map();

        async function carregarProjetos() {
            try{
                const retorno = await getTodosProjetosLei(factory);

                if(!ativo) return;

                // Registra os listeners dos contratos filhos
                for (const projeto of retorno) {
                    await escutarContrato(projeto.endereco);
                }

                const projetosFiltrados = meusProjetos
                    ? retorno.filter(projeto => 
                    projeto.autor.toLowerCase() === account.toLowerCase()
                    )  : retorno;

                if (ativo) {
                    console.log("Projetos encontrados:", retorno);
                    setProjetos(retorno);
                    setErro("");
                }                
            }
            catch(error){
                console.error(error);
                if(ativo){
                    setErro("Erro ao carregar os projetos de lei");
                }
            }
            finally{
                if(ativo){
                    setLoading(false);
                }
            }

        }


        async function handleNovoPl(enderecoContrato, tituloPL){
            if(!ativo) return;

            console.log("Evento NovoPL recebido!");
            console.log("Endereço do contrato:", enderecoContrato);
            console.log("Título do projeto:", tituloPL);
            
            await carregarProjetos();
        }

        async function handleNovoVoto(enderecoContrato, enderecoDeputado, nomeDeputado){
            if(!ativo) return;

            console.log("Evento NovoVoto recebido!");
            console.log("Endereço do contrato:", enderecoContrato);
            console.log("Endereço do deputado:", enderecoDeputado);
            console.log("Nome do deputado:", nomeDeputado);
        
            await carregarProjetos();
        }

        async function handleEstadoPL(enderecoContrato, status){
            if(!ativo) return;

            console.log("Evento EstadoPL recebido!");
            console.log("Contrato:", enderecoContrato);
            console.log("Novo status:", Number(status));
            
            await carregarProjetos();
        }

        async function escutarContrato(endereco){
            if(!ativo) return;

            const chave = endereco.toLowerCase();
            // se o atual contrato ja tem listeners, retorna
            if(contratosEscutados.has(chave)) return;

            const contratoPL = getContratoPL(factory, endereco);
            // coloca o contrato atual no map de contratos ja escutados
            contratosEscutados.set(chave, contratoPL);

            try{
                await contratoPL.on("EstadoPL", handleEstadoPL);

                if (!ativo) {
                    await contratoPL.off("EstadoPL", handleEstadoPL);
                    contratosEscutados.delete(chave);
                    return;
                }
                console.log("Monitorando EstadoPL:", endereco);
            }
            catch(error){
                contratosEscutados.delete(chave);
                console.error("Erro ao monitorar contrato:", error);
            }
        }

        async function inicializar(){
            try{
                // registra o listener para um dado evento
                await factory.on("NovoPL", handleNovoPl);
            
                if(!ativo) return;
                console.log("Listener NovoPL registrado.");
            
                await factory.on("NovoVoto", handleNovoVoto);
                
                if(!ativo) return;
                console.log("Listener NovoVoto registrado.");

                await carregarProjetos();
            }
            catch(error){
                console.error("Erro na inicialização:", error);
            }

        }

        const inicializacao = inicializar();

        return () => {
            ativo = false;

            inicializacao.then(async () => {
                // função de limpeza de listeners
                await factory.off("NovoPL", handleNovoPl); // remove essa função da lista de listeners
                await factory.off("NovoVoto", handleNovoVoto);
                
                for(const contratoPL of contratosEscutados.values()){
                    await contratoPL.off("EstadoPL", handleEstadoPL);
                }
                contratosEscutados.clear();
                
                console.log("Listeners removidos.");
            }).catch(error => {
                console.error("Erro ao remover listeners:", error);               
            });
        };

    }, [factory]);

    useEffect(() => {
        const intervalo = setInterval(() => {
            setHorario(Date.now());
        }, 1000);

        return () => {clearInterval(intervalo);};
    }, []);
    
    function getProjetoStatus(projeto){
        switch(projeto.status){
            case 0:
                if(horario >= projeto.prazo * 1000){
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

            <Navbar nomeDept={nomeDept} active="projetos/todos" />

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

                        <h2>{meusProjetos ? "Meus Projetos" : "Projetos cadastrados"}</h2>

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
                            <h2>{meusProjetos ? "Meus projetos" : "Todos os projetos"}</h2>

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