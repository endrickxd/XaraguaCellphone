import React, { useEffect, useState } from "react";
import Seo from "../components/Seo.jsx";
import Countdown from "../components/Countdown.jsx";
import ProductCard from "../components/ProductCard.jsx";
import { PRODUCTS, SHIPPING } from "../data/products.js";
import { money, dateDO } from "../utils/format.js";
import { useCart } from "../context/CartContext.jsx";
import { fetchPublicCoupons } from "../utils/couponApi.js";
import { describeCoupon } from "../utils/coupons.js";

const headline = (c) => (c.type === "percent" ? `−${c.value}%` : c.type === "fixed" ? `−${money(c.value)}` : "Envío gratis");

export default function Offers() {
  const { applyCoupon, coupon } = useCart();
  const [coupons, setCoupons] = useState(null);
  const [state, setState] = useState({});
  const list = PRODUCTS.filter((p) => p.discount > 0).sort((a, b) => b.discount - a.discount);
  const bands = [
    { label: "20% o más", items: list.filter((p) => p.discount >= 20) },
    { label: "10% – 19%", items: list.filter((p) => p.discount >= 10 && p.discount < 20) },
    { label: "Hasta 9%", items: list.filter((p) => p.discount < 10) },
  ].filter((b) => b.items.length);

  useEffect(() => {
    fetchPublicCoupons().then(setCoupons);
  }, []);

  const use = async (code) => {
    setState((s) => ({ ...s, [code]: "loading" }));
    try { await navigator.clipboard.writeText(code); } catch (e) {}
    const r = await applyCoupon(code);
    setState((s) => ({ ...s, [code]: r.ok ? "ok" : r.message }));
  };

  return (
    <main className="offers">
      <Seo title="Ofertas y cupones" description={`Descuentos de hasta ${list[0]?.discount}% en celulares, gadgets y accesorios. Cupones activos y envío gratis desde ${money(SHIPPING.freeFrom)}.`} />
      <header className="offers-hero">
        <p className="mono label">Descuentos activos · {list.length} productos</p>
        <h1>Hasta <em>−{list[0]?.discount}%</em><br />esta semana.</h1>
        <Countdown />
      </header>

      <section className="coupons" aria-labelledby="cp-title">
        <div className="section-head"><p className="mono label">Cupones</p><h2 id="cp-title">Toca un cupón y se aplica solo.</h2></div>
        <div className="coupon-row">
          {coupons === null && [0, 1, 2].map((i) => <div key={i} className="coupon skeleton" />)}
          {coupons?.length === 0 && <p className="muted">No hay cupones públicos en este momento.</p>}
          {coupons?.map((c, i) => {
            const applied = coupon?.code === c.code;
            const st = state[c.code];
            const left = c.maxUses > 0 ? c.maxUses - (c.uses || 0) : null;
            return (
              <button key={c.code} className={`coupon ${applied ? "applied" : ""}`} style={{ "--i": i }} onClick={() => use(c.code)}>
                <span className="coupon-big">{headline(c)}</span>
                <span className="mono coupon-code">{c.code}</span>
                <span className="small">{describeCoupon(c)}</span>
                <span className="mono small coupon-meta">
                  {c.expiresAt ? `Vence el ${dateDO(c.expiresAt + "T12:00:00")}` : "Sin fecha de vencimiento"}
                  {left !== null && ` · quedan ${left}`}
                </span>
                <span className="coupon-state small">
                  {applied ? "✓ Aplicado a tu carrito" : st === "loading" ? "Aplicando…" : st && st !== "ok" ? st : "Toca para aplicar"}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {bands.map((b) => (
        <section key={b.label} className="best" aria-label={b.label}>
          <div className="section-head"><p className="mono label">Descuento</p><h2>{b.label}</h2></div>
          <div className="grid">{b.items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>
        </section>
      ))}
    </main>
  );
}
