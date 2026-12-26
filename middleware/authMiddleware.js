const { verifyAccessToken } = require('../utils/token');
const HttpError = require('../utils/httpError');

module.exports = (req, res, next) => {
  const [scheme, value] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !value) throw new HttpError(401, 'Token tidak ditemukan');

  try {
    const payload = verifyAccessToken(value);
    req.user = { id: Number(payload.sub), role: payload.role };
  } catch {
    throw new HttpError(401, 'Token tidak valid atau kedaluwarsa');
  }
  next();
};
