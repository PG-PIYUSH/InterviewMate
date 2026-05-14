const authModel = require('../models/authModel.js');
const jwt = require('jsonwebtoken');
const { client: redisClient } = require('../config/redis');

const checkAuthenticatedUser = async (req, res, next) => {
    let token;
    const { authorization } = req.headers;
    if (authorization && authorization.startsWith('Bearer')) {
        try {
            token = authorization.split(' ')[1];
            const payload = jwt.verify(token, process.env.JWT_SECRET);

            // Check revoked jti
            const jti = payload.jti;
            if (jti) {
                const isRevoked = await redisClient.get(`revoked_jti:${jti}`);
                if (isRevoked) return res.status(401).json({ message: 'Token revoked' });
            }

            const { userId } = payload;
            req.user = await authModel.findById(userId).select('-password');
            next();
        } catch (error) {
            console.error('Auth middleware error:', error.message || error);
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    } else {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};

module.exports = checkAuthenticatedUser;
