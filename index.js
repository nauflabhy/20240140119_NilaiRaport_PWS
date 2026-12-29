require('dotenv').config({ quiet: true });
const express = require('express');
const sequelize = require('./config/db');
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

// Dokumentasi API. File Swagger UI diambil dari CDN agar jalan di Vercel
const CDN = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14';
app.get('/api-docs.json', (req, res) => res.json(openapi));
app.get('/api-docs', (req, res) => {
  res.send(`<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Dokumentasi API Nilai Raport</title>
  <link rel="stylesheet" href="${CDN}/swagger-ui.css">
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="${CDN}/swagger-ui-bundle.js"></script>
  <script>SwaggerUIBundle({ url: '/api-docs.json', dom_id: '#swagger-ui' });</script>
</body>
</html>`);
});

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
