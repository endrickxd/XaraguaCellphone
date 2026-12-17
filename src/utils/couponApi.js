// Comunicación con la función de cupones (/.netlify/functions/coupons).
// Con "npm run dev" (sin funciones) se usan los cupones de ejemplo para que la tienda siga funcionando.
import { DEFAULT_COUPONS, couponProblem, normalizeCode } from "./coupons.js";

const API = "/.netlify/functions/coupons";

async function call(url, options = {}) {
  const res = await fetch(url, options);
  const isJson = (res.headers.get("content-type") || "").includes("application/json");
  if (!isJson) {
    const err = new Error("Las funciones de Netlify no están activas. Usa: npx netlify dev");
    err.offline = true;
    throw err;
  }
  const data = await res.json();
  if (!res.ok || !data.ok) {
    const err = new Error(data.error || "Error");
    err.fields = data.fields;
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function validateCoupon(code) {
  const c = normalizeCode(code);
  try {
    const data = await call(`${API}?code=${encodeURIComponent(c)}`);
    return { ok: true, coupon: data.coupon };
  } catch (err) {
    if (!err.offline) return { ok: false, message: err.message };
    const local = DEFAULT_COUPONS.find((x) => x.code === c);
    const problem = couponProblem(local);
    return problem ? { ok: false, message: problem } : { ok: true, coupon: local };
  }
}

export async function fetchPublicCoupons() {
  try {
    return (await call(`${API}?public=1`)).coupons;
  } catch (err) {
    return DEFAULT_COUPONS.filter((c) => c.public);
  }
}

const adminHeaders = (key) => ({ "Content-Type": "application/json", "x-admin-key": key });

export const adminList = async (key) => (await call(`${API}?all=1`, { headers: adminHeaders(key) })).coupons;

export const adminSave = async (key, coupon) =>
  (await call(API, { method: "POST", headers: adminHeaders(key), body: JSON.stringify(coupon) })).coupons;

export const adminDelete = async (key, code) =>
  (await call(`${API}?code=${encodeURIComponent(code)}`, { method: "DELETE", headers: adminHeaders(key) })).coupons;
