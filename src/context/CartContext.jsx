import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { calcTotals } from "../utils/invoice.js";
import { getProductById } from "../data/products.js";
import { validateCoupon } from "../utils/couponApi.js";
import { describeCoupon } from "../utils/coupons.js";

const CartContext = createContext(null);
const KEY = "xc-cart-v2";

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    if (data && Array.isArray(data.items)) return data;
  } catch (e) {}
  return { items: [], coupon: null };
}

export function CartProvider({ children }) {
  const [state, setState] = useState(load);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const api = useMemo(() => {
    const add = (id, qty = 1) => {
      const p = getProductById(id);
      if (!p) return;
      setState((s) => {
        const found = s.items.find((i) => i.id === id);
        const max = Math.min(10, p.stock);
        const items = found
          ? s.items.map((i) => (i.id === id ? { ...i, qty: Math.min(max, i.qty + qty) } : i))
          : [...s.items, { id, qty: Math.min(max, qty) }];
        return { ...s, items };
      });
      setToast(`${p.name} agregado al carrito`);
    };
    const setQty = (id, qty) => {
      const p = getProductById(id);
      const max = Math.min(10, p?.stock || 10);
      setState((s) => ({
        ...s,
        items: qty <= 0 ? s.items.filter((i) => i.id !== id) : s.items.map((i) => (i.id === id ? { ...i, qty: Math.min(max, qty) } : i)),
      }));
    };
    const remove = (id) => setState((s) => ({ ...s, items: s.items.filter((i) => i.id !== id) }));
    const clear = () => setState({ items: [], coupon: null });
    // Valida el código con el servidor y lo guarda en el carrito.
    const applyCoupon = async (code) => {
      if (!String(code || "").trim()) {
        setState((s) => ({ ...s, coupon: null }));
        return { ok: true, message: "Cupón quitado" };
      }
      const r = await validateCoupon(code);
      if (!r.ok) return { ok: false, message: r.message || "Ese cupón no existe o ya expiró." };
      setState((s) => ({ ...s, coupon: r.coupon }));
      setToast(`Cupón ${r.coupon.code} aplicado`);
      return { ok: true, message: describeCoupon(r.coupon) };
    };
    const removeCoupon = () => setState((s) => ({ ...s, coupon: null }));
    return { add, setQty, remove, clear, applyCoupon, removeCoupon };
  }, []);

  const totals = useMemo(() => calcTotals(state.items, state.coupon), [state]);
  const count = state.items.reduce((s, i) => s + i.qty, 0);

  return (
    <CartContext.Provider value={{ ...api, items: state.items, coupon: state.coupon, totals, count, open, setOpen, toast }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
