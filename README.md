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
npm run dev -- --host 0.0.0.0
```

### 5. Rodar o backend (Terminal 4)
```sh
cd backend
npm start -- --host 0.0.0.0
```

### Eventos dos Smart Contracts

A aplicação utiliza eventos emitidos pelos contratos inteligentes para atualizar dinamicamente a interface, sem a necessidade de recarregar manualmente a página.

Foram implementados três eventos:

- **`NovoPL`**: emitido pelo contrato `ProjetoLeiFactory` quando um novo projeto de lei é cadastrado, permitindo atualizar a listagem de projetos.
- **`NovoVoto`**: emitido pelo contrato `ProjetoLeiFactory` quando um deputado registra seu voto, permitindo atualizar as informações da votação.
- **`EstadoPL`**: emitido pelo contrato `ProjetoLei` quando a votação é finalizada, permitindo atualizar o status do projeto para aprovado, reprovado ou sem quórum.

No frontend, os eventos são capturados por meio de listeners da biblioteca Ethers.js, gerenciados pelo hook `useEffect` do React. Ao receber um evento, a aplicação consulta novamente os dados na blockchain e atualiza a interface. Os listeners são removidos durante a desmontagem dos componentes para evitar registros duplicados e consumo desnecessário de recursos.

## Backend
No backend está a lógica associada ao banco de dados.
As seguntes dependências foram instaladas:
* express: Responsável por criar o servidor e as rotas HTTP.
* cors: Responsável por permitir requisições do frontend ao backend.
* multer: Responsável por receber os arquivos PDF.
* better-sqlite3: Responsável por manipular o banco SQLite.

## Abra [http://localhost:5173](http://localhost:5173) (com o IP da máquina host).


## Drive com Projetos de Lei Fictícios para Teste
* Link do drive com dos PL's para teste: [https://drive.google.com/drive/folders/1eC0ijGmDPOkYrxhVUDatUf3W68j47xXy?usp=sharing]






