
import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { WalletContext } from "../context/WalletContext";

import {
    connectWallet,
    getProvider,
    getSigner,
    changeTestNetwork
} from "../services/blockchain";

import { getDeputadoName, getFactory } from "../contracts/contracts";

import logo from "../assets/jus.png";
import banner from "../assets/planalto.png";

import "../styles/Initial.css";

function Navbar() {
    const navigate = useNavigate();
    const [connecting, setConnecting] = useState(false);

    const {
        SetAccount,
        SetProvider,
        SetSigner,
        SetIsDept,
        SetNomeDept,
        SetFactory
    } = useContext(WalletContext);

    async function handleMetaMask() {
        try {
            setConnecting(true);

            // await changeTestNetwork(31337);
            await changeTestNetwork(11155111);


            const prov = getProvider();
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

        } catch (error) {
            console.error(error);
        } finally {
            setConnecting(false);
        }
    }

    return (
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
    );
}

export default Navbar;
