import React from "react";
import { Link } from "react-router-dom";
import { BRANDS } from "../data/products.js";
import { waLink, trackMessage, WHATSAPP } from "../utils/whatsapp.js";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="foot-big" aria-hidden="true">Xaragua</div>
      <div className="foot-grid">
        <div>
          <p className="mono label">Tienda</p>
          <Link to="/tienda?categoria=celulares">Celulares</Link>
          <Link to="/tienda?categoria=gadgets">Gadgets</Link>
          <Link to="/tienda?categoria=accesorios">Accesorios</Link>
          <Link to="/ofertas">Ofertas y cupones</Link>
          <Link to="/admin" className="admin-link">Panel de cupones</Link>
        </div>
        <div>
          <p className="mono label">Marcas</p>
          {BRANDS.slice(0, 5).map((b) => <Link key={b} to={`/tienda?marca=${b}`}>{b}</Link>)}
        </div>
        <div>
          <p className="mono label">Ayuda</p>
          <span>Envíos a las 32 provincias</span>
          <span>Garantía de 12 meses</span>
          <span>Devoluciones en 7 días</span>
          <a href={waLink(trackMessage())} target="_blank" rel="noopener noreferrer">Rastrear pedido por WhatsApp</a>
          <span className="mono small">+{WHATSAPP}</span>
        </div>
        <div className="foot-note">
          <p>Celulares, gadgets y accesorios originales, con factura y garantía, desde el suroeste para toda la República Dominicana.</p>
          <p className="mono small">© {year} XaraguaCellphone · Precios en RD$ con ITBIS incluido</p>
        </div>
      </div>
    </footer>
  );
}
