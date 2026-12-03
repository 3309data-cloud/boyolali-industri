import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { SEKTOR } from "../config";


function SektorDropdown({ selected, counts, onToggle, onClear }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const klik = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", klik);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", klik);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const dipilih = SEKTOR.filter((s) => selected.includes(s.id));
  const label =
    dipilih.length === 0 ? "Semua sektor" : dipilih.length === 1 ? dipilih[0].nama : `${dipilih.length} sektor dipilih`;

  return (
    <div className="dd" ref={ref}>
      <button type="button" className="dd-btn" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        {dipilih.length === 1 && <i className="dot" style={{ "--c": dipilih[0].warna }} />}
        <span className="dd-label">{label}</span>
        <span className={`chev ${open ? "up" : ""}`}><Icon name="chevron" size={16} /></span>
      </button>
      {open && (
        <div className="dd-menu" role="listbox" aria-multiselectable="true">
          {SEKTOR.map((s) => {
            const on = selected.includes(s.id);
            const n = counts.get(s.id) || 0;
            return (
              <label key={s.id} className={`dd-opt ${n === 0 && !on ? "zero" : ""}`}>
                <input type="checkbox" checked={on} onChange={() => onToggle(s.id)} />
                <i className="dot" style={{ "--c": s.warna }} />
                <span>{s.nama}</span>
                <b>{n}</b>
              </label>
            );
          })}
          {selected.length > 0 && (
            <button type="button" className="dd-clear" onClick={onClear}>Hapus pilihan sektor</button>
          )}
        </div>
      )}
    </div>
  );
}

export default function FilterPanel({
  filters, update, toggleSektor, reset, activeCount,
  kecList, kecCounts, sektorCounts, nonAktifCount, open, setOpen,
}) {
  return (
    <section className="filters" aria-label="Pencarian dan filter">
      <div className="search">
        <Icon name="search" size={17} />
        <input
          type="search"
          value={filters.q}
          onChange={(e) => update({ q: e.target.value })}
          placeholder="Cari nama usaha, produk, desa, alamat…"
          aria-label="Cari usaha"
        />
        {filters.q && (
          <button className="icon-btn" onClick={() => update({ q: "" })} aria-label="Hapus pencarian">
            <Icon name="x" size={16} />
          </button>
        )}
      </div>

      <button
        className="filter-toggle"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="filter-body"
      >
        <Icon name="filter" size={15} />
        <span>Filter</span>
        {activeCount > 0 && <span className="badge">{activeCount}</span>}
        <span className={`chev ${open ? "up" : ""}`}><Icon name="chevron" size={16} /></span>
      </button>

      {open && (
        <div id="filter-body" className="filter-body">
          <label className="field">
            <span>Kecamatan</span>
            <select value={filters.kec} onChange={(e) => update({ kec: e.target.value })}>
              <option value="">Semua kecamatan</option>
              {kecList.map((k) => (
                <option key={k} value={k}>
                  {k} ({kecCounts.get(k) || 0})
                </option>
              ))}
            </select>
          </label>

          <div className="field">
            <span>Sektor industri</span>
            <SektorDropdown
              selected={filters.sektor}
              counts={sektorCounts}
              onToggle={toggleSektor}
              onClear={() => update({ sektor: [] })}
            />
          </div>

          <label className="check">
            <input
              type="checkbox"
              checked={filters.semuaStatus}
              onChange={(e) => update({ semuaStatus: e.target.checked })}
            />
            <span>
              Tampilkan juga usaha yang tidak aktif <em>({nonAktifCount})</em>
            </span>
          </label>

          {activeCount > 0 && (
            <button className="link-btn" onClick={reset}>
              Atur ulang semua filter
            </button>
          )}
        </div>
      )}
    </section>
  );
}
