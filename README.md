# Peta Industri Kabupaten Boyolali

Peta interaktif sebaran industri manufaktur (React + Vite + Leaflet).

## Menjalankan
```bash
npm install
npm run dev      # pengembangan
npm run build    # produksi -> folder dist/
```

## Fitur
- Pencarian cepat (nama usaha, produk, desa, alamat) — hasil ikut mengubah tampilan peta
- Filter kecamatan, sektor industri (multi-pilih), dan status usaha
- Penanda berwarna per sektor + legenda; klik kecamatan di peta untuk memfilter
- Warna kecamatan menurut jumlah usaha (choropleth) dan tombol ganti peta dasar (Terang / Jalan / Satelit)
- Kartu detail: produk, alamat, NIB/KIP, salin koordinat, tombol rute Google Maps
- Tab Statistik (per sektor & per kecamatan, bisa diklik untuk memfilter) dan unduh hasil sebagai CSV
- Tautan langsung ke satu usaha (`#<KIP>`), tampilan mobile dengan navigasi bawah

## Sumber data
| Berkas | Isi | Asal |
|---|---|---|
| `src/data/data.json` | Direktori industri (172 baris, 146 berstatus aktif) | Hasil pendataan direktori industri manufaktur; titik lokasi dari geotagging |
| `public/geo/final_kec_202413309.geojson` | Batas 22 kecamatan Kab. Boyolali | Peta digital batas kecamatan (BPS), periode 2023 |
| Tile peta | Peta dasar | OpenStreetMap, CARTO, Esri |

Teks sumber yang tampil di aplikasi diatur di `src/config.js`.

## Kolom `data.json`
| Kolom | Keterangan | Status |
|---|---|---|
| `kip` | Kode identitas perusahaan, harus unik (dipakai sebagai ID) | **Wajib** |
| `nama` | Nama usaha | **Wajib** |
| `geotag_latitude`, `geotag_longitude` | Koordinat desimal WGS84 | **Wajib** |
| `kondisi` | `01` aktif, `02` belum beroperasi, `03` tutup sementara, `04` tutup permanen, `05` bukan industri manufaktur, `06` ganda, `07` pindah, `08` tidak ditemukan | **Wajib** |
| `produk` | Produk utama; **dipakai untuk menentukan sektor** | Sangat disarankan |
| `kecamatan` | Format `[021] GLADAGSARI` (kosong → diisi otomatis dari titik peta) | Disarankan |
| `desakel` | Format `[3309021005] KEMBANG` | Disarankan |
| `alamat` | Alamat lokasi usaha | Disarankan |
| `nib`, `namaperusahaan`, `alamatperusahaan` | Identitas legal | Opsional |
| `provinsi`, `kabupaten`, `kondisi_label`, `geotag_accuracy`, kolom tanpa nama (`""`) | Tidak dipakai aplikasi | Boleh dihapus |

Kolom yang sangat berguna bila ditambahkan: `kbli` (agar sektor resmi, bukan tebakan kata kunci),
`tenaga_kerja` / `skala_usaha`, `telepon`, `tahun_data`.

## Memperbarui data
1. Salin `data-template/data-industri.csv`, isi baris baru (Excel → Simpan sebagai CSV).
2. `node scripts/csv-to-json.mjs data-template/data-industri.csv` → menimpa `src/data/data.json`.
3. Jalankan ulang `npm run build`.

## Mengubah sektor
Aturan kata kunci ada di `src/utils/data.js` (`ATURAN`), nama dan warna sektor di `src/config.js`.
