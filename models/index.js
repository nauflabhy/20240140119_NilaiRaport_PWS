'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const User = require('./user')(sequelize, DataTypes);
const Teacher = require('./teacher')(sequelize, DataTypes);
const Student = require('./student')(sequelize, DataTypes);
const RefreshToken = require('./refreshToken')(sequelize, DataTypes);

// Relasi
User.hasOne(Teacher, { foreignKey: 'userId', as: 'teacher' });
Teacher.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(Student, { foreignKey: 'userId', as: 'student' });
Student.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(RefreshToken, { foreignKey: 'userId', as: 'refreshTokens' });
RefreshToken.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = { sequelize, User, Teacher, Student, RefreshToken };
