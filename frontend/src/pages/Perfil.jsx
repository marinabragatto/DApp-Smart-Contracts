import { useContext, useEffect, useState } from "react"
import { connectWallet, getCurrentNetwork, getProvider, getSigner } from "../services/blockchain";

import { useLocation, useNavigate } from "react-router-dom";
import {WalletContext}  from "../context/WalletContext";
import "../styles/Perfil.css";    

function Perfil(){
    const {account, provider, signer, nomeDept} = useContext(WalletContext);
    const navigate = useNavigate();


    if(!account){
        return (
            <div>
                <h2>Você precisa conectar sua carteira!</h2>
                <button onClick={()=>navigate("/")}>Voltar</button>
            </div>
        );
    }
    return (
        <div className="dashboard">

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

                    <button className="menu-item active">
                        <span>▦</span> Visão geral
                    </button>

                    <button className="menu-item">
                        <span>📄</span> Projetos de lei
                    </button>

                    {nomeDept && (
                        <>
                            <p className="menu-label">ÁREA DO DEPUTADO</p>
                            <button className="menu-item">
                                <span>＋</span> Criar projeto
                            </button>
                            <button className="menu-item">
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

            <main className="main-content">

                <header className="topbar">
                    <div>
                        <span className="breadcrumb">LeiChain / Perfil</span>
                        <h1>Visão geral</h1>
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
                        <span className="welcome-tag">
                            {nomeDept ? "ÁREA LEGISLATIVA" : "ÁREA DO CIDADÃO"}
                        </span>

                        <h2>
                            {nomeDept
                                ? `Bem-vindo(a), ${nomeDept}!`
                                : "Bem-vindo(a) ao LeiChain!"}
                        </h2>

                        <p>
                            {nomeDept
                                ? "Acompanhe projetos de lei, participe das votações e apresente novas propostas."
                                : "Acompanhe os projetos de lei e consulte as decisões do processo legislativo."}
                        </p>
                    </div>

                    <div className="welcome-symbol">⚖️</div>
                </section>

                <section className="section">
                    <div className="section-heading">
                        <div>
                            <h2>O que você deseja fazer?</h2>
                            <p>
                                {nomeDept
                                    ? "Acesse as ferramentas disponíveis para seu mandato."
                                    : "Explore os projetos e acompanhe as votações."}
                            </p>
                        </div>
                    </div>

                    <div className="action-grid">

                        {nomeDept ? (
                            <>
                                <div className="action-card create-card">
                                    <div className="card-icon">＋</div>
                                    <h3>Criar projeto de lei</h3>
                                    <p>
                                        Apresente uma nova proposta legislativa
                                        para votação.
                                    </p>
                                    <button className="primary-button">
                                        Novo projeto <span>→</span>
                                    </button>
                                </div>

                                <div className="action-card vote-card">
                                    <div className="card-icon">✓</div>
                                    <h3>Votar em projetos</h3>
                                    <p>
                                        Consulte propostas em andamento e
                                        registre seu voto.
                                    </p>
                                    <button className="secondary-button">
                                        Ver votações <span>→</span>
                                    </button>
                                </div>

                                <div className="action-card">
                                    <div className="card-icon">▤</div>
                                    <h3>Meus projetos</h3>
                                    <p>
                                        Acompanhe os projetos que você
                                        apresentou.
                                    </p>
                                    <button className="secondary-button">
                                        Consultar projetos <span>→</span>
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="action-card create-card">
                                    <div className="card-icon">📄</div>
                                    <h3>Projetos de lei</h3>
                                    <p>
                                        Consulte os projetos cadastrados
                                        na plataforma.
                                    </p>
                                    <button className="primary-button">
                                        Explorar projetos <span>→</span>
                                    </button>
                                </div>

                                <div className="action-card vote-card">
                                    <div className="card-icon">📊</div>
                                    <h3>Acompanhar votações</h3>
                                    <p>
                                        Veja os resultados e o andamento
                                        das votações legislativas.
                                    </p>
                                    <button className="secondary-button">
                                        Ver votações <span>→</span>
                                    </button>
                                </div>
                            </>
                        )}

                    </div>
                </section>

                <section className="section projects-section">
                    <div className="section-heading">
                        <div>
                            <h2>Projetos de lei recentes</h2>
                            <p>Confira as propostas cadastradas na plataforma.</p>
                        </div>

                        <button className="text-button">
                            Ver todos →
                        </button>
                    </div>

                    <div className="empty-projects">
                        <div>📑</div>
                        <h3>Nenhum projeto exibido ainda</h3>
                        <p>
                            Quando os projetos forem carregados da blockchain,
                            eles aparecerão aqui.
                        </p>
                    </div>
                </section>

                <footer className="footer">
                    <span>LeiChain © 2026</span>
                    <span>Transparência • Participação • Tecnologia</span>
                </footer>

            </main>
        </div>
    );
}


export default Perfil