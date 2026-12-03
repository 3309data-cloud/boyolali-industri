import raw from "../data/data.json";
import { SEKTOR, STATUS } from "../config";

const SEKTOR_MAP = Object.fromEntries(SEKTOR.map((s) => [s.id, s]));
export const getSektor = (id) => SEKTOR_MAP[id] || SEKTOR_MAP.lainnya;

// Urutan penting: aturan yang lebih spesifik ditaruh lebih dulu.
const ATURAN = [
  ["lainnya", /KEMBANG API|PETASAN/],
  ["bangunan", /BETON|READY\s*MIX|READYMIX|PRECAST|PRACETAK|KERAMIK|PORCELAIN|PORSELIN|GENTENG|\bBATA\b|BATAKO|PAVING|SEMEN|GIPS|\bKACA\b|KAPUR|KONSTRUKSI|GRC/],
  ["kayu", /KAYU|MEBEL|MEUBEL|FURNITURE|FURNITUR|PLYWOOD|ROTAN|BAMBU|KALIGRAFI|KUSEN|ANYAMAN|KERAJINAN|GERGAJI|VENEER|FINGER\s*JOINT|GAMELAN|REBANA|MUSIK|PALLET|BRIKET|BRIQUET|ARANG|PELET\s*KAYU|WOOD/],
  ["kertas", /KERTAS|PAPER|BUKU|PERCETAK|CETAK|GRAFIKA|KARTON|KARDUS|CARTON|\bBOX\b|\bBOK\b|\bDUS\b|BUNGKUS|TISU|ENVELOP|AMPLOP|MMT|SPANDUK|STOPMAP|\bATK\b|LABEL/],
  ["plastik", /PLASTIK|PLASTIC|\bPE\b|\bPP\b|PVC|KARET|FIBERGLASS|RESIN|TOPLES|CUP\s*PLASTIK|CLIP|KIMIA|\bCAT\b|SABUN|DETERGEN|BUSA|SPONS|STYROFOAM|LILIN|RAFIA|LOKOP/],
  ["logam", /LOGAM|BESI|BAJA|STEEL|KOMPONEN|MESIN|LISTRIK|GALVALUM|KANAL|\bLAS\b|ALUMINIUM|TEMBAGA|KAWAT|ELEKTRONIK|KABEL|SEKRUP|KAROSERI|BENGKEL|PERKAKAS|\bALAT\b|KENDARAAN|MOBIL|MOTOR|SPAREPART|SPARE\s*PART|TRANSFORMER|INDUKTOR|FIXTURE/],
  ["tembakau", /TEMBAKAU|TOBACCO|ROKOK|ROKO\b|SIGARET|KRETEK|CERUTU|CENGKEH|\bTIS\b/],
  ["makanan", /ROTI|KUE|RAMBAK|KRECEK|KERUPUK|KRUPUK|KERIPIK|KRIPIK|TAHU|TEMPE|SUSU|KEJU|MINUM|AYAM|DAGING|SAPI|IKAN|SOSIS|NUGGET|PALA|REMPAH|EMPON|JAMU|HERBAL|KOPI|\bTEH\b|GULA|SIRUP|\bMIE\b|MI\s*BASAH|SNACK|ABON|PEYEK|BAKERY|\bPIA\b|PAKAN|FEED|TEPUNG|BERAS|KECAP|BUMBU|MAKANAN|FOOD|SAYUR|BUAH|DODOL|JENANG|WAJIK|KACANG|PERTANIAN|NATA\s*DE\s*COCO|JELLY|FROZEN/],
  ["tekstil", /PAKAI|BAJU|\bBH\b|\bBRA\b|PANTY|LINGERIE|JAKET|BENANG|\bKAIN|TEKSTIL|TEXTILE|KONVEKSI|BORDIR|SERAGAM|SINGLET|KAOS|CELANA|JEANS|GARMEN|GARMENT|GARMINDO|JILBAB|HIJAB|SARUNG|ALAS\s*KAKI|SEPATU|INSOLE|SANDAL|\bTAS\b|HAND\s*BAG|TOTEBAG|BUSANA|YARN|KULIT|SABLON|SCREEN\s*GRAPHICS|KERUDUNG|SELIMUT|HANDUK|SPUNBOND|NON\s*W[AO]VEN|GAMIS|UNDERWEAR/],
];

export function klasifikasiSektor(produk = "", nama = "") {
  const cocok = (teks) => {
    if (!teks || teks === "-") return null;
    for (const [id, re] of ATURAN) if (re.test(teks)) return id;
    return null;
  };
  const p = String(produk).toUpperCase().trim();
  const n = String(nama).toUpperCase().trim();
  return cocok(p) || cocok(n) || "lainnya";
}

