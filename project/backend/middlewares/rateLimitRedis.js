const { client: redis } = require('../config/redis');


function rateLimit(options = {}) {
  const windowSeconds = options.window || Number(process.env.RATE_LIMIT_WINDOW || 60); // default 60s
  const maxRequests = options.max || Number(process.env.RATE_LIMIT_MAX || 10);

  return async function (req, res, next) {
    try {
      const key = `rl:${req.ip}`;
      const cur = await redis.incr(key);
      if (cur === 1) {
        // set expiry only when key is created
        await redis.expire(key, windowSeconds);
      }

      if (cur > maxRequests) {
        const ttl = await redis.ttl(key);
        res.status(429).json({ ok: false, error: `Rate limit exceeded. Try again in ${ttl} seconds.` });
        return;
      }

      // attach remaining info for logging
      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - cur)));
      next();
    } catch (err) {
      console.error('Rate limiter error, allowing request', err);
      next();
    }
  };
}

module.exports = rateLimit;
