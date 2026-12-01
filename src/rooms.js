//const { randomBytes } = require('crypto');
const { randomInt } = require('crypto');

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 3;

const rooms = new Map();

// function generateCode() {
//   let code;
//   do {
//     const bytes = randomBytes(CODE_LENGTH);
//     code = Array.from(bytes)
//       .map(b => CODE_ALPHABET[b % CODE_ALPHABET.length])
//       .join('');
//   } while (rooms.has(code));
//   return code;
// }

function generateCode() {
  let code;
  do {
    code = String(randomInt(0, 1000)).padStart(CODE_LENGTH, '0');
  } while (rooms.has(code));
  return code;
}

function createRoom(hostSocketId, hostName, mode = 4) {
  const code = generateCode();
  const room = {
    code,
    mode,
    hostSocketId,
    players: [{ socketId: hostSocketId, name: hostName, score: 0, ready: false }],
    level: null,         
    state: 'waiting',    
    createdAt: Date.now(),
  };
  rooms.set(code, room);
  return room;
} 

function getRoom(code) {
  return rooms.get(code) || null;
}

function joinRoom(code, socketId, name) {
  const room = rooms.get(code);
  if (!room) return { error: 'Комната не найдена' };
  // if (room.state !== 'waiting') return { error: 'Игра уже началась' };
  if (room.players.some(p => p.socketId === socketId)) {
    return { error: 'Ты уже в этой комнате' };
  }
  room.players.push({ socketId, name, score: 0, ready: false });
  return { room };
}

function leaveRoom(code, socketId) {
  const room = rooms.get(code);
  if (!room) return;
  room.players = room.players.filter(p => p.socketId !== socketId);
  if (room.players.length === 0) {
    rooms.delete(code);
    console.log(`Комната ${code} удалена (пустая)`);
  } else if (room.hostSocketId === socketId && room.players.length > 0) {
    // хост ушёл — передаём права следующему
    room.hostSocketId = room.players[0].socketId;
  }
}

function deleteRoom(code) {
  rooms.delete(code);
}

function findRoomBySocket(socketId) {
  for (const room of rooms.values()) {
    if (room.players.some(p => p.socketId === socketId)) return room;
  }
  return null;
}

// Раз в 10 минут чистим комнаты старше 1 часа
setInterval(() => {
  const oneHourAgo = Date.now() - 60 * 60 * 1000;
  for (const [code, room] of rooms) {
    if (room.createdAt < oneHourAgo) {
      rooms.delete(code);
      console.log(`Комната ${code} удалена (устарела)`);
    }
  }
}, 10 * 60 * 1000);

module.exports = {
  createRoom,
  getRoom,
  joinRoom,
  leaveRoom,
  deleteRoom,
  findRoomBySocket
};