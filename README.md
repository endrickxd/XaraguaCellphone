<div align="center">

# XaraguaCellphone

**Tienda online de celulares, gadgets y accesorios para República Dominicana.**

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)
![Netlify](https://img.shields.io/badge/Netlify_Functions-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

</div>

---

## Sobre el proyecto

XaraguaCellphone es una tienda en línea de celulares, gadgets y accesorios. El cliente puede explorar el catálogo, armar su carrito, completar la compra y recibir la factura en su correo. Está pensada para el mercado dominicano: precios en RD$ con ITBIS desglosado, las 32 provincias, validación de teléfonos y cédula dominicana, y seguimiento de pedidos por WhatsApp.

## Funcionalidades

- **Catálogo por categorías:** celulares, gadgets y accesorios, con filtros por marca, gama, precio y ofertas, búsqueda y ordenamiento.
- **Carrusel de destacados:** se mueve con el ratón, el teclado o deslizando en el móvil.
- **Ficha de producto:** foto con zoom, especificaciones técnicas, valoraciones con estrellas y reseñas de clientes.
- **Carrito persistente:** controla las cantidades, muestra cuánto falta para el envío gratis y avisa con notificaciones animadas.
- **Compra con validaciones:** nombre, correo, teléfono (809/829/849), cédula con dígito verificador, provincia y método de pago.
- **Factura electrónica:** se envía por correo con el ITBIS desglosado y también se puede imprimir o guardar como PDF.
- **Cupones de descuento:** un panel de administración permite generar códigos de porcentaje, monto fijo o envío gratis, con compra mínima, límite de usos y fecha de vencimiento.
- **Seguimiento por WhatsApp:** un botón flotante abre WhatsApp con el número de la factura ya escrito.
- **Modo claro y oscuro,** con animaciones de rebote y diseño responsive.
- **SEO:** metaetiquetas por página, Open Graph, datos estructurados (JSON-LD), y `sitemap.xml` y `robots.txt` que se generan solos.

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | React 19, React Router 7 |
| Build | Vite |
| Estilos | CSS puro (variables, animaciones y diseño responsive) |
| Backend | Netlify Functions (Node.js) |
| Base de datos | Netlify Blobs (cupones) |
| Correo | Nodemailer (SMTP) |
| SEO | JSON-LD · Open Graph · Sitemap |
| Despliegue | Netlify |

## Capturas

### Inicio
![Inicio](public/screenshots/Inicio.png)

### Celulares
![Celulares](public/screenshots/Celulares.png)

### Carrito
![Carrito](public/screenshots/Carrito.png)

### Factura
![Factura](public/screenshots/Factura.png)

---

<div align="center">

Desarrollado por **Xavier Matos** · [endricdev.netlify.app](https://endricdev.netlify.app)

</div>
