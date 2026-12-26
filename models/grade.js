'use strict';

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'Grade',
    {
      studentId: { type: DataTypes.INTEGER, allowNull: false },
      subjectId: { type: DataTypes.INTEGER, allowNull: false },
      semesterId: { type: DataTypes.INTEGER, allowNull: false },
      tugas: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        validate: { min: 0, max: 100 },
      },
      uts: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        validate: { min: 0, max: 100 },
      },
      uas: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        validate: { min: 0, max: 100 },
      },
      finalScore: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        validate: { min: 0, max: 100 },
      },
    },
    { tableName: 'grades', underscored: true }
  );
};
