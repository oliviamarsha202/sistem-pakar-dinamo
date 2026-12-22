# Aturan pembangunan — Sistem Pakar Dinamo

Acuan utama: Proposal TA Olivia (unggahan 21 Des 2026, 111 halaman),
terutama Tabel 3.2–3.5 (basis pengetahuan), Tabel 3.8 (F01–F09),
Tabel 3.9 (7 tabel), Gambar 3.7 (activity diagram junior–senior),
Gambar 3.8–3.13 (wireframe), Subbab 3.8.11, 3.9, 3.10, 3.11.

Guardrail yang tidak boleh dilanggar:
- Jangan mengubah kode G01–G10, V01–V03, K01–K05, aturan R1–R5,
  premis wajib, atau nilai CF pakar awal tanpa persetujuan Olivia/pakar.
  CF masih rancangan awal, belum divalidasi; labeli apa adanya.
- Aturan hanya aktif bila seluruh premis wajib terpenuhi.
  R5 tanpa bukti V02 = "belum dapat dievaluasi", bukan "tidak korosi".
- Hasil tampil hanya bila CF akhir >= 50%. Bukti YOLO hanya bila
  confidence >= 0,50. Contoh uji wajib: G01 0,8 + G05 0,6 + V01 0,85
  menghasilkan K01 94,1%; tanpa V01 contoh yang sama 74,8%.
- Jangan mengarang deteksi YOLO, akurasi, mAP, atau hasil penelitian.
  Sebelum best.pt hasil training tersedia, status model "belum aktif".
- Tidak ada akses pelanggan, pembayaran, inventaris, atau work order.
- Rahasia (.env, password, token) tidak pernah masuk repo.
- Tema UI: Industrial Minimalism (keputusan Olivia 22 Des 2026) —
  latar hitam premium, tipografi utama oranye berani Archivo Expanded,
  UI Inter Tight, angka Instrument Serif Italic, label JetBrains Mono,
  aksen oranye industri, dinamo besar di tengah halaman utama,
  layout teknis minimalis, hindari estetika dashboard SaaS generik.
  Responsif ponsel dan komputer, target sentuh >= 48 px, kontras WCAG AA.
- Tahap ini: keseluruhan antarmuka + mesin FC/CF sebagai web statis
  siap Vercel (index.html di akar repo). Arsitektur akhir tetap
  Laravel + MySQL + FastAPI YOLO sesuai proposal; jangan mengklaim
  tahap statis ini sebagai backend Laravel yang sudah jadi.
