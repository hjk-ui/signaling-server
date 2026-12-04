const http = require('http');
const { WebSocketServer } = require('ws');

const port = Number(process.env.PORT || 10000);
const rooms = new Map();

const httpServer = http.createServer((request, response) => {
  response.writeHead(200, { 'content-type': 'application/json' });
  response.end(JSON.stringify({ ok: true, service: 'echocall-signaling' }));
});

const websocketServer = new WebSocketServer({ server: httpServer, path: '/ws' });

websocketServer.on('connection', (socket) => {
  let roomId = null;

  socket.on('message', (raw) => {
    let message;
    try {
      message = JSON.parse(raw.toString());
    } catch (_) {
      return send(socket, { type: 'error', message: 'Invalid JSON' });
    }

    if (message.type === 'join') {
      roomId = String(message.roomId || '').trim();
      if (!roomId) return send(socket, { type: 'error', message: 'roomId is required' });

      const room = rooms.get(roomId) || new Set();
      if (room.size >= 2) return send(socket, { type: 'error', message: 'Room is full' });
      room.add(socket);
      rooms.set(roomId, room);
      send(socket, { type: 'ready', initiator: room.size === 1 });
      return;
    }

    if (!roomId) return send(socket, { type: 'error', message: 'Join a room first' });
    if (message.type === 'leave') return removeFromRoom(socket);

    const room = rooms.get(roomId);
    if (!room) return;
    for (const peer of room) {
      if (peer !== socket) send(peer, message);
    }
  });

  socket.on('close', () => removeFromRoom(socket));
  socket.on('error', () => removeFromRoom(socket));

  function removeFromRoom() {
    if (!roomId) return;
    const room = rooms.get(roomId);
    if (!room) return;
    room.delete(socket);
    for (const peer of room) send(peer, { type: 'peer-left' });
    if (room.size === 0) rooms.delete(roomId);
  }
});

function send(socket, message) {
  if (socket.readyState === 1) socket.send(JSON.stringify(message));
}

httpServer.listen(port, '0.0.0.0', () => {
  console.log(`EchoCall signaling server listening on port ${port}`);
});
