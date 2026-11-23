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

function Initial(){
    const navigate = useNavigate();

    const {SetAccount, SetProvider, SetSigner, SetIsDept, SetNomeDept, provider} = useContext(WalletContext);
    

    async function handleMetaMask() {
        try{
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
            SetIsDept(nomeDept !== null);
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


    return(
        <div className="Initial" style={{ fontFamily: "sans-serif", textAlign: "center", padding: "40px" }}>
            <h1>⚖️ LeiChain</h1>
            <p>Leis e contratos de forma transparente na blockchain.</p>

            <div>
                <h2>Bem-vindo</h2>
                <button onClick={handleMetaMask}>Conectar com MetaMask</button>
                <button onClick={handleNetwork}>Verifica Network</button>
            </div>
          
        </div>
    )
}   

export default Initial