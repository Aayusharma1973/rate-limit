require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');

const { connectRedis } = require('./config/redisClient');
const testRoutes = require('./routes/testRoutes');
const initSocket = require('./sockets/socket');

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

async function startServer() {
  // 1. Connect to Redis FIRST - if this fails, we don't want to
  //    silently start an API that can't actually rate-limit anything.
  await connectRedis();

  const app = express();
  app.use(cors({ origin: CLIENT_ORIGIN }));
  app.use(express.json());

  // Simple request logger - handy while testing in Thunder Client
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.originalUrl}`);
    next();
  });

  app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'Rate Limiter API Gateway is running.' });
  });

  app.use('/api', testRoutes);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found.' });
  });

  // Create a raw HTTP server so Express and Socket.io can share the same port
  const httpServer = http.createServer(app);
  initSocket(httpServer, CLIENT_ORIGIN);

  httpServer.listen(PORT, () => {
    console.log(`[Server] Rate Limiter API Gateway running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Server] Failed to start:', err);
  process.exit(1);
});