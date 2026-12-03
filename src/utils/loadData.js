import { normalisasi, lengkapiKecamatan } from "./data";

let cacheGeo = null;
export async function loadGeo() {
  if (!cacheGeo) {
    cacheGeo = fetch(`${import.meta.env.BASE_URL}geo/final_kec_202413309.geojson`).then((r) => {
      if (!r.ok) throw new Error("GeoJSON gagal dimuat");
      return r.json();
    });
  }
  return cacheGeo;
}

export async function loadData() {
  const items = normalisasi();
  try {
    const geo = await loadGeo();
    return { items: lengkapiKecamatan(items, geo), geo };
  } catch (e) {
    console.error(e);
    return { items, geo: null };
  }
}
