const { Op } = require('sequelize');
const { sequelize, AcademicSemester } = require('../models');
const HttpError = require('../utils/httpError');
const input = require('../utils/input');

function read(body = {}) {
  const academicYear = input.text(body.academicYear, 'academicYear', 9);
  const match = /^(\d{4})\/(\d{4})$/.exec(academicYear);
  if (!match || Number(match[2]) !== Number(match[1]) + 1) {
    throw input.invalid('academicYear', 'Format tahun ajaran, contoh 2026/2027');
  }
  if (!['Ganjil', 'Genap'].includes(body.term)) {
    throw input.invalid('term', 'Isi dengan Ganjil atau Genap');
  }
  if (body.isActive !== undefined && typeof body.isActive !== 'boolean') {
    throw input.invalid('isActive', 'Isi dengan true atau false');
  }
  const data = { academicYear, term: body.term };
  // tanpa isActive, status semester tidak diubah
  if (body.isActive !== undefined) data.isActive = body.isActive;
  return data;
}

// Hanya boleh ada satu semester aktif
async function save(data, current) {
  return sequelize.transaction(async (transaction) => {
    const where = { academicYear: data.academicYear, term: data.term };
    if (current) where.id = { [Op.ne]: current.id };
    if (await AcademicSemester.findOne({ where, transaction })) {
      throw new HttpError(409, 'Semester sudah ada');
    }
    if (data.isActive) {
      await AcademicSemester.update({ isActive: false }, { where: {}, transaction });
      current?.set('isActive', false, { raw: true });
    }
    return current
      ? current.update(data, { transaction })
      : AcademicSemester.create(data, { transaction });
  });
}

exports.list = async (req, res) => {
  const data = await AcademicSemester.findAll({
    order: [['academicYear', 'DESC'], ['term', 'ASC']],
  });
  res.json({ data });
};

exports.create = async (req, res) => {
  res.status(201).json({ data: await save(read(req.body)) });
};

exports.update = async (req, res) => {
  const row = await input.findOr404(AcademicSemester, req.params.id, 'Semester');
  res.json({ data: await save(read(req.body), row) });
};

exports.remove = async (req, res) => {
  const row = await input.findOr404(AcademicSemester, req.params.id, 'Semester');
  await row.destroy();
  res.json({ message: 'Semester dihapus' });
};
