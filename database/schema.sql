-- Skema 7 tabel sesuai proposal Tabel 3.9 (MySQL).
-- Tahap antarmuka statis belum memakai basis data ini;
-- skema ini acuan implementasi Laravel + MySQL berikutnya.
CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  peran ENUM('admin','montir') NOT NULL DEFAULT 'montir',
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL
);
CREATE TABLE gejala (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(10) NOT NULL UNIQUE,
  nama VARCHAR(255) NOT NULL,
  sumber ENUM('pengguna','yolo') NOT NULL DEFAULT 'pengguna',
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL
);
CREATE TABLE kerusakan (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(10) NOT NULL UNIQUE,
  nama VARCHAR(255) NOT NULL,
  rekomendasi TEXT NOT NULL,
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL
);
CREATE TABLE aturan (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(10) NOT NULL UNIQUE,
  kerusakan_id BIGINT UNSIGNED NOT NULL,
  gejala_id BIGINT UNSIGNED NOT NULL,
  premis_wajib TINYINT(1) NOT NULL DEFAULT 0,
  cf_pakar DECIMAL(4,3) NOT NULL,
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL,
  FOREIGN KEY (kerusakan_id) REFERENCES kerusakan(id),
  FOREIGN KEY (gejala_id) REFERENCES gejala(id)
);
CREATE TABLE konsultasi (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  foto VARCHAR(255) NULL,
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
CREATE TABLE detail_konsultasi (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  konsultasi_id BIGINT UNSIGNED NOT NULL,
  gejala_id BIGINT UNSIGNED NOT NULL,
  cf_pengguna DECIMAL(4,3) NOT NULL,
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL,
  FOREIGN KEY (konsultasi_id) REFERENCES konsultasi(id),
  FOREIGN KEY (gejala_id) REFERENCES gejala(id)
);
CREATE TABLE hasil_diagnosis (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  konsultasi_id BIGINT UNSIGNED NOT NULL,
  kerusakan_id BIGINT UNSIGNED NOT NULL,
  aturan_kode VARCHAR(10) NOT NULL,
  cf_akhir DECIMAL(5,4) NOT NULL,
  created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL,
  FOREIGN KEY (konsultasi_id) REFERENCES konsultasi(id),
  FOREIGN KEY (kerusakan_id) REFERENCES kerusakan(id)
);
