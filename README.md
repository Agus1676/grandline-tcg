# ⚡ Grand Line TCG - E-Commerce de Cartas Pokémon & Anime Cards

Plataforma oficial de comercio electrónico y gestión integral para **Grand Line TCG**, inspirada en la estética y funcionalidad de **Sunset TCG** y potenciada con el motor comercial de Suplementos Nico.

---

## 🌟 Características Destacadas

### 1. Sistema Dual de Precios en Dólares (USD) y Pesos (ARS) con Dólar Blue en Vivo
* **Base en USD:** Todos los productos se cotizan en dólares conforme a los estándares internacionales del coleccionismo (TCGPlayer / Cardmarket / Japón).
* **Conversión Automática a Dólar Blue:** Tasa en tiempo real integrada a la API pública de `dolarapi.com`.
* **Gestor Manual y Margen:** Desde el panel admin se puede alternar a modo manual, cambiar la cotización deseada y agregar un recargo/spread de seguridad porcentual.

### 2. Envíos Gratis en Compras Mayores a $150.000 ARS
* Indicador y barra de progreso dinámica en el Carrito ("¡Agregá $X para envío gratis!").
* Despacho bonificado automáticamente al alcanzar el umbral de $150.000 ARS.
* Integración con Correo Argentino, Andreani y Retiro en Punto Recoleta / CABA sin cargo.

### 3. Pasarela Oficial Mercado Pago & Transferencia con Descuento
* **Mismas Credenciales de Suplementos Nico:**
  * `MERCADOPAGO_ACCESS_TOKEN` configurado
  * `MERCADOPAGO_PUBLIC_KEY` configurado
* **Checkout Pro de Mercado Pago:** Admite tarjetas de crédito en cuotas, débito y dinero en cuenta.
* **10% OFF por Transferencia Bancaria:** Con cálculo directo en el checkout, datos de CBU/Alias y botón de WhatsApp para envío de comprobante.
* **Efectivo / Dólares Billete al Retirar:** Para entregas en mano.

### 4. Frontend Estilo Sunset TCG (`sunsettcg.com.ar`)
* Tema **Dark Luxury Gaming** con efectos holográficos (Holofoil glow) al pasar el mouse por las cartas.
* Carousel interactivo con las últimas expansiones: **Pokémon 151 (Japón), Surging Sparks, One Piece OP-09 y Prismatic Evolutions**.
* Filtros avanzados por Juego (Pokémon / One Piece / Accesorios), Categoría (Booster Box, ETB, Singles, Preventas), Idioma (Japonés, Inglés, Español) y Condición (Sellado Nuevo, Near Mint).

### 5. Panel de Administración y Estadísticas Integrado (`/admin`)
* **Dashboard:** Facturación total en USD y ARS, pedidos registrados, gráfico de ventas semanal, alertas de bajo stock.
* **Gestor de Dólar Blue (`/admin/dolar`):** Switch Automático/Manual, cambio de cotización con impacto instantáneo en toda la web.
* **Gestor de Catálogo (`/admin/productos`):** Crear, editar y eliminar cartas y cajas selladas, asignación de precios en USD, control de stock y badges de rareza.
* **Gestor de Pedidos (`/admin/pedidos`):** Seguimiento de órdenes, cambio de estados (Aprobado, Preparando, Despachado) y botón directo para contactar al cliente por WhatsApp.
* **Configuración Web (`/admin/configuracion`):** Edición del umbral de envío gratis ($150.000), banners, Instagram (`@grandlinetcg.ar`), WhatsApp (`+54 9 11 3020-2194`) y datos bancarios.

---

## 🛠️ Tecnologías Utilizadas
* **Frontend:** React 18 + TypeScript + Vite + React Router DOM 6
* **Estilos:** CSS Variables, Dark Luxury Gaming Theme, Grid & Flexbox responsive, Efectos Holo
* **Iconos:** Lucide React
* **Pagos & Serverless:** Vercel Serverless Functions (`/api/create-preference.js`, `/api/mercadopago-webhook.js`) + Mercado Pago SDK
* **Persistencia:** LocalStorage persistente con hidratación reactiva y soporte para Supabase

---

## 🚀 Cómo Iniciar el Proyecto Localmente

```bash
# 1. Abrir la carpeta del proyecto
cd "C:\Users\pepo\.gemini\antigravity\scratch\grandline-tcg"

# 2. Iniciar el servidor de desarrollo
npm run dev
```

La aplicación se ejecutará en:
* **Tienda pública:** `http://localhost:3000/` o `http://localhost:5173/`
* **Panel Administrador:** `http://localhost:3000/admin`
