import { useParams, useNavigate } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import { WalletContext } from "../context/WalletContext";
import { getProjetoLei, votarProjetoLei, finalizarProjetoLei, getContratoPL } from "../contracts/contracts";
import NavbarGeral from "../components/NavbarGeral";
import { recuperarDocumento } from "../services/documentos";
import "../styles/DetalhesProjeto.css";

function DetalhesProjeto() {

    const { endereco } = useParams();

    const { factory, nomeDept, account, isDept } = useContext(WalletContext);
    const navigate = useNavigate();

    // estados referentes a recuperacao do pdf
    const [verificandoDoc, setVerificandoDoc] = useState(false);
    const [integridade, setIntegridade] = useState(null);
    const [erroDoc, setErroDoc] = useState("");

    const [projeto, setProjeto] = useState(null);
    const [loading, setLoading] = useState(true);
    // indica se existe uma transação de votação em andamento
    const [votando, setVotando] = useState(false);
    const [horario, setHorario] = useState(Date.now());
    // Esse estado permitirá desabilitar o botão enquanto aguardamos a confirmação da transação
    const [finalizando, setFinalizando] = useState(false);
    const [erro, setErro] = useState("");

    // Novos estados
    const [horarioBlockchain, setHorarioBlockchain] = useState(0);
    const [horarioLocalSincronizacao, setHorarioLocalSincronizacao] = useState(0);

    useEffect(() => {

        if (!factory || !endereco) return;

        let ativo = true;

        const contratoPL = getContratoPL(factory, endereco);

        async function carregarProjeto() {
            try{
                const retorno = await getProjetoLei(factory, endereco);
               
                if(ativo){
                    console.log("Projeto consultado:", retorno);
                    setProjeto(retorno);
                    setErro("");
                }

            } 
            catch (error){
                console.error(error);
                if(ativo){
                    setErro("Erro ao consultar o Projeto de Lei");
                }
            } 
            finally{
                if(ativo){
                    setLoading(false);
                }
            }
        }

        async function handleNovoVoto(enderecoContrato, enderecoDeputado, nomeDeputado){
            if(!ativo) return;
            
            // atualiza apenas o PL que eu estou vendo no momento
            if(enderecoContrato.toLowerCase() == endereco.toLocaleLowerCase()){ 
                console.log("Novo voto neste projeto!");
                console.log("Deputado:", nomeDeputado);

                await carregarProjeto();    
            }
        }

        async function handleEstadoPL(enderecoContrato, status){
            if(!ativo) return;

            console.log("Evento EstadoPL recebido!");
            console.log("Contrato:", enderecoContrato);
            console.log("Novo status:", Number(status));

            await carregarProjeto();
        }

        async function inicializar() {
            try{
                setLoading(true);
                
                await factory.on("NovoVoto", handleNovoVoto);

                if(!ativo) return;
                console.log("Listener NovoVoto registrado.");

                 await contratoPL.on("EstadoPL", handleEstadoPL);

                if (!ativo) return;
                console.log("Listener EstadoPL registrado.");
         
                await carregarProjeto();
            }
            catch(error){
                console.error("Ero na inicialização:", error);

                if(ativo){
                    setErro("Erro ao inicializar o projeto");
                    setLoading(false);
                }
            }
        }

        const inicializacao = inicializar();
        
        return () => { 
            ativo = false;

            inicializacao.then(async () => {
                await factory.off("NovoVoto", handleNovoVoto);
                await contratoPL.off("EstadoPL", handleEstadoPL);
                console.log("Listeners do projeto removidos.");
            }).catch(error => {
                console.error("Erro ao remover listeners:", error);         
            });
        };
        
    }, [factory, endereco]);

    useEffect(() => {
        if (!factory) return;

        let ativo = true;

        async function sincronizarHorario() {
            try {
                const provider = factory.runner.provider;
                const bloco = await provider.getBlock("latest");

                if (bloco && ativo) {
                    setHorarioBlockchain(bloco.timestamp * 1000);
                    setHorarioLocalSincronizacao(Date.now());
                }
            }
            catch (error) {
                console.error("Erro ao sincronizar horário:", error);
            }
        }

        sincronizarHorario();

        const intervaloBlockchain = setInterval(
            sincronizarHorario,
            30000
        );

        return () => {
            ativo = false;
            clearInterval(intervaloBlockchain);
        };
    }, [factory]);

    useEffect(() => {
        const intervalo = setInterval(() => {
            setHorario(Date.now());
        }, 1000);

        return () => clearInterval(intervalo);
    }, []);


    if(erro){
        return <p>{erro}</p>;
    }

    if(loading || !projeto){
        return <p>Carregando projeto...</p>;
    }

    // O find() procura, no array de votos, o deputado cujo endereço corresponde à carteira atualmente conectada
    const deputadoAtual = projeto.votos.find(deputado => deputado.endereco.toLowerCase() === account?.toLowerCase());
    // Uma pessoa só pode votar se for um deputado cadsatrado, ainda não votou, o PL está em votação e dentro do prazo

    const horarioEstimadoBlockchain =
    horarioBlockchain + (horario - horarioLocalSincronizacao);
    const podeVotar =
    isDept &&
    deputadoAtual?.voto === 0 &&
    projeto.status === 0 &&
    horarioEstimadoBlockchain < projeto.prazo * 1000;

    const podeFinalizarVotacao =
        Boolean(account) &&
        projeto.status === 0 &&
        horarioEstimadoBlockchain >= projeto.prazo * 1000;

    // console.log("Deputado atual:", deputadoAtual);
    // console.log("Pode votar:", podeVotar);
    // console.log("Pode finalizar:", podeFinalizarVotacao);

    function getProjetoStatus(projeto) {
        switch (projeto.status) {
            case 0:
                if (horarioEstimadoBlockchain >= projeto.prazo * 1000) {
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

    function getTempo(projeto){
        const dif = (projeto.prazo * 1000) - horarioEstimadoBlockchain;

        if(dif <= 0){
            return "00:00:00";
        }

        const segundosTotais = Math.ceil(dif/1000);
        const horas = Math.floor(segundosTotais/3600);
        const minutos = Math.floor((segundosTotais % 3600) / 60);
        const segundos = segundosTotais % 60;

        return `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}`;
    }

    function getVotoStatus(voto) {
        switch (voto) {
            case 0:
                return "Pendente";
            case 1:
                return "Contrário";
            case 2:
                return "Favorável";
            default:
                return "Desconhecido";
        }
    }

    async function handleVoto(voto){
        if(!podeVotar || votando) return;

        try{
            // seta votando pra verdade
            setVotando(true);

            // chama a função de votar do contarct.js
            await votarProjetoLei(factory, projeto.indice, voto);
            
            // pega o projeto que foi votado 
            const retorno = await getProjetoLei(factory, endereco);
            // atualiza ele no frontend
            setProjeto(retorno);

            alert("Voto registrado com sucesso!");
        }
        catch(error){
            console.error("Erro ao registrar voto:", error);
            alert("Não foi possível registrar o voto.");
        }
        finally{
            setVotando(false);
        }
    }

    async function handleFinalizarVotacao(){
        if(!podeFinalizarVotacao || finalizando) return;

        try{
            setFinalizando(true);

            await finalizarProjetoLei(factory, projeto.indice);
            
            const retorno = await getProjetoLei(factory, endereco);
            setProjeto(retorno);

            alert("Votação finalizada com sucesso!");
        }
        catch(error){
            console.error("Erro ao finalizar votação:", error);
            alert("Não foi possível finalizar a votação.");
        }
        finally{
            setFinalizando(false);
        }
    }

    async function handleBaixaPDF(){
        console.log("Clicando no botaoooo");
        if(verificandoDoc) return;

        try{
            setVerificandoDoc(true);
            setIntegridade(null);
            setErroDoc("");

            const doc = await recuperarDocumento(projeto.hash);
            // se voltou da funcao eh pq esta integro
            setIntegridade(true);

            // cria uma URL temporária no navegador que aponta para o conteúdo do Blob
            const url = URL.createObjectURL(doc);
            const link = document.createElement("a");

            link.href = url;
            link.download = `Projeto_de_Lei_${projeto.indice + 1}.pdf`;

            document.body.appendChild(link);

            link.click();
            link.remove();

            // libera esse recurso da memória (erl temporaria)
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        }
        catch(error){
            console.error(error);
            setIntegridade(false);
            setErroDoc(error.message);
        }
        finally{
            setVerificandoDoc(false);
        }
    }

    async function handleVerPDF(){
        if(verificandoDoc) return;

        const aba = window.open("", "_blank");
        if (!aba) {
            setErroDocumento("Permita a abertura de novas abas");
            setIntegridade(false);
            return;
        }

        try {
            aba.opener = null;

            setVerificandoDoc(true);
            setIntegridade(null);
            setErroDoc("");

            const documento = await recuperarDocumento(projeto.hash);
            setIntegridade(true);

            const url = URL.createObjectURL(documento);

            aba.location.href = url;

            setTimeout(() => URL.revokeObjectURL(url), 60000);

        } 
        catch (error) {
            console.error(error);

            aba.close();

            setIntegridade(false);
            setErroDoc(error.message);

        } 
        finally {
            setVerificandoDoc(false);
        }
    }

    return (
        <div className="initial-page">
        <div className="dashboard">

            <NavbarGeral />

            <main className="main-content">

                <header className="topbar">
                        <h1>Detalhes do projeto</h1>
                        <span className="welcome-tag">
                                PROJETO DE LEI Nº {projeto.indice + 1}
                        </span>

                    <button
                        className="detalhes-voltar"
                        onClick={() => navigate("/projetos/todos")}
                    >
                        ← Voltar aos projetos
                    </button>
                </header>

                <div className="detalhes-projeto">



                    <section className="welcome">


                            <h2>{projeto.titulo}</h2>

                            <p>Autor: {projeto.autor}</p>

                            <span className="detalhes-status">
                                {getProjetoStatus(projeto)}
                            </span>
                        

                        {/* <span className="welcome-symbol">
                            ⚖️
                        </span> */}

                    </section>

                    <section className="detalhes-card">

                        <h2>Ementa</h2>
                        <p>{projeto.ementa}</p>

                        <hr />

                        <h2>Justificativa</h2>
                        <p>{projeto.justificativa}</p>

                    </section>

                    <section className="detalhes-card">

                        <h2>Informações da votação</h2>

                        <div className="detalhes-votos">

                            <div className="detalhes-voto favoravel">
                                <strong>{projeto.votosFavoraveis}</strong>
                                <span>Favoráveis</span>
                            </div>

                            <div className="detalhes-voto contrario">
                                <strong>{projeto.votosContrarios}</strong>
                                <span>Contrários</span>
                            </div>

                            <div className="detalhes-voto pendente">
                                <strong>
                                    {projeto.totalDeputados
                                        - projeto.votosFavoraveis
                                        - projeto.votosContrarios}
                                </strong>
                                <span>Pendentes</span>
                            </div>

                        </div>

                        <div className="detalhes-barra-votos">

                            <div
                                className="barra-favoravel"
                                style={{
                                    width: `${projeto.votosFavoraveis / projeto.totalDeputados * 100}%`
                                }}
                            />

                            <div
                                className="barra-contrario"
                                style={{
                                    width: `${projeto.votosContrarios / projeto.totalDeputados * 100}%`
                                }}
                            />

                        </div>

                        <div className="detalhes-votacao-info">
                            
                            {projeto.status === 0 && (
                                <p className="detalhes-temporizador">
                                    <strong>Tempo restante:</strong>{" "}
                                    <span>{getTempo(projeto)}</span>
                                </p>
                            )}

                            <p>
                                <strong>Quórum mínimo:</strong>{" "}
                                {projeto.quorumMinimo} deputados
                            </p>

                            <p>
                                <strong>Total de deputados:</strong>{" "}
                                {projeto.totalDeputados}
                            </p>

                            <p>
                                <strong>Prazo:</strong>{" "}
                                {new Date(projeto.prazo * 1000)
                                    .toLocaleString("pt-BR")}
                            </p>

                        </div>

                    </section>

                    {podeVotar && (

                        <section className="detalhes-card">

                            <h2>Registrar meu voto</h2>

                            <p>
                                Manifeste sua decisão sobre este Projeto de Lei.
                                Após o registro na blockchain, seu voto não
                                poderá ser alterado.
                            </p>

                            <div className="detalhes-acoes-voto">

                                <button
                                    className="botao-voto favoravel"
                                    onClick={() => handleVoto(true)}
                                    disabled={votando}
                                >
                                     Votar a favor
                                </button>

                                <button
                                    className="botao-voto contrario"
                                    onClick={() => handleVoto(false)}
                                    disabled={votando}
                                >
                                     Votar contra
                                </button>

                            </div>

                            {votando && (
                                <p className="detalhes-voto-processando">
                                    Aguardando confirmação da transação...
                                </p>
                            )}

                        </section>

                    )}

                    {podeFinalizarVotacao && (

                        <section className="detalhes-card">

                            <h2>Encerramento da votação</h2>

                            <p>
                                O prazo de votação foi encerrado.
                                Finalize a votação para consolidar o
                                resultado na blockchain.
                            </p>

                            <button
                                className="botao-finalizar"
                                onClick={handleFinalizarVotacao}
                                disabled={finalizando}
                            >
                                {finalizando
                                    ? "Finalizando votação..."
                                    : "Finalizar votação"}
                            </button>

                        </section>

                    )}

                    <section className="detalhes-card">

                        <h2>Votação nominal</h2>

                        <p>
                            Acompanhe o voto individual de cada deputado.
                        </p>

                        <div className="detalhes-tabela-container">

                            <table className="detalhes-tabela">

                                <thead>
                                    <tr>
                                        <th>Deputado</th>
                                        <th>Endereço</th>
                                        <th>Voto</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {projeto.votos.map(deputado => (

                                        <tr key={deputado.endereco}>

                                            <td>{deputado.nome}</td>

                                            <td title={deputado.endereco}>
                                                {deputado.endereco.slice(0, 6)}
                                                ...
                                                {deputado.endereco.slice(-4)}
                                            </td>

                                            <td>
                                                <span
                                                    className={`detalhes-voto-status voto-${deputado.voto}`}
                                                >
                                                    {getVotoStatus(deputado.voto)}
                                                </span>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    </section>

                    <section className="detalhes-card">

                        <h2>Documento do projeto de lei</h2>

                        <p>
                            Consulte o documento original registrado pelo autor
                            e verifique sua integridade através da blockchain.
                        </p>

                        <div className="detalhes-documento">

                            <span className="documento-icone">📄</span>

                            <div className="documento-info">

                                <strong>
                                    Projeto de Lei nº {projeto.indice + 1}.pdf
                                </strong>

                                {integridade === null && (
                                    <span>Documento ainda não verificado</span>
                                )}

                                {integridade === true && (
                                    <span className="documento-verificado">
                                        ✓ Integridade verificada
                                    </span>
                                )}

                                {integridade === false && (
                                    <span className="documento-erro">
                                        {erroDoc}
                                    </span>
                                )}

                            </div>

                            <button
                                className="botao-visualizar-documento"
                                onClick={handleVerPDF}
                                disabled={verificandoDoc}
                            >
                                Visualizar PDF
                            </button>
                            
                            <button
                                className="botao-documento"
                                onClick={handleBaixaPDF}
                                disabled={verificandoDoc}
                            >
                                {verificandoDoc
                                    ? "Verificando..."
                                    : "Verificar e baixar PDF"}
                            </button>

                        </div>

                    </section>

                    <section className="detalhes-card">

                        <h2>Registro na blockchain</h2>

                        <p>
                            Informações que identificam o projeto
                            e o documento registrado na blockchain.
                        </p>

                        <div className="detalhes-registro">

                            <strong>Endereço do contrato</strong>

                            <code>{projeto.endereco}</code>

                        </div>

                        <div className="detalhes-registro">

                            <strong>Hash SHA-256 do documento</strong>

                            <code>{projeto.hash}</code>

                        </div>

                    </section>

                </div>

                <footer className="initial-footer">
                    <span>LeiChain © 2026</span>
                    <span>
                        Transparência • Participação • Tecnologia
                    </span>
                </footer>

            </main>

        </div>
        </div>
    );
}

export default DetalhesProjeto;