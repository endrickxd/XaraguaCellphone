import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { waLink, trackMessage, lastOrder } from "../utils/whatsapp.js";

export const WaIcon = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z" />
  </svg>
);

// Botón flotante: permite escribir el número de factura y abrir WhatsApp con el mensaje listo.
export default function WhatsAppButton() {
  const [open, setOpen] = useState(false);
  const [invoice, setInvoice] = useState("");
  const [hint, setHint] = useState(false);
  const panel = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const t = setTimeout(() => setHint(true), 4000);
    const t2 = setTimeout(() => setHint(false), 11000);
    return () => { clearTimeout(t); clearTimeout(t2); };
  }, []);

  useEffect(() => {
    if (open) setInvoice(lastOrder()?.invoice || "");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (panel.current && !panel.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); window.removeEventListener("keydown", onKey); };
  }, [open]);

  if (pathname === "/checkout" || pathname.startsWith("/admin")) return null;

  const send = (e) => {
    e.preventDefault();
    const ref = lastOrder();
    const inv = invoice.trim().toUpperCase();
    window.open(waLink(trackMessage(inv, ref?.invoice === inv ? ref?.name : "")), "_blank", "noopener");
    setOpen(false);
  };

  return (
    <div className="wa" ref={panel}>
      {open && (
        <form className="wa-panel" onSubmit={send}>
          <div className="wa-panel-head">
            <span className="wa-avatar"><WaIcon size={18} /></span>
            <div>
              <b>Rastrea tu pedido</b>
              <span className="small muted">Te respondemos por WhatsApp</span>
            </div>
          </div>
          <label htmlFor="wa-inv" className="mono label">Número de factura</label>
          <input id="wa-inv" value={invoice} onChange={(e) => setInvoice(e.target.value)} placeholder="XC-261217-1234" autoFocus />
          <button type="submit" className="btn btn-wa btn-block"><WaIcon size={18} /> Abrir WhatsApp</button>
          <span className="small muted">¿No tienes el número? Envíalo vacío y te ayudamos con tu nombre.</span>
        </form>
      )}
      {hint && !open && <span className="wa-hint" onClick={() => setOpen(true)}>¿Dónde está mi pedido?</span>}
      <button className={`wa-fab ${open ? "is-open" : ""}`} onClick={() => { setOpen((o) => !o); setHint(false); }} aria-label="Rastrear pedido por WhatsApp" aria-expanded={open}>
        {open ? <span className="wa-x">✕</span> : <WaIcon size={28} />}
      </button>
    </div>
  );
}
