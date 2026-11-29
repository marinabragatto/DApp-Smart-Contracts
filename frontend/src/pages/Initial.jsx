import { useContext, useEffect, useState } from "react"
import { 
    connectWallet, 
    getCurrentNetwork, 
    getProvider, 
    getSigner,
    changeTestNetwork
} from "../services/blockchain";
import { useNavigate } from "react-router-dom";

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


    return (
        <div className="initial-page">

            <main className="initial-container">

                <header className="initial-header">
                    <div className="initial-logo">⚖</div>
                    <h1>LeiChain</h1>
                    <p>Democracia e transparência em blockchain</p>
                </header>

                <section className="initial-welcome">
                    <h2>
                        Bem-vindo ao <span>LeiChain</span>
                    </h2>

                    <p>
                        Uma plataforma que utiliza a tecnologia blockchain
                        para tornar o processo legislativo mais transparente
                        e acessível.
                    </p>

                    <button
                        className="connect-button"
                        onClick={handleMetaMask}
                        disabled={connecting}
                    >
                        {connecting
                            ? "Conectando..."
                            : "Conectar com MetaMask"
                        }
                        {!connecting && <span>→</span>}
                    </button>

                    

                    <small>
                        Conecte sua carteira para acessar a plataforma.
                    </small>
                </section>

                <section className="initial-features">

                    <div className="feature-card">
                        <div className="feature-icon">📄</div>
                        <h3>Projetos de lei</h3>
                        <p>
                            Consulte os projetos cadastrados e acompanhe
                            suas propostas legislativas.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon">📊</div>
                        <h3>Votações</h3>
                        <p>
                            Acompanhe as votações, seus resultados e
                            as decisões legislativas.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon">🔗</div>
                        <h3>Blockchain</h3>
                        <p>
                            Transparência e rastreabilidade das
                            informações por meio de registros descentralizados.
                        </p>
                    </div>

                </section>

                <footer className="initial-footer">
                    LeiChain © 2026
                    <span>Transparência • Participação • Tecnologia</span>
                </footer>

            </main>

        </div>
    );
}   

export default Initial