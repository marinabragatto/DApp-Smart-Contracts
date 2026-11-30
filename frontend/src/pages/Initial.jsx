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
import banner from "../assets/planalto.png"
import { WalletContext } from "../context/WalletContext";
import { getDeputadoName, getFactory } from "../contracts/contracts";
import "../styles/Initial.css";

function Initial(){
    const navigate = useNavigate();
    const [connecting, setConnecting] = useState(false);
    const {SetAccount, SetProvider, SetSigner, SetIsDept, SetNomeDept, provider, SetFactory} = useContext(WalletContext);
    

    async function handleMetaMask() {
        try{
            setConnecting(true);

            await changeTestNetwork(31337);

            const prov = getProvider();
            console.log("Provider:", prov);
            const acc = await connectWallet(prov);
            const sig = await getSigner(prov);
            const factory = await getFactory(sig);
            const nomeDept = await getDeputadoName(factory, acc);
            
            SetProvider(prov);
            SetSigner(sig);
            SetAccount(acc);
            SetNomeDept(nomeDept);
            SetFactory(factory);
            SetIsDept(Boolean(nomeDept));
            navigate("/perfil");

        }
        catch (error){
            console.error(error);
        }
    }

    async function handleNetwork() {
        try{
            const net = getCurrentNetwork(provider);
        }
        catch (error){
            console.error(error);
        }


        console.log(window.ethereum.selectedAddress);
    }

    async function handleAccount() {
        try{
            // console.log("account:" , account);
            // console.log("provider", provider);

        }
        catch (error){
            console.error(error);
        }
    }



// Dentro do seu componente (mantenha seu useState/handleMetaMask/connecting):
    return (
    <div className="initial-page">
        <main className="initial-container">

            {/* ===== CABEÇALHO ===== */}
            <header className="initial-header">

                 <div
                    className="initial-header-banner"
                    style={{ backgroundImage: `url(${banner})` }}
                    aria-hidden="true"
                /> 
                
                <div className="initial-header-content">
                    <div className="initial-brand">
                        <div className="initial-logo">
                       <img src={logo} alt="LeiChain" />
                            
                        </div>

                        <div className="initial-brand-text">
                            <h1>LeiChain</h1>
                            <p>Democracia e transparência em blockchain</p>
                        </div>
                    </div>

                    <button
                        className="connect-button"
                        onClick={handleMetaMask}
                        disabled={connecting}
                    >
                        <svg
                            className="connect-icon"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <circle cx="12" cy="7.5" r="4.5" />
                            <path d="M3 21c0-4.4 4-7 9-7s9 2.6 9 7z" />
                        </svg>
                        {connecting ? "Conectando..." : "Conectar com MetaMask"}
                    </button>
                </div>

                <div className="initial-header-stripe" />
            </header>

            {/* ===== SERVIÇOS ===== */}
            <section className="initial-services">

                <h2>Serviços para Você</h2>

                {/* Divisor decorativo */}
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
                    <span>Transparência • Participação • Tecnologia</span>
                </footer>
            </section>

        </main>
    </div>
    );
}   

export default Initial