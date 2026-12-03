import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Tooltip, Pane, ZoomControl, useMap } from "react-leaflet";
import L from "leaflet";
import Icon from "./Icon";
import { APP, BASEMAPS, SEKTOR } from "../config";
import { getSektor, titleCase } from "../utils/data";

// Area di luar Kabupaten Boyolali digelapkan.
function buatMask(geo) {
  const dunia = [[[-180, -90], [-180, 90], [180, 90], [180, -90], [-180, -90]]];
  const lubang = [];
  geo.features.forEach((f) => {
    if (f.geometry.type === "Polygon") lubang.push(f.geometry.coordinates[0]);
    else f.geometry.coordinates.forEach((p) => lubang.push(p[0]));
  });
  return {
    type: "FeatureCollection",
    features: [{ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [...dunia, ...lubang] } }],
  };
}

function Controller({ geo, items, selected, filtersActive, resetCount }) {
  const map = useMap();
  const bounds = useMemo(() => (geo ? L.geoJSON(geo).getBounds() : null), [geo]);
  const key = items.map((d) => d.id).join(",");

  useEffect(() => {
    if (!bounds) return;
    map.setMaxBounds(bounds.pad(0.4));
  }, [bounds, map]);

  useEffect(() => {
    if (!bounds) return;
    if (filtersActive && items.length > 0) {
      map.fitBounds(L.latLngBounds(items.map((d) => [d.lat, d.lng])), { padding: [60, 60], maxZoom: 15 });
    } else if (!filtersActive) {
      map.fitBounds(bounds, { padding: [10, 10] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bounds, key, filtersActive, resetCount]);

  useEffect(() => {
    if (selected) map.flyTo([selected.lat, selected.lng], Math.max(map.getZoom(), 14), { duration: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id]);

  return null;
}

export default function MapView({
  geo, items, selected, hoverId, onSelect, onDeselect,
  kecCounts, kecFilter, onKecClick, filtersActive,
}) {
  const [basemap, setBasemap] = useState("jalan");
  const [choro, setChoro] = useState(true);
  const [resetCount, setResetCount] = useState(0);
  const base = BASEMAPS.find((b) => b.id === basemap) || BASEMAPS[0];

  const mask = useMemo(() => (geo ? buatMask(geo) : null), [geo]);
  const maxCount = Math.max(1, ...kecCounts.values());
  const countsKey = [...kecCounts.entries()].map((e) => e.join(":")).join("|");

  const styleKec = (f) => {
    const nm = titleCase(f.properties.nmkec);
    const n = kecCounts.get(nm) || 0;
    const on = kecFilter === nm;
    return {
      color: on ? "#1d4ed8" : "#64748b",
      weight: on ? 3 : 1,
      opacity: 0.9,
      fillColor: "#4f46e5",
      fillOpacity: choro ? (n === 0 ? 0 : 0.1 + 0.4 * (n / maxCount)) : on ? 0.1 : 0,
    };
  };

  const eachKec = (f, layer) => {
    const nm = titleCase(f.properties.nmkec);
    const n = kecCounts.get(nm) || 0;
    layer.bindTooltip(`<b>${nm}</b><br/>${n} usaha`, { sticky: true, className: "kec-tip" });
    layer.on({
      click: () => onKecClick(nm),
      mouseover: () => layer.setStyle({ weight: 2.5, color: "#1d4ed8" }),
      mouseout: () => layer.setStyle(styleKec(f)),
    });
  };

  return (
    <div className="map-inner">
      <MapContainer
        center={APP.pusat}
        zoom={11}
        minZoom={9}
        zoomControl={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer key={base.id} url={base.url} attribution={base.attr} className={base.className} />
        <ZoomControl position="bottomright" />

        <Pane name="mask" style={{ zIndex: 390 }}>
          {mask && (
            <GeoJSON
              data={mask}
              interactive={false}
              pane="mask"
              style={{ stroke: false, fillColor: "#0f172a", fillOpacity: 0.28 }}
            />
          )}
        </Pane>

        <Pane name="kec" style={{ zIndex: 400 }}>
          {geo && (
            <GeoJSON
              key={`kec-${choro}-${kecFilter}-${countsKey}`}
              data={geo}
              pane="kec"
              style={styleKec}
              onEachFeature={eachKec}
            />
          )}
        </Pane>

        <Pane name="usaha" style={{ zIndex: 450 }}>
          {items.map((d) => {
            const sel = selected?.id === d.id;
            const hov = hoverId === d.id;
            const warna = getSektor(d.sektor).warna;
            return (
              <CircleMarker
                key={d.id}
                pane="usaha"
                center={[d.lat, d.lng]}
                radius={sel ? 10 : hov ? 10 : d.aktif ? 7 : 6}
                bubblingMouseEvents={false}
                pathOptions={{
                  color: sel || hov ? "#0f172a" : "#ffffff",
                  weight: sel || hov ? 3 : 1.5,
                  fillColor: d.aktif ? warna : "#cbd5e1",
                  fillOpacity: d.aktif ? 0.95 : 0.85,
                  dashArray: d.aktif ? null : "3 2",
                }}
                eventHandlers={{ click: () => onSelect(d.id) }}
              >
                <Tooltip direction="top" offset={[0, -8]}>{d.nama}</Tooltip>
              </CircleMarker>
            );
          })}
          {selected && (
            <CircleMarker
              key={`ring-${selected.id}`}
              pane="usaha"
              center={[selected.lat, selected.lng]}
              radius={17}
              interactive={false}
              pathOptions={{ color: "#0f172a", weight: 2, fill: false, opacity: 0.7 }}
            />
          )}
        </Pane>

        <Controller geo={geo} items={items} selected={selected} filtersActive={filtersActive} resetCount={resetCount} />
      </MapContainer>

      <div className="map-controls">
        <div className="seg" role="group" aria-label="Peta dasar">
          {BASEMAPS.map((b) => (
            <button key={b.id} className={basemap === b.id ? "on" : ""} aria-pressed={basemap === b.id} onClick={() => setBasemap(b.id)}>
              {b.nama}
            </button>
          ))}
        </div>
        <label className="toggle">
          <input type="checkbox" checked={choro} onChange={(e) => setChoro(e.target.checked)} />
          <span>Warnai kecamatan menurut jumlah usaha</span>
        </label>
        {choro && (
          <div className="scale" aria-hidden="true">
            <span>Sedikit</span><i /><span>Banyak</span>
          </div>
        )}
        <button className="btn small" onClick={() => { onDeselect(); setResetCount((c) => c + 1); }}>
          <Icon name="target" size={15} /> Tampilkan seluruh kabupaten
        </button>
      </div>

      {!selected && (
        <div className="legend" aria-label="Legenda">
          <b>Legenda</b>
          {SEKTOR.map((s) => (
            <span key={s.id}><i className="dot" style={{ background: s.warna }} />{s.nama}</span>
          ))}
          <span><i className="dot ghost" />Tidak aktif</span>
        </div>
      )}
    </div>
  );
}