// "[021] GLADAGSARI" -> {kode:"021", nama:"Gladagsari"}
const parseWilayah = (v) => {
  if (!v || v === "-") return { kode: "", nama: "" };
  const m = String(v).match(/^\[(\d+)\]\s*(.*)$/);
  return m ? { kode: m[1], nama: titleCase(m[2]) } : { kode: "", nama: titleCase(v) };
};

export function titleCase(s = "") {
  return String(s)
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
    .replace(/(^|[\s.(/-])([a-z])/g, (_, a, b) => a + b.toUpperCase());
}

const rapikan = (s = "") => {
  const clean = String(s ?? "").replace(/\s+/g, " ").trim();
  return clean === "-" ? "" : clean;
};

export function normalisasi() {
  return raw.map((r, i) => {
    const kec = parseWilayah(r.kecamatan);
    const desa = parseWilayah(r.desakel);
    const lat = Number.parseFloat(r.geotag_latitude);
    const lng = Number.parseFloat(r.geotag_longitude);
    const produk = rapikan(r.produk);
    const kip = rapikan(r.kip);
    const nib = rapikan(r.nib);
    const kondisiRaw = String(r.kondisi ?? "").trim();

    return {
      id: kip ? `${kip}-${i}` : `row-${i}`,
      nama: rapikan(r.nama),
      namaPerusahaan: rapikan(r.namaperusahaan),
      alamat: rapikan(r.alamat),
      alamatPerusahaan: rapikan(r.alamatperusahaan),
      produk,
      produkLabel: produk ? titleCase(produk) : "",
      sektor: klasifikasiSektor(produk, r.nama),
      kondisi: kondisiRaw,
      status: STATUS[kondisiRaw] || r.kondisi_label || kondisiRaw || "-",
      aktif: kondisiRaw === "01",
      kip,
      nib: nib === "0" ? "" : nib,
      kecamatan: kec.nama,
      kodeKecamatan: kec.kode,
      desa: desa.nama,
      lat,
      lng,
      validKoordinat: Number.isFinite(lat) && Number.isFinite(lng),
    };
  }).filter((d) => d.validKoordinat);
}

// ---- Point in polygon (ray casting) untuk mengisi kecamatan yang kosong ----
function inRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function inPolygon(x, y, poly) {
  return inRing(x, y, poly[0]) && !poly.slice(1).some((h) => inRing(x, y, h));
}
export function cariKecamatan(lng, lat, geojson) {
  for (const f of geojson.features) {
    const g = f.geometry;
    const polys = g.type === "MultiPolygon" ? g.coordinates : [g.coordinates];
    if (polys.some((p) => inPolygon(lng, lat, p))) return titleCase(f.properties.nmkec);
  }
  return "";
}
export function lengkapiKecamatan(items, geojson) {
  return items.map((d) =>
    d.kecamatan ? d : { ...d, kecamatan: cariKecamatan(d.lng, d.lat, geojson), kecamatanDariPeta: true }
  );
}

// ---- Filter ----
export const FILTER_AWAL = { q: "", kec: "", sektor: [], semuaStatus: false };

export function terapkanFilter(items, f, omit = []) {
  const q = f.q.trim().toLowerCase();
  return items.filter((d) => {
    if (!f.semuaStatus && !d.aktif) return false;
    if (!omit.includes("kec") && f.kec && d.kecamatan !== f.kec) return false;
    if (!omit.includes("sektor") && f.sektor.length && !f.sektor.includes(d.sektor)) return false;
    if (q) {
      const hay = `${d.nama} ${d.namaPerusahaan} ${d.produk} ${d.alamat} ${d.desa} ${d.kecamatan}`.toLowerCase();
      if (!q.split(/\s+/).every((t) => hay.includes(t))) return false;
    }
    return true;
  });
}

export const hitung = (items, key) => {
  const m = new Map();
  items.forEach((d) => m.set(d[key], (m.get(d[key]) || 0) + 1));
  return m;
};

export function filterAktifCount(f) {
  return (f.q ? 1 : 0) + (f.kec ? 1 : 0) + f.sektor.length + (f.semuaStatus ? 1 : 0);
}

// ---- Ekspor CSV ----
export function keCSV(items) {
  const kolom = [
    ["kip", "KIP"], ["nama", "Nama Usaha"], ["namaPerusahaan", "Nama Perusahaan"], ["nib", "NIB"],
    ["produk", "Produk"], ["sektor", "Sektor"], ["alamat", "Alamat"], ["desa", "Desa/Kelurahan"],
    ["kecamatan", "Kecamatan"], ["status", "Status"], ["lat", "Latitude"], ["lng", "Longitude"],
  ];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const baris = items.map((d) =>
    kolom.map(([k]) => esc(k === "sektor" ? getSektor(d.sektor).nama : d[k])).join(",")
  );
  return "\uFEFF" + [kolom.map(([, h]) => esc(h)).join(","), ...baris].join("\n");
}