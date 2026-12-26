const { Op } = require('sequelize');
const { sequelize, Student, Enrollment, Class, AcademicSemester, User } = require('../models');
const HttpError = require('../utils/httpError');
const input = require('../utils/input');

const withClass = {
  model: Enrollment,
  as: 'enrollments',
  attributes: ['semesterId', 'classId'],
  include: [{ model: Class, as: 'class', attributes: ['id', 'name'] }],
};

async function read(body = {}, currentId) {
  const data = {
    nis: input.text(body.nis, 'nis', 30),
    name: input.text(body.name, 'name', 100),
  };
  const same = await Student.findOne({ where: { nis: data.nis } });
  if (same && same.id !== currentId) throw new HttpError(409, 'NIS sudah dipakai');

  // classId dan semesterId opsional, tetapi harus dikirim berpasangan
  let placement;
  if (body.classId !== undefined || body.semesterId !== undefined) {
    placement = {
      classId: input.id(body.classId, 'classId'),
      semesterId: input.id(body.semesterId, 'semesterId'),
    };
    await input.findOr404(Class, placement.classId, 'Kelas');
    await input.findOr404(AcademicSemester, placement.semesterId, 'Semester');
  }
  return { data, placement };
}

// Pindah kelas hanya mengubah enrollment, nilai tetap tersimpan
async function place(studentId, placement, transaction) {
  if (!placement) return;
  const { classId, semesterId } = placement;
  const [row, created] = await Enrollment.findOrCreate({
    where: { studentId, semesterId },
    defaults: { classId },
    transaction,
  });
  if (!created) await row.update({ classId }, { transaction });
}

// GET /students?classId=&semesterId=&q=
exports.list = async (req, res) => {
  const { q, classId, semesterId } = req.query;
  const where = q
    ? { [Op.or]: [{ name: { [Op.iLike]: input.like(q) } }, { nis: { [Op.iLike]: input.like(q) } }] }
    : {};

  const filter = {};
  if (classId) filter.classId = input.id(classId, 'classId');
  if (semesterId) filter.semesterId = input.id(semesterId, 'semesterId');
  const include = Object.keys(filter).length
    ? { ...withClass, where: filter, required: true }
    : withClass;

  res.json({ data: await Student.findAll({ where, include: [include], order: [['name', 'ASC']] }) });
};

exports.detail = async (req, res) => {
  const data = await input.findOr404(Student, req.params.id, 'Siswa', { include: [withClass] });
  res.json({ data });
};

exports.create = async (req, res) => {
  const { data, placement } = await read(req.body);
  const student = await sequelize.transaction(async (transaction) => {
    const row = await Student.create(data, { transaction });
    await place(row.id, placement, transaction);
    return row;
  });
  res.status(201).json({ data: await Student.findByPk(student.id, { include: [withClass] }) });
};

exports.update = async (req, res) => {
  const student = await input.findOr404(Student, req.params.id, 'Siswa');
  const { data, placement } = await read(req.body, student.id);
  await sequelize.transaction(async (transaction) => {
    await student.update(data, { transaction });
    if (student.userId) {
      await User.update({ name: data.name }, { where: { id: student.userId }, transaction });
    }
    await place(student.id, placement, transaction);
  });
  res.json({ data: await Student.findByPk(student.id, { include: [withClass] }) });
};

// Siswa yang sudah punya nilai tidak bisa dihapus (ditolak oleh foreign key)
exports.remove = async (req, res) => {
  const student = await input.findOr404(Student, req.params.id, 'Siswa');
  await sequelize.transaction(async (transaction) => {
    await Enrollment.destroy({ where: { studentId: student.id }, transaction });
    await student.destroy({ transaction });
    if (student.userId) await User.destroy({ where: { id: student.userId }, transaction });
  });
  res.json({ message: 'Siswa dihapus' });
};
