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

        registraDeputado("Deputado yurimutz", 0xE7dba95Cf0460310de0c5b204b9D9ac8Af2872bd);
        registraDeputado("Deputada milenacurtinhas", 0x594a13Bf356dE3fDFA7b183e7dF6e0e0c4A88aCa);
        registraDeputado("Deputada malu", 0x33B1f361A797a2Fb7651213e47dFa8179914a224);
        registraDeputado("Deputado rafaelmatos", 0xb8EB4486b49Af8398fC6441C5CC4655Cd500ceDC);
        registraDeputado("Deputada Thais", 0x5a6A2d497400d4c4d10c57ff891F4b2353fa13a6);
        registraDeputado("Deputada Marina", 0xDCb6bCf88360B77c717B2f01b2fB4aEBf4003447);
        registraDeputado("Deputada jcquadros", 0xe050AF79F810fcC80cE2333E43Bd2987d7A1A51D);

        totalDeputados = 7;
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