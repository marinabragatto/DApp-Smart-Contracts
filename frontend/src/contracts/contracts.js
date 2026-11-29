import { Contract, ethers } from "ethers";

import ContractAddress from "../assets/contract-address.json";
import FactoryArtifact from "../../../artifacts/contracts/ProjetoLeiFactory.sol/ProjetoLeiFactory.json"
import ProjetoLeiArtifact from "../../../artifacts/contracts/ProjetoLei.sol/ProjetoLei.json";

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

    // aguarda o envio da transação
    const transacao = await factory.criaProjetoLei(autor, titulo, ementa, justificativa, hash_projeto);
    // aguarda a confirmação na blockchain
    const retorno = await transacao.wait();

    return retorno;
}

// retorna o contrato de um PL dado o endereco deste, a interface do contrato ProjetoLei (abi) e o signer associado a factory
export function getContratoPL(factory, endereco){
    return new ethers.Contract(endereco, ProjetoLeiArtifact.abi, factory.runner);
}

export async function getTodosProjetosLei(factory){
    console.log("Endereço da Factory:", ContractAddress.ProjetoLeiFactory);

    const enderecosProjetos = await factory.getProjetosLei();
    const enderecosDeputados = await factory.getDeputados();

    const deputados = [];
    for(const end of enderecosDeputados){
        const nome =  await factory.nomesDeputados(end);

        deputados.push({endereco: end, nome: nome});
    }

    const projetosLei = [];
    for(let i = 0; i < enderecosProjetos.length; i++){
        // instanciação de cada contrato filho
        const contratoPL = getContratoPL(factory, enderecosProjetos[i]);
        
        const dados = await contratoPL.projeto();
        const status = await contratoPL.status();
        const prazo = await contratoPL.prazo();
        const quorumMinimo = await contratoPL.quorumMinimo();
        const votosFavoraveis = await contratoPL.votosFavoraveis();
        const votosContrarios = await contratoPL.votosContrarios();
        const totalDeputados = await contratoPL.totalDeputados();

        const votos = [];
        for(const dep of deputados){
            const voto = await contratoPL.votos(dep.endereco);

            votos.push({endereco: dep.endereco, nome: dep.nome, voto: Number(voto)});
        }

        projetosLei.push({
            indice: i,
            endereco: enderecosProjetos[i],
            autor: dados.autor,
            titulo: dados.titulo,
            ementa: dados.ementa,
            justificativa: dados.justificativa,
            hash: dados.hash_arquivo,
            status: Number(status),
            prazo: Number(prazo),
            quorumMinimo: Number(quorumMinimo),
            votosFavoraveis: Number(votosFavoraveis),
            votosContrarios: Number(votosContrarios),
            totalDeputados: Number(totalDeputados),
            votos: votos
        });

    }

    return projetosLei;
}

export async function getProjetoLei(factory, endereco) {

    const enderecosProjetos = await factory.getProjetosLei();

    const indice = enderecosProjetos.findIndex(e => e.toLowerCase() === endereco.toLowerCase());

    if (indice === -1) {
        throw new Error("Projeto de Lei não encontrado");
    }

    const contratoPL = new getContratoPL(factory, endereco);

    const dados = await contratoPL.projeto();
    const status = await contratoPL.status();
    const prazo = await contratoPL.prazo();
    const quorumMinimo = await contratoPL.quorumMinimo();
    const votosFavoraveis = await contratoPL.votosFavoraveis();
    const votosContrarios = await contratoPL.votosContrarios();
    const totalDeputados = await contratoPL.totalDeputados();
    const enderecosDeputados = await factory.getDeputados();

    const votos = [];
    for (const enderecoDeputado of enderecosDeputados) {
        const nome = await factory.nomesDeputados(enderecoDeputado);
        const voto = await contratoPL.votos(enderecoDeputado);

        votos.push({endereco: enderecoDeputado, nome: nome, voto: Number(voto)});
    }

    return {
        indice: indice,
        endereco: endereco,
        autor: dados.autor,
        titulo: dados.titulo,
        ementa: dados.ementa,
        justificativa: dados.justificativa,
        hash: dados.hash_arquivo,
        status: Number(status),
        prazo: Number(prazo),
        quorumMinimo: Number(quorumMinimo),
        votosFavoraveis: Number(votosFavoraveis),
        votosContrarios: Number(votosContrarios),
        totalDeputados: Number(totalDeputados),
        votos: votos
    };
}

export async function votarProjetoLei(factory, indice, voto){
    const transacao = await factory.votaProjetoLei(indice, voto);
    const retorno = await transacao.wait();

    return retorno;
}

export async function finalizarProjetoLei(factory, indice){
    const transacao =  await factory.finalizaProjetoLei(indice);
    const retorno = await transacao.wait();
    
    return retorno;
}