import { ethers } from "ethers";

const API_URL = "http://192.168.0.13:3001";

export async function armazenarDocumento(arquivo) {

    // FormData permite enviar o arquivo pelo frontend
    const formData = new FormData();
    formData.append("arquivo", arquivo);

    const resposta = await fetch(`${API_URL}/documentos`, {
        method: "POST",
        body: formData
    });

    if(!resposta.ok){
        throw new Error("Erro ao armazenar o documento");
    }
    
    return await resposta.json();
}

export async function recuperarDocumento(hash){
    const resposta = await fetch(`${API_URL}/documentos/${hash}`);

    if(!resposta.ok){
        throw new Error("Documento não encontrado");
    }

    const buffer = await resposta.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const hashCalculado = ethers.sha256(bytes);

    // verifica a integridade do documento (compara o hash que estava na blockchain com o do documento no banco)
    if (hashCalculado.toLowerCase() !== hash.toLowerCase()) {
        throw new Error("Falha na verificação de integridade do documento");
    }

    // Blob representa dados binarios do arquivo, permitindo que o navegador visualize ou baixe o PDF
    return new Blob([buffer], {type: "application/pdf"});
}