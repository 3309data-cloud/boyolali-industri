import { useEffect, useRef } from "react";
import Icon from "./Icon";
import { getSektor } from "../utils/data";

export default function ResultList({
  items, sort, setSort, selectedId, onSelect, setHoverId, onExport, onReset, hasFilter,
}) {
  const selRef = useRef(null);
  useEffect(() => {
    selRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selectedId]);

  return (
    <div className="list-wrap">
      <div className="list-head">
        <strong>{items.length} usaha</strong>
        <div className="list-tools">
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Urutkan daftar">
            <option value="nama">Nama A–Z</option>
            <option value="kecamatan">Kecamatan</option>
            <option value="sektor">Sektor</option>
          </select>
          <button className="icon-btn bordered" onClick={onExport} title="Unduh hasil sebagai CSV" aria-label="Unduh CSV">
            <Icon name="download" size={16} />
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="empty">
          <Icon name="search" size={28} />
          <p>Tidak ada usaha yang cocok dengan pencarian atau filter ini.</p>
          {hasFilter && <button className="btn" onClick={onReset}>Atur ulang filter</button>}
        </div>
      ) : (
        <ul className="list">
          {items.map((d) => {
            const s = getSektor(d.sektor);
            const sel = d.id === selectedId;
            return (
              <li key={d.id} ref={sel ? selRef : null}>
                <button
                  className={`item ${sel ? "sel" : ""} ${d.aktif ? "" : "off"}`}
                  style={{ "--c": s.warna }}
                  onClick={() => onSelect(d.id)}
                  onMouseEnter={() => setHoverId(d.id)}
                  onMouseLeave={() => setHoverId(null)}
                  onFocus={() => setHoverId(d.id)}
                  onBlur={() => setHoverId(null)}
                >
                  <i className="bar" />
                  <span className="item-main">
                    <span className="item-name">{d.nama}</span>
                    <span className="item-prod">{d.produkLabel || "Produk belum tercatat"}</span>
                    <span className="item-meta">
                      <Icon name="pin" size={12} />
                      {[d.desa, d.kecamatan].filter(Boolean).join(", ") || "Lokasi belum tercatat"}
                      {!d.aktif && <span className="tag warn">{d.status}</span>}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
