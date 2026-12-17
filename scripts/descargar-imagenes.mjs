// Descarga las fotos reales de los productos a public/img/<id>.jpg
// Uso:  npm run imagenes            (descarga solo las que faltan)
//       npm run imagenes -- --todas (vuelve a descargar todas)
//
// 1) Busca el modelo en GSMArena y toma la foto oficial del resultado que coincide.
// 2) Si la búsqueda falla, prueba nombres de archivo conocidos.
// Las fotos quedan dentro de tu proyecto, así el sitio no depende de otro servidor.
import { mkdirSync, existsSync, writeFileSync, statSync } from "node:fs";
import { PRODUCTS } from "../src/data/products.js";

const OUT = "public/img";
const FORCE = process.argv.includes("--todas");
const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  "Accept-Language": "es-DO,es;q=0.9,en;q=0.8",
  Referer: "https://www.gsmarena.com/",
};
const BIG = "https://fdn2.gsmarena.com/vv/bigpic/";

// Nombre a buscar en GSMArena y nombres de archivo de respaldo.
const SOURCES = {
  ip16pm: { q: "iPhone 16 Pro Max", files: ["apple-iphone-16-pro-max.jpg"] },
  ip16: { q: "iPhone 16", files: ["apple-iphone-16.jpg"] },
  ip15: { q: "iPhone 15", files: ["apple-iphone-15.jpg"] },
  s25u: { q: "Galaxy S25 Ultra", files: ["samsung-galaxy-s25-ultra-sm-s938.jpg", "samsung-galaxy-s25-ultra.jpg"] },
  s25: { q: "Galaxy S25", files: ["samsung-galaxy-s25-sm-s931.jpg", "samsung-galaxy-s25.jpg"] },
  a56: { q: "Galaxy A56", files: ["samsung-galaxy-a56.jpg", "samsung-galaxy-a56-5g.jpg"] },
  a16: { q: "Galaxy A16", files: ["samsung-galaxy-a16-4g.jpg", "samsung-galaxy-a16.jpg"] },
  x15: { q: "Xiaomi 15", files: ["xiaomi-15.jpg"] },
  rn14p: { q: "Redmi Note 14 Pro 5G", files: ["xiaomi-redmi-note-14-pro-5g.jpg", "xiaomi-redmi-note-14-pro-5g-global.jpg"] },
  r14c: { q: "Redmi 14C", files: ["xiaomi-redmi-14c.jpg", "xiaomi-redmi-14c-4g.jpg"] },
  edge50p: { q: "Edge 50 Pro", files: ["motorola-edge-50-pro.jpg"] },
  g85: { q: "Moto G85", files: ["motorola-moto-g85.jpg", "motorola-moto-g85-5g.jpg"] },
  px9p: { q: "Pixel 9 Pro", files: ["google-pixel-9-pro.jpg", "google-pixel9-pro.jpg"] },
  px9a: { q: "Pixel 9a", files: ["google-pixel-9a.jpg"] },
  gw7: { q: "Galaxy Watch7", files: ["samsung-galaxy-watch7.jpg", "samsung-galaxy-watch7-44mm.jpg"] },
  awse: { q: "Watch SE (2024)", files: ["apple-watch-se-2024.jpg", "apple-watch-se-2022.jpg"] },
};

const clean = (s) => s.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().toLowerCase();

// Busca el modelo y devuelve la URL de su foto (coincidencia exacta del nombre, si existe).
async function searchImage(q) {
  const url = `https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=${encodeURIComponent(q)}`;
  const res = await fetch(url, { headers: HEADERS, redirect: "follow" });
  if (!res.ok) return null;
  const html = await res.text();
  const items = [...html.matchAll(/<img src=["']?(https:\/\/fdn2\.gsmarena\.com\/vv\/bigpic\/[^"' >]+)["']?[^>]*>\s*<strong>([\s\S]*?)<\/strong>/gi)].map((m) => ({
    src: m[1],
    name: clean(m[2]),
  }));
  if (!items.length) return null;
  const target = q.toLowerCase();
  return (items.find((i) => i.name === target || i.name.endsWith(" " + target)) || items[0]).src;
}

async function download(url, dest) {
  const res = await fetch(url, { headers: HEADERS });
  const type = res.headers.get("content-type") || "";
  if (!res.ok || !type.startsWith("image/")) return false;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 2000) return false;
  writeFileSync(dest, buf);
  return true;
}

mkdirSync(OUT, { recursive: true });
let ok = 0, skipped = 0;
const failed = [];

for (const p of PRODUCTS) {
  const src = SOURCES[p.id];
  const dest = `${OUT}/${p.id}.jpg`;
  if (!src) continue;
  if (!FORCE && existsSync(dest) && statSync(dest).size > 2000) { skipped++; continue; }

  const candidates = [];
  try {
    const found = await searchImage(src.q);
    if (found) candidates.push(found);
  } catch (e) { /* sin conexión o búsqueda bloqueada: se usan los nombres de respaldo */ }
  candidates.push(...src.files.map((f) => BIG + f));

  let done = false;
  for (const url of [...new Set(candidates)]) {
    try {
      if (await download(url, dest)) {
        console.log(`  ✓ ${p.name.padEnd(28)} ${url}`);
        ok++;
        done = true;
        break;
      }
    } catch (e) { /* probar el siguiente */ }
  }
  if (!done) failed.push(p.name);
  await new Promise((r) => setTimeout(r, 400)); // pausa corta para no saturar el servidor
}

console.log(`\nDescargadas: ${ok} · ya existían: ${skipped} · sin foto: ${failed.length}`);
if (failed.length) {
  console.log("Sin foto (se mostrará la ilustración):", failed.join(", "));
  console.log("Puedes poner tu propia foto como public/img/<id>.jpg (el id está en src/data/products.js).");
}
