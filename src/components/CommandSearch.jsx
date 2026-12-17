import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PRODUCTS, finalPrice } from "../data/products.js";
import { money } from "../utils/format.js";
import DeviceArt from "./DeviceArt.jsx";

const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function CommandSearch({ onClose }) {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const input = useRef(null);
  const navigate = useNavigate();

  const results = useMemo(() => {
    const t = norm(q.trim());
    const list = t
      ? PRODUCTS.filter((p) => norm(`${p.name} ${p.brand} ${p.category} ${p.tier}`).includes(t))
      : PRODUCTS.filter((p) => p.featured);
    return list.slice(0, 7);
  }, [q]);

  useEffect(() => { input.current?.focus(); document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = ""; }; }, []);
  useEffect(() => {
    setIdx(0);
  }, [q]);

  const go = (p) => { navigate(`/producto/${p.slug}`); onClose(); };

  const onKey = (e) => {
    if (e.key === "Escape") onClose();
    if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(results.length - 1, i + 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
    if (e.key === "Enter") {
      if (results[idx]) go(results[idx]);
      else if (q.trim()) { navigate(`/tienda?q=${encodeURIComponent(q.trim())}`); onClose(); }
    }
  };

  return (
    <div className="cmd-overlay" onMouseDown={onClose}>
      <div className="cmd" role="dialog" aria-label="Buscar" onMouseDown={(e) => e.stopPropagation()}>
        <div className="cmd-input">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="iPhone, Galaxy, audífonos, cargador…" aria-label="Buscar productos" />
          <kbd>Esc</kbd>
        </div>
        <p className="cmd-label mono">{q ? `${results.length} resultados` : "Destacados"}</p>
        <ul className="cmd-list">
          {results.map((p, i) => (
            <li key={p.id}>
              <button className={i === idx ? "active" : ""} onMouseEnter={() => setIdx(i)} onClick={() => go(p)}>
                <DeviceArt product={p} className="cmd-thumb" />
                <span className="cmd-name">{p.name}<small>{p.brand} · {p.category}</small></span>
                <span className="cmd-price mono">{money(finalPrice(p))}</span>
              </button>
            </li>
          ))}
          {!results.length && <li className="cmd-empty">Nada por aquí. Prueba con otra marca o modelo.</li>}
        </ul>
        <div className="cmd-foot mono"><span><kbd>↑</kbd><kbd>↓</kbd> moverse</span><span><kbd>Enter</kbd> abrir</span></div>
      </div>
    </div>
  );
}
