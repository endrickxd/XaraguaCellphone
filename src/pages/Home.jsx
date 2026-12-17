import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import HeroCarousel from "../components/HeroCarousel.jsx";
import ProductCard from "../components/ProductCard.jsx";
import DeviceArt from "../components/DeviceArt.jsx";
import Seo from "../components/Seo.jsx";
import Countdown from "../components/Countdown.jsx";
import { PRODUCTS, BRANDS, TIERS, finalPrice } from "../data/products.js";
import { money, SITE_URL } from "../utils/format.js";

function useReveal() {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true), { threshold: 0.12 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, on];
}

export default function Home() {
  const [brandRef, brandOn] = useReveal();
  const [tierRef, tierOn] = useReveal();
  const [dealRef, dealOn] = useReveal();
  const deals = [...PRODUCTS].sort((a, b) => b.discount - a.discount).slice(0, 5);
  const best = PRODUCTS.filter((p) => p.category === "celulares").slice(0, 8);
  const extras = PRODUCTS.filter((p) => p.category !== "celulares").slice(0, 4);

  return (
    <main>
      <Seo
        description="Celulares Apple, Samsung, Xiaomi, Motorola y Google, gadgets y accesorios originales con garantía, ofertas semanales y envío a las 32 provincias de República Dominicana."
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "XaraguaCellphone",
          url: SITE_URL,
          potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/tienda?q={search_term_string}`, "query-input": "required name=search_term_string" },
        }}
      />
      <HeroCarousel />

      <section className={`brands reveal ${brandOn ? "on" : ""}`} ref={brandRef} aria-labelledby="brands-title">
        <div className="section-head">
          <p className="mono label">01 — Marcas</p>
          <h2 id="brands-title">Elige por marca.</h2>
        </div>
        <div className="brand-strip">
          {BRANDS.map((b, i) => {
            const n = PRODUCTS.filter((p) => p.brand === b).length;
            return (
              <Link key={b} to={`/tienda?marca=${b}`} className="brand-item" style={{ "--i": i }}>
                <span className="brand-name">{b}</span>
                <span className="mono small">{String(n).padStart(2, "0")} productos ↗</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className={`tiers reveal ${tierOn ? "on" : ""}`} ref={tierRef} aria-labelledby="tiers-title">
        <div className="section-head">
          <p className="mono label">02 — Gamas</p>
          <h2 id="tiers-title">Un celular para cada bolsillo.</h2>
        </div>
        <div className="tier-grid">
          {TIERS.map((t, i) => {
            const list = PRODUCTS.filter((p) => p.tier === t.id && p.category === "celulares");
            const prices = list.map(finalPrice);
            const hero = list[0];
            return (
              <Link key={t.id} to={`/tienda?categoria=celulares&gama=${t.id}`} className={`tier tier-${t.id}`} style={{ "--i": i }}>
                <div className="tier-top">
                  <span className="mono label">{String(i + 1).padStart(2, "0")}</span>
                  <span className="mono small">{list.length} modelos</span>
                </div>
                <h3>{t.label}</h3>
                <p className="mono small">Desde {money(Math.min(...prices))} — hasta {money(Math.max(...prices))}</p>
                {hero && <DeviceArt product={hero} className="tier-art" />}
                <span className="tier-go">Explorar →</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className={`deals reveal ${dealOn ? "on" : ""}`} ref={dealRef} aria-labelledby="deals-title">
        <div className="deals-head">
          <div>
            <p className="mono label">03 — Descuentos</p>
            <h2 id="deals-title">Ofertas de la semana</h2>
          </div>
          <Countdown />
        </div>
        <ol className="ledger">
          {deals.map((p, i) => (
            <li key={p.id} style={{ "--i": i }}>
              <Link to={`/producto/${p.slug}`}>
                <span className="mono l-idx">{String(i + 1).padStart(2, "0")}</span>
                <DeviceArt product={p} className="l-art" />
                <span className="l-name">{p.name}<small className="mono">{p.brand}</small></span>
                <span className="l-off">−{p.discount}%</span>
                <span className="l-price mono"><s>{money(p.price)}</s><b>{money(finalPrice(p))}</b></span>
              </Link>
            </li>
          ))}
        </ol>
        <Link to="/ofertas" className="btn btn-ghost">Ver todas las ofertas y cupones →</Link>
      </section>

      <section className="best" aria-labelledby="best-title">
        <div className="section-head row">
          <div>
            <p className="mono label">04 — Celulares</p>
            <h2 id="best-title">Los más buscados</h2>
          </div>
          <Link to="/tienda?categoria=celulares" className="link-arrow">Ver todos →</Link>
        </div>
        <div className="grid">
          {best.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      </section>

      <section className="best extras" aria-labelledby="extras-title">
        <div className="section-head row">
          <div>
            <p className="mono label">05 — Gadgets y accesorios</p>
            <h2 id="extras-title">Complementa tu equipo</h2>
          </div>
          <Link to="/tienda?categoria=gadgets" className="link-arrow">Ver gadgets →</Link>
        </div>
        <div className="grid">
          {extras.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      </section>

      <section className="promise" aria-label="Beneficios">
        {[
          ["Envío", "A las 32 provincias en 24–72 h. Gratis desde RD$ 5,000."],
          ["Garantía", "12 meses en celulares. Equipos originales y sellados."],
          ["Factura", "Te llega por correo al instante, con ITBIS desglosado."],
          ["Pago", "Contra entrega, transferencia o en tienda."],
        ].map(([t, d], i) => (
          <div key={t} className="promise-item">
            <span className="mono label">{String(i + 1).padStart(2, "0")}</span>
            <h3>{t}</h3>
            <p>{d}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
