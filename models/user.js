'use strict';

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'User',
    {
      name: { type: DataTypes.STRING(100), allowNull: false },
      email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      passwordHash: { type: DataTypes.STRING, allowNull: false },
      role: { type: DataTypes.ENUM('guru', 'siswa'), allowNull: false },
      failedAttempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      lockedUntil: DataTypes.DATE,
    },
    { tableName: 'users', underscored: true,
      // password_hash tidak ikut terkirim ke response
      defaultScope: { attributes: { exclude: ['passwordHash'] } },
      scopes: { withPassword: { attributes: {} } } }
  );
};
