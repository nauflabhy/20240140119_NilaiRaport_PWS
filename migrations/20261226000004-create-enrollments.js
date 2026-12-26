'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('enrollments', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      student_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'students', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT', // data yang masih dipakai tidak bisa dihapus
      },
      class_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'classes', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT', // data yang masih dipakai tidak bisa dihapus
      },
      semester_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'academic_semesters', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT', // data yang masih dipakai tidak bisa dihapus
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addConstraint('enrollments', {
      fields: ['student_id', 'semester_id'],
      type: 'unique',
      name: 'enrollments_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('enrollments');
  },
};
