# Desain UI Oranye–Hitam Premium — Web TA Olivia

Permintaan Olivia 22 Desember 2026: coba tema oranye hitam dengan style
yang lebih bagus. Menggantikan arah warna teal A+/B+/C+ sebagai kandidat
utama; struktur halaman, fitur F01–F09, dan alur tetap mengikuti
wireframe Gambar 3.8–3.13 dan activity diagram Gambar 3.7.

## Arah desain: "Ember Industrial"

Oranye dipakai seperti bara/ember pada logam panas: berani, industri,
dan langsung terbaca sebagai dunia bengkel motor listrik. Hitamnya
bukan hitam pekat datar, melainkan arang berlapis agar terasa premium
dan tidak melelahkan mata.

### Token warna
- Ink Black #0B0B0D — sidebar, hero hasil, teks utama
- Charcoal #17171A dan Panel #1F1F23 — lapisan permukaan gelap
- Ember Orange gradien #FF6A00 → #FF9E2C — tombol utama, cincin CF,
  status terpilih, kotak deteksi YOLO
- Deep Ember #C2410C — teks oranye di atas latar terang (kontras AA)
- Warm Ivory #FAF7F2 — latar konten versi hybrid
- Warm Stone #E8E0D5 / #78716C — garis dan teks sekunder bernada hangat
- Hijau sukses #16A34A dan merah bahaya #DC2626 hanya untuk status,
  selalu disertai label teks; oranye adalah warna merek, bukan satu-
  satunya penanda peringatan.

### Tipografi dan detail premium
- Plus Jakarta Sans untuk UI; kode G/V/K/R dan angka CF memakai huruf
  mono (JetBrains Mono) agar terasa seperti alat diagnosis.
- Logo kumparan stator oranye di atas hitam, cincin stator samar sebagai
  tekstur sidebar dan hero hasil — bukan pola ramai.
- Kartu radius 16–20 px, bayangan hangat lembut, garis rambut stone.
- Gejala terpilih berubah menjadi kartu hitam berbingkai oranye dengan
  tanda centang oranye; yang belum terpilih tetap ivory/putih tenang.
- Tombol utama gradien ember dengan teks hitam tebal; tombol sekunder
  hitam outline; target sentuh ≥48 px, fokus terlihat, animasi halus
  150–200 ms, menghormati prefers-reduced-motion.

## Dua varian

### D1 Ember Hybrid (rekomendasi)
Sidebar hitam arang, konten ivory hangat, aksen oranye ember, hero hasil
hitam dengan cincin CF oranye. Paling seimbang: mencolok dan premium
saat demo semhas, tetap terbaca di cahaya bengkel dan proyektor, tabel
admin dan riwayat nyaman dibaca lama, mendukung skor SUS montir junior.

### D2 Ember Full Dark
Seluruh antarmuka hitam arang, panel charcoal, oranye menyala, seperti
konsol alat pindai diagnosis premium. Paling dramatis untuk demo.
Kekurangan: teks panjang dan tabel admin lebih melelahkan, sidik jari/
debu layar bengkel lebih terlihat, laporan cetak tetap perlu versi terang.
Cocok dijadikan mode gelap opsional di atas D1, bukan tema tunggal.

## Pengalaman yang dipertahankan dari desain premium sebelumnya
Pengelompokan gejala Teramati / Getaran & bunyi / Hasil ukur, pilihan
keyakinan bersegmen dengan nilai numerik, panel ringkasan lengket,
panel foto YOLO dengan kotak V01–V03, hero hasil + peringkat CF +
rekomendasi daftar periksa, akordeon penjelasan aturan R aktif,
tombol tinjauan montir senior, matriks premis visual untuk admin,
status jujur CF rancangan awal dan YOLO belum aktif.
