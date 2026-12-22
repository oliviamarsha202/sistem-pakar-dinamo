# Layanan YOLO (menyusul)

Sesuai proposal: layanan Python FastAPI terpisah, dipanggil web melalui
REST API, mendeteksi V01 bekas terbakar kumparan, V02 korosi, dan
V03 kebocoran pelumas. Bukti dipakai bila confidence >= 0,50.

Status saat ini: **model belum aktif**. Training YOLOv8 menyusul sesuai
jadwal proposal (Januari 2027). File hasil training nanti ditaruh di
`yolo-service/models/best.pt` (tidak ikut commit; lihat .gitignore).
Sampai model tersedia, antarmuka tidak mengarang kotak deteksi pada
foto asli; contoh V01 di halaman diagnosis berlabel simulasi.
