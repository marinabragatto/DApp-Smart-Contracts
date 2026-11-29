import { useContext, useEffect, useState } from "react"
import { 
    connectWallet, 
    getCurrentNetwork, 
    getProvider, 
    getSigner 
} from "../services/blockchain";
import { useNavigate } from "react-router-dom";

import { WalletContext } from "../context/WalletContext";
import { getDeputadoName, getFactory } from "../contracts/contracts";
// import "../styles/CriarProjeto.css";

import Navbar from "../components/Navbar";
import '../styles/CriarProjeto.css';
import { registrarProjetoLei } from "../contracts/contracts";
import { ethers } from "ethers";
import { armazenarDocumento } from "../services/documentos";

function CriarProjeto(){

    const [titulo, setTitulo] = useState("");
    const [ementa, setEmenta] = useState("");
    const [arquivo, setArquivo] = useState(null);
    const [justificativa, setJustificativa] = useState("");

    const {factory, nomeDept, account} = useContext(WalletContext);
    const navigate = useNavigate();

    async function handleSubmit(e){
        e.preventDefault(); 

        console.log("Botão clicado!");
        try{

            console.log("Conta do contexto:", account);

            console.log("Conta da MetaMask:",
                await window.ethereum.request({
                    method: "eth_accounts"
                })
            );

            console.log("Conta do signer:",
                await factory.runner.getAddress()
            );

            console.log("Nome do deputado:", nomeDept);
            if(!arquivo){
                throw new Error("Selecione um arquivo do tipo PDF");
            }

            // Lê todo o conteúdo binário do arquivo PDF
            const buffer = await arquivo.arrayBuffer();
            // Cria uma representação do conteúdo do arquivo como uma sequência de bytes
            const bytes = new Uint8Array(buffer);
            // Cada elemento dessa sequência pode assumir valores de 0 a 255
            const hashProjeto = ethers.sha256(bytes);
            // armazena o documento no banco de dados
            const documento = await armazenarDocumento(arquivo);
            if (documento.hash !== hashProjeto) {
                throw new Error("Os hashes do documento não correspondem");
            }

            console.log("Hash do PDF:", hashProjeto);
            
            await registrarProjetoLei(factory, nomeDept, titulo, ementa, justificativa, hashProjeto);

            alert("Projeto de Lei registrado com sucesso!");
            
            navigate("/listar-projetos");
        } 
        catch(error){
            console.error("Erro ao registrar projeto:", error);
            alert("Erro ao registrar o Projeto de Lei.");
        }
    } 
   



    return (
        <div className="dashboard">

            <Navbar nomeDept={nomeDept} active="criar-projeto" />

            <main className="main-content">

                <header className="topbar">
                    <div>
                        <span className="breadcrumb">
                            LeiChain / Perfil / Criar projeto
                        </span>
                        <h1>Criar projeto de lei</h1>
                    </div>

                    <div className="wallet-info">
                        <span className="wallet-status"></span>
                        <span>Carteira conectada</span>
                        <strong>
                            {account.slice(0, 6)}...{account.slice(-4)}
                        </strong>
                    </div>
                </header>

                <section className="welcome">
                    <div>
                        <span className="welcome-tag">ÁREA LEGISLATIVA</span>
                        <h2>Apresente uma nova proposta</h2>
                        <p>
                            Preencha as informações abaixo para cadastrar
                            um novo projeto de lei na plataforma.
                        </p>
                    </div>

                    <div className="welcome-symbol">⚖️</div>
                </section>

                <section className="section create-project-section">

                    <div className="section-heading">
                        <div>
                            <h2>Informações do projeto</h2>
                            <p>
                                Informe os dados necessários para cadastrar
                                sua proposta legislativa.
                            </p>
                        </div>
                    </div>

                    <form
                        className="project-form"
                        onSubmit={handleSubmit}
                    >

                        <div className="form-group">
                            <label htmlFor="autor">
                                Autor do projeto
                            </label>

                            <input
                                id="autor"
                                type="text"
                                value={nomeDept || ""}
                                readOnly
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="titulo">
                                Título do projeto
                            </label>

                            <input
                                id="titulo"
                                type="text"
                                placeholder="Informe o título do projeto de lei"
                                value={titulo}
                                onChange={(e) => setTitulo(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="ementa">
                                Ementa
                            </label>

                            <textarea
                                id="ementa"
                                placeholder="Apresente um resumo da proposta legislativa"
                                value={ementa}
                                onChange={(e) => setEmenta(e.target.value)}
                                rows={4}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="justificativa">
                                Justificativa
                            </label>

                            <textarea
                                id="justificativa"
                                placeholder="Descreva as razões e a importância da proposta"
                                value={justificativa}
                                onChange={(e) => setJustificativa(e.target.value)}
                                rows={5}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="arquivo">
                                Documento do Projeto de Lei
                            </label>

                            <input
                                id="arquivo"
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={(e) => setArquivo(e.target.files[0] || null)}
                                required
                            />

                            <span className="field-description">
                                Selecione o documento do projeto em formato PDF.
                                Seu hash será calculado automaticamente.
                            </span>
                        </div>

                        <div className="form-actions">

                            <button
                                type="button"
                                className="cancel-button"
                                onClick={() => navigate("/perfil")}
                            >
                                Cancelar
                            </button>

                            <button
                                type="submit"
                                className="primary-button"
                            >
                                Criar projeto <span>→</span>
                            </button>

                        </div>

                    </form>
                </section>

                <footer className="footer">
                    <span>LeiChain © 2026</span>
                    <span>Transparência • Participação • Tecnologia</span>
                </footer>

            </main>
        </div>
    );
}   

export default CriarProjeto