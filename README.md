# Projeto De Lei

DApp de votação da disciplina de **Blockchain** - UFES.

Esta entrega roda numa **blockchain local** do Hardhat, com contas de teste.

---
### 1. Instalar as dependências

```sh
npm install
cd frontend
npm install
cd ..
```

### 2. Subir a blockchain local (Terminal 1)

```sh
npx hardhat node
```

Deixe este terminal aberto.

### 3. Publicar o contrato (Terminal 2)

```sh
npx hardhat run ignition/modules/ProjetoLeiFactory.cjs --network localhost
```

### 4. Rodar o site (Terminal 3)

```sh
cd frontend
npm run dev
```

Abra [http://localhost:5173](http://localhost:5173).




# Sample Hardhat Project

This project demonstrates a basic Hardhat use case. It comes with a sample contract, a test for that contract, and a Hardhat Ignition module that deploys that contract.

Try running some of the following tasks:

```shell
npx hardhat help
npx hardhat test
REPORT_GAS=true npx hardhat test
npx hardhat node
npx hardhat ignition deploy ./ignition/modules/Lock.js
```




