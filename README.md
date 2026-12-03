
# LeiChain — Democracia e Transparência em Blockchain

A LeiChain é uma aplicação descentralizada (DApp) desenvolvida para a disciplina de Blockchain e Smart Contracts da Universidade Federal do Espírito Santo (UFES).

O sistema simula o processo legislativo de criação, votação e acompanhamento de projetos de lei, utilizando contratos inteligentes na rede Ethereum para garantir transparência, rastreabilidade e integridade das informações.

## Funcionalidades

- Autenticação por meio da carteira MetaMask.
- Identificação de deputados e cidadãos.
- Cadastro de projetos de lei por deputados autorizados.
- Registro de votos favoráveis e contrários.
- Controle de prazo, quórum e resultado das votações.
- Acompanhamento dos projetos e votos registrados.
- Atualização dinâmica da interface por meio de eventos.
- Armazenamento, visualização e download de documentos PDF com verificação de integridade.

## Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| Solidity | Desenvolvimento dos contratos inteligentes |
| Ethereum / Sepolia | Rede blockchain |
| Hardhat | Compilação, deploy e testes unitários |
| Ethers.js | Comunicação com os contratos inteligentes |
| React e Vite | Desenvolvimento do frontend |
| MetaMask | Conexão de carteiras e assinatura de transações |
| Node.js e Express | Desenvolvimento do backend |
| SQLite | Armazenamento dos documentos PDF |
| SHA-256 | Verificação de integridade dos documentos |

## Arquitetura dos contratos inteligentes

O sistema utiliza o padrão de projeto **Contract Factory**, permitindo a criação dinâmica de contratos inteligentes para cada projeto de lei.

- **ProjetoLeiFactory:** responsável pelo cadastro de deputados, controle de acesso, criação e gerenciamento dos contratos filhos.
- **ProjetoLei:** responsável pelo armazenamento das informações de um projeto, registro dos votos, controle do prazo e determinação do resultado da votação.

Os contratos utilizam modifiers para restringir operações e garantir o cumprimento das regras de votação.

## Eventos dos Smart Contracts

A aplicação utiliza três eventos para atualizar dinamicamente a interface:

| Evento | Contrato emissor | Finalidade |
|---|---|---|
| `NovoPL` | ProjetoLeiFactory | Notificar a criação de um projeto |
| `NovoVoto` | ProjetoLeiFactory | Notificar o registro de um voto |
| `EstadoPL` | ProjetoLei | Notificar a finalização da votação |

Os eventos são capturados por listeners da biblioteca Ethers.js, gerenciados pelo hook `useEffect` do React.

Ao receber um evento, o frontend consulta novamente os dados na blockchain e atualiza a interface sem a necessidade de recarregar a página. Os listeners são removidos durante a desmontagem dos componentes.

## Armazenamento e integridade dos documentos

A LeiChain utiliza uma abordagem híbrida de armazenamento:

- **On-chain:** informações dos projetos, votos, resultados e hash SHA-256 dos documentos.
- **Off-chain:** arquivos PDF armazenados em um banco de dados SQLite.

Ao recuperar um documento, a aplicação calcula novamente seu hash e compara com o valor registrado na blockchain. Caso os valores sejam diferentes, o acesso ao documento é bloqueado.

Essa abordagem permite verificar a integridade dos arquivos sem os elevados custos de armazenamento diretamente na blockchain.

## Estrutura do projeto

```text
DApp-Smart-Contracts/
├── contracts/       # Contratos inteligentes
├── ignition/        # Scripts de deploy
├── test/            # Testes unitários
├── frontend/        # Interface React
├── backend/         # API e banco de dados
└── hardhat.config.js
```

## Como executar

### 1. Instalar as dependências

```bash
npm install

cd frontend
npm install
cd ..

cd backend
npm install
cd ..
```

### 2. Configurar a rede Sepolia

Configure as variáveis necessárias para o deploy:

```bash
npx hardhat vars set INFURA_API_KEY
npx hardhat vars set SEPOLIA_PRIVATE_KEY
```

### 3. Compilar e implantar os contratos

```bash
npx hardhat compile

npx hardhat run ignition/modules/ProjetoLeiFactory.cjs --network sepolia
```

Certifique-se de que o endereço do contrato implantado esteja configurado no frontend.

### 4. Executar o backend

```bash
cd backend
npm start
```

### 5. Executar o frontend

Em outro terminal:

```bash
cd frontend
npm run dev
```

Acesse: http://localhost:5173

Conecte sua carteira MetaMask à rede Sepolia para utilizar a aplicação.

Configure também o endereço da API no arquivo `frontend/src/services/documentos.js`, conforme o ambiente de execução.

## Testes unitários

Os testes foram desenvolvidos utilizando Hardhat, Mocha e Chai, contemplando as regras de negócio e as restrições dos contratos inteligentes.

Para executar:

```bash
npx hardhat test --config hardhat.config_teste.js
```

## Execução em rede local

Para disponibilizar o frontend a outros dispositivos conectados à mesma rede:

```bash
cd frontend
npm run dev -- --host 0.0.0.0
```

A aplicação poderá ser acessada pelo endereço IP da máquina hospedeira, na porta 5173.

O backend também deverá estar acessível aos dispositivos clientes.

---

Projeto acadêmico desenvolvido na Universidade Federal do Espírito Santo (UFES).
