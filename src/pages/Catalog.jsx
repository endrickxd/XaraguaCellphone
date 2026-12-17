import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import Seo from "../components/Seo.jsx";
import { PRODUCTS, BRANDS, CATEGORIES, TIERS, finalPrice } from "../data/products.js";
import { money } from "../utils/format.js";
import { ratingOf } from "../utils/reviews.js";

const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const MAX = Math.max(...PRODUCTS.map(finalPrice));

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const categoria = params.get("categoria") || "";
  const marca = params.get("marca") || "";
  const gama = params.get("gama") || "";
  const q = params.get("q") || "";
  const orden = params.get("orden") || "relevancia";
  const max = Number(params.get("max")) || MAX;
  const ofertas = params.get("ofertas") === "1";

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === "" || value === null || value === undefined || value === false) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const list = useMemo(() => {
    let l = PRODUCTS.filter((p) =>
      (!categoria || p.category === categoria) &&
      (!marca || p.brand === marca) &&
      (!gama || p.tier === gama) &&
      (!ofertas || p.discount > 0) &&
      finalPrice(p) <= max &&
      (!q || norm(`${p.name} ${p.brand} ${p.tagline}`).includes(norm(q)))
    );
    const sorters = {
      "precio-asc": (a, b) => finalPrice(a) - finalPrice(b),
      "precio-desc": (a, b) => finalPrice(b) - finalPrice(a),
      descuento: (a, b) => b.discount - a.discount,
      valoracion: (a, b) => ratingOf(b).avg - ratingOf(a).avg,
    };
    if (sorters[orden]) l = [...l].sort(sorters[orden]);
    return l;
  }, [categoria, marca, gama, q, orden, max, ofertas]);

  const catLabel = CATEGORIES.find((c) => c.id === categoria)?.label;
  const title = [catLabel || "Tienda", marca, TIERS.find((t) => t.id === gama)?.label].filter(Boolean).join(" · ");
  const active = [categoria, marca, gama, q, ofertas, params.get("max")].filter(Boolean).length;

  return (
    <main className="catalog">
      <Seo
        title={title}
        description={`${catLabel || "Celulares, gadgets y accesorios"}${marca ? " " + marca : ""} con precios en RD$, ofertas y envío a toda República Dominicana. ${list.length} productos disponibles.`}
      />
      <div className="catalog-head">
        <p className="mono label">Catálogo · {list.length} resultados</p>
        <h1>{q ? `“${q}”` : title}</h1>
      </div>

      <div className="catalog-layout">
        <aside className={`filters ${showFilters ? "open" : ""}`} aria-label="Filtros">
          <div className="filter-group">
            <p className="mono label">Categoría</p>
            <div className="chips">
              <button className={!categoria ? "on" : ""} onClick={() => set("categoria", "")}>Todo</button>
              {CATEGORIES.map((c) => (
                <button key={c.id} className={categoria === c.id ? "on" : ""} onClick={() => set("categoria", c.id)}>{c.label}</button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <p className="mono label">Marca</p>
            <div className="chips">
              <button className={!marca ? "on" : ""} onClick={() => set("marca", "")}>Todas</button>
              {BRANDS.map((b) => (
                <button key={b} className={marca === b ? "on" : ""} onClick={() => set("marca", b)}>{b}</button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <p className="mono label">Gama</p>
            <div className="chips">
              <button className={!gama ? "on" : ""} onClick={() => set("gama", "")}>Todas</button>
              {TIERS.map((t) => (
                <button key={t.id} className={gama === t.id ? "on" : ""} onClick={() => set("gama", t.id)}>{{ alta: "Alta", media: "Media", entrada: "Entrada" }[t.id]}</button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <p className="mono label">Precio máximo · {money(max)}</p>
            <input type="range" min="500" max={MAX} step="500" value={max} onChange={(e) => set("max", Number(e.target.value) >= MAX ? "" : e.target.value)} aria-label="Precio máximo" />
          </div>
          <label className="check">
            <input type="checkbox" checked={ofertas} onChange={(e) => set("ofertas", e.target.checked ? "1" : "")} />
            <span>Solo productos en oferta</span>
          </label>
          {active > 0 && <button className="link-btn" onClick={() => setParams({}, { replace: true })}>Limpiar filtros ({active})</button>}
        </aside>

        <div className="catalog-main">
          <div className="toolbar">
            <button className="btn btn-ghost filters-toggle" onClick={() => setShowFilters((s) => !s)}>Filtros {active > 0 && `(${active})`}</button>
            <input className="toolbar-search" type="search" placeholder="Buscar en la tienda…" value={q} onChange={(e) => set("q", e.target.value)} aria-label="Buscar" />
            <select value={orden} onChange={(e) => set("orden", e.target.value === "relevancia" ? "" : e.target.value)} aria-label="Ordenar por">
              <option value="relevancia">Relevancia</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
              <option value="descuento">Mayor descuento</option>
              <option value="valoracion">Mejor valorados</option>
            </select>
          </div>
          {list.length ? (
            <div className="grid">{list.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>
          ) : (
            <div className="empty">
              <h2>Sin resultados</h2>
              <p>Prueba quitando algún filtro o buscando otra marca.</p>
              <button className="btn btn-primary" onClick={() => setParams({}, { replace: true })}>Ver todo el catálogo</button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
