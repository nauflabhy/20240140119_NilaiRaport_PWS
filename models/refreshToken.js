'use strict';

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'RefreshToken',
    {
      userId: { type: DataTypes.INTEGER, allowNull: false },
      tokenHash: { type: DataTypes.STRING, allowNull: false, unique: true },
      expiresAt: { type: DataTypes.DATE, allowNull: false },
      lastUsedAt: DataTypes.DATE,
      revokedAt: DataTypes.DATE,
    },
    { tableName: 'refresh_tokens', underscored: true }
  );
};
