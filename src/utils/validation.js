export const PROVINCES = [
  "Azua", "Bahoruco", "Barahona", "Dajabón", "Distrito Nacional", "Duarte", "El Seibo", "Elías Piña",
  "Espaillat", "Hato Mayor", "Hermanas Mirabal", "Independencia", "La Altagracia", "La Romana", "La Vega",
  "María Trinidad Sánchez", "Monseñor Nouel", "Monte Cristi", "Monte Plata", "Pedernales", "Peravia",
  "Puerto Plata", "Samaná", "San Cristóbal", "San José de Ocoa", "San Juan", "San Pedro de Macorís",
  "Sánchez Ramírez", "Santiago", "Santiago Rodríguez", "Santo Domingo", "Valverde",
];

export const PAYMENT_METHODS = [
  { id: "contra-entrega", label: "Pago contra entrega", hint: "Pagas en efectivo o tarjeta al recibir." },
  { id: "transferencia", label: "Transferencia bancaria", hint: "Te enviamos los datos de la cuenta por correo." },
  { id: "tienda", label: "Pago y retiro en tienda", hint: "Reservamos tu pedido por 48 horas." },
];

const onlyDigits = (s) => String(s || "").replace(/\D/g, "");

// Validación del dígito verificador de la cédula dominicana (algoritmo de Luhn).
export function isValidCedula(value) {
  const d = onlyDigits(value);
  if (d.length !== 11) return false;
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    let n = Number(d[i]) * (i % 2 === 0 ? 1 : 2);
    if (n > 9) n -= 9;
    sum += n;
  }
  return (10 - (sum % 10)) % 10 === Number(d[10]);
}

export const formatCedula = (v) => {
  const d = onlyDigits(v).slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 10) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 10)}-${d.slice(10)}`;
};

export const formatPhone = (v) => {
  const d = onlyDigits(v).slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
};

export function validateCustomer(c) {
  const e = {};
  const name = String(c.name || "").trim();
  if (!name) e.name = "Escribe tu nombre completo.";
  else if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ.' -]{3,}$/.test(name) || name.split(/\s+/).length < 2)
    e.name = "Nombre y apellido, solo letras.";

  const email = String(c.email || "").trim();
  if (!email) e.email = "Necesitamos tu correo para enviarte la factura.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = "Ese correo no parece válido.";

  const phone = onlyDigits(c.phone);
  if (!phone) e.phone = "Escribe un teléfono de contacto.";
  else if (!/^(809|829|849)\d{7}$/.test(phone)) e.phone = "Usa un número dominicano: 809, 829 u 849 + 7 dígitos.";

  if (c.cedula && !isValidCedula(c.cedula)) e.cedula = "La cédula no es válida (revisa los 11 dígitos).";

  if (c.payment !== "tienda") {
    if (!c.province) e.province = "Elige tu provincia.";
    if (!String(c.city || "").trim()) e.city = "Escribe tu municipio o sector.";
    if (String(c.address || "").trim().length < 8) e.address = "Danos una dirección más completa (calle, número, referencia).";
  }

  if (!PAYMENT_METHODS.some((m) => m.id === c.payment)) e.payment = "Elige un método de pago.";
  if (!c.terms) e.terms = "Debes aceptar los términos para continuar.";
  return e;
}
