import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import DeviceArt from "../components/DeviceArt.jsx";
import ProductCard from "../components/ProductCard.jsx";
import Seo from "../components/Seo.jsx";
import { Stars, StarInput } from "../components/Stars.jsx";
import { getProduct, finalPrice, PRODUCTS, TIERS, CATEGORIES } from "../data/products.js";
import { money, dateDO, SITE_URL } from "../utils/format.js";
import { useCart } from "../context/CartContext.jsx";
import { useReviews } from "../utils/reviews.js";
import NotFound from "./NotFound.jsx";

function ReviewForm({ onSubmit }) {
  const [form, setForm] = useState({ author: "", rating: 0, comment: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (form.author.trim().length < 2) err.author = "Escribe tu nombre.";
    if (!form.rating) err.rating = "Elige de 1 a 5 estrellas.";
    if (form.comment.trim().length < 10) err.comment = "Cuéntanos un poco más (mínimo 10 caracteres).";
    setErrors(err);
    if (Object.keys(err).length) return;
    onSubmit({ author: form.author.trim(), rating: form.rating, comment: form.comment.trim() });
    setForm({ author: "", rating: 0, comment: "" });
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <form className="review-form" onSubmit={submit} noValidate>
      <p className="mono label">Escribe tu reseña</p>
      <StarInput value={form.rating} onChange={(rating) => setForm({ ...form, rating })} />
      {errors.rating && <span className="err">{errors.rating}</span>}
      <div className="field">
        <label htmlFor="rv-name">Nombre</label>
        <input id="rv-name" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} maxLength={40} />
        {errors.author && <span className="err">{errors.author}</span>}
      </div>
      <div className="field">
        <label htmlFor="rv-comment">Comentario</label>
        <textarea id="rv-comment" rows="3" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} maxLength={400} />
        {errors.comment && <span className="err">{errors.comment}</span>}
      </div>
      <button className="btn btn-ghost" type="submit">Publicar reseña</button>
      {sent && <span className="ok">¡Gracias! Tu reseña fue publicada.</span>}
    </form>
  );
}

export default function Product() {
  const { slug } = useParams();
  const product = getProduct(slug);
  if (!product) return <NotFound />;
  return <ProductView key={product.id} product={product} />;
}

