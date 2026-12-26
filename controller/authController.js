const bcrypt = require('bcrypt');
const { Op } = require('sequelize');
const {
  sequelize, User, Teacher, Student, RefreshToken, Class, AcademicSemester, Enrollment,
} = require('../models');
const HttpError = require('../utils/httpError');
const validateRegister = require('../utils/validateRegister');
const token = require('../utils/token');

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
// dipakai saat email tidak ada, agar waktu respons login tetap mirip
const DUMMY_HASH = bcrypt.hashSync('dummy-password', 10);

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email, role: user.role });

async function createUser(data, role, transaction) {
  if (await User.findOne({ where: { email: data.email }, transaction })) {
    throw new HttpError(409, 'Data sudah terdaftar', { email: 'Email sudah dipakai' });
  }
  const passwordHash = await bcrypt.hash(data.password, 10);
  return User.create({ name: data.name, email: data.email, passwordHash, role }, { transaction });
}

async function issueTokens(user, transaction) {
  const refreshToken = token.createRefreshToken();
  await RefreshToken.create(
    {
      userId: user.id,
      tokenHash: token.hashToken(refreshToken),
      expiresAt: token.refreshExpiryDate(),
      lastUsedAt: new Date(),
    },
    { transaction }
  );
  return { accessToken: token.createAccessToken(user), refreshToken };
}

exports.registerGuru = async (req, res) => {
  const data = validateRegister(req.body, 'nip');

  const user = await sequelize.transaction(async (transaction) => {
    if (await Teacher.findOne({ where: { nip: data.nip }, transaction })) {
      throw new HttpError(409, 'Data sudah terdaftar', { nip: 'NIP sudah dipakai' });
    }
    const newUser = await createUser(data, 'guru', transaction);
    await Teacher.create({ userId: newUser.id, nip: data.nip }, { transaction });
    return newUser;
  });

  res.status(201).json({ message: 'Registrasi guru berhasil', data: publicUser(user) });
};

exports.registerSiswa = async (req, res) => {
  const data = validateRegister(req.body, 'nis');

  const user = await sequelize.transaction(async (transaction) => {
    if (!(await Class.findByPk(data.classId, { transaction }))) {
      throw new HttpError(422, 'Validasi gagal', { classId: 'Kelas tidak ditemukan' });
    }
    const semester = await AcademicSemester.findOne({ where: { isActive: true }, transaction });
    if (!semester) throw new HttpError(409, 'Belum ada semester aktif');

    let student = await Student.findOne({ where: { nis: data.nis }, transaction });
    if (student?.userId) {
      throw new HttpError(409, 'Data sudah terdaftar', { nis: 'NIS sudah dipakai' });
    }
    // Siswa yang sudah dibuat guru: nama harus cocok sebelum ditautkan ke akun
    if (student && student.name.toLowerCase() !== data.name.toLowerCase()) {
      throw new HttpError(409, 'NIS dan nama tidak cocok dengan data sekolah');
    }

    const newUser = await createUser(data, 'siswa', transaction);
    if (student) {
      await student.update({ userId: newUser.id }, { transaction });
    } else {
      student = await Student.create(
        { userId: newUser.id, nis: data.nis, name: data.name },
        { transaction }
      );
    }
    // Kelas yang sudah ditetapkan guru tidak diubah
    await Enrollment.findOrCreate({
      where: { studentId: student.id, semesterId: semester.id },
      defaults: { classId: data.classId },
      transaction,
    });
    return newUser;
  });

  res.status(201).json({ message: 'Registrasi siswa berhasil', data: publicUser(user) });
};

// Daftar kelas untuk form registrasi siswa (tanpa login)
exports.listClasses = async (req, res) => {
  const data = await Class.findAll({ attributes: ['id', 'name'], order: [['name', 'ASC']] });
  res.json({ data });
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new HttpError(422, 'Email dan kata sandi wajib diisi');
  }

  const user = await User.scope('withPassword').findOne({
    where: { email: email.trim().toLowerCase() },
  });
  if (user?.lockedUntil && user.lockedUntil > new Date()) {
    throw new HttpError(429, 'Akun dikunci sementara. Coba lagi dalam 15 menit');
  }

  const valid = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !valid) {
    if (user) {
      await user.increment('failedAttempts');
      await user.reload();
      if (user.failedAttempts >= MAX_ATTEMPTS) {
        await user.update({
          failedAttempts: 0,
          lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60 * 1000),
        });
      }
    }
    throw new HttpError(401, 'Email atau kata sandi salah');
  }

  await user.update({ failedAttempts: 0, lockedUntil: null });
  res.json({ ...(await issueTokens(user)), user: publicUser(user) });
};

// Refresh token lama dicabut dan diganti yang baru (rotasi)
exports.refresh = async (req, res) => {
  const { refreshToken } = req.body || {};
  if (typeof refreshToken !== 'string') throw new HttpError(422, 'refreshToken wajib diisi');

  const tokens = await sequelize.transaction(async (transaction) => {
    const tokenHash = token.hashToken(refreshToken);
    const [count, rows] = await RefreshToken.update(
      { revokedAt: new Date(), lastUsedAt: new Date() },
      {
        where: { tokenHash, revokedAt: null, expiresAt: { [Op.gt]: new Date() } },
        returning: true,
        transaction,
      }
    );
    if (!count) throw new HttpError(401, 'Refresh token tidak berlaku');
    const user = await User.findByPk(rows[0].userId, { transaction });
    return issueTokens(user, transaction);
  });

  res.json(tokens);
};

exports.logout = async (req, res) => {
  const { refreshToken } = req.body || {};
  if (typeof refreshToken !== 'string') throw new HttpError(422, 'refreshToken wajib diisi');

  await RefreshToken.update(
    { revokedAt: new Date() },
    { where: { tokenHash: token.hashToken(refreshToken), userId: req.user.id, revokedAt: null } }
  );
  res.json({ message: 'Berhasil keluar' });
};

exports.me = async (req, res) => {
  const user = await User.findByPk(req.user.id, {
    include: [
      { model: Teacher, as: 'teacher', attributes: ['nip'] },
      { model: Student, as: 'student', attributes: ['id', 'nis'] },
    ],
  });
  if (!user) throw new HttpError(404, 'Pengguna tidak ditemukan');
  res.json({ data: { ...publicUser(user), teacher: user.teacher, student: user.student } });
};
