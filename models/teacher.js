'use strict';

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'Teacher',
    {
      userId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
      nip: { type: DataTypes.STRING(30), allowNull: false, unique: true },
    },
    { tableName: 'teachers', underscored: true }
  );
};
