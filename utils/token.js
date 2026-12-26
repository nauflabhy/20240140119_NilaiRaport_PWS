const crypto = require('crypto');
const jwt = require('jsonwebtoken');

function secret() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET belum diisi di .env');
  return process.env.JWT_SECRET;
}

function createAccessToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, secret(), {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRES || '15m',
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, secret(), { algorithms: ['HS256'] });
}

// Refresh token berupa string acak; di database hanya disimpan hash-nya
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
const createRefreshToken = () => crypto.randomBytes(48).toString('hex');

function refreshExpiryDate() {
  const days = Number(process.env.JWT_REFRESH_DAYS) || 7;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

module.exports = {
  createAccessToken,
  verifyAccessToken,
  createRefreshToken,
  hashToken,
  refreshExpiryDate,
};
