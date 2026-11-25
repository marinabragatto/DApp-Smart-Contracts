import { Contract, ethers } from "ethers";

import ContractAddress from "../assets/contract-address.json";
import FactoryArtifact from "../../../artifacts/contracts/ProjetoLeiFactory.sol/ProjetoLeiFactory.json"

export async function getDeputadoName(factory, account){
    const nome = await factory.nomesDeputados(account);
    console.log(nome);
    return nome;
}


export async function getFactory(signer){
    console.log("Endereço da Factory:", ContractAddress.ProjetoLeiFactory);

    
    const factory = new ethers.Contract(
        ContractAddress.ProjetoLeiFactory,
        FactoryArtifact.abi,
        signer
    );

    return factory;
}


export async function registrarProjetoLei(factory, autor, titulo, ementa, justificativa, hash_projeto){
    console.log("Endereço da Factory:", ContractAddress.ProjetoLeiFactory);

    const retorno = await factory.criaProjetoLei(autor, titulo, ementa, justificativa, hash_projeto);

}


export async function getTodosProjetosLei(factory){
    console.log("Endereço da Factory:", ContractAddress.ProjetoLeiFactory);

    const retorno = await factory.getProjetosLei();
    console.log(retorno);
    return retorno;

    // tem que ver como retorna

}