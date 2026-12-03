import { useEffect } from "react";
import Icon from "./Icon";
import { APP, SEKTOR } from "../config";

const KOLOM = [
  ["kip", "Kode identitas perusahaan (unik)", "Wajib"],
  ["nama", "Nama usaha / industri", "Wajib"],
  ["geotag_latitude, geotag_longitude", "Koordinat titik lokasi (desimal, WGS84)", "Wajib"],
  ["kondisi", "Kode status usaha 01–08 (01 = aktif)", "Wajib"],
  ["produk", "Produk utama — dipakai untuk menentukan sektor", "Sangat disarankan"],
  ["kecamatan", "Format \"[kode] NAMA\", mis. [021] GLADAGSARI", "Disarankan"],
  ["desakel", "Format \"[kode] NAMA\", mis. [3309021005] KEMBANG", "Disarankan"],
  ["alamat", "Alamat lokasi usaha", "Disarankan"],
  ["nib, namaperusahaan, alamatperusahaan", "Identitas legal perusahaan", "Opsional"],
];

export default function AboutModal({ onClose }) {
  useEffect(() => {
    const h = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="about-title" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn close" onClick={onClose} aria-label="Tutup"><Icon name="x" /></button>
        <h2 id="about-title">Tentang peta ini</h2>
        <p>
          Peta interaktif sebaran industri manufaktur di Kabupaten Boyolali. Gunakan pencarian dan filter
          untuk menemukan usaha, klik titik untuk melihat detail, dan buka tab <em>Statistik</em> untuk ringkasan.
        </p>

        <h3>Sumber data</h3>
        <ul>
          <li><b>Data usaha:</b> {APP.sumberData}.</li>
          <li><b>Batas wilayah:</b> {APP.sumberBatas}.</li>
          <li><b>Peta dasar:</b> OpenStreetMap / CARTO / Esri.</li>
          {APP.pembaruan && <li><b>Pembaruan data:</b> {APP.pembaruan}</li>}
        </ul>

        <h3>Kolom data yang digunakan</h3>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Kolom</th><th>Isi</th><th>Status</th></tr></thead>
            <tbody>
              {KOLOM.map(([k, v, s]) => (
                <tr key={k}><td><code>{k}</code></td><td>{v}</td><td>{s}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3>Catatan metode</h3>
        <ul>
          <li>Sektor industri <b>ditentukan otomatis dari kata kunci pada kolom produk</b> ({SEKTOR.length} kelompok), bukan dari kode KBLI resmi.</li>
          <li>Secara bawaan hanya usaha berstatus <em>aktif</em> yang ditampilkan.</li>
          <li>Kecamatan yang kosong diisi otomatis dari posisi titik pada peta batas kecamatan.</li>
        </ul>
      </div>
    </div>
  );
}
