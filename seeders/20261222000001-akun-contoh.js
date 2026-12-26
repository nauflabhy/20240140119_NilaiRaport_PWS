'use strict';
const bcrypt = require('bcrypt');

// Akun contoh untuk pengujian lokal saja. Jangan dijalankan di database produksi.
module.exports = {
  async up(queryInterface) {
    const passwordHash = await bcrypt.hash('password123', 10);
    const now = new Date();
    const base = { password_hash: passwordHash, created_at: now, updated_at: now };

    const users = await queryInterface.bulkInsert(
      'users',
      [
        { ...base, name: 'Guru Contoh', email: 'guru@contoh.test', role: 'guru' },
        { ...base, name: 'Siswa Contoh', email: 'siswa@contoh.test', role: 'siswa' },
      ],
      { returning: ['id', 'role'] }
    );
    const idOf = (role) => users.find((u) => u.role === role).id;

    await queryInterface.bulkInsert('teachers', [
      { user_id: idOf('guru'), nip: '198001012005011001', created_at: now, updated_at: now },
    ]);
    await queryInterface.bulkInsert('students', [
      { user_id: idOf('siswa'), nis: '1001', name: 'Siswa Contoh', created_at: now, updated_at: now },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('students', { nis: '1001' });
    // baris teachers ikut terhapus karena CASCADE
    await queryInterface.bulkDelete('users', {
      email: ['guru@contoh.test', 'siswa@contoh.test'],
    });
  },
};
