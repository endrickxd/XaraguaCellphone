// Genera public/sitemap.xml con todas las páginas y productos antes de cada build.
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { PRODUCTS, CATEGORIES } from "../src/data/products.js";

let site = process.env.VITE_SITE_URL;
if (!site && existsSync(".env")) {
  const m = readFileSync(".env", "utf8").match(/^VITE_SITE_URL=(.+)$/m);
  if (m) site = m[1].trim();
}
site = (site || "https://xaraguacellphone.netlify.app").replace(/\/$/, "");
const today = new Date().toISOString().slice(0, 10);

const urls = [
  { loc: "/", priority: "1.0", freq: "daily" },
  { loc: "/tienda", priority: "0.9", freq: "daily" },
  { loc: "/ofertas", priority: "0.9", freq: "daily" },
  ...CATEGORIES.map((c) => ({ loc: `/tienda?categoria=${c.id}`, priority: "0.8", freq: "weekly" })),
  ...PRODUCTS.map((p) => ({ loc: `/producto/${p.slug}`, priority: "0.7", freq: "weekly" })),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) => `  <url><loc>${site}${u.loc.replace(/&/g, "&amp;")}</loc><lastmod>${today}</lastmod><changefreq>${u.freq}</changefreq><priority>${u.priority}</priority></url>`)
  .join("\n")}
</urlset>
`;
writeFileSync("public/sitemap.xml", xml);
writeFileSync("public/robots.txt", `User-agent: *\nAllow: /\nDisallow: /checkout\nDisallow: /confirmacion\nDisallow: /admin\n\nSitemap: ${site}/sitemap.xml\n`);
console.log(`sitemap.xml generado con ${urls.length} URLs`);
