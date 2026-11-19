import { ethers } from "hardhat";
import { useState } from "react";


const HARDHAT_NETWORK_ID = "31337" // AQUI SERÁ PRECISO MUDAR DEPOIS, POIS ESSA EH A REDE LOCAL DE TESTE (DEPOIS SERÁ SEPOLIA)


export function Dapp() {
    const [account, setAccount] = useState(null);
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);




    async function walletConnection()  {
        try{
            const provider = new ethers.BrowserProvider(window.ethereum);
            const accounts = await provider.send("eth_requestAccounts", []);
            const account = accounts[0];
            const signer =  await provider.getSigner(); 
            setProvider(provider);
            setSigner(signer);
            setAccount(account);

        } catch(error){
            console.log(error);
        }
        
        // const provider = new ethers.BrowserProvider(window.ethereum); 
        // const signer =  await provider.getSigner();
        // const address = await signer.getAddress(); 
        // const network = await provider.getNetwork();

        // if(network.chainId() !== HARDHAT_NETWORK_ID){
        //     console.log("ERRO NAO EH A REDE DE TESTE");
            
        // }
    }

    async function addDefaultTestNet(){
        
    }
}