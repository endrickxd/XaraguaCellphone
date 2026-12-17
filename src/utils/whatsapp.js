// Número de WhatsApp de la tienda (formato internacional sin "+", ej: 18095551234).
// Configúralo en .env con VITE_WHATSAPP=1809XXXXXXX
export const WHATSAPP = (import.meta.env?.VITE_WHATSAPP || "18090000000").replace(/\D/g, "");

export const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

export const trackMessage = (invoice, name) =>
  invoice
    ? `Hola XaraguaCellphone 👋, quiero rastrear mi pedido ${invoice}${name ? ` a nombre de ${name}` : ""}. ¿Me pueden decir en qué estado está?`
    : "Hola XaraguaCellphone 👋, quiero saber el estado de mi pedido.";

export const lastOrder = () => {
  try {
    return JSON.parse(localStorage.getItem("xc-last-order-ref") || "null");
  } catch (e) {
    return null;
  }
};

export const saveLastOrder = (invoice, name) => {
  try { localStorage.setItem("xc-last-order-ref", JSON.stringify({ invoice, name })); } catch (e) {}
};
