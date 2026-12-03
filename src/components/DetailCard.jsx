import { useState } from "react";
import Icon from "./Icon";
import { getSektor } from "../utils/data";

function Row({ label, children }) {
  if (!children) return null;
  return (
    <div className="row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function DetailCard({ item, onClose }) {
  const [copied, setCopied] = useState(false);
  const s = getSektor(item.sektor);
  const koordinat = `${item.lat}, ${item.lng}`;

  const salin = async () => {
    try {
      await navigator.clipboard.writeText(koordinat);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Salin koordinat:", koordinat);
    }
  };

  return (
    <aside className="detail" style={{ "--c": s.warna }} aria-label={`Detail ${item.nama}`}>
      <button className="icon-btn close" onClick={onClose} aria-label="Tutup detail">
        <Icon name="x" />
      </button>
      <div className="detail-top">
        <span className="sektor-pill"><i className="dot" />{s.nama}</span>
        {!item.aktif && <span className="tag warn">{item.status}</span>}
        <h2>{item.nama}</h2>
        {item.produkLabel && <p className="produk">{item.produkLabel}</p>}
      </div>

      <dl className="rows">
        <Row label="Alamat">{item.alamat}</Row>
        <Row label="Desa / Kelurahan">{item.desa}</Row>
        <Row label="Kecamatan">
          {item.kecamatan}
          {item.kecamatanDariPeta && <em className="hint"> (berdasarkan titik peta)</em>}
        </Row>
        {item.namaPerusahaan && item.namaPerusahaan.toLowerCase() !== item.nama.toLowerCase() && (
          <Row label="Nama perusahaan">{item.namaPerusahaan}</Row>
        )}
        <Row label="NIB">{item.nib}</Row>
        <Row label="KIP">{item.kip}</Row>
        <Row label="Status">{item.status}</Row>
        <Row label="Koordinat">
          <button className="coord" onClick={salin} title="Salin koordinat">
            {koordinat} <Icon name={copied ? "check" : "copy"} size={13} />
            {copied && <span className="copied">Tersalin</span>}
          </button>
        </Row>
      </dl>

      <div className="actions">
        <a className="btn primary" target="_blank" rel="noopener noreferrer"
          href={`https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}`}>
          <Icon name="route" size={16} /> Rute ke sini
        </a>
        <a className="btn" target="_blank" rel="noopener noreferrer"
          href={`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`}>
          <Icon name="ext" size={16} /> Google Maps
        </a>
      </div>
    </aside>
  );
}
