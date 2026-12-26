'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('grades', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      student_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'students', key: 'id' },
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
      tugas: { type: Sequelize.DECIMAL(5, 2), allowNull: false },
      uts: { type: Sequelize.DECIMAL(5, 2), allowNull: false },
      uas: { type: Sequelize.DECIMAL(5, 2), allowNull: false },
      final_score: { type: Sequelize.DECIMAL(5, 2), allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addConstraint('grades', {
      fields: ['student_id', 'subject_id', 'semester_id'],
      type: 'unique',
      name: 'grades_unique',
    });
    await queryInterface.sequelize.query(
      'ALTER TABLE grades ADD CONSTRAINT grades_tugas_range CHECK (tugas BETWEEN 0 AND 100);'
    );
    await queryInterface.sequelize.query(
      'ALTER TABLE grades ADD CONSTRAINT grades_uts_range CHECK (uts BETWEEN 0 AND 100);'
    );
    await queryInterface.sequelize.query(
      'ALTER TABLE grades ADD CONSTRAINT grades_uas_range CHECK (uas BETWEEN 0 AND 100);'
    );
    await queryInterface.sequelize.query(
      'ALTER TABLE grades ADD CONSTRAINT grades_final_score_range CHECK (final_score BETWEEN 0 AND 100);'
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('grades');
  },
};
