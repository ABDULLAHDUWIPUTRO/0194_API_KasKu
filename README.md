# 0194_API_KasKu — Backend REST API KasKu

REST API untuk aplikasi mobile **KasKu** (Aplikasi Pencatat Keuangan Pribadi Mahasiswa) berbasis **Node.js + Express.js + MySQL (`mysql2`) + JWT + OpenAPI 3.0 (Swagger UI)**.

- **Nama:** Abdullah Duwiputro
- **NIM:** 20240140194
- **Mata Kuliah:** Pengembangan Aplikasi Mobile (PAM) 2026

## Cara Menjalankan Server (Laragon)
1. Jalankan **Laragon** dan klik **Start All** (MySQL di port `3306`).
2. Import file `database/schema.sql` ke MySQL (via HeidiSQL atau `mysql -u root < database/schema.sql`).
3. Install dependency:
   ```bash
   npm install