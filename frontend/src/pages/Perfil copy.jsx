import { useContext, useEffect, useState } from "react"
import { connectWallet, getCurrentNetwork, getProvider, getSigner } from "../services/blockchain";

import { useLocation, useNavigate } from "react-router-dom";
import {WalletContext}  from "../context/WalletContext";
    

function Perfil(){
    const {account, provider, signer, nomeDept} = useContext(WalletContext);
    const navigate = useNavigate();
    // deputadoName= getDeputado(account)


    if(!account){
        return (
            <div>
                <h2>Você precisa conectar sua carteira!</h2>
                <button onClick={()=>navigate("/")}>Voltar</button>
            </div>
        );
    }

    return(
        <div className="Perfil">
            <h1>⚖️ LeiChain</h1>
            <h1>Meu Perfil</h1>
            <p>Conta Conectada:</p>
            <strong>{account} </strong>
            <strong>{nomeDept}</strong>


        </div>
    )
}   

export default Perfil