const { redisClient } = require('../config/redisClient');
const { recordAllowed, recordBlocked } = require('../stats/statsStore');

/**
 * Sliding Window Log Rate Limiter (Redis Sorted Set based)
 *
 * For each identifier (IP or userId), we maintain a Redis ZSET:
 *   key    = "rl:<identifier>"
 *   score  = request timestamp (ms)
 *   member = request timestamp (ms) + random suffix (to guarantee uniqueness)
 *
 * Steps per request:
 *   1. ZREMRANGEBYSCORE -> drop timestamps older than (now - windowMs)
 *   2. ZCARD            -> count timestamps left in the window
 *   3. If count < limit -> ZADD current timestamp, allow request
 *      Else              -> reject with HTTP 429
 *
 * @param {Object} options
 * @param {number} options.windowMs  - size of the sliding window in ms
 * @param {number} options.maxRequests - max allowed requests inside the window
 * @param {Function} [options.keyGenerator] - custom function(req) => string identifier
 */
function rateLimiter(options = {}) {
  const windowMs = options.windowMs || Number(process.env.RATE_LIMIT_WINDOW_MS) || 10000;
  const maxRequests = options.maxRequests || Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 5;
  const keyGenerator =
    options.keyGenerator ||
    ((req) => req.headers['x-user-id'] || req.ip || 'anonymous');

  return async function rateLimiterMiddleware(req, res, next) {
    const identifier = keyGenerator(req);
    const redisKey = `rl:${identifier}`;
    const now = Date.now();
    const windowStart = now - windowMs;

    try {
      // 1. Remove expired timestamps (outside the sliding window)
      await redisClient.zRemRangeByScore(redisKey, 0, windowStart);

      // 2. Count how many requests remain inside the window
      const currentCount = await redisClient.zCard(redisKey);

      if (currentCount < maxRequests) {
        // 3a. Allow: record this request's timestamp in the ZSET
        // member must be unique even if two requests land in the same ms
        const member = `${now}-${Math.random().toString(36).slice(2, 8)}`;
        await redisClient.zAdd(redisKey, { score: now, value: member });

        // Let the key expire automatically once the window fully passes,
        // so idle users don't leave stale keys sitting in Redis forever.
        await redisClient.expire(redisKey, Math.ceil(windowMs / 1000));

        // Expose rate-limit info to the client, like most real APIs do
        res.setHeader('X-RateLimit-Limit', maxRequests);
        res.setHeader('X-RateLimit-Remaining', maxRequests - currentCount - 1);
        res.setHeader('X-RateLimit-Window-Ms', windowMs);

recordAllowed(
  identifier,
  req.originalUrl,
  `${maxRequests} req / ${windowMs / 1000} sec`
);        return next();
      }

      // 3b. Block: limit exceeded
      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', 0);
      res.setHeader('Retry-After', Math.ceil(windowMs / 1000));

recordBlocked(
  identifier,
  req.originalUrl,
  `${maxRequests} req / ${windowMs / 1000} sec`
);
      return res.status(429).json({
        success: false,
        message: 'Too Many Requests. Please slow down.',
        limit: maxRequests,
        windowMs,
      });
    } catch (err) {
      // Fail-open: if Redis itself is down, we let the request through
      // rather than taking the whole API offline. Log it loudly instead.
      console.error('[RateLimiter] Redis error, allowing request:', err.message);
      return next();
    }
  };
}

module.exports = rateLimiter;