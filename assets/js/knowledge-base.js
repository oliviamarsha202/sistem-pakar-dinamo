/* Basis pengetahuan sesuai proposal Tabel 3.2–3.4.
   Nilai CF pakar: rancangan awal, BELUM divalidasi pakar. */
window.KB = {
  status: "rancangan awal, belum divalidasi pakar",
  groups: [
    { name: "Teramati", codes: ["G01", "G05", "G06", "G07", "G08"] },
    { name: "Getaran & bunyi", codes: ["G02", "G03"] },
    { name: "Hasil ukur", codes: ["G04", "G09", "G10"] }
  ],
  evidence: {
    G01: { name: "Tercium bau gosong dari motor", source: "pengguna" },
    G02: { name: "Motor bergetar tidak normal", source: "pengguna" },
    G03: { name: "Terdengar bunyi kasar atau berisik pada bagian bearing", source: "pengguna" },
    G04: { name: "Arus antar fasa tidak seimbang", source: "pengguna (hasil ukur)" },
    G05: { name: "Badan motor panas berlebih", source: "pengguna" },
    G06: { name: "Motor berdengung dan tidak berputar", source: "pengguna" },
    G07: { name: "Pengaman (MCB atau sekering) sering trip", source: "pengguna" },
    G08: { name: "Putaran melambat atau torsi menurun", source: "pengguna" },
    G09: { name: "Tahanan isolasi belitan rendah", source: "pengguna (hasil ukur)" },
    G10: { name: "Tahanan belitan antar fasa tidak sama", source: "pengguna (hasil ukur)" },
    V01: { name: "Bekas terbakar pada kumparan", source: "deteksi YOLO" },
    V02: { name: "Korosi pada badan motor", source: "deteksi YOLO" },
    V03: { name: "Kebocoran pelumas pada bearing", source: "deteksi YOLO" }
  },
  faults: {
    K01: { name: "Belitan stator terbakar atau hubung singkat", recommendation: "Hentikan operasi motor, ukur tahanan belitan dan isolasi, lalu lakukan penggulungan ulang (rewinding) belitan." },
    K02: { name: "Bearing aus atau rusak", recommendation: "Ganti bearing, periksa poros dan dudukan, isi pelumas sesuai spesifikasi." },
    K03: { name: "Hilang fasa atau ketidakseimbangan fasa", recommendation: "Periksa suplai, sekering, dan kekencangan terminal sebelum motor dijalankan kembali." },
    K04: { name: "Isolasi belitan menurun", recommendation: "Ukur tahanan isolasi, keringkan belitan, dan lakukan pelapisan ulang bila diperlukan." },
    K05: { name: "Korosi pada badan atau komponen", recommendation: "Bersihkan karat, lakukan pengecatan ulang, dan periksa komponen di bawahnya, misalnya dudukan bearing." }
  },
  rules: [
    { code: "R1", fault: "K01", mandatory: ["G01", "G05"], expertCf: { G01: 0.8, G04: 0.5, G05: 0.5, G07: 0.6, G10: 0.8, V01: 0.9 } },
    { code: "R2", fault: "K02", mandatory: ["G02", "G03"], expertCf: { G02: 0.7, G03: 0.8, G05: 0.4, G08: 0.4, V03: 0.7 } },
    { code: "R3", fault: "K03", mandatory: ["G04", "G06"], expertCf: { G04: 0.8, G06: 0.8, G07: 0.5, G08: 0.7 } },
    { code: "R4", fault: "K04", mandatory: ["G09"], expertCf: { G07: 0.5, G09: 0.9, V02: 0.4 } },
    { code: "R5", fault: "K05", mandatory: ["V02"], expertCf: { V02: 0.9, G09: 0.4 } }
  ]
};
if (typeof module !== "undefined") module.exports = window.KB;
