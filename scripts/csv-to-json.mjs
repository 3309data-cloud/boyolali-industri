// Pemakaian:  node scripts/csv-to-json.mjs data-template/data-industri.csv
// Hasil: src/data/data.json (menimpa file lama)
import fs from "node:fs";

const [, , input = "data-template/data-industri.csv", output = "src/data/data.json"] = process.argv;

function parseCSV(text) {
  const rows = []; let row = [], cur = "", q = false;
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ";") { row.push(cur); cur = ""; } // <-- Hapus c === "," di sini
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cur); cur = "";
      if (row.some((x) => x !== "")) rows.push(row);
      row = [];
    } else cur += c;
  }
  if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
  return rows;
}

function normalizeCoord(raw, isLat) {
  if (!raw) return null;
  let s = raw.trim().replace(",", ".");
  if (s === "-" || s === "") return null;

  const dotCount = (s.match(/\./g) || []).length;
  if (dotCount > 1) {
    s = s.replace(/\./g, "");
    const neg = s.startsWith("-") ? "-" : "";
    const digits = neg ? s.slice(1) : s;
    if (!/^\d+$/.test(digits)) return Number.NaN;

    if (isLat) {
      if (digits.length <= 1) return Number.NaN;
      s = `${neg}${digits.slice(0, 1)}.${digits.slice(1)}`;
    } else {
      if (digits.length <= 3) return Number.NaN;
      s = `${neg}${digits.slice(0, 3)}.${digits.slice(3)}`;
    }
  }

  const num = Number.parseFloat(s);
  return Number.isFinite(num) ? num : Number.NaN;
}

const [head, ...body] = parseCSV(fs.readFileSync(input, "utf8"));
const WAJIB = ["kip", "nama", "geotag_latitude", "geotag_longitude", "kondisi"];
const hilang = WAJIB.filter((k) => !head.includes(k));
if (hilang.length) { console.error("Kolom wajib tidak ada:", hilang.join(", ")); process.exit(1); }

const data = body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
let masalah = 0;

data.forEach((d, i) => {
  d.kondisi = d.kondisi.padStart(2, "0");
  const lat = normalizeCoord(d.geotag_latitude, true);
  const lng = normalizeCoord(d.geotag_longitude, false);

  d.geotag_latitude = lat;
  d.geotag_longitude = lng;

  const valid =
    typeof lat === "number" &&
    typeof lng === "number" &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lng) &&
    lat < -6 &&
    lat > -9 &&
    lng > 109 &&
    lng < 112;

  if (!valid) {
    console.warn(`Baris ${i + 2}: koordinat kosong/meragukan (${d.nama}) -> lat=${lat}, lng=${lng}`);
    masalah++;
  }
});

fs.writeFileSync(output, JSON.stringify(data, null, 2));
console.log(`${data.length} baris ditulis ke ${output}. Peringatan: ${masalah}`);