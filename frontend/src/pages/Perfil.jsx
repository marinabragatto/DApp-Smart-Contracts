import { useContext, useEffect, useState } from "react"
import { connectWallet, getCurrentNetwork, getProvider, getSigner } from "../services/blockchain";

import { useLocation, useNavigate } from "react-router-dom";
import {WalletContext}  from "../context/WalletContext";
import "../styles/Perfil.css";    
import NavbarGeral from "../components/NavbarGeral";
import iconProjetos from "../assets/papeis.png";
import iconVotacoes from "../assets/voto.png";
import LayersIcon from "../assets/pencil.png";

function Perfil(){
    const {account, nomeDept} = useContext(WalletContext);
    const navigate = useNavigate();

    
    async function handleCriarProjeto(){
        navigate("/criar-projeto");
    }

    async function handleListarProjetos(){
        navigate("/projetos/todos");
    }

    async function handleListarMeusProjetos(){
        navigate("/projetos/meus");
    }

    if(!account){
        return (
            <div>
                <h2>Você precisa conectar sua carteira!</h2>
                <button onClick={()=>navigate("/")}>Voltar</button>
            </div>
        );
    }

    return (
        <div className="initial-page">
            <main className="initial-container">

                <NavbarGeral />

                <section className="perfil-content">

                    <span className="perfil-tag">
                        {nomeDept ? "ÁREA LEGISLATIVA" : "ÁREA DO CIDADÃO"}
                    </span>

                    <h1>
                        {nomeDept
                            ? `Bem vindo(a), ${nomeDept}!`
                            : "Bem vindo(a) ao LeiChain!"}
                    </h1>

                    <p className="perfil-sub">
                        {nomeDept
                            ? "Acesse as ferramentas disponíveis para seu mandato."
                            : "Explore os projetos e acompanhe as votações."}
                    </p>

                    <div className="initial-features perfil-features">

                        {nomeDept ? (
                            <>
                                <article
                                    className="feature-card perfil-card"
                                    onClick={handleCriarProjeto}
                                >
                                    <h3>Criar Projeto de Lei</h3>
                                    <div className="feature-icon">
                                        <img src={iconProjetos} alt="" />
                                    </div>
                                    <p>
                                        Apresente uma nova proposta legislativa
                                        para votação.
                                    </p>
                                </article>

                                <article
                                    className="feature-card perfil-card"
                                    onClick={handleListarProjetos}
                                >
                                    <h3>Votar em Projetos</h3>
                                    <div className="feature-icon">
                                        <img src={iconVotacoes} alt="" />
                                    </div>
                                    <p>
                                        Consulte propostas em andamento e
                                        registre seu voto.
                                    </p>
                                </article>

                                <article
                                    className="feature-card perfil-card"
                                    onClick={handleListarMeusProjetos}
                                >
                                    <h3>Meus Projetos</h3>
                                    <div className="feature-icon">
                                        <img src={LayersIcon} alt="" />
                                    </div>
                                    <p>
                                        Acompanhe os projetos que você
                                        apresentou.
                                    </p>
                                </article>
                            </>
                        ) : (
                            <>
                                <article
                                    className="feature-card perfil-card"
                                    onClick={handleListarProjetos}
                                >
                                    <h3>Projetos de Lei</h3>
                                    <div className="feature-icon">
                                        <img src={iconProjetos} alt="" />
                                    </div>
                                    <p>
                                        Consulte os projetos cadastrados
                                        na plataforma.
                                    </p>
                                </article>

                                <article
                                    className="feature-card perfil-card"
                                    onClick={handleListarProjetos}
                                >
                                    <h3>Acompanhar Votações</h3>
                                    <div className="feature-icon">
                                        <img src={iconVotacoes} alt="" />
                                    </div>
                                    <p>
                                        Veja os resultados e o andamento
                                        das votações legislativas.
                                    </p>
                                </article>
                            </>
                        )}

                    </div>

                    <footer className="initial-footer">
                        <strong>LeiChain © 2026</strong>
                        <span>Transparência • Participação • Tecnologia</span>
                    </footer>

                </section>
            </main>
        </div>
    );
}


export default Perfil