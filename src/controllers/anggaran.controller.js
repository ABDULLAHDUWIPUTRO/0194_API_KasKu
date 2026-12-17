const pool = require('../config/database');
const {
  cleanString,
  parseNonNegativeNumber,
  parsePositiveInt,
  parsePositiveNumber,
} = require('../utils/validator');

async function getAllAnggaran(req, res, next) {
  try {
    const q = cleanString(req.query?.q);
    let sql = `
      SELECT
        a.id,
        a.user_id,
        a.kategori_id,
        k.nama AS nama_kategori,
        a.bulan,
        a.tahun,
        a.batas_nominal,
        a.terpakai,
        a.catatan
      FROM anggaran a
      INNER JOIN kategori k ON a.kategori_id = k.id
      WHERE a.user_id = ?
    `;
    const params = [req.user.id];

    if (q) {
      sql += ' AND (k.nama LIKE ? OR COALESCE(a.catatan, "") LIKE ?)';
      const keyword = `%${q}%`;
      params.push(keyword, keyword);
    }

    sql += ' ORDER BY a.tahun DESC, a.bulan DESC, a.id DESC';
    const [rows] = await pool.query(sql, params);

    return res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

async function createAnggaran(req, res, next) {
  try {
    const kategoriId = parsePositiveInt(Number(req.body?.kategori_id));
    const bulan = parsePositiveInt(Number(req.body?.bulan));
    const tahun = parsePositiveInt(Number(req.body?.tahun));
    const batasNominal = parsePositiveNumber(req.body?.batas_nominal);
    const rawTerpakai =
      req.body?.terpakai === undefined || req.body?.terpakai === '' ? 0 : req.body.terpakai;
    const terpakai = parseNonNegativeNumber(rawTerpakai);
    const catatan = cleanString(req.body?.catatan) || null;

    if (!kategoriId) {
      return res.status(400).json({ success: false, message: 'Kategori wajib dipilih.' });
    }
    if (!bulan || bulan < 1 || bulan > 12) {
      return res.status(400).json({ success: false, message: 'Bulan harus bernilai 1 sampai 12.' });
    }
    if (!tahun || tahun < 2000 || tahun > 2100) {
      return res.status(400).json({ success: false, message: 'Tahun harus antara 2000 sampai 2100.' });
    }
    if (batasNominal === null) {
      return res.status(400).json({ success: false, message: 'Batas nominal harus lebih dari 0.' });
    }
    if (terpakai === null) {
      return res.status(400).json({ success: false, message: 'Jumlah terpakai harus berupa angka >= 0.' });
    }
    if (catatan && catatan.length > 255) {
      return res.status(400).json({ success: false, message: 'Catatan maksimal 255 karakter.' });
    }

    const [kategoriRows] = await pool.query('SELECT id, nama FROM kategori WHERE id = ?', [kategoriId]);
    if (kategoriRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan.' });
    }

    const [result] = await pool.query(
      `INSERT INTO anggaran (user_id, kategori_id, bulan, tahun, batas_nominal, terpakai, catatan)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, kategoriId, bulan, tahun, batasNominal, terpakai, catatan]
    );

    return res.status(201).json({
      success: true,
      message: 'Anggaran berhasil ditambahkan.',
      data: {
        id: result.insertId,
        user_id: req.user.id,
        kategori_id: kategoriId,
        nama_kategori: kategoriRows[0].nama,
        bulan,
        tahun,
        batas_nominal: batasNominal,
        terpakai,
        catatan,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function updateAnggaran(req, res, next) {
  try {
    const id = parsePositiveInt(Number(req.params.id));
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID anggaran tidak valid.' });
    }

    const [existing] = await pool.query(
      'SELECT id FROM anggaran WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Anggaran tidak ditemukan.' });
    }

    const kategoriId = parsePositiveInt(Number(req.body?.kategori_id));
    const bulan = parsePositiveInt(Number(req.body?.bulan));
    const tahun = parsePositiveInt(Number(req.body?.tahun));
    const batasNominal = parsePositiveNumber(req.body?.batas_nominal);
    const rawTerpakai =
      req.body?.terpakai === undefined || req.body?.terpakai === '' ? 0 : req.body.terpakai;
    const terpakai = parseNonNegativeNumber(rawTerpakai);
    const catatan = cleanString(req.body?.catatan) || null;

    if (!kategoriId) {
      return res.status(400).json({ success: false, message: 'Kategori wajib dipilih.' });
    }
    if (!bulan || bulan < 1 || bulan > 12) {
      return res.status(400).json({ success: false, message: 'Bulan harus bernilai 1 sampai 12.' });
    }
    if (!tahun || tahun < 2000 || tahun > 2100) {
      return res.status(400).json({ success: false, message: 'Tahun harus antara 2000 sampai 2100.' });
    }
    if (batasNominal === null) {
      return res.status(400).json({ success: false, message: 'Batas nominal harus lebih dari 0.' });
    }
    if (terpakai === null) {
      return res.status(400).json({ success: false, message: 'Jumlah terpakai harus berupa angka >= 0.' });
    }
    if (catatan && catatan.length > 255) {
      return res.status(400).json({ success: false, message: 'Catatan maksimal 255 karakter.' });
    }

    const [kategoriRows] = await pool.query('SELECT id, nama FROM kategori WHERE id = ?', [kategoriId]);
    if (kategoriRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan.' });
    }

    await pool.query(
      `UPDATE anggaran
       SET kategori_id = ?, bulan = ?, tahun = ?, batas_nominal = ?, terpakai = ?, catatan = ?
       WHERE id = ? AND user_id = ?`,
      [kategoriId, bulan, tahun, batasNominal, terpakai, catatan, id, req.user.id]
    );

    return res.json({
      success: true,
      message: 'Anggaran berhasil diperbarui.',
      data: {
        id,
        user_id: req.user.id,
        kategori_id: kategoriId,
        nama_kategori: kategoriRows[0].nama,
        bulan,
        tahun,
        batas_nominal: batasNominal,
        terpakai,
        catatan,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function deleteAnggaran(req, res, next) {
  try {
    const id = parsePositiveInt(Number(req.params.id));
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID anggaran tidak valid.' });
    }

    const [result] = await pool.query(
      'DELETE FROM anggaran WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Anggaran tidak ditemukan.' });
    }

    return res.json({ success: true, message: 'Anggaran berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllAnggaran,
  createAnggaran,
  updateAnggaran,
  deleteAnggaran,
};