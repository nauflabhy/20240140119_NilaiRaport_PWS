'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('class_subjects', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      class_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'classes', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT', // data yang masih dipakai tidak bisa dihapus
      },
      subject_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'subjects', key: 'id' },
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
    await queryInterface.addConstraint('class_subjects', {
      fields: ['class_id', 'subject_id', 'semester_id'],
      type: 'unique',
      name: 'class_subjects_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('class_subjects');
  },
};
