// Función de Netlify: valida el pedido, recalcula los totales en el servidor
// y envía la factura por correo al cliente (con copia a la tienda).
// Variables de entorno necesarias: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, STORE_EMAIL, STORE_NAME
import nodemailer from "nodemailer";
import { calcTotals, newInvoiceNumber } from "../../src/utils/invoice.js";
import { findCoupon, registerUse } from "../lib/coupon-store.js";
import { validateCustomer, PAYMENT_METHODS } from "../../src/utils/validation.js";

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

const rd = (n) => "RD$ " + Number(n).toLocaleString("es-DO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function invoiceHtml({ invoice, date, customer: c, totals: t, storeName, whatsapp }) {
  const method = PAYMENT_METHODS.find((m) => m.id === c.payment);
  const pickup = c.payment === "tienda";
  const rows = t.lines
    .map(
      (l) => `<tr>
        <td style="padding:12px 0;border-bottom:1px solid #e6e4df;font:15px Arial,sans-serif;color:#111">${esc(l.name)}<br><span style="color:#888;font-size:12px">${esc(l.brand)}</span></td>
        <td style="padding:12px 0;border-bottom:1px solid #e6e4df;font:14px 'Courier New',monospace;text-align:center">${l.qty}</td>
        <td style="padding:12px 0;border-bottom:1px solid #e6e4df;font:14px 'Courier New',monospace;text-align:right">${rd(l.unit)}</td>
        <td style="padding:12px 0;border-bottom:1px solid #e6e4df;font:14px 'Courier New',monospace;text-align:right">${rd(l.total)}</td>
      </tr>`
    )
    .join("");
  const line = (label, value, strong) =>
    `<tr><td style="padding:4px 0;font:14px Arial,sans-serif;color:${strong ? "#111" : "#666"}">${label}</td><td style="padding:4px 0;text-align:right;font:${strong ? "bold 18px" : "14px"} 'Courier New',monospace;color:#111">${value}</td></tr>`;

  return `<!doctype html><html lang="es"><body style="margin:0;background:#f2f1ee;padding:24px 0">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff">
    <tr><td style="background:linear-gradient(135deg,#ff5b2e,#ff9a3d);background-color:#ff5b2e;padding:28px 32px">
      <span style="font:900 26px Arial,sans-serif;color:#ffffff;letter-spacing:-1px">Xaragua</span><span style="font:300 26px Arial,sans-serif;color:#fff3ec;letter-spacing:-1px">Cellphone</span>
      <p style="margin:6px 0 0;font:12px 'Courier New',monospace;color:#ffe6da;letter-spacing:2px">FACTURA ${esc(invoice)}</p>
    </td></tr>
    <tr><td style="padding:32px">
      <h1 style="margin:0 0 8px;font:bold 24px Arial,sans-serif;color:#111">¡Gracias por tu compra, ${esc(c.name.split(" ")[0])}!</h1>
      <p style="margin:0 0 24px;font:15px/1.6 Arial,sans-serif;color:#444">Recibimos tu pedido. ${
        c.payment === "transferencia"
          ? "Para completarlo, realiza la transferencia y responde a este correo con el comprobante. Te enviaremos los datos bancarios en breve."
          : pickup
          ? "Lo reservamos por 48 horas para que lo retires en tienda."
          : "Te contactaremos por WhatsApp para coordinar la entrega."
      }</p>
      <table role="presentation" width="100%" style="margin-bottom:24px;font:14px/1.6 Arial,sans-serif;color:#333">
        <tr><td valign="top" width="50%"><b style="font:11px 'Courier New',monospace;color:#888;letter-spacing:2px">CLIENTE</b><br>${esc(c.name)}<br>${esc(c.email)}<br>${esc(c.phone)}${c.cedula ? `<br>Cédula ${esc(c.cedula)}` : ""}</td>
        <td valign="top"><b style="font:11px 'Courier New',monospace;color:#888;letter-spacing:2px">${pickup ? "RETIRO" : "ENTREGA"}</b><br>${
          pickup ? "Retiro en tienda" : `${esc(c.address)}<br>${esc(c.city)}, ${esc(c.province)}`
        }<br><b style="font:11px 'Courier New',monospace;color:#888;letter-spacing:2px">PAGO</b><br>${esc(method?.label)}</td></tr>
      </table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        <tr><th align="left" style="font:11px 'Courier New',monospace;color:#888;letter-spacing:2px;padding-bottom:8px;border-bottom:2px solid #111">PRODUCTO</th><th style="font:11px 'Courier New',monospace;color:#888;padding-bottom:8px;border-bottom:2px solid #111">CANT.</th><th align="right" style="font:11px 'Courier New',monospace;color:#888;padding-bottom:8px;border-bottom:2px solid #111">PRECIO</th><th align="right" style="font:11px 'Courier New',monospace;color:#888;padding-bottom:8px;border-bottom:2px solid #111">IMPORTE</th></tr>
        ${rows}
      </table>
      <table role="presentation" width="100%" style="margin-top:16px">
        ${line("Subtotal", rd(t.gross))}
        ${t.couponDiscount ? line(`Descuento (${esc(t.couponCode)})`, "−" + rd(t.couponDiscount)) : ""}
        ${line("Base imponible", rd(t.base))}
        ${line("ITBIS 18%", rd(t.itbis))}
        ${line("Envío", t.shipping ? rd(t.shipping) : "Gratis")}
        ${line("Total a pagar", rd(t.total), true)}
      </table>
      ${c.notes ? `<p style="margin:24px 0 0;font:13px Arial,sans-serif;color:#666"><b>Notas:</b> ${esc(c.notes)}</p>` : ""}
      ${whatsapp ? `<p style="margin:28px 0 0;text-align:center"><a href="https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hola, quiero rastrear mi pedido ${invoice}`)}" style="display:inline-block;background:#25D366;color:#fff;text-decoration:none;font:bold 15px Arial,sans-serif;padding:14px 26px;border-radius:999px">Rastrear mi pedido por WhatsApp</a></p>` : ""}
    </td></tr>
    <tr><td style="padding:20px 32px;background:#f7f6f3;font:12px/1.6 Arial,sans-serif;color:#777">
      Fecha: ${new Date(date).toLocaleString("es-DO", { timeZone: "America/Santo_Domingo" })}<br>
      Garantía de 12 meses en celulares · Devoluciones dentro de 7 días presentando esta factura.<br>
      ${esc(storeName)} · República Dominicana
    </td></tr>
  </table></td></tr></table></body></html>`;
}

