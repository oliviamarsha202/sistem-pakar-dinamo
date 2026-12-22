# Rencana Web TA Olivia — Sistem Pakar Diagnosis Motor Listrik 3 Fasa

Sumber acuan: `Proposal_TA_Olivia_Revisi_21Des2026.pdf` yang diunggah Olivia
22 Desember 2026 (111 halaman). Catatan: versi ini berbeda jumlah halaman
dari versi ActivityDiagram 117 halaman yang sebelumnya dianggap kanonis;
di file unggahan ini Activity Diagram ada di Subbab 3.8.6 / Gambar 3.7
halaman 51, dan wireframe di Subbab 3.8.8 halaman 53–57. Perlu konfirmasi
Olivia bahwa file unggahan inilah acuan final pembangunan web.

## 1. Yang wajib sesuai TA (tidak boleh ditambah/dikurangi diam-diam)

- Judul/ruang lingkup: diagnosis kerusakan motor listrik industri 3 fasa di
  CV. Bhineka Karya. Pengguna hanya montir junior dan admin
  (montir senior = pakar/admin). Tidak ada akses pelanggan, pembayaran,
  inventaris, atau work order (Batasan Penelitian 1.5 butir 4).
- Basis pengetahuan: 10 gejala verbal G01–G10, 3 bukti visual V01–V03
  (V01 bekas terbakar kumparan, V02 korosi, V03 kebocoran pelumas),
  5 kerusakan K01–K05, 5 aturan R1–R5 dengan premis wajib + bukti
  pendukung dan CF pakar awal (Tabel 3.2–3.5).
  - R1→K01 premis G01+G05; R2→K02 premis G02+G03; R3→K03 premis G04+G06;
    R4→K04 premis G09; R5→K05 premis V02.
  - Aturan hanya aktif bila seluruh premis wajib terpenuhi (Forward
    Chaining); CF hanya dihitung untuk kandidat yang lolos.
  - Hasil yang ditampilkan: CF akhir minimal 50%, urut tertinggi,
    beserta rekomendasi tindakan awal dan penjelasan aturan yang aktif.
  - Contoh acuan pengujian: G01 0,8 + G05 0,6 + V01 0,85 → K01 94,1%.
    Tanpa foto V01, contoh yang sama di UI menghasilkan 74,8% (bukan 94,1%).
  - R5 tanpa bukti V02 = belum dapat dievaluasi, bukan "tidak korosi".
- YOLO: hanya foto diam, deteksi V01–V03, confidence minimal 0,50 menjadi
  bukti tambahan. Confidence YOLO diperlakukan sebagai bobot bukti CF(E)
  yang diuji, bukan probabilitas diagnosis terkalibrasi.
- Arsitektur (Subbab 3.8.2): Laravel (PHP) + MySQL + layanan deteksi YOLO
  Python (Flask/FastAPI) terpisah via REST API.
- Basis data tepat 7 tabel utama (Tabel 3.9): users, gejala, kerusakan,
  aturan, konsultasi, detail_konsultasi, hasil_diagnosis.
- Kebutuhan fungsional F01–F09 (Tabel 3.8):
  F01 login/logout; F02 kelola gejala & bukti visual (admin);
  F03 kelola kerusakan & rekomendasi (admin); F04 kelola aturan & CF
  pakar (admin); F05 pilih gejala + tingkat keyakinan (montir);
  F06 unggah foto + deteksi YOLO (montir); F07 hasil diagnosis + CF +
  rekomendasi (montir); F08 simpan & lihat riwayat (montir miliknya,
  admin semua); F09 kelola pengguna (admin).
- Halaman mengikuti wireframe Gambar 3.8–3.13: masuk, diagnosis baru,
  hasil diagnosis, riwayat, kelola gejala/bukti visual, kelola aturan/CF.
  Halaman F03 dan F09 memakai pola yang sama dengan halaman kelola gejala.
  Catatan kecil: penomoran gambar di Tabel 3.10 proposal bergeser satu
  dari caption Gambar 3.8–3.13; isi halamannya sendiri konsisten.
