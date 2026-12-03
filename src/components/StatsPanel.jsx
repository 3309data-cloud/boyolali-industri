import { SEKTOR } from "../config";
import { getSektor, hitung } from "../utils/data";

function Bar({ label, value, max, color, active, onClick, dot }) {
  return (
    <button className={`bar-row ${active ? "active" : ""}`} onClick={onClick} aria-pressed={active}>
      <span className="bar-label">
        {dot && <i className="dot" style={{ background: color }} />}
        {label}
      </span>
      <span className="bar-track">
        <span className="bar-fill" style={{ width: `${(value / max) * 100}%`, background: color }} />
      </span>
      <span className="bar-val">{value}</span>
    </button>
  );
}

export default function StatsPanel({ filtered, forKec, forSektor, filters, onKec, onSektor }) {
  const kecRows = [...hitung(forKec, "kecamatan").entries()]
    .filter(([k]) => k)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "id"));
  const sekRows = SEKTOR.map((s) => [s, hitung(forSektor, "sektor").get(s.id) || 0])
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1]);
  const desa = new Set(filtered.map((d) => d.desa).filter(Boolean)).size;
  const kecN = new Set(filtered.map((d) => d.kecamatan).filter(Boolean)).size;
  const topSektor = hitung(filtered, "sektor");
  const dom = [...topSektor.entries()].sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="stats">
      <div className="kpi-grid">
        <div className="kpi"><b>{filtered.length}</b><span>Usaha</span></div>
        <div className="kpi"><b>{kecN}</b><span>Kecamatan</span></div>
        <div className="kpi"><b>{desa}</b><span>Desa/kelurahan</span></div>
      </div>
      {dom && (
        <p className="insight">
          Sektor terbanyak: <strong style={{ color: getSektor(dom[0]).warna }}>{getSektor(dom[0]).nama}</strong>{" "}
          ({dom[1]} usaha, {Math.round((dom[1] / filtered.length) * 100)}%).
        </p>
      )}

      <h3>Jumlah usaha per sektor</h3>
      <div className="bars">
        {sekRows.length === 0 && <p className="muted">Belum ada data.</p>}
        {sekRows.map(([s, n]) => (
          <Bar key={s.id} dot label={s.nama} value={n} max={sekRows[0][1]} color={s.warna}
            active={filters.sektor.includes(s.id)} onClick={() => onSektor(s.id)} />
        ))}
      </div>

      <h3>Jumlah usaha per kecamatan</h3>
      <div className="bars">
        {kecRows.length === 0 && <p className="muted">Belum ada data.</p>}
        {kecRows.map(([k, n]) => (
          <Bar key={k} label={k} value={n} max={kecRows[0][1]} color="#4f46e5"
            active={filters.kec === k} onClick={() => onKec(filters.kec === k ? "" : k)} />
        ))}
      </div>
      <p className="muted small">Klik sebuah batang untuk memfilter peta.</p>
    </div>
  );
}