export default async (req) => {
  if (req.method !== "POST") return json(405, { ok: false, error: "Método no permitido" });

  let order;
  try {
    order = await req.json();
  } catch (e) {
    return json(400, { ok: false, error: "Datos inválidos" });
  }

  const customer = { ...(order.customer || {}), terms: true };
  const fields = validateCustomer(customer);
  if (Object.keys(fields).length) {
    return json(400, { ok: false, error: "Revisa los datos del formulario: " + Object.values(fields)[0], fields });
  }
  if (!Array.isArray(order.items) || !order.items.length || order.items.length > 30) {
    return json(400, { ok: false, error: "El carrito está vacío." });
  }

  // Los totales SIEMPRE se recalculan aquí; nunca se confía en los del navegador.
  let coupon = null;
  if (order.coupon) {
    try { coupon = await findCoupon(order.coupon); } catch (e) { console.error("Cupones no disponibles:", e.message); }
  }
  const totals = calcTotals(order.items, coupon, { pickup: customer.payment === "tienda" });
  if (!totals.lines.length) return json(400, { ok: false, error: "Productos no válidos." });

  // El pedido es válido: se cuenta el uso del cupón (aunque luego falle el correo).
  if (totals.couponCode) await registerUse(totals.couponCode).catch(() => {});

  const invoice = /^XC-\d{6}-\d{4}$/.test(order.invoice || "") ? order.invoice : newInvoiceNumber();
  const date = new Date().toISOString();
  const { SMTP_HOST, SMTP_PORT = "465", SMTP_USER, SMTP_PASS, STORE_EMAIL, STORE_NAME = "XaraguaCellphone", VITE_WHATSAPP = "" } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return json(500, { ok: false, error: "El correo de la tienda no está configurado (faltan variables SMTP).", totals, invoice });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    const html = invoiceHtml({ invoice, date, customer, totals, storeName: STORE_NAME, whatsapp: VITE_WHATSAPP.replace(/\D/g, "") });
    await transporter.sendMail({
      from: `"${STORE_NAME}" <${SMTP_USER}>`,
      to: customer.email,
      bcc: STORE_EMAIL || undefined,
      replyTo: STORE_EMAIL || SMTP_USER,
      subject: `Factura ${invoice} — ${STORE_NAME}`,
      html,
      text: `Gracias por tu compra. Factura ${invoice}. Total: ${rd(totals.total)}.`,
    });
    return json(200, { ok: true, invoice, totals });
  } catch (err) {
    console.error("Error enviando correo:", err);
    return json(502, { ok: false, error: "No se pudo enviar el correo en este momento.", totals, invoice });
  }
};
