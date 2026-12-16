require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./database');

async function seed() {
  try {
    const adminPass = await bcrypt.hash('admin123', 10);
    const userPass = await bcrypt.hash('user123', 10);

    await pool.query(
      `INSERT IGNORE INTO users (nama, email, password, role)
       VALUES (?, ?, ?, 'admin'), (?, ?, ?, 'pengguna')`,
      ['Admin KasKu', 'admin@kasku.com', adminPass, 'Mahasiswa Demo', 'user@kasku.com', userPass]
    );

    const kategoriAwal = [
      ['Uang Saku', 'pemasukan', 'Kiriman bulanan orang tua'],
      ['Beasiswa / Part-time', 'pemasukan', 'Penghasilan tambahan mahasiswa'],
      ['Makanan & Minuman', 'pengeluaran', 'Konsumsi harian dan kopi'],
      ['Transportasi', 'pengeluaran', 'Bensin, ojek online, parkir'],
      ['Kos & Tagihan', 'pengeluaran', 'Sewa kos, listrik, kuota internet'],
      ['Kuliah & Buku', 'pengeluaran', 'Alat tulis, cetak tugas, buku'],
    ];

    for (const [nama, jenis, deskripsi] of kategoriAwal) {
      await pool.query(
        `INSERT IGNORE INTO kategori (nama, jenis, deskripsi) VALUES (?, ?, ?)`,
        [nama, jenis, deskripsi]
      );
    }

    console.log('Seeding kasku_db berhasil!');
    process.exit(0);
  } catch (err) {
    console.error('Gagal seeding:', err);
    process.exit(1);
  }
}

seed();