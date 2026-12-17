const pool = require('../config/database');
const {
  cleanString,
  isInEnum,
  isValidDateString,
  parsePositiveInt,
  parsePositiveNumber,
} = require('../utils/validator');

const JENIS_ENUM = ['pemasukan', 'pengeluaran'];

async function getAllTransaksi(req, res, next) {
  try {
    const q = cleanString(req.query?.q);
    let sql = `
      SELECT
        t.id,
        t.user_id,
        t.dompet_id,
        d.nama AS nama_dompet,
        t.kategori_id,
        k.nama AS nama_kategori,
        t.jenis,
        t.nominal,
        t.tanggal,
        t.catatan
      FROM transaksi t
      INNER JOIN dompet d ON t.dompet_id = d.id
      INNER JOIN kategori k ON t.kategori_id = k.id
      WHERE t.user_id = ?
    `;
    const params = [req.user.id];

    if (q) {
      sql += ' AND (COALESCE(t.catatan, "") LIKE ? OR k.nama LIKE ? OR d.nama LIKE ?)';
      const keyword = `%${q}%`;
      params.push(keyword, keyword, keyword);
    }

    sql += ' ORDER BY t.tanggal DESC, t.id DESC';
    const [rows] = await pool.query(sql, params);

    return res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

async function createTransaksi(req, res, next) {
  try {
    const dompetId = parsePositiveInt(Number(req.body?.dompet_id));
    const kategoriId = parsePositiveInt(Number(req.body?.kategori_id));
    const jenis = cleanString(req.body?.jenis);
    const nominal = parsePositiveNumber(req.body?.nominal);
    const tanggal = cleanString(req.body?.tanggal);
    const catatan = cleanString(req.body?.catatan) || null;

    if (!dompetId) {
      return res.status(400).json({ success: false, message: 'Dompet wajib dipilih.' });
    }
    if (!kategoriId) {
      return res.status(400).json({ success: false, message: 'Kategori wajib dipilih.' });
    }
    if (!isInEnum(jenis, JENIS_ENUM)) {
      return res.status(400).json({ success: false, message: 'Jenis harus pemasukan atau pengeluaran.' });
    }
    if (nominal === null) {
      return res.status(400).json({ success: false, message: 'Nominal harus berupa angka lebih dari 0.' });
    }
    if (!isValidDateString(tanggal)) {
      return res.status(400).json({ success: false, message: 'Format tanggal harus YYYY-MM-DD dan valid.' });
    }
    if (catatan && catatan.length > 255) {
      return res.status(400).json({ success: false, message: 'Catatan maksimal 255 karakter.' });
    }

    // Cek kepemilikan dompet (anti-IDOR) dan keberadaan kategori
    const [dompetRows] = await pool.query(
      'SELECT id, nama FROM dompet WHERE id = ? AND user_id = ?',
      [dompetId, req.user.id]
    );
    if (dompetRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Dompet tidak ditemukan.' });
    }

    const [kategoriRows] = await pool.query(
      'SELECT id, nama FROM kategori WHERE id = ?',
      [kategoriId]
    );
    if (kategoriRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan.' });
    }

    const [result] = await pool.query(
      `INSERT INTO transaksi (user_id, dompet_id, kategori_id, jenis, nominal, tanggal, catatan)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, dompetId, kategoriId, jenis, nominal, tanggal, catatan]
    );

    return res.status(201).json({
      success: true,
      message: 'Transaksi berhasil ditambahkan.',
      data: {
        id: result.insertId,
        user_id: req.user.id,
        dompet_id: dompetId,
        nama_dompet: dompetRows[0].nama,
        kategori_id: kategoriId,
        nama_kategori: kategoriRows[0].nama,
        jenis,
        nominal,
        tanggal,
        catatan,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function updateTransaksi(req, res, next) {
  try {
    const id = parsePositiveInt(Number(req.params.id));
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID transaksi tidak valid.' });
    }

    const [existing] = await pool.query(
      'SELECT id FROM transaksi WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan.' });
    }

    const dompetId = parsePositiveInt(Number(req.body?.dompet_id));
    const kategoriId = parsePositiveInt(Number(req.body?.kategori_id));
    const jenis = cleanString(req.body?.jenis);
    const nominal = parsePositiveNumber(req.body?.nominal);
    const tanggal = cleanString(req.body?.tanggal);
    const catatan = cleanString(req.body?.catatan) || null;

    if (!dompetId) {
      return res.status(400).json({ success: false, message: 'Dompet wajib dipilih.' });
    }
    if (!kategoriId) {
      return res.status(400).json({ success: false, message: 'Kategori wajib dipilih.' });
    }
    if (!isInEnum(jenis, JENIS_ENUM)) {
      return res.status(400).json({ success: false, message: 'Jenis harus pemasukan atau pengeluaran.' });
    }
    if (nominal === null) {
      return res.status(400).json({ success: false, message: 'Nominal harus berupa angka lebih dari 0.' });
    }
    if (!isValidDateString(tanggal)) {
      return res.status(400).json({ success: false, message: 'Format tanggal harus YYYY-MM-DD dan valid.' });
    }
    if (catatan && catatan.length > 255) {
      return res.status(400).json({ success: false, message: 'Catatan maksimal 255 karakter.' });
    }

    const [dompetRows] = await pool.query(
      'SELECT id, nama FROM dompet WHERE id = ? AND user_id = ?',
      [dompetId, req.user.id]
    );
    if (dompetRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Dompet tidak ditemukan.' });
    }

    const [kategoriRows] = await pool.query(
      'SELECT id, nama FROM kategori WHERE id = ?',
      [kategoriId]
    );
    if (kategoriRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan.' });
    }

    await pool.query(
      `UPDATE transaksi
       SET dompet_id = ?, kategori_id = ?, jenis = ?, nominal = ?, tanggal = ?, catatan = ?
       WHERE id = ? AND user_id = ?`,
      [dompetId, kategoriId, jenis, nominal, tanggal, catatan, id, req.user.id]
    );

    return res.json({
      success: true,
      message: 'Transaksi berhasil diperbarui.',
      data: {
        id,
        user_id: req.user.id,
        dompet_id: dompetId,
        nama_dompet: dompetRows[0].nama,
        kategori_id: kategoriId,
        nama_kategori: kategoriRows[0].nama,
        jenis,
        nominal,
        tanggal,
        catatan,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function deleteTransaksi(req, res, next) {
  try {
    const id = parsePositiveInt(Number(req.params.id));
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID transaksi tidak valid.' });
    }

    const [result] = await pool.query(
      'DELETE FROM transaksi WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan.' });
    }

    return res.json({ success: true, message: 'Transaksi berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllTransaksi,
  createTransaksi,
  updateTransaksi,
  deleteTransaksi,
};