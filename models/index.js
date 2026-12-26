'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const User = require('./user')(sequelize, DataTypes);
const Teacher = require('./teacher')(sequelize, DataTypes);
const Student = require('./student')(sequelize, DataTypes);
const RefreshToken = require('./refreshToken')(sequelize, DataTypes);
const AcademicSemester = require('./academicSemester')(sequelize, DataTypes);
const Class = require('./schoolClass')(sequelize, DataTypes);
const Subject = require('./subject')(sequelize, DataTypes);
const Enrollment = require('./enrollment')(sequelize, DataTypes);
const ClassSubject = require('./classSubject')(sequelize, DataTypes);
const Grade = require('./grade')(sequelize, DataTypes);

// Relasi
User.hasOne(Teacher, { foreignKey: 'userId', as: 'teacher' });
Teacher.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(Student, { foreignKey: 'userId', as: 'student' });
Student.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(RefreshToken, { foreignKey: 'userId', as: 'refreshTokens' });
RefreshToken.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Relasi data akademik
function link(parent, child, foreignKey, many, one) {
  parent.hasMany(child, { foreignKey, as: many });
  child.belongsTo(parent, { foreignKey, as: one });
}

link(Student, Enrollment, 'studentId', 'enrollments', 'student');
link(Class, Enrollment, 'classId', 'enrollments', 'class');
link(AcademicSemester, Enrollment, 'semesterId', 'enrollments', 'semester');

link(Class, ClassSubject, 'classId', 'classSubjects', 'class');
link(Subject, ClassSubject, 'subjectId', 'classSubjects', 'subject');
link(AcademicSemester, ClassSubject, 'semesterId', 'classSubjects', 'semester');

link(Student, Grade, 'studentId', 'grades', 'student');
link(Subject, Grade, 'subjectId', 'grades', 'subject');
link(AcademicSemester, Grade, 'semesterId', 'grades', 'semester');

module.exports = {
  sequelize,
  User,
  Teacher,
  Student,
  RefreshToken,
  AcademicSemester,
  Class,
  Subject,
  Enrollment,
  ClassSubject,
  Grade,
};
