# BookDock · Contexto del proyecto (app de Shopify)

Actualizado: 1 de diciembre de 2026

## IDs y enlaces
- App en el Dev Dashboard: BookDock · ID 454545014785 · organización Nero Illusion (130331539)
- Panel: https://dev.shopify.com/dashboard/130331539/apps/454545014785
- Client ID: 973beaeae0c0607d6b9c57832d0ade1f (público). El client secret NO se escribe en ningún archivo.
- Versión activa: bookdock-v0.1 (creada a mano, URL provisional https://example.com)
- Distribución: sin escoger todavía. Pública solo cuando René lo apruebe (es irreversible).
- Scopes: read_products, write_products, read_orders, read_customers, read_metaobjects, write_metaobjects

## Arquitectura (modelo sin servidor + base de datos)
| Pieza | Dónde | Para qué |
|---|---|---|
| Bloque del tema | extensions/bookdock-booking | El cliente escoge servicio, empleado, día y hora, y reserva |
| Panel embebido | docs/ (GitHub Pages) | Hoy, Servicios, Equipo, Ajustes. Direct API + token de sesión |
| API | worker/worker.js (Cloudflare Worker bookdock-api) | Disponibilidad, reservas, panel, webhooks, soporte y privacidad |
| Base de datos | Cloudflare D1 "bookdock" (worker/schema.sql) | Servicios, equipo, horarios, bloqueos, reservas. Evita citas duplicadas |
| Depósito | Variante de Shopify + carrito con atributo bookdock_booking | El webhook orders/paid confirma la cita |
| Emails | Resend (opcional, RESEND_API_KEY) | Confirmación con invitación .ics y alarma 2 h antes. Sin WhatsApp |
| Cobro | Shopify App Pricing | Gratis $0 · Básico $9.99 · Equipo $24.99 · Pro $49.99 |

Diferencia con Dekalo: BookDock sí tiene base de datos propia (D1), porque dos clientes no pueden reservar la misma hora. Por eso:
- Hay que declarar en la ficha que se guardan nombre, email y teléfono del cliente.
- Pedir "protected customer data" Nivel 1 (read_orders, read_customers) y los campos de nombre, email y teléfono.
- El Worker hoy NO llama al Admin API con token: la IP allowlist puede ir en "Block all requests". Si en el futuro el Worker crea productos o lee órdenes por API, cambiar a "Allow listed IPs" con ASN 13335 (Cloudflare) y país US.

## Pendientes para la primera prueba
1. Crear el repo "bookdock" en GitHub, publicar docs/ con GitHub Pages y poner la URL en application_url y redirect_urls (reemplazar neroillusion).
2. En la Mac: abrir scripts/Configurar_BookDock.command (Cloudflare, D1, secreto y Worker). Pegar el database_id en worker/wrangler.toml cuando lo pida.
3. Reemplazar divine-dust-049c por la URL real del Worker en shopify.app.toml, el bloque del tema, la extensión y docs/app.js.
4. Verificar dónde va network_access para la extensión del tema (hoy en extensions/bookdock-booking/shopify.extension.toml).
5. Publicar con scripts/Publicar_BookDock.command.
6. Instalar en una tienda de desarrollo, crear empleado y servicio, poner el bloque y reservar con Bogus Gateway.
7. Crear los planes en Shopify App Pricing (Gratis, Básico, Equipo, Pro) con prueba de 14 días y "Free for partners and developers".
8. Configurar Resend y el dominio getbookdock.com para los emails.

## Siguiente versión (v0.2)
- Calendarios: Google, Outlook, Apple (CalDAV) e iCal.
- Tiempo de proceso y extras en el panel; bloqueos y feriados de PR.
- Recordatorio 24 h antes (Cron Trigger del Worker).
- Crear la variante de depósito automáticamente desde el panel.
