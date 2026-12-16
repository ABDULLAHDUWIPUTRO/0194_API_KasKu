CREATE DATABASE IF NOT EXISTS kasku_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE kasku_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'pengguna') NOT NULL DEFAULT 'pengguna',
  refresh_token TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS kategori (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  jenis ENUM('pemasukan', 'pengeluaran') NOT NULL,
  deskripsi VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_kategori_nama_jenis (nama, jenis)
);

CREATE TABLE IF NOT EXISTS dompet (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  nama VARCHAR(100) NOT NULL,
  jenis_dompet ENUM('Tunai', 'Bank', 'E-Wallet') NOT NULL,
  saldo DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
  catatan VARCHAR(255) NULL,
  CONSTRAINT fk_dompet_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS transaksi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  dompet_id INT NOT NULL,
  kategori_id INT NOT NULL,
  jenis ENUM('pemasukan', 'pengeluaran') NOT NULL,
  nominal DECIMAL(15, 2) NOT NULL,
  tanggal DATE NOT NULL,
  catatan VARCHAR(255) NULL,
  CONSTRAINT fk_transaksi_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_transaksi_dompet FOREIGN KEY (dompet_id)
    REFERENCES dompet(id) ON DELETE RESTRICT,
  CONSTRAINT fk_transaksi_kategori FOREIGN KEY (kategori_id)
    REFERENCES kategori(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS anggaran (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  kategori_id INT NOT NULL,
  bulan TINYINT NOT NULL,
  tahun SMALLINT NOT NULL,
  batas_nominal DECIMAL(15, 2) NOT NULL,
  terpakai DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
  catatan VARCHAR(255) NULL,
  CONSTRAINT fk_anggaran_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_anggaran_kategori FOREIGN KEY (kategori_id)
    REFERENCES kategori(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS target_tabungan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  dompet_id INT NOT NULL,
  nama_target VARCHAR(100) NOT NULL,
  target_nominal DECIMAL(15, 2) NOT NULL,
  terkumpul DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
  tenggat DATE NOT NULL,
  status ENUM('Berjalan', 'Tercapai') NOT NULL DEFAULT 'Berjalan',
  CONSTRAINT fk_target_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_target_dompet FOREIGN KEY (dompet_id)
    REFERENCES dompet(id) ON DELETE RESTRICT
);