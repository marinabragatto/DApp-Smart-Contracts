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

function CriarProjeto(){

    const [titulo, setTitulo] = useState("");
    const [ementa, setEmenta] = useState("");
    const [hashProjeto, setHashProjeto] = useState("");
    const [justificativa, setJustificativa] = useState("");

    const {factory, nomeDept, account} = useContext(WalletContext);

    async function handleSubmit(e){
        e.preventDefault(); 
        try{

            const placeholder_hash_arquivo = ethers.sha256(
                ethers.toUtf8Bytes("some data")
            );
            console.log(nomeDept, titulo, ementa, justificativa, hashProjeto);
            const saida = await registrarProjetoLei(factory, nomeDept, titulo, ementa, justificativa, placeholder_hash_arquivo);
            console.error("Projeto Registrado com Sucesso:", error);
        } catch(error){
            console.error("Erro ao registrar projeto:", error);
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
                            <label htmlFor="autor">Autor</label>
                            <input
                                id="autor"
                                type="text"
                                value={nomeDept}
                                disabled
                            />
                            <span className="field-description">
                                Deputado responsável pela proposta.
                            </span>
                        </div>

                        <div className="form-group">
                            <label htmlFor="titulo">Título do projeto</label>
                            <input
                                id="titulo"
                                type="text"
                                placeholder="Ex.: Projeto de Lei nº ..."
                                value={titulo}
                                onChange={(e) => setTitulo(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="ementa">Ementa</label>
                            <textarea
                                id="ementa"
                                placeholder="Descreva resumidamente o objetivo do projeto..."
                                value={ementa}
                                onChange={(e) => setEmenta(e.target.value)}
                                rows={3}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="justificativa">Justificativa</label>
                            <textarea
                                id="justificativa"
                                placeholder="Apresente os motivos e fundamentos da proposta..."
                                value={justificativa}
                                onChange={(e) => setJustificativa(e.target.value)}
                                rows={6}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="hashProjeto">
                                Hash do projeto (bytes32)
                            </label>
                            <input
                                id="hashProjeto"
                                type="text"
                                placeholder="0x..."
                                value={hashProjeto}
                                onChange={(e) => setHashProjeto(e.target.value)}
                                required
                            />
                            <span className="field-description">
                                Informe um hash hexadecimal de 32 bytes,
                                começando com 0x.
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