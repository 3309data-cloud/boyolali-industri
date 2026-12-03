import { useCallback, useEffect, useMemo, useState } from "react";
import "leaflet/dist/leaflet.css";
import MapView from "./components/MapView";
import FilterPanel from "./components/FilterPanel";
import ResultList from "./components/ResultList";
import StatsPanel from "./components/StatsPanel";
import DetailCard from "./components/DetailCard";
import AboutModal from "./components/AboutModal";
import Icon from "./components/Icon";
import useIsMobile from "./hooks/useIsMobile";
import { loadData } from "./utils/loadData";
import { APP } from "./config";
import { FILTER_AWAL, terapkanFilter, hitung, filterAktifCount, keCSV, getSektor } from "./utils/data";

const URUT = {
  nama: (a, b) => a.nama.localeCompare(b.nama, "id"),
  kecamatan: (a, b) => (a.kecamatan || "~").localeCompare(b.kecamatan || "~", "id") || a.nama.localeCompare(b.nama, "id"),
  sektor: (a, b) => getSektor(a.sektor).nama.localeCompare(getSektor(b.sektor).nama, "id") || a.nama.localeCompare(b.nama, "id"),
};

const idDariHash = () => decodeURIComponent(window.location.hash.replace(/^#/, "")) || null;

export default function App() {
  const mobile = useIsMobile();
  const [{ items, geo, loading }, setData] = useState({ items: [], geo: null, loading: true });
  const [filters, setFilters] = useState(FILTER_AWAL);
  const [sort, setSort] = useState("nama");
  const [selectedId, setSelectedId] = useState(idDariHash);
  const [hoverId, setHoverId] = useState(null);
  const [tab, setTab] = useState("peta"); // peta | daftar | statistik
  const [filterOpen, setFilterOpen] = useState(() => !window.matchMedia("(max-width: 800px)").matches);
  const [about, setAbout] = useState(false);

  useEffect(() => {
    loadData().then((d) => setData({ ...d, loading: false }));
  }, []);

  const update = useCallback((patch) => setFilters((f) => ({ ...f, ...patch })), []);
  const toggleSektor = useCallback(
    (id) => setFilters((f) => ({ ...f, sektor: f.sektor.includes(id) ? f.sektor.filter((x) => x !== id) : [...f.sektor, id] })),
    []
  );
  const reset = useCallback(() => setFilters(FILTER_AWAL), []);

  const select = useCallback((id) => {
    setSelectedId(id);
    const url = id ? `#${encodeURIComponent(id)}` : window.location.pathname + window.location.search;
    window.history.replaceState(null, "", url);
  }, []);

  const pilih = useCallback(
    (id) => {
      select(id);
      if (mobile) setTab("peta");
    },
    [select, mobile]
  );

  const filtered = useMemo(() => terapkanFilter(items, filters), [items, filters]);
  const forKec = useMemo(() => terapkanFilter(items, filters, ["kec"]), [items, filters]);
  const forSektor = useMemo(() => terapkanFilter(items, filters, ["sektor"]), [items, filters]);
  const kecCounts = useMemo(() => hitung(forKec, "kecamatan"), [forKec]);
  const sektorCounts = useMemo(() => hitung(forSektor, "sektor"), [forSektor]);
  const kecList = useMemo(
    () => [...new Set(items.filter((d) => d.aktif || filters.semuaStatus).map((d) => d.kecamatan).filter(Boolean))].sort((a, b) => a.localeCompare(b, "id")),
    [items, filters.semuaStatus]
  );
  const sorted = useMemo(() => [...filtered].sort(URUT[sort]), [filtered, sort]);

  const selected = useMemo(() => items.find((d) => d.id === selectedId) || null, [items, selectedId]);
  // Lepas pilihan bila usaha terpilih tersaring keluar
  useEffect(() => {
    if (selected && !filtered.includes(selected)) select(null);
  }, [filtered, selected, select]);

  const activeCount = filterAktifCount(filters);
  const nonAktifCount = items.filter((d) => !d.aktif).length;
  const totalAktif = items.length - nonAktifCount;
  const panelTab = tab === "statistik" ? "statistik" : "daftar";

  const exportCSV = () => {
    const blob = new Blob([keCSV(sorted)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "industri-boyolali.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const onKecClick = useCallback((nm) => setFilters((f) => ({ ...f, kec: f.kec === nm ? "" : nm })), []);

  return (
    <div className="app" data-tab={tab}>
      <aside className="panel">
        <header className="brand">
          <span className="logo"><Icon name="factory" size={22} /></span>
          <div>
            <h1>{APP.title}</h1>
            <p>{APP.subtitle} · {totalAktif} usaha aktif</p>
          </div>
          <button className="icon-btn" onClick={() => setAbout(true)} aria-label="Tentang data dan peta" title="Tentang data">
            <Icon name="info" />
          </button>
        </header>

        <FilterPanel
          filters={filters} update={update} toggleSektor={toggleSektor} reset={reset}
          activeCount={activeCount} kecList={kecList} kecCounts={kecCounts} sektorCounts={sektorCounts}
          nonAktifCount={nonAktifCount} open={filterOpen} setOpen={setFilterOpen}
        />

        <div className="tabs desktop-only" role="tablist">
          <button role="tab" aria-selected={panelTab === "daftar"} className={panelTab === "daftar" ? "on" : ""} onClick={() => setTab("daftar")}>
            <Icon name="list" size={15} /> Daftar <b>{filtered.length}</b>
          </button>
          <button role="tab" aria-selected={panelTab === "statistik"} className={panelTab === "statistik" ? "on" : ""} onClick={() => setTab("statistik")}>
            <Icon name="chart" size={15} /> Statistik
          </button>
        </div>

        <div className="panel-body">
          {loading ? (
            <p className="muted pad">Memuat data…</p>
          ) : panelTab === "daftar" ? (
            <ResultList
              items={sorted} sort={sort} setSort={setSort} selectedId={selectedId}
              onSelect={pilih} setHoverId={setHoverId} onExport={exportCSV}
              onReset={reset} hasFilter={activeCount > 0}
            />
          ) : (
            <StatsPanel
              filtered={filtered} forKec={forKec} forSektor={forSektor} filters={filters}
              onKec={(k) => update({ kec: k })} onSektor={toggleSektor}
            />
          )}
        </div>
      </aside>

      <main className="map-wrapper">
        <MapView
          geo={geo} items={filtered} selected={selected} hoverId={hoverId}
          onSelect={pilih} onDeselect={() => select(null)}
          kecCounts={kecCounts} kecFilter={filters.kec} onKecClick={onKecClick}
          filtersActive={activeCount > 0}
        />

        <div className="mobile-search">
          <Icon name="search" size={17} />
          <input
            type="search" value={filters.q} onChange={(e) => update({ q: e.target.value })}
            placeholder="Cari usaha atau produk…" aria-label="Cari usaha"
          />
          <button className="chip-btn" onClick={() => setTab("daftar")}>
            <Icon name="filter" size={15} /> {filtered.length}
            {activeCount > 0 && <span className="badge">{activeCount}</span>}
          </button>
        </div>

        {selected && <DetailCard key={selected.id} item={selected} onClose={() => select(null)} />}
      </main>

      <nav className="bottom-nav" aria-label="Navigasi utama">
        {[["peta", "map", "Peta"], ["daftar", "list", "Daftar"], ["statistik", "chart", "Statistik"]].map(([id, ic, label]) => (
          <button key={id} className={tab === id ? "on" : ""} onClick={() => setTab(id)} aria-current={tab === id ? "page" : undefined}>
            <Icon name={ic} size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {about && <AboutModal onClose={() => setAbout(false)} />}
    </div>
  );
}
