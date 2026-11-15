// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

contract ProjetoLei {
    // prazo do projeto
    uint256 public prazo;

    // endereço do contrato factory que criou esse
    address public projetoLeiFactory;

    // quem propôs o projeto
    string public autor;
    
    // título do projeto
    string public titulo;
    
    // resumo do objetivo do projeto
    string public ementa;
    
    // explicação da necessidade e relevância do projeto
    string public justificativa;

    // status do projeto
    // aprovado - passa para próxima etapa
    // reprovado - não segue para as póximas fases
    // não há quórum - não houve votos suficientes
    string public status;

    // total de deputados a votar
    uint public quorumMinimo;
    uint public totalDeputados;
    uint public contadorVotos;

    // mapping com os votos dos deputados para um determinado PL
    // true == voto 'sim'
    // false == voto 'não'
    mapping(address => bool) votos;

    // como o padrão do mapping é inicializar os campos bool com false
    // será usado um novo mapping para armazenar que já votou
    mapping(address => bool) votou;

    // endereço de deputados que votaram
    address[] public deputados;

    // evento que emite o estado final de um PL
    event EstadoPL(address indexed _enderecoContrato, string _status);

    constructor(string memory _autor, string memory _titulo, string memory _ementa, string memory _justificativa, uint _quorumMinimo, uint _totalDeputados){
        require(bytes(_autor).length > 0, "Autor nao informado");
        require(bytes(_titulo).length > 0, "Titulo nao informado");
        require(bytes(_ementa).length > 0, "Ementa nao informado");
        require(bytes(_justificativa).length > 0, "Justificativa nao informado");
        require(_totalDeputados > 0, "Total de deputados invalido");
        require(_quorumMinimo == (_totalDeputados / 2) + 1, "Quorum minimo invalido");

        autor = _autor;
        titulo = _titulo;
        ementa = _ementa;
        justificativa = _justificativa;
        quorumMinimo = _quorumMinimo;
        totalDeputados = _totalDeputados;
        contadorVotos = 0;

        projetoLeiFactory = msg.sender;

        prazo = block.timestamp + 2 minutes;
    }

    modifier restricaoChamada(){
        require(msg.sender == projetoLeiFactory, "Funcao so pode ser chamado por meio do contrato factory");
        _;
    }

    modifier prazoFinalizado(){
        require(block.timestamp < prazo, "Prazo de votacao encerrado");
        _;
    }

    function vota(address _enderecoDeputado, bool _voto) public restricaoChamada prazoFinalizado{
        require(bytes(status).length == 0, "Projeto de lei ja finalizado");
        require(votou[_enderecoDeputado] == false, "Deputado ja votou");

        votos[_enderecoDeputado] = _voto;
        votou[_enderecoDeputado] = true;

        deputados.push(_enderecoDeputado);

        contadorVotos += 1;
    }

    function finalizaVotacao() public restricaoChamada {
        require(bytes(status).length == 0, "Projeto de lei ja finalizado");
        require(block.timestamp >= prazo || contadorVotos == totalDeputados, "Votacao ainda em andamento");

        if (contadorVotos < quorumMinimo) {
            status = "Nao ha quorum";
        } 
        else {
            uint votosFavoraveis = contaVotosFavoraveis();
            if (votosFavoraveis > contadorVotos / 2) {
                status = "aprovado";
            } 
            else {
                status = "reprovado";
            }
        }

        emit EstadoPL(address(this), status);
}

    function contaVotosFavoraveis() public view restricaoChamada returns(uint) {
        uint votosFavoraveis = 0;

        for (uint256 i = 0; i < deputados.length; i++) {
            if (votou[deputados[i]]) {
                if(votos[deputados[i]]){
                    votosFavoraveis += 1;
                }
            }
        }

        return votosFavoraveis;
    }
}