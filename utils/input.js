const HttpError = require('./httpError');

const invalid = (field, message) => new HttpError(422, 'Validasi gagal', { [field]: message });

function id(value, field = 'id') {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1 || number > 2147483647) {
    throw invalid(field, `${field} harus berupa angka positif`);
  }
  return number;
}

function text(value, field, max) {
  const result = typeof value === 'string' ? value.trim() : '';
  if (!result || result.length > max) throw invalid(field, `Wajib diisi, maksimal ${max} karakter`);
  return result;
}

// Pencarian tanpa membedakan huruf besar/kecil; % dan _ dianggap teks biasa
const like = (value) => `%${String(value).replace(/[\\%_]/g, '\\$&')}%`;

async function findOr404(Model, value, label, options) {
  const row = await Model.findByPk(id(value), options);
  if (!row) throw new HttpError(404, `${label} tidak ditemukan`);
  return row;
}

module.exports = { invalid, id, text, like, findOr404 };
