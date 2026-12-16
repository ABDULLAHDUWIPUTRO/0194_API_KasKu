function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`,
  });
}

function errorHandler(err, req, res, next) {
  // Tangani JSON body tidak valid dari client
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Format JSON pada request tidak valid.',
    });
  }

  // Tangani error duplikat MySQL
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'Data sudah terdaftar dan tidak boleh duplikat.',
    });
  }

  // Tangani error relasi RESTRICT MySQL saat hapus data
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({
      success: false,
      message: 'Data tidak dapat dihapus karena masih digunakan oleh data lain.',
    });
  }

  console.error('Unhandled Error:', err);
  return res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan pada server.',
  });
}

module.exports = { notFoundHandler, errorHandler };