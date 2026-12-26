'use strict';

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'Class',
    {
      name: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    },
    { tableName: 'classes', underscored: true }
  );
};
