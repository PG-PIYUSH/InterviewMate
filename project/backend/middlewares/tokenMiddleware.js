const jwt = require('jsonwebtoken');
const { client: redisClient } = require('../config/redis');

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers['authorization'] || req.headers['Authorization'];
    if (!authHeader) return res.status(401).json({ message: 'Missing Authorization header' });

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ message: 'Invalid Authorization format' });

    const token = parts[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // jwt stores jti in payload.jti or in decoded token's jti via options
    const jti = payload.jti || payload.jti;
    if (!jti) return res.status(401).json({ message: 'Invalid token (no jti)' });

    // Check Redis blacklist
    const isRevoked = await redisClient.get(`revoked_jti:${jti}`);
    if (isRevoked) {
      return res.status(401).json({ message: 'Token revoked' });
    }

    // Attach user info
    req.user = { id: payload.userId };
    next();
  } catch (err) {
    console.error('Auth middleware error:', err.message || err);
    return res.status(401).json({ message: 'Unauthorized' });
  }
}

module.exports = authMiddleware;
