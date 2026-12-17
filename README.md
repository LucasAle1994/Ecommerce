# Fashion Commerce

Plataforma de comercio electrónico modular, inicialmente enfocada en indumentaria y preparada para evolucionar a un SaaS multi-tenant.

## Estructura

- `frontend/`: tienda pública y panel administrativo con Next.js, React, TypeScript y CSS Modules.
- `backend/`: API REST con NestJS, Prisma y PostgreSQL.
- Cada recurso de negocio debe quedar asociado a un `tenantId`. La autorización y el aislamiento se aplican desde el backend; nunca se confía en un tenant enviado libremente por el cliente.

## Requisitos

- Node.js 20.11 o superior.
- npm 10 o superior.
- PostgreSQL.

## Desarrollo

```bash
npm install
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
npm run dev:backend
npm run dev:frontend
```

La API utiliza el prefijo `/api`. Antes de iniciar el backend, configurar `DATABASE_URL` y ejecutar:

```bash
npm run prisma:generate --workspace backend
npm run prisma:validate --workspace backend
```

Para crear la base de datos en desarrollo, una vez revisado el esquema:

```bash
npm run prisma:migrate --workspace backend -- --name init
```

## Decisiones iniciales

- Monorepo npm workspaces para mantener frontend y backend separados dentro de un mismo repositorio.
- PostgreSQL + Prisma para persistencia.
- CSS Modules para controlar la identidad visual sin depender de utilidades globales.
- Catálogo con variantes por talle; las medidas de prendas superiores e inferiores son campos estructurados por variante, independientes de la descripción comercial.
- Cloudinary se integrará mediante carga firmada desde el backend. Las credenciales nunca deben exponerse al navegador.
- El checkout inicial podrá generar pedidos para gestión manual y contacto por WhatsApp. No se almacenan datos de tarjetas.
- La primera tienda será un tenant; los planes, pagos recurrentes y dominios personalizados quedan para una etapa posterior.

## Estado

Base técnica inicial. Las funcionalidades de negocio se implementarán por módulos y con pruebas antes de integrar cada etapa.
