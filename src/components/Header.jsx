import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { PRODUCTS, finalPrice } from "../data/products.js";
import { money } from "../utils/format.js";
import CommandSearch from "./CommandSearch.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

const ticker = PRODUCTS.filter((p) => p.discount >= 10).map((p) => ({
  name: p.name,
  price: finalPrice(p),
  off: p.discount,
  slug: p.slug,
}));

export default function Header() {
  const { count, setOpen } = useCart();
  const [search, setSearch] = useState(false);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMenu(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch((s) => !s);
      }
      if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement?.tagName)) {
        e.preventDefault();
        setSearch(true);
      }
    };
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const row = ticker.map((t) => (
    <Link key={t.slug} to={`/producto/${t.slug}`} className="tick">
      <span>{t.name}</span>
      <b>{money(t.price)}</b>
      <em>−{t.off}%</em>
    </Link>
  ));

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="ticker" aria-label="Ofertas activas">
        <span className="ticker-pip"><i /> Ofertas en vivo</span>
        <div className="ticker-track">
          <div className="ticker-row">{row}{row}</div>
        </div>
      </div>

      <div className="bar">
        <Link to="/" className="wordmark" aria-label="XaraguaCellphone, inicio">
          <span className="wm-x">Xaragua</span><span className="wm-c">Cellphone</span>
        </Link>

        <nav className={`nav ${menu ? "open" : ""}`} aria-label="Principal">
          <NavLink to="/tienda?categoria=celulares">Celulares</NavLink>
          <NavLink to="/tienda?categoria=gadgets">Gadgets</NavLink>
          <NavLink to="/tienda?categoria=accesorios">Accesorios</NavLink>
          <NavLink to="/ofertas" className="nav-offers">Ofertas</NavLink>
        </nav>

        <div className="bar-actions">
          <ThemeToggle />
          <button className="search-chip" onClick={() => setSearch(true)} aria-label="Buscar productos">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
            <span>Buscar</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button className="cart-btn" onClick={() => setOpen(true)} aria-label={`Abrir carrito, ${count} productos`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 7h14l-1.4 11.2a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8z" /><path d="M9 7V6a3 3 0 0 1 6 0v1" /></svg>
            <span className="cart-count" key={count}>{count}</span>
          </button>
          <button className="menu-btn" onClick={() => setMenu((m) => !m)} aria-label="Menú" aria-expanded={menu}>
            <span /><span />
          </button>
        </div>
      </div>
      {search && <CommandSearch onClose={() => setSearch(false)} />}
    </header>
  );
}
