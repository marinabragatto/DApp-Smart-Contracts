import { useEffect, useState, createContext, useInsertionEffect } from "react";
import { getFactory } from "../contracts/contracts";
import { getDeputadoName } from "../contracts/contracts";
import { getSigner } from "../services/blockchain";
import { ethers } from "ethers";

export const WalletContext = createContext(null);

function WalletProvider({children}){

    const [provider, SetProvider] = useState(null);
    const [account, SetAccount] = useState(null);
    const [signer, SetSigner] = useState(null);
    const [contract, SetContract] = useState(null);
    const [isDept, SetIsDept] = useState(null);
    const [nomeDept, SetNomeDept] = useState(null);
    const [factory, SetFactory] = useState(null);



    async function handleAccountChange(accounts) {
            if(accounts.length === 0){
                SetAccount(null);
                SetSigner(null);
                SetNomeDept(null);
                SetIsDept(false);
                SetFactory(null);
            }
            else{
                SetAccount(accounts[0]);
                const sig = await getSigner(provider);
                const factory = await getFactory(sig);
                const nomeDept = await getDeputadoName(factory, accounts[0]);
                console.log("nome depto:" , nomeDept);
                SetSigner(sig); 
                SetNomeDept(nomeDept);
                SetFactory(factory);
                SetIsDept(Boolean(nomeDept));
            }

    }

    useInsertionEffect(() => {
        async function recuperarConecxao(){
            if(!window.ethereum) return;

            try{
                 const accounts = await window.ethereum.request({ method: "eth_accounts"});

                 if (accounts.length === 0) return;

                 const prov = new ethers.BrowserProvider(window.ethereum);
                 const sig = await prov.getSigner(accounts[0]);
                 const factory = await getFactory(sig);
                 const nomeDept = await getDeputadoName(factory, accounts[0]);

                 SetProvider(prov);
                 SetAccount(accounts[0]);
                 SetSigner(sig); 
                 SetNomeDept(nomeDept);
                 SetFactory(factory);
                 SetIsDept(Boolean(nomeDept));
            }
            catch(error){
                console.error("Erro ao recuperar conexão:", error);
            }
        }

        recuperarConecxao();
        
    }, []);


    useEffect(() =>{
        if(!window.ethereum || !provider) return;

        window.ethereum.on("accountsChanged", handleAccountChange);
        
        // remove os listeners antigos
        return () => { window.ethereum.removeListener("accountsChanged", handleAccountChange); };
    },[provider]);

    return (
        <WalletContext.Provider
            value={{
                provider,
                account,
                signer,
                contract,
                nomeDept,
                isDept,
                factory,

                SetIsDept,
                SetNomeDept,
                SetFactory,
                SetProvider,
                SetAccount,
                SetSigner,
                SetContract
            }}        
        >
            {children}

        </WalletContext.Provider>
    );

}

export default WalletProvider;