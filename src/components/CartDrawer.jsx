import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { getProductById, SHIPPING } from "../data/products.js";
import { money } from "../utils/format.js";
import DeviceArt from "./DeviceArt.jsx";

export function QtyControl({ id, qty }) {
  const { setQty } = useCart();
  const max = Math.min(10, getProductById(id)?.stock || 10);
  return (
    <div className="qty" aria-label="Cantidad">
      <button onClick={() => setQty(id, qty - 1)} aria-label="Restar uno">−</button>
      <span className="mono">{qty}</span>
      <button onClick={() => setQty(id, qty + 1)} disabled={qty >= max} aria-label="Sumar uno">+</button>
    </div>
  );
}

export default function CartDrawer() {
  const { open, setOpen, items, totals, remove, count, coupon } = useCart();
  const navigate = useNavigate();
  const [closing, setClosing] = useState(false);

  const close = () => { setClosing(true); setTimeout(() => { setOpen(false); setClosing(false); }, 280); };

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open]);

  if (!open) return null;
  const missing = Math.max(0, SHIPPING.freeFrom - (totals.gross - totals.couponDiscount));

  return (
    <div className={`drawer-overlay ${closing ? "closing" : ""}`} onMouseDown={close}>
      <aside className="drawer" role="dialog" aria-label="Carrito de compras" onMouseDown={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <h2>Carrito <span className="mono">({count})</span></h2>
          <button className="icon-btn" onClick={close} aria-label="Cerrar carrito">✕</button>
        </div>

        {items.length === 0 ? (
          <div className="drawer-empty">
            <p>Tu carrito está vacío.</p>
            <Link to="/tienda" className="btn btn-primary" onClick={close}>Ver la tienda</Link>
          </div>
        ) : (
          <>
            {missing > 0 ? (
              <div className="ship-meter">
                <p className="small">Te faltan <b>{money(missing)}</b> para el envío gratis</p>
                <span><i style={{ width: `${Math.min(100, ((SHIPPING.freeFrom - missing) / SHIPPING.freeFrom) * 100)}%` }} /></span>
              </div>
            ) : (
              <div className="ship-meter done"><p className="small">✓ Tienes envío gratis</p></div>
            )}
            <ul className="drawer-list">
              {totals.lines.map((l) => {
                const p = getProductById(l.id);
                return (
                  <li key={l.id}>
                    <DeviceArt product={p} className="drawer-thumb" />
                    <div className="drawer-info">
                      <Link to={`/producto/${p.slug}`} onClick={close}>{l.name}</Link>
                      <span className="mono small">{money(l.unit)} c/u</span>
                      <div className="drawer-row">
                        <QtyControl id={l.id} qty={l.qty} />
                        <button className="link-btn" onClick={() => remove(l.id)}>Quitar</button>
                      </div>
                    </div>
                    <b className="mono">{money(l.total)}</b>
                  </li>
                );
              })}
            </ul>
            <div className="drawer-foot">
              <div className="sum-row"><span>Subtotal</span><b>{money(totals.gross)}</b></div>
              {totals.couponDiscount > 0 && <div className="sum-row accent"><span>Cupón {totals.couponCode}</span><b>−{money(totals.couponDiscount)}</b></div>}
              {coupon && totals.couponError && <p className="small muted">Cupón {coupon.code}: {totals.couponError}</p>}
              {coupon?.type === "shipping" && !totals.couponError && <p className="small accent-text">Cupón {coupon.code}: envío gratis</p>}
              <div className="sum-row"><span>Envío</span><b>{totals.shipping ? money(totals.shipping) : "Gratis"}</b></div>
              <div className="sum-row total"><span>Total</span><b>{money(totals.total)}</b></div>
              <button className="btn btn-primary btn-block" onClick={() => { close(); navigate("/checkout"); }}>Completar compra</button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export function Toast() {
  const { toast, setOpen } = useCart();
  if (!toast) return null;
  return (
    <div className="toast" role="status">
      <span>{toast}</span>
      <button onClick={() => setOpen(true)}>Ver carrito</button>
    </div>
  );
}
