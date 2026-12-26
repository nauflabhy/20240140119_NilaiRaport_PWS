module.exports = (err, req, res, next) => {
  if (err.expose && err.errors) {
    return res.status(err.status).json({ message: err.message, errors: err.errors });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Format JSON tidak valid' });
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ message: 'Data sudah terdaftar' });
  }
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(409).json({ message: 'Data masih dipakai oleh data lain' });
  }
  if (err.expose) return res.status(err.status).json({ message: err.message });

  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan server' });
};
