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
- `cloudinary/`: firmas seguras para cargas directas.
- `database/entities/`: entidades TypeORM compartidas.
- `database/migrations/`: migraciones versionadas.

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

Los controladores, DTOs y entidades de dominio incluyen metadatos OpenAPI. Los endpoints privados documentan autenticación por cookie `access_token`. Para probar endpoints protegidos desde Swagger, iniciar sesión desde la aplicación o configurar la cookie en el navegador.

## Migraciones
El DataSource de TypeORM CLI está en `backend/src/database/data-source.ts`.
- Generar: `npm run migration:generate --workspace backend`
- Ejecutar: `npm run migration:run --workspace backend`
- Revertir: `npm run migration:revert --workspace backend`

Mantener `synchronize: false` al trabajar con migraciones y siempre en producción.

## API inicial
- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- CRUD `/api/categories` (autenticado y aislado por tenant)
- CRUD `/api/products` (autenticado y aislado por tenant)
- `GET /api/media/upload-signature` (firma Cloudinary por tenant)

El tenantId se obtiene del JWT validado; nunca se acepta desde el cuerpo de una petición administrativa.

## Verificación
Antes de desplegar, ejecutar instalación, build, migraciones y pruebas contra PostgreSQL. Esta integración de GitHub permite editar el repositorio, pero no ejecutar esos comandos en un entorno local.
