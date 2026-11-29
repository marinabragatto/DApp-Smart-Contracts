import { ethers } from "ethers";
import React, { useState } from "react";

const HARDHAT_NETWORK_ID = "31337" // AQUI SERÁ PRECISO MUDAR DEPOIS, POIS ESSA EH A REDE LOCAL DE TESTE (DEPOIS SERÁ SEPOLIA)
const SEPOLIA_NETWORK_ID = "31337" // AQUI SERÁ PRECISO MUDAR DEPOIS, POIS ESSA EH A REDE LOCAL DE TESTE (DEPOIS SERÁ SEPOLIA)

import ContractData from "../assets/contract-address.json"
import ProjetoLeiFactory from "../assets/contract-address.json"


export function getProvider(){
    if (!window.ethereum)
        throw new Error("No MetaMask");

    const provider = new ethers.BrowserProvider(window.ethereum);

    return provider;
}

export async function changeTestNetwork(chainId) {
    await window.ethereum.request({
        "method": "wallet_switchEthereumChain",
        "params": [{"chainId": ethers.toBeHex(chainId)}]
    })
}

export async function getCurrentNetwork(provider){
    const network = await provider.getNetwork();
    console.log("connect to network: ", network.name, network.chainId);
}

export async function connectWallet(provider){
    const accounts = await provider.send("eth_requestAccounts", []);
    console.log("contas", accounts);
    if(!accounts || !accounts.length) throw new Error(`No MetaMask account allowed`);
    return accounts[0];
}

export async function getSigner(provider){
    return await provider.getSigner(); 
}

export async function connectContract(provider){
    const contract = new ethers.Contract();
    return contract;
}

