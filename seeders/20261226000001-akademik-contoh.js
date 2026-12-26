'use strict';

// Data contoh untuk lokal. Membutuhkan seeder akun-contoh (siswa NIS 1001).
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const stamp = { created_at: now, updated_at: now };
    const insert = async (table, rows) => {
      const result = await queryInterface.bulkInsert(
        table,
        rows.map((row) => ({ ...row, ...stamp })),
        { returning: ['id'] }
      );
      return result.map((row) => row.id);
    };

    const [studentId] = await queryInterface.sequelize.query(
      "SELECT id FROM students WHERE nis = '1001'",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    ).then((rows) => rows.map((row) => row.id));

    const [semesterId] = await insert('academic_semesters', [
      { academic_year: '2026/2027', term: 'Ganjil', is_active: true },
    ]);
    const [classId] = await insert('classes', [{ name: 'X IPA 1' }]);
    const [mathId, indoId] = await insert('subjects', [
      { name: 'Matematika' },
      { name: 'Bahasa Indonesia' },
    ]);

    await insert('enrollments', [
      { student_id: studentId, class_id: classId, semester_id: semesterId },
    ]);
    await insert('class_subjects', [
      { class_id: classId, subject_id: mathId, semester_id: semesterId },
      { class_id: classId, subject_id: indoId, semester_id: semesterId },
    ]);
    // 80 x 30% + 75 x 30% + 90 x 40% = 82,5
    await insert('grades', [
      {
        student_id: studentId,
        subject_id: mathId,
        semester_id: semesterId,
        tugas: 80,
        uts: 75,
        uas: 90,
        final_score: 82.5,
      },
    ]);
  },

  async down(queryInterface) {
    // Menghapus seluruh data akademik (hanya untuk database lokal)
    for (const table of [
      'grades',
      'class_subjects',
      'enrollments',
      'subjects',
      'classes',
      'academic_semesters',
    ]) {
      await queryInterface.bulkDelete(table, null, {});
    }
  },
};
