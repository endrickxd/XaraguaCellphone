# XaraguaCellphone

Tienda online de celulares, gadgets y accesorios para República Dominicana.
React 19 + Vite + Netlify Functions (correo con la factura y cupones guardados en Netlify Blobs).

## Primeros pasos
```powershell
npm install
Copy-Item .env.example .env   # y completa los datos
npm run imagenes              # descarga las fotos reales a public/img/
npx netlify dev               # tienda + funciones en http://localhost:8888
```
`npm run dev` también funciona, pero sin correo ni panel de cupones (usa los cupones de ejemplo).

## Fotos de los productos
`npm run imagenes` busca cada modelo en GSMArena y guarda su foto en `public/img/<id>.jpg`.
El sitio usa primero la foto local, luego la URL de `image` en `src/data/products.js` y, si ninguna carga, una ilustración.
Para usar tu propia foto, guárdala como `public/img/<id>.jpg` (el `id` está en `src/data/products.js`).

## Cupones de descuento
Entra a `/admin` con la contraseña de `ADMIN_PASSWORD`. Desde ahí puedes:
- generar un código aleatorio o escribir el tuyo,
- elegir porcentaje, monto fijo en RD$ o envío gratis,
- poner compra mínima, límite de usos y fecha de vencimiento,
- mostrarlo u ocultarlo en la página de ofertas, activarlo, desactivarlo, editarlo, compartirlo por WhatsApp o eliminarlo.
El servidor valida el cupón y recalcula el total, y cuenta cada uso.

## Variables de entorno (también en Netlify → Site configuration → Environment variables)
| Variable | Para qué |
|---|---|
| `VITE_SITE_URL` | URL pública (SEO y sitemap) |
| `VITE_WHATSAPP` | Número de WhatsApp de la tienda, ej. 18095551234 |
| `ADMIN_PASSWORD` | Contraseña del panel de cupones |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Correo para enviar facturas (con Gmail usa una contraseña de aplicación) |
| `STORE_EMAIL`, `STORE_NAME` | Copia de cada factura y nombre de la tienda |