- Alur montir junior–senior (Gambar 3.7): junior memeriksa, memilih
  gejala + keyakinan, unggah foto bila ada → sistem YOLO/FC/CF →
  hasil meyakinkan: junior menentukan tindakan awal; kurang meyakinkan:
  senior meninjau, memberi keputusan teknis akhir, dan memperbarui basis
  pengetahuan bila perlu. Keputusan perbaikan akhir tetap montir senior.
- Nonfungsional: mudah dipakai montir junior, responsif komputer & ponsel,
  proses diagnosis singkat, autentikasi pengguna.

## 2. Kejujuran status penelitian (guardrail pembangunan)

- Nilai CF pakar di Tabel 3.4 masih rancangan awal, BELUM divalidasi
  Pak Ichwan Santoso. Di web diberi label status rancangan awal pada
  panel admin; tidak diklaim sebagai hasil validasi.
- Model YOLO belum dilatih (dataset belum final/diseimbangkan).
  Tahap pertama: layanan Python FastAPI dibuat dengan antarmuka REST yang
  sama seperti rancangan final, tetapi statusnya jujur "model belum
  aktif" dan tidak mengarang kotak deteksi/confidence. Begitu file model
  hasil training (.pt) siap, tinggal dipasang tanpa mengubah Laravel.
- Tidak ada angka akurasi/CF hasil penelitian yang ditampilkan sebagai
  hasil; 94,1% hanya contoh perhitungan untuk pengujian.

## 3. Opsi UI/UX (fitur sama, beda rasa dan tata letak)

### Opsi A — Bengkel Teal Profesional (rekomendasi)
Sidebar teal gelap, konten terang, aksen oranye keselamatan untuk
peringatan/CF rendah. Diagnosis dua kolom di desktop (gejala kiri,
panel foto YOLO kanan), satu kolom di ponsel. Hasil: kartu kerusakan
teratas besar, batang CF, penjelasan aturan bisa dibuka, foto dengan
kotak deteksi. Selaras warna deck sempro Olivia, terlihat serius untuk
semhas, foto YOLO menonjol sebagai pembeda TA. Tombol besar ala Opsi B
dipinjam untuk tampilan ponsel.

### Opsi B — Wizard Montir Junior (mobile-first)
Tanpa sidebar untuk montir; alur langkah 1 Gejala → 2 Foto → 3 Hasil,
kartu gejala besar yang disentuh, pilihan keyakinan berbahasa sederhana.
Admin tetap dashboard tabel. Paling cepat dipakai di bengkel lewat ponsel.
Kekurangan: di desktop terasa kosong, montir dan admin terasa seperti dua
aplikasi, penjelasan Forward Chaining lebih tersembunyi.

### Opsi C — Dashboard Operasional Padat (data-first)
Topbar + sidebar abu gelap, tabel riwayat dan ringkasan kasus dominan,
form diagnosis padat satu layar, hasil berupa tabel peringkat. Cocok untuk
admin/senior memantau banyak kasus. Kekurangan: lebih berat untuk montir
junior di ponsel (risiko skor SUS), foto YOLO kurang menonjol.

## 4. Rencana pembangunan di GitHub (setelah Olivia memilih UI)

1. Olivia menghubungkan GitHub lewat tautan koneksi Muse (tanpa token/
   password di chat), membuat repo kosong (disarankan private), lalu
   memilih repo itu saat instalasi GitHub App.
2. Struktur repo: `web/` Laravel, `yolo-service/` Python FastAPI,
   `docs/` pemetaan F01–F09 ↔ halaman ↔ tabel proposal, README cara jalan
   di Laragon.
3. Fondasi yang sudah lulus di laptop Olivia (Cicilan 2: migrasi 7 tabel,
   seeder, login admin/montir, mesin FC/CF, 17 test Laravel + 5 test
   Python) menjadi acuan perilaku dan test; pembangunan di GitHub tidak
   mengulang dari nol secara membabi buta — pilihannya: (a) Olivia push
   folder Cicilan 2 ke repo lalu dilanjutkan, atau (b) dibangun ulang di
   GitHub dengan test yang sama sebagai gerbang lulus.
