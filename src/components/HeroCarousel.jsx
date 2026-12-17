import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import DeviceArt from "./DeviceArt.jsx";
import { PRODUCTS, finalPrice } from "../data/products.js";
import { money } from "../utils/format.js";
import { useCart } from "../context/CartContext.jsx";

const SLIDES = PRODUCTS.filter((p) => p.featured && p.category === "celulares");
const DURATION = 6000;

export default function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const stage = useRef(null);
  const touch = useRef(null);
  const { add } = useCart();

  const go = useCallback((n) => setActive((n + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => go(active + 1), DURATION);
    return () => clearTimeout(t);
  }, [active, paused, go]);

  const onMove = (e) => {
    const r = stage.current.getBoundingClientRect();
    setTilt({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 });
  };

  const p = SLIDES[active];

  return (
    <section
      className="hero"
      aria-roledescription="carrusel"
      aria-label="Celulares destacados"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => { setPaused(false); setTilt({ x: 0, y: 0 }); }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(active + 1); if (e.key === "ArrowLeft") go(active - 1); }}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - (touch.current ?? 0);
        if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
      }}
      tabIndex={0}
      style={{ "--c1": p.art.body[0], "--c2": p.art.body[1] }}
    >
      <div className="hero-bg" aria-hidden="true"><i className="g1" /><i className="g2" /><i className="g3" /></div>

      <div className="hero-copy" key={`c-${p.id}`}>
        <p className="mono label hero-kicker">
          <span className="pip" /> {String(active + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")} · {p.brand}
        </p>
        <h1 className="hero-title">
          {p.name.split(" ").map((w, i) => (
            <span key={i} className="word" style={{ "--d": `${i * 70}ms` }}><span>{w}</span></span>
          ))}
        </h1>
        <p className="hero-tag">{p.tagline}</p>
        <div className="hero-price">
          <b>{money(finalPrice(p))}</b>
          {p.discount > 0 && <span className="mono">antes <s>{money(p.price)}</s> · ahorras {p.discount}%</span>}
        </div>
        <div className="hero-cta">
          <button className="btn btn-primary" onClick={() => add(p.id)}>Agregar al carrito</button>
          <Link className="btn btn-ghost" to={`/producto/${p.slug}`}>Ver especificaciones →</Link>
        </div>
      </div>

      <div className="hero-stage" ref={stage} onMouseMove={onMove}>
        <div className="hero-ring" aria-hidden="true" />
        {SLIDES.map((s, i) => {
          const off = ((i - active + SLIDES.length + 2) % SLIDES.length) - 2;
          return (
            <div
              key={s.id}
              className={`hero-device ${i === active ? "is-active" : ""}`}
              style={{
                "--off": off,
                transform: `translateX(${off * 58}%) translateZ(${-Math.abs(off) * 140}px) rotateY(${off * -18 + (i === active ? tilt.x * 8 : 0)}deg) rotateX(${i === active ? -tilt.y * 6 : 0}deg) rotate(${off * 4}deg) scale(${i === active ? 1 : 0.74})`,
                opacity: Math.abs(off) > 1 ? 0 : i === active ? 1 : 0.55,
                zIndex: 10 - Math.abs(off),
              }}
              aria-hidden={i !== active}
            >
              <div className="hero-card">
                <DeviceArt product={s} className="hero-art" eager={Math.abs(off) <= 1} />
                <span className="hero-card-tag mono">{s.brand}</span>
              </div>
            </div>
          );
        })}
        <ul className="hero-specs mono" key={`s-${p.id}`}>
          {Object.entries(p.specs).slice(0, 3).map(([k, v], i) => (
            <li key={k} style={{ "--d": `${300 + i * 90}ms` }}><span>{k}</span>{v}</li>
          ))}
        </ul>
      </div>

      <div className="hero-dots" role="tablist">
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={i === active}
            aria-label={`Ver ${s.name}`}
            onClick={() => go(i)}
            className={i === active ? "on" : ""}
          >
            <span className="dot-name mono">{s.name}</span>
            <span className="dot-bar"><i style={{ animationDuration: `${DURATION}ms`, animationPlayState: paused ? "paused" : "running" }} key={`${active}-${i}`} /></span>
          </button>
        ))}
      </div>
      <div className="hero-arrows">
        <button onClick={() => go(active - 1)} aria-label="Anterior">←</button>
        <button onClick={() => go(active + 1)} aria-label="Siguiente">→</button>
      </div>
    </section>
  );
}
