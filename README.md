# Fashion Commerce

Plataforma SaaS de ecommerce multi-tenant orientada inicialmente a tiendas de indumentaria.

## Stack
- Frontend: Next.js App Router, React, TypeScript y CSS Modules.
- Backend: NestJS, TypeScript, TypeORM y PostgreSQL.
- Documentación: Swagger / OpenAPI mediante `@nestjs/swagger`.
- Autenticación: JWT en cookies HttpOnly, access/refresh token con rotación y revocación.
- Imágenes: Cloudinary con firmas de carga generadas por la API.

## Arquitectura modular
Cada dominio tiene su propio módulo, controlador, servicio y DTOs:
- `auth/`: registro, login, refresh, logout y sesión.
- `products/`: catálogo, productos y variantes.
- `categories/`: categorías por comercio.
- `customers/`: compradores registrados por teléfono dentro de cada comercio.
- `orders/`: pedidos públicos, historial, estados, snapshots de precios y contacto por WhatsApp.
- `inventory/`: ingresos y movimientos de stock.
- `cloudinary/`: firmas seguras para cargas directas.
- `database/entities/`: entidades TypeORM compartidas.
- `database/migrations/`: migraciones versionadas.

## Flujo de pedidos
1. El comprador crea un pedido desde `POST /api/store/:slug/orders`, indicando nombre, teléfono internacional y productos.
2. El pedido queda persistido con estado `NEW`, sin exigir pago online.
3. El vendedor lo consulta desde `GET /api/orders` o el resumen `GET /api/orders/dashboard/summary`.
4. El detalle incluye `whatsappUrl`, un enlace para iniciar el contacto con el comprador.
5. Al pasar de `NEW` a `CONFIRMED`, se verifica nuevamente el stock y se descuenta dentro de una transacción, registrando movimientos.
6. El vendedor puede definir modalidad de entrega: retiro, mensajería/tercero o entrega del vendedor.

Estados: `NEW`, `CONFIRMED`, `PREPARING`, `READY_FOR_PICKUP`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`.
El estado de pago se mantiene separado (`UNPAID`, `PENDING`, `PAID`, `REFUNDED`) para integrar pagos online más adelante.

## Requisitos
Node.js 20.11 o superior y PostgreSQL.

## Desarrollo
1. Copiar `backend/.env.example` a `backend/.env` y completar variables.
2. Instalar dependencias desde la raíz: `npm install`.
3. Para desarrollo inicial, `DB_SYNCHRONIZE=true` permite sincronizar el esquema. No usarlo en producción.
4. Ejecutar `npm run dev:backend` y `npm run dev:frontend`.

## Swagger
Con la API en ejecución, abrir:
- UI: `http://localhost:3001/api/docs`
- OpenAPI JSON: `http://localhost:3001/api/docs-json`

Los controladores y DTOs de los módulos incluyen metadatos OpenAPI. Los endpoints privados documentan autenticación por cookie `access_token`.

## Endpoints incorporados
- `POST /api/store/:slug/orders` — crear pedido público sin pago online.
- `GET /api/orders` — listar pedidos del comercio.
- `GET /api/orders/:id` — detalle y enlace de WhatsApp.
- `PATCH /api/orders/:id/status` — actualizar estado y modalidad de entrega.
- `GET /api/orders/dashboard/summary` — resumen por estado.
- `GET /api/customers` y `GET /api/customers/:id` — compradores.
- `GET /api/inventory/movements` y `POST /api/inventory/movements` — historial e ingresos de stock.

## Migraciones
El DataSource de TypeORM CLI está en `backend/src/database/data-source.ts`.
- Generar: `npm run migration:generate --workspace backend`
- Ejecutar: `npm run migration:run --workspace backend`
- Revertir: `npm run migration:revert --workspace backend`

Mantener `synchronize: false` al trabajar con migraciones y siempre en producción. La migración de las nuevas entidades debe generarse contra la base de datos de desarrollo una vez instaladas las dependencias.

## Verificación
Antes de desplegar, ejecutar instalación, build, migraciones y pruebas contra PostgreSQL. Esta integración de GitHub permite editar el repositorio, pero no ejecutar esos comandos en un entorno local.
