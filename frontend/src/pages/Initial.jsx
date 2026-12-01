import { useContext, useEffect, useState } from "react"
import { 
    connectWallet, 
    getCurrentNetwork, 
    getProvider, 
    getSigner,
    changeTestNetwork
} from "../services/blockchain";
import { useNavigate } from "react-router-dom";
import logo from "../assets/jus.png";
import iconProjetos from "../assets/papeis.png";
import iconVotacoes from "../assets/voto.png";
import iconBlockchain from "../assets/blockchain.png"

import { WalletContext } from "../context/WalletContext";
import { getDeputadoName, getFactory } from "../contracts/contracts";
import "../styles/Initial.css";
import NavBar from "../components/Navbar";


function Initial(){
    const navigate = useNavigate();
    const [connecting, setConnecting] = useState(false);
    const {SetAccount, SetProvider, SetSigner, SetIsDept, SetNomeDept, provider, SetFactory} = useContext(WalletContext);
    

    


    return (
    <div className="initial-page">
        <main className="initial-container">

           <NavBar  />

            <section className="initial-services">

                <h2>Serviços para Você</h2>

                <div className="initial-divider" aria-hidden="true">
                    <span />
                    <i />
                    <span />
                </div>

                <div className="initial-features">

                    <article className="feature-card">
                        <h3>Projetos de Lei</h3>
                        {/* Espaço do ícone */}
                        <div className="feature-icon">
                            <img src={iconProjetos} alt="" />
                        </div>
                        <p>
                            Consulte os projetos cadastrados e acompanhe
                            suas propostas legislativas.
                        </p>
                    </article>

                    <article className="feature-card">
                        <h3>Votações</h3>
                        <div className="feature-icon">
                            <img src={iconVotacoes} alt="" />
                        </div>
                        <p>
                            Acompanhe as votações, seus resultados e
                            as decisões legislativas.
                        </p>
                    </article>

                    <article className="feature-card">
                        <h3>Transparência via Blockchain</h3>
                        <div className="feature-icon">
                            <img src={iconBlockchain} alt="" />
                        </div>
                        <p>
                            Transparência e rastreabilidade das informações
                            por meio de registros descentralizados.
                        </p>
                    </article>

                </div>

                <footer className="initial-footer">
                    <strong>LeiChain © 2026</strong>
                    <span> Transparência • Participação • Tecnologia</span>
                </footer>
            </section>

        </main>
    </div>
    );
}   

export default Initial