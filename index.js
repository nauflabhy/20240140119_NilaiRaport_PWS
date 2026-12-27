require('dotenv').config({ quiet: true });
const express = require('express');
const sequelize = require('./config/db');
const swaggerUi = require('swagger-ui-express');
const openapi = require('./docs/openapi');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(express.json());
app.use(express.static(require('path').join(__dirname, 'public'))); // halaman chat.html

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

// Dokumentasi API. CSS diambil dari CDN agar tampilan tetap benar di Vercel
const swaggerOptions = {
  customCssUrl: 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css',
};
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi, swaggerOptions));

app.use('/api/v1', routes);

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
