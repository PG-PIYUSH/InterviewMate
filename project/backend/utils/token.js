const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');

/**
 * Create a JWT with a jti (unique id) and return { token, jti }
 */
function signToken(payload, expiresIn = '15m') {
  const jti = randomUUID();
  const token = jwt.sign({ ...payload }, process.env.JWT_SECRET, {
    expiresIn,
    jwtid: jti,
  });
  return { token, jti };
}

function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

module.exports = { signToken, verifyToken };
