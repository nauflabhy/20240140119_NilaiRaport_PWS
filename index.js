require('dotenv').config({ quiet: true });
const express = require('express');
const sequelize = require('./config/db');
const authRoutes = require('./routes/auth');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'API Nilai Raport berjalan' });
});

// Cek koneksi database
app.get('/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ database: 'terhubung' });
  } catch (error) {
    console.error(error.message);
    res.status(503).json({ database: 'gagal terhubung' });
  }
});

app.use('/api/v1/auth', authRoutes);

// Endpoint tidak ditemukan
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan' });
});

// Penanganan error (harus paling akhir)
app.use(errorHandler);

// listen hanya saat dijalankan langsung; di Vercel app diekspor
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
}

module.exports = app;
