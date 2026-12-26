const { Class, Subject, ClassSubject, AcademicSemester, Enrollment, Student, Grade } = require('../models');
const HttpError = require('../utils/httpError');
const input = require('../utils/input');

// Siswa hanya melihat kelas tempat ia tercatat
exports.list = async (req, res) => {
  const options = { order: [['name', 'ASC']] };
  if (req.user.role === 'siswa') {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    const rows = student
      ? await Enrollment.findAll({ where: { studentId: student.id } })
      : [];
    options.where = { id: rows.map((row) => row.classId) };
  }
  res.json({ data: await Class.findAll(options) });
};

exports.create = async (req, res) => {
  const name = input.text(req.body?.name, 'name', 50);
  res.status(201).json({ data: await Class.create({ name }) });
};

exports.update = async (req, res) => {
  const row = await input.findOr404(Class, req.params.id, 'Kelas');
  const name = input.text(req.body?.name, 'name', 50);
  res.json({ data: await row.update({ name }) });
};

exports.remove = async (req, res) => {
  const row = await input.findOr404(Class, req.params.id, 'Kelas');
  await row.destroy();
  res.json({ message: 'Kelas dihapus' });
};

// ----- Mata pelajaran per kelas dan semester -----

exports.listSubjects = async (req, res) => {
  const classRow = await input.findOr404(Class, req.params.id, 'Kelas');
  const semesterId = input.id(req.query.semesterId, 'semesterId');
  const rows = await ClassSubject.findAll({
    where: { classId: classRow.id, semesterId },
    include: [{ model: Subject, as: 'subject', attributes: ['id', 'name'] }],
    order: [[{ model: Subject, as: 'subject' }, 'name', 'ASC']],
  });
  res.json({ data: rows.map((row) => row.subject) });
};

exports.addSubject = async (req, res) => {
  const classRow = await input.findOr404(Class, req.params.id, 'Kelas');
  const subjectId = input.id(req.body?.subjectId, 'subjectId');
  const semesterId = input.id(req.body?.semesterId, 'semesterId');
  await input.findOr404(Subject, subjectId, 'Mata pelajaran');
  await input.findOr404(AcademicSemester, semesterId, 'Semester');

  const data = await ClassSubject.create({ classId: classRow.id, subjectId, semesterId });
  res.status(201).json({ data });
};

exports.removeSubject = async (req, res) => {
  const where = {
    classId: input.id(req.params.id),
    subjectId: input.id(req.params.subjectId, 'subjectId'),
    semesterId: input.id(req.query.semesterId, 'semesterId'),
  };
  const row = await ClassSubject.findOne({ where });
  if (!row) throw new HttpError(404, 'Mata pelajaran tidak ada di kelas ini');

  const students = await Enrollment.findAll({
    where: { classId: where.classId, semesterId: where.semesterId },
  });
  const used = await Grade.count({
    where: {
      studentId: students.map((item) => item.studentId),
      subjectId: where.subjectId,
      semesterId: where.semesterId,
    },
  });
  if (used) throw new HttpError(409, 'Mata pelajaran sudah memiliki nilai');

  await row.destroy();
  res.json({ message: 'Mata pelajaran dilepas dari kelas' });
};
