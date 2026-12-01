// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import "./ProjetoLei.sol";

contract ProjetoLeiFactory {
    address public administrador;

    // array de contratos ProjetoLei
    ProjetoLei[] public PL;

    // mapping com os endereços dos deputados
    mapping(string => address) public enderecosDeputados;
    
    // mapping com os nomes dos deputados
    mapping(address => string) public nomesDeputados;

    address[] public deputadosCadastrados;

    uint public totalDeputados;

    // eventos que ajudam 'off-chain applications' a entender oq acontece no contrato
    event NovoPL(address indexed _enderecoContrato, string _tituloPL);
    event NovoVoto(address indexed _enderecoContrato, address indexed _enderecoDeputado, string _nomeDeputado);


    constructor(){
        administrador = msg.sender;

        registraDeputado("dep1", 0x70997970C51812dc3A010C7d01b50e0d17dc79C8);
        registraDeputado("dep2", 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC);
        registraDeputado("dep3", 0x90F79bf6EB2c4f870365E785982E1f101E93b906);
        registraDeputado("dep4", 0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65);
        registraDeputado("dep5", 0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc);
        registraDeputado("Deputada Marina", 0xDCb6bCf88360B77c717B2f01b2fB4aEBf4003447);

        totalDeputados = 5;
    }

    modifier acessoRestrito() {
        require(bytes(nomesDeputados[msg.sender]).length != 0, "Usuario nao possui permissao para realizar esta acao");_;
    }

    // registrando deputados de teste
    function registraDeputado(string memory _nome, address _endereco) internal {
        require(bytes(_nome).length > 0, "Nome nao informado");
        require(_endereco != address(0), "Endereco nao informado");
        require(enderecosDeputados[_nome] == address(0), "Deputado ja cadastrado");
        require(bytes(nomesDeputados[_endereco]).length == 0, "Endereco ja cadastrado");

        enderecosDeputados[_nome] = _endereco;
        nomesDeputados[_endereco] = _nome;

        deputadosCadastrados.push(_endereco);
    }

    function criaProjetoLei(string memory _autor, string memory _titulo, string memory _ementa, string memory _justificativa, bytes32 _hash_projeto) public acessoRestrito {
        ProjetoLei pl = new ProjetoLei(_autor, _titulo, _ementa, _justificativa, (totalDeputados/2)+1, totalDeputados, _hash_projeto);
        PL.push(pl);

        emit NovoPL(address(pl), _titulo);
    }

    function votaProjetoLei(uint256 _indicePL, bool _voto) public acessoRestrito {
        ProjetoLei(address(PL[_indicePL])).vota(msg.sender, _voto);

        emit NovoVoto(address(PL[_indicePL]), msg.sender, nomesDeputados[msg.sender]);

        // se todos os deputados votam finaliza a votação
        if(ProjetoLei(address(PL[_indicePL])).votosTotais() == totalDeputados){
            finalizaProjetoLei(_indicePL);
        }
    }

    // qualquer usuário pode chamar essa função para finalizar o PL
    // primeiro ela verifica ou se o prazo do PL acabou ou se todos os deputados votaram
    // caso o prazo tenha acabado e nem todos tenham votados, verifica-se se houve o quorum minimo
    function finalizaProjetoLei(uint256 _indicePL) public{
        ProjetoLei(address(PL[_indicePL])).finalizaVotacao();
    }

    function getProjetosLei() public view returns (ProjetoLei[] memory){
        return PL;
    }

    function getDeputados() public view returns (address[] memory){
        return deputadosCadastrados;
    }


}