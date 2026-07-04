const { Server } = require('socket.io');
const { attachSocket, getSnapshot } = require('../stats/statsStore');

function initSocket(httpServer, clientOrigin) {
  const io = new Server(httpServer, {
    cors: {
      origin: clientOrigin || 'http://localhost:3000',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`);

    // Send current stats immediately so the dashboard doesn't wait
    // for the next request to populate itself.
    socket.emit('stats:update', getSnapshot());

    socket.on('disconnect', () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });

  // Let statsStore.js broadcast through this same io instance
  attachSocket(io);

  return io;
}

module.exports = initSocket;