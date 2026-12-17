export const money = (n) =>
  "RD$ " + Number(n || 0).toLocaleString("es-DO", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const money2 = (n) =>
  "RD$ " + Number(n || 0).toLocaleString("es-DO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const dateDO = (d = new Date()) =>
  new Date(d).toLocaleDateString("es-DO", { day: "2-digit", month: "long", year: "numeric" });

export const SITE_URL = (import.meta.env?.VITE_SITE_URL || "https://xaraguacellphone.netlify.app").replace(/\/$/, "");
