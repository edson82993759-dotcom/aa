const express =
require('express');

const app = express();

const http =
require('http').createServer(app);

const io =
require('socket.io')(http);

app.use(
    express.static('public')
);

const jogadores = [];

io.on('connection',(socket)=>{

    console.log(
        'Jogador conectado:',
        socket.id
    );

    jogadores.push({

        id:socket.id,

        posicao:0

    });

    io.emit(
        'atualizarJogadores',
        jogadores
    );

    socket.on(
        'moverJogador',
        (dados)=>{

            const jogador =
            jogadores.find(
                j=>j.id===socket.id
            );

            if(jogador){

                jogador.posicao =
                dados.posicao;

            }

            io.emit(
                'atualizarJogadores',
                jogadores
            );

        }
    );

    socket.on('disconnect',()=>{

        const index =
        jogadores.findIndex(
            j=>j.id===socket.id
        );

        if(index !== -1){

            jogadores.splice(index,1);

        }

        io.emit(
            'atualizarJogadores',
            jogadores
        );

        console.log(
            'Jogador saiu'
        );

    });

});

http.listen(3000,()=>{

    console.log(
        'Servidor online na porta 3000'
    );

});