# Fashion Commerce

Plataforma SaaS de ecommerce multi-tenant orientada inicialmente a tiendas de indumentaria.

## Stack
- Frontend: Next.js App Router, React, TypeScript y CSS Modules.
- Backend: NestJS, TypeScript, TypeORM y PostgreSQL.
- Autenticación: JWT en cookies HttpOnly, access/refresh token con rotación y revocación.
- Imágenes: Cloudinary con firmas de carga generadas por la API.

## Estructura
- `frontend/`: storefront inicial.
- `backend/`: API modular.
- `backend/src/database/entities`: entidades TypeORM.
- `backend/src/auth`: registro, login, refresh, logout y sesión.
- `backend/src/products`: catálogo y variantes.
- `backend/src/categories`: categorías por comercio.
- `backend/src/cloudinary`: firma segura para cargas directas.

## Requisitos
Node.js 20.11 o superior y PostgreSQL.

## Desarrollo
1. Copiar `backend/.env.example` a `backend/.env` y completar variables.
2. Instalar dependencias desde la raíz: `npm install`.
3. En desarrollo inicial, `DB_SYNCHRONIZE=true` permite que TypeORM sincronice el esquema. No usarlo en producción.
4. Ejecutar `npm run dev:backend` y `npm run dev:frontend`.

## Migraciones
Las migraciones de producción deben generarse y versionarse con TypeORM. El DataSource de CLI está en `backend/src/database/data-source.ts`. Mantener `synchronize: false` al trabajar con migraciones y en producción.

## API inicial
- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- CRUD `/api/categories` (autenticado y aislado por tenant)
- CRUD `/api/products` (autenticado y aislado por tenant)
- `GET /api/media/upload-signature` (firma de carga Cloudinary por tenant)

El tenantId siempre se obtiene del JWT validado; nunca se acepta desde el cuerpo de una petición administrativa.
