'use strict';

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'ClassSubject',
    {
      classId: { type: DataTypes.INTEGER, allowNull: false },
      subjectId: { type: DataTypes.INTEGER, allowNull: false },
      semesterId: { type: DataTypes.INTEGER, allowNull: false },
    },
    { tableName: 'class_subjects', underscored: true }
  );
};
