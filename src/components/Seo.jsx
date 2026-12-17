import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { SITE_URL } from "../utils/format.js";

function upsert(selector, create, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(create);
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
}

// Actualiza título, descripción, canonical y Open Graph en cada página, y agrega datos estructurados (JSON-LD).
export default function Seo({ title, description, image, type = "website", jsonLd, noindex = false }) {
  const { pathname } = useLocation();
  const fullTitle = title ? `${title} | XaraguaCellphone` : "XaraguaCellphone — Celulares, gadgets y accesorios en RD";
  const url = SITE_URL + pathname;

  useEffect(() => {
    document.title = fullTitle;
    upsert('meta[name="description"]', "meta", { name: "description", content: description });
    upsert('meta[name="robots"]', "meta", { name: "robots", content: noindex ? "noindex, nofollow" : "index, follow" });
    upsert('link[rel="canonical"]', "link", { rel: "canonical", href: url });
    upsert('meta[property="og:title"]', "meta", { property: "og:title", content: fullTitle });
    upsert('meta[property="og:description"]', "meta", { property: "og:description", content: description });
    upsert('meta[property="og:url"]', "meta", { property: "og:url", content: url });
    upsert('meta[property="og:type"]', "meta", { property: "og:type", content: type });
    if (image) upsert('meta[property="og:image"]', "meta", { property: "og:image", content: image.startsWith("http") ? image : SITE_URL + image });
  }, [fullTitle, description, url, type, image, noindex]);

  if (!jsonLd) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />;
}
