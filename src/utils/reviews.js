import { useEffect, useState } from "react";

const KEY = "xc-reviews-v1";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };

// Reseñas que agregan los clientes (guardadas en el navegador).
// Para que sean públicas para todos, conéctalas a una base de datos (Supabase, Firebase, etc.).
export function useReviews(product) {
  const [extra, setExtra] = useState(() => read()[product.id] || []);
  useEffect(() => { setExtra(read()[product.id] || []); }, [product.id]);

  const add = (review) => {
    const all = read();
    const list = [{ ...review, date: new Date().toISOString().slice(0, 10), mine: true }, ...(all[product.id] || [])];
    all[product.id] = list;
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {}
    setExtra(list);
  };

  const reviews = [...extra, ...product.reviews];
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  return { reviews, avg, add };
}

export const ratingOf = (product) => {
  const extra = read()[product.id] || [];
  const all = [...extra, ...product.reviews];
  return { avg: all.length ? all.reduce((s, r) => s + r.rating, 0) / all.length : 0, count: all.length };
};
