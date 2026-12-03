// Ubah teks di sini bila sumber/tanggal data berbeda.
export const APP = {
  title: "Peta Industri Kabupaten Boyolali",
  subtitle: "Direktori industri manufaktur",
  sumberData: "Direktori Industri Manufaktur Kabupaten Boyolali (hasil pendataan lapangan, titik koordinat dari geotagging)",
  sumberBatas: "Peta digital batas kecamatan Kabupaten Boyolali (BPS)",
  pembaruan: "", // contoh: "Oktober 2025" — kosongkan bila tidak ingin ditampilkan
  pusat: [-7.53, 110.59],
};

// Sektor diturunkan dari kolom `produk` (kata kunci). Lihat src/utils/data.js.
export const SEKTOR = [
  { id: "tekstil", nama: "Tekstil, Pakaian & Alas Kaki", warna: "#8b5cf6" },
  { id: "makanan", nama: "Makanan, Minuman & Pakan", warna: "#f59e0b" },
  { id: "tembakau", nama: "Tembakau & Rokok", warna: "#92400e" },
  { id: "kayu", nama: "Kayu, Furnitur & Kerajinan", warna: "#16a34a" },
  { id: "plastik", nama: "Plastik, Karet & Kimia", warna: "#06b6d4" },
  { id: "logam", nama: "Logam, Mesin & Elektronik", warna: "#0f766e" },
  { id: "kertas", nama: "Kertas, Cetak & Kemasan", warna: "#ec4899" },
  { id: "bangunan", nama: "Bahan Bangunan & Keramik", warna: "#ef4444" },
  { id: "lainnya", nama: "Lainnya", warna: "#94a3b8" },
];

export const STATUS = {
  "01": "Aktif",
  "02": "Belum beroperasi",
  "03": "Tutup sementara",
  "04": "Tutup permanen",
  "05": "Bukan industri manufaktur",
  "06": "Ganda / duplikat",
  "07": "Pindah",
  "08": "Tidak ditemukan",
};

// Semua peta dasar di bawah gratis tanpa API key.
// "Terang" = OpenStreetMap yang dipucatkan lewat CSS (.tiles-terang) agar marker lebih menonjol.
export const BASEMAPS = [
  {
    id: "jalan",
    nama: "Jalan",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attr: "&copy; OpenStreetMap",
  },
  {
    id: "terang",
    nama: "Terang",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attr: "&copy; OpenStreetMap",
    className: "tiles-terang",
  },
  {
    id: "satelit",
    nama: "Satelit",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attr: "Tiles &copy; Esri",
  },
];
