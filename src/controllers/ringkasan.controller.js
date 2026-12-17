const pool = require('../config/database');

async function getRingkasan(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT
        COALESCE(SUM(CASE WHEN jenis = 'pemasukan' THEN nominal ELSE 0 END), 0) AS total_pemasukan,
        COALESCE(SUM(CASE WHEN jenis = 'pengeluaran' THEN nominal ELSE 0 END), 0) AS total_pengeluaran
       FROM transaksi
       WHERE user_id = ?`,
      [req.user.id]
    );

    const totalPemasukan = Number(rows[0].total_pemasukan);
    const totalPengeluaran = Number(rows[0].total_pengeluaran);

    return res.json({
      success: true,
      data: {
        total_pemasukan: totalPemasukan,
        total_pengeluaran: totalPengeluaran,
        selisih: totalPemasukan - totalPengeluaran,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getRingkasan };