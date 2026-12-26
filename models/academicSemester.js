'use strict';

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'AcademicSemester',
    {
      academicYear: { type: DataTypes.STRING(9), allowNull: false },
      term: { type: DataTypes.ENUM('Ganjil', 'Genap'), allowNull: false },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    { tableName: 'academic_semesters', underscored: true }
  );
};
