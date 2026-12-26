const HttpError = require('../utils/httpError');

// Contoh: router.post('/', auth, role('guru'), controller.create)
module.exports = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new HttpError(403, 'Anda tidak punya hak akses');
  next();
};
