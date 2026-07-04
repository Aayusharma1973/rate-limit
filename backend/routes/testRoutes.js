const express = require('express');
const rateLimiter = require('../middleware/rateLimiter');
const { getSnapshot, resetStats } = require('../stats/statsStore');

const router = express.Router();

// Default limiter: 5 requests / 10 seconds (from .env)
const defaultLimiter = rateLimiter();

// A stricter limiter for a separate route, to prove it's per-route configurable
const strictLimiter = rateLimiter({ windowMs: 5000, maxRequests: 2 });

/**
 * GET /api/ping
 * Protected by the default rate limiter.
 * This is the main endpoint you'll hammer with Thunder Client.
 */
router.get('/ping', defaultLimiter, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'pong',
    time: new Date().toISOString(),
  });
});

/**
 * GET /api/strict
 * Protected by a stricter limiter (2 requests / 5 seconds)
 * to demonstrate attaching different limits to different routes.
 */
router.get('/strict', strictLimiter, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'You made it through the strict limiter.',
  });
});

/**
 * GET /api/stats
 * Returns current dashboard stats (also pushed live via Socket.io).
 */
router.get('/stats', (req, res) => {
  res.status(200).json(getSnapshot());
});

/**
 * POST /api/stats/reset
 * Resets in-memory dashboard stats. Does NOT clear Redis rate-limit
 * counters (those expire naturally) - keeps the two concerns separate.
 */
router.post('/stats/reset', (req, res) => {
  resetStats();
  res.status(200).json({ success: true, message: 'Stats reset.' });
});

module.exports = router;