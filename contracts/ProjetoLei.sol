// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

contract ProjetoLei {
    
    struct Projeto {
        string  autor; // quem propôs o projeto
        string titulo; // título do projeto
        string ementa;  // resumo do objetivo do projeto
        string justificativa; // explicação da necessidade e relevância do projeto
        bytes32 hash_arquivo; // hash do arquivo
    }
  
    enum StatusProjeto
    {
        EM_VOTACAO, // Votacao ocorrendo
        APROVADO, // Passa para próxima etapa
        REPROVADO, // Não segue para as póximas fases
        SEM_QUORUM // Não houve votos suficientes
    }

    enum TipoVoto{
        PENDENTE,
        CONTRA,
        FAVORAVEL
    }

    Projeto public projeto;

    StatusProjeto public status;

    // prazo do projeto
    uint256 public prazo;

    // endereço do contrato factory que criou esse
    address public projetoLeiFactory;
    
    // total de deputados a votar
    uint public quorumMinimo;
    uint public totalDeputados;
    uint public votosFavoraveis;
    uint public votosContrarios;


    // mapping com os votos dos deputados para um determinado PL
    mapping(address => TipoVoto) public votos;

    // endereço de deputados que votaram
    address[] public deputados;

    // evento que emite o estado final de um PL
    event EstadoPL(address indexed _enderecoContrato, StatusProjeto _status);

    constructor(string memory _autor, string memory _titulo, string memory _ementa, string memory _justificativa, uint _quorumMinimo, uint _totalDeputados, bytes32 _hash_projeto){
        require(bytes(_autor).length > 0, "Autor nao informado");
        require(bytes(_titulo).length > 0, "Titulo nao informado");
        require(bytes(_ementa).length > 0, "Ementa nao informado");
        require(bytes(_justificativa).length > 0, "Justificativa nao informado");
        require(_totalDeputados > 0, "Total de deputados invalido");
        require(_quorumMinimo == (_totalDeputados / 2) + 1, "Quorum minimo invalido");



        projeto =  Projeto(_autor, _titulo, _ementa, _justificativa, _hash_projeto);
        quorumMinimo = _quorumMinimo;
        totalDeputados = _totalDeputados;
        votosFavoraveis = 0;
        votosContrarios = 0;
        status =  StatusProjeto.EM_VOTACAO;
        projetoLeiFactory = msg.sender;

        prazo = block.timestamp + 3 minutes;
    }

    modifier restricaoChamada(){
        require(msg.sender == projetoLeiFactory, "Funcao so pode ser chamado por meio do contrato factory");
        _;
    }

    modifier prazoFinalizado(){
        require(block.timestamp < prazo, "Prazo de votacao encerrado");
        _;
    }

    function votosTotais()  public view returns (uint) {
        return votosContrarios+votosFavoraveis;
    }

    function vota(address _enderecoDeputado, bool _voto) public restricaoChamada prazoFinalizado{
        require(status == StatusProjeto.EM_VOTACAO, "Projeto de lei ja finalizado");
        require(votos[_enderecoDeputado] == TipoVoto.PENDENTE, "Deputado ja votou");
        
        if (_voto == true){
            votos[_enderecoDeputado] = TipoVoto.FAVORAVEL;
            votosFavoraveis++;
        }
        else if(_voto == false){
            votos[_enderecoDeputado] = TipoVoto.CONTRA;
            votosContrarios++;
        }

        deputados.push(_enderecoDeputado);

        
    }

    function finalizaVotacao() public restricaoChamada {
        
        require(status == StatusProjeto.EM_VOTACAO, "Projeto de lei ja finalizado");
        require(block.timestamp >= prazo || votosTotais() == totalDeputados, "Votacao ainda em andamento");

        if (votosTotais() < quorumMinimo) {
            status = StatusProjeto.SEM_QUORUM;
        } 
        else {
            if (votosFavoraveis > votosTotais() / 2) {
                status = StatusProjeto.APROVADO;
            } 
            else {
                status = StatusProjeto.REPROVADO;
            }
        }

        emit EstadoPL(address(this), status);
    }

}