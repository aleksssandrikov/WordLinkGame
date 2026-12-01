const socket = io({
    autoConnect: true, // временно пока разрабатваем фронтенд
    reconnection: true,
    reconnectionAttempts: Infinity,   // пробуем переподключаться бесконечно
    reconnectionDelay: 2000,          // каждые 2 секунды
    reconnectionDelayMax: 10000,      // максимум — каждые 10 секунд
});

let isConnected = false;

const connectionListeners = [];

socket.on('connect', () => {
  isConnected = true;
  connectionListeners.forEach(fn => fn(true));
});

socket.on('disconnect', () => {
  isConnected = false;
  connectionListeners.forEach(fn => fn(false));
});

socket.on('connect_error', () => {
  // Не засоряем консоль — просто фиксируем, что связи нет
  isConnected = false;
  connectionListeners.forEach(fn => fn(false));
});

export function onConnectionChange(handler) {
  connectionListeners.push(handler);
}

export function getIsConnected() {
  return isConnected;
}

// ── Исходящие: клиент → сервер ─────────────────────────────────
export function emitCreateRoom(name, callback) {
  socket.emit('create_room', { name }, callback);
}

export function emitJoinRoom(code, name, callback) {
  socket.emit('join_room', { code, name }, callback);
}

export function emitStartGame(code) {
  socket.emit('start_game', { code });
}

export function emitSubmitWord(code, word, callback) {
  socket.emit('submit_word', { code, word }, callback);
}

export function emitLeaveRoom(code) {
  socket.emit('leave_room', { code });
}

export function emitShowAnswer(code, callback) {
    socket.emit('show_answer', { code }, callback);
}

// ── Входящие: сервер → клиент (подписка) ───────────────────────
export function onPlayersUpdated(handler) {
  socket.on('players_updated', handler);
}

export function onGameStarted(handler) {
  socket.on('game_started', handler);
}

export function onWordFound(handler) {
  socket.on('word_found', handler);
}

export function onRoomClosed(handler) {
  socket.on('room_closed', handler);
}

export function onError(handler) {
    socket.on('error', handler);
}