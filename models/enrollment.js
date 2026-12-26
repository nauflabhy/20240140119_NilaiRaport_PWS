'use strict';

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'Enrollment',
    {
      studentId: { type: DataTypes.INTEGER, allowNull: false },
      classId: { type: DataTypes.INTEGER, allowNull: false },
      semesterId: { type: DataTypes.INTEGER, allowNull: false },
    },
    { tableName: 'enrollments', underscored: true }
  );
};
