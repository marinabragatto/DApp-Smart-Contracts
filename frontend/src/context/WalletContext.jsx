import { useEffect, useState, createContext } from "react";
import { getFactory } from "../contracts/contracts";
import { getDeputadoName } from "../contracts/contracts";
import { getSigner } from "../services/blockchain";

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
                SetIsDept(nomeDept !== null);
            }

    }

    useEffect(() =>{
        window.ethereum.on("accountsChanged", handleAccountChange)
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