const socket = io();

const board =
document.getElementById('board');

const turno =
document.getElementById('turno');

const resultado =
document.getElementById('resultado');

const ranking =
document.getElementById('ranking');

const questionBox =
document.getElementById('questionBox');

const dice =
document.getElementById('dice');

const rollBtn =
document.getElementById('rollBtn');

const startGame =
document.getElementById('startGame');

const nomesInputs = [

document.getElementById('p1'),
document.getElementById('p2'),
document.getElementById('p3'),
document.getElementById('p4')

];

const perguntas = [

{
fase:'Iniciação',

q:'Qual documento autoriza oficialmente o projeto?',

o:[
'Cronograma',
'Termo de Abertura',
'EAP',
'Plano de Custos'
],

correta:'Termo de Abertura'
},

{
fase:'Planejamento',

q:'Qual ferramenta define as entregas do projeto?',

o:[
'EAP',
'Canvas',
'Dashboard',
'Backlog'
],

correta:'EAP'
},

{
fase:'Execução',

q:'Qual fase executa o trabalho planejado?',

o:[
'Encerramento',
'Monitoramento',
'Execução',
'Iniciação'
],

correta:'Execução'
},

{
fase:'Monitoramento',

q:'O caminho crítico está ligado a qual controle?',

o:[
'Tempo',
'RH',
'Aquisição',
'Stakeholder'
],

correta:'Tempo'
},

{
fase:'Encerramento',

q:'Qual etapa finaliza oficialmente o projeto?',

o:[
'Planejamento',
'Execução',
'Kickoff',
'Encerramento'
],

correta:'Encerramento'
},

{
fase:'Planejamento',

q:'Qual área gerencia orçamento?',

o:[
'Custos',
'Riscos',
'Escopo',
'Qualidade'
],

correta:'Custos'
},

{
fase:'Execução',

q:'Stakeholders são?',

o:[
'Interessados',
'Clientes VIP',
'Gerentes',
'Programadores'
],

correta:'Interessados'
},

{
fase:'Monitoramento',

q:'Qual processo mede desempenho?',

o:[
'Controle',
'Kickoff',
'Integração',
'Execução'
],

correta:'Controle'
},

{
fase:'Encerramento',

q:'Qual documento registra lições aprendidas?',

o:[
'Canvas',
'Registro',
'Plano de Projeto',
'Backlog'
],

correta:'Registro'
},

{
fase:'Iniciação',

q:'Quem aprova oficialmente o projeto?',

o:[
'Sponsor',
'Analista',
'RH',
'Cliente'
],

correta:'Sponsor'
}

];

const tipos = [

'normal',
'normal',
'normal',
'normal',
'normal',
'normal',
'normal',

'bonus',

'penalidade',

'sorte',

'azar',

'desafio'

];

for(let i=1;i<=50;i++){

    const cell =
    document.createElement('div');

    const tipo =
    tipos[
        Math.floor(
            Math.random()*tipos.length
        )
    ];

    cell.className =
    'cell '+tipo;

    cell.dataset.tipo = tipo;

    let emoji = '⬜';

    if(tipo==='bonus') emoji='🟩';
    if(tipo==='penalidade') emoji='🟥';
    if(tipo==='sorte') emoji='🟨';
    if(tipo==='azar') emoji='🟪';
    if(tipo==='desafio') emoji='🟦';

    if(i===50){

    cell.className =
    'cell final';

    cell.innerHTML =
    '🏆<br>FINAL';

}else{

    cell.innerHTML =
    emoji+'<br>Casa '+i;

}

    board.appendChild(cell);

}

const casas =
document.querySelectorAll('.cell');

const jogadores = [

{
nome:'Jogador 1',
posicao:0,
classe:'player player1'
},

{
nome:'Jogador 2',
posicao:0,
classe:'player player2'
},

{
nome:'Jogador 3',
posicao:0,
classe:'player player3'
},

{
nome:'Jogador 4',
posicao:0,
classe:'player player4'
}

];

let jogadorAtual = 0;

