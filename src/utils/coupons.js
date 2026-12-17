// Lógica de cupones compartida entre el navegador y las funciones de Netlify.

export const COUPON_TYPES = [
  { id: "percent", label: "Porcentaje (%)" },
  { id: "fixed", label: "Monto fijo (RD$)" },
  { id: "shipping", label: "Envío gratis" },
];

// Cupones de ejemplo: se cargan la primera vez que se usa la tienda
// y también funcionan con "npm run dev" (sin funciones de Netlify).
export const DEFAULT_COUPONS = [
  { code: "XARAGUA10", type: "percent", value: 10, minPurchase: 0, maxUses: 0, uses: 0, expiresAt: "", active: true, public: true },
  { code: "ENVIOGRATIS", type: "shipping", value: 0, minPurchase: 2000, maxUses: 0, uses: 0, expiresAt: "", active: true, public: true },
  { code: "BIENVENIDO500", type: "fixed", value: 500, minPurchase: 5000, maxUses: 100, uses: 0, expiresAt: "", active: true, public: true },
];

export const normalizeCode = (code) => String(code || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O ni 1/I para evitar confusiones

export function generateCode(prefix = "XARAGUA", length = 5) {
  let out = "";
  const rnd = new Uint32Array(length);
  globalThis.crypto.getRandomValues(rnd);
  for (let i = 0; i < length; i++) out += ALPHABET[rnd[i] % ALPHABET.length];
  const p = normalizeCode(prefix);
  return p ? `${p}-${out}` : out;
}

const rd = (n) => "RD$ " + Number(n || 0).toLocaleString("es-DO");

export function describeCoupon(c) {
  if (!c) return "";
  const base = c.type === "percent" ? `${c.value}% de descuento` : c.type === "fixed" ? `${rd(c.value)} de descuento` : "Envío gratis";
  return c.minPurchase > 0 ? `${base} en compras desde ${rd(c.minPurchase)}` : base;
}

// Devuelve el motivo por el que el cupón no aplica, o "" si es válido.
export function couponProblem(c, gross = null, now = new Date()) {
  if (!c) return "Ese cupón no existe.";
  if (!c.active) return "Este cupón está desactivado.";
  if (c.expiresAt && new Date(c.expiresAt + "T23:59:59-04:00") < now) return "Este cupón ya venció.";
  if (c.maxUses > 0 && (c.uses || 0) >= c.maxUses) return "Este cupón ya alcanzó su límite de usos.";
  if (gross !== null && c.minPurchase > 0 && gross < c.minPurchase) return `Este cupón aplica en compras desde ${rd(c.minPurchase)}.`;
  return "";
}

// Valida y limpia los datos de un cupón creado desde el panel.
export function sanitizeCoupon(input) {
  const errors = {};
  const code = normalizeCode(input.code);
  if (code.length < 4 || code.length > 24) errors.code = "El código debe tener entre 4 y 24 caracteres (letras, números o guiones).";
  const type = COUPON_TYPES.some((t) => t.id === input.type) ? input.type : null;
  if (!type) errors.type = "Elige el tipo de descuento.";
  const value = Math.round(Number(input.value) || 0);
  if (type === "percent" && (value < 1 || value > 90)) errors.value = "El porcentaje debe estar entre 1 y 90.";
  if (type === "fixed" && (value < 50 || value > 100000)) errors.value = "El monto debe estar entre RD$ 50 y RD$ 100,000.";
  const minPurchase = Math.max(0, Math.round(Number(input.minPurchase) || 0));
  if (type === "fixed" && minPurchase && minPurchase <= value) errors.minPurchase = "La compra mínima debe ser mayor que el descuento.";
  const maxUses = Math.max(0, Math.round(Number(input.maxUses) || 0));
  const expiresAt = /^\d{4}-\d{2}-\d{2}$/.test(input.expiresAt || "") ? input.expiresAt : "";
  return {
    errors,
    coupon: {
      code,
      type,
      value: type === "shipping" ? 0 : value,
      minPurchase,
      maxUses,
      uses: Math.max(0, Math.round(Number(input.uses) || 0)),
      expiresAt,
      active: input.active !== false,
      public: !!input.public,
      createdAt: input.createdAt || new Date().toISOString(),
    },
  };
}

// Lo que se puede mostrar al público (sin contadores internos).
export const publicView = (c) => ({
  code: c.code, type: c.type, value: c.value, minPurchase: c.minPurchase,
  maxUses: c.maxUses, uses: c.uses, expiresAt: c.expiresAt, active: c.active, public: c.public,
});
