// API de cupones
//   GET  ?code=XARAGUA10   → valida un cupón (público)
//   GET  ?public=1         → cupones visibles en la página de ofertas (público)
//   GET  ?all=1            → todos los cupones (requiere x-admin-key)
//   POST {coupon}          → crea o actualiza un cupón (requiere x-admin-key)
//   DELETE ?code=XXX       → elimina un cupón (requiere x-admin-key)
import { loadCoupons, saveCoupons, findCoupon, isAdmin, json } from "../lib/coupon-store.js";
import { couponProblem, sanitizeCoupon, publicView, normalizeCode } from "../../src/utils/coupons.js";

export default async (req) => {
  const url = new URL(req.url);
  try {
    if (req.method === "GET" && url.searchParams.get("code")) {
      const c = await findCoupon(url.searchParams.get("code"));
      const problem = couponProblem(c);
      if (problem) return json({ ok: false, error: problem }, 404);
      return json({ ok: true, coupon: publicView(c) });
    }

    if (req.method === "GET" && url.searchParams.get("public")) {
      const list = (await loadCoupons()).filter((c) => c.public && !couponProblem(c)).map(publicView);
      return json({ ok: true, coupons: list });
    }

    // ---- A partir de aquí, solo el administrador ----
    if (!process.env.ADMIN_PASSWORD) return json({ ok: false, error: "Falta configurar la variable ADMIN_PASSWORD." }, 500);
    if (!isAdmin(req)) return json({ ok: false, error: "Contraseña incorrecta." }, 401);

    if (req.method === "GET") return json({ ok: true, coupons: await loadCoupons() });

    if (req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      const { errors, coupon } = sanitizeCoupon(body);
      if (Object.keys(errors).length) return json({ ok: false, error: Object.values(errors)[0], fields: errors }, 400);
      const list = await loadCoupons();
      const original = normalizeCode(body.originalCode || "");
      const idx = list.findIndex((c) => c.code === (original || coupon.code));
      if (!original && idx >= 0) return json({ ok: false, error: "Ya existe un cupón con ese código.", fields: { code: "Ya existe." } }, 409);
      if (original && coupon.code !== original && list.some((c) => c.code === coupon.code)) {
        return json({ ok: false, error: "Ya existe un cupón con ese código.", fields: { code: "Ya existe." } }, 409);
      }
      if (idx >= 0) list[idx] = { ...coupon, uses: list[idx].uses || 0, createdAt: list[idx].createdAt };
      else list.unshift({ ...coupon, uses: 0 });
      await saveCoupons(list);
      return json({ ok: true, coupons: list });
    }

    if (req.method === "DELETE") {
      const code = normalizeCode(url.searchParams.get("code"));
      const list = (await loadCoupons()).filter((c) => c.code !== code);
      await saveCoupons(list);
      return json({ ok: true, coupons: list });
    }

    return json({ ok: false, error: "Método no permitido" }, 405);
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: "Error del servidor de cupones." }, 500);
  }
};
