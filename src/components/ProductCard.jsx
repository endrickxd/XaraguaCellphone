import React from "react";
import { Link } from "react-router-dom";
import DeviceArt from "./DeviceArt.jsx";
import { Stars } from "./Stars.jsx";
import { finalPrice, TIERS } from "../data/products.js";
import { money } from "../utils/format.js";
import { useCart } from "../context/CartContext.jsx";
import { ratingOf } from "../utils/reviews.js";

export default function ProductCard({ product, index }) {
  const { add } = useCart();
  const { avg, count } = ratingOf(product);
  const tier = TIERS.find((t) => t.id === product.tier)?.label;
  return (
    <article className="card" style={{ "--i": index || 0 }}>
      <Link to={`/producto/${product.slug}`} className="card-media" aria-label={`Ver ${product.name}`}>
        <span className="card-idx mono">{String((index || 0) + 1).padStart(2, "0")}</span>
        {product.discount > 0 && <span className="badge-off">−{product.discount}%</span>}
        <DeviceArt product={product} className="card-art" />
      </Link>
      <div className="card-body">
        <p className="mono label">{product.brand} · {tier}</p>
        <h3><Link to={`/producto/${product.slug}`}>{product.name}</Link></h3>
        <Stars value={avg} count={count} />
        <div className="card-foot">
          <div className="price">
            <b>{money(finalPrice(product))}</b>
            {product.discount > 0 && <s>{money(product.price)}</s>}
          </div>
          <button className="add-btn" onClick={() => add(product.id)} aria-label={`Agregar ${product.name} al carrito`} disabled={product.stock < 1}>
            <span>+</span>
          </button>
        </div>
      </div>
    </article>
  );
}