function ProductView({ product }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState({ on: false, x: 50, y: 50 });
  const { reviews, avg, add: addReview } = useReviews(product);
  const price = finalPrice(product);
  const tier = TIERS.find((t) => t.id === product.tier)?.label;
  const cat = CATEGORIES.find((c) => c.id === product.category);
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: reviews.filter((r) => r.rating === n).length }));
  const related = PRODUCTS.filter((p) => p.id !== product.id && (p.brand === product.brand || p.tier === product.tier) && p.category === product.category).slice(0, 4);
  const max = Math.min(10, product.stock);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: { "@type": "Brand", name: product.brand },
    description: product.tagline,
    sku: product.id,
    category: cat?.label,
    image: product.image ? SITE_URL + product.image : `${SITE_URL}/favicon.svg`,
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/producto/${product.slug}`,
      priceCurrency: "DOP",
      price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    aggregateRating: { "@type": "AggregateRating", ratingValue: avg.toFixed(1), reviewCount: reviews.length },
    review: reviews.slice(0, 5).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.author },
      reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
      reviewBody: r.comment,
      datePublished: r.date,
    })),
  };

  return (
    <main className="product">
      <Seo title={`${product.name} — precio en RD`} description={`${product.name} de ${product.brand}: ${product.tagline} Precio ${money(price)} con ITBIS, garantía y envío a toda República Dominicana.`} image={product.image} type="product" jsonLd={jsonLd} />

      <nav className="crumbs mono small" aria-label="Ruta">
        <Link to="/">Inicio</Link> / <Link to={`/tienda?categoria=${product.category}`}>{cat?.label}</Link> / <Link to={`/tienda?marca=${product.brand}`}>{product.brand}</Link> / <span>{product.name}</span>
      </nav>

      <div className="pd-layout">
        <div
          className="pd-media"
          style={{ "--c1": product.art.body[0], "--c2": product.art.body[1] }}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setZoom({ on: true, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          }}
          onMouseLeave={() => setZoom({ on: false, x: 50, y: 50 })}
        >
          {product.discount > 0 && <span className="badge-off big">−{product.discount}%</span>}
          <DeviceArt
            product={product}
            className="pd-art"
            style={{ transform: zoom.on ? "scale(1.6)" : "scale(1)", transformOrigin: `${zoom.x}% ${zoom.y}%` }}
          />
          <span className="mono small pd-hint">Pasa el cursor para ampliar</span>
        </div>

        <div className="pd-info">
          <p className="mono label">{product.brand} · {tier}</p>
          <h1>{product.name}</h1>
          <a href="#resenas" className="pd-rating"><Stars value={avg} size={16} showValue count={reviews.length} /></a>
          <p className="pd-tag">{product.tagline}</p>

          <div className="pd-price">
            <b>{money(price)}</b>
            {product.discount > 0 && <span className="mono">Antes <s>{money(product.price)}</s> · Ahorras {money(product.price - price)}</span>}
            <span className="mono small muted">ITBIS incluido</span>
          </div>

          <p className={`stock mono small ${product.stock <= 5 ? "low" : ""}`}>
            <i /> {product.stock > 5 ? "Disponible" : product.stock > 0 ? `¡Quedan ${product.stock}!` : "Agotado"}
          </p>

          <div className="pd-buy">
            <div className="qty big">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Restar">−</button>
              <span className="mono">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(max, q + 1))} disabled={qty >= max} aria-label="Sumar">+</button>
            </div>
            <button className="btn btn-primary grow" disabled={product.stock < 1} onClick={() => { add(product.id, qty); setQty(1); }}>
              Agregar al carrito — {money(price * qty)}
            </button>
          </div>

          <ul className="pd-perks mono small">
            <li>Envío 24–72 h a todo el país</li>
            <li>Garantía de 12 meses</li>
            <li>Factura electrónica por correo</li>
          </ul>

          <section className="specs" aria-labelledby="specs-title">
            <h2 id="specs-title" className="mono label">Especificaciones</h2>
            <dl>
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      <section className="reviews" id="resenas" aria-labelledby="reviews-title">
        <div className="reviews-summary">
          <p className="mono label">Valoraciones</p>
          <h2 id="reviews-title"><span className="big-num">{avg.toFixed(1)}</span><span className="mono small">/ 5</span></h2>
          <Stars value={avg} size={20} />
          <p className="mono small muted">{reviews.length} reseñas</p>
          <ul className="dist">
            {dist.map(({ n, c }) => (
              <li key={n}><span className="mono small">{n}★</span><span className="dist-bar"><i style={{ width: `${reviews.length ? (c / reviews.length) * 100 : 0}%` }} /></span><span className="mono small">{c}</span></li>
            ))}
          </ul>
          <ReviewForm onSubmit={addReview} />
        </div>
        <ul className="review-list">
          {reviews.map((r, i) => (
            <li key={i}>
              <div className="rv-head">
                <b>{r.author}</b>
                {r.mine && <span className="mono small chip-mini">Tu reseña</span>}
                <span className="mono small muted">{dateDO(r.date + "T12:00:00")}</span>
              </div>
              <Stars value={r.rating} />
              <p>{r.comment}</p>
            </li>
          ))}
        </ul>
      </section>

      {related.length > 0 && (
        <section className="best" aria-labelledby="rel-title">
          <div className="section-head"><p className="mono label">También te puede interesar</p><h2 id="rel-title">Similares</h2></div>
          <div className="grid">{related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>
        </section>
      )}
    </main>
  );
}
