'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('academic_semesters', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      academic_year: { type: Sequelize.STRING(9), allowNull: false },
      term: { type: Sequelize.ENUM('Ganjil', 'Genap'), allowNull: false },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addConstraint('academic_semesters', {
      fields: ['academic_year', 'term'],
      type: 'unique',
      name: 'academic_semesters_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('academic_semesters');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_academic_semesters_term";');
  },
};
