const HttpError = require('./httpError');

const text = (value) => (typeof value === 'string' ? value.trim() : '');

// idField: 'nip' untuk guru, 'nis' untuk siswa
function validateRegister(body = {}, idField) {
  const data = {
    name: text(body.name),
    email: text(body.email).toLowerCase(),
    password: typeof body.password === 'string' ? body.password : '',
    [idField]: text(body[idField]),
  };
  const errors = {};

  if (!data.name || data.name.length > 100) errors.name = 'Nama wajib diisi, maksimal 100 karakter';
  if (data.email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Format email tidak valid';
  }
  // bcrypt hanya memproses 72 byte pertama
  if (data.password.length < 8 || Buffer.byteLength(data.password) > 72) {
    errors.password = 'Kata sandi minimal 8 dan maksimal 72 karakter';
  }
  if (!data[idField] || data[idField].length > 30) {
    errors[idField] = `${idField.toUpperCase()} wajib diisi, maksimal 30 karakter`;
  }
  if (idField === 'nis') {
    data.classId = Number(body.classId);
    if (!Number.isInteger(data.classId) || data.classId < 1) errors.classId = 'Kelas wajib dipilih';
  }

  if (Object.keys(errors).length) throw new HttpError(422, 'Validasi gagal', errors);
  return data;
}

module.exports = validateRegister;
