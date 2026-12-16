const pool = require('../config/database');
const { cleanString, isInEnum, parsePositiveInt } = require('../utils/validator');

const JENIS_ENUM = ['pemasukan', 'pengeluaran'];

async function getAllKategori(req, res, next) {
  try {
    const q = cleanString(req.query?.q);
    const jenis = cleanString(req.query?.jenis);

    let sql = 'SELECT id, nama, jenis, deskripsi, created_at FROM kategori WHERE 1=1';
    const params = [];

    if (q) {
      sql += ' AND (nama LIKE ? OR COALESCE(deskripsi, "") LIKE ?)';
      const keyword = `%${q}%`;
      params.push(keyword, keyword);
    }

    if (jenis) {
      if (!isInEnum(jenis, JENIS_ENUM)) {
        return res.status(400).json({ success: false, message: 'Filter jenis tidak valid.' });
      }
      sql += ' AND jenis = ?';
      params.push(jenis);
    }

    sql += ' ORDER BY jenis ASC, nama ASC';
    const [rows] = await pool.query(sql, params);

    return res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

async function createKategori(req, res, next) {
  try {
    const nama = cleanString(req.body?.nama);
    const jenis = cleanString(req.body?.jenis);
    const deskripsi = cleanString(req.body?.deskripsi) || null;

    if (!nama) {
      return res.status(400).json({ success: false, message: 'Nama kategori wajib diisi.' });
    }
    if (nama.length > 100) {
      return res.status(400).json({ success: false, message: 'Nama kategori maksimal 100 karakter.' });
    }
    if (!isInEnum(jenis, JENIS_ENUM)) {
      return res.status(400).json({ success: false, message: 'Jenis harus pemasukan atau pengeluaran.' });
    }
    if (deskripsi && deskripsi.length > 255) {
      return res.status(400).json({ success: false, message: 'Deskripsi maksimal 255 karakter.' });
    }

    const [dup] = await pool.query(
      'SELECT id FROM kategori WHERE LOWER(nama) = LOWER(?) AND jenis = ?',
      [nama, jenis]
    );
    if (dup.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Kategori dengan nama dan jenis tersebut sudah ada.',
      });
    }

    const [result] = await pool.query(
      'INSERT INTO kategori (nama, jenis, deskripsi) VALUES (?, ?, ?)',
      [nama, jenis, deskripsi]
    );

    return res.status(201).json({
      success: true,
      message: 'Kategori berhasil ditambahkan.',
      data: { id: result.insertId, nama, jenis, deskripsi },
    });
  } catch (err) {
    next(err);
  }
}

async function updateKategori(req, res, next) {
  try {
    const id = parsePositiveInt(Number(req.params.id));
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID kategori tidak valid.' });
    }

    const [existing] = await pool.query('SELECT id FROM kategori WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan.' });
    }

    const nama = cleanString(req.body?.nama);
    const jenis = cleanString(req.body?.jenis);
    const deskripsi = cleanString(req.body?.deskripsi) || null;

    if (!nama) {
      return res.status(400).json({ success: false, message: 'Nama kategori wajib diisi.' });
    }
    if (nama.length > 100) {
      return res.status(400).json({ success: false, message: 'Nama kategori maksimal 100 karakter.' });
    }
    if (!isInEnum(jenis, JENIS_ENUM)) {
      return res.status(400).json({ success: false, message: 'Jenis harus pemasukan atau pengeluaran.' });
    }
    if (deskripsi && deskripsi.length > 255) {
      return res.status(400).json({ success: false, message: 'Deskripsi maksimal 255 karakter.' });
    }

    const [dup] = await pool.query(
      'SELECT id FROM kategori WHERE LOWER(nama) = LOWER(?) AND jenis = ? AND id <> ?',
      [nama, jenis, id]
    );
    if (dup.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Kategori dengan nama dan jenis tersebut sudah ada.',
      });
    }

    await pool.query(
      'UPDATE kategori SET nama = ?, jenis = ?, deskripsi = ? WHERE id = ?',
      [nama, jenis, deskripsi, id]
    );

    return res.json({
      success: true,
      message: 'Kategori berhasil diperbarui.',
      data: { id, nama, jenis, deskripsi },
    });
  } catch (err) {
    next(err);
  }
}

async function deleteKategori(req, res, next) {
  try {
    const id = parsePositiveInt(Number(req.params.id));
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID kategori tidak valid.' });
    }

    const [existing] = await pool.query('SELECT id FROM kategori WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan.' });
    }

    // REQ-12: Tolak hapus jika masih dipakai transaksi atau anggaran
    const [[trxCount]] = await pool.query(
      'SELECT COUNT(*) AS total FROM transaksi WHERE kategori_id = ?',
      [id]
    );
    const [[angCount]] = await pool.query(
      'SELECT COUNT(*) AS total FROM anggaran WHERE kategori_id = ?',
      [id]
    );

    if (trxCount.total > 0 || angCount.total > 0) {
      return res.status(409).json({
        success: false,
        message: 'Kategori tidak dapat dihapus karena masih digunakan pada transaksi atau anggaran.',
      });
    }

    await pool.query('DELETE FROM kategori WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Kategori berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllKategori, createKategori, updateKategori, deleteKategori };