function render(){

    document
    .querySelectorAll('.player')
    .forEach(p=>p.remove());

    jogadores.forEach(j=>{

        const p =
        document.createElement('div');

        p.className = j.classe;

        casas[j.posicao]
        .appendChild(p);

    });

    ranking.innerHTML = jogadores
    .map(j=>
        `${j.nome} - Casa ${j.posicao+1}`
    )
    .join('<br>');

    turno.innerHTML =
    '🎯 Turno: '+
    jogadores[jogadorAtual].nome;

}

render();

socket.on(
    'atualizarJogadores',
    (lista)=>{

        console.log(
            'Jogadores online:',
            lista
        );

    }
);

startGame.onclick = ()=>{

    jogadores.forEach((j,index)=>{

        if(nomesInputs[index].value){

            j.nome =
            nomesInputs[index].value;

        }

    });

    render();

};

rollBtn.onclick = ()=>{

    dice.classList.add('spin');

    setTimeout(()=>{

        dice.classList.remove('spin');

    },1000);

    const dado =
    Math.floor(Math.random()*6)+1;

    resultado.innerHTML =
    '🎲 Resultado: '+dado;

    mostrarPergunta(dado);

};

function mostrarPergunta(dado){

    const pergunta =
    perguntas[
        Math.floor(
            Math.random()*perguntas.length
        )
    ];

    questionBox.innerHTML =

    '<h3>📘 Fase PMI: '
    + pergunta.fase +
    '</h3>' +

    '<p>'
    + pergunta.q +
    '</p>';

    const alternativas =
    [...pergunta.o];

    alternativas.sort(()=>
        Math.random()-0.5
    );

    alternativas.forEach((opcao)=>{

        const div =
        document.createElement('div');

        div.className='option';

        div.innerHTML = opcao;

        div.onclick = ()=>{

            if(opcao === pergunta.correta){

                alert('✅ Correto');

                mover(dado);

            }else{

                alert('❌ Errou');

            }

            questionBox.innerHTML='';

            proximoTurno();

        };

        questionBox.appendChild(div);

    });

}

async function mover(passos){

    for(let i=0;i<passos;i++){

        jogadores[
            jogadorAtual
        ].posicao++;

        if(
            jogadores[jogadorAtual]
            .posicao >= casas.length
        ){

            jogadores[
                jogadorAtual
            ].posicao =
            casas.length -1;

            mostrarVitoria(
    jogadores[jogadorAtual].nome
);

            break;

        }

        render();

        socket.emit(
    'moverJogador',
    {
        posicao:
        jogadores[jogadorAtual]
        .posicao
    }
);

        await esperar(350);

        verificarCasaEspecial();

    }

}

function esperar(ms){

    return new Promise(resolve=>{

        setTimeout(resolve,ms);

    });

}

function proximoTurno(){

    jogadorAtual++;

    if(
        jogadorAtual >= jogadores.length
    ){

        jogadorAtual = 0;

    }

    render();

}

function verificarCasaEspecial(){

    const casaAtual =
    casas[
        jogadores[jogadorAtual]
        .posicao
    ];

    const tipo =
    casaAtual.dataset.tipo;

    if(tipo==='bonus'){

        alert('🟩 BÔNUS! Avance +2');

        jogadores[jogadorAtual]
        .posicao += 2;

    }

    if(tipo==='penalidade'){

        alert('🟥 PENALIDADE! Volte -2');

        jogadores[jogadorAtual]
        .posicao -= 2;

        if(
            jogadores[jogadorAtual]
            .posicao < 0
        ){

            jogadores[jogadorAtual]
            .posicao = 0;

        }

    }

    if(tipo==='sorte'){

        alert('🟨 SORTE! Jogue novamente');

    }

    if(tipo==='azar'){

        alert('🟪 AZAR! Perdeu turno');

        proximoTurno();

    }

    if(tipo==='desafio'){

        alert(
            '🟦 DESAFIO PMI! Próxima pergunta valerá bônus'
        );

    }

    render();

}

function mostrarVitoria(nome){

    const tela =
    document.getElementById(
        'victoryScreen'
    );

    const texto =
    document.getElementById(
        'winnerText'
    );

    texto.innerHTML =
    '🏆 '+nome+' VENCEU!';

    tela.style.display='flex';

}