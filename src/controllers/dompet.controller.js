const pool = require('../config/database');
const {
  cleanString,
  isInEnum,
  parseNonNegativeNumber,
  parsePositiveInt,
} = require('../utils/validator');

const JENIS_DOMPET_ENUM = ['Tunai', 'Bank', 'E-Wallet'];

async function getAllDompet(req, res, next) {
  try {
    const q = cleanString(req.query?.q);
    let sql =
      'SELECT id, user_id, nama, jenis_dompet, saldo, catatan FROM dompet WHERE user_id = ?';
    const params = [req.user.id];

    if (q) {
      sql += ' AND nama LIKE ?';
      params.push(`%${q}%`);
    }

    sql += ' ORDER BY id DESC';
    const [rows] = await pool.query(sql, params);

    return res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

async function createDompet(req, res, next) {
  try {
    const nama = cleanString(req.body?.nama);
    const jenis_dompet = cleanString(req.body?.jenis_dompet);
    const rawSaldo = req.body?.saldo === undefined || req.body?.saldo === '' ? 0 : req.body.saldo;
    const saldo = parseNonNegativeNumber(rawSaldo);
    const catatan = cleanString(req.body?.catatan) || null;

    if (!nama) {
      return res.status(400).json({ success: false, message: 'Nama dompet wajib diisi.' });
    }
    if (nama.length > 100) {
      return res.status(400).json({ success: false, message: 'Nama dompet maksimal 100 karakter.' });
    }
    if (!isInEnum(jenis_dompet, JENIS_DOMPET_ENUM)) {
      return res.status(400).json({
        success: false,
        message: 'Jenis dompet harus Tunai, Bank, atau E-Wallet.',
      });
    }
    if (saldo === null) {
      return res.status(400).json({ success: false, message: 'Saldo harus berupa angka >= 0.' });
    }
    if (catatan && catatan.length > 255) {
      return res.status(400).json({ success: false, message: 'Catatan maksimal 255 karakter.' });
    }

    const [result] = await pool.query(
      'INSERT INTO dompet (user_id, nama, jenis_dompet, saldo, catatan) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, nama, jenis_dompet, saldo, catatan]
    );

    return res.status(201).json({
      success: true,
      message: 'Dompet berhasil ditambahkan.',
      data: {
        id: result.insertId,
        user_id: req.user.id,
        nama,
        jenis_dompet,
        saldo,
        catatan,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function updateDompet(req, res, next) {
  try {
    const id = parsePositiveInt(Number(req.params.id));
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID dompet tidak valid.' });
    }

    const [existing] = await pool.query(
      'SELECT id FROM dompet WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Dompet tidak ditemukan.' });
    }

    const nama = cleanString(req.body?.nama);
    const jenis_dompet = cleanString(req.body?.jenis_dompet);
    const rawSaldo = req.body?.saldo === undefined || req.body?.saldo === '' ? 0 : req.body.saldo;
    const saldo = parseNonNegativeNumber(rawSaldo);
    const catatan = cleanString(req.body?.catatan) || null;

    if (!nama) {
      return res.status(400).json({ success: false, message: 'Nama dompet wajib diisi.' });
    }
    if (nama.length > 100) {
      return res.status(400).json({ success: false, message: 'Nama dompet maksimal 100 karakter.' });
    }
    if (!isInEnum(jenis_dompet, JENIS_DOMPET_ENUM)) {
      return res.status(400).json({
        success: false,
        message: 'Jenis dompet harus Tunai, Bank, atau E-Wallet.',
      });
    }
    if (saldo === null) {
      return res.status(400).json({ success: false, message: 'Saldo harus berupa angka >= 0.' });
    }
    if (catatan && catatan.length > 255) {
      return res.status(400).json({ success: false, message: 'Catatan maksimal 255 karakter.' });
    }

    await pool.query(
      'UPDATE dompet SET nama = ?, jenis_dompet = ?, saldo = ?, catatan = ? WHERE id = ? AND user_id = ?',
      [nama, jenis_dompet, saldo, catatan, id, req.user.id]
    );

    return res.json({
      success: true,
      message: 'Dompet berhasil diperbarui.',
      data: { id, user_id: req.user.id, nama, jenis_dompet, saldo, catatan },
    });
  } catch (err) {
    next(err);
  }
}

async function deleteDompet(req, res, next) {
  try {
    const id = parsePositiveInt(Number(req.params.id));
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID dompet tidak valid.' });
    }

    const [existing] = await pool.query(
      'SELECT id FROM dompet WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Dompet tidak ditemukan.' });
    }

    // REQ-18: Tolak hapus jika masih dipakai transaksi atau target_tabungan
    const [[trxCount]] = await pool.query(
      'SELECT COUNT(*) AS total FROM transaksi WHERE dompet_id = ?',
      [id]
    );
    const [[targetCount]] = await pool.query(
      'SELECT COUNT(*) AS total FROM target_tabungan WHERE dompet_id = ?',
      [id]
    );

    if (trxCount.total > 0 || targetCount.total > 0) {
      return res.status(409).json({
        success: false,
        message: 'Dompet tidak dapat dihapus karena masih digunakan pada transaksi atau target tabungan.',
      });
    }

    await pool.query('DELETE FROM dompet WHERE id = ? AND user_id = ?', [id, req.user.id]);
    return res.json({ success: true, message: 'Dompet berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllDompet, createDompet, updateDompet, deleteDompet };