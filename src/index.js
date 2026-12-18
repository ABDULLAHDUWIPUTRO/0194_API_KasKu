require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const authRoutes = require('./routes/auth.routes');
const kategoriRoutes = require('./routes/kategori.routes');
const dompetRoutes = require('./routes/dompet.routes');
const transaksiRoutes = require('./routes/transaksi.routes');
const ringkasanRoutes = require('./routes/ringkasan.routes');
const anggaranRoutes = require('./routes/anggaran.routes');
const targetRoutes = require('./routes/target.routes');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');

const app = express();

app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'KasKu API is running' });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/auth', authRoutes);
app.use('/api/kategori', kategoriRoutes);
app.use('/api/dompet', dompetRoutes);
app.use('/api/transaksi', transaksiRoutes);
app.use('/api/ringkasan', ringkasanRoutes);
app.use('/api/anggaran', anggaranRoutes);
app.use('/api/target', targetRoutes);

// Error handler wajib di paling bawah setelah semua route
app.use(notFoundHandler);
app.use(errorHandler);

app.use(express.json({ limit: '100kb' }));
// ...
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
  console.log(`Swagger UI tersedia di http://localhost:${PORT}/api-docs`);
});