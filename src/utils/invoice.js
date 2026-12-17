// Cálculo de totales compartido entre el navegador y la función de Netlify.
// El servidor vuelve a calcular todo con estos mismos datos, así nadie puede alterar precios desde el navegador.
import { SHIPPING, ITBIS_RATE, getProductById, finalPrice } from "../data/products.js";
import { couponProblem, describeCoupon } from "./coupons.js";

// "coupon" es el objeto del cupón (o null). Si no aplica, se informa en couponError.
export function calcTotals(items, coupon = null, { pickup = false } = {}) {
  const lines = [];
  for (const it of items) {
    const p = getProductById(it.id);
    const qty = Math.max(1, Math.min(10, parseInt(it.qty, 10) || 1));
    if (!p) continue;
    const unit = finalPrice(p);
    lines.push({ id: p.id, name: p.name, brand: p.brand, qty, unit, original: p.price, total: unit * qty });
  }
  const gross = lines.reduce((s, l) => s + l.total, 0);
  const couponError = coupon ? couponProblem(coupon, gross) : "";
  const valid = coupon && !couponError ? coupon : null;
  let couponDiscount = 0;
  if (valid?.type === "percent") couponDiscount = Math.round(gross * (valid.value / 100));
  if (valid?.type === "fixed") couponDiscount = Math.min(gross, valid.value);
  const afterCoupon = gross - couponDiscount;
  const shipping = pickup || lines.length === 0 || afterCoupon >= SHIPPING.freeFrom || valid?.type === "shipping" ? 0 : SHIPPING.flat;
  const total = afterCoupon + shipping;
  // Los precios incluyen ITBIS: se desglosa a partir del total de productos.
  const base = afterCoupon / (1 + ITBIS_RATE);
  const itbis = afterCoupon - base;
  return {
    lines,
    gross,
    couponCode: valid ? valid.code : "",
    couponLabel: valid ? describeCoupon(valid) : "",
    couponError,
    couponDiscount,
    shipping,
    base: Math.round(base * 100) / 100,
    itbis: Math.round(itbis * 100) / 100,
    total,
    savings: lines.reduce((s, l) => s + (l.original - l.unit) * l.qty, 0) + couponDiscount,
  };
}

export const newInvoiceNumber = () => {
  const d = new Date();
  const ymd = d.toISOString().slice(2, 10).replace(/-/g, "");
  const rnd = Math.floor(Math.random() * 9000 + 1000);
  return `XC-${ymd}-${rnd}`;
};
