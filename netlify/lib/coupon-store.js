// Almacenamiento de cupones con Netlify Blobs (incluido gratis en Netlify; funciona también con "netlify dev").
import { getStore } from "@netlify/blobs";
import { timingSafeEqual } from "node:crypto";
import { DEFAULT_COUPONS, normalizeCode } from "../../src/utils/coupons.js";

const KEY = "coupons";
const store = () => getStore({ name: "xaraguacellphone", consistency: "strong" });

export async function loadCoupons() {
  const list = await store().get(KEY, { type: "json" });
  if (Array.isArray(list)) return list;
  const seeded = DEFAULT_COUPONS.map((c) => ({ ...c, createdAt: new Date().toISOString() }));
  await store().setJSON(KEY, seeded);
  return seeded;
}

export const saveCoupons = (list) => store().setJSON(KEY, list);

export async function findCoupon(code) {
  const c = normalizeCode(code);
  if (!c) return null;
  return (await loadCoupons()).find((x) => x.code === c) || null;
}

export async function registerUse(code) {
  const list = await loadCoupons();
  const c = list.find((x) => x.code === normalizeCode(code));
  if (!c) return;
  c.uses = (c.uses || 0) + 1;
  await saveCoupons(list);
}

// Comprueba la contraseña del panel (variable de entorno ADMIN_PASSWORD).
export function isAdmin(req) {
  const expected = process.env.ADMIN_PASSWORD || "";
  const given = req.headers.get("x-admin-key") || "";
  if (!expected || given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
