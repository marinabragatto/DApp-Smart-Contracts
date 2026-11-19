const { expect } = require("chai");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");
const { anyValue } = require("@nomicfoundation/hardhat-chai-matchers/withArgs");
const { time } = require("@nomicfoundation/hardhat-network-helpers");
const crypto = require("node:crypto") // hash


describe("Projeto de Lei Factory", function () {

    async function deployPLFixture() {
        const PL = await ethers.getContractFactory("ProjetoLeiFactory");
        const [owner, addr1, addr2, addr3, addr4, addr5, addr6] = await ethers.getSigners();
        const hardhatPL = await PL.deploy();
        await hardhatPL.waitForDeployment();

        return { PL, hardhatPL, owner, addr1, addr2, addr3, addr4, addr5, addr6 };
    }

    describe("Deployment", function () {

        it("Should set the right owner", async function () {
            const { hardhatPL, owner } = await loadFixture(deployPLFixture);
            expect(await hardhatPL.administrador()).to.equal(owner.address);
        });

    });

    describe("Transactions", function () {
        it("Should fail if sender doesn't have permition to execute an actions", async function () {

            const hash = crypto.createHash('sha256');
            hash.update('some data');
            const hash_arquivo = "0x" + hash.digest('hex')
            const { hardhatPL } = await loadFixture(deployPLFixture);

            await expect(hardhatPL.criaProjetoLei("thais", "PL da natureza", "Preservar a fauna", "Muito desmatamento acontecendo", hash_arquivo)) // um hash aqui teria que colocar
                .to.be.revertedWith("Usuario nao possui permissao para realizar esta acao");

        });

        it("Should emit NovoPL events", async function () {
            const { hardhatPL, addr1 } = await loadFixture(deployPLFixture);
            
            const hash = crypto.createHash('sha256');
            hash.update('some data');
            const hash_arquivo = "0x" + hash.digest('hex')

            await expect(hardhatPL.connect(addr1).criaProjetoLei("dep1", "PL da natureza", "Preservar a fauna", "Muito desmatamento acontecendo", hash_arquivo))
                .to.emit(hardhatPL, "NovoPL").withArgs(anyValue, "PL da natureza");
        });

        it("Should emit NovoVoto events", async function () {
            const { hardhatPL, addr1 } = await loadFixture(deployPLFixture);

            const hash = crypto.createHash('sha256');
            hash.update('some data');
            const hash_arquivo = "0x" + hash.digest('hex')
            
            // Primeiro cria o projeto de lei
            await hardhatPL.connect(addr1).criaProjetoLei("dep1", "PL da natureza", "Preservar a fauna", "Muito desmatamento acontecendo", hash_arquivo);
            const endereco = await hardhatPL.PL(0);
            
            await expect(hardhatPL.connect(addr1).connect(addr1).votaProjetoLei(0, true))
                .to.emit(hardhatPL, "NovoVoto").withArgs(endereco, addr1.address, anyValue);
        });

        it("Should reject direct voting on child contract", async function () {
            const { hardhatPL, addr1 } = await loadFixture(deployPLFixture);
            
            const hash = crypto.createHash('sha256');
            hash.update('some data');
            const hash_arquivo = "0x" + hash.digest('hex')
            
            await hardhatPL.connect(addr1).criaProjetoLei("dep1", "PL da natureza", "Preservar a fauna", "Muito desmatamento acontecendo", hash_arquivo);
            const endereco = await hardhatPL.PL(0);
            // Obter a instância do contrato ProjetoLei
            const projeto = await ethers.getContractAt("ProjetoLei", endereco);
            
            await expect(projeto.connect(addr1).vota(addr1.address, true))
                .to.be.revertedWith("Funcao so pode ser chamado por meio do contrato factory");
        });

        it("Should prevent duplicate votes", async function () {
            const { hardhatPL, addr1 } = await loadFixture(deployPLFixture);

            const hash = crypto.createHash('sha256');
            hash.update('some data');
            const hash_arquivo = "0x" + hash.digest('hex')

            await hardhatPL.connect(addr1).criaProjetoLei("dep1", "PL da natureza", "Preservar a fauna", "Muito desmatamento acontecendo", hash_arquivo);
            await hardhatPL.connect(addr1).votaProjetoLei(0, true);

            await expect(hardhatPL.connect(addr1).votaProjetoLei(0, true))
                .to.be.revertedWith("Deputado ja votou");
        });

        it("Should emit EstadoPL event", async function () {
            const { hardhatPL, addr1, addr2, addr3, addr4, addr5 } = await loadFixture(deployPLFixture);

            const hash = crypto.createHash('sha256');
            hash.update('some data');
            const hash_arquivo = "0x" + hash.digest('hex')

            await hardhatPL.connect(addr1).criaProjetoLei("dep1", "PL da natureza", "Preservar a fauna", "Muito desmatamento acontecendo", hash_arquivo);
            const endereco = await hardhatPL.PL(0);
            const projeto = await ethers.getContractAt("ProjetoLei", endereco);

            await hardhatPL.connect(addr1).votaProjetoLei(0, true);
            await hardhatPL.connect(addr2).votaProjetoLei(0, true);
            await hardhatPL.connect(addr4).votaProjetoLei(0, true);
            await hardhatPL.connect(addr5).votaProjetoLei(0, true);

            await expect(hardhatPL.connect(addr3).votaProjetoLei(0, false))
                .to.emit(projeto, "EstadoPL").withArgs(endereco, 1); // 1 eh aprovado em solidity
        });

        it("Should finalize PL after deadline", async function () {
            const { hardhatPL, addr1, addr2 } = await loadFixture(deployPLFixture);

            const hash = crypto.createHash('sha256');
            hash.update('some data');
            const hash_arquivo = "0x" + hash.digest('hex')

            await hardhatPL.connect(addr1).criaProjetoLei("dep1", "PL da natureza", "Preservar a fauna", "Muito desmatamento acontecendo", hash_arquivo);
            const endereco = await hardhatPL.PL(0);
            const projeto = await ethers.getContractAt("ProjetoLei", endereco);

            await hardhatPL.connect(addr1).votaProjetoLei(0, true);
            await hardhatPL.connect(addr2).votaProjetoLei(0, true);

            const prazo = await projeto.prazo();
            await time.increaseTo(prazo + 1n);

            await expect(hardhatPL.finalizaProjetoLei(0))
                .to.emit(projeto, "EstadoPL");

            expect(await projeto.status()).to.equal(3);
        });

        it("Should reject votes after deadline", async function () {
            const { hardhatPL, addr1 } = await loadFixture(deployPLFixture);

            const hash = crypto.createHash('sha256');
            hash.update('some data');
            const hash_arquivo = "0x" + hash.digest('hex')

            await hardhatPL.connect(addr1).criaProjetoLei("dep1", "PL da natureza", "Preservar a fauna", "Muito desmatamento acontecendo", hash_arquivo);
            const endereco = await hardhatPL.PL(0);
            const projeto = await ethers.getContractAt("ProjetoLei", endereco);

            const prazo = await projeto.prazo();

            await time.increaseTo(prazo + 1n);

            await expect(hardhatPL.connect(addr1).votaProjetoLei(0, true))
                .to.be.revertedWith("Prazo de votacao encerrado");
        });

        it("Should allow anyone to call finalizaProjetoLei", async function () {
            const { hardhatPL, addr1, addr2, addr3, addr6 } = await loadFixture(deployPLFixture);

            const hash = crypto.createHash('sha256');
            hash.update('some data');
            const hash_arquivo = "0x" + hash.digest('hex')

            await hardhatPL.connect(addr1).criaProjetoLei("dep1", "PL da natureza", "Preservar a fauna", "Muito desmatamento acontecendo", hash_arquivo);
            const endereco = await hardhatPL.PL(0);
            const projeto = await ethers.getContractAt("ProjetoLei", endereco);

            await hardhatPL.connect(addr1).votaProjetoLei(0, true);
            await hardhatPL.connect(addr2).votaProjetoLei(0, true);
            await hardhatPL.connect(addr3).votaProjetoLei(0, false);

            const prazo = await projeto.prazo();
            await time.increaseTo(prazo + 1n);

            await expect(hardhatPL.connect(addr6).finalizaProjetoLei(0))
                .to.emit(projeto, "EstadoPL");

            expect(await projeto.status()).to.equal(1);
        });

    });
});