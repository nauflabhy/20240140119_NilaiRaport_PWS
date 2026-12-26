const { Grade, Student, Subject, Class, ClassSubject, Enrollment, AcademicSemester } = require('../models');
const HttpError = require('../utils/httpError');
const input = require('../utils/input');
const { getWeights, hitungNilaiAkhir } = require('../utils/hitungNilai');

// DECIMAL dari PostgreSQL berupa teks, diubah ke angka
const format = (g) => ({
  id: g.id,
  studentId: g.studentId,
  subjectId: g.subjectId,
  semesterId: g.semesterId,
  tugas: Number(g.tugas),
  uts: Number(g.uts),
  uas: Number(g.uas),
  finalScore: Number(g.finalScore),
});

// Nilai akhir selalu dihitung server, kiriman finalScore dari klien diabaikan
function readScores(body = {}) {
  const scores = {};
  for (const field of ['tugas', 'uts', 'uas']) {
    const value = body[field];
    const valid =
      typeof value === 'number' &&
      value >= 0 &&
      value <= 100 &&
      Math.abs(value * 100 - Math.round(value * 100)) < 1e-8;
    if (!valid) throw input.invalid(field, 'Angka 0 sampai 100, maksimal 2 desimal');
    scores[field] = value;
  }
  return { ...scores, finalScore: hitungNilaiAkhir(scores) };
}

// Mapel milik kelas siswa pada semester tersebut, beserta nilainya
async function subjectsWithGrades(studentId, classId, semesterId) {
  const [rows, grades] = await Promise.all([
    ClassSubject.findAll({
      where: { classId, semesterId },
      include: [{ model: Subject, as: 'subject' }],
      order: [[{ model: Subject, as: 'subject' }, 'name', 'ASC']],
    }),
    Grade.findAll({ where: { studentId, semesterId } }),
  ]);
  return rows.map(({ subject }) => ({
    subject: { id: subject.id, name: subject.name },
    grade: grades.find((g) => g.subjectId === subject.id) || null,
  }));
}

// Pastikan siswa tercatat di kelas yang dipilih
async function findEnrollment(studentId, query) {
  const classId = input.id(query.classId, 'classId');
  const semesterId = input.id(query.semesterId, 'semesterId');
  const enrollment = await Enrollment.findOne({
    where: { studentId, classId, semesterId },
    include: [
      { model: Class, as: 'class', attributes: ['id', 'name'] },
      { model: AcademicSemester, as: 'semester', attributes: ['id', 'academicYear', 'term'] },
    ],
  });
  if (!enrollment) throw new HttpError(404, 'Siswa tidak tercatat di kelas dan semester ini');
  return enrollment;
}

exports.weights = (req, res) => {
  res.json({ data: getWeights() });
};

// GET /students/:id/grades?classId=&semesterId=
exports.byStudent = async (req, res) => {
  const student = await input.findOr404(Student, req.params.id, 'Siswa');
  const { classId, semesterId } = await findEnrollment(student.id, req.query);
  const rows = await subjectsWithGrades(student.id, classId, semesterId);
  res.json({
    data: rows.map((r) => ({ subject: r.subject, grade: r.grade && format(r.grade) })),
  });
};

// GET /grades?studentId=&subjectId=&semesterId=
exports.list = async (req, res) => {
  const where = {};
  for (const field of ['studentId', 'subjectId', 'semesterId']) {
    if (req.query[field]) where[field] = input.id(req.query[field], field);
  }
  const rows = await Grade.findAll({ where, order: [['id', 'ASC']] });
  res.json({ data: rows.map(format) });
};

exports.detail = async (req, res) => {
  res.json({ data: format(await input.findOr404(Grade, req.params.id, 'Nilai')) });
};

exports.create = async (req, res) => {
  const studentId = input.id(req.body?.studentId, 'studentId');
  const subjectId = input.id(req.body?.subjectId, 'subjectId');
  const semesterId = input.id(req.body?.semesterId, 'semesterId');
  const scores = readScores(req.body);

  await input.findOr404(Student, studentId, 'Siswa');
  const enrollment = await Enrollment.findOne({ where: { studentId, semesterId } });
  if (!enrollment) throw new HttpError(422, 'Siswa belum masuk kelas pada semester ini');
  const where = { classId: enrollment.classId, subjectId, semesterId };
  if (!(await ClassSubject.findOne({ where }))) {
    throw new HttpError(422, 'Mata pelajaran tidak ada di kelas siswa');
  }
  if (await Grade.findOne({ where: { studentId, subjectId, semesterId } })) {
    throw new HttpError(409, 'Nilai sudah ada, gunakan ubah nilai');
  }

  const row = await Grade.create({ studentId, subjectId, semesterId, ...scores });
  res.status(201).json({ data: format(row) });
};

exports.update = async (req, res) => {
  const row = await input.findOr404(Grade, req.params.id, 'Nilai');
  await row.update(readScores(req.body));
  res.json({ data: format(row) });
};

exports.remove = async (req, res) => {
  const row = await input.findOr404(Grade, req.params.id, 'Nilai');
  await row.destroy();
  res.json({ message: 'Nilai dihapus' });
};

// GET /me/report?classId=&semesterId=  (siswa hanya melihat miliknya, nilai akhir saja)
exports.myReport = async (req, res) => {
  const student = await Student.findOne({ where: { userId: req.user.id } });
  if (!student) throw new HttpError(404, 'Data siswa tidak ditemukan');
  const enrollment = await findEnrollment(student.id, req.query);
  const rows = await subjectsWithGrades(student.id, enrollment.classId, enrollment.semesterId);

  res.json({
    data: {
      student: { nis: student.nis, name: student.name },
      class: enrollment.class,
      semester: enrollment.semester,
      subjects: rows.map((r) => ({
        name: r.subject.name,
        finalScore: r.grade ? Number(r.grade.finalScore) : null,
      })),
    },
  });
};
