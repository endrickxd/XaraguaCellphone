import React from "react";
import { Link, useLocation } from "react-router-dom";
import Seo from "../components/Seo.jsx";
import { money2, dateDO } from "../utils/format.js";
import { PAYMENT_METHODS } from "../utils/validation.js";
import { waLink, trackMessage } from "../utils/whatsapp.js";
import { WaIcon } from "../components/WhatsAppButton.jsx";

export default function Confirmation() {
  const { state } = useLocation();
  let order = state;
  if (!order) {
    try { order = JSON.parse(sessionStorage.getItem("xc-last-order")); } catch (e) {}
  }
  if (!order) {
    return (
      <main className="checkout empty-checkout">
        <Seo title="Pedido" description="Confirmación de pedido" noindex />
        <h1>No hay un pedido reciente</h1>
        <Link to="/tienda" className="btn btn-primary">Ir a la tienda</Link>
      </main>
    );
  }
  const { customer: c, totals: t } = order;
  const pickup = c.payment === "tienda";
  const method = PAYMENT_METHODS.find((m) => m.id === c.payment)?.label;

  return (
    <main className="confirm">
      <Seo title="Pedido confirmado" description="Tu pedido fue recibido." noindex />
      <div className="confirm-head">
        <div className="check-anim" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" /><path d="M14 27l8 8 16-17" /></svg></div>
        <p className="mono label">Pedido {order.invoice}</p>
        <h1>¡Gracias, {c.name.split(" ")[0]}!</h1>
        {order.emailSent ? (
          <p>Enviamos la factura a <b>{c.email}</b>. Revisa también la carpeta de spam.</p>
        ) : (
          <p className="warn">Tu pedido quedó registrado, pero no pudimos enviar el correo ({order.emailError}). Puedes imprimir o guardar la factura como PDF aquí abajo.</p>
        )}
      </div>

      <article className="invoice" id="factura">
        <header className="inv-head">
          <div>
            <div className="wordmark static"><span className="wm-x">Xaragua</span><span className="wm-c">Cellphone</span></div>
            <p className="mono small muted">Celulares · Gadgets · Accesorios</p>
          </div>
          <div className="inv-meta mono small">
            <p><span>Factura</span><b>{order.invoice}</b></p>
            <p><span>Fecha</span><b>{dateDO(order.date)}</b></p>
            <p><span>Pago</span><b>{method}</b></p>
          </div>
        </header>
        <section className="inv-client">
          <p className="mono label">Cliente</p>
          <p><b>{c.name}</b>{c.cedula && <span className="mono small"> · Cédula {c.cedula}</span>}</p>
          <p>{c.email} · {c.phone}</p>
          {!pickup && <p>{c.address}, {c.city}, {c.province}</p>}
          {pickup && <p>Retiro en tienda</p>}
        </section>
        <table className="inv-table">
          <thead><tr><th>Producto</th><th>Cant.</th><th>Precio</th><th>Importe</th></tr></thead>
          <tbody>
            {t.lines.map((l) => (
              <tr key={l.id}><td>{l.name}<small>{l.brand}</small></td><td className="mono">{l.qty}</td><td className="mono">{money2(l.unit)}</td><td className="mono">{money2(l.total)}</td></tr>
            ))}
          </tbody>
        </table>
        <div className="inv-totals mono">
          <p><span>Subtotal</span><b>{money2(t.gross)}</b></p>
          {t.couponDiscount > 0 && <p><span>Descuento ({t.couponCode})</span><b>−{money2(t.couponDiscount)}</b></p>}
          <p><span>Base imponible</span><b>{money2(t.base)}</b></p>
          <p><span>ITBIS 18%</span><b>{money2(t.itbis)}</b></p>
          <p><span>Envío</span><b>{t.shipping ? money2(t.shipping) : "Gratis"}</b></p>
          <p className="grand"><span>Total</span><b>{money2(t.total)}</b></p>
        </div>
        <footer className="mono small muted">Garantía de 12 meses en celulares · Devoluciones dentro de 7 días con factura.</footer>
      </article>

      <div className="confirm-actions">
        <a className="btn btn-wa" href={waLink(trackMessage(order.invoice, c.name))} target="_blank" rel="noopener noreferrer"><WaIcon size={18} /> Rastrear por WhatsApp</a>
        <button className="btn btn-ghost" onClick={() => window.print()}>Imprimir / Guardar PDF</button>
        <Link to="/tienda" className="btn btn-primary">Seguir comprando</Link>
      </div>
    </main>
  );
}
