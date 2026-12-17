import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Seo from "../components/Seo.jsx";
import DeviceArt from "../components/DeviceArt.jsx";
import { QtyControl } from "../components/CartDrawer.jsx";
import { useCart } from "../context/CartContext.jsx";
import { getProductById } from "../data/products.js";
import { money } from "../utils/format.js";
import { newInvoiceNumber, calcTotals } from "../utils/invoice.js";
import { saveLastOrder } from "../utils/whatsapp.js";
import { validateCustomer, PROVINCES, PAYMENT_METHODS, formatCedula, formatPhone } from "../utils/validation.js";

const EMPTY = { name: "", email: "", phone: "", cedula: "", province: "", city: "", address: "", notes: "", payment: "contra-entrega", terms: false, rnc: false };

function Field({ id, label, error, touched, children, hint, optional }) {
  return (
    <div className={`field ${touched && error ? "has-err" : ""} ${touched && !error ? "is-ok" : ""}`}>
      <label htmlFor={id}>{label}{optional && <span className="mono small muted"> · opcional</span>}</label>
      {children}
      {touched && error ? <span className="err" role="alert">{error}</span> : hint ? <span className="hint mono small">{hint}</span> : null}
    </div>
  );
}

export default function Checkout() {
  const { items, coupon, applyCoupon, removeCoupon, clear } = useCart();
  const navigate = useNavigate();
  const [c, setC] = useState(() => {
    try { return { ...EMPTY, ...JSON.parse(localStorage.getItem("xc-customer") || "{}"), terms: false }; } catch (e) { return EMPTY; }
  });
  const [touched, setTouched] = useState({});
  const [code, setCode] = useState(coupon?.code || "");
  const [checking, setChecking] = useState(false);
  const [couponMsg, setCouponMsg] = useState(null);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState("");

  const errors = validateCustomer(c);
  const upd = (k) => (e) => {
    let v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    if (k === "cedula") v = formatCedula(v);
    if (k === "phone") v = formatPhone(v);
    setC((s) => ({ ...s, [k]: v }));
  };
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));
  const pickup = c.payment === "tienda";
  const totals = calcTotals(items, coupon, { pickup });

  const onCoupon = async (e) => {
    e.preventDefault();
    setChecking(true);
    const r = await applyCoupon(code);
    setChecking(false);
    setCouponMsg(r.ok ? { ok: true, text: r.message } : { ok: false, text: r.message });
  };

  const submit = async (e) => {
    e.preventDefault();
    setTouched(Object.keys(EMPTY).reduce((a, k) => ({ ...a, [k]: true }), {}));
    if (Object.keys(errors).length) {
      const first = document.querySelector(".field.has-err input, .field.has-err select, .field.has-err textarea");
      first?.focus();
      return;
    }
    setSending(true);
    setServerError("");
    const { terms, ...customer } = c;
    try { localStorage.setItem("xc-customer", JSON.stringify({ ...customer, notes: "" })); } catch (err) {}
    const order = {
      invoice: newInvoiceNumber(),
      date: new Date().toISOString(),
      customer,
      items: items.map((i) => ({ id: i.id, qty: i.qty })),
      coupon: coupon?.code || "",
      totals,
    };
    let emailSent = false;
    let emailError = "";
    try {
      const res = await fetch("/.netlify/functions/send-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        emailSent = true;
        order.totals = data.totals || totals;
        order.invoice = data.invoice || order.invoice;
      } else {
        emailError = data.error || "El servidor de correo no respondió.";
        if (res.status === 400 && data.fields) {
          setServerError(data.error);
          setSending(false);
          return;
        }
      }
    } catch (err) {
      emailError = "No se pudo conectar con el servidor de correo.";
    }
    const result = { ...order, emailSent, emailError };
    saveLastOrder(order.invoice, customer.name);
    try { sessionStorage.setItem("xc-last-order", JSON.stringify(result)); } catch (err) {}
    clear();
    navigate("/confirmacion", { state: result });
  };

  if (!items.length) {
    return (
      <main className="checkout empty-checkout">
        <Seo title="Completar compra" description="Finaliza tu compra en XaraguaCellphone." noindex />
        <h1>Tu carrito está vacío</h1>
        <p>Agrega algún producto para completar la compra.</p>
        <Link to="/tienda" className="btn btn-primary">Ir a la tienda</Link>
      </main>
    );
  }

  return (
    <main className="checkout">
      <Seo title="Completar compra" description="Finaliza tu compra en XaraguaCellphone." noindex />
      <div className="checkout-head">
        <p className="mono label">Paso final</p>
        <h1>Completar compra</h1>
      </div>

      <form className="checkout-layout" onSubmit={submit} noValidate>
        <div className="checkout-form">
          <fieldset>
            <legend className="mono label">01 — Tus datos</legend>
            <Field id="name" label="Nombre completo" error={errors.name} touched={touched.name}>
              <input id="name" autoComplete="name" value={c.name} onChange={upd("name")} onBlur={blur("name")} placeholder="Xavier Matos" />
            </Field>
            <div className="field-row">
              <Field id="email" label="Correo electrónico" error={errors.email} touched={touched.email} hint="Aquí te llegará la factura">
                <input id="email" type="email" autoComplete="email" value={c.email} onChange={upd("email")} onBlur={blur("email")} placeholder="tucorreo@gmail.com" />
              </Field>
              <Field id="phone" label="Teléfono / WhatsApp" error={errors.phone} touched={touched.phone}>
                <input id="phone" type="tel" inputMode="numeric" autoComplete="tel" value={c.phone} onChange={upd("phone")} onBlur={blur("phone")} placeholder="809-555-1234" />
              </Field>
            </div>
            <Field id="cedula" label="Cédula" optional error={errors.cedula} touched={touched.cedula} hint="Para facturas con crédito fiscal o garantías">
              <input id="cedula" inputMode="numeric" value={c.cedula} onChange={upd("cedula")} onBlur={blur("cedula")} placeholder="000-0000000-0" />
            </Field>
          </fieldset>

          <fieldset>
            <legend className="mono label">02 — Entrega y pago</legend>
            <div className="pay-options" role="radiogroup" aria-label="Método de pago">
              {PAYMENT_METHODS.map((m) => (
                <label key={m.id} className={`pay ${c.payment === m.id ? "on" : ""}`}>
                  <input type="radio" name="payment" value={m.id} checked={c.payment === m.id} onChange={upd("payment")} />
                  <b>{m.label}</b>
                  <span className="small muted">{m.hint}</span>
                </label>
              ))}
            </div>
            {!pickup && (
              <div className="address-block">
                <div className="field-row">
                  <Field id="province" label="Provincia" error={errors.province} touched={touched.province}>
                    <select id="province" value={c.province} onChange={upd("province")} onBlur={blur("province")}>
                      <option value="">Selecciona…</option>
                      {PROVINCES.map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </Field>
                  <Field id="city" label="Municipio / sector" error={errors.city} touched={touched.city}>
                    <input id="city" autoComplete="address-level2" value={c.city} onChange={upd("city")} onBlur={blur("city")} placeholder="Neiba" />
                  </Field>
                </div>
                <Field id="address" label="Dirección" error={errors.address} touched={touched.address}>
                  <input id="address" autoComplete="street-address" value={c.address} onChange={upd("address")} onBlur={blur("address")} placeholder="Calle, número, referencia" />
                </Field>
              </div>
            )}
            <Field id="notes" label="Notas para el pedido" optional>
              <textarea id="notes" rows="2" value={c.notes} onChange={upd("notes")} maxLength={300} placeholder="Ej.: llamar antes de llegar" />
            </Field>
          </fieldset>

          <label className={`check terms ${touched.terms && errors.terms ? "has-err" : ""}`}>
            <input type="checkbox" checked={c.terms} onChange={upd("terms")} onBlur={blur("terms")} />
            <span>Acepto los términos de venta, la política de garantía y el uso de mis datos para procesar el pedido.</span>
          </label>
          {touched.terms && errors.terms && <span className="err">{errors.terms}</span>}
          {serverError && <p className="err box">{serverError}</p>}
        </div>

        <aside className="summary">
          <p className="mono label">Resumen</p>
          <ul className="summary-list">
            {totals.lines.map((l) => (
              <li key={l.id}>
                <DeviceArt product={getProductById(l.id)} className="summary-thumb" />
                <div>
                  <b>{l.name}</b>
                  <QtyControl id={l.id} qty={l.qty} />
                </div>
                <span className="mono">{money(l.total)}</span>
              </li>
            ))}
          </ul>
          <div className="coupon-form">
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Cupón de descuento" aria-label="Cupón" />
            <button className="btn btn-ghost" onClick={onCoupon} disabled={checking}>{checking ? "…" : "Aplicar"}</button>
          </div>
          {couponMsg && !totals.couponError && <p className={`small ${couponMsg.ok ? "ok" : "err"}`}>{couponMsg.text}</p>}
          {coupon && totals.couponError && (
            <p className="small err">{coupon.code}: {totals.couponError} <button type="button" className="link-btn" onClick={() => { removeCoupon(); setCode(""); setCouponMsg(null); }}>Quitar</button></p>
          )}
          <div className="sum-row"><span>Subtotal</span><b>{money(totals.gross)}</b></div>
          {totals.couponDiscount > 0 && <div className="sum-row accent"><span>Cupón {totals.couponCode}</span><b>−{money(totals.couponDiscount)}</b></div>}
          <div className="sum-row"><span>Envío</span><b>{totals.shipping ? money(totals.shipping) : "Gratis"}</b></div>
          <div className="sum-row muted small"><span>ITBIS incluido (18%)</span><span>{money(totals.itbis)}</span></div>
          <div className="sum-row total"><span>Total</span><b>{money(totals.total)}</b></div>
          {totals.savings > 0 && <p className="mono small accent-text">Ahorras {money(totals.savings)} en esta compra</p>}
          <button type="submit" className="btn btn-primary btn-block" disabled={sending}>
            {sending ? <span className="spinner-dots">Procesando<i>.</i><i>.</i><i>.</i></span> : "Confirmar pedido y recibir factura"}
          </button>
          <p className="mono small muted">No cobramos nada en línea: pagas contra entrega, por transferencia o en tienda.</p>
        </aside>
      </form>
    </main>
  );
}
