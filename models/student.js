'use strict';

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'Student',
    {
      userId: { type: DataTypes.INTEGER, unique: true },
      nis: { type: DataTypes.STRING(30), allowNull: false, unique: true },
      name: { type: DataTypes.STRING(100), allowNull: false },
    },
    { tableName: 'students', underscored: true }
  );
};
