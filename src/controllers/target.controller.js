const pool = require('../config/database');
const {
  cleanString,
  isInEnum,
  isValidDateString,
  parseNonNegativeNumber,
  parsePositiveInt,
  parsePositiveNumber,
} = require('../utils/validator');

const STATUS_ENUM = ['Berjalan', 'Tercapai'];

async function getAllTarget(req, res, next) {
  try {
    const q = cleanString(req.query?.q);
    let sql = `
      SELECT
        t.id,
        t.user_id,
        t.dompet_id,
        d.nama AS nama_dompet,
        t.nama_target,
        t.target_nominal,
        t.terkumpul,
        t.tenggat,
        t.status
      FROM target_tabungan t
      INNER JOIN dompet d ON t.dompet_id = d.id
      WHERE t.user_id = ?
    `;
    const params = [req.user.id];

    if (q) {
      sql += ' AND t.nama_target LIKE ?';
      params.push(`%${q}%`);
    }

    sql += ' ORDER BY t.tenggat ASC, t.id DESC';
    const [rows] = await pool.query(sql, params);

    return res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

async function createTarget(req, res, next) {
  try {
    const dompetId = parsePositiveInt(Number(req.body?.dompet_id));
    const namaTarget = cleanString(req.body?.nama_target);
    const targetNominal = parsePositiveNumber(req.body?.target_nominal);
    const rawTerkumpul =
      req.body?.terkumpul === undefined || req.body?.terkumpul === '' ? 0 : req.body.terkumpul;
    const terkumpul = parseNonNegativeNumber(rawTerkumpul);
    const tenggat = cleanString(req.body?.tenggat);
    const status = cleanString(req.body?.status) || 'Berjalan';

    if (!dompetId) {
      return res.status(400).json({ success: false, message: 'Dompet tujuan wajib dipilih.' });
    }
    if (!namaTarget) {
      return res.status(400).json({ success: false, message: 'Nama target wajib diisi.' });
    }
    if (namaTarget.length > 100) {
      return res.status(400).json({ success: false, message: 'Nama target maksimal 100 karakter.' });
    }
    if (targetNominal === null) {
      return res.status(400).json({ success: false, message: 'Target nominal harus lebih dari 0.' });
    }
    if (terkumpul === null) {
      return res.status(400).json({ success: false, message: 'Jumlah terkumpul harus berupa angka >= 0.' });
    }
    if (!isValidDateString(tenggat)) {
      return res.status(400).json({ success: false, message: 'Format tenggat harus YYYY-MM-DD dan valid.' });
    }
    if (!isInEnum(status, STATUS_ENUM)) {
      return res.status(400).json({ success: false, message: 'Status harus Berjalan atau Tercapai.' });
    }

    const [dompetRows] = await pool.query(
      'SELECT id, nama FROM dompet WHERE id = ? AND user_id = ?',
      [dompetId, req.user.id]
    );
    if (dompetRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Dompet tujuan tidak ditemukan.' });
    }

    const [result] = await pool.query(
      `INSERT INTO target_tabungan (user_id, dompet_id, nama_target, target_nominal, terkumpul, tenggat, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, dompetId, namaTarget, targetNominal, terkumpul, tenggat, status]
    );

    return res.status(201).json({
      success: true,
      message: 'Target tabungan berhasil ditambahkan.',
      data: {
        id: result.insertId,
        user_id: req.user.id,
        dompet_id: dompetId,
        nama_dompet: dompetRows[0].nama,
        nama_target: namaTarget,
        target_nominal: targetNominal,
        terkumpul,
        tenggat,
        status,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function updateTarget(req, res, next) {
  try {
    const id = parsePositiveInt(Number(req.params.id));
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID target tidak valid.' });
    }

    const [existing] = await pool.query(
      'SELECT id FROM target_tabungan WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Target tabungan tidak ditemukan.' });
    }

    const dompetId = parsePositiveInt(Number(req.body?.dompet_id));
    const namaTarget = cleanString(req.body?.nama_target);
    const targetNominal = parsePositiveNumber(req.body?.target_nominal);
    const rawTerkumpul =
      req.body?.terkumpul === undefined || req.body?.terkumpul === '' ? 0 : req.body.terkumpul;
    const terkumpul = parseNonNegativeNumber(rawTerkumpul);
    const tenggat = cleanString(req.body?.tenggat);
    const status = cleanString(req.body?.status) || 'Berjalan';

    if (!dompetId) {
      return res.status(400).json({ success: false, message: 'Dompet tujuan wajib dipilih.' });
    }
    if (!namaTarget) {
      return res.status(400).json({ success: false, message: 'Nama target wajib diisi.' });
    }
    if (namaTarget.length > 100) {
      return res.status(400).json({ success: false, message: 'Nama target maksimal 100 karakter.' });
    }
    if (targetNominal === null) {
      return res.status(400).json({ success: false, message: 'Target nominal harus lebih dari 0.' });
    }
    if (terkumpul === null) {
      return res.status(400).json({ success: false, message: 'Jumlah terkumpul harus berupa angka >= 0.' });
    }
    if (!isValidDateString(tenggat)) {
      return res.status(400).json({ success: false, message: 'Format tenggat harus YYYY-MM-DD dan valid.' });
    }
    if (!isInEnum(status, STATUS_ENUM)) {
      return res.status(400).json({ success: false, message: 'Status harus Berjalan atau Tercapai.' });
    }

    const [dompetRows] = await pool.query(
      'SELECT id, nama FROM dompet WHERE id = ? AND user_id = ?',
      [dompetId, req.user.id]
    );
    if (dompetRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Dompet tujuan tidak ditemukan.' });
    }

    await pool.query(
      `UPDATE target_tabungan
       SET dompet_id = ?, nama_target = ?, target_nominal = ?, terkumpul = ?, tenggat = ?, status = ?
       WHERE id = ? AND user_id = ?`,
      [dompetId, namaTarget, targetNominal, terkumpul, tenggat, status, id, req.user.id]
    );

    return res.json({
      success: true,
      message: 'Target tabungan berhasil diperbarui.',
      data: {
        id,
        user_id: req.user.id,
        dompet_id: dompetId,
        nama_dompet: dompetRows[0].nama,
        nama_target: namaTarget,
        target_nominal: targetNominal,
        terkumpul,
        tenggat,
        status,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function deleteTarget(req, res, next) {
  try {
    const id = parsePositiveInt(Number(req.params.id));
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID target tidak valid.' });
    }

    const [result] = await pool.query(
      'DELETE FROM target_tabungan WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Target tabungan tidak ditemukan.' });
    }

    return res.json({ success: true, message: 'Target tabungan berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllTarget,
  createTarget,
  updateTarget,
  deleteTarget,
};