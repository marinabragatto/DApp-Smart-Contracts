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

### 5. Rodar o backend (Terminal 4)
```sh
cd backend
npm start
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

## Abra [http://localhost:5173](http://localhost:5173).


## Pendências 
### 1. Testar o funcionamento do sistema
Todos os eventos foram implementados, mas confere se ta tudo certo.
Como testar:
* Abre duas abas do frontend (localhost:5173)
* Espera alguns segundinhos para os listeners de eventos começarem
* Na primeira aba vai pra parte de PL's 
* Na segunda cria um novo PL
* Resultado: o pl deve aparecer na primeira sem necessidade de atualizar a página
* Testar também os eventos de finalizar o projeto e novo voto (tanto nas abas de Porjetos de lei como nos detalhes de um projeto - consultar projeto -)
* Link do drive com dos PL's para teste: [https://drive.google.com/drive/folders/1eC0ijGmDPOkYrxhVUDatUf3W68j47xXy?usp=sharing]

### 2. Finalização do frontend 
* tem umas rotas que não levam a lugar nenhum - tirar ou arrumar -
* tirar ou implementar a parte de meus pl's (teria que filtrar os pls)

### 3. Deploy dos contratos na Sepolia
### 4. Hospedagem do frontend e do backend

### **Marina, dois avisos sobre possíveis erros durante os testes locais:**

- **Erro `Nonce too high`:** pode acontecer ao reiniciar a rede local do Hardhat, pois a MetaMask mantém o histórico das transações anteriores. Para resolver, entre nas configurações da MetaMask, vá até **Avançado → Limpar dados de atividade e nonce** e tente realizar a transação novamente.

- **Projetos antigos aparecendo após reiniciar a blockchain:** mesmo após reiniciar o Hardhat e realizar um novo deploy, a aplicação pode continuar exibindo projetos antigos devido ao cache da MetaMask. Para resolver, acesse `chrome://extensions/`, desabilite a extensão da MetaMask por alguns segundos, habilite novamente e atualize a página da aplicação.

Essas soluções funcionaram durante os testes locais. São problemas relacionados à sincronização da MetaMask com a rede de desenvolvimento, e não necessariamente à implementação dos contratos.

## Para rodar acessando máquinas da própria rede:
``
npm run dev -- --host 0.0.0.0
``
Descobrir o IP da máquina host, liberar conexoes
``
hostname -I
sudo ufw allow 5173/tcp
``
Outro Computador Acessar via:
``
http://IP$DO$HOST:5173
``