4. Urutan cicilan berikutnya: UI terpilih + alur diagnosis montir (F05–F08)
   → panel admin (F02–F04, F09) → layanan YOLO siap-model (F06) →
   pengujian fungsional Tabel 3.16 + persiapan SUS.
5. Setiap cicilan: test otomatis jalan, contoh K01 94,1% dan kasus R5
   tanpa V02 wajib tetap lulus, lalu Olivia menerima ringkasan + tangkapan
   layar sebelum lanjut.

## 5. Pertanyaan untuk Olivia

1. Pilih UI: A, B, atau C?
2. Repo GitHub: sudah ada atau dibuat baru? Nama repo? Private (disarankan)
   atau public? Mulai dari push Cicilan 2 yang di laptop, atau bangun ulang
   di GitHub dengan test yang sama?
3. Setuju tahap YOLO jujur "model belum aktif" dulu (tanpa deteksi
   karangan) sampai model hasil training siap?
4. Nama/logo sistem di UI: cukup "Sistem Pakar Diagnosis Motor Listrik —
   CV. Bhineka Karya", atau mau nama merek sendiri?
5. Konfirmasi file PDF 111 halaman yang diunggah ini adalah acuan final
   (bukan versi 117 halaman sebelumnya).

## 6. Training YOLO dan penempatan file hasil (dijelaskan 22 Des 2026)

- Iya, model YOLO tetap perlu dilatih sesuai Subbab 3.11: dataset final
  target 300 citra unik per kelas V01–V03 (total 900), split
  210 latih / 60 validasi / 30 uji per kelas, anotasi kotak diperiksa,
  duplikat dan kebocoran train-valid dibersihkan. Konfigurasi awal
  Tabel 3.15: YOLOv8n, citra 640×640, epoch 100, batch 16,
  learning rate 0,01, warmup 3 epoch, early stopping patience 50.
  Jadwal proposal: pelatihan dan evaluasi YOLO Januari 2027.
- Training boleh di Google Colab (GPU awan, Tabel 3.1) atau GPU lokal.
  Colab hanya tempat melatih, bukan tempat web berjalan.
- File hasil utama: `best.pt` dari `runs/detect/train/weights/best.pt`.
  Di repo GitHub ditaruh di `yolo-service/models/best.pt` dan dibaca
  layanan Python FastAPI lewat pengaturan `YOLO_MODEL_PATH`.
  Di laptop Laragon lokasinya:
  `C:\laragon\www\sistem-pakar-motor-listrik\yolo-service\models\best.pt`.
  Bukan di folder `public/` Laravel dan bukan di basis data MySQL.
- Alur pakai: montir unggah foto di Laravel → Laravel kirim foto ke
  layanan FastAPI via REST → FastAPI menjalankan best.pt → balas JSON
  kelas V01–V03, confidence, dan kotak deteksi → Laravel menjalankan
  Forward Chaining + Certainty Factor.
- Artefak training lain (results.csv, args.yaml, confusion matrix,
  kurva PR/F1, contoh prediksi validasi) disimpan terpisah sebagai
  bahan Bab IV, misalnya `docs/eksperimen-yolo/<tanggal-versi>/`,
  tidak dicampur ke folder model aktif. Setiap model diberi versi dan
  catatan mAP@0,5/precision/recall/F1 pada data uji; best.pt lama tidak
  ditimpa tanpa catatan.
- Dataset citra mentah tidak dimasukkan ke repo GitHub (besar dan soal
  lisensi sumber); repo hanya menyimpan skrip training, contoh
  data.yaml, dan catatan sumber/lisensi. File best.pt YOLOv8n relatif
  kecil; bila repo private boleh ikut ter-commit, bila membesar pakai
  Git LFS atau GitHub Release.
- Urutan kerja: web Laravel + FC/CF + UI dibangun dulu dengan status
  jujur "model YOLO belum aktif"; begitu best.pt hasil training siap,
  file itu tinggal ditaruh di folder models dan layanan dihidupkan,
  tanpa mengubah halaman diagnosis.
