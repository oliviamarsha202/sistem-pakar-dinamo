# Identitas Visual Utama — Industrial Minimalism

Keputusan Olivia 22 Des 2026: Industrial Minimalism menjadi identitas
visual utama seluruh web diagnosis motor listrik 3 fasa. Referensi:
editorial otomotif Dribbble (dinamo di tengah seperti mobil di referensi)
dan Torq SaaS Industrial Robot Control Dashboard (mesin besar di tengah,
kartu data kaca oranye melayang, panel teknis, kartu data bawah).
Diadaptasi, bukan disalin; hindari estetika dashboard SaaS generik.

## Prinsip
- Latar putih bersih dan abu terang hangat (#F4F3EF / #ECEAE4).
- Tipografi hitam berani: display Archivo Expanded/Inter Tight Bold
  sangat besar (DINAMO, K01), UI Plus Jakarta Sans, angka teknis
  Instrument Serif Italic, label kode JetBrains Mono.
- Aksen oranye industri (#FF5C00) hemat: CTA, status aktif, kotak
  deteksi, kartu CF kaca, penanda premis/bukti.
- Layout teknis minimalis: garis grid tipis, seksi bernomor,
  tabel spesifikasi bergaris, pill navigasi atas, kartu data bawah
  bergaya lembar teknis (kode, nama, nilai miring, panah detail).
- Citra motor listrik besar berkualitas tinggi di tengah halaman utama
  dan halaman hasil; cutaway memperlihatkan kumparan/bearing.
- Elemen rekayasa: garis penunjuk (leader line) ke bagian rusak,
  kotak deteksi V01–V03 + confidence, skala tick CF, label mono,
  gambar garis teknis motor untuk panel basis pengetahuan.
- Animasi modern halus: motor masuk perlahan, angka CF menghitung naik
  sekali, kotak deteksi menggambar garisnya, kartu naik 2px saat hover;
  150–250 ms, hormati prefers-reduced-motion.

## Konsistensi halaman
- Beranda/Unit Diagnosis: DINAMO besar, motor di tengah, CTA Mulai
  Diagnosis, spesifikasi 10 gejala / 5 aturan / 3 bukti visual.
- Diagnosis Baru: judul display, daftar gejala baris editorial,
  pilihan keyakinan, panel foto besar dengan area unggah teknis.
- Hasil + YOLOv8: kode kerusakan besar (K01), motor/foto besar di
  tengah-kanan dengan kotak bagian rusak, kartu kaca CF oranye,
  strip spesifikasi, rekomendasi, penjelasan aturan, tinjauan senior.
- Riwayat/Admin: bahasa visual sama — tabel teknis bergaris, kode mono,
  matriks premis, tanpa kartu SaaS generik berwarna-warni.

## Kejujuran data
Contoh CF 94,1% dan kotak V01 pada ilustrasi adalah contoh tampilan/
simulasi, berlabel apa adanya, sampai model YOLO hasil training aktif
dan CF divalidasi pakar. Deteksi sungguhan hanya pada foto unggahan.
