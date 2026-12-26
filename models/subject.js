'use strict';

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'Subject',
    {
      name: { type: DataTypes.STRING(100), allowNull: false },
    },
    { tableName: 'subjects', underscored: true }
  );
};
