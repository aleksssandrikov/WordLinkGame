require('dotenv').config()

const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');

const { loadCache, isCacheReady, isValid, isValidDB } = require('./src/cache');
const { pickRand, getRandInt, alternateWord } = require('./src/utils/helpers');
const {
  createRoom, getRoom, joinRoom, leaveRoom, findRoomBySocket
} = require('./src/rooms');

const app = express();
const server = http.createServer(app); 
const io = new Server(server, {
  cors: { origin: '*' }                        // разрешаем подключения с фронта
});

const PORT = process.env.PORT || 3000;
const ROOM_MODE = 4;

app.use(cors());
app.use(express.static('public'));

async function start() {
    try {
        server.listen(PORT, () => {
            console.log(`Сервер запущен на http://192.168.0.110:${PORT}`);
        });
    } catch (err) {
        console.error('Не удалось запустить сервер:', err);
        process.exit(1);
    }
}

app.get('/api/hello', async(req, res) => {
    res.json({ word: "Hello, Selena!" });
})

app.get('/api/words/:word', async (req, res) => {
    const { word } = req.params;
    const wordProccessed = decodeURIComponent(word).toLowerCase();

    if (isCacheReady(ROOM_MODE)) {
        res.json({word, isValid: isValid(wordProccessed, ROOM_MODE)});
    } else {
        res.json({word, isValid: isValidDB(wordProccessed, ROOM_MODE)});
    }
})

function generateChain(starting_word, words) {
    const MAX_ATTEMPTS = 2000;
    const MIN_STEPS = 5;
    const MAX_STEPS = 8;
    const steps = getRandInt(MIN_STEPS, MAX_STEPS);

    const chain = [starting_word];
    const indecies = [0];
    
    let attempt = 0;

    for (let i = 0; i < steps; i++) {
        attempt++;

        const previousWord = chain.at(-1);
        const { word: newWord, index } = alternateWord(previousWord, words, indecies.at(-1));
        const isSuccess = !chain.includes(newWord);

        if (isSuccess) {
                chain.push(newWord);
                indecies.push(index);
            } else {
                i--;
            }

        if (attempt > MAX_ATTEMPTS) {
            return { success: false };
        } 
    }
    return {
        success: true,
        start: starting_word,
        end: chain.at(-1),
        steps: steps,
        chain: chain,
        mode: ROOM_MODE
    }
}

async function generateLevel(mode) {
    try {
        const { common_words } = await loadCache(mode);
        let starting_word = pickRand(common_words);

        const MAX_ATTEMPTS = 40;
        
        let finished = false;
        let attempt = 0;

        let chain = {
            success: false,
            start: starting_word,
            end: '',
            steps: 0,
            chain: [starting_word],
            mode: ROOM_MODE
        }

        do {
            attempt++;
            starting_word = pickRand(common_words);
            chain = generateChain(starting_word, common_words);
            finished = chain.success;
        } while (!finished && attempt < MAX_ATTEMPTS);

        return chain;
    } catch (err) {
        console.error("Не удалось создать уровень", err);
        return { success: false };
    }    
}

app.get('/api/level', async (req, res) => {
        res.json(await generateLevel(ROOM_MODE));
    }
)

// ── Socket.IO: обработка событий ─────────────────────────────────
io.on('connection', (socket) => {
  console.log('Подключён:', socket.id);

  socket.on('create_room', ({ name }, callback) => {
    // if (!name || !name.trim()) {
    //   return callback({ error: 'Введи имя' });
    // }
    const room = createRoom(socket.id, name.trim(), ROOM_MODE);
    socket.join(room.code);
    console.log(`Комната ${room.code} создана игроком ${socket.id}`);
    callback({ room });
  });

  socket.on('join_room', ({ code, name }, callback) => {
    // if (!name || !name.trim()) return callback({ error: 'Введи имя' });
    if (!code) return callback({ error: 'Введи код' });

    const result = joinRoom(code.toUpperCase(), socket.id, name.trim());
    if (result.error) return callback({ error: result.error });

    socket.join(code.toUpperCase());
    console.log(`${socket.id} присоединился к ${code}`);

    // уведомляем всех в комнате, что состав изменился
    io.to(code.toUpperCase()).emit('players_updated', result.room.players);
    callback({ room: result.room });
  });

  socket.on('leave_room', ({ code }) => {
    leaveRoom(code, socket.id);
    socket.leave(code);
    io.to(code).emit('players_updated', getRoom(code)?.players ?? []);
  });

  socket.on('disconnect', () => {
    console.log('Отключён:', socket.id);
    const room = findRoomBySocket(socket.id);
    if (room) {
        leaveRoom(room.code, socket.id);
        io.to(room.code).emit('players_updated', room.players);
        console.log(`${socket.id} удалён из комнаты ${room.code}`);
    }
  });

//   socket.on('ready', async({code}) => {
//     const room = getRoom(code);
//     if (!room) return;

//     const playerFound = room.players.filter((p) => p.socketId = socket.id)
//     if (playerFound.length() === 0) return;
    
//     const player = playerFound[0];
//     player.ready = true;
//     console.log(`Player ${socket.id} is ready`)

//     io.to(code).emit('player_ready')
//   })

  socket.on('start_game', async ({ code }) => {
    console.log("Starting game...")
    const room = getRoom(code);
    console.log(room);
    if (!room) return;
    
    const playerFound = room.players.filter(p => p.socketId === socket.id)
    if (playerFound.length === 0) return;
    
    const player = playerFound[0];
    player.ready = true;
    console.log(`Player ${socket.id} is ready`);

    const allReady = room.players.every(p => p.ready === true);
    if (!allReady) {
        console.log("Не все игроки готовы");
        console.log(room);
        return
    };

    console.log("Generating level...")
    const level = await generateLevel(room.mode);
    console.log("Level generated!")

    if (!level || !level.success) {
        console.error("Ну удалось сгенерировать уровень");
        io.to(code).emit('error', {
            message: "Ну удалось сгенерировать уровень"
        });
        return;
    }
    room.level = level;
    room.state = 'playing';

    console.log("Informing players about room...", room);
    // всем в комнате — один и тот же список
    io.to(code).emit('game_started', room);
  });

  socket.on('show_answer', ({ code },  callback) => {
    console.log('Request to show answers is recieved')
    const room = getRoom(code);
    if (!room) return callback({error: "Комната не найдена"});

    console.log("Succesfull!")
    callback({ level: room.level });
  })
});

start();