require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'KasKu API is running' });
});

app.use('/api/auth', authRoutes);

const kategoriRoutes = require('./routes/kategori.routes');
// ...
app.use('/api/kategori', kategoriRoutes);

const dompetRoutes = require('./routes/dompet.routes');
// ...
app.use('/api/dompet', dompetRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const transaksiRoutes = require('./routes/transaksi.routes');
// ...
app.use('/api/transaksi', transaksiRoutes);

const ringkasanRoutes = require('./routes/ringkasan.routes');
// ...
app.use('/api/ringkasan', ringkasanRoutes);

const anggaranRoutes = require('./routes/anggaran.routes');
// ...
app.use('/api/anggaran', anggaranRoutes);

const targetRoutes = require('./routes/target.routes');
// ...
app.use('/api/target', targetRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});