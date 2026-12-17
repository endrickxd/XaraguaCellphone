import React from "react";
import { Link } from "react-router-dom";
import Seo from "../components/Seo.jsx";

export default function NotFound() {
  return (
    <main className="notfound">
      <Seo title="Página no encontrada" description="La página que buscas no existe." noindex />
      <p className="mono label">Error 404</p>
      <h1>Sin señal.</h1>
      <p>La página que buscas no existe o el producto ya no está disponible.</p>
      <Link className="btn btn-primary" to="/tienda">Ir a la tienda</Link>
    </main>
  );
}
