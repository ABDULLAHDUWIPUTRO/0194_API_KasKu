const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'KasKu REST API',
      version: '1.0.0',
      description:
        'Dokumentasi REST API Aplikasi Pencatat Keuangan Pribadi Mahasiswa (KasKu) — Project Akhir PAM 2026.',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local Development Server (Laragon MySQL)',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    paths: {
      '/health': {
        get: {
          tags: ['Health'],
          summary: 'Cek status server API',
          responses: { 200: { description: 'Server berjalan normal' } },
        },
      },
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Registrasi akun baru (role otomatis: pengguna)',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['nama', 'email', 'password'],
                  properties: {
                    nama: { type: 'string', example: 'Budi Santoso' },
                    email: { type: 'string', example: 'budi@mail.com' },
                    password: { type: 'string', example: 'rahasia123' },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: 'Registrasi berhasil' },
            400: { description: 'Validasi gagal' },
            409: { description: 'Email sudah terdaftar' },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login dan dapatkan Access Token (1j) & Refresh Token (7h)',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', example: 'user@kasku.com' },
                    password: { type: 'string', example: 'user123' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Login berhasil' },
            401: { description: 'Email atau kata sandi salah' },
          },
        },
      },
      '/api/auth/refresh': {
        post: {
          tags: ['Auth'],
          summary: 'Perbarui Access Token menggunakan Refresh Token',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['refreshToken'],
                  properties: {
                    refreshToken: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Access token baru dibuat' },
            401: { description: 'Refresh token tidak valid/kedaluwarsa' },
          },
        },
      },
      '/api/auth/logout': {
        post: {
          tags: ['Auth'],
          summary: 'Logout dan cabut Refresh Token di server',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'Logout berhasil' } },
        },
      },
      '/api/kategori': {
        get: {
          tags: ['Kategori'],
          summary: 'Daftar & cari kategori (Admin & Pengguna)',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Kata kunci nama/deskripsi' },
            { name: 'jenis', in: 'query', schema: { type: 'string', enum: ['pemasukan', 'pengeluaran'] } },
          ],
          responses: { 200: { description: 'Berhasil' } },
        },
        post: {
          tags: ['Kategori'],
          summary: 'Tambah kategori (Khusus Admin)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['nama', 'jenis'],
                  properties: {
                    nama: { type: 'string', example: 'Hiburan' },
                    jenis: { type: 'string', enum: ['pemasukan', 'pengeluaran'], example: 'pengeluaran' },
                    deskripsi: { type: 'string', example: 'Nonton dan hobi' },
                  },
                },
              },
            },
          },
          responses: { 201: { description: 'Dibuat' }, 403: { description: 'Bukan Admin' }, 409: { description: 'Duplikat' } },
        },
      },
      '/api/kategori/{id}': {
        put: {
          tags: ['Kategori'],
          summary: 'Ubah kategori (Khusus Admin)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['nama', 'jenis'],
                  properties: {
                    nama: { type: 'string' },
                    jenis: { type: 'string', enum: ['pemasukan', 'pengeluaran'] },
                    deskripsi: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: { 200: { description: 'Diperbarui' }, 404: { description: 'Tidak ditemukan' } },
        },
        delete: {
          tags: ['Kategori'],
          summary: 'Hapus kategori (Khusus Admin, RESTRICT jika terpakai)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { 200: { description: 'Dihapus' }, 409: { description: 'Masih digunakan' } },
        },
      },
      '/api/dompet': {
        get: {
          tags: ['Dompet'],
          summary: 'Daftar & cari dompet milik pengguna',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'q', in: 'query', schema: { type: 'string' } }],
          responses: { 200: { description: 'Berhasil' } },
        },
        post: {
          tags: ['Dompet'],
          summary: 'Tambah dompet',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['nama', 'jenis_dompet'],
                  properties: {
                    nama: { type: 'string', example: 'Cash Harian' },
                    jenis_dompet: { type: 'string', enum: ['Tunai', 'Bank', 'E-Wallet'], example: 'Tunai' },
                    saldo: { type: 'number', example: 250000 },
                    catatan: { type: 'string', example: 'Uang saku minggu ini' },
                  },
                },
              },
            },
          },
          responses: { 201: { description: 'Dibuat' } },
        },
      },
      '/api/dompet/{id}': {
        put: {
          tags: ['Dompet'],
          summary: 'Ubah dompet milik pengguna',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { 200: { description: 'Diperbarui' }, 404: { description: 'Tidak ditemukan' } },
        },
        delete: {
          tags: ['Dompet'],
          summary: 'Hapus dompet (RESTRICT jika dipakai transaksi/target)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { 200: { description: 'Dihapus' }, 409: { description: 'Masih digunakan' } },
        },
      },
      '/api/transaksi': {
        get: {
          tags: ['Transaksi'],
          summary: 'Daftar & cari transaksi (JOIN dompet & kategori)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'q', in: 'query', schema: { type: 'string' } }],
          responses: { 200: { description: 'Berhasil' } },
        },
        post: {
          tags: ['Transaksi'],
          summary: 'Tambah transaksi',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['dompet_id', 'kategori_id', 'jenis', 'nominal', 'tanggal'],
                  properties: {
                    dompet_id: { type: 'integer', example: 1 },
                    kategori_id: { type: 'integer', example: 3 },
                    jenis: { type: 'string', enum: ['pemasukan', 'pengeluaran'], example: 'pengeluaran' },
                    nominal: { type: 'number', example: 25000 },
                    tanggal: { type: 'string', example: '2026-12-18' },
                    catatan: { type: 'string', example: 'Makan siang' },
                  },
                },
              },
            },
          },
          responses: { 201: { description: 'Dibuat' } },
        },
      },
      '/api/transaksi/{id}': {
        put: {
          tags: ['Transaksi'],
          summary: 'Ubah transaksi',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { 200: { description: 'Diperbarui' } },
        },
        delete: {
          tags: ['Transaksi'],
          summary: 'Hapus transaksi',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { 200: { description: 'Dihapus' } },
        },
      },
      '/api/ringkasan': {
        get: {
          tags: ['Transaksi'],
          summary: 'Total pemasukan, pengeluaran, dan selisih milik pengguna',
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: 'Berhasil' } },
        },
      },
      '/api/anggaran': {
        get: {
          tags: ['Anggaran'],
          summary: 'Daftar & cari anggaran bulanan (JOIN kategori)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'q', in: 'query', schema: { type: 'string' } }],
          responses: { 200: { description: 'Berhasil' } },
        },
        post: {
          tags: ['Anggaran'],
          summary: 'Tambah anggaran bulanan',
          security: [{ bearerAuth: [] }],
          responses: { 201: { description: 'Dibuat' } },
        },
      },
      '/api/anggaran/{id}': {
        put: {
          tags: ['Anggaran'],
          summary: 'Ubah anggaran bulanan',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { 200: { description: 'Diperbarui' } },
        },
        delete: {
          tags: ['Anggaran'],
          summary: 'Hapus anggaran bulanan',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { 200: { description: 'Dihapus' } },
        },
      },
      '/api/target': {
        get: {
          tags: ['Target Tabungan'],
          summary: 'Daftar & cari target tabungan (JOIN dompet)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'q', in: 'query', schema: { type: 'string' } }],
          responses: { 200: { description: 'Berhasil' } },
        },
        post: {
          tags: ['Target Tabungan'],
          summary: 'Tambah target tabungan',
          security: [{ bearerAuth: [] }],
          responses: { 201: { description: 'Dibuat' } },
        },
      },
      '/api/target/{id}': {
        put: {
          tags: ['Target Tabungan'],
          summary: 'Ubah target tabungan',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { 200: { description: 'Diperbarui' } },
        },
        delete: {
          tags: ['Target Tabungan'],
          summary: 'Hapus target tabungan',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: { 200: { description: 'Dihapus' } },
        },
      },
    },
  },
  apis: [],
};

module.exports = swaggerJsdoc(options);