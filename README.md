# Sistem Pakar Diagnosis Kerusakan Motor Listrik Industri 3 Fasa

Web tugas akhir Olivia Marsha Santosa — Universitas Negeri Surabaya,
Fakultas Vokasi, Program Studi Sarjana Terapan Manajemen Informatika.

Sistem pakar berbasis web untuk membantu montir junior di CV. Bhineka Karya
memperoleh diagnosis awal kerusakan motor listrik industri 3 fasa,
menggunakan metode Forward Chaining dan Certainty Factor, dengan YOLO
sebagai bukti visual pendukung (V01 bekas terbakar kumparan, V02 korosi,
V03 kebocoran pelumas).

## Status tahap ini

Keseluruhan antarmuka sudah jadi dan siap disambungkan ke Vercel:
beranda, masuk (peran montir/admin), diagnosis baru (G01–G10 + tingkat
keyakinan + unggah foto), hasil diagnosis (peringkat CF, rekomendasi,
penjelasan aturan), riwayat, basis pengetahuan (gejala, kerusakan,
matriks premis, CF pakar awal), dan pengguna. Mesin Forward Chaining +
Certainty Factor berjalan di peramban dan teruji (`node tests/engine.test.js`):
contoh proposal G01 0,8 + G05 0,6 + V01 0,85 menghasilkan K01 94,1%.

Yang belum: backend dan basis data sesungguhnya, serta model YOLO.
Riwayat tahap ini tersimpan di peramban (localStorage), akses peran
masih contoh, dan deteksi pada foto asli belum jalan.

## Kejujuran penelitian

- Nilai CF pakar masih rancangan awal proposal dan menunggu validasi
  pakar CV. Bhineka Karya; bukan hasil penelitian.
- Model YOLO belum dilatih (jadwal proposal Januari 2027). Statusnya
  "belum aktif"; contoh V01 di antarmuka berlabel simulasi dan tidak
  ada kotak deteksi karangan pada foto asli.
- Hasil diagnosis ditampilkan bila CF akhir minimal 50%; bukti YOLO
  dipakai bila confidence minimal 0,50. R5 tanpa V02 berstatus
  "belum dapat dievaluasi".
- Keputusan perbaikan akhir tetap pada montir senior.

## Arsitektur sesuai proposal

- Laravel (PHP) + MySQL: antarmuka montir/admin, mesin Forward
  Chaining + Certainty Factor, riwayat diagnosis. Skema 7 tabel ada di
  `database/schema.sql` (users, gejala, kerusakan, aturan, konsultasi,
  detail_konsultasi, hasil_diagnosis).
- `yolo-service/` — Python FastAPI: deteksi YOLO via REST API.
  File model hasil training nanti di `yolo-service/models/best.pt`.
- Basis pengetahuan: G01–G10, V01–V03, K01–K05, aturan R1–R5 dengan
  premis wajib. Kebutuhan fungsional F01–F09 mengikuti proposal.

Catatan deploy: Vercel cocok untuk antarmuka statis tahap ini, tetapi
tidak menjalankan Laravel + MySQL. Backend Laravel nanti dideploy di
VPS atau shared hosting PHP/MySQL (atau demo lokal Laragon), sedangkan
Supabase (PostgreSQL) hanya dipakai bila arsitektur proposal direvisi
dengan persetujuan pembimbing.

## Identitas visual

Industrial Minimalism: latar hitam premium, tipografi utama oranye berani
Archivo Expanded, UI Inter Tight, angka Instrument Serif Italic, label
JetBrains Mono, aksen oranye industri, dinamo besar di tengah halaman
utama, layout teknis minimalis. Bukan dashboard SaaS generik.

## Menjalankan lokal

Buka `index.html` di peramban, atau jalankan server statis sederhana:

```bash
python3 -m http.server 8000
```

Lalu buka http://localhost:8000. Test mesin diagnosis:

```bash
node tests/engine.test.js
```
